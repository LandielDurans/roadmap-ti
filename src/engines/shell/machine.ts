// A máquina vista de fora: recebe o que a pessoa digita, devolve o que a tela mostra e confere objetivos.
import type { ShellSetup, TerminalExercise } from "@/domain/lesson";
import { Accounts } from "./accounts";
import { strip } from "./ansi";
import { applySetup, bare, powerOn } from "./boot";
import { complete } from "./complete";
import { Cron } from "./cron";
import type { Inode } from "./fs";
import { type Builder, builder, elf, NOW } from "./image";
import { syslogTo } from "./journal";
import { Kernel, Proc, Runaway, type Screen, SIG } from "./kernel";
import { load, simulated } from "./loader";
import { wire } from "./proc";
import type { Shell } from "./shell";
import { Systemd } from "./systemd";
import { shareNginx } from "./web";

/** O que o terminal espera agora. */
export type Mode =
  /** Prompt do shell. */
  | "prompt"
  /** O comando digitado ainda não acabou (aspas, `if` ou heredoc abertos). */
  | "more"
  /** Um programa pediu uma resposta. */
  | "input"
  /** Um programa pediu uma senha: não mostre o que se digita. */
  | "secret"
  /** Há um programa em primeiro plano, sem pedir nada. */
  | "running"
  /** Editor ou paginador aberto. */
  | "screen"
  /** A sessão terminou (`exit`). */
  | "closed";
export interface Chunk {
  fd: 1 | 2;
  /** Texto com cores ANSI, como o terminal recebe. */
  text: string;
}
export interface ShellOutput {
  stdout: string;
  stderr: string;
  code: number;
  /** O comando existe no Linux, mas não neste simulador: não é erro da pessoa. */
  unsupported?: boolean;
  /** `clear`: a tela limpa o histórico. */
  clear?: boolean;
  /** A mesma saída, na ordem em que apareceu e com cores. */
  chunks?: Chunk[];
}
export interface Machine {
  /** Uma linha de comando, com pipes, redirecionamentos, variáveis e controle de fluxo. */
  exec(line: string): ShellOutput;
  /** "ana@lab:~$". Vazio enquanto um programa está em primeiro plano. */
  prompt(): string;
  /** Opções para Tab: comandos, caminhos e variáveis. */
  complete(line: string, cursor: number): { start: number; options: string[] };
  /** Resultado de cada `goal.check`, sem alterar a máquina. */
  check(goals: TerminalExercise["goals"]): { name: string; pass: boolean; hint?: string }[];
  mode(): Mode;
  /** Editor ou paginador aberto, quando `mode()` é "screen". */
  screen(): Screen | undefined;
  /** Fecha a tela cheia: `save` é o texto a gravar, `stay` mantém o editor aberto. */
  answer(a: { save: string | null; stay?: boolean }): ShellOutput;
  /** Ctrl+C, Ctrl+Z e Ctrl+D. */
  key(k: "c" | "z" | "d"): ShellOutput;
  /** Deixa passar `ms` do relógio da máquina enquanto um programa roda em primeiro plano. */
  wait(ms?: number): ShellOutput;
  resize(cols: number, rows: number): void;
  /** Comandos da sessão, do mais antigo ao mais novo, para as setas. */
  history(): readonly string[];
}

const STEPS = 200_000;

