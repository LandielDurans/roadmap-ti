// Regras de tipo do C: conversões, promoções e as mensagens de erro do compilador.
import { binary, bitNot, cat, compare, convert, negate, promoted, shift, type W } from "./arith";
import { type Expr, hasConst, show, type VarSym } from "./ast";
import { CompileError, Fault, type Loc, type Warning } from "./diagnostics";
import type { Tok } from "./lexer";
import { near } from "./text";
import {
  CHARP,
  type CType,
  compatible,
  DOUBLE,
  type Field,
  FLOAT,
  type FuncT,
  INT,
  type IntT,
  isArith,
  isInt,
  isScalar,
  ptrdiffT,
  ptrTo,
  type StructT,
  sizeOf,
  sizeT,
  type Target,
  typeName,
  unqual,
  withQuals,
} from "./types";

export type AssignCtx =
  { k: "assign" } | { k: "init" } | { k: "return" } | { k: "arg"; n: number; fn: string };

/** `const int k` escrito como o gcc: `uint8_t {aka unsigned char}`. */
const nm = (t: CType) => `'${typeName(unqual(t))}'`;

export class Sema {
  readonly size: IntT;
  readonly diff: IntT;
  readonly warnings: Warning[] = [];

  constructor(
    readonly tg: Target,
    /** Aceita os costumes de um sketch do Arduino (constante inteira como tamanho de vetor…). */
    readonly arduino: boolean,
  ) {
    this.size = sizeT(tg);
    this.diff = ptrdiffT(tg);
  }

  err(at: Loc, message: string, original: string): never {
    const { mac } = at as Tok;
    if (mac?.from === "pessoa")
      throw new CompileError(
        `${message} Isto vem da macro \`${mac.name}\`, usada na linha ${at.line}: confira o \`#define\` dela.`,
        original,
        mac,
      );
    throw new CompileError(message, original, at);
  }
  warn(at: Loc, message: string, original: string) {
    if (at.from === "pessoa") this.warnings.push({ message, original, line: at.line });
  }
  sizeof(t: CType) {
    return sizeOf(t, this.tg);
  }

  num(v: W, t: CType, tok: Tok): Expr {
    return { k: "num", v, t, tok };
  }

  // ---------- valores e lvalues ----------

  isLvalue(e: Expr): boolean {
    return (
      e.k === "var" ||
      e.k === "deref" ||
      e.k === "index" ||
      e.k === "lit" ||
      (e.k === "member" && (e.arrow || this.isLvalue(e.a)))
    );
  }

  /** Usa o valor: vetor vira ponteiro para o primeiro elemento; função vira ponteiro. */
  rval(e: Expr): Expr {
    if (e.t.k === "arr") return { k: "decay", a: e, t: ptrTo(e.t.of), tok: e.tok };
    // `*p` com `p` ponteiro para função volta a ser `p`.
    if (e.t.k === "func") return { ...(e.k === "deref" ? e.a : e), t: ptrTo(e.t) };
    return e;
  }

  notVoid(e: Expr) {
    if (e.t.k === "void")
      this.err(
        e.tok,
        `\`${show(e)}\` não devolve nada (é \`void\`), então não dá para usar o valor.`,
        "void value not ignored as it ought to be",
      );
  }

  cast(e0: Expr, to: CType, tok = e0.tok): Expr {
    const e = this.rval(e0);
    const t = unqual(to);
    if (t.k === "void") return { k: "cast", a: e, t, tok };
    this.notVoid(e);
    if (t.k === "struct" || e.t.k === "struct") {
      if (compatible(unqual(e.t), t)) return e;
      return t.k === "struct"
        ? this.err(
            tok,
            "Não existe conversão para `struct`.",
            "conversion to non-scalar type requested",
          )
        : this.err(
            tok,
            `Um valor do tipo \`${typeName(unqual(e.t))}\` não pode virar \`${typeName(t)}\`.`,
            "aggregate value used where a scalar was expected",
          );
    }
    if (t.k === "arr")
      return this.err(tok, "Não existe conversão para vetor.", "cast specifies array type");
    if ((t.k === "float" && e.t.k === "ptr") || (t.k === "ptr" && e.t.k === "float"))
      return this.err(
        tok,
        "Ponteiro e número com vírgula não se convertem um no outro.",
        t.k === "ptr"
          ? "cannot convert to a pointer type"
          : "pointer value used where a floating-point was expected",
      );
    if (e.k === "num") {
      // Constante já convertida: poupa trabalho a cada volta de laço.
      try {
        const f = convert(e.t, t, tok);
        return { ...e, v: f ? f(e.v as number) : e.v, t, tok };
      } catch {
        // Fora da faixa: o erro aparece quando a linha executar.
      }
    }
    if (compatible(unqual(e.t), t)) return e;
    return { k: "cast", a: e, t, tok };
  }

