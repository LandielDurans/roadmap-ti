"use client";
import { percent, topicCompletion, topicStatus } from "@/application/progress/selectors";
import { StatusChip } from "@/components/ui/Chips";
import { ProgressBar } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { Topic } from "@/domain/content";
import type { AppStateV2 } from "@/domain/state";

/** Tabela em telas largas; lista de cartões abaixo de 640px (sem rolagem horizontal da página). */
export function TopicTable({
  topics,
  app,
  caption,
}: {
  topics: Topic[];
  app: AppStateV2;
  caption: string;
}) {
  const ix = useIndexes();
  return (
    <>
      <div className="hidden overflow-x-auto sm:block">
        <table className="data-table">
          <caption className="label-mono">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Tópico</th>
              <th scope="col">Fase</th>
              <th scope="col">Trilha</th>
              <th scope="col">Horas</th>
              <th scope="col">Progresso</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {topics.map((t) => {
              const c = topicCompletion(t, app);
              return (
                <tr key={t.id}>
                  <td className="min-w-48">
                    <a href={`#topico-${t.id}`} className="font-semibold text-text hover:underline">
                      <RichText text={t.title} />
                    </a>
                  </td>
                  <td className="whitespace-nowrap text-text-muted">
                    {ix.phase.get(t.phase)?.code}
                  </td>
                  <td className="min-w-32 text-text-muted">{ix.track.get(t.track)?.label}</td>
                  <td className="tabular-nums">{t.hours} h</td>
                  <td className="min-w-32">
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        value={c}
                        label={`Progresso de ${plain(t.title)}`}
                        className="flex-1"
                      />
                      <span className="w-10 text-right tabular-nums">{percent(c)}%</span>
                    </div>
                  </td>
                  <td>
                    <StatusChip status={topicStatus(t.id, app)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-2 sm:hidden" aria-label={caption}>
        {topics.map((t) => {
          const c = topicCompletion(t, app);
          return (
            <li key={t.id}>
              <a href={`#topico-${t.id}`} className="card-flat card-link grid gap-2">
                <span className="font-semibold">
                  <RichText text={t.title} />
                </span>
                <span className="flex flex-wrap items-center gap-2 text-sm text-text-muted">
                  {ix.phase.get(t.phase)?.code} · {t.hours} h · {percent(c)}%
                  <StatusChip status={topicStatus(t.id, app)} />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
