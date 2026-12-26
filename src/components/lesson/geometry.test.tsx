// Contas da página da aula: realce, fluxo, trilho e o desenho que acende.
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VisualProvider } from "@/components/area/VisualProvider";
import { LESSONS } from "@/content/lessons/frontend/fe-fase-0";
import type { AreaId } from "@/domain/ids";
import type { CodeLang } from "@/domain/lesson";
import { VISUALS } from "@/test/visuals";
import { notesFitBeside } from "./CodeView";
import {
  type Box,
  edgePath,
  type Flow,
  flowFits,
  laneOf,
  mergingEdges,
  nearestGap,
  rankNodes,
} from "./diagrams/flow";
import { chunkSignal, waveLayout, wavePath } from "./diagrams/wave";
import { highlight } from "./highlight";
import { frameOn, LessonArt } from "./LessonArt";
import { TRAIL_WIDTH, trailPath, trailProgress } from "./trailPath";

describe("realce", () => {
  const SAMPLES: Record<CodeLang, string> = {
    java: '/* a\n   b */\npublic record Pessoa(String nome) {} // fim\nString s = """\n  "oi"\n  """;',
    python: "def soma(a, b):\n    '''texto\n    longo'''\n    return a + b  # fim",
    js: "const forma = `a\nb`;\nfor (const x of y) { f(x); }",
    ts: "let n: number = 0x1F;",
    c: "#include <stdint.h>\nuint8_t x = 0b1010; /* aberto\n",
    html: '<!-- a\nb -->\n<img src="x.png" alt="">\n</p>',
    css: ".a:hover { color: #fff; width: 10px }\n/* fim */",
    sql: "select nome from pessoa where id = 1; -- fim",
    bash: 'export A="b" # fim\nls -la $HOME',
    yaml: "a: 1\nlista:\n  - x: true",
    json: '{ "a": [1, true, null] }',
    http: "GET / HTTP/1.1\nHost: a.b\n\nHTTP/1.1 200 OK",
    texto: "class não é código aqui",
  };

  it("nunca perde nem muda um caractere, em nenhuma linguagem", () => {
    const samples: [CodeLang, string][] = Object.entries(SAMPLES) as [CodeLang, string][];
    for (const l of LESSONS)
      for (const b of l.chapters.flatMap((c) => c.blocks))
        if (b.k === "codigo") samples.push([b.lang, b.code]);
    expect(samples.length).toBeGreaterThan(13);
    for (const [lang, code] of samples) {
      const lines = highlight(code, lang);
      expect(lines.map((l) => l.map((t) => t.text).join("")).join("\n"), lang).toBe(code);
    }
  });

  const kindOf = (code: string, lang: CodeLang, text: string) =>
    highlight(code, lang)
      .flat()
      .find((t) => t.text === text)?.kind;

  it("reconhece comentário de várias linhas e não pinta pedaço de palavra", () => {
    const java = highlight(SAMPLES.java, "java");
    expect(java[0]).toEqual([{ kind: "c", text: "/* a" }]);
    expect(java[1]).toEqual([{ kind: "c", text: "   b */" }]);
    expect(kindOf(SAMPLES.js, "js", "for")).toBe("k");
    // "forma" começa com "for", mas é nome.
    expect(highlight("forma", "js")).toEqual([[{ kind: "", text: "forma" }]]);
    expect(kindOf(SAMPLES.html, "html", "alt")).toBe("p");
    expect(kindOf(SAMPLES.css, "css", "color")).toBe("p");
  });
});

const node = (id: string) => ({ id, label: id });
const flow = (ids: string, edges: string): Flow => ({
  type: "fluxo",
  direction: "horizontal",
  nodes: [...ids].map(node),
  edges: edges.split(" ").map((e) => ({ from: e[0] as string, to: e[1] as string })),
});

