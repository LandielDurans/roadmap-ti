"use client";
import { useId } from "react";
import { checkRules, fitsSize, gradeText, type TextAnswer } from "@/application/practice/grading";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { TextExercise } from "@/domain/lesson";
import { type AnswerSpec, type AnswerViewProps, asIndexes } from "./spec";

function TextView({
  exercise,
  answer,
  onChange,
  checked,
  locked,
}: AnswerViewProps<TextExercise, TextAnswer>) {
  const id = useId();
  const { text, own } = answer;
  // Depois da primeira correção, a lista acompanha o que a pessoa escreve.
  const live = checked && checked.grade.status !== "incompleto";
  const found = locked || live ? checkRules(text, exercise.rules) : null;
  return (
    <div className="ex-text">
      {locked ? (
        <p className="input ex-text-read">{text}</p>
      ) : (
        <textarea
          className="input ex-text-write"
          aria-label="Seu texto"
          aria-describedby={`${id}-rules`}
          rows={8}
          value={text}
          onChange={(ev) => onChange({ ...answer, text: ev.target.value })}
        />
      )}
      <div id={`${id}-rules`} className="ex-rules">
        <p>
          A plataforma procura estas partes pelas palavras e pode não reconhecer as suas. Se o texto
          está bom, quem julga é você.
        </p>
        <ul>
          {exercise.rules.map((rule, i) => {
            const size = fitsSize(text, rule);
            const mine = own.includes(i) && size;
            const missing = found?.[i] === false;
            const ok = found ? !missing || mine : null;
            return (
              <li key={rule.name} className="ex-rule" data-ok={ok}>
                <Icon
                  name={ok ? "done" : found ? "doing" : "todo"}
                  size={18}
                  className="mt-0.5 flex-none"
                />
                <span>
                  <RichText text={rule.name} />
                  {found ? (
                    <span className="sr-only">
                      {!missing ? ": achei" : mine ? ": confirmado por você" : ": não achei"}
                    </span>
                  ) : null}
                  {missing && !mine ? (
                    <small>
                      <RichText text={rule.fix} />
                    </small>
                  ) : null}
                  {missing && size && !locked ? (
                    <label className="ex-own">
                      <input
                        type="checkbox"
                        checked={mine}
                        onChange={(ev) =>
                          onChange({
                            text,
                            own: ev.target.checked ? [...own, i] : own.filter((n) => n !== i),
                          })
                        }
                      />
                      Meu texto já faz isso
                      <span className="sr-only">: {rule.name.replaceAll("`", "")}</span>
                    </label>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export const TEXT: AnswerSpec<TextExercise, TextAnswer> = {
  blank: (e) => ({ text: e.starter, own: [] }),
  solution: (e) => ({ text: e.model, own: [] }),
  parse: (e, draft) => {
    // Rascunho de antes da confirmação: só o texto.
    if (typeof draft === "string") return { text: draft, own: [] };
    if (typeof draft !== "object" || draft === null) return null;
    const { text, own } = draft as Partial<Record<keyof TextAnswer, unknown>>;
    if (typeof text !== "string") return null;
    return { text, own: asIndexes(own, (n) => n >= 0 && n < e.rules.length) ?? [] };
  },
  grade: gradeText,
  View: TextView,
};
