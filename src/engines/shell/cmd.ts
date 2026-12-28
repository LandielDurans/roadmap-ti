// O que um comando enxerga: argumentos, arquivos com a permissão do processo, entrada e saída.
import { type Files, FsError } from "./fs";
import { type Co, type Kernel, type OpenFile, type Proc, Quit } from "./kernel";

/** Comando que não devolve código terminou bem. */
export type CommandFn =
  ((c: Cmd) => number | undefined | Co<number | undefined>) | ((c: Cmd) => void);

export interface Options {
  has(name: string): boolean;
  /** Valor da opção; a última vez que apareceu vence. */
  get(name: string): string | undefined;
  all(name: string): string[];
  /** Opções na ordem digitada. */
  list: { name: string; value?: string }[];
  rest: string[];
}

export class Cmd {
  readonly fs: Files;
  /** Código de saída para uso errado (o `ls` e o `grep` usam 2). */
  usageCode = 1;

  constructor(
    readonly k: Kernel,
    readonly p: Proc,
    readonly name: string,
    readonly args: string[],
  ) {
    this.fs = p.files;
  }

  out(s: string) {
    this.k.write(this.p, 1, s);
  }
  say(s: string) {
    this.out(`${s}\n`);
  }
  err(s: string) {
    if (this.p.fds.get(2)?.w) this.k.write(this.p, 2, s);
  }
  warn(s: string) {
    this.err(`${this.name}: ${s}\n`);
  }
  fail(s: string, code = 1): never {
    this.warn(s);
    throw new Quit(code);
  }
  usage(s: string): never {
    this.warn(s);
    this.err(`Try '${this.name} --help' for more information.\n`);
    throw new Quit(this.usageCode);
  }
  /** Dica do comando para opção errada, entre o erro e o `Try` (só o `rm` tem). */
  tip?: () => string | undefined;
  private wrong(s: string): never {
    const tip = this.tip?.();
    if (tip === undefined) return this.usage(s);
    this.warn(s);
    this.err(`${tip}\nTry '${this.name} --help' for more information.\n`);
    throw new Quit(this.usageCode);
  }
  /** Existe no Linux, mas o simulador não faz: explica e não conta como erro da pessoa. */
  unsupported(what: string, does: string, instead?: string): never {
    this.k.unsupported = true;
    this.err(
      `[simulador] ${what} existe no Linux, mas não aqui. ${does}${instead ? ` ${instead}` : ""}\n`,
    );
    throw new Quit(2);
  }
  /** Limite do simulador que não é um comando faltando: a frase vai inteira. */
  limit(text: string): never {
    this.k.unsupported = true;
    this.err(`[simulador] ${text}\n`);
    throw new Quit(2);
  }
  /** Mensagem de erro de arquivo, ou repassa o que não é erro de arquivo. */
  why(e: unknown): string {
    if (e instanceof FsError) return e.message;
    throw e;
  }

  env(name: string): string | undefined {
    return this.p.env.get(name);
  }
  tty(fd = 1): boolean {
    return this.k.isTty(this.p, fd);
  }
  get cols(): number {
    return this.k.tty.cols;
  }
  get root(): boolean {
    return this.p.uid === 0;
  }
  get now(): number {
    return this.k.now;
  }

  *stdin(): Co<string> {
    return yield* this.k.readAll(this.p, 0);
  }
  *line(delim?: string): Co<string | null> {
    return yield* this.k.readLine(this.p, 0, delim);
  }
  /** Pergunta no terminal e espera a resposta (sem a quebra de linha). */
  *ask(question: string, secret = false): Co<string | null> {
    this.err(question);
    this.k.tty.secret = secret;
    const a = yield* this.line();
    this.k.tty.secret = false;
    if (secret) this.err("\n");
    return a === null ? null : a.replace(/\n$/, "");
  }
  /** Conteúdo de um arquivo; "-" é a entrada padrão. */
  *input(path: string): Co<string> {
    return path === "-" ? yield* this.stdin() : this.fs.read(path);
  }
  /**
   * Lê cada arquivo (ou a entrada, sem argumento), avisando dos que falham e seguindo em frente.
   */
  *inputs(
    paths: readonly string[],
    onError?: (path: string, msg: string) => void,
  ): Co<{ path: string; text: string }[]> {
    const out: { path: string; text: string }[] = [];
    for (const path of paths.length > 0 ? paths : ["-"]) {
      try {
        out.push({ path, text: yield* this.input(path) });
      } catch (e) {
        const msg = this.why(e);
        this.failed = true;
        if (onError) onError(path, msg);
        else this.warn(`${path}: ${msg}`);
      }
    }
    return out;
  }
  failed = false;

