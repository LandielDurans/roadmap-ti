// A placa simulada: microcontrolador fictício FSK32 a 16 MHz, com mapa de registradores no estilo
// dos STM32. O manual dela, para quem escreve aula e para quem estuda, está em docs/motores/c.md.
//
// Nada aqui anda sozinho: cada periférico sabe o instante do próximo acontecimento (`next`), e a
// máquina chama `service` quando o relógio virtual chega lá. Por isso `delay(500)` não espera.
import type { PinTrace } from "@/application/practice/runner";
import type { BoardSpec } from "@/domain/lesson";
import { BoardReset, Fault, type Loc, SimEnd, Timeout, Unsupported } from "./diagnostics";
import type { Bus, Code, Machine } from "./machine";
import { near } from "./text";

export const CLOCK = 16_000_000;
/** Ciclos por milissegundo. */
export const MS = CLOCK / 1000;
const VREF = 3.3;
const NEVER = Number.POSITIVE_INFINITY;
/** Depois disto, a onda de um pino para de ser gravada (seria PWM muito rápido por muito tempo). */
const MAX_EDGES = 200_000;
const MAX_SENT = 5000;

// Endereços
const RCC = 0x40021000;
const GPIO = 0x48000000;
const TIMS = 0x40000000;
const USART = 0x40013800;
const ADC = 0x40012400;
const EXTI = 0x40010400;
const IWDG = 0x40003000;
const SYSTICK = 0xe000e010;
const NVIC = 0xe000e100;

const REGS: { base: number; size: number; name: string; regs: string[] }[] = [
  { base: RCC, size: 0x400, name: "RCC", regs: ["AHBENR", "APBENR", "CSR"] },
  ...["A", "B", "C"].map((p, i) => ({
    base: GPIO + i * 0x400,
    size: 0x400,
    name: `GPIO${p}`,
    regs: "MODER OTYPER OSPEEDR PUPDR IDR ODR BSRR _ _ _ BRR".split(" "),
  })),
  ...["TIM2", "TIM3"].map((name, i) => ({
    base: TIMS + i * 0x400,
    size: 0x400,
    name,
    regs: "CR1 _ _ DIER SR EGR CCMR1 CCMR2 CCER CNT PSC ARR _ CCR1 CCR2 CCR3 CCR4".split(" "),
  })),
  { base: USART, size: 0x400, name: "USART1", regs: ["SR", "DR", "BRR", "CR1"] },
  { base: ADC, size: 0x400, name: "ADC1", regs: "SR CR CHSEL SMPR DR".split(" ") },
  {
    base: EXTI,
    size: 0x400,
    name: "EXTI",
    regs: "IMR RTSR FTSR PR EXTICR[0] EXTICR[1] EXTICR[2] EXTICR[3]".split(" "),
  },
  { base: IWDG, size: 0x400, name: "IWDG", regs: ["KR", "PR", "RLR", "SR"] },
  { base: SYSTICK, size: 12, name: "SysTick", regs: ["CTRL", "LOAD", "VAL"] },
  { base: NVIC, size: 0x400, name: "NVIC", regs: [] },
];
/** Bit de clock de cada periférico, e em qual registrador. */
const GATE: Record<string, [string, number]> = {
  GPIOA: ["AHBENR", 0],
  GPIOB: ["AHBENR", 1],
  GPIOC: ["AHBENR", 2],
  TIM2: ["APBENR", 0],
  TIM3: ["APBENR", 1],
  USART1: ["APBENR", 2],
  ADC1: ["APBENR", 3],
};

/** Números das interrupções (iguais aos do STM32F103). */
const IRQ: Record<string, number> = {
  EXTI0: 6,
  EXTI1: 7,
  EXTI2: 8,
  EXTI3: 9,
  EXTI4: 10,
  ADC1: 18,
  EXTI9_5: 23,
  TIM2: 28,
  TIM3: 29,
  USART1: 37,
  EXTI15_10: 40,
};
export const IRQ_NUMBERS = IRQ;
const hex = (v: number) => `0x${(v >>> 0).toString(16).toUpperCase().padStart(8, "0")}`;

/** Temporizador de 32 bits que conta para cima. */
class Timer {
  cr1 = 0;
  dier = 0;
  sr = 0;
  ccmr = [0, 0];
  ccer = 0;
  psc = 0;
  arr = 0xffffffff;
  ccr = [0, 0, 0, 0];
  toggled = [0, 0, 0, 0];
  /** Contagem quando parado; andando, o instante em que ela valia 0. */
  private held = 0;
  private base = 0;
  /** Contagem total (sem voltar a zero) até onde as bandeiras já foram atualizadas. */
  private seen = 0;

  constructor(readonly name: string) {}