/** Liga as peças a um núcleo: programas, systemd, cron, registro e /proc. */
function connect(k: Kernel, b: Builder): Systemd {
  load(k);
  const sd = new Systemd(k);
  sd.runs = simulated;
  k.systemd = sd;
  k.nextStop = () => sd.nextRestart();
  const cron = new Cron(k);
  syslogTo(k, () => k.sys.units.get("rsyslog.service")?.active === "active");
  let firing = false;
  k.onTime = (from, to) => {
    const outer = !firing;
    firing = true;
    try {
      sd.tick(from, to);
    } finally {
      if (outer) firing = false;
    }
    // Dentro de um disparo o cron espera: quem está por fora atende o intervalo todo, uma vez só.
    if (outer)
      cron.tick(from, Math.max(to, k.now), k.sys.units.get("cron.service")?.active === "active");
  };
  const net = b.files.look("/proc/self/net") ?? b.files.look("/proc/1/net");
  wire(k, net?.ino ?? 0);
  return sd;
}
/** Cópia da máquina inteira. Os processos vão sem o que estavam executando. */
function copy(k: Kernel): { k: Kernel; b: Builder } {
  const fs = k.fs.clone();
  const n = new Kernel(fs);
  n.accounts = new Accounts(fs);
  n.sys = k.sys.clone(n);
  n.nextPid = k.nextPid;
  const gone = new Map<Inode, Inode>();
  for (const p of k.procs.values()) {
    const q = new Proc(n, p.pid, [...p.argv]);
    const {
      ppid,
      pgid,
      uid,
      ruid,
      gid,
      groups,
      umask,
      cwd,
      tty,
      state,
      start,
      cpu,
      time,
      rss,
      vsz,
      nice,
      code,
      sig,
      service,
    } = p;
    Object.assign(q, {
      ppid,
      pgid,
      uid,
      ruid,
      gid,
      groups,
      umask,
      cwd,
      tty,
      state,
      start,
      cpu,
      time,
      rss,
      vsz,
      nice,
      code,
      sig,
      service,
      env: new Map(p.env),
    });
    // Os arquivos abertos vão junto: o `lsof` e o `df` da cópia dependem deles.
    for (const [fd, f] of p.fds) {
      const same = f.node && (fs.inodes.get(f.node.ino) ?? gone.get(f.node) ?? { ...f.node });
      if (same && f.node) gone.set(f.node, same);
      n.put(q, fd, {
        r: f.r,
        w: f.w,
        append: f.append,
        node: same,
        dev: f.dev,
        sink: f.pipe || f.sink || f.text !== undefined ? { buf: "" } : undefined,
      });
    }
    n.procs.set(p.pid, q);
  }
  // O /proc da cópia nasce de novo, ligado aos processos dela.
  const b = builder(fs);
  shareNginx(k, n);
  n.whole = true;
  return { k: n, b };
}

