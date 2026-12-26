import type { AreaSpec } from "../blueprintKit";
import { IA_PROJECTS, IA_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec | null = {
  totals: { topics: 87, hours: 1166 },
  topics: IA_TOPICS,
  projects: IA_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