  get on() {
    return (this.cr1 & 1) === 1;
  }
  private get tick() {
    return this.psc + 1;
  }
  private get top() {
    return this.arr + 1;
  }
  private total(t: number) {
    return this.on ? Math.floor((t - this.base) / this.tick) : this.held;
  }
  cnt(t: number) {
    return this.total(t) % this.top;
  }
  /** Muda a contagem ou a escala mantendo o resto. */
  set(t: number, cnt: number, change?: () => void) {
    change?.();
    this.held = cnt;
    this.base = t - cnt * this.tick;
    this.seen = cnt;
  }
  /** Quantas vezes a contagem passou por `at` até o total `n`. */
  private passes(n: number, at: number) {
    return at > this.arr ? 0 : Math.floor((n - at) / this.top) + (at === 0 ? 0 : 1);
  }
  /** Atualiza as bandeiras até o instante `t`. */
  sync(t: number) {
    if (!this.on) return;
    const n = this.total(t);
    if (n === this.seen) return;
    const wraps = Math.floor(n / this.top) - Math.floor(this.seen / this.top);
    if (wraps > 0) this.sr |= 1;
    for (let c = 0; c < 4; c++) {
      const k =
        this.passes(n, this.ccr[c] as number) - this.passes(this.seen, this.ccr[c] as number);
      if (k > 0) {
        this.sr |= 2 << c;
        if (this.mode(c) === 3 && k % 2) this.toggled[c] = 1 - (this.toggled[c] as number);
      }
    }
    if (wraps > 0 && this.cr1 & 8) {
      // Pulso único: para no fim da primeira contagem.
      this.cr1 &= ~1;
      this.held = 0;
      this.seen = 0;
      return;
    }
    this.seen = n;
  }
  private at(total: number) {
    return this.base + total * this.tick;
  }
  /** Próximo instante, depois de `t`, em que a contagem volta a zero. */
  nextWrap(t: number) {
    return this.on ? this.at((Math.floor(this.total(t) / this.top) + 1) * this.top) : NEVER;
  }
  nextMatch(t: number, c: number) {
    const v = this.ccr[c] as number;
    if (!this.on || v > this.arr) return NEVER;
    const n = this.total(t);
    const start = Math.floor(n / this.top) * this.top + v;
    return this.at(start > n ? start : start + this.top);
  }
  mode(c: number) {
    return ((this.ccmr[c >> 1] as number) >> (c & 1 ? 12 : 4)) & 7;
  }
  /** Nível da saída do canal `c`. */
  level(t: number, c: number): 0 | 1 {
    if (!((this.ccer >> (4 * c)) & 1)) return 0;
    const v = this.ccr[c] as number;
    const m = this.mode(c);
    let on = false;
    if (m === 6) on = this.cnt(t) < v;
    else if (m === 7) on = this.cnt(t) >= v;
    else if (m === 5) on = true;
    else if (m === 3) on = this.toggled[c] === 1;
    return ((this.ccer >> (4 * c + 1)) & 1) === 1 ? (on ? 0 : 1) : on ? 1 : 0;
  }
  /** Próxima mudança de nível do canal. */
  edge(t: number, c: number) {
    if (!this.on || !((this.ccer >> (4 * c)) & 1)) return NEVER;
    const m = this.mode(c);
    if (m === 3) return this.nextMatch(t, c);
    const v = this.ccr[c] as number;
    if ((m !== 6 && m !== 7) || v === 0 || v > this.arr) return NEVER;
    return this.cnt(t) < v ? this.nextMatch(t, c) : this.nextWrap(t);
  }
  next(t: number) {
    let n = NEVER;
    const want = this.dier & ~this.sr;
    if (want & 1) n = this.nextWrap(t);
    for (let c = 0; c < 4; c++) if (want & (2 << c)) n = Math.min(n, this.nextMatch(t, c));
    return n;
  }
}

interface SoftPwm {
  t0: number;
  high: number;
  period: number;
  /** Instante em que a onda para (`tone` com duração). */
  stop: number;
}
interface Input {
  label: string;
  events: { at: number; level: 0 | 1 }[];
  i: number;
}
interface Hook {
  fn: number;
  /** 1 subida, 2 descida, 3 as duas. */
  edges: number;
}

/** Tudo que um reset devolve ao estado inicial. */
class Regs {
  ahb = 0;
  apb = 0;
  moder = [0, 0, 0];
  otyper = [0, 0, 0];
  ospeedr = [0, 0, 0];
  pupdr = [0, 0, 0];
  odr = [0, 0, 0];
  tim = [new Timer("TIM2"), new Timer("TIM3")];
  uSr = 0xc0;
  uBrr = 0;
  uCr1 = 0;
  uRdr = 0;
  /** Byte à espera do anterior terminar de sair. */
  uTdr: number | null = null;
  /** Quadro de 10 bits saindo pelo TX. */
  uShift: { bits: number; start: number; bit: number; i: number } | null = null;
  aSr = 0;
  aCr = 0;
  aCh = 0;
  aSmpr = 0;
  aDr = 0;
  aDone = NEVER;
  imr = 0;
  rtsr = 0;
  ftsr = 0;
  pr = 0;
  exticr = [0, 0, 0, 0];
  stCtrl = 0;
  stLoad = 0;
  stBase = 0;
  stSeen = 0;
  stFlag = false;
  stPending = false;
  enabled = new Set<number>();
  prio = new Map<number, number>();
  masked = false;
  pwm = new Map<number, SoftPwm>();
  hooks = new Map<number, Hook>();
  pendingHooks = new Set<number>();
  dogOn = false;
  dogOpen = false;
  dogPr = 0;
  dogRlr = 0xfff;
  dogEnd = NEVER;
}

export class Board implements Bus {
  end: number;
  r = new Regs();
  csr = 1;
  /** Instante de cada mudança de nível. O pino começa em 0, então ímpar é subida. */
  readonly edges: number[][] = Array.from({ length: 48 }, () => []);
  private readonly inputs = new Map<number, Input>();
  private rx: { at: number; bytes: readonly number[] }[];
  private rxI = 0;
  private rxAt = NEVER;
  /** Bytes recebidos, no modo Arduino. */
  readonly rxBuf: number[] = [];
  serialOpen = false;
  /** Quando o último byte do `Serial.print` termina de sair. */
  private txEnd = 0;
  adcBits = 10;
  /** Prioridade da interrupção em execução; 256 = programa principal. */
  private active = 256;
  irqs = 0;
  private sent = 0;
  // Para explicar um pino que não se mexeu.
  readonly wasOutput = new Set<number>();
  readonly gated = new Map<string, { reg: string; loc: Loc }>();
  readonly wroteInput = new Map<number, Loc>();

  constructor(
    readonly m: Machine,
    readonly spec: BoardSpec,
    readonly arduino: boolean,
    readonly handlers: ReadonlyMap<string, Code>,
  ) {
    this.end = spec.durationMs * MS;
    for (const p of spec.inputs ?? [])
      this.inputs.set(p.pin, {
        label: p.label,
        events: p.events
          .map((e) => ({ at: e.atMs * MS, level: e.level }))
          .sort((a, b) => a.at - b.at),
        i: 0,
      });
    this.rx = (spec.uartRx ?? [])
      .map((x) => ({ at: x.atMs * MS, bytes: x.bytes }))
      .sort((a, b) => a.at - b.at);
    if (arduino) this.boot();
    this.nextRx(0);
    for (const p of this.inputs.keys()) this.refresh(p, 0);
  }
  /** O núcleo do Arduino já entrega os periféricos com clock. */
  private boot() {
    this.r.ahb = 7;
    this.r.apb = 15;
  }

