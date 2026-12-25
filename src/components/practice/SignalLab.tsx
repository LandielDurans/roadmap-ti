"use client";
import { useId, useMemo, useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/Controls";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { SignalExercise } from "@/domain/lesson";
import {
  buildWave,
  checkSignal,
  diagnose,
  type Sample,
  type Sampler,
  type Signal,
  samplePoints,
} from "@/engines/electronics/signal";
import { readDraft, useDraft } from "./bench/hooks";
import { Waveform } from "./bench/Waveform";
import type { LabProps } from "./types";

const BAUDS = [9600, 19200, 38400, 57600, 115200, 230400];

const EDGES = {
  i2c: [
    { value: "nada", label: "Não" },
    { value: "1", label: "Subida do SCL" },
  ],
  spi: [
    { value: "nada", label: "Não" },
    { value: "1", label: "Subida" },
    { value: "0", label: "Descida" },
  ],
};

/** Posição dos canais de dados na onda de cada barramento. */
const DATA_ROWS: Record<Signal["bus"], number[]> = { uart: [0], i2c: [1], spi: [2, 3] };

const NOTES: Record<Signal["bus"], string> = {
  uart: "Modelo: linha TTL sem ruído, bytes colados um no outro, relógios sem erro.",
  i2c: "Modelo: 100 kHz, bordas retas e sem clock stretching. Na linha real a subida é uma rampa.",
  spi: "Modelo: clock de 1 MHz sem atraso de propagação. Linha no meio: ninguém a segura.",
};

function restore(e: SignalExercise, draft: string | null): string[] {
  const d = readDraft(draft);
  return e.asks.map((_, i) => {
    const v: unknown = Array.isArray(d) ? d[i] : "";
    return typeof v === "string" ? v : "";
  });
}

export default function SignalLab({
  exercise,
  onSolved,
  draft,
  onDraft,
}: LabProps<SignalExercise>) {
  const { signal, asks } = exercise;
  const id = useId();
  const wave = useMemo(() => buildWave(signal), [signal]);
  const [answers, setAnswers] = useState(() => restore(exercise, draft));
  const [checked, setChecked] = useState<{ ok: boolean; why: string | null }[] | null>(null);
  const [reading, setReading] = useState("nada");
  /** Muda a cada recomeço: cursores e zoom voltam ao lugar. */
  const [round, setRound] = useState(0);
  const reported = useRef(false);
  const save = useDraft(onDraft, JSON.stringify(answers));
  const done = checked?.every((c) => c.ok) ?? false;

  const samples = useMemo<Sample[]>(() => {
    const how = sampler(signal, reading);
    return how ? samplePoints(wave, how) : [];
  }, [signal, wave, reading]);

  const change = (next: string[]) => {
    setAnswers(next);
    setChecked(null);
    reported.current = false;
    save(JSON.stringify(next));
  };
  const write = (i: number, value: string) => change(answers.map((a, j) => (j === i ? value : a)));
  const restart = () => {
    change(asks.map(() => ""));
    setReading("nada");
    setRound((n) => n + 1);
  };
  const verify = () => {
    const ok = checkSignal(exercise, answers);
    setChecked(ok.map((o, i) => ({ ok: o, why: diagnose(exercise, i, answers[i] ?? "") })));
    if (!ok.every(Boolean) || reported.current) return;
    reported.current = true;
    onSolved();
  };
  const wrong = checked?.filter((c) => !c.ok).length ?? 0;

  return (
    <form
      className="bench"
      onSubmit={(e) => {
        e.preventDefault();
        verify();
      }}
    >
      <Waveform
        key={round}
        wave={wave}
        samples={samples}
        dataRows={DATA_ROWS[signal.bus]}
        decoded={done}
      />
      <div className="bench-decoder">
        {signal.bus === "uart" ? (
          <label>
            Grade de bits na velocidade que você mediu
            <select className="input" value={reading} onChange={(e) => setReading(e.target.value)}>
              <option value="nada">desligada</option>
              {[...new Set([...BAUDS, signal.baud])]
                .sort((x, y) => x - y)
                .map((b) => (
                  <option key={b} value={b}>
                    {b} bit/s
                  </option>
                ))}
            </select>
          </label>
        ) : (
          <SegmentedControl
            label="Marcar onde o dado é lido"
            value={reading}
            options={EDGES[signal.bus]}
            onChange={setReading}
          />
        )}
      </div>
      <div className="bench-asks">
        {asks.map((a, i) => {
          const result = checked?.[i];
          return (
            <div key={a.label} className="bench-ask" data-ok={result?.ok}>
              <label htmlFor={`${id}-${i}`}>
                <RichText text={a.label} />
              </label>
              <span className="bench-ask-field">
                <input
                  id={`${id}-${i}`}
                  className="bench-value"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={answers[i] ?? ""}
                  aria-invalid={result ? !result.ok : undefined}
                  aria-describedby={result && !result.ok ? `${id}-${i}-why` : undefined}
                  onChange={(e) => write(i, e.target.value)}
                />
                {result ? <Icon name={result.ok ? "done" : "close"} size={20} /> : null}
                {result ? <span className="sr-only">{result.ok ? "certo" : "errado"}</span> : null}
              </span>
              {result && !result.ok ? (
                <p id={`${id}-${i}-why`} className="bench-goal-why">
                  {result.why ??
                    (answers[i]?.trim()
                      ? "Ainda não. Confira na onda e tente de novo."
                      : "Falta responder.")}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="bench-foot">
        <button type="submit" className="btn btn-primary">
          Verificar
        </button>
        <button type="button" className="btn" onClick={restart}>
          <Icon name="reset" size={18} />
          Voltar ao começo
        </button>
        <p
          className="bench-verdict"
          data-verdict={checked ? (done ? "pass" : "fail") : "none"}
          aria-live="polite"
        >
          {checked
            ? done
              ? "Leitura certa. A onda agora mostra o que cada trecho quer dizer."
              : `${wrong === 1 ? "1 resposta não confere" : `${wrong} respostas não conferem`}.`
            : ""}
        </p>
      </div>
      <p className="bench-model">{NOTES[signal.bus]}</p>
    </form>
  );
}

function sampler(signal: Signal, reading: string): Sampler | null {
  if (reading === "nada") return null;
  if (signal.bus === "uart")
    return { by: "baud", baud: Number(reading), parity: signal.parity !== undefined };
  return { by: "clock", channel: signal.bus === "i2c" ? 0 : 1, edge: reading === "1" ? 1 : 0 };
}
