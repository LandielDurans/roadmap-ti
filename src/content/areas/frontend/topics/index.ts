import type { Topic } from "@/domain/content";
import { FE_FASE_00 } from "./fe-fase-00";
import { FE_FASE_01 } from "./fe-fase-01";
import { FE_FASE_02 } from "./fe-fase-02";
import { FE_FASE_03 } from "./fe-fase-03";
import { FE_FASE_04 } from "./fe-fase-04";
import { FE_FASE_05 } from "./fe-fase-05";
import { FE_FASE_06 } from "./fe-fase-06";
import { FE_FASE_07 } from "./fe-fase-07";
import { FE_FASE_08 } from "./fe-fase-08";
import { FE_FASE_09 } from "./fe-fase-09";

/** Arquivos de cada fase, na ordem do blueprint (usado também pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "fe-fase-0": FE_FASE_00,
  "fe-fase-1": FE_FASE_01,
  "fe-fase-2": FE_FASE_02,
  "fe-fase-3": FE_FASE_03,
  "fe-fase-4": FE_FASE_04,
  "fe-fase-5": FE_FASE_05,
  "fe-fase-6": FE_FASE_06,
  "fe-fase-7": FE_FASE_07,
  "fe-fase-8": FE_FASE_08,
  "fe-fase-9": FE_FASE_09,
};

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = Object.values(TOPICS_BY_FILE).flat();
