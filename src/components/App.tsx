"use client";
// Raiz client: providers + shell + roteador de views (02 §3.1).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  AreaProvider,
  ProgressProvider,
  useProgress,
  useSite,
} from "@/application/progress/ProgressProvider";
import { areaHref, type RouteLookup } from "@/application/routing/hashRoute";
import { useHashRoute } from "@/application/routing/useHashRoute";
import { AreaSwitch } from "@/components/layout/AreaSwitch";
import { DataPanel } from "@/components/layout/DataPanel";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { BottomNav, Sidebar } from "@/components/layout/Navigation";
import { LoadNotices } from "@/components/layout/Notices";
import { SITE_TITLES } from "@/components/layout/nav";
import { TopicDrawer } from "@/components/topic/TopicDrawer";
import { Banner } from "@/components/ui/Controls";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { Toaster } from "@/components/ui/Toaster";
import { AboutView } from "@/components/views/AboutView";
import { CareerView } from "@/components/views/CareerView";
import { ChoiceView } from "@/components/views/ChoiceView";
import { GlossaryView } from "@/components/views/GlossaryView";
import { HomeView } from "@/components/views/HomeView";
import { PlanView } from "@/components/views/PlanView";
import { ProjectsView } from "@/components/views/ProjectsView";
import { RoadmapView } from "@/components/views/RoadmapView";
import { FiltersProvider } from "@/components/views/shared";
import { TracksView } from "@/components/views/TracksView";
import { CONTENT } from "@/content";
import { APP_NAME } from "@/content/meta";
import type { SiteContent } from "@/domain/content";
import { type AreaId, DEFAULT_AREA } from "@/domain/ids";

/** Área dona de cada id (os ids são únicos no site inteiro). */
function buildLookup(site: SiteContent): RouteLookup {
  const owners = (pick: (a: SiteContent["areas"][number]) => { id: string }[]) => {
    const map = new Map<string, AreaId>(
      site.areas.flatMap((a) => pick(a).map((x): [string, AreaId] => [x.id, a.area.id])),
    );
    return (id: string) => map.get(id) ?? null;
  };
  return {
    topic: owners((a) => a.topics),
    project: owners((a) => a.projects),
    term: owners((a) => a.glossary),
    question: owners((a) => a.questions),
  };
}

function Shell() {
  const site = useSite();
  const { persistence } = useProgress();
  const [dataOpen, setDataOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const lookup = useMemo(() => buildLookup(site), [site]);
  const { route, navigate } = useHashRoute(lookup);
  const areaId = "area" in route ? route.area : null;
  const topicId = "topicId" in route ? route.topicId : undefined;
  const projectId = "projectId" in route ? route.projectId : undefined;
  const termId = "termId" in route ? route.termId : undefined;
  const questionId = "questionId" in route ? route.questionId : undefined;
  const hasDetail = Boolean(topicId || projectId);
  const topic = useMemo(
    () => (topicId ? (site.topics.find((t) => t.id === topicId) ?? null) : null),
    [site, topicId],
  );
  /** Muda ao trocar de tela ou de área: remonta a tela e leva o foco ao título. */
  const screenKey = `${areaId ?? "site"}-${route.view}`;

  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  // O tema da área fica no <html> para os <dialog> também herdarem. Antes da pintura, para a
  // tela nova não piscar com as cores da anterior.
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (areaId) dataset.area = areaId;
    else delete dataset.area;
  }, [areaId]);

  // Título do documento e foco no <h1> ao trocar de tela.
  const prevScreen = useRef(screenKey);
  useEffect(() => {
    const area = site.areas.find((a) => a.area.id === areaId)?.area;
    const project = projectId ? site.projects.find((p) => p.id === projectId) : undefined;
    const detail = (topic?.title ?? project?.title)?.replace(/`/g, "");
    let screen: string[];
    if (route.view === "escolha" || route.view === "sobre") screen = [SITE_TITLES[route.view]];
    else if (route.view === "inicio") screen = [area?.label ?? ""];
    else screen = [area?.tabs[route.view].title ?? "", area?.short ?? ""];
    document.title = [detail, ...screen, APP_NAME].filter(Boolean).join(" · ");
    if (prevScreen.current !== screenKey) {
      prevScreen.current = screenKey;
      if (!hasDetail) {
        try {
          window.scrollTo({ top: 0 });
        } catch {
          // jsdom
        }
        mainRef.current?.querySelector<HTMLElement>("[data-view-title]")?.focus();
      }
    }
  }, [route.view, areaId, screenKey, topic, projectId, hasDetail, site]);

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

  // Com a tela de escolha ou Sobre abertas não há área; o provider só precisa de um valor válido.
  const providerArea = areaId ?? DEFAULT_AREA;
  let view: React.ReactNode;
  switch (route.view) {
    case "inicio":
      view = <HomeView />;
      break;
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
          onCloseProject={() => closeDetail("#projeto-", areaHref(providerArea, "projetos"))}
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
      view = <ChoiceView />;
  }

  return (
    <AreaProvider area={providerArea}>
      <button
        type="button"
        className="skip-link"
        onClick={() => mainRef.current?.querySelector<HTMLElement>("[data-view-title]")?.focus()}
      >
        Pular para o conteúdo
      </button>
      <div className="mx-auto flex w-full max-w-[1440px] gap-6 px-[var(--gutter)]">
        <aside className="no-print hidden py-4 lg:block">
          <Sidebar current={route.view} area={areaId} onData={() => setDataOpen(true)} />
        </aside>
        <div className="min-w-0 flex-1 pb-[calc(var(--bottom-nav-h)+32px)]">
          <header className="no-print flex flex-wrap items-center gap-3 py-4">
            <a
              href="#inicio"
              className="icon-btn text-primary-text lg:hidden"
              aria-label={`${APP_NAME}: todos os roadmaps`}
            >
              <Icon name="signpost" size={22} />
            </a>
            <GlobalSearch site={site} area={areaId} onNavigate={navigate} />
            <button
              type="button"
              className="btn flex-none max-sm:w-11 max-sm:px-0"
              onClick={() => setDataOpen(true)}
              aria-label="Dados: exportar e importar"
            >
              <Icon name="data" size={18} />
              <span className="max-sm:hidden">Dados</span>
            </button>
            {route.view === "escolha" ? null : (
              <AreaSwitch current={route.view} area={areaId} className="basis-full xl:hidden" />
            )}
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
            <div key={screenKey} className="fade-in min-w-0">
              {view}
            </div>
          </main>
        </div>
      </div>
      <BottomNav current={route.view} area={areaId} />
      <TopicDrawer
        topic={topic}
        onClose={() => closeDetail("#topico-", areaHref(providerArea, "roadmap"))}
      />
      <Dialog open={dataOpen} onClose={() => setDataOpen(false)} title="Dados: exportar e importar">
        <DataPanel />
      </Dialog>
    </AreaProvider>
  );
}

export function App({ content = CONTENT }: { content?: SiteContent }) {
  return (
    <ProgressProvider content={content}>
      <Toaster>
        <FiltersProvider>
          <Shell />
        </FiltersProvider>
      </Toaster>
    </ProgressProvider>
  );
}
