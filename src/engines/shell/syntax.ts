// Léxico e sintaxe do bash: texto → árvore. Lê um comando completo por vez, como o bash faz.

export interface Word {
  parts: Part[];
  raw: string;
}
export type Part =
  /** Texto sem aspas: ainda sofre chaves, til e curingas. */
  | { t: "lit"; s: string }
  /** Texto protegido (escape ou aspas simples). */
  | { t: "sq"; s: string }
  | { t: "dq"; parts: Part[] }
  | ParamPart
  | { t: "cmd"; body: List }
  | { t: "arith"; expr: Word }
  | { t: "proc"; dir: "<" | ">"; body: List };
export interface ParamPart {
  t: "param";
  name: string;
  index?: Word;
  /** `${#x}`, `${!x}`, `${!prefixo*}` */
  pre?: "len" | "indirect" | "names" | "keys";
  op?: string;
  arg?: Word;
  arg2?: Word;
  /** `${x!y}`: o que dizer quando chegar a vez dela. */
  bad?: string;
}

export interface Assign {
  name: string;
  index?: Word;
  append: boolean;
  value?: Word;
  array?: { index?: Word; value: Word }[];
}
export interface Redir {
  fd?: number;
  /** `{nome}>arquivo`: o bash escolhe um descritor livre e guarda o número na variável. */
  into?: string;
  op: string;
  target: Word;
  /** Corpo do heredoc, já lido. */
  body?: Word;
}
export type Cond =
  | { c: "and" | "or"; a: Cond; b: Cond }
  | { c: "not"; a: Cond }
  | { c: "un"; op: string; a: Word }
  | { c: "bin"; op: string; a: Word; b: Word }
  | { c: "word"; a: Word };

interface Base {
  line: number;
  redirs: Redir[];
}
export type Arg = Word | Assign;
export const isAssign = (a: Arg): a is Assign => "append" in a;
export type Node = Base &
  (
    | { k: "simple"; assigns: Assign[]; words: Arg[] }
    | { k: "group" | "subshell"; body: List }
    | { k: "if"; clauses: { cond: List; body: List }[]; other?: List }
    | { k: "for" | "select"; name: string; words?: Word[]; body: List }
    | { k: "cfor"; init: Word; test: Word; step: Word; body: List }
    | { k: "while"; until: boolean; cond: List; body: List }
    | { k: "case"; word: Word; items: { pats: Word[]; body: List; end: string }[] }
    | { k: "cond"; expr: Cond }
    | { k: "arith"; expr: Word }
    | { k: "func"; name: string; body: Node; src: string }
  );
export interface Pipeline {
  neg: boolean;
  timed: boolean;
  /** `time -p`: três linhas, em segundos. */
  plain?: boolean;
  cmds: Node[];
  /** `|&`: o erro vai junto para o próximo. */
  both: boolean[];
  src: string;
}
export interface AndOr {
  first: Pipeline;
  rest: { op: "&&" | "||"; pipe: Pipeline }[];
  bg: boolean;
  src: string;
}
export type List = AndOr[];

/** Falta texto para fechar o comando: o terminal mostra `>` e espera a continuação. */
export class Incomplete extends Error {
  constructor(
    readonly line: number,
    /** Aspas ou parêntese que ficou aberto. */
    readonly open?: string,
    /** Palavra que fecharia o comando. */
    readonly want?: string,
  ) {
    super("incomplete");
  }
}
export class SyntaxFail extends Error {
  constructor(
    message: string,
    readonly line: number,
    /** O símbolo que sobrou e o que era esperado no lugar, para a mensagem do dash. */
    readonly token?: string,
    readonly want?: string,
  ) {
    super(message);
  }
}
/** Existe no bash, mas não aqui. */
export class NotHere extends Error {}

const NAME = /[A-Za-z_][A-Za-z0-9_]*/y;
const SPECIAL = "@*#?-$!0123456789";
const RESERVED = new Set(["then", "do", "done", "fi", "elif", "else", "esac", "}", "in"]);
/** Palavras reservadas do bash que, no `sh` do Debian e do Ubuntu (dash), são comandos comuns. */
const BASH_ONLY = new Set(["[[", "function", "select", "coproc", "time"]);
const DECL = new Set(["declare", "typeset", "local", "export", "readonly"]);
const REDIR = /(\d*|\{[A-Za-z_]\w*\})(<<<|<<-|<<|<&|<>|<|>>|>&|>\||>|&>>|&>)/y;
const UNARY = /^-[abcdefghknoprstuvwxzGLNORS]$/;
const BINARY = new Set([
  "=",
  "==",
  "!=",
  "=~",
  "<",
  ">",
  "-eq",
  "-ne",
  "-lt",
  "-le",
  "-gt",
  "-ge",
  "-nt",
  "-ot",
  "-ef",
]);

