// Analisador sintático de C11 (com as extensões do gcc que se vê em firmware). Produz a árvore já
// com tipos e para no primeiro erro, na mesma linha que o gcc aponta.

import type { W } from "./arith";
import type {
  Builtin,
  Case,
  Expr,
  FnDef,
  FnSym,
  Init,
  Label,
  Stmt,
  Sym,
  TypeSym,
  VarSym,
} from "./ast";
import { show } from "./ast";
import { cppOnly } from "./cpp";
import { Unsupported } from "./diagnostics";
import { headerType } from "./headers";
import { lex, literalBytes, type Tok } from "./lexer";
import { missing } from "./missing";
import { Sema } from "./sema";
import { sequenceBug } from "./sequence";
import { near } from "./text";
import {
  alignOf,
  BOOL,
  CHAR,
  type CType,
  compatible,
  DOUBLE,
  type Field,
  FLOAT,
  type FuncT,
  INT,
  isCharLike,
  isComplete,
  isInt,
  LLONG,
  longT,
  type Param,
  ptrTo,
  SCHAR,
  SHORT,
  type StructDef,
  type StructT,
  type Target,
  typeName,
  UCHAR,
  UINT,
  ULLONG,
  USHORT,
  ulongT,
  unqual,
  VOID,
  VOIDP,
  withQuals,
} from "./types";

export interface Env {
  target: Target;
  arduino: boolean;
  headers: ReadonlySet<string>;
  lib: (name: string) => Builtin | undefined;
  libNames: () => Iterable<string>;
}
interface Scope {
  names: Map<string, Sym>;
  tags: Map<string, CType>;
  up: Scope | null;
}
interface Specs {
  t: CType;
  sc: "" | "typedef" | "extern" | "static" | "register";
  inline: boolean;
  /** `constexpr`, do C23: vale como constante em qualquer lugar. */
  cx?: boolean;
  align: number;
  tok: Tok;
  /** Só `struct X { … };`, sem declarar variável. */
  tagOnly: boolean;
}
interface FnCtx {
  sym: FnSym;
  locals: VarSym[];
  labels: Map<string, Label>;
  /** Laços e `switch` abertos. */
  loops: number;
  switches: { cases: Case[] }[];
}
type Attrs = { packed?: boolean; align?: number };

const KEYWORDS = new Set(
  "auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Alignas _Alignof _Atomic _Bool _Complex _Generic _Imaginary _Noreturn _Static_assert _Thread_local".split(
    " ",
  ),
);
const TYPE_WORDS = new Set(
  "void char short int long float double signed unsigned _Bool struct union enum const volatile restrict typedef extern static register auto inline _Atomic _Noreturn _Alignas __inline __inline__ __restrict __restrict__ __const __volatile __volatile__ __signed__ __extension__ typeof __typeof__ __typeof __attribute__ _Complex _Thread_local constexpr __int128".split(
    " ",
  ),
);
const ASSIGN = new Set(["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>="]);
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
  "<<": 8,
  ">>": 8,
  "+": 9,
  "-": 9,
  "*": 10,
  "/": 10,
  "%": 10,
};
/** Como o gcc chama um token na mensagem. */
const tokName = (t: Tok) =>
  t.k === "eof"
    ? "at end of input"
    : t.k === "num"
      ? "before numeric constant"
      : t.k === "str"
        ? "before string constant"
        : t.k === "chr"
          ? "before character constant"
          : t.k === "id"
            ? `before '${t.s}'`
            : `before '${t.s}' token`;
const tokPt = (t: Tok) => (t.k === "eof" ? "do fim do arquivo" : `de \`${t.s}\``);

export class Parser extends Sema {
  private toks: Tok[] = [];
  private i = 0;
  private scope: Scope = { names: new Map(), tags: new Map(), up: null };
  private readonly file = this.scope;
  private fn: FnCtx | null = null;
  /** `extern int x;` escrito dentro de uma função, antes de `x` aparecer no arquivo. */
  private readonly externs = new Map<string, VarSym>();
  /** Valor já lido, à espera do campo certo num inicializador sem chaves. */
  private pend: Expr | null = null;
  readonly statics: VarSym[] = [];
  readonly fns: FnDef[] = [];

  constructor(readonly env: Env) {
    super(env.target, env.arduino);
  }

  // ---------- tokens ----------

