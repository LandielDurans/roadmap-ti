"use client";
// Ciclo de um exercício de resposta: responder, verificar, entender o que falhou, tentar de novo.
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { Exercise } from "@/domain/lesson";
import { parseJsonSafe } from "@/infrastructure/transfer/safeJson";
import type { AnswerSpec, Checked } from "./spec";

export interface AnswerFormProps<T extends Exercise, A> {
  exercise: T;
  spec: AnswerSpec<T, A>;
  titleId: string;
  /** Já resolvido antes. */
  solved: boolean;
  onSolved(): void;
  draft: string | null;
  onDraft(draft: string): void;
  /** Errou uma vez: a moldura libera a solução. */
  onTried(): void;
  onRedo(): void;
  /** Dicas e solução: os botões, ao lado de "Verificar", e o que eles abrem. */
  help(done: boolean): { buttons: ReactNode; panels: ReactNode };
}

function readDraft<T extends Exercise, A>(spec: AnswerSpec<T, A>, e: T, draft: string | null) {
  if (draft === null) return null;
  const parsed = parseJsonSafe(draft);
  return parsed.ok ? spec.parse(e, parsed.value) : null;
}

export function AnswerForm<T extends Exercise, A>({
  exercise,
  spec,
  titleId,
  solved,
  onSolved,
  draft,
  onDraft,
  onTried,
  onRedo,
  help,
}: AnswerFormProps<T, A>) {
  const [answer, setAnswer] = useState<A>(
    () => readDraft(spec, exercise, draft) ?? spec.blank(exercise),
  );
  const [checked, setChecked] = useState<(Checked<A> & { times: number }) | null>(null);
  /** Mexeu ou pediu para refazer: a partir daqui vale o que está na tela, não o que já resolveu. */
  const [touched, setTouched] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const focusFirst = useRef(false);

  const justRight = checked?.grade.status === "certo";
  const done = justRight || (solved && !touched);
  // Resolvido em outra visita: mostra a resposta da pessoa ou, se o rascunho se perdeu, uma certa.
  const shown =
    done && !justRight && spec.grade(exercise, answer).status !== "certo"
      ? spec.solution(exercise)
      : answer;

  useEffect(() => {
    if (!checked) return;
    result.current?.scrollIntoView?.({ block: "nearest" });
    // "Verificar" sai da tela quando acerta: sem isto o teclado voltaria ao topo da página.
    if (checked.grade.status === "certo") result.current?.focus({ preventScroll: true });
  }, [checked]);
  useEffect(() => {
    if (!focusFirst.current) return;
    focusFirst.current = false;
    form.current?.querySelector<HTMLElement>("fieldset :is(input, textarea, button)")?.focus();
  });

  const change = (next: A) => {
    setAnswer(next);
    setTouched(true);
    onDraft(JSON.stringify(next));
  };
  const redo = () => {
    change(spec.blank(exercise));
    setChecked(null);
    focusFirst.current = true;
    onRedo();
  };
  const verify = () => {
    const grade = spec.grade(exercise, answer);
    setChecked((c) => ({ answer, grade, times: (c?.times ?? 0) + 1 }));
    if (grade.status === "certo") onSolved();
    if (grade.status === "errado") onTried();
  };

  const status = done ? "certo" : checked?.grade.status;
  const message = checked?.grade.message ?? "";
  const { buttons, panels } = help(done);
  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!done) verify();
      }}
    >
      <fieldset disabled={done} aria-labelledby={titleId}>
        <spec.View
          exercise={exercise}
          answer={shown}
          onChange={change}
          checked={checked}
          locked={done}
        />
      </fieldset>
      <div className="ex-actions">
        {done ? (
          <button type="button" className="btn" onClick={redo}>
            <Icon name="reset" size={18} />
            Refazer
          </button>
        ) : (
          <button type="submit" className="btn btn-primary">
            Verificar
          </button>
        )}
        {buttons}
      </div>
      <div ref={result} role="status" tabIndex={-1} className="ex-result">
        {status ? (
          <div key={checked?.times ?? 0} className="ex-verdict" data-status={status}>
            <span className="ex-verdict-icon">
              <Icon
                name={status === "certo" ? "check" : status === "errado" ? "target" : "info"}
                size={20}
                strokeWidth={2.5}
              />
            </span>
            <div>
              {status === "incompleto" ? null : (
                <p className="ex-verdict-title">
                  {status === "certo" ? (justRight ? "Certo" : "Resolvido") : "Ainda não"}
                </p>
              )}
              {message ? (
                <p>
                  <RichText text={message} />
                </p>
              ) : null}
              {done ? (
                <p className="ex-explain">
                  <RichText text={exercise.explain} />
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
      {panels}
    </form>
  );
}
