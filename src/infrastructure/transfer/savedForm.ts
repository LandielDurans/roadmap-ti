// Forma gravada do estado (ADR 0011). Versões do site sem aulas jogam fora campos que não
// conhecem, como `lessons`, mas preservam `orphaned.topics` inteiro. Por isso o progresso das
// aulas vai também para lá: se uma aba antiga ou uma versão anterior regravar o estado, a
// validação encontra a cópia e devolve cada item ao lugar.
import type { AppStateV2 } from "@/domain/state";

/** `orphaned.topics["aula:<tópico>"]` guarda um `LessonState`. */
export const LESSON_ORPHAN_PREFIX = "aula:";

/** O que vai para o armazenamento e para o arquivo exportado. Na memória não há cópia. */
export function toSavedForm(state: AppStateV2): AppStateV2 {
  if (!state.lessons) return state;
  const copies = Object.entries(state.lessons).map(([id, l]) => [LESSON_ORPHAN_PREFIX + id, l]);
  return {
    ...state,
    orphaned: {
      ...state.orphaned,
      topics: { ...state.orphaned.topics, ...Object.fromEntries(copies) },
    },
  };
}
