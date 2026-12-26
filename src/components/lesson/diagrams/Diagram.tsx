"use client";
// Os oito diagramas da aula. O texto é HTML (quebra linha, é selecionável e lido em ordem); só as
// ligações são SVG. Cada um tem uma disposição larga e uma estreita, escolhida pela largura real.
import type { CSSProperties, ReactNode } from "react";
import { RichText } from "@/components/ui/RichText";
import type { Diagram as DiagramData, TreeNode } from "@/domain/lesson";
import { useBoxes, useReveal, useWidth } from "../hooks";
import { edgePath, flowFits, laneOf, mergingEdges, nearestGap, rankNodes } from "./flow";
import { chunkSignal, waveLayout, wavePath } from "./wave";

type Of<T extends DiagramData["type"]> = Extract<DiagramData, { type: T }>;
const order = (i: number) => ({ "--i": i }) as CSSProperties;

function Arrow({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <path
      className="dg-tip"
      d="M0 0 L-9 -5 L-9 5 Z"
      transform={`translate(${x} ${y}) rotate(${angle})`}
    />
  );
}

function Fluxo({ d }: { d: Of<"fluxo"> }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const ranks = rankNodes(d);
  const labels = d.edges.some((e) => e.label);
  const horizontal =
    d.direction === "horizontal" &&
    width >= ranks.length * 132 + (ranks.length - 1) * (labels ? 132 : 44);
  const rankOf = new Map(ranks.flatMap((r, i) => r.map((n): [string, number] => [n.id, i])));
  const lanes = d.edges.map((e) => laneOf(rankOf.get(e.from) ?? 0, rankOf.get(e.to) ?? 0));
  const merge = mergingEdges(d, lanes);
  const listed = width > 0 && !horizontal && !flowFits(ranks, lanes, width);
  const m = useBoxes(ref, `${horizontal}-${listed}-${width}`);
  const name = new Map(d.nodes.map((n) => [n.id, n.label]));
  const wires = m
    ? d.edges.flatMap((e, k) => {
        const [a, b] = [m.boxes.get(e.from), m.boxes.get(e.to)];
        const lane = lanes[k] ?? "direta";
        if (!a || !b) return [];
        // A faixa "antes" passa do lado do primeiro nó da fileira; "depois", do último.
        const hidden = (id: string) =>
          ranks[rankOf.get(id) ?? 0]?.at(lane === "antes" ? 0 : -1)?.id !== id;
        const p = edgePath(a, b, horizontal, lane, m, {
          elbow: labels,
          merge: merge[k],
          blocked: { from: hidden(e.from), to: hidden(e.to) },
        });
        if (!horizontal && lane !== "direta") p.label.y = nearestGap(p.label.y, ranks, m.boxes);
        return [{ e, lane, p }];
      })
    : [];
  if (listed)
    return (
      <div ref={ref}>
        <ol className="dg-steps">
          {ranks.flat().map((n, k) => (
            <li key={n.id} className="dg-in" style={order(k)}>
              <span className="dg-route">
                <RichText text={n.label} />
              </span>
              {n.hint ? (
                <span className="dg-next">
                  <RichText text={n.hint} />
                </span>
              ) : null}
              {d.edges
                .filter((e) => e.from === n.id)
                .map((e) => (
                  <span key={e.to} className="dg-next">
                    <span aria-hidden="true">→ </span>
                    <span className="sr-only">leva a </span>
                    <RichText text={name.get(e.to) ?? ""} />
                    {e.label ? ` (${e.label})` : ""}
                  </span>
                ))}
            </li>
          ))}
        </ol>
      </div>
    );
  let i = 0;
  return (
    <div
      ref={ref}
      className="dg-flow"
      data-dir={horizontal ? "h" : "v"}
      data-labels={labels || undefined}
      data-before={lanes.includes("antes") || undefined}
      data-after={lanes.includes("depois") || undefined}
    >
      {ranks.map((nodes, r) => (
        <div key={nodes[0]?.id ?? r} className="dg-rank">
          {nodes.map((n) => (
            <div
              key={n.id}
              data-box={n.id}
              className="dg-node dg-in"
              data-accent={n.accent || undefined}
              style={order(i++)}
            >
              <strong>
                <RichText text={n.label} />
              </strong>
              {n.hint ? (
                <span className="dg-hint">
                  <RichText text={n.hint} />
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ))}
      {m ? (
        <svg className="dg-wires" width={m.w} height={m.h} aria-hidden="true">
          {wires.map(({ e, p }) => (
            <g key={`${e.from}>${e.to}`} style={order((rankOf.get(e.from) ?? 0) * 2 + 1)}>
              <path className="dg-wire" d={p.d} pathLength="1" />
              <Arrow {...p.tip} />
            </g>
          ))}
        </svg>
      ) : null}
      {wires.map(({ e, lane, p }) =>
        e.label ? (
          <span
            key={`${e.from}>${e.to}`}
            className="dg-tag"
            data-lane={lane}
            aria-hidden="true"
            style={{ left: p.label.x, top: p.label.y }}
          >
            {e.label}
          </span>
        ) : null,
      )}
      <ul className="sr-only">
        {d.edges.map((e) => (
          <li key={`${e.from}>${e.to}`}>
            {name.get(e.from)} leva a {name.get(e.to)}
            {e.label ? `: ${e.label}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Camadas({ d }: { d: Of<"camadas"> }) {
  return (
    <ol className="dg-layers">
      {d.layers.map((l, i) => (
        <li
          key={l.label}
          className="dg-layer dg-in"
          data-accent={l.accent || undefined}
          style={{ ...order(i), "--depth": i / Math.max(1, d.layers.length - 1) } as CSSProperties}
        >
          <strong>
            <RichText text={l.label} />
          </strong>
          {l.text ? (
            <span>
              <RichText text={l.text} />
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

function Sequencia({ d }: { d: Of<"sequencia"> }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const n = d.actors.length;
  const wide = width >= n * 150;
  const actor = (i: number) => d.actors[i] ?? "";
  if (!wide)
    return (
      <div ref={ref}>
        <ol className="dg-steps">
          {d.messages.map((m, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a mesma mensagem pode se repetir
            <li key={i} className="dg-in" data-dashed={m.dashed || undefined} style={order(i)}>
              <span className="dg-route">
                {actor(m.from)} <span aria-hidden="true">{m.from === m.to ? "↻" : "→"}</span>
                <span className="sr-only">para {m.from === m.to ? "si" : null}</span>{" "}
                {m.from === m.to ? null : actor(m.to)}
              </span>
              <RichText text={m.label} />
            </li>
          ))}
        </ol>
      </div>
    );
  return (
    <div ref={ref} className="dg-seq" style={{ "--n": n } as CSSProperties}>
      <div className="dg-actors" aria-hidden="true">
        {d.actors.map((a) => (
          <strong key={a}>{a}</strong>
        ))}
      </div>
      <ol>
        {d.messages.map((m, i) => {
          const [lo, hi] = [Math.min(m.from, m.to), Math.max(m.from, m.to)];
          const self = lo === hi;
          const last = self && lo === n - 1;
          const style = {
            ...order(i),
            // Duas colunas por ator: a seta vai do centro de um ao centro do outro.
            gridColumn: self
              ? last
                ? `${lo * 2} / span 2`
                : `${lo * 2 + 2} / span 2`
              : `${lo * 2 + 2} / ${hi * 2 + 2}`,
          } as CSSProperties;
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: a mesma mensagem pode se repetir
              key={i}
              className="dg-call dg-in"
              data-dir={self ? (last ? "self-left" : "self") : m.to > m.from ? "right" : "left"}
              data-dashed={m.dashed || undefined}
              style={style}
            >
              <span className="sr-only">
                {actor(m.from)} para {self ? "si" : actor(m.to)}:{" "}
              </span>
              <span className="dg-msg">
                <RichText text={m.label} />
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Memoria({ d }: { d: Of<"memoria"> }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const n = d.cells.length;
  const wide = width >= n * 104;
  const m = useBoxes(ref, `${wide}-${width}`);
  const pointers = d.pointers ?? [];
  return (
    <div
      ref={ref}
      className="dg-mem"
      data-dir={wide ? "h" : "v"}
      data-ptr={pointers.length || undefined}
      style={{ "--n": n } as CSSProperties}
    >
      {d.cells.map((c, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: a célula é a posição na memória
          key={i}
          data-box={i}
          className="dg-cell dg-in"
          data-accent={c.accent || undefined}
          style={order(i)}
        >
          {c.address ? <span className="dg-addr">{c.address}</span> : null}
          <strong>
            <RichText text={c.value} />
          </strong>
          <span className="dg-name">
            <RichText text={c.label} />
          </span>
        </div>
      ))}
      {m && pointers.length ? (
        <svg className="dg-wires" width={m.w} height={m.h} aria-hidden="true">
          {pointers.map((p, k) => {
            const [a, b] = [m.boxes.get(String(p.from)), m.boxes.get(String(p.to))];
            if (!a || !b) return null;
            const key = `${p.from}>${p.to}`;
            if (wide) {
              const [x1, x2] = [a.x + a.w / 2, b.x + b.w / 2 + (p.to > p.from ? -8 : 8)];
              const [y, low] = [a.y + a.h, a.y + a.h + 24 + (k % 3) * 9];
              return (
                <g key={key} style={order(n + k)}>
                  <circle className="dg-knot" cx={x1} cy={y} r="4" />
                  <path
                    className="dg-wire"
                    pathLength="1"
                    d={`M${x1} ${y} C${x1} ${low} ${x2} ${low} ${x2} ${y + 9}`}
                  />
                  <Arrow x={x2} y={y + 3} angle={-90} />
                </g>
              );
            }
            const [y1, y2] = [a.y + a.h / 2, b.y + b.h / 2 + (p.to > p.from ? -7 : 7)];
            const [x, far] = [a.x + a.w, a.x + a.w + 30 + (k % 3) * 9];
            return (
              <g key={key} style={order(n + k)}>
                <circle className="dg-knot" cx={x} cy={y1} r="4" />
                <path
                  className="dg-wire"
                  pathLength="1"
                  d={`M${x} ${y1} C${far} ${y1} ${far} ${y2} ${x + 9} ${y2}`}
                />
                <Arrow x={x + 3} y={y2} angle={180} />
              </g>
            );
          })}
        </svg>
      ) : null}
      {pointers.length ? (
        <ul className="sr-only">
          {pointers.map((p) => (
            <li key={`${p.from}>${p.to}`}>
              {d.cells[p.from]?.label} aponta para {d.cells[p.to]?.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function LinhaDoTempo({ d }: { d: Of<"linha-do-tempo"> }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const n = d.events.length;
  return (
    <div ref={ref}>
      <ol
        className="dg-time"
        data-dir={width >= n * 168 ? "h" : "v"}
        style={{ "--n": n } as CSSProperties}
      >
        {d.events.map((e, i) => (
          <li key={e.label} className="dg-event dg-in" style={order(i)}>
            <strong>
              <RichText text={e.label} />
            </strong>
            <span>
              <RichText text={e.text} />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Branch({ node, depth }: { node: TreeNode; depth: number }) {
  return (
    <li className="dg-twig" style={order(depth)}>
      <span className="dg-leaf dg-in" data-accent={node.accent || undefined}>
        <strong>
          <RichText text={node.label} />
        </strong>
        {node.hint ? (
          <span className="dg-hint">
            <RichText text={node.hint} />
          </span>
        ) : null}
      </span>
      {node.children?.length ? (
        <ul>
          {node.children.map((c) => (
            <Branch key={c.label} node={c} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

const RING = 118;
function Ciclo({ d }: { d: Of<"ciclo"> }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const n = d.steps.length;
  const wide = width >= 600 && n <= 8;
  const at = (i: number, radius = RING) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(a) * radius, y: Math.sin(a) * radius };
  };
  return (
    <div ref={ref} className="dg-cycle" data-dir={wide ? "ring" : "v"}>
      {wide ? (
        <svg className="dg-ring" viewBox="-150 -150 300 300" aria-hidden="true">
          {d.steps.map((s, i) => {
            const pad = 24 / RING;
            const p = (t: number) => {
              const a = t - Math.PI / 2;
              return `${Math.cos(a) * RING} ${Math.sin(a) * RING}`;
            };
            const [from, to] = [
              (i / n) * Math.PI * 2 + pad,
              ((i + 1) / n) * Math.PI * 2 - pad - 0.05,
            ];
            const end = to - Math.PI / 2;
            return (
              <g key={s.label} style={order(i)}>
                <path
                  className="dg-wire"
                  pathLength="1"
                  d={`M${p(from)} A${RING} ${RING} 0 ${to - from > Math.PI ? 1 : 0} 1 ${p(to)}`}
                />
                <Arrow
                  x={Math.cos(end + 0.05) * RING}
                  y={Math.sin(end + 0.05) * RING}
                  angle={((end + Math.PI / 2) * 180) / Math.PI}
                />
              </g>
            );
          })}
        </svg>
      ) : null}
      <ol>
        {d.steps.map((s, i) => {
          const { x, y } = at(i);
          const across = x > 0 ? "right" : "left";
          const side =
            Math.abs(x) < 30 ? (y < 0 ? "top" : "bottom") : y > 60 ? `low-${across}` : across;
          return (
            <li
              key={s.label}
              className="dg-turn dg-in"
              data-side={wide ? side : undefined}
              style={
                {
                  ...order(i),
                  "--x": `${Math.round(x)}px`,
                  "--y": `${Math.round(y)}px`,
                } as CSSProperties
              }
            >
              <span className="dg-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="dg-say">
                <strong>
                  <RichText text={s.label} />
                </strong>
                {s.text ? (
                  <span className="dg-hint">
                    <RichText text={s.text} />
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Onda({ d }: { d: Of<"onda"> }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const bits = d.signals[0]?.bits.length ?? 0;
  const name = Math.min(88, Math.max(...d.signals.map((s) => s.name.length)) * 9 + 14);
  const room = Math.max(120, (width || 340) - name);
  const { slot, per, low } = waveLayout(bits, d.ticks ?? [], room);
  const rows = Math.ceil(bits / per);
  return (
    <div ref={ref} className="dg-wave" style={{ "--name": `${name}px` } as CSSProperties}>
      {Array.from({ length: rows }, (_, r) => r * per).map((from) => (
        <div key={from} className="dg-wave-row">
          {d.signals.map((s, i) => {
            const part = chunkSignal(s.bits, from, per);
            return (
              <div key={s.name} className="dg-signal" style={order(i)}>
                <strong>{s.name}</strong>
                <svg
                  width={part.length * slot}
                  height="44"
                  role="img"
                  aria-label={`${s.name}: ${[...part].join(" ")}`}
                >
                  {[...part].map((b, k) => (
                    <text
                      // biome-ignore lint/suspicious/noArrayIndexKey: um caractere por instante
                      key={k}
                      x={k * slot + slot / 2}
                      y={b === "1" ? 25 : b === "0" ? 24 : 16}
                      data-bit={b}
                    >
                      {b === "z" ? "Z" : b}
                    </text>
                  ))}
                  <path className="dg-wire" pathLength="1" d={wavePath(part, slot, 6, 38)} />
                </svg>
              </div>
            );
          })}
          {d.ticks ? (
            <div className="dg-ticks" data-two={low.size > 0 || undefined} aria-hidden="true">
              {d.ticks.slice(from, from + per).map((t, k) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: um rótulo por instante
                <span key={k} style={{ width: slot }} data-low={low.has(from + k) || undefined}>
                  {t}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function body(d: DiagramData): ReactNode {
  switch (d.type) {
    case "fluxo":
      return <Fluxo d={d} />;
    case "camadas":
      return <Camadas d={d} />;
    case "sequencia":
      return <Sequencia d={d} />;
    case "memoria":
      return <Memoria d={d} />;
    case "linha-do-tempo":
      return <LinhaDoTempo d={d} />;
    case "arvore":
      return (
        <ul className="dg-tree">
          <Branch node={d.root} depth={0} />
        </ul>
      );
    case "ciclo":
      return <Ciclo d={d} />;
    case "onda":
      return <Onda d={d} />;
  }
}

export function Diagram({ diagram, caption }: { diagram: DiagramData; caption: string }) {
  const ref = useReveal<HTMLElement>();
  return (
    <figure ref={ref} className="dg stage" data-type={diagram.type}>
      <div className="dg-body">{body(diagram)}</div>
      <figcaption>
        <RichText text={caption} />
      </figcaption>
    </figure>
  );
}
