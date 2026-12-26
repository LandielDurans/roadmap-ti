// Biblioteca padrão: o que os exercícios de C usam, com o comportamento da glibc.
import { norm, type W } from "./arith";
import type { Builtin, CallSite } from "./ast";
import { Fault, type Loc, Unsupported } from "./diagnostics";
import { type Arg, format, readFloat, readInt, type Source, scan } from "./format";
import type { Machine } from "./machine";
import { FILE_BASE } from "./parser";
import { INT } from "./types";

type F = Builtin["f"];
const LIB = new Map<string, Builtin>();
/** Nomes aceitos sem diferença de maiúscula não existem em C: a chave é exata. */
const add = (h: string, p: string, f: F, cost?: number) => {
  const name = /([\w.]+)\s*\(/.exec(p)?.[1] as string;
  LIB.set(name, { h: h ? h.split(" ") : [], p, f, cost });
};
export const libc = LIB;

/** Os argumentos variáveis de uma chamada, a partir do `from`. */
export const rest = (a: number[], c: CallSite, from: number) => {
  let i = from;
  return (): Arg | undefined => {
    const t = c.types[i];
    return t ? { v: a[i++] as number, t } : undefined;
  };
};
const fromList = (m: Machine, h: number, loc: Loc) => {
  const l = m.argList(h, loc);
  return (): Arg | undefined => {
    const t = l.types[l.i];
    if (!t) return undefined;
    m.mut++;
    return { v: l.args[l.i++] as number, t };
  };
};
const u8 = (v: number) => Number(v) & 255;
const len = (n: W) => Number(n);

// ---------- stdio ----------

const STDIO = "stdio.h Arduino.h";
function emit(m: Machine, stream: number, bytes: ArrayLike<number>, loc: Loc) {
  // Na placa, `printf` sai pelo console de depuração: 10 µs por caractere.
  if (m.bus) m.cyc += 160 * bytes.length;
  if (stream === FILE_BASE + 1) m.print(bytes);
  else if (stream === FILE_BASE + 2) {
    if (m.showErr) m.print(bytes);
  } else
    throw new Fault(
      "O fluxo de saída não é válido: aqui só existem `stdout` e `stderr`.",
      "SIGSEGV: invalid FILE pointer",
      loc,
    );
  return bytes.length;
}
/** Grava até `n` bytes, sempre com `\0` no fim; devolve o tamanho que o texto teria. */
function bounded(m: Machine, dst: number, n: number, bytes: number[], loc: Loc) {
  if (n > 0) m.poke(dst, [...bytes.slice(0, n - 1), 0], loc);
  return bytes.length;
}
const OUT = FILE_BASE + 1;
add(STDIO, "int printf(const char *fmt, ...)", (m, a, c) =>
  emit(m, OUT, format(m, a[0] as number, rest(a, c, 1), c.loc), c.loc),
);
add(STDIO, "int fprintf(FILE *f, const char *fmt, ...)", (m, a, c) =>
  emit(m, a[0] as number, format(m, a[1] as number, rest(a, c, 2), c.loc), c.loc),
);
add(STDIO, "int sprintf(char *s, const char *fmt, ...)", (m, a, c) => {
  const b = format(m, a[1] as number, rest(a, c, 2), c.loc);
  m.poke(a[0] as number, [...b, 0], c.loc);
  return b.length;
});
add(STDIO, "int snprintf(char *s, size_t n, const char *fmt, ...)", (m, a, c) =>
  bounded(
    m,
    a[0] as number,
    len(a[1] as number),
    format(m, a[2] as number, rest(a, c, 3), c.loc),
    c.loc,
  ),
);
add("stdio.h", "int vprintf(const char *fmt, char *ap)", (m, a, c) =>
  emit(m, OUT, format(m, a[0] as number, fromList(m, a[1] as number, c.loc), c.loc), c.loc),
);
add("stdio.h", "int vfprintf(FILE *f, const char *fmt, char *ap)", (m, a, c) =>
  emit(
    m,
    a[0] as number,
    format(m, a[1] as number, fromList(m, a[2] as number, c.loc), c.loc),
    c.loc,
  ),
);
add(STDIO, "int vsnprintf(char *s, size_t n, const char *fmt, char *ap)", (m, a, c) =>
  bounded(
    m,
    a[0] as number,
    len(a[1] as number),
    format(m, a[2] as number, fromList(m, a[3] as number, c.loc), c.loc),
    c.loc,
  ),
);
add("stdio.h", "int vsprintf(char *s, const char *fmt, char *ap)", (m, a, c) => {
  const b = format(m, a[1] as number, fromList(m, a[2] as number, c.loc), c.loc);
  m.poke(a[0] as number, [...b, 0], c.loc);
  return b.length;
});
add(STDIO, "int puts(const char *s)", (m, a, c) =>
  emit(m, OUT, [...m.cstr(a[0] as number, c.loc), 10], c.loc),
);
add(STDIO, "int putchar(int c)", (m, a, c) => {
  emit(m, OUT, [u8(a[0] as number)], c.loc);
  return u8(a[0] as number);
});
for (const n of ["fputc", "putc"])
  add("stdio.h", `int ${n}(int c, FILE *f)`, (m, a, c) => {
    emit(m, a[1] as number, [u8(a[0] as number)], c.loc);
    return u8(a[0] as number);
  });
add("stdio.h", "int fputs(const char *s, FILE *f)", (m, a, c) =>
  emit(m, a[1] as number, m.cstr(a[0] as number, c.loc).slice(), c.loc),
);
add("stdio.h", "size_t fwrite(const void *p, size_t size, size_t n, FILE *f)", (m, a, c) => {
  const total = len(a[1] as number) * len(a[2] as number);
  if (total) {
    const i = m.check(a[0] as number, total, false, c.loc);
    emit(m, a[3] as number, m.u8.slice(i, i + total), c.loc);
  }
  return a[2];
});
add("stdio.h", "int fflush(FILE *f)", () => 0);
add("stdio.h", "int setvbuf(FILE *f, char *b, int mode, size_t n)", () => 0);
add("stdio.h", "void setbuf(FILE *f, char *b)", () => {});
add("stdio.h", "void perror(const char *s)", (m, a, c) => {
  emit(
    m,
    FILE_BASE + 2,
    [...m.cstr(a[0] as number, c.loc), ...new TextEncoder().encode(": erro\n")],
    c.loc,
  );
});

const stdin = (m: Machine): Source => ({
  peek: () => m.stdin[m.stdinPos] ?? -1,
  next: () => {
    m.mut++;
    return m.stdin[m.stdinPos++] ?? -1;
  },
});
function needIn(f: number, loc: Loc) {
  if (f !== FILE_BASE)
    throw new Fault("Só dá para ler de `stdin` aqui.", "SIGSEGV: invalid FILE pointer", loc);
}
const getc: F = (m) => (m.stdinPos < m.stdin.length ? stdin(m).next() : -1);
add("stdio.h", "int getchar(void)", getc);
for (const n of ["fgetc", "getc"])
  add("stdio.h", `int ${n}(FILE *f)`, (m, a, c) => {
    needIn(a[0] as number, c.loc);
    return getc(m, a, c);
  });
add("stdio.h", "int feof(FILE *f)", (m) => (m.stdinPos >= m.stdin.length ? 1 : 0));
add("stdio.h", "int ferror(FILE *f)", () => 0);
add("stdio.h", "char *fgets(char *s, int n, FILE *f)", (m, a, c) => {
  needIn(a[2] as number, c.loc);
  const got: number[] = [];
  const src = stdin(m);
  while (got.length < (a[1] as number) - 1 && src.peek() >= 0) {
    const x = src.next();
    got.push(x);
    if (x === 10) break;
  }
  if (!got.length) return 0;
  m.poke(a[0] as number, [...got, 0], c.loc);
  return a[0];
});
add("stdio.h", "int scanf(const char *fmt, ...)", (m, a, c) =>
  scan(m, stdin(m), a[0] as number, rest(a, c, 1), c.loc),
);
const textSource = (m: Machine, addr: number, loc: Loc): Source & { pos: () => number } => {
  const b = m.cstr(addr, loc).slice();
  let i = 0;
  return { peek: () => b[i] ?? -1, next: () => b[i++] ?? -1, pos: () => Math.min(i, b.length) };
};
add(STDIO, "int sscanf(const char *s, const char *fmt, ...)", (m, a, c) =>
  scan(m, textSource(m, a[0] as number, c.loc), a[1] as number, rest(a, c, 2), c.loc),
);

// ---------- stdlib ----------

const STDLIB = "stdlib.h";
add(STDLIB, "void *malloc(size_t n)", (m, a, c) => m.malloc(len(a[0] as number), c.loc));
add(STDLIB, "void *calloc(size_t n, size_t size)", (m, a, c) =>
  m.malloc(len(a[0] as number) * len(a[1] as number), c.loc, true),
);
add(STDLIB, "void free(void *p)", (m, a, c) => {
  m.free(a[0] as number, c.loc);
});
add(STDLIB, "void *realloc(void *p, size_t n)", (m, a, c) => {
  const p = a[0] as number;
  const n = len(a[1] as number);
  if (p === 0) return m.malloc(n, c.loc);
  const old = m.blockSize(p);
  if (old === undefined) {
    m.free(p, c.loc);
    return 0;
  }
  if (n === 0) {
    m.free(p, c.loc);
    return 0;
  }
  const q = m.malloc(n, c.loc);
  if (!q) return 0;
  m.copy(q, p, Math.min(old, n), c.loc);
  m.free(p, c.loc);
  return q;
});
add(STDLIB, "void exit(int code)", (m, a) => {
  m.exit(a[0] as number);
});
add(STDLIB, "void abort(void)", (_m, _a, c) => {
  throw new Fault("O programa chamou `abort()` e parou aqui.", "Aborted (core dumped)", c.loc);
});
add(STDLIB, "int abs(int x)", (_m, a, c) => {
  if (a[0] === -2147483648)
    throw new Fault(
      "`abs(INT_MIN)` não cabe em `int`: é comportamento indefinido.",
      "runtime error: negation of -2147483648 cannot be represented in type 'int'",
      c.loc,
    );
  return Math.abs(a[0] as number);
});
const wabs: F = (_m, a) => {
  const x = a[0] as unknown as W;
  return (typeof x === "bigint" ? norm(x < 0n ? -x : x, true) : Math.abs(x)) as number;
};
add(STDLIB, "long labs(long x)", wabs);
add(STDLIB, "long long llabs(long long x)", wabs);
const readText = (m: Machine, a: number, loc: Loc, base: number): [bigint, number] => {
  const s = textSource(m, a, loc);
  const v = readInt(s, base);
  return [v ?? 0n, v === null ? 0 : s.pos()];
};
add(STDLIB, "int atoi(const char *s)", (m, a, c) =>
  Number(BigInt.asIntN(32, readText(m, a[0] as number, c.loc, 10)[0])),
);
add(
  STDLIB,
  "long atol(const char *s)",
  (m, a, c) =>
    norm(BigInt.asIntN(m.ptr * 8, readText(m, a[0] as number, c.loc, 10)[0]), true) as number,
);
add(
  STDLIB,
  "long long atoll(const char *s)",
  (m, a, c) => norm(BigInt.asIntN(64, readText(m, a[0] as number, c.loc, 10)[0]), true) as number,
);
add(
  STDLIB,
  "double atof(const char *s)",
  (m, a, c) => readFloat(textSource(m, a[0] as number, c.loc)) ?? 0,
);
const strto =
  (bits: (m: Machine) => number, sg: boolean): F =>
  (m, a, c) => {
    const [v, used] = readText(m, a[0] as number, c.loc, a[2] as number);
    if (a[1]) m.writer({ k: "ptr", to: INT }, c.loc)(a[1], (a[0] as number) + used);
    const n = BigInt(bits(m));
    const hi = sg ? (1n << (n - 1n)) - 1n : (1n << n) - 1n;
    const lo = sg ? -(1n << (n - 1n)) : -hi;
    if (v > hi || v < lo) {
      m.lib.errno = 34;
      m.mut++;
      return norm(sg && v < lo ? lo : hi, sg) as number;
    }
    return norm(sg ? v : BigInt.asUintN(Number(n), v), sg) as number;
  };
const word = (m: Machine) => m.ptr * 8;
add(STDLIB, "long strtol(const char *s, char **end, int base)", strto(word, true));
add(
  STDLIB,
  "long long strtoll(const char *s, char **end, int base)",
  strto(() => 64, true),
);
add(STDLIB, "unsigned long strtoul(const char *s, char **end, int base)", strto(word, false));
add(
  STDLIB,
  "unsigned long long strtoull(const char *s, char **end, int base)",
  strto(() => 64, false),
);
for (const [n, t] of [
  ["strtod", "double"],
  ["strtof", "float"],
] as const)
  add(STDLIB, `${t} ${n}(const char *s, char **end)`, (m, a, c) => {
    const s = textSource(m, a[0] as number, c.loc);
    const v = readFloat(s);
    if (a[1])
      m.writer({ k: "ptr", to: INT }, c.loc)(a[1], (a[0] as number) + (v === null ? 0 : s.pos()));
    return t === "float" ? Math.fround(v ?? 0) : (v ?? 0);
  });

/** Gerador da glibc (aditivo de grau 31): a mesma semente dá os mesmos números. */
function seed(m: Machine, s0: number) {
  let s = s0 >>> 0 || 1;
  const r = [s | 0];
  for (let i = 1; i < 31; i++) {
    const hi = Math.trunc((r[i - 1] as number) / 127773);
    const lo = (r[i - 1] as number) % 127773;
    s = 16807 * lo - 2836 * hi;
    if (s < 0) s += 2147483647;
    r.push(s);
  }
  const x = r.map((v) => v >>> 0);
  for (let i = 31; i < 34; i++) x.push(x[i - 31] as number);
  for (let i = 34; i < 344; i++) x.push(((x[i - 31] as number) + (x[i - 3] as number)) >>> 0);
  m.rand = x.slice(-31);
  m.mut++;
}
add(STDLIB, "void srand(unsigned s)", (m, a) => {
  seed(m, a[0] as number);
});
add(STDLIB, "int rand(void)", (m) => {
  if (!m.rand.length) seed(m, 1);
  const r = m.rand;
  const v = ((r[0] as number) + (r[28] as number)) >>> 0;
  r.shift();
  r.push(v);
  m.mut++;
  return v >>> 1;
});

add(
  STDLIB,
  "void qsort(void *v, size_t n, size_t size, int (*cmp)(const void *, const void *))",
  (m, a, c) => {
    const [v, n, size, cmp] = [
      a[0] as number,
      len(a[1] as number),
      len(a[2] as number),
      a[3] as number,
    ];
    if (n < 2) return;
    const i = m.check(v, n * size, false, c.loc, true);
    // Ordena uma lista de posições com o vetor parado e só depois move os bytes.
    let idx = Array.from({ length: n }, (_, k) => k);
    for (let w = 1; w < n; w *= 2) {
      const out: number[] = [];
      for (let lo = 0; lo < n; lo += 2 * w) {
        const mid = Math.min(lo + w, n);
        const hi = Math.min(lo + 2 * w, n);
        let x = lo;
        let y = mid;
        while (x < mid && y < hi) {
          const px = v + (idx[x] as number) * size;
          const py = v + (idx[y] as number) * size;
          out.push(((m.callAddr(cmp, [px, py], c.loc) ?? 0) <= 0 ? idx[x++] : idx[y++]) as number);
        }
        while (x < mid) out.push(idx[x++] as number);
        while (y < hi) out.push(idx[y++] as number);
      }
      idx = out;
    }
    const d = m.u8.slice(i, i + n * size);
    const s = m.sh.slice(i, i + n * size);
    idx.forEach((from, to) => {
      m.u8.set(d.subarray(from * size, (from + 1) * size), i + to * size);
      m.sh.set(s.subarray(from * size, (from + 1) * size), i + to * size);
    });
    m.mut++;
  },
);
add(
  STDLIB,
  "void *bsearch(const void *key, const void *v, size_t n, size_t size, int (*cmp)(const void *, const void *))",
  (m, a, c) => {
    let lo = 0;
    let hi = len(a[2] as number);
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      const p = (a[1] as number) + mid * len(a[3] as number);
      const r = m.callAddr(a[4] as number, [a[0] as number, p], c.loc) ?? 0;
      if (r === 0) return p;
      if (r < 0) hi = mid;
      else lo = mid + 1;
    }
    return 0;
  },
);

