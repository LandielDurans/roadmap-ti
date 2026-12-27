import { COMPANIONS } from "@/components/areas/companions";
import type { AreaId } from "@/domain/ids";
import type { CompanionMood } from "./visual";

/** Personagem da área: anda no mapa e no trilho da aula. Decorativo (aria-hidden). */
export function Companion({
  area,
  mood = "parado",
  size = 40,
}: {
  area: AreaId;
  mood?: CompanionMood;
  size?: number;
}) {
  const Draw = COMPANIONS[area];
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
