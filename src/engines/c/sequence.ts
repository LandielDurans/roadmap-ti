// Modificação sem ordem definida (`i = i++`, `f(i++, i)`): comportamento indefinido que o gcc aponta
// com -Wsequence-point. Só acusa variáveis simples, onde não há dúvida.
import type { Expr, VarSym } from "./ast";

interface Use {
  /** Lidas. */
  r: Set<VarSym>;
  /** Alteradas. */
  w: Set<VarSym>;
  /** Alteradas sem ponto de sequência entre a mudança e o valor da expressão. */
  p: Set<VarSym>;
}
const EMPTY: Use = { r: new Set(), w: new Set(), p: new Set() };
const or = <T>(a: Set<T>, b: Set<T>) => (b.size ? (a.size ? new Set([...a, ...b]) : b) : a);
const meet = (a: Set<VarSym>, b: Set<VarSym>) => [...a].find((x) => b.has(x));

/** Variável com uso conflitante, ou undefined. */
export function sequenceBug(e: Expr): VarSym | undefined {
  let bad: VarSym | undefined;
  const unseq = (a: Use, b: Use): Use => {
    bad ??= meet(a.w, b.w) ?? meet(a.w, b.r) ?? meet(a.r, b.w);
    return { r: or(a.r, b.r), w: or(a.w, b.w), p: or(a.p, b.p) };
  };
  const seq = (a: Use, b: Use, p: Set<VarSym>): Use => ({ r: or(a.r, b.r), w: or(a.w, b.w), p });
  /** Lugar de destino: avalia o endereço sem contar como leitura da variável. */
  const place = (x: Expr): { sym?: VarSym; u: Use } =>
    x.k === "var"
      ? { sym: x.sym, u: EMPTY }
      : { u: x.k === "member" && !x.arrow ? place(x.a).u : go(x) };
  const change = (target: Expr, rhs: Use): Use => {
    const { sym, u } = place(target);
    const both = unseq(u, rhs);
    if (!sym) return both;
    if (rhs.p.has(sym)) bad ??= sym;
    return { r: both.r, w: or(both.w, new Set([sym])), p: or(both.p, new Set([sym])) };
  };
  const go = (x: Expr): Use => {
    switch (x.k) {
      case "var":
        return x.t.k === "arr" || x.t.k === "struct" ? EMPTY : { ...EMPTY, r: new Set([x.sym]) };
      case "neg":
      case "not":
      case "lnot":
      case "cast":
      case "deref":
      case "vaarg":
        return go(x.a);
      case "decay":
      case "addr":
      case "member":
        return x.a.k === "var" ? EMPTY : go(x.a);
      case "bin":
      case "shift":
      case "cmp":
      case "padd":
      case "pdiff":
        return unseq(go(x.a), go(x.b));
      case "index":
        return unseq(x.a.k === "var" ? EMPTY : go(x.a), go(x.b));
      case "and":
      case "or":
      case "comma": {
        const a = go(x.a);
        const b = go(x.b);
        return seq(a, b, b.p);
      }
      case "cond": {
        const c = go(x.c);
        const a = go(x.a);
        const b = go(x.b);
        return { r: or(c.r, or(a.r, b.r)), w: or(c.w, or(a.w, b.w)), p: or(a.p, b.p) };
      }
      case "assign":
        return change(x.a, go(x.b));
      case "opassign":
        return change(x.a, go(x.b));
      case "incdec":
        return change(x.a, EMPTY);
      case "call":
      case "bi": {
        let u = x.k === "call" ? go(x.f) : EMPTY;
        for (const a of x.args) u = unseq(u, go(a));
        // A chamada em si é ponto de sequência: o que os argumentos mudaram já valeu.
        return { ...u, p: new Set() };
      }
      default:
        return EMPTY;
    }
  };
  go(e);
  return bad;
}
