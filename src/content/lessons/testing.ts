// Juiz das aulas (só testes). Uso, durante a escrita:
//   TOPIC=be-colecoes-do-java npx vitest run src/content/lessons/backend.test.ts
// Com TOPIC (um ou mais ids, separados por vírgula) só essas aulas são conferidas.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";
import { describe, expect, it } from "vitest";
import {
  checkRules,
  type Grade,
  gradeFill,
  gradeFindLine,
  gradeNumber,
  gradePredict,
} from "@/application/practice/grading";
import { loadRunner, passed, type RunResult } from "@/application/practice/runner";
import type { Topic } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { isSlug } from "@/domain/ids";
import {
  type Block,
  type CodeLang,
  type CodeRuntime,
  type Exercise,
  HANDS_ON_KINDS,
  type Lesson,
  lessonExercises,
} from "@/domain/lesson";
import { checkCircuit, checkRegister, checkSignal } from "@/engines/electronics";
import { createMachine } from "@/engines/shell";
import { AREAS } from "../index";
import { LESSON_LOADERS } from "./loaders";
import { type LessonProofs, MIN_PROOFS, proofAnswer } from "./proofs";

const ONLY = process.env.TOPIC?.split(",").map((s) => s.trim());

/** Mínimos: aula curta demais manda a pessoa embora em um minuto. */
export const MIN = {
  chapters: 3,
  proseChars: 4500,
  chapterProse: 500,
  exercises: 5,
  exerciseKinds: 3,
  handsOn: 1,
  explain: 60,
  prompt: 40,
} as const;

/** Teto por regra com 8 mil caracteres. Folgado, para não oscilar com a máquina cheia. */
const RULE_MS = 300;
/** Acima disto, um enunciado sem lista vira um bloco no celular. */
const MAX_FLAT_PROMPT = 420;

const RUNTIME_OF: Partial<Record<CodeLang, CodeRuntime>> = {
  java: "java",
  js: "js",
  python: "python",
  c: "c",
};

const FORBIDDEN: { re: RegExp; why: string }[] = [
  { re: /R\$\s?\d|US\$|€\s?\d/, why: "preço" },
  { re: /\p{Extended_Pictographic}/u, why: "emoji" },
  { re: /100\s?%\s*gratuito/i, why: "afirmação '100% gratuito'" },
  { re: /\bsal[aá]rio/i, why: "promessa de salário" },
  { re: /<\/?(?:b|i|em|strong|br|p|div|span)\b[^>]*>/i, why: "HTML fora de crase" },
  { re: /\*\*[^*\s][^*]*\*\*/, why: "markdown (o texto é puro)" },
  { re: /\bclaude-(?:opus|sonnet|haiku|fable|\d)[\w.-]*\d/i, why: "id fixo de modelo" },
  { re: /\b[Ll]orem ipsum\b|\bTODO:|\bTBD\b/, why: "texto provisório" },
  { re: /https?:\/\//, why: "link no texto (links ficam nos recursos do tópico)" },
  { re: /—/, why: "travessão (use vírgula, dois-pontos ou ponto)" },
];

/** Campos que são código, comando ou expressão: só emoji é proibido neles. */
const CODE_KEYS = new Set([
  "code",
  "output",
  "cmd",
  "out",
  "template",
  "accept",
  "starter",
  "solution",
  "setup",
  "expr",
  "expect",
  "stdout",
  "stdin",
  "check",
  "must",
  "mustNot",
  "model",
  "rows",
  "id",
  "lang",
]);

function walk(
  value: unknown,
  code: boolean,
  at: string,
  visit: (s: string, c: boolean, at: string) => void,
) {
  if (typeof value === "string") visit(value, code, at);
  else if (Array.isArray(value))
    for (const [i, v] of value.entries()) walk(v, code, `${at}[${i}]`, visit);
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value))
      walk(v, code || CODE_KEYS.has(k), `${at}.${k}`, visit);
}

