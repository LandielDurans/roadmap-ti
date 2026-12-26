// A máquina: memória com sombra (sabe o que foi reservado, iniciado e liberado), pilha de chamadas
// própria e relógio virtual. Uma instrução é um closure que recebe o quadro e devolve a próxima
// posição; por isso dá para parar entre duas instruções, atender interrupção e devolver a vez à aba.

import { convert, norm, type W } from "./arith";
import type { FnDef } from "./ast";
import { Exit, Fault, type Loc, Timeout, type Warning } from "./diagnostics";
import { type CType, type IntT, typeName, unqual } from "./types";

/** Espaço do quadro: variáveis que não têm endereço tomado e temporários. `undefined`: sem valor. */
export type Frame = (number | undefined)[];
/** Próxima posição, ou CALL/RET. */
export type Ins = (f: Frame) => number;
export const CALL = -1;
export const RET = -2;

export interface Code {
  def: FnDef;
  name: string;
  ins: Ins[];
  /** Ciclos de cada instrução. */
  cost: number[];
  locs: Loc[];
  /** Espaços do quadro: 0 guarda o endereço da parte em memória. */
  slots: number;
  memSize: number;
  vars: { name: string; off: number; size: number }[];
  /** Quadros prontos para reuso. */
  pool: Frame[];
  memPool: number[];
  /** Grava os parâmetros no quadro. */
  enter: (f: Frame, args: number[]) => void;
}

export const FLASH = 0x08000000;
export const RAM = 0x20000000;
const IO = 0x40000000;

/** Estado de cada byte. */
export const S = {
  none: 0,
  raw: 1,
  ok: 2,
  ro: 3,
  freed: 4,
  dead: 5,
} as const;
const OK4 = 0x02020202;

export interface Obj {
  addr: number;
  size: number;
  name: string;
}
interface Block {
  addr: number;
  size: number;
  freed: boolean;
  line: number;
}
/** Barramento de periféricos (a placa). */
export interface Bus {
  read(addr: number, size: number, loc: Loc): number;
  write(addr: number, size: number, v: number, loc: Loc): void;
  /** Chamada quando o relógio alcança `horizon`. */
  service(): void;
  /** Próximo instante em que algo acontece sozinho. */
  next(): number;
  end: number;
}

/** Valores de `va_list`: só identificam a lista. */
const VA = 0x300;
const STACK = 8 << 20;
const HEAP_MAX = 256 << 20;
const utf8 = new TextDecoder();
const kb = (n: number) => (n >= 1024 ? `${Math.round(n / 1024)} KB` : `${n} bytes`);

export class Machine {
  // Memória: [flash][globais][pilha][heap →]
  u8 = new Uint8Array(0);
  i8 = new Int8Array(0);
  u16 = new Uint16Array(0);
  i16 = new Int16Array(0);
  u32 = new Uint32Array(0);
  i32 = new Int32Array(0);
  f32 = new Float32Array(0);
  f64 = new Float64Array(0);
  sh = new Uint8Array(0);
  sh32 = new Int32Array(0);

  roSize = 0;
  private globalsEnd = 0;
  private stackTop = 0;
  private stackEnd = 0;
  private heapTop = 0;
  objs: Obj[] = [];
  private blocks = new Map<number, Block>();
  private freed: Block[] = [];
  private freedBytes = 0;

  /** Muda a cada alteração de estado; serve para reconhecer laço parado (ver `idle`). */
  mut = 0;
  /** Quando algo lido do mundo (tempo, pino) muda de valor. */
  wake = Number.POSITIVE_INFINITY;
  epoch = 0;

  cyc = 0;
  horizon = 0;
  private limit = 0;
  private sliceEnd = Number.POSITIVE_INFINITY;
  bus: Bus | null = null;

  // Chamadas
  private code!: Code;
  private pc = 0;
  private f!: Frame;
  private stack: { code: Code; pc: number; f: Frame; dst: number }[] = [];
  private stackBytes = 0;
  stackLimit = STACK;
  callee!: Code;
  args: number[] = [];
  dst = -1;
  /** Valor devolvido pela última função. */
  ret: number | undefined;
  /** Struct devolvida ou passada por valor: cópia dos bytes e da sombra. */
  structs: { d: Uint8Array; s: Uint8Array }[] = [];
  codes: Code[] = [];
  /** Endereço de função → código ou função da biblioteca. */
  byAddr = new Map<
    number,
    Code | { bi: (args: number[], loc: Loc, m: Machine) => number | undefined; name: string }
  >();
  vas: { args: number[]; types: CType[]; i: number }[] = [];
  /** Argumentos variáveis recebidos por cada chamada, e os tipos da chamada em curso. */
  va: { args: number[]; types: CType[] }[] = [];
  vaTypes: CType[] = [];