// ---------- string ----------

const STRING = "string.h";
const cmpBytes = (x: ArrayLike<number>, y: ArrayLike<number>, n: number) => {
  for (let i = 0; i < n; i++) {
    const p = x[i] ?? 0;
    const q = y[i] ?? 0;
    if (p !== q) return p - q;
    if (p === 0 && i >= x.length) return 0;
  }
  return 0;
};
const overlap = (d: number, s: number, n: number, name: string, loc: Loc) => {
  if (n > 0 && d < s + n && s < d + n)
    throw new Fault(
      `Origem e destino do \`${name}\` se sobrepõem, e isso é comportamento indefinido.${name === "memcpy" ? " Use `memmove`, que aceita sobreposição." : ""}`,
      `ERROR: AddressSanitizer: ${name}-param-overlap`,
      loc,
    );
};
add(STRING, "void *memcpy(void *d, const void *s, size_t n)", (m, a, c) => {
  const n = len(a[2] as number);
  overlap(a[0] as number, a[1] as number, n, "memcpy", c.loc);
  m.copy(a[0] as number, a[1] as number, n, c.loc);
  return a[0];
});
add(STRING, "void *memmove(void *d, const void *s, size_t n)", (m, a, c) => {
  m.copy(a[0] as number, a[1] as number, len(a[2] as number), c.loc);
  return a[0];
});
add(STRING, "void *memset(void *p, int v, size_t n)", (m, a, c) => {
  const n = len(a[2] as number);
  if (n) m.poke(a[0] as number, new Uint8Array(n).fill(u8(a[1] as number)), c.loc);
  return a[0];
});
add(STRING, "int memcmp(const void *a, const void *b, size_t n)", (m, a, c) => {
  const n = len(a[2] as number);
  if (!n) return 0;
  const at = [a[0] as number, a[1] as number].map((p) => {
    const i = m.check(p, n, false, c.loc, true);
    if (m.sh.subarray(i, i + n).includes(1))
      throw new Fault(
        "`memcmp` comparou bytes que nunca receberam valor. Numa `struct` podem ser os bytes de preenchimento entre os campos: compare campo a campo.",
        "memcmp on uninitialized bytes",
        c.loc,
      );
    return i;
  });
  return cmpBytes(
    m.u8.slice(at[0], (at[0] as number) + n),
    m.u8.slice(at[1], (at[1] as number) + n),
    n,
  );
});
add(STRING, "void *memchr(const void *p, int v, size_t n)", (m, a, c) => {
  for (let k = 0; k < len(a[2] as number); k++) {
    const p = (a[0] as number) + k;
    if (m.u8[m.check(p, 1, false, c.loc)] === u8(a[1] as number)) return p;
  }
  return 0;
});
add(
  `${STRING} Arduino.h`,
  "size_t strlen(const char *s)",
  (m, a, c) => m.cstr(a[0] as number, c.loc).length,
);
add(
  STRING,
  "size_t strnlen(const char *s, size_t n)",
  (m, a, c) => m.cstr(a[0] as number, c.loc, len(a[1] as number)).length,
);
const cpy =
  (name: string, cat: boolean): F =>
  (m, a, c) => {
    const s = m.cstr(a[1] as number, c.loc).slice();
    const d = (a[0] as number) + (cat ? m.cstr(a[0] as number, c.loc).length : 0);
    overlap(d, a[1] as number, s.length + 1, name, c.loc);
    m.poke(d, [...s, 0], c.loc);
    return a[0];
  };
