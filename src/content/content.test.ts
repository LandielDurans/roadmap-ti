// Testes de conteúdo (02 §7.2). Por padrão são ESTRITOS (contagens mínimas e 120/120 legados).
// Durante a escrita do conteúdo, rode com CONTENT_PARTIAL=1 para validar só o que já existe.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SLUG_RE, SUBTOPIC_ID_RE, TRACK_IDS } from "@/domain/ids";
import { AREA_CONTENT as HARDWARE } from "./areas/hardware";
import { BLUEPRINT_BY_ID, TOPIC_BLUEPRINT } from "./blueprint";
import { CHECKLIST } from "./checklist";
import { GLOSSARY } from "./glossary";
import { CONTENT } from "./index";
import { QUESTION_CATEGORIES, QUESTIONS } from "./interview";
import { isAllowedUrl } from "./linkPolicy";
import { PHASES } from "./phases";
import { PROJECT_BLUEPRINT_BY_ID, PROJECT_IDS } from "./projectBlueprint";
import { PROJECTS } from "./projects";
import { ROLES } from "./roles";
import { TOPICS, TOPICS_BY_FILE } from "./topics";
import { TRACKS } from "./tracks";

const STRICT = process.env.CONTENT_PARTIAL !== "1";

interface LegacyMap {
  topics: { legacyId: string; topicId: string }[];
  subtopics: { legacyRef: string; topicId: string; subtopicId: string }[];
  checklist: { legacyId: string; id: string; group: string }[];
}
const legacyMap = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../../docs/pipeline/migracao/legacy-map.json"), "utf8"),
) as LegacyMap;

const topicIds = new Set(TOPIC_BLUEPRINT.map((t) => t.id));
const glossaryIds = new Set(GLOSSARY.map((g) => g.id));

/** Todas as strings de um valor, com o caminho (para mensagens úteis). */
function strings(value: unknown, at = "$"): { at: string; s: string }[] {
  if (typeof value === "string") return [{ at, s: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${at}[${i}]`));
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => strings(v, `${at}.${k}`));
  return [];
}

function dupes(ids: string[]): string[] {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const id of ids) (seen.has(id) ? out : seen).add(id);
  return [...out];
}

const PRICE_RE = /R\$|US\$|€|\$\s?\d/;
const PERCENT_RE = /\d+\s?%/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const FORBIDDEN: { re: RegExp; why: string }[] = [
  { re: /100\s?%\s*gratuito/i, why: "afirmação '100% gratuito'" },
  { re: /saleae clone/i, why: "incentivo a clone" },
  { re: /\bpramp\b/i, why: "serviço não verificável (R01 A.5)" },
  { re: /edi[cç][aã]o 2026|diferencial 2026/i, why: "rótulo datado" },
  { re: /\bKiCad\s?\d/i, why: "versão fixa do KiCad no texto" },
  { re: /ESP-IDF\s?v?\d/i, why: "versão fixa do ESP-IDF no texto" },
  { re: /\bsal[aá]rio/i, why: "promessa de salário" },
  { re: /<\/?(?:b|i|em|strong|br|p|div|span|code)\b/i, why: "HTML no conteúdo (é texto puro)" },
  { re: /\*\*[^*]+\*\*/, why: "markdown no conteúdo (é texto puro)" },
];

function checkText(label: string, value: unknown) {
  for (const { at, s } of strings(value)) {
    expect(s.trim().length, `${label} ${at} vazio`).toBeGreaterThan(0);
    expect(PRICE_RE.test(s), `${label} ${at} contém preço: ${s}`).toBe(false);
    expect(EMOJI_RE.test(s), `${label} ${at} contém emoji: ${s}`).toBe(false);
    expect((s.match(/`/g) ?? []).length % 2, `${label} ${at} tem crase desbalanceada: ${s}`).toBe(
      0,
    );
    for (const f of FORBIDDEN) expect(f.re.test(s), `${label} ${at}: ${f.why}: ${s}`).toBe(false);
  }
}

