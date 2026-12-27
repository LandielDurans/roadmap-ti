// Conteúdo de uma área, baixado uma vez, quando a pessoa precisa dele.
import { AREA_LOADERS } from "@/content/areas/loaders";
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";

const ready = new Map<AreaId, AreaContent>();
const pending = new Map<AreaId, Promise<AreaContent>>();

/** Já baixado: a tela abre direto, sem passar por "carregando". */
export const readyArea = (id: AreaId): AreaContent | undefined => ready.get(id);

/** Rejeita se a rede falhar; chamar de novo repete. */
export function loadArea(id: AreaId): Promise<AreaContent> {
  const have = ready.get(id);
  if (have) return Promise.resolve(have);
  let loading = pending.get(id);
  if (!loading) {
    loading = AREA_LOADERS[id]()
      .then(({ AREA_CONTENT }) => {
        if (!AREA_CONTENT) throw new Error(`área reservada, sem conteúdo: ${id}`);
        ready.set(id, AREA_CONTENT);
        return AREA_CONTENT;
      })
      .finally(() => pending.delete(id));
    pending.set(id, loading);
  }
  return loading;
}

/** Só testes: estas áreas já chegaram, e nenhuma outra. */
export function seedAreas(contents: readonly AreaContent[]): void {
  ready.clear();
  pending.clear();
  for (const c of contents) ready.set(c.area.id, c);
}
