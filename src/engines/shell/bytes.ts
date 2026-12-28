// Bytes, resumos (hash) e compressão. O conteúdo dos arquivos é texto JavaScript; byte que não
// forma UTF-8 válido vira um "surrogate" solto (U+DC80 a U+DCFF), como faz o Python.

const encoder = new TextEncoder();

/** Quantos bytes o texto ocupa em UTF-8. */
export function byteLen(s: string): number {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n++;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c < 0xdc00) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d < 0xe000) {
        n += 4;
        i++;
      } else n += 3;
    } else if (c >= 0xdc80 && c <= 0xdcff) n++;
    else n += 3;
  }
  return n;
}

export const isAscii = (s: string) => !/[\u0080-\uffff]/.test(s);

export function toBytes(s: string): Uint8Array {
  if (!/[\udc80-\udcff]/.test(s)) return encoder.encode(s);
  const out: number[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c >= 0xdc80 && c <= 0xdcff) out.push(c - 0xdc00);
    else if (c >= 0xd800 && c < 0xdc00) {
      out.push(...encoder.encode(s.slice(i, i + 2)));
      i++;
    } else out.push(...encoder.encode(s[i]));
  }
  return Uint8Array.from(out);
}

export function fromBytes(b: Uint8Array | readonly number[]): string {
  let out = "";
  const n = b.length;
  for (let i = 0; i < n; ) {
    const c = b[i] as number;
    if (c < 0x80) {
      out += String.fromCharCode(c);
      i++;
      continue;
    }
    const len =
      c >= 0xc2 && c < 0xe0 ? 2 : c >= 0xe0 && c < 0xf0 ? 3 : c >= 0xf0 && c < 0xf5 ? 4 : 0;
    let cp = len === 2 ? c & 0x1f : len === 3 ? c & 0x0f : c & 0x07;
    let ok = len > 0 && i + len <= n;
    for (let j = 1; ok && j < len; j++) {
      const d = b[i + j] as number;
      if ((d & 0xc0) !== 0x80) ok = false;
      cp = (cp << 6) | (d & 0x3f);
    }
    if (
      ok &&
      ((len === 3 && (cp < 0x800 || (cp >= 0xd800 && cp < 0xe000))) ||
        (len === 4 && (cp < 0x10000 || cp > 0x10ffff)))
    )
      ok = false;
    if (ok) {
      out += String.fromCodePoint(cp);
      i += len;
    } else {
      out += String.fromCharCode(0xdc00 + c);
      i++;
    }
  }
  return out;
}

/** Corta por bytes sem perder nada: a sobra de um caractere vira bytes soltos. */
export function byteSlice(s: string, from: number, to = Number.POSITIVE_INFINITY): string {
  if (isAscii(s)) return s.slice(Math.max(0, from), to);
  return fromBytes(toBytes(s).slice(Math.max(0, from), to));
}

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export const hexOf = hex;

const rotl = (x: number, n: number) => (x << n) | (x >>> (32 - n));
const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

