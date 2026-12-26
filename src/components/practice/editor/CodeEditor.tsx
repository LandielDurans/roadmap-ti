"use client";
// Editor de código (CodeMirror 6). O texto vive nele: o React só fala com ele pela referência.
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentLess,
  indentMore,
  indentWithTab,
  redo,
  undo,
} from "@codemirror/commands";
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language";
import {
  Compartment,
  EditorState,
  type Extension,
  Prec,
  RangeSetBuilder,
  StateEffect,
  StateField,
} from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  drawSelection,
  EditorView,
  GutterMarker,
  gutterLineClass,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { type Ref, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { type EditorLang, INDENT, loadLanguage, SYMBOLS } from "./languages";

export interface EditorMark {
  line: number;
  column?: number;
}
export interface EditorHandle {
  text(): string;
  /** Troca o texto todo. Continua dando para desfazer. */
  replace(text: string): void;
  mark(at: EditorMark | null): void;
  /** Leva o cursor e o foco para a linha. */
  goTo(at: EditorMark): void;
}

const setMark = StateEffect.define<EditorMark | null>();
const errorGutter = new (class extends GutterMarker {
  override elementClass = "ide-mark-n";
})();

/** Linha do erro: fundo, sublinhado a partir da coluna e sinal no número. Some ao editar a linha. */
const errorMark = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, tr) {
    let next = marks.map(tr.changes);
    if (tr.docChanged) {
      const touched: number[] = [];
      tr.changes.iterChangedRanges((_a, _b, from, to) => {
        const last = tr.newDoc.lineAt(to).number;
        for (let n = tr.newDoc.lineAt(from).number; n <= last; n++) touched.push(n);
      });
      next = next.update({
        filter: (from) => !touched.includes(tr.newDoc.lineAt(from).number),
      });
    }
    for (const e of tr.effects) {
      if (!e.is(setMark)) continue;
      if (!e.value) return Decoration.none;
      const line = tr.state.doc.line(Math.min(Math.max(1, e.value.line), tr.state.doc.lines));
      const ranges = [Decoration.line({ class: "ide-mark-line" }).range(line.from)];
      const lead = line.text.length - line.text.trimStart().length;
      const col = Math.min(Math.max(lead, (e.value.column ?? 1) - 1), line.length);
      const word = /^(?:[\p{L}\p{N}_$]+|\S)/u.exec(line.text.slice(col))?.[0].length ?? 0;
      const from = e.value.column && word > 0 ? line.from + col : line.from + lead;
      const to = e.value.column && word > 0 ? from + word : line.to;
      if (to > from) ranges.push(Decoration.mark({ class: "ide-mark-text" }).range(from, to));
      next = Decoration.set(ranges, true);
    }
    return next;
  },
  provide: (f) => [
    EditorView.decorations.from(f),
    gutterLineClass.compute([f], (state) => {
      const b = new RangeSetBuilder<GutterMarker>();
      state.field(f).between(0, state.doc.length, (from, _to, d) => {
        if (d.spec.class === "ide-mark-line") b.add(from, from, errorGutter);
      });
      return b.finish();
    }),
  ],
});

/** Linha quebrada continua alinhada ao próprio recuo: nada de rolagem lateral no celular. */
const hangingIndent = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = this.build(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged) this.decorations = this.build(u.view);
    }
    build(view: EditorView) {
      const b = new RangeSetBuilder<Decoration>();
      const { tabSize } = view.state;
      for (const { from, to } of view.visibleRanges) {
        for (let pos = from; pos <= to; ) {
          const line = view.state.doc.lineAt(pos);
          const lead = /^\s*/.exec(line.text)?.[0] ?? "";
          const cols = lead.replace(/\t/g, " ".repeat(tabSize)).length;
          if (cols > 0 && cols < 24)
            b.add(
              line.from,
              line.from,
              Decoration.line({ attributes: { style: `--lead:${cols}ch` } }),
            );
          pos = line.to + 1;
        }
      }
      return b.finish();
    }
  },
  { decorations: (v) => v.decorations },
);

