import type { Topic } from "@/domain/content";
import { LX_FASE_00 } from "./lx-fase-00";
import { LX_FASE_01 } from "./lx-fase-01";
import { LX_FASE_02 } from "./lx-fase-02";
import { LX_FASE_03 } from "./lx-fase-03";
import { LX_FASE_04 } from "./lx-fase-04";
import { LX_FASE_05 } from "./lx-fase-05";
import { LX_FASE_06 } from "./lx-fase-06";
import { LX_FASE_07 } from "./lx-fase-07";
import { LX_FASE_08 } from "./lx-fase-08";
import { LX_FASE_09 } from "./lx-fase-09";
import { LX_FASE_10 } from "./lx-fase-10";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...LX_FASE_00,
  ...LX_FASE_01,
  ...LX_FASE_02,
  ...LX_FASE_03,
  ...LX_FASE_04,
  ...LX_FASE_05,
  ...LX_FASE_06,
  ...LX_FASE_07,
  ...LX_FASE_08,
  ...LX_FASE_09,
  ...LX_FASE_10,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "lx-fase-0": LX_FASE_00,
  "lx-fase-1": LX_FASE_01,
  "lx-fase-2": LX_FASE_02,
  "lx-fase-3": LX_FASE_03,
  "lx-fase-4": LX_FASE_04,
  "lx-fase-5": LX_FASE_05,
  "lx-fase-6": LX_FASE_06,
  "lx-fase-7": LX_FASE_07,
  "lx-fase-8": LX_FASE_08,
  "lx-fase-9": LX_FASE_09,
  "lx-fase-10": LX_FASE_10,
};
