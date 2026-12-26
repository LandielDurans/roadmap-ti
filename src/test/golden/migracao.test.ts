// @vitest-environment node
// PROVISÓRIO: só durante a passagem para as 20 áreas (docs/pipeline/18). Prova que nenhum texto mudou
// de lugar e que a busca devolve o mesmo. Corrigiu um texto ou mexeu na busca de propósito?
//   npm run golden:textos
// Apague este arquivo e `migracao.json` quando a passagem terminar (fatia 7).
import fs from "node:fs";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { type SearchText, searchTexts } from "@/application/search/searchIndex";
import { unpackTexts } from "@/application/search/searchPack";
import { CONTENT } from "@/content";
import { SEARCH_PACKS } from "@/content/searchPacks";
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { packSiteIndex, unpackSiteIndex } from "@/domain/site-index";
import { migration, searches } from "./capture";

const FILE = path.join(import.meta.dirname, "migracao.json");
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

const now = { ...migration(CONTENT), busca: searches(CONTENT, opened) };
if (process.env.GOLDEN === "textos") fs.writeFileSync(FILE, `${JSON.stringify(now, null, 2)}\n`);
const recorded = JSON.parse(fs.readFileSync(FILE, "utf8")) as typeof now;

it.each(["textos", "plano", "busca"] as const)(
  "%s igual (texto corrigido? rode `npm run golden:textos`)",
  (part) => {
    expect(now[part]).toEqual(recorded[part]);
  },
);

it("busca igual pelo índice leve, com os arquivos baixados e com as áreas abertas", () => {
  expect(searches(INDEX, opened)).toEqual(recorded.busca);
  expect(searches(INDEX, downloaded)).toEqual(recorded.busca);
});

it("controle: só com os títulos, a busca perde resultado", () => {
  expect(searches(INDEX, () => undefined)).not.toEqual(recorded.busca);
});
