// @vitest-environment node
// Áreas diferentes não repetem texto: a fronteira entre elas é uma ponte, não uma cópia (docs/pipeline/18 §4).
import { describe, expect, it } from "vitest";
import { normalize } from "@/application/search/normalize";
import { bridgesFrom } from "@/domain/bridge";
import type { AreaBridge, AreaContent, Topic } from "@/domain/content";
import { AREA_IDS, AREA_PREFIX, type AreaId } from "@/domain/ids";
import { AREA_CONTENTS, AREAS, CONTENT } from "../index";

const plainWords = (text: string) =>
  normalize(text.replace(/`/g, ""))
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** Textos que aparecem em mais de um lugar, com os donos. */
function repeated(entries: readonly (readonly [owner: string, text: string])[]): string[] {
  const owners = new Map<string, string[]>();
  for (const [owner, text] of entries) {
    const key = plainWords(text).join(" ");
    owners.set(key, [...(owners.get(key) ?? []), owner]);
  }
  return [...owners.values()].filter((list) => list.length > 1).map((list) => list.join(" = "));
}

const RUN = 5;
/** Trechos de 5 palavras seguidas. */
function shingles(text: string): Set<string> {
  const words = plainWords(text);
  return new Set(words.slice(RUN - 1).map((_, i) => words.slice(i, i + RUN).join(" ")));
}
const topicText = (t: Topic) =>
  [
    t.title,
    t.summary,
    t.why,
    t.challenge,
    ...t.subtopics.map((s) => s.text),
    ...t.mastery,
    ...t.selfCheck.flatMap((q) => [q.question, q.answer]),
  ].join(" . ");

const LIMIT = 0.05;
/** Pares de tópicos de áreas diferentes, com a parte do menor que também está no maior. */
function shared(areas: readonly Pick<AreaContent, "area" | "topics">[]) {
  const all = areas.flatMap(({ area, topics }) =>
    topics.map((t) => ({ area: area.id, id: t.id, runs: shingles(topicText(t)) })),
  );
  const holders = new Map<string, number[]>();
  all.forEach(({ runs }, i) => {
    for (const run of runs) {
      const list = holders.get(run);
      if (list) list.push(i);
      else holders.set(run, [i]);
    }
  });
  const common = new Map<string, string[]>();
  for (const [run, list] of holders)
    for (const [n, i] of list.entries())
      for (const j of list.slice(n + 1))
        if (all[i]?.area !== all[j]?.area)
          common.set(`${i} ${j}`, [...(common.get(`${i} ${j}`) ?? []), run]);
  return [...common]
    .map(([pair, runs]) => {
      const [a, b] = pair.split(" ").map((i) => all[Number(i)]);
      if (!a || !b) throw new Error(pair);
      const part = runs.length / Math.min(a.runs.size, b.runs.size);
      return { part, pair: `${a.id} × ${b.id}`, sample: runs.slice(0, 3) };
    })
    .sort((x, y) => y.part - x.part);
}

describe("textos únicos no site inteiro", () => {
  const topics = CONTENT.topics;
  it.each([
    ["subtópico", topics.flatMap((t) => t.subtopics.map((s) => [s.id, s.text] as const))],
    ["resumo", topics.map((t) => [t.id, t.summary] as const)],
    [
      "resposta",
      [
        ...topics.flatMap((t) => t.selfCheck.map((q) => [t.id, q.answer] as const)),
        ...CONTENT.questions.map((q) => [q.id, q.answer.join(" ")] as const),
      ],
    ],
    ["definição", CONTENT.glossary.map((g) => [g.id, g.definition] as const)],
  ])("%s", (_, entries) => {
    expect(entries.length).toBeGreaterThan(400);
    expect(repeated(entries)).toEqual([]);
  });

  it("controle: acento, crase e pontuação não escondem a repetição", () => {
    expect(
      repeated([
        ["a", "Use `chmod` só no que é seu."],
        ["b", "use chmod so no que e seu"],
        ["c", "outro texto"],
      ]),
    ).toEqual(["a = b"]);
  });
});

describe("tópicos parecidos em áreas diferentes", () => {
  it(`nenhum par divide mais de ${LIMIT * 100}% dos trechos de ${RUN} palavras`, () => {
    const pairs = shared(AREAS);
    expect(pairs.length, "o detector não achou nem as coincidências normais").toBeGreaterThan(50);
    expect(pairs.filter((p) => p.part > LIMIT)).toEqual([]);
  });

  it("controle: um tópico copiado para outra área é acusado", () => {
    const [first, second] = AREAS;
    const topic = first?.topics[0];
    if (!first || !second || !topic) throw new Error("sem áreas");
    const copy = { ...topic, id: "copia", title: "Outro título para o mesmo assunto" };
    const [top] = shared([first, { area: second.area, topics: [copy] }]);
    expect(top?.pair).toBe(`${topic.id} × copia`);
    expect(top?.part).toBeGreaterThan(0.9);
  });
});

/** O que há de errado numa ponte; vazio quando ela vale. */
function problems(origin: AreaId, bridge: AreaBridge): string[] {
  const owner = (id: string) => AREAS.find((a) => a.topics.some((t) => t.id === id))?.area.id;
  const reserved = AREA_IDS.some(
    (id) => !AREA_CONTENTS[id] && AREA_PREFIX[id] && bridge.to.startsWith(AREA_PREFIX[id]),
  );
  const to = owner(bridge.to);
  return [
    ...(owner(bridge.from) === origin ? [] : [`origem fora de ${origin}: ${bridge.from}`]),
    ...(to || reserved ? [] : [`destino inexistente: ${bridge.to}`]),
    ...(to === origin ? [`destino na própria área: ${bridge.to}`] : []),
    ...(bridge.why.length >= 40 ? [] : [`motivo curto: ${bridge.why}`]),
  ];
}

describe("pontes entre áreas", () => {
  it.each(AREAS.map((a) => [a.area.id, a.bridges] as const))("%s", (area, bridges) => {
    expect(bridges.flatMap((b) => problems(area, b))).toEqual([]);
    const pairs = bridges.map((b) => `${b.from} ${b.to}`);
    expect(new Set(pairs).size, "ponte repetida").toBe(pairs.length);
  });

  it("controle: destino inventado reprova; o de uma vaga reservada passa e fica oculto", () => {
    const [published] = AREAS.map((a) => a.area.id).filter((id) => id === "backend");
    const from = "be-redes-e-http";
    const bridge = (to: string): AreaBridge => ({ from, to, kind: "prepara", why: "x".repeat(40) });
    expect(published).toBe("backend");
    expect(problems("backend", bridge("cs-nao-existe"))).toEqual([
      "destino inexistente: cs-nao-existe",
    ]);
    expect(problems("backend", bridge("be-ci-cd"))).toEqual(["destino na própria área: be-ci-cd"]);
    const free = AREA_IDS.find((id) => !AREA_CONTENTS[id]);
    if (free) {
      const hidden = bridge(`${AREA_PREFIX[free]}ainda-nao-escrito`);
      expect(problems("backend", hidden)).toEqual([]);
      expect(bridgesFrom(from, [hidden], CONTENT)).toEqual([]);
    }
    const seen = bridgesFrom(from, [bridge("cs-redes-tcp-ip"), bridge("be-ci-cd")], CONTENT);
    expect(seen.map((b) => [b.area.id, b.topic.id])).toEqual([
      ["ciber", "cs-redes-tcp-ip"],
      ["backend", "be-ci-cd"],
    ]);
  });
});
