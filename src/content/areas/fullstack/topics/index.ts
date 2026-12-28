import type { Topic } from "@/domain/content";
import { FS_FASE_00 } from "./fs-fase-00";
import { FS_FASE_01 } from "./fs-fase-01";
import { FS_FASE_02 } from "./fs-fase-02";
import { FS_FASE_03 } from "./fs-fase-03";
import { FS_FASE_04 } from "./fs-fase-04";
import { FS_FASE_05 } from "./fs-fase-05";
import { FS_FASE_06 } from "./fs-fase-06";
import { FS_FASE_07 } from "./fs-fase-07";
import { FS_FASE_08 } from "./fs-fase-08";
import { FS_FASE_09 } from "./fs-fase-09";
import { FS_FASE_10 } from "./fs-fase-10";
import { FS_FASE_11 } from "./fs-fase-11";
import { FS_FASE_12 } from "./fs-fase-12";

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = [
  ...FS_FASE_00,
  ...FS_FASE_01,
  ...FS_FASE_02,
  ...FS_FASE_03,
  ...FS_FASE_04,
  ...FS_FASE_05,
  ...FS_FASE_06,
  ...FS_FASE_07,
  ...FS_FASE_08,
  ...FS_FASE_09,
  ...FS_FASE_10,
  ...FS_FASE_11,
  ...FS_FASE_12,
];

/** Arquivo de origem de cada tópico (usado pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "fs-fase-0": FS_FASE_00,
  "fs-fase-1": FS_FASE_01,
  "fs-fase-2": FS_FASE_02,
  "fs-fase-3": FS_FASE_03,
  "fs-fase-4": FS_FASE_04,
  "fs-fase-5": FS_FASE_05,
  "fs-fase-6": FS_FASE_06,
  "fs-fase-7": FS_FASE_07,
  "fs-fase-8": FS_FASE_08,
  "fs-fase-9": FS_FASE_09,
  "fs-fase-10": FS_FASE_10,
  "fs-fase-11": FS_FASE_11,
  "fs-fase-12": FS_FASE_12,
};
