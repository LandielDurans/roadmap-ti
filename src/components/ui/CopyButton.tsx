"use client";
import { useEffect, useRef, useState } from "react";
import { copyText } from "@/infrastructure/browser/clipboard";
import { Dialog } from "./Dialog";
import { Icon } from "./icons";
import { useToast } from "./Toaster";

/** Copia no clique; se a Clipboard API falhar (iframe sandbox), abre um campo já selecionado. */
export function CopyButton({
  text,
  label = "Copiar",
  className = "btn",
  fallbackTitle = "Copie o texto",
}: {
  text: string | (() => string);
  label?: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState<string | null>(null);
  const toast = useToast();
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (fallback === null) return;
    const t = setTimeout(() => {
      areaRef.current?.focus();
      areaRef.current?.select();
    }, 0);
    return () => clearTimeout(t);
  }, [fallback]);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={async () => {
          const value = typeof text === "function" ? text() : text;
          const r = await copyText(value);
          if (r === "copiado") {
            setCopied(true);
            toast("Copiado para a área de transferência.", "sucesso");
            setTimeout(() => setCopied(false), 2000);
          } else {
            setFallback(value);
          }
        }}
      >
        <Icon name={copied ? "check" : "copy"} size={18} />
        {copied ? "Copiado" : label}
      </button>
      <Dialog open={fallback !== null} onClose={() => setFallback(null)} title={fallbackTitle}>
        <p className="mb-3 text-sm text-text-muted">
          O navegador não liberou a cópia automática aqui (é comum quando a página está embutida em
          outra). O texto já está selecionado: use Ctrl+C (ou Cmd+C) ou o menu de contexto.
        </p>
        <textarea
          ref={areaRef}
          readOnly
          className="input code-block min-h-48"
          aria-label="Texto para copiar"
          value={fallback ?? ""}
        />
      </Dialog>
    </>
  );
}
