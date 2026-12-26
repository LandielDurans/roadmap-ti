"use client";
// O que aparece ao abrir uma estação: uma frase, "Continuar" e os tópicos como paradas da rota.
import { type Ref, useId, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { TopicStatus } from "@/domain/state";
import type { MapStation } from "./RoadMap";

const STOP_STATE: Record<TopicStatus, string> = {
  todo: "a fazer",
  doing: "em andamento",
  done: "concluído",
};

/** Marca da parada: vazia, pela metade ou cheia com um visto. Lê-se sem depender da cor. */
function StopMark({ state }: { state: TopicStatus }) {
  return (
    <svg viewBox="0 0 24 24" className="stop-mark" data-state={state} aria-hidden="true">
      <circle className="stop-ring" cx="12" cy="12" r="9" />
      {state === "doing" ? <path className="stop-fill" d="M12 3 a9 9 0 0 1 0 18z" /> : null}
      {state === "done" ? (
        <>
          <circle className="stop-fill" cx="12" cy="12" r="9" />
          <path className="stop-tick" d="M8 12.4 l2.8 2.8 L16 9.6" />
        </>
      ) : null}
    </svg>
  );
}

export function StationPanel({
  id,
  station,
  notch,
  onClose,
  panelRef,
}: {
  id: string;
  station: MapStation;
  /** Posição horizontal da estação: o painel aponta para ela. */
  notch: number;
  onClose: () => void;
  panelRef: Ref<HTMLElement>;
}) {
  const [details, setDetails] = useState(false);
  const base = useId();
  const { stops } = station;
  const next = stops.find((s) => s.state === "doing") ?? stops.find((s) => s.state === "todo");
  const started = stops.some((s) => s.state !== "todo");
  const target = next ?? stops[0];
  const half = Math.ceil(stops.length / 2);
  return (
    <section ref={panelRef} id={id} className="map-panel" aria-labelledby={`${base}-t`}>
      <span className="panel-notch" style={{ left: notch }} aria-hidden="true" />
      <div className="panel-intro">
        <h2 id={`${base}-t`} className="panel-title">
          {station.title}
        </h2>
        <p className="panel-text">
          <RichText text={station.description} />
        </p>
        <div className="panel-actions">
          {target ? (
            <a href={target.href} className="btn btn-primary">
              {next ? (started ? "Continuar" : "Começar") : "Rever"}
              <Icon name="arrowRight" size={18} />
              <span className="sr-only">: {target.title.replace(/`/g, "")}</span>
            </a>
          ) : null}
          <button
            type="button"
            className="btn panel-more"
            aria-expanded={details}
            aria-controls={`${base}-d`}
            onClick={() => setDetails((d) => !d)}
          >
            Detalhes
            <Icon name="chevronDown" size={18} className={details ? "rotate-180" : ""} />
          </button>
        </div>
      </div>
      {stops.length === 0 ? (
        <p className="panel-text">Nenhum tópico desta fase passa nos filtros.</p>
      ) : (
        <ol className="panel-stops" style={{ "--half": half } as React.CSSProperties}>
          {stops.map((s, i) => (
            <li
              key={s.id}
              data-state={s.state}
              data-break={i === half - 1 ? "" : undefined}
              style={{ "--i": i } as React.CSSProperties}
            >
              <a href={s.href} className="stop" data-next={s === next ? "" : undefined}>
                <StopMark state={s.state} />
                <span className="stop-text">
                  <RichText text={s.title} />
                  {details ? <span className="stop-meta">{s.meta}</span> : null}
                </span>
                <span className="sr-only">, {STOP_STATE[s.state]}</span>
              </a>
            </li>
          ))}
        </ol>
      )}
      <div id={`${base}-d`} className="panel-details" hidden={!details}>
        <p className="panel-hours">{station.meta}</p>
        {station.note ? <p>{station.note}</p> : null}
        <ul>
          {station.outcomes.map((o) => (
            <li key={o}>
              <RichText text={o} />
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="icon-btn panel-close" onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="sr-only">Fechar {station.title}</span>
      </button>
    </section>
  );
}
