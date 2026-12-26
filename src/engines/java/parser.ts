// Analisador sintático descendente. As mensagens e posições de erro seguem o `javac`.
import type {
  Block,
  Case,
  ClassDecl,
  Const,
  EnumConst,
  Expr,
  Import,
  LocalVar,
  Member,
  MethodDecl,
  Modifiers,
  Param,
  Pattern,
  Stmt,
  SwitchE,
  TName,
  Try,
  TypeNode,
  TypeParam,
  Unit,
} from "./ast";
import { F } from "./ast";
import { lex, type Tok } from "./lexer";
import { closest, FatalDiag, type Log, type Source, Unsupported } from "./source";

const PRIMS = new Set(["int", "long", "double", "float", "boolean", "char", "byte", "short"]);
const ASSIGN_OPS = new Set([
  "=",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "<<=",
  ">>=",
  ">>>=",
]);
const PREC: Record<string, number> = {
  "||": 1,
  "&&": 2,
  "|": 3,
  "^": 4,
  "&": 5,
  "==": 6,
  "!=": 6,
  "<": 7,
  ">": 7,
  "<=": 7,
  ">=": 7,
  instanceof: 7,
  "<<": 8,
  ">>": 8,
  ">>>": 8,
  "+": 9,
  "-": 9,
  "*": 10,
  "/": 10,
  "%": 10,
};
const MODS: Record<string, number> = {
  public: F.PUBLIC,
  private: F.PRIVATE,
  protected: F.PROTECTED,
  static: F.STATIC,
  final: F.FINAL,
  abstract: F.ABSTRACT,
  native: F.NATIVE,
  synchronized: F.SYNC,
  default: F.DEFAULT,
  transient: F.TRANSIENT,
  volatile: F.VOLATILE,
  strictfp: F.STRICTFP,
};
const TOP_EXPECTED = "class, interface, enum, or record expected";

const LITERALS = new Set(["int", "long", "float", "double", "char", "String"]);

export class Parser {
  private readonly toks: Tok[];
  private i = 0;
  private lastErr = -1;

  constructor(
    private readonly src: Source,
    private readonly log: Log,
    /** Posição em que termina o código escondido; ali `import` volta a ser aceito. */
    private readonly boundary = 0,
  ) {
    this.toks = lex(src);
  }

  // ---------- Ferramentas ----------
  private get tok(): Tok {
    return this.toks[this.i] as Tok;
  }
  private peek(k = 1): Tok {
    return this.toks[Math.min(this.i + k, this.toks.length - 1)] as Tok;
  }
  private at(k: number): Tok {
    return this.toks[Math.min(k, this.toks.length - 1)] as Tok;
  }
  private get prevEnd(): number {
    return this.i > 0 ? this.at(this.i - 1).end : 0;
  }
  private next(): Tok {
    const t = this.tok;
    if (this.i < this.toks.length - 1) this.i++;
    return t;
  }
  private is(v: string): boolean {
    const t = this.tok;
    return t.v === v && (t.t === "op" || t.t === "kw");
  }
  private isId(v: string): boolean {
    return this.tok.t === "id" && this.tok.v === v;
  }
  private eat(v: string): boolean {
    if (!this.is(v)) return false;
    this.next();
    return true;
  }
  private fail(pos: number, original: string, pt: string): never {
    if (this.tok.t === "eof")
      throw new FatalDiag({
        src: this.src,
        pos: Math.max(0, pos >= this.src.text.length ? this.prevEnd : pos),
        original: "reached end of file while parsing",
        pt: "o arquivo terminou no meio do código. Quase sempre falta fechar uma chave `}`: confira se cada `{` tem o seu par.",
      });
    throw new FatalDiag({ src: this.src, pos, original, pt });
  }
  /** Erro depois do qual ainda dá para continuar lendo. */
  private soft(pos: number, original: string, pt: string): void {
    if (this.tok.t === "eof") this.fail(pos, original, pt);
    if (pos <= this.lastErr) return;
    this.lastErr = pos;
    this.log.add(this.src, pos, original, pt);
  }
  private expect(v: string): Tok {
    if (this.is(v)) return this.next();
    const got = this.tok;
    const where = got.t === "eof" ? "" : `, mas apareceu \`${got.v}\``;
    if (v === ";") {
      this.soft(
        this.prevEnd,
        "';' expected",
        `falta \`;\` no fim do comando. Em Java, todo comando simples termina com ponto e vírgula.`,
      );
      // Como no `javac`: o que sobrou do comando é pulado para não virar outro erro.
      if (got.t !== "id" && got.t !== "kw" && got.t !== "op") {
        while (
          this.tok.t !== "eof" &&
          this.tok.t !== "id" &&
          this.tok.t !== "kw" &&
          !this.is("}")
        ) {
          const semi = this.is(";");
          this.next();
          if (semi) break;
        }
      }
      return got;
    }
    const why: Record<string, string> = {
      ")": `esperava \`)\` aqui${where}. Confira se os parênteses estão em pares.`,
      "(": `esperava \`(\` aqui${where}. A condição ou os parâmetros ficam entre parênteses.`,
      "{": `esperava \`{\` aqui${where}. O corpo fica entre chaves.`,
      "]": `esperava \`]\` aqui${where}. Confira se os colchetes estão em pares.`,
      "}": `esperava \`}\` aqui${where}.`,
    };
    return this.fail(this.prevEnd, `'${v}' expected`, why[v] ?? `esperava \`${v}\` aqui${where}.`);
  }
  /** `free`: aqui o `_` pode ficar no lugar do nome (variável que não vai ser usada). */
  private ident(free = false): Tok {
    const t = this.tok;
    if (t.t === "id") return this.next();
    if (t.t === "kw" && t.v === "_") {
      this.blanks.push({ pos: t.pos, free });
      return this.next();
    }
    if (t.t === "kw" && t.v !== "true" && t.v !== "false" && t.v !== "null" && !PRIMS.has(t.v))
      return this.fail(
        this.exprMode ? t.pos : this.prevEnd,
        this.exprMode ? "illegal start of expression" : "<identifier> expected",
        `esperava um nome aqui, mas \`${t.v}\` é palavra reservada da linguagem e não pode ser usada como nome.`,
      );
    if (t.v === "." && this.at(this.i - 1).v === "." && this.at(this.i - 1).end === t.pos)
      return this.fail(t.pos, "illegal '.'", "há um ponto sobrando aqui.");
    return this.fail(
      this.prevEnd,
      "<identifier> expected",
      t.t === "eof"
        ? "esperava um nome."
        : `esperava um nome aqui, mas apareceu \`${t.v}\`. Se isto é um comando, ele precisa estar dentro de um método.`,
    );
  }
  /** Cada `_` usado como nome, para conferir no fim, quando se sabe a forma do arquivo. */
  private readonly blanks: { pos: number; free: boolean }[] = [];
  private exprMode = false;
  /** Onde começa o comando que está sendo lido. */
  private stmtAt = -1;

  /** Consome um `>` que pode ter vindo grudado em `>>`, `>>>` ou `>=`. */
  private closeAngle(): void {
    const t = this.tok;
    if (t.t === "op" && t.v.startsWith(">")) {
      if (t.v === ">") this.next();
      else this.toks[this.i] = { ...t, v: t.v.slice(1), pos: t.pos + 1 };
      return;
    }
    this.fail(this.prevEnd, "> or ',' expected", "esperava `>` para fechar o parâmetro de tipo.");
  }

