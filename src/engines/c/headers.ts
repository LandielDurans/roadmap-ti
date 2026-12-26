// Cabeçalhos: o que cada `#include` traz (macros e tipos). As funções estão em libc.ts e
// arduino.ts, com o cabeçalho de cada uma; só ficam visíveis quando ele foi incluído, como no gcc.
import { arduinoMacros, fskMacros } from "./fsk32";
import {
  BOOL,
  CHAR,
  type CType,
  INT,
  type IntT,
  LLONG,
  longT,
  ptrdiffT,
  ptrTo,
  SCHAR,
  SHORT,
  type StructDef,
  sizeT,
  type Target,
  UCHAR,
  UINT,
  ULLONG,
  USHORT,
  ulongT,
} from "./types";

const FIXED = [8, 16, 32, 64];
const MAX: Record<number, [string, string]> = {
  8: ["127", "255"],
  16: ["32767", "65535"],
  32: ["2147483647", "4294967295U"],
  64: ["9223372036854775807", "18446744073709551615U"],
};
const LIMITS = `
#define CHAR_BIT 8
#define SCHAR_MIN (-128)
#define SCHAR_MAX 127
#define UCHAR_MAX 255
#define CHAR_MIN (-128)
#define CHAR_MAX 127
#define SHRT_MIN (-32768)
#define SHRT_MAX 32767
#define USHRT_MAX 65535
#define INT_MIN (-2147483647 - 1)
#define INT_MAX 2147483647
#define UINT_MAX 4294967295U
#define LLONG_MIN (-9223372036854775807LL - 1LL)
#define LLONG_MAX 9223372036854775807LL
#define ULLONG_MAX 18446744073709551615ULL
`;

function limits(tg: Target): string {
  const l = tg.long === 8 ? 64 : 32;
  const m = (MAX[l] as [string, string])[0];
  return `${LIMITS}#define LONG_MAX ${m}L
#define LONG_MIN (-${m}L - 1L)
#define ULONG_MAX ${l === 64 ? "18446744073709551615" : "4294967295"}UL
`;
}
function stdint(tg: Target): string {
  const w = tg.long === 8 ? "L" : "LL";
  let s = "";
  for (const n of FIXED) {
    const [m, u] = MAX[n] as [string, string];
    const suf = n === 64 ? w : "";
    for (const kind of ["", "_LEAST", ...(n === 8 ? ["_FAST"] : [])])
      s += `#define INT${kind}${n}_MAX ${m}${suf}
#define INT${kind}${n}_MIN (-${m}${suf} - 1${suf})
#define UINT${kind}${n}_MAX ${u}${suf}
`;
    s += `#define INT${n}_C(c) c${n === 64 ? `## ${w}` : ""}
#define UINT${n}_C(c) c${n === 64 ? `## U${w}` : n === 32 ? "## U" : ""}
`;
  }
  const p = tg.ptr === 8 ? 64 : 32;
  const ps = tg.ptr === 8 ? "L" : "";
  const [m, u] = MAX[p] as [string, string];
  return `${s}#define SIZE_MAX ${u}${ps}
#define UINTPTR_MAX ${u}${ps}
#define INTPTR_MAX ${m}${ps}
#define PTRDIFF_MAX ${m}${ps}
#define INTMAX_MAX ${(MAX[64] as [string, string])[0]}${w}
#define UINTMAX_MAX ${(MAX[64] as [string, string])[1]}${w}
`;
}
function inttypes(tg: Target): string {
  let s = stdint(tg);
  for (const n of FIXED) {
    const pre = { 8: "hh", 16: "h", 32: "", 64: tg.long === 8 ? "l" : "ll" }[n];
    for (const kind of ["", "LEAST"])
      for (const c of "diuxXo") s += `#define PRI${c}${kind}${n} "${pre}${c}"\n`;
    for (const c of "diuxo") s += `#define SCN${c}${n} "${pre}${c}"\n`;
  }
  const p = tg.ptr === 8 ? "l" : "";
  for (const c of "diuxX") s += `#define PRI${c}PTR "${p}${c}"\n#define PRI${c}MAX "ll${c}"\n`;
  return s;
}

