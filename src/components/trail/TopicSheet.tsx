"use client";
// Painel do tópico: o que ele é, o que falta antes, o que ele abre, o andamento e a entrada da aula.
import { type CSSProperties, useEffect, useRef } from "react";
import type { Trail, TrailNode } from "@/application/trail/trail";
import { StatusControl } from "@/components/lesson/sections";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { Topic } from "@/domain/content";
import { Bead, stateText } from "./Bead";

function standing(node: TrailNode, trail: Trail): string {
  if (node.state === "done") {
    const opens = trail.after.get(node.id) ?? [];
    const ready = opens.filter((id) => trail.nodes.get(id)?.ready).length;
    if (ready === 0) return "Concluído.";
    return ready === 1
      ? "Concluído. Abriu 1 tópico pronto para estudar."
      : `Concluído. Abriu ${ready} tópicos prontos para estudar.`;
  }
  if (node.state === "doing") return "Em andamento.";
  if (node.ready) return "Pronto para estudar.";
  return node.pending === 1
    ? "Falta 1 tópico antes deste."
    : `Faltam ${node.pending} tópicos antes deste.`;
}

function TopicLinks({
  title,
  ids,
  trail,
  onPick,
}: {
  title: string;
  ids: readonly string[];
  trail: Trail;
  onPick: (id: string) => void;
}) {
  const nodes = ids.flatMap((id) => trail.nodes.get(id) ?? []);
  if (nodes.length === 0) return null;
  return (
    <section>
      <h3>{title}</h3>
      <ul>
        {nodes.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              className="trilha-link"
              style={
                { "--thread": trail.threads.find((t) => t.id === n.thread)?.color } as CSSProperties
              }
              onClick={() => onPick(n.id)}
            >
              <Bead node={n} />
              <span>
                <RichText text={n.title} />
                <span
                  className="trilha-note"
                  data-now={n.ready || n.state === "doing" ? "" : undefined}
                >
                  {stateText(n)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TopicSheet({
  topic,
  trail,
  open,
  onClose,
  onPick,
  onEnter,
  returnFocus,
}: {
  /** O último tópico aberto continua aqui enquanto o painel fecha. */
  topic: Topic | null;
  trail: Trail;
  open: boolean;
  onClose: () => void;
  /** Troca o tópico do painel. */
  onPick: (id: string) => void;
  /** A pessoa entrou na aula. */
  onEnter: () => void;
  returnFocus: () => HTMLElement | null;
}) {
  const body = useRef<HTMLDivElement>(null);
  const shown = useRef<string | null>(null);
  const id = topic?.id ?? null;
  // Trocar de tópico por dentro do painel leva a leitura de volta ao começo. Ao abrir, o próprio
  // diálogo já põe o foco no título.
  useEffect(() => {
    const swapped = open && shown.current !== null && shown.current !== id;
    shown.current = open ? id : null;
    if (!swapped) return;
    const dialog = body.current?.closest("dialog");
    dialog?.querySelector<HTMLElement>("h2")?.focus();
    dialog?.querySelector(".dialog-scroll")?.scrollTo?.({ top: 0 });
  }, [open, id]);

  const node = topic ? trail.nodes.get(topic.id) : undefined;
  const thread = trail.threads.find((t) => t.id === node?.thread);
  return (
    <Dialog
      open={open && topic !== null}
      onClose={onClose}
      variant="sheet"
      title={topic ? <RichText text={topic.title} /> : null}
      returnFocus={returnFocus}
      subtitle={
        node && thread ? (
          <div className="trilha-where">
            <p style={{ "--thread": thread.color } as CSSProperties}>{thread.label}</p>
            <p aria-live="polite">{standing(node, trail)}</p>
          </div>
        ) : null
      }
      footer={
        topic ? (
          <a
            className="btn btn-primary trilha-enter"
            href={`#topico-${topic.id}`}
            onClick={onEnter}
          >
            {node?.lesson ? "Abrir a aula" : "Abrir o guia de estudo"}
            <Icon name="arrowRight" size={18} />
          </a>
        ) : null
      }
    >
      {topic && node ? (
        <div ref={body} className="trilha-sheet">
          <StatusControl topic={topic} />
          <p>
            <RichText text={topic.summary} />
          </p>
          <TopicLinks
            title="Vem antes"
            ids={trail.before.get(topic.id) ?? []}
            trail={trail}
            onPick={onPick}
          />
          <TopicLinks
            title="Libera"
            ids={trail.after.get(topic.id) ?? []}
            trail={trail}
            onPick={onPick}
          />
          <section>
            <h3>Por que importa</h3>
            <p>
              <RichText text={topic.why} />
            </p>
          </section>
        </div>
      ) : null}
    </Dialog>
  );
}
