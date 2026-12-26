"use client";
// A linha de comando. Quem recebe as teclas é um <textarea> de verdade (colar, selecionar, teclado
// do celular e leitor de tela funcionam); o que se vê é um espelho dele, com o cursor de bloco.
import {
  type KeyboardEvent,
  type Ref,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { parseAnsi } from "@/engines/shell";
import { Prompt } from "./Output";
import { common, plainKeys, type Session, type View } from "./session";

export interface LineHandle {
  focus(): void;
  /** Teclas da barra do celular. */
  insert(text: string): void;
  tab(): void;
  up(): void;
  down(): void;
  move(by: 1 | -1): void;
  interrupt(): void;
  end(): void;
}
interface Props {
  ref?: Ref<LineHandle>;
  session: Session;
  view: View;
  cols: number;
  onSubmit(line: string): void;
  onKey(k: "c" | "z" | "d", typed: string): void;
  /** O paginador ou o editor está aberto por cima. */
  hidden?: boolean;
}
interface Edit {
  text: string;
  /** Seleção; iguais = só o cursor. */
  from: number;
  to: number;
}
const EMPTY: Edit = { text: "", from: 0, to: 0 };

const LABEL: Partial<Record<View["mode"], string>> = {
  more: "Continuação do comando",
  input: "Resposta para o programa",
  secret: "Senha: não aparece na tela enquanto você digita",
  running: "Programa em execução. Ctrl+C interrompe",
  closed: "Sessão encerrada. Digite um comando para abrir outra",
};

export function CommandLine({ ref, session, view, cols, onSubmit, onKey }: Props) {
  const area = useRef<HTMLTextAreaElement>(null);
  const [edit, setEdit] = useState<Edit>(EMPTY);
  const [focused, setFocused] = useState(false);
  /** Busca no histórico (Ctrl+R): o que se procura e quantos resultados já pulou. */
  const [search, setSearch] = useState<{ query: string; skip: number } | null>(null);
  /** Posição no histórico, contada do fim; 0 é a linha nova. */
  const back = useRef(0);
  const fresh = useRef("");
  const killed = useRef("");
  const tabs = useRef(0);
  /** Esc solta o Tab: sem isso o teclado ficaria preso no terminal. */
  const leaving = useRef(false);
  const shift = useRef(false);
  const place = useRef<number | null>(null);

  const { mode, tail } = view;
  const running = mode === "running";
  const secret = mode === "secret";
  const shell = mode === "prompt" || mode === "more" || mode === "closed";
  const prompt = view.prompt === "" ? "" : `${view.prompt} `;

  const change = (text: string, at = text.length) => {
    place.current = at;
    setEdit({ text, from: at, to: at });
  };
  // O React põe o cursor no fim quando o texto muda por fora: devolve para onde ele deve ficar.
  // biome-ignore lint/correctness/useExhaustiveDependencies: roda quando o texto muda
  useLayoutEffect(() => {
    if (place.current !== null) area.current?.setSelectionRange(place.current, place.current);
    place.current = null;
  }, [edit.text]);

  const found = (() => {
    if (!search) return undefined;
    const hits = [...session.history()].reverse().filter((h) => h.includes(search.query));
    return search.query === "" ? undefined : hits[Math.min(search.skip, hits.length - 1)];
  })();
  const accept = () => {
    setSearch(null);
    change(found ?? "");
  };
  const submit = (text: string) => {
    if (running) return;
    back.current = 0;
    setSearch(null);
    change("");
    onSubmit(text);
  };
  const recall = (dir: 1 | -1) => {
    if (!shell) return;
    const list = session.history();
    const next = back.current + dir;
    if (next < 0 || next > list.length) return;
    if (back.current === 0) fresh.current = edit.text;
    back.current = next;
    change(next === 0 ? fresh.current : (list[list.length - next] ?? ""));
  };
  const complete = () => {
    if (!shell || secret) return;
    const { text, to } = edit;
    const { start, options } = session.complete(text, to);
    const typed = text.slice(start, to);
    const best = options.length === 1 ? (options[0] as string) : common(options);
    if (options.length === 1 || best.length > typed.length) {
      const add = options.length === 1 && !best.endsWith("/") ? " " : "";
      const rest = text.slice(to);
      tabs.current = 0;
      change(
        text.slice(0, start) + best + (rest.startsWith(" ") ? "" : add) + rest,
        start + best.length + add.length,
      );
    } else if (options.length > 1 && ++tabs.current > 1) {
      session.showOptions(text, options);
      tabs.current = 0;
    }
  };
  const interrupt = () => {
    back.current = 0;
    setSearch(null);
    change("");
    onKey("c", secret ? "" : edit.text);
  };
  const cut = (from: number, to: number) => {
    if (from === to) return;
    killed.current = edit.text.slice(from, to);
    change(edit.text.slice(0, from) + edit.text.slice(to), from);
  };
  const insert = (t: string) => {
    if (running) return;
    change(edit.text.slice(0, edit.from) + t + edit.text.slice(edit.to), edit.from + t.length);
  };
  useImperativeHandle(ref, () => ({
    focus: () => area.current?.focus({ preventScroll: true }),
    insert,
    tab: complete,
    up: () => recall(1),
    down: () => recall(-1),
    move: (by) => change(edit.text, Math.min(edit.text.length, Math.max(0, edit.to + by))),
    interrupt,
    end: () => onKey("d", ""),
  }));

  const control = (e: KeyboardEvent<HTMLTextAreaElement>): boolean => {
    const { text, from, to } = edit;
    const lineStart = text.lastIndexOf("\n", to - 1) + 1;
    const lineEnd = text.indexOf("\n", to) < 0 ? text.length : text.indexOf("\n", to);
    switch (e.key.toLowerCase()) {
      case "c":
        // Com algo selecionado, Ctrl+C é copiar, como em qualquer lugar.
        if (from !== to || !(window.getSelection()?.isCollapsed ?? true)) return false;
        interrupt();
        return true;
      case "z":
        if (mode !== "running" && mode !== "input") return false;
        onKey("z", "");
        return true;
      case "d":
        if (text === "") onKey("d", "");
        else cut(to, Math.min(text.length, to + 1));
        return true;
      case "l":
        session.clear();
        return true;
      case "a":
        change(text, lineStart);
        return true;
      case "e":
        change(text, lineEnd);
        return true;
      case "u":
        cut(lineStart, to);
        return true;
      case "k":
        cut(to, lineEnd);
        return true;
      case "y":
        insert(killed.current);
        return true;
      case "r":
        if (!shell) return true;
        setSearch((s) => (s ? { ...s, skip: s.skip + 1 } : { query: "", skip: 0 }));
        if (!search) change("");
        return true;
      case "g":
        if (!search) return false;
        setSearch(null);
        change("");
        return true;
    }
    return false;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    shift.current = e.shiftKey;
    if (e.nativeEvent.isComposing) return;
    if (e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) {
      if (control(e)) e.preventDefault();
      return;
    }
    if (e.key !== "Tab") tabs.current = 0;
    if (e.key === "Escape") {
      leaving.current = true;
      if (search) accept();
      return;
    }
    if (e.key === "Tab") {
      // Linha vazia, Shift ou Esc antes: o Tab volta a ser do navegador.
      if (e.shiftKey || leaving.current || edit.text === "" || !shell) return;
      e.preventDefault();
      if (search) accept();
      else complete();
      return;
    }
    leaving.current = false;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit(search ? (found ?? "") : edit.text);
    } else if (search && /^Arrow|^Home|^End/.test(e.key)) {
      e.preventDefault();
      accept();
    } else if (e.key === "ArrowUp" && !edit.text.slice(0, edit.from).includes("\n")) {
      e.preventDefault();
      recall(1);
    } else if (e.key === "ArrowDown" && !edit.text.slice(edit.to).includes("\n")) {
      e.preventDefault();
      recall(-1);
    } else if (running && e.key.length === 1) e.preventDefault();
  };

  // Prompt mais largo que a tela: a digitação começa na linha de baixo.
  const before =
    parseAnsi(tail)
      .spans.map((s) => s.text)
      .join("") + prompt;
  const wide = before.length > cols - 8;
  const from = search || secret ? 0 : edit.from;
  const shown = search ? (found ?? "") : secret ? "" : edit.text;
  const caret = search || secret ? shown.length : edit.to;
  const under = shown[caret];
  return (
    <div className="term-line" data-running={running || undefined}>
      <div className="term-mirror" aria-hidden="true">
        {search ? (
          <span className="term-dim">{`(reverse-i-search)\`${search.query}': `}</span>
        ) : (
          <>
            {parseAnsi(tail).spans.map((s) => s.text)}
            <Prompt text={prompt} />
            {wide ? "\n" : null}
          </>
        )}
        <span className="term-cmd">
          {shown.slice(0, caret)}
          <span
            key={`${caret}/${shown.length}`}
            className="term-cursor"
            data-off={!focused || (from !== edit.to && !secret) || undefined}
          >
            {under === undefined || under === "\n" ? " " : under}
          </span>
          {under === "\n" ? "\n" : null}
          {shown.slice(caret + 1)}
        </span>
      </div>
      <textarea
        ref={area}
        className="term-input"
        data-hide={secret || search !== null || undefined}
        style={wide ? { paddingTop: "1lh" } : { textIndent: `${before.length}ch` }}
        value={edit.text}
        rows={1}
        aria-label={LABEL[mode] ?? `Linha de comando, ${view.prompt}`}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        onKeyDown={onKeyDown}
        onFocus={() => {
          leaving.current = false;
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        onSelect={(e) => {
          const t = e.currentTarget;
          setEdit((x) =>
            x.text === t.value && (x.from !== t.selectionStart || x.to !== t.selectionEnd)
              ? { text: x.text, from: t.selectionStart, to: t.selectionEnd }
              : x,
          );
        }}
        onChange={(e) => {
          if (running) return;
          const t = e.currentTarget;
          const kind = (e.nativeEvent as InputEvent).inputType;
          // Teclado de celular que não manda "Enter" como tecla: a quebra chega como texto.
          if (kind === "insertLineBreak" && !shift.current) {
            submit(edit.text);
            return;
          }
          const raw = t.value;
          const at = t.selectionStart;
          const text = shell ? plainKeys(raw) : raw;
          if (search) setSearch({ query: text.replace(/\n/g, ""), skip: 0 });
          if (text === raw) setEdit({ text, from: at, to: t.selectionEnd });
          else change(text, plainKeys(raw.slice(0, at)).length);
        }}
      />
    </div>
  );
}
