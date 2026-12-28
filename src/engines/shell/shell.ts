// O bash: executa a árvore de comandos, com subshells, trabalhos, armadilhas e modos (`set -e`…).
import { BUILTINS } from "./builtins";
import { Cmd, searchPath } from "./cmd";
import { commandText, describeJob, exportedText, pipeText } from "./deparse";
import { calc, evalArith, one, pattern, words } from "./expand";
import { FsError, type Inode } from "./fs";
import { globMatch } from "./glob";
import { expandHistory } from "./history";
import {
  BadFd,
  type Co,
  Interrupted,
  type Kernel,
  Killed,
  type OpenFile,
  Pipe,
  type Proc,
  Quit,
  SIG,
  SIG_TEXT,
  SIGNALS,
  signalNumber,
} from "./kernel";
import { notFound } from "./known";
import { toJs } from "./regex";
import {
  type AndOr,
  type Assign,
  type Cond,
  Incomplete,
  isAssign,
  type List,
  type Node,
  NotHere,
  Parser,
  type Pipeline,
  type Redir,
  SyntaxFail,
  type Word,
} from "./syntax";
import { compareTest, unaryTest } from "./testexpr";
import { MathError, ShellError, Vars } from "./vars";

export class ExitShell extends Error {
  constructor(readonly code: number) {
    super("exit");
  }
}
export class Jump extends Error {
  constructor(
    readonly kind: "break" | "continue" | "return",
    public count: number,
  ) {
    super(kind);
  }
}
/** Ctrl+C num shell interativo: abandona a linha inteira. */
class Interrupt extends Error {}

export interface Job {
  id: number;
  pgid: number;
  procs: Proc[];
  src: string;
  /** Último estado mostrado à pessoa. */
  told: string;
  nohup?: boolean;
}

const DECLARE = new Set(["declare", "typeset", "local", "export", "readonly"]);
/** Opções de `set`: letra → nome longo. */
export const SET_FLAGS: Record<string, string> = {
  a: "allexport",
  b: "notify",
  e: "errexit",
  f: "noglob",
  h: "hashall",
  k: "keyword",
  m: "monitor",
  n: "noexec",
  u: "nounset",
  v: "verbose",
  x: "xtrace",
  B: "braceexpand",
  C: "noclobber",
  E: "errtrace",
  H: "histexpand",
  P: "physical",
  T: "functrace",
};
const SHOPTS_ON = [
  "checkwinsize",
  "cmdhist",
  "complete_fullquote",
  "expand_aliases",
  "extquote",
  "force_fignore",
  "globasciiranges",
  "globskipdots",
  "interactive_comments",
  "patsub_replacement",
  "progcomp",
  "promptvars",
  "sourcepath",
];

export class Shell {
  vars = new Vars();
  funcs = new Map<string, Extract<Node, { k: "func" }>>();
  aliases = new Map<string, string>();
  args: string[] = [];
  name = "bash";
  flags = new Set(["h", "B"]);
  pipefail = false;
  shopts = new Set(SHOPTS_ON);
  status = 0;
  lastBg = 0;
  jobs: Job[] = [];
  /** A lista de trabalhos veio do shell de cima, só para consulta. */
  guest = false;
  traps = new Map<string, string>();
  interactive = false;
  login = false;
  line = 1;
  /** `bash -c`, script ou arquivo lido com `source`. */
  history: string[] = [];
  /** Pilha de `pushd`. */
  dirs: string[] = [];
  /** Dentro de condição: `set -e` não vale. */
  private cond = 0;
  private callDepth = 0;
  /** Funções em andamento e arquivos abertos com `source`: nome, arquivo e linha de quem chamou. */
  frames: { name: string; src: string; line: number }[] = [];
  /** Funções marcadas com `export -f`. */
  sharedFuncs = new Set<string>();
  /** Arquivo em que cada função nasceu. */
  private born = new Map<string, string>();
  /** `$_`: a última palavra do comando anterior. */
  private lastArg: string | undefined;
  /** Comando simples mais recente, para `$BASH_COMMAND` num `trap`. */
  private latest?: Node;
  /** Script em execução. Vazio no prompt e no `bash -c`. */
  script?: string;
  private loops = 0;
  sourced = 0;
  /** `eval` em andamento: não encerra o script em erro de sintaxe, mas `return` não vale. */
  evals = 0;
  sub = 0;
  /** Tabela do `hash`: onde cada programa já usado foi achado. Só o `hash -r` ou outro PATH esquece. */
  hashed = new Map<string, { path: string; hits: number }>();
  private hashedFor?: string;
  /** Nome da máquina quando este shell abriu: o prompt só muda numa sessão nova. */
  private host = "";
  private inTrap = false;
  private temps: number[] = [];
  private later: { body: List; node: Inode; depth: number }[] = [];
  private startedAt: number;
  private seed = 0;
  warnedExit = false;

  constructor(
    readonly k: Kernel,
    readonly proc: Proc,
  ) {
    this.startedAt = k.now;
    k.shells.set(proc.pid, this);
    this.wire();
  }
  private wire() {
    this.vars.special = (n) => this.special(n);
    this.vars.stack = (n) => this.stack(n);
    this.vars.calc = (e) => String(evalArith(this, e));
    this.proc.traps = (sig) => this.onSignal(sig);
  }

  flag(f: string) {
    return this.flags.has(f);
  }
  shopt(name: string) {
    return this.shopts.has(name);
  }

  /** Este processo é o `sh` do Debian e do Ubuntu: sem as extensões do bash. */
  dash = false;

  /** Variáveis de partida de um shell novo, a partir do ambiente. */
  /** O que um programa recebe: variáveis e funções exportadas. */
  environment(): Map<string, string> {
    const env = this.vars.exported();
    for (const n of this.sharedFuncs) {
      const f = this.funcs.get(n);
      if (f) env.set(`BASH_FUNC_${n}%%`, exportedText(f));
    }
    return env;
  }
  init(env: Map<string, string>) {
    for (const [k, v] of env) {
      const shared = this.dash ? undefined : /^BASH_FUNC_(.+)%%$/.exec(k)?.[1];
      if (shared) {
        const f = new Parser(`${shared} ${v}`).next()?.[0]?.first.cmds[0];
        if (f?.k === "func") {
          this.funcs.set(shared, f);
          this.born.set(shared, "environment");
          this.sharedFuncs.add(shared);
        }
        continue;
      }
      this.vars.set(k, v);
      this.vars.slot(k).exported = true;
    }
    const put = (k: string, v: string, o: { x?: boolean; r?: boolean } = {}) => {
      const slot = this.vars.slot(k);
      slot.value = v;
      if (o.x) slot.exported = true;
      if (o.r) slot.readonly = true;
    };
    put("PWD", this.logicalCwd(env.get("PWD")), { x: true });
    put("SHLVL", String(Number(env.get("SHLVL") ?? 0) + 1), { x: true });
    put("IFS", " \t\n");
    put("PS4", "+ ");
    put("OPTIND", "1");
    put("PPID", String(this.proc.ppid), { r: !this.dash });
    if (this.dash) {
      this.flags.delete("B");
      this.shopts.delete("extglob");
      if (!this.vars.get("PATH"))
        put("PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin");
      return;
    }
    this.host = this.k.sys.hostname;
    put("UID", String(this.proc.ruid), { r: true });
    put("EUID", String(this.proc.uid), { r: true });
    put("HOSTNAME", this.k.sys.hostname);
    put("HOSTTYPE", "x86_64");
    put("OSTYPE", "linux-gnu");
    put("MACHTYPE", "x86_64-pc-linux-gnu");
    put("BASH", "/usr/bin/bash");
    put("BASH_VERSION", "5.2.21(1)-release");
    this.vars.setList(
      "BASH_VERSINFO",
      ["5", "2", "21", "1", "release", "x86_64-pc-linux-gnu"].map((x) => [undefined, x]),
    );
    if (!this.vars.get("PATH"))
      put("PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin");
    if (!this.vars.get("TERM")) put("TERM", "dumb");
  }
  private logicalCwd(pwd: string | undefined): string {
    try {
      if (pwd?.startsWith("/") && this.proc.files.real(pwd) === this.proc.cwd) return pwd;
    } catch {
      // PWD herdado não vale mais: usa o caminho físico.
    }
    return this.proc.cwd;
  }

