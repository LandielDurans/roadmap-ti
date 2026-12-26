// O desenho da aula (ADR 0011): nasce do id do tópico, com o vocabulário visual da área, e tem uma
// peça por etapa. Etapa concluída acende a peça. O mesmo desenho abre a página, marca cada capítulo
// e volta no fechamento. É decorativo: o que ele mostra também está escrito na página.
import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { useVisual } from "@/components/area/VisualProvider";
import type { AreaId } from "@/domain/ids";
import { ART_H, ART_W, round1 } from "./draw";
import { seeded } from "./seed";

/** Enquadra uma peça: ela fica à direita da banda e o resto do desenho sangra em volta. */
export function frameOn(
  piece: { x: number; y: number; width: number; height: number },
  box: { w: number; h: number },
): string {
  const ratio = box.w / box.h;
  const wide = ratio > 2;
  const share = wide ? 0.42 : 0.8;
  const v = Math.min(
    wide ? 900 : 560,
    Math.max(300, piece.width / share, piece.height * 1.2 * ratio),
  );
  const h = v / ratio;
  // Na banda larga o título ocupa a esquerda: a peça começa depois dele, mesmo que sangre à direita.
  const at = wide ? Math.max(0.76, 0.6 + piece.width / 2 / v) : 0.5;
  return [piece.x + piece.width / 2 - v * at, piece.y + piece.height / 2 - h / 2, v, h]
    .map(round1)
    .join(" ");
}

export function LessonArt({
  area,
  topicId,
  lit,
  only,
  next,
  className = "",
}: {
  area: AreaId;
  topicId: string;
  /** Uma entrada por etapa: concluída ou não. */
  lit: readonly boolean[];
  /** Cena de capítulo: a câmera chega perto desta etapa. */
  only?: number;
  /** Próxima etapa a estudar. */
  next?: number;
  className?: string;
}) {
  const n = Math.max(1, lit.length);
  const { lessonArt } = useVisual();
  const { back, pieces, front } = lessonArt(n, seeded(topicId));
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg || only === undefined || typeof ResizeObserver === "undefined") return;
    const aim = () => {
      const piece = svg.querySelectorAll<SVGGElement>(":scope > .piece")[only];
      const { clientWidth: w, clientHeight: h } = svg;
      if (piece && w && h) svg.setAttribute("viewBox", frameOn(piece.getBBox(), { w, h }));
    };
    aim();
    const ro = new ResizeObserver(aim);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [only]);
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${ART_W} ${ART_H}`}
      preserveAspectRatio={only === undefined ? undefined : "xMidYMid slice"}
      className={`lesson-art ${only === undefined ? "" : "is-close"} ${className}`}
      data-scene={area}
      aria-hidden="true"
      focusable="false"
    >
      <g className="back">{back}</g>
      {pieces.map((piece, i) => (
        <g
          // biome-ignore lint/suspicious/noArrayIndexKey: a peça é a posição da etapa
          key={i}
          className="piece"
          data-lit={lit[i] ? "true" : undefined}
          data-on={only === i || next === i ? "true" : undefined}
          style={{ "--t": n === 1 ? 0 : i / (n - 1), "--i": i } as CSSProperties}
        >
          {piece}
        </g>
      ))}
      <g className="front">{front}</g>
    </svg>
  );
}