  /** Procura um programa no PATH, como o `execvp`. */
  which(name: string, all = false): string[] {
    return searchPath(this.fs, this.env("PATH") ?? "/usr/sbin:/usr/bin:/sbin:/bin", name, all);
  }
  /** Cria um filho pronto para rodar `argv`. Devolve o código se nem começou. */
  child(argv: string[], setup?: (p: Proc) => void, what = ""): Proc | number {
    const name = argv[0] ?? "";
    const path = this.which(name)[0];
    const p = this.k.spawn(this.p, { argv });
    setup?.(p);
    try {
      if (!path) {
        const found = name.includes("/") ? this.fs.stat(name) : undefined;
        throw new FsError(found ? "EACCES" : "ENOENT", name);
      }
      p.task = this.k.loader(p, path, argv);
      return p;
    } catch (e) {
      const msg = this.why(e);
      this.k.exit(p, 127);
      this.k.reap(p.pid);
      this.warn(`${what}${cq(name)}: ${msg}`);
      return e instanceof FsError && e.errno === "ENOENT" ? 127 : 126;
    }
  }
  /** Roda e espera, deixando a pessoa interromper. */
  *exec(argv: string[], setup?: (p: Proc) => void): Co {
    const p = this.child(argv, setup);
    if (typeof p === "number") return p;
    yield* this.wait(p);
    return p.code;
  }
  *wait(p: Proc): Co<void> {
    while (p.state !== "Z" && this.k.procs.has(p.pid)) yield { t: "child", pids: [p.pid] };
    this.k.reap(p.pid);
  }
  /** Roda um comando inteiro agora e devolve o que ele imprimiu. */
  sync(
    argv: string[],
    o: { stdin?: string; capture?: boolean; setup?: (p: Proc) => void } = {},
  ): { code: number; out: string } {
    const sink = { buf: "" };
    const p = this.child(argv, (q) => {
      if (o.stdin !== undefined) this.k.put(q, 0, { r: true, w: false, text: o.stdin });
      if (o.capture) this.k.put(q, 1, { r: false, w: true, sink });
      o.setup?.(q);
    });
    if (typeof p === "number") return { code: p, out: "" };
    return { code: this.k.finish(p), out: sink.buf };
  }
  open(fd: number, f: Omit<OpenFile, "refs" | "pos">) {
    this.k.put(this.p, fd, f);
  }

  /**
   * Opções no estilo GNU: curtas juntas (`-la`), valor colado ou separado, longas abreviadas, `--`.
   * `short`: "ab:c::" (dois-pontos exige valor, dois aceita). `long`: nome → curta equivalente;
   * nome terminado em ":" exige valor e em "::" aceita. `real`: existem no Linux, não aqui.
   */
  opts(
    short: string,
    long: Record<string, string> = {},
    real = "",
    o: { stop?: boolean; numeric?: boolean } = {},
  ): Options {
    const list: { name: string; value?: string }[] = [];
    const rest: string[] = [];
    const need = new Map<string, number>();
    for (const m of short.matchAll(/([^:])(:{0,2})/g))
      need.set(m[1] as string, (m[2] as string).length);
    const longs = new Map<string, { to: string; need: number }>();
    for (const [k, v] of Object.entries(long)) {
      const name = k.replace(/:+$/, "");
      longs.set(name, { to: v || name, need: k.length - name.length });
    }
    const missing = real.split(/\s+/).filter(Boolean);
    const missingShort = missing
      .filter((m) => !m.startsWith("--"))
      .join("")
      .replace(/-/g, "");
    const notHere = (what: string): never =>
      this.unsupported(
        `A opção \`${what}\` do \`${this.name}\``,
        `Veja \`man ${this.name}\` para as opções disponíveis aqui.`,
      );
    for (let i = 0; i < this.args.length; i++) {
      const a = this.args[i] as string;
      if (a === "--") {
        rest.push(...this.args.slice(i + 1));
        break;
      }
      if (a.startsWith("--") && a.length > 2) {
        const eq = a.indexOf("=");
        const name = a.slice(2, eq < 0 ? undefined : eq);
        if (name === "help" && !longs.has("help")) {
          this.help();
          throw new Quit(0);
        }
        if (name === "version" && !longs.has("version")) {
          this.say(`${this.name} (simulador)`);
          throw new Quit(0);
        }
        let hit = longs.get(name);
        if (!hit) {
          const near = [...longs].filter(([k]) => k.startsWith(name));
          const others = missing.filter((m) => m.startsWith(`--${name}`));
          if (near.length === 1 && others.length === 0) hit = near[0]?.[1];
          else if (others.length > 0 && near.length === 0)
            notHere(others.includes(`--${name}`) ? `--${name}` : (others[0] as string));
          else if (near.length > 1) {
            this.wrong(
              `option '--${name}' is ambiguous; possibilities: ${near.map(([k]) => `'--${k}'`).join(" ")}`,
            );
          }
        }
        if (!hit) this.wrong(`unrecognized option '--${name}'`);
        let value = eq < 0 ? undefined : a.slice(eq + 1);
        if (hit.need === 1 && value === undefined) {
          value = this.args[++i];
          if (value === undefined) this.wrong(`option '--${name}' requires an argument`);
        }
        if (hit.need === 0 && value !== undefined)
          this.wrong(`option '--${name}' doesn't allow an argument`);
        list.push({ name: hit.to, value });
        continue;
      }
      if (!a.startsWith("-") || a === "-" || (o.numeric && /^-\.?\d/.test(a))) {
        rest.push(a);
        if (o.stop) {
          rest.push(...this.args.slice(i + 1));
          break;
        }
        continue;
      }
      for (let j = 1; j < a.length; j++) {
        const ch = a[j] as string;
        const n = need.get(ch);
        if (n === undefined) {
          if (missingShort.includes(ch)) notHere(`-${ch}`);
          this.wrong(`invalid option -- '${ch}'`);
        }
        if (n === 0) {
          list.push({ name: ch });
          continue;
        }
        let value: string | undefined = a.slice(j + 1);
        if (value === "") value = n === 1 ? this.args[++i] : undefined;
        if (n === 1 && value === undefined) this.wrong(`option requires an argument -- '${ch}'`);
        list.push({ name: ch, value });
        break;
      }
    }
    return {
      list,
      rest,
      has: (n) => list.some((x) => x.name === n),
      get: (n) => list.filter((x) => x.name === n).pop()?.value,
      all: (n) => list.filter((x) => x.name === n).map((x) => x.value ?? ""),
    };
  }
  /** `--help`: o resumo do manual em português. */
  help: () => void = () => this.say(`Veja: man ${this.name}`);
}

