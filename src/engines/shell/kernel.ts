// Núcleo da máquina: processos cooperativos, canais, sinais, terminal e relógio virtual.
// Cada processo é um gerador que devolve o que está esperando; nada aqui usa o relógio real.
import type { Accounts } from "./accounts";
import { byteLen } from "./bytes";
import { type Files, Files as FilesView, type Fs, FsError, type Inode, type Who } from "./fs";
import type { Shell } from "./shell";
import type { System } from "./system";
import type { Systemd } from "./systemd";

export type Wait =
  | { t: "run" }
  /** Passa a vez: os outros processos andam antes. */
  | { t: "turn" }
  | { t: "sleep"; until: number }
  | { t: "read" | "write"; pipe: Pipe }
  /** Algum destes filhos terminou ou parou. */
  | { t: "child"; pids: readonly number[]; until?: number; intr?: boolean }
  /** `intr`: um sinal com `trap` acorda quem espera. */
  | { t: "tty"; intr?: boolean }
  | { t: "screen" };
export type Co<T = number> = Generator<Wait, T, void>;

export const SIGNALS = [
  "EXIT",
  "HUP",
  "INT",
  "QUIT",
  "ILL",
  "TRAP",
  "ABRT",
  "BUS",
  "FPE",
  "KILL",
  "USR1",
  "SEGV",
  "USR2",
  "PIPE",
  "ALRM",
  "TERM",
  "STKFLT",
  "CHLD",
  "CONT",
  "STOP",
  "TSTP",
  "TTIN",
  "TTOU",
  "URG",
  "XCPU",
  "XFSZ",
  "VTALRM",
  "PROF",
  "WINCH",
  "IO",
  "PWR",
  "SYS",
];
export const SIG = {
  HUP: 1,
  INT: 2,
  QUIT: 3,
  KILL: 9,
  PIPE: 13,
  ALRM: 14,
  TERM: 15,
  CHLD: 17,
  CONT: 18,
  STOP: 19,
  TSTP: 20,
  TTIN: 21,
} as const;
/** Texto que o shell mostra quando um sinal derruba o processo. */
export const SIG_TEXT: Record<number, string> = {
  1: "Hangup",
  3: "Quit",
  4: "Illegal instruction",
  6: "Aborted",
  8: "Floating point exception",
  9: "Killed",
  10: "User defined signal 1",
  11: "Segmentation fault",
  12: "User defined signal 2",
  14: "Alarm clock",
  15: "Terminated",
};
/** Número do sinal a partir de "9", "KILL" ou "SIGKILL". */
export function signalNumber(s: string): number | undefined {
  if (/^\d+$/.test(s)) return Number(s) < 65 ? Number(s) : undefined;
  const i = SIGNALS.indexOf(s.toUpperCase().replace(/^SIG/, ""));
  return i < 0 ? undefined : i;
}

/** O processo termina com este código. */
export class Quit extends Error {
  constructor(readonly code: number) {
    super("quit");
  }
}
/** O processo morre por este sinal. */
export class Killed extends Error {
  constructor(readonly sig: number) {
    super("killed");
  }
}
/** A espera foi interrompida por um sinal que o shell trata. */
export class Interrupted extends Error {}
/** Passou do limite de trabalho: não terminaria sozinho. */
export class Runaway extends Error {}
export class BadFd extends Error {
  constructor(readonly fd: number) {
    super("Bad file descriptor");
  }
}

export class Pipe {
  buf = "";
  readers = 0;
  writers = 0;
}
const PIPE_CAP = 65536;
const FILE_CAP = 48 << 20;
/** Quanto de `/dev/urandom` pode passar enquanto alguém espera o fim da entrada: esse fim não vem. */
const NOISE_CAP = 16 << 20;

