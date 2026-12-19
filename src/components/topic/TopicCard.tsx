"use client";
import { checkedCount, topicCompletion, topicStatus } from "@/application/progress/selectors";
import { HoursChip, PriorityChip, StatusChip, TrackChip } from "@/components/ui/Chips";
import { ProgressBar } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { Topic } from "@/domain/content";
import type { AppStateV2 } from "@/domain/state";

export function TopicCard({ topic, app }: { topic: Topic; app: AppStateV2 }) {
  const ix = useIndexes();
  const track = ix.track.get(topic.track);
  const done = checkedCount(topic, app);
  const status = topicStatus(topic.id, app);
  return (
    <a href={`#topico-${topic.id}`} className="card card-link flex h-full flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <span className="label-mono">#{String(topic.order).padStart(2, "0")}</span>
        <StatusChip status={status} />
      </div>
      <h3 className="text-lg font-bold">
        <RichText text={topic.title} />
      </h3>
      <p className="line-clamp-3 text-sm text-text-muted">
        <RichText text={topic.summary} />
      </p>
      <div className="mt-auto flex flex-wrap gap-2">
        {track ? <TrackChip track={track} /> : null}
        <PriorityChip priority={topic.priority} />
        <HoursChip hours={topic.hours} />
      </div>
      <div className="grid gap-1.5">
        <ProgressBar
          value={topicCompletion(topic, app)}
          label={`Progresso de ${plain(topic.title)}`}
        />
        <span className="text-xs text-text-subtle">
          {done}/{topic.subtopics.length} subtópicos
        </span>
      </div>
    </a>
  );
}
