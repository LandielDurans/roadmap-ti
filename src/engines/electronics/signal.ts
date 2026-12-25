// Forma de onda gerada a partir do protocolo, com tempo certo, e correção das leituras.
import type { SignalExercise } from "@/domain/lesson";

export type Signal = SignalExercise["signal"];
/** "z": ninguém segura a linha (alta impedância). */
export type Level = 0 | 1 | "z";

export interface Channel {
  name: string;
  start: Level;
  /** Só as mudanças, em ordem. Tempo em segundos. */
  edges: { t: number; level: Level }[];
}

/** Trecho decodificado, mostrado depois que a pessoa acerta. */
export interface Span {
  channel: number;
  from: number;
  to: number;
  label: string;
}

export interface Wave {
  channels: Channel[];
  duration: number;
  /** Duração de um bit: base do zoom. */
  bit: number;
  spans: Span[];
}

/** I2C em Standard-mode (100 kHz) e SPI a 1 MHz: o contrato não traz a frequência. */
export const I2C_HZ = 100_000;
export const SPI_HZ = 1_000_000;

export const hexByte = (b: number): string => `0x${b.toString(16).toUpperCase().padStart(2, "0")}`;
export const reverseBits = (b: number): number => {
  let out = 0;
  for (let i = 0; i < 8; i++) if ((b >> i) & 1) out |= 0x80 >> i;
  return out;
};

class Line {
  readonly channel: Channel;
  private now: Level;
  constructor(name: string, start: Level) {
    this.channel = { name, start, edges: [] };
    this.now = start;
  }
  set(t: number, level: Level) {
    if (level === this.now) return;
    this.now = level;
    this.channel.edges.push({ t, level });
  }
}

export function buildWave(signal: Signal): Wave {
  switch (signal.bus) {
    case "uart":
      return uart(signal);
    case "i2c":
      return i2c(signal);
    case "spi":
      return spi(signal);
  }
}

/** UART: repouso em 1, start em 0, 8 bits do menos para o mais significativo, paridade, stop em 1. */
function uart(s: Extract<Signal, { bus: "uart" }>): Wave {
  const bit = 1 / s.baud;
  const tx = new Line("TX", 1);
  const spans: Span[] = [];
  // Tempo contado em bits e só no fim em segundos, para não acumular arredondamento.
  let n = 3;
  const cell = (level: Level, label: string, count = 1) => {
    if (count === 1) tx.set(n * bit, level);
    spans.push({ channel: 0, from: n * bit, to: (n + count) * bit, label });
    n += count;
  };
  for (const byte of s.bytes) {
    cell(0, "start");
    const first = n;
    for (let i = 0; i < 8; i++) tx.set((first + i) * bit, ((byte >> i) & 1) as Level);
    cell(0, hexByte(byte), 8);
    if (s.parity) {
      // Paridade par: o total de bits em 1, contando o de paridade, é par.
      const ones = byte.toString(2).replaceAll("0", "").length;
      cell(((ones + (s.parity === "impar" ? 1 : 0)) % 2) as Level, "paridade");
    }
    cell(1, "stop");
  }
  return { channels: [tx.channel], duration: (n + 3) * bit, bit, spans };
}

/**
 * I2C, 7 bits de endereço, do mais significativo para o menos. SDA só muda com SCL em 0, menos no
 * START e no STOP. `nackAt`: 0 é o endereço, 1 o primeiro dado; depois do NACK vem o STOP. Numa
 * leitura o controlador responde NACK ao último byte (UM10204, 3.1.6).
 */