function pad64(b: Uint8Array, bigEndian: boolean): DataView {
  const len = b.length;
  const total = (((len + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(total);
  buf.set(b);
  buf[len] = 0x80;
  const view = new DataView(buf.buffer);
  const hi = Math.floor(len / 0x20000000);
  const lo = (len << 3) >>> 0;
  view.setUint32(total - 8, bigEndian ? hi : lo, !bigEndian);
  view.setUint32(total - 4, bigEndian ? lo : hi, !bigEndian);
  return view;
}

const MD5_S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
const MD5_K = Array.from(
  { length: 64 },
  (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0,
);
function md5(b: Uint8Array): string {
  const v = pad64(b, false);
  let [a0, b0, c0, d0] = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let o = 0; o < v.byteLength; o += 64) {
    let [a, bb, c, d] = [a0, b0, c0, d0];
    for (let i = 0; i < 64; i++) {
      let f: number;
      let g: number;
      if (i < 16) [f, g] = [(bb & c) | (~bb & d), i];
      else if (i < 32) [f, g] = [(d & bb) | (~d & c), (5 * i + 1) % 16];
      else if (i < 48) [f, g] = [bb ^ c ^ d, (3 * i + 5) % 16];
      else [f, g] = [c ^ (bb | ~d), (7 * i) % 16];
      f = (f + a + (MD5_K[i] as number) + v.getInt32(o + g * 4, true)) | 0;
      a = d;
      d = c;
      c = bb;
      bb = (bb + rotl(f, MD5_S[(i >> 4) * 4 + (i % 4)] as number)) | 0;
    }
    a0 = (a0 + a) | 0;
    b0 = (b0 + bb) | 0;
    c0 = (c0 + c) | 0;
    d0 = (d0 + d) | 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  for (const [i, x] of [a0, b0, c0, d0].entries()) out.setInt32(i * 4, x, true);
  return hex(new Uint8Array(out.buffer));
}

function sha1(b: Uint8Array): string {
  const v = pad64(b, true);
  const h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476, 0xc3d2e1f0 | 0];
  const w = new Int32Array(80);
  for (let o = 0; o < v.byteLength; o += 64) {
    for (let i = 0; i < 80; i++)
      w[i] =
        i < 16
          ? v.getInt32(o + i * 4)
          : rotl(
              (w[i - 3] as number) ^
                (w[i - 8] as number) ^
                (w[i - 14] as number) ^
                (w[i - 16] as number),
              1,
            );
    let [a, bb, c, d, e] = h as [number, number, number, number, number];
    for (let i = 0; i < 80; i++) {
      const [f, k] =
        i < 20
          ? [(bb & c) | (~bb & d), 0x5a827999]
          : i < 40
            ? [bb ^ c ^ d, 0x6ed9eba1]
            : i < 60
              ? [(bb & c) | (bb & d) | (c & d), 0x8f1bbcdc]
              : [bb ^ c ^ d, 0xca62c1d6];
      const t = (rotl(a, 5) + f + e + k + (w[i] as number)) | 0;
      e = d;
      d = c;
      c = rotl(bb, 30);
      bb = a;
      a = t;
    }
    for (const [i, x] of [a, bb, c, d, e].entries()) h[i] = ((h[i] as number) + x) | 0;
  }
  const out = new DataView(new ArrayBuffer(20));
  for (const [i, x] of h.entries()) out.setInt32(i * 4, x);
  return hex(new Uint8Array(out.buffer));
}

/** Primeiros primos: as constantes do SHA-2 saem das raízes deles (FIPS 180-4). */
const PRIMES: number[] = [];
for (let n = 2; PRIMES.length < 80; n++) if (PRIMES.every((p) => n % p !== 0)) PRIMES.push(n);

/** Parte fracionária da raiz `root` de n, com `bits` bits, por busca binária exata. */
function rootBits(n: number, root: 2n | 3n, bits: bigint): bigint {
  const target = BigInt(n) << (bits * root);
  let lo = 0n;
  let hi = BigInt(n) << bits;
  while (lo < hi) {
    const mid = (lo + hi + 1n) >> 1n;
    if (mid ** root <= target) lo = mid;
    else hi = mid - 1n;
  }
  return lo & ((1n << bits) - 1n);
}
let k256: Int32Array | undefined;
function sha256bytes(b: Uint8Array): Uint8Array {
  k256 ??= Int32Array.from(PRIMES.slice(0, 64), (p) =>
    Number(BigInt.asIntN(32, rootBits(p, 3n, 32n))),
  );
  const v = pad64(b, true);
  const h = Int32Array.from(PRIMES.slice(0, 8), (p) =>
    Number(BigInt.asIntN(32, rootBits(p, 2n, 32n))),
  );
  const w = new Int32Array(64);
  for (let o = 0; o < v.byteLength; o += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = v.getInt32(o + i * 4);
      else {
        const x = w[i - 15] as number;
        const y = w[i - 2] as number;
        w[i] =
          ((w[i - 16] as number) +
            (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) +
            (w[i - 7] as number) +
            (rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10))) |
          0;
      }
    }
    const s = Array.from(h);
    for (let i = 0; i < 64; i++) {
      const [a, bb, c, d, e, f, g, hh] = s as [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      const t1 =
        (hh +
          (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) +
          ((e & f) ^ (~e & g)) +
          (k256[i] as number) +
          (w[i] as number)) |
        0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      s.splice(0, 8, (t1 + t2) | 0, a, bb, c, (d + t1) | 0, e, f, g);
    }
    for (let i = 0; i < 8; i++) h[i] = ((h[i] as number) + (s[i] as number)) | 0;
  }
  const out = new DataView(new ArrayBuffer(32));
  for (const [i, x] of h.entries()) out.setInt32(i * 4, x);
  return new Uint8Array(out.buffer);
}

export { sha256bytes };

const M64 = (1n << 64n) - 1n;
const rr64 = (x: bigint, n: bigint) => ((x >> n) | (x << (64n - n))) & M64;
function sha512(b: Uint8Array): string {
  const len = b.length;
  const total = ((len + 16) >> 7) * 128 + 128;
  const buf = new Uint8Array(total);
  buf.set(b);
  buf[len] = 0x80;
  const v = new DataView(buf.buffer);
  v.setBigUint64(total - 8, BigInt(len) * 8n);
  const k = PRIMES.map((p) => rootBits(p, 3n, 64n));
  const h = PRIMES.slice(0, 8).map((p) => rootBits(p, 2n, 64n));
  for (let o = 0; o < total; o += 128) {
    const w: bigint[] = [];
    for (let i = 0; i < 80; i++) {
      if (i < 16) w.push(v.getBigUint64(o + i * 8));
      else {
        const x = w[i - 15] as bigint;
        const y = w[i - 2] as bigint;
        w.push(
          ((w[i - 16] as bigint) +
            (rr64(x, 1n) ^ rr64(x, 8n) ^ (x >> 7n)) +
            (w[i - 7] as bigint) +
            (rr64(y, 19n) ^ rr64(y, 61n) ^ (y >> 6n))) &
            M64,
        );
      }
    }
    const s = [...h];
    for (let i = 0; i < 80; i++) {
      const [a, bb, c, d, e, f, g, hh] = s as [
        bigint,
        bigint,
        bigint,
        bigint,
        bigint,
        bigint,
        bigint,
        bigint,
      ];
      const t1 =
        hh +
        (rr64(e, 14n) ^ rr64(e, 18n) ^ rr64(e, 41n)) +
        ((e & f) ^ (~e & M64 & g)) +
        (k[i] as bigint) +
        (w[i] as bigint);
      const t2 = (rr64(a, 28n) ^ rr64(a, 34n) ^ rr64(a, 39n)) + ((a & bb) ^ (a & c) ^ (bb & c));
      s.splice(0, 8, (t1 + t2) & M64, a, bb, c, (d + t1) & M64, e, f, g);
    }
    for (let i = 0; i < 8; i++) h[i] = ((h[i] as bigint) + (s[i] as bigint)) & M64;
  }
  return h.map((x) => x.toString(16).padStart(16, "0")).join("");
}

export type HashName = "md5" | "sha1" | "sha256" | "sha512";
export function digest(algo: HashName, s: string): string {
  const b = toBytes(s);
  if (algo === "md5") return md5(b);
  if (algo === "sha1") return sha1(b);
  return algo === "sha256" ? hex(sha256bytes(b)) : sha512(b);
}

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export function base64(b: Uint8Array): string {
  let out = "";
  for (let i = 0; i < b.length; i += 3) {
    const n = ((b[i] as number) << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += (B64[n >> 18] ?? "") + (B64[(n >> 12) & 63] ?? "");
    out += i + 1 < b.length ? B64[(n >> 6) & 63] : "=";
    out += i + 2 < b.length ? B64[n & 63] : "=";
  }
  return out;
}
/** null se houver caractere inválido. */
export function unbase64(s: string): Uint8Array | null {
  const t = s.replace(/=+$/, "");
  if (/[^A-Za-z0-9+/]/.test(t) || t.length % 4 === 1) return null;
  const out: number[] = [];
  let acc = 0;
  let bits = 0;
  for (const ch of t) {
    acc = ((acc << 6) | B64.indexOf(ch)) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((acc >> bits) & 0xff);
    }
  }
  return Uint8Array.from(out);
}

let crcTable: Int32Array | undefined;
export function crc32(b: Uint8Array): number {
  crcTable ??= Int32Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    return c;
  });
  let c = -1;
  for (const x of b) c = (crcTable[(c ^ x) & 0xff] as number) ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

// ---------- DEFLATE (RFC 1951): grava com a tabela fixa, lê qualquer bloco ----------

const LEN_BASE = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131,
  163, 195, 227, 258,
];
const LEN_EXTRA = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
];
const DIST_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049,
  3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