describe("trilhas e fases", () => {
  it("8 trilhas com ids do domínio", () => {
    expect(TRACKS.map((t) => t.id)).toEqual([...TRACK_IDS]);
    for (const t of TRACKS) checkText(`trilha ${t.id}`, t);
  });
  it("11 fases com descrição, 3–5 resultados e marcos válidos", () => {
    expect(PHASES).toHaveLength(11);
    PHASES.forEach((p, i) => {
      expect(p.id).toBe(`fase-${i}`);
      expect(p.order).toBe(i);
      expect(p.outcomes.length).toBeGreaterThanOrEqual(3);
      expect(p.outcomes.length).toBeLessThanOrEqual(5);
      for (const id of p.milestoneProjectIds) expect(PROJECT_IDS).toContain(id);
      checkText(`fase ${p.id}`, p);
    });
  });
});

describe("blueprint", () => {
  it("77 tópicos, ids slug únicos, pré-requisitos existentes, anteriores e acíclicos", () => {
    expect(TOPIC_BLUEPRINT).toHaveLength(77);
    expect(dupes(TOPIC_BLUEPRINT.map((t) => t.id))).toEqual([]);
    const phaseNum = (p: string) => Number(p.replace("fase-", ""));
    for (const t of TOPIC_BLUEPRINT) {
      expect(SLUG_RE.test(t.id), t.id).toBe(true);
      expect(/2026/.test(t.title), t.title).toBe(false);
      for (const pre of t.prerequisites) {
        const p = BLUEPRINT_BY_ID.get(pre);
        expect(p, `${t.id} → ${pre}`).toBeDefined();
        if (p) expect(phaseNum(p.phase)).toBeLessThanOrEqual(phaseNum(t.phase));
      }
    }
    // ciclo: DFS
    const state = new Map<string, 1 | 2>();
    const visit = (id: string, stack: string[]) => {
      if (state.get(id) === 2) return;
      expect(state.get(id), `ciclo: ${[...stack, id].join(" → ")}`).not.toBe(1);
      state.set(id, 1);
      for (const pre of BLUEPRINT_BY_ID.get(id)?.prerequisites ?? []) visit(pre, [...stack, id]);
      state.set(id, 2);
    };
    for (const t of TOPIC_BLUEPRINT) visit(t.id, []);
    expect(TOPIC_BLUEPRINT.reduce((s, t) => s + t.hours, 0)).toBe(1484);
  });
});

