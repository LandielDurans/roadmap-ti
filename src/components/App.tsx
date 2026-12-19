"use client";
// Raiz client: providers + shell + roteador de views (02 §3.1).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProgressProvider, useContent, useProgress } from "@/application/progress/ProgressProvider";
import { type RouteLookup, VIEW_TITLES } from "@/application/routing/hashRoute";
import { useHashRoute } from "@/application/routing/useHashRoute";
import { DataPanel } from "@/components/layout/DataPanel";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { BottomNav, Sidebar } from "@/components/layout/Navigation";
import { LoadNotices } from "@/components/layout/Notices";
import { TopicDrawer } from "@/components/topic/TopicDrawer";
import { Banner } from "@/components/ui/Controls";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { Toaster } from "@/components/ui/Toaster";
import { useIndexes } from "@/components/useIndexes";
import { AboutView } from "@/components/views/AboutView";
import { CareerView } from "@/components/views/CareerView";
import { GlossaryView } from "@/components/views/GlossaryView";
import { HomeView } from "@/components/views/HomeView";
import { PlanView } from "@/components/views/PlanView";
import { ProjectsView } from "@/components/views/ProjectsView";
import { RoadmapView } from "@/components/views/RoadmapView";
import { FiltersProvider } from "@/components/views/shared";
import { TracksView } from "@/components/views/TracksView";
import { CONTENT } from "@/content";
import { APP_NAME } from "@/content/meta";