const DIST_EXTRA = [
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
];

export function deflate(b: Uint8Array): Uint8Array {
  const out: number[] = [];
  let acc = 0;
  let bits = 0;
  const put = (v: number, n: number) => {
    acc |= v << bits;
    bits += n;
    while (bits >= 8) {
      out.push(acc & 0xff);
      acc >>>= 8;
      bits -= 8;
    }
  };
  const huff = (code: number, n: number) => {
    for (let i = n - 1; i >= 0; i--) put((code >> i) & 1, 1);
  };
  const sym = (s: number) => {
    if (s < 144) huff(0x30 + s, 8);
    else if (s < 256) huff(0x190 + s - 144, 9);
    else if (s < 280) huff(s - 256, 7);
    else huff(0xc0 + s - 280, 8);
  };
  const find = (table: number[], v: number) => {
    let i = table.length - 1;
    while ((table[i] as number) > v) i--;
    return i;
  };
  put(1, 1);
  put(1, 2);
  const seen = new Map<number, number>();
  for (let i = 0; i < b.length; ) {
    let len = 0;
    let dist = 0;
    if (i + 2 < b.length) {
      const key = ((b[i] as number) << 16) | ((b[i + 1] as number) << 8) | (b[i + 2] as number);
      const at = seen.get(key);
      seen.set(key, i);
      if (at !== undefined && i - at <= 32768) {
        while (len < 258 && i + len < b.length && b[at + len] === b[i + len]) len++;
        dist = i - at;
      }
    }
    if (len >= 3) {
      const l = find(LEN_BASE, len);
      sym(257 + l);
      put(len - (LEN_BASE[l] as number), LEN_EXTRA[l] as number);
      const d = find(DIST_BASE, dist);
      huff(d, 5);
      put(dist - (DIST_BASE[d] as number), DIST_EXTRA[d] as number);
      i += len;
    } else {
      sym(b[i] as number);
      i++;
    }
  }
  sym(256);
  if (bits > 0) out.push(acc & 0xff);
  return Uint8Array.from(out);
}

