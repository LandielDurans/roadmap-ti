// Registro fixo das 20 áreas, um arquivo baixado por área. É a única porta do cliente para o conteúdo:
// importar `@/content` de um componente poria as 20 na primeira carga (o lint barra).
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";

export const AREA_LOADERS = {
  hardware: () => import("./hardware"),
  backend: () => import("./backend"),
  frontend: () => import("./frontend"),
  ia: () => import("./ia"),
  ciber: () => import("./ciber"),
  linux: () => import("./linux"),
  engia: () => import("./engia"),
  fullstack: () => import("./fullstack"),
  devops: () => import("./devops"),
  analise: () => import("./analise"),
  engdados: () => import("./engdados"),
  ciencia: () => import("./ciencia"),
  redes: () => import("./redes"),
  infra: () => import("./infra"),
  design: () => import("./design"),
  banco: () => import("./banco"),
  ux: () => import("./ux"),
  pm: () => import("./pm"),
  fde: () => import("./fde"),
  prompts: () => import("./prompts"),
} as const satisfies Record<AreaId, () => Promise<{ AREA_CONTENT: AreaContent | null }>>;

type ContentOf<K extends AreaId> = Awaited<ReturnType<(typeof AREA_LOADERS)[K]>>["AREA_CONTENT"];
/** Áreas com conteúdo. Os registros de tema, personagem, desenhos e blueprint exigem uma entrada de cada. */
export type PublishedArea = {
  [K in AreaId]: ContentOf<K> extends null ? never : K;
}[AreaId];
