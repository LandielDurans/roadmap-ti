"use client";
import { useId, useMemo, useState } from "react";
import { buildWeeklyPlan, DEFAULT_REVIEW_SHARE, planToText } from "@/application/plan/weeklyPlan";
import {
  useContent,
  useProgress,
  useProgressActions,
} from "@/application/progress/ProgressProvider";
import { SegmentedControl } from "@/components/ui/Controls";
import { CopyButton } from "@/components/ui/CopyButton";
import { RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import type { TrackId } from "@/domain/ids";
import { PACE_MAX, PACE_MIN, type PlanScope } from "@/domain/state";
import { formatHours, ViewHeader } from "./shared";

const SCOPE_LABEL: Record<PlanScope, string> = {
  essencial: "Só essenciais",
  "essencial+diferencial": "Essenciais + diferenciais",
  tudo: "Tudo",
};

export function PlanView() {
  const content = useContent();
  const { app } = useProgress();
  const { act } = useProgressActions();
  const ix = useIndexes();
  const id = useId();
  const pace = app.plan.hoursPerWeek;
  const preset = [5, 10, 20].includes(pace) ? String(pace) : "custom";
  const [customOpen, setCustomOpen] = useState(preset === "custom");
  const [customValue, setCustomValue] = useState(String(pace));

  const plan = useMemo(
    () => buildWeeklyPlan(content, app, { ...app.plan, reviewShare: DEFAULT_REVIEW_SHARE }),
    [content, app],
  );
  const [showAll, setShowAll] = useState(false);
  const weeks = showAll ? plan.weeks : plan.weeks.slice(0, 12);

  return (
    <div>
      <ViewHeader title="Plano de estudo" eyebrow="Plano semanal no seu ritmo">
        O plano respeita os pré-requisitos, reserva 15% do tempo para revisão espaçada (1, 3 e 8
        semanas depois) e marca o fim de cada fase com projetos sugeridos. Tópicos concluídos ficam
        de fora.
      </ViewHeader>

      <section aria-label="Opções do plano" className="card mb-6 grid gap-5">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="grid gap-3">
            <SegmentedControl
              label="Ritmo (horas por semana)"
              value={customOpen ? "custom" : preset}
              onChange={(v) => {
                if (v === "custom") {
                  setCustomOpen(true);
                  setCustomValue(String(pace));
                  return;
                }
                setCustomOpen(false);
                act({ type: "SET_PACE", hoursPerWeek: Number(v) });
              }}
              options={[
                { value: "5", label: "5 h" },
                { value: "10", label: "10 h" },
                { value: "20", label: "20 h" },
                { value: "custom", label: "Personalizado" },
              ]}
            />
            {customOpen ? (
              <div className="grid max-w-xs gap-1.5">
                <label htmlFor={`${id}-pace`} className="label-mono">
                  Horas por semana ({PACE_MIN} a {PACE_MAX})
                </label>
                <input
                  id={`${id}-pace`}
                  type="number"
                  inputMode="numeric"
                  min={PACE_MIN}
                  max={PACE_MAX}
                  className="input"
                  value={customValue}
                  onChange={(e) => {
                    setCustomValue(e.target.value);
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n >= PACE_MIN && n <= PACE_MAX)
                      act({ type: "SET_PACE", hoursPerWeek: n });
                  }}
                />
              </div>
            ) : null}
          </div>
          <SegmentedControl<PlanScope>
            label="Escopo"
            value={app.plan.scope}
            onChange={(scope) => act({ type: "SET_PLAN_OPTIONS", options: { scope } })}
            options={(Object.keys(SCOPE_LABEL) as PlanScope[]).map((s) => ({
              value: s,
              label: SCOPE_LABEL[s],
            }))}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-start`} className="label-mono">
              Data de início (opcional)
            </label>
            <input
              id={`${id}-start`}
              type="date"
              className="input"
              value={app.plan.startDate ?? ""}
              onChange={(e) =>
                act({
                  type: "SET_PLAN_OPTIONS",
                  options: {
                    startDate: /^\d{4}-\d{2}-\d{2}$/.test(e.target.value) ? e.target.value : null,
                  },
                })
              }
            />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-focus`} className="label-mono">
              Priorizar trilha (opcional)
            </label>
            <select
              id={`${id}-focus`}
              className="input"
              value={app.plan.trackFocus ?? ""}
              onChange={(e) =>
                act({
                  type: "SET_PLAN_OPTIONS",
                  options: { trackFocus: (e.target.value || null) as TrackId | null },
                })
              }
            >
              <option value="">Nenhuma</option>
              {content.tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section aria-labelledby={`${id}-sum`} className="mb-6 grid gap-4 sm:grid-cols-3">
        <h2 id={`${id}-sum`} className="sr-only">
          Resumo do plano
        </h2>
        {[
          ["Semanas", String(plan.weeks.length)],
          ["Horas de estudo", formatHours(plan.totalStudyHours)],
          ["Já concluídos", `${plan.skippedDone} tópico(s)`],
        ].map(([k, v]) => (
          <div key={k} className="card-flat">
            <p className="text-xs text-text-subtle">{k}</p>
            <p className="text-3xl font-light tabular-nums">{v}</p>
          </div>
        ))}
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Semanas</h2>
        <CopyButton
          text={() => planToText(plan, content)}
          label="Copiar plano"
          fallbackTitle="Copie o plano"
        />
      </div>
      {plan.weeks.length === 0 ? (
        <p className="card-flat text-text-muted">
          Nada pendente neste escopo. Escolha um escopo maior ou parta para os projetos.
        </p>
      ) : (
        <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {weeks.map((w) => (
            <li key={w.index} className="card-flat grid content-start gap-2">
              <p className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-bold">Semana {w.index + 1}</span>
                {w.startDate ? (
                  <span className="text-xs text-text-subtle">
                    a partir de {w.startDate.split("-").reverse().join("/")}
                  </span>
                ) : null}
              </p>
              <ul className="grid gap-1 text-sm">
                {w.study.map((s) => (
                  <li key={s.topicId} className="flex justify-between gap-3">
                    <a href={`#topico-${s.topicId}`} className="min-w-0 py-1">
                      <RichText text={ix.topic.get(s.topicId)?.title ?? s.topicId} />
                    </a>
                    <span className="flex-none tabular-nums text-text-subtle">
                      {formatHours(s.hours)}
                    </span>
                  </li>
                ))}
              </ul>
              {w.review.length ? (
                <p className="text-xs text-text-muted">
                  Revisar:{" "}
                  {w.review.map((r) => (ix.topic.get(r)?.title ?? r).replace(/`/g, "")).join("; ")}
                </p>
              ) : null}
              {w.milestones.map((m) => (
                <div key={m.phaseId} className="rounded-xl border border-primary/40 p-2 text-xs">
                  <p className="font-semibold text-primary-text">
                    Marco: fim da {ix.phase.get(m.phaseId)?.code}
                  </p>
                  {m.projectIds.length ? (
                    <p className="text-text-muted">
                      Projeto sugerido:{" "}
                      {m.projectIds.map((pid, i) => (
                        <span key={pid}>
                          {i > 0 ? ", " : ""}
                          <a href={`#projeto-${pid}`}>
                            {(ix.project.get(pid)?.title ?? pid).replace(/`/g, "")}
                          </a>
                        </span>
                      ))}
                    </p>
                  ) : null}
                </div>
              ))}
            </li>
          ))}
        </ol>
      )}
      {plan.weeks.length > 12 ? (
        <button type="button" className="btn mt-4" onClick={() => setShowAll((s) => !s)}>
          {showAll ? "Mostrar só as 12 primeiras" : `Mostrar todas as ${plan.weeks.length} semanas`}
        </button>
      ) : null}
    </div>
  );
}
