"use client";
import { percent, topicCompletion, topicStatus } from "@/application/progress/selectors";
import { PRIORITY_LABEL, StatusChip } from "@/components/ui/Chips";
import { RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { Topic } from "@/domain/content";
import type { AppStateV2 } from "@/domain/state";

/** Estado e, no meio do caminho, a porcentagem. */
function Status({ topic, app }: { topic: Topic; app: AppStateV2 }) {
  const status = topicStatus(topic.id, app);
  const done = percent(topicCompletion(topic, app));
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <StatusChip status={status} />
      {status === "doing" && done > 0 ? (
        <span className="text-sm tabular-nums text-text-muted">{done}%</span>
      ) : null}
    </span>
  );
}

/** Tópicos de uma fase. Tabela em telas largas; lista abaixo de 640px, sem rolagem horizontal. */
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
        <table className="data-table lg:table-fixed">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Tópico</th>
              <th scope="col" className="w-52">
                Trilha
              </th>
              <th scope="col" className="w-32">
                Prioridade
              </th>
              <th scope="col" className="w-20">
                Horas
              </th>
              <th scope="col" className="w-48">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {topics.map((t) => (
              <tr key={t.id}>
                <td className="min-w-48">
                  <a href={`#topico-${t.id}`} className="font-semibold text-text hover:underline">
                    <RichText text={t.title} />
                  </a>
                </td>
                <td className="min-w-32 text-text-muted">{ix.track.get(t.track)?.label}</td>
                <td className="text-text-muted">{PRIORITY_LABEL[t.priority]}</td>
                <td className="whitespace-nowrap tabular-nums">{t.hours} h</td>
                <td>
                  <Status topic={t} app={app} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-2 sm:hidden" aria-label={caption}>
        {topics.map((t) => (
          <li key={t.id}>
            <a href={`#topico-${t.id}`} className="card-flat card-link grid gap-2">
              <span className="font-semibold">
                <RichText text={t.title} />
              </span>
              <span className="flex flex-wrap items-center justify-between gap-2 text-sm text-text-muted">
                {t.hours} h · {PRIORITY_LABEL[t.priority]}
                <Status topic={t} app={app} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
