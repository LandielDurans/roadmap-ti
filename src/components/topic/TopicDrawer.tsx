"use client";
import { useId, useRef } from "react";
import { useProgress, useProgressActions } from "@/application/progress/ProgressProvider";
import { checkedCount, topicStatus } from "@/application/progress/selectors";
import { HoursChip, PriorityChip, STATUS_LABEL, TrackChip } from "@/components/ui/Chips";
import { Disclosure, ExternalLink, SegmentedControl } from "@/components/ui/Controls";
import { CopyButton } from "@/components/ui/CopyButton";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { Resource, ResourceKind, Topic } from "@/domain/content";
import { NOTES_MAX, type TopicStatus } from "@/domain/state";

export const RESOURCE_KIND_LABEL: Record<ResourceKind, string> = {
  documentacao: "Documentação",
  "datasheet-manual": "Datasheet/manual",
  curso: "Curso",
  "livro-livre": "Livro livre",
  ferramenta: "Ferramenta",
  norma: "Norma",
  especificacao: "Especificação",
  video: "Vídeo",
};

export function ResourceList({ resources }: { resources: Resource[] }) {
  return (
    <ul className="grid gap-2">
      {resources.map((r) => (
        <li key={r.url} className="card-flat grid gap-1 p-3">
          <ExternalLink href={r.url}>
            <span className="font-semibold">{r.title}</span>
          </ExternalLink>
          <span className="flex flex-wrap gap-2 text-xs text-text-subtle">
            <span>{RESOURCE_KIND_LABEL[r.kind]}</span>
            <span aria-hidden="true">·</span>
            <span>{r.free ? "Acesso livre" : "Acesso restrito ou pago"}</span>
            <span aria-hidden="true">·</span>
            <span>{r.lang === "pt-BR" ? "Português" : "Inglês"}</span>
          </span>
          {r.note ? <span className="text-sm text-text-muted">{r.note}</span> : null}
        </li>
      ))}
    </ul>
  );
}

function NotesField({ topic }: { topic: Topic }) {
  const { app } = useProgress();
  const { act } = useProgressActions();
  // Sem estado local nem debounce (auditoria #1): cada tecla vai ao store na hora, e o
  // debounce de gravação fica só no persister, que o pagehide/visibilitychange esvazia.
  const value = app.topics[topic.id]?.notes ?? "";
  const id = useId();

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="label-mono">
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

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-3">
      <h3 className="flex items-center gap-2 text-lg font-bold">
        <Icon name={icon} size={20} className="text-primary-text" />
        {title}
      </h3>
      {children}
    </section>
  );
}

export function TopicDrawer({ topic, onClose }: { topic: Topic | null; onClose: () => void }) {
  const { app } = useProgress();
  const { act } = useProgressActions();
  const ix = useIndexes();
  // Mantém o último tópico durante o fechamento.
  const last = useRef<Topic | null>(topic);
  if (topic) last.current = topic;
  const t = topic ?? last.current;
  const track = t ? ix.track.get(t.track) : undefined;

  return (
    <Dialog
      open={topic !== null}
      onClose={onClose}
      variant="drawer"
      title={t ? <RichText text={t.title} /> : ""}
      closeLabel="Fechar tópico"
      subtitle={
        t ? (
          <div className="flex flex-wrap gap-2">
            <span className="chip text-text-muted">{ix.phase.get(t.phase)?.code}</span>
            {track ? <TrackChip track={track} /> : null}
            <PriorityChip priority={t.priority} />
            <HoursChip hours={t.hours} />
          </div>
        ) : null
      }
    >
      {t ? <TopicBody topic={t} app={app} act={act} /> : null}
    </Dialog>
  );
}