  // ---------- Olhar adiante ----------
  /** Índice logo depois de um tipo que começa em `i`, ou -1. */
  private skipType(i: number): number {
    while (this.at(i).v === "@" && this.at(i + 1).t === "id") {
      i += 2;
      if (this.at(i).v === "(") i = this.match(i) + 1;
    }
    const t = this.at(i);
    if (t.t === "kw" && PRIMS.has(t.v)) i++;
    else if (t.t === "id") {
      for (;;) {
        if (this.at(i).t !== "id") return -1;
        i++;
        if (this.at(i).v === "<" && this.at(i).t === "op") {
          i = this.skipArgs(i);
          if (i < 0) return -1;
        }
        if (this.at(i).v === "." && this.at(i + 1).t === "id") i++;
        else break;
      }
    } else return -1;
    while (this.at(i).v === "[" && this.at(i + 1).v === "]") i += 2;
    return i;
  }
  private skipArgs(i: number): number {
    // this.at(i) é "<". Conta profundidade aceitando `>>` e `>>>`.
    let depth = 0;
    for (; ; i++) {
      const t = this.at(i);
      if (t.t === "eof") return -1;
      if (t.t === "id") continue;
      if (t.t === "kw") {
        if (PRIMS.has(t.v) || t.v === "extends" || t.v === "super") continue;
        return -1;
      }
      if (t.t !== "op") return -1;
      switch (t.v) {
        case "<":
          depth++;
          break;
        case ">":
        case ">>":
        case ">>>":
          depth -= t.v.length;
          if (depth === 0) return i + 1;
          if (depth < 0) return -1;
          break;
        case ",":
        case ".":
        case "?":
        case "[":
        case "]":
        case "&":
        case "@":
          break;
        default:
          return -1;
      }
    }
  }
  /** Índice do `)` que fecha o `(` em i. */
  private match(i: number): number {
    let depth = 0;
    for (; ; i++) {
      const t = this.at(i);
      if (t.t === "eof") return i;
      if (t.t !== "op") continue;
      if (t.v === "(") depth++;
      else if (t.v === ")" && --depth === 0) return i;
    }
  }

  // ---------- Tipos ----------
  private annotationsHere(): Modifiers["annos"] {
    const out: Modifiers["annos"] = [];
    while (this.is("@") && this.peek().v !== "interface") {
      const pos = this.next().pos;
      let id = this.ident();
      while (this.is(".")) {
        this.next();
        id = this.ident();
      }
      if (this.is("(")) {
        const close = this.match(this.i);
        this.i = Math.min(close + 1, this.toks.length - 1);
      }
      out.push({ name: id.v, pos, at: id.pos });
    }
    return out;
  }
  typeNode(allowVar = false): TypeNode {
    this.annotationsHere();
    const t = this.tok;
    let node: TypeNode;
    if (t.t === "kw" && PRIMS.has(t.v)) {
      this.next();
      node = { k: "TPrim", name: t.v, pos: t.pos, start: t.pos, end: t.end };
    } else if (t.t === "id") {
      if (allowVar && t.v === "var" && this.peek().t !== "op") {
        this.next();
        return { k: "TVar", pos: t.pos, start: t.pos, end: t.end };
      }
      node = this.className();
      // Nem `var[] x` nem `var` em campo, parâmetro ou retorno.
      if (t.v === "var" && node.k === "TName" && node.parts.length === 1 && !node.parts[0]?.args) {
        const tv: TypeNode = { k: "TVar", pos: t.pos, start: t.pos, end: t.end };
        const full = this.dims(tv);
        if (allowVar) return full;
        this.soft(
          full.pos,
          "'var' is not allowed here",
          "`var` só vale para variável criada dentro de um método, com valor inicial. Em campo, parâmetro e retorno, escreva o tipo por extenso.",
        );
        return full;
      }
    } else if (t.t === "kw" && t.v === "void") {
      this.next();
      node = { k: "TPrim", name: "void", pos: t.pos, start: t.pos, end: t.end };
      return node;
    } else
      return this.fail(
        t.pos,
        t.t === "op" || t.t === "kw" ? "illegal start of type" : "<identifier> expected",
        `esperava um tipo aqui (como \`int\` ou \`String\`), mas apareceu \`${t.v}\`.`,
      );
    return this.dims(node);
  }
  private dims(node: TypeNode): TypeNode {
    while (this.is("[") && this.peek().v === "]") {
      const pos = this.next().pos;
      this.next();
      node = { k: "TArray", elem: node, pos, start: node.start, end: this.prevEnd };
    }
    return node;
  }
  private className(allowDiamond = false): TName {
    const first = this.tok;
    const parts: TName["parts"] = [];
    let pos = first.pos;
    for (;;) {
      const id = this.ident();
      const part: TName["parts"][number] = { name: id.v, pos: id.pos };
      if (this.is("<")) {
        if (allowDiamond && this.peek().v === ">") {
          this.next();
          this.next();
          part.diamond = true;
        } else {
          pos = this.tok.pos;
          part.args = this.typeArgs();
        }
      }
      parts.push(part);
      if (this.is(".") && this.peek().t === "id") {
        pos = this.tok.pos;
        this.next();
      } else break;
    }
    return { k: "TName", parts, pos, start: first.pos, end: this.prevEnd };
  }
  private typeArgs(): TypeNode[] {
    this.expect("<");
    const args: TypeNode[] = [];
    do {
      this.annotationsHere();
      if (this.is("?")) {
        const pos = this.next().pos;
        if (this.eat("extends")) {
          const bound = this.typeNode();
          args.push({ k: "TWild", kind: "extends", bound, pos, start: pos, end: this.prevEnd });
        } else if (this.eat("super")) {
          const bound = this.typeNode();
          args.push({ k: "TWild", kind: "super", bound, pos, start: pos, end: this.prevEnd });
        } else args.push({ k: "TWild", kind: "?", pos, start: pos, end: this.prevEnd });
      } else args.push(this.typeNode());
    } while (this.eat(","));
    this.closeAngle();
    return args;
  }
  private typeParams(): TypeParam[] {
    if (!this.eat("<")) return [];
    const out: TypeParam[] = [];
    do {
      this.annotationsHere();
      const id = this.ident();
      const bounds: TypeNode[] = [];
      if (this.eat("extends")) {
        do bounds.push(this.typeNode());
        while (this.eat("&"));
      }
      out.push({ name: id.v, pos: id.pos, bounds });
    } while (this.eat(","));
    this.closeAngle();
    return out;
  }