add(STRING, "char *strcpy(char *d, const char *s)", cpy("strcpy", false));
add(STRING, "char *strcat(char *d, const char *s)", cpy("strcat", true));
add(STRING, "char *strncpy(char *d, const char *s, size_t n)", (m, a, c) => {
  const n = len(a[2] as number);
  const b = new Uint8Array(n);
  b.set(m.cstr(a[1] as number, c.loc, n));
  m.poke(a[0] as number, b, c.loc);
  return a[0];
});
add(STRING, "char *strncat(char *d, const char *s, size_t n)", (m, a, c) => {
  const s = m.cstr(a[1] as number, c.loc, len(a[2] as number)).slice();
  m.poke((a[0] as number) + m.cstr(a[0] as number, c.loc).length, [...s, 0], c.loc);
  return a[0];
});
// Estas devolvem o tamanho que o texto teria: é assim que se descobre o corte.
add(STRING, "size_t strlcpy(char *d, const char *s, size_t n)", (m, a, c) =>
  bounded(m, a[0] as number, len(a[2] as number), [...m.cstr(a[1] as number, c.loc)], c.loc),
);
add(STRING, "size_t strlcat(char *d, const char *s, size_t n)", (m, a, c) => {
  const n = len(a[2] as number);
  const s = [...m.cstr(a[1] as number, c.loc)];
  const had = m.cstr(a[0] as number, c.loc, n).length;
  return had >= n ? n + s.length : had + bounded(m, (a[0] as number) + had, n - had, s, c.loc);
});
const folded = (b: Uint8Array) => b.map((x) => (x >= 65 && x <= 90 ? x + 32 : x));
const CASE = "strings.h Arduino.h";
add(CASE, "int strcasecmp(const char *a, const char *b)", (m, a, c) => {
  const x = folded(m.cstr(a[0] as number, c.loc));
  const y = folded(m.cstr(a[1] as number, c.loc));
  return cmpBytes(x, y, Math.max(x.length, y.length) + 1);
});
add(CASE, "int strncasecmp(const char *a, const char *b, size_t n)", (m, a, c) => {
  const n = len(a[2] as number);
  const x = folded(m.cstr(a[0] as number, c.loc, n));
  return cmpBytes(x, folded(m.cstr(a[1] as number, c.loc, n)), n);
});
add("strings.h", "int ffs(int x)", (_m, a) => {
  const x = a[0] as number;
  return x ? 32 - Math.clz32(x & -x) : 0;
});
add(STRING, "int strcmp(const char *a, const char *b)", (m, a, c) => {
  const x = m.cstr(a[0] as number, c.loc).slice();
  const y = m.cstr(a[1] as number, c.loc);
  return Math.sign(cmpBytes(x, y, Math.max(x.length, y.length) + 1));
});
add(STRING, "int strncmp(const char *a, const char *b, size_t n)", (m, a, c) => {
  const n = len(a[2] as number);
  return Math.sign(
    cmpBytes(m.cstr(a[0] as number, c.loc, n).slice(), m.cstr(a[1] as number, c.loc, n), n),
  );
});
const chr =
  (last: boolean): F =>
  (m, a, c) => {
    const s = [...m.cstr(a[0] as number, c.loc), 0];
    const i = last ? s.lastIndexOf(u8(a[1] as number)) : s.indexOf(u8(a[1] as number));
    return i < 0 ? 0 : (a[0] as number) + i;
  };