  // Entrada e saída
  private out: Uint8Array = new Uint8Array(4096);
  outLen = 0;
  outMax = 200 << 10;
  /** Mostra também o que foi para `stderr` (quando não há teste comparando a saída). */
  showErr = false;
  stdin = new Uint8Array(0);
  stdinPos = 0;
  warnings: Warning[] = [];
  /** Estado de `rand`, `strtok` e `errno`. */
  lib: Record<string, number> = {};
  rand: number[] = [];

  constructor(readonly ptr: 4 | 8) {}

  // ---------- memória ----------

  /** Prepara a memória vazia para um programa. */
  setup(roSize: number, ramSize: number) {
    this.roSize = (roSize + 1023) & ~1023;
    this.globalsEnd = this.roSize + ((ramSize + 1023) & ~1023);
    this.stackTop = this.globalsEnd;
    this.stackEnd = this.stackTop + STACK;
    this.heapTop = this.stackEnd + 1024;
    this.resize(this.heapTop + (1 << 20), false);
    this.blocks.clear();
    this.freed = [];
    this.freedBytes = 0;
    this.stackBytes = 0;
    this.stack = [];
    this.structs = [];
    this.vas = [];
    this.va = [];
    this.lib = {};
    this.rand = [];
    this.mut = 0;
    this.epoch = 0;
    this.wake = Number.POSITIVE_INFINITY;
    this.stdinPos = 0;
    for (const c of this.codes) {
      c.pool = [];
      c.memPool = [];
    }
  }
  private resize(size: number, keep: boolean) {
    const n = (size + 65535) & ~65535;
    const buf = new ArrayBuffer(n);
    const sh = new ArrayBuffer(n);
    const old = [this.u8, this.sh] as const;
    this.u8 = new Uint8Array(buf);
    this.i8 = new Int8Array(buf);
    this.u16 = new Uint16Array(buf);
    this.i16 = new Int16Array(buf);
    this.u32 = new Uint32Array(buf);
    this.i32 = new Int32Array(buf);
    this.f32 = new Float32Array(buf);
    this.f64 = new Float64Array(buf);
    this.sh = new Uint8Array(sh);
    this.sh32 = new Int32Array(sh);
    if (keep) {
      this.u8.set(old[0]);
      this.sh.set(old[1]);
    }
  }

  /** Posição no vetor de memória, sem conferir. */
  at(addr: number): number {
    return addr >= RAM ? addr - RAM + this.roSize : addr - FLASH;
  }
  addrOf(i: number): number {
    return i < this.roSize ? i + FLASH : i - this.roSize + RAM;
  }

  /** Confere um acesso e devolve a posição; explica o que está errado. */
  check(addr: number, size: number, write: boolean, loc: Loc, raw = false): number {
    const i = this.at(addr);
    if (addr < FLASH || (addr < RAM && i >= this.roSize) || i + size > this.sh.length || i < 0)
      return this.bad(addr, size, write, loc);
    for (let k = i; k < i + size; k++) {
      const s = this.sh[k] as number;
      if (s === S.ok || (s === S.raw && (write || raw)) || (s === S.ro && !write)) continue;
      return this.bad(addr, size, write, loc, addr + k - i);
    }
    return i;
  }

