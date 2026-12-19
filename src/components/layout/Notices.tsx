"use client";
// Avisos de carga (migração, V2 danificada, v1 ilegível). Renderizados no Shell, em qualquer
// view, para que nada aconteça em silêncio mesmo entrando por um link salvo (auditoria #4).
import { useProgressActions, useProgressMeta } from "@/application/progress/ProgressProvider";
import { Banner } from "@/components/ui/Controls";
import type { LoadNotice } from "@/infrastructure/storage/persistence";

function NoticeBanner({ notice }: { notice: LoadNotice }) {
  const { dismissNotice } = useProgressActions();
  const close = (
    <button type="button" className="btn" onClick={() => dismissNotice(notice.kind)}>
      Entendi
    </button>
  );
  if (notice.kind === "migracao-concluida") {
    const c = notice.counts;
    return (
      <Banner kind="info" action={close}>
        <p className="font-semibold">Trouxemos seu progresso da versão anterior.</p>
        <p>
          {c.topicsWritten} tópico(s) com progresso, {c.checkedSubtopics} subtópico(s) marcados,{" "}
          {c.notesCarried} anotação(ões) e {c.checklistChecked} item(ns) do checklist.
          {notice.warnings > 0
            ? ` ${notice.warnings} aviso(s): itens não reconhecidos foram guardados à parte.`
            : ""}{" "}
          A versão anterior continua intacta neste navegador; detalhes em <a href="#sobre">Sobre</a>
          .
        </p>
      </Banner>
    );
  }
  if (notice.kind === "v1-ilegivel") {
    return (
      <Banner kind="aviso" action={close}>
        Encontramos dados da versão anterior, mas não foi possível lê-los. Nada foi apagado: veja o
        caminho manual em <a href="#sobre">Sobre</a>.
      </Banner>
    );
  }
  if (notice.kind === "v2-corrompida-recuperada-da-v1") {
    return (
      <Banner kind="aviso" action={close}>
        O progresso salvo estava danificado; uma cópia foi guardada à parte e recuperamos o que
        havia na versão anterior. A cópia danificada pode ser copiada em <a href="#sobre">Sobre</a>.
      </Banner>
    );
  }
  if (notice.kind === "v2-corrompida-sem-copia") {
    return (
      <Banner kind="erro">
        <p className="font-semibold">
          O progresso salvo está danificado e não conseguimos guardar uma cópia.
        </p>
        <p>
          Para não apagar a única cópia, nada será gravado por enquanto. Em{" "}
          <a href="#sobre">Sobre</a>, copie o conteúdo danificado e só então libere a gravação, ou
          importe um JSON exportado.
        </p>
      </Banner>
    );
  }
  return (
    <Banner kind="aviso" action={close}>
      O progresso salvo estava danificado e não pôde ser lido. Uma cópia foi guardada à parte (veja
      em <a href="#sobre">Sobre</a>) e você começa do zero; se tiver um JSON exportado, importe-o
      lá.
    </Banner>
  );
}

export function LoadNotices() {
  const meta = useProgressMeta();
  if (meta.notices.length === 0) return null;
  return (
    <div className="grid gap-3">
      {meta.notices.map((n) => (
        <NoticeBanner key={n.kind} notice={n} />
      ))}
    </div>
  );
}
