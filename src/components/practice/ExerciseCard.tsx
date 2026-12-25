"use client";
import type { Exercise } from "@/domain/lesson";

/** Moldura de qualquer exercício: enunciado, área de resposta, dicas, correção e explicação. */
export function ExerciseCard({ exercise }: { topicId: string; exercise: Exercise }) {
  return <p>{exercise.title}</p>;
}
