import type { Topic } from "@/domain/content";
import { IA_FASE_00 } from "./ia-fase-00";
import { IA_FASE_01 } from "./ia-fase-01";
import { IA_FASE_01_PENSAMENTO } from "./ia-fase-01-pensamento";
import { IA_FASE_02 } from "./ia-fase-02";
import { IA_FASE_02_CONTEUDO } from "./ia-fase-02-conteudo";
import { IA_FASE_03 } from "./ia-fase-03";
import { IA_FASE_03_SKILLS } from "./ia-fase-03-skills";
import { IA_FASE_04 } from "./ia-fase-04";
import { IA_FASE_05 } from "./ia-fase-05";
import { IA_FASE_06 } from "./ia-fase-06";
import { IA_FASE_07 } from "./ia-fase-07";
import { IA_FASE_08 } from "./ia-fase-08";
import { IA_FASE_08_FRAMEWORKS } from "./ia-fase-08-frameworks";
import { IA_FASE_09 } from "./ia-fase-09";
import { IA_FASE_09_OPERACAO } from "./ia-fase-09-operacao";
import { IA_FASE_10 } from "./ia-fase-10";
import { IA_FASE_11 } from "./ia-fase-11";
import { IA_FASE_12 } from "./ia-fase-12";
import { IA_FASE_13 } from "./ia-fase-13";

/** Arquivos de cada fase, na ordem do blueprint (usado também pelo teste de conteúdo). */
export const TOPICS_BY_FILE: Record<string, Topic[]> = {
  "ia-fase-0": IA_FASE_00,
  "ia-fase-1": [...IA_FASE_01, ...IA_FASE_01_PENSAMENTO],
  "ia-fase-2": [...IA_FASE_02, ...IA_FASE_02_CONTEUDO],
  "ia-fase-3": [...IA_FASE_03, ...IA_FASE_03_SKILLS],
  "ia-fase-4": IA_FASE_04,
  "ia-fase-5": IA_FASE_05,
  "ia-fase-6": IA_FASE_06,
  "ia-fase-7": IA_FASE_07,
  "ia-fase-8": [...IA_FASE_08, ...IA_FASE_08_FRAMEWORKS],
  "ia-fase-9": [...IA_FASE_09, ...IA_FASE_09_OPERACAO],
  "ia-fase-10": IA_FASE_10,
  "ia-fase-11": IA_FASE_11,
  "ia-fase-12": IA_FASE_12,
  "ia-fase-13": IA_FASE_13,
};

/** Todos os tópicos da área, na ordem do blueprint. */
export const TOPICS: Topic[] = Object.values(TOPICS_BY_FILE).flat();