export interface OpenFile {
  refs: number;
  r: boolean;
  w: boolean;
  append?: boolean;
  pos: number;
  node?: Inode;
  pipe?: Pipe;
  dev?: "tty" | "null" | "zero" | "random" | "full";
  /** Texto pronto (heredoc). */
  text?: string;
  /** Captura em memória. */
  sink?: { buf: string };
  /** Canal de `<(…)`: o arquivo só existe por este descritor. */
  sub?: boolean;
  /** Trava do `flock`: vale para quem compartilha este descritor. */
  lock?: "ex" | "sh";
}

const QUOTA = 4000;
export class Proc implements Who {
  ppid = 1;
  pgid: number;
  uid = 0;
  /** Usuário real; `uid` é o efetivo (SUID). */
  ruid = 0;
  gid = 0;
  groups: readonly number[] = [];
  umask = 0o022;
  cwd = "/";
  env = new Map<string, string>();
  fds = new Map<number, OpenFile>();
  tty = "?";
  state: "R" | "S" | "T" | "Z" | "I" = "S";
  start = 0;
  cpu = 0;
  /** Tempo de CPU acumulado, em segundos. */
  time = 0;
  rss = 3500;
  vsz = 9000;
  nice = 0;
  code = 0;
  sig = 0;
  task?: Co;
  wait?: Wait;
  /** Sinais recebidos por um shell com `trap`. */
  pending: number[] = [];
  traps?: (sig: number) => boolean;
  ignored = new Set<number>();
  service?: string;
  /** Passos que ainda pode dar em segundo plano nesta rodada. Quem nasce no meio dela também tem. */
  quota = QUOTA;
  running = false;
  noise = 0;
  files: Files;

  constructor(
    readonly k: Kernel,
    readonly pid: number,
    public argv: string[],
  ) {
    this.pgid = pid;
    this.files = new FilesView(k.fs, () => this);
  }
  get comm(): string {
    if (this.pid === 1) return "systemd";
    return (this.argv[0] ?? "")
      .replace(/^[-@]/, "")
      .replace(/ .*/, "")
      .replace(/.*\//, "")
      .replace(/:$/, "")
      .slice(0, 15);
  }
}

export interface Screen {
  kind: "editor" | "pager";
  title: string;
  text: string;
  /** Editor: arquivo novo, ou sem permissão para gravar. */
  isNew?: boolean;
  readOnly?: boolean;
  /** Aviso na barra do editor ("Wrote 3 lines"). */
  note?: string;
}

export class Tty {
  /** Linhas digitadas que ninguém leu ainda. */
  input: string[] = [];
  eof = 0;
  fg = 0;
  cols = 80;
  rows = 24;
  chunks: { fd: 1 | 2; text: string }[] = [];
  size = 0;
  /** Senha: a tela não mostra o que se digita. */
  secret = false;
  /** Texto do prompt quando quem espera é um shell interativo. */
  prompt?: string;
  /** O comando digitado ainda não acabou (aspas, `if` ou heredoc abertos). */
  more = false;
  screen?: Screen;
  /** Resposta da tela cheia: texto gravado (ou null), e se o editor continua aberto. */
  answer?: { save: string | null; stay?: boolean };
  write(text: string, fd: 1 | 2) {
    if (text === "") return;
    this.size += text.length;
    const last = this.chunks[this.chunks.length - 1];
    if (last?.fd === fd) last.text += text;
    else this.chunks.push({ fd, text });
  }
}

export interface Lab {
  typed: readonly string[];
  /** Saída do último comando digitado. */
  out: string;
  vars: (name: string) => string | undefined;
  exported: (name: string) => boolean;
  alias: (name: string) => string | undefined;
  func: (name: string) => boolean;
  cwd: string;
  user: string;
  jobs: number;
}
export interface SpawnOptions {
  argv: string[];
  env?: Map<string, string>;
  /** Mesmo grupo do pai se omitido. */
  pgid?: number;
}

export class Kernel {
  procs = new Map<number, Proc>();
  tty = new Tty();
  nextPid = 1000;
  accounts!: Accounts;
  sys!: System;
  systemd!: Systemd;
  /** O que a pessoa fez, para o comando `lab` da conferência dos objetivos. */
  lab?: Lab;
  /** Shells vivos, por PID. */
  shells = new Map<number, Shell>();
  /** Algum comando usou algo que existe no Linux e não aqui. */
  unsupported = false;
  clearScreen = false;
  /** Programas instalados: nome → como iniciar. */
  loader!: (p: Proc, path: string, argv: string[]) => Co;
  /** Avisos a cada avanço do relógio (cron, timers, reinício de serviço). */
  onTime: (from: number, to: number) => void = () => {};
  /** Próximo instante em que o relógio precisa parar, mesmo que nenhum processo acorde nele. */
  nextStop: () => number = () => Number.POSITIVE_INFINITY;
  depth = 0;
  /** Escreveu demais na tela: `run` interrompe. */
  private flood = false;
  /** Um processo foi interrompido por não terminar sozinho. */
  runaway = false;
  /**
   * Cópia usada na conferência: só tem o que a própria conferência iniciou. Um serviço que ela
   * reinicia é filho do PID 1, e não dela, e mesmo assim precisa andar.
   */
  whole = false;

