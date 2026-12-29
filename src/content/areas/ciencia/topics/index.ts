import type { Topic } from "@/domain/content";
import { DT_FASE_00 } from "./dt-fase-00";
import { DT_FASE_01 } from "./dt-fase-01";
import { DT_FASE_02 } from "./dt-fase-02";
import { DT_FASE_03 } from "./dt-fase-03";
import { DT_FASE_04 } from "./dt-fase-04";
import { DT_FASE_05 } from "./dt-fase-05";
import { DT_FASE_06 } from "./dt-fase-06";
import { DT_FASE_07 } from "./dt-fase-07";
import { DT_FASE_08 } from "./dt-fase-08";
import { DT_FASE_09 } from "./dt-fase-09";
import { DT_FASE_10 } from "./dt-fase-10";
import { DT_FASE_11 } from "./dt-fase-11";
import { DT_FASE_12 } from "./dt-fase-12";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...DT_FASE_00,
  ...DT_FASE_01,
  ...DT_FASE_02,
  ...DT_FASE_03,
  ...DT_FASE_04,
  ...DT_FASE_05,
  ...DT_FASE_06,
  ...DT_FASE_07,
  ...DT_FASE_08,
  ...DT_FASE_09,
  ...DT_FASE_10,
  ...DT_FASE_11,
  ...DT_FASE_12,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "dt-fase-0": DT_FASE_00,
  "dt-fase-1": DT_FASE_01,
  "dt-fase-2": DT_FASE_02,
  "dt-fase-3": DT_FASE_03,
  "dt-fase-4": DT_FASE_04,
  "dt-fase-5": DT_FASE_05,
  "dt-fase-6": DT_FASE_06,
  "dt-fase-7": DT_FASE_07,
  "dt-fase-8": DT_FASE_08,
  "dt-fase-9": DT_FASE_09,
  "dt-fase-10": DT_FASE_10,
  "dt-fase-11": DT_FASE_11,
  "dt-fase-12": DT_FASE_12,
};
