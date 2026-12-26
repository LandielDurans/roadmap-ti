// Registro fixo das 20 áreas. Vai como texto no HTML (layout.tsx), só no servidor: o tema já vale
// antes de qualquer script e não ocupa JavaScript.
import type { AreaRegistry, AreaTheme } from "@/components/area/visual";
import { AREA_IDS } from "@/domain/ids";
import { THEME as analise } from "./analise/theme";
import { THEME as backend } from "./backend/theme";
import { THEME as banco } from "./banco/theme";
import { THEME as ciber } from "./ciber/theme";
import { THEME as ciencia } from "./ciencia/theme";
import { THEME as design } from "./design/theme";
import { THEME as devops } from "./devops/theme";
import { THEME as engdados } from "./engdados/theme";
import { THEME as engia } from "./engia/theme";
import { THEME as fde } from "./fde/theme";
import { THEME as frontend } from "./frontend/theme";
import { THEME as fullstack } from "./fullstack/theme";
import { THEME as hardware } from "./hardware/theme";
import { THEME as ia } from "./ia/theme";
import { THEME as infra } from "./infra/theme";
import { THEME as linux } from "./linux/theme";
import { THEME as pm } from "./pm/theme";
import { THEME as prompts } from "./prompts/theme";
import { THEME as redes } from "./redes/theme";
import { THEME as ux } from "./ux/theme";

export const THEMES: AreaRegistry<AreaTheme> = {
  hardware,
  backend,
  frontend,
  ia,
  ciber,
  linux,
  engia,
  fullstack,
  devops,
  analise,
  engdados,
  ciencia,
  redes,
  infra,
  design,
  banco,
  ux,
  pm,
  fde,
  prompts,
};

/** O atributo repetido no seletor vence o `:root` do site em qualquer ordem de carregamento. */
export const themeCss = (): string =>
  AREA_IDS.flatMap((id) => {
    const theme = THEMES[id];
    if (!theme) return [];
    const tokens = Object.entries(theme).map(([name, value]) => `${name}:${value}`);
    return `[data-area="${id}"][data-area]{${tokens.join(";")}}`;
  }).join("\n");
