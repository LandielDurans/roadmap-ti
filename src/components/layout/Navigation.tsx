"use client";
import { useState } from "react";
import { useSite } from "@/application/progress/ProgressProvider";
import { areaHref, type ViewId } from "@/application/routing/hashRoute";
import { compactLabel, splitTabLabel } from "@/components/area/identity";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { APP_NAME } from "@/content/meta";
import { AREA_VIEW_IDS } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { AreaSwitch } from "./AreaSwitch";
import { BOTTOM_VIEWS, MORE_VIEWS, SITE_TITLES } from "./nav";

interface NavProps {
  current: ViewId;
  /** null na escolha de roadmap e em Sobre. */
  area: AreaId | null;
}

function SideLabel({ label, short }: { label: string; short: string }) {
  const { name, hint } = splitTabLabel(label);
  return (
    <>
      <span className="side-short">{short}</span>
      <span className="side-full">
        <span className="side-name">{name}</span>
        {hint ? <span className="side-hint">{hint}</span> : null}
      </span>
    </>
  );
}

function SideLink({
  href,
  icon,
  label,
  short,
  active,
  theme,
}: {
  href: string;
  icon: string;
  label: string;
  short: string;
  active: boolean;
  /** Área cujas cores o ícone usa (lista de roadmaps). */
  theme?: AreaId;
}) {
  return (
    <li data-area={theme}>
      <a
        href={href}
        className="side-tab"
        aria-label={label}
        aria-current={active ? "page" : undefined}
      >
        <span className={`side-icon ${theme ? "text-primary-text" : ""}`}>
          <Icon name={icon} size={20} />
        </span>
        <SideLabel label={label} short={short} />
      </a>
    </li>
  );
}

/** Navegação lateral (≥ 1024px): as abas da área, com rótulo sempre visível. */
export function Sidebar({ current, area, onData }: NavProps & { onData: () => void }) {
  const { areas } = useSite();
  const active = areas.find((a) => a.area.id === area)?.area;
  return (
    <div className="sidebar">
      <a
        href="#inicio"
        className="side-tab flex-none"
        aria-label={`${APP_NAME}: todos os roadmaps`}
        aria-current={current === "escolha" ? "page" : undefined}
      >
        <span className="side-icon">
          <Icon name="signpost" size={22} />
        </span>
        <span className="side-short">Roadmaps</span>
        <span className="side-full">
          <span className="block font-bold">{APP_NAME}</span>
          <span className="side-hint">todos os roadmaps</span>
        </span>
      </a>
      {active ? <AreaSwitch current={current} area={area} className="hidden xl:block" /> : null}
      <nav aria-label="Navegação principal" className="border-t border-line pt-2.5">
        {active ? (
          <ul className="side-list is-area">
            {AREA_VIEW_IDS.map((v) => (
              <SideLink
                key={v}
                href={areaHref(active.id, v)}
                icon={active.tabs[v].icon}
                label={active.tabs[v].label}
                short={active.tabs[v].short}
                active={current === v}
              />
            ))}
          </ul>
        ) : (
          <ul className="side-list">
            {areas.map(({ area: a }) => (
              <SideLink
                key={a.id}
                href={areaHref(a.id)}
                icon={a.icon}
                label={a.short}
                short={a.short}
                active={false}
                theme={a.id}
              />
            ))}
          </ul>
        )}
      </nav>
      <ul className="side-list border-t border-line pt-2.5">
        <SideLink
          href="#sobre"
          icon="info"
          label={SITE_TITLES.sobre}
          short="Sobre"
          active={current === "sobre"}
        />
        <li>
          <button
            type="button"
            className="side-tab"
            aria-label="Dados: exportar e importar"
            onClick={onData}
          >
            <span className="side-icon">
              <Icon name="data" size={20} />
            </span>
            <SideLabel label="Dados (exportar e importar)" short="Dados" />
          </button>
        </li>
      </ul>
    </div>
  );
}

function BottomLink({
  href,
  icon,
  label,
  active,
  area,
}: {
  href: string;
  icon: string;
  label: string;
  active: boolean;
  /** Na escolha de roadmap: nome completo e cores da área. */
  area?: { id: AreaId; short: string };
}) {
  return (
    <a
      href={href}
      data-area={area?.id}
      aria-label={area?.short}
      aria-current={active ? "page" : undefined}
    >
      <Icon name={icon} size={22} className={area ? "text-primary-text" : undefined} />
      <span>{label}</span>
    </a>
  );
}

/**
 * Navegação inferior (< 1024px): 4 telas da área e "Mais". Fora de uma área, os roadmaps ocupam
 * as colunas todas: ali "Mais" só levaria a Sobre, que tem link na própria tela de escolha.
 */
export function BottomNav({ current, area }: NavProps) {
  const { areas } = useSite();
  const [more, setMore] = useState(false);
  const active = areas.find((a) => a.area.id === area)?.area;
  const inMore = (MORE_VIEWS as readonly string[]).includes(current);
  const items = [
    ...(active
      ? MORE_VIEWS.map((v) => ({
          href: areaHref(active.id, v),
          icon: active.tabs[v].icon,
          label: active.tabs[v].label,
          view: v as ViewId,
        }))
      : []),
    { href: "#inicio", icon: "signpost", label: "Todos os roadmaps", view: "escolha" as ViewId },
    { href: "#sobre", icon: "info", label: SITE_TITLES.sobre, view: "sobre" as ViewId },
  ];
  return (
    <>
      <nav aria-label="Navegação principal" className="bottom-nav glass lg:hidden no-print">
        {active
          ? BOTTOM_VIEWS.map((v) => (
              <BottomLink
                key={v}
                href={areaHref(active.id, v)}
                icon={active.tabs[v].icon}
                label={active.tabs[v].short}
                active={current === v}
              />
            ))
          : areas.map(({ area: a }) => (
              <BottomLink
                key={a.id}
                href={areaHref(a.id)}
                icon={a.icon}
                label={compactLabel(a)}
                active={false}
                area={a}
              />
            ))}
        {active ? (
          <button
            type="button"
            aria-haspopup="dialog"
            aria-current={inMore ? "page" : undefined}
            onClick={() => setMore(true)}
          >
            <Icon name="more" size={22} />
            <span>Mais</span>
          </button>
        ) : null}
      </nav>
      <Dialog open={more} onClose={() => setMore(false)} title="Mais seções">
        <ul className="grid gap-2">
          {items.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="card-flat card-link flex min-h-14 items-center gap-3"
                aria-current={current === item.view ? "page" : undefined}
                onClick={() => setMore(false)}
              >
                <Icon name={item.icon} size={22} className="text-primary-text" />
                <span className="font-semibold">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </Dialog>
    </>
  );
}