  promote(e: Expr): Expr {
    const r = this.rval(e);
    return this.cast(r, promoted(r.t, INT));
  }

  /** Conversões aritméticas usuais. */
  common(a: CType, b: CType): CType {
    if (a.k === "float" || b.k === "float")
      return (a.k === "float" && a.size === 8) || (b.k === "float" && b.size === 8)
        ? DOUBLE
        : FLOAT;
    const x = promoted(a, INT) as IntT;
    const y = promoted(b, INT) as IntT;
    if (x.sg === y.sg) return x.rank >= y.rank ? x : y;
    const [u, s] = x.sg ? [y, x] : [x, y];
    if (u.rank >= s.rank) return u;
    if (s.size > u.size) return s;
    return { ...s, sg: false, name: s.rank === 4 ? "long unsigned int" : "long long unsigned int" };
  }

  scalar(e0: Expr, what = "condição"): Expr {
    const e = this.rval(e0);
    this.notVoid(e);
    if (!isScalar(e.t))
      this.err(
        e.tok,
        `Uma ${what} precisa de um número ou ponteiro, e \`${show(e)}\` é \`${typeName(unqual(e.t))}\`.`,
        "used struct type value where scalar is required",
      );
    return e;
  }

  // ---------- operadores ----------

  private badOperands(op: string, a: Expr, b: Expr, tok: Tok): never {
    const extra =
      a.t.k === "ptr" && b.t.k === "ptr" && op === "+"
        ? " Somar dois ponteiros não faz sentido; a diferença entre eles, sim."
        : op === "%" && (a.t.k === "float" || b.t.k === "float")
          ? " O resto `%` só existe entre inteiros; para `double`, use `fmod`."
          : "";
    return this.err(
      tok,
      `O operador \`${op}\` não aceita \`${typeName(unqual(a.t))}\` com \`${typeName(unqual(b.t))}\`.${extra}`,
      `invalid operands to binary ${op} (have ${nm(a.t)} and ${nm(b.t)})`,
    );
  }

  /** Tamanho do alvo, para somar em ponteiro. `void *` anda de 1 em 1, como no gcc. */
  private step(p: CType, tok: Tok): number {
    const to = (p as { to: CType }).to;
    if (to.k === "struct" && !to.def.fields)
      this.err(
        tok,
        `O tipo \`${typeName(to)}\` foi só anunciado, sem os campos, então o compilador não sabe o tamanho dele.`,
        `invalid use of undefined type '${typeName(to)}'`,
      );
    return this.sizeof(to);
  }

