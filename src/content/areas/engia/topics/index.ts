import type { Topic } from "@/domain/content";
import { AE_FASE_00 } from "./ae-fase-00";
import { AE_FASE_01 } from "./ae-fase-01";
import { AE_FASE_02 } from "./ae-fase-02";
import { AE_FASE_03 } from "./ae-fase-03";
import { AE_FASE_04 } from "./ae-fase-04";
import { AE_FASE_05 } from "./ae-fase-05";
import { AE_FASE_06 } from "./ae-fase-06";
import { AE_FASE_07 } from "./ae-fase-07";
import { AE_FASE_08 } from "./ae-fase-08";
import { AE_FASE_09 } from "./ae-fase-09";
import { AE_FASE_10 } from "./ae-fase-10";
import { AE_FASE_11 } from "./ae-fase-11";
import { AE_FASE_12 } from "./ae-fase-12";
import { AE_FASE_13 } from "./ae-fase-13";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...AE_FASE_00,
  ...AE_FASE_01,
  ...AE_FASE_02,
  ...AE_FASE_03,
  ...AE_FASE_04,
  ...AE_FASE_05,
  ...AE_FASE_06,
  ...AE_FASE_07,
  ...AE_FASE_08,
  ...AE_FASE_09,
  ...AE_FASE_10,
  ...AE_FASE_11,
  ...AE_FASE_12,
  ...AE_FASE_13,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "ae-fase-0": AE_FASE_00,
  "ae-fase-1": AE_FASE_01,
  "ae-fase-2": AE_FASE_02,
  "ae-fase-3": AE_FASE_03,
  "ae-fase-4": AE_FASE_04,
  "ae-fase-5": AE_FASE_05,
  "ae-fase-6": AE_FASE_06,
  "ae-fase-7": AE_FASE_07,
  "ae-fase-8": AE_FASE_08,
  "ae-fase-9": AE_FASE_09,
  "ae-fase-10": AE_FASE_10,
  "ae-fase-11": AE_FASE_11,
  "ae-fase-12": AE_FASE_12,
  "ae-fase-13": AE_FASE_13,
};
