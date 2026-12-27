"use client";
import { useEffect, useState } from "react";
import {
  useContent,
  useProgress,
  useProgressActions,
} from "@/application/progress/ProgressProvider";
import { Disclosure, EmptyState, SegmentedControl, Tabs } from "@/components/ui/Controls";
import { Icon } from "@/components/ui/icons";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { ChecklistGroup, QuestionCategory } from "@/domain/content";
import type { Confidence } from "@/domain/state";
import { CoursesSection } from "./CoursesSection";
import { AreaViewHeader } from "./shared";

const CHECKLIST_GROUPS: readonly { id: ChecklistGroup; label: string }[] = [
  { id: "curriculo", label: "Currículo" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "github", label: "GitHub" },
  { id: "candidatura", label: "Candidatura" },
];
const CONFIDENCE_LABEL: Record<Confidence, string> = {
  "nao-vista": "Não vista",
  revisando: "Revisando",
  confiante: "Confiante",
};

export function CareerView({ questionId }: { questionId?: string }) {
  const content = useContent();
  const { app } = useProgress();
  const { act } = useProgressActions();
  const ix = useIndexes();
  const target = questionId ? content.questions.find((q) => q.id === questionId) : undefined;
  // Categoria sem pergunta não vira aba vazia.
  const categories = content.questionCategories.filter((c) =>
    content.questions.some((q) => q.category === c.id),
  );
  const [cat, setCat] = useState<QuestionCategory | undefined>(
    target?.category ?? categories[0]?.id,
  );

  useEffect(() => {
    if (!target) return;
    setCat(target.category);
    const t = setTimeout(() => {
      document.getElementById(`pergunta-${target.id}`)?.scrollIntoView({ block: "center" });
    }, 50);
    return () => clearTimeout(t);
  }, [target]);

  const questions = content.questions.filter((q) => q.category === cat);
  const checked = content.checklist.filter((c) => app.checklist[c.id]).length;

  return (
    <div className="grid gap-10">
      <AreaViewHeader
        view="carreira"
        eyebrow={[
          `${content.roles.length} cargos`,
          content.courses.length ? `${content.courses.length} cursos e certificações` : "",
          `${content.questions.length} perguntas`,
        ]
          .filter(Boolean)
          .join(" · ")}
      />

      <section aria-labelledby="career-roles" className="grid gap-4">
        <h2 id="career-roles" className="text-2xl font-bold">
          Cargos-alvo
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {content.roles.map((r) => (
            <li key={r.id} className="card grid content-start gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold">{r.name}</h3>
                <span className="chip text-primary-text">{r.tag}</span>
              </div>
              <p className="text-sm text-text-muted">{r.description}</p>
              <div>
                <p className="label-mono mb-2">Tópicos centrais</p>
                <ul className="flex flex-wrap gap-2">
                  {r.coreTopicIds.map((id) => (
                    <li key={id}>
                      <a
                        href={`#topico-${id}`}
                        className="chip min-h-11 whitespace-normal px-3 text-text no-underline hover:border-primary"
                      >
                        {plain(ix.topic.get(id)?.title ?? id)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="label-mono mb-2">Projetos que ajudam</p>
                <ul className="flex flex-wrap gap-2">
                  {r.portfolioProjectIds.map((id) => (
                    <li key={id}>
                      <a
                        href={`#projeto-${id}`}
                        className="chip min-h-11 whitespace-normal px-3 text-text no-underline hover:border-primary"
                      >
                        {plain(ix.project.get(id)?.title ?? id)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <ul className="grid list-disc gap-1 pl-5 text-sm text-text-muted">
                {r.entryTips.map((tip) => (
                  <li key={tip}>
                    <RichText text={tip} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <CoursesSection courses={content.courses} />

      <section aria-labelledby="career-checklist" className="grid gap-4">
        <h2 id="career-checklist" className="text-2xl font-bold">
          Checklist de currículo e portfólio
        </h2>
        <p className="text-sm text-text-muted">
          {checked} de {content.checklist.length} itens marcados.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {CHECKLIST_GROUPS.map((g) => {
            const items = content.checklist.filter((c) => c.group === g.id);
            return (
              <fieldset key={g.id} className="card grid content-start gap-1">
                <legend className="sr-only">{g.label}</legend>
                <p aria-hidden="true" className="mb-2 text-lg font-bold">
                  {g.label}
                </p>
                {items.map((c) => (
                  <label key={c.id} className="check-row">
                    <input
                      type="checkbox"
                      checked={Boolean(app.checklist[c.id])}
                      onChange={() => act({ type: "TOGGLE_CHECKLIST", itemId: c.id })}
                    />
                    <span className="check-box" aria-hidden="true">
                      <Icon name="check" size={16} strokeWidth={3} />
                    </span>
                    <span className="check-text grid gap-0.5">
                      <span>
                        <RichText text={c.text} />
                      </span>
                      {c.why ? (
                        <span className="text-sm text-text-subtle">
                          <RichText text={c.why} />
                        </span>
                      ) : null}
                    </span>
                  </label>
                ))}
              </fieldset>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="career-questions" className="grid gap-4">
        <h2 id="career-questions" className="text-2xl font-bold">
          Perguntas de entrevista
        </h2>
        <p className="text-sm text-text-muted">
          Responda em voz alta antes de abrir a resposta. Marque sua confiança para revisar depois.
        </p>
        {cat ? (
          <Tabs
            label="Categorias de perguntas"
            value={cat}
            onChange={setCat}
            tabs={categories.map((c) => ({
              id: c.id,
              label: `${c.label} (${content.questions.filter((q) => q.category === c.id).length})`,
            }))}
          >
            <ul className="grid gap-3">
              {questions.map((q) => (
                <li
                  key={q.id}
                  id={`pergunta-${q.id}`}
                  className={`grid gap-2 ${target?.id === q.id ? "rounded-2xl ring-2 ring-primary" : ""}`}
                >
                  <Disclosure
                    defaultOpen={target?.id === q.id}
                    summary={
                      <span className="grid gap-1">
                        <span className="label-mono">
                          {q.level === "junior" ? "Júnior" : "Pleno"}
                        </span>
                        <RichText text={q.question} />
                      </span>
                    }
                  >
                    <div className="grid gap-3">
                      {q.answer.map((para) => (
                        <p key={para}>
                          <RichText text={para} />
                        </p>
                      ))}
                      {q.followUps.length ? (
                        <div>
                          <p className="label-mono mb-1">Perguntas de acompanhamento</p>
                          <ul className="grid list-disc gap-1 pl-5">
                            {q.followUps.map((f) => (
                              <li key={f}>
                                <RichText text={f} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      <div className="flex flex-wrap gap-2">
                        {q.topicIds.map((id) => (
                          <a key={id} href={`#topico-${id}`} className="btn">
                            {plain(ix.topic.get(id)?.title ?? id)}
                          </a>
                        ))}
                      </div>
                    </div>
                  </Disclosure>
                  <SegmentedControl<Confidence>
                    label={`Confiança: ${plain(q.question).slice(0, 60)}`}
                    hideLabel
                    value={app.questions[q.id] ?? "nao-vista"}
                    onChange={(level) =>
                      act({ type: "SET_QUESTION_CONFIDENCE", questionId: q.id, level })
                    }
                    options={(Object.keys(CONFIDENCE_LABEL) as Confidence[]).map((c) => ({
                      value: c,
                      label: CONFIDENCE_LABEL[c],
                    }))}
                  />
                </li>
              ))}
            </ul>
          </Tabs>
        ) : (
          <EmptyState title="As perguntas deste roadmap ainda vão chegar" />
        )}
      </section>
    </div>
  );
}
