// Conteúdo das áreas novas (ADR 0010). ESTRITO por padrão: a área precisa estar completa.
// Durante a escrita: AREA=backend AREA_PARTIAL=1 npx vitest run src/content/areas
import { describe, expect, it } from "vitest";
import type { AreaContent } from "@/domain/content";
import { AREA_VIEW_IDS } from "@/domain/content";
import { AREA_IDS, AREA_PREFIX, type NewAreaId, SLUG_RE, SUBTOPIC_ID_RE } from "@/domain/ids";
import { AREA_CONTENTS, AREAS, CONTENT } from "../index";
import { isAllowedCourseUrl, isAllowedUrl } from "../linkPolicy";
import { type AreaSpec, termKey } from "./blueprintKit";
import { SPECS } from "./specs";

const ONLY = process.env.AREA;
const STRICT = process.env.AREA_PARTIAL !== "1";

/** Tamanho mínimo, em caracteres: texto de enfeite ou campo pela metade não passa. */
const MIN = {
  summary: 100,
  why: 220,
  subtopic: 60,
  strategy: 160,
  prompt: 450,
  challenge: 260,
  mastery: 30,
  question: 20,
  answer: 140,
} as const;
const NEW_IDS = AREA_IDS.filter((id): id is NewAreaId => id !== "hardware");
const NEW_AREAS = NEW_IDS.flatMap((id): [NewAreaId, AreaContent, AreaSpec][] => {
  const [content, spec] = [AREA_CONTENTS[id], SPECS[id]];
  return content && spec && (!ONLY || id === ONLY) ? [[id, content, spec]] : [];
});

function strings(value: unknown, at = "$"): { at: string; s: string }[] {
  if (typeof value === "string") return [{ at, s: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${at}[${i}]`));
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => strings(v, `${at}.${k}`));
  return [];
}
function dupes(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const id of ids) (seen.has(id) ? out : seen).add(id);
  return [...out];
}

const FORBIDDEN: { re: RegExp; why: string; outsideCode?: true }[] = [
  { re: /R\$|US\$|€/, why: "preço" },
  // Dentro da crase, `$1` é parâmetro de script ou campo do awk, não valor.
  { re: /\$\s?\d/, why: "preço", outsideCode: true },
  { re: /\p{Extended_Pictographic}/u, why: "emoji" },
  { re: /100\s?%\s*gratuito/i, why: "afirmação '100% gratuito'" },
  { re: /\bsal[aá]rio/i, why: "promessa de salário" },
  { re: /edi[cç][aã]o 20\d\d/i, why: "rótulo datado" },
  { re: /<\/?(?:b|i|em|strong|br|p|div|span)\b[^`]*>(?![^`]*`)/i, why: "HTML fora de crase" },
  { re: /\*\*[^*\s][^*]*\*\*(?![^`]*`)/, why: "markdown no conteúdo (é texto puro)" },
  // Id de modelo envelhece: fale da família e aponte a página de modelos.
  { re: /\bclaude-(?:opus|sonnet|haiku|fable|\d)[\w.-]*\d/i, why: "id fixo de modelo" },
  { re: /\blorem ipsum\b|\bTODO\b|\bTBD\b/, why: "texto provisório" },
];
/** Motivos pelos quais um texto é recusado. Vazio quando está limpo. */
function forbiddenIn(s: string): string[] {
  const prose = s.replace(/`[^`]*`/g, "``");
  return FORBIDDEN.filter((f) => f.re.test(f.outsideCode ? prose : s)).map((f) => f.why);
}
function checkText(label: string, value: unknown) {
  for (const { at, s } of strings(value)) {
    expect(s.trim().length, `${label} ${at} vazio`).toBeGreaterThan(0);
    expect((s.match(/`/g) ?? []).length % 2, `${label} ${at} crase desbalanceada: ${s}`).toBe(0);
    expect(forbiddenIn(s), `${label} ${at}: ${s}`).toEqual([]);
  }
}

