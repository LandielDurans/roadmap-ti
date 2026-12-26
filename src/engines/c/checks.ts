// Confere o que aconteceu num pino e conta, em números, o que foi medido.
import type { PinCheck } from "@/domain/lesson";
import { type Board, MS } from "./board";

const num = (v: number, digits = 2) =>
  v.toLocaleString("pt-BR", { maximumFractionDigits: digits, useGrouping: false });
const ms = (v: number) =>
  v < 0.1 && v > 0 ? `${num(v * 1000, 1)} µs` : `${num(v, v < 10 ? 3 : 1)} ms`;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/** Por que o pino não se mexeu, quando dá para saber. */
function why(b: Board, pin: number): string {
  if (b.wasOutput.has(pin)) return "";
  const name = b.name(pin);
  const line = (l?: { line: number; from: string }) =>
    l?.from === "pessoa" ? ` (linha ${l.line})` : "";
  const port = `GPIO${"ABC"[pin >> 4]}`;
  const g = b.gated.get(port);
  if (g)
    return ` O programa escreveu em \`${port}->${g.reg}\`${line(g.loc)} com o clock do ${port} desligado, e a escrita foi ignorada: ligue antes o bit dele em \`RCC->AHBENR\`.`;
  const w = b.wroteInput.get(pin);
  if (w)
    return b.arduino
      ? ` O programa escreve no ${name}${line(w)}, mas ele nunca virou saída: falta \`pinMode(${pin}, OUTPUT)\`.`
      : ` O programa escreve em ${name}${line(w)}, mas ele continua como entrada: configure os dois bits dele em \`${port}->MODER\` para 01.`;
  const other = [...b.wasOutput].map((p) => b.name(p));
  return other.length
    ? ` A medição é no ${name}, e o programa só usou como saída: ${other.join(", ")}.`
    : ` O ${name} nunca foi configurado como saída.`;
}

export function checkPin(
  b: Board,
  c: PinCheck,
  hint?: string,
): { pass: boolean; expected: string; got: string; hint?: string } {
  const edges = (b.edges[c.pin] ?? []).map((t) => t / MS);
  const end = b.spec.durationMs;
  const name = b.name(c.pin);
  const done = (pass: boolean, expected: string, got: string) => ({
    pass,
    expected,
    got: pass ? got : got + why(b, c.pin),
    ...(hint !== undefined && { hint }),
  });
  /** Duração de cada nível, só dos trechos que começam e terminam com uma borda. */
  const spans = edges
    .slice(1)
    .map((t, i) => ({ high: i % 2 === 0, len: t - (edges[i] as number) }));
  const still =
    edges.length === 0
      ? "ficou em 0 o tempo todo"
      : `mudou de nível ${edges.length === 1 ? "uma vez" : "duas vezes"} só, em ${edges.map((t) => ms(t)).join(" e ")}`;

  switch (c.check) {
    case "alterna": {
      const want = c.halfPeriodMs;
      const slack = (want * c.tolerancePct) / 100;
      const expected = `${name} muda de nível a cada ${ms(want)} (${num(500 / want)} Hz), com folga de ${num(c.tolerancePct)}%`;
      if (spans.length < 2) return done(false, expected, `${name} ${still}.`);
      const high = spans.filter((s) => s.high).map((s) => s.len);
      const low = spans.filter((s) => !s.high).map((s) => s.len);
      const got = `${name} fica ${ms(mean(high))} em 1 e ${ms(mean(low))} em 0`;
      const bad = spans.findIndex((s) => Math.abs(s.len - want) > slack + 1e-6);
      if (bad >= 0) {
        const odd = spans[bad] as { len: number; high: boolean };
        const steady = spans.every(
          (s) => Math.abs(s.len - (s.high ? mean(high) : mean(low))) < slack + 1e-6,
        );
        return done(
          false,
          expected,
          steady
            ? `${got}.`
            : `${got}, em média. O primeiro trecho fora da folga dura ${ms(odd.len)} e começa em ${ms(edges[bad] as number)}.`,
        );
      }
      const last = end - (edges[edges.length - 1] as number);
      if (last > want + slack)
        return done(false, expected, `${got}, mas para de alternar em ${ms(end - last)}.`);
      const first = edges[0] as number;
      if (first > Math.max(2 * (want + slack), end / 2))
        return done(false, expected, `${got}, mas só começa a alternar em ${ms(first)}.`);
      return done(true, expected, `${got}.`);
    }
    case "nivel": {
      const n = edges.filter((t) => t <= c.atMs).length;
      const level = n & 1;
      const last = edges[n - 1];
      return done(
        level === c.level,
        `${name} em ${c.level} no instante ${ms(c.atMs)}`,
        `${name} em ${level}${last === undefined ? ", sem nunca ter mudado" : `, desde ${ms(last)}`}.`,
      );
    }
    case "bordas": {
      const ups = edges.filter((_, i) => i % 2 === 0);
      const list = ups.slice(0, 6).map((t) => ms(t));
      return done(
        ups.length === c.count,
        `${name} sobe de 0 para 1 ${c.count === 1 ? "1 vez" : `${c.count} vezes`} em ${ms(end)}`,
        ups.length === 0
          ? `${name} não subiu nenhuma vez.`
          : `${ups.length === 1 ? "1 vez" : `${ups.length} vezes`}, em ${list.join(", ")}${ups.length > 6 ? "…" : ""}.`,
      );
    }
    case "duty": {
      const expected = `${name} em 1 durante ${num(c.pct)}% do tempo, com folga de ${num(c.tolerancePct)}%`;
      // De uma subida até a última subida: só ciclos completos.
      const ups = edges.filter((_, i) => i % 2 === 0);
      let pct = edges.length & 1 ? 100 : 0;
      let extra = "";
      if (ups.length >= 2) {
        const from = ups[0] as number;
        const to = ups[ups.length - 1] as number;
        let on = 0;
        for (let i = 0; i + 1 < edges.length; i += 2)
          if ((edges[i + 1] as number) <= to) on += (edges[i + 1] as number) - (edges[i] as number);
        pct = (100 * on) / (to - from);
        extra = `, num ciclo de ${ms((to - from) / (ups.length - 1))}`;
      }
      return done(
        Math.abs(pct - c.pct) <= c.tolerancePct + 1e-6,
        expected,
        `${name} em 1 durante ${num(pct, 1)}% do tempo${extra}.`,
      );
    }
  }
}
