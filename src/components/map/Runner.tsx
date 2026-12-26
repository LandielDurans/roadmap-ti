"use client";
// Algo que percorre a rota (faísca, pacote, sinal…). Só `transform` e `opacity`: roda no compositor.
import { type ReactNode, useEffect, useRef } from "react";
import { lengthOf, type Pt } from "./geometry";

export function Runner({
  points,
  speed,
  phase = 0,
  playing,
  children,
}: {
  points: readonly Pt[];
  speed: number;
  /** Ponto de partida no ciclo, de 0 a 1. */
  phase?: number;
  playing: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const anim = useRef<Animation | null>(null);
  useEffect(() => {
    const el = ref.current;
    const total = lengthOf(points);
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;
    if (!el || total < 1 || still || typeof el.animate !== "function") return;
    let done = 0;
    const frames = points.map((p, i) => {
      const before = points[i - 1];
      if (before) done += Math.hypot(p.x - before.x, p.y - before.y);
      return {
        transform: `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`,
        opacity: i === 0 || i === points.length - 1 ? 0 : 1,
        offset: Math.min(1, done / total),
      };
    });
    const duration = (total / speed) * 1000;
    const a = el.animate(frames, {
      duration,
      iterations: Number.POSITIVE_INFINITY,
      delay: -phase * duration,
    });
    anim.current = a;
    return () => {
      a.cancel();
      anim.current = null;
    };
  }, [points, speed, phase]);
  useEffect(() => {
    if (playing) anim.current?.play();
    else anim.current?.pause();
  }, [playing]);
  return (
    <div ref={ref} className="map-runner" aria-hidden="true">
      {children}
    </div>
  );
}