  private special(name: string): string | undefined {
    if (this.dash) return name === "LINENO" ? String(this.line) : undefined;
    switch (name) {
      case "RANDOM":
        if (this.vars.find("RANDOM")?.value !== undefined) {
          this.seed = Number(this.vars.find("RANDOM")?.value) || 0;
          this.vars.unset("RANDOM");
        }
        this.seed = (this.seed || this.proc.pid) * 1103515245 + 12345;
        this.seed %= 2147483648;
        return String(Math.floor(this.seed / 65536) % 32768);
      case "SECONDS":
        return String(
          Math.floor((this.k.now - this.startedAt) / 1000) +
            Number(this.vars.find("SECONDS")?.value ?? 0),
        );
      case "_":
        return this.lastArg;
      case "LINENO":
        return String(this.line);
      case "BASHPID":
        return String(this.proc.pid);
      case "BASH_SUBSHELL":
        return String(this.sub);
      case "BASH_COMMAND":
        return this.latest && commandText(this.latest);
      case "EPOCHSECONDS":
        return String(Math.floor(this.k.now / 1000));
      default:
        return undefined;
    }
  }
  /** Quem chamou quem, do mais recente ao mais antigo. */
  private stack(name: string): string[] | undefined {
    if (this.dash || !/^(FUNCNAME|BASH_SOURCE|BASH_LINENO)$/.test(name)) return undefined;
    const all = [...this.frames].reverse();
    if (this.script !== undefined) all.push({ name: "main", src: this.script, line: 0 });
    if (name === "BASH_SOURCE") return all.map((f) => f.src);
    if (name === "BASH_LINENO") return all.map((f) => String(f.line));
    return this.inFunction ? all.map((f) => f.name) : [];
  }
  /** Valor de um parâmetro qualquer: variável, posicional ou especial. */
  lookup(name: string): string | undefined {
    if (/^\d+$/.test(name)) return name === "0" ? this.name : this.args[Number(name) - 1];
    switch (name) {
      case "#":
        return String(this.args.length);
      case "?":
        return String(this.status);
      case "$":
        return String(this.pidOfMain);
      case "!":
        return this.lastBg ? String(this.lastBg) : "";
      case "-":
        return `${["h", "i", "m", "B", "H", "s"].filter((f) => this.flags.has(f) || (this.interactive && "imHs".includes(f))).join("")}${["e", "f", "u", "v", "x", "C", "a", "n", "E", "c"].filter((f) => this.flags.has(f)).join("")}`;
      default:
        return this.vars.get(name);
    }
  }
  pidOfMain = 0;

  // ---------- Mensagens ----------
  /** Arquivo aberto por `source`, se houver. */
  from?: string;
  where(): string {
    if (this.dash) return `${this.name}: ${this.line}: `;
    return this.interactive ? this.tag() : `${this.name}: line ${this.line}: `;
  }
  /** "bash: " no prompt, "-bash: " quando a sessão é de login, como no SSH. */
  tag = () => `${this.name.replace(/.*\//, "")}: `;
  errTo(p: Proc, msg: string) {
    if (p.fds.get(2)?.w) this.k.write(p, 2, `${msg}\n`);
  }
  err(msg: string) {
    this.errTo(this.proc, this.where() + (this.dash ? asDash(msg) : msg));
  }

  // ---------- Sinais ----------
  private onSignal(sig: number): boolean {
    const name = SIGNALS[sig] ?? "";
    const trap = this.traps.get(name);
    if (trap === "") return true;
    if (trap !== undefined || (this.interactive && sig === SIG.INT)) {
      this.proc.pending.push(sig);
      return true;
    }
    if (this.interactive) return [SIG.TERM, SIG.QUIT, SIG.TSTP, SIG.TTIN, 22].includes(sig as 15);
    // Sem armadilha para este sinal, mas o EXIT ainda precisa rodar.
    if (
      this.traps.has("EXIT") &&
      ![SIG.STOP, SIG.TSTP, SIG.TTIN, 22, SIG.CHLD, 23, 28].includes(sig as 19)
    ) {
      this.proc.pending.push(sig);
      return true;
    }
    return false;
  }
  *signals(): Co<void> {
    while (this.proc.pending.length > 0) {
      const sig = this.proc.pending.shift() as number;
      const trap = this.traps.get(SIGNALS[sig] ?? "");
      if (trap !== undefined) yield* this.trap(trap);
      else if (this.interactive) throw new Interrupt();
      else {
        yield* this.exitTrap();
        throw new Killed(sig);
      }
    }
  }
  /** `line`: no ERR, `$LINENO` é a linha do comando que falhou. */
  *trap(src: string, line?: number): Co<void> {
    const status = this.status;
    const old = this.inTrap;
    this.inTrap = true;
    try {
      yield* this.source(src, { line });
    } finally {
      this.inTrap = old;
    }
    this.status = status;
  }
  *exitTrap(): Co<void> {
    const t = this.traps.get("EXIT");
    if (t === undefined || t === "") return;
    this.traps.delete("EXIT");
    // O sinal que trouxe até aqui já foi atendido: não pode interromper a própria armadilha.
    this.proc.pending = [];
    yield* this.trap(t);
  }

