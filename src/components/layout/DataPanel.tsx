"use client";
// Exportar (baixar/copiar) e importar (arquivo ou colar → prévia → confirmar) o progresso.
import { useId, useState } from "react";
import { importLoss, lossText, storedLoss } from "@/application/progress/importLoss";
import { useProgress, useProgressActions, useSite } from "@/application/progress/ProgressProvider";
import { Banner } from "@/components/ui/Controls";
import { CopyButton } from "@/components/ui/CopyButton";
import { Icon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/Toaster";
import { CONTENT_REVISION } from "@/content/meta";
import { downloadText } from "@/infrastructure/browser/download";
import { nowIso } from "@/infrastructure/browser/environment";
import { exportFileName, exportStateJson } from "@/infrastructure/transfer/exportState";
import { type ImportResult, importState } from "@/infrastructure/transfer/importState";
import { makeIssue } from "@/infrastructure/transfer/issues";
import { MAX_IMPORT_BYTES } from "@/infrastructure/transfer/safeJson";

const SOURCE_LABEL = {
  "v2-envelope": "arquivo exportado por esta versão",
  "v2-bruto": "estado da versão 2",
  v1: "progresso da versão anterior (HTML)",
} as const;

export function ImportPreview({
  result,
  onConfirm,
  onCancel,
  confirmLabel = "Importar e substituir meu progresso",
}: {
  result: ImportResult;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
}) {
  const { app } = useProgress();
  const site = useSite();
  if (!result.ok) {
    return (
      <Banner
        kind="erro"
        action={
          <button type="button" className="btn" onClick={onCancel}>
            Fechar
          </button>
        }
      >
        <p className="font-semibold">Não foi possível importar.</p>
        <ul className="mt-1 list-disc pl-5">
          {result.errors.map((e) => (
            <li key={`${e.path}-${e.code}`}>{e.message}</li>
          ))}
        </ul>
        <p className="mt-2">Seu progresso atual não foi alterado.</p>
      </Banner>
    );
  }
  const s = result.summary;
  const losses = importLoss(site, app, result.state);
  const stored = storedLoss(app, result.state);
  return (
    <section aria-label="Prévia da importação" className="card-flat grid gap-3">
      <p className="font-semibold">Prévia: {SOURCE_LABEL[result.source]}</p>
      <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <li className="card-flat p-3">
          <span className="block text-2xl font-light">{s.topicsWithProgress}</span>tópicos com
          progresso
        </li>
        <li className="card-flat p-3">
          <span className="block text-2xl font-light">{s.checkedSubtopics}</span>subtópicos marcados
        </li>
        <li className="card-flat p-3">
          <span className="block text-2xl font-light">{s.notes}</span>anotações
        </li>
        <li className="card-flat p-3">
          <span className="block text-2xl font-light">{s.checklist}</span>itens do checklist
        </li>
      </ul>
      {result.warnings.length > 0 ? (
        <details className="text-sm text-text-muted">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-warning">
            {result.warnings.length} aviso(s): valores estranhos foram ajustados ou guardados à
            parte; o arquivo original não é alterado. Veja os detalhes
          </summary>
          <ul className="list-disc pl-5">
            {result.warnings.slice(0, 30).map((w) => (
              <li key={`${w.path}-${w.code}`}>{w.message}</li>
            ))}
            {result.warnings.length > 30 ? (
              <li>+{result.warnings.length - 30} aviso(s) não listados.</li>
            ) : null}
          </ul>
        </details>
      ) : null}
      {losses.length > 0 || stored > 0 ? (
        <Banner kind="aviso">
          <p className="font-semibold">
            Este arquivo tem menos progresso que o seu. Se você confirmar, sai daqui:
          </p>
          <ul className="mt-1 list-disc pl-5">
            {losses.map((l) => (
              <li key={l.area}>
                {l.label}: {lossText(l)}
              </li>
            ))}
            {stored > 0 ? (
              <li>
                Guardado à parte, de conteúdo que não está no ar agora: {stored}{" "}
                {stored === 1 ? "item" : "itens"}
              </li>
            ) : null}
          </ul>
        </Banner>
      ) : null}
      <p className="text-sm text-text-muted">
        Ao confirmar, o progresso atual vai para um backup (restaurável em Sobre) e é substituído.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </section>
  );
}

export function DataPanel() {
  const { app } = useProgress();
  const site = useSite();
  const { replace } = useProgressActions();
  const toast = useToast();
  const id = useId();
  const [paste, setPaste] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  const analyze = (text: string) => setResult(importState(text, site, nowIso()));

  return (
    <div className="grid gap-6">
      <section aria-labelledby={`${id}-exp`} className="grid gap-3">
        <h3 id={`${id}-exp`} className="text-lg font-bold">
          Exportar
        </h3>
        <p className="text-sm text-text-muted">
          Gera um JSON com status, subtópicos marcados, exercícios resolvidos, anotações, projetos,
          checklist e plano. O rascunho do código das aulas fica só neste navegador. O arquivo
          contém suas anotações pessoais: guarde-o e não compartilhe.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const now = nowIso();
              const ok = downloadText(
                exportFileName(now),
                exportStateJson(app, now, CONTENT_REVISION),
              );
              toast(
                ok
                  ? "Download iniciado. Se nada aparecer, use Copiar JSON."
                  : "O download foi bloqueado aqui. Use Copiar JSON.",
                ok ? "sucesso" : "erro",
              );
            }}
          >
            <Icon name="download" size={18} />
            Baixar JSON
          </button>
          <CopyButton
            text={() => exportStateJson(app, nowIso(), CONTENT_REVISION)}
            label="Copiar JSON"
            fallbackTitle="Copie o JSON do seu progresso"
          />
        </div>
      </section>

      <section aria-labelledby={`${id}-imp`} className="grid gap-3">
        <h3 id={`${id}-imp`} className="text-lg font-bold">
          Importar
        </h3>
        <p className="text-sm text-text-muted">
          Aceita o arquivo desta versão e também o JSON exportado pelo HTML antigo. Limite de 16 MB.
          Você vê uma prévia antes de confirmar.
        </p>
        <label className="btn w-fit cursor-pointer">
          <Icon name="upload" size={18} />
          Escolher arquivo JSON
          <input
            type="file"
            accept="application/json,.json,.txt"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.size > MAX_IMPORT_BYTES) {
                setResult({ ok: false, errors: [makeIssue("$", "muito_grande", "erro")] });
                return;
              }
              analyze(await file.text());
            }}
          />
        </label>
        <label htmlFor={`${id}-paste`} className="label-mono">
          Ou cole o JSON aqui
        </label>
        <textarea
          id={`${id}-paste`}
          className="input font-mono text-sm"
          value={paste}
          spellCheck={false}
          onChange={(e) => setPaste(e.target.value)}
          placeholder='{"app":"roadmap-ti-2026", ...}'
        />
        <button
          type="button"
          className="btn w-fit"
          disabled={paste.trim() === ""}
          onClick={() => analyze(paste)}
        >
          Analisar texto colado
        </button>
        {result ? (
          <ImportPreview
            result={result}
            onCancel={() => setResult(null)}
            onConfirm={() => {
              if (!result.ok) return;
              const ok = replace(result.state);
              setResult(null);
              setPaste("");
              toast(
                ok
                  ? "Progresso importado. O anterior ficou no backup."
                  : "Importado só nesta aba: o navegador não deixou salvar.",
                ok ? "sucesso" : "erro",
              );
            }}
          />
        ) : null}
      </section>
    </div>
  );
}
