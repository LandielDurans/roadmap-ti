// Contas do osciloscópio: nível num instante, última onda completa e desenho do traço.
import type { PinTrace } from "@/application/practice/runner";

type Events = PinTrace["events"];

/** Nível no instante. Antes da primeira mudança o pino está em 0. */
export function levelAt(events: Events, atMs: number): 0 | 1 {
  let level: 0 | 1 = 0;
  for (const e of events) {
    if (e.atMs > atMs) break;
    level = e.level;
  }
  return level;
}

export interface Wave {
  periodMs: number;
  /** Parte do período em nível alto, de 0 a 1. */
  duty: number;
}
/** Última onda completa (subida, descida, subida) até o instante, se o pino ainda oscila. */
export function waveAt(events: Events, atMs: number): Wave | null {
  const edges = events.filter((e, i) => e.level !== (events[i - 1]?.level ?? 0));
  for (let i = edges.length - 1; i >= 2; i--) {
    const [up, down, next] = [edges[i - 2], edges[i - 1], edges[i]];
    if (!up || !down || !next || next.level !== 1 || next.atMs > atMs) continue;
    const periodMs = next.atMs - up.atMs;
    return periodMs > 0 && atMs - next.atMs <= periodMs * 1.5
      ? { periodMs, duty: (down.atMs - up.atMs) / periodMs }
      : null;
  }
  return null;
}

/** Mudança mais próxima antes ou depois do instante, em qualquer canal. */
export function nextEdge(traces: readonly PinTrace[], atMs: number, dir: 1 | -1): number | null {
  const all = traces.flatMap((t) => t.events.map((e) => e.atMs));
  const side = all.filter((ms) => (dir > 0 ? ms > atMs + 1e-6 : ms < atMs - 1e-6));
  if (side.length === 0) return null;
  return dir > 0 ? Math.min(...side) : Math.max(...side);
}

/**
 * Traço em SVG numa janela de tempo. Com mais mudanças do que pixels, várias caem na mesma coluna
 * e viram uma barra cheia, como num osciloscópio de verdade.
 */
export function tracePath(
  events: Events,
  from: number,
  to: number,
  width: number,
  high: number,
  low: number,
): string {
  const x = (ms: number) =>
    Math.round((((ms - from) / (to - from)) * width + Number.EPSILON) * 10) / 10;
  let level = levelAt(events, from);
  let d = `M0 ${level ? high : low}`;
  let lastX = 0;
  let crowded = false;
  for (const e of events) {
    if (e.atMs <= from || e.level === level) continue;
    if (e.atMs > to) break;
    level = e.level;
    const at = x(e.atMs);
    if (at - lastX < 0.5) {
      if (!crowded) d += `V${high}V${low}`;
      crowded = true;
      continue;
    }
    if (crowded) d += `V${level ? low : high}`;
    d += `H${at}V${level ? high : low}`;
    lastX = at;
    crowded = false;
  }
  return `${d}${crowded ? `V${level ? high : low}` : ""}H${width}`;
}

const MS = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
/** 1500 → "1,5 s"; 0.25 → "250 µs". */
export function time(ms: number): string {
  if (Math.abs(ms) >= 1000) return `${MS.format(ms / 1000)} s`;
  if (Math.abs(ms) < 1 && ms !== 0) return `${MS.format(ms * 1000)} µs`;
  return `${MS.format(ms)} ms`;
}
export function frequency(periodMs: number): string {
  const hz = 1000 / periodMs;
  return hz >= 1000 ? `${MS.format(hz / 1000)} kHz` : `${MS.format(hz)} Hz`;
}
