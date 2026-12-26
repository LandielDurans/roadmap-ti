// Provas de um exercício (só testes): respostas certas diferentes do gabarito, que precisam passar,
// e erros de gente de verdade, que precisam reprovar. Ficam em `<id-do-tópico>.proofs.ts`, ao lado
// da aula, e nunca vão para o site. Duas auditorias acharam o mesmo defeito em 20 exercícios: o
// teste aprovava quem ignorava parte do enunciado.
import type { Exercise, WebFiles } from "@/domain/lesson";

export interface ProofAnswer {
  /**
   * Trocas feitas sobre o gabarito: `[de, para]`. Cada `de` aparece exatamente uma vez nele (em
   * `web`, somando os três arquivos). É a forma curta de escrever um erro.
   */
  swap?: readonly (readonly [from: string, to: string])[];
  /**
   * A resposta inteira, quando trocar pedaços não basta: código, texto, comandos (`terminal`),
   * arquivos (`web`; os que faltam vêm do gabarito) ou valor de cada peça (`circuito`).
   */
  answer?: string | readonly string[] | Partial<WebFiles> | Readonly<Record<string, number>>;
}

export interface ExerciseProofs {
  accept: readonly ProofAnswer[];
  /** `why`: qual exigência do enunciado esta resposta desobedece. */
  reject: readonly (ProofAnswer & { why: string })[];
}

/** Id do exercício → provas. */
export type LessonProofs = Readonly<Record<string, ExerciseProofs>>;

/** Mínimo por tipo. Tipo ausente não precisa de provas, mas pode ter. */
export const MIN_PROOFS: Partial<Record<Exercise["kind"], { accept: number; reject: number }>> = {
  codigo: { accept: 1, reject: 2 },
  web: { accept: 1, reject: 2 },
  texto: { accept: 3, reject: 2 },
  terminal: { accept: 1, reject: 1 },
};

function swapOnce(text: string, from: string, to: string): string {
  const at = text.split(from).length - 1;
  if (at !== 1)
    throw new Error(`a troca de «${from}» precisa aparecer 1 vez no gabarito, e são ${at}`);
  return text.replace(from, () => to);
}

const FILES = ["html", "css", "js"] as const;

/** A resposta concreta de uma prova, no formato que o corretor do tipo recebe. */
export function proofAnswer(e: Exercise, p: ProofAnswer): NonNullable<ProofAnswer["answer"]> {
  if (e.kind === "web") {
    const files: WebFiles = { ...e.solution, ...(p.answer as Partial<WebFiles> | undefined) };
    for (const [from, to] of p.swap ?? []) {
      const hits = FILES.filter((f) => files[f].includes(from));
      if (hits.length !== 1)
        throw new Error(
          `a troca de «${from}» precisa estar em 1 arquivo, e está em ${hits.length}`,
        );
      const f = hits[0] as (typeof FILES)[number];
      files[f] = swapOnce(files[f], from, to);
    }
    return files;
  }
  if (p.answer !== undefined) return p.answer;
  const base = e.kind === "codigo" ? e.solution : e.kind === "texto" ? e.model : null;
  if (base === null || !p.swap?.length) throw new Error("a prova precisa de `answer` ou `swap`");
  return p.swap.reduce((text, [from, to]) => swapOnce(text, from, to), base);
}

/**
 * Aulas escritas antes das provas. A lista só diminui: a aula sai daqui quando ganha o arquivo
 * `.proofs.ts` e passa nas regras de forma (`shape`).
 */
export const BEFORE_PROOFS: ReadonlySet<string> = new Set([
  "amplificadores-operacionais-e-condicionamento",
  "analise-de-circuitos",
  "arm-cortex-m-em-profundidade",
  "arquitetura-de-computadores-e-mcus",
  "be-colecoes-e-generics",
  "be-sql-e-modelagem",
  "c-para-embarcados",
  "cpp-embarcado-e-rust",
  "eletronica-essencial-para-firmware",
  "fe-como-o-navegador-monta-a-tela",
  "fe-como-usar-este-roadmap",
  "fe-css-fundamentos",
  "fe-css-moderno",
  "fe-formularios",
  "fe-html-semantico",
  "fe-pensamento-critico",
  "fe-processo-criativo",
  "fe-repertorio-e-referencias",
  "fe-responsivo-e-container-queries",
  "fontes-de-alimentacao-e-potencia",
  "ia-anatomia-de-um-prompt",
  "ia-bancos-vetoriais",
  "ia-busca-lexical-e-hibrida",
  "ia-embeddings",
  "ia-engenharia-de-contexto",
  "ia-exemplos-papeis-e-formato",
  "ia-ingestao-de-documentos",
  "ia-iteracao-e-teste-de-prompts",
  "ia-pensamento-criativo-com-ia",
  "ia-pensamento-critico-com-ia",
  "ia-raciocinio-e-decomposicao",
  "instrumentacao-e-diagnostico",
  "logica-digital",
  "protocolos-de-comunicacao-embarcada",
  "risc-v-e-outras-arquiteturas",
  "soldagem-e-montagem",
  "toolchain-build-e-linker",
]);
