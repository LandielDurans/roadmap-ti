"use client";
import { useState } from "react";
import type { ViewId } from "@/application/routing/hashRoute";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { BOTTOM_VIEWS, MORE_VIEWS, NAV_ITEMS } from "./nav";

/** Sidebar de ícones (≥ 1024px). Rótulo como tooltip e aria-label. */
export function Sidebar({ current, onData }: { current: ViewId; onData: () => void }) {
  return (
    <nav aria-label="Navegação principal" className="sidebar">
      <a
        href="#inicio"
        className="mb-2 grid size-11 place-items-center rounded-full"
        style={{ background: "var(--gradient-brand)" }}
        aria-label="Roadmap TI, início"
      >
        <Icon name="microchip" size={22} className="text-white" />
      </a>
      <ul className="flex flex-col items-center gap-1.5">
        {NAV_ITEMS.map((item) => (
          <li key={item.view} className="nav-wrap">
            <a
              href={`#${item.view}`}
              className="nav-item"
              aria-label={item.label}
              aria-current={current === item.view ? "page" : undefined}
            >
              <Icon name={item.icon} size={22} />
            </a>
            <span className="nav-tip" aria-hidden="true">
              {item.label}
            </span>
          </li>
        ))}
      </ul>
      <div className="nav-wrap mt-auto">
        <button
          type="button"
          className="nav-item"
          aria-label="Dados: exportar e importar"
          onClick={onData}
        >
          <Icon name="data" size={22} />
        </button>
        <span className="nav-tip" aria-hidden="true">
          Dados
        </span>
      </div>
    </nav>
  );
}

/** Navegação inferior (< 1024px): 4 views + "Mais". */
export function BottomNav({ current }: { current: ViewId }) {
  const [more, setMore] = useState(false);
  const inMore = MORE_VIEWS.includes(current);
  return (
    <>
      <nav aria-label="Navegação principal" className="bottom-nav glass lg:hidden no-print">
        {BOTTOM_VIEWS.map((v) => {
          const item = NAV_ITEMS.find((n) => n.view === v);
          if (!item) return null;
          return (
            <a key={v} href={`#${v}`} aria-current={current === v ? "page" : undefined}>
              <Icon name={item.icon} size={22} />
              <span>{item.short}</span>
            </a>
          );
        })}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-current={inMore ? "page" : undefined}
          onClick={() => setMore(true)}
        >
          <Icon name="more" size={22} />
          <span>Mais</span>
        </button>
      </nav>
      <Dialog open={more} onClose={() => setMore(false)} title="Mais seções">
        <ul className="grid gap-2">
          {MORE_VIEWS.map((v) => {
            const item = NAV_ITEMS.find((n) => n.view === v);
            if (!item) return null;
            return (
              <li key={v}>
                <a
                  href={`#${v}`}
                  className="card-flat card-link flex min-h-14 items-center gap-3"
                  aria-current={current === v ? "page" : undefined}
                  onClick={() => setMore(false)}
                >
                  <Icon name={item.icon} size={22} className="text-primary-text" />
                  <span className="font-semibold">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </Dialog>
    </>
  );
}