  // ---------- Ciclo de vida ----------
  /** Corpo de um processo de shell: roda, trata a saída e devolve o código. */
  *main(run: () => Co<unknown>): Co {
    let code: number;
    try {
      yield* run();
      code = this.status;
    } catch (e) {
      code = this.caught(e);
    }
    this.status = code;
    try {
      yield* this.exitTrap();
      code = this.status;
    } catch (e) {
      code = this.caught(e);
    }
    this.cleanup();
    return code;
  }
  private caught(e: unknown): number {
    if (e instanceof ExitShell) return e.code;
    if (e instanceof Jump) return this.status;
    if (e instanceof ShellError) {
      this.err(e.message);
      if (this.dash) return 2;
      return e.status === 127 && !this.flag("c") ? 1 : e.status;
    }
    if (e instanceof NotHere) return this.notHere(e);
    if (e instanceof SyntaxFail) {
      this.syntax(e);
      return 2;
    }
    throw e;
  }
  notHere(e: NotHere): number {
    this.k.unsupported = true;
    this.errTo(this.proc, `[simulador] Isso existe no bash, mas não aqui. ${e.message}`);
    return 2;
  }
  private syntax(e: SyntaxFail, src?: string, first = 1) {
    if (this.dash) {
      const { token: t, want } = e;
      const what = t === "newline" || t === "redirection" ? t : `"${t}"`;
      const text = t ? `${what} unexpected${want ? ` (expecting "${want}")` : ""}` : e.message;
      const at = this.interactive ? this.line : e.line;
      const kind = text === "Bad substitution" ? "" : "Syntax error: ";
      this.errTo(this.proc, `${this.name}: ${at}: ${kind}${text}`);
      return;
    }
    const at = this.interactive
      ? `${this.tag()}${this.from ? `${this.from}: line ${e.line}: ` : ""}`
      : `${this.from ?? this.name}: ${this.inCommand() ? "-c: " : ""}line ${e.line}: `;
    for (const m of e.message.split("\n")) this.errTo(this.proc, at + m);
    if (!this.interactive && src !== undefined && e.message.includes("near unexpected"))
      this.errTo(this.proc, `${at}\`${src.split("\n")[e.line - first] ?? ""}'`);
  }
  /** O texto acabou com algo aberto. */
  private incomplete(e: Incomplete, src: string) {
    const open = e.open === "heredoc" ? undefined : e.open;
    if (this.dash) {
      this.line = open ? e.line : (src.match(/\n/g) ?? []).length + 1;
      const want = e.want ?? open;
      this.err(
        `Syntax error: ${
          open === '"' || open === "'"
            ? "Unterminated quoted string"
            : open === "}"
              ? "Missing '}'"
              : open === "`"
                ? "EOF in backquote substitution"
                : `end of file unexpected${want ? ` (expecting "${want}")` : ""}`
        }`,
      );
      return;
    }
    this.line = open ? e.line : src.replace(/\n$/, "").split("\n").length + 1;
    const text = open
      ? `unexpected EOF while looking for matching \`${open}'`
      : "syntax error: unexpected end of file";
    if (this.inCommand()) this.errTo(this.proc, `${this.name}: -c: line ${this.line}: ${text}`);
    else if (this.interactive && this.from) this.err(`${this.from}: line ${this.line}: ${text}`);
    else this.err(text);
  }
  /** Lendo o texto de `bash -c`: só o erro de sintaxe diz isso. */
  private inCommand = () => this.flag("c") && this.sourced + this.evals === 0 && !this.inTrap;
  private cleanup(from = 0) {
    for (const fd of this.temps.splice(from)) this.k.close(this.proc, fd);
  }

  /** Lê e executa um texto, comando a comando: o que vem antes do erro de sintaxe já rodou. */
  *source(src: string, o: { line?: number; check?: boolean } = {}): Co<void> {
    const parser = new Parser(
      src,
      o.line ?? 1,
      this.shopt("expand_aliases") && this.aliases.size > 0
        ? (n) => this.aliases.get(n)
        : undefined,
      () => this.shopt("extglob"),
      this.dash,
    );
    const outer = this.line;
    for (;;) {
      let list: List | null;
      try {
        list = parser.next();
      } catch (e) {
        if (e instanceof Incomplete) {
          this.incomplete(e, src);
        } else if (e instanceof SyntaxFail) this.syntax(e, src, o.line);
        else throw e;
        this.status = 2;
        if (!o.check && this.sourced + this.evals === 0 && !this.inTrap) throw new ExitShell(2);
        return;
      }
      if (!list) break;
      if (this.flag("v")) this.errTo(this.proc, src.split("\n")[this.line - 1] ?? "");
      if (o.check || this.flag("n")) continue;
      const { cond, callDepth } = this;
      try {
        yield* this.list(list);
      } catch (e) {
        // Erro de expansão ou de atribuição descarta só o comando inteiro em que apareceu.
        if (!(e instanceof ShellError) || e.fatal || e.status > 1 || this.dash) throw e;
        this.err(e.message);
        this.status = e.status;
        this.cond = cond;
        this.callDepth = callDepth;
      }
    }
    if (this.sourced + this.evals > 0 || this.inTrap) this.line = outer;
  }

  *interact(): Co {
    this.interactive = true;
    this.pidOfMain = this.proc.pid;
    this.flags.add("H").add("m");
    // No Ubuntu, quem liga o extglob do terminal é o bash-completion.
    this.shopts.add("extglob");
    const { tty } = this.k;
    for (;;) {
      try {
        yield* this.signals();
        this.report();
        tty.fg = this.proc.pgid;
        const list = yield* this.nextCommand();
        if (list === null) {
          if (this.jobs.some((j) => this.stateOf(j).startsWith("Stopped")) && !this.warnedExit) {
            this.errTo(this.proc, "There are stopped jobs.");
            this.warnedExit = true;
            continue;
          }
          this.errTo(this.proc, this.login ? "logout" : "exit");
          throw new ExitShell(this.status);
        }
        this.line = 1;
        yield* this.list(list);
      } catch (e) {
        this.cond = 0;
        this.loops = 0;
        if (e instanceof Interrupt || e instanceof Interrupted) {
          this.proc.pending = [];
          this.status = 130;
        } else if (e instanceof ExitShell) {
          tty.fg = this.proc.pgid;
          this.status = e.code;
          try {
            yield* this.exitTrap();
          } catch (x) {
            if (!(x instanceof ExitShell)) throw x;
          }
          this.saveHistory();
          this.cleanup();
          return this.status;
        } else if (
          e instanceof ShellError ||
          e instanceof NotHere ||
          e instanceof Jump ||
          e instanceof SyntaxFail
        )
          this.status = this.caught(e);
        else if (e instanceof FsError || e instanceof BadFd) {
          this.err(e.message);
          this.status = 1;
        } else throw e;
      }
    }
  }
  private *nextCommand(): Co<List | null> {
    const { tty } = this.k;
    let text = "";
    let open: string | undefined;
    for (;;) {
      if (text === "") {
        const pc = this.vars.get("PROMPT_COMMAND");
        if (pc) yield* this.trap(pc);
      }
      tty.prompt = this.promptText(
        this.vars.get(text === "" ? "PS1" : "PS2") ?? (text === "" ? "\\s-\\v\\$ " : "> "),
      );
      tty.more = text !== "";
      let line = yield* this.k.readLine(this.proc, 0);
      tty.prompt = undefined;
      if (line === null) {
        if (text === "") return null;
        this.err("syntax error: unexpected end of file");
        this.status = 2;
        return [];
      }
      line = line.replace(/\n$/, "");
      this.warnedExit = false;
      // Dentro de um `<<FIM` não há histórico: `#!/bin/bash` é só texto.
      if (this.flag("H") && /[!^]/.test(line) && open !== "heredoc") {
        const h = expandHistory(line, this.history, open);
        if ("error" in h) {
          this.err(h.error);
          if (text === "") return [];
          continue;
        }
        if (h.text !== line) this.errTo(this.proc, h.text);
        line = h.text;
        if (h.printOnly) {
          this.remember(line);
          return [];
        }
      }
      text = text === "" ? line : `${text}\n${line}`;
      if (text.trim() === "") return [];
      try {
        const p = new Parser(text, 1, (n) => this.aliases.get(n), undefined, this.dash);
        const out: List = [];
        for (let l = p.next(); l; l = p.next()) out.push(...l);
        this.remember(text);
        return out;
      } catch (e) {
        if (e instanceof Incomplete) {
          open = e.open;
          continue;
        }
        this.remember(text);
        if (e instanceof SyntaxFail) {
          this.syntax(e);
          this.status = 2;
          return [];
        }
        throw e;
      }
    }
  }
  private remember(text: string) {
    const control = this.vars.get("HISTCONTROL") ?? "";
    if (/ignore(space|both)/.test(control) && text.startsWith(" ")) return;
    if (/ignore(dups|both)/.test(control) && this.history[this.history.length - 1] === text) return;
    this.history.push(text);
  }
  private saveHistory() {
    const file = this.vars.get("HISTFILE");
    if (!file) return;
    try {
      this.proc.files.write(file, this.history.map((h) => `${h}\n`).join(""), 0o600);
    } catch {
      // Pasta sem permissão: o bash também desiste calado.
    }
  }
  /** PS1 e companhia. */
  promptText(ps: string): string {
    const user = this.k.accounts.userName(this.proc.uid);
    const home = this.vars.get("HOME") ?? "";
    const cwd = this.vars.get("PWD") ?? this.proc.cwd;
    const short =
      home !== "" && home !== "/" && (cwd === home || cwd.startsWith(`${home}/`))
        ? `~${cwd.slice(home.length)}`
        : cwd;
    const date = new Date(this.k.now + this.k.sys.tzOffset(this.vars.get("TZ")) * 60_000);
    const two = (n: number) => String(n).padStart(2, "0");
    const text = ps.replace(/\\(\[|\]|[0-7]{3}|D\{[^}]*\}|[\s\S])/g, (all, c: string) => {
      switch (c[0]) {
        case "u":
          return user;
        case "h":
          return this.host.split(".")[0] ?? "";
        case "H":
          return this.host;
        case "w":
          return short;
        case "W":
          return short === "~" ? "~" : short === "/" ? "/" : (short.split("/").pop() ?? "");
        case "$":
          return this.proc.uid === 0 ? "#" : "$";
        case "n":
          return "\n";
        case "r":
          return "\r";
        case "e":
          return "\x1b";
        case "a":
        case "[":
        case "]":
          return "";
        case "t":
          return `${two(date.getUTCHours())}:${two(date.getUTCMinutes())}:${two(date.getUTCSeconds())}`;
        case "A":
          return `${two(date.getUTCHours())}:${two(date.getUTCMinutes())}`;
        case "d":
          return date
            .toUTCString()
            .slice(0, 11)
            .replace(/^(\w+), (\d+) (\w+)$/, "$1 $3 $2");
        case "j":
          return String(this.jobs.length);
        case "s":
          return "bash";
        case "v":
          return "5.2";
        case "V":
          return "5.2.21";
        case "!":
        case "#":
          return String(this.history.length + 1);
        case "\\":
          return "\\";
        default:
          return /^[0-7]{3}$/.test(c) ? String.fromCharCode(Number.parseInt(c, 8)) : all;
      }
    });
    if (!/[$`]/.test(text)) return text;
    // Expansões no prompt: variáveis e, no caso de `$(…)`, um subshell na hora.
    try {
      const w = new Parser(`"${text.replace(/"/g, '\\"')}"`).word();
      if (!w) return text;
      const gen = one(this, w);
      const status = this.status;
      const holder = this.k.spawn(this.proc, { argv: ["bash"] });
      let result = text;
      holder.task = (function* (): Co {
        result = yield* gen;
        return 0;
      })();
      this.k.finish(holder);
      this.status = status;
      return result;
    } catch {
      return text;
    }
  }

  // ---------- Execução ----------
  *list(list: List): Co<void> {
    for (const ao of list) {
      yield* this.signals();
      if (ao.bg) yield* this.background(ao);
      else yield* this.andOr(ao);
    }
  }
  private *andOr(ao: AndOr): Co<void> {
    const last = ao.rest.length;
    if (last > 0) this.cond++;
    let depth = last > 0 ? 1 : 0;
    try {
      yield* this.pipeline(ao.first);
      for (const [i, r] of ao.rest.entries()) {
        if ((this.status === 0) !== (r.op === "&&")) continue;
        // Só o último da lista conta para o `set -e`.
        if (i === last - 1) {
          this.cond--;
          depth = 0;
        }
        yield* this.pipeline(r.pipe);
      }
    } finally {
      this.cond -= depth;
    }
  }
  private *pipeline(p: Pipeline): Co<void> {
    const t0 = this.k.now;
    if (p.neg) this.cond++;
    try {
      if (p.cmds.length === 1) yield* this.command(p.cmds[0] as Node, pipeText(p));
      else yield* this.pipe(p);
    } finally {
      if (p.neg) this.cond--;
    }
    if (p.neg) this.status = this.status === 0 ? 1 : 0;
    if (p.timed) {
      const s = (this.k.now - t0) / 1000 + 0.004;
      const fmt = (n: number) => `${Math.floor(n / 60)}m${(n % 60).toFixed(3)}s`;
      this.errTo(
        this.proc,
        p.plain
          ? `real ${s.toFixed(2)}\nuser 0.00\nsys 0.00`
          : `\nreal\t${fmt(s)}\nuser\t0m0.002s\nsys\t0m0.002s`,
      );
    }
  }

  /** Cópia deste shell num processo filho. */
  fork(o: { pgid?: number; argv?: string[] } = {}): Shell {
    if (this.k.procs.size > 400)
      throw new ShellError("fork: retry: Resource temporarily unavailable", false, 254);
    const p = this.k.spawn(this.proc, {
      argv: o.argv ?? this.proc.argv,
      pgid: o.pgid,
      env: this.environment(),
    });
    const s = new Shell(this.k, p);
    s.vars = this.vars.clone();
    s.wire();
    s.host = this.host;
    s.hashedFor = this.hashedFor;
    s.hashed = new Map([...this.hashed].map(([k, v]) => [k, { ...v }]));
    s.funcs = new Map(this.funcs);
    s.sharedFuncs = new Set(this.sharedFuncs);
    s.aliases = new Map(this.aliases);
    s.args = this.args;
    s.name = this.name;
    s.flags = new Set([...this.flags].filter((f) => f !== "m" && f !== "H"));
    s.pipefail = this.pipefail;
    s.shopts = new Set(this.shopts);
    s.status = this.status;
    s.lastBg = this.lastBg;
    s.line = this.line;
    s.cond = this.cond;
    s.sub = this.sub + 1;
    s.frames = [...this.frames];
    s.born = new Map(this.born);
    s.script = this.script;
    s.from = this.from;
    s.callDepth = this.callDepth;
    s.pidOfMain = this.pidOfMain;
    s.dirs = this.dirs;
    s.sourced = this.sourced;
    s.evals = this.evals;
    s.quiet = this.interactive || this.quiet;
    s.history = this.history;
    // Sinal ignorado continua ignorado no filho; armadilha com comando volta ao padrão.
    for (const [sig, cmd] of this.traps) if (cmd === "") s.traps.set(sig, "");
    return s;
  }
  /** Subshell de um shell interativo: mensagens com o nome do shell em vez de número de linha. */
  private quiet = false;

  private *pipe(p: Pipeline): Co<void> {
    const kids: Proc[] = [];
    let input: Pipe | undefined;
    const group = this.interactive;
    for (const [i, node] of p.cmds.entries()) {
      const s = this.fork({ pgid: group ? (kids[0]?.pid ?? this.k.nextPid) : undefined });
      s.interactiveMessages(this);
      s.lendJobs(this);
      if (input) this.k.put(s.proc, 0, { r: true, w: false, pipe: input });
      if (i < p.cmds.length - 1) {
        input = new Pipe();
        const w: OpenFile = { refs: 0, r: false, w: true, pos: 0, pipe: input };
        input.writers++;
        // O leitor só existe na próxima volta; segura a ponta para o canal não parecer quebrado.
        input.readers++;
        this.k.dup(s.proc, 1, w);
        if (p.both[i]) this.k.dup(s.proc, 2, w);
      }
      s.proc.task = s.main(() => s.command(node, pipeText(p), true));
      kids.push(s.proc);
      // Agora o leitor de verdade já abriu o canal anterior: solta a ponta emprestada.
      const prev = i > 0 ? [...s.proc.fds.values()].find((f) => f.pipe && f.r)?.pipe : undefined;
      if (prev) prev.readers--;
    }
    yield* this.foreground(kids, pipeText(p));
    const last = p.cmds[p.cmds.length - 1];
    if (last && !this.inTrap) this.latest = last;
    if (last) this.line = last.line;
    const codes = kids.map((c) => c.code);
    this.vars.setList(
      "PIPESTATUS",
      codes.map((c) => [undefined, String(c)]),
    );
    if (this.stopped) return;
    this.status = this.pipefail
      ? (codes.findLast((c) => c !== 0) ?? 0)
      : (codes[codes.length - 1] ?? 0);
    yield* this.errexit();
  }
  interactiveMessages(parent: Shell) {
    if (parent.interactive || parent.quiet) this.where = this.tag;
  }

  private stopped = false;
  /** Espera um grupo em primeiro plano; Ctrl+Z vira trabalho parado. */
  private *foreground(kids: Proc[], src: string): Co<void> {
    const { k } = this;
    this.stopped = false;
    const group = this.interactive && kids[0] && kids[0].pgid !== this.proc.pgid;
    if (group) k.tty.fg = kids[0]?.pgid ?? 0;
    for (;;) {
      const live = kids.filter((c) => c.state !== "Z" && k.procs.has(c.pid));
      if (live.length === 0) break;
      if (this.interactive && live.some((c) => c.state === "T")) {
        const job = this.addJob(kids, src);
        job.told = "Stopped";
        k.tty.fg = this.proc.pgid;
        this.errTo(this.proc, `\n${this.jobLine(job)}`);
        this.status = 148;
        this.stopped = true;
        return;
      }
      yield { t: "child", pids: live.map((c) => c.pid) };
    }
    if (group) k.tty.fg = this.proc.pgid;
    for (const c of kids) k.reap(c.pid);
    // O sinal pegou o script junto com o programa: ele encerra aqui, com o `$?` de antes.
    if (!this.interactive && this.proc.pending.some((x) => !this.traps.has(SIGNALS[x] ?? "")))
      yield* this.signals();
    const last = kids[kids.length - 1];
    if (!last) return;
    this.status = last.code;
    if (this.interactive && kids.some((c) => c.sig === SIG.INT)) throw new Interrupt();
    const text = SIG_TEXT[last.sig];
    if (text)
      this.errTo(
        this.proc,
        this.interactive
          ? text
          : `${this.where()}${String(last.pid).padStart(5)} ${text.padEnd(23)} ${src}`,
      );
    // A armadilha roda logo depois do programa, antes de o `set -e` ou o fim do script encerrarem.
    if (!this.interactive) yield* this.signals();
  }

  // ---------- Trabalhos ----------
  addJob(procs: Proc[], src: string): Job {
    const id = Math.max(0, ...this.jobs.map((j) => j.id)) + 1;
    const job: Job = { id, pgid: procs[0]?.pgid ?? 0, procs, src, told: "" };
    this.jobs.push(job);
    return job;
  }
  /** `kill $(jobs -p)` e `jobs | wc -l`: o filho enxerga os trabalhos, mas não é dono deles. */
  private lendJobs(from: Shell) {
    this.jobs = [...from.jobs];
    this.guest = true;
  }
  stateOf(j: Job): string {
    if (j.procs.some((p) => p.state === "T")) return "Stopped";
    if (j.procs.some((p) => p.state !== "Z" && this.k.procs.has(p.pid))) return "Running";
    const last = j.procs[j.procs.length - 1];
    if (last?.sig)
      return SIG_TEXT[last.sig] ?? (last.sig === SIG.INT ? "Interrupt" : `Signal ${last.sig}`);
    return last?.code ? `Exit ${last.code}` : "Done";
  }
  jobMark(j: Job): string {
    const order = [...this.jobs].sort(
      (a, b) =>
        Number(this.stateOf(b) === "Stopped") - Number(this.stateOf(a) === "Stopped") ||
        b.id - a.id,
    );
    return order[0] === j ? "+" : order[1] === j ? "-" : " ";
  }
  jobLine(j: Job, pids = false): string {
    const st = this.stateOf(j);
    return `[${j.id}]${this.jobMark(j)}  ${pids ? `${j.pgid} ` : ""}${st.padEnd(24)}${j.src}${st === "Running" ? " &" : ""}`;
  }
  /** Antes do prompt: conta o que terminou em segundo plano. */
  report() {
    for (const j of [...this.jobs]) {
      const st = this.stateOf(j);
      if (st === "Running" || st === "Stopped") {
        if (st === "Stopped" && j.told !== "Stopped") this.errTo(this.proc, `\n${this.jobLine(j)}`);
        j.told = st;
        continue;
      }
      if (this.interactive) this.errTo(this.proc, this.jobLine(j));
      this.dropJob(j);
    }
  }
  /** Códigos de saída de trabalhos que já saíram da lista, para o `wait`. */
  doneCodes = new Map<number, number>();
  /** Posição do `getopts` dentro de opções juntas (`-abc`). */
  optState = { ind: 1, pos: 1 };
  dropJob(j: Job) {
    for (const p of j.procs) {
      this.doneCodes.set(p.pid, p.code);
      this.k.reap(p.pid);
    }
    this.jobs = this.jobs.filter((x) => x !== j);
  }
  findJob(spec: string): Job | undefined {
    const s = spec.replace(/^%/, "");
    if (s === "" || s === "%" || s === "+") return this.jobs.find((j) => this.jobMark(j) === "+");
    if (s === "-") return this.jobs.find((j) => this.jobMark(j) === "-") ?? this.jobs[0];
    if (/^\d+$/.test(s)) return this.jobs.find((j) => j.id === Number(s));
    return this.jobs.find((j) =>
      s.startsWith("?") ? j.src.includes(s.slice(1)) : j.src.startsWith(s),
    );
  }
  /** `fg`: devolve o trabalho ao terminal. */
  *resume(j: Job): Co<void> {
    this.jobs = this.jobs.filter((x) => x !== j);
    this.k.tty.fg = j.pgid;
    this.k.signalGroup(j.pgid, SIG.CONT);
    yield* this.foreground(j.procs, j.src);
  }

  private *background(ao: AndOr): Co<void> {
    const s = this.fork({ pgid: this.interactive ? this.k.nextPid : undefined });
    s.interactiveMessages(this);
    if (!this.interactive) {
      s.proc.ignored.add(SIG.INT);
      s.proc.ignored.add(SIG.QUIT);
      this.k.put(s.proc, 0, { r: true, w: false, dev: "null" });
    }
    const only =
      ao.rest.length === 0 && ao.first.cmds.length === 1 && !ao.first.neg
        ? ao.first.cmds[0]
        : undefined;
    s.proc.task = s.main(() => (only ? s.command(only, describeJob(ao), true) : s.andOr(ao)));
    const job = this.addJob([s.proc], describeJob(ao));
    this.lastBg = s.proc.pid;
    if (this.interactive) this.errTo(this.proc, `[${job.id}] ${s.proc.pid}`);
    this.status = 0;
    // O filho começa antes do próximo comando, como quase sempre acontece numa máquina de verdade.
    for (let i = 0; i < 2; i++) yield { t: "turn" };
  }

  /** `$(…)`: a saída do corpo num subshell. */
  *capture(body: List): Co<string> {
    const only =
      body.length === 1 && body[0]?.rest.length === 0 && body[0].first.cmds.length === 1
        ? body[0].first.cmds[0]
        : undefined;
    if (
      only?.k === "simple" &&
      only.words.length === 0 &&
      only.redirs.length === 1 &&
      only.redirs[0]?.op === "<"
    ) {
      const path = yield* one(this, only.redirs[0].target);
      try {
        return this.proc.files.read(path);
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
        this.err(`${path}: ${e.message}`);
        this.status = 1;
        return "";
      }
    }
    const sink = { buf: "" };
    const s = this.fork();
    s.interactiveMessages(this);
    if (!this.flag("E")) s.cond = 0;
    // O `set -e` não entra em `$(…)`, a não ser com `shopt -s inherit_errexit`.
    if (!this.dash && !this.shopt("inherit_errexit")) s.flags.delete("e");
    s.lendJobs(this);
    this.k.put(s.proc, 1, { r: false, w: true, sink });
    s.proc.task = s.main(() => s.list(body));
    yield* this.waitChild(s.proc);
    this.status = s.proc.code;
    this.subStatus = s.proc.code;
    return sink.buf;
  }
  private subStatus: number | undefined;
  private *waitChild(p: Proc): Co<void> {
    while (p.state !== "Z" && this.k.procs.has(p.pid)) yield { t: "child", pids: [p.pid] };
    this.k.reap(p.pid);
    if (this.interactive && p.sig === SIG.INT) throw new Interrupt();
  }
  /** `<(…)` e `>(…)`: um descritor aberto, que o programa acha em /dev/fd. */
  *processSub(dir: "<" | ">", body: List): Co<string> {
    let text = "";
    if (dir === "<") {
      const { status } = this;
      const pid = this.k.nextPid;
      text = yield* this.capture(body);
      // `$!` e `wait $!` enxergam quem rodou dentro do `<(…)`; `$?` não muda.
      this.lastBg = pid;
      this.doneCodes.set(pid, this.status);
      this.status = status;
    }
    let fd = 63;
    while (this.proc.fds.has(fd)) fd--;
    const node = this.k.fs.make("f", 0o600, this.proc.uid, this.proc.gid, text);
    this.k.put(this.proc, fd, { r: true, w: true, node, sub: true });
    this.temps.push(fd);
    if (dir === ">") this.later.push({ body, node, depth: this.temps.length });
    return `/dev/fd/${fd}`;
  }
  private *flushProcessSubs(from: number): Co<void> {
    const todo = this.later.filter((x) => x.depth > from);
    this.later = this.later.filter((x) => x.depth <= from);
    const status = this.status;
    for (const { body, node } of todo) {
      const s = this.fork();
      this.k.put(s.proc, 0, { r: true, w: false, text: node.data });
      s.proc.task = s.main(() => s.list(body));
      yield* this.waitChild(s.proc);
      this.lastBg = s.proc.pid;
      this.doneCodes.set(s.proc.pid, s.proc.code);
    }
    this.status = status;
    this.cleanup(from);
  }

  private *errexit(): Co<void> {
    if (this.status === 0 || this.cond > 0) return;
    const t = this.traps.get("ERR");
    if (t && !this.inTrap && (this.callDepth === 0 || this.flag("E")))
      yield* this.trap(t, this.line);
    if (this.flag("e")) throw new ExitShell(this.status);
  }

  /** `tail`: este processo já é o filho; um programa externo toma o lugar dele. */
  *command(node: Node, src = "", tail = false): Co<void> {
    this.line = node.line;
    const temps = this.temps.length;
    if (++this.k.work % 8 === 0) yield { t: "run" };
    if (!this.inTrap && !/^(group|if|while|func)$/.test(node.k)) this.latest = node;
    if (node.k === "simple") {
      yield* this.simple(node, src, tail);
      this.line = node.line;
      if (this.temps.length > temps) yield* this.flushProcessSubs(temps);
      if (!this.stopped) yield* this.errexit();
      this.stopped = false;
      return;
    }
    if (node.k === "func") {
      if (this.vars.find(node.name)?.readonly)
        throw new ShellError(`${node.name}: readonly function`);
      this.funcs.set(node.name, node);
      this.born.set(node.name, this.from ?? this.script ?? (this.interactive ? "main" : this.name));
      this.status = 0;
      return;
    }
    let undo: (() => void) | undefined;
    if (node.redirs.length > 0) {
      try {
        undo = yield* this.redirectSelf(node.redirs);
      } catch (e) {
        this.status = this.redirError(this.proc, e);
        yield* this.errexit();
        return;
      }
    }
    try {
      yield* this.compound(node, src);
    } finally {
      undo?.();
    }
    if (this.temps.length > temps) yield* this.flushProcessSubs(temps);
    if (node.k === "subshell" || node.k === "cond" || node.k === "arith") yield* this.errexit();
  }

  private *compound(node: Node, src: string): Co<void> {
    switch (node.k) {
      case "group":
        yield* this.list(node.body);
        return;
      case "subshell": {
        const s = this.fork({ pgid: this.interactive ? this.k.nextPid : undefined });
        s.interactiveMessages(this);
        s.proc.task = s.main(() => s.list(node.body));
        yield* this.foreground([s.proc], src);
        return;
      }
      case "if":
        for (const c of node.clauses) {
          if (yield* this.test(c.cond)) {
            yield* this.list(c.body);
            return;
          }
        }
        // No `else`, `$?` ainda é o código da condição que falhou.
        if (node.other) yield* this.list(node.other);
        else this.status = 0;
        return;
      case "while": {
        let status = 0;
        yield* this.loop(function* (this: Shell) {
          if ((yield* this.test(node.cond)) === node.until) return false;
          this.status = 0;
          yield* this.list(node.body);
          status = this.status;
          return true;
        });
        this.status = status;
        return;
      }
      case "for": {
        const items = node.words ? yield* words(this, node.words) : this.args;
        this.status = 0;
        let i = 0;
        yield* this.loop(function* (this: Shell) {
          if (i >= items.length) return false;
          if (this.flag("x"))
            this.trace(`for ${node.name} in ${node.words?.map((w) => w.raw).join(" ") ?? '"$@"'}`);
          this.vars.set(node.name, items[i++] as string);
          yield* this.list(node.body);
          return true;
        });
        return;
      }
      case "cfor": {
        if ((yield* this.math("((", calc(this, node.init))) === undefined) return;
        this.status = 0;
        let first = true;
        yield* this.loop(function* (this: Shell) {
          if (!first && (yield* this.math("((", calc(this, node.step))) === undefined) return false;
          first = false;
          if (node.test.raw.trim() !== "" && !(yield* this.math("((", calc(this, node.test))))
            return false;
          yield* this.list(node.body);
          return true;
        });
        return;
      }
      case "select": {
        const items = node.words ? yield* words(this, node.words) : this.args;
        const menu = items.map((s, i) => `${i + 1}) ${s}`).join("\n");
        this.errTo(this.proc, menu);
        yield* this.loop(function* (this: Shell) {
          this.k.write(this.proc, 2, this.vars.get("PS3") ?? "#? ");
          const line = yield* this.k.readLine(this.proc, 0);
          if (line === null) return false;
          const answer = line.replace(/\n$/, "");
          if (answer === "") {
            this.errTo(this.proc, menu);
            return true;
          }
          this.vars.set("REPLY", answer);
          this.vars.set(node.name, items[Number(answer) - 1] ?? "");
          yield* this.list(node.body);
          return true;
        });
        return;
      }
      case "case": {
        const value = yield* one(this, node.word);
        if (this.flag("x")) this.trace(`case ${node.word.raw} in`);
        this.status = 0;
        let fall = false;
        for (const item of node.items) {
          let hit = fall;
          for (const p of hit ? [] : item.pats) {
            if (globMatch(yield* pattern(this, p), value, this.shopt("nocasematch"))) {
              hit = true;
              break;
            }
          }
          if (!hit) continue;
          yield* this.list(item.body);
          fall = item.end === ";&";
          if (item.end === ";;") return;
        }
        return;
      }
      case "cond":
        this.status = (yield* this.math("[[", this.condition(node.expr))) ? 0 : 1;
        return;
      case "arith": {
        const v = yield* this.math("((", calc(this, node.expr));
        if (this.flag("x")) this.trace(`((${node.expr.raw}))`);
        this.status = v ? 0 : 1;
        return;
      }
      default:
    }
  }
  /** Erro de conta em `((…))` e `[[…]]` é só código 1: o resto da linha continua. */
  private *math<T>(where: string, work: Co<T>): Co<T | undefined> {
    try {
      return yield* work;
    } catch (e) {
      if (!(e instanceof MathError)) throw e;
      this.err(`${where}: ${e.message}`);
      this.status = 1;
      return undefined;
    }
  }
  private *test(cond: List): Co<boolean> {
    this.cond++;
    try {
      yield* this.list(cond);
    } finally {
      this.cond--;
    }
    return this.status === 0;
  }
  private *loop(step: (this: Shell) => Co<boolean>): Co<void> {
    this.loops++;
    try {
      for (;;) {
        if (++this.k.work % 8 === 0) yield { t: "run" };
        yield* this.signals();
        try {
          if (!(yield* step.call(this))) return;
        } catch (e) {
          if (!(e instanceof Jump) || e.kind === "return") throw e;
          if (--e.count > 0 && this.loops > 1) throw e;
          if (e.kind === "break") return;
        }
      }
    } finally {
      this.loops--;
    }
  }
  get inLoop() {
    return this.loops > 0;
  }
  get inFunction() {
    return this.callDepth > 0;
  }

  private *condition(c: Cond): Co<boolean> {
    switch (c.c) {
      case "and":
        return (yield* this.condition(c.a)) && (yield* this.condition(c.b));
      case "or":
        return (yield* this.condition(c.a)) || (yield* this.condition(c.b));
      case "not":
        return !(yield* this.condition(c.a));
      case "word":
        return (yield* one(this, c.a)) !== "";
      case "un": {
        if (c.op === "-v") return this.isSet(yield* one(this, c.a));
        if (c.op === "-o") return this.optionOn(yield* one(this, c.a));
        return unaryTest(this.proc, c.op, yield* one(this, c.a)) ?? false;
      }
      case "bin": {
        const a = yield* one(this, c.a);
        const nocase = this.shopt("nocasematch");
        if (c.op === "=" || c.op === "==" || c.op === "!=") {
          const hit = globMatch(yield* pattern(this, c.b), a, nocase);
          if (this.flag("x")) this.trace(`[[ ${a || "''"} ${c.op} ${c.b.raw} ]]`);
          return hit === (c.op !== "!=");
        }
        if (c.op === "=~") {
          // O que estava entre aspas vale como texto literal na expressão regular.
          let src = "";
          for (const p of c.b.parts) {
            const s = yield* one(this, { parts: [p], raw: "" });
            src +=
              p.t === "lit" || p.t === "param" || p.t === "cmd"
                ? s
                : s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
          }
          let re: RegExp;
          try {
            re = toJs(src, { ere: true, icase: nocase });
          } catch {
            this.status = 2;
            throw new ShellError("syntax error in regular expression", false, 2);
          }
          const m = re.exec(a);
          this.vars.setList(
            "BASH_REMATCH",
            (m ? [...m] : []).map((x) => [undefined, x ?? ""]),
          );
          return m !== null;
        }
        const b = yield* one(this, c.b);
        if (/^-(eq|ne|lt|le|gt|ge)$/.test(c.op)) {
          const [x, y] = [evalArith(this, a), evalArith(this, b)];
          return (
            {
              "-eq": x === y,
              "-ne": x !== y,
              "-lt": x < y,
              "-le": x <= y,
              "-gt": x > y,
              "-ge": x >= y,
            }[c.op] ?? false
          );
        }
        return compareTest(this.proc, a, c.op, b) ?? false;
      }
    }
  }
  isSet(name: string): boolean {
    const m = /^(\w+)\[(.*)\]$/.exec(name);
    if (m) {
      if (m[2] === "@" || m[2] === "*") return this.vars.values(m[1] as string).length > 0;
      const map = this.vars.find(m[1] as string)?.map;
      return (
        this.vars.item(
          m[1] as string,
          map ? (m[2] as string) : Number(evalArith(this, m[2] as string)),
        ) !== undefined
      );
    }
    return this.lookup(name) !== undefined;
  }
  optionOn(name: string): boolean {
    if (name === "pipefail") return this.pipefail;
    const letter = Object.keys(SET_FLAGS).find((k) => SET_FLAGS[k] === name);
    return letter !== undefined && this.flags.has(letter);
  }

  trace(text: string) {
    const ps4 = this.vars.get("PS4") ?? "+ ";
    this.errTo(this.proc, `${(ps4[0] ?? "+").repeat(this.sub + 1)}${ps4.slice(1)}${text}`);
  }

  // ---------- Comando simples ----------
  *assignOne(a: Assign, local = false): Co<string> {
    const index = a.index
      ? this.vars.find(a.name)?.map
        ? yield* one(this, a.index)
        : Number(yield* calc(this, a.index))
      : undefined;
    if (a.array) {
      const items: [string | undefined, string][] = [];
      const map = this.vars.find(a.name)?.map !== undefined;
      const pairs: string[] = [];
      for (const it of a.array) {
        if (it.index) {
          const key = map ? yield* one(this, it.index) : String(yield* calc(this, it.index));
          items.push([key, yield* one(this, it.value)]);
        } else if (map) pairs.push(yield* one(this, it.value));
        else for (const s of yield* words(this, [it.value])) items.push([undefined, s]);
      }
      for (let i = 0; i < pairs.length; i += 2) items.push([pairs[i], pairs[i + 1] ?? ""]);
      this.vars.setList(a.name, items, { append: a.append, local });
      return `${a.name}=(${items.map(([, v]) => traceQuote(v)).join(" ")})`;
    }
    const value = yield* one(this, a.value, true);
    this.vars.set(a.name, value, { append: a.append, key: index, local });
    if (a.name === "PATH") this.hashed.clear();
    return `${a.name}${a.append ? "+" : ""}=${traceQuote(value)}`;
  }

  private *simple(node: Extract<Node, { k: "simple" }>, src: string, tail: boolean): Co<void> {
    this.subStatus = undefined;
    const lead = node.words[0];
    // `declare`, `export`… recebem as atribuições já separadas, para vetores funcionarem.
    if (lead && !isAssign(lead) && DECLARE.has(lead.raw) && !this.funcs.has(lead.raw)) {
      const argv: string[] = [lead.raw];
      const arrays = new Map<string, Assign>();
      for (const w of node.words.slice(1)) {
        if (!isAssign(w)) argv.push(...(yield* words(this, [w])));
        else if (w.array) {
          argv.push(`${w.name}${w.append ? "+" : ""}=()`);
          arrays.set(w.name, w);
        } else
          argv.push(
            `${w.name}${w.index ? `[${yield* one(this, w.index)}]` : ""}${w.append ? "+" : ""}=${yield* one(this, w.value, true)}`,
          );
      }
      if (this.flag("x")) this.trace(argv.map(traceQuote).join(" "));
      yield* this.builtin(argv, node.redirs, new Map(), arrays);
      return;
    }
    const argv = yield* words(this, node.words as Word[]);
    if (argv.length === 0) {
      for (const a of node.assigns) {
        const t = yield* this.assignOne(a);
        if (this.flag("x")) this.trace(t);
      }
      const status = this.subStatus ?? 0;
      if (node.redirs.length > 0) {
        try {
          (yield* this.redirectSelf(node.redirs))();
        } catch (e) {
          this.status = this.redirError(this.proc, e);
          return;
        }
      }
      this.status = status;
      return;
    }
    const env = new Map<string, string>();
    for (const a of node.assigns) {
      const v = yield* one(this, a.value, true);
      env.set(a.name, a.append ? (this.vars.get(a.name) ?? "") + v : v);
      if (this.flag("x")) this.trace(`${a.name}=${traceQuote(v)}`);
    }
    if (this.flag("x")) this.trace(argv.map(traceQuote).join(" "));
    this.lastArg = argv[argv.length - 1];
    const name = argv[0] as string;
    const fn = this.funcs.get(name);
    if (fn) {
      yield* this.withEnv(env, () => this.guarded(node.redirs, () => this.call(fn, argv)));
      return;
    }
    if (this.hasBuiltin(name)) {
      yield* this.builtin(argv, node.redirs, env);
      return;
    }
    yield* this.external(argv, env, node.redirs, src, tail);
  }

  private *withEnv(env: Map<string, string>, run: () => Co<void>): Co<void> {
    if (env.size === 0) {
      yield* run();
      return;
    }
    const old = [...env.keys()].map((k) => [k, this.vars.global.get(k)] as const);
    for (const [k, v] of env)
      this.vars.global.set(k, {
        ...this.vars.global.get(k),
        value: v,
        exported: true,
        list: undefined,
        map: undefined,
      });
    try {
      yield* run();
    } finally {
      for (const [k, v] of old) {
        if (v) this.vars.global.set(k, v);
        else this.vars.global.delete(k);
      }
    }
  }
  private *guarded(redirs: Redir[], run: () => Co<void>): Co<void> {
    let undo: (() => void) | undefined;
    try {
      undo = redirs.length > 0 ? yield* this.redirectSelf(redirs) : undefined;
    } catch (e) {
      this.status = this.redirError(this.proc, e);
      return;
    }
    try {
      yield* run();
    } finally {
      undo?.();
    }
  }

  private *call(fn: Extract<Node, { k: "func" }>, argv: string[]): Co<void> {
    if (this.callDepth >= 400)
      throw new ShellError(`${fn.name}: maximum function nesting level exceeded (400)`, true);
    const args = this.args;
    const loops = this.loops;
    this.args = argv.slice(1);
    this.loops = 0;
    this.callDepth++;
    this.frames.push({ name: fn.name, src: this.born.get(fn.name) ?? "main", line: this.line });
    this.vars.scopes.push(new Map());
    // O `trap … RETURN` de fora não vale aqui dentro; o que nasce aqui roda na volta.
    const outer = this.traps.get("RETURN");
    if (!this.flag("T")) this.traps.delete("RETURN");
    // `$?` entra na função com o código do comando anterior: é o que `limpa() { local c=$?` lê.
    try {
      yield* this.command(fn.body);
    } catch (e) {
      if (!(e instanceof Jump) || e.kind !== "return") throw e;
      this.status = e.count;
    } finally {
      const back = this.traps.get("RETURN");
      if (back) yield* this.trap(back, this.line);
      else if (outer !== undefined) this.traps.set("RETURN", outer);
      this.vars.scopes.pop();
      this.frames.pop();
      this.callDepth--;
      this.args = args;
      this.loops = loops;
    }
  }

  private *builtin(
    argv: string[],
    redirs: Redir[],
    env: Map<string, string>,
    arrays?: Map<string, Assign>,
  ): Co<void> {
    const name = argv[0] as string;
    const fn = BUILTINS[name];
    if (!fn) return;
    // `exec` sem comando deixa os redirecionamentos valendo.
    if (name === "exec" && argv.length === 1) {
      try {
        yield* this.redirectSelf(redirs);
        this.status = 0;
      } catch (e) {
        this.status = this.redirError(this.proc, e);
        // O bash segue adiante, e o `|| exit 2` do script vale. O dash para aqui.
        if (this.dash) throw new ExitShell(2);
      }
      return;
    }
    // Sem variável nem redirecionamento não há o que desfazer: o caminho curto dos laços.
    if (env.size === 0 && redirs.length === 0) yield* this.inside(name, fn, argv, arrays);
    else
      yield* this.withEnv(env, () =>
        this.guarded(redirs, () => this.inside(name, fn, argv, arrays)),
      );
  }
  private *inside(
    name: string,
    fn: (typeof BUILTINS)[string],
    argv: string[],
    arrays?: Map<string, Assign>,
  ): Co<void> {
    const c = new Cmd(this.k, this.proc, name, argv.slice(1));
    try {
      const r = fn(this, c, arrays);
      this.status = (typeof r === "object" ? yield* r : r) ?? 0;
      yield* this.k.drain(this.proc);
    } catch (e) {
      if (e instanceof Quit) this.status = e.code;
      else if (e instanceof BadFd) {
        this.err(`${name}: write error: Bad file descriptor`);
        this.status = 1;
      } else if (e instanceof FsError) {
        this.err(`${name}: ${e.path ? `${e.path}: ` : ""}${e.message}`);
        this.status = 1;
      } else if (e instanceof ShellError && !e.fatal) {
        this.err(`${name}: ${e.message}`);
        this.status = e.status;
      } else throw e;
    }
  }

  /** Roda argumentos já expandidos, sem olhar funções (`command`, `builtin`). */
  *run(argv: string[]): Co<void> {
    if (this.hasBuiltin(argv[0] ?? "")) yield* this.builtin(argv, [], new Map());
    else yield* this.external(argv, new Map(), [], argv.join(" "), false);
  }
  hasBuiltin(name: string): boolean {
    return BUILTINS[name] !== undefined && !(this.dash && NOT_IN_DASH.has(name));
  }
  /** Caminho do programa: o que o `hash` lembra ou, na primeira vez, o PATH atual. */
  /** Todos os programas com este nome no `PATH` da sessão, que o processo do shell nem sempre tem. */
  search(name: string): string[] {
    return searchPath(this.proc.files, this.vars.get("PATH") ?? "", name, true);
  }
  findProgram(name: string): string | undefined {
    // `export PATH=…`, `unset PATH` e parentes também zeram a tabela.
    const now = this.vars.get("PATH");
    if (now !== this.hashedFor) this.hashed.clear();
    this.hashedFor = now;
    const known = this.hashed.get(name);
    if (known) {
      known.hits++;
      return known.path;
    }
    const path = searchPath(this.proc.files, now ?? "", name)[0];
    // O dash procura de novo quando o programa some; o bash guarda até o `hash -r`.
    if (path?.startsWith("/") && !this.dash && !name.includes("/"))
      this.hashed.set(name, { path, hits: 1 });
    return path;
  }

  private *external(
    argv: string[],
    env: Map<string, string>,
    redirs: Redir[],
    src: string,
    tail: boolean,
  ): Co<void> {
    const full = this.environment();
    for (const [k, v] of env) full.set(k, v);
    const typed = argv[0] as string;
    const path = typed.includes("/")
      ? typed
      : env.has("PATH")
        ? searchPath(this.proc.files, full.get("PATH") ?? "", typed)[0]
        : this.findProgram(typed);
    if (path && !this.dash) full.set("_", path);
    if (tail) {
      this.proc.argv = argv;
      this.proc.env = full;
      this.proc.traps = undefined;
      this.status = yield* this.launch(this.proc, argv, path, redirs);
      return;
    }
    const p = this.k.spawn(this.proc, {
      argv,
      env: full,
      pgid: this.interactive ? this.k.nextPid : undefined,
    });
    // Sinal com armadilha volta ao padrão no filho; ignorado continua ignorado.
    for (const [sig, cmd] of this.traps) if (cmd === "") p.ignored.add(signalNumber(sig) ?? 0);
    p.task = this.launch(p, argv, path, redirs);
    yield* this.foreground([p], src || argv.join(" "));
  }

  /** O que o filho faz entre o `fork` e o `exec`: redireciona e carrega o programa. */
  private *launch(p: Proc, argv: string[], path: string | undefined, redirs: Redir[]): Co {
    try {
      yield* this.redirect(p, redirs);
    } catch (e) {
      return this.redirError(p, e);
    }
    // Achado pelo `hash`, o erro mostra o caminho lembrado.
    const name =
      !this.dash && path && this.hashed.get(argv[0] as string) ? path : (argv[0] as string);
    if (!path && !p.env.get("PATH") && !this.dash) {
      this.errTo(p, `${this.where()}${name}: No such file or directory`);
      return 127;
    }
    if (!path) return notFound(this, p, name);
    let task: Co;
    try {
      const n = p.files.stat(path);
      if (n.kind === "d") {
        this.errTo(
          p,
          `${this.where()}${name}: ${this.dash ? "Permission denied" : "Is a directory"}`,
        );
        return 126;
      }
      if (!p.files.can(path, 1)) throw new FsError("EACCES", path);
      task = this.k.loader(p, path, argv);
    } catch (e) {
      if (!(e instanceof FsError)) throw e;
      const bad = e.path.startsWith("!")
        ? `${name}: ${e.path.slice(1)}: bad interpreter: ${e.message}`
        : `${name}: ${this.dash && e.errno === "ENOENT" ? "not found" : e.message}`;
      this.errTo(
        p,
        this.where() +
          (e.path.startsWith("!") && e.errno === "ENOENT"
            ? `${name}: ${this.dash ? "not found" : "cannot execute: required file not found"}`
            : bad),
      );
      return e.errno === "ENOENT" ? 127 : 126;
    }
    return yield* task;
  }

  // ---------- Redirecionamento ----------
  redirError(p: Proc, e: unknown): number {
    if (e instanceof RedirDone) return e.status;
    if (e instanceof FsError && this.dash) {
      const read = e.errno === "ENOENT" && !this.creating;
      const why =
        e.errno === "ENOENT" ? (read ? "No such file" : "Directory nonexistent") : e.message;
      this.errTo(p, `${this.where()}cannot ${this.creating ? "create" : "open"} ${e.path}: ${why}`);
      return 2;
    }
    if (e instanceof FsError) this.errTo(p, `${this.where()}${e.path}: ${e.message}`);
    else if (e instanceof ShellError) {
      if (e.fatal) throw e;
      this.errTo(p, this.where() + e.message);
    } else throw e;
    return 1;
  }
  /** Aplica no próprio shell e devolve como desfazer. */
  private *redirectSelf(redirs: Redir[]): Co<() => void> {
    const saved = new Map(this.proc.fds);
    for (const f of saved.values()) f.refs++;
    const undo = () => {
      for (const fd of [...this.proc.fds.keys()]) this.k.close(this.proc, fd);
      for (const [fd, f] of saved) {
        this.proc.fds.set(fd, f);
      }
    };
    try {
      yield* this.redirect(this.proc, redirs);
    } catch (e) {
      // A mensagem de erro sai com o que já tinha sido redirecionado.
      const code = this.redirError(this.proc, e);
      undo();
      throw new RedirDone(code);
    }
    return undo;
  }
  private *redirect(p: Proc, redirs: Redir[]): Co<void> {
    const { k } = this;
    for (const r of redirs) {
      const input = r.op.startsWith("<") && r.op !== "<>";
      let fd = r.fd ?? (input || r.op === "<>" ? 0 : 1);
      if (r.into !== undefined) {
        // `{canal}>&-` fecha o descritor que a variável guarda.
        const kept = Number(this.lookup(r.into) ?? "");
        if (/^[<>]&$/.test(r.op) && r.target.raw === "-") {
          if (!/^\d+$/.test(this.lookup(r.into) ?? ""))
            throw new ShellError(`${r.into}: ambiguous redirect`);
          // Fechar o que já está fechado não é erro.
          if (p.fds.has(kept)) k.close(p, kept);
          continue;
        }
        for (fd = 10; p.fds.has(fd); ) fd++;
        this.vars.set(r.into, String(fd));
      }
      if (r.op === "<<" || r.op === "<<-") {
        k.put(p, fd, { r: true, w: false, text: yield* one(this, r.body) });
        continue;
      }
      if (r.op === "<<<") {
        k.put(p, fd, { r: true, w: false, text: `${yield* one(this, r.target)}\n` });
        continue;
      }
      const list = yield* words(this, [r.target]);
      if (list.length !== 1) throw new ShellError(`${r.target.raw}: ambiguous redirect`);
      const target = list[0] as string;
      if (r.op === ">&" || r.op === "<&") {
        if (target === "-") {
          k.close(p, fd);
          continue;
        }
        const m = /^(\d+)(-?)$/.exec(target);
        if (m) {
          const from = p.fds.get(Number(m[1]));
          if (!from) throw new ShellError(`${m[1]}: Bad file descriptor`);
          k.dup(p, fd, from);
          if (m[2]) k.close(p, Number(m[1]));
          continue;
        }
        if (r.op === "<&" || r.fd !== undefined || r.into !== undefined)
          throw new ShellError(`${target}: ambiguous redirect`);
      }
      const both = r.op.startsWith("&") || r.op === ">&";
      if (both) {
        this.open(p, 1, target, r.op === "&>>" ? "a" : "w");
        k.dup(p, 2, p.fds.get(1) as OpenFile);
        continue;
      }
      if (r.op === ">" && this.flag("C") && p.files.look(target)?.kind === "f")
        throw new ShellError(`${target}: cannot overwrite existing file`);
      this.open(p, fd, target, input ? "r" : r.op === "<>" ? "rw" : r.op === ">>" ? "a" : "w");
    }
  }
  /** O último redirecionamento era de escrita: o dash diz isso no erro. */
  private creating = false;
  private open(p: Proc, fd: number, path: string, mode: "r" | "w" | "a" | "rw") {
    const { k } = this;
    const same = /^\/dev\/(?:std(in|out|err)|fd\/([0-9]))$/.exec(path);
    if (same) {
      const n = same[2] ? Number(same[2]) : ["in", "out", "err"].indexOf(same[1] as string);
      const f = p.fds.get(n);
      if (!f) throw new FsError("ENOENT", path);
      k.dup(p, fd, f);
      return;
    }
    const net = /^\/dev\/(tcp|udp)\/([^/]+)\/(\d+)$/.exec(path);
    if (net) {
      if (!k.sys.portOpen(net[2] as string, Number(net[3]), net[1] as string)) {
        this.errTo(p, `${this.where()}connect: Connection refused`);
        throw new ShellError(`${path}: Connection refused`);
      }
      k.put(p, fd, { r: true, w: true, dev: "null" });
      return;
    }
    this.creating = mode !== "r";
    if (path === "") throw new FsError("ENOENT", path);
    const node =
      mode === "r"
        ? p.files.stat(path)
        : p.files.open(path, { append: mode === "a", truncate: mode === "w" });
    if (mode === "r") k.fs.need(node, p, 4, path);
    const dev = node.kind === "c" ? (node.data as OpenFile["dev"]) : undefined;
    k.put(p, fd, {
      r: mode === "r" || mode === "rw",
      w: mode !== "r",
      append: mode === "a",
      ...(dev ? { dev } : { node }),
    });
  }
}
/** Comandos internos que só o bash tem. */
const NOT_IN_DASH = new Set(
  "source declare typeset let shopt pushd popd dirs mapfile readarray disown help history compgen complete logout builtin enable caller bind suspend".split(
    " ",
  ),
);
/** O mesmo erro nas palavras do dash. */
const asDash = (msg: string): string =>
  msg
    .replace(/^(\S+): unbound variable$/, "$1: parameter not set")
    .replace(/^.*: bad substitution$/, "Bad substitution")
    .replace(/^(.*): division by 0 .*$/, 'arithmetic expression: division by zero: "$1"')
    .replace(/^(\S+): readonly variable$/, "$1: is read only");

/** A mensagem do redirecionamento já foi mostrada. */
class RedirDone extends ShellError {
  constructor(status: number) {
    super("", false, status);
  }
}

export const traceQuote = (s: string): string =>
  s !== "" && /^[\w@%+=:,./-]+$/.test(s) ? s : s === "" ? "''" : `'${s.replace(/'/g, "'\\''")}'`;
