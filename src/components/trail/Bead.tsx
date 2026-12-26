import type { TrailNode } from "@/application/trail/trail";
import { STATUS_LABEL } from "@/components/ui/Chips";
import { Icon } from "@/components/ui/icons";

/** O estado em palavras: é o que o leitor de tela lê e o que aparece ao lado da marca. */
export function stateText({ state, ready, pending }: TrailNode): string {
  if (ready) return "pronto para estudar";
  if (state === "todo") return pending === 1 ? "falta 1 antes" : `faltam ${pending} antes`;
  return STATUS_LABEL[state].toLowerCase();
}

/** Marca do tópico: vazia, com um ponto (pronto), pela metade ou cheia com um visto. Lê-se sem a cor. */
export function Bead({ node }: { node: Pick<TrailNode, "state" | "ready"> }) {
  return (
    <span className="trilha-bead" data-state={node.ready ? "ready" : node.state} aria-hidden="true">
      {node.state === "done" ? <Icon name="check" size={14} strokeWidth={3.5} /> : null}
    </span>
  );
}
