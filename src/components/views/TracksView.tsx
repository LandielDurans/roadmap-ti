"use client";
import { useContent, useProgress } from "@/application/progress/ProgressProvider";
import { percent, topicStatus, trackProgress } from "@/application/progress/selectors";
import { StatusChip } from "@/components/ui/Chips";
import { Icon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/Progress";
import { RichText } from "@/components/ui/RichText";
import { formatHours, ViewHeader } from "./shared";

export function TracksView() {
  const content = useContent();
  const { app } = useProgress();
  return (
    <div>
      <ViewHeader title="Trilhas" eyebrow={`${content.tracks.length} trilhas`}>
        As trilhas cortam as fases por assunto. Os tópicos aparecem na ordem em que os
        pré-requisitos são cumpridos.
      </ViewHeader>
      <ul className="grid gap-5 lg:grid-cols-2">
        {content.tracks.map((tr) => {
          const topics = content.topics.filter((t) => t.track === tr.id);
          const prog = trackProgress(content, app, tr.id);
          return (
            <li key={tr.id} className="card grid content-start gap-4">
              <div className="flex items-start gap-3">
                <span
                  className="grid size-11 flex-none place-items-center rounded-full border"
                  style={{ color: tr.color, borderColor: `${tr.color}66` }}
                >
                  <Icon name={tr.icon} size={22} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold">{tr.label}</h2>
                  <p className="text-sm text-text-muted">{tr.description}</p>
                </div>
              </div>
              <div className="grid gap-1.5">
                <ProgressBar value={prog.completion} label={`Progresso da trilha ${tr.label}`} />
                <p className="text-xs text-text-subtle">
                  {percent(prog.completion)}% · {topics.length} tópicos ·{" "}
                  {formatHours(prog.totalHours)}
                </p>
              </div>
              <ol className="grid gap-1.5">
                {topics.map((t) => (
                  <li key={t.id}>
                    <a
                      href={`#topico-${t.id}`}
                      className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-text no-underline hover:bg-surface-2"
                    >
                      <span className="min-w-0 text-sm font-semibold">
                        <RichText text={t.title} />
                      </span>
                      <StatusChip status={topicStatus(t.id, app)} />
                    </a>
                  </li>
                ))}
              </ol>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
