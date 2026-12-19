import type { Priority, Track } from "@/domain/content";
import type { TopicStatus } from "@/domain/state";
import { Icon } from "./icons";

export const STATUS_LABEL: Record<TopicStatus, string> = {
  todo: "A fazer",
  doing: "Em andamento",
  done: "Concluído",
};
export const STATUS_COLOR: Record<TopicStatus, string> = {
  todo: "#b4adc4",
  doing: "#fd9e61",
  done: "#4ac58e",
};
export const PRIORITY_LABEL: Record<Priority, string> = {
  essencial: "Essencial",
  diferencial: "Diferencial",
  avancado: "Avançado",
};
const PRIORITY_COLOR: Record<Priority, string> = {
  essencial: "#9db4fb",
  diferencial: "#f0abfc",
  avancado: "#fdba74",
};

export function StatusChip({ status }: { status: TopicStatus }) {
  return (
    <span className="chip" style={{ color: STATUS_COLOR[status] }}>
      <Icon name={status} size={14} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function TrackChip({ track }: { track: Track }) {
  return (
    <span className="chip" style={{ color: track.color, borderColor: `${track.color}55` }}>
      <Icon name={track.icon} size={14} />
      {track.label}
    </span>
  );
}

export function PriorityChip({ priority }: { priority: Priority }) {
  return (
    <span className="chip" style={{ color: PRIORITY_COLOR[priority] }}>
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function HoursChip({ hours }: { hours: number }) {
  return (
    <span className="chip text-text-muted">
      <Icon name="clock" size={14} />
      {hours} h
    </span>
  );
}
