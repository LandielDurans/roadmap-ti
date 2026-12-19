"use client";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "./icons";

type ToastKind = "info" | "sucesso" | "erro";
interface Toast {
  id: number;
  kind: ToastKind;
  text: string;
}
const ToastCtx = createContext<(text: string, kind?: ToastKind) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

/** Região aria-live (erros em role=alert), máximo de 3, 5 s cada. */
export function Toaster({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (text: string, kind: ToastKind = "info") => {
      seq.current += 1;
      const id = seq.current;
      setToasts((t) => [...t.slice(-2), { id, kind, text }]);
      setTimeout(() => dismiss(id), 5000);
    },
    [dismiss],
  );
  const value = useMemo(() => push, [push]);
  const render = (t: Toast) => (
    <div key={t.id} className="card-flat flex items-start gap-3 bg-surface-2 shadow-xl">
      <span className={t.kind === "erro" ? "mt-0.5 text-danger" : "mt-0.5 text-success"}>
        <Icon name={t.kind === "erro" ? "alert" : "check"} />
      </span>
      <p className="flex-1 self-center text-sm">{t.text}</p>
      <button
        type="button"
        className="icon-btn"
        aria-label="Fechar aviso"
        onClick={() => dismiss(t.id)}
      >
        <Icon name="close" size={18} />
      </button>
    </div>
  );
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="toast-region no-print">
        <div role="status" aria-live="polite" className="grid gap-2">
          {toasts.filter((t) => t.kind !== "erro").map(render)}
        </div>
        <div role="alert" className="grid gap-2">
          {toasts.filter((t) => t.kind === "erro").map(render)}
        </div>
      </div>
    </ToastCtx.Provider>
  );
}
