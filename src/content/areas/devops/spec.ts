import type { AreaSpec } from "../blueprintKit";
import { DV_PROJECTS, DV_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec = {
  totals: { topics: 83, hours: 774 },
  topics: DV_TOPICS,
  projects: DV_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
