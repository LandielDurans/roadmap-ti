"use client";
// Busca global como combobox ARIA (setas, Enter, Esc). Até 20 resultados de todos os roadmaps,
// com área e família no rótulo e a área ativa primeiro.
import { type RefObject, useId, useMemo, useState } from "react";
import { normalize } from "@/application/search/normalize";
import { readyTexts } from "@/application/search/searchPack";
import { useSearchTexts } from "@/application/search/useSearchTexts";
import { Icon } from "@/components/ui/icons";
import type { AreaId } from "@/domain/ids";
import type { SiteIndex } from "@/domain/site-index";
import { createSiteSearch, type SiteSearchResult } from "./siteSearch";

/** Até aqui o aviso diz o nome de cada roadmap; acima, só quantos são. */
const NAMED_MAX = 3;
const keyOf = (r: SiteSearchResult) => `${r.kind}-${r.id}`;

export function GlobalSearch({
  site,
  area,
  inputRef,
  onNavigate,
}: {
  site: SiteIndex;
  /** Área ativa: os resultados dela vêm primeiro. */
  area: AreaId | null;
  /** Para o "Buscar" da barra inferior trazer o cursor para cá. */
  inputRef?: RefObject<HTMLInputElement | null>;
  onNavigate: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  /** Item destacado pelas setas ou pelo ponteiro. Pelo id: a lista cresce quando um texto chega. */
  const [picked, setPicked] = useState<string | null>(null);
  const listId = useId();
  const searchSite = useMemo(() => createSiteSearch(site), [site]);
  const texts = useSearchTexts(site, query !== "");
  // biome-ignore lint/correctness/useExhaustiveDependencies: `missing` muda quando chega o texto de uma área
  const results = useMemo(
    () => searchSite(query, area, readyTexts),
    [searchSite, query, area, texts.missing],
  );
  const active = Math.max(
    0,
    results.findIndex((r) => keyOf(r) === picked),
  );
  const move = (step: 1 | -1) => {
    const at = (active + step + results.length) % results.length;
    const next = results[at];
    if (!next) return;
    setPicked(keyOf(next));
    document.getElementById(`${listId}-opt-${at}`)?.scrollIntoView({ block: "nearest" });
  };
  const shortOf = (id: AreaId) => site.areas.find((a) => a.area.id === id)?.area.short;
  const show = open && normalize(query).length >= 2;

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    onNavigate(href);
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: o React ainda avisa que não conhece <search> no jsdom
    <div
      role="search"
      className="relative min-w-0 flex-1 lg:max-w-md"
      onBlur={(e) => {
        // Tab do campo para o botão da própria lista não a fecha.
        if (!e.currentTarget.contains(e.relatedTarget)) setTimeout(() => setOpen(false), 150);
      }}
    >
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
          setPicked(null);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            move(1);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            move(-1);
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
              key={keyOf(r)}
              id={`${listId}-opt-${i}`}
              role="option"
              tabIndex={-1}
              aria-selected={i === active}
              className="search-option"
              onMouseDown={(e) => e.preventDefault()}
              // Só quando o ponteiro anda: a rolagem das setas também põe outro item debaixo dele.
              onMouseMove={(e) => {
                if (e.nativeEvent.movementX !== 0 || e.nativeEvent.movementY !== 0)
                  setPicked(keyOf(r));
              }}
              onClick={() => go(r.href)}
            >
              <span className="min-w-0 truncate" title={r.title}>
                {r.title}
              </span>
              <span className="label-mono flex-none">{r.hint}</span>
            </div>
          ))}
        </div>
        {texts.waiting.length > 0 ? (
          <p className="px-3 py-3 text-sm text-text-muted">Procurando também no texto…</p>
        ) : results.length === 0 ? (
          <p className="px-3 py-3 text-sm text-text-muted">
            Nada encontrado. Tente outro termo (a busca ignora acentos).
          </p>
        ) : null}
        {texts.failed.length > 0 ? (
          <div className="grid justify-items-start gap-2 px-3 py-3 text-sm text-text-muted">
            <p>
              Busca só por título em{" "}
              {texts.failed.length > NAMED_MAX
                ? `${texts.failed.length} roadmaps`
                : texts.failed.map(shortOf).join(", ")}
              . O texto não chegou.
            </p>
            <button
              type="button"
              className="btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                // O botão some ao repetir: o cursor volta ao campo.
                document.getElementById(`${listId}-input`)?.focus();
                texts.retry();
              }}
            >
              Tentar de novo
            </button>
          </div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {show ? `${results.length} resultado(s)` : ""}
      </p>
    </div>
  );
}