  binop(op: string, a0: Expr, b0: Expr, tok: Tok): Expr {
    const a = this.rval(a0);
    const b = this.rval(b0);
    this.notVoid(a);
    this.notVoid(b);
    if (op === "&&" || op === "||")
      return {
        k: op === "&&" ? "and" : "or",
        a: this.scalar(a),
        b: this.scalar(b),
        t: INT,
        tok,
      };
    const arith = isArith(a.t) && isArith(b.t);
    const ints = isInt(a.t) && isInt(b.t);
    switch (op) {
      case "+":
      case "-":
        if (!arith) {
          if (a.t.k === "ptr" && isInt(b.t)) return this.padd(a, b, op === "-", tok);
          if (op === "+" && b.t.k === "ptr" && isInt(a.t)) return this.padd(b, a, false, tok);
          if (
            op === "-" &&
            a.t.k === "ptr" &&
            b.t.k === "ptr" &&
            compatible(unqual(a.t.to), unqual(b.t.to))
          )
            return { k: "pdiff", a, b, scale: this.step(a.t, tok), t: this.diff, tok };
          return this.badOperands(op, a, b, tok);
        }
        break;
      case "*":
      case "/":
        if (!arith) return this.badOperands(op, a, b, tok);
        break;
      case "<<":
      case ">>": {
        if (!ints) return this.badOperands(op, a, b, tok);
        const x = this.promote(a);
        return { k: "shift", op, a: x, b: this.promote(b), t: unqual(x.t), tok };
      }
      case "%":
      case "&":
      case "|":
      case "^":
        if (!ints) return this.badOperands(op, a, b, tok);
        break;
      default:
        return this.comparison(op, a, b, tok);
    }
    const t = this.common(a.t, b.t);
    if ((op === "/" || op === "%") && ints && this.constInt(b) === 0)
      this.warn(tok, "Divisão por zero.", "division by zero [-Wdiv-by-zero]");
    return { k: "bin", op, a: this.cast(a, t), b: this.cast(b, t), t, tok };
  }

  private padd(p: Expr, i: Expr, neg: boolean, tok: Tok): Expr {
    return {
      k: "padd",
      a: p,
      b: this.promote(i),
      neg,
      scale: this.step(p.t, tok),
      t: unqual(p.t),
      tok,
    };
  }

  private comparison(op: string, a: Expr, b: Expr, tok: Tok): Expr {
    if (isArith(a.t) && isArith(b.t)) {
      const t = this.common(a.t, b.t);
      const [pa, pb] = [promoted(a.t, INT), promoted(b.t, INT)];
      if (t.k === "int" && !t.sg && (pa as IntT).sg !== (pb as IntT).sg) {
        const s = (pa as IntT).sg ? a : b;
        const v = this.constInt(s);
        if (v === undefined || v < 0)
          this.warn(
            tok,
            `\`${show(s)}\` tem sinal e é comparado com um valor sem sinal. Se for negativo, vira um número enorme.`,
            `comparison of integer expressions of different signedness: ${nm(a.t)} and ${nm(b.t)} [-Wsign-compare]`,
          );
      }
      return { k: "cmp", op, a: this.cast(a, t), b: this.cast(b, t), t: INT, tok };
    }
    if (a.t.k === "ptr" && b.t.k === "ptr") return { k: "cmp", op, a, b, t: INT, tok };
    if ((a.t.k === "ptr" && isInt(b.t)) || (b.t.k === "ptr" && isInt(a.t))) {
      const p = a.t.k === "ptr" ? a : b;
      const n = p === a ? b : a;
      if (!this.isNull(n))
        this.warn(
          tok,
          `Comparação entre ponteiro (\`${show(p)}\`) e inteiro (\`${show(n)}\`).`,
          "comparison between pointer and integer",
        );
      return { k: "cmp", op, a: this.cast(a, p.t), b: this.cast(b, p.t), t: INT, tok };
    }
    return this.badOperands(op, a, b, tok);
  }

  unop(op: string, e0: Expr, tok: Tok): Expr {
    const e = this.rval(e0);
    this.notVoid(e);
    if (op === "!") return { k: "lnot", a: this.scalar(e), t: INT, tok };
    const name = { "-": "unary minus", "+": "unary plus", "~": "bit-complement" }[op];
    if (op === "~" ? !isInt(e.t) : !isArith(e.t))
      this.err(
        tok,
        `O operador \`${op}\` não se aplica a \`${typeName(unqual(e.t))}\`.`,
        `wrong type argument to ${name}`,
      );
    const p = this.promote(e);
    if (op === "+") return this.cast(p, promoted(p.t, INT));
    return this.fold({ k: op === "-" ? "neg" : "not", a: p, t: unqual(p.t), tok });
  }