  /** Acesso inválido: descobre o motivo e explica. */
  bad(addr: number, size: number, write: boolean, loc: Loc, at = addr): never {
    const verb = write ? "escrever" : "ler";
    const VERB = write ? "WRITE" : "READ";
    const hex = `0x${Math.max(addr, 0).toString(16).padStart(8, "0")}`;
    const asan = (what: string) =>
      `ERROR: AddressSanitizer: ${what} on address ${hex}: ${VERB} of size ${size}`;
    if (addr < 65536 && addr >= 0)
      throw new Fault(
        addr === 0
          ? `Tentou ${verb} por um ponteiro nulo (\`NULL\`): ele não aponta para nada. Confira se o ponteiro recebeu um endereço antes de usar.`
          : `Tentou ${verb} no endereço ${addr}, perto de zero: é sinal de ponteiro nulo (\`NULL\`) usado com \`->\` ou \`[ ]\`.`,
        `runtime error: ${write ? "store to" : "load of"} null pointer / SIGSEGV at ${hex}`,
        loc,
      );
    const i = this.at(at);
    const st = at >= FLASH && i < this.sh.length ? this.sh[i] : S.none;
    if (st === S.ro)
      throw new Fault(
        'Tentou escrever em dado que é só de leitura: um texto entre aspas ou uma variável `const` mora na flash. Para alterar, copie antes para um vetor: `char s[] = "…";`.',
        `SIGSEGV: write to read-only memory at ${hex}`,
        loc,
      );
    if (st === S.freed) {
      const b = [...this.blocks.values()].find(
        (x) => at >= x.addr && at < x.addr + Math.max(x.size, 1),
      );
      throw new Fault(
        `Tentou ${verb} em memória que já foi liberada com \`free\`${b?.line ? ` (reservada na linha ${b.line})` : ""}. Depois do \`free\`, o ponteiro não vale mais: aponte-o para \`NULL\`.`,
        asan("heap-use-after-free"),
        loc,
      );
    }
    if (st === S.dead)
      throw new Fault(
        `Tentou ${verb} em uma variável local que já deixou de existir: a função ou o bloco dela terminou. Nunca guarde nem devolva o endereço de uma variável local.`,
        asan("stack-use-after-return"),
        loc,
      );
    if (st === S.raw && !write) {
      const o = this.owner(at);
      throw new Fault(
        `Leu ${o ? `\`${o.name}\`` : "memória reservada com `malloc`"} antes de colocar um valor ali. O conteúdo é lixo do que havia na memória: inicie antes de usar.`,
        "use of uninitialized value",
        loc,
      );
    }
    const o = this.nearest(at);
    if (o) {
      const after = at >= o.addr + o.size;
      const d = after ? at - (o.addr + o.size) : o.addr - at;
      throw new Fault(
        `Tentou ${verb} fora dos limites de ${o.name ? `\`${o.name}\`` : "um bloco de `malloc`"}, que tem ${o.size} byte${o.size === 1 ? "" : "s"}: o acesso cai ${d === 0 && after ? "logo depois do fim" : `${after ? d : d} byte${d === 1 ? "" : "s"} ${after ? "depois do fim" : "antes do começo"}`}.`,
        `${asan(o.name ? "buffer-overflow" : "heap-buffer-overflow")}, ${d} bytes ${after ? "after" : "before"} ${o.size}-byte region`,
        loc,
      );
    }
    throw new Fault(
      `O endereço ${hex} não pertence a nenhuma variável do programa. O ponteiro está solto: provavelmente nunca recebeu um endereço válido, ou uma conta o levou longe demais.`,
      asan("SEGV"),
      loc,
    );
  }

  private frames(): Obj[] {
    const out: Obj[] = [];
    const add = (c: Code, f: Frame) => {
      for (const v of c.vars)
        out.push({ addr: (f[0] as number) + v.off, size: v.size, name: v.name });
    };
    for (const s of this.stack) add(s.code, s.f);
    if (this.f) add(this.code, this.f);
    return out;
  }
  private owner(at: number): Obj | undefined {
    return [...this.objs, ...this.frames()].find((o) => at >= o.addr && at < o.addr + o.size);
  }
  private nearest(at: number): Obj | undefined {
    const heap = [...this.blocks.values()]
      .filter((b) => !b.freed)
      .map((b) => ({ addr: b.addr, size: b.size, name: "" }));
    let best: Obj | undefined;
    let min = 4096;
    for (const o of [...this.objs, ...this.frames(), ...heap]) {
      const d = at < o.addr ? o.addr - at : at - (o.addr + o.size) + 1;
      if (d < min) {
        min = d;
        best = o;
      }
    }
    return best;
  }

  private align(addr: number, size: number, loc: Loc) {
    if (addr % size !== 0 && addr >= 65536)
      throw new Fault(
        `O endereço 0x${addr.toString(16)} não é múltiplo de ${size}, e este tipo precisa disso. Em um Cortex-M0 isso derruba o firmware (HardFault). Monte o valor byte a byte ou use \`memcpy\`.`,
        `runtime error: misaligned address 0x${addr.toString(16)} for type which requires ${size} byte alignment`,
        loc,
      );
  }