  // ---------- Arquivo ----------
  /**
   * `java21`: código da pessoa, em que `_` no lugar de um nome ainda é recurso em teste. O arquivo
   * compacto segue o Java 25, em que ele já vale.
   */
  unit(java21 = false): Unit {
    const at = this.log.diags.length;
    let modern = !java21;
    try {
      const u = this.file(() => {
        modern = true;
      });
      return u;
    } finally {
      this.checkBlanks(modern, at);
    }
  }
  private checkBlanks(modern: boolean, at: number): void {
    const first = this.blanks.find((b) => b.free);
    for (const { pos, free } of this.blanks) {
      if (free && !modern && first?.pos === pos)
        this.log.add(
          this.src,
          pos,
          "unnamed variables are a preview feature and are disabled by default.\n  (use --enable-preview to enable unnamed variables)",
          "`_` no lugar do nome só vale a partir do Java 22. No Java 21, dê um nome à variável, mesmo que ela não seja usada, como `ignorada`.",
        );
      else if (!free)
        this.log.add(
          this.src,
          pos,
          modern
            ? "as of release 21, the underscore keyword '_' is only allowed to declare unnamed patterns, local variables, exception parameters or lambda parameters"
            : "as of release 9, '_' is a keyword, and may not be used as an identifier",
          "`_` sozinho não é um nome: é palavra reservada, e não pode ser lido nem dar nome a campo, método, parâmetro ou classe.",
        );
    }
    // Os erros de escrita saem na ordem do texto.
    const own = this.log.diags.splice(at).sort((a, b) => a.pos - b.pos);
    this.log.diags.push(...own);
  }
  private file(isCompact: () => void): Unit {
    const u: Unit = { imports: [], classes: [] };
    const loose: Member[] = [];
    let sawDecl = false;
    let crossed = this.boundary === 0;
    let looseAt = -1;
    while (this.tok.t !== "eof") {
      if (!crossed && this.tok.pos >= this.boundary) {
        crossed = true;
        sawDecl = false;
      }
      if (this.eat(";")) continue;
      if (this.is("package") || (this.is("@") && false)) {
        if (sawDecl) this.badTop();
        this.next();
        let name = this.ident().v;
        while (this.eat(".")) name += `.${this.ident().v}`;
        this.expect(";");
        u.pkg = name;
        continue;
      }
      if (this.is("import")) {
        if (sawDecl) this.badTop();
        u.imports.push(this.importDecl());
        continue;
      }
      if (this.is("}") || this.is(")") || this.is("{")) this.badTop();
      sawDecl = true;
      const start = this.tok.pos;
      const mods = this.modifiers();
      if (this.isClassStart()) {
        u.classes.push(this.classDecl(mods));
        continue;
      }
      const t = this.tok;
      if (t.t !== "id" && !(t.t === "kw" && (PRIMS.has(t.v) || t.v === "void")) && !this.is("<"))
        this.badTop();
      // `clas Main {`: palavra trocada no lugar de `class`.
      if (t.t === "id" && this.peek().t === "id" && this.peek(2).v === "{") {
        const near = closest(t.v, ["class", "interface", "enum", "record"]);
        this.fail(
          t.pos,
          TOP_EXPECTED,
          `esperava \`class\`, \`interface\`, \`enum\` ou \`record\`, mas apareceu \`${t.v}\`.${near ? ` Você quis dizer \`${near}\`?` : ""}`,
        );
      }
      if (looseAt < 0) looseAt = start;
      isCompact();
      this.member(mods, "Main", "class", loose);
    }
    if (loose.length > 0) {
      // Arquivo compacto: tudo vira membro de uma classe implícita (JEP 512). Sem `main`, é só um
      // trecho para testar: as classes dele não dependem de um objeto. As do `setup`, também não.
      const program = loose.some((m) => m.k === "MethodDecl" && m.name === "main");
      for (const c of u.classes)
        if (c.kind === "class" && (!program || c.pos < this.boundary)) c.mods.flags |= F.STATIC;
      const main: ClassDecl = {
        k: "ClassDecl",
        kind: "class",
        mods: { flags: F.FINAL, annos: [], pos: looseAt },
        name: "Main",
        tparams: [],
        impls: [],
        comps: [],
        consts: [],
        members: [...u.classes, ...loose].sort((a, b) => a.start - b.start),
        pos: looseAt,
        start: looseAt,
        end: this.prevEnd,
        bodyEnd: this.prevEnd,
        implicit: true,
      };
      u.classes = [main];
    }
    return u;
  }
  private badTop(): never {
    const t = this.tok;
    const pt =
      t.v === "}"
        ? "sobrou uma chave `}`. Uma chave fechou a classe antes da hora, ou há uma `}` a mais."
        : t.v === "import"
          ? "os `import` ficam no começo do arquivo, antes das classes."
          : `aqui só cabe uma classe, interface, enum, record ou método, e apareceu \`${t.v}\`. Comandos precisam ficar dentro de um método.`;
    return this.fail(t.pos, TOP_EXPECTED, pt);
  }
  private importDecl(): Import {
    const start = this.next().pos;
    if (this.isId("module") && this.peek().t === "id") {
      this.next();
      let name = this.ident().v;
      while (this.eat(".")) name += `.${this.ident().v}`;
      this.expect(";");
      return {
        name,
        star: true,
        isStatic: false,
        isModule: true,
        pos: start,
        start,
        end: this.prevEnd,
      };
    }
    const isStatic = this.eat("static");
    let name = this.ident().v;
    let star = false;
    let pos = start;
    while (this.is(".")) {
      pos = this.next().pos;
      if (this.eat("*")) {
        star = true;
        break;
      }
      name += `.${this.ident().v}`;
    }
    this.expect(";");
    return { name, star, isStatic, isModule: false, pos, start, end: this.prevEnd };
  }

