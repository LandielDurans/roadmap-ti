// As áreas que estão no site, na ordem do catálogo. Tudo derivado: uma área nova entra em todas as
// conferências de tela sem ninguém editar o e2e.
import fs from "node:fs";
import path from "node:path";
import { AREA_CATALOG } from "../src/domain/areas";
import type { Area } from "../src/domain/content";

const folder = (id: string) => path.resolve(__dirname, "../src/content/areas", id);
/** Só área publicada tem lista de ids gravados. */
const published = (id: string) => fs.existsSync(path.join(folder(id), "saved-ids.json"));
const ids = AREA_CATALOG.map((a) => a.id);

export const AREAS: Area[] = ids
  .filter(published)
  .map((id) => (require(path.join(folder(id), "area.ts")) as { AREA: Area }).AREA);
export const PUBLISHED = AREAS.map((a) => a.id);
export const RESERVED = ids.filter((id) => !published(id));
