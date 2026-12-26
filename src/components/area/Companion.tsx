"use client";
import { COMPANIONS } from "./companions";

export type CompanionMood = "parado" | "andando" | "comemora";

/** Personagem da área: anda no mapa e no trilho da aula. Decorativo (aria-hidden). */
export function Companion({
  area,
  mood = "parado",
  size = 40,
}: {
  area: string;
  mood?: CompanionMood;
  size?: number;
}) {
  const Draw = COMPANIONS[area] ?? COMPANIONS.hardware;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="companion"
      data-mood={mood}
      aria-hidden="true"
    >
      {Draw ? <Draw mood={mood} /> : null}
    </svg>
  );
}