export function createMachine(setup: ShellSetup): Machine {
  const { k, b } = bare(setup);
  const sd = connect(k, b);
  powerOn(k, b, sd);
  k.fs.now = NOW - 47 * 60_000;
  const { user, cwd } = applySetup(k, b, sd, setup);
  const { tty } = k;
  let main: Proc | undefined;
  let typed: string[] = [];
  let lastOut = "";

  /** Entra na máquina: sessão SSH, shell de login e os arquivos de partida. */
  const login = () => {
    const u = k.accounts.user(user);
    if (!u) throw new Error(`o usuário ${user} não existe mais`);
    const top = Math.max(...k.procs.keys(), 1397);
    k.nextPid = top + 1;
    const sshd = [...k.procs.values()].find((p) => p.service === "ssh.service") ?? k.procs.get(1);
    const priv = k.spawn(sshd, { argv: [`sshd: ${u.name} [priv]`], env: new Map() });
    Object.assign(priv, { pgid: priv.pid, service: undefined, rss: 10_900, vsz: 14_900 });
    k.nextPid += 22;
    const conn = k.spawn(priv, { argv: [`sshd: ${u.name}@pts/0`], env: new Map() });
    Object.assign(conn, {
      uid: u.uid,
      ruid: u.uid,
      gid: u.gid,
      pgid: priv.pid,
      rss: 6700,
      vsz: 14_900,
    });
    k.nextPid += 10;
    const env = new Map([
      ["SHELL", u.shell],
      ["PWD", u.home],
      ["LOGNAME", u.name],
      ["HOME", u.home],
      ["LANG", "C.UTF-8"],
      ["TERM", "xterm-256color"],
      ["USER", u.name],
      ["SSH_CLIENT", "192.168.56.1 50522 22"],
      ["SSH_CONNECTION", "192.168.56.1 50522 192.168.56.10 22"],
      ["SSH_TTY", "/dev/pts/0"],
      ["XDG_SESSION_ID", "3"],
      ["XDG_RUNTIME_DIR", `/run/user/${u.uid}`],
      [
        "PATH",
        "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin",
      ],
    ]);
    const p = k.spawn(conn, { argv: ["-bash"], env });
    Object.assign(p, {
      uid: u.uid,
      ruid: u.uid,
      gid: u.gid,
      groups: k.accounts.groupsOf(u),
      umask: k.accounts.umaskOf(u),
      pgid: p.pid,
      tty: "pts/0",
      cwd: k.fs.inodes.size && b.files.isDir(u.home) ? u.home : "/",
      rss: 5100,
      vsz: 8700,
    });
    const about = { pid: priv.pid, unit: "ssh.service" };
    k.sys.log(
      "sshd",
      `Accepted publickey for ${u.name} from 192.168.56.1 port 50522 ssh2: ED25519 SHA256:3qXgW0bqk7cJd1TzJm9vY5sQ8nHfR2eLwPoAu6ZtKcE`,
      about,
    );
    k.sys.log(
      "sshd",
      `pam_unix(sshd:session): session opened for user ${u.name}(uid=${u.uid}) by ${u.name}(uid=0)`,
      about,
    );
    k.sys.log("systemd-logind", `New session 3 of user ${u.name}.`, {
      pid: 713,
      unit: "systemd-logind.service",
    });
    for (const l of k.sys.logins) l.out ??= k.now;
    k.sys.logins.push({ user: u.name, tty: "pts/0", from: "192.168.56.1", at: k.now });
    tty.fg = p.pid;
    for (const fd of [0, 1, 2]) k.put(p, fd, { r: fd === 0, w: fd !== 0, dev: "tty" });
    main = p;
    p.task = k.loader(p, "/usr/bin/bash", ["-bash"]);
    p.argv = ["-bash"];
    pump();
    const sh = k.shells.get(p.pid);
    if (cwd !== u.home && sh && b.files.isDir(cwd)) {
      p.cwd = cwd;
      sh.vars.set("PWD", cwd);
      tty.prompt = sh.promptText(sh.vars.get("PS1") ?? "\\$ ");
    }
    tty.chunks = [];
    tty.size = 0;
  };

  const mode = (): Mode => {
    if (!main || !k.procs.has(main.pid) || main.state === "Z") return "closed";
    if (tty.screen) return "screen";
    for (const p of k.procs.values())
      if (p.task && p.wait?.t === "tty" && p.pgid === tty.fg && p.state !== "T")
        return tty.prompt === undefined
          ? tty.secret
            ? "secret"
            : "input"
          : tty.more
            ? "more"
            : "prompt";
    return "running";
  };
  /** O shell com quem a pessoa está falando (pode ser o de um `su`). */
  const shell = (): Shell | undefined => {
    let best: Shell | undefined;
    for (const [pid, s] of k.shells)
      if (s.interactive && k.procs.get(pid)?.task && (!best || pid > best.proc.pid)) best = s;
    return best;
  };
  function pump(patience = 10_000) {
    try {
      k.run({ patience, steps: STEPS });
    } catch (e) {
      if (!(e instanceof Runaway)) throw e;
      halt();
    }
  }
  /** Laço sem fim: interrompe como a pessoa faria e encurta o que já saiu na tela. */
  function halt() {
    const all = tty.chunks;
    const text = all.map((c) => c.text).join("");
    if (text.length > 24_000) {
      const cut = text.slice(-12_000);
      tty.chunks = [
        {
          fd: 1,
          text: `[simulador] A saída passou do limite; estas são as últimas linhas.\n${cut.slice(cut.indexOf("\n") + 1)}`,
        },
      ];
    }
    for (let i = 0; i < 4; i++) {
      if (i < 2) k.keyboard(SIG.INT);
      else
        for (const p of [...k.procs.values()])
          if (p.pgid === tty.fg && p !== main) k.exit(p, 0, SIG.KILL);
      try {
        k.run({ patience: 1000, steps: 60_000 });
        break;
      } catch (e) {
        if (!(e instanceof Runaway)) throw e;
        tty.chunks = tty.chunks.slice(0, 1);
      }
    }
    k.runaway = true;
  }
  const begin = () => {
    tty.chunks = [];
    tty.size = 0;
    k.unsupported = k.clearScreen = k.runaway = false;
  };
  const collect = (): ShellOutput => {
    if (k.runaway) tty.write("[simulador] Interrompido: isso não ia terminar sozinho.\n", 2);
    const chunks = tty.chunks.map((c) => ({ ...c }));
    const join = (fd: 1 | 2) =>
      strip(
        chunks
          .filter((c) => c.fd === fd)
          .map((c) => c.text)
          .join(""),
      );
    const out: ShellOutput = {
      stdout: join(1),
      stderr: join(2),
      code: shell()?.status ?? main?.code ?? 0,
      chunks,
    };
    if (k.unsupported) out.unsupported = true;
    if (k.clearScreen) out.clear = true;
    lastOut = strip(chunks.map((c) => c.text).join(""));
    return out;
  };
  /** Cada comando toma um ou dois segundos do relógio da máquina, sempre iguais. */
  const think = (line: string) =>
    k.advance(k.now + 900 + ((line.length * 137 + typed.length * 61) % 1200));

  const feed = (text: string) => {
    if (mode() === "screen") {
      tty.answer = { save: null };
      pump();
    }
    if (mode() === "running" && !k.shells.get(main?.pid ?? 0)?.jobs.length) pump(600_000);
    tty.input.push(...text.split("\n"));
    pump();
    for (let i = 0; i < 40 && tty.input.length > 0 && mode() !== "closed"; i++) {
      if (tty.screen) tty.answer = { save: null };
      const left = tty.input.length;
      pump(600_000);
      if (tty.input.length === left && mode() === "running") {
        // Um programa sem fim está na frente e não lê o teclado.
        k.keyboard(SIG.INT);
        pump();
      }
    }
    tty.input = [];
  };

  k.fs.now = NOW - 12 * 60_000;
  for (const [from, to] of [
    [29, 27.4],
    [7.5, 5.2],
  ] as const)
    k.sys.logins.push({
      user,
      tty: "pts/0",
      from: "192.168.56.1",
      at: NOW - from * 3600_000,
      out: NOW - to * 3600_000,
    });
  login();
  k.fs.now = NOW;
  sd.reload();

  return {
    exec(line) {
      begin();
      if (mode() === "closed") login();
      if (line === "\x03" || line === "\x1a" || line === "\x04")
        return this.key(line === "\x03" ? "c" : line === "\x1a" ? "z" : "d");
      const m = mode();
      if (m !== "secret") typed.push(line);
      if (typed.length > 2000) typed = typed.slice(-1000);
      think(line);
      feed(line);
      return collect();
    },
    prompt() {
      const m = mode();
      return m === "prompt" || m === "more" ? strip(tty.prompt ?? "").replace(/ $/, "") : "";
    },
    complete: (line, cursor) => {
      const sh = shell();
      return sh && mode() !== "closed"
        ? complete(sh, line, cursor)
        : { start: cursor, options: [] };
    },
    check: (goals) =>
      goals.map((g) => {
        const { k: n, b: nb } = copy(k);
        connect(n, nb);
        const sh = shell();
        n.lab = {
          typed,
          out: lastOut,
          vars: (name) => sh?.vars.get(name),
          exported: (name) => sh?.vars.find(name)?.exported === true,
          alias: (name) => sh?.aliases.get(name),
          func: (name) => sh?.funcs.has(name) === true,
          cwd: sh?.proc.cwd ?? "/",
          user: n.accounts.userName(sh?.proc.uid ?? 0),
          jobs: sh?.jobs.length ?? 0,
        };
        nb.put("/usr/local/bin/lab", elf("lab"), 0o755);
        const p = n.spawn(n.procs.get(1), {
          argv: ["bash", "-c", g.check],
          env: new Map([
            ["HOME", "/root"],
            ["USER", "root"],
            ["LOGNAME", "root"],
            ["PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"],
            ["LANG", "C.UTF-8"],
            ["TERM", "dumb"],
          ]),
        });
        Object.assign(p, {
          uid: 0,
          ruid: 0,
          gid: 0,
          groups: [0],
          tty: "?",
          pgid: p.pid,
          cwd: nb.files.isDir(cwd) ? cwd : "/",
        });
        n.put(p, 0, { r: true, w: false, dev: "null" });
        const sink = { buf: "" };
        for (const fd of [1, 2]) n.put(p, fd, { r: false, w: true, sink });
        let pass = false;
        try {
          p.task = n.loader(p, "/usr/bin/bash", p.argv);
          pass = n.finish(p) === 0;
        } catch {
          pass = false;
        }
        return { name: g.name, pass, hint: g.hint };
      }),
    mode,
    screen: () => tty.screen,
    answer(a) {
      begin();
      tty.answer = a;
      pump();
      return collect();
    },
    key(which) {
      begin();
      if (mode() === "closed") return collect();
      if (tty.screen) return this.answer({ save: null });
      if (which === "d") {
        if (mode() !== "running") tty.eof = 1;
      } else {
        if (mode() !== "prompt" || which === "c") tty.write(which === "c" ? "^C\n" : "^Z\n", 1);
        tty.input = [];
        tty.secret = false;
        k.keyboard(which === "c" ? SIG.INT : SIG.TSTP);
      }
      pump();
      tty.eof = 0;
      return collect();
    },
    wait(ms = 5000) {
      begin();
      pump(ms);
      return collect();
    },
    resize(cols, rows) {
      tty.cols = Math.max(20, Math.floor(cols));
      tty.rows = Math.max(5, Math.floor(rows));
    },
    history: () => shell()?.history ?? typed,
  };
}
