"use client";
import type { AreaId } from "@/domain/ids";

export type CompanionMood = "parado" | "andando" | "comemora";

/** Personagem da área: anda no mapa e no trilho da aula. Decorativo (aria-hidden). */
export function Companion({ size = 40 }: { area: AreaId; mood?: CompanionMood; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="12" fill="var(--color-primary)" />
    </svg>
  );
}
