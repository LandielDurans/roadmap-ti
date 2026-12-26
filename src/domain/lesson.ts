// Contratos da aula (ADR 0011). Cada tópico tem uma página com a aula inteira; o texto fica em
// src/content/lessons/** e só é baixado quando a pessoa abre o tópico.
// Todo texto é puro, com `código` entre crases (nunca HTML nem markdown).
import type { SubtopicId, TopicId } from "./ids";

export type CodeLang =
  | "java"
  | "python"
  | "js"
  | "ts"
  | "c"
  | "html"
  | "css"
  | "sql"
  | "bash"
  | "yaml"
  | "json"
  | "http"
  | "texto";

export interface Lesson {
  topicId: TopicId;
  /** Situação concreta que abre a aula: um problema que a pessoa reconhece (2 a 4 frases). */
  opening: string;
  /** "No fim você…": uma frase que dá para conferir. */
  goal: string;
  chapters: Chapter[];
  /** Desafio final: junta os capítulos e é corrigido pela plataforma. */
  challenge: Exercise;
  /** 3 a 6 frases para rever antes de sair. */
  recap: string[];
}

/** Id da fase → aulas dela, num arquivo à parte. */
export type LessonLoaders = Readonly<Record<string, () => Promise<{ LESSONS: readonly Lesson[] }>>>;

export interface Chapter {
  /** Slug único na aula. */
  id: string;
  title: string;
  /** Subtópicos que o capítulo ensina. Cada subtópico do tópico aparece em exatamente um capítulo. */
  covers: SubtopicId[];
  blocks: Block[];
}

export type Block =
  | { k: "texto"; text: string }
  | { k: "lista"; items: string[]; ordered?: boolean }
  | CodeBlock
  | { k: "terminal"; title?: string; lines: ({ cmd: string } | { out: string })[] }
  | { k: "tabela"; caption: string; head: string[]; rows: string[][] }
  | {
      k: "aviso";
      tone: "dica" | "erro-comum" | "cuidado" | "na-pratica";
      title: string;
      text: string;
    }
  | { k: "comparacao"; left: ComparisonSide; right: ComparisonSide }
  | { k: "diagrama"; caption: string; diagram: Diagram }
  /** Pergunta para a pessoa responder de cabeça antes de abrir a resposta. */
  | { k: "pense"; question: string; answer: string }
  | { k: "exercicio"; exercise: Exercise };

export interface CodeBlock {
  k: "codigo";
  lang: CodeLang;
  title?: string;
  code: string;
  /** Explicação presa a linhas (1 = primeira). */
  notes?: { from: number; to?: number; text: string }[];
  /** Saída real do trecho, quando ele imprime algo. */
  output?: string;
}

export interface ComparisonSide {
  title: string;
  /** "evite" e "prefira" ganham rótulo e ícone; "neutro" não julga. */
  verdict: "evite" | "prefira" | "neutro";
  text?: string;
  code?: { lang: CodeLang; code: string };
}

export type Diagram =
  | {
      type: "fluxo";
      direction: "horizontal" | "vertical";
      nodes: { id: string; label: string; hint?: string; accent?: boolean }[];
      edges: { from: string; to: string; label?: string }[];
    }
  /** De cima para baixo. */
  | { type: "camadas"; layers: { label: string; text?: string; accent?: boolean }[] }
  | {
      type: "sequencia";
      actors: string[];
      /** `from`/`to` são índices de `actors`. */
      messages: { from: number; to: number; label: string; dashed?: boolean }[];
    }
  | {
      type: "memoria";
      cells: { label: string; value: string; address?: string; accent?: boolean }[];
      /** Ponteiros entre células, por índice. */
      pointers?: { from: number; to: number }[];
    }
  | { type: "linha-do-tempo"; events: { label: string; text: string }[] }
  | { type: "arvore"; root: TreeNode }
  | { type: "ciclo"; steps: { label: string; text?: string }[] }
  /** Sinal digital: um caractere por instante, "0", "1" ou "z". */
  | { type: "onda"; signals: { name: string; bits: string }[]; ticks?: string[] };

