// Árvore já com tipos: o parser resolve nomes, conversões e tamanhos.
import type { W } from "./arith";
import type { Loc } from "./diagnostics";
import type { Tok } from "./lexer";
import type { Machine } from "./machine";
import type { CType, Field, FuncT, StructT } from "./types";

/** De onde o programa chamou a biblioteca, com o tipo de cada argumento. */
export interface CallSite {
  loc: Loc;
  types: CType[];
}
export interface Builtin {
  h: string[];
  /** Protótipo em C. */
  p: string;
  /** Argumentos já convertidos para o protótipo; texto chega como endereço. Devolve o número. */
  f: (m: Machine, a: number[], c: CallSite) => unknown;
  /** Ciclos gastos na placa. */
  cost?: number;
}

export interface Init {
  /** Zera o objeto antes (há lista entre chaves ou literal de texto). */
  zero: boolean;
  items: { off: number; t: CType; bit?: Field["bit"]; e: Expr }[];
}

export interface VarSym {
  k: "var";
  name: string;
  t: CType;
  st: "static" | "auto";
  /** Está na memória (endereço tomado, vetor, struct ou estático) ou só num espaço do quadro. */
  mem: boolean;
  /** Estático: endereço. Automático na memória: posição no quadro. */
  addr: number;
  slot: number;
  ro: boolean;
  init?: Init;
  defined: boolean;
  /** `extern` ou definição provisória. */
  extern: boolean;
  tok: Tok;
  used: boolean;
  /** VLA: expressão do tamanho. */
  vla?: Expr;
  /** Constante inteira conhecida (`const int LED = 13;`). */
  cv?: W;
  /** Literal de texto. */
  text?: Uint8Array;
}
export interface FnSym {
  k: "fn";
  name: string;
  t: FuncT;
  def?: FnDef;
  bi?: Builtin;
  addr: number;
  tok: Tok;
  usedAt?: Tok;
}
export interface TypeSym {
  k: "type";
  name: string;
  t: CType;
}
export interface ConstSym {
  k: "const";
  name: string;
  v: number;
  t: CType;
}
export type Sym = VarSym | FnSym | TypeSym | ConstSym;

export interface FnDef {
  sym: FnSym;
  params: VarSym[];
  locals: VarSym[];
  body: Stmt;
  labels: Map<string, Label>;
  end: Tok;
}
export interface Label {
  name: string;
  defined: boolean;
  tok: Tok;
  /** Preenchido pelo gerador. */
  pc: number;
}

type Node =
  | { k: "num"; v: W }
  | { k: "var"; sym: VarSym }
  | { k: "fn"; sym: FnSym }
  | { k: "neg" | "not" | "lnot"; a: Expr }
  | { k: "bin"; op: string; a: Expr; b: Expr }
  | { k: "shift"; op: string; a: Expr; b: Expr }
  | { k: "cmp"; op: string; a: Expr; b: Expr }
  | { k: "padd"; a: Expr; b: Expr; neg: boolean; scale: number }
  | { k: "pdiff"; a: Expr; b: Expr; scale: number }
  | { k: "and" | "or"; a: Expr; b: Expr }
  | { k: "cond"; c: Expr; a: Expr; b: Expr }
  | { k: "comma"; a: Expr; b: Expr }
  | { k: "assign"; a: Expr; b: Expr }
  /** `ct`: tipo em que a conta é feita. `scale` diferente de 0: ponteiro. */
  | { k: "opassign"; op: string; a: Expr; b: Expr; ct: CType; scale: number }
  | { k: "incdec"; a: Expr; d: 1 | -1; post: boolean; scale: number }
  | { k: "cast"; a: Expr }
  | { k: "addr"; a: Expr }
  | { k: "deref"; a: Expr }
  | { k: "index"; a: Expr; b: Expr }
  | { k: "member"; a: Expr; f: Field; arrow: boolean }
  | { k: "decay"; a: Expr }
  | { k: "call"; f: Expr; args: Expr[]; ft: FuncT }
  | { k: "bi"; name: string; bi: Builtin; args: Expr[] }
  | { k: "stmts"; body: Stmt[]; syms: VarSym[] }
  | { k: "lit"; sym: VarSym; init: Init }
  | { k: "vlasize"; sym: VarSym }
  | { k: "vaarg"; a: Expr }
  | { k: "trap"; message: string; original: string };
export type Expr = Node & { t: CType; tok: Tok /** `hasCall`, guardado. */; hc?: boolean };
export type ExprOf<K extends Node["k"]> = Expr & { k: K };

export type Stmt = { tok: Tok } & (
  | { k: "expr"; e: Expr }
  | { k: "decl"; sym: VarSym }
  | { k: "block"; body: Stmt[]; syms: VarSym[] }
  | { k: "if"; c: Expr; a: Stmt; b: Stmt | null }
  | { k: "loop"; c: Expr | null; post: Expr | null; body: Stmt; until: boolean }
  | { k: "switch"; e: Expr; body: Stmt; cases: Case[] }
  | { k: "case"; l: Case }
  | { k: "break" | "continue" | "empty" }
  | { k: "return"; e: Expr | null }
  | { k: "goto" | "label"; l: Label }
);
export interface Case {
  /** null: `default`. */
  v: W | null;
  /** Fim da faixa em `case 1 ... 5`. */
  hi?: W;
  pc: number;
}

/** Nome curto da expressão, para as mensagens. */
export function show(e: Expr): string {
  switch (e.k) {
    case "var":
    case "fn":
      if (e.k === "var" && e.sym.text)
        return JSON.stringify(new TextDecoder().decode(e.sym.text.slice(0, -1)));
      return e.sym.name;
    case "num":
      return String(e.v);
    case "decay":
    case "cast":
      return show(e.a);
    case "index":
      return `${show(e.a)}[${show(e.b)}]`;
    case "member":
      return `${show(e.a)}${e.arrow ? "->" : "."}${e.f.name}`;
    case "deref":
      return e.a.k === "padd" ? `${show(e.a.a)}[${show(e.a.b)}]` : `*${show(e.a)}`;
    case "addr":
      return `&${show(e.a)}`;
    case "padd":
      return `${show(e.a)} ${e.neg ? "-" : "+"} ${show(e.b)}`;
    case "bin":
    case "cmp":
    case "shift":
      return `${show(e.a)} ${e.op} ${show(e.b)}`;
    case "call":
      return `${show(e.f)}(${e.args.length ? "…" : ""})`;
    case "bi":
      return `${e.name}(${e.args.length ? "…" : ""})`;
    case "incdec":
      return e.post
        ? `${show(e.a)}${e.d > 0 ? "++" : "--"}`
        : `${e.d > 0 ? "++" : "--"}${show(e.a)}`;
    default:
      return "…";
  }
}

/** A struct (ou união) tem algum campo `const`? */
export const hasConst = (t: StructT): boolean =>
  (t.def.fields ?? []).some((f) => f.t.cq || (f.t.k === "struct" && hasConst(f.t)));
