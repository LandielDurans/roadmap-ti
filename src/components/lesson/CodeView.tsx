"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { RichText } from "@/components/ui/RichText";
import type { CodeBlock, CodeLang } from "@/domain/lesson";
import { highlight } from "./highlight";
import { useWidth } from "./hooks";

export const LANG_LABEL: Record<CodeLang, string> = {
  java: "Java",
  python: "Python",
  js: "JavaScript",
  ts: "TypeScript",
  c: "C",
  html: "HTML",
  css: "CSS",
  sql: "SQL",
  bash: "Terminal",
  yaml: "YAML",
  json: "JSON",
  http: "HTTP",
  texto: "Texto",
};

/** Só o código, com realce e uma linha por elemento. */
export function CodeLines({ code, lang }: { code: string; lang: CodeLang }) {
  return (
    <pre className="cv-plain">
      <code>
        {highlight(code, lang).map((line, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: linhas estáticas de um código imutável
          <span key={i} className="cv-line">
            <Tokens line={line} />
          </span>
        ))}
      </code>
    </pre>
  );
}

function Tokens({ line }: { line: ReturnType<typeof highlight>[number] }) {
  if (line.length === 0) return "\n";
  return (
    <>
      {line.map((t, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: trechos estáticos de uma linha imutável
        <span key={i} data-t={t.kind || undefined}>
          {t.text}
        </span>
      ))}
      {"\n"}
    </>
  );
}

type Note = NonNullable<CodeBlock["notes"]>[number];
/** Medidas em px na tela larga: um caractere, as margens da linha (com o número) e as notas. */
const CHAR = 10;
const GUTTER = 82;
const NOTES_WIDTH = 250;

/** As notas só vão para o lado se o código couber inteiro: linha quebrada no meio atrapalha ler. */
export function notesFitBeside(code: string, width: number): boolean {
  const longest = Math.max(...code.split("\n").map((l) => l.length));
  return width >= Math.max(660, longest * CHAR + GUTTER + NOTES_WIDTH);
}

/**
 * Exemplo comentado. Largo: cada nota fica ao lado da linha dela, ligada por um traço. Estreito: a
 * nota entra logo abaixo da linha, para não separar a explicação do código.
 */
export function CodeView({ block }: { block: CodeBlock }) {
  const { code, lang, title, output } = block;
  const notes = [...(block.notes ?? [])].sort((a, b) => a.from - b.from);
  const [ref, width] = useWidth<HTMLElement>();
  const beside = notes.length > 0 && notesFitBeside(code, width);
  const [hot, setHot] = useState<number | null>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLOListElement>(null);
  const lines = highlight(code, lang);
  const digits = String(lines.length).length;
  const noteAt = (n: number) => notes.findIndex((x) => n >= x.from && n <= (x.to ?? x.from));

  // Põe cada nota na altura da linha dela, sem deixar uma cobrir a outra.
  useLayoutEffect(() => {
    const [list, box] = [notesRef.current, linesRef.current];
    if (!beside || !list || !box) return;
    const place = () => {
      let free = 0;
      for (const [i, item] of [...list.children].entries()) {
        const el = item as HTMLElement;
        const line = box.querySelector<HTMLElement>(`[data-n="${notes[i]?.from}"]`);
        const want = (line?.offsetTop ?? 0) + (line?.offsetHeight ?? 0) / 2 - 16;
        const top = Math.max(want, free);
        el.style.top = `${top}px`;
        el.style.setProperty("--drop", `${Math.round(want - top)}px`);
        free = top + el.offsetHeight + 12;
      }
      list.style.minHeight = `${free}px`;
    };
    place();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(box);
    ro.observe(list);
    return () => ro.disconnect();
  });

  const noteBody = (n: Note) => <RichText text={n.text} />;
  return (
    <figure ref={ref} className="cv stage" data-beside={beside || undefined}>
      <figcaption className="cv-head">
        <span className="cv-title">{title ? <RichText text={title} /> : LANG_LABEL[lang]}</span>
        {title && lang !== "texto" ? <span className="cv-lang">{LANG_LABEL[lang]}</span> : null}
        <CopyButton
          text={code}
          label="Copiar"
          className="cv-copy no-print"
          fallbackTitle="Copie o código"
        />
      </figcaption>
      <div className="cv-body">
        <div
          ref={linesRef}
          className="cv-lines"
          style={{ "--digits": `${digits}ch` } as React.CSSProperties}
        >
          {lines.map((line, i) => {
            const n = i + 1;
            const k = noteAt(n);
            const ending = beside ? [] : notes.filter((x) => n === (x.to ?? x.from));
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: linhas estáticas de um código imutável
              <div key={i} className="cv-row" data-noted={k >= 0 || undefined}>
                <code
                  className="cv-line"
                  data-n={n}
                  data-hot={hot !== null && k === hot ? "true" : undefined}
                  data-cold={hot !== null && k !== hot ? "true" : undefined}
                >
                  <Tokens line={line} />
                </code>
                {ending.map((x) => (
                  <p key={x.text} className="cv-inline">
                    {noteBody(x)}
                  </p>
                ))}
              </div>
            );
          })}
        </div>
        {beside ? (
          <ol ref={notesRef} className="cv-notes">
            {notes.map((n, i) => (
              <li
                key={n.text}
                className="cv-note"
                data-hot={hot === i || undefined}
                onMouseEnter={() => setHot(i)}
                onMouseLeave={() => setHot(null)}
              >
                <span className="sr-only">
                  {n.to && n.to !== n.from ? `Linhas ${n.from} a ${n.to}: ` : `Linha ${n.from}: `}
                </span>
                {noteBody(n)}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
      {output === undefined ? null : (
        <div className="cv-out">
          <span className="cv-out-label">Saída</span>
          <pre>{output}</pre>
        </div>
      )}
    </figure>
  );
}
