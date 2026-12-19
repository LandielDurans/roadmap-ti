"use client";
import { useEffect, useId, useMemo, useState } from "react";
import { useContent } from "@/application/progress/ProgressProvider";
import { normalize } from "@/application/search/normalize";
import { EmptyState } from "@/components/ui/Controls";
import { plain, RichText } from "@/components/ui/RichText";
import { useIndexes } from "@/components/useIndexes";
import { ViewHeader } from "./shared";

function letterOf(term: string): string {
  const l = normalize(term).charAt(0).toUpperCase();
  return /[A-Z]/.test(l) ? l : "#";
}

export function GlossaryView({ termId }: { termId?: string }) {
  const content = useContent();
  const ix = useIndexes();
  const id = useId();
  const [query, setQuery] = useState("");
  const termById = useMemo(() => new Map(content.glossary.map((g) => [g.id, g])), [content]);

  useEffect(() => {
    if (!termId) return;
    setQuery("");
    const t = setTimeout(() => {
      const el = document.getElementById(`termo-${termId}`);
      el?.scrollIntoView({ block: "center" });
      el?.focus();
    }, 50);
    return () => clearTimeout(t);
  }, [termId]);

  const q = normalize(query);
  const terms = content.glossary.filter(
    (g) =>
      !q ||
      normalize(g.term).includes(q) ||
      normalize(g.expansion ?? "").includes(q) ||
      normalize(g.definition).includes(q),
  );
  const letters = [...new Set(content.glossary.map((g) => letterOf(g.term)))].sort();
  const byLetter = new Map<string, typeof terms>();
  for (const g of terms) {
    const l = letterOf(g.term);
    byLetter.set(l, [...(byLetter.get(l) ?? []), g]);
  }

  return (
    <div>
      <ViewHeader title="Glossário" eyebrow={`${content.glossary.length} termos`}>
        Siglas e conceitos que aparecem no roadmap, cada um ligado aos tópicos onde é estudado.
      </ViewHeader>
      <div className="card mb-6 grid gap-4">
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-q`} className="label-mono">
            Buscar termo
          </label>
          <input
            id={`${id}-q`}
            type="search"
            className="input"
            placeholder="ex.: DMA, impedancia"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <nav aria-label="Índice alfabético">
          <ul className="flex flex-wrap gap-1">
            {letters.map((l) => (
              <li key={l}>
                <button
                  type="button"
                  className="grid size-11 cursor-pointer place-items-center rounded-lg border border-line bg-transparent font-mono text-text hover:bg-surface-3 disabled:cursor-default disabled:opacity-40"
                  disabled={!byLetter.has(l)}
                  onClick={() =>
                    document.getElementById(`${id}-letra-${l}`)?.scrollIntoView({ block: "start" })
                  }
                  aria-label={`Ir para a letra ${l}`}
                >
                  {l}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-sm text-text-muted" aria-live="polite">
          {terms.length} termo(s)
        </p>
      </div>

      {terms.length === 0 ? (
        <EmptyState title="Nenhum termo encontrado">
          A busca ignora acentos e maiúsculas.
        </EmptyState>
      ) : (
        <div className="grid gap-8">
          {[...byLetter.entries()].map(([letter, items]) => (
            <section key={letter} aria-labelledby={`${id}-letra-${letter}`} className="grid gap-3">
              <h2
                id={`${id}-letra-${letter}`}
                className="scroll-mt-24 font-mono text-2xl text-primary-text"
              >
                {letter}
              </h2>
              <dl className="grid gap-3 md:grid-cols-2">
                {items.map((g) => (
                  <div
                    key={g.id}
                    id={`termo-${g.id}`}
                    tabIndex={-1}
                    className={`card-flat grid content-start gap-2 scroll-mt-24 outline-none ${termId === g.id ? "ring-2 ring-primary" : ""}`}
                  >
                    <dt className="text-lg font-bold">
                      {g.term}
                      {g.expansion ? (
                        <span className="block text-sm font-normal text-text-subtle">
                          {g.expansion}
                        </span>
                      ) : null}
                    </dt>
                    <dd className="grid gap-2 text-text-muted">
                      <p>
                        <RichText text={g.definition} />
                      </p>
                      <p className="flex flex-wrap gap-2 text-sm">
                        {g.topicIds.map((tid) => (
                          <a
                            key={tid}
                            href={`#topico-${tid}`}
                            className="chip min-h-11 whitespace-normal px-3 text-text no-underline hover:border-primary"
                          >
                            {plain(ix.topic.get(tid)?.title ?? tid)}
                          </a>
                        ))}
                      </p>
                      {g.seeAlso.length ? (
                        <p className="text-sm">
                          Veja também:{" "}
                          {g.seeAlso.map((sid, i) => (
                            <span key={sid}>
                              {i > 0 ? ", " : ""}
                              <a href={`#termo-${sid}`} className="inline-block py-2">
                                {termById.get(sid)?.term ?? sid}
                              </a>
                            </span>
                          ))}
                        </p>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
