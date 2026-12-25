"use client";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { RegisterExercise } from "@/domain/lesson";
import {
  allBits,
  bitAt,
  checkRegister,
  type Field,
  fieldValue,
  meaning,
  parseLiteral,
  pendingFields,
  pendingLoose,
  setField,
  toBin,
  toggleBit,
  toHex,
  writeCode,
} from "@/engines/electronics/register";
import { readDraft, useDraft } from "./bench/hooks";
import type { LabProps } from "./types";

const fieldOf = (fields: readonly Field[], bit: number) =>
  fields.findIndex((f) => bit <= f.high && bit >= f.low);
const span = (f: Field) => (f.high === f.low ? `bit ${f.low}` : `bits ${f.high} a ${f.low}`);

export default function RegisterLab({
  exercise,
  onSolved,
  draft,
  onDraft,
}: LabProps<RegisterExercise>) {
  const { register } = exercise;
  const { bits, fields } = register;
  const id = useId();
  const [value, setValue] = useState(() => {
    const d = readDraft(draft);
    return typeof d === "number" && d >= 0 && d <= allBits(bits) ? d : register.initial >>> 0;
  });
  const [typed, setTyped] = useState<string | null>(null);
  const [focused, setFocused] = useState(fields[0]?.high ?? bits - 1);
  const [checked, setChecked] = useState(false);
  const reported = useRef(false);
  const grid = useRef<HTMLDivElement>(null);
  const save = useDraft(onDraft, JSON.stringify(value));

  const change = (next: number) => {
    setValue(next);
    setChecked(false);
    reported.current = false;
    save(JSON.stringify(next));
  };
  const verify = () => {
    setChecked(true);
    if (!checkRegister(exercise, value) || reported.current) return;
    reported.current = true;
    onSolved();
  };
  const onKey = (e: KeyboardEvent, bit: number) => {
    // O bit mais significativo fica à esquerda: seta para a esquerda sobe o número.
    const move = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 4, ArrowDown: -4 }[e.key];
    let next = move === undefined ? undefined : bit + move;
    if (e.key === "Home") next = bits - 1;
    if (e.key === "End") next = 0;
    if (next !== undefined) {
      e.preventDefault();
      if (next < 0 || next >= bits) return;
      setFocused(next);
      grid.current?.querySelector<HTMLElement>(`[data-bit="${next}"]`)?.focus();
    } else if (e.key === "0" || e.key === "1") {
      if (bitAt(value, bit) !== Number(e.key)) change(toggleBit(value, bit));
    }
  };

  const commit = () => {
    if (typed === null) return;
    const t = typed.trim();
    const parsed = parseLiteral(/^[0-9a-f]+$/i.test(t) ? `0x${t}` : t);
    if (parsed !== null && parsed <= allBits(bits)) change(parsed);
    setTyped(null);
  };

  const ok = checkRegister(exercise, value);
  const pending = checked && !ok ? pendingFields(exercise, value) : [];
  const loose = checked && !ok && pendingLoose(exercise, value);
  const code = writeCode(register, register.initial, value);
  const nibbles = Array.from({ length: bits / 4 }, (_, i) => bits - 1 - i * 4);
  const active = fieldOf(fields, focused);

  return (
    <div className="bench">
      <div className="bench-reg-head">
        <code>{register.name}</code>
        <label htmlFor={`${id}-hex`}>
          <span className="sr-only">Valor em hexadecimal</span>
          <input
            id={`${id}-hex`}
            className="bench-value"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={typed ?? toHex(value, bits)}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setTyped(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") setTyped(null);
            }}
          />
        </label>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: grupo de botões com foco único, não é formulário */}
      <div ref={grid} className="bench-bits" role="group" aria-label={`Bits de ${register.name}`}>
        {nibbles.map((top) => (
          <div key={top} className="bench-nibble">
            {[top, top - 1, top - 2, top - 3].map((bit) => {
              const f = fieldOf(fields, bit);
              const field = fields[f];
              const on = bitAt(value, bit) === 1;
              return (
                <button
                  key={bit}
                  type="button"
                  className="bench-bit"
                  data-bit={bit}
                  data-field={f < 0 ? undefined : f % 2}
                  data-active={f >= 0 && f === active}
                  data-edge={field && bit === field.high ? "high" : undefined}
                  aria-pressed={on}
                  aria-label={`Bit ${bit}${field ? `, ${field.name}` : ", sem campo descrito"}`}
                  tabIndex={bit === focused ? 0 : -1}
                  onFocus={() => setFocused(bit)}
                  onKeyDown={(e) => onKey(e, bit)}
                  onClick={() => change(toggleBit(value, bit))}
                >
                  <small>{bit}</small>
                  {on ? 1 : 0}
                </button>
              );
            })}
            <span className="bench-digit" aria-hidden="true">
              {((value >>> (top - 3)) & 15).toString(16).toUpperCase()}
            </span>
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {toHex(value, bits)}, em binário {toBin(value, bits)}
      </p>

      <ul className="bench-fields" aria-label="Campos">
        {fields.map((f, i) => {
          const v = fieldValue(value, f);
          const size = f.high - f.low + 1;
          const says = meaning(f, v);
          const values = Object.entries(f.values ?? {});
          return (
            <li
              key={f.name}
              data-field={i % 2}
              data-active={i === active}
              data-wrong={pending.includes(f)}
            >
              <p className="bench-field-head">
                <b>{f.name}</b>
                <span>{span(f)}</span>
                <code>{size === 1 ? v : `0b${v.toString(2).padStart(size, "0")}`}</code>
              </p>
              <p className="bench-field-text">
                <RichText text={f.text} />
              </p>
              {values.length > 0 ? (
                <label className="bench-field-pick">
                  <span className="sr-only">Valor de {f.name}</span>
                  <select
                    className="input"
                    value={says === null ? "" : String(v)}
                    onChange={(e) => {
                      setFocused(f.high);
                      change(setField(value, f, Number(e.target.value)));
                    }}
                  >
                    {says === null ? <option value="">valor não descrito</option> : null}
                    {values.map(([k, text]) => (
                      <option key={k} value={String(parseLiteral(k))}>
                        {k}: {text}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              {pending.includes(f) ? (
                <p className="bench-field-wrong">
                  {says
                    ? `Está em "${says}", e não é isso que o enunciado pede.`
                    : "Este valor não é o que o enunciado pede."}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="bench-c">
        <span>Em C, a partir do valor inicial {toHex(register.initial, bits)}</span>
        <code>{code ?? "/* nada mudou ainda */"}</code>
      </div>

      <div className="bench-foot">
        <button type="button" className="btn btn-primary" onClick={verify}>
          Verificar
        </button>
        <button type="button" className="btn" onClick={() => change(register.initial >>> 0)}>
          <Icon name="reset" size={18} />
          Voltar ao começo
        </button>
        <p
          className="bench-verdict"
          data-verdict={checked ? (ok ? "pass" : "fail") : "none"}
          aria-live="polite"
        >
          {checked
            ? ok
              ? "Registrador certo."
              : [
                  pending.length > 0 ? `Reveja ${pending.map((f) => f.name).join(", ")}.` : "",
                  loose ? "Você mexeu em bits que este exercício manda preservar." : "",
                ]
                  .filter(Boolean)
                  .join(" ")
            : ""}
        </p>
      </div>
      <p className="bench-model">
        Modelo: todo bit aceita leitura e escrita. No chip há bits só de leitura e bits que se
        apagam escrevendo 1; o manual de referência diz quais.
      </p>
    </div>
  );
}
