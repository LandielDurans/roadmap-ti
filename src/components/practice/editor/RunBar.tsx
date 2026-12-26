"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icons";
import type { Action } from "./useRun";

export function RunBar({
  busy,
  onRun,
  onStop,
  runLabel = "Executar",
}: {
  busy: Action | null;
  onRun(action: Action): void;
  onStop(): void;
  runLabel?: string;
}) {
  const verify = useRef<HTMLButtonElement>(null);
  const stop = useRef<HTMLButtonElement>(null);
  // Só mostra "Parar" se demorar: numa execução rápida o botão piscaria.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), 500);
    return () => {
      clearTimeout(timer);
      // O botão some: o foco volta para um que fica.
      if (document.activeElement === stop.current && stop.current) verify.current?.focus();
      setSlow(false);
    };
  }, [busy]);
  const press = (action: Action) => () => {
    if (!busy) onRun(action);
  };
  return (
    <div className="ide-run">
      <button
        ref={verify}
        type="button"
        className="btn btn-primary"
        aria-disabled={busy !== null}
        aria-keyshortcuts="Control+Enter"
        data-busy={busy === "verificar" || undefined}
        onClick={press("verificar")}
      >
        <Icon name="check" size={18} strokeWidth={2.5} />
        Verificar
        <span className="ide-shortcut" aria-hidden="true">
          Ctrl Enter
        </span>
      </button>
      <button
        type="button"
        className="btn"
        aria-disabled={busy !== null}
        aria-keyshortcuts="Alt+Enter"
        data-busy={busy === "executar" || undefined}
        onClick={press("executar")}
      >
        <span className="ide-play" aria-hidden="true" />
        {runLabel}
        <span className="ide-shortcut" aria-hidden="true">
          Alt Enter
        </span>
      </button>
      {busy && slow ? (
        <button ref={stop} type="button" className="btn btn-ghost" onClick={onStop}>
          <Icon name="close" size={18} />
          Parar
        </button>
      ) : null}
    </div>
  );
}
