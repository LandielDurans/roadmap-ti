"use client";
// O que aparece depois de executar: testes, erro, console e tabelas.
import { Fragment, type ReactNode, useId, useState } from "react";
import type { ResultTable, RunError, TestOutcome } from "@/application/practice/runner";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { EditorMark } from "./CodeEditor";
import { compareTexts, type MarkedLine } from "./diff";

/* ---------- Testes ---------- */

export const scoreText = (good: number, total: number) =>
  total === 1
    ? "Ainda não: veja o que o teste recebeu."
    : `${good} de ${total} testes ${good === 1 ? "passou" : "passaram"}.`;

function Side({ title, lines }: { title: string; lines: MarkedLine[] }) {
  const empty = lines.length === 1 && (lines[0]?.every((p) => p.text === "") ?? true);
  return (
    <div className="ide-side">
      <p>{title}</p>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: região com rolagem precisa do teclado */}
      <pre tabIndex={0}>
        {empty ? <em>(vazio)</em> : null}
        {lines.map((line, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: linhas de um texto imutável
          <Fragment key={i}>
            {line.map((p, j) =>
              p.odd ? (
                // biome-ignore lint/suspicious/noArrayIndexKey: idem
                <mark key={j}>{p.text || " "}</mark>
              ) : (
                // biome-ignore lint/suspicious/noArrayIndexKey: idem
                <Fragment key={j}>{p.text}</Fragment>
              ),
            )}
            {i < lines.length - 1 ? "\n" : null}
          </Fragment>
        ))}
      </pre>
    </div>
  );
}

function TestDetail({ test }: { test: TestOutcome }) {
  const both = test.expected !== undefined && test.got !== undefined;
  const cmp = both ? compareTexts(test.expected ?? "", test.got ?? "") : null;
  return (
    <div className="ide-test-body">
      {cmp && !test.pass ? (
        <div className="ide-sides">
          <Side title="Esperado" lines={cmp.expected} />
          <Side title="Recebido" lines={cmp.got} />
        </div>
      ) : null}
      {cmp && test.pass ? (
        <div className="ide-sides" data-one>
          <Side
            title="Resultado"
            lines={cmp.got.map((l) => l.map((p) => ({ ...p, odd: false })))}
          />
        </div>
      ) : null}
      {!cmp && test.got ? <p className="ide-original">{test.got}</p> : null}
      {cmp?.blank ? (
        <p>A diferença está só nos espaços ou nas quebras de linha.</p>
      ) : test.hint && !test.pass ? (
        <p>
          <RichText text={test.hint} />
        </p>
      ) : null}
    </div>
  );
}