function i2c(s: Extract<Signal, { bus: "i2c" }>): Wave {
  const T = 1 / I2C_HZ;
  const scl = new Line("SCL", 1);
  const sda = new Line("SDA", 1);
  const spans: Span[] = [];
  const span = (from: number, to: number, label: string) =>
    spans.push({ channel: 1, from: from * T, to: to * T, label });
  // Tempo em períodos de SCL. Cada bit: meio período em 0, meio em 1; SDA troca a 1/8 do período.
  sda.set(1 * T, 0);
  scl.set(1.5 * T, 0);
  span(0.75, 1.5, "START");
  let n = 1.5;
  const clock = (level: 0 | 1) => {
    sda.set((n + 0.125) * T, level);
    scl.set((n + 0.5) * T, 1);
    scl.set((n + 1) * T, 0);
    n += 1;
  };
  const wire = [(s.address << 1) | (s.read ? 1 : 0), ...s.bytes];
  for (const [i, byte] of wire.entries()) {
    const from = n;
    for (let b = 7; b >= 0; b--) clock(((byte >> b) & 1) as 0 | 1);
    if (i === 0) {
      span(from, n - 1, `endereço ${hexByte(s.address)}`);
      span(n - 1, n, s.read ? "R" : "W");
    } else span(from, n, hexByte(byte));
    const last = s.read && i > 0 && i === wire.length - 1;
    const nack = s.nackAt === i || last;
    clock(nack ? 1 : 0);
    span(n - 1, n, nack ? "NACK" : "ACK");
    if (s.nackAt === i) break;
  }
  // STOP: SDA em 0 com o clock baixo, SCL sobe, meio período depois SDA sobe.
  sda.set((n + 0.125) * T, 0);
  scl.set((n + 0.5) * T, 1);
  sda.set((n + 1) * T, 1);
  span(n + 0.5, n + 1.25, "STOP");
  return { channels: [scl.channel, sda.channel], duration: (n + 2) * T, bit: T, spans };
}

/**
 * SPI, do bit mais significativo para o menos. CPOL é o nível do clock parado. CPHA 0 amostra na
 * primeira borda (o dado já está na linha), CPHA 1 na segunda.
 */
function spi(s: Extract<Signal, { bus: "spi" }>): Wave {
  const T = 1 / SPI_HZ;
  const idle: 0 | 1 = s.mode >= 2 ? 1 : 0;
  const active: 0 | 1 = idle === 1 ? 0 : 1;
  const late = s.mode % 2 === 1;
  const cs = new Line("CS", 1);
  const sclk = new Line("SCLK", idle);
  const mosi = new Line("MOSI", 0);
  const miso = new Line("MISO", "z");
  const spans: Span[] = [];
  const count = Math.max(s.mosi.length, s.miso.length);
  const first = 2; // instante da primeira borda do primeiro byte, em períodos
  cs.set(1 * T, 0);
  for (let i = 0; i < count; i++) {
    const out = s.mosi[i] ?? 0;
    const back = s.miso[i] ?? 0;
    for (let b = 0; b < 8; b++) {
      const lead = first + i * 8 + b;
      // CPHA 0: o dado muda meio período antes da primeira borda; no primeiro bit, junto com o CS.
      const change = late ? lead : i === 0 && b === 0 ? 1 : lead - 0.5;
      mosi.set(change * T, ((out >> (7 - b)) & 1) as Level);
      miso.set(change * T, ((back >> (7 - b)) & 1) as Level);
      sclk.set(lead * T, active);
      sclk.set((lead + 0.5) * T, idle);
    }
    const from = (first + i * 8 - (late ? 0 : 0.5)) * T;
    spans.push({ channel: 2, from, to: from + 8 * T, label: hexByte(out) });
    spans.push({ channel: 3, from, to: from + 8 * T, label: hexByte(back) });
  }
  const end = first + count * 8 + 0.5;
  cs.set(end * T, 1);
  miso.set(end * T, "z");
  return {
    channels: [cs.channel, sclk.channel, mosi.channel, miso.channel],
    duration: (end + 1) * T,
    bit: T,
    spans,
  };
}

/** Nível do canal no instante `t`. */
export function levelAt(c: Channel, t: number): Level {
  let level = c.start;
  for (const e of c.edges) {
    if (e.t > t) break;
    level = e.level;
  }
  return level;
}

export type Sampler =
  /** Grade de bits de UART na velocidade que a pessoa escolheu, ancorada em cada start. */
  | { by: "baud"; baud: number; parity: boolean }
  /** Um ponto de leitura em cada borda do clock. */
  | { by: "clock"; channel: number; edge: 0 | 1 };

export interface Sample {
  t: number;
  /** Rótulo da célula na UART: S, 0 a 7, P, F (fim). */
  cell?: string;
  from?: number;
  to?: number;
}

