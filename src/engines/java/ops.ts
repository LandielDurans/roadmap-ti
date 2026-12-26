// Instruções da máquina virtual de registradores. Cada instrução é [op, operandos…] num Int32Array;
// os operandos são posições no quadro do método, índices da tabela de constantes ou destinos.
import type { Expr } from "./ast";
import type { Source } from "./source";
import type { ClassSym, MethodSym, Type } from "./types";

export const OP = {
  MOV: 0,
  LDK: 1,
  LDI: 2,
  IADD: 3,
  ISUB: 4,
  IMUL: 5,
  IDIV: 6,
  IREM: 7,
  IAND: 8,
  IOR: 9,
  IXOR: 10,
  ISHL: 11,
  ISHR: 12,
  IUSHR: 13,
  INEG: 14,
  INOT: 15,
  IADDI: 16,
  LADD: 17,
  LSUB: 18,
  LMUL: 19,
  LDIV: 20,
  LREM: 21,
  LAND: 22,
  LOR: 23,
  LXOR: 24,
  LSHL: 25,
  LSHR: 26,
  LUSHR: 27,
  LNEG: 28,
  LNOT: 29,
  DADD: 30,
  DSUB: 31,
  DMUL: 32,
  DDIV: 33,
  DREM: 34,
  DNEG: 35,
  FADD: 36,
  FSUB: 37,
  FMUL: 38,
  FDIV: 39,
  FREM: 40,
  BAND: 41,
  BOR: 42,
  BXOR: 43,
  BNOT: 44,
  I2B: 45,
  I2S: 46,
  I2C: 47,
  L2I: 48,
  D2I: 49,
  D2L: 50,
  L2D: 51,
  D2F: 52,
  L2F: 53,
  LT: 54,
  LE: 55,
  GT: 56,
  GE: 57,
  EQ: 58,
  NE: 59,
  JMP: 60,
  LOOP: 61,
  JT: 62,
  JF: 63,
  JNULL: 64,
  JNNULL: 65,
  JLT: 66,
  JLE: 67,
  JGT: 68,
  JGE: 69,
  JEQ: 70,
  JNE: 71,
  JNLT: 72,
  JNLE: 73,
  JNGT: 74,
  JNGE: 75,
  JLTI: 76,
  JLEI: 77,
  JGTI: 78,
  JGEI: 79,
  JEQI: 80,
  JNEI: 81,
  GETF: 82,
  PUTF: 83,
  GETS: 84,
  PUTS: 85,
  ALOAD: 86,
  ASTORE: 87,
  ALEN: 88,
  NEW: 89,
  NEWARR: 90,
  MULTI: 91,
  CALLS: 92,
  CALLV: 93,
  CALLD: 94,
  RET: 95,
  RETV: 96,
  THROW: 97,
  CAST: 98,
  INSTOF: 99,
  BOX: 100,
  UNBOX: 101,
  CONCAT: 102,
  STR: 103,
  LAMBDA: 104,
  SWITCH: 105,
  NPE: 106,
  CLONE: 107,
  FAIL: 108,
  ASTORER: 109,
} as const;

export interface ExcEntry {
  from: number;
  to: number;
  handler: number;
  /** null captura tudo (finally). */
  type: ClassSym | null;
  dst: number;
}
export interface NpeInfo {
  act: string;
  e: Expr | null;
  /** Valor sem nome no código (por exemplo, o texto de um `switch`): número da local, ou -1. */
  slot: number;
}
export interface Code {
  /** Nome no stack trace. */
  name: string;
  cls: ClassSym;
  src: Source;
  code: Int32Array;
  k: unknown[];
  nregs: number;
  exc: ExcEntry[];
  /** Pares pc, linha, em ordem. */
  lines: number[];
  npe: Map<number, NpeInfo>;
  ics: number;
  ic: (ClassSym | null)[];
  icm: (MethodSym | null)[];
  m: MethodSym | null;
  native: ((...a: unknown[]) => unknown) | null;
  /** Aparece no stack trace? */
  hidden: boolean;
}
export interface LambdaProto {
  cls: ClassSym;
  ncaps: number;
}
export interface SwitchTable {
  kind: "int" | "string" | "enum";
  map: Map<number | string, number>;
  def: number;
}
export interface StaticRef {
  cls: ClassSym;
  idx: number;
}
