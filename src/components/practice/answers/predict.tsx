"use client";
import { useId } from "react";
import { gradePredict } from "@/application/practice/grading";
import type { PredictExercise } from "@/domain/lesson";
import { CodeLines } from "./Code";
import { Mark } from "./Mark";
import { type AnswerSpec, type AnswerViewProps, asText } from "./spec";

function PredictView({
  exercise,
  answer,
  onChange,
  checked,
  locked,
}: AnswerViewProps<PredictExercise, string>) {
  const id = useId();
  const bad = checked?.answer === answer && checked.grade.status === "errado";
  const mark = locked ? true : bad ? false : null;
  return (
    <div className="ex-predict">
      <CodeLines code={exercise.code} lang={exercise.lang} />
      <div className="ex-screen" data-ok={mark}>
        <label htmlFor={id}>Saída</label>
        <Mark ok={mark} />
        <textarea
          id={id}
          rows={Math.max(2, answer.split("\n").length)}
          value={answer}
          placeholder="O que aparece na tela?"
          aria-invalid={bad || undefined}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          readOnly={locked}
          onChange={(ev) => onChange(ev.target.value)}
        />
      </div>
    </div>
  );
}

export const PREDICT: AnswerSpec<PredictExercise, string> = {
  blank: () => "",
  solution: (e) => e.accept[0] ?? "",
  parse: (_, draft) => asText(draft),
  grade: gradePredict,
  View: PredictView,
};