  constructor(readonly fs: Fs) {
    fs.random = (n) => this.random(n);
  }

  get now(): number {
    return this.fs.now;
  }

  /** Bytes que já saíram de `/dev/urandom` aos poucos, para quem lê sem dizer quanto quer. */
  noise = 0;
  /** Conta por processo: o que ele gerou deixa de contar quando ele acaba. */
  hiss(p: Proc, n: number) {
    p.noise += n;
    this.noise += n;
  }
  /** Trabalho feito além dos passos: abrir um processo custa muito mais que um comando interno. */
  work = 0;
  spawn(parent: Proc | undefined, o: SpawnOptions): Proc {
    this.work += 100;
    while (this.procs.has(this.nextPid)) this.nextPid++;
    const p = new Proc(this, this.nextPid++, o.argv);
    p.start = this.now;
    if (parent) {
      p.ppid = parent.pid;
      p.pgid = o.pgid ?? parent.pgid;
      p.uid = parent.uid;
      p.ruid = parent.ruid;
      p.gid = parent.gid;
      p.groups = parent.groups;
      p.umask = parent.umask;
      p.cwd = parent.cwd;
      p.tty = parent.tty;
      p.nice = parent.nice;
      p.service = parent.service;
      p.env = o.env ?? new Map(parent.env);
      for (const s of parent.ignored) p.ignored.add(s);
      for (const [n, f] of parent.fds) this.dup(p, n, f);
    }
    this.procs.set(p.pid, p);
    return p;
  }

  // ---------- Descritores ----------
  dup(p: Proc, fd: number, f: OpenFile) {
    f.refs++;
    this.close(p, fd);
    p.fds.set(fd, f);
  }
  /** Instala um descritor recém-aberto (refs começa em 0). */
  put(p: Proc, fd: number, f: Omit<OpenFile, "refs" | "pos">) {
    const file: OpenFile = { ...f, refs: 0, pos: 0 };
    if (f.pipe) {
      if (f.r) f.pipe.readers++;
      if (f.w) f.pipe.writers++;
    }
    this.dup(p, fd, file);
  }
  close(p: Proc, fd: number) {
    const f = p.fds.get(fd);
    if (!f) return;
    p.fds.delete(fd);
    if (--f.refs > 0 || !f.pipe) return;
    if (f.r) f.pipe.readers--;
    if (f.w) f.pipe.writers--;
  }
  /** Arquivos apagados que algum programa ainda mantém abertos. */
  orphans(): Inode[] {
    const out = new Set<Inode>();
    for (const p of this.procs.values())
      for (const f of p.fds.values())
        if (f.node?.kind === "f" && f.node.was && !this.fs.inodes.has(f.node.ino)) out.add(f.node);
    return [...out];
  }
  isTty(p: Proc, fd: number): boolean {
    return p.fds.get(fd)?.dev === "tty";
  }