export class Parser {
  pos = 0;
  private heredocs: { redir: Redir; strip: boolean; quoted: boolean; end: string }[] = [];

  constructor(
    private src: string,
    readonly firstLine = 1,
    readonly aliases?: (name: string) => string | undefined,
    private readonly extglob: () => boolean = () => true,
    /** Só o que o POSIX tem: é assim que o `sh` lê. */
    private readonly dash = false,
  ) {}
  private inCond = false;
  private want?: string;

  get line(): number {
    return this.lineAt(this.pos);
  }
  private lineAt(pos: number) {
    let n = this.firstLine;
    for (let i = this.src.indexOf("\n"); i >= 0 && i < pos; i = this.src.indexOf("\n", i + 1)) n++;
    return n;
  }
  private get ch() {
    return this.src[this.pos] ?? "";
  }
  private at(s: string) {
    return this.src.startsWith(s, this.pos);
  }

  /** Próximo comando completo (até a quebra de linha); null no fim. */
  next(): List | null {
    this.newlines();
    if (this.pos >= this.src.length) return null;
    const list: List = [];
    for (;;) {
      this.blank();
      if (this.ch === "\n" || this.ch === "") break;
      list.push(this.andOr());
      this.blank();
      if (this.at(";;")) this.unexpected();
      if (this.ch === ";") this.pos++;
      else if (this.ch === "&") this.pos++;
      else if (this.ch !== "\n" && this.ch !== "") this.unexpected();
    }
    if (this.ch === "\n") this.newline();
    else if (this.heredocs.length > 0) this.readHeredocs();
    return list;
  }

  private newline() {
    this.pos++;
    if (this.heredocs.length > 0) this.readHeredocs();
  }
  private readHeredocs() {
    for (const h of this.heredocs) {
      const lines: string[] = [];
      for (;;) {
        if (this.pos >= this.src.length) throw new Incomplete(this.line, "heredoc");
        const nl = this.src.indexOf("\n", this.pos);
        let line = this.src.slice(this.pos, nl < 0 ? undefined : nl);
        this.pos = nl < 0 ? this.src.length : nl + 1;
        if (h.strip) line = line.replace(/^\t+/, "");
        if (line === h.end) break;
        lines.push(line);
      }
      const text = lines.map((l) => `${l}\n`).join("");
      h.redir.body = h.quoted
        ? { parts: [{ t: "sq", s: text }], raw: text }
        : {
            parts: [
              {
                t: "dq",
                parts: new Parser(
                  text,
                  this.firstLine,
                  undefined,
                  undefined,
                  this.dash,
                ).heredocParts(),
              },
            ],
            raw: text,
          };
    }
    this.heredocs = [];
  }
  private heredocParts(): Part[] {
    return this.dqParts("");
  }

  private blank() {
    for (;;) {
      const c = this.ch;
      if (c === " " || c === "\t") this.pos++;
      else if (c === "\\" && this.src[this.pos + 1] === "\n") this.pos += 2;
      else if (c === "#" && (this.pos === 0 || /[ \t\n;&|()]/.test(this.src[this.pos - 1] ?? ""))) {
        while (this.pos < this.src.length && this.ch !== "\n") this.pos++;
      } else return;
    }
  }
  private newlines() {
    for (;;) {
      this.blank();
      if (this.ch !== "\n") return;
      this.newline();
    }
  }

  /** O símbolo que está na posição atual, para a mensagem de erro. */
  private token(): string {
    this.blank();
    if (this.pos >= this.src.length) return "";
    const m = (
      this.dash
        ? /^(\n|;;|&&|\|\||<<|>>|[;&|()<>])/
        : /^(\n|;;&|;;|;&|&&|\|\||\|&|&>>|&>|<<<|<<|>>|[;&|()<>])/
    ).exec(this.src.slice(this.pos));
    if (m) return m[0] === "\n" ? "newline" : m[0];
    return /^[^ \t\n;&|()<>]+/.exec(this.src.slice(this.pos))?.[0] ?? "";
  }
  private unexpected(): never {
    const t = this.token();
    if (t === "" || (t === "newline" && this.pos >= this.src.length))
      throw new Incomplete(this.line, undefined, this.want);
    throw new SyntaxFail(`syntax error near unexpected token \`${t}'`, this.line, t, this.want);
  }

