"use client";
import { useState } from "react";
import { useSite } from "@/application/progress/ProgressProvider";
import { areaHref, familyHref, type ViewId } from "@/application/routing/hashRoute";
import { splitTabLabel } from "@/components/area/identity";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { APP_NAME } from "@/content/meta";
import { byFamily } from "@/domain/areas";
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
}: {
  href: string;
  icon: string;
  label: string;
  short: string;
  active: boolean;
}) {
  return (
    <li>
      <a
        href={href}
        className="side-tab"
        aria-label={label}
        aria-current={active ? "page" : undefined}
      >
        <span className="side-icon">
          <Icon name={icon} size={20} />
        </span>
        <SideLabel label={label} short={short} />
      </a>
    </li>
  );
}

/** Navegação lateral (≥ 1024px): as abas da área; fora de uma, as famílias de roadmaps. */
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
      {active ? (
        <AreaSwitch current={current} area={active.id} className="hidden xl:block" />
      ) : null}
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
            {byFamily(areas).map((f) => (
              <SideLink
                key={f.id}
                href={familyHref(f.id)}
                icon={f.icon}
                label={f.label}
                short={f.short}
                active={false}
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
            aria-label="Backup: exportar e importar"
            onClick={onData}
          >
            <span className="side-icon">
              <Icon name="data" size={20} />
            </span>
            <SideLabel label="Backup (exportar e importar)" short="Backup" />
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
}: {
  href: string;
  icon: string;
  label: string;
  active: boolean;
}) {
  return (
    <a href={href} aria-current={active ? "page" : undefined}>
      <Icon name={icon} size={22} />
      <span>{label}</span>
    </a>
  );
}

function BottomButton({
  icon,
  label,
  ...button
}: { icon: string; label: string } & React.ComponentProps<"button">) {
  return (
    <button type="button" {...button}>
      <Icon name={icon} size={22} />
      <span>{label}</span>
    </button>
  );
}

/**
 * Navegação inferior (< 1024px): 4 telas da área e "Mais". Fora de uma área, quatro itens do site, que
 * não mudam com o número de roadmaps.
 */
export function BottomNav({
  current,
  area,
  onSearch,
  onData,
}: NavProps & { onSearch: () => void; onData: () => void }) {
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
        {active ? (
          <>
            {BOTTOM_VIEWS.map((v) => (
              <BottomLink
                key={v}
                href={areaHref(active.id, v)}
                icon={active.tabs[v].icon}
                label={active.tabs[v].short}
                active={current === v}
              />
            ))}
            <BottomButton
              icon="more"
              label="Mais"
              aria-haspopup="dialog"
              aria-current={inMore ? "page" : undefined}
              onClick={() => setMore(true)}
            />
          </>
        ) : (
          <>
            <BottomLink
              href="#inicio"
              icon="signpost"
              label="Roadmaps"
              active={current === "escolha"}
            />
            <BottomButton icon="search" label="Buscar" onClick={onSearch} />
            <BottomButton icon="data" label="Backup" aria-haspopup="dialog" onClick={onData} />
            <BottomLink href="#sobre" icon="info" label="Sobre" active={current === "sobre"} />
          </>
        )}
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
