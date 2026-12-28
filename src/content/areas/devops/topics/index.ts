import type { Topic } from "@/domain/content";
import { DV_FASE_00 } from "./dv-fase-00";
import { DV_FASE_01 } from "./dv-fase-01";
import { DV_FASE_02 } from "./dv-fase-02";
import { DV_FASE_03 } from "./dv-fase-03";
import { DV_FASE_04 } from "./dv-fase-04";
import { DV_FASE_05 } from "./dv-fase-05";
import { DV_FASE_06 } from "./dv-fase-06";
import { DV_FASE_07 } from "./dv-fase-07";
import { DV_FASE_08 } from "./dv-fase-08";
import { DV_FASE_09 } from "./dv-fase-09";
import { DV_FASE_10 } from "./dv-fase-10";
import { DV_FASE_11 } from "./dv-fase-11";
import { DV_FASE_12 } from "./dv-fase-12";
import { DV_FASE_13 } from "./dv-fase-13";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...DV_FASE_00,
  ...DV_FASE_01,
  ...DV_FASE_02,
  ...DV_FASE_03,
  ...DV_FASE_04,
  ...DV_FASE_05,
  ...DV_FASE_06,
  ...DV_FASE_07,
  ...DV_FASE_08,
  ...DV_FASE_09,
  ...DV_FASE_10,
  ...DV_FASE_11,
  ...DV_FASE_12,
  ...DV_FASE_13,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "dv-fase-0": DV_FASE_00,
  "dv-fase-1": DV_FASE_01,
  "dv-fase-2": DV_FASE_02,
  "dv-fase-3": DV_FASE_03,
  "dv-fase-4": DV_FASE_04,
  "dv-fase-5": DV_FASE_05,
  "dv-fase-6": DV_FASE_06,
  "dv-fase-7": DV_FASE_07,
  "dv-fase-8": DV_FASE_08,
  "dv-fase-9": DV_FASE_09,
  "dv-fase-10": DV_FASE_10,
  "dv-fase-11": DV_FASE_11,
  "dv-fase-12": DV_FASE_12,
  "dv-fase-13": DV_FASE_13,
};
