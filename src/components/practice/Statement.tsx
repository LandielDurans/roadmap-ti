// Enunciado do exercício. Linha que começa com `- ` ou `1. ` vira item de lista: quatro pedidos num
// parágrafo só ninguém confere no celular.
import { RichText } from "@/components/ui/RichText";

const ITEM = /^(-|\d+\.) /;

export interface StatementPart {
  kind: "p" | "ul" | "ol";
  lines: string[];
}

export function splitStatement(text: string): StatementPart[] {
  const parts: StatementPart[] = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "") continue;
    const mark = ITEM.exec(line)?.[1];
    const kind = mark === undefined ? "p" : mark === "-" ? "ul" : "ol";
    const last = parts.at(-1);
    if (kind !== "p" && last?.kind === kind) last.lines.push(line.replace(ITEM, ""));
    else parts.push({ kind, lines: [line.replace(ITEM, "")] });
  }
  return parts;
}

export function Statement({ text }: { text: string }) {
  return (
    <div className="ex-prompt">
      {splitStatement(text).map(({ kind, lines }) => {
        if (kind === "p")
          return (
            <p key={lines[0]}>
              <RichText text={lines[0] ?? ""} />
            </p>
          );
        const List = kind;
        return (
          <List key={lines[0]}>
            {lines.map((l) => (
              <li key={l}>
                <RichText text={l} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
