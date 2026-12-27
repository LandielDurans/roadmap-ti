import type { AreaSpec } from "../blueprintKit";
import { AE_PROJECTS, AE_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec = {
  totals: { topics: 82, hours: 1000 },
  topics: AE_TOPICS,
  projects: AE_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
