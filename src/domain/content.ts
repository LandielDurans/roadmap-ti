// Contratos do conteúdo (02 §4). O conteúdo é estático e tipado em src/content/**.
import type { NewAreaPrefix } from "./areas";
import type {
  AreaId,
  ChecklistItemId,
  GlossaryTermId,
  PhaseId,
  ProjectId,
  QuestionId,
  RoleId,
  SubtopicId,
  TopicId,
  TrackId,
} from "./ids";

/** Sem ano no rótulo (nada de "Diferencial 2026"). */
export type Priority = "essencial" | "diferencial" | "avancado";

export interface Track {
  id: TrackId;
  label: string;
  description: string;
  /** Cor de texto/borda (hex). Nunca é o único sinal: o chip sempre tem rótulo e ícone. */
  color: string;
  /** Nome do ícone (mapa em components/ui/icons). */
  icon: string;
}

export interface Phase {
  id: PhaseId;
  order: number;
  /** "FASE 0" */
  code: string;
  title: string;
  /** Título que cabe embaixo da estação do mapa (até 25 letras); o leitor de tela lê o `title`. */
  short: string;
  /** Exibida na UI (na v1 nunca era renderizada). */
  description: string;
  /** 3–5 frases do tipo "ao final você consegue…". */
  outcomes: string[];
  milestoneProjectIds: ProjectId[];
}

export interface Subtopic {
  id: SubtopicId;
  /** `backticks` = código inline (renderizado por <InlineCode>, nunca innerHTML). */
  text: string;
  /** Rastreio da v1 ("t10#0"); só nos 120 subtópicos herdados. */
  legacyRef?: `t${number}#${number}`;
}

export type ResourceKind =
  | "documentacao"
  | "datasheet-manual"
  | "curso"
  | "livro-livre"
  | "ferramenta"
  | "norma"
  | "especificacao"
  | "video";

export interface Resource {
  kind: ResourceKind;
  title: string;
  /** https e domínio na allowlist (src/content/linkPolicy.ts). */
  url: string;
  free: boolean;
  lang: "pt-BR" | "en";
  /** Ex.: "documento pago; consulte o resumo público". Nunca preço. */
  note?: string;
}

export interface AiGuidance {
  strategy: string;
  /** Copiável. */
  prompt: string;
}

export interface SelfCheck {
  question: string;
  answer: string;
}

export interface Topic {
  id: TopicId;
  phase: PhaseId;
  track: TrackId;
  priority: Priority;
  hours: number;
  /** Ordem global (1..N). */
  order: number;
  /** Sem prefixo numérico ("1. "): a numeração é visual. */
  title: string;
  /** 1–2 frases. */
  summary: string;
  /** Por que importa (sem números de mercado sem fonte). */
  why: string;
  /** ≥ 5, ids estáveis. */
  subtopics: Subtopic[];
  /** ≥ 2 */
  tools: string[];
  /** ≥ 2, gratuitos primeiro. */
  resources: Resource[];
  ai: AiGuidance;
  /** Mini-desafio verificável. */
  challenge: string;
  /** 3–5 critérios objetivos de "dominei". */
  mastery: string[];
  /** ≥ 2 perguntas de autoavaliação com resposta. */
  selfCheck: SelfCheck[];
  /** Mesma fase ou anteriores; grafo acíclico. */
  prerequisites: TopicId[];
  /** Sucessor primário de um tópico v1. */
  legacyId?: `t${number}`;
}

export interface ProjectDeliverable {
  /** Slug único no projeto. */
  id: string;
  text: string;
}

export type ProjectLevel = "iniciante" | "intermediario" | "avancado" | "contratacao";

export interface Project {
  id: ProjectId;
  order: number;
  level: ProjectLevel;
  title: string;
  summary: string;
  phaseIds: PhaseId[];
  topicIds: TopicId[];
  components: string[];
  /**
   * Hardware: como fazer sem hardware (simulador). Outras áreas: ambiente mínimo para fazer em
   * casa (o rótulo vem de `Area.labels.setup`). Sem preço e sem "100% gratuito" se não for verdade.
   */
  withoutHardware: string;
  architecture: string[];
  deliverables: ProjectDeliverable[];
  proves: string;
  stretchGoals: string[];
  hours: number;
  /** Alerta de segurança (rede elétrica, bateria de lítio etc.), quando houver. */
  safety?: string;
  legacyIndex?: 1 | 2 | 3 | 4 | 5;
}

/** Categorias da área Hardware. */
export type HardwareQuestionCategory =
  | "c-memoria"
  | "arquitetura-mcu"
  | "eletronica"
  | "protocolos-perifericos"
  | "rtos-concorrencia"
  | "linux"
  | "redes-iot"
  | "seguranca"
  | "qualidade-git"
  | "ia-edge"
  | "comportamental";
/** As outras áreas usam categorias com o prefixo da área (ADR 0010). */
export type QuestionCategory = HardwareQuestionCategory | `${NewAreaPrefix}${string}`;

