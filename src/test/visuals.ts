// Os desenhos de todas as áreas publicadas, já baixados.
import type { AreaVisual } from "@/components/area/visual";
import { AREA_VISUALS } from "@/components/areas/visuals";
import { AREAS } from "@/content";
import type { AreaId } from "@/domain/ids";

const load = async (id: AreaId) => {
  const { VISUAL } = await AREA_VISUALS[id]();
  if (!VISUAL) throw new Error(`área publicada sem desenhos: ${id}`);
  return [id, VISUAL] as const;
};
export const VISUALS: readonly (readonly [AreaId, AreaVisual])[] = await Promise.all(
  AREAS.map((a) => load(a.area.id)),
);
