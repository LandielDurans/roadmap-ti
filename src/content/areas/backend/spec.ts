import type { AreaSpec } from "../blueprintKit";
import { BE_PROJECTS, BE_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec | null = {
  totals: { topics: 60, hours: 1229 },
  topics: BE_TOPICS,
  projects: BE_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
