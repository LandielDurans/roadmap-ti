// A área Hardware continua nos arquivos de src/content (ids e textos intactos); aqui só ganha
// identidade e entra na lista de áreas (ADR 0010).
import type { AreaContent } from "@/domain/content";
import { CHECKLIST } from "../../checklist";
import { GLOSSARY } from "../../glossary";
import { QUESTION_CATEGORIES, QUESTIONS } from "../../interview";
import { CONTENT_REVISION } from "../../meta";
import { PHASES } from "../../phases";
import { PROJECTS } from "../../projects";
import { ROLES } from "../../roles";
import { TOPICS } from "../../topics";
import { TRACKS } from "../../tracks";
import { AREA } from "./area";
import { BRIDGES } from "./bridges";

export const AREA_CONTENT: AreaContent = {
  area: AREA,
  tracks: TRACKS,
  phases: PHASES,
  topics: TOPICS,
  projects: PROJECTS,
  questions: QUESTIONS,
  questionCategories: QUESTION_CATEGORIES,
  glossary: GLOSSARY,
  roles: ROLES,
  checklist: CHECKLIST,
  courses: [],
  bridges: BRIDGES,
  revision: CONTENT_REVISION,
};
