"use client";
// Raiz client: providers + shell + roteador de views (02 §3.1).
import {
  Activity,
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AreaProvider,
  ProgressProvider,
  useProgress,
  useSite,
} from "@/application/progress/ProgressProvider";
import {
  areaHref,
  formatRoute,
  type Route,
  type RouteLookup,
} from "@/application/routing/hashRoute";
import { useHashRoute } from "@/application/routing/useHashRoute";
import { AreaSwitch } from "@/components/layout/AreaSwitch";
import { DataPanel } from "@/components/layout/DataPanel";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { BottomNav, Sidebar } from "@/components/layout/Navigation";
import { LoadNotices } from "@/components/layout/Notices";
import { SITE_TITLES } from "@/components/layout/nav";
import { TopicPage } from "@/components/lesson/TopicPage";
import { holdScroll, type Place, useScrollMemory } from "@/components/lesson/useScrollMemory";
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
  const { route, hash, navigate } = useHashRoute(lookup);
  const areaId = "area" in route ? route.area : null;
  const topicId = "topicId" in route ? route.topicId : undefined;
  const projectId = "projectId" in route ? route.projectId : undefined;
  const termId = "termId" in route ? route.termId : undefined;
  const questionId = "questionId" in route ? route.questionId : undefined;
  const topic = useMemo(
    () => (topicId ? (site.topics.find((t) => t.id === topicId) ?? null) : null),
    [site, topicId],
  );
  /** Muda ao trocar de tela, de área ou de tópico: leva a rolagem e o foco para o lugar certo. */
  const screenKey = topic ? `topico-${topic.id}` : `${areaId ?? "site"}-${route.view}`;
  const [focusMode, setFocusMode] = useState(false);
  const quiet = focusMode && topic !== null;

  // Última tela que não é um tópico. Ela continua montada, escondida, enquanto a pessoa estuda:
  // na volta, filtros, fases abertas e posição estão como ela deixou.
  const lastList = useRef<{ route: Route; hash: string } | null>(null);
  useEffect(() => {
    let current = hash;
    try {
      current = window.location.hash;
    } catch {
      // ambiente restrito: vale o hash interno
    }
    // Na hidratação a rota ainda é a do servidor, não a do endereço: essa não conta.
    if (!topicId && current === hash) lastList.current = { route, hash };
  }, [route, hash, topicId]);
  const list = topic ? (lastList.current?.route ?? null) : route;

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

  useEffect(() => {
    const area = site.areas.find((a) => a.area.id === areaId)?.area;
    const project = projectId ? site.projects.find((p) => p.id === projectId) : undefined;
    const detail = (topic?.title ?? project?.title)?.replace(/`/g, "");
    let screen: string[];
    if (route.view === "escolha" || route.view === "sobre") screen = [SITE_TITLES[route.view]];
    else if (route.view === "inicio") screen = [area?.label ?? ""];
    else screen = [area?.tabs[route.view].title ?? "", area?.short ?? ""];
    document.title = [detail, ...screen, APP_NAME].filter(Boolean).join(" · ");
  }, [route.view, areaId, topic, projectId, site]);

  // Rolagem e foco ao trocar de tela: navegação nova começa no título; Voltar devolve o lugar.
  const memory = useScrollMemory();
  const prevScreen = useRef(screenKey);
  const pendingPlace = useRef<Place | null>(null);
  const focusTitle = useCallback(() => {
    // A tela escondida atrás do tópico também tem título.
    const titles = mainRef.current?.querySelectorAll<HTMLElement>("[data-view-title]") ?? [];
    [...titles].find((t) => !t.closest("[hidden]"))?.focus({ preventScroll: true });
  }, []);
  const stopScroll = useRef(() => {});
  useLayoutEffect(() => {
    if (prevScreen.current === screenKey) return;
    prevScreen.current = screenKey;
    const place = memory.take();
    if (projectId) return;
    // A aula pode ainda estar chegando: nesse caso o lugar é devolvido em `onReady`.
    pendingPlace.current = topicId ? place : null;
    stopScroll.current();
    stopScroll.current = holdScroll(topicId ? 0 : (place?.y ?? 0));
    const { el } = place ?? {};
    if (!topicId && el?.isConnected && mainRef.current?.contains(el))
      el.focus({ preventScroll: true });
    else focusTitle();
  }, [screenKey, topicId, projectId, memory, focusTitle]);
  const restorePlace = useCallback(() => {
    const place = pendingPlace.current;
    pendingPlace.current = null;
    if (place) stopScroll.current = holdScroll(place.y);
  }, []);

  // Esc sai do modo foco, a menos que um diálogo ou um campo esteja usando a tecla.
  useEffect(() => {
    if (!quiet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]"))
        return;
      if (e.target instanceof Element && e.target.closest("input, textarea, [contenteditable]"))
        return;
      setFocusMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quiet]);

  // Detalhe aberto por navegação interna (lista → detalhe): fechar volta no histórico, para o
  // "Voltar" do navegador não reabrir o detalhe (auditoria #14). Link direto ou detalhe →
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

  /** Navegação que não nasce de um link (busca). */
  const visit = useCallback(
    (to: string) => {
      memory.visit(to);
      navigate(to);
    },
    [memory, navigate],
  );

  // Com a tela de escolha ou Sobre abertas não há área; o provider só precisa de um valor válido.
  const providerArea = areaId ?? DEFAULT_AREA;
  const renderList = (r: Route) => {
    switch (r.view) {
      case "inicio":
        return <HomeView />;
      case "roadmap":
        return <RoadmapView />;
      case "trilhas":
        return <TracksView />;
      case "projetos":
        return (
          <ProjectsView
            projectId={projectId}
            onCloseProject={() => closeDetail("#projeto-", areaHref(providerArea, "projetos"))}
          />
        );
      case "carreira":
        return <CareerView questionId={questionId} />;
      case "glossario":
        return <GlossaryView termId={termId} />;
      case "plano":
        return <PlanView />;
      case "sobre":
        return <AboutView />;
      default:
        return <ChoiceView />;
    }
  };

  // Do tópico, voltar é para a tela de onde a pessoa veio; em link direto, para o mapa da área.
  const origin: Route = lastList.current?.route ?? { view: "roadmap", area: providerArea };
  const originTitle =
    origin.view === "escolha" || origin.view === "sobre"
      ? SITE_TITLES[origin.view]
      : site.areas.find((a) => a.area.id === origin.area)?.area.tabs[origin.view].title;
  const originHref = formatRoute(origin);

  return (
    <AreaProvider area={providerArea}>
      <button
        type="button"
        className="skip-link"
        onClick={() => mainRef.current?.querySelector<HTMLElement>("[data-view-title]")?.focus()}
      >
        Pular para o conteúdo
      </button>
      <div
        className="mx-auto flex w-full max-w-[1440px] gap-6 px-[var(--gutter)]"
        style={quiet ? ({ "--bottom-nav-h": "0px" } as CSSProperties) : undefined}
      >
        {quiet ? null : (
          <aside className="no-print hidden py-4 lg:block">
            <Sidebar current={route.view} area={areaId} onData={() => setDataOpen(true)} />
          </aside>
        )}
        <div className="min-w-0 flex-1 pb-[calc(var(--bottom-nav-h)+32px)]">
          {quiet ? null : (
            <header className="no-print flex flex-wrap items-center gap-3 py-4">
              <a
                href="#inicio"
                className="icon-btn text-primary-text lg:hidden"
                aria-label={`${APP_NAME}: todos os roadmaps`}
              >
                <Icon name="signpost" size={22} />
              </a>
              <GlobalSearch site={site} area={areaId} onNavigate={visit} />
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
          )}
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
            {topic ? (
              <TopicPage
                key={topic.id}
                topic={topic}
                back={{
                  href: originHref,
                  label: originTitle ?? "Roadmap",
                  onBack: () => {
                    memory.goingBack(lastList.current?.hash ?? "", originHref);
                    closeDetail("#topico-", originHref);
                  },
                }}
                focusMode={focusMode}
                onFocusMode={setFocusMode}
                onReady={restorePlace}
              />
            ) : null}
            {list ? (
              <div
                key={`${"area" in list ? list.area : "site"}-${list.view}`}
                className="fade-in min-w-0"
                hidden={topic !== null}
              >
                <Activity mode={topic ? "hidden" : "visible"}>
                  <AreaProvider area={"area" in list ? list.area : providerArea}>
                    {renderList(list)}
                  </AreaProvider>
                </Activity>
              </div>
            ) : null}
          </main>
        </div>
      </div>
      {quiet ? null : <BottomNav current={route.view} area={areaId} />}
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
