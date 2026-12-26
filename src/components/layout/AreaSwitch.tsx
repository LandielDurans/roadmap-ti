"use client";
// Troca de roadmap mantendo a mesma tela (de #backend-plano para #ciber-plano): um botão com a área
// atual e, ao lado da página, a lista por família com filtro.
import { useId, useRef, useState } from "react";
import { useProgress, useSite } from "@/application/progress/ProgressProvider";
import { overallProgress, percent, recentAreas } from "@/application/progress/selectors";
import { areaHref, type ViewId } from "@/application/routing/hashRoute";
import { normalize } from "@/application/search/normalize";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { byFamily } from "@/domain/areas";
import type { AreaId } from "@/domain/ids";
import type { AreaIndex } from "@/domain/site-index";
import { viewToKeep } from "./nav";

interface SwitchProps {
  current: ViewId;
  /** null em Sobre. */
  area: AreaId | null;
}

const RECENT = 3;

export function AreaSwitch({
  current,
  area,
  className = "",
}: SwitchProps & { className?: string }) {
  const { areas } = useSite();
  const [open, setOpen] = useState(false);
  /** Depois de escolher, o foco vai para o título da tela nova, e não de volta ao botão. */
  const chose = useRef(false);
  const here = areas.find((a) => a.area.id === area)?.area;
  return (
    <div className={className}>
      <button
        type="button"
        className="switch-open"
        aria-haspopup="dialog"
        onClick={() => {
          chose.current = false;
          setOpen(true);
        }}
      >
        <Icon name={here?.icon ?? "signpost"} size={20} className="flex-none text-primary-text" />
        <span className="switch-now">
          <span className="switch-hint">Trocar de roadmap</span>
          <span className="switch-name">{here?.short ?? "Nenhum aberto"}</span>
        </span>
        <Icon name="switch" size={18} className="flex-none text-text-subtle" />
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Trocar de roadmap"
        variant="sheet"
        returnFocus={() =>
          chose.current ? document.querySelector<HTMLElement>("[data-view-title]") : null
        }
      >
        <AreaPicker
          current={current}
          area={area}
          onChoose={() => {
            chose.current = true;
            setOpen(false);
          }}
        />
      </Dialog>
    </div>
  );
}

function AreaPicker({ current, area, onChoose }: SwitchProps & { onChoose: () => void }) {
  const { areas } = useSite();
  const { app } = useProgress();
  const [query, setQuery] = useState("");
  const id = useId();
  const list = useRef<HTMLElement>(null);
  const words = normalize(query).split(" ").filter(Boolean);
  const families = byFamily(areas)
    .map((f) => ({
      ...f,
      areas: f.areas.filter(({ area: a }) => {
        const text = normalize(`${a.label} ${a.short} ${a.destination} ${f.label}`);
        return words.every((w) => text.includes(w));
      }),
    }))
    .filter((f) => f.areas.length > 0);
  const found = families.reduce((n, f) => n + f.areas.length, 0);
  const recent = words.length > 0 ? [] : recentAreas(areas, app, RECENT + 1);
  const row = (a: AreaIndex) => (
    <AreaRow
      key={a.area.id}
      content={a}
      href={areaHref(a.area.id, viewToKeep(current))}
      here={a.area.id === area}
      onChoose={onChoose}
    />
  );
  const groups = [
    {
      id: "recentes",
      label: "Recentes",
      areas: recent.filter((a) => a.area.id !== area).slice(0, RECENT),
    },
    ...families,
  ].filter((g) => g.areas.length > 0);
  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <label htmlFor={`${id}-filtro`} className="text-sm font-semibold">
          Filtrar por nome ou assunto
        </label>
        <input
          id={`${id}-filtro`}
          type="search"
          className="input"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Enter no filtro abre o primeiro da lista.
            if (e.key === "Enter" && words.length > 0) {
              e.preventDefault();
              list.current?.querySelector<HTMLElement>("a")?.click();
            }
          }}
        />
        <p className="sr-only" aria-live="polite">
          {words.length > 0 ? `${found} ${found === 1 ? "roadmap" : "roadmaps"}` : ""}
        </p>
      </div>
      {found === 0 ? <p className="text-text-muted">Nenhum roadmap com esse nome.</p> : null}
      <nav ref={list} aria-label="Trocar de roadmap" className="grid gap-5">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`${id}-${g.id}`} className="grid gap-2">
            <h3 id={`${id}-${g.id}`} className="label-mono">
              {g.label}
            </h3>
            <ul className="grid gap-1.5">{g.areas.map(row)}</ul>
          </section>
        ))}
      </nav>
    </div>
  );
}

function AreaRow({
  content,
  href,
  here,
  onChoose,
}: {
  content: AreaIndex;
  href: string;
  here: boolean;
  onChoose: () => void;
}) {
  const { app } = useProgress();
  const { area } = content;
  const done = percent(overallProgress(content, app).completion);
  return (
    <li>
      <a
        href={href}
        data-area={area.id}
        className="switch-row"
        aria-current={here ? "true" : undefined}
        onClick={onChoose}
      >
        <Icon name={area.icon} size={20} className="flex-none text-primary-text" />
        <span className="min-w-0 flex-1">{area.short}</span>
        {done > 0 ? <span className="switch-done">{done}%</span> : null}
        {here ? <Icon name="check" size={18} className="flex-none text-primary-text" /> : null}
      </a>
    </li>
  );
}
