"use client";
import {
  ArrowDownUp,
  CircuitBoard,
  CodeXml,
  Combine,
  type LucideIcon,
  MonitorPlay,
  PenLine,
  ScanSearch,
  SquareAsterisk,
  TextCursorInput,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useDraft } from "@/application/progress/ProgressProvider";
import { useLessonProgress } from "@/application/progress/useLessonProgress";
import { ICONS, Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { Exercise, ExerciseKind, ExerciseLevel } from "@/domain/lesson";
import { Answer, AnswerSolution, isAnswer } from "./answers";
import { LabHost } from "./answers/LabHost";
import { LabSolution } from "./answers/LabSolution";

const LEVEL: Record<ExerciseLevel, { label: string; step: number }> = {
  aquecimento: { label: "Aquecimento", step: 1 },
  pratica: { label: "Prática", step: 2 },
  desafio: { label: "Desafio", step: 3 },
};
/** O que a pessoa vai fazer, em poucas palavras. */
const KIND: Record<ExerciseKind, { label: string; icon: LucideIcon }> = {
  quiz: { label: "Decida", icon: ICONS.listChecks },
  lacunas: { label: "Complete", icon: TextCursorInput },
  ordenar: { label: "Ordene", icon: ArrowDownUp },
  prever: { label: "Preveja a saída", icon: MonitorPlay },
  numero: { label: "Calcule", icon: ICONS.sigma },
  associar: { label: "Ligue os pares", icon: Combine },
  "achar-linha": { label: "Ache a linha", icon: ScanSearch },
  texto: { label: "Escreva", icon: PenLine },
  codigo: { label: "Programe", icon: CodeXml },
  web: { label: "Monte a página", icon: ICONS.window },
  terminal: { label: "Use o terminal", icon: ICONS.terminal },
  circuito: { label: "Monte o circuito", icon: CircuitBoard },
  sinal: { label: "Leia o sinal", icon: ICONS.activity },
  registrador: { label: "Configure os bits", icon: SquareAsterisk },
};

interface Props {
  topicId: string;
  exercise: Exercise;
}

/** Moldura de qualquer exercício: enunciado, área de resposta, dicas, correção e explicação. */
export function ExerciseCard(props: Props) {
  // Outro exercício no mesmo lugar começa do zero, sem herdar resposta nem dicas abertas.
  return <Card key={`${props.topicId}/${props.exercise.id}`} {...props} />;
}

function Card({ topicId, exercise }: Props) {
  const id = useId();
  const { solved: solvedIds, solve } = useLessonProgress(topicId);
  const solved = solvedIds.has(exercise.id);
  const [draft, saveDraft] = useDraft(topicId, exercise.id);
  const [hints, setHints] = useState(0);
  const [tried, setTried] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const lastHint = useRef<HTMLLIElement>(null);

  const answer = isAnswer(exercise);
  const total = exercise.hints.length;
  const onSolved = useCallback(() => solve(exercise.id), [solve, exercise.id]);

  // Na última dica o botão sai da tela: o foco vai para ela em vez de se perder.
  useEffect(() => {
    if (hints > 0 && hints === total) lastHint.current?.focus({ preventScroll: true });
  }, [hints, total]);

  /** `done`: está resolvido na tela agora (quem clica em "Refazer" volta a ter ajuda). */
  const help = (done: boolean) => {
    // Os laboratórios não avisam cada tentativa: ter mexido no código já vale como tentar.
    // Depois de acertar, só interessa comparar: texto livre e laboratório têm mais de uma saída.
    const canSee = done
      ? !answer || exercise.kind === "texto"
      : tried || hints >= total || (!answer && draft !== null);
    return {
      buttons: (
        <>
          {!done && hints < total ? (
            <button
              type="button"
              className="btn ex-hint-btn"
              data-nudge={(tried && hints === 0) || undefined}
              onClick={() => setHints((n) => n + 1)}
            >
              <Icon name="lightbulb" size={18} />
              Dica
              <span className="ex-count">
                <span className="sr-only">
                  {hints} de {total} abertas
                </span>
                <span aria-hidden="true">
                  {hints}/{total}
                </span>
              </span>
            </button>
          ) : null}
          {canSee ? (
            <button
              type="button"
              className="btn btn-ghost ex-solution-btn"
              aria-expanded={showSolution}
              aria-controls={`${id}-solution`}
              onClick={() => setShowSolution((v) => !v)}
            >
              {exercise.kind === "texto" ? "Ver exemplo" : "Ver solução"}
              <Icon name="chevronDown" size={18} className="ex-chevron" />
            </button>
          ) : null}
        </>
      ),
      panels: (
        <>
          <div className="ex-live" aria-live="polite">
            {!done && hints > 0 ? (
              <ol className="ex-hints">
                {exercise.hints.slice(0, hints).map((hint, i) => (
                  <li
                    key={hint}
                    className="ex-hint"
                    ref={i === total - 1 ? lastHint : undefined}
                    tabIndex={-1}
                  >
                    <span>
                      <RichText text={hint} />
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
          {canSee && showSolution ? (
            <section id={`${id}-solution`} className="ex-solution" aria-label="Solução">
              <p className="ex-solution-title">
                {exercise.kind === "texto" ? "Um exemplo que cumpre tudo" : "Uma solução"}
              </p>
              {answer ? (
                <AnswerSolution exercise={exercise} />
              ) : (
                <LabSolution exercise={exercise} />
              )}
              {done ? null : (
                <p className="ex-explain">
                  <RichText text={exercise.explain} />
                </p>
              )}
            </section>
          ) : null}
        </>
      ),
    };
  };

  const { label, step } = LEVEL[exercise.level];
  const kind = KIND[exercise.kind];
  return (
    <section
      className="ex"
      data-level={exercise.level}
      data-kind={exercise.kind}
      data-solved={solved || undefined}
      aria-labelledby={`${id}-title`}
    >
      <header className="ex-head">
        <span className="ex-kind" aria-hidden="true">
          <kind.icon size={22} strokeWidth={1.75} />
        </span>
        <div>
          <p className="ex-eyebrow">
            <span className="ex-steps" data-step={step} aria-hidden="true" />
            {label} · {kind.label}
          </p>
          <h3 id={`${id}-title`}>
            <RichText text={exercise.title} />
          </h3>
        </div>
        {solved ? (
          <span className="ex-solved">
            <Icon name="done" size={18} />
            <span>Resolvido</span>
          </span>
        ) : null}
      </header>
      <p className="ex-prompt">
        <RichText text={exercise.prompt} />
      </p>
      {answer ? (
        <Answer
          exercise={exercise}
          titleId={`${id}-title`}
          solved={solved}
          onSolved={onSolved}
          draft={draft}
          onDraft={saveDraft}
          onTried={() => setTried(true)}
          onRedo={() => {
            setHints(0);
            setShowSolution(false);
          }}
          help={help}
        />
      ) : (
        <>
          <LabHost
            exercise={exercise}
            solved={solved}
            onSolved={onSolved}
            draft={draft}
            onDraft={saveDraft}
          />
          <div className="ex-actions">{help(solved).buttons}</div>
          <div className="ex-live" role="status">
            {solved ? (
              <div className="ex-verdict" data-status="certo">
                <span className="ex-verdict-icon">
                  <Icon name="check" size={20} strokeWidth={2.5} />
                </span>
                <div>
                  <p className="ex-verdict-title">Resolvido</p>
                  <p className="ex-explain">
                    <RichText text={exercise.explain} />
                  </p>
                </div>
              </div>
            ) : null}
          </div>
          {help(solved).panels}
        </>
      )}
    </section>
  );
}