describe("tópicos", () => {
  it("cada tópico está no arquivo da sua fase e aparece uma vez", () => {
    expect(dupes(TOPICS.map((t) => t.id))).toEqual([]);
    for (const [phase, list] of Object.entries(TOPICS_BY_FILE)) {
      for (const t of list) expect(t.phase, `${t.id} no arquivo de ${phase}`).toBe(phase);
    }
    if (STRICT) expect(TOPICS.map((t) => t.id)).toEqual(TOPIC_BLUEPRINT.map((t) => t.id));
  });

  it("campos mínimos, ids estáveis e texto limpo", () => {
    for (const t of TOPICS) {
      const bp = BLUEPRINT_BY_ID.get(t.id);
      expect(bp, t.id).toBeDefined();
      expect(t.subtopics.length, `${t.id} subtópicos`).toBeGreaterThanOrEqual(
        Math.max(5, bp?.subtopicTarget ?? 5),
      );
      expect(t.tools.length, `${t.id} ferramentas`).toBeGreaterThanOrEqual(2);
      expect(t.resources.length, `${t.id} recursos`).toBeGreaterThanOrEqual(2);
      expect(t.mastery.length, `${t.id} mastery`).toBeGreaterThanOrEqual(3);
      expect(t.mastery.length, `${t.id} mastery`).toBeLessThanOrEqual(5);
      expect(t.selfCheck.length, `${t.id} selfCheck`).toBeGreaterThanOrEqual(2);
      expect(PERCENT_RE.test(t.why), `${t.id} why com %`).toBe(false);
      expect(PERCENT_RE.test(t.summary), `${t.id} summary com %`).toBe(false);
      expect(/^\d+\.\s/.test(t.title)).toBe(false);
      for (const s of t.subtopics) {
        expect(SUBTOPIC_ID_RE.test(s.id), s.id).toBe(true);
        expect(s.id.startsWith(`${t.id}--`), `${s.id} nasce em ${t.id}`).toBe(true);
      }
      for (const r of t.resources) {
        expect(isAllowedUrl(r.url), `${t.id}: URL fora da política ${r.url}`).toBe(true);
        expect(typeof r.free).toBe("boolean");
      }
      const { resources, ...rest } = t;
      checkText(`tópico ${t.id}`, { ...rest, resources: resources.map(({ url: _u, ...r }) => r) });
    }
  });

  it("subtópicos com id único global", () => {
    const all = TOPICS.flatMap((t) => t.subtopics.map((s) => s.id));
    expect(dupes(all)).toEqual([]);
    if (STRICT) expect(all.length).toBeGreaterThanOrEqual(480);
  });

  it("mapa legado (03 §4): ids, tópico e legacyRef batem com legacy-map.json", () => {
    expect(legacyMap.subtopics).toHaveLength(120);
    const present = new Map(TOPICS.map((t) => [t.id, t]));
    for (const row of legacyMap.subtopics) {
      const topic = present.get(row.topicId);
      if (!topic) {
        if (STRICT) throw new Error(`falta o tópico ${row.topicId}`);
        continue;
      }
      const sub = topic.subtopics.find((s) => s.id === row.subtopicId);
      expect(sub, `falta ${row.subtopicId} em ${row.topicId}`).toBeDefined();
      expect(sub?.legacyRef, row.subtopicId).toBe(row.legacyRef);
    }
    const refs = TOPICS.flatMap((t) =>
      t.subtopics.filter((s) => s.legacyRef).map((s) => s.legacyRef),
    );
    expect(dupes(refs as string[])).toEqual([]);
    const mapRefs = new Set(legacyMap.subtopics.map((r) => r.legacyRef));
    for (const r of refs) expect(mapRefs.has(r as string), `legacyRef extra ${r}`).toBe(true);
    if (STRICT) expect(refs).toHaveLength(120);
    for (const lt of legacyMap.topics) {
      const t = present.get(lt.topicId);
      if (t) expect(t.legacyId).toBe(lt.legacyId);
      else if (STRICT) throw new Error(`falta ${lt.topicId}`);
    }
  });
});

describe("projetos", () => {
  it("campos mínimos e referências válidas", () => {
    expect(dupes(PROJECTS.map((p) => p.id))).toEqual([]);
    for (const p of PROJECTS) {
      expect(PROJECT_BLUEPRINT_BY_ID.has(p.id), p.id).toBe(true);
      expect(p.components.length).toBeGreaterThanOrEqual(3);
      expect(p.architecture.length).toBeGreaterThanOrEqual(3);
      expect(p.deliverables.length).toBeGreaterThanOrEqual(3);
      expect(p.stretchGoals.length).toBeGreaterThanOrEqual(2);
      expect(dupes(p.deliverables.map((d) => d.id))).toEqual([]);
      for (const d of p.deliverables) expect(SLUG_RE.test(d.id), d.id).toBe(true);
      for (const id of p.topicIds) expect(topicIds.has(id), `${p.id} → ${id}`).toBe(true);
      expect(PERCENT_RE.test(p.proves), `${p.id} proves com %`).toBe(false);
      checkText(`projeto ${p.id}`, p);
    }
    if (STRICT) expect(PROJECTS.map((p) => p.id)).toEqual([...PROJECT_IDS]);
  });
});

