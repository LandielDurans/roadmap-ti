// Catálogo das 20 áreas (ADR 0010 e docs/pipeline/18). Escrito uma vez: publicar uma área não mexe
// aqui, só nas pastas dela. Estar no catálogo não é estar no site: a área aparece quando
// `src/content/areas/<id>/index.ts` deixa de exportar null.

/** Famílias da navegação, na ordem em que aparecem. Vão no endereço (`#familia-<id>`). */
export const AREA_FAMILIES = [
  {
    id: "software",
    label: "Software",
    short: "Software",
    icon: "terminalBox",
    text: "Quem escreve o programa: o servidor, a tela e o caminho entre os dois.",
  },
  {
    id: "ia",
    label: "Inteligência artificial",
    short: "IA",
    icon: "brain",
    text: "Quem usa, constrói e mantém sistemas com modelos de linguagem.",
  },
  {
    id: "dados",
    label: "Dados",
    short: "Dados",
    icon: "table",
    text: "Quem guarda, move e explica os dados.",
  },
  {
    id: "maquinas",
    label: "Máquinas, redes e segurança",
    short: "Máquinas",
    icon: "server",
    text: "Quem projeta, liga, opera e protege o que fica por baixo do programa.",
  },
  {
    id: "produto",
    label: "Produto e design",
    short: "Produto",
    icon: "frame",
    text: "Quem decide o que fazer, para quem e como a pessoa vai usar.",
  },
] as const;
export type AreaFamily = (typeof AREA_FAMILIES)[number]["id"];

interface CatalogEntry {
  /** Vai no endereço (`#<id>`) e no progresso salvo: nunca muda. */
  id: string;
  /** Prefixo obrigatório de todo id novo da área. Só Hardware, que nasceu antes, não tem. */
  prefix: "" | `${string}-`;
  family: AreaFamily;
  /** Cor de partida; a área pode ajustar o tom no tema dela. */
  accent: `#${string}`;
}

/** A posição é a ordem no site. Área nova entra no fim: a ordem das que já existem não muda. */
export const AREA_CATALOG = [
  { id: "hardware", prefix: "", family: "maquinas", accent: "#8b5cf6" },
  { id: "backend", prefix: "be-", family: "software", accent: "#f97316" },
  { id: "frontend", prefix: "fe-", family: "software", accent: "#ff4f87" },
  { id: "ia", prefix: "ia-", family: "ia", accent: "#06b6d4" },
  { id: "ciber", prefix: "cs-", family: "maquinas", accent: "#22c55e" },
  { id: "linux", prefix: "lx-", family: "maquinas", accent: "#facc15" },
  { id: "engia", prefix: "ae-", family: "ia", accent: "#e30df2" },
  { id: "fullstack", prefix: "fs-", family: "software", accent: "#6ef7dc" },
  { id: "devops", prefix: "dv-", family: "maquinas", accent: "#0d87f2" },
  { id: "analise", prefix: "an-", family: "dados", accent: "#87f53d" },
  { id: "engdados", prefix: "ed-", family: "dados", accent: "#35b37e" },
  { id: "ciencia", prefix: "dt-", family: "dados", accent: "#9eb7fa" },
  { id: "redes", prefix: "rd-", family: "maquinas", accent: "#468c91" },
  { id: "infra", prefix: "nf-", family: "maquinas", accent: "#8a94a8" },
  { id: "design", prefix: "dp-", family: "produto", accent: "#ce85e0" },
  { id: "banco", prefix: "bd-", family: "dados", accent: "#7f9a3c" },
  { id: "ux", prefix: "ux-", family: "produto", accent: "#f8c5fc" },
  { id: "pm", prefix: "pm-", family: "produto", accent: "#c97f95" },
  { id: "fde", prefix: "fd-", family: "software", accent: "#f22b0d" },
  { id: "prompts", prefix: "pc-", family: "ia", accent: "#dbe7f5" },
] as const satisfies readonly CatalogEntry[];

type Entry = (typeof AREA_CATALOG)[number];
/** Cada área é um roadmap completo com identidade própria (ADR 0010). */
export type AreaId = Entry["id"];
/** Todas menos Hardware, cujo conteúdo é anterior às áreas e não tem blueprint nem prefixo. */
export type NewAreaId = Exclude<AreaId, "hardware">;
export type NewAreaPrefix = Exclude<Entry["prefix"], "">;

const FAMILY_OF = new Map<AreaId, AreaFamily>(AREA_CATALOG.map((a) => [a.id, a.family]));

export type FamilyGroup<T> = (typeof AREA_FAMILIES)[number] & { areas: T[] };
/** Áreas agrupadas por família, na ordem do catálogo. Família sem nenhuma área não aparece. */
export function byFamily<T extends { area: { id: AreaId } }>(
  areas: readonly T[],
): FamilyGroup<T>[] {
  return AREA_FAMILIES.map((f) => ({
    ...f,
    areas: areas.filter((a) => FAMILY_OF.get(a.area.id) === f.id),
  })).filter((f) => f.areas.length > 0);
}