export interface TreeNode {
  label: string;
  hint?: string;
  accent?: boolean;
  children?: TreeNode[];
}

// ---------- Exercícios ----------

export type ExerciseLevel = "aquecimento" | "pratica" | "desafio";

interface ExerciseBase {
  /** Slug único na aula. Fica salvo no progresso: nunca muda (ADR 0004). */
  id: string;
  title: string;
  /**
   * O que fazer. Tudo o que a pessoa precisa saber está aqui ou no capítulo. Com três pedidos ou
   * mais, use lista: `\n- item` ou `\n1. item`.
   */
  prompt: string;
  level: ExerciseLevel;
  /** 1 a 3 dicas, da mais leve à mais direta. A última quase entrega. */
  hints: string[];
  /** Aparece depois de acertar: por que funciona e o que muda na vida real. */
  explain: string;
}

export interface QuizExercise extends ExerciseBase {
  kind: "quiz";
  /** Mais de uma correta vira múltipla escolha. Cada opção explica por que está certa ou errada. */
  options: { text: string; correct: boolean; feedback: string }[];
}

export interface FillExercise extends ExerciseBase {
  kind: "lacunas";
  lang: CodeLang;
  /** Lacunas marcadas com `{{1}}`, `{{2}}`…, na ordem de `blanks`. */
  template: string;
  /** Respostas aceitas, comparadas sem espaço sobrando. A primeira é a que aparece na solução. */
  blanks: { accept: string[]; ignoreCase?: boolean }[];
}

export interface OrderExercise extends ExerciseBase {
  kind: "ordenar";
  /** Na ordem certa; a tela embaralha sempre do mesmo jeito. */
  items: string[];
  /** Mostra os itens em fonte de código e preserva a indentação. */
  code?: boolean;
}

export interface PredictExercise extends ExerciseBase {
  kind: "prever";
  lang: CodeLang;
  code: string;
  /** Saída exata. Quebras de linha contam; espaço no fim da linha, não. */
  accept: string[];
}

export interface NumberExercise extends ExerciseBase {
  kind: "numero";
  answer: number;
  /** Diferença máxima aceita, na mesma unidade. */
  tolerance: number;
  unit: string;
}

export interface MatchExercise extends ExerciseBase {
  kind: "associar";
  pairs: { left: string; right: string }[];
}

export interface FindLineExercise extends ExerciseBase {
  kind: "achar-linha";
  lang: CodeLang;
  code: string;
  /** Linhas com o problema (1 = primeira). Acerta quem marca exatamente estas. */
  lines: number[];
}

/** Texto livre (prompt, skill, relatório). A plataforma confere só a estrutura, e a tela diz isso. */
export interface TextExercise extends ExerciseBase {
  kind: "texto";
  starter: string;
  rules: {
    name: string;
    /** Expressões regulares (flags `imu`) que precisam casar. */
    must?: string[];
    /** E as que não podem casar. */
    mustNot?: string[];
    minChars?: number;
    maxChars?: number;
    /** O que falta, quando a regra não passa. */
    fix: string;
  }[];
  /** Exemplo comentado, mostrado depois. Passa em todas as regras. */
  model: string;
}

export type CodeRuntime = "java" | "js" | "python" | "c" | "sql";

/** Um caso de teste. Exatamente um entre `expr`, `stdout`, `rows` e `pin`. */
export interface CodeTest {
  name: string;
  /** O que olhar quando falha. Não entrega a resposta. */
  hint?: string;
  /**
   * Expressão avaliada depois do código da pessoa. O resultado vira texto com `String.valueOf`
   * (java), `JSON.stringify` (js), `repr` (python) ou `%d`/`%u`/`%g`/`%s` conforme o tipo (c).
   */
  expr?: string;
  expect?: string;
  /** Saída padrão exata do programa (sem contar espaço no fim da linha e linha vazia no fim). */
  stdout?: string;
  /** Entrada padrão do programa neste teste. */
  stdin?: string;
  /** sql: linhas esperadas de `expr` (ou da última consulta da pessoa, se não houver `expr`). */
  rows?: (string | number | null)[][];
  /** sql: `rows` só vale nesta ordem. */
  ordered?: boolean;
  /** c: comportamento medido num pino da placa simulada. */
  pin?: PinCheck;
}

