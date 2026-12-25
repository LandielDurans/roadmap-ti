"use client";
import { useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/Controls";
import { Icon } from "@/components/ui/icons";
import type { CircuitExercise } from "@/domain/lesson";
import { checkCircuit, measure, startValues, toleranceOf } from "@/engines/electronics";
import { describeCircuit } from "@/engines/electronics/circuits";
import { charts } from "@/engines/electronics/curves";
import { nearestIndex, type Series, seriesValues } from "@/engines/electronics/series";
import { Goals, reading } from "./bench/Goals";
import { readDraft, useDraft, useSettled } from "./bench/hooks";
import { Meter } from "./bench/Meter";
import { PartPicker } from "./bench/PartPicker";
import { Plot } from "./bench/Plot";
import { Schematic } from "./bench/Schematic";
import type { LabProps } from "./types";

interface Bench {
  values: Record<string, number>;
  series: Series;
}

/** Bancada como a pessoa deixou; valor fora da gaveta volta ao inicial. */
function restore(e: CircuitExercise, draft: string | null): Bench {
  const values = startValues(e);
  const d = readDraft(draft) as Partial<Bench> | null;
  if (typeof d !== "object" || d === null) return { values, series: "E12" };
  for (const p of describeCircuit(e.circuit).parts) {
    const v: unknown = d.values?.[p.id];
    if (typeof v === "number" && v >= p.min && v <= p.max) values[p.id] = v;
  }
  return { values, series: d.series === "E24" ? "E24" : "E12" };
}

export default function CircuitLab({
  exercise,
  onSolved,
  draft,
  onDraft,
}: LabProps<CircuitExercise>) {
  const model = describeCircuit(exercise.circuit);
  const [bench, setBench] = useState(() => restore(exercise, draft));
  const [measureId, setMeasureId] = useState(exercise.goals[0]?.measure ?? model.measures[0]?.id);
  const [verdict, setVerdict] = useState<"none" | "pass" | "fail">("none");
  const reported = useRef(false);
  const save = useDraft(onDraft, JSON.stringify(bench));

  const change = (next: Bench) => {
    setBench(next);
    setVerdict("none");
    reported.current = false;
    save(JSON.stringify(next));
  };
  const restart = () => change(restore(exercise, null));
  const setSeries = (series: Series) => {
    const values = { ...bench.values };
    for (const p of model.parts) {
      if (p.kind !== "resistor") continue;
      const drawer = seriesValues(series, p.min, p.max);
      values[p.id] = drawer[nearestIndex(drawer, values[p.id] ?? p.start)] ?? p.start;
    }
    change({ values, series });
  };

  const { values, series } = bench;
  const outcomes = checkCircuit(exercise, values);
  const missing = outcomes.filter((o) => !o.pass).length;
  const selected = model.measures.find((m) => m.id === measureId) ?? model.measures[0];
  const spoken = useSettled(
    outcomes
      .map((o, i) => {
        const g = exercise.goals[i];
        return `${o.name}: ${g ? reading(g, o.value) : ""}, ${o.pass ? "na meta" : "fora da meta"}`;
      })
      .join(". "),
  );

  const verify = () => {
    setVerdict(missing === 0 ? "pass" : "fail");
    if (missing > 0 || reported.current) return;
    reported.current = true;
    onSolved();
  };
  if (!selected) return null;

  return (
    <div className="bench">
      <div className="bench-circuit">
        <div className="bench-board">
          <Schematic circuit={exercise.circuit} values={values} selected={selected} />
        </div>
        <Goals
          exercise={exercise}
          outcomes={outcomes}
          tolerance={verdict === "pass" ? toleranceOf(exercise, values) : null}
        />
        <div className="bench-parts">
          {model.parts.map((p) => (
            <PartPicker
              key={p.id}
              part={p}
              value={values[p.id] ?? p.start}
              // Capacitor não se compra em E24: a gaveta dele é sempre E12.
              series={p.kind === "resistor" ? series : "E12"}
              onChange={(v) => change({ ...bench, values: { ...values, [p.id]: v } })}
            />
          ))}
          <div className="bench-series">
            <span aria-hidden="true">Resistores da série</span>
            <SegmentedControl
              label="Resistores da série"
              hideLabel
              value={series}
              options={[
                { value: "E12", label: "E12" },
                { value: "E24", label: "E24" },
              ]}
              onChange={setSeries}
            />
          </div>
        </div>
        <div className="bench-foot">
          <button type="button" className="btn btn-primary" onClick={verify}>
            Verificar
          </button>
          <button type="button" className="btn" onClick={restart}>
            <Icon name="reset" size={18} />
            Voltar ao começo
          </button>
          <p className="bench-verdict" data-verdict={verdict} aria-live="polite">
            {verdict === "pass"
              ? "Montagem aprovada: todas as metas cumpridas."
              : verdict === "fail"
                ? `${missing === 1 ? "Falta 1 meta" : `Faltam ${missing} metas`}. Veja a causa embaixo de cada uma.`
                : ""}
          </p>
        </div>
        <Meter
          measures={model.measures}
          values={measure(exercise.circuit, values)}
          selected={selected}
          onSelect={setMeasureId}
        />
        <div className="bench-plots">
          {charts(exercise, values).map((c) => (
            <Plot key={c.id} chart={c} />
          ))}
        </div>
      </div>
      <p className="bench-model">{model.simplification}</p>
      <p className="sr-only" aria-live="polite">
        {spoken}
      </p>
    </div>
  );
}
