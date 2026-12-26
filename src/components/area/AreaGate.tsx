"use client";
// Portão da área: abaixo dele, `useContent()` sempre tem o conteúdo. Enquanto ele não chega, a tela
// mostra o título certo (que vem do índice) e um esqueleto.
import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";
import { AreaProvider, useProgress } from "@/application/progress/ProgressProvider";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import { Skeleton } from "@/components/views/shared";
import type { AreaId } from "@/domain/ids";
import type { OpenArea } from "./openArea";
import { useArea } from "./useArea";
import { VisualProvider } from "./VisualProvider";

export function AreaGate({
  area,
  title,
  children,
}: {
  area: AreaId;
  /** h1 da tela que vai abrir. */
  title: string;
  children: (area: OpenArea) => ReactNode;
}) {
  const load = useArea(area);
  const root = useRef<HTMLDivElement>(null);
  const titleHadFocus = useRef(false);
  const waiting = load.status !== "pronta";

  // O foco vai para o título ao trocar de tela. Se ele ainda está nesta espera quando o conteúdo
  // chega, passa para o título definitivo em vez de se perder.
  useLayoutEffect(() => {
    if (waiting || !titleHadFocus.current) return;
    titleHadFocus.current = false;
    root.current?.querySelector<HTMLElement>("[data-view-title]")?.focus({ preventScroll: true });
  }, [waiting]);

  return (
    <div ref={root} className="contents">
      {load.status === "pronta" ? (
        <AreaProvider content={load.content}>
          <VisualProvider visual={load.visual}>{children(load)}</VisualProvider>
        </AreaProvider>
      ) : (
        <div className="grid gap-6">
          <WaitingTitle title={title} hadFocus={titleHadFocus} />
          {load.status === "erro" ? (
            <Failed
              retry={() => {
                // O botão some ao repetir: sem isto, o teclado volta ao começo da página.
                root.current?.querySelector<HTMLElement>("[data-view-title]")?.focus();
                load.retry();
              }}
            />
          ) : load.late ? (
            <Late />
          ) : (
            <Loading />
          )}
        </div>
      )}
    </div>
  );
}

function WaitingTitle({ title, hadFocus }: { title: string; hadFocus: RefObject<boolean> }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    // A limpeza roda antes de o elemento sair da página: ainda dá para saber onde estava o foco.
    return () => {
      hadFocus.current = el?.parentElement?.contains(document.activeElement) ?? false;
    };
  }, [hadFocus]);
  return (
    <h1 ref={ref} tabIndex={-1} data-view-title className="text-3xl font-bold outline-none">
      <RichText text={title} />
    </h1>
  );
}

function Loading() {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">Carregando o conteúdo</span>
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/** Não há o que repetir: o navegador guarda o pedido parado. Só recarregar a página o refaz. */
function Late() {
  return (
    <div role="alert" className="load-error">
      <p>
        Este roadmap está demorando mais que o normal. Se a conexão estiver lenta, pode esperar: ele
        abre sozinho quando chegar. Se não, recarregue a página.
      </p>
      <SaveFirst />
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
        <Icon name="reset" size={18} />
        Recarregar a página
      </button>
    </div>
  );
}

/** Recarregar perde o progresso quando o navegador não deixa gravar. */
export function SaveFirst() {
  const { persistence } = useProgress();
  if (persistence !== "memoria") return null;
  return (
    <p>Antes de recarregar, exporte o JSON em Backup: neste ambiente o progresso não fica salvo.</p>
  );
}

function Failed({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="load-error">
      <p>
        O conteúdo deste roadmap não chegou. Confira a conexão e tente de novo. Se a página estava
        aberta há muito tempo, recarregue: o site pode ter sido atualizado.
      </p>
      <SaveFirst />
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={retry}>
          <Icon name="reset" size={18} />
          Tentar de novo
        </button>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          Recarregar a página
        </button>
      </div>
    </div>
  );
}
