"use client";
import { useId } from "react";
import { gradeNumber } from "@/application/practice/grading";
import type { NumberExercise } from "@/domain/lesson";
import { Mark } from "./Mark";
import { type AnswerSpec, type AnswerViewProps, asText } from "./spec";

function NumberView({
  exercise,
  answer,
  onChange,
  checked,
  locked,
}: AnswerViewProps<NumberExercise, string>) {
  const id = useId();
  const bad = checked?.answer === answer && checked.grade.status === "errado";
  const mark = locked ? true : bad ? false : null;
  return (
    <div className="ex-number" data-ok={mark}>
      <input
        className="ex-number-input"
        id={id}
        aria-label={exercise.unit ? `Resposta em ${exercise.unit}` : "Resposta"}
        aria-invalid={bad || undefined}
        // O teclado decimal do iPhone não tem sinal de menos.
        inputMode={exercise.answer < 0 ? "text" : "decimal"}
        autoComplete="off"
        value={answer}
        placeholder="0"
        readOnly={locked}
        onChange={(ev) => onChange(ev.target.value)}
      />
      {exercise.unit ? <label htmlFor={id}>{exercise.unit}</label> : null}
      <Mark ok={mark} />
    </div>
  );
}

export const NUMBER: AnswerSpec<NumberExercise, string> = {
  blank: () => "",
  solution: (e) =>
    new Intl.NumberFormat("pt-BR", { maximumSignificantDigits: 12, useGrouping: false }).format(
      e.answer,
    ),
  parse: (_, draft) => asText(draft),
  grade: gradeNumber,
  View: NumberView,
};