describe("diagrama de fluxo", () => {
  const ranks = (f: Flow) => rankNodes(f).map((r) => r.map((n) => n.id).join(""));

  it("põe cada nó no caminho mais longo até ele; seta de volta não empurra ninguém", () => {
    expect(ranks(flow("abcd", "ab bc cd ad"))).toEqual(["a", "b", "c", "d"]);
    expect(ranks(flow("abcd", "ab ac bd cd"))).toEqual(["a", "bc", "d"]);
    expect(ranks(flow("abc", "ab bc ca"))).toEqual(["a", "b", "c"]);
  });

  it("só a seta para o vizinho seguinte vai direto", () => {
    expect([laneOf(0, 1), laneOf(0, 2), laneOf(2, 0), laneOf(1, 1)]).toEqual([
      "direta",
      "antes",
      "depois",
      "depois",
    ]);
  });

  const points = (d: string) =>
    [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);

  it("com vizinho no caminho, a seta contorna em vez de atravessar", () => {
    // Vertical: `banco` e `cache` lado a lado; a resposta volta ao topo pela direita.
    const banco: Box = { x: 0, y: 300, w: 100, h: 60 };
    const cache: Box = { x: 120, y: 300, w: 100, h: 60 };
    const topo: Box = { x: 60, y: 0, w: 100, h: 60 };
    const size = { w: 280, h: 380 };
    const crosses = (d: string) => {
      const ps = points(d);
      return ps.slice(1).some(([x, y], i) => {
        const [px, py] = ps[i] as readonly [number, number];
        // Amostra o segmento: algum ponto cai dentro do vizinho?
        return Array.from({ length: 21 }, (_, k) => k / 20).some((t) => {
          const [sx, sy] = [px + (x - px) * t, py + (y - py) * t];
          return sx > cache.x && sx < cache.x + cache.w && sy > cache.y && sy < cache.y + cache.h;
        });
      });
    };
    const blocked = { from: true, to: false };
    expect(crosses(edgePath(banco, topo, false, "depois", size).d)).toBe(true);
    expect(crosses(edgePath(banco, topo, false, "depois", size, { blocked }).d)).toBe(false);
  });

  it("com nome na seta, sobra um trecho reto e o nome fica sobre ele", () => {
    const a: Box = { x: 0, y: 50, w: 100, h: 40 };
    const b: Box = { x: 240, y: 0, w: 100, h: 40 };
    const p = edgePath(a, b, true, "direta", { w: 340, h: 140 }, { elbow: true });
    expect(p.label.y).toBe(20);
    expect(p.label.x).toBeGreaterThan(118);
    expect(p.label.x).toBeLessThan(240);
    expect(p.tip).toEqual({ x: 237, y: 20, angle: 0 });
  });

  it("setas com nome que chegam juntas dobram perto do destino, com um nome em cada saída", () => {
    const f = flow("abcd", "ab ac bd cd");
    expect(mergingEdges(f, ["direta", "direta", "direta", "direta"])).toEqual([
      false,
      false,
      true,
      true,
    ]);
    const size = { w: 340, h: 200 };
    const to: Box = { x: 240, y: 80, w: 100, h: 40 };
    const label = (y: number) =>
      edgePath({ x: 0, y, w: 100, h: 40 }, to, true, "direta", size, { elbow: true, merge: true })
        .label;
    expect([label(0).y, label(160).y]).toEqual([20, 180]);
  });

  it("fileira que não cabe na tela vira lista", () => {
    const wide = [[1, 2, 3, 4], [5]];
    expect(flowFits(wide, ["direta"], 300)).toBe(false);
    expect(flowFits(wide, ["direta"], 420)).toBe(true);
    expect(flowFits(wide, ["direta", "depois"], 420)).toBe(false);
    expect(flowFits([[1, 2, 3], [4]], ["direta"], 300)).toBe(true);
  });

  it("na vertical, o nome da volta vai para o vão mais próximo", () => {
    const boxes = new Map<string, Box>([
      ["a", { x: 0, y: 0, w: 10, h: 40 }],
      ["b", { x: 0, y: 100, w: 10, h: 40 }],
      ["c", { x: 0, y: 200, w: 10, h: 40 }],
    ]);
    const rows = [[node("a")], [node("b")], [node("c")]];
    expect(nearestGap(110, rows, boxes)).toBe(70);
    expect(nearestGap(150, rows, boxes)).toBe(170);
  });
});

it("onda: nível alto, baixo e alta impedância; a linha longa quebra sem perder bits", () => {
  expect(wavePath("10z", 10, 0, 20)).toBe("M0 0 H10 V20 H20 V10 H30");
  const bits = "1011001z";
  expect([0, 3, 6].map((from) => chunkSignal(bits, from, 3)).join("")).toBe(bits);
});

