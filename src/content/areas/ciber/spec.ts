import type { AreaSpec } from "../blueprintKit";
import { CS_PROJECTS, CS_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec | null = {
  totals: { topics: 68, hours: 1215 },
  topics: CS_TOPICS,
  projects: CS_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