/** Texto corrido que a pessoa lê num bloco (sem código, sem exercício). */
function prose(b: Block): string {
  switch (b.k) {
    case "texto":
      return b.text;
    case "lista":
      return b.items.join(" ");
    case "aviso":
      return `${b.title} ${b.text}`;
    case "pense":
      return `${b.question} ${b.answer}`;
    case "codigo":
      return (b.notes ?? []).map((n) => n.text).join(" ");
    case "tabela":
      return b.rows.flat().join(" ");
    case "comparacao":
      return `${b.left.text ?? ""} ${b.right.text ?? ""}`;
    case "diagrama":
      return b.caption;
    default:
      return "";
  }
}

const dupes = (ids: readonly string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);
const lines = (s: string) => s.split("\n").length;
const trimOut = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trimEnd();
const why = (r: RunResult) =>
  JSON.stringify({
    status: r.status,
    erro: r.error,
    falhas: r.tests.filter((t) => !t.pass),
    saida: r.stdout.slice(0, 300),
  });

function structure(lesson: Lesson, topic: Topic) {
  const at = lesson.topicId;
  const covered = lesson.chapters.flatMap((c) => c.covers);
  expect(dupes(covered), `${at}: subtópico em dois capítulos`).toEqual([]);
  expect([...covered].sort(), `${at}: cada subtópico em um capítulo`).toEqual(
    topic.subtopics.map((s) => s.id).sort(),
  );
  const ids = lessonExercises(lesson).map((e) => e.id);
  expect(dupes(ids), `${at}: exercício repetido`).toEqual([]);
  expect(dupes(lesson.chapters.map((c) => c.id)), `${at}: capítulo repetido`).toEqual([]);
  for (const id of [...ids, ...lesson.chapters.map((c) => c.id)])
    expect(isSlug(id), `${at}: ${id} não é slug`).toBe(true);

  expect(lesson.chapters.length, `${at}: capítulos`).toBeGreaterThanOrEqual(MIN.chapters);
  expect(ids.length, `${at}: exercícios`).toBeGreaterThanOrEqual(MIN.exercises);
  const list = lessonExercises(lesson);
  expect(new Set(list.map((e) => e.kind)).size, `${at}: tipos de exercício`).toBeGreaterThanOrEqual(
    MIN.exerciseKinds,
  );
  expect(
    list.filter((e) => HANDS_ON_KINDS.includes(e.kind)).length,
    `${at}: exercícios em que a pessoa constrói algo`,
  ).toBeGreaterThanOrEqual(MIN.handsOn);
  expect(lesson.challenge.level, `${at}: desafio final`).toBe("desafio");
  expect(lesson.recap.length, `${at}: recapitulação`).toBeGreaterThanOrEqual(3);
  expect(lesson.recap.length, `${at}: recapitulação`).toBeLessThanOrEqual(6);

  let total = 0;
  for (const c of lesson.chapters) {
    const n = c.blocks.map(prose).join(" ").length;
    total += n;
    expect(n, `${at}/${c.id}: texto curto demais`).toBeGreaterThanOrEqual(MIN.chapterProse);
  }
  expect(total, `${at}: aula curta demais`).toBeGreaterThanOrEqual(MIN.proseChars);

  walk(lesson, false, at, (s, code, where) => {
    expect(/\p{Extended_Pictographic}/u.test(s), `${where}: emoji`).toBe(false);
    if (code) return;
    expect(s.trim().length, `${where}: vazio`).toBeGreaterThan(0);
    expect((s.match(/`/g) ?? []).length % 2, `${where}: crase sem par: ${s}`).toBe(0);
    const text = s.replace(/`[^`]*`/g, " ");
    for (const f of FORBIDDEN) expect(f.re.test(text), `${where}: ${f.why}: ${s}`).toBe(false);
  });
}

function blocks(lesson: Lesson) {
  for (const c of lesson.chapters)
    for (const [i, b] of c.blocks.entries()) {
      const at = `${lesson.topicId}/${c.id}[${i}]`;
      if (b.k === "codigo")
        for (const n of b.notes ?? []) {
          expect(n.from, `${at}: nota`).toBeGreaterThanOrEqual(1);
          expect(n.to ?? n.from, `${at}: nota fora do código`).toBeLessThanOrEqual(lines(b.code));
        }
      if (b.k === "tabela")
        for (const r of b.rows) expect(r.length, `${at}: colunas`).toBe(b.head.length);
      if (b.k === "diagrama" && b.diagram.type === "fluxo") {
        const nodes = new Set(b.diagram.nodes.map((n) => n.id));
        expect(nodes.size, `${at}: nós demais para ler`).toBeLessThanOrEqual(9);
        for (const e of b.diagram.edges)
          expect(nodes.has(e.from) && nodes.has(e.to), `${at}: aresta solta`).toBe(true);
      }
      if (b.k === "diagrama" && b.diagram.type === "sequencia")
        for (const m of b.diagram.messages)
          expect(Math.max(m.from, m.to), `${at}: ator`).toBeLessThan(b.diagram.actors.length);
      if (b.k === "diagrama" && b.diagram.type === "onda")
        expect(
          new Set(b.diagram.signals.map((s) => s.bits.length)).size,
          `${at}: sinais com tamanhos diferentes`,
        ).toBe(1);
    }
}

async function exercise(e: Exercise, at: string) {
  expect(e.hints.length, `${at}: dicas`).toBeGreaterThanOrEqual(1);
  expect(e.hints.length, `${at}: dicas`).toBeLessThanOrEqual(3);
  expect(e.explain.length, `${at}: explicação`).toBeGreaterThanOrEqual(MIN.explain);
  expect(e.prompt.length, `${at}: enunciado`).toBeGreaterThanOrEqual(MIN.prompt);
  switch (e.kind) {
    case "quiz":
      expect(e.options.length, at).toBeGreaterThanOrEqual(3);
      expect(
        e.options.some((o) => o.correct),
        `${at}: sem opção certa`,
      ).toBe(true);
      expect(
        e.options.some((o) => !o.correct),
        `${at}: sem opção errada`,
      ).toBe(true);
      expect(dupes(e.options.map((o) => o.text)), at).toEqual([]);
      break;
    case "lacunas": {
      const marks = [...e.template.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]));
      expect(marks, `${at}: lacunas na ordem`).toEqual(e.blanks.map((_, i) => i + 1));
      break;
    }
    case "ordenar":
      expect(e.items.length, at).toBeGreaterThanOrEqual(3);
      expect(dupes(e.items), `${at}: itens iguais não têm ordem única`).toEqual([]);
      break;
    case "associar":
      expect(e.pairs.length, at).toBeGreaterThanOrEqual(3);
      expect(dupes(e.pairs.map((p) => p.right)), at).toEqual([]);
      expect(dupes(e.pairs.map((p) => p.left)), at).toEqual([]);
      break;
    case "numero":
      expect(Number.isFinite(e.answer) && e.tolerance >= 0, at).toBe(true);
      break;
    case "achar-linha":
      expect(e.lines.length, at).toBeGreaterThanOrEqual(1);
      for (const l of e.lines) expect(l >= 1 && l <= lines(e.code), `${at}: linha ${l}`).toBe(true);
      break;
    case "texto":
      expect(textRules(e.model, e.rules), `${at}: o modelo cumpre as regras`).toEqual([]);
      expect(textRules(e.starter, e.rules).length, `${at}: já começa pronto`).toBeGreaterThan(0);
      quickRules(e, at);
      break;
    case "prever": {
      const runtime = RUNTIME_OF[e.lang];
      if (!runtime) break;
      const r = await (await loadRunner(runtime)).run({ code: e.code, tests: [] });
      expect(r.status, `${at}: ${why(r)}`).toBe("ok");
      expect(trimOut(r.stdout), `${at}: saída real`).toBe(trimOut(e.accept[0] ?? ""));
      break;
    }
    case "codigo": {
      const runner = await loadRunner(e.runtime);
      expect(e.tests.length, `${at}: testes`).toBeGreaterThanOrEqual(1);
      const base = { tests: e.tests, setup: e.setup, board: e.board };
      const good = await runner.run({ ...base, code: e.solution });
      expect(passed(good), `${at}: a solução não passa: ${why(good)}`).toBe(true);
      const start = await runner.run({ ...base, code: e.starter });
      expect(passed(start), `${at}: o ponto de partida já passa`).toBe(false);
      expect(start.status, `${at}: ponto de partida: ${why(start)}`).not.toMatch(
        /nao-suportado|indisponivel/,
      );
      break;
    }
    case "terminal": {
      const machine = createMachine(e.setup);
      expect(
        machine.check(e.goals).some((g) => !g.pass),
        `${at}: já começa cumprido`,
      ).toBe(true);
      for (const cmd of e.solution) {
        const r = machine.exec(cmd);
        expect(r.unsupported ?? false, `${at}: não simulado: ${cmd}: ${r.stderr}`).toBe(false);
      }
      expect(
        machine.check(e.goals).filter((g) => !g.pass),
        `${at}: a solução não cumpre`,
      ).toEqual([]);
      break;
    }
    case "circuito":
      expect(
        checkCircuit(e, e.solution).filter((g) => !g.pass),
        `${at}: a solução não cumpre as metas`,
      ).toEqual([]);
      break;
    case "sinal":
      expect(
        checkSignal(
          e,
          e.asks.map((a) => a.accept[0] ?? ""),
        ).every(Boolean),
        at,
      ).toBe(true);
      break;
    case "registrador":
      expect(checkRegister(e, e.target), at).toBe(true);
      expect(checkRegister(e, e.register.initial), `${at}: já começa certo`).toBe(false);
      break;
    // "web" precisa de navegador de verdade: npm run verify:web
    default:
  }
}

const words = (s: string) =>
  new Set(
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[a-z]{5,}/g) ?? [],
  );