  // ---------- Declarações ----------
  private modifiers(): Modifiers {
    const m: Modifiers = { flags: 0, annos: [], pos: this.tok.pos };
    for (;;) {
      if (this.is("@") && this.peek().v !== "interface") {
        m.annos.push(...this.annotationsHere());
        continue;
      }
      const t = this.tok;
      let f = 0;
      if (t.t === "kw") {
        f = MODS[t.v] ?? 0;
        if (t.v === "default" && (this.peek().v === ":" || this.peek().v === "->")) f = 0;
      } else if (t.t === "id") {
        const nx = this.peek();
        if (t.v === "sealed" && (nx.t === "id" || nx.t === "kw")) f = F.SEALED;
        else if (t.v === "non" && nx.v === "-" && this.peek(2).v === "sealed") {
          this.next();
          this.next();
          f = F.NONSEALED;
        }
      }
      if (f === 0) return m;
      if (m.flags & f)
        this.fail(t.pos, "repeated modifier", `\`${t.v}\` aparece duas vezes na mesma declaração.`);
      m.flags |= f;
      this.next();
    }
  }
  private isClassStart(): boolean {
    if (this.is("class") || this.is("interface") || this.is("enum") || this.is("@")) return true;
    return (
      this.isId("record") &&
      this.peek().t === "id" &&
      (this.peek(2).v === "(" || this.peek(2).v === "<")
    );
  }
  private classDecl(mods: Modifiers): ClassDecl {
    const kw = this.next();
    let kind: ClassDecl["kind"] = kw.v as ClassDecl["kind"];
    if (kw.v === "@") {
      this.next();
      kind = "annotation";
      throw new Unsupported("criar anotações com `@interface`", this.src, kw.pos);
    }
    const id = this.ident();
    const d: ClassDecl = {
      k: "ClassDecl",
      kind,
      mods,
      name: id.v,
      tparams: this.typeParams(),
      impls: [],
      comps: [],
      consts: [],
      members: [],
      pos: kw.pos,
      start: mods.pos,
      end: 0,
      bodyEnd: 0,
    };
    if (kind === "record") {
      this.expect("(");
      d.comps = this.params(true);
    }
    if (this.eat("extends")) {
      if (kind === "interface") {
        do d.impls.push(this.typeNode());
        while (this.eat(","));
      } else if (kind !== "class")
        this.fail(
          this.prevEnd - 8,
          "'{' expected",
          `\`${kind}\` não pode usar \`extends\`. Ele pode implementar interfaces com \`implements\`.`,
        );
      else d.ext = this.typeNode();
    }
    if (kind !== "interface" && this.eat("implements")) {
      do d.impls.push(this.typeNode());
      while (this.eat(","));
    }
    if (this.isId("permits")) {
      this.next();
      d.permits = [];
      do d.permits.push(this.typeNode());
      while (this.eat(","));
    }
    this.classBody(d);
    return d;
  }
  private classBody(d: ClassDecl): void {
    this.expect("{");
    if (d.kind === "enum") {
      while (!this.is(";") && !this.is("}")) {
        const annos = this.annotationsHere();
        const id = this.ident();
        const c: EnumConst = {
          name: id.v,
          args: [],
          pos: id.pos,
          start: annos[0]?.pos ?? id.pos,
          end: id.end,
        };
        if (this.is("(")) c.args = this.args();
        if (this.is("{")) c.body = this.anonBody(id.pos);
        c.end = this.prevEnd;
        d.consts.push(c);
        if (this.eat(",")) continue;
        if (!this.is(";") && !this.is("}"))
          this.fail(
            this.prevEnd,
            "',', '}', or ';' expected",
            "os valores do `enum` são separados por vírgula, e a lista termina com `;` quando há campos ou métodos depois.",
          );
      }
      this.eat(";");
    }
    while (!this.is("}")) {
      if (this.tok.t === "eof") this.fail(this.prevEnd, "", "");
      if (this.eat(";")) continue;
      const mods = this.modifiers();
      if (this.isClassStart()) d.members.push(this.classDecl(mods));
      else if (this.is("{")) {
        const start = mods.flags ? mods.pos : this.tok.pos;
        const body = this.block();
        d.members.push({
          k: "Init",
          isStatic: (mods.flags & F.STATIC) !== 0,
          body,
          pos: body.pos,
          start,
          end: this.prevEnd,
        });
      } else this.member(mods, d.name, d.kind, d.members);
    }
    d.bodyEnd = this.tok.pos;
    this.next();
    d.end = this.prevEnd;
  }
  private anonBody(pos: number): ClassDecl {
    const d: ClassDecl = {
      k: "ClassDecl",
      kind: "class",
      mods: { flags: 0, annos: [], pos },
      name: "",
      tparams: [],
      impls: [],
      comps: [],
      consts: [],
      members: [],
      pos,
      start: pos,
      end: 0,
      bodyEnd: 0,
    };
    this.classBody(d);
    return d;
  }
  private member(mods: Modifiers, cls: string, kind: ClassDecl["kind"], out: Member[]): void {
    const isRecord = kind === "record";
    const tparams = this.typeParams();
    const t = this.tok;
    const start = mods.flags || mods.annos.length ? mods.pos : t.pos;
    if (t.t === "id" && this.peek().v === "(") {
      if (t.v !== cls)
        this.fail(
          t.pos,
          "invalid method declaration; return type required",
          `o método \`${t.v}\` está sem tipo de retorno. Escreva \`void\` se ele não devolve nada, ou o tipo do valor devolvido. (Construtor tem o mesmo nome da classe, \`${cls}\`.)`,
        );
      this.next();
      out.push(this.methodRest(mods, tparams, undefined, t, start));
      return;
    }
    if (isRecord && t.t === "id" && t.v === cls && this.peek().v === "{") {
      this.next();
      const body = this.block();
      out.push({
        k: "MethodDecl",
        mods,
        tparams,
        name: t.v,
        params: [],
        throws: [],
        body,
        compact: true,
        pos: t.pos,
        start,
        end: this.prevEnd,
      });
      return;
    }
    if (!(t.t === "id" || (t.t === "kw" && (PRIMS.has(t.v) || t.v === "void")))) {
      if (t.t === "kw" || t.t === "op")
        this.fail(
          t.pos,
          "illegal start of type",
          `\`${t.v}\` não pode ficar solto na classe. Comandos ficam dentro de métodos.`,
        );
      this.fail(
        t.pos,
        "illegal start of type",
        `esperava a declaração de um campo ou método, mas apareceu \`${t.v}\`.`,
      );
    }
    const tn = this.typeNode();
    const id = this.ident();
    if (this.is("(")) {
      out.push(this.methodRest(mods, tparams, tn, id, start));
      return;
    }
    if (tn.k === "TPrim" && tn.name === "void") this.expect("(");
    if (isRecord && !(mods.flags & F.STATIC))
      this.soft(
        id.pos,
        "field declaration must be static\n  (consider replacing field with record component)",
        "record não tem campos extras: os dados dele são os componentes entre parênteses.",
      );
    this.declarators(tn, id, (type, name, init) => {
      if (kind === "interface" && !init)
        this.fail(
          this.prevEnd,
          "= expected",
          `campo de interface é sempre uma constante, então \`${name.v}\` precisa de um valor. Se a ideia é guardar um dado, coloque o campo numa classe.`,
        );
      out.push({
        k: "FieldDecl",
        mods,
        tn: type,
        name: name.v,
        init,
        pos: name.pos,
        start,
        end: this.prevEnd,
      });
    });
    this.expect(";");
  }
  private declarators(
    tn: TypeNode,
    first: Tok,
    add: (tn: TypeNode, name: Tok, init: Expr | undefined) => void,
    isLocal = false,
  ): void {
    let id = first;
    for (;;) {
      const type = this.dims(tn);
      if (type.k === "TArray") {
        let base: TypeNode = type;
        while (base.k === "TArray") base = base.elem;
        if (base.k === "TVar")
          this.soft(
            base.pos,
            "'var' is not allowed as an element type of an array",
            "não dá para usar `var` com `[]`. Escreva o tipo do array, como `int[]`.",
          );
      }
      let init: Expr | undefined;
      if (this.eat("=")) init = this.is("{") ? this.arrInit() : this.expr();
      add(type, id, init);
      if (!this.eat(",")) return;
      id = this.ident(isLocal);
      if (tn.k === "TVar")
        this.soft(
          tn.pos,
          "'var' is not allowed in a compound declaration",
          "`var` declara uma variável por vez. Separe em duas linhas.",
        );
    }
  }
  private methodRest(
    mods: Modifiers,
    tparams: TypeParam[],
    ret: TypeNode | undefined,
    id: Tok,
    start: number,
  ): MethodDecl {
    this.expect("(");
    const m: MethodDecl = {
      k: "MethodDecl",
      mods,
      tparams,
      ret,
      name: id.v,
      params: this.params(),
      throws: [],
      pos: id.pos,
      start,
      end: 0,
    };
    if (ret) m.ret = this.dims(ret);
    if (this.eat("throws")) {
      do m.throws.push(this.typeNode());
      while (this.eat(","));
    }
    if (this.is("{")) m.body = this.block();
    else if (this.is(";")) this.next();
    else
      this.fail(
        this.prevEnd,
        "';' expected",
        `esperava \`{\` para abrir o corpo do método \`${id.v}\`.`,
      );
    m.end = this.prevEnd;
    return m;
  }
  /** Depois do "(": lê até o ")". */
  private params(record = false): Param[] {
    const out: Param[] = [];
    if (this.eat(")")) return out;
    do {
      const m = this.modifiers();
      const start = this.tok.pos;
      const extra = m.flags & ~F.FINAL;
      if (extra && !record) {
        const word = Object.entries(MODS).find(([, f]) => f & extra)?.[0] ?? "";
        this.soft(
          start,
          `modifier ${word} not allowed here`,
          `parâmetro só aceita \`final\` na frente: tire o \`${word}\`.`,
        );
      }
      let tn = this.typeNode();
      let varargs = false;
      if (this.is("...")) {
        const pos = this.next().pos;
        varargs = true;
        tn = { k: "TArray", elem: tn, pos, start: tn.start, end: this.prevEnd };
      }
      const id = this.ident();
      tn = this.dims(tn);
      out.push({
        tn,
        name: id.v,
        varargs,
        final: (m.flags & F.FINAL) !== 0,
        pos: id.pos,
        start,
        end: this.prevEnd,
      });
      if (record && m.flags)
        this.soft(
          id.pos,
          "record components cannot have modifiers",
          "componente de record é só tipo e nome: ele já vira um campo `private final` com um método de leitura.",
        );
    } while (this.eat(","));
    if (!this.is(")"))
      this.fail(
        this.prevEnd,
        "',', ')', or '[' expected",
        "a lista de parâmetros precisa ser fechada com `)`, e cada parâmetro tem tipo e nome, separados por vírgula.",
      );
    this.next();
    return out;
  }

