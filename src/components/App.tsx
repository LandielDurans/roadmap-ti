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
import { ProgressProvider, useProgress, useSite } from "@/application/progress/ProgressProvider";
import { lastActiveTopic } from "@/application/progress/selectors";
import {
  areaHref,
  familyHref,
  formatRoute,
  type Route,
  routeLookup,
} from "@/application/routing/hashRoute";
import { useHashRoute } from "@/application/routing/useHashRoute";
import { AreaGate } from "@/components/area/AreaGate";
import type { OpenArea, Screens } from "@/components/area/openArea";
import { preloadAddress, preloadOnIntent, preloadWhenIdle } from "@/components/area/preload";
import { AreaSwitch } from "@/components/layout/AreaSwitch";
import { DataPanel } from "@/components/layout/DataPanel";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { BottomNav, Sidebar } from "@/components/layout/Navigation";
import { LoadNotices } from "@/components/layout/Notices";
import { SITE_TITLES } from "@/components/layout/nav";
import {
  holdScroll,
  linkAgain,
  type Place,
  useScrollMemory,
} from "@/components/lesson/useScrollMemory";
import { Banner } from "@/components/ui/Controls";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { Toaster } from "@/components/ui/Toaster";
import { AboutView } from "@/components/views/AboutView";
import { ChoiceView } from "@/components/views/ChoiceView";
import { FiltersProvider } from "@/components/views/shared";
import { APP_NAME } from "@/content/meta";
import type { AreaViewId } from "@/domain/content";
import { DEFAULT_AREA } from "@/domain/ids";
import { type PackedSiteIndex, unpackSiteIndex } from "@/domain/site-index";