type Huff = Map<number, number>;
function table(lens: readonly number[]): Huff {
  const map: Huff = new Map();
  let code = 0;
  for (let n = 1; n <= 15; n++) {
    for (const [s, l] of lens.entries()) if (l === n) map.set((n << 16) | code++, s);
    code <<= 1;
  }
  return map;
}
export function inflate(b: Uint8Array, start = 0): { data: Uint8Array; end: number } {
  const out: number[] = [];
  let pos = start;
  let bit = 0;
  const get = (n: number) => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      if (pos >= b.length) throw new Error("unexpected end of file");
      v |= (((b[pos] as number) >> bit) & 1) << i;
      if (++bit === 8) {
        bit = 0;
        pos++;
      }
    }
    return v;
  };
  const read = (h: Huff) => {
    let code = 0;
    for (let n = 1; n <= 15; n++) {
      code = (code << 1) | get(1);
      const s = h.get((n << 16) | code);
      if (s !== undefined) return s;
    }
    throw new Error("invalid compressed data--format violated");
  };
  let last = 0;
  while (!last) {
    last = get(1);
    const type = get(2);
    if (type === 0) {
      if (bit) {
        bit = 0;
        pos++;
      }
      const len = (b[pos] ?? 0) | ((b[pos + 1] ?? 0) << 8);
      pos += 4;
      for (let i = 0; i < len; i++) out.push(b[pos++] ?? 0);
      continue;
    }
    if (type === 3) throw new Error("invalid compressed data--format violated");
    let lit: Huff;
    let dist: Huff;
    if (type === 1) {
      lit = table(
        Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)),
      );
      dist = table(Array(30).fill(5));
    } else {
      const [hl, hd, hc] = [get(5) + 257, get(5) + 1, get(4) + 4];
      const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
      const cl = Array<number>(19).fill(0);
      for (let i = 0; i < hc; i++) cl[order[i] as number] = get(3);
      const ch = table(cl);
      const lens: number[] = [];
      while (lens.length < hl + hd) {
        const s = read(ch);
        if (s < 16) lens.push(s);
        else if (s === 16) lens.push(...Array<number>(get(2) + 3).fill(lens[lens.length - 1] ?? 0));
        else lens.push(...Array<number>(s === 17 ? get(3) + 3 : get(7) + 11).fill(0));
      }
      lit = table(lens.slice(0, hl));
      dist = table(lens.slice(hl));
    }
    for (;;) {
      const s = read(lit);
      if (s === 256) break;
      if (s < 256) {
        out.push(s);
        continue;
      }
      const len = (LEN_BASE[s - 257] as number) + get(LEN_EXTRA[s - 257] as number);
      const d = read(dist);
      const back = (DIST_BASE[d] as number) + get(DIST_EXTRA[d] as number);
      for (let i = 0; i < len; i++) out.push(out[out.length - back] ?? 0);
    }
  }
  return { data: Uint8Array.from(out), end: bit ? pos + 1 : pos };
}

/** Gerador pseudoaleatório fixo por semente: a máquina é determinística. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Número estável a partir de um texto. */
export function seedOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
