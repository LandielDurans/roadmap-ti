// @vitest-environment node
import { Console } from "node:console";
import { Writable } from "node:stream";
import { format } from "node:util";
import { describe, expect, it } from "vitest";
import { createInspector } from "./inspect";

const { format: ours, table } = createInspector();
const circular: Record<string, unknown> = { nome: "Ana", itens: [1] };
circular.eu = circular;
class Pessoa {
  constructor(
    public nome: string,
    public idade: number,
  ) {}
}
class Aluno extends Pessoa {
  notas = [7.5, 9];
}
const withKeys = Object.assign(() => 1, { versao: 2 });
const sparse = [1, 2];
sparse[5] = 9;

const CASES: Record<string, unknown[]> = {
  "texto e número": ["total:", 42, -0, 1.5, Number.NaN],
  "nulos e booleanos": [null, undefined, true],
  "bigint e símbolo": [10n, Symbol("id")],
  "vetor curto": [[1, 2, 3]],
  "vetor vazio e objeto vazio": [[], {}],
  "vetor longo agrupa em colunas": [Array.from({ length: 30 }, (_, i) => i * 7)],
  "vetor com mais de 100": [Array.from({ length: 130 }, (_, i) => i)],
  "vetor de textos agrupa": [["ana", "beto", "caio", "davi", "eva", "fabio", "gil", "hugo"]],
  "vetor com buracos": [sparse],
  aspas: [["it's", 'a"b', `mix ' "`, "a\nb", "\u0007", "acentuação"]],
  "objeto simples": [{ a: 1, "nome-composto": "x", f: () => 1, g() {} }],
  "objeto fundo": [{ a: { b: { c: { d: 1 } } }, l: [[[[1]]]] }],
  "três níveis cabem numa linha": [{ a: { b: { c: {} } } }],
  "quatro níveis quebram": [{ a: { b: { c: { d: {} } } } }],
  "objeto largo quebra linha": [
    {
      descricao: "um texto de tamanho razoável para passar do limite",
      outra: "mais um pedaço de texto comprido",
      n: 1,
    },
  ],
  "lista de objetos": [
    [
      { id: 1, nome: "Teclado", preco: 120.5 },
      { id: 2, nome: "Mouse", preco: 80 },
    ],
  ],
  classes: [new Pessoa("Ana", 30), new Aluno("Bia", 20), Pessoa, Aluno, class {}],
  funções: [function soma() {}, () => 1, async () => 1, function* g() {}, withKeys],
  "Map e Set": [
    new Map<unknown, unknown>([
      ["a", 1],
      [{ k: 1 }, [2]],
    ]),
    new Set([1, "b"]),
    new Map(),
    new Set(),
  ],
  "aninhado com Map": [{ m: new Map([["x", { y: [1, 2] }]]) }],
  datas: [new Date(0), new Date("x"), [new Date(86400000)]],
  regex: [/a+/gi],
  circular: [circular],
  "getter e setter": [
    {
      get a() {
        return 1;
      },
      set b(_v: number) {},
    },
  ],
  "protótipo nulo": [Object.assign(Object.create(null), { a: 1 })],
  "números encaixotados": [Object(3), Object("abc"), Object(false)],
  "vetor tipado": [new Uint8Array([1, 2, 255]), new Float64Array(0)],
  "símbolo como chave": [{ [Symbol("k")]: 1 }],
  "%s %d": ["%s tem %d anos e %i filhos, %f, %j %%", "Ana", "30", 2.9, "1.5x", { a: 1 }],
  "%o com sobra": ["%O fim", { a: 1 }, "extra", [1]],
  "% solto": ["100% certo", 5],
  "texto comprido em objeto": [{ t: `${"linha comprida de texto para quebrar\n".repeat(4)}fim` }],
  gerador: [(function* () {})()],
  "matriz de números": [
    Array.from({ length: 8 }, (_, i) => Array.from({ length: 3 }, (_, j) => i * j)),
  ],
  "vetor de decimais": [[0.1, 0.25, 0.3333333333, 12.5, 100, 7, 8, 9]],
};

describe("formatação igual à do Node", () => {
  it.each(Object.entries(CASES))("%s", (_name, args) => {
    expect(ours(args)).toBe(format(...args));
  });

  it("erro mostra tipo, mensagem e campos extras, sem a pilha interna", () => {
    class Falha extends Error {}
    expect(ours([new TypeError("tipo ruim")])).toBe("[TypeError: tipo ruim]");
    expect(ours([new Falha("x")])).toBe("[Falha: x]");
    expect(ours([Object.assign(new Error("rede"), { codigo: 503 })])).toBe(
      "[Error: rede] { codigo: 503 }",
    );
  });

  it("console.table desenha a mesma tabela", () => {
    const lines: string[] = [];
    const spy = new Console(
      new Writable({
        write(chunk, _enc, done) {
          lines.push(String(chunk));
          done();
        },
      }),
    );
    for (const data of [
      [
        { produto: "café", qtd: 2 },
        { produto: "pão", preco: 5 },
      ],
      [1, "b"],
      new Map([["a", 1]]),
      new Set([3]),
      { x: { y: 1 }, z: 2 },
    ]) {
      lines.length = 0;
      spy.table(data);
      expect(table(data)).toBe(lines.join("").trimEnd());
    }
  });
});