  write(p: Proc, fd: number, text: string) {
    const f = p.fds.get(fd);
    if (!f?.w) throw new BadFd(fd);
    if (f.dev === "null" || text === "") return;
    if (f.dev === "full") throw new FsError("ENOSPC", "write error");
    if (f.dev === "tty") {
      this.tty.write(text, fd === 2 ? 2 : 1);
      if (this.tty.size > 600_000) this.flood = true;
    } else if (f.sink) {
      if (f.sink.buf.length + text.length > FILE_CAP) throw new Runaway();
      f.sink.buf += text;
    } else if (f.pipe) {
      if (f.pipe.readers <= 0) throw new Killed(SIG.PIPE);
      f.pipe.buf += text;
    } else if (f.node) {
      const n = f.node;
      if (n.dyn) {
        p.files.store(n, text);
        return;
      }
      const data = n.data;
      if (data.length + text.length > FILE_CAP) throw new FsError("ENOSPC", "write error");
      if (n.size !== undefined) p.files.grow(n, text);
      else if (f.append || f.pos >= data.length) {
        p.files.store(
          n,
          (f.pos > data.length && !f.append ? data.padEnd(f.pos, "\0") : data) + text,
        );
        f.pos = n.data.length;
      } else {
        p.files.store(n, data.slice(0, f.pos) + text + data.slice(f.pos + text.length));
        f.pos += text.length;
      }
    }
  }
  /** Espera o leitor do canal alcançar quem escreve. */
  *drain(p: Proc, fd = 1): Co<void> {
    const pipe = p.fds.get(fd)?.pipe;
    while (pipe && pipe.buf.length > PIPE_CAP) {
      if (pipe.readers <= 0) throw new Killed(SIG.PIPE);
      yield { t: "write", pipe };
    }
  }

  /** Próximo trecho disponível; null no fim. */
  *read(p: Proc, fd: number): Co<string | null> {
    const f = p.fds.get(fd);
    if (!f?.r) throw new BadFd(fd);
    if (f.dev === "null" || f.dev === "full") return f.dev === "full" ? "\0".repeat(4096) : null;
    if (f.dev === "zero") return "\0".repeat(32768);
    if (f.dev === "random") {
      this.hiss(p, 4096);
      return this.random(4096);
    }
    if (f.dev === "tty") return yield* this.readTty(p);
    if (f.pipe) {
      const pipe = f.pipe;
      while (pipe.buf === "") {
        if (pipe.writers <= 0) return null;
        yield { t: "read", pipe };
      }
      const s = pipe.buf;
      pipe.buf = "";
      return s;
    }
    const data = f.text ?? (f.node ? p.files.content(f.node) : "");
    if (f.pos >= data.length) return null;
    const s = data.slice(f.pos);
    f.pos = data.length;
    return s;
  }
  *readAll(p: Proc, fd: number): Co<string> {
    let out = "";
    const { noise } = this;
    for (;;) {
      const s = yield* this.read(p, fd);
      if (s === null) return out;
      out += s;
      if (out.length > FILE_CAP || this.noise - noise > NOISE_CAP) throw new Runaway();
    }
  }
  /** Devolve ao descritor o que foi lido a mais. */
  unread(p: Proc, fd: number, rest: string) {
    const f = p.fds.get(fd);
    if (rest === "" || !f) return;
    if (f.pipe) f.pipe.buf = rest + f.pipe.buf;
    else if (f.dev === "tty") this.tty.input.unshift(rest.replace(/\n$/, ""));
    else f.pos -= rest.length;
  }
  /** Alguém mais segura este arquivo com `flock`? */
  locked(mine: OpenFile, kind: "ex" | "sh"): boolean {
    for (const p of this.procs.values())
      for (const f of p.fds.values())
        if (f !== mine && f.lock && f.node === mine.node && (f.lock === "ex" || kind === "ex"))
          return true;
    return false;
  }
  /** Uma linha, com o separador; o que sobra fica para o próximo leitor. */
  *readLine(p: Proc, fd: number, delim = "\n"): Co<string | null> {
    let out = "";
    const { noise } = this;
    for (;;) {
      const s = yield* this.read(p, fd);
      if (s === null) return out === "" ? null : out;
      const i = s.indexOf(delim);
      if (i < 0) {
        out += s;
        if (this.noise - noise > NOISE_CAP) throw new Runaway();
        continue;
      }
      this.unread(p, fd, s.slice(i + 1));
      return out + s.slice(0, i + 1);
    }
  }
  private *readTty(p: Proc): Co<string | null> {
    if (this.depth > 0) return null;
    for (;;) {
      if (p.pgid !== this.tty.fg && p.tty !== "?") {
        // Processo em segundo plano não lê o terminal: para até voltar com `fg`.
        this.signal(p, SIG.TTIN);
        yield { t: "tty" };
        continue;
      }
      const line = this.tty.input.shift();
      if (line !== undefined) return `${line}\n`;
      if (this.tty.eof > 0) {
        this.tty.eof--;
        return null;
      }
      yield { t: "tty", intr: true };
      if (p.pending.length > 0) throw new Interrupted();
    }
  }
  /** Bytes pseudoaleatórios, sempre os mesmos na mesma sequência de comandos. */
  random(n: number): string {
    let s = "";
    for (let i = 0; i < n; i++) {
      const b = Math.floor(this.sys.rand() * 256);
      s += String.fromCharCode(b < 128 ? b : 0xdc00 + b);
    }
    return s;
  }

