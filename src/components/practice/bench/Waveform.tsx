"use client";
import { type KeyboardEvent, type PointerEvent, useLayoutEffect, useRef, useState } from "react";
import { niceTicks } from "@/engines/electronics/curves";
import { type Channel, levelAt, type Sample, type Wave } from "@/engines/electronics/signal";
import { formatSI } from "@/engines/electronics/units";
import { useWidth } from "./hooks";

const HANDLE = 34;
const RULER = 22;
const HIGH = 14;
const LOW = 44;
const SNAP_PX = 14;
type CursorId = "A" | "B";

const yOf = (level: 0 | 1 | "z") => (level === 1 ? HIGH : level === 0 ? LOW : (HIGH + LOW) / 2);
const time = (t: number) => formatSI(t, "s", 4, true);

const SHORT: Record<string, string> = { START: "S", ACK: "A", NACK: "N", STOP: "P" };

/** Analisador lógico: a onda rola na horizontal, os cursores A e B medem o tempo entre bordas. */
export function Waveform({
  wave,
  samples,
  dataRows,
  decoded,
}: {
  wave: Wave;
  samples: readonly Sample[];
  /** Canais de dados: só neles a leitura vira ponto. */
  dataRows: readonly number[];
  /** Mostra o que cada trecho quer dizer. */
  decoded: boolean;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const view = useWidth(scroller, 260);
  const fit = view / (wave.duration / wave.bit);
  const [wanted, setWanted] = useState(18);
  const perBit = Math.max(fit, wanted);
  const scale = perBit / wave.bit;
  const width = Math.round(wave.duration * scale);

  const [cursors, setCursors] = useState({ A: wave.duration * 0.06, B: wave.duration * 0.3 });
  const [active, setActive] = useState<CursorId>("A");
  const [row, setRow] = useState(0);
  const current = wave.channels[row] ?? wave.channels[0];

  // Zoom em torno do cursor ativo: sem isso a borda que se estava olhando foge da tela.
  const anchor = useRef<{ t: number; x: number } | null>(null);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && anchor.current) el.scrollLeft = anchor.current.t * scale - anchor.current.x;
    anchor.current = null;
  }, [scale]);
  const zoom = (next: number) => {
    const el = scroller.current;
    if (el) {
      const x = cursors[active] * scale - el.scrollLeft;
      const inside = x >= 0 && x <= view;
      const keep = inside ? x : view / 2;
      anchor.current = { t: (el.scrollLeft + keep) / scale, x: keep };
    }
    setWanted(Math.min(160, Math.max(fit, next)));
  };

  const place = (id: CursorId, t: number) => {
    const clamped = Math.min(wave.duration, Math.max(0, t));
    setCursors((c) => ({ ...c, [id]: clamped }));
    return clamped;
  };
  const reveal = (t: number) => {
    const el = scroller.current;
    if (!el) return;
    const x = t * scale;
    if (x < el.scrollLeft + 24 || x > el.scrollLeft + view - 24) el.scrollLeft = x - view / 2;
  };
  const step = (id: CursorId, dir: 1 | -1) => {
    const t = cursors[id];
    const eps = wave.bit * 1e-4;
    const edges = current?.edges.map((e) => e.t) ?? [];
    const next = dir === 1 ? edges.find((e) => e > t + eps) : edges.findLast((e) => e < t - eps);
    if (next !== undefined) reveal(place(id, next));
    setActive(id);
  };
  /** Tempo sob o ponteiro, puxado para a borda mais próxima da linha em que ele está. */
  const pointed = (e: { clientX: number; clientY: number }, svg: SVGSVGElement): number => {
    const box = svg.getBoundingClientRect();
    const t = (e.clientX - box.left) / scale;
    const index = Math.floor((e.clientY - box.top - HANDLE - RULER) / rowH);
    const near = (wave.channels[index]?.edges ?? wave.channels.flatMap((c) => c.edges)).reduce<
      number | null
    >((best, x) => (Math.abs(x.t - t) < Math.abs((best ?? 1e9) - t) ? x.t : best), null);
    return near !== null && Math.abs(near - t) * scale <= SNAP_PX ? near : t;
  };
  const drag = (id: CursorId) => (e: PointerEvent<SVGGElement>) => {
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    if (e.type === "pointerdown") {
      e.currentTarget.setPointerCapture(e.pointerId);
      setActive(id);
    } else if (e.currentTarget.hasPointerCapture(e.pointerId)) place(id, pointed(e, svg));
  };
  const onKey = (id: CursorId) => (e: KeyboardEvent) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key] as 1 | -1 | undefined;
    if (dir && e.shiftKey) reveal(place(id, cursors[id] + (dir * wave.bit) / 20));
    else if (dir) step(id, dir);
    else if (e.key === "Home" || e.key === "End")
      reveal(place(id, e.key === "Home" ? 0 : wave.duration));
    else if (e.key === "ArrowDown") setRow((r) => Math.min(wave.channels.length - 1, r + 1));
    else if (e.key === "ArrowUp") setRow((r) => Math.max(0, r - 1));
    else return;
    e.preventDefault();
  };

  const rowH = decoded ? 84 : 58;
  const rowsTop = HANDLE + RULER;
  const bottom = rowsTop + rowH * wave.channels.length;
  const height = bottom + HANDLE;
  const ticks = niceTicks(0, wave.duration, Math.max(2, width / 78));
  const delta = Math.abs(cursors.B - cursors.A);
  const cells = samples.some((s) => s.cell);

  const trace = (c: Channel) => {
    let d = `M0 ${yOf(c.start)}`;
    for (const e of c.edges) d += `H${(e.t * scale).toFixed(1)}V${yOf(e.level)}`;
    return `${d}H${width}`;
  };

  return (
    <div className="bench-logic">
      <div className="bench-logic-screen">
        <fieldset className="bench-names" style={{ paddingTop: rowsTop }}>
          <legend className="sr-only">Canal em que os cursores andam</legend>
          {wave.channels.map((c, i) => (
            <button
              key={c.name}
              type="button"
              className="bench-name"
              aria-pressed={i === row}
              data-ch={(i % 2) + 1}
              style={{ height: rowH }}
              onClick={() => setRow(i)}
            >
              {c.name}
            </button>
          ))}
        </fieldset>
        <div ref={scroller} className="bench-scroll">
          {/* biome-ignore lint/a11y/useSemanticElements: SVG não aceita fieldset */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: o teclado usa os cursores e os botões */}
          <svg
            width={width}
            height={height}
            role="group"
            aria-label="Forma de onda com os cursores A e B"
            onClick={(e) => place(active, pointed(e, e.currentTarget))}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line
                  className="bench-grid"
                  x1={t * scale}
                  x2={t * scale}
                  y1={rowsTop - 6}
                  y2={bottom}
                />
                <text x={t * scale + 4} y={rowsTop - 8}>
                  {t > 0 && t * scale + time(t).length * 8 + 6 < width ? time(t) : ""}
                </text>
              </g>
            ))}
            {cells
              ? samples.map((s, i) => {
                  const w = ((s.to ?? 0) - (s.from ?? 0)) * scale;
                  return (
                    <g key={s.t}>
                      <rect
                        className="bench-cell"
                        data-odd={i % 2 === 1}
                        x={(s.from ?? 0) * scale}
                        width={w}
                        y={rowsTop}
                        height={rowH}
                      />
                      {w >= 12 ? (
                        <text
                          className="bench-cell-name"
                          x={s.t * scale}
                          y={rowsTop + 56}
                          textAnchor="middle"
                        >
                          {s.cell}
                        </text>
                      ) : null}
                    </g>
                  );
                })
              : samples.map((s) => (
                  <line
                    key={s.t}
                    className="bench-sample"
                    x1={s.t * scale}
                    x2={s.t * scale}
                    y1={rowsTop}
                    y2={bottom}
                  />
                ))}
            {wave.channels.map((c, i) => (
              <g key={c.name} transform={`translate(0 ${rowsTop + i * rowH})`}>
                <line className="bench-grid" x1={0} x2={width} y1={rowH} y2={rowH} />
                <path className={`bench-trace bench-ch${(i % 2) + 1}`} d={trace(c)} />
                {(dataRows.includes(i) ? samples : []).map((s) => (
                  <circle
                    key={s.t}
                    className="bench-dot"
                    cx={s.t * scale}
                    cy={yOf(levelAt(c, s.t - wave.bit * 0.01))}
                    r={3.5}
                  />
                ))}
              </g>
            ))}
            {decoded
              ? wave.spans.map((s) => {
                  const w = (s.to - s.from) * scale;
                  // Sem espaço vale a abreviação da norma do I2C, e depois nada: aproximar mostra.
                  const text =
                    [s.label, SHORT[s.label] ?? ""].find((t) => t.length * 7.9 + 6 <= w) ?? "";
                  return (
                    <g
                      key={`${s.channel}-${s.from}`}
                      transform={`translate(${s.from * scale} ${rowsTop + s.channel * rowH + 56})`}
                    >
                      <rect
                        className="bench-span"
                        x={1}
                        width={Math.max(1, w - 2)}
                        height={22}
                        rx={3}
                      />
                      <text className="bench-span-name" x={w / 2} y={16} textAnchor="middle">
                        {text}
                      </text>
                    </g>
                  );
                })
              : null}
            {(["A", "B"] as const).map((id) => {
              const x = cursors[id] * scale;
              const top = id === "A";
              // Perto das pontas a bandeira entra na tela em vez de ser cortada.
              const flag = Math.min(width - 14, Math.max(14, x)) - x;
              return (
                <g
                  key={id}
                  className="bench-cursor"
                  data-active={id === active}
                  transform={`translate(${x} 0)`}
                  role="slider"
                  tabIndex={0}
                  aria-label={`Cursor ${id}, nas bordas de ${current?.name}`}
                  aria-valuemin={0}
                  aria-valuemax={Math.round(wave.duration * 1e9)}
                  aria-valuenow={Math.round(cursors[id] * 1e9)}
                  aria-valuetext={`${time(cursors[id])}. ${wave.channels
                    .map((c) => `${c.name} em ${levelName(levelAt(c, cursors[id]))}`)
                    .join(", ")}`}
                  onKeyDown={onKey(id)}
                  onFocus={() => setActive(id)}
                  onPointerDown={drag(id)}
                  onPointerMove={drag(id)}
                  onClick={(e) => e.stopPropagation()}
                >
                  <line y1={top ? HANDLE - 6 : rowsTop - 6} y2={top ? bottom : bottom + 6} />
                  <rect
                    className="bench-hit"
                    x={flag - 22}
                    y={top ? 0 : bottom - 6}
                    width={44}
                    height={HANDLE + 10}
                  />
                  <rect x={flag - 13} y={top ? 4 : bottom + 6} width={26} height={24} rx={4} />
                  <text x={flag} y={top ? 21 : bottom + 23} textAnchor="middle">
                    {id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="bench-readout">
        <p>
          <span>Δt, de A a B</span>
          <b>{time(delta)}</b>
        </p>
        <p>
          <span>1/Δt</span>
          <b>{delta > 0 ? formatSI(1 / delta, "Hz", 4, true) : "–"}</b>
        </p>
        <p>
          <span>A em</span>
          <b>{time(cursors.A)}</b>
        </p>
        <p>
          <span>B em</span>
          <b>{time(cursors.B)}</b>
        </p>
      </div>

      <div className="bench-tools">
        <fieldset>
          <legend className="sr-only">Cursor</legend>
          {(["A", "B"] as const).map((id) => (
            <button
              key={id}
              type="button"
              className="bench-key-btn"
              aria-pressed={id === active}
              aria-label={`Mover o cursor ${id}`}
              onClick={() => {
                setActive(id);
                reveal(cursors[id]);
              }}
            >
              {id}
            </button>
          ))}
          <button type="button" className="bench-key-btn" onClick={() => step(active, -1)}>
            <span aria-hidden="true">‹</span>
            <span className="sr-only">Borda anterior de {current?.name}</span>
          </button>
          <button type="button" className="bench-key-btn" onClick={() => step(active, 1)}>
            <span aria-hidden="true">›</span>
            <span className="sr-only">Próxima borda de {current?.name}</span>
          </button>
          <span className="bench-tools-name">
            borda em <b>{current?.name}</b>
          </span>
        </fieldset>
        <fieldset>
          <legend className="sr-only">Zoom</legend>
          <button
            type="button"
            className="bench-key-btn"
            aria-label="Afastar"
            disabled={perBit <= fit * 1.001}
            onClick={() => zoom(perBit / 1.6)}
          >
            −
          </button>
          <button
            type="button"
            className="bench-key-btn"
            aria-label="Aproximar"
            disabled={perBit >= 160}
            onClick={() => zoom(perBit * 1.6)}
          >
            +
          </button>
          <button type="button" className="bench-key-btn bench-key-wide" onClick={() => zoom(0)}>
            Tudo
          </button>
        </fieldset>
      </div>

      <details className="bench-edges">
        <summary>Transições em texto</summary>
        <div>
          {wave.channels.map((c) => (
            <p key={c.name}>
              <b>{c.name}</b>: começa em {levelName(c.start)}
              {c.edges.map((e) => `; ${time(e.t)} vai a ${levelName(e.level)}`).join("")}.
            </p>
          ))}
        </div>
      </details>
    </div>
  );
}

const levelName = (l: 0 | 1 | "z") => (l === "z" ? "alta impedância" : String(l));