export type PinCheck =
  /** O pino alterna; meio período em ms, com folga em %. */
  | { pin: number; check: "alterna"; halfPeriodMs: number; tolerancePct: number }
  /** Nível do pino em um instante da simulação. */
  | { pin: number; check: "nivel"; atMs: number; level: 0 | 1 }
  /** Quantidade de bordas de subida na simulação inteira. */
  | { pin: number; check: "bordas"; count: number }
  /** Ciclo de trabalho medido, em %. */
  | { pin: number; check: "duty"; pct: number; tolerancePct: number };

export interface CodeExercise extends ExerciseBase {
  kind: "codigo";
  runtime: CodeRuntime;
  /** Compila ou roda, mas não passa nos testes. */
  starter: string;
  /** Passa em todos os testes (conferido por `lessons.test.ts` com o motor de verdade). */
  solution: string;
  tests: CodeTest[];
  /** sql: criação e carga das tabelas. java, python, js e c: código escondido que vem antes. */
  setup?: string;
  /** Só para c: estímulos da placa simulada. */
  board?: BoardSpec;
}

/** Placa simulada do runtime C: tempo virtual, sem relação com o relógio da pessoa. */
export interface BoardSpec {
  durationMs: number;
  /** Nível de pinos de entrada ao longo do tempo, por exemplo um botão com trepidação. */
  inputs?: { pin: number; label: string; events: { atMs: number; level: 0 | 1 }[] }[];
  /** Tensão em canais analógicos, interpolada entre os pontos. */
  analog?: { channel: number; label: string; points: { atMs: number; volts: number }[] }[];
  /** Bytes que chegam pela UART. */
  uartRx?: { atMs: number; bytes: number[] }[];
}

export interface WebExercise extends ExerciseBase {
  kind: "web";
  starter: WebFiles;
  solution: WebFiles;
  /** Arquivos que a pessoa edita; os outros aparecem só para leitura. */
  editable: ("html" | "css" | "js")[];
  tests: {
    name: string;
    hint?: string;
    /**
     * Corpo de função assíncrona executado dentro da página, com `return` de verdadeiro ou falso.
     * Ajudantes: `$(sel)`, `$$(sel)`, `css(el, prop)`, `box(el)`, `contrast(el)`, `click(el)`,
     * `type(el, texto)`, `key(el, tecla)`, `width(px)` (muda a largura), `wait(ms)`, `textOf(el)`,
     * `linesOf(el)`, `nameOf(el)` e `settle()`. Detalhes em `docs/motores/web-python-sql.md`.
     */
    check: string;
  }[];
}
export interface WebFiles {
  html: string;
  css: string;
  js: string;
}

export interface TerminalExercise extends ExerciseBase {
  kind: "terminal";
  setup: ShellSetup;
  goals: {
    name: string;
    hint?: string;
    /** Comando rodado numa cópia do estado, como root; código de saída 0 cumpre o objetivo. */
    check: string;
  }[];
  /** Comandos que cumprem todos os objetivos, na ordem. */
  solution: string[];
}

/** Máquina simulada. O que não for dito aqui vem de uma imagem padrão pequena e fixa. */
export interface ShellSetup {
  user?: string;
  cwd?: string;
  /** Caminho absoluto → arquivo. Pastas intermediárias são criadas. */
  files?: Record<string, ShellFile>;
  dirs?: { path: string; mode?: string; owner?: string; group?: string }[];
  users?: { name: string; uid?: number; groups?: string[]; shell?: string }[];
  processes?: { pid: number; user: string; command: string; cpu?: number; mem?: number }[];
  services?: { name: string; active: boolean; enabled: boolean; log?: string[] }[];
  ports?: { proto: "tcp" | "udp"; port: number; address?: string; process: string; pid?: number }[];
}
export type ShellFile =
  string | { content: string; mode?: string; owner?: string; group?: string; mtime?: string };

