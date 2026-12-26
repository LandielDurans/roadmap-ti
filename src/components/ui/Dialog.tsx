"use client";
// <dialog> nativo com showModal(): fundo inerte, Esc nativo, foco inicial no título e devolução
// do foco ao gatilho ao fechar (02 §6.3).
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef } from "react";
import { Icon } from "./icons";

export function Dialog({
  open,
  onClose,
  title,
  variant = "modal",
  children,
  footer,
  subtitle,
  closeLabel = "Fechar",
  returnFocus,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** "sheet": ao lado, com a página à vista; no celular, sobe de baixo. */
  variant?: "modal" | "drawer" | "sheet";
  children: ReactNode;
  footer?: ReactNode;
  subtitle?: ReactNode;
  closeLabel?: string;
  /** Quem recebe o foco ao fechar, quando não é mais quem abriu. */
  returnFocus?: () => HTMLElement | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const returnFocusRef = useRef(returnFocus);
  returnFocusRef.current = returnFocus;
  const titleId = useId();

  // Os dois são de layout: ao trocar de tela, o diálogo fecha antes de o App pôr o foco no título novo.
  // Este vem antes do que abre: ao sair da tela, para de ouvir e só então o diálogo fecha.
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    const handleClose = () => {
      // O aviso chega depois: se ele já abriu de novo, não há o que fechar.
      if (d.open) return;
      const target = returnFocusRef.current?.() ?? returnTo.current;
      returnTo.current = null;
      onCloseRef.current();
      // Depois do re-render (o gatilho pode ter sido recriado pela troca de hash).
      setTimeout(() => {
        if (target?.isConnected) target.focus();
        else if (document.activeElement === document.body || !document.activeElement)
          document.querySelector<HTMLElement>("[data-view-title]")?.focus();
      }, 0);
    };
    d.addEventListener("close", handleClose);
    return () => d.removeEventListener("close", handleClose);
  }, []);

  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      const active = document.activeElement;
      // Na volta para a tela, ele reabre sem ninguém em foco: vale quem o abriu da primeira vez.
      if (active instanceof HTMLElement && active !== document.body) returnTo.current = active;
      try {
        d.showModal();
      } catch {
        d.setAttribute("open", "");
      }
      titleRef.current?.focus();
    }
    // Fecha também quando a tela em volta some ou é escondida com ele aberto (a lista atrás de um
    // tópico): invisível, ele deixaria a página inteira sem responder.
    return () => {
      if (d.open) d.close();
    };
  }, [open]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clique no backdrop; Esc é nativo do <dialog>
    <dialog
      ref={ref}
      className={variant}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {open ? (
        <div className="dialog-body">
          <div className="dialog-head">
            <div className="min-w-0">
              <h2
                id={titleId}
                ref={titleRef}
                tabIndex={-1}
                className="text-xl font-bold outline-none focus-visible:outline-2"
              >
                {title}
              </h2>
              {subtitle ? <div className="mt-3">{subtitle}</div> : null}
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label={closeLabel}
              onClick={() => ref.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="dialog-scroll">{children}</div>
          {footer ? (
            <div className="flex flex-wrap justify-end gap-3 border-t border-line px-5 py-4">
              {footer}
            </div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onCancel,
  danger = true,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) setTimeout(() => cancelRef.current?.focus(), 0);
  }, [open]);
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <button ref={cancelRef} type="button" className="btn" onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className={danger ? "btn btn-danger-solid" : "btn btn-primary"}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="grid gap-3 text-text-muted">{children}</div>
    </Dialog>
  );
}
