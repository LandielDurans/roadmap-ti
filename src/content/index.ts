// Registro fixo das 20 áreas: a branch de uma área só mexe em `areas/<id>/`.
import type { AreaContent, SiteContent } from "@/domain/content";
import { AREA_IDS, type AreaId } from "@/domain/ids";
import { AREA_CONTENT as analise } from "./areas/analise";
import { AREA_CONTENT as backend } from "./areas/backend";
import { AREA_CONTENT as banco } from "./areas/banco";
import { AREA_CONTENT as ciber } from "./areas/ciber";
import { AREA_CONTENT as ciencia } from "./areas/ciencia";
import { AREA_CONTENT as design } from "./areas/design";
import { AREA_CONTENT as devops } from "./areas/devops";
import { AREA_CONTENT as engdados } from "./areas/engdados";
import { AREA_CONTENT as engia } from "./areas/engia";
import { AREA_CONTENT as fde } from "./areas/fde";
import { AREA_CONTENT as frontend } from "./areas/frontend";
import { AREA_CONTENT as fullstack } from "./areas/fullstack";
import { AREA_CONTENT as hardware } from "./areas/hardware";
import { AREA_CONTENT as ia } from "./areas/ia";
import { AREA_CONTENT as infra } from "./areas/infra";
import { AREA_CONTENT as linux } from "./areas/linux";
import { AREA_CONTENT as pm } from "./areas/pm";
import { AREA_CONTENT as prompts } from "./areas/prompts";
import { AREA_CONTENT as redes } from "./areas/redes";
import { AREA_CONTENT as ux } from "./areas/ux";
import { CONTENT_REVISION } from "./meta";

/** `null` é vaga reservada. */
export const AREA_CONTENTS: Readonly<Record<AreaId, AreaContent | null>> = {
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

/** Áreas publicadas, na ordem do catálogo. */
export const AREAS: AreaContent[] = AREA_IDS.flatMap((id) => AREA_CONTENTS[id] ?? []);

/** Site inteiro: `areas` para as telas; os campos somados para busca, validação e importação. */
export const CONTENT: SiteContent = {
  areas: AREAS,
  tracks: AREAS.flatMap((a) => a.tracks),
  phases: AREAS.flatMap((a) => a.phases),
  topics: AREAS.flatMap((a) => a.topics),
  projects: AREAS.flatMap((a) => a.projects),
  questions: AREAS.flatMap((a) => a.questions),
  glossary: AREAS.flatMap((a) => a.glossary),
  roles: AREAS.flatMap((a) => a.roles),
  checklist: AREAS.flatMap((a) => a.checklist),
  revision: CONTENT_REVISION,
};
