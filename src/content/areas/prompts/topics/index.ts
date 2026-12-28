import type { Topic } from "@/domain/content";
import { PC_FASE_00 } from "./pc-fase-00";
import { PC_FASE_01 } from "./pc-fase-01";
import { PC_FASE_02 } from "./pc-fase-02";
import { PC_FASE_03 } from "./pc-fase-03";
import { PC_FASE_04 } from "./pc-fase-04";
import { PC_FASE_05 } from "./pc-fase-05";
import { PC_FASE_06 } from "./pc-fase-06";
import { PC_FASE_07 } from "./pc-fase-07";
import { PC_FASE_08 } from "./pc-fase-08";
import { PC_FASE_09 } from "./pc-fase-09";
import { PC_FASE_10 } from "./pc-fase-10";
import { PC_FASE_11 } from "./pc-fase-11";
import { PC_FASE_12 } from "./pc-fase-12";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...PC_FASE_00,
  ...PC_FASE_01,
  ...PC_FASE_02,
  ...PC_FASE_03,
  ...PC_FASE_04,
  ...PC_FASE_05,
  ...PC_FASE_06,
  ...PC_FASE_07,
  ...PC_FASE_08,
  ...PC_FASE_09,
  ...PC_FASE_10,
  ...PC_FASE_11,
  ...PC_FASE_12,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "pc-fase-0": PC_FASE_00,
  "pc-fase-1": PC_FASE_01,
  "pc-fase-2": PC_FASE_02,
  "pc-fase-3": PC_FASE_03,
  "pc-fase-4": PC_FASE_04,
  "pc-fase-5": PC_FASE_05,
  "pc-fase-6": PC_FASE_06,
  "pc-fase-7": PC_FASE_07,
  "pc-fase-8": PC_FASE_08,
  "pc-fase-9": PC_FASE_09,
  "pc-fase-10": PC_FASE_10,
  "pc-fase-11": PC_FASE_11,
  "pc-fase-12": PC_FASE_12,
};
