import type { Topic } from "@/domain/content";
import { BD_FASE_00 } from "./bd-fase-00";
import { BD_FASE_01 } from "./bd-fase-01";
import { BD_FASE_02 } from "./bd-fase-02";
import { BD_FASE_03 } from "./bd-fase-03";
import { BD_FASE_04 } from "./bd-fase-04";
import { BD_FASE_05 } from "./bd-fase-05";
import { BD_FASE_06 } from "./bd-fase-06";
import { BD_FASE_07 } from "./bd-fase-07";
import { BD_FASE_08 } from "./bd-fase-08";
import { BD_FASE_09 } from "./bd-fase-09";
import { BD_FASE_10 } from "./bd-fase-10";
import { BD_FASE_11 } from "./bd-fase-11";
import { BD_FASE_12 } from "./bd-fase-12";
import { BD_FASE_13 } from "./bd-fase-13";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...BD_FASE_00,
  ...BD_FASE_01,
  ...BD_FASE_02,
  ...BD_FASE_03,
  ...BD_FASE_04,
  ...BD_FASE_05,
  ...BD_FASE_06,
  ...BD_FASE_07,
  ...BD_FASE_08,
  ...BD_FASE_09,
  ...BD_FASE_10,
  ...BD_FASE_11,
  ...BD_FASE_12,
  ...BD_FASE_13,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "bd-fase-0": BD_FASE_00,
  "bd-fase-1": BD_FASE_01,
  "bd-fase-2": BD_FASE_02,
  "bd-fase-3": BD_FASE_03,
  "bd-fase-4": BD_FASE_04,
  "bd-fase-5": BD_FASE_05,
  "bd-fase-6": BD_FASE_06,
  "bd-fase-7": BD_FASE_07,
  "bd-fase-8": BD_FASE_08,
  "bd-fase-9": BD_FASE_09,
  "bd-fase-10": BD_FASE_10,
  "bd-fase-11": BD_FASE_11,
  "bd-fase-12": BD_FASE_12,
  "bd-fase-13": BD_FASE_13,
};
