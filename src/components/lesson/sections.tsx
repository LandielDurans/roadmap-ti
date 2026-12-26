"use client";
// O material do tópico que não é aula: o que o painel lateral mostrava (ADR 0011). Na página com
// aula ele fica recolhido no fim; na página sem aula ele é o guia de estudo.
import { useId, useMemo } from "react";
import {
  useContent,
  useProgress,
  useProgressActions,
  useSite,
} from "@/application/progress/ProgressProvider";
import { topicStatus } from "@/application/progress/selectors";
import { STATUS_LABEL } from "@/components/ui/Chips";
import { ExternalLink, SegmentedControl } from "@/components/ui/Controls";
import { CopyButton } from "@/components/ui/CopyButton";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import { bridgesFrom } from "@/domain/bridge";
import type { AreaBridge, Resource, ResourceKind, Topic } from "@/domain/content";
import { NOTES_MAX, type TopicStatus } from "@/domain/state";

const RESOURCE_KIND_LABEL: Record<ResourceKind, string> = {
  documentacao: "Documentação",
  "datasheet-manual": "Datasheet/manual",
  curso: "Curso",
  "livro-livre": "Livro livre",
  ferramenta: "Ferramenta",
  norma: "Norma",
  especificacao: "Especificação",
  video: "Vídeo",
};

export function StatusControl({ topic }: { topic: Topic }) {
  const { app } = useProgress();
  const { act } = useProgressActions();
  return (
    <SegmentedControl<TopicStatus>
      label="Status do tópico"
      hideLabel
      equal
      value={topicStatus(topic.id, app)}
      onChange={(status) => act({ type: "SET_TOPIC_STATUS", topicId: topic.id, status })}
      options={(["todo", "doing", "done"] as const).map((s) => ({
        value: s,
        label: STATUS_LABEL[s],
        icon: s,
      }))}
    />
  );
}