  private get tok(): Tok {
    return this.toks[this.i] as Tok;
  }
  private get prev(): Tok {
    return (this.toks[this.i - 1] ?? this.tok) as Tok;
  }
  private peek(n = 1): Tok {
    return (this.toks[this.i + n] ?? this.toks[this.toks.length - 1]) as Tok;
  }
  private is(s: string, t = this.tok) {
    return (t.k === "p" || t.k === "id") && t.s === s;
  }
  private next(): Tok {
    const t = this.tok;
    if (t.k !== "eof") this.i++;
    return t;
  }
  private eat(s: string): boolean {
    if (!this.is(s)) return false;
    this.i++;
    return true;
  }
  /** Exige `s`. O gcc aponta o fim do token anterior, onde o símbolo deveria estar. */
  private need(s: string, why?: string): Tok {
    if (this.is(s)) return this.next();
    const t = this.tok;
    if (t.k === "eof" && (s === "}" || this.fn))
      return this.err(
        t,
        "O arquivo acabou antes da hora: alguma chave `{` não foi fechada com `}`.",
        "expected declaration or statement at end of input",
      );
    const names: Record<string, string> = {
      ";": "ponto e vírgula `;`",
      ")": "parêntese `)`",
      "}": "chave `}`",
    };
    return this.err(
      this.prev,
      why ?? `Falta ${names[s] ?? `\`${s}\``} antes ${tokPt(t)}.`,
      `expected '${s}' ${tokName(t)}`,
    );
  }

  // ---------- nomes ----------

  private push() {
    this.scope = { names: new Map(), tags: new Map(), up: this.scope };
  }
  private pop() {
    this.scope = this.scope.up as Scope;
  }
  private find(name: string): Sym | undefined {
    for (let s: Scope | null = this.scope; s; s = s.up) {
      const x = s.names.get(name);
      if (x) return x;
    }
    return undefined;
  }
  private findTag(name: string): CType | undefined {
    for (let s: Scope | null = this.scope; s; s = s.up) {
      const x = s.tags.get(name);
      if (x) return x;
    }
    return undefined;
  }
  private inProto = false;
  /** Dentro da lista de parâmetros: `int v[n]` pode usar o `n` que veio antes. */
  private inParams = 0;
  /** Tipo definido por um cabeçalho já incluído. */
  private libType(name: string): CType | undefined {
    const h = headerType(name, this.tg);
    return h && (this.inProto || h.h.some((x) => this.env.headers.has(x))) ? h.t : undefined;
  }
  private typedefOf(t: Tok): CType | undefined {
    if (t.k !== "id") return undefined;
    const s = this.find(t.s);
    if (s) return s.k === "type" ? s.t : undefined;
    // `bool` virou palavra-chave no C23; o gcc atual aceita sem cabeçalho.
    if (t.s === "bool") return BOOL;
    if (this.arduino) {
      const tag = this.findTag(t.s);
      if (tag) return tag;
    }
    return this.libType(t.s);
  }
  private isType(t = this.tok): boolean {
    return t.k === "id" && (TYPE_WORDS.has(t.s) || this.typedefOf(t) !== undefined);
  }
  private *visible(): Iterable<string> {
    for (let s: Scope | null = this.scope; s; s = s.up) yield* s.names.keys();
    for (const n of this.env.libNames())
      if (this.env.lib(n)?.h.some((h) => this.env.headers.has(h))) yield n;
  }

  /** Função da biblioteca, visível porque o cabeçalho dela foi incluído. */
  private libFn(name: string, tok: Tok): FnSym | undefined {
    const bi = this.env.lib(name);
    if (!bi) return undefined;
    if (bi.h.length && !bi.h.some((h) => this.env.headers.has(h))) return undefined;
    const known = this.file.names.get(` ${name}`);
    if (known?.k === "fn") return known;
    const saved = { toks: this.toks, i: this.i };
    this.toks = lex(bi.p, "motor");
    this.i = 0;
    this.inProto = true;
    const sp = this.specs();
    const d = this.declarator(sp.t);
    this.inProto = false;
    this.toks = saved.toks;
    this.i = saved.i;
    const sym: FnSym = { k: "fn", name, t: d.t as FuncT, bi, addr: 0, tok };
    this.file.names.set(` ${name}`, sym);
    return sym;
  }
  private undeclared(t: Tok, call: boolean): never {
    const why = missing(t.s, this.arduino || this.env.headers.has("Arduino.h"));
    if (why) throw new Unsupported(why, t);
    const bi = this.env.lib(t.s);
    if (bi?.h[0])
      this.err(
        t,
        `\`${t.s}\` vem do cabeçalho \`${bi.h[0]}\`. Faltou \`#include <${bi.h[0]}>\` no começo do arquivo.`,
        call
          ? `implicit declaration of function '${t.s}' [-Wimplicit-function-declaration]`
          : `'${t.s}' undeclared (first use in this function)`,
      );
    const from = headerMacro(t.s);
    const close = near(t.s, this.visible());
    const hint = from
      ? ` Ele vem de \`${from}\`: faltou \`#include <${from}>\`.`
      : close
        ? ` Você quis dizer \`${close}\`?`
        : call
          ? " Confira o nome, ou declare a função antes de usar."
          : " Confira o nome, ou declare a variável antes desta linha.";
    if (call)
      return this.err(
        t,
        `A função \`${t.s}\` não existe até este ponto do arquivo.${hint}`,
        `implicit declaration of function '${t.s}'${close ? `; did you mean '${close}'?` : ""} [-Wimplicit-function-declaration]`,
      );
    return this.err(
      t,
      `\`${t.s}\` não foi declarado.${hint}`,
      this.fn
        ? `'${t.s}' undeclared (first use in this function)${close ? `; did you mean '${close}'?` : ""}`
        : `'${t.s}' undeclared here (not in a function)`,
    );
  }

  // ---------- tipos ----------

  private attributes(): Attrs {
    const a: Attrs = {};
    for (;;) {
      if (this.is("__attribute__") || this.is("__attribute")) {
        this.next();
        this.need("(");
        this.need("(");
        let depth = 0;
        while (this.tok.k !== "eof" && !(depth === 0 && this.is(")"))) {
          const t = this.next();
          if (t.s === "(") depth++;
          if (t.s === ")") depth--;
          if (/^_*(con|de)structor_*$|^_*(cleanup|vector_size|alias|ifunc|mode)_*$/.test(t.s))
            throw new Unsupported(`O atributo \`${t.s}\` do gcc não é simulado aqui.`, t);
          if (/^_*packed_*$/.test(t.s)) a.packed = true;
          if (/^_*aligned_*$/.test(t.s)) {
            if (this.eat("(")) {
              a.align = Number(this.constExpr("alinhamento"));
              this.need(")");
            } else a.align = 16;
          }
        }
        this.need(")");
        this.need(")");
      } else if (this.is("__extension__")) this.next();
      else if (
        (this.is("__asm__") || this.is("asm") || this.is("__asm")) &&
        this.is("(", this.peek())
      )
        throw new Unsupported("Código em assembly não é simulado aqui.", this.tok);
      else return a;
    }
  }

  private specs(): Specs {
    const tok = this.tok;
    const out: Specs = { t: INT, sc: "", inline: false, align: 0, tok, tagOnly: false };
    const words: string[] = [];
    let t: CType | undefined;
    let cq = false;
    let vq = false;
    for (;;) {
      const w = this.tok;
      if (w.k !== "id") break;
      switch (w.s) {
        case "typedef":
        case "extern":
        case "static":
        case "register":
          this.next();
          if (out.sc && out.sc !== w.s)
            this.err(
              w,
              `\`${out.sc}\` e \`${w.s}\` não combinam na mesma declaração.`,
              "multiple storage classes in declaration specifiers",
            );
          out.sc = w.s;
          continue;
        case "auto":
          this.next();
          if (!t && !words.length && this.tok.k === "id" && this.is("=", this.peek()))
            throw new Unsupported(
              "`auto` com o tipo deduzido é do C23 e do C++. Aqui, escreva o tipo da variável.",
              w,
            );
          continue;
        case "inline":
        case "__inline":
        case "__inline__":
        case "_Noreturn":
          this.next();
          out.inline ||= w.s !== "_Noreturn";
          continue;
        case "const":
        case "__const":
        case "constexpr":
          this.next();
          cq = true;
          out.cx ||= w.s === "constexpr";
          continue;
        case "volatile":
        case "__volatile":
        case "__volatile__":
          this.next();
          vq = true;
          continue;
        case "restrict":
        case "__restrict":
        case "__restrict__":
          this.next();
          continue;
        case "_Atomic":
          this.next();
          vq = true;
          if (this.eat("(")) {
            t = this.typeNameHere();
            this.need(")");
          }
          continue;
        case "_Thread_local":
        case "_Complex":
        case "__int128":
          throw new Unsupported(`\`${w.s}\` não é simulado aqui.`, w);
        case "_Alignas":
          this.next();
          this.need("(");
          out.align = this.isType()
            ? alignOf(this.typeNameHere(), this.tg)
            : Number(this.constExpr("alinhamento"));
          this.need(")");
          continue;
        case "__attribute__":
        case "__attribute":
        case "__extension__": {
          const a = this.attributes();
          if (a.align) out.align = a.align;
          continue;
        }
        case "void":
        case "char":
        case "short":
        case "int":
        case "long":
        case "float":
        case "double":
        case "signed":
        case "__signed__":
        case "unsigned":
        case "_Bool":
          if (t)
            this.err(
              w,
              "Há dois tipos na mesma declaração.",
              "two or more data types in declaration specifiers",
            );
          this.next();
          words.push(w.s === "__signed__" ? "signed" : w.s);
          continue;
        case "struct":
        case "union":
          t = this.structSpec();
          continue;
        case "enum":
          t = this.enumSpec();
          continue;
        case "typeof":
        case "__typeof__":
        case "__typeof":
          if (w.s === "typeof" && this.find("typeof")) break;
          this.next();
          this.need("(");
          t = this.isType() ? this.typeNameHere() : this.expression().t;
          this.need(")");
          continue;
        default: {
          if (t || words.length) break;
          const td = this.typedefOf(w);
          if (!td) break;
          this.next();
          t = { ...td, alias: td.alias ?? (td.k === "struct" || td.k === "int" ? w.s : undefined) };
          continue;
        }
      }
      break;
    }
    if (!t) {
      const key = [...words].sort().join(" ");
      const l = longT(this.tg);
      const ul = ulongT(this.tg);
      const map: Record<string, CType> = {
        "": INT,
        void: VOID,
        _Bool: BOOL,
        char: CHAR,
        "char signed": SCHAR,
        "char unsigned": UCHAR,
        short: SHORT,
        "int short": SHORT,
        "short signed": SHORT,
        "int short signed": SHORT,
        "short unsigned": USHORT,
        "int short unsigned": USHORT,
        int: INT,
        signed: INT,
        "int signed": INT,
        unsigned: UINT,
        "int unsigned": UINT,
        long: l,
        "int long": l,
        "long signed": l,
        "int long signed": l,
        "long unsigned": ul,
        "int long unsigned": ul,
        "long long": LLONG,
        "int long long": LLONG,
        "long long signed": LLONG,
        "int long long signed": LLONG,
        "long long unsigned": ULLONG,
        "int long long unsigned": ULLONG,
        float: FLOAT,
        double: DOUBLE,
      };
      if (key === "double long")
        throw new Unsupported(
          "`long double` tem um formato próprio em cada processador e não é simulado aqui. Use `double`.",
          tok,
        );
      t = map[key];
      if (!t)
        this.err(
          tok,
          `\`${words.join(" ")}\` não forma um tipo de C.`,
          `both '${words[0]}' and '${words[1]}' in declaration specifiers`,
        );
      else if (!words.length) {
        // Nenhum tipo escrito: `static x = 3;` ou um nome desconhecido.
        const w = this.tok;
        if (
          w.k === "id" &&
          !KEYWORDS.has(w.s) &&
          (this.peek().k === "id" || this.is("*", this.peek()))
        )
          this.unknownType(w);
        if (!out.sc && !cq && !vq && !out.inline)
          this.err(
            w,
            `Esperava um tipo aqui, mas veio \`${w.s}\`.`,
            `expected specifier-qualifier-list ${tokName(w)}`,
          );
        this.err(
          w,
          "Falta o tipo da variável. O C antigo supunha `int`; o atual não aceita.",
          "type defaults to 'int' in declaration [-Wimplicit-int]",
        );
      }
    }
    out.t = withQuals(t as CType, { cq, vq });
    out.tagOnly = this.is(";");
    return out;
  }

  private unknownType(w: Tok): never {
    const why = missing(w.s, this.arduino || this.env.headers.has("Arduino.h"));
    if (why) throw new Unsupported(why, w);
    const h = headerType(w.s, this.tg);
    if (h)
      this.err(
        w,
        `O tipo \`${w.s}\` vem do cabeçalho \`${h.h[0]}\`. Faltou \`#include <${h.h[0]}>\`.`,
        `unknown type name '${w.s}'`,
      );
    const tag = this.findTag(w.s);
    if (tag?.k === "struct")
      this.err(
        w,
        `\`${w.s}\` é uma \`struct\`: em C escreva \`struct ${w.s}\`, ou crie um \`typedef\`.`,
        `unknown type name '${w.s}'; use 'struct' keyword to refer to the type`,
      );
    const names: string[] = [];
    for (let s: Scope | null = this.scope; s; s = s.up)
      for (const [n, x] of s.names) if (x.k === "type") names.push(n);
    const std =
      "int char float double void unsigned uint8_t uint16_t uint32_t int8_t int16_t int32_t bool size_t".split(
        " ",
      );
    const close = near(w.s, [...names, ...std]);
    return this.err(
      w,
      `O tipo \`${w.s}\` não existe.${close ? ` Você quis dizer \`${close}\`?` : ""}`,
      `unknown type name '${w.s}'${close ? `; did you mean '${close}'?` : ""}`,
    );
  }

  private structSpec(): CType {
    const kw = this.next() as Tok & { pack?: number };
    const union = kw.s === "union";
    const pre = this.attributes();
    const tag = this.tok.k === "id" && !KEYWORDS.has(this.tok.s) ? this.next() : null;
    const fresh = (): StructT => ({
      k: "struct",
      def: { tag: tag?.s ?? "", union, fields: null, size: 0, align: 1, packed: false },
    });
    if (!this.is("{")) {
      if (!tag)
        return this.err(
          this.tok,
          `Depois de \`${kw.s}\` vem um nome ou \`{\`.`,
          `expected identifier or '(' ${tokName(this.tok)}`,
        );
      // `struct x;` sozinho anuncia um tipo novo neste escopo.
      const known = this.is(";") ? this.scope.tags.get(tag.s) : this.findTag(tag.s);
      if (known) {
        if (known.k !== "struct" || known.def.union !== union)
          this.err(tag, `\`${tag.s}\` já é outro tipo.`, `'${tag.s}' defined as wrong kind of tag`);
        return known;
      }
      if ((tag.s === "tm" || tag.s === "timespec") && this.env.headers.has("time.h"))
        throw new Unsupported(
          `\`struct ${tag.s}\` é de data e hora, e este simulador só tem \`time\` e \`clock\`.`,
          tag,
        );
      const t = fresh();
      this.scope.tags.set(tag.s, t);
      return t;
    }
    let t = tag ? this.scope.tags.get(tag.s) : undefined;
    if (t?.k === "struct" && t.def.fields)
      this.err(
        tag as Tok,
        `\`${kw.s} ${tag?.s}\` já foi definida.`,
        `redefinition of '${kw.s} ${tag?.s}'`,
      );
    if (t?.k !== "struct") {
      t = fresh();
      if (tag) this.scope.tags.set(tag.s, t);
    }
    this.next();
    const raw: { name: string; t: CType; width?: number; align: number; tok: Tok }[] = [];
    while (!this.is("}")) {
      if (this.tok.k === "eof") this.need("}");
      if (this.eat(";")) continue;
      if (this.is("_Static_assert") || this.is("static_assert")) {
        this.staticAssert();
        continue;
      }
      if (!this.isType()) {
        if (this.tok.k === "id" && !KEYWORDS.has(this.tok.s)) this.unknownType(this.tok);
        this.err(
          this.tok,
          `Dentro de \`${kw.s}\` cada campo é \`tipo nome;\`, e aqui veio \`${this.tok.s}\`.`,
          `expected specifier-qualifier-list ${tokName(this.tok)}`,
        );
      }
      const sp = this.specs();
      if (this.eat(";")) {
        if (sp.t.k === "struct" && !sp.t.def.tag)
          raw.push({ name: "", t: sp.t, align: sp.align, tok: sp.tok });
        continue;
      }
      do {
        if (this.is(":")) {
          this.next();
          raw.push({
            name: "",
            t: sp.t,
            width: Number(this.constExpr("largura do campo")),
            align: 0,
            tok: sp.tok,
          });
          continue;
        }
        const d = this.declarator(sp.t);
        let width: number | undefined;
        if (this.eat(":")) {
          width = Number(this.constExpr("largura do campo"));
          if (!isInt(d.t))
            this.err(
              d.tok,
              `O campo de bits \`${d.name}\` precisa ser inteiro.`,
              `bit-field '${d.name}' has invalid type`,
            );
          if (width < 0 || width > this.sizeof(d.t) * 8)
            this.err(
              d.tok,
              `O campo \`${d.name}\` pede ${width} bits, mais do que cabe em \`${typeName(d.t)}\`.`,
              `width of '${d.name}' exceeds its type`,
            );
          if (width > 32)
            throw new Unsupported("Campo de bits com mais de 32 bits não é simulado.", d.tok);
        }
        const a = this.attributes();
        if (d.t.k === "func" && this.arduino)
          throw new Unsupported(
            "Função dentro de `struct` é de C++. Em C, passe a struct por ponteiro: `void liga(Led *l)`.",
            d.tok,
          );
        if (d.t.k === "func")
          this.err(
            d.tok,
            `Um campo não pode ser função. Use um ponteiro para função.`,
            `field '${d.name}' declared as a function`,
          );
        const flex = d.t.k === "arr" && d.t.len === null;
        if (!flex && !isComplete(d.t))
          this.err(
            d.tok,
            `O campo \`${d.name}\` tem um tipo ainda sem tamanho conhecido.`,
            `field '${d.name}' has incomplete type`,
          );
        if (raw.some((r) => r.name === d.name))
          this.err(
            d.tok,
            `O campo \`${d.name}\` aparece duas vezes.`,
            `duplicate member '${d.name}'`,
          );
        raw.push({
          name: d.name,
          t: d.t,
          width,
          align: Math.max(a.align ?? 0, sp.align),
          tok: d.tok,
        });
      } while (this.eat(","));
      if (!this.is("}") || this.prev.s === ";") this.need(";");
    }
    this.next();
    const post = this.attributes();
    this.layout(
      t.def,
      raw,
      !!(pre.packed || post.packed),
      Math.max(pre.align ?? 0, post.align ?? 0),
      kw.pack,
    );
    return t;
  }

  private layout(
    def: StructDef,
    raw: { name: string; t: CType; width?: number; align: number }[],
    packed: boolean,
    align: number,
    maxAlign?: number,
  ) {
    const fields: Field[] = [];
    let bits = 0;
    let size = 0;
    let al = 1;
    for (const r of raw) {
      const sz = this.sizeof(r.t);
      let a = packed ? 1 : alignOf(r.t, this.tg);
      if (maxAlign) a = Math.min(a, maxAlign);
      a = Math.max(a, r.align);
      if (def.union) bits = 0;
      if (r.width !== undefined) {
        const unit = sz * 8;
        if (r.width === 0) {
          bits = Math.ceil(bits / unit) * unit;
          continue;
        }
        if (!packed && Math.floor(bits / unit) !== Math.floor((bits + r.width - 1) / unit))
          bits = Math.ceil(bits / unit) * unit;
        if (r.name)
          fields.push({
            name: r.name,
            t: r.t,
            off: Math.floor(bits / 8),
            bit: { pos: bits, width: r.width },
          });
        bits += r.width;
        if (r.name) al = Math.max(al, a);
      } else {
        const off = Math.ceil(Math.ceil(bits / 8) / a) * a;
        fields.push({ name: r.name, t: r.t, off });
        bits = (off + sz) * 8;
        al = Math.max(al, a);
      }
      size = Math.max(size, bits);
    }
    def.align = Math.max(al, align);
    def.size = Math.ceil(Math.ceil(size / 8) / def.align) * def.align;
    def.packed = packed || maxAlign !== undefined;
    def.fields = fields;
  }

  private enumSpec(): CType {
    this.next();
    this.attributes();
    const tag = this.tok.k === "id" && !KEYWORDS.has(this.tok.s) ? this.next() : null;
    const under = this.eat(":") ? this.specs().t : null;
    if (!this.is("{")) {
      const known = tag && this.findTag(tag.s);
      if (known) return known;
      return this.err(
        tag ?? this.tok,
        `\`enum ${tag?.s ?? ""}\` ainda não foi definido.`,
        tag
          ? `type of formal parameter or use of undefined 'enum ${tag.s}'`
          : `expected identifier ${tokName(this.tok)}`,
      );
    }
    this.next();
    let v = 0;
    let neg = false;
    while (!this.is("}")) {
      const id = this.next();
      if (id.k !== "id" || KEYWORDS.has(id.s))
        this.err(
          id,
          `Esperava o nome de uma constante do \`enum\`, e veio \`${id.s}\`.`,
          `expected identifier ${tokName(id)}`,
        );
      this.attributes();
      if (this.eat("=")) v = Number(this.constExpr("valor da constante"));
      if (v < 0) neg = true;
      this.declare({ k: "const", name: id.s, v, t: v > 2147483647 ? UINT : INT }, id);
      v++;
      if (!this.eat(",")) break;
    }
    if (!this.is("}"))
      this.err(
        this.tok,
        `Falta uma vírgula entre as constantes do \`enum\`, antes ${tokPt(this.tok)}.`,
        `expected ',' or '}' ${tokName(this.tok)}`,
      );
    this.next();
    this.attributes();
    const t: CType = {
      ...(under?.k === "int" ? under : neg ? INT : UINT),
      en: tag?.s ?? "<anonymous>",
    };
    if (tag) this.scope.tags.set(tag.s, t);
    return t;
  }

  private pointers(base: CType): CType {
    let t = base;
    while (this.eat("*")) {
      let cq = false;
      let vq = false;
      for (;;) {
        if (this.eat("const")) cq = true;
        else if (this.eat("volatile")) vq = true;
        else if (
          !(
            this.eat("restrict") ||
            this.eat("__restrict") ||
            this.eat("__restrict__") ||
            this.eat("_Atomic")
          )
        )
          break;
      }
      t = withQuals(ptrTo(t), { cq, vq });
    }
    return t;
  }

  /** Declarador: `*x`, `x[3]`, `(*f)(int)`… `abstract`: o nome pode faltar. */
  private declarator(
    base: CType,
    abstract = false,
  ): { t: CType; name: string; tok: Tok; vla?: Expr; params?: Param[] } {
    this.attributes();
    let t = this.pointers(base);
    this.attributes();
    if (this.is("&") && this.arduino)
      throw new Unsupported(
        "Referência (`&` no parâmetro) é de C++. Em C, use um ponteiro.",
        this.tok,
      );
    if (
      this.is("(") &&
      (abstract ? this.is("*", this.peek()) || this.is("(", this.peek()) : true) &&
      !(abstract && this.is(")", this.peek()))
    ) {
      // `(*nome)…`: lê o que vem depois do parêntese para saber o tipo de dentro.
      const start = this.i;
      this.next();
      this.declarator(INT, abstract);
      this.need(")");
      const suf = this.suffix(t);
      const end = this.i;
      this.i = start + 1;
      const inner = this.declarator(suf.t, abstract);
      this.i = end;
      return inner;
    }
    let name = "";
    let tok = this.tok;
    if (this.tok.k === "id" && !KEYWORDS.has(this.tok.s)) {
      tok = this.next();
      name = tok.s;
    } else if (!abstract)
      this.err(
        this.tok,
        this.tok.k === "id"
          ? `\`${this.tok.s}\` é uma palavra reservada do C e não serve de nome.`
          : `Esperava um nome aqui, antes ${tokPt(this.tok)}.`,
        `expected identifier or '(' ${tokName(this.tok)}`,
      );
    const s = this.suffix(t, name);
    t = s.t;
    this.attributes();
    return { t, name, tok, vla: s.vla, params: s.params };
  }

  private suffix(base: CType, name = ""): { t: CType; vla?: Expr; params?: Param[] } {
    if (this.is("[")) {
      const at = this.next();
      for (const q of ["static", "const", "restrict", "volatile"]) this.eat(q);
      let len: number | null = null;
      let vla: Expr | undefined;
      if (!this.is("]")) {
        const e = this.rval(this.conditional());
        if (!isInt(e.t))
          this.err(
            at,
            `O tamanho de \`${name}\` precisa ser inteiro.`,
            `size of array '${name}' has non-integer type`,
          );
        const v = this.constInt(e);
        if (v === undefined) {
          if (!this.fn && !this.inParams)
            this.err(
              at,
              `O tamanho de \`${name}\` precisa ser conhecido na compilação: um número ou um \`#define\`.`,
              `variably modified '${name}' at file scope`,
            );
          vla = e;
          len = -1;
        } else {
          len = Number(v);
          if (len < 0)
            this.err(
              at,
              `O tamanho de \`${name}\` é negativo (${len}).`,
              `size of array '${name}' is negative`,
            );
        }
      }
      this.need("]");
      const inner = this.suffix(base, name);
      if (inner.vla)
        throw new Unsupported(
          "Vetor de tamanho variável com mais de uma dimensão não é simulado.",
          at,
        );
      if (inner.t.k === "func")
        this.err(
          at,
          `\`${name}\` seria um vetor de funções. Use ponteiros para função.`,
          `declaration of '${name}' as array of functions`,
        );
      if (!isComplete(inner.t) && inner.t.k !== "void")
        this.err(
          at,
          `Os elementos de \`${name}\` têm um tipo sem tamanho conhecido.`,
          "array type has incomplete element type",
        );
      if (inner.t.k === "void")
        this.err(
          at,
          `\`${name}\` seria um vetor de \`void\`, que não tem tamanho.`,
          `declaration of '${name}' as array of voids`,
        );
      return { t: { k: "arr", of: inner.t, len }, vla };
    }
    if (this.is("(")) {
      this.next();
      const params: Param[] = [];
      let variadic = false;
      let open = false;
      this.push();
      this.inParams++;
      if (this.is(")")) open = true;
      else if (this.is("void") && this.is(")", this.peek())) this.next();
      else {
        do {
          if (this.eat("...")) {
            variadic = true;
            break;
          }
          const at = this.tok;
          if (!this.isType()) {
            if (at.k === "id" && !KEYWORDS.has(at.s)) {
              this.oldStyle();
              this.unknownType(at);
            }
            this.err(
              at,
              `Esperava o tipo de um parâmetro, e veio ${tokPt(at).slice(3)}.`,
              `expected declaration specifiers or '...' ${tokName(at)}`,
            );
          }
          const sp = this.specs();
          const d = this.declarator(sp.t, true);
          let t = d.t;
          if (t.k === "arr") t = withQuals(ptrTo(t.of), {});
          else if (t.k === "func") t = ptrTo(t);
          if (t.k === "void")
            this.err(
              at,
              `O parâmetro ${params.length + 1} não pode ser \`void\`.`,
              `parameter ${params.length + 1} has incomplete type`,
            );
          params.push({ name: d.name, t });
          if (d.name && !this.scope.names.has(d.name))
            this.scope.names.set(d.name, this.mkVar(d.name, t, "auto", at));
        } while (this.eat(","));
      }
      this.pop();
      this.inParams--;
      if (!this.is(")"))
        this.err(
          this.tok,
          `A lista de parâmetros não foi fechada antes ${tokPt(this.tok)}.`,
          `expected ';', ',' or ')' ${tokName(this.tok)}`,
        );
      this.next();
      const inner = this.suffix(base, name);
      if (inner.t.k === "func" || inner.t.k === "arr")
        this.err(
          this.prev,
          "Uma função não pode devolver vetor nem função. Devolva um ponteiro.",
          `'${name}' declared as function returning ${inner.t.k === "arr" ? "an array" : "a function"}`,
        );
      return { t: { k: "func", ret: base, params, variadic, open }, params };
    }
    return { t: base };
  }

  /** `int soma(a, b) int a, b; { … }`: o C de antes de 1989, que o gcc ainda lê. */
  private oldStyle() {
    let i = this.i;
    while (this.toks[i]?.k === "id" && this.is(",", this.toks[i + 1])) i += 2;
    const after = this.toks[i + 2];
    if (this.is(")", this.toks[i + 1]) && after?.k === "id" && KEYWORDS.has(after.s))
      throw new Unsupported(
        "Parâmetros declarados depois do parêntese são o estilo antigo do C (K&R), que não é simulado aqui. Escreva o tipo dentro: `int soma(int a, int b)`.",
        this.tok,
      );
  }

  private typeNameHere(): CType {
    const sp = this.specs();
    return this.declarator(sp.t, true).t;
  }

  // ---------- declarações ----------

  private declare(s: Sym, tok: Tok) {
    const old = this.scope.names.get(s.name);
    if (old && !(s.k === "type" && old.k === "type" && compatible(s.t, old.t))) {
      const same = old.k === s.k;
      this.err(
        tok,
        same
          ? `\`${s.name}\` já foi declarado neste mesmo bloco.`
          : `\`${s.name}\` já é o nome de outra coisa neste bloco.`,
        !same
          ? `'${s.name}' redeclared as different kind of symbol`
          : s.k === "var" && this.fn
            ? `redeclaration of '${s.name}' with no linkage`
            : s.k === "const"
              ? `redeclaration of enumerator '${s.name}'`
              : `conflicting types for '${s.name}'`,
      );
    }
    this.scope.names.set(s.name, s);
  }

  private mkVar(name: string, t: CType, st: VarSym["st"], tok: Tok): VarSym {
    return {
      k: "var",
      name,
      t,
      st,
      mem: st === "static" || t.k === "arr" || t.k === "struct",
      addr: 0,
      slot: -1,
      ro: false,
      defined: true,
      extern: false,
      tok,
      used: false,
    };
  }

  private staticAssert() {
    const at = this.next();
    this.need("(");
    const v = this.constExpr("condição");
    let msg = "";
    if (this.eat(",")) msg = String.fromCharCode(...literalBytes(this.next()));
    this.need(")");
    this.need(";");
    if (!v)
      this.err(
        at,
        `A verificação de compilação falhou${msg ? `: ${msg}` : "."}`,
        `static assertion failed${msg ? `: "${msg}"` : ""}`,
      );
  }

  private constExpr(what: string): W {
    const at = this.tok;
    const e = this.conditional();
    const v = this.constInt(e);
    if (v === undefined)
      return this.err(
        at,
        `O ${what} precisa ser uma constante inteira.`,
        what === "alinhamento"
          ? "requested alignment is not an integer constant"
          : `${what === "valor da constante" ? "enumerator value" : what === "largura do campo" ? "bit-field width" : "expression"} is not an integer constant`,
      );
    return v;
  }

  /** Lê um arquivo inteiro; os nomes se somam aos já conhecidos. */
  program(toks: Tok[]) {
    if (this.arduino) cppOnly(toks);
    this.toks = withoutAttributes(this.arduino ? withPrototypes(toks) : toks);
    this.i = 0;
    while (this.tok.k !== "eof") {
      if (this.eat(";")) continue;
      this.external();
    }
  }

  private external() {
    const at = this.tok;
    if (this.is("_Static_assert") || this.is("static_assert")) return this.staticAssert();
    if ((this.is("extern") && this.peek().k === "str") || this.is("__asm__") || this.is("asm"))
      throw new Unsupported('`extern "C"` e assembly não são simulados aqui.', at);
    const known = this.isType();
    if (!known) {
      const nx = this.peek();
      if (at.k !== "id" || KEYWORDS.has(at.s))
        this.err(
          at,
          at.s === "}"
            ? "Sobrou uma chave `}`: ela não fecha nada."
            : `Fora de função só cabem declarações, e aqui veio \`${at.s}\`.`,
          `expected identifier or '(' ${tokName(at)}`,
        );
      if (nx.k === "id" || this.is("*", nx)) this.unknownType(at);
      if (!this.is("(", nx)) {
        const why = missing(at.s, this.arduino);
        if (why) throw new Unsupported(why, at);
        this.err(
          nx,
          `Fora de função só cabem declarações (\`tipo nome\`). O comando com \`${at.s}\` precisa ficar dentro de uma função.`,
          this.is("=", nx) || this.is(";", nx)
            ? "data definition has no type or storage class"
            : `expected '=', ',', ';', 'asm' or '__attribute__' ${tokName(nx)}`,
        );
      }
    }
    const sp: Specs = known
      ? this.specs()
      : { t: INT, sc: "", inline: false, align: 0, tok: at, tagOnly: false };
    if (this.eat(";")) return;
    let first = true;
    for (;;) {
      const d = this.declarator(sp.t);
      if (first && d.t.k === "func" && !this.is(";") && !this.is(",") && !this.is("=")) {
        if (this.is("{")) {
          if (!known)
            this.err(
              at,
              `Falta o tipo que a função \`${d.name}\` devolve. Se não devolve nada, use \`void\`.`,
              "return type defaults to 'int' [-Wimplicit-int]",
            );
          this.funcDef(sp, d.t, d.name, d.tok);
          return;
        }
        if (this.isType() && d.t.open === false && d.t.params.length === 0)
          throw new Unsupported(
            "Declaração de parâmetros no estilo antigo (antes do C89) não é simulada.",
            this.tok,
          );
      }
      if (!known) {
        // `foo(…);` fora de função.
        this.err(
          at,
          `A chamada de \`${d.name}\` está fora de qualquer função. Coloque dentro de \`main\` ou de outra função.`,
          "data definition has no type or storage class",
        );
      }
      this.declOne(sp, d);
      first = false;
      if (this.eat(",")) continue;
      if (this.eat(";")) return;
      const t = this.tok;
      return this.err(
        t,
        `Falta \`;\` ou \`,\` antes ${tokPt(t)}: a declaração de \`${d.name}\` não terminou.`,
        `expected ${d.t.k === "func" || !this.lastHadInit ? "'=', ',', ';', 'asm' or '__attribute__'" : "',' or ';'"} ${tokName(t)}`,
      );
    }
  }
  private lastHadInit = false;

  /** Uma variável, função ou typedef de uma declaração, com o inicializador. */
  private declOne(
    sp: Specs,
    d: { t: CType; name: string; tok: Tok; vla?: Expr },
  ): VarSym | undefined {
    this.lastHadInit = false;
    if (sp.sc === "typedef") {
      if (d.vla)
        throw new Unsupported("`typedef` de vetor com tamanho variável não é simulado.", d.tok);
      this.declare({ k: "type", name: d.name, t: { ...d.t, alias: d.name } } as TypeSym, d.tok);
      return;
    }
    if (d.t.k === "func") {
      this.declareFn(d.t, d.name, d.tok);
      return;
    }
    if (d.t.k === "void")
      this.err(
        d.tok,
        `\`${d.name}\` não pode ser \`void\`: uma variável precisa de um tipo com valor.`,
        `variable or field '${d.name}' declared void`,
      );
    const isStatic = !this.fn || sp.sc === "static" || sp.sc === "extern";
    let sym: VarSym;
    const early = this.externs.get(d.name);
    const old = this.fn ? undefined : (this.file.names.get(d.name) ?? early);
    if (sp.sc === "extern" && this.fn) {
      const g = this.file.names.get(d.name) ?? early;
      if (g?.k === "var") {
        this.scope.names.set(d.name, g);
        return;
      }
    }
    if (old?.k === "var") {
      // Declaração repetida no arquivo: vale se o tipo combina e só uma tem valor.
      if (!compatible(unqual(old.t), unqual(d.t)))
        this.err(
          d.tok,
          `\`${d.name}\` já foi declarado com outro tipo (\`${typeName(old.t)}\`).`,
          `conflicting types for '${d.name}'; have '${typeName(d.t)}'`,
        );
      sym = old;
      this.file.names.set(d.name, old);
      if (sp.sc !== "extern") old.extern = false;
      if (old.t.k === "arr" && old.t.len === null) old.t = d.t;
    } else {
      sym = this.mkVar(d.name, d.t, isStatic ? "static" : "auto", d.tok);
      sym.extern = sp.sc === "extern";
      sym.vla = d.vla;
      if (this.fn && sym.extern) this.externs.set(d.name, sym);
      this.declare(sym, d.tok);
      if (isStatic) this.statics.push(sym);
      else this.fn?.locals.push(sym);
    }
    if (sp.align > alignOf(d.t, this.tg)) (sym as VarSym & { align?: number }).align = sp.align;
    if (this.eat("=")) {
      this.lastHadInit = true;
      if (sym.init)
        this.err(
          d.tok,
          `\`${d.name}\` já foi definido com um valor.`,
          `redefinition of '${d.name}'`,
        );
      if (d.vla)
        this.err(
          this.tok,
          `\`${d.name}\` tem tamanho variável e não aceita valor inicial.`,
          "variable-sized object may not be initialized",
        );
      const r = this.initializer(d.t);
      sym.t = r.t;
      sym.init = r.init;
      sym.extern = false;
      if (isStatic) {
        for (const it of r.init.items)
          if (it.e.t.k !== "struct" && !(it.t.k === "arr") && !this.isStaticInit(it.e))
            this.err(
              it.e.tok,
              `O valor inicial de \`${d.name}\` precisa ser conhecido na compilação, e \`${show(it.e)}\` só existe com o programa rodando.`,
              "initializer element is not constant",
            );
      }
      const only = r.init.items[0];
      if (sym.t.cq && isInt(sym.t) && !sym.t.vq && only && !r.init.zero) {
        const v = this.constInt(only.e);
        // O gcc trata `static const int` como constante ao iniciar outra variável.
        if (v !== undefined && (this.arduino || sp.cx)) sym.cv = v;
      }
    } else if (sym.t.k === "arr" && sym.t.len === null && !sym.extern) {
      if (this.fn)
        this.err(
          d.tok,
          `Falta o tamanho de \`${d.name}\`, ou os valores iniciais entre chaves.`,
          `array size missing in '${d.name}'`,
        );
      sym.t = { ...sym.t, len: 1 };
    }
    if (!isComplete(sym.t) && !sym.extern && sym.t.k !== "arr")
      this.err(
        d.tok,
        `O compilador não conhece o tamanho de \`${d.name}\`: \`${typeName(unqual(sym.t))}\` não foi definida até aqui.`,
        `storage size of '${d.name}' isn't known`,
      );
    sym.ro = !!(sym.t.cq || (sym.t.k === "arr" && this.deepConst(sym.t))) && !sym.t.vq;
    return sym;
  }
  private deepConst(t: CType): boolean {
    return !!t.cq || (t.k === "arr" && this.deepConst(t.of));
  }

  private declareFn(t: FuncT, name: string, tok: Tok): FnSym {
    const old = this.file.names.get(name);
    if (old && old.k !== "fn")
      this.err(
        tok,
        `\`${name}\` já é o nome de outra coisa.`,
        `'${name}' redeclared as different kind of symbol`,
      );
    const lib = !old && tok.from !== "motor" ? this.libFn(name, tok) : undefined;
    const ref = old ?? lib;
    if (ref?.k === "fn" && !compatible(ref.t, t))
      this.err(
        tok,
        lib
          ? `\`${name}\` já existe em \`${lib.bi?.h[0]}\` com outros tipos. Escolha outro nome para a sua função.`
          : `\`${name}\` foi declarada antes com outros tipos (\`${typeName(ref.t, name)}\`).`,
        `conflicting types for '${name}'; have '${typeName(t)}'`,
      );
    if (old?.k === "fn") {
      if (!t.open) old.t = t;
      return old;
    }
    const sym: FnSym = { k: "fn", name, t, addr: 0, tok };
    // Protótipo repetido de uma função da biblioteca continua sendo a da biblioteca.
    if (lib && !this.is("{")) sym.bi = lib.bi;
    this.file.names.set(name, sym);
    return sym;
  }

  private funcDef(sp: Specs, t: FuncT, name: string, tok: Tok) {
    if (sp.sc === "typedef")
      this.err(tok, "Uma função não pode ser `typedef`.", `function definition declared 'typedef'`);
    const old = this.file.names.get(name);
    if (old?.k === "fn" && old.def)
      this.err(tok, `A função \`${name}\` já foi definida.`, `redefinition of '${name}'`);
    const sym = this.declareFn(t, name, tok);
    sym.t = t;
    sym.bi = undefined;
    this.fnBody(sym, t, tok);
  }

  private fnBody(sym: FnSym, t: FuncT, tok: Tok) {
    this.fn = { sym, locals: [], labels: new Map(), loops: 0, switches: [] };
    this.push();
    const params = t.params.map((p, n) => {
      if (!isComplete(p.t))
        this.err(
          tok,
          `O parâmetro ${n + 1} de \`${sym.name}\` tem um tipo sem tamanho conhecido.`,
          `parameter ${n + 1} ('${p.name}') has incomplete type`,
        );
      const v = this.mkVar(p.name, p.t, "auto", tok);
      if (p.name) this.declare(v, tok);
      return v;
    });
    const def: FnDef = {
      sym,
      params,
      locals: this.fn.locals,
      labels: this.fn.labels,
      body: { k: "empty", tok },
      end: tok,
    };
    sym.def = def;
    this.fns.push(def);
    this.next();
    def.body = this.blockRest(tok);
    def.end = this.prev;
    for (const l of this.fn.labels.values())
      if (!l.defined)
        this.err(
          l.tok,
          `O rótulo \`${l.name}\` do \`goto\` não existe nesta função.`,
          `label '${l.name}' used but not defined`,
        );
    this.pop();
    this.fn = null;
  }

  /** Expressão de teste, avaliada como o corpo de uma função sem parâmetros. */
  testFn(toks: Tok[], n: number): FnDef {
    this.toks = toks;
    this.i = 0;
    const tok = this.tok;
    const ft: FuncT = { k: "func", ret: VOID, params: [], variadic: false, open: false };
    const sym: FnSym = { k: "fn", name: `teste ${n + 1}`, t: ft, addr: 0, tok };
    this.fn = { sym, locals: [], labels: new Map(), loops: 0, switches: [] };
    const def: FnDef = {
      sym,
      params: [],
      locals: this.fn.locals,
      labels: this.fn.labels,
      body: { k: "empty", tok },
      end: tok,
    };
    this.push();
    const e = this.rval(this.expression());
    this.eat(";");
    if (this.tok.k !== "eof") this.need(";");
    this.pop();
    this.fn = null;
    ft.ret = unqual(e.t);
    def.body = e.t.k === "void" ? { k: "expr", e, tok } : { k: "return", e, tok };
    sym.def = def;
    this.fns.push(def);
    return def;
  }

  // ---------- inicializadores ----------

  private initializer(t: CType): { t: CType; init: Init } {
    const init: Init = { zero: false, items: [] };
    const top = t;
    const r = this.initElem(t, 0, undefined, init, true);
    return { t: r ?? top, init };
  }

  private textBytes(): Uint8Array | null {
    if (this.pend) {
      if (this.pend.k === "var" && this.pend.sym.text) {
        const b = this.pend.sym.text;
        this.pend = null;
        return b;
      }
      return null;
    }
    return this.tok.k === "str" ? this.stringBytes() : null;
  }

  /** Um inicializador para o objeto `t`. Devolve o tipo final quando o tamanho saiu daqui. */
  private initElem(
    t: CType,
    off: number,
    bit: Field["bit"],
    init: Init,
    top = false,
  ): CType | null {
    const isText = t.k === "arr" && isCharLike(t.of);
    if (!this.pend && this.is("{")) {
      if (isText && this.peek().k === "str") {
        this.next();
        const r = this.initText(t, off, init);
        this.eat(",");
        this.need("}");
        return r;
      }
      if (t.k === "arr" || t.k === "struct") return this.initList(t, off, init);
      this.next();
      if (this.eat("}")) {
        init.items.push({ off, t, bit, e: this.num(0, INT, this.prev) });
        return null;
      }
      this.initElem(t, off, bit, init);
      this.eat(",");
      this.need("}");
      return null;
    }
    if (isText && (this.tok.k === "str" || (this.pend?.k === "var" && this.pend.sym.text)))
      return this.initText(t, off, init);
    if (t.k !== "arr" && t.k !== "struct") {
      const at = this.pend?.tok ?? this.tok;
      const e = this.pend ?? this.assignment();
      this.pend = null;
      init.items.push({ off, t, bit, e: this.checked(this.assignConv(e, t, { k: "init" }, at)) });
      return null;
    }
    const at = this.tok;
    const e = this.pend ?? this.assignment();
    this.pend = null;
    if (t.k === "struct" && e.t.k === "struct" && e.t.def === t.def) {
      init.items.push({ off, t, e });
      return null;
    }
    if (t.k === "arr" && top && e.k === "lit" && e.t.k === "arr") {
      init.zero = true;
      for (const it of e.init.items) init.items.push(it);
      return e.t;
    }
    if (top)
      this.err(
        at,
        t.k === "arr"
          ? "Um vetor é iniciado com valores entre chaves, como `{1, 2, 3}`, e não com outro vetor ou valor."
          : "Uma `struct` é iniciada com valores entre chaves ou com outra do mesmo tipo.",
        "invalid initializer",
      );
    this.pend = e;
    this.initElided(t, off, init);
    return null;
  }

  private initText(t: CType, off: number, init: Init): CType {
    const at = this.pend?.tok ?? this.tok;
    const bytes = this.textBytes() as Uint8Array;
    const arr = t as Extract<CType, { k: "arr" }>;
    const len = arr.len ?? bytes.length;
    if (bytes.length - 1 > len)
      this.warn(
        at,
        `O texto tem ${bytes.length - 1} caracteres e o vetor só comporta ${len}: o resto é cortado.`,
        "initializer-string for array of 'char' is too long",
      );
    const nt: CType = { ...arr, len };
    init.zero = true;
    init.items.push({ off, t: nt, e: this.literal(bytes, at) });
    return nt;
  }

  /** Posições que um `{…}` preenche, em ordem. */
  private slotAt(t: CType, i: number): { t: CType; off: number; bit?: Field["bit"] } | null {
    if (t.k === "arr") {
      if (t.len !== null && i >= t.len) return null;
      return { t: t.of, off: i * this.sizeof(t.of) };
    }
    const def = (t as StructT).def;
    const f = (def.fields ?? []).filter((x) => x.name || x.t.k === "struct")[i];
    return f && (!def.union || i === 0) ? { t: f.t, off: f.off, bit: f.bit } : null;
  }

  private initElided(t: CType, off: number, init: Init, from = 0) {
    for (let i = from; ; i++) {
      const s = this.slotAt(t, i);
      if (!s) return;
      if (i > 0) {
        if (
          !this.is(",") ||
          this.is("}", this.peek()) ||
          this.is(".", this.peek()) ||
          this.is("[", this.peek())
        )
          return;
        this.next();
      }
      this.initElem(s.t, off + s.off, s.bit, init);
    }
  }

  private initList(t: CType, off: number, init: Init): CType {
    init.zero = true;
    this.next();
    let i = 0;
    let max = 0;
    while (!this.is("}")) {
      let s = this.slotAt(t, i);
      let last = i;
      /** Níveis abertos por `.a.b = v`: os valores seguintes continuam de dentro para fora. */
      let inside: { t: CType; off: number; i: number }[] = [];
      if (this.is("[") || (this.is(".") && this.peek().k === "id")) {
        let cur: { t: CType; off: number; bit?: Field["bit"] } = { t, off: 0 };
        let first = true;
        inside = [];
        while (this.is("[") || this.is(".")) {
          const at = this.next();
          if (at.s === "[") {
            if (cur.t.k !== "arr")
              this.err(
                at,
                "`[ ]` só vale ao iniciar um vetor.",
                "array index in non-array initializer",
              );
            const n = Number(this.constExpr("índice"));
            last = n;
            if (this.eat("...")) last = Number(this.constExpr("índice"));
            this.need("]");
            const el = (cur.t as Extract<CType, { k: "arr" }>).of;
            const len = (cur.t as Extract<CType, { k: "arr" }>).len;
            if (len !== null && last >= len)
              this.err(
                at,
                `O índice ${last} está fora do vetor, que tem ${len} posições.`,
                "array index in initializer exceeds array bounds",
              );
            if (first) i = n;
            else inside.unshift({ t: cur.t, off: cur.off, i: n });
            cur = { t: el, off: cur.off + n * this.sizeof(el) };
          } else {
            const name = this.next();
            if (cur.t.k !== "struct")
              this.err(
                at,
                `\`.${name.s}\` só vale ao iniciar uma \`struct\`.`,
                "field name not in record or union initializer",
              );
            const path = this.findField(cur.t as StructT, name.s);
            if (!path)
              return this.err(
                name,
                `\`${typeName(cur.t)}\` não tem o campo \`${name.s}\`.`,
                `'${typeName(cur.t)}' has no member named '${name.s}'`,
              );
            const f = path[path.length - 1] as Field;
            // Um campo de `struct` sem nome passa por mais de um nível.
            for (const x of path) {
              const n = ((cur.t as StructT).def.fields ?? [])
                .filter((y) => y.name || y.t.k === "struct")
                .indexOf(x);
              if (first) i = n;
              else inside.unshift({ t: cur.t, off: cur.off, i: n });
              first = false;
              cur = { t: x.t, off: cur.off + x.off, bit: x.bit };
            }
            cur.bit = f.bit;
            last = i;
          }
          first = false;
        }
        this.need("=");
        s = cur;
      }
      if (!s) {
        const at = this.tok;
        this.warn(
          at,
          "Há mais valores do que lugares: os que sobram são ignorados.",
          `excess elements in ${t.k === "arr" ? "array" : "struct"} initializer`,
        );
        this.initElem(this.is("{") ? { k: "arr", of: INT, len: null } : INT, 0, undefined, {
          zero: false,
          items: [],
        });
      } else {
        const from = init.items.length;
        this.initElem(s.t, off + s.off, s.bit, init);
        for (const l of inside) this.initElided(l.t, off + l.off, init, l.i + 1);
        // `[a ... b] = v`: repete para o resto da faixa.
        const made = init.items.slice(from);
        const step = this.sizeof(s.t);
        for (let k = i + 1; k <= last; k++)
          for (const it of made) init.items.push({ ...it, off: it.off + (k - i) * step });
        i = last;
      }
      i++;
      max = Math.max(max, i);
      if (!this.eat(",")) break;
    }
    if (!this.is("}"))
      this.err(
        this.tok,
        `Falta \`,\` entre os valores ou \`}\` no fim da lista, antes ${tokPt(this.tok)}.`,
        `expected '}' ${tokName(this.tok)}`,
      );
    this.next();
    return t.k === "arr" && t.len === null ? { ...t, len: max } : t;
  }

  // ---------- comandos ----------

  private blockRest(tok: Tok): Stmt {
    const body: Stmt[] = [];
    const before = this.fn?.locals.length ?? 0;
    while (!this.is("}")) {
      if (this.tok.k === "eof") this.need("}");
      body.push(...this.item());
    }
    this.next();
    const syms = (this.fn?.locals ?? []).slice(before);
    return { k: "block", body, syms, tok };
  }

  private block(): Stmt {
    const tok = this.need("{");
    this.push();
    const b = this.blockRest(tok);
    this.pop();
    return b;
  }

  /** Comando ou declaração dentro de um bloco. */
  private item(): Stmt[] {
    const t = this.tok;
    if (this.is("_Static_assert") || (this.is("static_assert") && this.is("(", this.peek()))) {
      this.staticAssert();
      return [];
    }
    if (this.isType() && !this.is(":", this.peek())) return this.localDecl();
    // `foo x;` com um tipo que não existe.
    if (t.k === "id" && !KEYWORDS.has(t.s) && !this.find(t.s) && !this.env.lib(t.s)) {
      const nx = this.peek();
      if (nx.k === "id" && !KEYWORDS.has(nx.s)) this.unknownType(t);
      if (this.is("*", nx) && this.peek(2).k === "id" && /^[;=,[]$/.test(this.peek(3).s))
        this.unknownType(t);
    }
    return [this.statement()];
  }

  private localDecl(): Stmt[] {
    const out: Stmt[] = [];
    const sp = this.specs();
    if (this.eat(";")) return out;
    for (;;) {
      const d = this.declarator(sp.t);
      if (d.t.k === "func" && this.is("{"))
        this.err(
          this.tok,
          `A função \`${d.name}\` está dentro de outra função. Falta fechar a de fora com \`}\`, ou mova esta para fora.`,
          "nested functions are not allowed",
        );
      const sym = this.declOne(sp, d);
      if (sym && sym.st === "auto") out.push({ k: "decl", sym, tok: d.tok });
      if (this.eat(",")) continue;
      if (this.eat(";")) return out;
      const t = this.tok;
      this.err(
        t.k === "eof" ? this.prev : t,
        `Falta \`;\` no fim da declaração de \`${d.name}\`, antes ${tokPt(t)}.`,
        this.lastHadInit
          ? `expected ',' or ';' ${tokName(t)}`
          : `expected '=', ',', ';', 'asm' or '__attribute__' ${tokName(t)}`,
      );
    }
  }

  private paren(): Expr {
    this.need("(");
    const e = this.scalar(this.expression());
    this.need(")");
    return e;
  }

  private loopBody(): Stmt {
    const fn = this.fn as FnCtx;
    fn.loops++;
    const b = this.statement();
    fn.loops--;
    return b;
  }

  private statement(): Stmt {
    const tok = this.tok;
    const fn = this.fn as FnCtx;
    if (tok.k === "id") {
      // Rótulo de goto.
      if (this.is(":", this.peek()) && !KEYWORDS.has(tok.s)) {
        this.next();
        this.next();
        const l = this.label(tok);
        if (l.defined)
          this.err(tok, `O rótulo \`${tok.s}\` está repetido.`, `duplicate label '${tok.s}'`);
        l.defined = true;
        const st: Stmt = { k: "label", l, tok };
        return this.is("}") ? st : { k: "block", body: [st, ...this.item()], syms: [], tok };
      }
      switch (tok.s) {
        case "if": {
          this.next();
          const c = this.paren();
          const a = this.statement();
          const b = this.eat("else") ? this.statement() : null;
          return { k: "if", c, a, b, tok };
        }
        case "else":
          return this.err(
            tok,
            "Este `else` não tem um `if` logo antes. Confira se há `;` depois do `if ( )` ou se faltam chaves.",
            "'else' without a previous 'if'",
          );
        case "while": {
          this.next();
          const c = this.paren();
          return { k: "loop", c, post: null, body: this.loopBody(), until: false, tok };
        }
        case "do": {
          this.next();
          const body = this.loopBody();
          if (!this.is("while"))
            this.err(
              this.tok,
              `O \`do\` termina com \`while (condição);\`, e aqui veio ${tokPt(this.tok).slice(3)}.`,
              `expected 'while' ${tokName(this.tok)}`,
            );
          this.next();
          const c = this.paren();
          this.need(";");
          return { k: "loop", c, post: null, body, until: true, tok };
        }
        case "for": {
          this.next();
          this.need("(");
          this.push();
          const before = fn.locals.length;
          const init: Stmt[] = [];
          if (this.isType()) init.push(...this.localDecl());
          else if (!this.eat(";")) {
            const e = this.expression();
            init.push({ k: "expr", e, tok: e.tok });
            this.need(";");
          }
          const c = this.is(";") ? null : this.scalar(this.expression());
          this.need(";");
          const post = this.is(")") ? null : this.expression();
          this.need(")");
          const body = this.loopBody();
          this.pop();
          const loop: Stmt = { k: "loop", c, post, body, until: false, tok };
          return { k: "block", body: [...init, loop], syms: fn.locals.slice(before), tok };
        }
        case "switch": {
          this.next();
          this.need("(");
          const e = this.promote(this.scalar(this.expression()));
          if (!isInt(e.t))
            this.err(
              tok,
              `O \`switch\` só aceita inteiro, e \`${show(e)}\` é \`${typeName(e.t)}\`.`,
              "switch quantity not an integer",
            );
          this.need(")");
          const cases: Case[] = [];
          fn.switches.push({ cases });
          const body = this.statement();
          fn.switches.pop();
          return { k: "switch", e, body, cases, tok };
        }
        case "case":
        case "default":
          return this.caseLabel(tok, fn);
        case "break":
          this.next();
          if (!fn.loops && !fn.switches.length)
            this.err(
              tok,
              "`break` só funciona dentro de um laço ou de um `switch`.",
              "break statement not within loop or switch",
            );
          this.need(";");
          return { k: "break", tok };
        case "continue":
          this.next();
          if (!fn.loops)
            this.err(
              tok,
              "`continue` só funciona dentro de um laço.",
              "continue statement not within a loop",
            );
          this.need(";");
          return { k: "continue", tok };
        case "goto": {
          this.next();
          const id = this.next();
          if (id.k !== "id")
            this.err(
              id,
              "`goto` pede o nome de um rótulo.",
              `expected identifier or '*' ${tokName(id)}`,
            );
          const l = this.label(id);
          this.need(";");
          return { k: "goto", l, tok };
        }
        case "return":
          return this.returnStmt(tok, fn);
        case "asm":
        case "__asm":
        case "__asm__":
          return this.asm(tok);
        default:
      }
    }
    if (this.is("{")) return this.block();
    if (this.eat(";")) return { k: "empty", tok };
    if (this.is("}"))
      return this.err(tok, "Falta um comando antes de `}`.", `expected expression ${tokName(tok)}`);
    if (this.isType())
      return this.err(
        tok,
        "Uma declaração não pode ser o corpo direto daqui. Use chaves `{ }`.",
        `expected expression ${tokName(tok)}`,
      );
    const e = this.expression();
    this.need(";");
    return { k: "expr", e, tok };
  }

  private caseLabel(tok: Tok, fn: FnCtx): Stmt {
    const sw = fn.switches[fn.switches.length - 1];
    this.next();
    let v: W | null = null;
    let hi: W | undefined;
    if (tok.s === "case") {
      const read = () => {
        const e = this.conditional();
        const x = this.constInt(e);
        if (x === undefined)
          this.err(
            tok,
            `O valor do \`case\` precisa ser uma constante inteira, e \`${show(e)}\` não é. Em C, nem variável \`const\` serve: use \`#define\` ou \`enum\`.`,
            "case label does not reduce to an integer constant",
          );
        return x as W;
      };
      v = read();
      if (this.eat("...")) hi = read();
    }
    if (!sw)
      return this.err(
        tok,
        `\`${tok.s}\` fora de um \`switch\`.`,
        `${tok.s === "case" ? "case" : "'default'"} label not within a switch statement`,
      );
    if (
      sw.cases.some(
        (c) =>
          c.v === v || (c.v !== null && v !== null && c.hi !== undefined && v >= c.v && v <= c.hi),
      )
    )
      this.err(
        tok,
        v === null
          ? "Há dois `default` neste `switch`."
          : `O valor ${v} já apareceu em outro \`case\`.`,
        v === null ? "multiple default labels in one switch" : "duplicate case value",
      );
    this.need(":", `Falta \`:\` depois de \`${tok.s}\`.`);
    const l: Case = { v, hi, pc: 0 };
    sw.cases.push(l);
    const st: Stmt = { k: "case", l, tok };
    return this.is("}") ? st : { k: "block", body: [st, ...this.item()], syms: [], tok };
  }

  private returnStmt(tok: Tok, fn: FnCtx): Stmt {
    this.next();
    const ret = fn.sym.t.ret;
    if (this.eat(";")) {
      if (ret.k !== "void")
        this.err(
          tok,
          `\`${fn.sym.name}\` promete devolver \`${typeName(ret)}\`, então o \`return\` precisa de um valor.`,
          "'return' with no value, in function returning non-void [-Wreturn-mismatch]",
        );
      return { k: "return", e: null, tok };
    }
    const e = this.expression();
    if (ret.k === "void") {
      if (e.t.k !== "void")
        this.err(
          e.tok,
          `\`${fn.sym.name}\` é \`void\` e não pode devolver valor.`,
          "'return' with a value, in function returning void [-Wreturn-mismatch]",
        );
      this.need(";");
      return { k: "return", e, tok };
    }
    const v = this.assignConv(e, ret, { k: "return" }, e.tok);
    if (e.k === "decay" && e.a.k === "var" && e.a.sym.st === "auto")
      this.warn(
        tok,
        `\`${e.a.sym.name}\` deixa de existir quando a função termina: o endereço devolvido não vale mais.`,
        "function returns address of local variable [-Wreturn-local-addr]",
      );
    this.need(";");
    return { k: "return", e: v, tok };
  }

  private asm(tok: Tok): Stmt {
    this.next();
    this.eat("volatile");
    this.eat("__volatile__");
    this.need("(");
    const code =
      this.tok.k === "str" ? String.fromCharCode(...literalBytes(this.next())).trim() : "?";
    while (!this.is(")") && this.tok.k !== "eof") this.next();
    this.need(")");
    this.need(";");
    if (/^(nop|dsb|isb|dmb|)( sy)?$/i.test(code)) return { k: "empty", tok };
    throw new Unsupported("Código em assembly não é simulado aqui (só `nop` e as barreiras).", tok);
  }

  private label(t: Tok): Label {
    const fn = this.fn as FnCtx;
    let l = fn.labels.get(t.s);
    if (!l) {
      l = { name: t.s, defined: false, tok: t, pc: 0 };
      fn.labels.set(t.s, l);
    }
    return l;
  }

  // ---------- expressões ----------

  /** Expressão inteira, com o teste de ordem de avaliação. */
  expression(): Expr {
    let e = this.assignment();
    while (this.is(",")) {
      const tok = this.next();
      const b = this.rval(this.assignment());
      e = { k: "comma", a: this.rval(e), b, t: unqual(b.t), tok };
    }
    return this.checked(e);
  }

  private checked(e: Expr): Expr {
    const s = sequenceBug(e);
    if (!s) return e;
    return {
      k: "trap",
      message: `\`${s.name}\` é alterado e usado na mesma expressão, sem ordem definida entre as duas coisas. O C não diz qual vem primeiro: é comportamento indefinido, e cada compilador dá um resultado. Separe em duas linhas.`,
      original: `operation on '${s.name}' may be undefined [-Wsequence-point]`,
      t: e.t,
      tok: e.tok,
    };
  }

  private assignment(): Expr {
    const a = this.conditional();
    if (this.tok.k !== "p" || !ASSIGN.has(this.tok.s)) return a;
    const tok = this.next();
    const b = this.assignment();
    return tok.s === "=" ? this.assign(a, b, tok) : this.opassign(tok.s.slice(0, -1), a, b, tok);
  }

  private conditional(): Expr {
    const c = this.binaryExpr(1);
    if (!this.is("?")) return c;
    const tok = this.next();
    if (this.eat(":")) {
      const b = this.conditional();
      return this.cond(c, c, b, tok);
    }
    const a = this.expression();
    if (!this.is(":"))
      this.err(
        this.tok,
        "O operador `? :` precisa dos dois lados: falta o `:`.",
        `expected ':' ${tokName(this.tok)}`,
      );
    this.next();
    return this.cond(c, a, this.conditional(), tok);
  }

  private binaryExpr(min: number): Expr {
    let a = this.cast_();
    for (;;) {
      const op = this.tok;
      const p = op.k === "p" ? PREC[op.s] : undefined;
      if (!p || p < min) return a;
      this.next();
      a = this.binop(op.s, a, this.binaryExpr(p + 1), op);
    }
  }

  private cast_(): Expr {
    if (this.is("(") && this.isType(this.peek())) {
      const tok = this.next();
      const t = this.typeNameHere();
      this.need(")");
      if (this.is("{")) return this.postfix(this.compound(t, tok));
      return this.cast(this.cast_(), t, tok);
    }
    return this.unary();
  }

  private compound(t: CType, tok: Tok): Expr {
    const r = this.initializer(t);
    const sym = this.mkVar("", r.t, this.fn ? "auto" : "static", tok);
    sym.mem = true;
    if (this.fn) this.fn.locals.push(sym);
    else {
      sym.init = r.init;
      this.statics.push(sym);
    }
    return { k: "lit", sym, init: r.init, t: r.t, tok };
  }

  private unary(): Expr {
    const tok = this.tok;
    if (tok.k === "p")
      switch (tok.s) {
        case "-":
        case "+":
        case "~":
        case "!":
          this.next();
          return this.unop(tok.s, this.cast_(), tok);
        case "&":
          this.next();
          return this.addr(this.cast_(), tok);
        case "*":
          this.next();
          return this.deref(this.cast_(), tok);
        case "++":
        case "--":
          this.next();
          return this.incdec(this.unary(), tok.s === "++" ? 1 : -1, false, tok);
        default:
      }
    if (tok.k === "id") {
      if (tok.s === "sizeof" || tok.s === "_Alignof" || tok.s === "__alignof__") {
        this.next();
        let t: CType;
        let e: Expr | null = null;
        if (this.is("(") && this.isType(this.peek())) {
          this.next();
          t = this.typeNameHere();
          this.need(")");
          if (this.is("{")) t = this.postfix(this.compound(t, tok)).t;
        } else {
          e = this.unary();
          t = e.t;
        }
        if (tok.s !== "sizeof") return this.num(alignOf(t, this.tg), this.size, tok);
        if (e?.k === "member" && e.f.bit)
          this.err(
            tok,
            "`sizeof` não se aplica a um campo de bits.",
            "'sizeof' applied to a bit-field",
          );
        if (t.k === "arr" && t.len === -1 && e?.k === "var")
          return { k: "vlasize", sym: e.sym, t: this.size, tok };
        if (!isComplete(t) && t.k !== "void" && t.k !== "func")
          this.err(
            tok,
            "O tamanho deste tipo ainda não é conhecido.",
            `invalid application of 'sizeof' to incomplete type '${typeName(t)}'`,
          );
        return this.num(this.sizeof(t), this.size, tok);
      }
    }
    return this.postfix(this.primary());
  }

  private postfix(e0: Expr): Expr {
    let e = e0;
    for (;;) {
      const tok = this.tok;
      if (tok.k !== "p") return e;
      switch (tok.s) {
        case "[": {
          this.next();
          const i = this.expression();
          this.need("]");
          e = this.index(e, i, tok);
          break;
        }
        case "(":
          e = this.call(e, tok);
          break;
        case ".":
        case "->": {
          this.next();
          const name = this.next();
          if (name.k !== "id")
            this.err(
              name,
              `Depois de \`${tok.s}\` vem o nome do campo.`,
              `expected identifier ${tokName(name)}`,
            );
          e = this.member(e, name, tok.s === "->", tok);
          break;
        }
        case "++":
        case "--":
          this.next();
          e = this.incdec(e, tok.s === "++" ? 1 : -1, true, tok);
          break;
        default:
          return e;
      }
    }
  }

  private args(): Expr[] {
    this.need("(");
    const out: Expr[] = [];
    if (!this.is(")"))
      do out.push(this.assignment());
      while (this.eat(","));
    this.need(")");
    return out;
  }

  private call(f0: Expr, tok: Tok): Expr {
    const f = this.rval(f0);
    const ft = f.t.k === "ptr" && f.t.to.k === "func" ? f.t.to : undefined;
    if (!ft)
      return this.err(
        f0.tok,
        `\`${show(f0)}\` não é uma função, então não dá para chamar com \`( )\`.`,
        `called object '${show(f0)}' is not a function or function pointer`,
      );
    const raw = this.args();
    const name = show(f0);
    const n = ft.params.length;
    if (!ft.open && (raw.length < n || (raw.length > n && !ft.variadic)))
      this.err(
        f0.tok,
        `\`${name}\` recebe ${n} argumento${n === 1 ? "" : "s"}, mas aqui tem ${raw.length}.`,
        `too ${raw.length < n ? "few" : "many"} arguments to function '${name}'; expected ${n}, have ${raw.length}`,
      );
    const args = raw.map((a, i) => {
      const p = ft.params[i];
      if (p) return this.assignConv(a, p.t, { k: "arg", n: i + 1, fn: name }, a.tok);
      // Promoções dos argumentos variáveis: `float` vira `double`, inteiro pequeno vira `int`.
      const r = this.rval(a);
      this.notVoid(r);
      if (r.t.k === "float") return this.cast(r, DOUBLE);
      return r.t.k === "int" ? this.promote(r) : r;
    });
    const t = unqual(ft.ret);
    if (t.k !== "void" && !isComplete(t))
      this.err(
        tok,
        `\`${name}\` devolve um tipo sem tamanho conhecido.`,
        "invalid use of undefined type",
      );
    if (f.k === "fn" && f.sym.bi && !f.sym.def)
      return { k: "bi", name: f.sym.name, bi: f.sym.bi, args, t, tok: f0.tok };
    return { k: "call", f, args, ft, t, tok: f0.tok };
  }

  private literal(bytes: Uint8Array, tok: Tok): Expr {
    const t: CType = { k: "arr", of: CHAR, len: bytes.length };
    const sym = this.mkVar("", t, "static", tok);
    sym.ro = true;
    sym.text = bytes;
    this.statics.push(sym);
    return { k: "var", sym, t, tok };
  }
  private stringBytes(): Uint8Array {
    const out: number[] = [];
    while (this.tok.k === "str") {
      out.push(...literalBytes(this.next()));
      const t = this.toks[this.i] as Tok;
      if (t.k === "id" && /^(PRI|SCN)/.test(t.s))
        this.err(
          t,
          `\`${t.s}\` vem de \`inttypes.h\`: faltou \`#include <inttypes.h>\`.`,
          `expected ')' ${tokName(t)}`,
        );
    }
    out.push(0);
    return Uint8Array.from(out);
  }

  private number(t: Tok): Expr {
    const s = t.s.replace(/'/g, "");
    const l = longT(this.tg);
    const isHexF = /^0[xX].*[pP]/.test(s);
    if (isHexF || (!/^0[xXbB]/.test(s) && /[.eE]/.test(s))) {
      const m = /^(.*?)([fFlL]?)$/.exec(s) as RegExpExecArray;
      let v = Number(m[1]);
      if (isHexF) {
        const h = /^0[xX]([0-9a-fA-F]*)\.?([0-9a-fA-F]*)[pP]([+-]?\d+)$/.exec(m[1] as string);
        v = h
          ? Number.parseInt((h[1] ?? "") + (h[2] ?? "") || "0", 16) *
            2 ** (Number(h[3]) - 4 * (h[2] ?? "").length)
          : Number.NaN;
      }
      if (Number.isNaN(v))
        this.err(t, `\`${t.s}\` não é um número válido.`, `invalid suffix on floating constant`);
      if (/[lL]/.test(m[2] ?? ""))
        throw new Unsupported("`long double` não é simulado aqui. Use `double`.", t);
      const f = /[fF]/.test(m[2] ?? "");
      return this.num(f ? Math.fround(v) : v, f ? FLOAT : DOUBLE, t);
    }
    const m = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+)([uUlL]*)$/.exec(s);
    const suf = (m?.[2] ?? "").toLowerCase();
    if (!m || !/^(u?l?l?|ll?u)$/.test(suf)) {
      const oct = /^0\d*[89]/.exec(s);
      const bad = /^(?:0[xX][0-9a-fA-F]*|0[bB][01]*|\d+)(.*)$/.exec(s)?.[1] ?? "";
      return this.err(
        t,
        `\`${t.s}\` não é um número válido em C.${/^\d+[A-Za-z_]/.test(s) && !/^0[xXbB]/.test(s) ? " Um nome de variável não pode começar com número." : ""}`,
        oct
          ? `invalid digit '${/[89]/.exec(s)?.[0]}' in octal constant`
          : `invalid suffix '${bad}' on integer constant`,
      );
    }
    const digits = m[1] as string;
    const octal = /^0\d+$/.test(digits);
    if (octal && /[89]/.test(digits))
      this.err(
        t,
        `\`${digits}\` começa com zero, então o C lê em base 8, onde não existe o dígito ${/[89]/.exec(digits)?.[0]}. Tire o zero da frente.`,
        `invalid digit '${/[89]/.exec(digits)?.[0]}' in octal constant`,
      );
    const big = BigInt(octal ? `0o${digits.slice(1)}` : digits);
    const dec = /^[1-9]/.test(digits);
    const u = suf.includes("u");
    const longs = suf.replace("u", "").length;
    const cand = [INT, UINT, l, ulongT(this.tg), LLONG, ULLONG].filter((c, i) => {
      if (i < 2 && longs > 0) return false;
      if (i < 4 && longs > 1) return false;
      if (u) return !c.sg;
      return c.sg || !dec;
    });
    const fit = cand.find((c) => big < 1n << BigInt(c.size * 8 - (c.sg ? 1 : 0)));
    if (!fit)
      this.err(
        t,
        `\`${t.s}\` é grande demais para qualquer inteiro do C.`,
        "integer constant is too large for its type",
      );
    return this.num(big <= 9007199254740991n ? Number(big) : big, fit as CType, t);
  }

  private primary(): Expr {
    const tok = this.tok;
    switch (tok.k) {
      case "num":
        return this.number(this.next());
      case "chr": {
        this.next();
        const b = literalBytes(tok);
        if (!b.length)
          this.err(tok, "Aspas simples vazias: falta o caractere.", "empty character constant");
        if (b.length > 1)
          this.warn(
            tok,
            `${tok.s} tem mais de um byte. Aspas simples são para um caractere só; texto usa aspas duplas.`,
            "multi-character character constant [-Wmultichar]",
          );
        const v =
          b.length === 1 ? ((b[0] as number) << 24) >> 24 : b.reduce((a, x) => (a << 8) | x, 0);
        return this.num(v, INT, tok);
      }
      case "str":
        return this.literal(this.stringBytes(), tok);
      case "p":
        if (this.eat("(")) {
          if (this.is("{")) return this.stmtExpr(tok);
          const e = this.expression();
          this.need(")");
          return e;
        }
        break;
      case "id":
        // `float(x)`: conversão no estilo do C++, comum em sketch.
        if (this.arduino && this.is("(", this.peek()) && this.isType() && tok.s !== "_Generic") {
          const t = this.specs().t;
          return this.cast(this.paren(), t, tok);
        }
        if (!KEYWORDS.has(tok.s)) return this.name(this.next());
        if (tok.s === "_Generic") return this.generic();
        break;
      default:
    }
    if (tok.k === "eof" && this.fn) this.need("}");
    if (tok.s === "&&" && this.peek().k === "id" && this.is(";", this.toks[this.i + 2]))
      throw new Unsupported(
        "Endereço de rótulo (`&&nome`) é uma extensão do gcc e não é simulado aqui.",
        tok,
      );
    return this.err(
      tok,
      `Falta um valor ou expressão antes ${tokPt(tok)}.`,
      `expected expression ${tokName(tok)}`,
    );
  }

  private stmtExpr(tok: Tok): Expr {
    const at = this.fn;
    if (!at)
      this.err(
        tok,
        "`({ … })` só vale dentro de função.",
        "braced-group within expression allowed only inside a function",
      );
    this.next();
    this.push();
    const b = this.blockRest(tok);
    this.pop();
    this.need(")");
    const body = b.k === "block" ? b.body : [];
    const last = body[body.length - 1];
    if (last?.k === "expr") last.e = this.rval(last.e);
    return {
      k: "stmts",
      body,
      syms: b.k === "block" ? b.syms : [],
      t: last?.k === "expr" ? unqual(last.e.t) : VOID,
      tok,
    };
  }

  private generic(): Expr {
    const tok = this.next();
    this.need("(");
    const c = unqual(this.rval(this.assignment()).t);
    let pick: Expr | null = null;
    let def: Expr | null = null;
    while (this.eat(",")) {
      if (this.eat("default")) {
        this.need(":");
        def = this.assignment();
      } else {
        const t = this.typeNameHere();
        this.need(":");
        const e = this.assignment();
        if (compatible(t, c)) pick = e;
      }
    }
    this.need(")");
    return (
      pick ??
      def ??
      this.err(
        tok,
        `Nenhuma opção de \`_Generic\` serve para \`${typeName(c)}\`.`,
        `'_Generic' selector of type '${typeName(c)}' is not compatible with any association`,
      )
    );
  }

  private name(tok: Tok): Expr {
    const s = this.find(tok.s);
    if (s) {
      switch (s.k) {
        case "var":
          s.used = true;
          if (s.cv !== undefined) return { k: "num", v: s.cv, t: unqual(s.t), tok };
          return { k: "var", sym: s, t: s.t, tok };
        case "fn":
          s.usedAt ??= tok;
          return { k: "fn", sym: s, t: s.t, tok };
        case "const":
          return this.num(s.v, s.t, tok);
        default:
          return this.err(
            tok,
            `\`${tok.s}\` é um tipo, e aqui se espera um valor.`,
            `expected expression before '${tok.s}'`,
          );
      }
    }
    if (tok.s.startsWith("__builtin_")) return this.builtin(tok);
    if (tok.s === "__func__" || tok.s === "__FUNCTION__" || tok.s === "__PRETTY_FUNCTION__") {
      const n = [...new TextEncoder().encode(this.fn?.sym.name ?? ""), 0];
      return this.literal(Uint8Array.from(n), tok);
    }
    const std = { stdin: 0, stdout: 1, stderr: 2 }[tok.s];
    if (std !== undefined && this.env.headers.has("stdio.h"))
      return this.num(FILE_BASE + std, ptrTo(this.libType("FILE") as CType), tok);
    // Palavras-chave do C23, que o gcc atual já aceita por padrão.
    if (tok.s === "true" || tok.s === "false") return this.num(tok.s === "true" ? 1 : 0, INT, tok);
    if (tok.s === "nullptr") return this.num(0, VOIDP, tok);
    if (tok.s === "errno" && this.env.headers.has("errno.h")) {
      const f = this.libFn("__errno_location", tok) as FnSym;
      return this.deref(this.call0(f, [], tok), tok);
    }
    if (tok.s === "Serial" && this.env.headers.has("Arduino.h")) return this.serial(tok);
    if (this.arduino && /^B[01]{1,8}$/.test(tok.s))
      return this.num(Number.parseInt(tok.s.slice(1), 2), INT, tok);
    const call = this.is("(");
    const f = this.libFn(tok.s, tok);
    if (f) return { k: "fn", sym: f, t: f.t, tok };
    return this.undeclared(tok, call);
  }
  private call0(f: FnSym, args: Expr[], tok: Tok): Expr {
    return { k: "bi", name: f.name, bi: f.bi as Builtin, args, t: unqual(f.t.ret), tok };
  }

  /** `Serial.metodo(…)`: a sintaxe é de C++, mas é o que todo sketch usa. */
  private serial(tok: Tok): Expr {
    // `while (!Serial);` espera a porta existir. Aqui ela existe sempre.
    if (!this.is(".")) return this.num(1, INT, tok);
    this.next();
    const m = this.next();
    const f = this.libFn(`Serial.${m.s}`, tok);
    if (!f) throw new Unsupported(`\`Serial.${m.s}\` não é simulado aqui.`, m);
    if (!this.is("(")) this.need("(");
    const args = this.args().map((a) => {
      const r = this.rval(a);
      this.notVoid(r);
      // Um sketch é C++, e lá `'A'` é `char`, não `int`.
      if (r.k === "num" && a.tok.k === "chr") return this.cast(r, CHAR);
      return r.t.k === "float" ? this.cast(r, DOUBLE) : r;
    });
    const n = f.t.params.length;
    if (args.length < n)
      this.err(
        m,
        `\`Serial.${m.s}\` espera ${n} argumento${n > 1 ? "s" : ""}.`,
        `no matching function for call to 'Serial_::${m.s}()'`,
      );
    return this.call0(
      f,
      args.map((a, i) => {
        const p = f.t.params[i];
        return p ? this.assignConv(a, p.t, { k: "arg", n: i + 1, fn: `Serial.${m.s}` }, a.tok) : a;
      }),
      tok,
    );
  }

  private builtin(tok: Tok): Expr {
    switch (tok.s) {
      case "__builtin_offsetof": {
        this.need("(");
        const t = this.typeNameHere();
        this.need(",");
        let cur = t;
        let off = 0;
        do {
          const name = this.next();
          const path = cur.k === "struct" ? this.findField(cur, name.s) : undefined;
          if (!path)
            return this.err(
              name,
              `\`${typeName(cur)}\` não tem o campo \`${name.s}\`.`,
              `'${typeName(cur)}' has no member named '${name.s}'`,
            );
          for (const f of path) {
            off += f.off;
            cur = f.t;
          }
          while (this.eat("[")) {
            const i = Number(this.constExpr("índice"));
            this.need("]");
            cur = (cur as Extract<CType, { k: "arr" }>).of;
            off += i * this.sizeof(cur);
          }
        } while (this.eat("."));
        this.need(")");
        return this.num(off, this.size, tok);
      }
      case "__builtin_va_arg": {
        this.need("(");
        const a = this.assignment();
        this.need(",");
        const t = this.typeNameHere();
        this.need(")");
        return { k: "vaarg", a: this.rval(a), t: unqual(t), tok };
      }
      case "__builtin_va_start":
      case "__builtin_va_copy": {
        const args = this.args();
        const ap = args[0] as Expr;
        const f = this.libFn(tok.s, tok) as FnSym;
        return this.assign(
          ap,
          this.call0(
            f,
            args.slice(1).map((x) => this.rval(x)),
            tok,
          ),
          tok,
        );
      }
      case "__builtin_va_end":
        this.args();
        return this.cast(this.num(0, INT, tok), VOID);
      case "__builtin_expect":
        return this.args()[0] as Expr;
      case "__builtin_inf":
        this.args();
        return this.num(Number.POSITIVE_INFINITY, DOUBLE, tok);
      case "__builtin_inff":
        this.args();
        return this.num(Number.POSITIVE_INFINITY, FLOAT, tok);
      case "__builtin_nanf":
        this.args();
        return this.num(Number.NaN, FLOAT, tok);
      default: {
        const f = this.libFn(tok.s, tok);
        if (f) return { k: "fn", sym: f, t: f.t, tok };
        throw new Unsupported(
          `\`${tok.s}\` é um recurso interno do gcc que não é simulado aqui.`,
          tok,
        );
      }
    }
  }
}

