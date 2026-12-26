"use client";
import { useId, useState } from "react";
import { useContent } from "@/application/progress/ProgressProvider";
import { Companion } from "@/components/area/Companion";
import { ExerciseCard } from "@/components/practice/ExerciseCard";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { Block, ComparisonSide } from "@/domain/lesson";
import { CodeLines, CodeView } from "./CodeView";
import { Diagram } from "./diagrams/Diagram";
import { useReveal } from "./hooks";

type Of<K extends Block["k"]> = Extract<Block, { k: K }>;

const TONE: Record<Of<"aviso">["tone"], { icon: string; label: string }> = {
  dica: { icon: "lightbulb", label: "Dica" },
  "erro-comum": { icon: "alert", label: "Erro comum" },
  cuidado: { icon: "shield", label: "Cuidado" },
  "na-pratica": { icon: "wrench", label: "Na prática" },
};

function Aviso({ b }: { b: Of<"aviso"> }) {
  const { icon, label } = TONE[b.tone];
  return (
    <aside className="note" data-tone={b.tone}>
      <Icon name={icon} size={22} className="note-icon" />
      <div>
        <p className="note-title">
          <span className="note-label">{label}</span>
          <RichText text={b.title} />
        </p>
        <p>
          <RichText text={b.text} />
        </p>
      </div>
    </aside>
  );
}

function Terminal({ b }: { b: Of<"terminal"> }) {
  return (
    <figure className="term stage">
      {b.title ? (
        <figcaption>
          <RichText text={b.title} />
        </figcaption>
      ) : null}
      <pre>
        {b.lines.map((l, i) =>
          "cmd" in l ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: linhas estáticas do exemplo
            <span key={i} className="term-cmd">
              {l.cmd}
              {"\n"}
            </span>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: linhas estáticas do exemplo
            <span key={i} className="term-out">
              {l.out}
              {"\n"}
            </span>
          ),
        )}
      </pre>
    </figure>
  );
}

/** Tabela que vira fichas em tela estreita. Os papéis explícitos mantêm a leitura por célula. */
function Tabela({ b }: { b: Of<"tabela"> }) {
  return (
    <div className="tb stage">
      {/* biome-ignore-start lint/a11y/noRedundantRoles: `display: block` tira o papel nativo */}
      <table role="table">
        <caption>
          <RichText text={b.caption} />
        </caption>
        <thead role="rowgroup">
          <tr role="row">
            {b.head.map((h) => (
              <th key={h} scope="col" role="columnheader">
                <RichText text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {b.rows.map((row, r) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: linhas estáticas da tabela
            <tr key={r} role="row">
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={b.head[c]} scope="row" role="rowheader">
                    <RichText text={cell} />
                  </th>
                ) : (
                  <td key={b.head[c]} role="cell">
                    <span className="tb-label" aria-hidden="true">
                      {b.head[c]?.replace(/`/g, "")}
                    </span>
                    <RichText text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {/* biome-ignore-end lint/a11y/noRedundantRoles: `display: block` tira o papel nativo */}
    </div>
  );
}

const VERDICT = {
  evite: { icon: "close", label: "Evite" },
  prefira: { icon: "check", label: "Prefira" },
  neutro: null,
} as const;

function Side({ side }: { side: ComparisonSide }) {
  const v = VERDICT[side.verdict];
  return (
    <div className="vs-side" data-verdict={side.verdict}>
      <h3>
        {v ? (
          <span className="vs-badge">
            <Icon name={v.icon} size={16} strokeWidth={2.5} />
            {v.label}
          </span>
        ) : null}
        <RichText text={side.title} />
      </h3>
      {side.code ? <CodeLines code={side.code.code} lang={side.code.lang} /> : null}
      {side.text ? (
        <p className="vs-text">
          <RichText text={side.text} />
        </p>
      ) : null}
    </div>
  );
}

/** Pausa: a pergunta ocupa a cena e a resposta só abre a pedido. */
function Pense({ b }: { b: Of<"pense"> }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { area } = useContent();
  return (
    <aside className="think stage" aria-label="Pense antes de continuar">
      <Companion area={area.id} size={76} mood={open ? "comemora" : "parado"} />
      <p className="think-q">
        <RichText text={b.question} />
      </p>
      <button
        type="button"
        className="btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Fechar a resposta" : "Já respondi. Abrir"}
        <Icon name="chevronDown" size={18} className={open ? "rotate-180" : ""} />
      </button>
      <div id={id} className="think-a" data-open={open} aria-live="polite">
        {open ? (
          <p>
            <RichText text={b.answer} />
          </p>
        ) : null}
      </div>
    </aside>
  );
}

function Comparacao({ b }: { b: Of<"comparacao"> }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="vs stage">
      <Side side={b.left} />
      <Side side={b.right} />
    </div>
  );
}

export const exerciseAnchor = (id: string) => `exercicio-${id}`;

export function BlockView({ block: b, topicId }: { block: Block; topicId: string }) {
  switch (b.k) {
    case "texto":
      return (
        <p>
          <RichText text={b.text} />
        </p>
      );
    case "lista": {
      const items = b.items.map((item) => (
        <li key={item} className="ls-item">
          <span>
            <RichText text={item} />
          </span>
        </li>
      ));
      return b.ordered ? (
        <ol className="ls is-ordered">{items}</ol>
      ) : (
        <ul className="ls">{items}</ul>
      );
    }
    case "codigo":
      return <CodeView block={b} />;
    case "terminal":
      return <Terminal b={b} />;
    case "tabela":
      return <Tabela b={b} />;
    case "aviso":
      return <Aviso b={b} />;
    case "comparacao":
      return <Comparacao b={b} />;
    case "diagrama":
      return <Diagram diagram={b.diagram} caption={b.caption} />;
    case "pense":
      return <Pense b={b} />;
    case "exercicio":
      return (
        <div id={exerciseAnchor(b.exercise.id)} className="practice stage" tabIndex={-1}>
          <ExerciseCard topicId={topicId} exercise={b.exercise} />
        </div>
      );
  }
}
