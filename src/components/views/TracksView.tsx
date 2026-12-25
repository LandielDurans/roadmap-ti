"use client";
import { type CSSProperties, useId, useState } from "react";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import { topicStatus } from "@/application/progress/selectors";
import { StatusChip } from "@/components/ui/Chips";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { Topic, Track } from "@/domain/content";
import type { AppStateV2 } from "@/domain/state";
import { AreaViewHeader } from "./shared";

/** Uma trilha como linha de metrô: uma marca por tópico. Os nomes aparecem ao abrir. */
function TrackLine({ track, topics, app }: { track: Track; topics: Topic[]; app: AppStateV2 }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const states = topics.map((t) => topicStatus(t.id, app));
  const done = states.filter((s) => s === "done").length;
  return (
    <li className="track" style={{ "--track": track.color } as CSSProperties}>
      <h2>
        <button
          type="button"
          className="track-head"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="track-icon">
            <Icon name={track.icon} size={22} />
          </span>
          <span className="track-name">{track.label}</span>
          <span className="track-count">
            {done}/{topics.length}
            <span className="sr-only"> tópicos concluídos</span>
          </span>
          <Icon name="chevronDown" size={20} className={open ? "rotate-180" : ""} />
          <span className="track-line" aria-hidden="true">
            {topics.map((t, i) => (
              <i key={t.id} data-state={states[i]} />
            ))}
          </span>
        </button>
      </h2>
      <div id={id} hidden={!open} className="track-body">
        <p className="text-sm text-text-muted">{track.description}</p>
        <ol>
          {topics.map((t, i) => (
            <li key={t.id}>
              <a href={`#topico-${t.id}`}>
                <span className="min-w-0">
                  <RichText text={t.title} />
                </span>
                <StatusChip status={states[i] ?? "todo"} />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </li>
  );
}

export function TracksView() {
  const content = useContent();
  const { app } = useProgress();
  return (
    <div>
      <AreaViewHeader view="trilhas" eyebrow={`${content.tracks.length} trilhas`} />
      <ul className="grid items-start gap-3 lg:grid-cols-2">
        {content.tracks.map((tr) => (
          <TrackLine
            key={tr.id}
            track={tr}
            app={app}
            topics={content.topics.filter((t) => t.track === tr.id)}
          />
        ))}
      </ul>
    </div>
  );
}
