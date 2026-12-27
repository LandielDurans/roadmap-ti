import type { AreaContent } from "@/domain/content";
import { CONTENT_REVISION } from "../../meta";
import { mergeGlossary } from "../blueprintKit";
import { AREA } from "./area";
import { BRIDGES } from "./bridges";
import { QUESTION_CATEGORIES } from "./categories";
import { CHECKLIST } from "./checklist";
import { COURSES } from "./courses";
import { GLOSSARY } from "./glossary";
import { GLOSSARY_AMPLIACAO } from "./glossary-ampliacao";
import { PHASES } from "./phases";
import { PROJECTS } from "./projects";
import { PROJECTS_AMPLIACAO } from "./projects-ampliacao";
import { PROJECTS_MODELOS } from "./projects-modelos";
import { QUESTIONS } from "./questions";
import { QUESTIONS_AMPLIACAO } from "./questions-ampliacao";
import { ROLES } from "./roles";
import { TOPICS } from "./topics";
import { TRACKS } from "./tracks";

export const AREA_CONTENT: AreaContent = {
  area: AREA,
  tracks: TRACKS,
  phases: PHASES,
  topics: TOPICS,
  projects: [...PROJECTS, ...PROJECTS_AMPLIACAO, ...PROJECTS_MODELOS],
  questions: [...QUESTIONS, ...QUESTIONS_AMPLIACAO],
  questionCategories: QUESTION_CATEGORIES,
  glossary: mergeGlossary(GLOSSARY, GLOSSARY_AMPLIACAO),
  roles: ROLES,
  checklist: CHECKLIST,
  courses: COURSES,
  bridges: BRIDGES,
  revision: CONTENT_REVISION,
};
