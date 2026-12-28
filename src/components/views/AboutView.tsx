"use client";
import { useEffect, useState } from "react";
import {
  useProgress,
  useProgressActions,
  useProgressMeta,
  useSite,
} from "@/application/progress/ProgressProvider";
import { overallProgress } from "@/application/progress/selectors";
import { areaHref } from "@/application/routing/hashRoute";
import { DataPanel, ImportPreview } from "@/components/layout/DataPanel";
import { Banner, ExternalLink } from "@/components/ui/Controls";
import { CopyButton } from "@/components/ui/CopyButton";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/Toaster";
import { CONTENT_REVISION, CONTENT_REVISION_LABEL } from "@/content/meta";
import { STORAGE_KEY_V1 } from "@/domain/state";
import { isFramed } from "@/infrastructure/browser/environment";
import type { ImportResult } from "@/infrastructure/transfer/importState";
import { formatHours, ViewHeader } from "./shared";

const REPOSITORY_URL = "https://github.com/LandielDurans/roadmap-ti";
const CONSOLE_COMMAND = `copy(localStorage.getItem('${STORAGE_KEY_V1}'))`;

/** Cópias brutas da V2 danificada, recuperáveis sem DevTools (auditoria #3). */
function DamagedCopies() {
  const meta = useProgressMeta();
  const { corruptCopies, releaseWrites } = useProgressActions();
  const [copies, setCopies] = useState<{ key: string; raw: string }[]>([]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: relê quando avisos/gravação mudam
  useEffect(() => setCopies(corruptCopies()), [corruptCopies, meta.notices, meta.writesHeld]);
  if (copies.length === 0 && !meta.writesHeld) return null;
  return (
    <div className="card-flat grid gap-3 p-4" data-testid="damaged-copies">
      <h3 className="text-lg font-bold">Cópia danificada encontrada</h3>
      <p className="text-text-muted">
        Um progresso salvo que não pôde ser lido foi guardado como texto bruto. Copie-o e guarde num
        arquivo: dá para recuperar à mão (ou com ajuda) o que ainda estiver legível.
      </p>
      <ul className="grid gap-2">
        {copies.map((c) => (
          <li key={c.key} className="flex flex-wrap items-center gap-3">
            <CopyButton
              text={c.raw}
              label={
                c.key.endsWith("_corrupt")
                  ? "Copiar cópia danificada"
                  : "Copiar progresso danificado"
              }
              fallbackTitle="Copie o conteúdo danificado"
            />
            <span className="text-sm text-text-subtle">
              {c.raw.length.toLocaleString("pt-BR")} caracteres
            </span>
          </li>
        ))}
      </ul>
      {meta.writesHeld ? (
        <div className="grid gap-2">
          <p className="text-text-muted">
            A gravação está suspensa para não apagar a única cópia. Depois de copiar, libere: o que
            você fizer a partir daí volta a ser salvo e substitui o conteúdo danificado.
          </p>
          <button type="button" className="btn justify-self-start" onClick={releaseWrites}>
            Já copiei, liberar gravação
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function AboutView() {
  const site = useSite();
  const { persistence, app } = useProgress();
  const meta = useProgressMeta();
  const { reset, restore, previewV1, replace } = useProgressActions();
  const toast = useToast();
  const [confirm, setConfirm] = useState<null | "reset" | "restore">(null);
  const [v1Preview, setV1Preview] = useState<ImportResult | null>(null);
  const [framed, setFramed] = useState(true);
  useEffect(() => setFramed(isFramed()), []);

  return (
    <div className="grid gap-8">
      <ViewHeader
        title="Sobre e como usar"
        icon="info"
        eyebrow={`Revisão do conteúdo: ${CONTENT_REVISION_LABEL}`}
      >
        {site.areas.length} roadmaps de estudo no mesmo lugar, do zero ao avançado, com progresso
        salvo no próprio navegador.
      </ViewHeader>

      <section className="grid gap-3" aria-labelledby="about-areas">
        <h2 id="about-areas" className="text-2xl font-bold">
          Os roadmaps
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {site.areas.map((a) => (
            <li key={a.area.id} data-area={a.area.id}>
              <a
                href={areaHref(a.area.id)}
                className="card card-link grid h-full content-start gap-3 text-text"
              >
                <span className="flex items-center gap-3">
                  <Icon name={a.area.icon} size={24} className="flex-none text-primary-text" />
                  <span className="text-lg font-bold">{a.area.label}</span>
                </span>
                <span className="text-sm text-text-muted">{a.area.summary}</span>
                <span className="text-sm text-text-subtle">
                  {a.phases.length} fases · {a.tracks.length} trilhas · {a.topics.length} tópicos ·{" "}
                  {a.projects.length} projetos · {a.questions.length} perguntas ·{" "}
                  {a.glossary.length} termos · {formatHours(overallProgress(a, app).totalHours)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="card grid gap-3" aria-labelledby="about-how">
        <h2 id="about-how" className="text-2xl font-bold">
          Como usar
        </h2>
        <ol className="grid list-decimal gap-2 pl-5 text-text-muted">
          <li>
            <a href="#inicio">Escolha um roadmap</a>. Dá para trocar a qualquer momento e seguir
            mais de um: cada um tem progresso e plano próprios.
          </li>
          <li>
            Abra o plano de estudo do roadmap e escolha o ritmo (5, 10, 20 horas ou outro valor) e o
            escopo. Ele monta as semanas respeitando os pré-requisitos.
          </li>
          <li>
            Em cada tópico, faça a aula, com exercícios corrigidos na hora. As aulas chegam por
            fase: onde ainda não há uma, o tópico traz um guia do que estudar, com fontes. Marque os
            subtópicos conforme avança e use o mini-desafio e a autoavaliação para saber se dominou.
          </li>
          <li>
            A cada fim de fase, faça um dos projetos: é o que vai para o portfólio. Todos dizem o
            mínimo necessário para fazer em casa.
          </li>
          <li>
            Perto de procurar vaga, use a tela de carreira para o checklist de currículo e para
            treinar as perguntas de entrevista.
          </li>
        </ol>
        <p className="text-sm text-text-subtle">
          As horas são estimativas didáticas para planejar, não medições: ajuste ao seu ritmo.
        </p>
      </section>

      <section className="card grid gap-3" aria-labelledby="about-where">
        <h2 id="about-where" className="text-2xl font-bold">
          Onde fica o seu progresso
        </h2>
        <p className="text-text-muted">
          Tudo fica salvo só neste navegador, neste endereço (armazenamento local). Não há conta,
          servidor nem envio de dados. Limpar os dados do navegador, usar aba anônima ou abrir a
          página por outro endereço começa do zero, por isso exporte um JSON de vez em quando.
        </p>
        {persistence === "memoria" || !meta.storageAvailable ? (
          <Banner kind="aviso">
            Neste ambiente o navegador bloqueou o armazenamento: o progresso vale só enquanto a
            página estiver aberta. Use Exportar antes de sair.
          </Banner>
        ) : persistence === "erro" ? (
          <Banner kind="erro">
            A última gravação falhou (espaço cheio ou bloqueio). Exporte o JSON para não perder
            nada.
          </Banner>
        ) : (
          <p className="flex items-center gap-2 text-sm text-success">
            <Icon name="check" size={18} /> Salvando automaticamente neste navegador.
          </p>
        )}
        {app.migratedFrom ? (
          <p className="text-sm text-text-muted">
            Este progresso veio da versão anterior em{" "}
            {app.migratedFrom.at.slice(0, 10).split("-").reverse().join("/")}:{" "}
            {app.migratedFrom.report.mapped} item(ns) mapeados, {app.migratedFrom.report.orphaned}{" "}
            guardado(s) à parte e {app.migratedFrom.report.warnings} aviso(s).
          </p>
        ) : null}
      </section>

      <section className="card grid gap-4" aria-labelledby="about-data">
        <h2 id="about-data" className="text-2xl font-bold">
          Exportar e importar
        </h2>
        <DataPanel />
      </section>

      <section className="card grid gap-4" aria-labelledby="about-v1">
        <h2 id="about-v1" className="text-2xl font-bold">
          Trazer o progresso do HTML antigo (Hardware)
        </h2>
        <p className="text-text-muted">
          Se você usava a versão anterior (um único arquivo HTML) neste mesmo endereço, o progresso
          foi trazido automaticamente na primeira visita, e os dados antigos continuam intactos. Se
          ela era aberta como arquivo no computador ou em outro endereço, o navegador isola os dados
          por endereço e a migração precisa ser manual:
        </p>
        <ol className="grid list-decimal gap-2 pl-5 text-text-muted">
          <li>
            Abra a versão antiga e clique em <strong>Exportar JSON</strong>.
          </li>
          <li>
            Se o download for bloqueado, abra o console do navegador (F12, aba Console){" "}
            <em>na página da versão antiga</em> e rode o comando abaixo. Ele só lê os dados e copia
            o JSON para a área de transferência; nada é colado nesta página.
            <pre className="code-block mt-2">{CONSOLE_COMMAND}</pre>
            <div className="mt-2">
              <CopyButton
                text={CONSOLE_COMMAND}
                label="Copiar comando"
                fallbackTitle="Copie o comando"
              />
            </div>
          </li>
          <li>
            Aqui, em <strong>Exportar e importar</strong>, cole o JSON (ou escolha o arquivo) e
            clique em Analisar.
          </li>
          <li>Confira a prévia e confirme. O progresso atual vai para o backup.</li>
        </ol>
        <Banner kind="aviso">
          Esse JSON contém suas anotações pessoais. Não compartilhe nem cole em sites de terceiros.
        </Banner>
        {meta.hasV1 ? (
          <div className="grid gap-3">
            <p className="text-sm text-text-muted">
              Encontramos dados da versão anterior neste navegador. Você pode trazê-los de novo (por
              exemplo, se continuou usando o HTML antigo depois da migração).
            </p>
            <button type="button" className="btn w-fit" onClick={() => setV1Preview(previewV1())}>
              <Icon name="history" size={18} />
              Trazer progresso da versão anterior
            </button>
            {v1Preview ? (
              <ImportPreview
                result={v1Preview}
                confirmLabel="Substituir pelo progresso da versão anterior"
                onCancel={() => setV1Preview(null)}
                onConfirm={() => {
                  if (!v1Preview.ok) return;
                  const ok = replace(v1Preview.state);
                  setV1Preview(null);
                  toast(
                    ok
                      ? "Progresso da versão anterior trazido. O atual ficou no backup."
                      : "Trazido só nesta aba: não foi possível salvar.",
                    ok ? "sucesso" : "erro",
                  );
                }}
              />
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="card grid gap-4" aria-labelledby="about-reset">
        <h2 id="about-reset" className="text-2xl font-bold">
          Backup e recomeço
        </h2>
        <p className="text-text-muted">
          Antes de importar ou zerar, o progresso atual é copiado para um backup. Restaurar troca o
          progresso atual pelo backup (e vice-versa).
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn"
            disabled={!meta.hasBackup}
            onClick={() => setConfirm("restore")}
          >
            <Icon name="history" size={18} />
            Restaurar backup
          </button>
          <button type="button" className="btn btn-danger" onClick={() => setConfirm("reset")}>
            <Icon name="reset" size={18} />
            Zerar progresso
          </button>
          {!framed ? (
            <button type="button" className="btn" onClick={() => window.print()}>
              <Icon name="print" size={18} />
              Imprimir
            </button>
          ) : null}
        </div>
        <DamagedCopies />
      </section>

      <section className="card grid gap-3" aria-labelledby="about-policy">
        <h2 id="about-policy" className="text-2xl font-bold">
          Política de conteúdo
        </h2>
        <ul className="grid list-disc gap-1.5 pl-5 text-text-muted">
          <li>Sem preços, promessas de salário, depoimentos ou estatísticas sem fonte.</li>
          <li>
            Links só para documentação oficial, fabricantes, normas e cursos reconhecidos (
            {site.allowedDomains} domínios permitidos). Versões de ferramentas não são fixadas no
            texto: confira sempre a versão estável vigente.
          </li>
          <li>Normas pagas aparecem marcadas como tal, com o que dá para estudar de graça.</li>
          <li>
            No total: {site.topics.length} tópicos,{" "}
            {site.topics.reduce((s, t) => s + t.subtopics.length, 0)} subtópicos,{" "}
            {site.projects.length} projetos, {site.questions.length} perguntas e{" "}
            {site.glossary.length} termos. Revisão {CONTENT_REVISION}.
          </li>
        </ul>
      </section>

      <section className="card grid gap-3" aria-labelledby="about-license">
        <h2 id="about-license" className="text-2xl font-bold">
          Licença e código-fonte
        </h2>
        <p className="text-text-muted">
          Este site é software livre, sob a licença AGPL-3.0. Você pode ver, usar e modificar o
          código, e enviar correções e sugestões.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <ExternalLink href={REPOSITORY_URL}>Código-fonte</ExternalLink>
          </li>
          <li>
            <ExternalLink href={`${REPOSITORY_URL}/blob/main/LICENSE`}>Licença</ExternalLink>
          </li>
          <li>
            <ExternalLink href={`${REPOSITORY_URL}/blob/main/CONTRIBUTING.md`}>
              Como contribuir
            </ExternalLink>
          </li>
        </ul>
      </section>

      <ConfirmDialog
        open={confirm === "reset"}
        title="Zerar todo o progresso?"
        confirmLabel="Zerar progresso"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          const ok = reset();
          toast(
            ok ? "Progresso zerado. O anterior ficou no backup." : "Zerado só nesta aba.",
            ok ? "sucesso" : "erro",
          );
        }}
      >
        <p>
          Em todos os roadmaps, status, subtópicos, anotações, projetos, checklist e plano voltam ao
          padrão. O progresso atual vai para o backup e pode ser restaurado. Os dados da versão
          anterior, se houver, não são tocados.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === "restore"}
        title="Restaurar o backup?"
        confirmLabel="Restaurar"
        danger={false}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          const ok = restore();
          toast(
            ok ? "Backup restaurado." : "Não foi possível restaurar o backup.",
            ok ? "sucesso" : "erro",
          );
        }}
      >
        <p>O progresso atual e o backup trocam de lugar. Dá para desfazer restaurando de novo.</p>
      </ConfirmDialog>
    </div>
  );
}