  /** Leitor de um tipo escalar. `free`: aceita endereço sem alinhamento (struct empacotada). */
  reader(t: CType, loc: Loc, free = false): (addr: number) => number {
    const size = t.k === "int" || t.k === "float" ? t.size : t.k === "ptr" ? this.ptr : 1;
    const sg = t.k === "int" && t.sg;
    const ro = this.roSize;
    const flt = t.k === "float";
    const raw = (i: number): number => {
      if (i % size) return this.loose(i, size, flt, sg);
      if (size === 1) return (sg ? this.i8[i] : this.u8[i]) as number;
      if (size === 2) return (sg ? this.i16[i >> 1] : this.u16[i >> 1]) as number;
      if (size === 4)
        return (flt ? this.f32[i >> 2] : sg ? this.i32[i >> 2] : this.u32[i >> 2]) as number;
      if (flt) return this.f64[i >> 3] as number;
      return this.wide(this.u32[i >> 2] as number, this.u32[(i >> 2) + 1] as number, sg);
    };
    const slow = (a: number): number => {
      if (a >= IO && this.bus) return this.bus.read(a, size, loc);
      if (!free) this.align(a, size, loc);
      return raw(this.check(a, size, false, loc));
    };
    const off = RAM - ro;
    if (size === 1)
      return sg
        ? (a) => {
            const i = a - off;
            return a >= RAM && this.sh[i] === S.ok ? (this.i8[i] as number) : slow(a);
          }
        : (a) => {
            const i = a - off;
            return a >= RAM && this.sh[i] === S.ok ? (this.u8[i] as number) : slow(a);
          };
    if (size === 4 && !flt)
      return sg
        ? (a) => {
            const i = a - off;
            return a >= RAM && (i & 3) === 0 && this.sh32[i >> 2] === OK4
              ? (this.i32[i >> 2] as number)
              : slow(a);
          }
        : (a) => {
            const i = a - off;
            return a >= RAM && (i & 3) === 0 && this.sh32[i >> 2] === OK4
              ? (this.u32[i >> 2] as number)
              : slow(a);
          };
    return slow;
  }
  private wide(lo: number, hi: number, sg: boolean): number {
    const h = sg ? hi | 0 : hi;
    if (h < 0x200000 && h >= -0x200000) return h * 4294967296 + lo;
    return norm((BigInt(h) << 32n) | BigInt(lo), sg) as number;
  }
  private scratch = new DataView(new ArrayBuffer(8));
  private loose(i: number, size: number, flt: boolean, sg: boolean): number {
    const d = this.scratch;
    for (let k = 0; k < size; k++) d.setUint8(k, this.u8[i + k] as number);
    if (flt) return size === 4 ? d.getFloat32(0, true) : d.getFloat64(0, true);
    if (size === 2) return sg ? d.getInt16(0, true) : d.getUint16(0, true);
    if (size === 4) return sg ? d.getInt32(0, true) : d.getUint32(0, true);
    return this.wide(d.getUint32(0, true), d.getUint32(4, true), sg);
  }

  writer(t: CType, loc: Loc, free = false): (addr: number, v: number) => void {
    const size = t.k === "int" || t.k === "float" ? t.size : t.k === "ptr" ? this.ptr : 1;
    const flt = t.k === "float";
    const off = RAM - this.roSize;
    const slow = (a: number, v: number) => {
      if (a >= IO && this.bus) {
        this.mut++;
        this.bus.write(a, size, v, loc);
        return;
      }
      if (!free) this.align(a, size, loc);
      const i = this.check(a, size, true, loc);
      this.sh.fill(S.ok, i, i + size);
      this.mut++;
      if (i % size === 0) {
        if (size === 1) this.u8[i] = v;
        else if (size === 2) this.u16[i >> 1] = v;
        else if (size === 4 && flt) this.f32[i >> 2] = v;
        else if (size === 4) this.u32[i >> 2] = v;
        else if (flt) this.f64[i >> 3] = v;
        else
          this.split(v, (lo, hi) => {
            this.u32[i >> 2] = lo;
            this.u32[(i >> 2) + 1] = hi;
          });
        return;
      }
      const d = this.scratch;
      if (flt) size === 4 ? d.setFloat32(0, v, true) : d.setFloat64(0, v, true);
      else
        this.split(v, (lo, hi) => {
          d.setUint32(0, lo, true);
          d.setUint32(4, hi, true);
        });
      for (let k = 0; k < size; k++) this.u8[i + k] = d.getUint8(k);
    };
    if (size === 1)
      return (a, v) => {
        const i = a - off;
        if (a >= RAM && this.sh[i] === S.ok) {
          const b = v & 255;
          if (this.u8[i] !== b) {
            this.u8[i] = b;
            this.mut++;
          }
        } else slow(a, v);
      };
    if (size === 4 && !flt)
      return (a, v) => {
        const i = a - off;
        if (a >= RAM && (i & 3) === 0 && this.sh32[i >> 2] === OK4) {
          const b = v | 0;
          if (this.i32[i >> 2] !== b) {
            this.i32[i >> 2] = b;
            this.mut++;
          }
        } else slow(a, v);
      };
    return slow;
  }
  private split(v: W, f: (lo: number, hi: number) => void) {
    if (typeof v === "number") f(v >>> 0, Math.floor(v / 4294967296) >>> 0);
    else {
      const u = BigInt.asUintN(64, v);
      f(Number(u & 0xffffffffn), Number(u >> 32n));
    }
  }

