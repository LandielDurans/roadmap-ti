"use client";
// Laboratórios entram por import() (ADR 0011): só perto da tela, com nova tentativa se a rede
// falhar, e sem derrubar a aula se um deles quebrar.
import { Component, type ComponentType, type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icons";
import type { Exercise } from "@/domain/lesson";
import type { LabProps } from "../types";
import type { AnswerKind } from "./index";

export type LabExercise = Exclude<Exercise, { kind: AnswerKind }>;
type Lab = ComponentType<LabProps<LabExercise>>;

const LABS: { [K in LabExercise["kind"]]: () => Promise<{ default: unknown }> } = {
  codigo: () => import("../CodeLab"),
  web: () => import("../WebLab"),
  terminal: () => import("../TerminalLab"),
  circuito: () => import("../CircuitLab"),
  sinal: () => import("../SignalLab"),
  registrador: () => import("../RegisterLab"),
};
/** Cada laboratório recebe o exercício do próprio tipo: a chave do mapa garante o par. */
export type LoadLab = (kind: LabExercise["kind"]) => Promise<Lab>;
const loadLab: LoadLab = async (kind) => (await LABS[kind]()).default as Lab;

class LabBoundary extends Component<{ children: ReactNode; onRetry(): void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <LabFailure
        text="Este laboratório parou por um erro nosso, não seu. O rascunho está guardado."
        onRetry={() => {
          this.setState({ failed: false });
          this.props.onRetry();
        }}
      />
    );
  }
}

function LabFailure({ text, onRetry }: { text: string; onRetry(): void }) {
  return (
    <div className="ex-lab-wait" role="alert">
      <p>{text}</p>
      <button type="button" className="btn" onClick={onRetry}>
        <Icon name="reset" size={18} />
        Tentar de novo
      </button>
    </div>
  );
}

export function LabHost({ load = loadLab, ...props }: LabProps<LabExercise> & { load?: LoadLab }) {
  const { kind } = props.exercise;
  const [lab, setLab] = useState<{ Lab: Lab } | "carregando" | "erro">("carregando");
  /** 0 = ainda longe da tela; cada tentativa soma um. */
  const [attempt, setAttempt] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (attempt > 0) return;
    if (!box.current || typeof IntersectionObserver === "undefined") {
      setAttempt(1);
      return;
    }
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setAttempt(1);
      },
      { rootMargin: "800px" },
    );
    near.observe(box.current);
    return () => near.disconnect();
  }, [attempt]);

  useEffect(() => {
    if (attempt === 0) return;
    let alive = true;
    setLab("carregando");
    load(kind).then(
      (Lab) => alive && setLab({ Lab }),
      () => alive && setLab("erro"),
    );
    return () => {
      alive = false;
    };
  }, [attempt, kind, load]);

  const retry = () => setAttempt((n) => n + 1);
  if (lab === "erro")
    return (
      <LabFailure
        text="O laboratório não carregou. Pode ser a sua conexão; o resto da aula continua funcionando."
        onRetry={retry}
      />
    );
  if (lab === "carregando")
    return (
      <div ref={box} className="ex-lab-wait" role="status">
        <span className="ex-lab-pulse" aria-hidden="true" />
        <p>Abrindo o laboratório…</p>
      </div>
    );
  return (
    <LabBoundary key={attempt} onRetry={retry}>
      <lab.Lab {...props} />
    </LabBoundary>
  );
}
