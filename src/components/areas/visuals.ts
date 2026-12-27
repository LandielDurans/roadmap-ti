// Registro fixo das 20 áreas: os desenhos de cada uma descem com o conteúdo dela.
import type { AreaRegistry, AreaVisual } from "@/components/area/visual";
import type { AreaId } from "@/domain/ids";

export const AREA_VISUALS: {
  readonly [K in AreaId]: () => Promise<{ VISUAL: AreaRegistry<AreaVisual>[K] }>;
} = {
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
};