const MACROS: Record<string, string | ((tg: Target) => string)> = {
  "stdio.h": "#define EOF (-1)\n#define BUFSIZ 8192\n#define NULL ((void *)0)\n",
  "stdlib.h":
    "#define NULL ((void *)0)\n#define EXIT_SUCCESS 0\n#define EXIT_FAILURE 1\n#define RAND_MAX 2147483647\n",
  "string.h": "#define NULL ((void *)0)\n",
  "strings.h": "",
  "stddef.h": "#define NULL ((void *)0)\n#define offsetof(t, m) __builtin_offsetof(t, m)\n",
  "stdbool.h": "#define bool _Bool\n#define true 1\n#define false 0\n",
  "stdint.h": stdint,
  "inttypes.h": inttypes,
  "limits.h": limits,
  "float.h": `#define FLT_EPSILON 1.19209290e-7F
#define DBL_EPSILON 2.2204460492503131e-16
#define FLT_MAX 3.40282347e+38F
#define FLT_MIN 1.17549435e-38F
#define DBL_MAX 1.7976931348623157e+308
#define DBL_MIN 2.2250738585072014e-308
#define FLT_DIG 6
#define DBL_DIG 15
#define FLT_MANT_DIG 24
#define DBL_MANT_DIG 53
#define FLT_RADIX 2
`,
  "assert.h": `#ifdef NDEBUG
#define assert(e) ((void)0)
#else
#define assert(e) ((e) ? (void)0 : __assert_fail(#e, __LINE__, __func__))
#endif
`,
  "ctype.h": "",
  "math.h": `#define M_PI 3.14159265358979323846
#define M_PI_2 1.57079632679489661923
#define M_PI_4 0.78539816339744830962
#define M_E 2.7182818284590452354
#define M_SQRT2 1.41421356237309504880
#define NAN __builtin_nanf("")
#define INFINITY __builtin_inff()
#define HUGE_VAL __builtin_inf()
`,
  "errno.h": "#define EDOM 33\n#define ERANGE 34\n#define EINVAL 22\n#define ENOMEM 12\n",
  "time.h": "#define NULL ((void *)0)\n#define CLOCKS_PER_SEC 1000000L\n",
  "stdarg.h": `#define va_start(ap, last) __builtin_va_start(ap)
#define va_arg(ap, t) __builtin_va_arg(ap, t)
#define va_end(ap) __builtin_va_end(ap)
#define va_copy(d, s) __builtin_va_copy(d, s)
`,
  // Em um núcleo só, cada operação cabe numa instrução da máquina simulada: basta a macro.
  "stdatomic.h": `#define ATOMIC_VAR_INIT(v) (v)
#define ATOMIC_FLAG_INIT 0
#define memory_order_relaxed 0
#define memory_order_consume 1
#define memory_order_acquire 2
#define memory_order_release 3
#define memory_order_acq_rel 4
#define memory_order_seq_cst 5
#define atomic_init(p, v) ((void)(*(p) = (v)))
#define atomic_load(p) (+*(p))
#define atomic_load_explicit(p, o) (+*(p))
#define atomic_store(p, v) ((void)(*(p) = (v)))
#define atomic_store_explicit(p, v, o) ((void)(*(p) = (v)))
#define atomic_fetch_add(p, v) ({ __typeof__(+*(p)) _o = *(p); *(p) = _o + (v); _o; })
#define atomic_fetch_sub(p, v) ({ __typeof__(+*(p)) _o = *(p); *(p) = _o - (v); _o; })
#define atomic_fetch_add_explicit(p, v, o) atomic_fetch_add(p, v)
#define atomic_fetch_sub_explicit(p, v, o) atomic_fetch_sub(p, v)
#define atomic_compare_exchange_strong(p, e, d) (*(p) == *(e) ? ((*(p) = (d)), 1) : ((*(e) = *(p)), 0))
#define atomic_compare_exchange_weak atomic_compare_exchange_strong
#define atomic_exchange(p, v) ({ __typeof__(+*(p)) _o = *(p); *(p) = (v); _o; })
#define atomic_exchange_explicit(p, v, o) atomic_exchange(p, v)
#define atomic_fetch_or(p, v) ({ __typeof__(+*(p)) _o = *(p); *(p) = _o | (v); _o; })
#define atomic_fetch_and(p, v) ({ __typeof__(+*(p)) _o = *(p); *(p) = _o & (v); _o; })
#define atomic_fetch_xor(p, v) ({ __typeof__(+*(p)) _o = *(p); *(p) = _o ^ (v); _o; })
#define atomic_flag_test_and_set(f) ({ int _o = *(f); *(f) = 1; _o; })
#define atomic_flag_clear(f) ((void)(*(f) = 0))
#define atomic_thread_fence(o) ((void)0)
#define atomic_signal_fence(o) ((void)0)
`,
  "stdalign.h": "#define alignas _Alignas\n#define alignof _Alignof\n",
  "stdnoreturn.h": "#define noreturn _Noreturn\n",
  "iso646.h":
    "#define and &&\n#define or ||\n#define not !\n#define xor ^\n#define bitand &\n#define bitor |\n#define compl ~\n#define and_eq &=\n#define or_eq |=\n#define xor_eq ^=\n#define not_eq !=\n",
  "Arduino.h": arduinoMacros,
  "fsk32.h": fskMacros,
};
export const headerMacros = (h: string, tg: Target): string => {
  const m = MACROS[h] ?? "";
  return typeof m === "string" ? m : m(tg);
};
/** Cabeçalhos que outros trazem junto. */
export const HEADER_USES: Record<string, string[]> = {
  "string.h": ["strings.h"],
  "inttypes.h": ["stdint.h"],
  "Arduino.h": ["stdint.h", "stdbool.h", "stdlib.h", "string.h", "math.h", "stddef.h", "stdio.h"],
  "fsk32.h": ["stdint.h", "stddef.h"],
};
export const HEADERS = Object.keys(MACROS);

