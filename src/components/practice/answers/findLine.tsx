"use client";
import { useId } from "react";
import { gradeFindLine } from "@/application/practice/grading";
import type { FindLineExercise } from "@/domain/lesson";
import { Highlight, indentStyle } from "./Code";
import { Mark } from "./Mark";
import { type AnswerSpec, type AnswerViewProps, asIndexes, markOfChoice } from "./spec";

function FindLineView(props: AnswerViewProps<FindLineExercise, number[]>) {
  const { exercise, answer, onChange, locked } = props;
  const name = useId();
  const many = exercise.lines.length > 1;
  return (
    <>
      {many && !locked ? <p className="ex-note">O problema está em mais de uma linha.</p> : null}
      <div className="ex-code ex-pick">
        {exercise.code.split("\n").map((line, i) => {
          const n = i + 1;
          const content = (
            <>
              <span className="ex-line-n" data-n={n} />
              <code style={indentStyle(line)}>
                <Highlight text={line} lang={exercise.lang} />
              </code>
            </>
          );
          if (line.trim() === "" && !exercise.lines.includes(n))
            return (
              <span key={n} className="ex-line">
                {content}
              </span>
            );
          const picked = answer.includes(n);
          const mark = markOfChoice(props, n);
          return (
            <label key={n} className="ex-line ex-choice" data-ok={mark}>
              <input
                className="ex-choice-input"
                type={many ? "checkbox" : "radio"}
                name={name}
                aria-label={`Linha ${n}: ${line.trim()}`}
                checked={picked}
                onChange={() =>
                  onChange(many ? (picked ? answer.filter((x) => x !== n) : [...answer, n]) : [n])
                }
              />
              {content}
              <Mark ok={mark} />
            </label>
          );
        })}
      </div>
    </>
  );
}

export const FIND_LINE: AnswerSpec<FindLineExercise, number[]> = {
  blank: () => [],
  solution: (e) => [...e.lines],
  parse: (e, draft) => asIndexes(draft, (n) => n >= 1 && n <= e.code.split("\n").length),
  grade: gradeFindLine,
  View: FindLineView,
};
