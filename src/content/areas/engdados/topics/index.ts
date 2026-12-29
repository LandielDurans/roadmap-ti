import type { Topic } from "@/domain/content";
import { ED_FASE_00 } from "./ed-fase-00";
import { ED_FASE_01 } from "./ed-fase-01";
import { ED_FASE_02 } from "./ed-fase-02";
import { ED_FASE_03 } from "./ed-fase-03";
import { ED_FASE_04 } from "./ed-fase-04";
import { ED_FASE_05 } from "./ed-fase-05";
import { ED_FASE_06 } from "./ed-fase-06";
import { ED_FASE_07 } from "./ed-fase-07";
import { ED_FASE_08 } from "./ed-fase-08";
import { ED_FASE_09 } from "./ed-fase-09";
import { ED_FASE_10 } from "./ed-fase-10";
import { ED_FASE_11 } from "./ed-fase-11";
import { ED_FASE_12 } from "./ed-fase-12";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...ED_FASE_00,
  ...ED_FASE_01,
  ...ED_FASE_02,
  ...ED_FASE_03,
  ...ED_FASE_04,
  ...ED_FASE_05,
  ...ED_FASE_06,
  ...ED_FASE_07,
  ...ED_FASE_08,
  ...ED_FASE_09,
  ...ED_FASE_10,
  ...ED_FASE_11,
  ...ED_FASE_12,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "ed-fase-0": ED_FASE_00,
  "ed-fase-1": ED_FASE_01,
  "ed-fase-2": ED_FASE_02,
  "ed-fase-3": ED_FASE_03,
  "ed-fase-4": ED_FASE_04,
  "ed-fase-5": ED_FASE_05,
  "ed-fase-6": ED_FASE_06,
  "ed-fase-7": ED_FASE_07,
  "ed-fase-8": ED_FASE_08,
  "ed-fase-9": ED_FASE_09,
  "ed-fase-10": ED_FASE_10,
  "ed-fase-11": ED_FASE_11,
  "ed-fase-12": ED_FASE_12,
};