add(STRING, "char *strchr(const char *s, int c)", chr(false));
add(STRING, "char *strrchr(const char *s, int c)", chr(true));
const find = (h: Uint8Array, n: Uint8Array) => {
  for (let i = 0; i + n.length <= h.length; i++) if (n.every((x, k) => h[i + k] === x)) return i;
  return -1;
};
add(STRING, "char *strstr(const char *h, const char *n)", (m, a, c) => {
  const i = find(m.cstr(a[0] as number, c.loc).slice(), m.cstr(a[1] as number, c.loc).slice());
  return i < 0 ? 0 : (a[0] as number) + i;
});
const spanOf =
  (stop: boolean): F =>
  (m, a, c) => {
    const s = m.cstr(a[0] as number, c.loc).slice();
    const set = m.cstr(a[1] as number, c.loc);
    const i = s.findIndex((x) => set.includes(x) === stop);
    return i < 0 ? s.length : i;
  };
add(STRING, "size_t strspn(const char *s, const char *set)", spanOf(false));
add(STRING, "size_t strcspn(const char *s, const char *set)", spanOf(true));
add(STRING, "char *strpbrk(const char *s, const char *set)", (m, a, c) => {
  const s = m.cstr(a[0] as number, c.loc).slice();
  const set = m.cstr(a[1] as number, c.loc);
  const i = s.findIndex((x) => set.includes(x));
  return i < 0 ? 0 : (a[0] as number) + i;
});
function tok(m: Machine, from: number, set: Uint8Array, loc: Loc): [number, number] {
  let p = from;
  while (p && set.includes(m.u8[m.check(p, 1, false, loc)] as number)) p++;
  if (!p || m.u8[m.check(p, 1, false, loc)] === 0) return [0, 0];
  const start = p;
  for (;;) {
    const x = m.u8[m.check(p, 1, false, loc)] as number;
    if (x === 0) return [start, p];
    if (set.includes(x)) {
      m.poke(p, [0], loc);
      return [start, p + 1];
    }
    p++;
  }
}
add(STRING, "char *strtok(char *s, const char *sep)", (m, a, c) => {
  const [t, next] = tok(
    m,
    a[0] || (m.lib.strtok ?? 0),
    m.cstr(a[1] as number, c.loc).slice(),
    c.loc,
  );
  m.lib.strtok = next;
  m.mut++;
  return t;
});
add(STRING, "char *strtok_r(char *s, const char *sep, char **save)", (m, a, c) => {
  const P = { k: "ptr", to: INT } as const;
  const from = a[0] || m.reader(P, c.loc)(a[2] as number);
  const [t, next] = tok(m, from, m.cstr(a[1] as number, c.loc).slice(), c.loc);
  m.writer(P, c.loc)(a[2] as number, next);
  return t;
});
add(STRING, "char *strdup(const char *s)", (m, a, c) => {
  const s = [...m.cstr(a[0] as number, c.loc), 0];
  const p = m.malloc(s.length, c.loc);
  m.poke(p, s, c.loc);
  return p;
});
add(STRING, "char *strerror(int e)", (_m, _a, c) => {
  throw new Unsupported("`strerror` não é simulado aqui.", c.loc);
});