/** Endereços de `stdin`, `stdout` e `stderr`: só identificam o fluxo. */
export const FILE_BASE = 0x100;

const MACRO_HOME: Record<string, string> = {
  NULL: "stddef.h",
  INT_MAX: "limits.h",
  INT_MIN: "limits.h",
  UINT_MAX: "limits.h",
  CHAR_BIT: "limits.h",
  UINT8_MAX: "stdint.h",
  UINT16_MAX: "stdint.h",
  UINT32_MAX: "stdint.h",
  INT32_MAX: "stdint.h",
  INT16_MAX: "stdint.h",
  M_PI: "math.h",
  EXIT_SUCCESS: "stdlib.h",
  EXIT_FAILURE: "stdlib.h",
  EOF: "stdio.h",
  stdout: "stdio.h",
  stderr: "stdio.h",
  stdin: "stdio.h",
  offsetof: "stddef.h",
  assert: "assert.h",
  HIGH: "Arduino.h",
  LOW: "Arduino.h",
  OUTPUT: "Arduino.h",
  INPUT: "Arduino.h",
  INPUT_PULLUP: "Arduino.h",
  Serial: "Arduino.h",
  LED_BUILTIN: "Arduino.h",
  GPIOA: "fsk32.h",
  GPIOB: "fsk32.h",
  GPIOC: "fsk32.h",
  RCC: "fsk32.h",
  TIM2: "fsk32.h",
  TIM3: "fsk32.h",
  USART1: "fsk32.h",
  ADC1: "fsk32.h",
  EXTI: "fsk32.h",
  IWDG: "fsk32.h",
  SysTick: "fsk32.h",
};
const headerMacro = (name: string) =>
  Object.hasOwn(MACRO_HOME, name) ? MACRO_HOME[name] : undefined;