  /** Lê um campo de bits: `pos` é a posição a partir do começo da struct. */
  readBits(addr: number, pos: number, width: number, t: IntT, loc: Loc): number {
    if (addr >= IO && this.bus) {
      const v = Math.floor(this.bus.read(addr + (pos >> 5) * 4, 4, loc) / 2 ** (pos & 31));
      const x = v % 2 ** width;
      return t.sg && x >= 2 ** (width - 1) ? x - 2 ** width : x;
    }
    const base = addr + Math.floor(pos / 8);
    const sh = pos % 8;
    const n = Math.ceil((sh + width) / 8);
    const i = this.check(base, n, false, loc);
    let v = 0;
    for (let k = n - 1; k >= 0; k--) v = v * 256 + (this.u8[i + k] as number);
    v = Math.floor(v / 2 ** sh) % 2 ** width;
    return t.sg && v >= 2 ** (width - 1) ? v - 2 ** width : v;
  }
  writeBits(addr: number, pos: number, width: number, v: number, loc: Loc) {
    if (addr >= IO && this.bus) {
      // Como no ARM: lê a palavra inteira do registrador, troca os bits e grava a palavra.
      const at = addr + (pos >> 5) * 4;
      const mask = ((2 ** width - 1) * 2 ** (pos & 31)) >>> 0;
      const bits = (Number(BigInt.asUintN(32, BigInt(v))) << (pos & 31)) & mask;
      this.mut++;
      this.bus.write(at, 4, ((this.bus.read(at, 4, loc) & ~mask) | bits) >>> 0, loc);
      return;
    }
    const base = addr + Math.floor(pos / 8);
    const sh = pos % 8;
    const n = Math.ceil((sh + width) / 8);
    const i = this.check(base, n, true, loc);
    const mod = 2 ** width;
    let x = (((Number(v) % mod) + mod) % mod) * 2 ** sh;
    let mask = (mod - 1) * 2 ** sh;
    for (let k = 0; k < n; k++) {
      const m = mask % 256;
      const b = ((this.u8[i + k] as number) & ~m) | (x % 256);
      this.u8[i + k] = b;
      this.sh[i + k] = S.ok;
      x = Math.floor(x / 256);
      mask = Math.floor(mask / 256);
    }
    this.mut++;
  }

  /** Copia bytes e estado (struct inteira, `memcpy`). */
  copy(dst: number, src: number, n: number, loc: Loc, strict = false) {
    if (n === 0) return;
    const s = this.check(src, n, false, loc, !strict);
    const d = this.check(dst, n, true, loc);
    this.u8.copyWithin(d, s, s + n);
    for (let k = 0; k < n; k++) if (this.sh[s + k] === S.ro) this.sh[d + k] = S.ok;
    if (src >= RAM) this.sh.copyWithin(d, s, s + n);
    else this.sh.fill(S.ok, d, d + n);
    this.mut++;
  }
  snapshot(addr: number, n: number, loc: Loc): number {
    const i = this.check(addr, n, false, loc, true);
    const s = this.sh.slice(i, i + n);
    for (let k = 0; k < n; k++) if (s[k] === S.ro) s[k] = S.ok;
    this.structs.push({ d: this.u8.slice(i, i + n), s });
    return this.structs.length - 1;
  }
  restore(id: number, addr: number) {
    const x = this.structs[id];
    this.structs.length = id;
    if (!x) return;
    const i = this.at(addr);
    this.u8.set(x.d, i);
    this.sh.set(x.s, i);
    this.mut++;
  }
  /** Marca uma variável local como existente e ainda sem valor. */
  born(addr: number, size: number, zero: boolean) {
    const i = addr - RAM + this.roSize;
    this.sh.fill(zero ? S.ok : S.raw, i, i + size);
    if (zero) this.u8.fill(0, i, i + size);
  }
  dies(addr: number, size: number) {
    const i = addr - RAM + this.roSize;
    this.sh.fill(S.dead, i, i + size);
  }

  // ---------- heap ----------

