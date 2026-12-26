// Solução dos laboratórios, só para leitura.
import { RichText } from "@/components/ui/RichText";
import { CodeLines } from "./Code";
import type { LabExercise } from "./LabHost";

const PREFIXES: [number, string][] = [
  [1e6, "M"],
  [1e3, "k"],
  [1, ""],
  [1e-3, "m"],
  [1e-6, "µ"],
  [1e-9, "n"],
  [1e-12, "p"],
];
/** 0.0000001 F → "100 nF" */
export function withPrefix(value: number, unit: string): string {
  const [scale, prefix] = PREFIXES.find(([s]) => Math.abs(value) >= s * 0.9999) ?? [1, ""];
  const n = new Intl.NumberFormat("pt-BR", { maximumSignificantDigits: 4 }).format(value / scale);
  return `${n} ${prefix}${unit}`;
}

export function LabSolution({ exercise: e }: { exercise: LabExercise }) {
  switch (e.kind) {
    case "codigo":
      return <CodeLines code={e.solution} lang={e.runtime} />;
    case "web":
      return (
        <div className="grid gap-3">
          {e.editable.map((file) => (
            <div key={file} className="grid gap-1.5">
              <p className="label-mono">{file}</p>
              <CodeLines code={e.solution[file]} lang={file} />
            </div>
          ))}
        </div>
      );
    case "terminal":
      return <CodeLines code={e.solution.join("\n")} lang="bash" />;
    case "circuito":
      return (
        <dl className="ex-values">
          {Object.entries(e.solution).map(([id, value]) => (
            <div key={id}>
              {/* Mesmo nome da bancada: o resistor de pull-up é RP. */}
              <dt>{e.circuit.model === "pull-up" ? "RP" : id.toUpperCase()}</dt>
              <dd>{withPrefix(value, id.startsWith("c") ? "F" : "Ω")}</dd>
            </div>
          ))}
        </dl>
      );
    case "sinal":
      return (
        <dl className="ex-values">
          {e.asks.map((ask) => (
            <div key={ask.label}>
              <dt>
                <RichText text={ask.label} />
              </dt>
              <dd>{ask.accept[0]}</dd>
            </div>
          ))}
        </dl>
      );
    case "registrador": {
      const { name, bits } = e.register;
      const hex = (e.target >>> 0)
        .toString(16)
        .toUpperCase()
        .padStart(bits / 4, "0");
      const bin = (e.target >>> 0)
        .toString(2)
        .padStart(bits, "0")
        .replace(/(?=(?:\d{4})+$)/g, " ");
      return (
        <dl className="ex-values">
          <div>
            <dt>{name}</dt>
            <dd>
              0x{hex}
              <small>{bin.trim()}</small>
            </dd>
          </div>
        </dl>
      );
    }
  }
}