/** A resposta não se entrega pela forma, e enunciado longo se lê em lista. */
function shape(e: Exercise, at: string) {
  expect(
    e.prompt.length <= MAX_FLAT_PROMPT || e.prompt.includes("\n"),
    `${at}: enunciado de ${e.prompt.length} caracteres num parágrafo só; use lista`,
  ).toBe(true);
  if (e.kind === "quiz" && e.options.filter((o) => o.correct).length === 1) {
    const size = (ok: boolean) =>
      Math.max(...e.options.filter((o) => Boolean(o.correct) === ok).map((o) => o.text.length));
    expect(
      size(true) <= size(false) * 1.1,
      `${at}: a opção certa é a mais longa (${size(true)} contra ${size(false)}); passe a ressalva para o feedback`,
    ).toBe(true);
  }
  if (e.kind === "associar") {
    const given = e.pairs.filter((p) => {
      const right = words(p.right);
      return [...words(p.left)].some((w) => right.has(w));
    });
    expect(
      given.length,
      `${at}: pares que se acham pela palavra repetida: ${given.map((p) => p.left).join(" | ")}`,
    ).toBeLessThanOrEqual(1);
  }
}

/** Arquivo de provas da aula, ou null. */
async function loadProofs(area: AreaId, phase: string, id: string): Promise<LessonProofs | null> {
  const file = join(import.meta.dirname, area, phase, `${id}.proofs.ts`);
  if (!existsSync(file)) return null;
  return ((await import(/* @vite-ignore */ file)) as { proofs: LessonProofs }).proofs;
}

