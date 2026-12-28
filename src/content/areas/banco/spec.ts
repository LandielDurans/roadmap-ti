import type { AreaSpec } from "../blueprintKit";
import { BD_PROJECTS, BD_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec = {
  totals: { topics: 84, hours: 810 },
  topics: BD_TOPICS,
  projects: BD_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