function TopicBody({
  topic: t,
  app,
  act,
}: {
  topic: Topic;
  app: ReturnType<typeof useProgress>["app"];
  act: ReturnType<typeof useProgressActions>["act"];
}) {
  const ix = useIndexes();
  const status = topicStatus(t.id, app);
  const checked = new Set(app.topics[t.id]?.checked ?? []);
  const n = checkedCount(t, app);
  const ids = t.subtopics.map((s) => s.id);
  const prereqs = t.prerequisites.map((id) => ix.topic.get(id)).filter((x): x is Topic => !!x);
  const unlocks = ix.dependents.get(t.id) ?? [];

  return (
    <div className="grid gap-7">
      <div className="grid gap-2">
        <SegmentedControl<TopicStatus>
          label="Status do tópico"
          equal
          value={status}
          onChange={(s) => act({ type: "SET_TOPIC_STATUS", topicId: t.id, status: s })}
          options={(["todo", "doing", "done"] as const).map((s) => ({
            value: s,
            label: STATUS_LABEL[s],
            icon: s,
          }))}
        />
        {status === "done" && n < t.subtopics.length ? (
          <p className="text-sm text-warning">
            Concluído ({n}/{t.subtopics.length} subtópicos marcados).
          </p>
        ) : null}
      </div>

      <div className="grid gap-3">
        <p className="text-lg">
          <RichText text={t.summary} />
        </p>
        <div className="card-flat">
          <p className="label-mono mb-1">Por que importa</p>
          <p className="text-text-muted">
            <RichText text={t.why} />
          </p>
        </div>
      </div>

      <Section title={`Subtópicos (${n}/${t.subtopics.length})`} icon="listChecks">
        <ul className="grid gap-1">
          {t.subtopics.map((s) => (
            <li key={s.id}>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={checked.has(s.id)}
                  onChange={() =>
                    act({
                      type: "TOGGLE_SUBTOPIC",
                      topicId: t.id,
                      subtopicId: s.id,
                      subtopicIds: ids,
                    })
                  }
                />
                <span className="check-box" aria-hidden="true">
                  <Icon name="check" size={16} strokeWidth={3} />
                </span>
                <span className="check-text">
                  <RichText text={s.text} />
                </span>
              </label>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Ferramentas" icon="wrench">
        <ul className="flex flex-wrap gap-2">
          {t.tools.map((tool) => (
            <li key={tool} className="chip whitespace-normal text-text">
              <RichText text={tool} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Recursos recomendados" icon="book">
        <ResourceList resources={t.resources} />
      </Section>

      <Section title="Como usar IA neste tópico" icon="bot">
        <p className="text-text-muted">
          <RichText text={t.ai.strategy} />
        </p>
        <pre className="code-block">{t.ai.prompt}</pre>
        <CopyButton text={t.ai.prompt} label="Copiar prompt" fallbackTitle="Copie o prompt" />
      </Section>

      <Section title="Mini-desafio" icon="target">
        <p className="text-text-muted">
          <RichText text={t.challenge} />
        </p>
      </Section>

      <Section title="Dominei quando..." icon="check">
        <ul className="grid list-disc gap-1.5 pl-5 text-text-muted">
          {t.mastery.map((m) => (
            <li key={m}>
              <RichText text={m} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Autoavaliação" icon="lightbulb">
        <div className="grid gap-2">
          {t.selfCheck.map((q) => (
            <Disclosure key={q.question} summary={<RichText text={q.question} />}>
              <RichText text={q.answer} />
            </Disclosure>
          ))}
        </div>
      </Section>

      {prereqs.length || unlocks.length ? (
        <Section title="Conexões" icon="layers">
          {prereqs.length ? (
            <div>
              <p className="label-mono mb-2">Depende de</p>
              <ul className="flex flex-wrap gap-2">
                {prereqs.map((p) => (
                  <li key={p.id}>
                    <a href={`#topico-${p.id}`} className="btn">
                      {plain(p.title)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {unlocks.length ? (
            <div>
              <p className="label-mono mb-2">Libera</p>
              <ul className="flex flex-wrap gap-2">
                {unlocks.map((p) => (
                  <li key={p.id}>
                    <a href={`#topico-${p.id}`} className="btn">
                      {plain(p.title)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Section>
      ) : null}

      <NotesField key={t.id} topic={t} />
    </div>
  );
}
