import type { AreaContent, SiteContent } from "@/domain/content";
import { BACKEND_AREA } from "./areas/backend";
import { CIBER_AREA } from "./areas/ciber";
import { FRONTEND_AREA } from "./areas/frontend";
import { HARDWARE_AREA } from "./areas/hardware";
import { IA_AREA } from "./areas/ia";
import { LINUX_AREA } from "./areas/linux";
import { CONTENT_REVISION } from "./meta";

/** Na ordem de `Area.order`. */
export const AREAS: AreaContent[] = [
  HARDWARE_AREA,
  BACKEND_AREA,
  FRONTEND_AREA,
  IA_AREA,
  CIBER_AREA,
  LINUX_AREA,
];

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
