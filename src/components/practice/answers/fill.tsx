"use client";
import { gradeFill } from "@/application/practice/grading";
import type { FillExercise } from "@/domain/lesson";
import { Highlight, indentStyle } from "./Code";
import { Mark } from "./Mark";
import { type AnswerSpec, type AnswerViewProps, markOf } from "./spec";

/** Pontuação colada na lacuna: `;` e `)` não descem sozinhos para a linha de baixo. */
const closing = (text = "") => /^[;,.)\]}>]{0,3}/.exec(text)?.[0] ?? "";

function FillView(props: AnswerViewProps<FillExercise, string[]>) {
  const { exercise, answer, onChange, locked } = props;
  const only = exercise.blanks.length === 1;
  const blank = (n: number) => {
    const i = n - 1;
    const value = answer[i] ?? "";
    const mark = markOf(props, i);
    // Largura pela resposta mais comprida, arredondada para não contar as letras de graça.
    const longest = Math.max(...(exercise.blanks[i]?.accept ?? []).map((a) => a.length), 0);
    const width = Math.max(Math.ceil((longest + 1) / 6) * 6, value.length + 1);
    return (
      <span className="ex-blank" data-ok={mark}>
        <input
          className="ex-blank-input"
          aria-label={only ? "Lacuna" : `Lacuna ${n}`}
          aria-invalid={mark === false || undefined}
          style={{ "--w": `${width}ch` } as React.CSSProperties}
          value={value}
          placeholder={only ? "?" : String(n)}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          readOnly={locked}
          onChange={(ev) =>
            onChange(exercise.blanks.map((_, j) => (j === i ? ev.target.value : (answer[j] ?? ""))))
          }
        />
        <Mark ok={mark} />
      </span>
    );
  };
  return (
    <div className="ex-code">
      {exercise.template.split("\n").map((line, l) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: linhas de um texto imutável
        <span key={l} className="ex-line">
          <span className="ex-line-n" data-n={l + 1} />
          <code style={indentStyle(line)}>
            {line.split(/\{\{(\d+)\}\}/).map((part, p, parts) =>
              // Posições ímpares são os números das lacunas.
              p % 2 === 1 ? (
                <span key={`b${part}`} className="ex-keep">
                  {blank(Number(part))}
                  {closing(parts[p + 1])}
                </span>
              ) : (
                <Highlight
                  // biome-ignore lint/suspicious/noArrayIndexKey: partes de um texto imutável
                  key={p}
                  text={p === 0 ? part : part.slice(closing(part).length)}
                  lang={exercise.lang}
                />
              ),
            )}
            {"\n"}
          </code>
        </span>
      ))}
    </div>
  );
}

export const FILL: AnswerSpec<FillExercise, string[]> = {
  blank: (e) => e.blanks.map(() => ""),
  solution: (e) => e.blanks.map((b) => b.accept[0] ?? ""),
  parse: (e, draft) =>
    Array.isArray(draft) &&
    draft.length === e.blanks.length &&
    draft.every((d) => typeof d === "string")
      ? (draft as string[])
      : null,
  grade: gradeFill,
  View: FillView,
};
