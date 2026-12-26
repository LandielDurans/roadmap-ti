"use client";
// O que já saiu na tela: linhas digitadas, saída com cores e avisos do simulador.
import { memo, type ReactNode } from "react";
import { RichText } from "@/components/ui/RichText";
import { parseAnsi, type Span, type Style } from "@/engines/shell";
import type { Entry } from "./session";

const SIM = /^\[simulador\] /;

const classOf = (s: Style): string | undefined => {
  const c = [
    s.fg !== undefined && `term-fg-${s.fg % 8}`,
    s.bg !== undefined && `term-bg-${s.bg % 8}`,
    (s.bold || (s.fg ?? 0) > 7) && "term-bold",
    s.dim && "term-dim",
    s.underline && "term-under",
    s.italic && "italic",
    s.invert && "term-invert",
  ].filter(Boolean);
  return c.length > 0 ? c.join(" ") : undefined;
};
const Spans = ({ spans }: { spans: Span[] }) =>
  spans.map((s, i) => {
    const cls = classOf(s.style);
    return cls ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: trechos de um texto que não muda
      <span key={i} className={cls}>
        {s.text}
      </span>
    ) : (
      s.text
    );
  });

/** Saída de um comando. O que o simulador diz por conta própria sai da saída e vira aviso. */
export const Output = memo(function Output({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let run: string[] = [];
  const flush = () => {
    if (run.length > 0)
      blocks.push(
        <pre key={blocks.length} className="term-printed">
          <Spans spans={parseAnsi(run.join("\n")).spans} />
        </pre>,
      );
    run = [];
  };
  for (const line of text.replace(/\n$/, "").split("\n"))
    if (SIM.test(line)) {
      flush();
      blocks.push(
        <p key={blocks.length} className="term-sim">
          <b>Simulador</b> <RichText text={line.replace(SIM, "")} />
        </p>,
      );
    } else run.push(line);
  flush();
  return blocks;
});

/** Prompt com as cores do Ubuntu: usuário e máquina, pasta, cifrão. */
export const Prompt = memo(function Prompt({ text }: { text: string }) {
  const m = /^(\([^)]*\) )?([\w.-]+@[\w.-]+)(:)(.*?)([$#] ?)$/.exec(text);
  if (!m) return text;
  return (
    <>
      {m[1]}
      <span className="term-user" data-root={m[5]?.startsWith("#") || undefined}>
        {m[2]}
      </span>
      {m[3]}
      <span className="term-path">{m[4]}</span>
      {m[5]}
    </>
  );
});

export const Line = memo(function Line({ entry }: { entry: Entry }) {
  if (entry.kind === "out") return <Output text={entry.text} />;
  if (entry.kind === "note") return <p className="term-note">{entry.text}</p>;
  return (
    <p className="term-typed">
      <Spans spans={parseAnsi(entry.prefix).spans} />
      <Prompt text={entry.prompt} />
      <span className="term-entered">{entry.text}</span>
    </p>
  );
});