/** Bancada de eletrônica: a pessoa escolhe componentes e a tela calcula o circuito de verdade. */
export interface CircuitExercise extends ExerciseBase {
  kind: "circuito";
  circuit: CircuitSpec;
  /** Todas precisam passar com os valores escolhidos. */
  goals: { name: string; measure: string; min?: number; max?: number; unit: string }[];
  /** Valores que cumprem todas as metas, por id de componente. */
  solution: Record<string, number>;
}

export type CircuitSpec =
  /** Medidas: `vout`, `vopen` (sem carga), `current`, `pr1`, `pr2`, `rth`. Escolhe `r1` e `r2`. */
  | { model: "divisor"; vin: number; loadOhms?: number }
  /** Medidas: `current`, `pr`, `vr`. Escolhe `r`. */
  | { model: "led"; vin: number; vf: number }
  /** Medidas: `fc`, `tau`, `gain` (dB na `probeHz`), `settle` (ms até 99%), `vprobe`, `rout`.
   *  Escolhe `r` e `c`. */
  | { model: "rc-passa-baixa"; vin: number; probeHz: number }
  /** Medidas: `riseTime` (ns, 30% a 70%), `sink` (mA). Escolhe `r`. */
  | {
      model: "pull-up";
      vdd: number;
      busPf: number /** Nome no desenho. Padrão: "SDA ou SCL". */;
      line?: string;
    }
  /** Medidas: `ic`, `ib`, `vce`, `saturation` (Ib real sobre Ib mínimo), `pq`. Escolhe `rb`. */
  | { model: "transistor-chave"; vdrive: number; vcc: number; loadOhms: number; beta: number };

/** Analisador lógico: a pessoa lê a forma de onda e responde os bytes ou o defeito. */
export interface SignalExercise extends ExerciseBase {
  kind: "sinal";
  signal:
    | { bus: "uart"; baud: number; bytes: number[]; parity?: "par" | "impar" }
    | { bus: "i2c"; address: number; read: boolean; bytes: number[]; nackAt?: number }
    | { bus: "spi"; mode: 0 | 1 | 2 | 3; mosi: number[]; miso: number[] };
  /** Perguntas sobre a onda; resposta em hexadecimal, decimal ou texto curto. */
  asks: { label: string; accept: string[] }[];
}

/** Editor de registrador: a pessoa liga e desliga bits e vê o efeito de cada campo. */
export interface RegisterExercise extends ExerciseBase {
  kind: "registrador";
  register: {
    name: string;
    bits: 8 | 16 | 32;
    initial: number;
    fields: {
      name: string;
      high: number;
      low: number;
      /** Significado por valor do campo, por exemplo "0b01" → "saída". */
      values?: Record<string, string>;
      text: string;
    }[];
  };
  /** Valor final esperado; `mask` diz quais bits contam (padrão: todos). */
  target: number;
  mask?: number;
}

export type Exercise =
  | QuizExercise
  | FillExercise
  | OrderExercise
  | PredictExercise
  | NumberExercise
  | MatchExercise
  | FindLineExercise
  | TextExercise
  | CodeExercise
  | WebExercise
  | TerminalExercise
  | CircuitExercise
  | SignalExercise
  | RegisterExercise;
export type ExerciseKind = Exercise["kind"];

/** Exercícios em que a pessoa constrói algo e a plataforma executa ou calcula o resultado. */
export const HANDS_ON_KINDS: readonly ExerciseKind[] = [
  "codigo",
  "web",
  "terminal",
  "circuito",
  "sinal",
  "registrador",
  "texto",
];

/** Todos os exercícios da aula, na ordem da página; o desafio final é o último. */
export function lessonExercises(lesson: Lesson): Exercise[] {
  return [
    ...lesson.chapters.flatMap((c) =>
      c.blocks.flatMap((b) => (b.k === "exercicio" ? [b.exercise] : [])),
    ),
    lesson.challenge,
  ];
}