/** "Divisão de trabalho: a IA rascunha…" → título e explicação, quando o texto tem essa forma. */
export function splitLead(text: string): { lead: string | null; rest: string } {
  const at = text.indexOf(": ");
  const lead = text.slice(0, at);
  if (at < 3 || at > 60 || (lead.match(/`/g) ?? []).length % 2 === 1)
    return { lead: null, rest: text };
  const rest = text.slice(at + 2);
  return { lead, rest: rest.charAt(0).toUpperCase() + rest.slice(1) };
}

export function SubtopicList({ topic }: { topic: Topic }) {
  const { app } = useProgress();
  const { act } = useProgressActions();
  const checked = new Set(app.topics[topic.id]?.checked ?? []);
  const ids = topic.subtopics.map((s) => s.id);
  return (
    <ul className="subtopics">
      {topic.subtopics.map((s) => {
        const { lead, rest } = splitLead(s.text);
        return (
          <li key={s.id}>
            <label className="check-row">
              <input
                type="checkbox"
                checked={checked.has(s.id)}
                onChange={() =>
                  act({
                    type: "TOGGLE_SUBTOPIC",
                    topicId: topic.id,
                    subtopicId: s.id,
                    subtopicIds: ids,
                  })
                }
              />
              <span className="check-box" aria-hidden="true">
                <Icon name="check" size={16} strokeWidth={3} />
              </span>
              <span className="check-text">
                {lead ? (
                  <>
                    <strong>
                      <RichText text={lead} />
                    </strong>{" "}
                  </>
                ) : null}
                <RichText text={rest} />
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  return (
    <ul className="resources">
      {resources.map((r) => (
        <li key={r.url}>
          <ExternalLink href={r.url}>
            <span className="font-semibold">{r.title}</span>
          </ExternalLink>
          <span className="resource-meta">
            {RESOURCE_KIND_LABEL[r.kind]} · {r.free ? "Acesso livre" : "Acesso restrito ou pago"} ·{" "}
            {r.lang === "pt-BR" ? "Português" : "Inglês"}
          </span>
          {r.note ? <span className="text-sm text-text-muted">{r.note}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function Tools({ topic }: { topic: Topic }) {
  return (
    <ul className="tools">
      {topic.tools.map((tool) => (
        <li key={tool} className="tool">
          <RichText text={tool} />
        </li>
      ))}
    </ul>
  );
}

export function AiGuide({ topic }: { topic: Topic }) {
  return (
    <div className="grid gap-4">
      <p>
        <RichText text={topic.ai.strategy} />
      </p>
      <div className="prompt-sheet">
        <pre>{topic.ai.prompt}</pre>
        <CopyButton
          text={topic.ai.prompt}
          label="Copiar prompt"
          fallbackTitle="Copie o prompt"
          className="btn no-print"
        />
      </div>
    </div>
  );
}

export function Mastery({ topic }: { topic: Topic }) {
  return (
    <ul className="ls">
      {topic.mastery.map((m) => (
        <li key={m}>
          <span>
            <RichText text={m} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SelfCheckList({ topic }: { topic: Topic }) {
  return (
    <div className="folds">
      {topic.selfCheck.map((q) => (
        <details key={q.question} className="fold">
          <summary>
            <span>
              <RichText text={q.question} />
            </span>
            <Icon name="chevronDown" size={20} />
          </summary>
          <div className="fold-body">
            <p>
              <RichText text={q.answer} />
            </p>
          </div>
        </details>
      ))}
    </div>
  );
}

const BRIDGE_LABEL: Record<AreaBridge["kind"], string> = {
  prepara: "Abre caminho para",
  aprofunda: "Vai mais fundo em",
};

function useBridges(topic: Topic) {
  const site = useSite();
  const { bridges } = useContent();
  return useMemo(() => bridgesFrom(topic.id, bridges, site), [topic.id, bridges, site]);
}

/** Pré-requisitos, o que o tópico libera e as pontes para outros roadmaps. */
export function Connections({ topic }: { topic: Topic }) {
  const ix = useIndexes();
  const { app } = useProgress();
  const bridges = useBridges(topic);
  const groups = [
    {
      title: "Vem antes",
      topics: topic.prerequisites.flatMap((id) => ix.topic.get(id) ?? []),
    },
    { title: "Libera", topics: ix.dependents.get(topic.id) ?? [] },
  ].filter((g) => g.topics.length > 0);
  return (
    <div className="grid gap-5">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="mb-1 text-sm font-semibold text-text-muted">{g.title}</p>
          <ul className="links">
            {g.topics.map((t) => (
              <li key={t.id}>
                <a href={`#topico-${t.id}`}>
                  <RichText text={t.title} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {bridges.length > 0 ? (
        <div>
          <p className="mb-1 text-sm font-semibold text-text-muted">Em outros roadmaps</p>
          <ul className="links">
            {bridges.map(({ area, topic: to, kind, why }) => (
              <li key={to.id} className="bridge">
                <span className="bridge-from">
                  <Icon name={area.icon} size={16} />
                  {BRIDGE_LABEL[kind]} · {area.short} · {STATUS_LABEL[topicStatus(to.id, app)]}
                </span>
                <a href={`#topico-${to.id}`}>
                  <RichText text={to.title} />
                </a>
                <span className="bridge-why">
                  <RichText text={why} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function useHasConnections(topic: Topic): boolean {
  const ix = useIndexes();
  const bridges = useBridges(topic);
  return (
    topic.prerequisites.length > 0 ||
    (ix.dependents.get(topic.id)?.length ?? 0) > 0 ||
    bridges.length > 0
  );
}

export function Notes({ topic }: { topic: Topic }) {
  const { app } = useProgress();
  const { act } = useProgressActions();
  // Sem estado local nem debounce (auditoria #1): cada tecla vai ao store na hora, e o
  // debounce de gravação fica só no persister, que o pagehide/visibilitychange esvazia.
  const value = app.topics[topic.id]?.notes ?? "";
  const id = useId();
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-text-muted">
        Minhas anotações
      </label>
      <textarea
        id={id}
        className="input"
        value={value}
        maxLength={NOTES_MAX}
        placeholder="Links, dúvidas, comandos que funcionaram..."
        onChange={(e) => act({ type: "SET_TOPIC_NOTES", topicId: topic.id, notes: e.target.value })}
      />
      <span className="text-xs text-text-subtle">
        Salvas neste navegador. {value.length.toLocaleString("pt-BR")}/
        {NOTES_MAX.toLocaleString("pt-BR")} caracteres.
      </span>
    </div>
  );
}