  // ---------- Comandos ----------
  block(): Block {
    const open = this.expect("{");
    const body = this.stmts();
    if (!this.is("}")) this.expect("}");
    this.next();
    return { k: "Block", body, pos: open.pos, start: open.pos, end: this.prevEnd };
  }
  private stmts(): Stmt[] {
    const out: Stmt[] = [];
    while (!this.is("}") && !this.is("case") && this.tok.t !== "eof") {
      if (this.is("default") && (this.peek().v === ":" || this.peek().v === "->")) break;
      this.blockStmt(out);
    }
    return out;
  }
  private isLocalDecl(): boolean {
    const t = this.tok;
    if (t.t === "kw" ? !PRIMS.has(t.v) : t.t !== "id") return false;
    const j = this.skipType(this.i);
    if (j < 0) return false;
    const n = this.at(j);
    return n.t === "id" || (n.t === "kw" && n.v === "_");
  }
  private localVars(mods: Modifiers | null, out: Stmt[]): void {
    const dpos = mods && (mods.flags || mods.annos.length) ? mods.pos : this.tok.pos;
    const tn = this.typeNode(true);
    const id = this.ident(true);
    this.declarators(
      tn,
      id,
      (type, name, init) => {
        out.push({
          k: "LocalVar",
          tn: type,
          name: name.v,
          init,
          final: mods !== null && (mods.flags & F.FINAL) !== 0,
          pos: name.pos,
          start: dpos,
          dpos,
          end: this.prevEnd,
        });
      },
      true,
    );
  }
  private blockStmt(out: Stmt[]): void {
    const t = this.tok;
    if (t.t === "id") {
      if (t.v === "yield" && this.isYield()) {
        out.push(this.stmt());
        return;
      }
      if (
        this.isClassStart() ||
        ((t.v === "sealed" || t.v === "non") && this.peek().t !== "op" && this.peek().v !== "=")
      ) {
        const d = this.classDecl(this.modifiers());
        out.push({ k: "LocalClass", decl: d, pos: d.pos, start: d.start, end: d.end });
        return;
      }
    }
    if (
      this.is("final") ||
      this.is("abstract") ||
      this.is("static") ||
      this.is("@") ||
      this.is("class") ||
      this.is("interface") ||
      this.is("enum")
    ) {
      if (this.is("static")) this.illegalStart();
      const mods = this.modifiers();
      if (this.isClassStart()) {
        const d = this.classDecl(mods);
        out.push({ k: "LocalClass", decl: d, pos: d.pos, start: d.start, end: d.end });
        return;
      }
      if (mods.flags & ~F.FINAL)
        this.fail(
          this.tok.pos,
          TOP_EXPECTED,
          "variável dentro de método só aceita `final` na frente. `abstract` vale para classes e métodos.",
        );
      this.localVars(mods, out);
      this.expect(";");
      return;
    }
    if (this.is("public") || this.is("private") || this.is("protected")) {
      this.fail(
        t.pos,
        "illegal start of expression",
        `\`${t.v}\` só vale em membros da classe. Se isto é um método novo, falta fechar a chave \`}\` do método anterior: em Java não se declara método dentro de método.`,
      );
    }
    if (this.isLocalDecl()) {
      this.localVars(null, out);
      if (this.is("(")) {
        // Método dentro de método.
        this.fail(
          this.prevEnd,
          "';' expected",
          "parece um método declarado dentro de outro. Feche a chave `}` do método anterior antes de começar um novo.",
        );
      }
      this.expect(";");
      return;
    }
    if (this.is("void") && this.peek().t === "id") {
      this.fail(
        t.pos,
        "illegal start of expression",
        "parece um método declarado dentro de outro. Feche a chave `}` do método anterior antes de começar um novo.",
      );
    }
    out.push(this.stmt());
  }
  private isYield(): boolean {
    const n = this.peek();
    if (n.t === "id" || LITERALS.has(n.t)) return true;
    if (n.t === "kw")
      return ["new", "switch", "this", "super", "true", "false", "null", "int", "double"].includes(
        n.v,
      );
    if (n.v === "(" || n.v === "!" || n.v === "~" || n.v === "-" || n.v === "+") {
      if (n.v === "(") {
        // yield(x); seria chamada; `yield (a) + b;` é yield. O javac trata como yield quando há mais depois.
        return true;
      }
      return this.peek(2).v !== n.v;
    }
    return false;
  }
  private parExpr(): Expr {
    this.expect("(");
    const e = this.expr();
    this.expect(")");
    return e;
  }
  private stmt(): Stmt {
    const t = this.tok;
    const start = t.pos;
    const done = <T extends object>(n: T): T & { pos: number; start: number; end: number } => ({
      pos: start,
      start,
      ...n,
      end: this.prevEnd,
    });
    if (t.t === "op") {
      if (t.v === "{") return this.block();
      if (t.v === ";") {
        this.next();
        return done({ k: "Empty" as const });
      }
    }
    if (t.t === "id") {
      if (this.peek().v === ":" && this.peek().t === "op") {
        this.next();
        this.next();
        const body = this.stmt();
        return done({ k: "Labeled" as const, label: t.v, body });
      }
      if (t.v === "yield" && this.isYield()) {
        this.next();
        const e = this.expr();
        this.expect(";");
        return done({ k: "Yield" as const, e });
      }
    }
    if (t.t === "kw") {
      switch (t.v) {
        case "if": {
          this.next();
          const c = this.parExpr();
          const a = this.bodyStmt();
          const b = this.eat("else") ? this.bodyStmt() : undefined;
          return done({ k: "If" as const, c, a, b });
        }
        case "while": {
          this.next();
          const c = this.parExpr();
          return done({ k: "While" as const, c, body: this.bodyStmt() });
        }
        case "do": {
          this.next();
          const body = this.bodyStmt();
          this.expect("while");
          const c = this.parExpr();
          this.expect(";");
          return done({ k: "DoWhile" as const, c, body });
        }
        case "for":
          return this.forStmt(start);
        case "return": {
          this.next();
          const e = this.is(";") ? undefined : this.expr();
          this.expect(";");
          return done({ k: "Return" as const, e });
        }
        case "break":
        case "continue": {
          this.next();
          const label = this.tok.t === "id" ? this.next().v : undefined;
          this.expect(";");
          return done({ k: t.v === "break" ? ("Break" as const) : ("Continue" as const), label });
        }
        case "throw": {
          this.next();
          const e = this.expr();
          this.expect(";");
          return done({ k: "Throw" as const, e });
        }
        case "try":
          return this.tryStmt(start);
        case "switch": {
          const sw = this.switchE(false);
          // `switch` usado como expressão no começo de um comando não existe na prática.
          return sw as Stmt;
        }
        case "synchronized": {
          this.next();
          const e = this.parExpr();
          return done({ k: "Sync" as const, e, body: this.block() });
        }
        case "assert": {
          this.next();
          const c = this.expr();
          const msg = this.eat(":") ? this.expr() : undefined;
          this.expect(";");
          return done({ k: "Assert" as const, c, msg });
        }
        case "else":
          return this.fail(
            t.pos,
            "'else' without 'if'",
            "este `else` está sem `if`. Confira se as chaves do `if` fecharam no lugar certo ou se há um `;` sobrando.",
          );
        case "catch":
          return this.fail(
            t.pos,
            "'catch' without 'try'",
            "este `catch` está sem `try`. Confira as chaves antes dele.",
          );
        case "finally":
          return this.fail(
            t.pos,
            "'finally' without 'try'",
            "este `finally` está sem `try`. Confira as chaves antes dele.",
          );
        default:
      }
    }
    this.stmtAt = this.tok.pos;
    const e = this.expr(true);
    this.checkStmt(e);
    this.expect(";");
    return done({ k: "ExprStmt" as const, e });
  }
  private checkStmt(e: Expr): void {
    if (e.k === "Call" || e.k === "New" || e.k === "Assign" || e.k === "IncDec") return;
    this.soft(
      e.pos,
      "not a statement",
      e.k === "Binary" && e.op === "=="
        ? "isto compara e joga o resultado fora. Para guardar um valor, use um só `=`."
        : "isto é um valor solto, não um comando. Guarde numa variável, passe para um método ou apague.",
    );
  }
  /** Corpo de `if`, `for`, `while`: declaração de variável solta não é permitida. */
  private bodyStmt(): Stmt {
    if (this.isLocalDecl() && !(this.isId("yield") && this.isYield())) {
      const out: Stmt[] = [];
      this.localVars(null, out);
      const v = out[0] as LocalVar;
      this.soft(
        v.pos,
        "variable declaration not allowed here",
        "a variável declarada aqui deixaria de existir na mesma linha. Coloque chaves `{ }` em volta do corpo.",
      );
      this.expect(";");
      return v;
    }
    return this.stmt();
  }
  private forStmt(start: number): Stmt {
    this.next();
    this.expect("(");
    const init: Stmt[] = [];
    if (!this.is(";")) {
      const hasMods = this.is("final") || this.is("@");
      if (hasMods || this.isLocalDecl()) {
        const mods = hasMods ? this.modifiers() : null;
        this.localVars(mods, init);
        const v = init[0] as LocalVar;
        if (init.length === 1 && !v.init && this.eat(":")) {
          const e = this.expr();
          this.expect(")");
          const body = this.bodyStmt();
          return { k: "ForEach", v, e, body, pos: start, start, end: this.prevEnd };
        }
      } else {
        do {
          const e = this.expr(true);
          this.checkStmt(e);
          init.push({ k: "ExprStmt", e, pos: e.pos, start: e.start, end: e.end });
        } while (this.eat(","));
      }
    }
    this.expect(";");
    const c = this.is(";") ? undefined : this.expr();
    this.expect(";");
    const upd: Expr[] = [];
    if (!this.is(")")) {
      do {
        const e = this.expr(true);
        this.checkStmt(e);
        upd.push(e);
      } while (this.eat(","));
    }
    this.expect(")");
    const body = this.bodyStmt();
    return { k: "For", init, c, upd, body, pos: start, start, end: this.prevEnd };
  }
  private tryStmt(start: number): Stmt {
    this.next();
    const res: Try["res"] = [];
    if (this.eat("(")) {
      while (!this.is(")")) {
        const hasMods = this.is("final");
        if (hasMods || this.isLocalDecl()) {
          const mods = hasMods ? this.modifiers() : null;
          const dpos = this.tok.pos;
          const tn = this.typeNode(true);
          const id = this.ident(true);
          this.expect("=");
          const init = this.expr();
          res.push({
            k: "LocalVar",
            tn,
            name: id.v,
            init,
            final: true,
            pos: id.pos,
            start: mods?.pos ?? dpos,
            dpos,
            end: this.prevEnd,
          });
        } else {
          const e = this.expr();
          res.push({ k: "ExprStmt", e, pos: e.pos, start: e.start, end: e.end });
        }
        if (!this.eat(";")) break;
      }
      this.expect(")");
    }
    const body = this.block();
    const catches: Try["catches"] = [];
    while (this.is("catch")) {
      const pos = this.next().pos;
      this.expect("(");
      const mods = this.modifiers();
      const dpos = this.tok.pos;
      const first = this.typeNode();
      const alts = [first];
      while (this.eat("|")) alts.push(this.typeNode());
      const id = this.ident(true);
      this.expect(")");
      const b = this.block();
      const tn: TypeNode =
        alts.length === 1
          ? first
          : { k: "TUnion", alts, pos: first.pos, start: first.start, end: first.end };
      catches.push({
        v: {
          k: "LocalVar",
          tn,
          name: id.v,
          final: (mods.flags & F.FINAL) !== 0 || alts.length > 1,
          pos: id.pos,
          start: dpos,
          dpos,
          end: id.end,
        },
        body: b,
        pos,
      });
    }
    const fin = this.eat("finally") ? this.block() : undefined;
    if (catches.length === 0 && !fin && res.length === 0)
      this.soft(
        start,
        "'try' without 'catch', 'finally' or resource declarations",
        "o `try` precisa de um `catch` ou de um `finally` depois do bloco.",
      );
    return { k: "Try", res, body, catches, fin, pos: start, start, end: this.prevEnd };
  }
  private switchE(isExpr: boolean): SwitchE {
    const start = this.next().pos;
    const selPos = this.tok.pos;
    const sel = this.parExpr();
    this.expect("{");
    const cases: Case[] = [];
    let arrowKind: boolean | null = null;
    while (!this.is("}")) {
      const t = this.tok;
      const c: Case = {
        labels: [],
        isDefault: false,
        arrow: false,
        body: [],
        pos: t.pos,
        start: t.pos,
        end: 0,
      };
      if (this.eat("default")) c.isDefault = true;
      else if (this.eat("case")) {
        do {
          if (this.is("default")) {
            this.next();
            c.isDefault = true;
          } else if (
            this.is("null") &&
            (this.peek().v === "," || this.peek().v === "->" || this.peek().v === ":")
          ) {
            this.next();
            c.labels.push({ k: "null" });
          } else if (this.isPattern()) c.labels.push({ k: "pat", p: this.pattern() });
          else {
            const save = this.noLambda;
            this.noLambda = true;
            const e = this.ternary();
            this.noLambda = save;
            c.labels.push({ k: "expr", e });
          }
        } while (this.eat(","));
        if (this.isId("when")) {
          this.next();
          const save = this.noLambda;
          this.noLambda = true;
          c.guard = this.ternary();
          this.noLambda = save;
        }
      } else
        this.fail(
          this.tok.pos,
          "case, default, or '}' expected",
          `dentro do \`switch\`, esperava \`case\` ou \`default\`, mas apareceu \`${t.v}\`.`,
        );
      if (this.is("->")) c.arrow = true;
      else if (!this.is(":"))
        this.fail(this.prevEnd, ": or -> expected", "depois do valor do `case` vem `:` ou `->`.");
      this.next();
      if (arrowKind !== null && arrowKind !== c.arrow)
        this.fail(
          c.pos,
          "different case kinds used in the switch",
          "o mesmo `switch` não pode misturar `case X:` com `case X ->`.",
        );
      arrowKind = c.arrow;
      if (c.arrow) {
        if (this.is("{")) c.body = [this.block()];
        else if (this.is("throw")) c.body = [this.stmt()];
        else {
          const e = this.expr(!isExpr);
          if (isExpr) c.expr = e;
          else {
            this.checkStmt(e);
            c.body = [{ k: "ExprStmt", e, pos: e.pos, start: e.start, end: e.end }];
          }
          this.expect(";");
        }
      } else c.body = this.stmts();
      c.end = this.prevEnd;
      cases.push(c);
    }
    const bodyEnd = this.tok.pos;
    this.next();
    return {
      k: "Switch",
      sel,
      selPos,
      cases,
      isExpr,
      pos: start,
      start,
      end: this.prevEnd,
      bodyEnd,
    };
  }
  private noLambda = false;
  private isPattern(): boolean {
    if (this.is("final") || this.is("@")) return true;
    const j = this.skipType(this.i);
    if (j < 0) return false;
    const n = this.at(j);
    if (n.t === "id") return !(n.v === "when" && this.at(j + 1).t !== "op");
    if (n.t === "kw" && n.v === "_") return true;
    return n.v === "(" && n.t === "op";
  }
  private pattern(): Pattern {
    if (this.is("final") || this.is("@")) this.modifiers();
    const start = this.tok.pos;
    if (this.tok.v === "_" && this.peek().t === "op") {
      this.ident(true);
      const tn: TypeNode = { k: "TVar", pos: start, start, end: this.prevEnd };
      return { k: "TypePat", tn, name: "_", pos: start, start, end: this.prevEnd };
    }
    const tn = this.typeNode(true);
    if (this.is("(")) {
      this.next();
      const subs: Pattern[] = [];
      if (!this.is(")")) {
        do subs.push(this.pattern());
        while (this.eat(","));
      }
      this.expect(")");
      return { k: "RecPat", tn, subs, pos: start, start, end: this.prevEnd };
    }
    const id = this.ident(true);
    return { k: "TypePat", tn, name: id.v, pos: id.pos, start, end: this.prevEnd };
  }

