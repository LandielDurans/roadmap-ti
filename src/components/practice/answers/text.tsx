"use client";
import { useId } from "react";
import { checkRules, gradeText } from "@/application/practice/grading";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { TextExercise } from "@/domain/lesson";
import { type AnswerSpec, type AnswerViewProps, asText } from "./spec";

function TextView({
  exercise,
  answer,
  onChange,
  checked,
  locked,
}: AnswerViewProps<TextExercise, string>) {
  const id = useId();
  // Depois da primeira correção, a lista acompanha o que a pessoa escreve.
  const live = checked && checked.grade.status !== "incompleto";
  const ok = locked || live ? checkRules(answer, exercise.rules) : null;
  return (
    <div className="ex-text">
      {locked ? (
        <p className="input ex-text-read">{answer}</p>
      ) : (
        <textarea
          className="input ex-text-write"
          aria-label="Seu texto"
          aria-describedby={`${id}-rules`}
          rows={8}
          value={answer}
          onChange={(ev) => onChange(ev.target.value)}
        />
      )}
      <div id={`${id}-rules`} className="ex-rules">
        <p>
          A plataforma confere só se o texto tem estas partes. Se ele está bom, quem julga é você.
        </p>
        <ul>
          {exercise.rules.map((rule, i) => (
            <li key={rule.name} className="ex-rule" data-ok={ok?.[i] ?? null}>
              <Icon
                name={ok?.[i] ? "done" : ok ? "doing" : "todo"}
                size={18}
                className="mt-0.5 flex-none"
              />
              <span>
                <RichText text={rule.name} />
                {ok ? <span className="sr-only">{ok[i] ? ": feito" : ": falta"}</span> : null}
                {ok?.[i] === false ? (
                  <small>
                    <RichText text={rule.fix} />
                  </small>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const TEXT: AnswerSpec<TextExercise, string> = {
  blank: (e) => e.starter,
  solution: (e) => e.model,
  parse: (_, draft) => asText(draft),
  grade: gradeText,
  View: TextView,
};