function Shell() {
  const site = useSite();
  const { persistence, app, hydrated } = useProgress();
  const [dataOpen, setDataOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const lookup = useMemo(() => routeLookup(site), [site]);
  const { route, hash, navigate } = useHashRoute(lookup);
  const areaId = "area" in route ? route.area : null;
  const topicId = "topicId" in route ? route.topicId : undefined;
  const projectId = "projectId" in route ? route.projectId : undefined;
  const termId = "termId" in route ? route.termId : undefined;
  const questionId = "questionId" in route ? route.questionId : undefined;
  const family = "family" in route ? route.family : undefined;
  const topic = useMemo(
    () => (topicId ? (site.topics.find((t) => t.id === topicId) ?? null) : null),
    [site, topicId],
  );
  /** Muda ao trocar de tela, de área, de família ou de tópico: leva a rolagem e o foco ao lugar certo. */
  const screenKey = topic
    ? `topico-${topic.id}`
    : [areaId ?? "site", route.view, family].filter(Boolean).join("-");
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
  const listArea =
    list && "area" in list ? site.areas.find((a) => a.area.id === list.area)?.area : undefined;

  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);
  useEffect(() => preloadOnIntent(lookup), [lookup]);
  // Quem volta costuma continuar de onde parou.
  const continueArea = useMemo(() => {
    const last = hydrated ? lastActiveTopic(site, app) : null;
    return last && lookup.topic(last.id);
  }, [hydrated, app, site, lookup]);
  useEffect(() => {
    if (continueArea && !areaId) return preloadWhenIdle(continueArea);
  }, [continueArea, areaId]);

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
    const section = family && !place ? document.getElementById(familyHref(family).slice(1)) : null;
    if (section) {
      section.scrollIntoView({ block: "start" });
      section.querySelector<HTMLElement>("[data-family-title]")?.focus({ preventScroll: true });
      return;
    }
    stopScroll.current = holdScroll(topicId ? 0 : (place?.y ?? 0));
    const link = topicId ? null : linkAgain(mainRef.current, place?.el ?? null);
    if (link) link.focus({ preventScroll: true });
    else focusTitle();
  }, [screenKey, topicId, projectId, family, memory, focusTitle]);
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

  // Na escolha e no Sobre não há área, e nada do que usa este valor está na tela.
  const currentArea = areaId ?? DEFAULT_AREA;
  const renderView = (screens: Screens, view: AreaViewId) => {
    switch (view) {
      case "inicio":
        return <screens.HomeView />;
      case "roadmap":
        return <screens.RoadmapView />;
      case "trilhas":
        return <screens.TracksView />;
      case "projetos":
        return (
          <screens.ProjectsView
            projectId={projectId}
            onCloseProject={() => closeDetail("#projeto-", areaHref(currentArea, "projetos"))}
          />
        );
      case "carreira":
        return <screens.CareerView questionId={questionId} />;
      case "glossario":
        return <screens.GlossaryView termId={termId} />;
      case "plano":
        return <screens.PlanView />;
    }
  };

  const titleOf = (r: Route): string | undefined => {
    if (r.view === "escolha" || r.view === "sobre") return SITE_TITLES[r.view];
    return site.areas.find((a) => a.area.id === r.area)?.area.tabs[r.view].title;
  };
  // Do tópico, voltar é para a tela de onde a pessoa veio; em link direto, para o mapa da área.
  const origin: Route = lastList.current?.route ?? { view: "roadmap", area: currentArea };
  const originHref = formatRoute(origin);
  const renderTopic = ({ content, screens }: OpenArea, id: string) => {
    const full = content.topics.find((t) => t.id === id);
    if (!full) throw new Error(`tópico do índice sem conteúdo: ${id}`);
    return (
      <screens.TopicPage
        topic={full}
        back={{
          href: originHref,
          label: titleOf(origin) ?? "Roadmap",
          onBack: () => {
            memory.goingBack(lastList.current?.hash ?? "", originHref);
            closeDetail("#topico-", originHref);
          },
        }}
        focusMode={focusMode}
        onFocusMode={setFocusMode}
        onReady={restorePlace}
      />
    );
  };

  return (
    <>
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
              <GlobalSearch site={site} area={areaId} inputRef={searchRef} onNavigate={visit} />
              <button
                type="button"
                className="btn flex-none max-sm:w-11 max-sm:px-0"
                onClick={() => setDataOpen(true)}
                aria-label="Backup: exportar e importar"
              >
                <Icon name="data" size={18} />
                <span className="max-sm:hidden">Backup</span>
              </button>
              {areaId ? (
                <AreaSwitch
                  current={route.view}
                  area={areaId}
                  className="max-sm:basis-full xl:hidden"
                />
              ) : null}
            </header>
          )}
          <main ref={mainRef} id="conteudo" className="grid gap-6">
            {persistence === "memoria" ? (
              <Banner kind="aviso">
                Seu progresso não será salvo neste ambiente: o navegador bloqueou o armazenamento
                local (comum quando a página está embutida em outra). Tudo funciona, mas exporte o
                JSON em Backup antes de sair.
              </Banner>
            ) : null}
            {persistence === "erro" ? (
              <Banner kind="erro">
                Não foi possível salvar a última alteração (armazenamento cheio ou bloqueado).
                Exporte o JSON em Backup para não perder o progresso.
              </Banner>
            ) : null}
            <LoadNotices />
            {topic ? (
              <AreaGate key={topic.id} area={currentArea} title={topic.title}>
                {(open) => renderTopic(open, topic.id)}
              </AreaGate>
            ) : null}
            {list ? (
              <div
                key={`${"area" in list ? list.area : "site"}-${list.view}`}
                className="fade-in min-w-0"
                hidden={topic !== null}
              >
                <Activity mode={topic ? "hidden" : "visible"}>
                  {"area" in list ? (
                    <AreaGate
                      area={list.area}
                      title={(list.view === "inicio" ? listArea?.headline : titleOf(list)) ?? ""}
                    >
                      {({ screens }) => renderView(screens, list.view)}
                    </AreaGate>
                  ) : list.view === "sobre" ? (
                    <AboutView />
                  ) : (
                    <ChoiceView />
                  )}
                </Activity>
              </div>
            ) : null}
          </main>
        </div>
      </div>
      {quiet ? null : (
        <BottomNav
          current={route.view}
          area={areaId}
          onData={() => setDataOpen(true)}
          onSearch={() => {
            window.scrollTo({ top: 0 });
            searchRef.current?.focus();
          }}
        />
      )}
      <Dialog
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        title="Backup: exportar e importar"
      >
        <DataPanel />
      </Dialog>
    </>
  );
}

export function App({ index }: { index: PackedSiteIndex }) {
  const [site] = useState(() => {
    const unpacked = unpackSiteIndex(index);
    preloadAddress(unpacked);
    return unpacked;
  });
  return (
    <ProgressProvider content={site}>
      <Toaster>
        <FiltersProvider>
          <Shell />
        </FiltersProvider>
      </Toaster>
    </ProgressProvider>
  );
}