  /** Fim da simulação: as perguntas dos testes não fazem o tempo andar. */
  freeze() {
    this.sync();
    this.end = NEVER;
  }
  reset(cause: number) {
    this.csr |= cause;
    this.r = new Regs();
    this.active = 256;
    this.serialOpen = false;
    this.rxBuf.length = 0;
    if (this.arduino) this.boot();
    for (let p = 0; p < 48; p++) this.refresh(p, this.m.cyc);
  }

  // ---------- pinos ----------

  name(pin: number) {
    return this.arduino ? `pino ${pin}` : `P${"ABC"[pin >> 4]}${pin & 15}`;
  }
  mode(pin: number) {
    return ((this.r.moder[pin >> 4] as number) >>> ((pin & 15) * 2)) & 3;
  }
  private pull(pin: number) {
    return ((this.r.pupdr[pin >> 4] as number) >>> ((pin & 15) * 2)) & 3;
  }
  /** Canal de temporizador ligado ao pino, quando ele está em função alternativa. */
  private channel(pin: number): [Timer, number] | null {
    const { tim } = this.r;
    if (pin < 4) return [tim[0] as Timer, pin];
    const c = [6, 7, 16, 17].indexOf(pin);
    return c < 0 ? null : [tim[1] as Timer, c];
  }
  private outside(pin: number): 0 | 1 {
    const p = this.inputs.get(pin);
    const pull = this.pull(pin);
    if (p) {
      const now = p.events[p.i - 1];
      if (now) return now.level;
      if (pull) return pull === 1 ? 1 : 0;
      const first = p.events[0];
      return first?.level === 0 ? 1 : 0;
    }
    return pull === 1 ? 1 : 0;
  }
  private compute(pin: number, t: number): 0 | 1 {
    const soft = this.r.pwm.get(pin);
    if (soft) return t < soft.stop && (t - soft.t0) % soft.period < soft.high ? 1 : 0;
    const mode = this.mode(pin);
    if (mode === 1) {
      const bit = ((this.r.odr[pin >> 4] as number) >>> (pin & 15)) & 1;
      if (!((this.r.otyper[pin >> 4] as number) & (1 << (pin & 15)))) return bit as 0 | 1;
      return bit ? this.outside(pin) : 0;
    }
    if (mode === 2) {
      if (pin === 9) {
        if ((this.r.uCr1 & 0x2008) !== 0x2008) return 0;
        const s = this.r.uShift;
        return s ? (((s.bits >> s.i) & 1) as 0 | 1) : 1;
      }
      const c = this.channel(pin);
      return c ? c[0].level(t, c[1]) : 0;
    }
    return this.outside(pin);
  }
  level(pin: number): 0 | 1 {
    return ((this.edges[pin] as number[]).length & 1) as 0 | 1;
  }
  /** Recalcula o nível do pino no instante `t` e registra a borda, se houver. */
  private refresh(pin: number, t: number) {
    const v = this.compute(pin, t);
    const list = this.edges[pin] as number[];
    if ((list.length & 1) === v || list.length >= MAX_EDGES) return;
    list.push(Math.min(t, this.end));
    const hook = this.r.hooks.get(pin);
    if (hook && hook.edges & (v ? 1 : 2)) this.r.pendingHooks.add(pin);
    const line = pin & 15;
    if ((((this.r.exticr[line >> 2] as number) >> ((line & 3) * 4)) & 15) !== pin >> 4) return;
    if (((v ? this.r.rtsr : this.r.ftsr) >> line) & 1) this.r.pr |= 1 << line;
  }
  private refreshPort(port: number) {
    for (let k = 0; k < 16; k++) this.refresh(port * 16 + k, this.m.cyc);
  }
  /** Próxima mudança espontânea do pino. */
  private pinNext(pin: number, t: number): number {
    if ((this.edges[pin] as number[]).length >= MAX_EDGES) return NEVER;
    const s = this.r.pwm.get(pin);
    if (s) {
      if (t >= s.stop) return NEVER;
      const k = Math.floor((t - s.t0) / s.period) * s.period + s.t0;
      return Math.min(t - k < s.high ? k + s.high : k + s.period, s.stop);
    }
    if (this.mode(pin) !== 2) return NEVER;
    const c = this.channel(pin);
    return c ? c[0].edge(t, c[1]) : NEVER;
  }

  // ---------- tempo ----------

  /** Instante até onde os periféricos já andaram. */
  private now = 0;

  /** Próximo acontecimento depois de `now`, sem contar interrupção à espera. */
  private upcoming(): number {
    const t = this.now;
    const { r } = this;
    let n = Math.min(this.rxAt, r.aDone, r.dogEnd);
    for (const p of this.inputs.values()) n = Math.min(n, p.events[p.i]?.at ?? NEVER);
    for (const p of r.pwm.keys()) n = Math.min(n, this.pinNext(p, t));
    for (const x of r.tim) {
      if (!x.on) continue;
      n = Math.min(n, x.next(t));
      for (const p of x.name === "TIM2" ? [0, 1, 2, 3] : [6, 7, 16, 17])
        n = Math.min(n, this.pinNext(p, t));
    }
    if (r.uShift) n = Math.min(n, r.uShift.start + (r.uShift.i + 1) * r.uShift.bit);
    if ((r.stCtrl & 3) === 3) n = Math.min(n, this.tickNext());
    return n;
  }
  next(): number {
    return this.waiting() ? 0 : this.upcoming();
  }

