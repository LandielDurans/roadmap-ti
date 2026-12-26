// Avisos sobre erros que o navegador engole calado: propriedade de CSS que não existe, valor que
// não serve e etiqueta de HTML que ficou aberta.
import { cssLanguage } from "@codemirror/lang-css";
import { htmlLanguage } from "@codemirror/lang-html";

export interface LintNote {
  line: number;
  text: string;
}
const lineAt = (code: string, pos: number) => code.slice(0, pos).split("\n").length;

/** Uma declaração que emenda na linha de baixo: `color: red` e logo depois `padding: 8px`. */
const NO_SEMICOLON = /^\s*([\w-]+)\s*:[^;{}\n]*\n\s*[\w-]+\s*:/;

/** `supports` é `CSS.supports`; `known` diz se a propriedade existe neste navegador. */
export function lintCss(
  code: string,
  supports: (property: string, value: string) => boolean,
): LintNote[] {
  const notes: LintNote[] = [];
  cssLanguage.parser.parse(code).iterate({
    enter(node) {
      const text = code.slice(node.from, node.to);
      const loose = node.name === "RuleSet" && !node.node.getChild("Block");
      if (node.name !== "Declaration" && !loose) return;
      const missing = NO_SEMICOLON.exec(text)?.[1];
      if (missing) {
        notes.push({
          line: lineAt(code, node.from),
          text: `Falta ponto e vírgula no fim de \`${missing}\`.`,
        });
        return false;
      }
      if (loose) return;
      const [, name = "", raw = ""] = /^\s*([\w-]+)\s*:\s*([\s\S]*?);?\s*$/.exec(text) ?? [];
      const value = raw
        .replace(/\s*!important$/i, "")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .trim();
      if (!name || name.startsWith("--") || value === "") return;
      const line = lineAt(code, node.from + text.length - text.trimStart().length);
      if (!supports(name, "inherit"))
        notes.push({
          line,
          text: `\`${name}\` não é uma propriedade do CSS. O navegador ignora a linha.`,
        });
      else if (!/\bvar\(/.test(value) && !supports(name, value))
        notes.push({
          line,
          text: `\`${value}\` não serve para \`${name}\`. O navegador ignora a linha.`,
        });
    },
  });
  return notes;
}

/** Estas podem ficar abertas no HTML: não é erro. */
const OPTIONAL_END =
  /^(?:li|p|td|th|tr|dt|dd|option|optgroup|thead|tbody|tfoot|colgroup|html|head|body)$/i;

export function lintHtml(code: string): LintNote[] {
  const notes: LintNote[] = [];
  htmlLanguage.parser.parse(code).iterate({
    enter(node) {
      if (node.name !== "Element") return;
      const nameOf = (tag: string) => {
        const name = node.node.getChild(tag)?.getChild("TagName");
        return name ? code.slice(name.from, name.to) : null;
      };
      const open = nameOf("OpenTag");
      const close = nameOf("CloseTag");
      if (!open || OPTIONAL_END.test(open)) return;
      const line = lineAt(code, node.from);
      if (close === null) notes.push({ line, text: `\`<${open}>\` abriu e não fechou.` });
      else if (close.toLowerCase() !== open.toLowerCase())
        notes.push({ line, text: `\`<${open}>\` abriu e quem fechou foi \`</${close}>\`.` });
    },
  });
  return notes;
}
