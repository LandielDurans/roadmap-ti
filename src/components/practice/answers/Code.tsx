// Código dos exercícios: linha numerada, quebra com recuo (nada de rolagem lateral no celular)
// e o mesmo realce dos exemplos da aula.
import { highlight, type Token } from "@/components/lesson/highlight";
import type { CodeLang } from "@/domain/lesson";

function Tokens({ tokens }: { tokens: readonly Token[] }) {
  return tokens.map((t, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: trechos de um texto imutável
    <span key={i} data-t={t.kind || undefined}>
      {t.text}
    </span>
  ));
}

/** Realça uma linha solta. Para o código inteiro use `CodeLines`, que enxerga o que ocupa várias. */
export function Highlight({ text, lang }: { text: string; lang: CodeLang }) {
  // Miolo de um comentário de bloco: sozinha, a linha não mostra onde ele começou.
  if (/^\s*\*(?:\s|\/|$)/.test(text)) return <span data-t="c">{text}</span>;
  return <Tokens tokens={highlight(text, lang).flat()} />;
}

/** Recuo da linha, para a continuação de uma linha quebrada ficar alinhada a ela. */
export const indentStyle = (line: string) =>
  ({
    "--indent": (/^\s*/.exec(line)?.[0] ?? "").replace(/\t/g, "    ").length,
  }) as React.CSSProperties;

export function CodeLines({ code, lang }: { code: string; lang: CodeLang }) {
  return (
    <pre className="ex-code">
      {highlight(code, lang).map((tokens, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: linhas de um texto imutável
        <span key={i} className="ex-line">
          <span className="ex-line-n" data-n={i + 1} />
          <code style={indentStyle(tokens[0]?.text ?? "")}>
            <Tokens tokens={tokens} />
            {"\n"}
          </code>
        </span>
      ))}
    </pre>
  );
}
