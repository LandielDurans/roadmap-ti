import type { Topic } from "@/domain/content";
import { FASE_00 } from "./fase-00";
import { FASE_01 } from "./fase-01";
import { FASE_02 } from "./fase-02";
import { FASE_03 } from "./fase-03";
import { FASE_04 } from "./fase-04";
import { FASE_05 } from "./fase-05";
import { FASE_06 } from "./fase-06";
import { FASE_07 } from "./fase-07";
import { FASE_08 } from "./fase-08";
import { FASE_09 } from "./fase-09";
import { FASE_10 } from "./fase-10";

/** Todos os tópicos, na ordem global do blueprint. */
export const TOPICS: Topic[] = [
  ...FASE_00,
  ...FASE_01,
  ...FASE_02,
  ...FASE_03,
  ...FASE_04,
  ...FASE_05,
  ...FASE_06,
  ...FASE_07,
  ...FASE_08,
  ...FASE_09,
  ...FASE_10,
].sort((a, b) => a.order - b.order);

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "fase-0": FASE_00,
  "fase-1": FASE_01,
  "fase-2": FASE_02,
  "fase-3": FASE_03,
  "fase-4": FASE_04,
  "fase-5": FASE_05,
  "fase-6": FASE_06,
  "fase-7": FASE_07,
  "fase-8": FASE_08,
  "fase-9": FASE_09,
  "fase-10": FASE_10,
};
