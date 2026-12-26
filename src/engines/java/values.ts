// Valores em execução. `int`, `short`, `byte`, `char`, `float` e `double` são number; `long` é
// number ou bigint na forma canônica (ver consts.ts); `boolean` é boolean; `null` é null.
import type { Long } from "./consts";
import { type ClassSym, core, type Type } from "./types";

export class Obj {
  /** Dado guardado por métodos nativos (texto de um StringBuilder, BigDecimal…). */
  x: unknown = undefined;
  hash = 0;
  constructor(
    readonly c: ClassSym,
    readonly f: Value[],
  ) {}
}
export class JStr {
  readonly c: ClassSym = core().String;
  h: number | undefined = undefined;
  constructor(readonly s: string) {}
}
export class Box {
  hash = 0;
  constructor(
    readonly c: ClassSym,
    readonly v: number | bigint | boolean,
  ) {}
}
export type Cells =
  Value[] | Int32Array | Float64Array | Uint16Array | Int8Array | Int16Array | Float32Array;
export class Arr {
  readonly c: ClassSym = core().Object;
  hash = 0;
  constructor(
    /** Tipo de cada posição, já sem genéricos. */
    readonly t: Type,
    readonly a: Cells,
  ) {}
}
export type Ref = Obj | JStr | Box | Arr;
export type Value = number | bigint | boolean | string | null | Ref;

const pool = new Map<string, JStr>();
/** Texto literal: o mesmo objeto para o mesmo conteúdo, como na JVM. */
export function intern(s: string): JStr {
  let r = pool.get(s);
  if (!r) {
    r = new JStr(s);
    pool.set(s, r);
  }
  return r;
}

let ints: Box[] = [];
let longs: Box[] = [];
let chars: Box[] = [];
let shorts: Box[] = [];
let bytes: Box[] = [];
let TRUE: Box;
let FALSE: Box;
export function initBoxes(): void {
  const c = core();
  const range = (k: ClassSym) => Array.from({ length: 256 }, (_, i) => new Box(k, i - 128));
  ints = range(c.Integer);
  longs = range(c.Long);
  shorts = range(c.Short);
  bytes = range(c.Byte);
  chars = Array.from({ length: 128 }, (_, i) => new Box(c.Character, i));
  TRUE = new Box(c.Boolean, true);
  FALSE = new Box(c.Boolean, false);
}
/** `valueOf` dos wrappers, com o cache de -128 a 127 que faz `==` "funcionar" às vezes. */
export function box(k: ClassSym, v: number | bigint | boolean): Box {
  const c = core();
  if (k === c.Integer)
    return (v as number) >= -128 && (v as number) <= 127
      ? (ints[(v as number) + 128] as Box)
      : new Box(k, v);
  if (k === c.Boolean) return v ? TRUE : FALSE;
  if (k === c.Character) return (v as number) < 128 ? (chars[v as number] as Box) : new Box(k, v);
  if (k === c.Long)
    return typeof v === "number" && v >= -128 && v <= 127 ? (longs[v + 128] as Box) : new Box(k, v);
  if (k === c.Short)
    return (v as number) >= -128 && (v as number) <= 127
      ? (shorts[(v as number) + 128] as Box)
      : new Box(k, v);
  if (k === c.Byte) return bytes[(v as number) + 128] as Box;
  return new Box(k, v);
}

export function newCells(t: Type, n: number): Cells {
  if (t.tag === "prim")
    switch (t.name) {
      case "int":
        return new Int32Array(n);
      case "double":
        return new Float64Array(n);
      case "char":
        return new Uint16Array(n);
      case "byte":
        return new Int8Array(n);
      case "short":
        return new Int16Array(n);
      case "float":
        return new Float32Array(n);
      case "boolean":
        return new Array<Value>(n).fill(false);
      default:
        return new Array<Value>(n).fill(0);
    }
  return new Array<Value>(n).fill(null);
}
export const defaultOf = (t: Type): Value =>
  t.tag !== "prim" ? null : t.name === "boolean" ? false : 0;

let hashSeed = 0x2a139a55;
/** Código de identidade: variado, mas igual a cada execução. */
export function identityHash(o: Obj | Arr | Box): number {
  if (o.hash === 0) {
    hashSeed = (Math.imul(hashSeed, 1103515245) + 12345) & 0x7fffffff;
    o.hash = hashSeed | 1;
  }
  return o.hash;
}
export const resetHash = (): void => {
  hashSeed = 0x2a139a55;
};
export function strHash(s: JStr): number {
  if (s.h !== undefined) return s.h;
  let h = 0;
  const t = s.s;
  for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) | 0;
  s.h = h;
  return h;
}
export const longHash = (v: Long): number => {
  const b = BigInt.asUintN(64, BigInt(v));
  return Number(BigInt.asIntN(32, b ^ (b >> 32n)));
};
const dv = new DataView(new ArrayBuffer(8));
export function doubleHash(d: number): number {
  dv.setFloat64(0, d);
  return dv.getInt32(0) ^ dv.getInt32(4);
}
export function doubleBits(d: number): bigint {
  dv.setFloat64(0, d);
  return dv.getBigInt64(0);
}
export function floatBits(d: number): number {
  dv.setFloat32(0, d);
  return dv.getInt32(0);
}
