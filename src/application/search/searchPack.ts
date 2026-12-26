// Texto da busca, um arquivo por área, pedido quando a pessoa começa a digitar. É um <script> e não um
// `fetch` porque o site também abre por `file://` e dentro de um iframe sem CORS, onde `fetch` falha.
import { readyArea } from "@/application/content/loadArea";
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { type SearchText, searchTexts } from "./searchIndex";

declare global {
  interface Window {
    /** Área → texto, preenchido pelos arquivos `busca/<área>.<hash>.js`. */
    __busca?: Partial<Record<AreaId, string>>;
  }
}

/** Corpo do arquivo. O texto normalizado não tem tabulação nem quebra: elas separam os campos. */
export function packScript(area: AreaId, texts: readonly SearchText[]): string {
  const text = texts.map((t) => t.join("\t")).join("\n");
  return `(self.__busca??={})[${JSON.stringify(area)}]=${JSON.stringify(text)};\n`;
}
export function unpackTexts(text: string): SearchText[] {
  return text.split("\n").map((line) => {
    const [secondary = "", body = ""] = line.split("\t");
    return [secondary, body];
  });
}

const packs = new Map<AreaId, readonly SearchText[]>();
const pending = new Map<AreaId, Promise<void>>();
const opened = new WeakMap<AreaContent, readonly SearchText[]>();

/** Área já aberta dispensa o arquivo: o texto sai do conteúdo dela. */
export function readyTexts(area: AreaId): readonly SearchText[] | undefined {
  const pack = packs.get(area);
  const content = readyArea(area);
  if (pack || !content) return pack;
  const texts = opened.get(content) ?? searchTexts(content);
  opened.set(content, texts);
  return texts;
}

/** Rejeita se o arquivo não chegar; chamar de novo repete. */
export function loadTexts(area: AreaId, file: string): Promise<void> {
  let loading = pending.get(area);
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `./${file}`;
      const settle = () => {
        script.remove();
        const text = window.__busca?.[area];
        if (text === undefined) return reject(new Error(`texto da busca não chegou: ${file}`));
        packs.set(area, unpackTexts(text));
        delete window.__busca?.[area];
        resolve();
      };
      script.onload = settle;
      script.onerror = settle;
      document.head.append(script);
    }).finally(() => pending.delete(area));
    pending.set(area, loading);
  }
  return loading;
}

/** Só testes: esquece os arquivos já baixados. */
export function forgetTexts(): void {
  packs.clear();
  pending.clear();
}