const colors = HighlightStyle.define([
  { tag: [t.comment, t.docComment], class: "ide-tok-c" },
  { tag: [t.keyword, t.modifier, t.tagName, t.self, t.null, t.bool, t.meta], class: "ide-tok-k" },
  { tag: [t.string, t.special(t.string), t.regexp, t.character], class: "ide-tok-s" },
  { tag: [t.number, t.unit, t.color, t.atom, t.typeName, t.attributeName], class: "ide-tok-n" },
  { tag: [t.definition(t.variableName), t.propertyName, t.className], class: "ide-tok-d" },
  { tag: t.invalid, class: "ide-tok-e" },
]);

// Aqui e não em pratica.css: o tema do CodeMirror não fica em camada e venceria qualquer @layer.
const theme = EditorView.theme(
  {
    "&": { color: "var(--color-text)", backgroundColor: "transparent" },
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      fontVariantLigatures: "none",
      lineHeight: "1.65",
      overscrollBehavior: "auto",
    },
    ".cm-content": { padding: "12px 0", caretColor: "var(--focus-ring)" },
    ".cm-line": {
      padding: "0 14px 0 calc(10px + var(--lead, 0ch))",
      textIndent: "calc(var(--lead, 0ch) * -1)",
    },
    ".cm-gutters": {
      backgroundColor: "transparent",
      color: "var(--color-text-subtle)",
      border: "none",
    },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 6px 0 12px", minWidth: "36px" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
    "&.cm-focused .cm-activeLine": { backgroundColor: "rgba(255, 255, 255, 0.035)" },
    "&.cm-focused .cm-activeLineGutter": { color: "var(--color-text)" },
    ".cm-cursor": { borderLeft: "2px solid var(--focus-ring)" },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection":
      { backgroundColor: "var(--selection)" },
    "&.cm-focused .cm-matchingBracket": {
      backgroundColor: "transparent",
      outline: "1px solid var(--color-primary-text)",
      borderRadius: "2px",
    },
    "&.cm-focused .cm-nonmatchingBracket": {
      backgroundColor: "transparent",
      outline: "1px solid var(--color-danger)",
    },
    ".cm-tooltip": {
      backgroundColor: "var(--color-surface-3)",
      border: "1px solid var(--color-line-strong)",
      borderRadius: "var(--radius-sm)",
      overflow: "hidden",
    },
    ".cm-tooltip.cm-tooltip-autocomplete > ul": {
      fontFamily: "var(--font-mono)",
      fontSize: "14px",
      maxHeight: "12em",
    },
    ".cm-tooltip.cm-tooltip-autocomplete > ul > li": { padding: "5px 10px", lineHeight: "1.5" },
    ".cm-tooltip-autocomplete ul li[aria-selected]": {
      background: "var(--color-primary-strong)",
      color: "#fff",
    },
    ".cm-completionDetail": { color: "var(--color-text-muted)", fontStyle: "normal" },
  },
  { dark: true },
);

const PHRASES = EditorState.phrases.of({
  "Control character": "Caractere de controle",
  Completions: "Sugestões",
  "Selection deleted": "Seleção apagada",
});

const noTranslate = EditorView.contentAttributes.of({
  translate: "no",
  autocapitalize: "off",
  autocorrect: "off",
  spellcheck: "false",
});

