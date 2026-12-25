// Juiz das aulas (só testes). Uso, durante a escrita:
//   TOPIC=be-colecoes-do-java npx vitest run src/content/lessons/backend.test.ts
// Com TOPIC (um ou mais ids, separados por vírgula) só essas aulas são conferidas.
import { describe, expect, it } from "vitest";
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
  { re: /\blorem ipsum\b|\bTODO\b|\bTBD\b/i, why: "texto provisório" },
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

/** Nomes das regras de estrutura que o texto ainda não cumpre. */
function textRules(text: string, rules: Extract<Exercise, { kind: "texto" }>["rules"]): string[] {
  return rules
    .filter(
      (r) =>
        (r.must ?? []).some((re) => !new RegExp(re, "imu").test(text)) ||
        (r.mustNot ?? []).some((re) => new RegExp(re, "imu").test(text)) ||
        text.trim().length < (r.minChars ?? 0) ||
        text.length > (r.maxChars ?? Number.POSITIVE_INFINITY),
    )
    .map((r) => r.name);
}

export async function describeLessons(area: AreaId) {
  const content = AREAS.find((a) => a.area.id === area);
  if (!content) throw new Error(`área desconhecida: ${area}`);
  const topics = new Map(content.topics.map((t) => [t.id, t]));
  const lessons: { lesson: Lesson; phase: string }[] = [];
  for (const p of content.phases) {
    const loaded = await LESSON_LOADERS[p.id]?.();
    for (const lesson of loaded?.LESSONS ?? []) lessons.push({ lesson, phase: p.id });
  }
  const selected = lessons.filter((l) => !ONLY || ONLY.includes(l.lesson.topicId));

  describe(`aulas: ${area}`, () => {
    it("toda aula é de um tópico desta fase", () => {
      for (const { lesson, phase } of lessons)
        expect(topics.get(lesson.topicId)?.phase, lesson.topicId).toBe(phase);
      expect(dupes(lessons.map((l) => l.lesson.topicId))).toEqual([]);
    });
    describe.each(selected.map((l) => [l.lesson.topicId, l.lesson] as const))(
      "%s",
      (id, lesson) => {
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