export type TestState = "espera" | "passou" | "falhou";
/** Antes de verificar mostra o que será conferido; depois, abre o primeiro que falhou. */
export function TestList({
  names,
  outcomes,
}: {
  names: readonly string[];
  outcomes: readonly TestOutcome[];
}) {
  const id = useId();
  const firstBad = outcomes.findIndex((o) => !o.pass);
  const [toggled, setToggled] = useState<ReadonlySet<number>>(new Set());
  return (
    <ul className="ide-tests">
      {names.map((name, i) => {
        const o = outcomes[i];
        const state: TestState = !o ? "espera" : o.pass ? "passou" : "falhou";
        const detail = o && (o.got !== undefined || (o.hint && !o.pass)) ? o : null;
        const open = (i === firstBad) !== toggled.has(i);
        const head = (
          <>
            <span className="ide-dot" aria-hidden="true">
              {state === "espera" ? null : (
                <Icon name={o?.pass ? "check" : "close"} size={14} strokeWidth={3} />
              )}
            </span>
            <span className="ide-test-name">
              <span className="sr-only">
                {state === "espera" ? "Ainda não conferido: " : o?.pass ? "Passou: " : "Falhou: "}
              </span>
              <RichText text={name} />
            </span>
          </>
        );
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a lista de testes é fixa
          <li key={i} data-state={state}>
            {detail ? (
              <button
                type="button"
                className="ide-test"
                aria-expanded={open}
                aria-controls={`${id}-${i}`}
                onClick={() => {
                  const next = new Set(toggled);
                  if (!next.delete(i)) next.add(i);
                  setToggled(next);
                }}
              >
                {head}
                <Icon name="chevronDown" size={18} className="ide-chevron" />
              </button>
            ) : (
              <p className="ide-test">{head}</p>
            )}
            {detail && open ? (
              <div id={`${id}-${i}`}>
                <TestDetail test={detail} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Erro ---------- */

export function ErrorBlock({
  title,
  error,
  tone,
  where,
  onGoTo,
  action,
}: {
  title: string;
  error: RunError;
  /** `erro`: do código. `neutro`: do motor, nunca da pessoa. */
  tone: "erro" | "neutro";
  /** Nome do arquivo, quando há mais de um. */
  where?: string;
  onGoTo?(at: EditorMark): void;
  action?: ReactNode;
}) {
  const { line, column } = error;
  return (
    <div className="ide-error" data-tone={tone}>
      <div className="ide-error-head">
        <p className="ide-error-title">
          <Icon name={tone === "erro" ? "alert" : "info"} size={18} />
          {title}
        </p>
        {line && onGoTo ? (
          <button type="button" className="ide-link" onClick={() => onGoTo({ line, column })}>
            {where ? `${where}, linha ${line}` : `Ir para a linha ${line}`}
          </button>
        ) : null}
      </div>
      <p className="ide-error-text">
        <RichText text={error.message} />
      </p>
      {error.original && error.original !== error.message ? (
        <div className="ide-original">
          <p>Mensagem original</p>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: região com rolagem precisa do teclado */}
          <pre tabIndex={0}>{error.original}</pre>
        </div>
      ) : null}
      {action}
    </div>
  );
}

/* ---------- Avisos ---------- */

/** O programa rodou, mas algo merece atenção. Nunca reprova sozinho. */
export function Warnings({
  items,
  onGoTo,
}: {
  items: readonly RunError[];
  onGoTo(at: EditorMark): void;
}) {
  return (
    <section className="ide-panel" aria-label="Avisos">
      <h4>{items.length === 1 ? "1 aviso" : `${items.length} avisos`}</h4>
      <ul className="ide-warnings">
        {items.map(({ message, line, column, original }) => (
          <li key={`${line}-${message}`} className="ide-warning">
            <p className="ide-warning-text">
              <RichText text={message} />
            </p>
            {original && original !== message ? (
              // biome-ignore lint/a11y/noNoninteractiveTabindex: região com rolagem precisa do teclado
              <pre className="ide-warning-raw" tabIndex={0}>
                {original}
              </pre>
            ) : null}
            {line ? (
              <button type="button" className="ide-link" onClick={() => onGoTo({ line, column })}>
                Ir para a linha {line}
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Console ---------- */

const MAX_LINES = 400;
export function Console({ text, empty }: { text: string; empty: string }) {
  const lines = text.replace(/\n$/, "").split("\n");
  const cut = lines.length - MAX_LINES;
  return (
    <section className="ide-panel" aria-label="Console">
      <h4>Console</h4>
      {text === "" ? (
        <p className="ide-quiet">{empty}</p>
      ) : (
        <>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: região com rolagem precisa do teclado */}
          <pre className="ide-console" tabIndex={0}>
            {cut > 0 ? lines.slice(-MAX_LINES).join("\n") : lines.join("\n")}
          </pre>
          {cut > 0 ? <p className="ide-quiet">As primeiras {cut} linhas ficaram de fora.</p> : null}
        </>
      )}
    </section>
  );
}

/* ---------- Tabelas (SQL) ---------- */

const MAX_ROWS = 50;
const NUMBER = new Intl.NumberFormat("pt-BR");
export function DataTable({ table, title }: { table: ResultTable; title: string }) {
  const { columns, rows } = table;
  const numeric = columns.map((_, i) => rows.some((r) => typeof r[i] === "number"));
  return (
    <figure className="ide-table">
      <figcaption>
        <span>{title}</span>
        <span className="ide-count">
          {NUMBER.format(rows.length)} {rows.length === 1 ? "linha" : "linhas"}
          {rows.length > MAX_ROWS ? `, mostrando ${MAX_ROWS}` : ""}
        </span>
      </figcaption>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: região com rolagem precisa do teclado */}
      <section className="ide-table-scroll" tabIndex={0} aria-label={title}>
        <table>
          <thead>
            <tr>
              {columns.map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: colunas podem repetir o nome
                <th key={i} scope="col" data-num={numeric[i] || undefined}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, MAX_ROWS).map((r, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: resultado imutável
              <tr key={i}>
                {r.map((v, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: idem
                  <td key={j} data-num={numeric[j] || undefined}>
                    {v === null ? <em>NULL</em> : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="ide-quiet">Nenhuma linha.</p> : null}
      </section>
    </figure>
  );
}
