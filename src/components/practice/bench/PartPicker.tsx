"use client";
import { type KeyboardEvent, useId, useState } from "react";
import type { Part } from "@/engines/electronics/circuits";
import {
  type Band,
  capacitorCode,
  colorBands,
  nearestIndex,
  type Series,
  seriesValues,
  stepsPerDecade,
} from "@/engines/electronics/series";
import { formatSI, parseComponent } from "@/engines/electronics/units";

const INK: Record<Band, string> = {
  preto: "#17130f",
  marrom: "#7a4220",
  vermelho: "#d23027",
  laranja: "#f0832a",
  amarelo: "#f4d13d",
  verde: "#2f9e4f",
  azul: "#2d62d3",
  violeta: "#8a4bc4",
  cinza: "#8b8b8b",
  branco: "#f6f3ec",
  dourado: "#b98f2f",
  prateado: "#c3c7cc",
};

/** O componente como ele é na gaveta: faixas de cor no resistor, código no capacitor. */
function Body({ part, value }: { part: Part; value: number }) {
  if (part.kind === "resistor") {
    const bands = colorBands(value);
    return (
      <svg className="bench-body" viewBox="0 0 96 32" role="img">
        <title>{`Resistor com faixas ${bands.slice(0, 3).join(", ")} e ${bands[3]}`}</title>
        <path className="bench-lead" d="M0 16H96" />
        <path
          fill="#e2c79a"
          d="M20 6h9c4 0 5 2 8 2h22c3 0 4-2 8-2h9a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5h-9c-4 0-5-2-8-2H37c-3 0-4 2-8 2h-9a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5Z"
        />
        {bands.map((b, i) => (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: a posição da faixa é a identidade dela
            key={i}
            x={[22, 38, 48, 70][i]}
            y={i === 0 || i === 3 ? 6 : 8}
            width={6}
            height={i === 0 || i === 3 ? 20 : 16}
            fill={INK[b]}
          />
        ))}
      </svg>
    );
  }
  if (value >= 1e-6)
    return (
      <svg className="bench-body" viewBox="0 0 96 32" role="img">
        <title>{`Capacitor eletrolítico de ${formatSI(value, "F", 3, true)}`}</title>
        <path className="bench-lead" d="M0 11H20M0 21H20" />
        <rect x={18} y={2} width={62} height={28} rx={4} fill="#2b3f74" />
        <rect x={64} y={2} width={11} height={28} fill="#c9d0de" />
        <path d="M67 16h5" stroke="#2b3f74" strokeWidth={2} />
      </svg>
    );
  return (
    <svg className="bench-body" viewBox="0 0 96 32" role="img">
      <title>{`Capacitor cerâmico marcado ${capacitorCode(value)}`}</title>
      <path className="bench-lead" d="M0 11H34M0 21H34" />
      <circle cx={48} cy={16} r={16} fill="#d9924a" />
      <text
        x={48}
        y={21}
        textAnchor="middle"
        style={{ fill: "#2a1604", fontWeight: 700, fontSize: 15 }}
      >
        {capacitorCode(value)}
      </text>
    </svg>
  );
}

/** Escolhe um valor comercial: controle deslizante, passo a passo ou digitado ("4k7"). */
export function PartPicker({
  part,
  value,
  series,
  onChange,
}: {
  part: Part;
  value: number;
  series: Series;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const unit = part.kind === "resistor" ? "Ω" : "F";
  const show = (v: number) => formatSI(v, unit, 3, true);
  const values = seriesValues(series, part.min, part.max);
  const index = nearestIndex(values, value);
  const [typed, setTyped] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const go = (i: number) => {
    const next = values[Math.min(values.length - 1, Math.max(0, i))];
    if (next !== undefined) onChange(next);
    setNote("");
  };
  const commit = () => {
    if (typed === null) return;
    setTyped(null);
    const parsed = parseComponent(typed, part.kind);
    if (parsed === null) {
      setNote(
        `Não entendi "${typed}". Escreva como ${part.kind === "resistor" ? "4k7 ou 4700" : "100n ou 0,1 µF"}.`,
      );
      return;
    }
    const near = values[nearestIndex(values, parsed)] ?? value;
    setNote(
      parsed < part.min * 0.999 || parsed > part.max * 1.001
        ? `Esta gaveta vai de ${show(part.min)} a ${show(part.max)}.`
        : Math.abs(near / parsed - 1) > 1e-3
          ? `${show(parsed)} não existe em ${series}: usei ${show(near)}, o mais próximo.`
          : "",
    );
    onChange(near);
  };
  const onSlider = (e: KeyboardEvent) => {
    // Page Up e Page Down andam uma década, como trocar a cor do multiplicador.
    const step = { PageUp: 1, PageDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(index + step * stepsPerDecade(series));
  };

  return (
    <div className="bench-part">
      <div className="bench-part-head">
        <Body part={part} value={value} />
        <label htmlFor={`${id}-v`}>
          <b className="bench-part-name">{part.label}</b> <span>{part.role}</span>
        </label>
        <input
          id={`${id}-v`}
          className="bench-value"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={typed ?? show(value)}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setTyped(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") setTyped(null);
            const step = { ArrowUp: 1, ArrowDown: -1 }[e.key];
            if (step && typed === null) {
              e.preventDefault();
              go(index + step);
            }
          }}
        />
      </div>
      <div className="bench-slide">
        <button
          type="button"
          className="bench-key-btn"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label={`${part.label}: valor anterior`}
        >
          −
        </button>
        <input
          type="range"
          min={0}
          max={values.length - 1}
          step={1}
          value={index}
          aria-label={`${part.label}, ${part.role}`}
          aria-valuetext={show(value)}
          style={{ "--part-pos": index / (values.length - 1) } as React.CSSProperties}
          onChange={(e) => go(Number(e.target.value))}
          onKeyDown={onSlider}
        />
        <button
          type="button"
          className="bench-key-btn"
          onClick={() => go(index + 1)}
          disabled={index === values.length - 1}
          aria-label={`${part.label}: próximo valor`}
        >
          +
        </button>
      </div>
      <p className="bench-note" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