function Shell() {
  const content = useContent();
  const ix = useIndexes();
  const { persistence } = useProgress();
  const [dataOpen, setDataOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const lookup = useMemo<RouteLookup>(() => {
    const terms = new Set(content.glossary.map((g) => g.id));
    const questions = new Set(content.questions.map((q) => q.id));
    return {
      topic: (id) => ix.topic.has(id),
      project: (id) => ix.project.has(id),
      term: (id) => terms.has(id),
      question: (id) => questions.has(id),
    };
  }, [content, ix]);
  const { route, navigate } = useHashRoute(lookup);
  const topicId = "topicId" in route ? route.topicId : undefined;
  const projectId = "projectId" in route ? route.projectId : undefined;
  const termId = "termId" in route ? route.termId : undefined;
  const questionId = "questionId" in route ? route.questionId : undefined;
  const hasDetail = Boolean(topicId || projectId);

  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  // Título do documento e foco no <h1> ao trocar de view.
  const prevView = useRef(route.view);
  useEffect(() => {
    const topic = topicId ? ix.topic.get(topicId) : undefined;
    const project = projectId ? ix.project.get(projectId) : undefined;
    const detail = (topic?.title ?? project?.title)?.replace(/`/g, "");
    document.title = `${detail ? `${detail} · ` : ""}${VIEW_TITLES[route.view]} · ${APP_NAME}`;
    if (prevView.current !== route.view) {
      prevView.current = route.view;
      if (!hasDetail) {
        try {
          window.scrollTo({ top: 0 });
        } catch {
          // jsdom
        }
        mainRef.current?.querySelector<HTMLElement>("[data-view-title]")?.focus();
      }
    }
  }, [route.view, topicId, projectId, hasDetail, ix]);

  // Detalhe aberto por navegação interna (lista → detalhe): fechar volta no histórico, para o
  // "Voltar" do navegador não reabrir o drawer (auditoria #14). Link direto ou detalhe →
  // detalhe: fechar substitui a entrada atual em vez de empilhar outra.
  const openedInternally = useRef(false);
  useEffect(() => {
    const isDetail = (url: string) => /#(topico|projeto)-/.test(url);
    const onHash = (e: HashChangeEvent) => {
      openedInternally.current = isDetail(e.newURL) && !isDetail(e.oldURL);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Fecha o detalhe só se o hash ainda for dele (voltar do navegador não é sobrescrito).
  const closeDetail = useCallback(
    (prefix: string, hash: string) => {
      let current = "";
      try {
        current = window.location.hash;
      } catch {
        current = prefix;
      }
      if (!current.startsWith(prefix)) return;
      try {
        if (openedInternally.current) {
          openedInternally.current = false;
          window.history.back();
          return;
        }
        const url = new URL(window.location.href);
        url.hash = hash;
        window.location.replace(url.href);
        return;
      } catch {
        // ambiente restrito: cai no navigate (empilha, mas fecha)
      }
      navigate(hash);
    },
    [navigate],
  );

  let view: React.ReactNode;
  switch (route.view) {
    case "roadmap":
      view = <RoadmapView />;
      break;
    case "trilhas":
      view = <TracksView />;
      break;
    case "projetos":
      view = (
        <ProjectsView
          projectId={projectId}
          onCloseProject={() => closeDetail("#projeto-", "#projetos")}
        />
      );
      break;
    case "carreira":
      view = <CareerView questionId={questionId} />;
      break;
    case "glossario":
      view = <GlossaryView termId={termId} />;
      break;
    case "plano":
      view = <PlanView />;
      break;
    case "sobre":
      view = <AboutView />;
      break;
    default:
      view = <HomeView />;
  }

  return (
    <>
      <button
        type="button"
        className="skip-link"
        onClick={() => mainRef.current?.querySelector<HTMLElement>("[data-view-title]")?.focus()}
      >
        Pular para o conteúdo
      </button>
      <div className="mx-auto flex w-full max-w-[1400px] gap-6 px-[var(--gutter)]">
        <aside className="no-print hidden py-4 lg:block">
          <Sidebar current={route.view} onData={() => setDataOpen(true)} />
        </aside>
        <div className="min-w-0 flex-1 pb-[calc(var(--bottom-nav-h)+32px)]">
          <header className="no-print flex items-center gap-3 py-4">
            <a
              href="#inicio"
              className="grid size-11 flex-none place-items-center rounded-full lg:hidden"
              style={{ background: "var(--gradient-brand)" }}
              aria-label="Roadmap TI, início"
            >
              <Icon name="microchip" size={22} className="text-white" />
            </a>
            <GlobalSearch content={content} onNavigate={navigate} />
            <button
              type="button"
              className="btn flex-none max-sm:w-11 max-sm:px-0"
              onClick={() => setDataOpen(true)}
              aria-label="Dados: exportar e importar"
            >
              <Icon name="data" size={18} />
              <span className="max-sm:hidden">Dados</span>
            </button>
          </header>
          <main ref={mainRef} id="conteudo" className="grid gap-6">
            {persistence === "memoria" ? (
              <Banner kind="aviso">
                Seu progresso não será salvo neste ambiente: o navegador bloqueou o armazenamento
                local (comum quando a página está embutida em outra). Tudo funciona, mas exporte o
                JSON em Dados antes de sair.
              </Banner>
            ) : null}
            {persistence === "erro" ? (
              <Banner kind="erro">
                Não foi possível salvar a última alteração (armazenamento cheio ou bloqueado).
                Exporte o JSON em Dados para não perder o progresso.
              </Banner>
            ) : null}
            <LoadNotices />
            <div key={route.view} className="fade-in min-w-0">
              {view}
            </div>
          </main>
        </div>
      </div>
      <BottomNav current={route.view} />
      <TopicDrawer
        topic={topicId ? (ix.topic.get(topicId) ?? null) : null}
        onClose={() => closeDetail("#topico-", "#roadmap")}
      />
      <Dialog open={dataOpen} onClose={() => setDataOpen(false)} title="Dados: exportar e importar">
        <DataPanel />
      </Dialog>
    </>
  );
}

export function App() {
  return (
    <ProgressProvider content={CONTENT}>
      <Toaster>
        <FiltersProvider>
          <Shell />
        </FiltersProvider>
      </Toaster>
    </ProgressProvider>
  );
}
