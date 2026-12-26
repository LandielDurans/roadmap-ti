"use client";
// Telas cheias que um comando abre: o nano e o paginador (less, man). As teclas são as de verdade,
// e cada uma tem um botão: no celular não há Ctrl.
import { type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Screen } from "@/engines/shell";

interface EditorProps {
  screen: Screen;
  onAnswer(save: string | null, stay?: boolean): void;
}

export function Editor({ screen, onAnswer }: EditorProps) {
  const area = useRef<HTMLTextAreaElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(screen.text);
  /** O que já está no disco. */
  const [clean, setClean] = useState(screen.text);
  const [ask, setAsk] = useState<"sair" | "buscar" | null>(null);
  const [query, setQuery] = useState("");
  const [note, setNote] = useState(screen.note);
  const cutText = useRef("");
  const cutting = useRef(false);
  const place = useRef<number | null>(null);
  const dirty = text !== clean;

  useEffect(() => {
    area.current?.focus({ preventScroll: true });
    area.current?.setSelectionRange(0, 0);
  }, []);
  useEffect(() => {
    if (ask === "buscar") search.current?.focus({ preventScroll: true });
    else area.current?.focus({ preventScroll: true });
  }, [ask]);
  // Depois de gravar, a máquina responde com o texto do disco e o aviso.
  useEffect(() => {
    setNote(screen.note);
    if (screen.note?.startsWith("Wrote")) setClean(screen.text);
  }, [screen]);
  useLayoutEffect(() => {
    if (place.current !== null) area.current?.setSelectionRange(place.current, place.current);
    place.current = null;
  });

  const withEnd = () => (text === "" || text.endsWith("\n") ? text : `${text}\n`);
  const save = () => {
    const full = withEnd();
    setText(full);
    onAnswer(full, true);
  };
  const leave = () => (dirty ? setAsk("sair") : onAnswer(null));
  const cutLine = () => {
    const t = area.current;
    if (!t || screen.readOnly) return;
    const { selectionStart: a, selectionEnd: b } = t;
    const from = a === b ? text.lastIndexOf("\n", a - 1) + 1 : a;
    const next = text.indexOf("\n", b);
    const to = a === b ? (next < 0 ? text.length : next + 1) : b;
    // Recortes seguidos se juntam, como no nano.
    cutText.current = (cutting.current ? cutText.current : "") + text.slice(from, to);
    place.current = from;
    setText(text.slice(0, from) + text.slice(to));
    cutting.current = true;
  };
  const paste = () => {
    const at = area.current?.selectionStart ?? text.length;
    if (cutText.current === "" || screen.readOnly) return;
    place.current = at + cutText.current.length;
    setText(text.slice(0, at) + cutText.current + text.slice(at));
  };
  const find = () => {
    const t = area.current;
    if (!t || query === "") return setAsk(null);
    const low = text.toLowerCase();
    const at = low.indexOf(query.toLowerCase(), t.selectionEnd);
    const hit = at >= 0 ? at : low.indexOf(query.toLowerCase());
    setAsk(null);
    if (hit < 0) return setNote(`"${query}" not found`);
    setNote(at >= 0 ? undefined : "Search Wrapped");
    requestAnimationFrame(() => {
      t.focus({ preventScroll: true });
      t.setSelectionRange(hit, hit + query.length);
      const line = text.slice(0, hit).split("\n").length;
      t.scrollTop = Math.max(0, line - 4) * Number.parseFloat(getComputedStyle(t).lineHeight);
    });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (ask === "sair") {
      const k = e.key.toLowerCase();
      if (k === "y" || k === "s") onAnswer(withEnd());
      else if (k === "n") onAnswer(null);
      else if (k === "escape" || (e.ctrlKey && k === "c")) setAsk(null);
      else if (k === "tab") return;
      e.preventDefault();
      return;
    }
    if (ask === "buscar") {
      if (e.key === "Enter") find();
      else if (e.key === "Escape" || (e.ctrlKey && e.key === "c")) setAsk(null);
      else return;
      e.preventDefault();
      return;
    }
    const key = e.ctrlKey && !e.altKey && !e.metaKey ? e.key.toLowerCase() : e.key;
    const act: Record<string, () => void> = e.ctrlKey
      ? { o: save, s: save, x: leave, k: cutLine, u: paste, w: () => setAsk("buscar") }
      : { F6: () => setAsk("buscar"), F2: leave, F3: save };
    if (key !== "k" && key !== "Control") cutting.current = false;
    const run = act[key];
    // Com texto selecionado, Ctrl+X é recortar para fora do terminal.
    if (!run || (key === "x" && area.current?.selectionStart !== area.current?.selectionEnd))
      return;
    e.preventDefault();
    run();
  };

  const name = screen.title;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: só ouve os atalhos vindos de dentro
    <div className="term-screen" onKeyDown={onKeyDown}>
      <p className="term-screen-bar">
        <span>GNU nano 7.2</span>
        <b>{name}</b>
        <span>{dirty ? "Modified" : ""}</span>
      </p>
      <textarea
        ref={area}
        className="term-editor"
        value={text}
        readOnly={screen.readOnly}
        aria-label={`Editor nano, arquivo ${name}. Ctrl+O grava, Ctrl+X sai`}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
        onChange={(e) => {
          setText(e.target.value);
          setNote(undefined);
        }}
      />
      <div className="term-status" role="status">
        {ask === "sair" ? (
          <span>Save modified buffer?</span>
        ) : note ? (
          <span>[ {note} ]</span>
        ) : null}
      </div>
      {ask === "buscar" ? (
        <label className="term-find">
          Search:
          <input
            ref={search}
            value={query}
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" onClick={find}>
            Buscar
          </button>
        </label>
      ) : null}
      <div className="term-menu">
        {ask === "sair" ? (
          <>
            <Key k="Y" label="Gravar e sair" onPress={() => onAnswer(withEnd())} />
            <Key k="N" label="Sair sem gravar" onPress={() => onAnswer(null)} />
            <Key k="^C" label="Voltar" onPress={() => setAsk(null)} />
          </>
        ) : (
          <>
            {screen.readOnly ? null : <Key k="^O" label="Gravar" onPress={save} />}
            <Key k="^X" label="Sair" onPress={leave} />
            <Key k="F6" label="Buscar" onPress={() => setAsk("buscar")} />
            {screen.readOnly ? null : (
              <>
                <Key k="^K" label="Recortar linha" onPress={cutLine} />
                <Key k="^U" label="Colar" onPress={paste} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const Key = ({ k, label, onPress }: { k: string; label: string; onPress(): void }) => (
  // Não tira o foco do texto: no celular o teclado continua aberto.
  <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={onPress}>
    <kbd>{k}</kbd> {label}
  </button>
);

export function Pager({ screen, onClose }: { screen: Screen; onClose(): void }) {
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [asking, setAsking] = useState(false);
  const [hit, setHit] = useState(-1);
  const [end, setEnd] = useState(false);
  const lines = screen.text.replace(/\n$/, "").split("\n");

  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (asking) field.current?.focus({ preventScroll: true });
  }, [asking]);
  useEffect(() => {
    const el = box.current;
    if (el) setEnd(el.scrollHeight <= el.clientHeight + 4);
  }, []);
  const line = () => Number.parseFloat(getComputedStyle(box.current as Element).lineHeight) || 20;
  const by = (px: number) => box.current?.scrollBy({ top: px });
  const screenful = () => (box.current?.clientHeight ?? 200) - line();
  const seek = (dir: 1 | -1, from = hit) => {
    if (query === "") return;
    const low = query.toLowerCase();
    for (let i = from + dir; i >= 0 && i < lines.length; i += dir)
      if (lines[i]?.toLowerCase().includes(low)) {
        setHit(i);
        if (box.current) box.current.scrollTop = Math.max(0, i - 1) * line();
        return;
      }
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (asking) {
      if (e.key === "Enter") {
        setAsking(false);
        box.current?.focus({ preventScroll: true });
        seek(1, -1);
      } else if (e.key === "Escape") {
        setAsking(false);
        box.current?.focus({ preventScroll: true });
      } else return;
      e.preventDefault();
      return;
    }
    if (e.metaKey || e.altKey || (e.ctrlKey && !/^[cfb]$/.test(e.key))) return;
    const act: Record<string, () => void> = {
      q: onClose,
      Q: onClose,
      c: () => e.ctrlKey && onClose(),
      " ": () => by(screenful()),
      f: () => by(screenful()),
      PageDown: () => by(screenful()),
      b: () => by(-screenful()),
      PageUp: () => by(-screenful()),
      Enter: () => by(line()),
      j: () => by(line()),
      ArrowDown: () => by(line()),
      k: () => by(-line()),
      ArrowUp: () => by(-line()),
      g: () => box.current?.scrollTo({ top: 0 }),
      Home: () => box.current?.scrollTo({ top: 0 }),
      G: () => box.current?.scrollTo({ top: box.current.scrollHeight }),
      End: () => box.current?.scrollTo({ top: box.current.scrollHeight }),
      "/": () => setAsking(true),
      n: () => seek(1),
      N: () => seek(-1),
    };
    const run = act[e.key];
    if (!run || (e.key === "c" && !e.ctrlKey)) return;
    e.preventDefault();
    run();
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: só ouve os atalhos vindos de dentro
    <div className="term-screen" onKeyDown={onKeyDown}>
      {/* biome-ignore lint/a11y/useSemanticElements: texto longo que rola pelo teclado */}
      <div
        ref={box}
        className="term-pager"
        role="region"
        aria-label={`${screen.title}. Espaço avança, q sai`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: precisa do foco para rolar pelo teclado
        tabIndex={0}
        onScroll={(e) => {
          const t = e.currentTarget;
          setEnd(t.scrollTop + t.clientHeight >= t.scrollHeight - 4);
        }}
      >
        <pre>
          {lines.map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: linhas de um texto que não muda
            <span key={i} data-hit={i === hit || undefined}>
              {`${l}\n`}
            </span>
          ))}
        </pre>
      </div>
      {asking ? (
        <label className="term-find">
          <span className="sr-only">Buscar no texto</span>
          <span aria-hidden="true">/</span>
          <input
            ref={field}
            value={query}
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      ) : (
        <p className="term-status">{end ? "(END)" : ":"}</p>
      )}
      <div className="term-menu">
        <Key k="q" label="Sair" onPress={onClose} />
        <Key k="espaço" label="Avançar" onPress={() => by(screenful())} />
        <Key k="b" label="Voltar" onPress={() => by(-screenful())} />
        <Key k="/" label="Buscar" onPress={() => setAsking(true)} />
        {query && !asking ? <Key k="n" label="Próximo" onPress={() => seek(1)} /> : null}
      </div>
    </div>
  );
}
