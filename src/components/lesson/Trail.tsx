"use client";
import { type RefObject, useCallback, useEffect, useId, useMemo, useState } from "react";
import { Companion } from "@/components/area/Companion";
import { useVisual } from "@/components/area/VisualProvider";
import type { CompanionMood } from "@/components/area/visual";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { AreaId } from "@/domain/ids";
import { prefersReducedMotion } from "@/infrastructure/browser/environment";
import { TRAIL_WIDTH, trailPath, trailProgress } from "./trailPath";

export interface Stop {
  id: string;
  title: string;
  /** Número do capítulo; as outras paradas levam ícone. */
  number?: number;
  icon?: string;
  done: boolean;
}

export const stopAnchor = (id: string) => `aula-${id}`;

/** Rola até a seção e põe o foco no título dela. */
export function goToStop(id: string) {
  const section = document.getElementById(stopAnchor(id));
  if (!section) return;
  section.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  section.querySelector<HTMLElement>("[data-stop-title]")?.focus({ preventScroll: true });
}

/** Acompanha a leitura: escreve `--trail` (0 a 1) na raiz e devolve a parada atual. */
export function useTrail(root: RefObject<HTMLElement | null>, ids: readonly string[]) {
  const [active, setActive] = useState(0);
  const [walking, setWalking] = useState(false);
  const key = ids.join(" ");
  useEffect(() => {
    const anchors = key.split(" ").map(stopAnchor);
    let frame = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const read = () => {
      frame = 0;
      const tops = anchors.flatMap((a) => {
        const el = document.getElementById(a);
        return el ? [el.getBoundingClientRect().top] : [];
      });
      const { at, index } = trailProgress(tops, window.innerHeight * 0.4);
      root.current?.style.setProperty("--trail", at.toFixed(4));
      setActive(index);
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(read);
      setWalking(true);
      clearTimeout(idle);
      idle = setTimeout(() => setWalking(false), 260);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [key, root]);
  return { active, walking };
}

function StopMark({ stop }: { stop: Stop }) {
  return (
    <span className="stop-mark" aria-hidden="true">
      <span className="stop-dot">
        {stop.done ? (
          <Icon name="check" size={14} strokeWidth={3} />
        ) : stop.number ? (
          stop.number
        ) : (
          <Icon name={stop.icon ?? "flag"} size={14} strokeWidth={2.2} />
        )}
      </span>
    </span>
  );
}

interface TrailProps {
  area: AreaId;
  stops: readonly Stop[];
  active: number;
  mood: CompanionMood;
  label: string;
}

/** Trilho lateral (telas largas): o mapa da aula, com o personagem onde a pessoa está lendo. */
export function Rail({ area, stops, active, mood, label }: TrailProps) {
  const [room, setRoom] = useState(640);
  useEffect(() => {
    const read = () => setRoom(window.innerHeight - 120);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  const gap = Math.round(Math.min(86, Math.max(50, (room - 44) / Math.max(1, stops.length - 1))));
  const { rail } = useVisual();
  const path = useMemo(() => trailPath(rail, stops.length, gap), [rail, stops.length, gap]);
  return (
    <nav className="rail no-print" aria-label={label}>
      <div className="rail-map" style={{ height: path.height }}>
        <svg width={TRAIL_WIDTH} height={path.height} aria-hidden="true">
          <path className="rail-base" d={path.d} />
          <path className="rail-fill" d={path.d} pathLength="1" />
        </svg>
        <ol>
          {stops.map((s, i) => (
            <li
              key={s.id}
              data-done={s.done || undefined}
              style={
                {
                  top: path.stops[i]?.y,
                  "--x": `${path.stops[i]?.x ?? 0}px`,
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                className="rail-stop"
                aria-current={i === active ? "step" : undefined}
                onClick={() => goToStop(s.id)}
              >
                <StopMark stop={s} />
                <span className="rail-title">
                  <RichText text={s.title} />
                  {s.done ? <span className="sr-only"> (concluído)</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <span className="rail-walker" style={{ offsetPath: `path("${path.d}")` }}>
          <Companion area={area} mood={mood} size={38} />
        </span>
      </div>
    </nav>
  );
}

/** Trilho do celular: uma linha presa no topo; tocar abre a lista de paradas. */
export function TrailBar({ area, stops, active, mood, label }: TrailProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const now = stops[active];
  const go = useCallback((id: string) => {
    setOpen(false);
    // Depois de o diálogo devolver o foco ao botão.
    setTimeout(() => goToStop(id), 30);
  }, []);
  return (
    <div className="trail-bar no-print">
      <button
        type="button"
        className="trail-open"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="listChecks" size={18} />
        <span id={titleId} className="trail-now">
          <span className="sr-only">{label}. Você está em: </span>
          {now ? <RichText text={now.title} /> : null}
        </span>
        <span className="trail-count">
          {active + 1}/{stops.length}
        </span>
      </button>
      <div className="trail-line" aria-hidden="true">
        {stops.map((s, i) => (
          <i
            key={s.id}
            data-done={s.done || undefined}
            style={{ left: `${(i / Math.max(1, stops.length - 1)) * 100}%` }}
          />
        ))}
        <span className="trail-walker">
          <Companion area={area} mood={mood} size={28} />
        </span>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title={label}>
        <ol className="stop-list">
          {stops.map((s, i) => (
            <li key={s.id} data-done={s.done || undefined}>
              <button
                type="button"
                className="stop-go"
                aria-current={i === active ? "step" : undefined}
                onClick={() => go(s.id)}
              >
                <StopMark stop={s} />
                <span>
                  <RichText text={s.title} />
                  {s.done ? <span className="sr-only"> (concluído)</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </Dialog>
    </div>
  );
}