/** Tira `[[nodiscard]]` e parentes (C23): são recados ao compilador, sem efeito na execução. */
function withoutAttributes(toks: Tok[]): Tok[] {
  const open = (i: number) =>
    toks[i]?.s === "[" && toks[i]?.k === "p" && toks[i + 1]?.s === "[" && toks[i + 2]?.k === "id";
  if (!toks.some((_, i) => open(i))) return toks;
  const out: Tok[] = [];
  for (let i = 0; i < toks.length; i++) {
    if (open(i)) {
      while (i < toks.length && !(toks[i]?.s === "]" && toks[i + 1]?.s === "]")) i++;
      i++;
    } else out.push(toks[i] as Tok);
  }
  return out;
}

/**
 * A IDE do Arduino escreve sozinha o protótipo das funções do sketch, então lá vale chamar uma
 * função que só aparece mais abaixo. Aqui, só para as que são mesmo chamadas antes.
 */
function withPrototypes(toks: Tok[]): Tok[] {
  const used = new Set<string>();
  const protos: Tok[] = [];
  let first = -1;
  let start = 0;
  let depth = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i] as Tok;
    const nx = toks[i + 1];
    if (t.k === "id" && nx?.s === "(" && depth > 0) used.add(t.s);
    if (t.s === "{" && t.k === "p") {
      const head = depth === 0 ? toks.slice(start, i) : [];
      const at = head.findIndex((x, k) => x.k === "id" && head[k + 1]?.s === "(");
      if (at > 0 && head[head.length - 1]?.s === ")" && !head.some((x) => x.s === "=")) {
        if (first < 0) first = start;
        const name = head[at] as Tok;
        if (used.has(name.s)) protos.push(...head, { ...t, s: ";", bol: false });
      }
      depth++;
    } else if (t.s === "}" && t.k === "p") {
      depth--;
      if (depth === 0) start = i + 1;
    } else if (t.s === ";" && depth === 0) start = i + 1;
  }
  return protos.length ? [...toks.slice(0, first), ...protos, ...toks.slice(first)] : toks;
}
