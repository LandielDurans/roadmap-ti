import type { AreaSpec } from "../blueprintKit";
import { FE_PROJECTS, FE_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec | null = {
  totals: { topics: 54, hours: 652 },
  topics: FE_TOPICS,
  projects: FE_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
