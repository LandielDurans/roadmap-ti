import type { Topic } from "@/domain/content";
import { CS_FASE_00 } from "./cs-fase-00";
import { CS_FASE_01 } from "./cs-fase-01";
import { CS_FASE_02 } from "./cs-fase-02";
import { CS_FASE_03 } from "./cs-fase-03";
import { CS_FASE_04 } from "./cs-fase-04";
import { CS_FASE_05 } from "./cs-fase-05";
import { CS_FASE_06 } from "./cs-fase-06";
import { CS_FASE_07 } from "./cs-fase-07";
import { CS_FASE_08 } from "./cs-fase-08";
import { CS_FASE_09 } from "./cs-fase-09";
import { CS_FASE_10 } from "./cs-fase-10";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...CS_FASE_00,
  ...CS_FASE_01,
  ...CS_FASE_02,
  ...CS_FASE_03,
  ...CS_FASE_04,
  ...CS_FASE_05,
  ...CS_FASE_06,
  ...CS_FASE_07,
  ...CS_FASE_08,
  ...CS_FASE_09,
  ...CS_FASE_10,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "cs-fase-0": CS_FASE_00,
  "cs-fase-1": CS_FASE_01,
  "cs-fase-2": CS_FASE_02,
  "cs-fase-3": CS_FASE_03,
  "cs-fase-4": CS_FASE_04,
  "cs-fase-5": CS_FASE_05,
  "cs-fase-6": CS_FASE_06,
  "cs-fase-7": CS_FASE_07,
  "cs-fase-8": CS_FASE_08,
  "cs-fase-9": CS_FASE_09,
  "cs-fase-10": CS_FASE_10,
};