  malloc(size: number, loc: Loc, zero = false): number {
    const n = Math.max(size, 1);
    if (n > HEAP_MAX / 2) return 0;
    let b: Block | undefined;
    if (this.freedBytes > 32 << 20) {
      const k = this.freed.findIndex((x) => x.size === n);
      if (k >= 0) {
        b = this.freed.splice(k, 1)[0];
        this.freedBytes -= n;
      }
    }
    if (!b) {
      const gap = Math.min(Math.max(64, n >> 2), 1024);
      const i = (this.heapTop + 15) & ~15;
      const end = i + n + gap;
      if (end > HEAP_MAX) return 0;
      if (end > this.sh.length)
        this.resize(Math.min(Math.max(end, this.sh.length * 2), HEAP_MAX + 65536), true);
      this.heapTop = end;
      b = { addr: this.addrOf(i), size: n, freed: false, line: 0 };
    }
    b.freed = false;
    b.size = size;
    b.line = loc.from === "pessoa" ? loc.line : 0;
    this.blocks.set(b.addr, b);
    const i = this.at(b.addr);
    this.sh.fill(zero ? S.ok : S.raw, i, i + size);
    if (zero) this.u8.fill(0, i, i + size);
    this.mut++;
    return b.addr;
  }
  blockSize(addr: number): number | undefined {
    const b = this.blocks.get(addr);
    return b && !b.freed ? b.size : undefined;
  }
  free(addr: number, loc: Loc) {
    if (addr === 0) return;
    const b = this.blocks.get(addr);
    if (!b)
      throw new Fault(
        "`free` só aceita um endereço que veio de `malloc`, `calloc` ou `realloc`, e exatamente o começo do bloco. Este não é.",
        "ERROR: AddressSanitizer: attempting free on address which was not malloc()-ed",
        loc,
      );
    if (b.freed)
      throw new Fault(
        `Este bloco${b.line ? `, reservado na linha ${b.line},` : ""} já foi liberado. Chamar \`free\` duas vezes corrompe a memória: depois do primeiro, faça \`p = NULL;\`.`,
        "ERROR: AddressSanitizer: attempting double-free",
        loc,
      );
    b.freed = true;
    const i = this.at(addr);
    this.sh.fill(S.freed, i, i + Math.max(b.size, 1));
    this.freed.push(b);
    this.freedBytes += b.size;
    this.mut++;
  }
  /** Memória interna da biblioteca: não conta como vazamento. */
  hidden(size: number, loc: Loc): number {
    const a = this.malloc(size, loc);
    this.blocks.delete(a);
    return a;
  }
  /** Bytes ainda reservados no heap. */
  leaked(): { bytes: number; count: number; line: number } {
    let bytes = 0;
    let count = 0;
    let line = 0;
    for (const b of this.blocks.values())
      if (!b.freed) {
        bytes += b.size;
        count++;
        line ||= b.line;
      }
    return { bytes, count, line };
  }

  // ---------- texto ----------

  /** Bytes de um texto terminado em `\0`. */
  cstr(addr: number, loc: Loc, max = Number.POSITIVE_INFINITY): Uint8Array {
    let n = 0;
    while (n < max) {
      const i = this.check(addr + n, 1, false, loc);
      if (this.u8[i] === 0) break;
      n++;
    }
    if (n === 0) return new Uint8Array(0);
    const i = this.at(addr);
    return this.u8.subarray(i, i + n);
  }
  text(addr: number, loc: Loc): string {
    return utf8.decode(this.cstr(addr, loc).slice());
  }
  poke(addr: number, bytes: ArrayLike<number>, loc: Loc) {
    if (bytes.length === 0) return;
    const i = this.check(addr, bytes.length, true, loc);
    this.u8.set(bytes, i);
    this.sh.fill(S.ok, i, i + bytes.length);
    this.mut++;
  }

  print(bytes: ArrayLike<number>) {
    const n = bytes.length;
    if (this.outLen + n > this.outMax)
      throw new Timeout(
        `O programa imprimiu mais de ${kb(this.outMax)}. Deve haver um laço que não termina.`,
      );
    if (this.outLen + n > this.out.length) {
      const b = new Uint8Array(Math.max(this.out.length * 2, this.outLen + n));
      b.set(this.out.subarray(0, this.outLen));
      this.out = b;
    }
    this.out.set(bytes, this.outLen);
    this.outLen += n;
    this.mut++;
  }
  output(from = 0): string {
    return utf8.decode(this.out.slice(from, this.outLen));
  }

  // ---------- execução ----------

  limits(steps: number) {
    this.limit = this.cyc + steps;
    this.retime();
  }
  /** Pula o relógio até `to`: tempo parado não conta como passo. */
  skip(to: number) {
    if (to <= this.cyc) return;
    this.limit += to - this.cyc;
    this.cyc = to;
  }
  retime() {
    this.horizon = Math.min(
      this.limit,
      this.sliceEnd,
      this.bus ? Math.min(this.bus.next(), this.bus.end) : this.limit,
    );
  }

  private frame(c: Code): Frame {
    const f = c.pool.pop() ?? new Array(c.slots).fill(undefined);
    if (c.memSize) {
      // Guarda alguns quadros mortos antes de reusar, para pegar ponteiro para variável extinta.
      const base = c.memPool.length > 3 ? (c.memPool.shift() as number) : this.stackAlloc(c);
      f[0] = base;
      const i = base - RAM + this.roSize;
      this.sh.fill(S.none, i, i + c.memSize);
    }
    return f;
  }
  private stackAlloc(c: Code): number {
    const i = this.stackTop;
    this.stackTop += c.memSize;
    if (this.stackTop > this.stackEnd) this.overflowStack();
    return this.addrOf(i);
  }
  private overflowStack(): never {
    const n = this.stack.length + 1;
    const top = this.stack[this.stack.length - 1]?.code.name ?? this.code?.name;
    throw new Fault(
      `A pilha de chamadas acabou depois de ${n} chamadas aninhadas. Quase sempre é recursão que não para: confira se \`${top}\` tem um caso que termina sem chamar a si mesma e se cada chamada chega mais perto dele. Vetor local muito grande causa o mesmo.`,
      "ERROR: AddressSanitizer: stack-overflow",
      this.locOf(),
    );
  }