// ---------- ctype ----------

const is = (name: string, f: (c: number) => boolean) =>
  add("ctype.h Arduino.h", `int ${name}(int c)`, (_m, a) => (f(a[0] as number) ? 1 : 0));
const up = (c: number) => c >= 65 && c <= 90;
const low = (c: number) => c >= 97 && c <= 122;
const dig = (c: number) => c >= 48 && c <= 57;
is("isupper", up);
is("islower", low);
is("isdigit", dig);
is("isalpha", (c) => up(c) || low(c));
is("isalnum", (c) => up(c) || low(c) || dig(c));
is("isxdigit", (c) => dig(c) || (c >= 65 && c <= 70) || (c >= 97 && c <= 102));
is("isspace", (c) => c === 32 || (c >= 9 && c <= 13));
is("isblank", (c) => c === 32 || c === 9);
is("isprint", (c) => c >= 32 && c < 127);
is("isgraph", (c) => c > 32 && c < 127);
is("iscntrl", (c) => (c >= 0 && c < 32) || c === 127);
is("ispunct", (c) => c > 32 && c < 127 && !up(c) && !low(c) && !dig(c));
add("ctype.h Arduino.h", "int toupper(int c)", (_m, a) =>
  low(a[0] as number) ? (a[0] as number) - 32 : a[0],
);
add("ctype.h Arduino.h", "int tolower(int c)", (_m, a) =>
  up(a[0] as number) ? (a[0] as number) + 32 : a[0],
);

