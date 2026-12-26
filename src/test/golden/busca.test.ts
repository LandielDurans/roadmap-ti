// @vitest-environment node
// A busca devolve o mesmo por qualquer caminho: com o texto das áreas abertas, com o texto baixado em
// `busca/<área>.js`, pelo conteúdo inteiro ou pelo índice leve da primeira carga.
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { type SearchText, searchTexts } from "@/application/search/searchIndex";
import { unpackTexts } from "@/application/search/searchPack";
import { CONTENT } from "@/content";
import { SEARCH_PACKS } from "@/content/searchPacks";
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { packSiteIndex, unpackSiteIndex } from "@/domain/site-index";
import { searches } from "./capture";

/** Texto de cada área, das duas formas em que ele chega à busca do site. */
const byArea = (read: (a: AreaContent) => readonly SearchText[]) => {
  const map = new Map(CONTENT.areas.map((a) => [a.area.id, read(a)]));
  return (id: AreaId) => map.get(id);
};
const opened = byArea(searchTexts);
/** Roda o arquivo como o navegador rodaria. */
const downloaded = byArea(({ area }) => {
  const pack = SEARCH_PACKS.find((p) => p.area === area.id);
  const self: { __busca?: Record<string, string> } = {};
  runInNewContext(pack?.script ?? "", { self });
  return unpackTexts(self.__busca?.[area.id] ?? "");
});
const INDEX = unpackSiteIndex(packSiteIndex(CONTENT, { allowedDomains: 0, searchFiles: {} }));
const reference = searches(CONTENT, opened);

it("igual pelo índice leve, com os arquivos baixados e com as áreas abertas", () => {
  expect(searches(INDEX, opened)).toEqual(reference);
  expect(searches(INDEX, downloaded)).toEqual(reference);
});

it("controle: só com os títulos, a busca perde resultado", () => {
  expect(searches(INDEX, () => undefined)).not.toEqual(reference);
});