  /** Dobra `-5` e `~0u` para um literal, para mensagens e desempenho. */
  private fold(e: Expr): Expr {
    if ((e.k === "neg" || e.k === "not") && e.a.k === "num") {
      const v = this.constant(e);
      if (v !== undefined) return { k: "num", v, t: e.t, tok: e.tok };
    }
    return e;
  }

  addr(e: Expr, tok: Tok): Expr {
    if (e.t.k === "func") return { ...e, t: ptrTo(e.t) };
    if (!this.isLvalue(e))
      this.err(
        tok,
        `\`&\` pede algo que more na memória, e \`${show(e)}\` é só um valor.`,
        "lvalue required as unary '&' operand",
      );
    if (e.k === "member" && e.f.bit)
      this.err(
        tok,
        `\`${e.f.name}\` é um campo de bits e não tem endereço próprio.`,
        `cannot take address of bit-field '${e.f.name}'`,
      );
    this.touch(e);
    if (e.k === "deref") return { ...e.a, t: ptrTo(e.t) };
    return { k: "addr", a: e, t: ptrTo(e.t), tok };
  }
  /** A variável precisa morar na memória. */
  private touch(e: Expr) {
    if (e.k === "var") e.sym.mem = true;
    else if (e.k === "member" && !e.arrow) this.touch(e.a);
    else if (e.k === "index") this.touch(e.a);
  }

  deref(e0: Expr, tok: Tok): Expr {
    const e = this.rval(e0);
    if (e.t.k !== "ptr")
      return this.err(
        tok,
        `\`*\` só se aplica a ponteiro, e \`${show(e)}\` é \`${typeName(unqual(e.t))}\`.`,
        `invalid type argument of unary '*' (have ${nm(e.t)})`,
      );
    if (e.t.to.k === "func")
      return e.k === "fn" ? { ...e, t: e.t.to } : { k: "deref", a: e, t: e.t.to, tok };
    if (e.t.to.k === "void")
      this.err(
        tok,
        `\`${show(e)}\` é \`void *\`: o compilador não sabe o tipo do que está lá. Converta antes, como em \`*(uint8_t *)p\`.`,
        "void value not ignored as it ought to be",
      );
    return { k: "deref", a: e, t: e.t.to, tok };
  }

  index(a: Expr, i: Expr, tok: Tok): Expr {
    const [base, idx] = a.t.k === "arr" || a.t.k === "ptr" ? [a, i] : [i, a];
    const n = this.rval(idx);
    if (base.t.k !== "arr" && base.t.k !== "ptr")
      return this.err(
        tok,
        `\`${show(a)}\` não é vetor nem ponteiro, então não aceita \`[ ]\`.`,
        "subscripted value is neither array nor pointer nor vector",
      );
    if (!isInt(n.t))
      this.err(tok, "O índice precisa ser um inteiro.", "array subscript is not an integer");
    if (
      base.t.k === "arr" &&
      base.t.len !== null &&
      base.t.len > 0 &&
      !(base.k === "member" && base.t.len === 1) &&
      (this.isLvalue(base) || base.k === "member")
    )
      return {
        k: "index",
        a: base,
        b: this.promote(n),
        t: withQuals(base.t.of, base.t),
        tok,
      };
    return this.deref(this.binop("+", base, n, tok), tok);
  }

  // ---------- struct ----------

  findField(t: StructT, name: string): Field[] | undefined {
    for (const f of t.def.fields ?? []) {
      if (f.name === name) return [f];
      if (!f.name && f.t.k === "struct") {
        const inner = this.findField(f.t, name);
        if (inner) return [f, ...inner];
      }
    }
    return undefined;
  }
  private fieldNames(t: StructT): string[] {
    return (t.def.fields ?? []).flatMap((f) =>
      f.name ? [f.name] : f.t.k === "struct" ? this.fieldNames(f.t) : [],
    );
  }

