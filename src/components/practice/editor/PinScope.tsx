"use client";
// Osciloscópio dos pinos: mostra o que o programa fez, no tempo da simulação.
import { useId, useState } from "react";
import type { PinTrace } from "@/application/practice/runner";
import { Icon } from "@/components/ui/icons";
import type { BoardSpec } from "@/domain/lesson";
import { frequency, levelAt, nextEdge, time, tracePath, waveAt } from "./scope";

const W = 1000;
const H = 56;
const ZOOMS = [1, 2, 5, 10, 20, 50, 100] as const;

export function PinScope({
  pins,
  board,
}: {
  pins: readonly PinTrace[];
  board: BoardSpec | undefined;
}) {
  const id = useId();
  const total =
    board?.durationMs ?? Math.max(1, ...pins.flatMap((p) => p.events.map((e) => e.atMs))) * 1.05;
  const [at, setAt] = useState(total / 2);
  const [mark, setMark] = useState<number | null>(null);
  const [zoom, setZoom] = useState(0);
  const span = total / (ZOOMS[zoom] ?? 1);
  // Janela centrada no cursor, sem passar das pontas.
  const from = Math.min(Math.max(0, at - span / 2), total - span);
  const to = from + span;
  const x = (ms: number) => ((ms - from) / span) * W;

  // O motor já traz as entradas, com o nível real do pino (um pull-up começa em alto). O enunciado
  // só diz quais são; o traço dele não serve, porque não conhece o nível de repouso.
  const inputPins = new Set(board?.inputs?.map((i) => i.pin));
  const channels = pins.map((t) => ({ t, input: inputPins.has(t.pin) }));
  const edge = (dir: 1 | -1) => () => {
    const ms = nextEdge(
      channels.map((c) => c.t),
      at,
      dir,
    );
    if (ms !== null) setAt(ms);
  };

  return (
    <section className="ide-panel ide-scope" aria-label="Osciloscópio">
      <h4>Osciloscópio</h4>
      <div className="ide-scope-rows">
        {channels.map(({ t, input }) => {
          const wave = input ? null : waveAt(t.events, at);
          return (
            <div key={`${input}${t.pin}`} className="ide-scope-row" data-input={input || undefined}>
              <p>
                <strong>{t.label}</strong>
                <span>{levelAt(t.events, at) ? "alto" : "baixo"}</span>
                {wave ? (
                  <span>
                    {time(wave.periodMs)} · {frequency(wave.periodMs)} ·{" "}
                    {Math.round(wave.duty * 100)}% alto
                  </span>
                ) : null}
              </p>
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
                <path className="ide-scope-grid" d={GRID} />
                {mark !== null && mark >= from && mark <= to ? (
                  <path className="ide-scope-mark" d={`M${x(mark)} 0V${H}`} />
                ) : null}
                <path className="ide-scope-trace" d={tracePath(t.events, from, to, W, 8, H - 8)} />
                <path className="ide-scope-cursor" d={`M${x(at)} 0V${H}`} />
              </svg>
            </div>
          );
        })}
      </div>
      <div className="ide-scope-axis" aria-hidden="true">
        <span>{time(from)}</span>
        <span>{time(from + span / 2)}</span>
        <span>{time(to)}</span>
      </div>
      <div className="ide-scope-time">
        <label htmlFor={`${id}-t`}>
          Cursor <output>{time(at)}</output>
          {mark !== null ? (
            <output> · distância até a marca: {time(Math.abs(at - mark))}</output>
          ) : null}
        </label>
        <input
          id={`${id}-t`}
          type="range"
          min={0}
          max={total}
          step={total / 1000}
          value={at}
          aria-valuetext={`${time(at)}. ${channels
            .map((c) => `${c.t.label} ${levelAt(c.t.events, at) ? "alto" : "baixo"}`)
            .join(", ")}`}
          onChange={(e) => setAt(Number(e.target.value))}
        />
      </div>
      <div className="ide-scope-tools">
        <button type="button" className="btn" onClick={edge(-1)}>
          <Icon name="arrowRight" size={18} className="ide-flip" />
          Mudança anterior
        </button>
        <button type="button" className="btn" onClick={edge(1)}>
          Próxima mudança
          <Icon name="arrowRight" size={18} />
        </button>
        <button type="button" className="btn" onClick={() => setMark(mark === null ? at : null)}>
          {mark === null ? "Marcar aqui" : "Tirar a marca"}
        </button>
        <fieldset className="ide-scope-zoom">
          <legend className="sr-only">Aproximação</legend>
          <button
            type="button"
            className="btn"
            aria-label="Afastar"
            disabled={zoom === 0}
            onClick={() => setZoom(zoom - 1)}
          >
            −
          </button>
          <output>{ZOOMS[zoom]}x</output>
          <button
            type="button"
            className="btn"
            aria-label="Aproximar"
            disabled={zoom === ZOOMS.length - 1}
            onClick={() => setZoom(zoom + 1)}
          >
            +
          </button>
        </fieldset>
      </div>
    </section>
  );
}

const GRID = Array.from({ length: 9 }, (_, i) => `M${((i + 1) * W) / 10} 0V${H}`).join("");
