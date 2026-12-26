// O que o site faz com o progresso de quem já usa, escrito como dado para comparar com a gravação.
//   ids.json       ids publicados na 2.1.0. Tudo aqui é montado a partir deles.
//   trava.json     permanente: progresso, importação, exportação, perda, rotas e plano. Só ids e números.
//   migracao.json  provisório: textos e busca. Serve só à passagem para as 20 áreas (docs/pipeline/18).
// Corrigir um texto não mexe na trava. Regravar: ver o cabeçalho de `golden.test.ts`.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { buildWeeklyPlan, planToText } from "@/application/plan/weeklyPlan";
import { importLoss } from "@/application/progress/importLoss";
import {
  essentialProgress,
  lastActiveTopic,
  overallProgress,
  phaseProgress,
  projectsProgress,
} from "@/application/progress/selectors";
import {
  areaHref,
  formatRoute,
  parseHash,
  type RouteLookup,
} from "@/application/routing/hashRoute";
import { createSiteSearch } from "@/components/layout/siteSearch";
import type { AreaContent, ContentBundle, SiteContent } from "@/domain/content";
import { AREA_VIEW_IDS } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { type AppStateV2, createDefaultState, type PlanState } from "@/domain/state";
import { exportStateJson } from "@/infrastructure/transfer/exportState";
import { importState } from "@/infrastructure/transfer/importState";
import { validateState } from "@/infrastructure/transfer/validateState";
import { FIXTURE_DIR } from "@/test/fixtures/migration";
import recorded from "./ids.json";

export const NOW = "2026-12-26T12:00:00.000Z";

/** Listas de ids separados por espaço; subtópico, entregável e exercício ficam sob o dono. */
interface AreaIds {
  phases: string;
  tracks: string;
  topics: Record<string, string>;
  projects: Record<string, string>;
  questions: string;
  glossary: string;
  checklist: string;
  exercises: Record<string, string>;
}
export const GOLDEN: Readonly<Record<string, AreaIds>> = recorded;
export const GOLDEN_AREAS = Object.entries(GOLDEN).map(([id, ids]) => ({
  id: id as AreaId,
  tracks: list(ids.tracks),
  phases: list(ids.phases),
  topics: Object.entries(ids.topics).map(([topic, subs]) => ({
    id: topic,
    subtopics: list(subs).map((s) => `${topic}--${s}`),
  })),
  projects: Object.entries(ids.projects).map(([project, d]) => ({
    id: project,
    deliverables: list(d),
  })),
  questions: list(ids.questions),
  glossary: list(ids.glossary),
  checklist: list(ids.checklist),
  exercises: Object.entries(ids.exercises).map(([topic, e]) => ({ id: topic, exercises: list(e) })),
}));
type GoldenArea = (typeof GOLDEN_AREAS)[number];

