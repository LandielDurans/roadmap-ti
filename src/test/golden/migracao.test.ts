// @vitest-environment node
// PROVISÓRIO: só durante a passagem para as 20 áreas (docs/pipeline/18). Prova que nenhum texto mudou
// de lugar e que a busca devolve o mesmo. Corrigiu um texto ou mexeu na busca de propósito?
//   npm run golden:textos
// Apague este arquivo e `migracao.json` quando a passagem terminar (fatia 7).
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { CONTENT } from "@/content";
import { migration } from "./capture";

const FILE = path.join(import.meta.dirname, "migracao.json");
const now = migration(CONTENT);
if (process.env.GOLDEN === "textos") fs.writeFileSync(FILE, `${JSON.stringify(now, null, 2)}\n`);
const recorded = JSON.parse(fs.readFileSync(FILE, "utf8")) as typeof now;

it.each(["textos", "plano", "busca"] as const)(
  "%s igual (texto corrigido? rode `npm run golden:textos`)",
  (part) => {
    expect(now[part]).toEqual(recorded[part]);
  },
);
