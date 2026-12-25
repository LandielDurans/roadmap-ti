"use client";
// Busca global como combobox ARIA (setas, Enter, Esc). Até 20 resultados de todos os roadmaps,
// com a área no rótulo e a área ativa primeiro.
import { useId, useMemo, useRef, useState } from "react";
import { normalize } from "@/application/search/normalize";
import { Icon } from "@/components/ui/icons";
import type { SiteContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { createSiteSearch } from "./siteSearch";

export function GlobalSearch({
  site,
  area,
  onNavigate,
}: {
  site: SiteContent;
  /** Área ativa: os resultados dela vêm primeiro. */
  area: AreaId | null;
  onNavigate: (href: string) => void;
}) {
  const searchSite = useMemo(() => createSiteSearch(site), [site]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchSite(query, area), [searchSite, query, area]);
  const show = open && normalize(query).length >= 2;

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    onNavigate(href);
  };

  return (
    <div className="relative min-w-0 flex-1 lg:max-w-md">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Buscar tópicos, termos, projetos e perguntas
      </label>
      <input
        ref={inputRef}
        id={`${listId}-input`}
        type="search"
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={show && results[active] ? `${listId}-opt-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder="Buscar em tudo"
        className="input rounded-pill pr-11 pl-4"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => (results.length ? (a + 1) % results.length : 0));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
          } else if (e.key === "Enter") {
            const r = results[active];
            if (show && r) {
              e.preventDefault();
              go(r.href);
            }
          } else if (e.key === "Escape") {
            if (show) {
              e.preventDefault();
              setOpen(false);
            } else setQuery("");
          }
        }}
      />
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-text-subtle">
        <Icon name="search" size={18} />
      </span>
      <div className="search-pop" hidden={!show}>
        <div id={listId} role="listbox" aria-label="Resultados da busca">
          {results.map((r, i) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: teclado tratado no combobox (aria-activedescendant)
            <div
              key={`${r.kind}-${r.id}`}
              id={`${listId}-opt-${i}`}
              role="option"
              tabIndex={-1}
              aria-selected={i === active}
              className="search-option"
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r.href)}
            >
              <span className="min-w-0 truncate" title={r.title}>
                {r.title}
              </span>
              <span className="label-mono flex-none">{r.hint}</span>
            </div>
          ))}
        </div>
        {results.length === 0 ? (
          <p className="px-3 py-3 text-sm text-text-muted">
            Nada encontrado. Tente outro termo (a busca ignora acentos).
          </p>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {show ? `${results.length} resultado(s)` : ""}
      </p>
    </div>
  );
}
