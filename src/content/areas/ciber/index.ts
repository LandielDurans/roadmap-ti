import type { AreaContent } from "@/domain/content";
import { CONTENT_REVISION } from "../../meta";
import { AREA } from "./area";
import { BRIDGES } from "./bridges";
import { QUESTION_CATEGORIES } from "./categories";
import { CHECKLIST } from "./checklist";
import { COURSES } from "./courses";
import { GLOSSARY } from "./glossary";
import { PHASES } from "./phases";
import { PROJECTS } from "./projects";
import { QUESTIONS } from "./questions";
import { ROLES } from "./roles";
import { TOPICS } from "./topics";
import { TRACKS } from "./tracks";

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
  courses: COURSES,
  bridges: BRIDGES,
  revision: CONTENT_REVISION,
};