export interface InterviewQuestion {
  id: QuestionId;
  category: QuestionCategory;
  level: "junior" | "pleno";
  question: string;
  /** Parágrafos; `backticks` para código. */
  answer: string[];
  followUps: string[];
  topicIds: TopicId[];
  legacyIndex?: number;
}

export interface GlossaryTerm {
  id: GlossaryTermId;
  term: string;
  /** "Inter-Integrated Circuit" */
  expansion?: string;
  /** 1–3 frases. */
  definition: string;
  topicIds: TopicId[];
  seeAlso: GlossaryTermId[];
}

export interface Role {
  id: RoleId;
  name: string;
  tag: string;
  description: string;
  coreTopicIds: TopicId[];
  portfolioProjectIds: ProjectId[];
  /** Sem salário. */
  entryTips: string[];
}

/** Sem valor: preço muda. A tela só diz se é gratuito e manda conferir na página oficial. */
export type CourseCost = "gratuito" | "gratuito-certificado-pago" | "pago";

/** Curso, formação ou certificação recomendada na área (página oficial de quem oferece). */
export interface Course {
  /** Com o prefixo da área. Não guarda progresso. */
  id: string;
  kind: "curso" | "certificacao" | "formacao";
  title: string;
  provider: string;
  url: string;
  lang: "pt-BR" | "en";
  cost: CourseCost;
  level: "base" | "intermediario" | "avancado";
  /** O que ensina, em uma ou duas frases concretas. */
  focus: string;
  /** Para quem vale a pena (e o que precisa saber antes). */
  bestFor: string;
  /** Ressalva honesta: o que falta, o que muda, quando não escolher. */
  caveat: string;
  topicIds: TopicId[];
}

export type ChecklistGroup = "curriculo" | "linkedin" | "github" | "candidatura";

export interface ChecklistItem {
  id: ChecklistItemId;
  group: ChecklistGroup;
  text: string;
  why?: string;
}

export interface ContentBundle {
  tracks: Track[];
  phases: Phase[];
  topics: Topic[];
  projects: Project[];
  questions: InterviewQuestion[];
  glossary: GlossaryTerm[];
  roles: Role[];
  checklist: ChecklistItem[];
  revision: string;
}

/** Telas que existem dentro de cada área. */
export type AreaViewId =
  "inicio" | "roadmap" | "trilhas" | "projetos" | "carreira" | "glossario" | "plano";
export const AREA_VIEW_IDS: readonly AreaViewId[] = [
  "inicio",
  "roadmap",
  "trilhas",
  "projetos",
  "carreira",
  "glossario",
  "plano",
];

export interface AreaTab {
  /** Rótulo completo (tooltip, título). Precisa continuar compreensível fora do contexto. */
  label: string;
  /** Rótulo curto (navegação inferior). */
  short: string;
  /** Nome do ícone (mapa em components/ui/icons). */
  icon: string;
  /** Título (h1) da tela. */
  title: string;
  /** Texto de abertura da tela. */
  intro: string;
}

/** Identidade de uma área: textos e abas. As cores ficam no CSS, em `[data-area="<id>"]`. */
export interface Area {
  id: AreaId;
  order: number;
  /** "Back-end Java & IA" */
  label: string;
  /** "Back-end" */
  short: string;
  icon: string;
  /** h1 da página inicial da área. */
  headline: string;
  /** Uma frase para o cartão da escolha de roadmap. */
  tagline: string;
  /** Parágrafo de abertura da área (sem contagens escritas à mão). */
  summary: string;
  /** "Do zero a …" */
  destination: string;
  tabs: Record<AreaViewId, AreaTab>;
  labels: {
    /** Título da seção `withoutHardware` do projeto. */
    setup: string;
    /** Título da linha do tempo de fases na página inicial da área. */
    timeline: string;
  };
  /** Aviso fixo da área (ex.: limites legais em Cibersegurança). */
  notice?: { title: string; text: string };
}

/**
 * Ligação de um tópico desta área com um de outra. Pré-requisito fica só dentro da área, porque o
 * plano semanal depende dele; a ponte é sugestão. Destino em área reservada fica oculto até ela entrar.
 */
export interface AreaBridge {
  from: TopicId;
  to: TopicId;
  /** "prepara": este tópico abre caminho para o outro. "aprofunda": o outro vai mais fundo no assunto. */
  kind: "prepara" | "aprofunda";
  /** O que muda de um para o outro. */
  why: string;
}

/** Conteúdo de UMA área: mesmo formato do bundle, mais a identidade. */
export interface AreaContent extends ContentBundle {
  area: Area;
  questionCategories: { id: QuestionCategory; label: string }[];
  /** Vazio quando a área ainda não tem recomendações. */
  courses: Course[];
  bridges: AreaBridge[];
}

/** Todas as áreas. Os campos do bundle são a soma, na ordem das áreas (busca, validação, import). */
export interface SiteContent extends ContentBundle {
  areas: AreaContent[];
}