  // ---------- Vida e morte ----------
  exit(p: Proc, code: number, sig = 0) {
    if (p.state === "Z") return;
    for (const fd of [...p.fds.keys()]) this.close(p, fd);
    p.task = undefined;
    p.wait = undefined;
    p.code = sig ? 128 + sig : code & 255;
    p.sig = sig;
    p.state = "Z";
    this.noise -= p.noise;
    this.shells.delete(p.pid);
    if (!p.service && this.sys.ports.some((x) => x.pid === p.pid))
      this.sys.ports = this.sys.ports.filter((x) => x.pid !== p.pid);
    for (const c of this.procs.values()) if (c.ppid === p.pid && c !== p) c.ppid = 1;
    const parent = this.procs.get(p.ppid);
    if (!parent?.task) this.procs.delete(p.pid);
    if (p.service) this.sys.exited(p);
  }
  /** Tira da tabela um filho que terminou. */
  reap(pid: number) {
    if (this.procs.get(pid)?.state === "Z") this.procs.delete(pid);
  }

  signal(p: Proc, sig: number) {
    if (sig === 0 || p.state === "Z") return;
    if (sig === SIG.KILL) {
      this.exit(p, 0, sig);
      return;
    }
    if (sig === SIG.CONT) {
      if (p.state === "T") p.state = "S";
      return;
    }
    if (p.ignored.has(sig)) return;
    if (p.traps?.(sig)) return;
    if (sig === SIG.STOP || sig === SIG.TSTP || sig === SIG.TTIN || sig === 22) {
      p.state = "T";
      return;
    }
    if (sig === SIG.CHLD || sig === 23 || sig === 28) return;
    // O init não morre, e o processo do próprio serviço avisa o systemd.
    if (p.pid === 1) return;
    // Serviço que só fica de pé relê a configuração com HUP, USR1 e USR2 em vez de morrer.
    if (!p.task && p.service && [1, 10, 12].includes(sig)) return;
    this.exit(p, 0, sig);
  }
  signalGroup(pgid: number, sig: number) {
    for (const p of [...this.procs.values()]) if (p.pgid === pgid) this.signal(p, sig);
  }