/** Resposta incompleta é erro da prova: reprovaria sem dizer nada sobre o que é aceito. */
const verdict = (g: Grade) => {
  if (g.status === "incompleto") throw new Error(`a prova está incompleta: ${g.message}`);
  return { pass: g.status === "certo", note: g.message };
};

/** Aprovado, reprovado ou, em `web`, null: quem roda é `npm run verify:web`. */
export async function judge(
  e: Exercise,
  answer: ReturnType<typeof proofAnswer>,
): Promise<{ pass: boolean; note: string } | null> {
  switch (e.kind) {
    case "codigo": {
      const base = { tests: e.tests, setup: e.setup, board: e.board };
      const r = await (await loadRunner(e.runtime)).run({ ...base, code: answer as string });
      return { pass: passed(r), note: `${r.status}: ${why(r)}` };
    }
    case "texto": {
      const missing = textRules(answer as string, e.rules);
      return { pass: missing.length === 0, note: `não cumpre: ${missing.join("; ")}` };
    }
    case "terminal": {
      const machine = createMachine(e.setup);
      for (const cmd of answer as readonly string[]) machine.exec(cmd);
      // Cada objetivo roda na sua cópia da máquina: parar no primeiro em aberto não muda o veredito.
      const open = e.goals.find((g) => machine.check([g]).some((r) => !r.pass));
      return { pass: !open, note: `em aberto: ${open?.name}` };
    }
    case "circuito": {
      const open = checkCircuit(e, answer as Record<string, number>).filter((g) => !g.pass);
      return { pass: open.length === 0, note: JSON.stringify(open) };
    }
    case "lacunas": {
      const list = answer as readonly string[];
      if (list.length !== e.blanks.length)
        throw new Error(`a prova tem ${list.length} respostas para ${e.blanks.length} lacunas`);
      return verdict(gradeFill(e, list));
    }
    case "prever":
      return verdict(gradePredict(e, answer as string));
    case "numero":
      return verdict(gradeNumber(e, answer as string));
    case "achar-linha":
      return verdict(gradeFindLine(e, (answer as readonly string[]).map(Number)));
    case "web":
      return null;
    default:
      throw new Error(`provas de "${e.kind}" não são conferidas; tire-as de .proofs.ts`);
  }
}

