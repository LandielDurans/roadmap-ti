import type { AreaSpec } from "../blueprintKit";
import { ED_PROJECTS, ED_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec = {
  totals: { topics: 80, hours: 857 },
  topics: ED_TOPICS,
  projects: ED_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