  private enter(c: Code, args: number[]) {
    const f = this.frame(c);
    c.enter(f, args);
    this.code = c;
    this.f = f;
    this.pc = 0;
  }
  private leave(c: Code, f: Frame) {
    if (c.memSize) {
      const base = f[0] as number;
      const i = base - RAM + this.roSize;
      this.sh.fill(S.dead, i, i + c.memSize);
      c.memPool.push(base);
    }
    c.pool.push(f);
  }

  private locOf(): Loc | undefined {
    return this.code?.locs[this.pc];
  }
  /** Linha do código da pessoa mais próxima do ponto em que o programa parou. */
  userLoc(loc?: Loc): Loc | undefined {
    if (loc?.from === "pessoa") return loc;
    const here = this.locOf();
    if (here?.from === "pessoa") return here;
    for (let i = this.stack.length - 1; i >= 0; i--) {
      const s = this.stack[i] as { code: Code; pc: number };
      const l = s.code.locs[s.pc - 1];
      if (l?.from === "pessoa") return l;
    }
    return undefined;
  }

  /** Começa por `c`; `run` executa. */
  start(c: Code, args: number[] = []) {
    this.stack = [];
    this.stackBytes = 0;
    this.enter(c, args);
  }

  /** Executa uma fatia. Devolve `true` quando a função inicial terminou. */
  run(slice: number): boolean {
    this.sliceEnd = this.cyc + slice;
    this.retime();
    const done = this.loop(0);
    this.sliceEnd = Number.POSITIVE_INFINITY;
    this.retime();
    return done;
  }

  /** Chama uma função do programa de dentro da biblioteca (qsort) ou de uma interrupção. */
  callSync(c: Code, args: number[]): number | undefined {
    const saved = { code: this.code, pc: this.pc, f: this.f, slice: this.sliceEnd };
    const depth = this.stack.length;
    this.sliceEnd = Number.POSITIVE_INFINITY;
    this.stack.push({ code: saved.code, pc: saved.pc, f: saved.f, dst: -1 });
    this.enter(c, args);
    this.loop(depth + 1);
    this.stack.length = depth;
    this.code = saved.code;
    this.pc = saved.pc;
    this.f = saved.f;
    this.sliceEnd = saved.slice;
    this.retime();
    return this.ret;
  }
  callAddr(addr: number, args: number[], loc: Loc): number | undefined {
    const t = this.byAddr.get(addr);
    if (!t) return this.badCall(addr, loc);
    return "ins" in t ? this.callSync(t, args) : t.bi(args, loc, this);
  }
  badCall(addr: number, loc: Loc): never {
    throw new Fault(
      addr === 0
        ? "Chamou uma função por um ponteiro nulo (`NULL`). Confira se o ponteiro recebeu uma função antes de chamar."
        : "O ponteiro chamado não aponta para o começo de nenhuma função.",
      addr === 0 ? "SIGSEGV: call to null function pointer" : "SIGSEGV: jump to invalid address",
      loc,
    );
  }

  private loop(base: number): boolean {
    let code = this.code;
    let ins = code.ins;
    let cost = code.cost;
    let f = this.f;
    let pc = this.pc;
    try {
      for (;;) {
        this.cyc += cost[pc] as number;
        if (this.cyc >= this.horizon) {
          this.pc = pc;
          if (this.tick() && base === 0) {
            this.cyc -= cost[pc] as number;
            return false;
          }
        }
        const next = (ins[pc] as Ins)(f);
        if (next >= 0) {
          pc = next;
          continue;
        }
        if (next === CALL) {
          const c = this.callee;
          this.stack.push({ code, pc: pc + 1, f, dst: this.dst });
          this.stackBytes += 48 + c.memSize + 8 * c.slots;
          this.pc = pc;
          if (this.stackBytes > this.stackLimit) this.overflowStack();
          this.enter(c, this.args);
        } else {
          this.leave(code, f);
          if (this.stack.length <= base) {
            this.pc = 0;
            return true;
          }
          const s = this.stack.pop() as { code: Code; pc: number; f: Frame; dst: number };
          this.stackBytes -= 48 + code.memSize + 8 * code.slots;
          if (s.dst >= 0) s.f[s.dst] = this.ret;
          this.code = s.code;
          this.f = s.f;
          this.pc = s.pc;
        }
        code = this.code;
        ins = code.ins;
        cost = code.cost;
        f = this.f;
        pc = this.pc;
      }
    } catch (e) {
      if (this.code === code) this.pc = pc;
      throw e;
    }
  }

