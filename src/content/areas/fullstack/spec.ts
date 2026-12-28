import type { AreaSpec } from "../blueprintKit";
import { FS_PROJECTS, FS_TOPICS } from "./blueprint";
import { COURSE_DOMAINS } from "./courses";
import { DOMAINS } from "./domains";
import { TOPICS_BY_FILE } from "./topics";

export const SPEC: AreaSpec = {
  totals: { topics: 83, hours: 694 },
  topics: FS_TOPICS,
  projects: FS_PROJECTS,
  files: TOPICS_BY_FILE,
  domains: DOMAINS,
  courseDomains: COURSE_DOMAINS,
};