  /** Palavra reservada na posição atual, sem consumir. */
  private reserved(): string {
    this.blank();
    const m = /^(?:[a-z]+|[{}!]|\[\[)(?=[ \t\n;&|()<>]|$)/.exec(
      this.src.slice(this.pos, this.pos + 12),
    );
    return m && !(this.dash && BASH_ONLY.has(m[0])) ? m[0] : "";
  }
  private expect(word: string) {
    this.newlines();
    this.want = word;
    if (this.reserved() !== word) this.unexpected();
    this.want = undefined;
    this.pos += word.length;
  }
  /** Lista de comandos até uma destas palavras (que não é consumida) ou símbolos. */
  private body(ends: readonly string[], allowEmpty = false): List {
    const list: List = [];
    const want = ends.includes("esac") ? ";;" : ends[ends.length - 1];
    for (;;) {
      this.newlines();
      this.want = want;
      if (this.pos >= this.src.length) throw new Incomplete(this.line, undefined, want);
      const r = this.reserved();
      if (ends.includes(r) || ends.some((e) => /^\W/.test(e) && e !== "}" && this.at(e))) {
        if (list.length === 0 && !allowEmpty) this.unexpected();
        return list;
      }
      if (RESERVED.has(r) && r !== "in") this.unexpected();
      this.want = undefined;
      list.push(this.andOr());
      this.want = want;
      this.blank();
      if (this.at(";;") || this.at(";&")) {
        if (ends.includes(";;")) continue;
        this.unexpected();
      }
      if (this.ch === ";" || this.ch === "&") this.pos++;
      else if (this.ch === "\n") this.newline();
      else if (this.pos < this.src.length && !ends.some((e) => /^[^\w}]/.test(e) && this.at(e)))
        this.unexpected();
    }
  }

  private andOr(): AndOr {
    this.blank();
    const start = this.pos;
    const first = this.pipeline();
    const rest: AndOr["rest"] = [];
    for (;;) {
      this.blank();
      const op = this.at("&&") ? "&&" : this.at("||") ? "||" : undefined;
      if (!op) break;
      this.pos += 2;
      this.newlines();
      if (this.pos >= this.src.length) throw new Incomplete(this.line);
      rest.push({ op, pipe: this.pipeline() });
    }
    const src = this.src.slice(start, this.pos).trim();
    return {
      first,
      rest,
      bg: this.ch === "&" && !this.at("&&") && (this.dash || !this.at("&>")),
      src,
    };
  }

  private pipeline(): Pipeline {
    this.blank();
    let neg = false;
    let timed = false;
    let plain = false;
    const start = this.pos;
    for (;;) {
      const r = this.reserved();
      if (r === "!") neg = !neg;
      else if (r === "time" && !timed) timed = true;
      else break;
      this.pos += r.length;
      if (r === "time") {
        this.blank();
        if (/^-p[ \t\n]/.test(this.src.slice(this.pos))) {
          this.pos += 2;
          plain = true;
        }
      }
    }
    const cmds = [this.command()];
    const both: boolean[] = [];
    for (;;) {
      this.blank();
      if (this.ch !== "|" || this.at("||")) break;
      const err = !this.dash && this.at("|&");
      both.push(err);
      this.pos += err ? 2 : 1;
      this.newlines();
      if (this.pos >= this.src.length) throw new Incomplete(this.line);
      cmds.push(this.command());
    }
    return { neg, timed, plain, cmds, both, src: this.src.slice(start, this.pos).trim() };
  }

  private command(): Node {
    this.blank();
    const line = this.line;
    const r = this.reserved();
    const base = { line, redirs: [] as Redir[] };
    const finish = (n: Node): Node => {
      for (;;) {
        this.blank();
        const d = this.redir();
        if (!d) return n;
        n.redirs.push(d);
      }
    };
    if (!this.dash && this.at("((")) {
      const save = this.pos;
      this.pos += 2;
      const expr = this.arithUntil("))");
      if (expr) return finish({ ...base, k: "arith", expr });
      this.pos = save;
    }
    if (this.ch === "(") {
      this.pos++;
      const body = this.body([")"]);
      this.pos++;
      return finish({ ...base, k: "subshell", body });
    }
    if (r !== "") {
      if (RESERVED.has(r) && r !== "in") this.unexpected();
      switch (r) {
        case "{": {
          this.pos++;
          const body = this.body(["}"]);
          this.pos++;
          return finish({ ...base, k: "group", body });
        }
        case "if": {
          this.pos += 2;
          const clauses = [];
          let other: List | undefined;
          for (;;) {
            const cond = this.body(["then"]);
            this.expect("then");
            const body = this.body(["elif", "else", "fi"]);
            clauses.push({ cond, body });
            const w = this.reserved();
            this.pos += w.length;
            if (w === "elif") continue;
            if (w === "else") {
              other = this.body(["fi"]);
              this.expect("fi");
            }
            break;
          }
          return finish({ ...base, k: "if", clauses, other });
        }
        case "while":
        case "until": {
          this.pos += 5;
          const cond = this.body(["do"]);
          return finish({ ...base, k: "while", until: r === "until", cond, body: this.doBody() });
        }
        case "for":
        case "select": {
          this.pos += r.length;
          this.blank();
          if (this.dash && !/[A-Za-z_]/.test(this.ch))
            throw new SyntaxFail("Bad for loop variable", this.line);
          if (r === "for" && this.at("((")) {
            this.pos += 2;
            const init = this.arithUntil(";");
            const test = init && this.arithUntil(";");
            const step = test && this.arithUntil("))");
            if (!init || !test || !step) this.unexpected();
            this.blank();
            if (this.ch === ";") this.pos++;
            return finish({ ...base, k: "cfor", init, test, step, body: this.doBody() });
          }
          NAME.lastIndex = this.pos;
          const name = NAME.exec(this.src)?.[0];
          if (!name) this.unexpected();
          this.pos += name.length;
          this.newlines();
          let words: Word[] | undefined;
          if (this.reserved() === "in") {
            this.pos += 2;
            words = [];
            for (;;) {
              this.blank();
              const w = this.word();
              if (!w) break;
              words.push(w);
            }
          }
          this.blank();
          if (this.ch === ";") this.pos++;
          else if (this.ch !== "\n" && words) this.unexpected();
          return finish({ ...base, k: r, name, words, body: this.doBody() });
        }
        case "case": {
          this.pos += 4;
          this.blank();
          const word = this.word();
          if (!word) this.unexpected();
          this.expect("in");
          const items: { pats: Word[]; body: List; end: string }[] = [];
          for (;;) {
            this.newlines();
            if (this.pos >= this.src.length) throw new Incomplete(this.line);
            if (this.reserved() === "esac") break;
            if (this.ch === "(") this.pos++;
            const pats: Word[] = [];
            for (;;) {
              this.blank();
              const p = this.word();
              if (!p) this.unexpected();
              pats.push(p);
              this.blank();
              if (this.ch !== "|") break;
              this.pos++;
            }
            if (this.ch !== ")") this.unexpected();
            this.pos++;
            const body = this.body([";;&", ";;", ";&", "esac"], true);
            const end = [";;&", ";;", ";&"].find((e) => this.at(e)) ?? ";;";
            if (this.reserved() !== "esac") this.pos += end.length;
            items.push({ pats, body, end });
          }
          this.expect("esac");
          return finish({ ...base, k: "case", word, items });
        }
        case "function": {
          const start = this.pos;
          this.pos += 8;
          this.blank();
          const name = /^[^ \t\n()]+/.exec(this.src.slice(this.pos))?.[0];
          if (!name) this.unexpected();
          this.pos += name.length;
          this.blank();
          if (this.at("(")) {
            this.pos++;
            this.blank();
            if (this.ch !== ")") this.unexpected();
            this.pos++;
          }
          return this.func(name, base, start);
        }
        case "coproc":
          throw new NotHere("`coproc` abre um processo ligado ao shell por dois canais.");
        case "[[": {
          this.pos += 2;
          this.inCond = true;
          const expr = this.condOr();
          this.inCond = false;
          this.condBlank();
          if (!this.at("]]")) this.condFail();
          this.pos += 2;
          return finish({ ...base, k: "cond", expr });
        }
        default:
      }
    }
    const fn = /^([^ \t\n()<>;&|"'`$\\=]+)[ \t]*\([ \t]*\)/.exec(
      this.src.slice(this.pos, this.pos + 200),
    );
    if (fn?.[1]) {
      const start = this.pos;
      this.pos += fn[0].length;
      return this.func(fn[1], base, start);
    }
    return this.simple(base);
  }

  private func(name: string, base: { line: number; redirs: Redir[] }, start: number): Node {
    this.newlines();
    if (this.pos >= this.src.length) throw new Incomplete(this.line);
    const body = this.command();
    if (body.k === "simple") this.unexpected();
    return { ...base, k: "func", name, body, src: this.src.slice(start, this.pos) };
  }
  private doBody(): List {
    this.newlines();
    if (this.reserved() === "{") {
      this.pos++;
      const b = this.body(["}"]);
      this.pos++;
      return b;
    }
    this.expect("do");
    const b = this.body(["done"]);
    this.expect("done");
    return b;
  }

  private simple(base: { line: number; redirs: Redir[] }): Node {
    const assigns: Assign[] = [];
    const words: Arg[] = [];
    let decl = false;
    for (;;) {
      this.blank();
      const d = this.redir();
      if (d) {
        base.redirs.push(d);
        continue;
      }
      if (words.length === 0 || decl) {
        const a = this.assign();
        if (a) {
          if (words.length === 0) assigns.push(a);
          else words.push(a);
          continue;
        }
      }
      if (words.length === 0 && this.aliases) this.expandAlias();
      const w = this.word();
      if (!w) {
        if (this.ch === "(" && words.length > 0) this.unexpected();
        break;
      }
      if (words.length === 0) decl = DECL.has(w.raw);
      words.push(w);
    }
    if (words.length === 0 && assigns.length === 0 && base.redirs.length === 0) this.unexpected();
    return { ...base, k: "simple", assigns, words };
  }

  private seenAlias = new Set<string>();
  private aliasEnd = -1;
  /** Troca o apelido no próprio texto, uma vez por nome. */
  private expandAlias() {
    if (this.pos >= this.aliasEnd) this.seenAlias.clear();
    const m = /^[^ \t\n;&|()<>"'`$\\=]+(?=[ \t\n;&|()<>]|$)/.exec(this.src.slice(this.pos));
    const name = m?.[0];
    if (!name || this.seenAlias.has(name)) return;
    const value = this.aliases?.(name);
    if (value === undefined) return;
    this.seenAlias.add(name);
    this.src = this.src.slice(0, this.pos) + value + this.src.slice(this.pos + name.length);
    this.aliasEnd = this.pos + value.length;
    this.blank();
    this.expandAlias();
  }

  private assign(): Assign | undefined {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)(\[|\+?=)/.exec(this.src.slice(this.pos, this.pos + 200));
    if (!m?.[1] || (this.dash && m[2] !== "=")) return undefined;
    const save = this.pos;
    this.pos += m[1].length;
    let index: Word | undefined;
    if (m[2] === "[") {
      this.pos++;
      index = this.until("]");
      this.pos++;
    }
    const append = this.at("+=");
    if (!append && this.ch !== "=") {
      this.pos = save;
      return undefined;
    }
    this.pos += append ? 2 : 1;
    if (this.ch === "(" && this.dash) this.unexpected();
    if (this.ch === "(" && !index) {
      this.pos++;
      const array: { index?: Word; value: Word }[] = [];
      for (;;) {
        this.newlines();
        if (this.pos >= this.src.length) throw new Incomplete(this.line);
        if (this.at(")")) break;
        if (this.at("[")) {
          const back = this.pos;
          this.pos++;
          const i = this.until("]");
          this.pos++;
          if (this.at("=")) {
            this.pos++;
            array.push({ index: i, value: this.word() ?? { parts: [], raw: "" } });
            continue;
          }
          this.pos = back;
        }
        const w = this.word();
        if (!w) this.unexpected();
        array.push({ value: w });
      }
      this.pos++;
      return { name: m[1], append, array };
    }
    return { name: m[1], index, append, value: this.word() ?? { parts: [], raw: "" } };
  }

  private redir(): Redir | undefined {
    REDIR.lastIndex = this.pos;
    const m = REDIR.exec(this.src);
    if (!m) return undefined;
    const op = m[2] as string;
    // Em `echo 2&>f`, o que vem colado antes do `&>` é texto.
    if (m[1] && op.startsWith("&")) return undefined;
    if (this.dash && (op.startsWith("&") || m[1]?.startsWith("{"))) return undefined;
    if (this.dash && op === "<<<")
      throw new SyntaxFail("syntax error near unexpected token `<'", this.line, "redirection");
    // `<(` e `>(` são substituição de processo.
    if (m[1] === "" && (op === "<" || op === ">") && this.src[this.pos + 1] === "(")
      return undefined;
    this.pos += m[0].length;
    this.blank();
    const start = this.pos;
    const target = this.word();
    if (!target) this.unexpected();
    const r: Redir = { op, target };
    if (m[1]?.startsWith("{")) r.into = m[1].slice(1, -1);
    else if (m[1]) r.fd = Number(m[1]);
    if (op === "<<" || op === "<<-") {
      const raw = this.src.slice(start, this.pos);
      const quoted = /["'\\]/.test(raw);
      this.heredocs.push({
        redir: r,
        strip: op === "<<-",
        quoted,
        end: raw.replace(/["'\\]/g, ""),
      });
    }
    return r;
  }

  // ---------- Condição [[ ]] ----------
  private condBlank() {
    this.newlines();
    if (this.pos >= this.src.length) throw new Incomplete(this.line);
  }
  private condFail(): never {
    const t = this.token();
    throw new SyntaxFail(
      `syntax error in conditional expression: unexpected token \`${t}'`,
      this.line,
    );
  }
  private condOr(): Cond {
    let a = this.condAnd();
    for (;;) {
      this.condBlank();
      if (!this.at("||")) return a;
      this.pos += 2;
      a = { c: "or", a, b: this.condAnd() };
    }
  }
  private condAnd(): Cond {
    let a = this.condNot();
    for (;;) {
      this.condBlank();
      if (!this.at("&&")) return a;
      this.pos += 2;
      a = { c: "and", a, b: this.condNot() };
    }
  }
  private condNot(): Cond {
    this.condBlank();
    if (this.ch === "!" && /[ \t\n]|\(/.test(this.src[this.pos + 1] ?? "")) {
      this.pos++;
      return { c: "not", a: this.condNot() };
    }
    if (this.ch === "(") {
      this.pos++;
      const e = this.condOr();
      this.condBlank();
      if (!this.at(")")) this.condFail();
      this.pos++;
      return e;
    }
    const a = this.word();
    if (!a) this.condFail();
    this.condBlank();
    if (UNARY.test(a.raw) && !this.at("]]") && !this.at("&&") && !this.at("||") && !this.at(")")) {
      const b = this.word();
      if (!b) this.condFail();
      return { c: "un", op: a.raw, a: b };
    }
    if (this.at("]]") || this.at("&&") || this.at("||") || this.at(")")) return { c: "word", a };
    const op = /^(=~|==|=|!=|<|>|-[a-z]{2})(?=[ \t\n])/.exec(this.src.slice(this.pos))?.[1];
    if (!op || !BINARY.has(op)) {
      const t = this.token();
      throw new SyntaxFail(
        `conditional binary operator expected\nsyntax error near \`${t}'`,
        this.line,
      );
    }
    this.pos += op.length;
    this.condBlank();
    const b = op === "=~" ? this.regexWord() : this.word();
    if (!b) this.condFail();
    return { c: "bin", op, a, b };
  }
  /** À direita de `=~`, parênteses e `|` fazem parte da expressão regular. */
  private regexWord(): Word {
    const start = this.pos;
    const parts: Part[] = [];
    let depth = 0;
    while (this.pos < this.src.length) {
      const c = this.ch;
      if (/[ \t\n]/.test(c) && depth === 0) break;
      if (c === "(") depth++;
      if (c === ")") {
        if (depth === 0) break;
        depth--;
      }
      if (/[()|<>&; \t\n]/.test(c)) {
        push(parts, c);
        this.pos++;
      } else if (c === "\\") {
        // O escape precisa chegar inteiro à expressão regular.
        push(parts, this.src.slice(this.pos, this.pos + 2));
        this.pos += 2;
      } else this.piece(parts);
    }
    return { parts, raw: this.src.slice(start, this.pos) };
  }

  // ---------- Palavras ----------
  /** Palavra na posição atual, ou undefined se há um operador ou o fim. */
  word(): Word | undefined {
    const start = this.pos;
    const parts: Part[] = [];
    while (this.pos < this.src.length) {
      const c = this.ch;
      if (/[ \t\n;&|]/.test(c)) break;
      if (c === "<" || c === ">") {
        if (this.src[this.pos + 1] !== "(") break;
        if (this.dash) {
          this.pos++;
          this.unexpected();
        }
        this.pos += 2;
        const body = this.body([")"]);
        this.pos++;
        parts.push({ t: "proc", dir: c, body });
        continue;
      }
      if (c === "(") {
        // extglob: ?(…) *(…) +(…) @(…) !(…)
        const last = parts[parts.length - 1];
        if (last?.t !== "lit" || !/[?*+@!]$/.test(last.s) || !(this.inCond || this.extglob()))
          break;
        const end = this.closing(this.pos);
        if (end < 0) throw new Incomplete(this.line, ")");
        last.s += this.src.slice(this.pos, end + 1);
        this.pos = end + 1;
        continue;
      }
      if (c === ")") break;
      this.piece(parts);
    }
    if (this.pos === start) return undefined;
    return { parts, raw: this.src.slice(start, this.pos) };
  }
  private closing(from: number): number {
    let depth = 0;
    for (let i = from; i < this.src.length; i++) {
      if (this.src[i] === "(") depth++;
      else if (this.src[i] === ")" && --depth === 0) return i;
    }
    return -1;
  }

  /** Um pedaço: aspas, escape, expansão ou um caractere comum. */
  private piece(parts: Part[]) {
    const c = this.ch;
    if (c === "\\") {
      if (this.src[this.pos + 1] === "\n") {
        this.pos += 2;
        return;
      }
      if (this.pos + 1 >= this.src.length) throw new Incomplete(this.line);
      parts.push({ t: "sq", s: this.src[this.pos + 1] ?? "\\" });
      this.pos += 2;
    } else if (c === "'") {
      const end = this.src.indexOf("'", this.pos + 1);
      if (end < 0) throw new Incomplete(this.line, "'");
      parts.push({ t: "sq", s: this.src.slice(this.pos + 1, end) });
      this.pos = end + 1;
    } else if (c === '"') {
      this.pos++;
      parts.push({ t: "dq", parts: this.dqParts('"') });
      this.pos++;
    } else if (c === "$") this.dollar(parts, false);
    else if (c === "`") this.backtick(parts);
    else {
      push(parts, c);
      this.pos++;
    }
  }

  private dqParts(end: string): Part[] {
    const parts: Part[] = [];
    const line = this.line;
    for (;;) {
      if (this.pos >= this.src.length) {
        if (end === "") return parts;
        throw new Incomplete(line, end);
      }
      const c = this.ch;
      if (c === end) return parts;
      if (c === "\\") {
        const n = this.src[this.pos + 1] ?? "";
        this.pos += 2;
        if (n === "\n") continue;
        push(parts, "$`\\".includes(n) || (n === '"' && end === '"') ? n : `\\${n}`);
      } else if (c === "$") this.dollar(parts, true);
      else if (c === "`") this.backtick(parts);
      else {
        push(parts, c);
        this.pos++;
      }
    }
  }

  private backtick(parts: Part[]) {
    let end = this.pos + 1;
    while (end < this.src.length && this.src[end] !== "`") end += this.src[end] === "\\" ? 2 : 1;
    if (end >= this.src.length) throw new Incomplete(this.line, "`");
    const inner = this.src.slice(this.pos + 1, end).replace(/\\([$`\\])/g, "$1");
    parts.push({ t: "cmd", body: parseAll(inner, this.line, this.dash) });
    this.pos = end + 1;
  }

  private dollar(parts: Part[], quoted: boolean) {
    const n = this.src[this.pos + 1] ?? "";
    if (n === "(") {
      if (this.src[this.pos + 2] === "(") {
        const save = this.pos;
        this.pos += 3;
        const expr = this.arithUntil("))");
        if (expr) {
          parts.push({ t: "arith", expr });
          return;
        }
        this.pos = save;
      }
      this.pos += 2;
      const line = this.line;
      let body: List;
      try {
        body = this.body([")"], true);
      } catch (e) {
        if (e instanceof Incomplete && !e.open) throw new Incomplete(line, ")");
        throw e;
      }
      this.pos++;
      parts.push({ t: "cmd", body });
    } else if (this.dash && /["'[]/.test(n)) {
      push(parts, "$");
      this.pos++;
    } else if (n === "[") {
      this.pos += 2;
      const expr = this.until("]");
      this.pos++;
      parts.push({ t: "arith", expr });
    } else if (n === "{") this.brace(parts, quoted);
    else if (n === "'" && !quoted) {
      let end = this.pos + 2;
      while (end < this.src.length && this.src[end] !== "'") end += this.src[end] === "\\" ? 2 : 1;
      if (end >= this.src.length) throw new Incomplete(this.line, "'");
      parts.push({ t: "sq", s: unescapeC(this.src.slice(this.pos + 2, end)) });
      this.pos = end + 1;
    } else if (n === '"' && !quoted) this.pos++;
    else {
      NAME.lastIndex = this.pos + 1;
      const name = NAME.exec(this.src)?.[0] ?? (n !== "" && SPECIAL.includes(n) ? n : undefined);
      if (name === undefined) {
        push(parts, "$");
        this.pos++;
        return;
      }
      parts.push({ t: "param", name });
      this.pos += 1 + name.length;
    }
  }

  private brace(parts: Part[], quoted: boolean) {
    const start = this.pos;
    this.pos += 2;
    const p: ParamPart = { t: "param", name: "" };
    // No bash é erro na hora de expandir: os comandos de antes já rodaram.
    const bad = (): void => {
      if (this.dash) throw new SyntaxFail("Bad substitution", this.line);
      const end = this.src.indexOf("}", start);
      if (end < 0) throw new Incomplete(this.line, "}");
      p.bad = `${this.src.slice(start, end + 1)}: bad substitution`;
      p.name = "_";
      this.pos = end + 1;
      parts.push(p);
    };
    if (this.ch === "#" && !/^#[}:%#/=?+-]/.test(this.src.slice(this.pos))) {
      p.pre = "len";
      this.pos++;
    } else if (this.ch === "!" && /^![A-Za-z_@*#0-9]/.test(this.src.slice(this.pos))) {
      p.pre = "indirect";
      this.pos++;
    }
    const m = /^(?:[A-Za-z_][A-Za-z0-9_]*|\d+|[@*#?$!-])/.exec(this.src.slice(this.pos));
    if (!m) {
      if (this.pos >= this.src.length) throw new Incomplete(this.line, "}");
      return bad();
    }
    p.name = m[0];
    this.pos += m[0].length;
    if (
      this.dash &&
      (p.pre === "indirect" || /^(\[|:(?![-=?+])|[/^,@])/.test(this.src.slice(this.pos)))
    )
      return bad();
    if (this.ch === "[") {
      this.pos++;
      p.index = this.until("]");
      this.pos++;
    }
    if (p.pre === "indirect") {
      const all = p.index?.raw === "@" || p.index?.raw === "*";
      if (all) p.pre = "keys";
      else if (/^[@*]}/.test(this.src.slice(this.pos))) {
        p.pre = "names";
        this.pos++;
      }
    }
    if (this.ch === "}") {
      this.pos++;
      parts.push(p);
      return;
    }
    if (this.pos >= this.src.length) throw new Incomplete(this.line, "}");
    if (p.pre === "len") return bad();
    const op = /^(?::[-=?+]|:|[-=?+]|##|#|%%|%|\/\/|\/#|\/%|\/|\^\^|\^|,,|,|@)/.exec(
      this.src.slice(this.pos),
    )?.[0];
    if (!op) return bad();
    p.op = op;
    this.pos += op.length;
    if (op === ":") {
      p.arg = this.until(":", "}");
      if (this.ch === ":") {
        this.pos++;
        p.arg2 = this.until("}");
      }
    } else if (op.startsWith("/")) {
      p.arg = this.until("/", "}");
      if (this.ch === "/") {
        this.pos++;
        p.arg2 = this.until("}");
      }
    } else p.arg = quoted && /[-+=]$/.test(op) ? this.quotedWord() : this.until("}");
    this.pos++;
    parts.push(p);
  }

  /** Palavra de `"${x:-…}"`: já está entre aspas duplas, e a aspa simples é um caractere comum. */
  private quotedWord(): Word {
    const start = this.pos;
    const line = this.line;
    const parts: Part[] = [];
    let single = false;
    for (;;) {
      if (this.pos >= this.src.length) throw new Incomplete(line, single ? "'" : "}");
      const c = this.ch;
      if (c === "}" && !single) break;
      // A aspa simples só serve para esconder o `}`.
      if (c === "'" && !this.dash) single = !single;
      if (c === '"') this.piece(parts);
      else if (c === "\\") {
        const n = this.src[this.pos + 1] ?? "";
        this.pos += 2;
        if (n !== "\n") push(parts, '$`"\\}'.includes(n) ? n : `\\${n}`);
      } else if (c === "$") this.dollar(parts, true);
      else if (c === "`") this.backtick(parts);
      else {
        push(parts, c);
        this.pos++;
      }
    }
    return { parts, raw: this.src.slice(start, this.pos) };
  }

  /** Palavra até um destes caracteres, fora de aspas (que não é consumido). */
  private until(...ends: string[]): Word {
    const start = this.pos;
    const line = this.line;
    const parts: Part[] = [];
    let depth = 0;
    for (;;) {
      if (this.pos >= this.src.length) throw new Incomplete(line, ends[ends.length - 1] ?? "}");
      const c = this.ch;
      if (depth === 0 && ends.includes(c)) break;
      if (c === "[" && ends.includes("]")) depth++;
      if (c === "]" && ends.includes("]")) depth--;
      this.piece(parts);
    }
    return { parts, raw: this.src.slice(start, this.pos) };
  }

  /** Expressão aritmética até `end` com parênteses equilibrados; undefined se não fecha assim. */
  private arithUntil(end: string): Word | undefined {
    const start = this.pos;
    const parts: Part[] = [];
    let depth = 0;
    while (this.pos < this.src.length) {
      const c = this.ch;
      if (depth === 0 && this.at(end)) {
        const raw = this.src.slice(start, this.pos);
        this.pos += end.length;
        return { parts, raw };
      }
      if (c === "(") depth++;
      if (c === ")" && --depth < 0) {
        this.pos = start;
        return undefined;
      }
      if (c === "'" || c === '"') {
        this.pos++;
        continue;
      }
      if (c === "$") this.dollar(parts, true);
      else if (c === "`") this.backtick(parts);
      else {
        push(parts, c);
        this.pos++;
      }
    }
    throw new Incomplete(this.line, ")");
  }
}

function push(parts: Part[], s: string) {
  const last = parts[parts.length - 1];
  if (last?.t === "lit") last.s += s;
  else parts.push({ t: "lit", s });
}

export function parseAll(src: string, line = 1, dash = false): List {
  const p = new Parser(src, line, undefined, undefined, dash);
  const out: List = [];
  for (let l = p.next(); l; l = p.next()) out.push(...l);
  return out;
}

const SIMPLE: Record<string, string> = {
  a: "\x07",
  b: "\b",
  e: "\x1b",
  E: "\x1b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
  v: "\v",
  "\\": "\\",
  "'": "'",
  '"': '"',
  "?": "?",
};
/** Escapes de `$'…'`. */
export function unescapeC(s: string): string {
  return s.replace(
    /\\(?:x([0-9a-fA-F]{1,2})|u([0-9a-fA-F]{1,4})|U([0-9a-fA-F]{1,8})|([0-7]{1,3})|c(.)|([\s\S]))/g,
    (all, x, u, U, o, c, ch) => {
      if (x || u || U) return String.fromCodePoint(Number.parseInt(x ?? u ?? U, 16));
      if (o) return String.fromCharCode(Number.parseInt(o, 8) & 0xff);
      if (c) return String.fromCharCode(c.charCodeAt(0) & 0x1f);
      return SIMPLE[ch as string] ?? all;
    },
  );
}