/** O teste aprova quem acertou de outro jeito e reprova cada erro previsto. */
async function prove(e: Exercise, proofs: LessonProofs, at: string) {
  const min = MIN_PROOFS[e.kind];
  const p = proofs[e.id];
  if (!p) {
    expect(min, `${at}: faltam provas em .proofs.ts`).toBeUndefined();
    return;
  }
  expect(p.accept.length, `${at}: respostas certas diferentes`).toBeGreaterThanOrEqual(
    min?.accept ?? 0,
  );
  expect(p.reject.length, `${at}: erros que reprovam`).toBeGreaterThanOrEqual(min?.reject ?? 0);
  for (const [i, a] of p.accept.entries()) {
    const r = await judge(e, proofAnswer(e, a));
    if (r) expect(r.pass, `${at}: reprova resposta certa (accept ${i + 1}): ${r.note}`).toBe(true);
  }
  for (const bad of p.reject) {
    const r = await judge(e, proofAnswer(e, bad));
    if (!r) continue;
    expect(r.pass, `${at}: aprova quem erra: ${bad.why}`).toBe(false);
    // Código que nem compila reprova por outro motivo e não prova nada sobre os testes.
    expect(r.note, `${at}: a prova não roda: ${bad.why}`).not.toMatch(
      /^(erro-compilacao|nao-suportado|indisponivel)/,
    );
  }
}

/**
 * Expressão que volta atrás demais prende a página enquanto a pessoa digita. O pior caso costuma
 * ser o texto quase pronto: linhas compridas, e uma a menos do que a regra pede.
 */
function quickRules(e: Extract<Exercise, { kind: "texto" }>, at: string) {
  const fill = (s: string) => s.repeat(Math.ceil(8000 / s.length)).slice(0, 8000);
  const lines = e.model.split("\n").filter((l) => l.trim());
  const wide = lines.map((l) => `${l} ${l} ${l} ${l}`);
  const texts = [
    ...[e.model.replace(/\s+/g, " "), e.model, "palavra ", "a", "1. item - "].map(fill),
    ...wide.map((_, i) => wide.slice(0, i + 1).join("\n")),
    ...wide.map((_, i) => wide.filter((_, k) => k !== i).join("\n")),
  ];
  const box = createContext({ re: /x/, text: "" });
  const slow = new Set<string>();
  for (const r of e.rules)
    for (const source of [...(r.must ?? []), ...(r.mustNot ?? [])])
      for (const text of texts) {
        if (slow.has(r.name)) break;
        Object.assign(box, { re: new RegExp(source, "imu"), text });
        try {
          runInContext("re.test(text)", box, { timeout: RULE_MS });
        } catch {
          slow.add(r.name);
        }
      }
  expect([...slow], `${at}: regra lenta com texto longo`).toEqual([]);
}

