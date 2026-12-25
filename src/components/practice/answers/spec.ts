// O que cada tipo de exercício de resposta precisa dizer à moldura (AnswerForm).
import type { ComponentType } from "react";
import type { Grade } from "@/application/practice/grading";
import type { Exercise } from "@/domain/lesson";

/** Última correção, com a resposta que foi corrigida: a pessoa pode já ter mudado alguma coisa. */
export interface Checked<A> {
  answer: A;
  grade: Grade;
}

export interface AnswerViewProps<T extends Exercise, A> {
  exercise: T;
  answer: A;
  onChange(answer: A): void;
  checked: Checked<A> | null;
  /** Mostra uma resposta certa, sem edição. */
  locked: boolean;
}

export interface AnswerSpec<T extends Exercise, A> {
  blank(exercise: T): A;
  solution(exercise: T): A;
  /** Rascunho salvo; null se não serve mais (o exercício mudou). */
  parse(exercise: T, draft: unknown): A | null;
  grade(exercise: T, answer: A): Grade;
  View: ComponentType<AnswerViewProps<T, A>>;
}

export const asText = (draft: unknown): string | null => (typeof draft === "string" ? draft : null);

/** Lista de inteiros sem repetição, todos aceitos por `ok`. */
export function asIndexes(draft: unknown, ok: (n: number) => boolean): number[] | null {
  if (!Array.isArray(draft) || new Set(draft).size !== draft.length) return null;
  return draft.every((n) => Number.isInteger(n) && ok(n)) ? (draft as number[]) : null;
}

/** Certo ou errado do item `i`, enquanto ele continuar como foi corrigido. */
export function markOf<X>(
  {
    answer,
    checked,
    locked,
  }: Pick<AnswerViewProps<never, readonly X[]>, "answer" | "locked"> & {
    checked: Checked<readonly X[]> | null;
  },
  i: number,
): boolean | null {
  if (locked) return true;
  if (!checked || checked.answer[i] !== answer[i]) return null;
  return checked.grade.marks[i] ?? null;
}

/** Igual a `markOf`, para respostas que são um conjunto de escolhas. */
export function markOfChoice(
  {
    answer,
    checked,
    locked,
  }: Pick<AnswerViewProps<never, readonly number[]>, "answer" | "locked"> & {
    checked: Checked<readonly number[]> | null;
  },
  choice: number,
): boolean | null {
  if (!answer.includes(choice)) return null;
  if (locked) return true;
  return checked?.grade.marks[checked.answer.indexOf(choice)] ?? null;
}