describe("perguntas", () => {
  it("categorias, respostas, follow-ups e tópicos válidos", () => {
    const cats = new Set(QUESTION_CATEGORIES.map((c) => c.id));
    expect(cats.size).toBe(11);
    expect(dupes(QUESTIONS.map((q) => q.id))).toEqual([]);
    for (const q of QUESTIONS) {
      expect(SLUG_RE.test(q.id), q.id).toBe(true);
      expect(cats.has(q.category), q.id).toBe(true);
      expect(q.answer.length).toBeGreaterThanOrEqual(1);
      expect(q.followUps.length).toBeGreaterThanOrEqual(1);
      expect(q.topicIds.length).toBeGreaterThanOrEqual(1);
      for (const id of q.topicIds) expect(topicIds.has(id), `${q.id} → ${id}`).toBe(true);
      checkText(`pergunta ${q.id}`, q);
    }
    const legacy = QUESTIONS.filter((q) => q.legacyIndex !== undefined).map((q) => q.legacyIndex);
    expect(dupes(legacy.map(String))).toEqual([]);
    if (STRICT) {
      expect(QUESTIONS.length).toBeGreaterThanOrEqual(50);
      expect(new Set(QUESTIONS.map((q) => q.category)).size).toBe(11);
      expect([...legacy].sort((a, b) => (a ?? 0) - (b ?? 0))).toEqual(
        Array.from({ length: 14 }, (_, i) => i + 1),
      );
    }
  });

  it("correções obrigatórias da §5.9 nas perguntas legadas", () => {
    const byLegacy = (n: number) => QUESTIONS.find((q) => q.legacyIndex === n);
    const volatileQ = byLegacy(1);
    if (volatileQ || STRICT) {
      const text = (volatileQ?.answer ?? []).join(" ");
      expect(text).toMatch(/_Atomic|atômic/i);
      expect(text).toMatch(/não garante/i);
    }
    const i2c = QUESTIONS.find((q) => q.legacyIndex === 6);
    if (i2c || STRICT) {
      const text = (i2c?.answer ?? []).join(" ");
      expect(text).toMatch(/1 MHz/);
      expect(text).toMatch(/3,4 MHz/);
      expect(text).toMatch(/GND/);
      expect(text).toMatch(/controlador/i);
    }
  });
});

describe("glossário", () => {
  it("ids, topicIds e seeAlso válidos", () => {
    expect(dupes(GLOSSARY.map((g) => g.id))).toEqual([]);
    for (const g of GLOSSARY) {
      expect(SLUG_RE.test(g.id), g.id).toBe(true);
      expect(g.topicIds.length, `${g.id} sem tópico`).toBeGreaterThanOrEqual(1);
      for (const id of g.topicIds) expect(topicIds.has(id), `${g.id} → ${id}`).toBe(true);
      for (const id of g.seeAlso) expect(glossaryIds.has(id), `${g.id} seeAlso ${id}`).toBe(true);
      checkText(`termo ${g.id}`, g);
    }
    if (STRICT) expect(GLOSSARY.length).toBeGreaterThanOrEqual(120);
  });
});

describe("carreira", () => {
  it("cargos com tópicos e projetos válidos", () => {
    expect(dupes(ROLES.map((r) => r.id))).toEqual([]);
    for (const r of ROLES) {
      expect(SLUG_RE.test(r.id)).toBe(true);
      for (const id of r.coreTopicIds) expect(topicIds.has(id), `${r.id} → ${id}`).toBe(true);
      for (const id of r.portfolioProjectIds) expect(PROJECT_IDS).toContain(id);
      expect(r.entryTips.length).toBeGreaterThanOrEqual(2);
      checkText(`cargo ${r.id}`, r);
    }
    if (STRICT) expect(ROLES).toHaveLength(8);
  });

  it("checklist com ats1..ats7 nos grupos do mapa legado", () => {
    expect(dupes(CHECKLIST.map((c) => c.id))).toEqual([]);
    for (const c of CHECKLIST) checkText(`checklist ${c.id}`, c);
    if (STRICT) {
      expect(CHECKLIST.length).toBeGreaterThanOrEqual(21);
      for (const row of legacyMap.checklist) {
        const item = CHECKLIST.find((c) => c.id === row.id);
        expect(item, row.id).toBeDefined();
        expect(item?.group).toBe(row.group);
      }
    }
  });
});

describe("bundle", () => {
  it("expõe todas as coleções", () => {
    expect(HARDWARE?.topics).toBe(TOPICS);
    expect(CONTENT.topics.slice(0, TOPICS.length)).toEqual(TOPICS);
    expect(CONTENT.revision).toMatch(/^\d{4}-\d{2}$/);
  });
});
