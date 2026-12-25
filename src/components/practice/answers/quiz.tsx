"use client";
import { useId } from "react";
import { gradeQuiz, shuffledIndexes } from "@/application/practice/grading";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { QuizExercise } from "@/domain/lesson";
import { Mark } from "./Mark";
import { type AnswerSpec, type AnswerViewProps, asIndexes, markOfChoice } from "./spec";

const rightOnes = (e: QuizExercise) => e.options.flatMap((o, i) => (o.correct ? [i] : []));

function QuizView(props: AnswerViewProps<QuizExercise, number[]>) {
  const { exercise, answer, onChange, checked, locked } = props;
  const name = useId();
  const many = rightOnes(exercise).length > 1;
  return (
    <>
      {many && !locked ? <p className="ex-note">Mais de uma opção está certa.</p> : null}
      <ul className="ex-options">
        {shuffledIndexes(exercise.options.length, exercise.id).map((i) => {
          const option = exercise.options[i];
          if (!option) return null;
          const picked = answer.includes(i);
          const mark = markOfChoice(props, i);
          // Com uma resposta só, o motivo do erro já aparece no retorno, logo abaixo.
          const why = locked || (many && checked?.answer.includes(i));
          return (
            <li key={option.text} className="ex-option" data-ok={mark}>
              <label className="check-row">
                <input
                  type={many ? "checkbox" : "radio"}
                  name={name}
                  checked={picked}
                  aria-describedby={why ? `${name}-${i}` : undefined}
                  onChange={() =>
                    onChange(many ? (picked ? answer.filter((x) => x !== i) : [...answer, i]) : [i])
                  }
                />
                <span aria-hidden="true" className={many ? "check-box" : "check-box ex-radio"}>
                  {many ? <Icon name="check" size={14} strokeWidth={3} /> : null}
                </span>
                <span className="ex-option-text">
                  <RichText text={option.text} />
                </span>
                <Mark ok={mark} />
              </label>
              {why ? (
                <p id={`${name}-${i}`} className="ex-why">
                  <RichText text={option.feedback} />
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export const QUIZ: AnswerSpec<QuizExercise, number[]> = {
  blank: () => [],
  solution: rightOnes,
  parse: (e, draft) => asIndexes(draft, (n) => n >= 0 && n < e.options.length),
  grade: gradeQuiz,
  View: QuizView,
};
