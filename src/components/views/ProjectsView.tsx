"use client";
import { useRef } from "react";
import {
  useContent,
  useProgress,
  useProgressActions,
} from "@/application/progress/ProgressProvider";
import { projectCompletion } from "@/application/progress/selectors";
import { projectCode } from "@/components/area/identity";
import { HoursChip, STATUS_LABEL, StatusChip } from "@/components/ui/Chips";
import { Banner, EmptyState, SegmentedControl } from "@/components/ui/Controls";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/Progress";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { Project, ProjectLevel } from "@/domain/content";
import type { TopicStatus } from "@/domain/state";
import { AreaNotice, AreaViewHeader } from "./shared";

export const LEVEL_LABEL: Record<ProjectLevel, string> = {
  iniciante: "Iniciante",
  intermediario: "Intermediário",
  avancado: "Avançado",
  contratacao: "Nível contratação",
};

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-lg font-bold">{title}</h3>
      <ul className="grid list-disc gap-1.5 pl-5 text-text-muted">
        {items.map((i) => (
          <li key={i}>
            <RichText text={i} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProjectBody({ project: p }: { project: Project }) {
  const { area } = useContent();
  const { app } = useProgress();
  const { act } = useProgressActions();
  const ix = useIndexes();
  const prog = app.projects[p.id];
  const status = prog?.status ?? "todo";
  const done = new Set(prog?.deliverables ?? []);
  return (
    <div className="grid gap-7">
      <SegmentedControl<TopicStatus>
        label="Status do projeto"
        value={status}
        onChange={(s) => act({ type: "SET_PROJECT_STATUS", projectId: p.id, status: s })}
        options={(["todo", "doing", "done"] as const).map((s) => ({
          value: s,
          label: STATUS_LABEL[s],
          icon: s,
        }))}
      />
      <p className="text-lg">
        <RichText text={p.summary} />
      </p>
      {p.safety ? (
        <Banner kind="aviso">
          <p className="font-semibold">Segurança</p>
          <p>
            <RichText text={p.safety} />
          </p>
        </Banner>
      ) : null}
      <section className="grid gap-2">
        <h3 className="text-lg font-bold">
          Entregáveis ({done.size}/{p.deliverables.length})
        </h3>
        <ul className="grid gap-1">
          {p.deliverables.map((d) => (
            <li key={d.id}>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={done.has(d.id)}
                  onChange={() =>
                    act({
                      type: "TOGGLE_PROJECT_DELIVERABLE",
                      projectId: p.id,
                      deliverableId: d.id,
                    })
                  }
                />
                <span className="check-box" aria-hidden="true">
                  <Icon name="check" size={16} strokeWidth={3} />
                </span>
                <span className="check-text">
                  <RichText text={d.text} />
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>
      <List title="Componentes" items={p.components} />
      <section className="grid gap-2">
        <h3 className="text-lg font-bold">{area.labels.setup}</h3>
        <p className="text-text-muted">
          <RichText text={p.withoutHardware} />
        </p>
      </section>
      <List title="Arquitetura" items={p.architecture} />
      <section className="grid gap-2">
        <h3 className="text-lg font-bold">O que este projeto prova</h3>
        <p className="text-text-muted">
          <RichText text={p.proves} />
        </p>
      </section>
      <List title="Para ir além" items={p.stretchGoals} />
      <section className="grid gap-2">
        <h3 className="text-lg font-bold">Tópicos relacionados</h3>
        <ul className="flex flex-wrap gap-2">
          {p.topicIds.map((id) => {
            const t = ix.topic.get(id);
            return t ? (
              <li key={id}>
                <a href={`#topico-${id}`} className="btn">
                  {plain(t.title)}
                </a>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    </div>
  );
}

export function ProjectsView({
  projectId,
  onCloseProject,
}: {
  projectId?: string;
  onCloseProject: () => void;
}) {
  const content = useContent();
  const { app } = useProgress();
  const ix = useIndexes();
  const open = projectId ? (ix.project.get(projectId) ?? null) : null;
  const last = useRef<Project | null>(open);
  if (open) last.current = open;
  const shown = open ?? last.current;
  const levels = Object.keys(LEVEL_LABEL) as ProjectLevel[];

  return (
    <div>
      <AreaViewHeader
        view="projetos"
        eyebrow={`${content.projects.length} projetos de portfólio`}
      />
      <div className="grid gap-10">
        <AreaNotice />
        {content.projects.length === 0 ? (
          <EmptyState title="Os projetos deste roadmap ainda vão chegar" />
        ) : null}
        {levels.map((lv) => {
          const items = content.projects.filter((p) => p.level === lv);
          if (!items.length) return null;
          return (
            <section key={lv} className="grid gap-4" aria-label={LEVEL_LABEL[lv]}>
              <h2 className="text-2xl font-bold">{LEVEL_LABEL[lv]}</h2>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((p) => (
                  <li key={p.id}>
                    <a
                      href={`#projeto-${p.id}`}
                      className="card card-link flex h-full flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="label-mono">{projectCode(p)}</span>
                        <StatusChip status={app.projects[p.id]?.status ?? "todo"} />
                      </div>
                      <h3 className="text-lg font-bold">
                        <RichText text={p.title} />
                      </h3>
                      <p className="line-clamp-3 text-sm text-text-muted">
                        <RichText text={p.summary} />
                      </p>
                      <div className="mt-auto flex flex-wrap gap-2">
                        <HoursChip hours={p.hours} />
                        {p.phaseIds.map((ph) => (
                          <span key={ph} className="chip text-text-muted">
                            {ix.phase.get(ph)?.code}
                          </span>
                        ))}
                        {p.safety ? (
                          <span className="chip text-warning">
                            <Icon name="alert" size={14} />
                            Segurança
                          </span>
                        ) : null}
                      </div>
                      <ProgressBar
                        value={projectCompletion(p, app)}
                        label={`Entregáveis de ${plain(p.title)}`}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <Dialog
        open={open !== null}
        onClose={onCloseProject}
        variant="drawer"
        closeLabel="Fechar projeto"
        title={shown ? <RichText text={shown.title} /> : ""}
        subtitle={
          shown ? (
            <div className="flex flex-wrap gap-2">
              <span className="chip text-text-muted">{projectCode(shown)}</span>
              <span className="chip text-text-muted">{LEVEL_LABEL[shown.level]}</span>
              <HoursChip hours={shown.hours} />
            </div>
          ) : null
        }
      >
        {shown ? <ProjectBody project={shown} /> : null}
      </Dialog>
    </div>
  );
}