function list(text: string): string[] {
  return text === "" ? [] : text.split(" ");
}
/** Impressão digital de um valor grande: qualquer diferença de texto, ordem ou tipo aparece. */
export function digest(value: unknown): string {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

// ---------- entradas ----------

const STATUS = ["todo", "doing", "done"] as const;
const CONFIDENCE = ["nao-vista", "revisando", "confiante"] as const;
const all = <K extends keyof GoldenArea>(key: K): GoldenArea[K][number][] =>
  GOLDEN_AREAS.flatMap((a) => a[key] as GoldenArea[K][number][]);

/** Progresso cheio, sem sorteio: toda id publicada aparece em pelo menos um dos estados. */
function makeState(seed: number): AppStateV2 {
  const s = createDefaultState(NOW);
  let i = seed;
  s.plan = { hoursPerWeek: 7, scope: "tudo", startDate: "2026-01-05", trackFocus: "core" };
  s.areaPlans = Object.fromEntries(
    GOLDEN_AREAS.slice(1).map((a, k) => [
      a.id,
      {
        hoursPerWeek: 5 + k,
        scope: "essencial",
        startDate: null,
        trackFocus: a.tracks[k % a.tracks.length],
      } as PlanState,
    ]),
  );
  const lessons: NonNullable<AppStateV2["lessons"]> = {};
  for (const t of all("topics")) {
    i++;
    const status = STATUS[i % 3] ?? "todo";
    s.topics[t.id] = {
      status,
      checked: t.subtopics.filter((_, k) => status === "done" || (k + i) % (seed + 2) === 0).sort(),
      notes: i % 5 === 0 ? `nota ${t.id}` : "",
      updatedAt: new Date(Date.UTC(2026, 0, 1) + i * 3_600_000).toISOString(),
    };
    if (i % 4 === 0) lessons[t.id] = { solved: ["ex-a", "ex-b"], updatedAt: NOW };
  }
  s.lessons = lessons;
  for (const p of all("projects")) {
    i++;
    s.projects[p.id] = {
      status: STATUS[i % 3] ?? "todo",
      deliverables: p.deliverables.filter((_, k) => (k + i) % 2 === 0).sort(),
      notes: i % 3 ? "" : "n",
      updatedAt: NOW,
    };
  }
  for (const q of all("questions")) {
    i++;
    if (i % 3) s.questions[q] = CONFIDENCE[i % 3] ?? "nao-vista";
  }
  for (const c of all("checklist")) {
    i++;
    if (i % 2) s.checklist[c] = true;
  }
  return s;
}

/** Com lixo: ids que não existem, tipos errados e órfãos que voltaram a existir. */
function makeDirty(base: AppStateV2): unknown {
  // biome-ignore lint/suspicious/noExplicitAny: a graça é justamente fugir do tipo
  const d: any = structuredClone(base);
  d.topics["topico-removido"] = {
    status: "done",
    checked: ["topico-removido--x"],
    notes: "guardar",
    updatedAt: NOW,
  };
  d.topics["be-ci-cd"].checked.push(
    "be-ci-cd--subtopico-removido",
    "fe-html-semantico--nao-existe",
    7,
  );
  d.projects["be-projeto-removido"] = {
    status: "doing",
    deliverables: ["a"],
    notes: "",
    updatedAt: NOW,
  };
  d.projects["p01-blink-profissional-e-cli-serial"].deliverables.push("entregavel-removido");
  d.questions["cs-pergunta-removida"] = "confiante";
  d.questions["analise-estatica-e-misra"] = "talvez";
  d.checklist["fe-item-removido"] = true;
  d.areaPlans.marte = { hoursPerWeek: 3 };
  d.areaPlans.backend.trackFocus = "fe-css";
  d.lessons["topico-removido"] = { solved: ["a"], updatedAt: NOW };
  const back = GOLDEN_AREAS[1]?.topics[0];
  if (!back) throw new Error("ids.json sem tópicos");
  delete d.topics[back.id];
  d.orphaned.topics = {
    [back.id]: { status: "doing", checked: [], notes: "voltou", updatedAt: NOW },
    "projeto:lx-nao-existe": { status: "todo" },
    "aula:be-ci-cd": { solved: ["ex-c"], updatedAt: NOW },
    "plano:venus": {},
  };
  d.orphaned.subtopics = { [back.id]: [back.subtopics[0], "sumiu--x"] };
  return d;
}

const A = makeState(0);
const B = makeState(1);
const EMPTY = createDefaultState(NOW);
const CASES: Record<string, unknown> = {
  A,
  B,
  lixo: makeDirty(A),
  vazio: EMPTY,
  versao3: { version: 3 },
  semPlano: { version: 2, topics: {} },
};
export const VALID_STATES = { A, B, vazio: EMPTY };

// ---------- trava permanente ----------

/**
 * As áreas originais só com o que existia na gravação: tópico ou área nova não muda a conta de
 * ninguém. Mudar horas, prioridade, fase ou pré-requisito muda, e é para aparecer mesmo.
 */
function onlyRecorded(site: SiteContent): AreaContent[] {
  return GOLDEN_AREAS.map((g) => {
    const a = site.areas.find((x) => x.area.id === g.id);
    if (!a) throw new Error(`a área publicada "${g.id}" sumiu do site`);
    const topics = new Map(g.topics.map((t) => [t.id, new Set(t.subtopics)]));
    const projects = new Map(g.projects.map((p) => [p.id, new Set(p.deliverables)]));
    return {
      ...a,
      phases: a.phases
        .filter((p) => g.phases.includes(p.id))
        .map((p) => ({
          ...p,
          milestoneProjectIds: p.milestoneProjectIds.filter((id) => projects.has(id)),
        })),
      topics: a.topics
        .filter((t) => topics.has(t.id))
        .map((t) => ({ ...t, subtopics: t.subtopics.filter((s) => topics.get(t.id)?.has(s.id)) })),
      projects: a.projects
        .filter((p) => projects.has(p.id))
        .map((p) => ({
          ...p,
          deliverables: p.deliverables.filter((d) => projects.get(p.id)?.has(d.id)),
        })),
    };
  });
}

export function lookupOf(site: SiteContent): RouteLookup {
  const owners = (key: "topics" | "projects" | "glossary" | "questions") => {
    const map = new Map(site.areas.flatMap((a) => a[key].map((x) => [x.id, a.area.id] as const)));
    return (id: string) => map.get(id) ?? null;
  };
  return {
    topic: owners("topics"),
    project: owners("projects"),
    term: owners("glossary"),
    question: owners("questions"),
  };
}

const HASHES = [
  ...["", "#", "#inicio", "#sobre", "#nada", "#topico-nao-existe", "#topico-be-nao-existe"],
  ...["#termo-ia-nao-existe", "#projeto-", "#backend-nada", "#/roadmap", "#ROADMAP", " #Sobre "],
  ...AREA_VIEW_IDS.map((v) => `#${v}`),
  ...GOLDEN_AREAS.flatMap((a) => [
    `#${a.id}-inicio`,
    ...AREA_VIEW_IDS.map((v) => areaHref(a.id, v)),
  ]),
];

/** Rotas das telas e dos endereços que não existem. As de detalhe o teste confere uma a uma. */
export function routes(site: SiteContent) {
  const lookup = lookupOf(site);
  return Object.fromEntries(
    HASHES.map((h) => {
      const r = parseHash(h, lookup);
      return [h, `${Object.values(r).join(" ")} → ${formatRoute(r)}`];
    }),
  );
}

export function progress(site: SiteContent) {
  const areas = onlyRecorded(site);
  const topics = areas.flatMap((a) => a.topics);
  const of = (s: AppStateV2) => ({
    ultimoDoSite: lastActiveTopic({ topics } as ContentBundle, s)?.id ?? null,
    areas: Object.fromEntries(
      areas.map((a) => [
        a.area.id,
        {
          geral: Object.values(overallProgress(a, s)),
          essencial: Object.values(essentialProgress(a, s)),
          projetos: Object.values(projectsProgress(a, s)),
          ultimo: lastActiveTopic(a, s)?.id ?? null,
          fases: a.phases.map((p) => phaseProgress(a, s, p.id).completion),
        },
      ]),
    ),
  });
  return { A: of(A), B: of(B), vazio: of(EMPTY) };
}

export function validation(site: SiteContent) {
  return Object.fromEntries(
    Object.entries(CASES).map(([name, s]) => {
      const v = validateState(s, site, NOW);
      const notes = (v.ok ? v.warnings : v.errors).map((i) => `${i.code} ${i.path}`);
      return [name, { ok: v.ok, avisos: notes, resultado: digest(v) }];
    }),
  );
}

export function exports(site: SiteContent) {
  return {
    A: digest(exportStateJson(A, NOW, site.revision)),
    B: digest(exportStateJson(B, NOW, site.revision)),
  };
}

export function imports(site: SiteContent) {
  const files = fs
    .readdirSync(FIXTURE_DIR)
    .filter((f) => f.includes(".input."))
    .sort();
  const of = (text: string) => {
    const r = importState(text, site, NOW);
    return r.ok
      ? {
          origem: r.source,
          resumo: r.summary,
          avisos: r.warnings.length,
          resultado: digest(r),
        }
      : { erros: r.errors.map((e) => e.code), resultado: digest(r) };
  };
  return {
    ...Object.fromEntries(
      files.map((f) => [f, of(fs.readFileSync(path.join(FIXTURE_DIR, f), "utf8"))]),
    ),
    idaEVolta: of(exportStateJson(A, NOW, site.revision)),
  };
}

export function losses(site: SiteContent) {
  // Sem o rótulo: é texto da área, e pode ser corrigido.
  const of = (now: AppStateV2, next: AppStateV2) =>
    importLoss(site, now, next).map(({ label: _label, ...loss }) => Object.values(loss).join(" "));
  return { AB: of(A, B), BA: of(B, A), Avazio: of(A, EMPTY) };
}

const PLAN = {
  hoursPerWeek: 10,
  scope: "tudo",
  startDate: "2026-01-05",
  trackFocus: null,
  reviewShare: 0.15,
} as const;

/** O plano por ids e horas. O texto copiado, com os títulos, fica em `migration`. */
export function plans(site: SiteContent) {
  return Object.fromEntries(
    onlyRecorded(site).flatMap((a) =>
      Object.entries({ vazio: EMPTY, B }).map(([name, s]) => {
        const p = buildWeeklyPlan(a, s, PLAN);
        return [
          `${a.area.id} ${name}`,
          `${p.weeks.length} semanas, ${p.totalStudyHours} h, ${p.skippedDone} fora: ${digest(p)}`,
        ];
      }),
    ),
  );
}

// ---------- provisório: textos e busca ----------

const QUERIES =
  "mutex,idempotência,docker,transação,RAG,flexbox,acessibilidade,permissões,systemd,ssh,sql injection,volatile,uart,prompt,embedding,kafka,índice,deadlock,kubernetes,threat,phishing,grid,react,java,ansible,cache,log,ci,git,currículo,teste,dns,tls,backup,agente,claude,quantização,i2c,container queries,zzz".split(
    ",",
  );
const KINDS = [
  ...["tracks", "phases", "topics", "projects", "questions", "glossary", "roles"],
  ...["checklist", "courses"],
] as (keyof ContentBundle & keyof AreaContent)[];

type Search = ReturnType<typeof createSiteSearch>;
/** 280 consultas: 40 palavras em cada área e fora delas. */
export function searches(search: Search) {
  return Object.fromEntries(
    QUERIES.map((q) => [
      q,
      [null, ...GOLDEN_AREAS.map((a) => a.id)]
        .map((area) => {
          const found = search(q, area).map((r) => `${r.kind}:${r.id}`);
          return `${found.length}:${digest(found).slice(0, 8)}`;
        })
        .join(" "),
    ]),
  );
}

export function migration(site: SiteContent) {
  const areas = site.areas.filter((a) => a.area.id in GOLDEN);
  return {
    textos: Object.fromEntries(
      areas.map((a) => [a.area.id, Object.fromEntries(KINDS.map((k) => [k, digest(a[k])]))]),
    ),
    plano: Object.fromEntries(
      areas.map((a) => [
        a.area.id,
        digest(planToText(buildWeeklyPlan(a, B, PLAN), a, a.area.label)),
      ]),
    ),
    busca: searches(createSiteSearch(site)),
  };
}