// ---------- math ----------

const roundAway = (x: number) => {
  const t = Math.trunc(x);
  return Math.abs(x - t) >= 0.5 ? t + Math.sign(x) : t;
};
const roundEven = (x: number) => {
  const r = roundAway(x);
  return Math.abs(x - Math.trunc(x)) === 0.5 && r % 2 !== 0 ? r - Math.sign(x) : r;
};
/** Potência exata quando base e expoente são inteiros pequenos. */
const pow = (x: number, y: number) => {
  if (Number.isInteger(x) && Number.isInteger(y) && y >= 0 && y < 64) {
    const r = BigInt(x) ** BigInt(y);
    if (r < 2n ** 53n && r > -(2n ** 53n)) return Number(r);
  }
  return x === 1 || y === 0 ? 1 : x ** y;
};
const one: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  fabs: Math.abs,
  floor: Math.floor,
  ceil: Math.ceil,
  trunc: Math.trunc,
  round: roundAway,
  rint: roundEven,
  nearbyint: roundEven,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  exp: Math.exp,
  exp2: (x) => 2 ** x,
  log: Math.log,
  log2: Math.log2,
  log10: Math.log10,
  log1p: Math.log1p,
  expm1: Math.expm1,
  asinh: Math.asinh,
  acosh: Math.acosh,
  atanh: Math.atanh,
};
const two: Record<string, (x: number, y: number) => number> = {
  pow,
  fmod: (x, y) => x % y,
  atan2: Math.atan2,
  hypot: Math.hypot,
  fmin: (x, y) => (Number.isNaN(x) ? y : Number.isNaN(y) ? x : Math.min(x, y)),
  fmax: (x, y) => (Number.isNaN(x) ? y : Number.isNaN(y) ? x : Math.max(x, y)),
  fdim: (x, y) => (x > y ? x - y : 0),
  copysign: (x, y) => (y < 0 || Object.is(y, -0) ? -Math.abs(x) : Math.abs(x)),
};
for (const [n, f] of Object.entries(one)) {
  add("math.h", `double ${n}(double x)`, (_m, a) => f(a[0] as number), 60);
  add("math.h", `float ${n}f(float x)`, (_m, a) => Math.fround(f(a[0] as number)), 40);
}
for (const [n, f] of Object.entries(two)) {
  add(
    "math.h",
    `double ${n}(double x, double y)`,
    (_m, a) => f(a[0] as number, a[1] as number),
    80,
  );
  add(
    "math.h",
    `float ${n}f(float x, float y)`,
    (_m, a) => Math.fround(f(a[0] as number, a[1] as number)),
    50,
  );
}
for (const [n, f] of [
  ["lround", roundAway],
  ["lrint", roundEven],
] as const) {
  add("math.h", `long ${n}(double x)`, (_m, a) => f(a[0] as number) + 0);
  add("math.h", `long ${n}f(float x)`, (_m, a) => f(a[0] as number) + 0);
}
for (const [n, t, round] of [
  ["ldexp", "double", (x: number) => x],
  ["ldexpf", "float", Math.fround],
  ["scalbn", "double", (x: number) => x],
  ["scalbnf", "float", Math.fround],
] as const)
  add("math.h", `${t} ${n}(${t} x, int e)`, (_m, a) => {
    // Em dois passos, para `2 ** e` não estourar antes da multiplicação.
    const e = Math.max(-2200, Math.min(2200, a[1] as number));
    const h = Math.trunc(e / 2);
    return round((a[0] as number) * 2 ** h * 2 ** (e - h));
  });