  /** O relógio alcançou o horizonte. Devolve `true` se é só o fim da fatia. */
  private tick(): boolean {
    if (this.cyc >= this.limit) this.expired();
    if (this.bus && this.cyc >= Math.min(this.bus.next(), this.bus.end)) this.bus.service();
    this.retime();
    return this.cyc >= this.sliceEnd;
  }
  expired(loc?: Loc): never {
    throw new Timeout(
      "O programa não terminou: ele deu passos demais e continua no mesmo laço. Confira se a condição do laço muda a cada volta e se uma hora fica falsa. Se a conta é mesmo longa, diminua: o limite aqui fica perto de 10 milhões de voltas.",
      loc ?? this.locOf(),
    );
  }

  /**
   * Volta de laço sem nenhuma mudança de estado: a próxima seria idêntica até algo mudar lá fora.
   * Sem placa, isso é laço infinito. Com placa, pula direto para o próximo acontecimento.
   */
  idle(
    f: Frame,
    slot: number,
    loc: Loc,
    watch: ((f: Frame) => number)[] | null,
    names: string,
  ): void {
    if (f[slot] !== this.mut || f[slot + 1] !== this.epoch) {
      f[slot] = this.mut;
      f[slot + 1] = this.epoch;
      return;
    }
    if (!this.bus && this.wake !== Number.POSITIVE_INFINITY) {
      // Espera algo que muda com o tempo (`clock`).
      this.wake = Number.POSITIVE_INFINITY;
      this.epoch++;
      return;
    }
    const to = this.bus
      ? Math.min(this.wake, this.bus.next(), this.bus.end)
      : Number.POSITIVE_INFINITY;
    if (!this.bus || to === Number.POSITIVE_INFINITY)
      throw new Timeout(
        "Laço infinito: uma volta inteira não mudou nenhuma variável, então a condição nunca vai mudar. Confira o que deveria avançar a cada volta.",
        loc,
      );
    this.wake = Number.POSITIVE_INFINITY;
    this.epoch++;
    if (to <= this.cyc) return;
    const before = watch?.map((w) => w(f));
    this.skip(to);
    this.bus.service();
    this.retime();
    if (watch && before && watch.some((w, i) => w(f) !== before[i]))
      throw new Timeout(
        `Este laço espera \`${names}\` mudar numa interrupção, mas a variável não é \`volatile\`. Com otimização ligada, o compilador lê o valor uma vez só e o laço nunca termina na placa. Declare como \`volatile\`.`,
        loc,
      );
  }
  /** Avisa que o valor lido agora muda no instante `t`. */
  until(t: number) {
    if (t < this.wake) this.wake = t;
  }

  // ---------- argumentos variáveis ----------

  /** `va_start`: devolve o valor guardado no `va_list`. */
  openArgs(id: number): number {
    const a = this.va[id - 1];
    this.vas.push({ args: a?.args ?? [], types: a?.types ?? [], i: 0 });
    return VA + this.vas.length;
  }
  argList(h: number, loc: Loc) {
    const v = this.vas[h - VA - 1];
    if (!v)
      throw new Fault(
        "Este `va_list` não foi iniciado com `va_start`.",
        "va_arg on uninitialized va_list",
        loc,
      );
    return v;
  }
  copyArgs(h: number, loc: Loc): number {
    this.vas.push({ ...this.argList(h, loc) });
    return VA + this.vas.length;
  }
  nextArg(h: number, t: CType, loc: Loc): number {
    const v = this.argList(h, loc);
    const got = v.types[v.i];
    const x = v.args[v.i];
    if (got === undefined || x === undefined)
      throw new Fault(
        `\`va_arg\` pediu o ${v.i + 1}º argumento variável, mas a chamada só passou ${v.args.length}.`,
        "va_arg reads past the last argument",
        loc,
      );
    const kind = (y: CType) => (y.k === "float" ? "f" : "i");
    if (kind(got) !== kind(t) || (t.k === "int" && t.size < 4))
      throw new Fault(
        `\`va_arg\` pediu \`${typeName(t)}\`, mas o argumento chegou como \`${typeName(unqual(got))}\`. Nos argumentos variáveis, tipos menores que \`int\` viram \`int\` e \`float\` vira \`double\`.`,
        `'${typeName(t)}' is promoted when passed through '...'`,
        loc,
      );
    v.i++;
    this.mut++;
    return convert(got, t, loc)?.(x) ?? x;
  }

  exit(code: number): never {
    throw new Exit(code);
  }
}
