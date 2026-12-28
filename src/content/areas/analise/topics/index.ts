import type { Topic } from "@/domain/content";
import { AN_FASE_00 } from "./an-fase-00";
import { AN_FASE_01 } from "./an-fase-01";
import { AN_FASE_02 } from "./an-fase-02";
import { AN_FASE_03 } from "./an-fase-03";
import { AN_FASE_04 } from "./an-fase-04";
import { AN_FASE_05 } from "./an-fase-05";
import { AN_FASE_06 } from "./an-fase-06";
import { AN_FASE_07 } from "./an-fase-07";
import { AN_FASE_08 } from "./an-fase-08";
import { AN_FASE_09 } from "./an-fase-09";
import { AN_FASE_10 } from "./an-fase-10";
import { AN_FASE_11 } from "./an-fase-11";
import { AN_FASE_12 } from "./an-fase-12";
import { AN_FASE_13 } from "./an-fase-13";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...AN_FASE_00,
  ...AN_FASE_01,
  ...AN_FASE_02,
  ...AN_FASE_03,
  ...AN_FASE_04,
  ...AN_FASE_05,
  ...AN_FASE_06,
  ...AN_FASE_07,
  ...AN_FASE_08,
  ...AN_FASE_09,
  ...AN_FASE_10,
  ...AN_FASE_11,
  ...AN_FASE_12,
  ...AN_FASE_13,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "an-fase-0": AN_FASE_00,
  "an-fase-1": AN_FASE_01,
  "an-fase-2": AN_FASE_02,
  "an-fase-3": AN_FASE_03,
  "an-fase-4": AN_FASE_04,
  "an-fase-5": AN_FASE_05,
  "an-fase-6": AN_FASE_06,
  "an-fase-7": AN_FASE_07,
  "an-fase-8": AN_FASE_08,
  "an-fase-9": AN_FASE_09,
  "an-fase-10": AN_FASE_10,
  "an-fase-11": AN_FASE_11,
  "an-fase-12": AN_FASE_12,
  "an-fase-13": AN_FASE_13,
};
