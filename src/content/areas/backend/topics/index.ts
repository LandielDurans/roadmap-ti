import type { Topic } from "@/domain/content";
import { BE_FASE_00 } from "./be-fase-00";
import { BE_FASE_01 } from "./be-fase-01";
import { BE_FASE_02 } from "./be-fase-02";
import { BE_FASE_03 } from "./be-fase-03";
import { BE_FASE_04 } from "./be-fase-04";
import { BE_FASE_05 } from "./be-fase-05";
import { BE_FASE_06 } from "./be-fase-06";
import { BE_FASE_07 } from "./be-fase-07";
import { BE_FASE_08 } from "./be-fase-08";
import { BE_FASE_09 } from "./be-fase-09";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...BE_FASE_00,
  ...BE_FASE_01,
  ...BE_FASE_02,
  ...BE_FASE_03,
  ...BE_FASE_04,
  ...BE_FASE_05,
  ...BE_FASE_06,
  ...BE_FASE_07,
  ...BE_FASE_08,
  ...BE_FASE_09,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "be-fase-0": BE_FASE_00,
  "be-fase-1": BE_FASE_01,
  "be-fase-2": BE_FASE_02,
  "be-fase-3": BE_FASE_03,
  "be-fase-4": BE_FASE_04,
  "be-fase-5": BE_FASE_05,
  "be-fase-6": BE_FASE_06,
  "be-fase-7": BE_FASE_07,
  "be-fase-8": BE_FASE_08,
  "be-fase-9": BE_FASE_09,
};