add("math.h", "double frexp(double x, int *e)", (m, a, c) => {
  let x = a[0] as number;
  let e = 0;
  if (x && Number.isFinite(x)) {
    for (; Math.abs(x) >= 1; e++) x /= 2;
    for (; Math.abs(x) < 0.5; e--) x *= 2;
  }
  m.writer(INT, c.loc)(a[1] as number, e);
  return x;
});
add("math.h", "int isnan(double x)", (_m, a) => (Number.isNaN(a[0]) ? 1 : 0));
add("math.h", "int isinf(double x)", (_m, a) =>
  Math.abs(a[0] as number) === Number.POSITIVE_INFINITY ? 1 : 0,
);
add("math.h", "int isfinite(double x)", (_m, a) => (Number.isFinite(a[0]) ? 1 : 0));
add("math.h", "int signbit(double x)", (_m, a) =>
  (a[0] as number) < 0 || Object.is(a[0], -0) ? 1 : 0,
);
add("math.h", "double modf(double x, double *i)", (m, a, c) => {
  m.writer({ k: "float", size: 8 }, c.loc)(a[1] as number, Math.trunc(a[0] as number));
  return (a[0] as number) - Math.trunc(a[0] as number);
});

// ---------- outros ----------

add("assert.h", "void __assert_fail(const char *e, int line, const char *fn)", (m, a, c) => {
  const text = m.text(a[0] as number, c.loc);
  throw new Fault(
    `O \`assert\` falhou: \`${text}\` é falso neste ponto, e o programa para aqui de propósito.`,
    `main.c:${a[1]}: ${m.text(a[2] as number, c.loc)}: Assertion \`${text}' failed.`,
    c.loc,
  );
});
add("errno.h", "int *__errno_location(void)", (m, _a, c) => {
  if (!m.lib.errnoAt) {
    m.lib.errnoAt = m.hidden(4, c.loc);
    m.writer(INT, c.loc)(m.lib.errnoAt, m.lib.errno ?? 0);
  } else if (m.lib.errno) m.writer(INT, c.loc)(m.lib.errnoAt, m.lib.errno);
  m.lib.errno = 0;
  return m.lib.errnoAt;
});
add("time.h", "clock_t clock(void)", (m) => {
  m.until(m.cyc + 1);
  return Math.floor(m.cyc / 16);
});
add("time.h", "time_t time(time_t *t)", (m, a, c) => {
  const now = 1798761600 + Math.floor(m.cyc / 16e6);
  if (a[0])
    m.writer({ k: "int", size: m.ptr, sg: true, rank: 4, name: "long int" }, c.loc)(a[0], now);
  return now;
});
add("stdarg.h", "char *__builtin_va_start(void)", () => 0);
add("stdarg.h", "char *__builtin_va_copy(char *ap)", (m, a, c) =>
  m.copyArgs(a[0] as number, c.loc),
);
for (const [suf, t, bits] of [
  ["", "unsigned", 32],
  ["ll", "unsigned long long", 64],
] as const) {
  const text = (v: unknown) => BigInt.asUintN(bits, BigInt(v as number)).toString(2);
  add(
    "",
    `int __builtin_popcount${suf}(${t} x)`,
    (_m, a) => text(a[0]).replace(/0/g, "").length,
    2,
  );
  add(
    "",
    `int __builtin_parity${suf}(${t} x)`,
    (_m, a) => text(a[0]).replace(/0/g, "").length & 1,
    2,
  );
  for (const k of ["clz", "ctz"])
    add(
      "",
      `int __builtin_${k}${suf}(${t} x)`,
      (_m, a, c) => {
        if (!a[0])
          throw new Fault(
            `\`__builtin_${k}(0)\` é comportamento indefinido: confira se o valor não é zero antes.`,
            `runtime error: passing zero to ${k}(), which is not a valid argument`,
            c.loc,
          );
        const b = text(a[0]);
        return k === "clz" ? bits - b.length : b.length - 1 - b.lastIndexOf("1");
      },
      2,
    );
}
for (const [n, t] of [
  [16, "unsigned short"],
  [32, "unsigned"],
  [64, "unsigned long long"],
] as const)
  add(
    "",
    `${t} __builtin_bswap${n}(${t} x)`,
    (_m, a) => {
      let r = 0n;
      for (let v = BigInt(a[0] as number), i = 0; i < n; i += 8, v >>= 8n)
        r = (r << 8n) | (v & 255n);
      return norm(r, false);
    },
    2,
  );
add("", "long __builtin_expect(long x, long v)", (_m, a) => a[0], 0);
add("", "void __builtin_unreachable(void)", (_m, _a, c) => {
  throw new Fault(
    "O programa chegou num ponto marcado como impossível (`__builtin_unreachable`).",
    "runtime error: execution reached an unreachable program point",
    c.loc,
  );
});
/** Só nos testes: bytes de `malloc` que ainda não foram liberados. */
add("teste", "long heap_em_uso(void)", (m) => m.leaked().bytes);
