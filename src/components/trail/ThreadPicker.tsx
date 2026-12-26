import type { CSSProperties } from "react";
import type { TrailThread } from "@/application/trail/trail";

/** Os fios pelo nome. Tocar em um acende o caminho dele; tocar de novo apaga. */
export function ThreadPicker({
  threads,
  value,
  onPick,
}: {
  threads: readonly TrailThread[];
  value: string | null;
  onPick: (id: string) => void;
}) {
  return (
    <ul className="trilha-picker" aria-label="Acender uma trilha">
      {threads.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            className="trilha-pick"
            aria-pressed={t.id === value}
            style={{ "--thread": t.color } as CSSProperties}
            onClick={() => onPick(t.id)}
          >
            {t.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
