"use client";
import { useId } from "react";
import type { MeasureInfo } from "@/engines/electronics/circuits";
import { formatSI } from "@/engines/electronics/units";

/** Multímetro: escolha o que medir e veja, no esquema, onde vão as pontas. */
export function Meter({
  measures,
  values,
  selected,
  onSelect,
}: {
  measures: readonly MeasureInfo[];
  values: Readonly<Record<string, number>>;
  selected: MeasureInfo;
  onSelect: (id: string) => void;
}) {
  const name = useId();
  const [digits, unit] = split(formatSI(values[selected.id] ?? Number.NaN, selected.unit));
  return (
    <fieldset className="bench-meter">
      <legend className="sr-only">Multímetro</legend>
      <div className="bench-lcd">
        <span className="bench-lcd-label">{selected.label}</span>
        <output className="bench-lcd-value" aria-live="off">
          {digits}
          <small>{unit}</small>
        </output>
      </div>
      <div className="bench-meter-keys">
        {measures.map((m) => (
          <label key={m.id}>
            <input
              type="radio"
              name={name}
              checked={m.id === selected.id}
              onChange={() => onSelect(m.id)}
            />
            <span>{m.label}</span>
          </label>
        ))}
      </div>
      <p className="bench-how">{selected.how}</p>
    </fieldset>
  );
}

const split = (s: string): [string, string] =>
  s.endsWith("×") ? [s.slice(0, -1), "×"] : [s.split(" ")[0] ?? "", s.split(" ")[1] ?? ""];
