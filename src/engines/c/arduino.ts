// Funções no estilo Arduino, por cima da mesma placa dos registradores.
import type { Builtin, CallSite } from "./ast";
import { type Board, CLOCK, IRQ_NUMBERS, MS } from "./board";
import { Fault, type Loc, Unsupported } from "./diagnostics";
import { floatText, format } from "./format";
import { libc, rest } from "./libc";
import type { Machine } from "./machine";

type F = (b: Board, a: number[], c: CallSite, m: Machine) => unknown;
export const arduinoLib = new Map<string, Builtin>();
const ARD = ["Arduino.h"];
const FSK = ["fsk32.h", "Arduino.h"];

const board = (m: Machine, loc: Loc): Board => {
  if (!m.bus) throw new Unsupported("Esta função precisa da placa simulada.", loc);
  return m.bus as Board;
};
const add = (h: string[], p: string, f: F, cost = 40, key?: string) => {
  const name = key ?? (/(\w+)\s*\(/.exec(p)?.[1] as string);
  arduinoLib.set(name, { h, p, cost, f: (m, a, c) => f(board(m, c.loc), a, c, m) });
};

/** Número do pino, ou a explicação de por que ele não existe. */
function pin(n: number, loc: Loc): number {
  if (n >= 0 && n < 48) return n;
  throw new Fault(
    `O pino ${n} não existe na placa, que tem os pinos 0 a 47.`,
    `invalid pin ${n}`,
    loc,
  );
}
const GPIO = 0x48000000;
const port = (p: number) => GPIO + (p >> 4) * 0x400;

add(ARD, "void pinMode(int pin, int mode)", (b, a, c) => {
  const p = pin(a[0] as number, c.loc);
  const mode = a[1] as number;
  if (mode > 3 || mode < 0)
    throw new Fault(
      "O modo do pino é `INPUT`, `OUTPUT` ou `INPUT_PULLUP`.",
      "invalid pin mode",
      c.loc,
    );
  b.r.pwm.delete(p);
  const two = (reg: number, v: number) => {
    const at = port(p) + reg;
    const sh = (p & 15) * 2;
    b.write(at, 4, ((b.read(at, 4, c.loc) & ~(3 << sh)) | (v << sh)) >>> 0, c.loc);
  };
  two(0x0c, mode === 2 ? 1 : mode === 3 ? 2 : 0);
  two(0, mode === 1 ? 1 : 0);
});
const writePin = (b: Board, p: number, v: unknown, loc: Loc) => {
  b.r.pwm.delete(p);
  if (b.mode(p) !== 1) b.noteInput(p, loc);
  b.write(port(p) + 0x18, 4, (1 << ((p & 15) + (v ? 0 : 16))) >>> 0, loc);
};
add(ARD, "void digitalWrite(int pin, int v)", (b, a, c) =>
  writePin(b, pin(a[0] as number, c.loc), a[1], c.loc),
);
const readPin = (b: Board, p: number, loc: Loc) => (b.read(port(p) + 0x10, 4, loc) >> (p & 15)) & 1;
add(ARD, "int digitalRead(int pin)", (b, a, c) => readPin(b, pin(a[0] as number, c.loc), c.loc));

add(
  ARD,
  "int analogRead(int pin)",
  (b, a, c, m) => {
    const n = a[0] as number;
    const ch = n >= 16 && n < 24 ? n - 16 : n;
    if (ch < 0 || ch > 7)
      throw new Fault(
        `O pino ${n} não tem conversor analógico. As entradas analógicas são \`A0\` a \`A7\`.`,
        `invalid analog pin ${n}`,
        c.loc,
      );
    b.sync();
    // O valor muda com o tempo: um laço que só lê o sensor não está parado.
    m.until(m.cyc + MS / 10);
    return b.sample(ch, b.adcBits);
  },
  160,
);
add(ARD, "void analogReadResolution(int bits)", (b, a, c) => {
  const n = a[0] as number;
  if (n < 1 || n > 12)
    throw new Fault("O conversor da placa tem no máximo 12 bits.", "invalid ADC resolution", c.loc);
  b.adcBits = n;
});
/** `analogWrite` e `tone` já ligam o pino como saída. */
const asOutput = (b: Board, p: number, loc: Loc) => {
  const sh = (p & 15) * 2;
  b.write(port(p), 4, ((b.read(port(p), 4, loc) & ~(3 << sh)) | (1 << sh)) >>> 0, loc);
};
add(ARD, "void analogWrite(int pin, int v)", (b, a, c, m) => {
  const p = pin(a[0] as number, c.loc);
  const v = a[1] as number;
  if (v < 0 || v > 255)
    throw new Fault(
      `\`analogWrite\` aceita de 0 a 255, e recebeu ${v}. Converta antes, por exemplo com \`map\`.`,
      `analogWrite value ${v} out of range`,
      c.loc,
    );
  asOutput(b, p, c.loc);
  const period = CLOCK / 500;
  const old = b.r.pwm.get(p);
  const t0 = old ? old.t0 : m.cyc;
  if (v === 0 || v === 255) writePin(b, p, v, c.loc);
  else {
    b.r.pwm.set(p, {
      t0,
      high: Math.round((period * v) / 255),
      period,
      stop: Number.POSITIVE_INFINITY,
    });
    b.poke(p);
  }
});

add(ARD, "void tone(int pin, unsigned freq, ...)", (b, a, c, m) => {
  const p = pin(a[0] as number, c.loc);
  const f = a[1] as number;
  if (f < 31 || f > 65535)
    throw new Fault("`tone` toca de 31 a 65535 Hz.", `tone frequency ${f} out of range`, c.loc);
  asOutput(b, p, c.loc);
  const period = Math.round(CLOCK / f);
  const stop = a[2] ? m.cyc + a[2] * MS : Number.POSITIVE_INFINITY;
  b.r.pwm.set(p, { t0: m.cyc, high: period >> 1, period, stop });
  b.poke(p);
});
add(ARD, "void noTone(int pin)", (b, a, c) => writePin(b, pin(a[0] as number, c.loc), 0, c.loc));

// ---------- tempo ----------

const ms = (v: number) => v * MS;
add(ARD, "void delay(unsigned long ms)", (b, a, c) => {
  if (b.inIrq)
    throw new Fault(
      "`delay` dentro de uma interrupção trava a placa: o relógio que ele usa também é uma interrupção, e ela não roda enquanto esta não terminar. Marque uma variável `volatile` aqui e espere no `loop`.",
      "delay() called from ISR",
      c.loc,
    );
  if (a[0]) b.advance(b.m.cyc + ms(a[0]));
});
add(
  ARD,
  "void delayMicroseconds(unsigned us)",
  (b, a) => {
    if (a[0]) b.advance(b.m.cyc + a[0] * (MS / 1000));
  },
  8,
);
const clock =
  (step: number): F =>
  (_b, _a, _c, m) => {
    const n = Math.floor(m.cyc / step);
    m.until((n + 1) * step);
    return n >>> 0;
  };
add(ARD, "unsigned long millis(void)", clock(MS), 16);
add(ARD, "unsigned long micros(void)", clock(MS / 1000), 16);
add(ARD, "void yield(void)", () => {});
add(ARD, "unsigned long pulseIn(int pin, int v, ...)", (b, a, c, m) => {
  const p = pin(a[0] as number, c.loc);
  const want = a[1] ? 1 : 0;
  const stop = m.cyc + (a[2] ?? 1e6) * (MS / 1000);
  const wait = (v: number) => {
    while (readPin(b, p, c.loc) !== v) {
      if (m.cyc >= stop) return false;
      b.advance(Math.min(Math.max(b.next(), m.cyc + 1), stop));
    }
    return true;
  };
  if (!wait(1 - want) || !wait(want)) return 0;
  const from = m.cyc;
  return wait(1 - want) ? Math.round((m.cyc - from) / (MS / 1000)) : 0;
});

// ---------- interrupções ----------

add(ARD, "int digitalPinToInterrupt(int pin)", (_b, a) => a[0]);
add(ARD, "void attachInterrupt(int irq, void (*f)(void), int mode)", (b, a, c) => {
  const p = pin(a[0] as number, c.loc);
  const edges = a[2] as number;
  if (edges < 1 || edges > 3)
    throw new Unsupported(
      "A placa simulada atende interrupção em `RISING`, `FALLING` ou `CHANGE`, não por nível.",
      c.loc,
    );
  if (!a[1]) throw new Fault("A função da interrupção é um ponteiro nulo.", "null ISR", c.loc);
  b.r.hooks.set(p, { fn: a[1], edges });
});
add(ARD, "void detachInterrupt(int irq)", (b, a) => {
  b.r.hooks.delete(a[0] as number);
  b.r.pendingHooks.delete(a[0] as number);
});
const mask =
  (on: boolean): F =>
  (b, _a, _c, m) => {
    b.r.masked = on;
    m.horizon = 0;
  };
add(ARD, "void noInterrupts(void)", mask(true), 2);
add(ARD, "void interrupts(void)", mask(false), 2);
add(FSK, "void __disable_irq(void)", mask(true), 2);
add(FSK, "void __enable_irq(void)", mask(false), 2);
add(FSK, "unsigned long __get_PRIMASK(void)", (b) => (b.r.masked ? 1 : 0), 2);
add(
  FSK,
  "void __set_PRIMASK(unsigned long v)",
  (b, a, c, m) => mask(!!((a[0] as number) & 1))(b, a, c, m),
  2,
);
add(FSK, "void __NOP(void)", () => {}, 1);
add(FSK, "void __DSB(void)", () => {}, 4);
add(FSK, "void __ISB(void)", () => {}, 4);
add(FSK, "void __DMB(void)", () => {}, 4);
const sleep: F = (b, _a, _c, m) => {
  const n = b.irqs;
  // Dorme até uma interrupção rodar. Se nenhuma vier, a simulação termina aqui.
  do b.advance(Math.min(Math.max(b.next(), m.cyc + 1), b.end));
  while (b.irqs === n && !(b.r.masked && b.wants()));
};
add(FSK, "void __WFI(void)", sleep, 2);
add(FSK, "void __WFE(void)", sleep, 2);
const irqName = (n: number) => Object.entries(IRQ_NUMBERS).some(([, v]) => v === n);
const irqs = (name: string, extra: string, f: (b: Board, n: number, a: number[]) => unknown) =>
  add(FSK, `void ${name}(int irq${extra})`, (b, a, c, m) => {
    const n = a[0] as number;
    if (!irqName(n) && n !== -1)
      throw new Fault(
        `A interrupção ${n} não existe na placa. Use um nome \`…_IRQn\` do manual.`,
        `invalid IRQn ${n}`,
        c.loc,
      );
    f(b, n, a);
    m.horizon = 0;
  });
irqs("NVIC_EnableIRQ", "", (b, n) => b.r.enabled.add(n));
irqs("NVIC_DisableIRQ", "", (b, n) => b.r.enabled.delete(n));
irqs("NVIC_SetPriority", ", unsigned long p", (b, n, a) => b.r.prio.set(n, (a[1] as number) & 15));
irqs("NVIC_ClearPendingIRQ", "", () => {});
add(FSK, "unsigned long SysTick_Config(unsigned long ticks)", (b, a, c) =>
  b.sysTick(a[0] as number, c.loc),
);
add(FSK, "void NVIC_SystemReset(void)", (b) => b.restart());

// ---------- contas ----------

add(ARD, "long map(long x, long a, long b, long c, long d)", (_b, a, c) => {
  const [x, lo, hi, to, end] = a as [number, number, number, number, number];
  if (hi === lo)
    throw new Fault(
      "`map` com começo e fim iguais divide por zero.",
      "division by zero in map()",
      c.loc,
    );
  const v = (x - lo) * (end - to);
  if (v > 2147483647 || v < -2147483648)
    throw new Fault(
      `A conta dentro do \`map\` passa do limite de \`long\` (32 bits nesta placa): (${x} - ${lo}) * (${end} - ${to}).`,
      "signed integer overflow in map()",
      c.loc,
    );
  return Math.trunc(v / (hi - lo)) + to;
});
add(ARD, "void randomSeed(unsigned long s)", (_b, a, _c, m) => {
  m.lib.seed = (a[0] as number) >>> 0 || 1;
  m.mut++;
});
add(ARD, "long random(long a, ...)", (_b, a, c, m) => {
  // `random(max)` ou `random(min, max)`: o fim não entra.
  const [lo, hi] = c.types.length > 1 ? [a[0] as number, a[1] as number] : [0, a[0] as number];
  // Lehmer com 16807, o mesmo do avr-libc.
  m.lib.seed = Number((BigInt(m.lib.seed ?? 1) * 16807n) % 2147483647n);
  m.mut++;
  return hi > lo ? lo + (m.lib.seed % (hi - lo)) : lo;
});
add(ARD, "void shiftOut(int data, int clk, int order, int v)", (b, a, c) => {
  const [d, k, order, v] = a as [number, number, number, number];
  for (let i = 0; i < 8; i++) {
    writePin(b, pin(d, c.loc), (v >> (order ? 7 - i : i)) & 1, c.loc);
    writePin(b, pin(k, c.loc), 1, c.loc);
    b.advance(b.m.cyc + 32);
    writePin(b, k, 0, c.loc);
    b.advance(b.m.cyc + 32);
  }
});
add(ARD, "int shiftIn(int data, int clk, int order)", (b, a, c) => {
  const [d, k, order] = a as [number, number, number];
  let v = 0;
  for (let i = 0; i < 8; i++) {
    writePin(b, pin(k, c.loc), 1, c.loc);
    b.advance(b.m.cyc + 32);
    v |= readPin(b, pin(d, c.loc), c.loc) << (order ? 7 - i : i);
    writePin(b, k, 0, c.loc);
    b.advance(b.m.cyc + 32);
  }
  return v;
});

// ---------- Serial ----------

const enc = new TextEncoder();
const out = (b: Board, c: CallSite, bytes: ArrayLike<number>) => {
  if (!b.serialOpen)
    throw new Fault(
      "A porta serial ainda não foi aberta, e nada sairia por ela. Chame `Serial.begin(9600);` no `setup` antes de escrever.",
      "Serial used before Serial.begin()",
      c.loc,
    );
  b.serialOut(bytes);
  return bytes.length;
};
const serial = (name: string, sig: string, f: F) => add(ARD, sig, f, 40, `Serial.${name}`);

/** Texto de um valor no `Serial.print`, conforme o tipo e a base. */
function shown(m: Machine, a: number[], c: CallSite): number[] {
  const t = c.types[0];
  const v = a[0] as number;
  const extra = c.types.length > 1 ? (a[1] as number) : undefined;
  if (!t) return [];
  if (t.k === "float") {
    if (Number.isNaN(v)) return [...enc.encode("nan")];
    if (!Number.isFinite(v)) return [...enc.encode(v < 0 ? "-inf" : "inf")];
    return [...enc.encode((v < 0 ? "-" : "") + floatText(Math.abs(v), "f", extra ?? 2))];
  }
  if (t.k === "ptr") {
    if (t.to.k === "int" && t.to.size === 1) return [...m.cstr(v, c.loc)];
    throw new Fault(
      "`Serial.print` não mostra ponteiros. Para o valor apontado use `*`; para um texto, passe um `char *`.",
      "no matching function for call to 'print(int*)'",
      c.loc,
    );
  }
  if (t.k === "int") {
    // `char` sai como letra; `uint8_t` e os outros, como número.
    if (t.size === 1 && t.name === "char" && extra === undefined) return [v & 255];
    const base = extra ?? 10;
    if (base < 2 || base > 36) return [...enc.encode(String(v))];
    const n = BigInt(v);
    const u = base === 10 ? n : BigInt.asUintN(Math.max(t.size, 4) * 8, n);
    return [...enc.encode(u.toString(base).toUpperCase())];
  }
  throw new Fault(
    "`Serial.print` não sabe mostrar este tipo.",
    "no matching function for print",
    c.loc,
  );
}
serial("begin", "void begin(unsigned long baud, ...)", (b, a, c) => {
  const baud = a[0] as number;
  if (!baud)
    throw new Fault(
      "`Serial.begin` precisa de uma velocidade, como 9600.",
      "invalid baud rate",
      c.loc,
    );
  b.serialOpen = true;
  b.write(0x40013808, 4, Math.round(CLOCK / baud), c.loc);
});
serial("end", "void end(void)", (b) => {
  b.serialOpen = false;
});
serial("print", "size_t print(...)", (b, a, c, m) => out(b, c, shown(m, a, c)));
serial("println", "size_t println(...)", (b, a, c, m) =>
  out(b, c, [...(a.length ? shown(m, a, c) : []), 10]),
);
serial("printf", "int printf(const char *fmt, ...)", (b, a, c, m) =>
  out(b, c, format(m, a[0] as number, rest(a, c, 1), c.loc)),
);
serial("write", "size_t write(...)", (b, a, c, m) => {
  const t = c.types[0];
  if (t?.k !== "ptr") return out(b, c, [(a[0] as number) & 255]);
  if (a.length < 2) return out(b, c, [...m.cstr(a[0] as number, c.loc)]);
  const i = m.check(a[0] as number, a[1] as number, false, c.loc);
  return out(b, c, m.u8.slice(i, i + (a[1] as number)));
});
serial("flush", "void flush(void)", (b) => b.serialFlush());
serial("available", "int available(void)", (b, _a, _c, m) => {
  b.sync();
  m.until(b.next());
  return b.rxBuf.length;
});
const take = (b: Board, m: Machine) => {
  m.mut++;
  return b.rxBuf.shift() ?? -1;
};
serial("read", "int read(void)", (b, _a, _c, m) => {
  b.sync();
  m.until(b.next());
  return b.rxBuf.length ? take(b, m) : -1;
});
serial("peek", "int peek(void)", (b, _a, _c, m) => {
  b.sync();
  m.until(b.next());
  return b.rxBuf[0] ?? -1;
});
/** Próximo byte, esperando até 1 s como o Arduino. */
const timed = (b: Board, m: Machine): number => {
  // `Serial.setTimeout`: 1 segundo, se ninguém mudar.
  const stop = m.cyc + (m.lib.serialWait ?? 1000) * MS;
  b.sync();
  while (!b.rxBuf.length && m.cyc < stop) b.advance(Math.min(Math.max(b.next(), m.cyc + 1), stop));
  return b.rxBuf[0] ?? -1;
};
serial("parseInt", "long parseInt(void)", (b, _a, _c, m) => {
  let c = timed(b, m);
  while (c >= 0 && c !== 45 && (c < 48 || c > 57)) {
    take(b, m);
    c = timed(b, m);
  }
  if (c < 0) return 0;
  const neg = c === 45;
  if (neg) take(b, m);
  let v = 0;
  for (c = timed(b, m); c >= 48 && c <= 57; c = timed(b, m)) v = v * 10 + take(b, m) - 48;
  return neg ? -v : v;
});
const until = (b: Board, m: Machine, a: number[], loc: Loc, stop: number, p: number, n: number) => {
  let k = 0;
  while (k < n) {
    const c = timed(b, m);
    if (c < 0) break;
    take(b, m);
    if (c === stop) break;
    m.poke(p + k++, [c], loc);
  }
  return a.length ? k : 0;
};
serial("readBytes", "size_t readBytes(char *buf, size_t n)", (b, a, c, m) =>
  until(b, m, a, c.loc, -1, a[0] as number, a[1] as number),
);
serial("readBytesUntil", "size_t readBytesUntil(char end, char *buf, size_t n)", (b, a, c, m) =>
  until(b, m, a, c.loc, (a[0] as number) & 255, a[1] as number, a[2] as number),
);

// ---------- texto ----------

/** Número em texto na base pedida, como no `itoa` do avr-libc: sinal só na base 10. */
const digits = (v: number, base: number, signed: boolean) =>
  signed && base === 10 ? String(v) : (v >>> 0).toString(base);
for (const [name, type, signed] of [
  ["itoa", "int", true],
  ["ltoa", "long", true],
  ["utoa", "unsigned", false],
  ["ultoa", "unsigned long", false],
] as const)
  add(ARD, `char *${name}(${type} v, char *s, int base)`, (_b, a, c, m) => {
    const base = a[2] as number;
    if (base < 2 || base > 36)
      throw new Fault("A base vai de 2 a 36.", `${name}: invalid radix ${base}`, c.loc);
    m.poke(a[1] as number, [...enc.encode(digits(a[0] as number, base, signed)), 0], c.loc);
    return a[1];
  });
add(ARD, "char *dtostrf(double v, int width, unsigned char prec, char *s)", (_b, a, c, m) => {
  const [v, width, prec, s] = a as [number, number, number, number];
  const t = Number.isFinite(v)
    ? (v < 0 || Object.is(v, -0) ? "-" : "") + floatText(Math.abs(v), "f", prec)
    : Number.isNaN(v)
      ? "NAN"
      : v < 0
        ? "-INF"
        : "INF";
  const w = Math.abs(width);
  m.poke(s, [...enc.encode(width < 0 ? t.padEnd(w) : t.padStart(w)), 0], c.loc);
  return s;
});
add(ARD, "unsigned short __word(int h, ...)", (_b, a, c) =>
  c.types.length > 1
    ? (((a[0] as number) & 255) << 8) | ((a[1] as number) & 255)
    : (a[0] as number) & 0xffff,
);
for (const [name, like] of [
  ["isAlpha", "isalpha"],
  ["isAlphaNumeric", "isalnum"],
  ["isDigit", "isdigit"],
  ["isHexadecimalDigit", "isxdigit"],
  ["isSpace", "isspace"],
  ["isWhitespace", "isblank"],
  ["isPrintable", "isprint"],
  ["isGraph", "isgraph"],
  ["isControl", "iscntrl"],
  ["isPunct", "ispunct"],
  ["isUpperCase", "isupper"],
  ["isLowerCase", "islower"],
] as const)
  add(ARD, `_Bool ${name}(int c)`, (_b, a, c, m) => (libc.get(like)?.f(m, a, c) ? 1 : 0));
serial("setTimeout", "void setTimeout(unsigned long ms)", (_b, a, _c, m) => {
  m.lib.serialWait = a[0] as number;
});