/** Nomes das regras de estrutura que o texto ainda não cumpre. */
function textRules(text: string, rules: Extract<Exercise, { kind: "texto" }>["rules"]): string[] {
  const ok = checkRules(text, rules);
  return rules.filter((_, i) => !ok[i]).map((r) => r.name);
}

export async function describeLessons(area: AreaId) {
  const content = AREAS.find((a) => a.area.id === area);
  if (!content) throw new Error(`área desconhecida: ${area}`);
  const topics = new Map(content.topics.map((t) => [t.id, t]));
  const lessons: { lesson: Lesson; phase: string; proofs: LessonProofs | null }[] = [];
  for (const p of content.phases) {
    const loaded = await LESSON_LOADERS[p.id]?.();
    for (const lesson of loaded?.LESSONS ?? [])
      lessons.push({ lesson, phase: p.id, proofs: await loadProofs(area, p.id, lesson.topicId) });
  }
  const selected = lessons.filter((l) => !ONLY || ONLY.includes(l.lesson.topicId));

  describe(`aulas: ${area}`, () => {
    it.skipIf(!ONLY)("toda aula pedida em TOPIC foi encontrada", () => {
      const found = selected.map((l) => l.lesson.topicId);
      const elsewhere = (id: string) =>
        AREAS.some((a) => a !== content && a.topics.some((t) => t.id === id));
      const lost = (ONLY ?? []).filter((id) => !found.includes(id) && !elsewhere(id));
      expect(lost, "id errado, ou falta npm run lessons:index").toEqual([]);
    });
    it("toda aula é de um tópico desta fase", () => {
      for (const { lesson, phase } of lessons)
        expect(topics.get(lesson.topicId)?.phase, lesson.topicId).toBe(phase);
      expect(dupes(lessons.map((l) => l.lesson.topicId))).toEqual([]);
    });
    describe.each(selected.map((l) => [l.lesson.topicId, l.lesson, l.proofs] as const))(
      "%s",
      (id, lesson, proofs) => {
        const topic = topics.get(id);
        it("estrutura e texto", () => {
          if (!topic) throw new Error(`tópico inexistente: ${id}`);
          structure(lesson, topic);
          blocks(lesson);
        });
        it.each(lessonExercises(lesson).map((e) => [e.id, e] as const))(
          "exercício %s",
          async (eid, e) => exercise(e, `${id}/${eid}`),
          60_000,
        );
        it("a resposta não se entrega pela forma", () => {
          for (const e of lessonExercises(lesson)) shape(e, `${id}/${e.id}`);
        });
        it("toda prova é de um exercício da aula", () => {
          const known = lessonExercises(lesson).map((e) => e.id);
          expect(Object.keys(proofs ?? {}).filter((k) => !known.includes(k))).toEqual([]);
        });
        it.each(lessonExercises(lesson).map((e) => [e.id, e] as const))(
          "provas de %s",
          async (eid, e) => prove(e, proofs ?? {}, `${id}/${eid}`),
          120_000,
        );
        const shown = lesson.chapters.flatMap((c) =>
          c.blocks.flatMap((b) =>
            b.k === "codigo" && b.output !== undefined && RUNTIME_OF[b.lang] ? [b] : [],
          ),
        );
        if (shown.length > 0)
          it("a saída mostrada nos exemplos é a real", async () => {
            for (const b of shown) {
              const runtime = RUNTIME_OF[b.lang];
              if (!runtime) continue;
              const r = await (await loadRunner(runtime)).run({ code: b.code, tests: [] });
              // Exemplo com recurso fora do motor continua valendo: foi conferido na fonte.
              if (r.status === "nao-suportado") continue;
              // Exemplo que mostra um erro de propósito compara a mensagem original.
              const got = r.status === "ok" ? r.stdout : `${r.stdout}${r.error?.original ?? ""}`;
              expect(trimOut(got), `${id}: ${b.title ?? b.code.slice(0, 60)}: ${why(r)}`).toContain(
                trimOut(b.output ?? ""),
              );
            }
          }, 60_000);
      },
    );
  });
}
