"use client";
import { type PointerEvent, useRef, useState } from "react";
import type { Axis, Chart, Point } from "@/engines/electronics/curves";
import { formatSI } from "@/engines/electronics/units";
import { useWidth } from "./hooks";

const H = 200;
const PAD = { top: 26, right: 20, bottom: 26, left: 46 };

/** Marca do eixo sem a unidade, que já está no título do eixo: 10000 → "10k". */
function tick(v: number, axis: Axis): string {
  if (axis.unit === "dB") return String(v).replace("-", "−");
  const top = formatSI(axis.log ? v : axis.max, axis.unit);
  const prefix = /([GMkmµnp]?)[A-Za-zΩ]+$/.exec(top.replace(axis.unit, "x"))?.[1] ?? "";
  const scale = { G: 1e9, M: 1e6, k: 1e3, "": 1, m: 1e-3, µ: 1e-6, n: 1e-9, p: 1e-12 }[prefix] ?? 1;
  const n = String(Number((v / scale).toPrecision(3))).replace(".", ",");
  return axis.log ? `${n}${prefix}` : n;
}
/** Unidade do eixo linear com o prefixo das marcas: "ms", "mA". */
function axisUnit(axis: Axis): string {
  if (axis.log || axis.unit === "dB") return axis.unit;
  return formatSI(axis.max, axis.unit).split(" ")[1] ?? axis.unit;
}

const at = (points: readonly Point[], x: number): number | null => {
  for (const [i, b] of points.entries()) {
    const a = points[i - 1];
    if (a && x >= a[0] && x <= b[0] && b[0] > a[0])
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  }
  return null;
};

/** Tela de osciloscópio: grade, curvas, ponto de operação e leitura sob o ponteiro. */
export function Plot({ chart }: { chart: Chart }) {
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box);
  const [hover, setHover] = useState<number | null>(null);
  const { x, y } = chart;
  const w = Math.max(120, width - PAD.left - PAD.right);
  const h = H - PAD.top - PAD.bottom;
  const scale = (a: Axis, v: number) =>
    a.log ? Math.log(v / a.min) / Math.log(a.max / a.min) : (v - a.min) / (a.max - a.min);
  const px = (v: number) => PAD.left + scale(x, v) * w;
  const py = (v: number) => PAD.top + (1 - scale(y, v)) * h;
  const path = (points: readonly Point[]) =>
    points.map(([a, b], i) => `${i ? "L" : "M"}${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join("");

  const main = chart.lines.find((l) => l.channel === 1);
  const hovered = hover === null || !main ? null : at(main.points, hover);
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const k = (e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.left) / w;
    if (k < 0 || k > 1) setHover(null);
    else setHover(x.log ? x.min * (x.max / x.min) ** k : x.min + k * (x.max - x.min));
  };
  const { zone } = chart;
  // Marcas que caberiam umas em cima das outras saem alternadas.
  const every = w / x.ticks.length < 34 ? 2 : 1;

  return (
    <figure className="bench-plot">
      <figcaption>{chart.title}</figcaption>
      <div ref={box} className="bench-screen">
        <svg
          width={width}
          height={H}
          viewBox={`0 0 ${width} ${H}`}
          role="img"
          aria-label={`${chart.title}. ${chart.summary}`}
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => setHover(null)}
        >
          {zone ? (
            <rect
              className="bench-zone"
              x={zone.axis === "x" ? px(zone.from) : PAD.left}
              width={zone.axis === "x" ? Math.max(0, px(zone.to) - px(zone.from)) : w}
              y={zone.axis === "y" ? py(zone.to) : PAD.top}
              height={zone.axis === "y" ? Math.max(0, py(zone.from) - py(zone.to)) : h}
            />
          ) : null}
          {x.ticks.map((t, i) => (
            <g key={t}>
              <line className="bench-grid" x1={px(t)} x2={px(t)} y1={PAD.top} y2={PAD.top + h} />
              {i % every === 0 ? (
                <text x={px(t)} y={H - 8} textAnchor="middle">
                  {tick(t, x)}
                </text>
              ) : null}
            </g>
          ))}
          {y.ticks.map((t) => (
            <g key={t}>
              <line className="bench-grid" x1={PAD.left} x2={PAD.left + w} y1={py(t)} y2={py(t)} />
              <text x={PAD.left - 8} y={py(t) + 4} textAnchor="end">
                {tick(t, y)}
              </text>
            </g>
          ))}
          <text x={PAD.left} y={16}>
            {y.label} ({axisUnit(y)})
          </text>
          <text x={PAD.left + w} y={16} textAnchor="end">
            {x.label} ({axisUnit(x)})
          </text>
          {chart.guides.map((g) =>
            g.axis === "y" ? (
              <g key={g.label} className="bench-guide">
                <line x1={PAD.left} x2={PAD.left + w} y1={py(g.at)} y2={py(g.at)} />
                <text x={PAD.left + w - 6} y={py(g.at) - 5} textAnchor="end">
                  {g.label}
                </text>
              </g>
            ) : (
              <g key={g.label} className="bench-guide">
                <line x1={px(g.at)} x2={px(g.at)} y1={PAD.top} y2={PAD.top + h} />
                <text x={px(g.at) + 6} y={PAD.top + h - 8}>
                  {g.label}
                </text>
              </g>
            ),
          )}
          {chart.lines.map((l) => (
            <path key={l.label} className={`bench-trace bench-ch${l.channel}`} d={path(l.points)} />
          ))}
          {hovered !== null && hover !== null ? (
            <g className="bench-cross">
              <line x1={px(hover)} x2={px(hover)} y1={PAD.top} y2={PAD.top + h} />
              <circle cx={px(hover)} cy={py(hovered)} r={4} />
            </g>
          ) : null}
          {chart.marks.map((m) => {
            const left = px(m.x) > PAD.left + w * 0.6;
            // Embaixo quando falta espaço em cima ou quando a guia já escreveu ali.
            const low =
              py(m.y) < PAD.top + 22 ||
              chart.guides?.some((g) => g.axis === "y" && Math.abs(py(g.at) - py(m.y)) < 12);
            return (
              <g key={`${m.label}-${m.y}`} className="bench-mark">
                <circle cx={px(m.x)} cy={py(m.y)} r={5} />
                <text
                  x={px(m.x) + (left ? -10 : 10)}
                  y={py(m.y) + (low ? 20 : -9)}
                  textAnchor={left ? "end" : "start"}
                >
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="bench-legend" aria-hidden="true">
          {hovered !== null && hover !== null ? (
            <span>
              {formatSI(hover, x.unit)}: <b>{formatSI(hovered, y.unit)}</b>
            </span>
          ) : chart.lines.length > 1 ? (
            chart.lines.map((l) => (
              <span key={l.label} className={`bench-key bench-ch${l.channel}`}>
                {l.label}
              </span>
            ))
          ) : (
            <span>{chart.summary}</span>
          )}
        </p>
      </div>
    </figure>
  );
}