it("onda: rótulo comprido desce uma linha; se dois se encostam, os instantes alargam", () => {
  const uart = ["1", "1", "start", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "stop", "1"];
  const narrow = waveLayout(13, uart, 290);
  expect([...narrow.low]).toEqual([2, 11]);
  expect(narrow.per * narrow.slot).toBeLessThanOrEqual(290);
  const wide = waveLayout(13, uart, 700);
  expect(wide.low.size).toBe(0);
  expect(wide.per).toBeGreaterThanOrEqual(13);
  const words = waveLayout(
    8,
    ["start", "endereço", "leitura", "ack", "dado", "dado", "nack", "stop"],
    290,
  );
  expect(words.low.size).toBe(0);
  expect(words.slot).toBeGreaterThanOrEqual("endereço".length * 8);
  expect(words.per * words.slot).toBeLessThanOrEqual(290);
});

it("código: a nota só vai para o lado quando nenhuma linha quebra", () => {
  expect(notesFitBeside("int a;", 782)).toBe(true);
  expect(notesFitBeside("int a;", 500)).toBe(false);
  expect(notesFitBeside(`int ${"a".repeat(56)};`, 782)).toBe(false);
});

describe("trilho", () => {
  it("toda área tem um caminho que passa por todas as paradas e cabe na largura", () => {
    for (const [area, { rail }] of VISUALS) {
      const { d, stops, height } = trailPath(rail, 7, 60);
      expect(stops, area).toHaveLength(7);
      expect(d.startsWith("M"), area).toBe(true);
      for (const [i, s] of stops.entries()) {
        expect(s.x, area).toBeGreaterThan(0);
        expect(s.x, area).toBeLessThan(TRAIL_WIDTH);
        expect(s.y, area).toBe((stops[0]?.y ?? 0) + i * 60);
      }
      expect(height, area).toBeGreaterThan(stops.at(-1)?.y ?? 0);
    }
  });

  it("diz em que parada e a que distância da próxima a leitura está", () => {
    expect(trailProgress([], 100)).toEqual({ at: 0, index: 0 });
    expect(trailProgress([200, 800], 100)).toEqual({ at: 0, index: 0 });
    expect(trailProgress([0, 400, 800], 200)).toEqual({ at: 0.25, index: 0 });
    expect(trailProgress([-900, -100, 300], 100)).toEqual({ at: 0.75, index: 1 });
    expect(trailProgress([-900, -100, 50], 100)).toEqual({ at: 1, index: 2 });
  });
});

describe("o desenho da aula", () => {
  const draw = (area: AreaId, topicId: string, lit: boolean[]) => {
    const visual = VISUALS.find(([id]) => id === area)?.[1];
    if (!visual) throw new Error(`sem desenhos: ${area}`);
    return render(
      <VisualProvider visual={visual}>
        <LessonArt area={area} topicId={topicId} lit={lit} next={1} />
      </VisualProvider>,
    ).container;
  };

  it("em toda área: uma peça por etapa, acesa quando concluída, sempre igual para o mesmo tópico", () => {
    for (const [area] of VISUALS)
      for (const n of [1, 3, 6, 12]) {
        const lit = Array.from({ length: n }, (_, i) => i === 0);
        const box = draw(area, "topico-a", lit);
        const pieces = [...box.querySelectorAll(".piece")];
        expect(pieces, `${area} ${n}`).toHaveLength(n);
        expect(pieces.filter((p) => p.hasAttribute("data-lit"))).toEqual([pieces[0]]);
        expect(box.outerHTML, area).not.toMatch(/NaN|undefined|Infinity/);
        expect(draw(area, "topico-a", lit).outerHTML).toBe(box.outerHTML);
      }
    expect(draw("ia", "topico-a", [false, false]).outerHTML).not.toBe(
      draw("ia", "topico-b", [false, false]).outerHTML,
    );
  });

  it("na banda larga, a peça fica à direita do título", () => {
    const pieces = [
      { x: 10, y: 10, width: 200, height: 200 },
      { x: 150, y: 18, width: 444, height: 444 },
      { x: 70, y: 200, width: 540, height: 30 },
    ];
    for (const p of pieces) {
      const [x = 0, , w = 1] = frameOn(p, { w: 860, h: 250 }).split(" ").map(Number);
      expect((p.x - x) / w).toBeGreaterThanOrEqual(0.55);
      expect((p.x - x) / w).toBeLessThan(0.95);
    }
  });
});
