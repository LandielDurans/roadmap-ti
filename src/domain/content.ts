// Contratos do conteúdo (02 §4). O conteúdo é estático e tipado em src/content/**.
import type {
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
  /** Como fazer sem hardware (simulador), sem preço e sem "100% gratuito" se não for verdade. */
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

export type QuestionCategory =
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