/** Onde o decodificador leria a linha com esta configuração (certa ou errada). */
export function samplePoints(wave: Wave, sampler: Sampler): Sample[] {
  if (sampler.by === "clock")
    return (wave.channels[sampler.channel]?.edges ?? [])
      .filter((e) => e.level === sampler.edge)
      .map((e) => ({ t: e.t }));
  const line = wave.channels[0];
  if (!line) return [];
  const bit = 1 / sampler.baud;
  const cells = [
    "S",
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    ...(sampler.parity ? ["P"] : []),
    "F",
  ];
  const out: Sample[] = [];
  let free = 0;
  for (const e of line.edges) {
    if (e.level !== 0 || e.t < free) continue;
    for (const [i, cell] of cells.entries()) {
      const from = e.t + i * bit;
      if (from < wave.duration) out.push({ t: from + bit / 2, cell, from, to: from + bit });
    }
    // O receptor volta a procurar um start no meio do stop, e não no fim.
    free = e.t + (cells.length - 0.5) * bit;
  }
  return out;
}

// ---------- Correção ----------

const clean = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u03bc\u00b5]/g, "u")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/["'`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** "0x4F", "4F", "4Fh", "0b01001111", "0100 1111" ou "79": os valores que o texto pode querer dizer. */
function readings(text: string): number[] {
  const t = clean(text).replace(/\s/g, "");
  if (/^0x[0-9a-f]+$/.test(t)) return [Number.parseInt(t.slice(2), 16)];
  if (/^0b[01]+$/.test(t)) return [Number.parseInt(t.slice(2), 2)];
  if (/^[01]{7,8}$/.test(t)) return [Number.parseInt(t, 2)];
  if (/^[0-9a-f]+h$/.test(t)) return [Number.parseInt(t, 16)];
  const out: number[] = [];
  if (/^\d+$/.test(t)) out.push(Number.parseInt(t, 10));
  if (/^[0-9a-f]{2}$/.test(t)) out.push(Number.parseInt(t, 16));
  return out;
}

const QUANTITY = /^(-?\d+(?:\.\d+)?) ?([a-z%/]*)$/;

/** A resposta diz o mesmo que uma das aceitas? Perdoa caixa, espaço, vírgula e forma do número. */
export function sameAnswer(given: string, accept: readonly string[]): boolean {
  const g = clean(given);
  if (g === "") return false;
  return accept.some((a) => {
    const want = clean(a);
    if (g === want || g.replace(/\s/g, "") === want.replace(/\s/g, "")) return true;
    // Só resposta em hexadecimal ou binário aceita outra base; "100" decimal não vira 0x100.
    if (/^0[xb]/.test(want)) {
      const [target] = readings(want);
      return target !== undefined && readings(g).includes(target);
    }
    const [q, w] = [QUANTITY.exec(g), QUANTITY.exec(want)];
    // Unidade pode faltar (o rótulo da pergunta diz qual é), mas não pode ser outra.
    return !!q && !!w && Number(q[1]) === Number(w[1]) && (q[2] === w[2] || q[2] === "");
  });
}

export const checkSignal = (e: SignalExercise, answers: readonly string[]): boolean[] =>
  e.asks.map((a, i) => sameAnswer(answers[i] ?? "", a.accept));

/** Reconhece o engano de leitura mais comum. Só aponta o engano; não diz o valor certo. */
export function diagnose(e: SignalExercise, index: number, answer: string): string | null {
  const accept = e.asks[index]?.accept ?? [];
  if (answer.trim() === "" || sameAnswer(answer, accept)) return null;
  const [want] = accept.flatMap((a) => (/^0[xb]/i.test(a.trim()) ? readings(a) : []));
  const got = readings(answer);
  if (want === undefined || got.length === 0) return null;
  const said = (v: number) => got.includes(v & 0xff);
  const { signal } = e;
  if (signal.bus === "i2c" && want === signal.address && said((want << 1) | (signal.read ? 1 : 0)))
    return "Esse é o byte inteiro, com o bit R/W junto. O endereço são só os 7 primeiros bits.";
  if (said(reverseBits(want)))
    return signal.bus === "uart"
      ? "Você leu os bits na ordem em que aparecem. Na UART o primeiro bit depois do start é o menos significativo."
      : "Os bits estão ao contrário. Neste barramento o primeiro bit é o mais significativo.";
  if (said(~want)) return "Todos os bits estão trocados: nível alto vale 1.";
  if (signal.bus === "uart" && [(want << 1) & 0xff, (want >> 1) | 0x80, want >> 1].some(said))
    return "A leitura está deslocada um bit. O start não faz parte do byte: comece a contar depois dele.";
  if (
    signal.bus !== "uart" &&
    [(want << 1) & 0xff, ((want << 1) & 0xff) | 1, want >> 1, (want >> 1) | 0x80].some(said)
  )
    return "A leitura está deslocada um bit. Confira em qual borda do clock o byte começa.";
  return null;
}
