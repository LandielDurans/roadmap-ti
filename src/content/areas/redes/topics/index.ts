import type { Topic } from "@/domain/content";
import { RD_FASE_00 } from "./rd-fase-00";
import { RD_FASE_01 } from "./rd-fase-01";
import { RD_FASE_02 } from "./rd-fase-02";
import { RD_FASE_03 } from "./rd-fase-03";
import { RD_FASE_04 } from "./rd-fase-04";
import { RD_FASE_05 } from "./rd-fase-05";
import { RD_FASE_06 } from "./rd-fase-06";
import { RD_FASE_07 } from "./rd-fase-07";
import { RD_FASE_08 } from "./rd-fase-08";
import { RD_FASE_09 } from "./rd-fase-09";
import { RD_FASE_10 } from "./rd-fase-10";
import { RD_FASE_11 } from "./rd-fase-11";
import { RD_FASE_12 } from "./rd-fase-12";
import { RD_FASE_13 } from "./rd-fase-13";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...RD_FASE_00,
  ...RD_FASE_01,
  ...RD_FASE_02,
  ...RD_FASE_03,
  ...RD_FASE_04,
  ...RD_FASE_05,
  ...RD_FASE_06,
  ...RD_FASE_07,
  ...RD_FASE_08,
  ...RD_FASE_09,
  ...RD_FASE_10,
  ...RD_FASE_11,
  ...RD_FASE_12,
  ...RD_FASE_13,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "rd-fase-0": RD_FASE_00,
  "rd-fase-1": RD_FASE_01,
  "rd-fase-2": RD_FASE_02,
  "rd-fase-3": RD_FASE_03,
  "rd-fase-4": RD_FASE_04,
  "rd-fase-5": RD_FASE_05,
  "rd-fase-6": RD_FASE_06,
  "rd-fase-7": RD_FASE_07,
  "rd-fase-8": RD_FASE_08,
  "rd-fase-9": RD_FASE_09,
  "rd-fase-10": RD_FASE_10,
  "rd-fase-11": RD_FASE_11,
  "rd-fase-12": RD_FASE_12,
  "rd-fase-13": RD_FASE_13,
};
