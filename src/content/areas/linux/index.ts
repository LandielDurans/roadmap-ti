import type { AreaContent } from "@/domain/content";
import { CONTENT_REVISION } from "../../meta";
import { AREA } from "./area";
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

export const AREA_CONTENT: AreaContent | null = {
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
  revision: CONTENT_REVISION,
};