export default function CodeEditor({
  ref,
  initial,
  lang,
  label,
  setup,
  readOnly = false,
  minLines = 6,
  onChange,
  onRun,
  onVerify,
}: {
  ref?: Ref<EditorHandle>;
  initial: string;
  lang: EditorLang;
  label: string;
  /** sql: `CREATE TABLE` do exercício, para sugerir tabelas e colunas. */
  setup?: string;
  readOnly?: boolean;
  minLines?: number;
  onChange?(text: string): void;
  onRun?(): void;
  onVerify?(): void;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const [focused, setFocused] = useState(false);
  // O editor nasce uma vez; as funções mudam a cada render e ele lê sempre a última.
  const latest = useRef({ onChange, onRun, onVerify });
  latest.current = { onChange, onRun, onVerify };
  const first = useRef({ initial, lang, label, setup, readOnly });

  useEffect(() => {
    const parent = box.current;
    if (!parent) return;
    const o = first.current;
    const language = new Compartment();
    const press = (key: "onRun" | "onVerify") => () => {
      latest.current[key]?.();
      return latest.current[key] !== undefined;
    };
    const extensions: Extension[] = [
      Prec.highest(
        keymap.of([
          { key: "Mod-Enter", run: press("onVerify") },
          { key: "Alt-Enter", run: press("onRun") },
        ]),
      ),
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightSpecialChars(),
      history(),
      drawSelection(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      // Enter só aceita uma sugestão escolhida com a seta: quem quer pular linha pula.
      autocompletion({ selectOnOpen: false, icons: false, maxRenderedOptions: 40 }),
      highlightActiveLine(),
      EditorView.lineWrapping,
      hangingIndent,
      errorMark,
      syntaxHighlighting(colors),
      theme,
      PHRASES,
      noTranslate,
      EditorState.tabSize.of(INDENT[o.lang]),
      indentUnit.of(" ".repeat(INDENT[o.lang])),
      EditorState.readOnly.of(o.readOnly),
      EditorView.contentAttributes.of({
        "aria-label": o.label,
        "aria-describedby": `${id}-tab`,
      }),
      keymap.of([
        ...closeBracketsKeymap,
        ...completionKeymap,
        ...defaultKeymap,
        ...historyKeymap,
        // Esc e depois Tab sai do editor: é do próprio CodeMirror.
        ...(o.readOnly ? [] : [indentWithTab]),
      ]),
      language.of([]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) latest.current.onChange?.(u.state.doc.toString());
        if (u.focusChanged) setFocused(u.view.hasFocus);
      }),
    ];
    const v = new EditorView({
      parent,
      state: EditorState.create({ doc: o.initial, extensions }),
    });
    view.current = v;
    loadLanguage(o.lang, o.setup).then(
      (l) => {
        if (view.current === v) v.dispatch({ effects: language.reconfigure(l) });
      },
      // Sem a gramática o editor continua funcionando, só que sem cores.
      () => {},
    );
    return () => {
      view.current = null;
      v.destroy();
    };
  }, [id]);

  useImperativeHandle(
    ref,
    () => ({
      text: () => view.current?.state.doc.toString() ?? first.current.initial,
      replace(text) {
        const v = view.current;
        if (v) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: text } });
      },
      mark(at) {
        view.current?.dispatch({ effects: setMark.of(at) });
      },
      goTo(at) {
        const v = view.current;
        if (!v) return;
        const line = v.state.doc.line(Math.min(Math.max(1, at.line), v.state.doc.lines));
        const pos = Math.min(line.to, line.from + Math.max(0, (at.column ?? 1) - 1));
        v.dispatch({
          selection: { anchor: pos },
          effects: EditorView.scrollIntoView(pos, { y: "center" }),
        });
        v.focus();
      },
    }),
    [],
  );

  /** Botões da barra do celular: agem sem tirar o foco nem fechar o teclado. */
  const act = (f: (v: EditorView) => void) => () => {
    const v = view.current;
    if (!v) return;
    f(v);
    v.focus();
  };
  const insert = (text: string) =>
    act((v) => {
      v.dispatch(v.state.replaceSelection(text), { userEvent: "input.type", scrollIntoView: true });
    });

  return (
    <div className="ide-editor" data-readonly={readOnly || undefined}>
      <div
        ref={box}
        className="ide-code"
        style={{ "--min-lines": minLines } as React.CSSProperties}
      />
      <p id={`${id}-tab`} className="ide-tab-hint" data-on={focused || undefined}>
        {readOnly
          ? "Arquivo só para leitura."
          : "Tab recua a linha. Para sair do editor com o teclado: Esc e depois Tab."}
      </p>
      {readOnly ? null : (
        <div
          className="ide-keys"
          role="toolbar"
          aria-label="Sinais e atalhos de escrita"
          // Sem isto o toque tiraria o foco do editor e o teclado do celular fecharia.
          onPointerDown={(e) => e.preventDefault()}
        >
          <button type="button" tabIndex={-1} aria-label="Desfazer" onClick={act(undo)}>
            <Icon name="reset" size={18} />
          </button>
          <button type="button" tabIndex={-1} aria-label="Refazer" onClick={act(redo)}>
            <Icon name="reset" size={18} className="ide-flip" />
          </button>
          <button type="button" tabIndex={-1} aria-label="Recuar" onClick={act(indentMore)}>
            ⇥
          </button>
          <button type="button" tabIndex={-1} aria-label="Tirar o recuo" onClick={act(indentLess)}>
            ⇤
          </button>
          {SYMBOLS[lang].map((s) => (
            <button
              key={s}
              type="button"
              tabIndex={-1}
              aria-label={`Inserir ${s}`}
              onClick={insert(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