  /**
   * Ctrl+C e Ctrl+Z: vão para o grupo da frente. Se ele acabou de terminar, quem recebe é o shell
   * que o esperava: sem isso, um laço de comandos rápidos nunca pararia.
   */
  keyboard(sig: number) {
    const group = [...this.procs.values()].filter((p) => p.pgid === this.tty.fg);
    const live = group.filter((p) => p.state !== "Z");
    if (live.length > 0) for (const p of live) this.signal(p, sig);
    else {
      const sh =
        this.procs.get(group[0]?.ppid ?? 0) ?? this.procs.get(Math.max(...this.shells.keys()));
      if (!sh) return;
      this.tty.fg = sh.pgid;
      this.signal(sh, sig);
    }
  }

  // ---------- Agendador ----------
  private ready(p: Proc): boolean {
    if (!p.task || p.running || p.state === "T" || p.state === "Z") return false;
    const w = p.wait;
    if (p.pending.length > 0 && (!w || ("intr" in w && w.intr))) return true;
    switch (w?.t) {
      case undefined:
      case "run":
      case "turn":
        return true;
      case "sleep":
        return this.now >= w.until;
      case "read":
        return w.pipe.buf !== "" || w.pipe.writers <= 0;
      case "write":
        return w.pipe.buf.length <= PIPE_CAP || w.pipe.readers <= 0;
      case "child":
        if (w.until !== undefined && this.now >= w.until) return true;
        return w.pids.some((pid) => {
          const c = this.procs.get(pid);
          return !c || c.state === "Z" || c.state === "T";
        });
      case "tty":
        return p.pgid === this.tty.fg && (this.tty.input.length > 0 || this.tty.eof > 0);
      case "screen":
        return this.tty.answer !== undefined;
    }
  }

  private burst(p: Proc, max: number): number {
    let n = 0;
    p.state = "R";
    p.running = true;
    try {
      while (n < max && p.task) {
        n++;
        const r = p.task.next();
        if (r.done) {
          this.exit(p, r.value ?? 0);
          break;
        }
        p.wait = r.value;
        // Pode ter recebido um sinal durante o próprio passo.
        if ((p.state as string) !== "R" || p.wait.t === "turn") break;
        p.running = false;
        const go = this.ready(p);
        p.running = true;
        if (!go) break;
      }
    } catch (e) {
      if (e instanceof Runaway) {
        this.runaway = true;
        this.exit(p, 0, SIG.INT);
      } else this.fault(p, e);
    } finally {
      p.running = false;
      if (p.state === "R") p.state = "S";
    }
    return n;
  }

  /** Exceção que escapou de um processo. */
  fault(p: Proc, e: unknown) {
    if (e instanceof Quit) this.exit(p, e.code);
    else if (e instanceof Killed) this.exit(p, 0, e.sig);
    else if (e instanceof FsError || e instanceof BadFd) {
      const where =
        e instanceof FsError && e.path ? `${e.path}: ` : e instanceof BadFd ? "write error: " : "";
      this.complain(p, `${p.comm}: ${where}${e.message}\n`);
      this.exit(p, 1);
    } else {
      this.unsupported = true;
      const what = e instanceof Error ? e.message : String(e);
      this.complain(
        p,
        `[simulador] Falha interna em \`${p.comm}\` (${what}). O erro é do simulador, não seu.\n`,
      );
      this.exit(p, 1);
    }
  }
  private complain(p: Proc, msg: string) {
    try {
      this.write(p, 2, msg);
    } catch {
      // Sem onde reclamar.
    }
  }

  /** `p` é este processo ou descende dele? */
  under(p: Proc, root: number): boolean {
    for (let q: Proc | undefined = p; q; q = this.procs.get(q.ppid)) {
      if (q.pid === root) return true;
      if (q.ppid === q.pid) return false;
    }
    return false;
  }

