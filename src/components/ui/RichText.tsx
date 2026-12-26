// Texto com `código` inline. Renderiza com nós React (nunca innerHTML): `<stdint.h>` aparece literal.
import { Fragment } from "react";

export function splitCode(text: string): { code: boolean; text: string }[] {
  const parts = text.split("`");
  // Número ímpar de crases: a última fica literal.
  if (parts.length % 2 === 0) {
    const last = parts.pop() ?? "";
    parts[parts.length - 1] = `${parts[parts.length - 1]}\`${last}`;
  }
  return parts.map((t, i) => ({ code: i % 2 === 1, text: t })).filter((p) => p.text !== "");
}

/** `sudo ls -l` não quebra no hífen do `-l`: a opção ficaria pela metade na linha de cima. */
const KEEP = /(\S*-\S*)/;
const MAX_KEEP = 16;
function CodeText({ text }: { text: string }) {
  if (!text.includes("-")) return text;
  return text.split(KEEP).map((word, i) =>
    word.includes("-") && word.length <= MAX_KEEP ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: partes estáticas de um texto imutável
      <span key={i} className="whitespace-nowrap">
        {word}
      </span>
    ) : (
      word
    ),
  );
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {splitCode(text).map((p, i) =>
        p.code ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: partes estáticas de um texto imutável
          <code key={i} className="code-inline">
            <CodeText text={p.text} />
          </code>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: partes estáticas de um texto imutável
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </>
  );
}

/** Texto sem crases (para títulos de documento, aria-label e busca). */
export function plain(text: string): string {
  return text.replace(/`/g, "");
}