  // ---------- Expressões ----------
  private illegalStart(): never {
    const t = this.tok;
    const hint: Record<string, string> = {
      ")": "falta um valor antes de fechar o parêntese.",
      ";": "falta um valor antes do `;`.",
      ",": "há uma vírgula sem valor ao lado.",
      "]": "falta o índice ou o tamanho entre os colchetes.",
      "}": "a expressão ficou pela metade antes da `}`.",
      "=": "o `=` está no lugar errado.",
      else: "este `else` está sem `if`.",
    };
    return this.fail(
      t.pos,
      "illegal start of expression",
      `${hint[t.v] ?? `uma expressão não pode começar com \`${t.v}\`.`} Confira também a linha de cima: um erro ali costuma aparecer aqui.`,
    );
  }
  expr(_stmt = false): Expr {
    const save = this.exprMode;
    this.exprMode = true;
    const save2 = this.noLambda;
    this.noLambda = false;
    try {
      return this.assignment();
    } finally {
      this.exprMode = save;
      this.noLambda = save2;
    }
  }
  private assignment(): Expr {
    const l = this.ternary();
    const t = this.tok;
    if (t.t === "op" && ASSIGN_OPS.has(t.v)) {
      this.next();
      const r = this.assignment();
      return {
        k: "Assign",
        op: t.v === "=" ? "=" : t.v.slice(0, -1),
        l,
        r,
        pos: t.pos,
        start: l.start,
        end: r.end,
      };
    }
    return l;
  }
  private ternary(): Expr {
    const c = this.binary(1);
    if (!this.is("?")) return c;
    const pos = this.next().pos;
    const save = this.noLambda;
    this.noLambda = false;
    const a = this.assignment();
    this.noLambda = save;
    if (!this.is(":"))
      this.fail(
        this.prevEnd,
        ": expected",
        "o operador `? :` precisa dos dois lados: `condição ? seVerdadeiro : seFalso`.",
      );
    this.next();
    const b = this.isLambda() ? this.lambda() : this.ternary();
    return { k: "Cond", c, a, b, pos, start: c.start, end: b.end };
  }
  private binary(min: number): Expr {
    let l = this.unary();
    for (;;) {
      const t = this.tok;
      const p = t.t === "op" || t.v === "instanceof" ? PREC[t.v] : undefined;
      if (p === undefined || p < min) return l;
      this.next();
      if (t.v === "instanceof") {
        if (this.is("final") || this.isPattern()) {
          const pat = this.pattern();
          l = { k: "InstOf", e: l, pat, pos: t.pos, start: l.start, end: this.prevEnd };
        } else {
          const tn = this.typeNode();
          l = { k: "InstOf", e: l, tn, pos: t.pos, start: l.start, end: this.prevEnd };
        }
        continue;
      }
      const r = this.binary(p + 1);
      l = { k: "Binary", op: t.v, l, r, pos: t.pos, start: l.start, end: r.end };
    }
  }
  private unary(): Expr {
    const t = this.tok;
    if (t.t === "op") {
      if (t.v === "-" || t.v === "+") {
        this.next();
        const lit = this.tok;
        if (
          t.v === "-" &&
          (lit.t === "int" || lit.t === "long") &&
          lit.dec &&
          lit.pos === t.end &&
          !this.suffixAfterLiteral()
        ) {
          // `-2147483648` é um literal só.
          this.next();
          const val =
            lit.t === "int" ? -(lit.val as number) | 0 : BigInt.asIntN(64, -(lit.val as bigint));
          return { k: "Lit", lit: lit.t, val, pos: t.pos, start: t.pos, end: lit.end };
        }
        const e = this.unary();
        return { k: "Unary", op: t.v, e, pos: t.pos, start: t.pos, end: e.end };
      }
      if (t.v === "!" || t.v === "~") {
        this.next();
        const e = this.unary();
        return { k: "Unary", op: t.v, e, pos: t.pos, start: t.pos, end: e.end };
      }
      if (t.v === "++" || t.v === "--") {
        this.next();
        const e = this.unary();
        return { k: "IncDec", op: t.v, prefix: true, e, pos: t.pos, start: t.pos, end: e.end };
      }
      if (t.v === "(") {
        if (this.isLambda()) return this.lambda();
        const c = this.castEnd();
        if (c >= 0) {
          this.next();
          let tn = this.typeNode();
          if (this.is("&")) {
            const parts = [tn];
            while (this.eat("&")) parts.push(this.typeNode());
            tn = { k: "TInter", parts, pos: tn.pos, start: tn.start, end: this.prevEnd };
          }
          this.expect(")");
          const e = this.isLambda() ? this.lambda() : this.unary();
          return { k: "Cast", tn, e, pos: t.pos, start: t.pos, end: e.end };
        }
      }
    }
    if (this.isLambda()) return this.lambda();
    let e = this.suffixes(this.primary());
    while (this.is("++") || this.is("--")) {
      const o = this.next();
      e = {
        k: "IncDec",
        op: o.v as "++" | "--",
        prefix: false,
        e,
        pos: o.pos,
        start: e.start,
        end: o.end,
      };
    }
    return e;
  }
  private suffixAfterLiteral(): boolean {
    return this.peek().v === "." && this.peek().t === "op";
  }
  /** Se o `(` atual abre um cast, índice do `)`; senão, -1. */
  private castEnd(): number {
    let j = this.i + 1;
    const first = this.at(j);
    j = this.skipType(j);
    if (j < 0) return -1;
    while (this.at(j).v === "&" && this.at(j).t === "op") {
      j = this.skipType(j + 1);
      if (j < 0) return -1;
    }
    if (this.at(j).v !== ")" || this.at(j).t !== "op") return -1;
    if (first.t === "kw" && this.at(j - 1).v !== "]") return j; // primitivo
    const n = this.at(j + 1);
    if (n.t === "id" || LITERALS.has(n.t)) return j;
    if (n.t === "kw")
      return [
        "this",
        "super",
        "new",
        "true",
        "false",
        "null",
        "switch",
        "int",
        "double",
        "_",
      ].includes(n.v)
        ? j
        : -1;
    return n.v === "(" || n.v === "!" || n.v === "~" ? j : -1;
  }
  private isLambda(): boolean {
    if (this.noLambda) return false;
    const t = this.tok;
    if (t.t === "id" || (t.t === "kw" && t.v === "_"))
      return this.peek().v === "->" && this.peek().t === "op";
    if (t.v !== "(" || t.t !== "op") return false;
    const n = this.at(this.match(this.i) + 1);
    return n.v === "->" && n.t === "op";
  }
  private lambda(): Expr {
    const start = this.tok.pos;
    const params: { name: string; pos: number; tn?: TypeNode; final?: boolean }[] = [];
    let explicit = false;
    if (this.eat("(")) {
      if (!this.is(")")) {
        const n = this.peek();
        const implicit =
          (this.tok.t === "id" || this.is("_")) && (n.v === "," || n.v === ")") && n.t === "op";
        do {
          if (implicit) {
            const id = this.ident(true);
            params.push({ name: id.v, pos: id.pos });
          } else {
            const at = this.tok;
            const m = this.modifiers();
            if (m.flags & ~F.FINAL)
              this.fail(
                at.pos,
                "illegal start of expression",
                `\`${at.v}\` não vale em parâmetro de lambda.`,
              );
            let tn = this.typeNode(true);
            if (this.is("...")) {
              const pos = this.next().pos;
              tn = { k: "TArray", elem: tn, pos, start: tn.start, end: this.prevEnd };
            }
            const id = this.ident(true);
            explicit = tn.k !== "TVar";
            params.push({
              name: id.v,
              pos: id.pos,
              ...(explicit ? { tn } : {}),
              final: (m.flags & F.FINAL) !== 0,
            });
          }
        } while (this.eat(","));
      } else explicit = true;
      this.expect(")");
    } else {
      const id = this.ident(true);
      params.push({ name: id.v, pos: id.pos });
    }
    this.expect("->");
    const body = this.is("{") ? this.lambdaBlock() : this.expr();
    return { k: "Lambda", params, explicit, body, pos: start, start, end: this.prevEnd };
  }
  private lambdaBlock(): Block {
    const save = this.exprMode;
    const save2 = this.noLambda;
    this.exprMode = false;
    this.noLambda = false;
    const b = this.block();
    this.exprMode = save;
    this.noLambda = save2;
    return b;
  }
  private args(): Expr[] {
    this.expect("(");
    const out: Expr[] = [];
    if (this.eat(")")) return out;
    do out.push(this.expr());
    while (this.eat(","));
    if (!this.is(")"))
      this.fail(
        this.prevEnd,
        "')' or ',' expected",
        `os argumentos são separados por vírgula e a lista fecha com \`)\`. Apareceu \`${this.tok.v}\`.`,
      );
    this.next();
    return out;
  }
  private arrInit(): Expr {
    const start = this.expect("{").pos;
    const elems: Expr[] = [];
    while (!this.is("}")) {
      elems.push(this.is("{") ? this.arrInit() : this.expr());
      if (!this.eat(",")) break;
    }
    this.expect("}");
    return { k: "ArrInit", elems, pos: start, start, end: this.prevEnd };
  }
  private primary(): Expr {
    const t = this.tok;
    const start = t.pos;
    const base = { pos: start, start };
    if (LITERALS.has(t.t)) {
      this.next();
      if (
        (t.t === "int" && t.dec && t.val === 2147483648) ||
        (t.t === "long" && t.dec && t.val === 1n << 63n)
      ) {
        const digits = t.v.replace(/[_lL]/g, "");
        this.fail(
          t.pos,
          "integer number too large",
          `o número ${digits} não cabe no tipo. Um \`int\` vai até 2147483647; para mais, use \`long\` com \`L\` no fim.`,
        );
      }
      return {
        k: "Lit",
        lit: t.t as "int",
        val: t.val as Const,
        ...base,
        end: t.end,
      };
    }
    if (t.t === "kw") {
      switch (t.v) {
        case "true":
        case "false":
          this.next();
          return { k: "Lit", lit: "boolean", val: t.v === "true", ...base, end: t.end };
        case "null":
          this.next();
          return { k: "Lit", lit: "null", val: null, ...base, end: t.end };
        case "this":
          this.next();
          if (this.is("(")) {
            const pos = this.tok.pos;
            return {
              k: "Call",
              name: "this",
              namePos: start,
              targs: [],
              args: this.args(),
              pos,
              start,
              end: this.prevEnd,
            };
          }
          return { k: "This", ...base, end: t.end };
        case "super":
          this.next();
          if (this.is("(")) {
            const pos = this.tok.pos;
            return {
              k: "Call",
              name: "super",
              namePos: start,
              targs: [],
              args: this.args(),
              pos,
              start,
              end: this.prevEnd,
            };
          }
          if (!this.is(".") && !this.is("::"))
            this.fail(this.prevEnd, "'.' expected", "depois de `super` vem `.membro` ou `(...)`.");
          return { k: "Super", ...base, end: t.end };
        case "new":
          return this.newExpr(undefined);
        case "switch":
          return this.switchInExpr();
        case "void":
          if (this.peek().v === "." && this.peek(2).v === "class") {
            this.i += 3;
            const tn: TypeNode = { k: "TPrim", name: "void", ...base, end: t.end };
            return { k: "ClassLit", tn, ...base, end: this.prevEnd };
          }
          break;
        case "_":
          this.ident();
          return { k: "Name", name: "_", ...base, end: t.end };
        default:
          if (PRIMS.has(t.v)) {
            const tn = this.typeNode();
            if (this.is("::")) return this.mref(undefined, tn, start);
            if (this.is(".") && this.peek().v === "class") {
              this.next();
              this.next();
              return { k: "ClassLit", tn, ...base, end: this.prevEnd };
            }
            // `int = 5;` ou `int 1x`: um tipo sozinho.
            this.soft(
              start,
              start === this.stmtAt ? "not a statement" : "'.class' expected",
              `\`${t.v}\` é um tipo e precisa vir seguido de um nome de variável que comece com letra.`,
            );
            return this.fail(
              this.prevEnd,
              "';' expected",
              `depois de \`${t.v}\` esperava o nome da variável.`,
            );
          }
      }
      return this.illegalStart();
    }
    if (t.t === "id") {
      // Tipo com `<...>` ou `[]` seguido de `::` ou `.class`.
      const n = this.peek();
      if (n.t === "op" && (n.v === "<" || (n.v === "[" && this.peek(2).v === "]") || n.v === ".")) {
        const j = this.skipType(this.i);
        const prev = j > 0 ? this.at(j - 1).v : "";
        if (j > 0 && (prev === "]" || prev.startsWith(">"))) {
          if (this.at(j).v === "::") {
            const tn = this.typeNode();
            return this.mref(undefined, tn, start);
          }
          if (this.at(j).v === "." && this.at(j + 1).v === "class" && prev === "]") {
            const tn = this.typeNode();
            this.next();
            this.next();
            return { k: "ClassLit", tn, ...base, end: this.prevEnd };
          }
        }
      }
      this.next();
      if (this.is("(")) {
        const pos = this.tok.pos;
        return {
          k: "Call",
          name: t.v,
          namePos: t.pos,
          targs: [],
          args: this.args(),
          pos,
          start,
          end: this.prevEnd,
        };
      }
      return { k: "Name", name: t.v, ...base, end: t.end };
    }
    if (this.is("(")) {
      this.next();
      const e = this.expr();
      this.expect(")");
      return { k: "Paren", e, ...base, end: this.prevEnd };
    }
    return this.illegalStart();
  }
  private switchInExpr(): Expr {
    const save = this.exprMode;
    const save2 = this.noLambda;
    this.exprMode = false;
    this.noLambda = false;
    const s = this.switchE(true);
    this.exprMode = save;
    this.noLambda = save2;
    return s;
  }
  private mref(obj: Expr | undefined, tn: TypeNode | undefined, start: number): Expr {
    const dots = this.expect("::").pos;
    const targs = this.is("<") ? this.typeArgs() : [];
    const name = this.is("new") ? this.next().v : this.ident().v;
    return { k: "MRef", obj, tn, name, targs, pos: start, dots, start, end: this.prevEnd };
  }
  private newExpr(outer: Expr | undefined): Expr {
    const start = this.next().pos;
    this.annotationsHere();
    const t = this.tok;
    let elem: TypeNode;
    if (t.t === "kw" && PRIMS.has(t.v)) {
      this.next();
      elem = { k: "TPrim", name: t.v, pos: t.pos, start: t.pos, end: t.end };
      if (!this.is("["))
        this.fail(
          this.prevEnd,
          "'[' expected",
          `\`new ${t.v}\` só existe para arrays, como em \`new ${t.v}[10]\`.`,
        );
    } else {
      this.exprMode = false;
      elem = this.className(true);
      this.exprMode = true;
    }
    if (this.is("[")) {
      const dims: Expr[] = [];
      let extra = 0;
      while (this.is("[")) {
        if (this.peek().v === "]") {
          this.next();
          this.next();
          extra++;
          continue;
        }
        if (extra > 0) break;
        this.next();
        dims.push(this.expr());
        this.expect("]");
      }
      let init: Expr | undefined;
      if (this.is("{")) {
        if (dims.length > 0)
          this.fail(
            this.tok.pos,
            "';' expected",
            "com os valores entre chaves, o tamanho não é escrito: `new int[] {1, 2, 3}`.",
          );
        init = this.arrInit();
      } else if (dims.length === 0)
        this.fail(
          this.tok.pos,
          "array dimension missing",
          "falta o tamanho do array entre os colchetes, como em `new int[10]`.",
        );
      return {
        k: "NewArr",
        elem,
        dims,
        extra,
        init: init as Extract<Expr, { k: "ArrInit" }> | undefined,
        pos: start,
        start,
        end: this.prevEnd,
      };
    }
    if (!this.is("("))
      this.fail(
        this.prevEnd,
        "'(' or '[' expected",
        "depois de `new Tipo` vêm os parênteses do construtor, mesmo vazios: `new Tipo()`.",
      );
    const args = this.args();
    let body: ClassDecl | undefined;
    if (this.is("{")) {
      const save = this.exprMode;
      this.exprMode = false;
      const save2 = this.noLambda;
      this.noLambda = false;
      body = this.anonBody(start);
      this.exprMode = save;
      this.noLambda = save2;
    }
    return {
      k: "New",
      outer,
      tn: elem as TName,
      args,
      body,
      pos: start,
      start: outer?.start ?? start,
      end: this.prevEnd,
    };
  }
  private suffixes(e: Expr): Expr {
    for (;;) {
      const t = this.tok;
      if (t.t !== "op") return e;
      if (t.v === "[") {
        this.next();
        const idx = this.expr();
        this.expect("]");
        e = { k: "Index", arr: e, idx, pos: t.pos, start: e.start, end: this.prevEnd };
        continue;
      }
      if (t.v === "::") {
        e = this.mref(e, undefined, e.start);
        continue;
      }
      if (t.v !== ".") return e;
      this.next();
      const targs = this.is("<") ? this.typeArgs() : [];
      if (this.is("new")) {
        e = this.newExpr(e);
        continue;
      }
      if (this.is("this")) {
        this.next();
        e = { k: "This", q: e, pos: t.pos, start: e.start, end: this.prevEnd };
        continue;
      }
      if (this.is("super")) {
        this.next();
        e = { k: "Super", q: e, pos: t.pos, start: e.start, end: this.prevEnd };
        continue;
      }
      if (this.is("class")) {
        this.next();
        const tn = this.exprToType(e);
        e = { k: "ClassLit", tn, pos: t.pos, start: e.start, end: this.prevEnd };
        continue;
      }
      const save = this.exprMode;
      this.exprMode = false;
      const id = this.ident();
      this.exprMode = save;
      if (this.is("(")) {
        const pos = this.tok.pos;
        e = {
          k: "Call",
          obj: e,
          name: id.v,
          namePos: t.pos,
          targs,
          args: this.args(),
          pos,
          start: e.start,
          end: this.prevEnd,
        };
      } else e = { k: "Field", obj: e, name: id.v, pos: t.pos, start: e.start, end: id.end };
    }
  }
  private exprToType(e: Expr): TypeNode {
    const parts: TName["parts"] = [];
    let x: Expr = e;
    while (x.k === "Field") {
      parts.unshift({ name: x.name, pos: x.pos });
      x = x.obj;
    }
    if (x.k !== "Name")
      return this.fail(
        e.pos,
        "<identifier> expected",
        "`.class` só vale depois do nome de um tipo.",
      );
    parts.unshift({ name: x.name, pos: x.pos });
    return { k: "TName", parts, pos: e.pos, start: e.start, end: e.end };
  }

  /** Expressão ou bloco `{ ... }` de um teste. */
  testExpr(): { e?: Expr; block?: Block } {
    if (this.is("{")) {
      const block = this.block();
      if (this.tok.t !== "eof")
        this.fail(this.tok.pos, "illegal start of expression", "sobrou código depois do bloco.");
      return { block };
    }
    const e = this.expr();
    this.eat(";");
    if (this.tok.t !== "eof")
      this.fail(this.tok.pos, "';' expected", "sobrou código depois da expressão.");
    return { e };
  }
}
