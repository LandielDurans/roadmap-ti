"use client";
// Qual corretor e qual tela cada tipo de resposta usa.
import type { ReactElement } from "react";
import type { Exercise } from "@/domain/lesson";
import { AnswerForm, type AnswerFormProps } from "./AnswerForm";
import { FILL } from "./fill";
import { FIND_LINE } from "./findLine";
import { MATCH } from "./match";
import { NUMBER } from "./number";
import { ORDER } from "./order";
import { PREDICT } from "./predict";
import { QUIZ } from "./quiz";
import type { AnswerSpec } from "./spec";
import { TEXT } from "./text";

const ANSWER_KINDS = [
  "quiz",
  "lacunas",
  "ordenar",
  "prever",
  "numero",
  "associar",
  "achar-linha",
  "texto",
] as const;
export type AnswerKind = (typeof ANSWER_KINDS)[number];
export type AnswerExercise = Extract<Exercise, { kind: AnswerKind }>;

export const isAnswer = (e: Exercise): e is AnswerExercise =>
  (ANSWER_KINDS as readonly string[]).includes(e.kind);

/** Chama `use` com o exercício e o corretor do mesmo tipo. */
function withSpec(
  e: AnswerExercise,
  use: <T extends Exercise, A>(exercise: T, spec: AnswerSpec<T, A>) => ReactElement,
): ReactElement {
  switch (e.kind) {
    case "quiz":
      return use(e, QUIZ);
    case "lacunas":
      return use(e, FILL);
    case "ordenar":
      return use(e, ORDER);
    case "prever":
      return use(e, PREDICT);
    case "numero":
      return use(e, NUMBER);
    case "associar":
      return use(e, MATCH);
    case "achar-linha":
      return use(e, FIND_LINE);
    case "texto":
      return use(e, TEXT);
  }
}

export function Answer({
  exercise,
  ...props
}: { exercise: AnswerExercise } & Omit<AnswerFormProps<Exercise, unknown>, "exercise" | "spec">) {
  return withSpec(exercise, (e, spec) => <AnswerForm {...props} exercise={e} spec={spec} />);
}

/** A resposta certa, na mesma tela do exercício, sem edição. */
export function AnswerSolution({ exercise }: { exercise: AnswerExercise }) {
  return withSpec(exercise, (e, spec) => (
    <fieldset disabled aria-label="Resposta certa">
      <spec.View exercise={e} answer={spec.solution(e)} onChange={() => {}} checked={null} locked />
    </fieldset>
  ));
}