export function searchPath(files: Files, path: string, name: string, all = false): string[] {
  if (name.includes("/")) return files.can(name, 1) && !files.isDir(name) ? [name] : [];
  const out: string[] = [];
  for (const dir of name === "" ? [] : path.split(":")) {
    const at = `${dir || "."}/${name}`;
    if (files.look(at)?.kind === "f" && files.can(at, 1)) {
      out.push(at);
      if (!all) break;
    }
  }
  return out;
}

/** Aspas simples só quando o nome precisa, como as mensagens do coreutils (sempre entre aspas). */
export const q = (s: string): string =>
  s.includes("'") && !/["$`\\]/.test(s) ? `"${s}"` : `'${s.replace(/'/g, "'\\''")}'`;
/** Aspas curvas das mensagens traduzíveis em UTF-8. */
export const cq = (s: string): string => `‘${s}’`;

/** Nome com aspas só se tiver caractere especial (saída do `ls` no terminal). */
export function shellQuote(s: string): string {
  if (s !== "" && !/[\s"'$`\\!&|;<>()*?[\]{}~#=^]|^$/.test(s)) return s;
  return q(s);
}

export const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);

/** Tamanho legível: 1024 → "1.0K", arredondando para cima como o coreutils. */
export function human(bytes: number, base = 1024): string {
  if (bytes < base) return String(bytes);
  const units = base === 1024 ? "KMGTPE" : "kMGTPE";
  let n = bytes;
  let u = -1;
  while (n >= base && u < units.length - 1) {
    n /= base;
    u++;
  }
  let r = n < 10 ? Math.ceil(n * 10 - 1e-9) / 10 : Math.ceil(n - 1e-9);
  if (r >= base && u < units.length - 1) {
    r = 1;
    u++;
  }
  return `${r < 10 ? r.toFixed(1) : r}${units[u]}`;
}
/** "10K", "5M", "1G", "512": em bytes. NaN se não for tamanho. */
export function parseSize(s: string): number {
  const m = /^(\d+(?:\.\d+)?)\s*([kKMGTP]?)(i?B)?$/.exec(s.trim());
  if (!m) return Number.NaN;
  const p = " KMGTP".indexOf((m[2] ?? "").toUpperCase() || " ");
  const base = m[3] === "B" ? 1000 : 1024;
  return Math.floor(Number(m[1]) * base ** p);
}
export const pad = (s: string, n: number): string => s + " ".repeat(Math.max(0, n - s.length));
export const lpad = (s: string, n: number): string => " ".repeat(Math.max(0, n - s.length)) + s;

/** Tabela com colunas alinhadas; `right` marca as que alinham à direita. */
export function columns(
  rows: string[][],
  o: { gap?: number; right?: number[]; keepLast?: boolean } = {},
): string {
  const gap = " ".repeat(o.gap ?? 1);
  const widths: number[] = [];
  for (const r of rows)
    for (const [i, c] of r.entries()) widths[i] = Math.max(widths[i] ?? 0, c.length);
  return rows
    .map((r) =>
      r
        .map((c, i) =>
          o.right?.includes(i)
            ? lpad(c, widths[i] ?? 0)
            : i === r.length - 1 && !o.keepLast
              ? c
              : pad(c, widths[i] ?? 0),
        )
        .join(gap),
    )
    .map((l) => `${l}\n`)
    .join("");
}

export { FsError };
