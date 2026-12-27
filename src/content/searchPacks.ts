// Arquivos de texto da busca, montados no build. O hash no nome deixa o arquivo ficar em cache para
// sempre: texto novo, endereço novo. Só servidor: importa o conteúdo inteiro.
import { createHash } from "node:crypto";
import { searchTexts } from "@/application/search/searchIndex";
import { packScript } from "@/application/search/searchPack";
import type { AreaId } from "@/domain/ids";
import { AREAS } from "./index";

export interface SearchPack {
  area: AreaId;
  /** `<área>.<hash>.js` */
  file: string;
  script: string;
}

export const SEARCH_PACKS: readonly SearchPack[] = AREAS.map((content) => {
  const area = content.area.id;
  const script = packScript(area, searchTexts(content));
  const hash = createHash("sha256").update(script).digest("hex").slice(0, 10);
  return { area, file: `${area}.${hash}.js`, script };
});