describe("áreas", () => {
  // AREA_PARTIAL herdado do shell, ou AREA com erro de digitação, deixaria tudo verde sem testar.
  it("AREA é uma área nova publicada e AREA_PARTIAL só vale com AREA", () => {
    if (ONLY !== undefined) expect(NEW_AREAS.map(([id]) => id)).toEqual([ONLY]);
    if (!STRICT) expect(ONLY, "AREA_PARTIAL=1 exige AREA=<área>").toBeDefined();
  });

  it("controle: preço é recusado, parâmetro de shell na crase não", () => {
    for (const s of [
      "custa $5",
      "custa $ 5",
      "R$ 10",
      "`R$ 10`",
      "US$ 3",
      "€ 9",
      "use $1 no script",
    ])
      expect(forbiddenIn(s), s).toContain("preço");
    for (const s of ["`$1` é o primeiro argumento", "`awk '{print $1}'` mostra a coluna"])
      expect(forbiddenIn(s), s).toEqual([]);
  });

  it("vaga reservada não tem conteúdo nem spec; publicada tem os dois", () => {
    const published = (r: Readonly<Record<string, unknown>>) => NEW_IDS.filter((id) => r[id]);
    expect(published(SPECS)).toEqual(published(AREA_CONTENTS));
    expect(AREA_CONTENTS.hardware).not.toBeNull();
  });

  it("todas as áreas na ordem do catálogo, com todas as abas", () => {
    for (const [id, content] of Object.entries(AREA_CONTENTS))
      if (content) expect(content.area.id, "pasta trocada").toBe(id);
    AREAS.forEach((a) => {
      expect(a.area.order, a.area.id).toBe(AREA_IDS.indexOf(a.area.id));
      expect(Object.keys(a.area.tabs).sort()).toEqual([...AREA_VIEW_IDS].sort());
      const { inicio, ...tabs } = a.area.tabs;
      checkText(`abas ${a.area.id}`, tabs);
      expect(inicio.label.length).toBeGreaterThan(0);
    });
  });

  it("nenhum id se repete entre as áreas (o progresso é um só)", () => {
    expect(dupes(CONTENT.topics.map((t) => t.id))).toEqual([]);
    expect(dupes(CONTENT.topics.flatMap((t) => t.subtopics.map((s) => s.id)))).toEqual([]);
    expect(dupes(CONTENT.projects.map((p) => p.id))).toEqual([]);
    expect(dupes(CONTENT.questions.map((q) => q.id))).toEqual([]);
    expect(dupes(CONTENT.glossary.map((g) => g.id))).toEqual([]);
    expect(dupes(CONTENT.checklist.map((c) => c.id))).toEqual([]);
    expect(dupes(CONTENT.roles.map((r) => r.id))).toEqual([]);
    expect(dupes(CONTENT.phases.map((p) => p.id))).toEqual([]);
    expect(dupes(CONTENT.tracks.map((t) => t.id))).toEqual([]);
  });
});