  /**
   * Faz a máquina andar até alguém precisar da pessoa ou do tempo.
   * `patience`: quanto o relógio virtual pode avançar sozinho, em ms.
   */
  run(o: {
    patience: number;
    steps: number;
    /** Quem está na frente. Sem isto, é o grupo que segura o terminal. */
    front?: (p: Proc) => boolean;
    done?: () => boolean;
  }): "input" | "time" | "screen" | "idle" | "done" {
    const start = this.now;
    let steps = 0;
    // O que roda em segundo plano divide uma cota: não pode deixar o terminal lento.
    let spare = 12_000;
    for (const p of this.procs.values()) p.quota = QUOTA;
    const front = o.front ?? ((p: Proc) => p.pgid === this.tty.fg);
    // Numa espera dentro de outra (a tarefa do cron, um `$(...)`), quem está por fora fica parado.
    const waits = o.front !== undefined && !(this.whole && this.depth === 1);
    for (;;) {
      if (o.done?.()) return "done";
      let ran = false;
      for (const p of [...this.procs.values()]) {
        if (!this.ready(p)) continue;
        const bg = !front(p);
        if (bg && (waits || p.quota <= 0 || spare <= 0)) continue;
        const before = this.work;
        const n = this.burst(p, bg ? Math.min(500, p.quota) : 2000) + this.work - before;
        if (bg) {
          p.quota -= n;
          spare -= n;
        } else steps += n;
        ran = true;
        if (steps > o.steps || this.flood) {
          this.flood = false;
          throw new Runaway();
        }
        if (o.done?.()) return "done";
      }
      if (ran) continue;
      let next = Number.POSITIVE_INFINITY;
      for (const p of this.procs.values()) {
        if (!p.task || p.state === "T") continue;
        if (waits && !front(p)) continue;
        if (p.wait?.t === "screen") return "screen";
        if (p.wait?.t === "tty" && p.pgid === this.tty.fg) return "input";
        // Quem já passou da hora e não andou gastou a cota: não segura o relógio.
        if (p.wait?.t === "sleep" && p.wait.until > this.now) next = Math.min(next, p.wait.until);
        if (p.wait?.t === "child" && p.wait.until !== undefined)
          next = Math.min(next, p.wait.until);
      }
      if (next === Number.POSITIVE_INFINITY) return "idle";
      // O serviço que reinicia no meio da espera precisa andar a partir da hora dele.
      const stop = this.nextStop();
      if (stop > this.now) next = Math.min(next, stop);
      if (next - start > o.patience) {
        this.advance(start + o.patience);
        return "time";
      }
      this.advance(next);
    }
  }
  advance(to: number) {
    const from = this.now;
    if (to <= from) return;
    this.fs.now = to;
    this.onTime(from, to);
  }

  /** Roda um filho até o fim, de dentro de um comando comum. `also`: quem mais anda enquanto isso. */
  finish(p: Proc, also?: (q: Proc) => boolean): number {
    this.hold([p], 7 * 86400_000, also);
    if (p.state !== "Z") this.exit(p, 1);
    this.reap(p.pid);
    return p.code;
  }
  /** Espera estes processos por até `patience` ms do relógio. Devolve se todos terminaram. */
  hold(list: Proc[], patience: number, also?: (q: Proc) => boolean): boolean {
    const over = () => list.every((p) => p.state === "Z" || !this.procs.has(p.pid));
    const until = this.now + patience;
    this.depth++;
    try {
      const end = this.run({
        patience,
        steps: 120_000,
        front: (q) => list.some((p) => this.under(q, p.pid)) || (also?.(q) ?? false),
        done: over,
      });
      // Todos parados à espera de quem não vem: o prazo passa do mesmo jeito.
      if (end !== "done" && patience < 86400_000) this.advance(until);
    } catch (e) {
      if (!(e instanceof Runaway)) throw e;
      this.runaway = true;
      for (const p of list) {
        for (const c of [...this.procs.values()])
          if (c !== p && this.under(c, p.pid)) this.exit(c, 0, SIG.KILL);
        this.exit(p, 0, SIG.KILL);
      }
    } finally {
      this.depth--;
    }
    return over();
  }
}

/** Largura de um texto na tela: conta caracteres, com acento combinado valendo zero. */
export const width = (s: string): number =>
  byteLen(s) === s.length ? s.length : [...s.normalize("NFC")].length;