  member(e0: Expr, name: Tok, arrow: boolean, tok: Tok): Expr {
    let base = arrow ? this.rval(e0) : e0;
    let st: CType = base.t;
    if (arrow) {
      if (st.k !== "ptr")
        return this.err(
          tok,
          `\`->\` é para ponteiro, e \`${show(base)}\` é \`${typeName(unqual(st))}\`.${st.k === "struct" ? ` Use \`${show(base)}.${name.s}\`.` : ""}`,
          `invalid type argument of '->' (have ${nm(st)})`,
        );
      st = st.to;
    }
    if (st.k !== "struct") {
      if (st.k === "ptr" && st.to.k === "struct")
        return this.err(
          tok,
          `\`${show(base)}\` é um ponteiro para \`struct\`: use \`${show(base)}->${name.s}\`.`,
          `'${show(base)}' is a pointer; did you mean to use '->'?`,
        );
      return this.err(
        tok,
        `\`${show(base)}\` não é \`struct\` nem \`union\`, então não tem o campo \`${name.s}\`.`,
        `request for member '${name.s}' in something not a structure or union`,
      );
    }
    if (!st.def.fields)
      return this.err(
        tok,
        `O tipo \`${typeName(unqual(st))}\` foi só anunciado, sem os campos.`,
        `invalid use of undefined type ${nm(st)}`,
      );
    const path = this.findField(st, name.s);
    if (!path) {
      const names = this.fieldNames(st);
      const close = near(name.s, names);
      return this.err(
        name,
        `\`${typeName(unqual(st))}\` não tem o campo \`${name.s}\`.${close ? ` Você quis dizer \`${close}\`?` : ` Campos: ${names.map((n) => `\`${n}\``).join(", ")}.`}`,
        `${nm(st)} has no member named '${name.s}'${close ? `; did you mean '${close}'?` : ""}`,
      );
    }
    let quals: CType = st;
    path.forEach((f, i) => {
      const t = withQuals(f.t, quals);
      base = { k: "member", a: base, f, arrow: arrow && i === 0, t, tok };
      quals = t;
    });
    return base;
  }

  // ---------- atribuição ----------

  modifiable(e: Expr, verb: "assignment" | "increment" | "decrement", tok: Tok) {
    if (e.t.k === "arr" && verb === "assignment")
      this.err(
        tok,
        `\`${show(e)}\` é um vetor, e vetor não recebe \`=\` depois de criado. Copie elemento por elemento, ou com \`memcpy\` ou \`strcpy\`.`,
        "assignment to expression with array type",
      );
    if (!this.isLvalue(e) || e.t.k === "func")
      this.err(
        tok,
        `O lado esquerdo precisa ser uma variável ou posição de memória, e \`${show(e)}\` é só um valor.`,
        verb === "assignment"
          ? "lvalue required as left operand of assignment"
          : `lvalue required as ${verb} operand`,
      );
    if (e.t.cq || (e.t.k === "struct" && hasConst(e.t))) {
      const [what, pt] =
        e.k === "var"
          ? [`variable '${show(e)}'`, `\`${show(e)}\` é \`const\``]
          : e.k === "member"
            ? [`member '${e.f.name}'`, `o campo \`${e.f.name}\` é \`const\` aqui`]
            : [`location '${show(e)}'`, `\`${show(e)}\` só pode ser lido (é \`const\`)`];
      this.err(
        tok,
        `${pt?.[0]?.toUpperCase()}${pt?.slice(1)}: não pode ser alterado depois de criado.`,
        `${verb} of read-only ${what}`,
      );
    }
  }

  isNull(e: Expr): boolean {
    if (e.k === "cast" && e.t.k === "ptr" && e.t.to.k === "void" && !e.t.to.cq)
      return this.isNull(e.a);
    if (e.k === "num" && e.t.k === "ptr" && e.t.to.k === "void") return e.v === 0;
    return isInt(e.t) && this.constInt(e) === 0;
  }

  /** Converte `e` para `to` como numa atribuição, com as recusas do gcc. */
  assignConv(e0: Expr, to: CType, ctx: AssignCtx, tok: Tok): Expr {
    const e = this.rval(e0);
    this.notVoid(e);
    const t = unqual(to);
    const f = unqual(e.t);
    if (isArith(t) && isArith(f)) return this.cast(e, t);
    if (t.k === "struct" && f.k === "struct" && t.def === f.def) return e;
    const T = nm(t);
    const F = nm(f);
    const from = `\`${typeName(f)}\``;
    const dest = `\`${typeName(t)}\``;
    const ctxPt =
      ctx.k === "arg"
        ? `O argumento ${ctx.n} de \`${ctx.fn}\``
        : ctx.k === "return"
          ? "O valor do `return`"
          : `O valor \`${show(e)}\``;
    const say = (rest: string) =>
      ctx.k === "arg"
        ? `passing argument ${ctx.n} of '${ctx.fn}' ${rest}`
        : ctx.k === "return"
          ? `returning ${F} from a function with return type ${T} ${rest}`
          : ctx.k === "init"
            ? `initialization of ${T} from ${rest.startsWith("from ") ? rest.slice(5) : `${F} ${rest}`}`
            : `assignment to ${T} from ${rest.startsWith("from ") ? rest.slice(5) : `${F} ${rest}`}`;
    if (t.k === "struct" || f.k === "struct")
      return this.err(
        tok,
        `${ctxPt} é ${from}, e aqui se espera ${dest}.`,
        ctx.k === "init"
          ? t.k === "struct"
            ? "invalid initializer"
            : `incompatible types when initializing type ${T} using type ${F}`
          : ctx.k === "arg"
            ? `incompatible type for argument ${ctx.n} of '${ctx.fn}'`
            : ctx.k === "return"
              ? `incompatible types when returning type ${F} but ${T} was expected`
              : `incompatible types when assigning to type ${T} from type ${F}`,
      );
    if (t.k === "ptr" && f.k === "ptr") {
      const [a, b] = [t.to, f.to];
      const lost = (["cq", "vq"] as const).filter((q) => b[q] && !a[q]);
      if (lost.length && !this.isNull(e)) {
        const q = lost[0] === "cq" ? "const" : "volatile";
        this.warn(
          tok,
          `${ctxPt} aponta para dado \`${q}\`, e ${dest} esquece disso. Declare o ponteiro também como \`${q}\`.`,
          `${ctx.k === "arg" ? `passing argument ${ctx.n} of '${ctx.fn}'` : ctx.k === "return" ? "return" : ctx.k === "init" ? "initialization" : "assignment"} discards '${q}' qualifier from pointer target type [-Wdiscarded-qualifiers]`,
        );
      }
      const [x, y] = [unqual(a), unqual(b)];
      if (x.k === "void" || y.k === "void" || compatible(x, y)) return this.cast(e, t);
      if (x.k === "int" && y.k === "int" && x.size === y.size) {
        this.warn(
          tok,
          `${ctxPt} é ${from} e o destino é ${dest}: mesma largura, sinal diferente.`,
          `pointer targets ${ctx.k === "arg" ? `in passing argument ${ctx.n} of '${ctx.fn}'` : `in ${ctx.k === "init" ? "initialization" : "assignment"} of ${T} from ${F}`} differ in signedness [-Wpointer-sign]`,
        );
        return this.cast(e, t);
      }
      return this.err(
        tok,
        `${ctxPt} é ${from}, e aqui se espera ${dest}. Um ponteiro lê a memória conforme o tipo dele, então os dois precisam combinar.`,
        `${say(`from incompatible pointer type${ctx.k === "arg" ? "" : ` ${F}`}`)} [-Wincompatible-pointer-types]`,
      );
    }
    if (t.k === "ptr" && f.k === "int") {
      if (this.isNull(e)) return this.cast(e, t);
      return this.err(
        tok,
        `${ctxPt} é um número (${from}), e aqui se espera um endereço (${dest}).${e.k === "var" || e.k === "member" ? ` Você quis dizer \`&${show(e)}\`?` : ""}`,
        `${say("makes pointer from integer without a cast")} [-Wint-conversion]`,
      );
    }
    if (t.k === "int" && f.k === "ptr") {
      if (t.bool) return this.cast(e, t);
      return this.err(
        tok,
        `${ctxPt} é um endereço (${from}), e aqui se espera um número (${dest}).${compatible(f, CHARP) && e.k === "decay" && t.size === 1 ? " Para um caractere só, use aspas simples: `'a'`." : e.k === "var" ? ` Para o valor apontado, use \`*${show(e)}\`.` : ""}`,
        `${say("makes integer from pointer without a cast")} [-Wint-conversion]`,
      );
    }
    return this.err(
      tok,
      `${ctxPt} é ${from}, e aqui se espera ${dest}.`,
      ctx.k === "arg"
        ? `incompatible type for argument ${ctx.n} of '${ctx.fn}'`
        : ctx.k === "init"
          ? `incompatible types when initializing type ${T} using type ${F}`
          : `incompatible types when assigning to type ${T} from type ${F}`,
    );
  }

  assign(a: Expr, b: Expr, tok: Tok): Expr {
    this.modifiable(a, "assignment", tok);
    return {
      k: "assign",
      a,
      b: this.assignConv(b, a.t, { k: "assign" }, tok),
      t: unqual(a.t),
      tok,
    };
  }

  opassign(op: string, a: Expr, b0: Expr, tok: Tok): Expr {
    const b = this.rval(b0);
    this.modifiable(a, "assignment", tok);
    this.notVoid(b);
    const t = unqual(a.t);
    if (t.k === "ptr" && isInt(b.t) && (op === "+" || op === "-"))
      return { k: "opassign", op, a, b: this.promote(b), ct: t, scale: this.step(t, tok), t, tok };
    const onlyInt = !"+-*/".includes(op);
    if (!isArith(t) || !isArith(b.t) || (onlyInt && !(isInt(t) && isInt(b.t))))
      return this.badOperands(op, a, b, tok);
    const sh = op === "<<" || op === ">>";
    const ct = sh ? promoted(t, INT) : this.common(t, b.t);
    return {
      k: "opassign",
      op,
      a,
      b: sh ? this.promote(b) : this.cast(b, ct),
      ct,
      scale: 0,
      t,
      tok,
    };
  }

  incdec(a: Expr, d: 1 | -1, post: boolean, tok: Tok): Expr {
    this.modifiable(a, d > 0 ? "increment" : "decrement", tok);
    const t = unqual(a.t);
    if (!isScalar(t))
      this.err(
        tok,
        `\`${d > 0 ? "++" : "--"}\` não se aplica a \`${typeName(t)}\`.`,
        `wrong type argument to ${d > 0 ? "increment" : "decrement"}`,
      );
    return { k: "incdec", a, d, post, scale: t.k === "ptr" ? this.step(t, tok) : 0, t, tok };
  }

  cond(c: Expr, a0: Expr, b0: Expr, tok: Tok): Expr {
    const a = this.rval(a0);
    const b = this.rval(b0);
    const mk = (x: Expr, y: Expr, t: CType): Expr => ({
      k: "cond",
      c: this.scalar(c),
      a: x,
      b: y,
      t,
      tok,
    });
    if (isArith(a.t) && isArith(b.t)) {
      const t = this.common(a.t, b.t);
      return mk(this.cast(a, t), this.cast(b, t), t);
    }
    if (a.t.k === "void" || b.t.k === "void") return mk(a, b, { k: "void" });
    if (a.t.k === "struct" && b.t.k === "struct" && a.t.def === b.t.def)
      return mk(a, b, unqual(a.t));
    if (a.t.k === "ptr" && this.isNull(b)) return mk(a, this.cast(b, a.t), unqual(a.t));
    if (b.t.k === "ptr" && this.isNull(a)) return mk(this.cast(a, b.t), b, unqual(b.t));
    if (a.t.k === "ptr" && b.t.k === "ptr") {
      if (b.t.to.k === "void") return mk(a, b, unqual(b.t));
      if (a.t.to.k === "void" || compatible(unqual(a.t.to), unqual(b.t.to)))
        return mk(a, b, unqual(a.t));
    }
    return this.err(
      tok,
      `Os dois lados do \`:\` precisam ter tipos que combinem, e aqui são \`${typeName(unqual(a.t))}\` e \`${typeName(unqual(b.t))}\`.`,
      a.t.k === "ptr" && b.t.k === "ptr"
        ? "pointer type mismatch in conditional expression [-Wincompatible-pointer-types]"
        : "type mismatch in conditional expression",
    );
  }

  // ---------- constantes ----------

  /** Valor conhecido na compilação (inteiro ou com vírgula), ou undefined. */
  constant(e: Expr): W | undefined {
    try {
      return this.fold0(e);
    } catch (x) {
      if (x instanceof Fault) return undefined;
      throw x;
    }
  }
  constInt(e: Expr): W | undefined {
    return isInt(e.t) ? this.constant(e) : undefined;
  }
  private fold0(e: Expr): W | undefined {
    const n = (x: Expr) => this.fold0(x) as number | undefined;
    const bin = (a: Expr, b: Expr, f: (x: number, y: number) => number) => {
      const x = n(a);
      const y = n(b);
      return x === undefined || y === undefined ? undefined : f(x, y);
    };
    switch (e.k) {
      case "num":
        return e.v;
      case "var":
        return (e.sym as VarSym).cv;
      case "bin":
        return bin(e.a, e.b, binary(e.op, e.t, e.tok));
      case "shift":
        return bin(e.a, e.b, shift(e.op as "<<", e.t as IntT, e.tok));
      case "cmp":
        return bin(e.a, e.b, compare(e.op));
      case "neg":
      case "not": {
        const a = n(e.a);
        return a === undefined ? a : (e.k === "neg" ? negate(e.t, e.tok) : bitNot(e.t))(a);
      }
      case "lnot": {
        const a = n(e.a);
        return a === undefined ? a : a ? 0 : 1;
      }
      case "and":
      case "or": {
        const a = n(e.a);
        if (a === undefined) return a;
        if (!!a === (e.k === "or")) return e.k === "or" ? 1 : 0;
        const b = n(e.b);
        return b === undefined ? b : b ? 1 : 0;
      }
      case "cond": {
        const c = n(e.c);
        return c === undefined ? c : n(c ? e.a : e.b);
      }
      case "cast": {
        if (cat(e.t) === "p" || e.t.k === "void") return undefined;
        const a = n(e.a);
        if (a === undefined) return a;
        const f = convert(e.a.t, e.t, e.tok);
        return f ? f(a) : a;
      }
      default:
        return undefined;
    }
  }

  /** Serve para iniciar uma variável estática (valor ou endereço conhecido na ligação)? */
  isStaticInit(e: Expr): boolean {
    if (this.constant(e) !== undefined) return true;
    switch (e.k) {
      case "fn":
        return true;
      case "var": {
        // Extensão do gcc: `static int b = A;` com `A` constante já iniciada.
        const first = e.sym.init?.items[0];
        return e.sym.ro && e.sym.st === "static" && !!first && this.isStaticInit(first.e);
      }
      case "decay":
      case "addr":
        return this.isStaticPlace(e.a);
      case "cast":
        return this.isStaticInit(e.a);
      case "padd":
        return this.isStaticInit(e.a) && this.constant(e.b) !== undefined;
      case "cond":
        return this.constant(e.c) !== undefined && this.isStaticInit(e.a) && this.isStaticInit(e.b);
      default:
        return false;
    }
  }
  private isStaticPlace(e: Expr): boolean {
    switch (e.k) {
      case "var":
        return e.sym.st === "static";
      case "lit":
        return e.sym.st === "static";
      case "member":
        return e.arrow ? this.isStaticInit(e.a) : this.isStaticPlace(e.a);
      case "index":
        return this.isStaticPlace(e.a) && this.constant(e.b) !== undefined;
      case "deref":
        return this.isStaticInit(e.a);
      default:
        return false;
    }
  }

  fnType(e: Expr): FuncT | undefined {
    const t = e.t.k === "ptr" ? e.t.to : e.t;
    return t.k === "func" ? t : undefined;
  }
}