  /** Leva os periféricos até o relógio atual, em ordem, sem atender interrupção. */
  sync() {
    const to = Math.min(this.m.cyc, this.end);
    for (;;) {
      const t = this.upcoming();
      if (t > to) break;
      // Garante avanço mesmo que uma conta de instante arredonde para o mesmo ciclo.
      this.now = t > this.now ? t : this.now + 1;
      this.step(this.now);
    }
    this.now = Math.max(this.now, to);
    for (const x of this.r.tim) x.sync(this.now);
    this.tickSync();
  }
  private step(t: number) {
    const { r } = this;
    for (const x of r.tim) x.sync(t);
    this.tickSync();
    for (const [pin, p] of this.inputs) {
      let moved = false;
      for (; (p.events[p.i]?.at ?? NEVER) <= t; p.i++) moved = true;
      if (moved) this.refresh(pin, t);
    }
    for (const p of r.pwm.keys()) this.refresh(p, t);
    for (const p of [0, 1, 2, 3, 6, 7, 16, 17]) if (this.mode(p) === 2) this.refresh(p, t);
    if (this.rxAt <= t) this.receive();
    if (r.aDone <= t) {
      r.aDone = NEVER;
      r.aCr &= ~4;
      r.aSr |= 2;
      r.aDr = this.mode(16 + r.aCh) === 3 ? this.sample(r.aCh, 12) : 0;
    }
    const s = r.uShift;
    if (s && t >= s.start + (s.i + 1) * s.bit) {
      s.i++;
      if (s.i > 9) {
        r.uShift = null;
        if (r.uTdr !== null) {
          const b = r.uTdr;
          r.uTdr = null;
          r.uSr |= 0x80;
          this.send(b, t);
        } else r.uSr |= 0x40;
      }
      this.refresh(9, t);
    }
    if (r.dogEnd <= t) throw new BoardReset(2);
  }

  service() {
    if (this.m.cyc >= this.end) {
      this.sync();
      throw new SimEnd();
    }
    this.sync();
    this.interrupts();
  }
  /** Deixa o tempo passar até `target`, atendendo o que aparecer no caminho. */
  advance(target: number) {
    const { m } = this;
    do {
      const to = Math.min(this.next(), target, this.end);
      if (to === NEVER)
        throw new Timeout(
          "O programa ficou esperando algo que nunca vai acontecer: nenhuma interrupção, entrada ou temporizador está marcado para depois deste ponto.",
        );
      m.skip(to);
      this.service();
    } while (m.cyc < target);
    m.mut++;
    m.horizon = 0;
  }

  /** Reset pedido pelo programa. */
  restart(): never {
    throw new BoardReset(4);
  }
  /** Recalcula o pino depois de ligar uma onda nele. */
  poke(pin: number) {
    this.refresh(pin, this.now);
    this.m.horizon = 0;
  }

  // ---------- interrupções ----------

  /** Pedidos ativos: nome, número e se ainda está de pé. */
  private requests(): { name: string; n: number }[] {
    const { r } = this;
    const out: { name: string; n: number }[] = [];
    if (r.stPending) out.push({ name: "SysTick", n: -1 });
    const add = (name: string, on: unknown) => {
      const n = IRQ[name] as number;
      if (on && r.enabled.has(n)) out.push({ name, n });
    };
    const ext = r.pr & r.imr;
    if (ext) {
      for (let k = 0; k < 5; k++) add(`EXTI${k}`, (ext >> k) & 1);
      add("EXTI9_5", ext & 0x3e0);
      add("EXTI15_10", ext & 0xfc00);
    }
    add("ADC1", r.aSr & 2 && r.aCr & 32);
    for (const t of r.tim) add(t.name, t.dier & t.sr & 0x1f);
    add("USART1", r.uCr1 & 0x20 && r.uSr & 0x28 ? 1 : r.uCr1 & r.uSr & 0xc0);
    return out;
  }
  private best() {
    const { r } = this;
    if (r.masked) return null;
    let win: { name: string; n: number; p: number } | null = null;
    for (const q of this.requests()) {
      const p = r.prio.get(q.n) ?? 0;
      if (p < this.active && (!win || p < win.p)) win = { ...q, p };
    }
    return win;
  }
  private waiting(): boolean {
    return !!this.best() || (this.r.pendingHooks.size > 0 && !this.r.masked && this.active > 0);
  }
  /** Há pedido à espera, mesmo com as interrupções desligadas (é o que acorda o `__WFI`). */
  wants() {
    return this.requests().length > 0 || this.r.pendingHooks.size > 0;
  }
  private enter(prio: number, call: () => void) {
    const outer = this.active;
    this.active = prio;
    this.irqs++;
    this.m.mut++;
    // Entrada e saída da interrupção: 12 ciclos cada, como num Cortex-M3.
    this.m.cyc += 24;
    call();
    this.active = outer;
    this.sync();
  }
  get inIrq() {
    return this.active < 256;
  }

