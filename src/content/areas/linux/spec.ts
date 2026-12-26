import type { AreaSpec } from "../blueprintKit";
import { LX_PROJECTS, LX_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec | null = {
  totals: { topics: 64, hours: 809 },
  topics: LX_TOPICS,
  projects: LX_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