describe.each(NEW_AREAS)("área %s", (areaId, c, spec) => {
  const prefix = AREA_PREFIX[areaId];
  const specById = new Map(spec.topics.map((t) => [t.id, t]));
  const topicIds = new Set(spec.topics.map((t) => t.id));
  const projectIds = new Set(spec.projects.map((p) => p.id));
  const trackIds = new Set(c.tracks.map((t) => t.id));
  const phaseOrder = new Map(c.phases.map((p) => [p.id, p.order]));

  it("total de tópicos e horas da área é o registrado", () => {
    expect({
      topics: spec.topics.length,
      hours: spec.topics.reduce((n, t) => n + t.hours, 0),
    }).toEqual(spec.totals);
  });

  it("blueprint: ids com prefixo, trilhas e fases existentes, grafo acíclico", () => {
    expect(dupes(spec.topics.map((t) => t.id))).toEqual([]);
    for (const t of spec.topics) {
      expect(t.id.startsWith(prefix) && SLUG_RE.test(t.id), t.id).toBe(true);
      expect(trackIds.has(t.track), `${t.id} trilha ${t.track}`).toBe(true);
      expect(phaseOrder.has(t.phase), `${t.id} fase ${t.phase}`).toBe(true);
      for (const pre of t.prerequisites) {
        const p = specById.get(pre);
        expect(p, `${t.id} → ${pre}`).toBeDefined();
        // Todo pré-requisito vem antes na ordem global: garante que não há ciclo.
        expect(p?.order ?? 999, `${pre} antes de ${t.id}`).toBeLessThan(t.order);
      }
    }
    for (const tr of c.tracks)
      expect(
        spec.topics.some((t) => t.track === tr.id),
        `trilha vazia ${tr.id}`,
      ).toBe(true);
  });

  it("fases com 3 a 5 resultados e marcos válidos", () => {
    c.phases.forEach((p, i) => {
      expect(p.id).toBe(`${prefix}fase-${i}`);
      expect(p.order).toBe(i);
      expect(p.outcomes.length).toBeGreaterThanOrEqual(3);
      expect(p.outcomes.length).toBeLessThanOrEqual(5);
      for (const id of p.milestoneProjectIds) expect(projectIds.has(id), id).toBe(true);
      checkText(`fase ${p.id}`, p);
    });
    for (const t of c.tracks) checkText(`trilha ${t.id}`, t);
  });

  it("tópicos: arquivo certo, campos mínimos, links oficiais e texto limpo", () => {
    for (const [phase, list] of Object.entries(spec.files))
      for (const t of list) expect(t.phase, `${t.id} no arquivo de ${phase}`).toBe(phase);
    if (STRICT) expect(c.topics.map((t) => t.id)).toEqual(spec.topics.map((t) => t.id));
    for (const t of c.topics) {
      const target = Math.max(5, specById.get(t.id)?.subtopicTarget ?? 5);
      expect(t.subtopics.length, `${t.id} subtópicos`).toBeGreaterThanOrEqual(target);
      expect(t.tools.length, `${t.id} ferramentas`).toBeGreaterThanOrEqual(2);
      expect(t.resources.length, `${t.id} recursos`).toBeGreaterThanOrEqual(2);
      expect(t.mastery.length, `${t.id} mastery`).toBeGreaterThanOrEqual(3);
      expect(t.mastery.length, `${t.id} mastery`).toBeLessThanOrEqual(5);
      expect(t.selfCheck.length, `${t.id} selfCheck`).toBeGreaterThanOrEqual(2);
      expect(/\d+\s?%/.test(`${t.why} ${t.summary}`), `${t.id} why/summary com %`).toBe(false);
      const sized: [string, string, number][] = [
        ["summary", t.summary, MIN.summary],
        ["why", t.why, MIN.why],
        ["ai.strategy", t.ai.strategy, MIN.strategy],
        ["ai.prompt", t.ai.prompt, MIN.prompt],
        ["challenge", t.challenge, MIN.challenge],
        ...t.subtopics.map((s): [string, string, number] => [s.id, s.text, MIN.subtopic]),
        ...t.mastery.map((m): [string, string, number] => ["mastery", m, MIN.mastery]),
        ...t.selfCheck.flatMap((q): [string, string, number][] => [
          ["selfCheck.question", q.question, MIN.question],
          ["selfCheck.answer", q.answer, MIN.answer],
        ]),
      ];
      for (const [field, text, min] of sized)
        expect(text.trim().length, `${t.id} ${field} curto demais`).toBeGreaterThanOrEqual(min);
      for (const s of t.subtopics) {
        expect(SUBTOPIC_ID_RE.test(s.id), s.id).toBe(true);
        expect(s.id.startsWith(`${t.id}--`), `${s.id} nasce em ${t.id}`).toBe(true);
      }
      expect(dupes(t.resources.map((r) => r.url)), `${t.id} link repetido`).toEqual([]);
      for (const r of t.resources)
        expect(isAllowedUrl(r.url), `${t.id}: URL fora da política ${r.url}`).toBe(true);
      const { resources, ...rest } = t;
      checkText(`tópico ${t.id}`, { ...rest, resources: resources.map(({ url: _u, ...r }) => r) });
    }
    expect(dupes(c.topics.flatMap((t) => t.subtopics.map((s) => s.text)))).toEqual([]);
  });

  it("projetos completos", () => {
    if (STRICT) expect(c.projects.map((p) => p.id)).toEqual(spec.projects.map((p) => p.id));
    for (const p of spec.projects) {
      expect(p.id.startsWith(prefix), p.id).toBe(true);
      for (const id of p.topicIds) expect(topicIds.has(id), `${p.id} → ${id}`).toBe(true);
    }
    for (const p of c.projects) {
      expect(p.components.length).toBeGreaterThanOrEqual(3);
      expect(p.architecture.length).toBeGreaterThanOrEqual(3);
      expect(p.deliverables.length).toBeGreaterThanOrEqual(4);
      expect(p.stretchGoals.length).toBeGreaterThanOrEqual(2);
      expect(dupes(p.deliverables.map((d) => d.id))).toEqual([]);
      for (const d of p.deliverables) expect(SLUG_RE.test(d.id), d.id).toBe(true);
      for (const id of p.topicIds) expect(topicIds.has(id), `${p.id} → ${id}`).toBe(true);
      checkText(`projeto ${p.id}`, p);
    }
  });

  it("perguntas de entrevista", () => {
    const cats = new Set(c.questionCategories.map((k) => k.id));
    for (const k of c.questionCategories) expect(k.id.startsWith(prefix), k.id).toBe(true);
    for (const q of c.questions) {
      expect(q.id.startsWith(prefix) && SLUG_RE.test(q.id), q.id).toBe(true);
      expect(cats.has(q.category), `${q.id} ${q.category}`).toBe(true);
      expect(q.answer.length, q.id).toBeGreaterThanOrEqual(2);
      expect(q.followUps.length, q.id).toBeGreaterThanOrEqual(1);
      expect(q.topicIds.length, q.id).toBeGreaterThanOrEqual(1);
      for (const id of q.topicIds) expect(topicIds.has(id), `${q.id} → ${id}`).toBe(true);
      checkText(`pergunta ${q.id}`, q);
    }
    if (STRICT) {
      expect(c.questions.length).toBeGreaterThanOrEqual(36);
      for (const k of cats)
        expect(c.questions.filter((q) => q.category === k).length, k).toBeGreaterThanOrEqual(3);
    }
  });

  it("glossário em ordem alfabética, com referências válidas", () => {
    const ids = new Set(c.glossary.map((g) => g.id));
    for (const g of c.glossary) {
      expect(g.id.startsWith(prefix) && SLUG_RE.test(g.id), g.id).toBe(true);
      expect(g.topicIds.length, g.id).toBeGreaterThanOrEqual(1);
      for (const id of g.topicIds) expect(topicIds.has(id), `${g.id} → ${id}`).toBe(true);
      for (const id of g.seeAlso) expect(ids.has(id), `${g.id} seeAlso ${id}`).toBe(true);
      checkText(`termo ${g.id}`, g);
    }
    const terms = c.glossary.map((g) => termKey(g.term));
    expect(dupes(terms), "termo repetido").toEqual([]);
    expect(terms).toEqual([...terms].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    if (STRICT) expect(c.glossary.length).toBeGreaterThanOrEqual(75);
  });

  it("cursos: página de quem oferece, tópicos existentes e ressalva honesta", () => {
    expect(dupes(c.courses.map((k) => k.id))).toEqual([]);
    expect(dupes(c.courses.map((k) => k.url))).toEqual([]);
    for (const k of c.courses) {
      expect(k.id.startsWith(prefix) && SLUG_RE.test(k.id), k.id).toBe(true);
      expect(isAllowedCourseUrl(k.url), `${k.id}: URL fora da política ${k.url}`).toBe(true);
      expect(k.topicIds.length, k.id).toBeGreaterThanOrEqual(1);
      for (const id of k.topicIds) expect(topicIds.has(id), `${k.id} → ${id}`).toBe(true);
      for (const text of [k.focus, k.bestFor, k.caveat])
        expect(text.length, `${k.id}: texto curto demais`).toBeGreaterThanOrEqual(40);
      const { url: _url, ...rest } = k;
      checkText(`curso ${k.id}`, rest);
    }
    if (STRICT) expect(c.courses.length).toBeGreaterThanOrEqual(8);
  });

  it("pontes com texto limpo", () => {
    checkText(`pontes ${areaId}`, c.bridges);
  });

  it("carreira: cargos e checklist", () => {
    for (const r of c.roles) {
      expect(r.id.startsWith(prefix) && SLUG_RE.test(r.id), r.id).toBe(true);
      expect(r.coreTopicIds.length).toBeGreaterThanOrEqual(3);
      for (const id of r.coreTopicIds) expect(topicIds.has(id), `${r.id} → ${id}`).toBe(true);
      for (const id of r.portfolioProjectIds) expect(projectIds.has(id), id).toBe(true);
      expect(r.entryTips.length).toBeGreaterThanOrEqual(2);
      checkText(`cargo ${r.id}`, r);
    }
    for (const i of c.checklist) {
      expect(i.id.startsWith(prefix) && SLUG_RE.test(i.id), i.id).toBe(true);
      checkText(`checklist ${i.id}`, i);
    }
    if (STRICT) {
      expect(c.roles.length).toBeGreaterThanOrEqual(6);
      expect(c.checklist.length).toBeGreaterThanOrEqual(16);
      expect(new Set(c.checklist.map((i) => i.group)).size).toBe(4);
    }
  });
});