  private interrupts() {
    let stuck = 0;
    for (let count = 0; ; count++) {
      const { r } = this;
      if (r.pendingHooks.size && !r.masked && this.active > 0) {
        const pin = [...r.pendingHooks][0] as number;
        r.pendingHooks.delete(pin);
        const h = r.hooks.get(pin);
        const loc = { line: 0, col: 0, from: "motor" as const };
        if (h) this.enter(0, () => this.m.callAddr(h.fn, [], loc));
        continue;
      }
      const q = this.best();
      if (!q) return;
      if (q.name === "SysTick") r.stPending = false;
      const flags = this.flags(q.name);
      const code = this.handler(q.name);
      this.enter(q.p, () => this.m.callSync(code, []));
      // A bandeira continua de pé sem ninguém ter apagado: o hardware chamaria de novo para sempre.
      if (r === this.r && flags && this.flags(q.name) === flags && !this.cleared) stuck++;
      else stuck = 0;
      this.cleared = false;
      if (stuck > 40)
        throw new Fault(
          `A interrupção \`${q.name}_IRQHandler\` foi atendida ${stuck} vezes seguidas porque a bandeira dela continua ligada. ${CLEAR[q.name.replace(/[\d_]+$/, "")] ?? ""} O programa principal nunca mais roda.`,
          `interrupt storm: ${q.name} pending flag never cleared`,
          code.def.sym.tok,
        );
      if (count > 20_000)
        throw new Fault(
          `A interrupção \`${q.name}\` chega mais rápido do que o programa consegue atender, e não sobra tempo para mais nada. Faça menos dentro dela ou aumente o período.`,
          `interrupt overrun: ${q.name}`,
          code.def.sym.tok,
        );
    }
  }
  /** Alguma bandeira foi apagada desde que a interrupção atual começou. */
  private cleared = false;
  private flags(name: string): number {
    const { r } = this;
    if (name.startsWith("EXTI")) return r.pr & r.imr;
    if (name === "TIM2" || name === "TIM3") {
      const t = r.tim[name === "TIM2" ? 0 : 1] as Timer;
      return t.sr & t.dier;
    }
    if (name === "USART1") return r.uSr & 0xe8;
    return name === "ADC1" ? r.aSr & 2 : 0;
  }
  private handler(name: string): Code {
    const fn = name === "SysTick" ? "SysTick_Handler" : `${name}_IRQHandler`;
    const code = this.handlers.get(fn);
    if (code) return code;
    const close = near(
      fn,
      [...this.handlers.keys()].filter((k) => /handler|irq|isr/i.test(k)),
    );
    throw new Fault(
      `A interrupção ${name} disparou, mas não existe uma função \`void ${fn}(void)\`.${close ? ` Você escreveu \`${close}\`: o nome precisa ser igual ao da tabela de vetores.` : ""} No chip real o programa ficaria preso no tratador padrão, um laço infinito.`,
      `unhandled interrupt: Default_Handler (${fn})`,
    );
  }

  // ---------- SysTick ----------

  private tickNext() {
    const p = this.r.stLoad + 1;
    return this.r.stBase + (this.r.stSeen + 1) * p;
  }
  private tickSync() {
    const { r } = this;
    if (!(r.stCtrl & 1) || !r.stLoad) return;
    const n = Math.floor((this.now - r.stBase) / (r.stLoad + 1));
    if (n > r.stSeen) {
      r.stSeen = n;
      r.stFlag = true;
      if (r.stCtrl & 2) r.stPending = true;
    }
  }
  private tickStart() {
    this.r.stBase = this.now;
    this.r.stSeen = 0;
  }
  sysTick(load: number, loc: Loc): number {
    if (load - 1 > 0xffffff || load < 1) return 1;
    this.write(SYSTICK + 4, 4, load - 1, loc);
    this.write(SYSTICK + 8, 4, 0, loc);
    this.write(SYSTICK, 4, 7, loc);
    return 0;
  }

  // ---------- serial ----------

  private get bit() {
    return this.r.uBrr || 139;
  }
  private nextRx(from: number) {
    const x = this.rx[0];
    if (!x) this.rxAt = NEVER;
    else this.rxAt = Math.max(x.at, from) + 10 * this.bit;
  }
  private receive() {
    const { r } = this;
    const x = this.rx[0];
    if (!x) return;
    const b = x.bytes[this.rxI++];
    if (b !== undefined) {
      if (this.arduino && this.serialOpen) {
        // O Arduino guarda 63 bytes; o que passa disso se perde.
        if (this.rxBuf.length < 63) this.rxBuf.push(b & 255);
      } else if ((r.uCr1 & 0x2004) === 0x2004) {
        if (r.uSr & 0x20) r.uSr |= 8;
        else {
          r.uRdr = b & 255;
          r.uSr |= 0x20;
        }
      }
      this.m.mut++;
    }
    if (this.rxI >= x.bytes.length) {
      this.rx.shift();
      this.rxI = 0;
    }
    this.nextRx(this.rxAt);
  }
  /** Por que um byte escrito na serial não saiu. Só o primeiro motivo interessa. */
  silent = "";
  private mute(why: string) {
    this.silent ||= why;
  }
  /** Periféricos usados com o clock desligado, em frases. */
  gateNotes(): string[] {
    return [...this.gated].map(([p, g]) => {
      const line = g.loc.from === "pessoa" ? ` (linha ${g.loc.line})` : "";
      return `O programa usou \`${p}->${g.reg}\`${line} com o clock do ${p} desligado, e o periférico ignorou: ligue antes o bit dele em \`RCC->${(GATE[p] as [string, number])[0]}\`.`;
    });
  }
  private send(b: number, t: number) {
    const { r } = this;
    if (!r.uBrr) {
      this.mute(
        "O `USART1->BRR` está em 0, e sem taxa o byte não sai. BRR = clock / taxa: para 115200, 16000000 / 115200 = 139.",
      );
      return;
    }
    r.uSr &= ~0x40;
    r.uShift = { bits: 0x200 | (b << 1), start: t, bit: r.uBrr, i: 0 };
    const baud = CLOCK / r.uBrr;
    const good = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200, 230400, 460800, 1e6].some(
      (x) => Math.abs(baud / x - 1) < 0.03,
    );
    this.sent++;
    if (this.mode(9) !== 2)
      this.mute(
        "O USART1 transmitiu, mas o PA9 não está em função alternativa, então nada saiu do chip: configure os dois bits dele em `GPIOA->MODER` para 10.",
      );
    else if (good) this.m.print([b]);
    else {
      if (this.sent === 1)
        this.m.warnings.push({
          message: `A serial está a ${Math.round(baud)} bits por segundo, longe de qualquer taxa padrão: o terminal só mostra lixo. BRR = clock / taxa.`,
        });
      this.m.print([63]);
    }
    this.refresh(9, t);
  }

  /**
   * `Serial.print`: 64 bytes vão para o buffer na hora; o que passa disso espera sair, como no
   * Arduino. É o que impede um laço sem pausa de encher a tela.
   */
  serialOut(bytes: ArrayLike<number>) {
    const { m } = this;
    const byte = 10 * this.bit;
    this.txEnd = Math.max(this.txEnd, m.cyc) + bytes.length * byte;
    m.print(bytes);
    if (!this.inIrq && this.txEnd - m.cyc > 64 * byte) this.advance(this.txEnd - 64 * byte);
  }
  serialFlush() {
    if (this.txEnd > this.m.cyc) this.advance(this.txEnd);
  }

  // ---------- analógico ----------

  volts(ch: number): number {
    const pts = this.spec.analog?.find((a) => a.channel === ch)?.points;
    if (!pts?.length) return 0;
    const t = this.now / MS;
    const i = pts.findIndex((p) => p.atMs > t);
    if (i === 0) return (pts[0] as { volts: number }).volts;
    if (i < 0) return (pts[pts.length - 1] as { volts: number }).volts;
    const a = pts[i - 1] as { atMs: number; volts: number };
    const b = pts[i] as { atMs: number; volts: number };
    return a.volts + ((b.volts - a.volts) * (t - a.atMs)) / (b.atMs - a.atMs);
  }
  sample(ch: number, bits: number): number {
    const max = 2 ** bits - 1;
    return Math.max(0, Math.min(max, Math.round((this.volts(ch) / VREF) * max)));
  }

  // ---------- registradores ----------

  private where(addr: number, loc: Loc) {
    const p = REGS.find((x) => addr >= x.base && addr < x.base + x.size);
    if (!p) {
      if (addr >= 0xe0000000)
        throw new Unsupported(
          `O endereço ${hex(addr)} é do núcleo do processador (depuração, energia, MPU), que a placa simulada não tem.`,
          loc,
        );
      throw new Fault(
        `Não existe periférico no endereço ${hex(addr)}. No chip real isso é uma falha de barramento (HardFault). Confira o endereço base e o deslocamento no manual da placa.`,
        `BusFault: invalid peripheral address ${hex(addr)}`,
        loc,
      );
    }
    const off = (addr - p.base) & ~3;
    const reg = p.name === "NVIC" ? "NVIC" : p.regs[off >> 2];
    if (!reg || reg === "_")
      throw new Fault(
        `\`${p.name}\` não tem registrador no deslocamento 0x${off.toString(16).toUpperCase().padStart(2, "0")} (endereço ${hex(addr)}). Confira a tabela dele no manual da placa.`,
        `BusFault: reserved address ${hex(addr)}`,
        loc,
      );
    return { p: p.name, reg, off };
  }
  private clocked(p: string): boolean {
    const g = GATE[p];
    if (!g) return true;
    return (((g[0] === "AHBENR" ? this.r.ahb : this.r.apb) >> g[1]) & 1) === 1;
  }

  read(addr: number, size: number, loc: Loc): number {
    const { p, reg, off } = this.where(addr, loc);
    this.sync();
    if (!this.clocked(p)) return 0;
    let v = this.get(p, reg, off, true) >>> 0;
    if (size < 4) v = (v >>> ((addr & 3) * 8)) & (size === 1 ? 255 : 65535);
    return v;
  }

  /** Valor do registrador. `real`: leitura do programa, que pode apagar bandeiras. */
  private get(p: string, reg: string, off: number, real: boolean): number {
    const { r, m } = this;
    const t = this.now;
    if (p.startsWith("GPIO")) {
      const k = p.charCodeAt(4) - 65;
      switch (reg) {
        case "MODER":
          return r.moder[k] as number;
        case "OTYPER":
          return r.otyper[k] as number;
        case "OSPEEDR":
          return r.ospeedr[k] as number;
        case "PUPDR":
          return r.pupdr[k] as number;
        case "ODR":
          return r.odr[k] as number;
        case "IDR": {
          m.until(this.upcoming());
          let v = 0;
          for (let i = 0; i < 16; i++)
            if (this.mode(k * 16 + i) !== 3) v |= this.level(k * 16 + i) << i;
          return v;
        }
        default:
          return 0;
      }
    }
    if (p.startsWith("TIM")) {
      const x = r.tim[p === "TIM2" ? 0 : 1] as Timer;
      switch (reg) {
        case "CR1":
          return x.cr1;
        case "DIER":
          return x.dier;
        case "SR": {
          let n = x.nextWrap(t);
          for (let c = 0; c < 4; c++) n = Math.min(n, x.nextMatch(t, c));
          m.until(n);
          return x.sr;
        }
        case "CCMR1":
          return x.ccmr[0] as number;
        case "CCMR2":
          return x.ccmr[1] as number;
        case "CCER":
          return x.ccer;
        case "CNT":
          if (x.on) m.until(t + x.psc + 1);
          return x.cnt(t);
        case "PSC":
          return x.psc;
        case "ARR":
          return x.arr;
        case "EGR":
          return 0;
        default:
          return x.ccr[Number(reg[3]) - 1] as number;
      }
    }
    switch (`${p}.${reg}`) {
      case "RCC.AHBENR":
        return r.ahb;
      case "RCC.APBENR":
        return r.apb;
      case "RCC.CSR":
        return this.csr;
      case "USART1.SR":
        m.until(this.upcoming());
        return r.uSr;
      case "USART1.DR":
        if (real) {
          if (r.uSr & 0x28) this.cleared = true;
          r.uSr &= ~0x28;
          m.mut++;
        }
        return r.uRdr;
      case "USART1.BRR":
        return r.uBrr;
      case "USART1.CR1":
        return r.uCr1;
      case "ADC1.SR":
        m.until(this.upcoming());
        return r.aSr;
      case "ADC1.CR":
        m.until(this.upcoming());
        return r.aCr;
      case "ADC1.CHSEL":
        return r.aCh;
      case "ADC1.SMPR":
        return r.aSmpr;
      case "ADC1.DR":
        if (real) {
          if (r.aSr & 2) this.cleared = true;
          r.aSr &= ~2;
          m.mut++;
        }
        return r.aDr;
      case "EXTI.IMR":
        return r.imr;
      case "EXTI.RTSR":
        return r.rtsr;
      case "EXTI.FTSR":
        return r.ftsr;
      case "EXTI.PR":
        m.until(this.upcoming());
        return r.pr;
      case "IWDG.PR":
        return r.dogPr;
      case "IWDG.RLR":
        return r.dogRlr;
      case "SysTick.CTRL": {
        if (r.stCtrl & 1) m.until(this.tickNext());
        const v = r.stCtrl | (r.stFlag ? 65536 : 0);
        if (real && r.stFlag) {
          r.stFlag = false;
          m.mut++;
        }
        return v;
      }
      case "SysTick.LOAD":
        return r.stLoad;
      case "SysTick.VAL":
        if (!(r.stCtrl & 1) || !r.stLoad) return 0;
        m.until(t + 1);
        return r.stLoad - ((t - r.stBase) % (r.stLoad + 1));
      default:
        if (p === "NVIC") return this.nvic(off, null);
        if (p === "EXTI") return r.exticr[(off - 0x10) >> 2] as number;
        return 0;
    }
  }

  write(addr: number, size: number, v0: number, loc: Loc) {
    const { p, reg, off } = this.where(addr, loc);
    this.sync();
    this.m.horizon = 0;
    if (!this.clocked(p)) {
      if (!this.gated.has(p)) this.gated.set(p, { reg, loc });
      return;
    }
    let v = Number(v0) >>> 0;
    if (size < 4) {
      const sh = (addr & 3) * 8;
      const mask = (size === 1 ? 255 : 65535) << sh;
      const plain = !/^(BSRR|BRR|DR|KR|EGR|SR|PR)$/.test(reg);
      v = ((v << sh) & mask) | (plain ? this.get(p, reg, off, false) & ~mask : 0);
      v >>>= 0;
    }
    this.put(p, reg, off, v, loc);
  }

  private put(p: string, reg: string, off: number, v: number, loc: Loc) {
    const { r } = this;
    const t = this.now;
    if (p.startsWith("GPIO")) {
      const k = p.charCodeAt(4) - 65;
      const odr = r.odr[k] as number;
      switch (reg) {
        case "MODER":
          r.moder[k] = v;
          for (let i = 0; i < 16; i++) {
            const mode = (v >>> (i * 2)) & 3;
            const pin = k * 16 + i;
            if (mode === 1 || (mode === 2 && (pin === 9 || this.channel(pin))))
              this.wasOutput.add(pin);
          }
          break;
        case "OTYPER":
          r.otyper[k] = v & 0xffff;
          break;
        case "OSPEEDR":
          r.ospeedr[k] = v;
          break;
        case "PUPDR":
          r.pupdr[k] = v;
          break;
        case "ODR":
          r.odr[k] = v & 0xffff;
          break;
        case "BSRR":
          r.odr[k] = (odr & ~(v >>> 16)) | (v & 0xffff);
          break;
        case "BRR":
          r.odr[k] = odr & ~(v & 0xffff);
          break;
        default:
          this.readOnly(p, reg, loc);
      }
      const touched = reg === "ODR" || reg === "BSRR" || reg === "BRR";
      if (touched)
        for (let i = 0; i < 16; i++) {
          const pin = k * 16 + i;
          if (((r.odr[k] as number) >> i) & 1 && this.mode(pin) === 0) this.noteInput(pin, loc);
        }
      this.refreshPort(k);
      return;
    }
    if (p.startsWith("TIM")) {
      const x = r.tim[p === "TIM2" ? 0 : 1] as Timer;
      this.timer(x, reg, v, loc);
      for (const pin of x.name === "TIM2" ? [0, 1, 2, 3] : [6, 7, 16, 17]) this.refresh(pin, t);
      return;
    }
    switch (`${p}.${reg}`) {
      case "RCC.AHBENR":
        r.ahb = v & 7;
        for (let k = 0; k < 3; k++) this.refreshPort(k);
        return;
      case "RCC.APBENR":
        r.apb = v & 15;
        return;
      case "RCC.CSR":
        if (v & 0x80) this.csr = 0;
        return;
      case "USART1.SR":
        // Só TC (bit 6) e RXNE (bit 5) se apagam escrevendo 0.
        if (r.uSr & ~v & 0x60) this.cleared = true;
        r.uSr &= v | ~0x60;
        return;
      case "USART1.DR":
        if ((r.uCr1 & 0x2008) !== 0x2008) {
          this.mute(
            "O programa escreveu em `USART1->DR` com a transmissão desligada: faltam os bits UE e TE em `USART1->CR1`.",
          );
          return;
        }
        if (!r.uShift) this.send(v & 255, t);
        else {
          r.uTdr = v & 255;
          r.uSr &= ~0x80;
        }
        this.cleared = true;
        return;
      case "USART1.BRR":
        r.uBrr = v & 0xffff;
        this.nextRx(Math.max(t, this.rxI ? this.rxAt - 10 * this.bit : 0));
        return;
      case "USART1.CR1":
        r.uCr1 = v;
        this.refresh(9, t);
        return;
      case "ADC1.SR":
        // `rc_w0`: escrever 0 apaga, escrever 1 não muda.
        if (r.aSr & ~v & 2) this.cleared = true;
        r.aSr &= v | ~2;
        return;
      case "ADC1.CR":
        r.aCr = v & 0x25;
        if (!(v & 1)) {
          r.aCr &= ~4;
          r.aDone = NEVER;
        } else if (v & 4 && r.aDone === NEVER) r.aDone = t + 28 + r.aSmpr * 16;
        return;
      case "ADC1.CHSEL":
        r.aCh = v & 7;
        return;
      case "ADC1.SMPR":
        r.aSmpr = v & 7;
        return;
      case "EXTI.IMR":
        r.imr = v & 0xffff;
        return;
      case "EXTI.RTSR":
        r.rtsr = v & 0xffff;
        return;
      case "EXTI.FTSR":
        r.ftsr = v & 0xffff;
        return;
      case "EXTI.PR":
        if (r.pr & v) this.cleared = true;
        r.pr &= ~v;
        return;
      case "IWDG.KR":
        this.dog(v, t);
        return;
      case "IWDG.PR":
        if (r.dogOpen) r.dogPr = v & 7;
        return;
      case "IWDG.RLR":
        if (r.dogOpen) r.dogRlr = v & 0xfff;
        return;
      case "SysTick.CTRL": {
        const was = r.stCtrl & 1;
        r.stCtrl = v & 7;
        if (v & 1 && !was) this.tickStart();
        return;
      }
      case "SysTick.LOAD":
        r.stLoad = v & 0xffffff;
        return;
      case "SysTick.VAL":
        // Qualquer escrita zera a contagem e a bandeira.
        r.stFlag = false;
        this.tickStart();
        return;
      default:
        if (p === "NVIC") this.nvic(off, v);
        else if (p === "EXTI") r.exticr[(off - 0x10) >> 2] = v & 0xffff;
        else this.readOnly(p, reg, loc);
    }
  }
  noteInput(pin: number, loc: Loc) {
    if (!this.wroteInput.has(pin)) this.wroteInput.set(pin, loc);
  }
  private readOnly(p: string, reg: string, loc: Loc): never {
    throw new Fault(
      `\`${p}->${reg}\` é só de leitura: escrever nele não muda nada.${reg === "IDR" ? " Para mudar uma saída use `ODR` ou `BSRR`." : ""}`,
      `write to read-only register ${p}->${reg}`,
      loc,
    );
  }

  private timer(x: Timer, reg: string, v: number, loc: Loc) {
    this.setTimer(x, reg, v, loc);
    for (let c = 0; c < 4; c++)
      if (x.on && (x.ccer >> (4 * c)) & 1 && (x.mode(c) === 1 || x.mode(c) === 2))
        throw new Unsupported(
          `O modo ${x.mode(c)} do canal ${c + 1} (pulso único na comparação) não é simulado. Use PWM 1 (\`110\`), PWM 2 (\`111\`) ou troca (\`011\`).`,
          loc,
        );
  }
  private setTimer(x: Timer, reg: string, v: number, loc: Loc) {
    const t = this.now;
    const cnt = x.cnt(t);
    switch (reg) {
      case "CR1":
        if (v & 0x70)
          throw new Unsupported(
            `\`${x.name}\` só conta para cima na placa simulada: contagem para baixo (DIR) e alinhada ao centro (CMS) não são simuladas.`,
            loc,
          );
        x.set(t, cnt, () => {
          x.cr1 = v & 0x8f;
        });
        return;
      case "DIER":
        if (v & ~0x1f)
          throw new Unsupported("DMA e trigger do temporizador não são simulados.", loc);
        x.dier = v;
        return;
      case "SR":
        if (x.sr & ~v) this.cleared = true;
        x.sr &= v;
        return;
      case "EGR":
        if (v & 1) {
          x.set(t, 0);
          x.sr |= 1;
        }
        return;
      case "CCMR1":
      case "CCMR2":
        if (v & 0x0303)
          throw new Unsupported("A captura de entrada do temporizador não é simulada.", loc);
        x.ccmr[reg === "CCMR1" ? 0 : 1] = v & 0xffff;
        return;
      case "CCER":
        x.ccer = v & 0x3333;
        return;
      case "CNT":
        x.set(t, v % (x.arr + 1));
        return;
      case "PSC":
        x.set(t, cnt, () => {
          x.psc = v & 0xffff;
        });
        return;
      case "ARR":
        x.set(t, cnt > v ? 0 : cnt, () => {
          x.arr = v;
        });
        return;
      default:
        x.ccr[Number(reg[3]) - 1] = v;
    }
  }

  private dog(key: number, t: number) {
    const { r } = this;
    if (key === 0x5555) r.dogOpen = true;
    else r.dogOpen = false;
    if (key === 0xcccc) r.dogOn = true;
    // LSI de 32 kHz dividido por 4, 8, 16… e contado até RLR.
    if (r.dogOn && (key === 0xcccc || key === 0xaaaa))
      r.dogEnd = t + ((r.dogRlr + 1) * 4 * 2 ** Math.min(r.dogPr, 6) * CLOCK) / 32000;
  }

  /** ISER (0x00), ICER (0x80) e IPR (0x300), um byte por interrupção. */
  private nvic(off: number, v: number | null): number {
    const { r } = this;
    const word = (off & 0x7f) >> 2;
    if (off < 0x100) {
      if (v === null) {
        let x = 0;
        for (const n of r.enabled) if (n >> 5 === word) x |= 1 << (n & 31);
        return x;
      }
      for (let b = 0; b < 32; b++)
        if ((v >>> b) & 1) {
          if (off < 0x80) r.enabled.add(word * 32 + b);
          else r.enabled.delete(word * 32 + b);
        }
    } else if (off >= 0x300) {
      const n = off - 0x300;
      if (v === null) {
        let x = 0;
        for (let b = 0; b < 4; b++) x |= ((r.prio.get(n + b) ?? 0) << 4) << (8 * b);
        return x;
      }
      for (let b = 0; b < 4; b++) r.prio.set(n + b, (v >>> (8 * b + 4)) & 15);
    }
    return 0;
  }

  // ---------- resultado ----------

  /** A onda dos pinos usados: primeiro as entradas do exercício, depois as saídas. */
  traces(): PinTrace[] {
    const pins = [...this.inputs.keys(), ...[...this.wasOutput].sort((a, b) => a - b)];
    return [...new Set(pins)].map((pin) => ({
      pin,
      label: this.inputs.get(pin)?.label ?? this.name(pin),
      events: (this.edges[pin] as number[])
        .slice(0, MAX_SENT)
        .map((t, i) => ({ atMs: Math.round((t / MS) * 1e4) / 1e4, level: i & 1 ? 0 : 1 })),
    }));
  }
}

/** Como apagar a bandeira de cada periférico. */
const CLEAR: Record<string, string> = {
  EXTI: "Apague escrevendo 1 no bit da linha: `EXTI->PR = 1u << n;`.",
  TIM: "Apague com `TIMx->SR &= ~1u;` (no caso, o temporizador que disparou).",
  USART:
    "Leia `USART1->DR` para apagar RXNE, ou desligue TXEIE quando não houver mais o que enviar.",
  ADC: "Leia `ADC1->DR`: a leitura apaga EOC.",
};
