import type { ContentBundle } from "@/domain/content";
import { CHECKLIST } from "./checklist";
import { GLOSSARY } from "./glossary";
import { QUESTIONS } from "./interview";
import { CONTENT_REVISION } from "./meta";
import { PHASES } from "./phases";
import { PROJECTS } from "./projects";
import { ROLES } from "./roles";
import { TOPICS } from "./topics";
import { TRACKS } from "./tracks";

export const CONTENT: ContentBundle = {
  tracks: TRACKS,
  phases: PHASES,
  topics: TOPICS,
  projects: PROJECTS,
  questions: QUESTIONS,
  glossary: GLOSSARY,
  roles: ROLES,
  checklist: CHECKLIST,
  revision: CONTENT_REVISION,
};