/** FILE é opaco: só serve para `stdout`, `stderr` e `stdin`. */
export const FILE_DEF: StructDef = {
  tag: "_IO_FILE",
  union: false,
  fields: null,
  size: 1,
  align: 1,
  packed: false,
};

/** Tipo definido por um cabeçalho, com o cabeçalho que o traz. */
export function headerType(name: string, tg: Target): { t: CType; h: string[] } | undefined {
  const al = (t: CType): CType => ({ ...t, alias: name });
  const i64 = tg.long === 8 ? longT(tg) : LLONG;
  const u64 = tg.long === 8 ? ulongT(tg) : ULLONG;
  const std = ["stdint.h"];
  const m = /^(u?)int(?:_(?:least|fast))?(8|16|32|64)_t$/.exec(name);
  if (m) {
    const byBits: Record<string, [IntT, IntT]> = {
      "8": [SCHAR, UCHAR],
      "16": [SHORT, USHORT],
      "32": [INT, UINT],
      "64": [i64, u64],
    };
    let bits = m[2] as string;
    // No Linux de 64 bits e nos ARM, os "fast" de 16 e 32 têm a largura de um registrador.
    if (name.includes("fast") && bits !== "8" && bits !== "64") bits = String(tg.ptr * 8);
    return { t: al((byBits[bits] as [IntT, IntT])[m[1] ? 1 : 0]), h: std };
  }
  switch (name) {
    case "size_t":
      return {
        t: al(sizeT(tg)),
        h: ["stddef.h", "stdio.h", "stdlib.h", "string.h", "time.h", "stdint.h"],
      };
    case "ptrdiff_t":
      return { t: al(ptrdiffT(tg)), h: ["stddef.h"] };
    case "intptr_t":
      return { t: al(ptrdiffT(tg)), h: std };
    case "uintptr_t":
      return { t: al(sizeT(tg)), h: std };
    case "intmax_t":
      return { t: al(i64), h: std };
    case "uintmax_t":
      return { t: al(u64), h: std };
    case "FILE":
      return { t: { k: "struct", def: FILE_DEF, alias: "FILE" }, h: ["stdio.h"] };
    case "va_list":
      return { t: al(ptrTo(CHAR)), h: ["stdarg.h"] };
    case "time_t":
    case "clock_t":
      return { t: al(longT(tg)), h: ["time.h"] };
    case "byte":
      return { t: al(UCHAR), h: ["Arduino.h"] };
    case "word":
      return { t: al(USHORT), h: ["Arduino.h"] };
    case "boolean":
      return { t: al(BOOL), h: ["Arduino.h"] };
    case "atomic_int":
      return { t: INT, h: ["stdatomic.h"] };
    case "atomic_uint":
      return { t: UINT, h: ["stdatomic.h"] };
    case "atomic_bool":
    case "atomic_flag":
      return { t: BOOL, h: ["stdatomic.h"] };
    case "atomic_size_t":
      return { t: sizeT(tg), h: ["stdatomic.h"] };
    case "atomic_uint_fast8_t":
      return { t: UCHAR, h: ["stdatomic.h"] };
    default:
      return undefined;
  }
}

/** Existe no mundo real, mas não aqui. */
const NOT_HERE: [RegExp, string][] = [
  [
    /^(iostream|vector|string|array|map|algorithm|memory|functional|optional|span|c(stdio|stdlib|string|stdint|math|assert))$/,
    "é um cabeçalho de C++, e este exercício é em C",
  ],
  [
    /^(stm32|core_cm|cmsis|avr\/|util\/|msp430|nrf|pico\/|hardware\/|esp_|driver\/|soc\/|sdkconfig|main\.h|hal)/i,
    "é do pacote de um fabricante. A placa simulada tem o próprio mapa de registradores: use `#include <fsk32.h>`",
  ],
  [
    /^(freertos|task\.h|queue\.h|semphr|zephyr|cmsis_os|pthread|threads\.h)/i,
    "é de um sistema com tarefas ou threads, que este simulador não executa",
  ],
  [
    /^(wire|spi|servo|eeprom|liquidcrystal|wifi|softwareserial|dht|adafruit|onewire|pubsub|sd\.h)/i,
    "é uma biblioteca do Arduino que depende de um dispositivo que a placa simulada não tem",
  ],
  [
    /^(unistd|fcntl|sys\/|signal|setjmp|poll|netinet|arpa|linux\/|dirent|termios|windows|conio|locale|wchar|wctype|uchar|complex|fenv|tgmath|stdckdint|stdbit)/,
    "existe no computador, mas este simulador não tem essa parte da biblioteca",
  ],
];
export const notSimulatedHeader = (h: string) => NOT_HERE.find(([re]) => re.test(h))?.[1];
