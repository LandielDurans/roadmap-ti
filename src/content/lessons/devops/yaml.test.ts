// @vitest-environment node
// O leitor de YAML das aulas contra o que os leitores de referência responderam em 2026-12-28:
// yq 4.4.5 (regra 1.2) e PyYAML 6.0.5 (regra 1.1). Roda no Python do site.
import { describe, expect, it } from "vitest";
import { loadRunner } from "@/application/practice/runner";
import { CONFERIR_ESQUEMA, LER_YAML } from "./yaml";

async function run(code: string, setup = LER_YAML): Promise<string> {
  const r = await (await loadRunner("python")).run({ code, tests: [], setup });
  expect(r.error?.original ?? "", code).toBe("");
  return r.stdout.trimEnd();
}
/** Um texto em JSON é também um texto do Python: serve para passar dados ao programa. */
const py = (v: unknown) => `__import__("json").loads(${JSON.stringify(JSON.stringify(v))})`;

/** [como está no arquivo, o que o yq leu, o que o PyYAML leu] */
const VALORES: [string, string, string][] = [
  ["1.10", "1.1", "1.1"],
  ["1.0", "1.0", "1.0"],
  ["1.", "1.0", "1.0"],
  [".5", "0.5", "0.5"],
  ["-.5", "-0.5", "'-.5'"],
  ["1e3", "1000.0", "'1e3'"],
  ["1.5e+3", "1500.0", "1500.0"],
  ["010", "10", "8"],
  ["08", "8", "'08'"],
  ["0o10", "8", "'0o10'"],
  ["0x1F", "31", "31"],
  ["0b101", "'0b101'", "5"],
  ["1_000", "'1_000'", "1000"],
  ["0", "0", "0"],
  ["-5", "-5", "-5"],
  ["true", "True", "True"],
  ["True", "True", "True"],
  ["tRue", "'tRue'", "'tRue'"],
  ["yes", "'yes'", "True"],
  ["No", "'No'", "False"],
  ["on", "'on'", "True"],
  ["off", "'off'", "False"],
  ["y", "'y'", "'y'"],
  ["null", "None", "None"],
  ["~", "None", "None"],
  ["12:30", "'12:30'", "750"],
  ["0:30", "'0:30'", "'0:30'"],
  ["12:75", "'12:75'", "'12:75'"],
  ["2026-06-03", "'2026-06-03'", "data 2026-06-03"],
  ["1.4.0", "'1.4.0'", "'1.4.0'"],
  ["1.10.0", "'1.10.0'", "'1.10.0'"],
  ["256Mi", "'256Mi'", "'256Mi'"],
  ["01310", "1310", "712"],
  ["01310-100", "'01310-100'", "'01310-100'"],
  [".inf", "inf", "inf"],
  ["a#b", "'a#b'", "'a#b'"],
  ["http://127.0.0.1:8080/saude", "'http://127.0.0.1:8080/saude'", "'http://127.0.0.1:8080/saude'"],
];

/** [nome, arquivo, o que o yq leu, em JSON] */
const ARQUIVOS: [string, string, string][] = [
  [
    "lista na raiz",
    "- a\n- b: 1\n  c: 2\n-\n  d: 4\n- - 1\n  - 2\n- 3\n",
    '["a", {"b": 1, "c": 2}, {"d": 4}, [1, 2], 3]',
  ],
  ["lista no mesmo recuo", "a:\n- 1\n- 2\nb: 3\n", '{"a": [1, 2], "b": 3}'],
  ["tracos largos", "-   a: 1\n    b: 2\n", '[{"a": 1, "b": 2}]'],
  [
    "aspas",
    'a: "x: y # z"\nb: \'it\'\'s\'\nc: "l1\\nl2\\t\\"q\\" \\\\ \\u00e9 \\/"\n',
    '{"a": "x: y # z", "b": "it\'s", "c": "l1\\nl2\\t\\"q\\" \\\\ é /"}',
  ],
  [
    "comentario",
    "a: 1 # um\nb: x#y\nc: x #y\n# z\n\n   # w\nd: 'a' # b\ne: [1, 2] # c\nf: {a: 1} # d\n",
    '{"a": 1, "b": "x#y", "c": "x", "d": "a", "e": [1, 2], "f": {"a": 1}}',
  ],
  ["apostrofo no meio", "a: d'agua # x\nb: 3\" # y\n", '{"a": "d\'agua", "b": "3\\""}'],
  [
    "em linha",
    'a: [1, "dois", tres quatro, [5], {b: 6}]\nc: {d: 1, "e":2, f: [no, 1.10]}\ng: []\nh: {}\ni: [1, 2, ]\nj: [ ]\nk: [a:b, http://x/y]\n',
    '{"a": [1, "dois", "tres quatro", [5], {"b": 6}], "c": {"d": 1, "e": 2, "f": ["no", 1.1]}, "g": [], "h": {}, "i": [1, 2], "j": [], "k": ["a:b", "http://x/y"]}',
  ],
  [
    "json",
    '{"servico": "bilhete", "portas": [8080], "ok": true, "n": null, "x": {"y": 1.5}}',
    '{"servico": "bilhete", "portas": [8080], "ok": true, "n": null, "x": {"y": 1.5}}',
  ],
  [
    "literal",
    "a: |\n  um\n    dois\n\n  tres # nao e comentario\nb: 1\n",
    '{"a": "um\\n  dois\\n\\ntres # nao e comentario\\n", "b": 1}',
  ],
  ["literal sem fim", "a: |\n  um", '{"a": "um"}'],
  ["literal tira", "a: |-\n  um\n  dois\n\n\nb: 2\n", '{"a": "um\\ndois", "b": 2}'],
  [
    "dobrado",
    "a: >\n  um\n  dois\n\n  tres\n\n\n  quatro\nb: 1\n",
    '{"a": "um dois\\ntres\\n\\nquatro\\n", "b": 1}',
  ],
  [
    "literal na lista",
    "- |\n  um\n  dois\n- a: |\n    x\n  b: 1\n",
    '["um\\ndois\\n", {"a": "x\\n", "b": 1}]',
  ],
  ["crlf", "a: 1\r\nb: 2\r\n", '{"a": 1, "b": 2}'],
  [
    "bom do caso",
    '# cais\nservico: embarque\nversao: "1.10"\nporta: 8082\naviso: false\ncaminhos:\n  - /saude\n  - /versao\nlimites:\n  memoria: 256Mi\n  cpu: 0.5\netapas:\n  - nome: testar\n    comando: ./conferir  # local\n  - nome: empacotar\n    depende: [testar]\nvazio:\n',
    '{"servico": "embarque", "versao": "1.10", "porta": 8082, "aviso": false, "caminhos": ["/saude", "/versao"], "limites": {"memoria": "256Mi", "cpu": 0.5}, "etapas": [{"nome": "testar", "comando": "./conferir"}, {"nome": "empacotar", "depende": ["testar"]}], "vazio": null}',
  ],
];

/** [arquivo, mensagem]. Vários destes são YAML válido que a aula recusa de propósito. */
const RECUSADOS: [string, string][] = [
  ["a: 1\n\tb: 2", "linha 2: há tabulação no recuo; use espaços"],
  ["a:\n\tb: 2\n", "linha 2: há tabulação no recuo; use espaços"],
  ["a:\t1\n", "linha 1: há tabulação depois dos dois-pontos; use espaço"],
  [
    "a: 1\nb:\u00a08082\n",
    "linha 2: há um espaço especial, que não é o da barra; apague-o e digite de novo",
  ],
  ["a:1\nb: 2\n", "linha 1: faltou o par nome: valor, com espaço depois dos dois-pontos"],
  ["a:1\n", "linha 1: faltou o par nome: valor, com espaço depois dos dois-pontos"],
  [
    "a: 1\n   b: 2\n",
    "linha 2: esta linha está recuada, mas a de cima não abriu nada para ela ficar dentro",
  ],
  [
    "a:\n  - 1\n    - 2\n",
    "linha 3: esta linha está recuada, mas a de cima não abriu nada para ela ficar dentro",
  ],
  ["a: 1\na: 2\n", "linha 2: o nome a já apareceu na linha 1"],
  ["{a: 1, a: 2}\n", "linha 1: o nome a já apareceu"],
  [
    "a:\n    b: 1\n  c: 2\n",
    "linha 3: esta linha está recuada, mas a de cima não abriu nada para ela ficar dentro",
  ],
  [
    "a: um\n  dois\n",
    "linha 2: esta linha está recuada, mas a de cima não abriu nada para ela ficar dentro",
  ],
  ["a: b: c\n", "linha 1: dois-pontos seguidos de espaço no meio do valor; ponha entre aspas"],
  ["a: b:\n", "linha 1: dois-pontos seguidos de espaço no meio do valor; ponha entre aspas"],
  ['a: "x\n', "linha 1: as aspas não fecham nesta linha"],
  ['a: "x\n  y"\n', "linha 1: as aspas não fecham nesta linha"],
  ['a: "x" y\n', "linha 1: sobrou texto depois das aspas que fecham: y"],
  ['a: "C:\\dados"\n', "linha 1: não conheço \\d entre aspas duplas; use aspas simples"],
  ["a: [1, 2\n", "linha 1: colchete ou chave sem fechar; feche na mesma linha"],
  ["a: [1,\n  2]\n", "linha 1: colchete ou chave sem fechar; feche na mesma linha"],
  ["a: [1,,2]\n", "linha 1: faltou um valor antes de ,"],
  ["a: {b:1}\n", "linha 1: faltou o par nome: valor, com espaço depois dos dois-pontos"],
  ["a: [b: 1]\n", "linha 1: esperava uma vírgula ou ], e veio :"],
  ["a: {b: , c: 1}\n", "linha 1: faltou um valor antes de ,"],
  ["a: &x 1\nb: *x\n", "linha 1: apelido com & ou * não é lido aqui"],
  ["a: *x\n", "linha 1: apelido com & ou * não é lido aqui"],
  ["a: !!str 1\n", "linha 1: tipo escrito com ! não é lido aqui"],
  ["a: {b: 1}\nc:\n  <<: 1\n", "linha 3: a junção com << não é lida aqui"],
  ["a: 1\n---\nb: 2\n", "linha 2: aqui começa outro documento, e este leitor só lê um por vez"],
  ["a: 1\n...\n", "linha 2: aqui começa outro documento, e este leitor só lê um por vez"],
  ["%YAML 1.2\n---\na: 1\n", "linha 1: linha de diretiva, com %, não é lida aqui"],
  ["? a\n: b\n", "linha 1: faltou o par nome: valor, com espaço depois dos dois-pontos"],
  ["a: @x\n", "linha 1: um valor não pode começar com @; ponha entre aspas"],
  ["a: `x`\n", "linha 1: um valor não pode começar com `; ponha entre aspas"],
  ["a: %x\n", "linha 1: um valor não pode começar com %; ponha entre aspas"],
  ["a: - 1\n", "linha 1: não entendi o - neste lugar"],
  ["a: 1\n- 2\n", "linha 2: apareceu um traço de lista no meio dos pares; confira o recuo"],
  ["- 1\na: 2\n", "linha 2: o recuo desta linha não combina com o das de cima"],
  [
    "a: |2\n   x\n",
    "linha 1: depois de | ou > o texto vai nas linhas de baixo; aqui também valem |- e >-",
  ],
  [
    "a: |+\n  x\n\n",
    "linha 1: depois de | ou > o texto vai nas linhas de baixo; aqui também valem |- e >-",
  ],
  [
    "a: | x\n  y\n",
    "linha 1: depois de | ou > o texto vai nas linhas de baixo; aqui também valem |- e >-",
  ],
  ["a: >\n  x\n    y\n  z\n", "linha 3: linha mais recuada dentro de > não é lida aqui; use |"],
  ["a: |\n    x\n  y\nb: 1\n", "linha 3: esta linha do texto está menos recuada que a primeira"],
  ["so um texto\n", "linha 1: faltou o par nome: valor, com espaço depois dos dois-pontos"],
  ["a: 1\nsolto\n", "linha 2: faltou o par nome: valor, com espaço depois dos dois-pontos"],
  [": 1\n", "linha 1: faltou o nome antes dos dois-pontos"],
  ["a: ]\n", "linha 1: não entendi o ] neste lugar"],
  ["[a]: 1\n", "linha 1: sobrou texto depois do fechamento: : 1"],
  ["{[a]: 1}\n", "linha 1: o nome de um par precisa ser um texto simples"],
  ["a: x\ty\n", "linha 1: há tabulação no meio do valor; ponha entre aspas"],
  ['{\n  "a": 1\n}\n', "linha 1: colchete ou chave sem fechar; feche na mesma linha"],
];

describe("ler_yaml", () => {
  it("lê cada valor como o yq, e o antigo como o PyYAML", async () => {
    const saida = await run(`
import datetime
def r(v): return f"data {v.isoformat()}" if isinstance(v, datetime.date) else repr(v)
for texto, novo, antigo in ${py(VALORES)}:
    a, b = r(ler_yaml(f"a: {texto}")["a"]), r(ler_yaml_antigo(f"a: {texto}")["a"])
    if (a, b) != (novo, antigo): print(texto, a, b)
    a, b = r(ler_yaml(f"a: [{texto}]")["a"][0]), r(ler_yaml_antigo(f"a: [{texto}]")["a"][0])
    if (a, b) != (novo, antigo): print("em linha", texto, a, b)
`);
    expect(saida).toBe("");
  });

  it("lê arquivos inteiros como o yq", async () => {
    const saida = await run(`
import json
for nome, texto, certo in ${py(ARQUIVOS)}:
    lido = json.dumps(ler_yaml(texto), ensure_ascii=False)
    if json.loads(lido) != json.loads(certo) or len(lido) != len(certo): print(nome, lido)
`);
    expect(saida).toBe("");
  });

  it("recusa com a linha e o motivo, em vez de adivinhar", async () => {
    const saida = await run(`
for texto, mensagem in ${py(RECUSADOS)}:
    for leitor in (ler_yaml, ler_yaml_antigo):
        try: print("ACEITOU", repr(texto), leitor(texto))
        except ErroDeYaml as erro:
            if str(erro) != mensagem: print(repr(texto), erro)
`);
    expect(saida).toBe("");
  });

  it("mostrar aponta o que depende do leitor", async () => {
    expect(await run('mostrar("versao: 1.10\\naviso: no\\nrotas:\\n  - /saude\\n")')).toBe(
      `versao = 1.1, número
aviso = "no", texto
    no leitor antigo: false, verdadeiro ou falso
rotas[0] = "/saude", texto`,
    );
    expect(await run('mostrar("a: 1\\n\\tb: 2")')).toBe(
      "recusado: linha 2: há tabulação no recuo; use espaços",
    );
  });
});

describe("conferir_esquema", () => {
  const REGRA = JSON.stringify({
    type: "object",
    required: ["porta"],
    additionalProperties: false,
    properties: {
      porta: { type: "integer", minimum: 1024, maximum: 65535 },
      versao: { type: "string", pattern: "^[0-9]+[.][0-9]+$" },
      nivel: { enum: ["aviso", 1] },
      rotas: { type: "array", items: { type: "string" } },
    },
  });

  it("diz o que falta, o que sobra e o que tem o tipo errado", async () => {
    const saida = await run(
      `
def ver(dado): print(conferir_esquema(${py(REGRA)}, dado))
ver({"porta": 8080, "versao": "1.10", "nivel": 1, "rotas": ["/a"]})
ver({"versao": "1.10"})
ver({"porta": "8080"})
ver({"porta": True})
ver({"porta": 80})
ver({"porta": 65536})
ver({"porta": 8080, "prota": 1})
ver({"porta": 8080, "versao": 1.1})
ver({"porta": 8080, "versao": "1.x"})
ver({"porta": 8080, "nivel": True})
ver({"porta": 8080, "rotas": ["/a", 2]})
ver([])
`,
      CONFERIR_ESQUEMA,
    );
    expect(saida.split("\n")).toEqual([
      "[]",
      "['arquivo: falta porta']",
      "['arquivo.porta: esperava integer']",
      "['arquivo.porta: esperava integer']",
      "['arquivo.porta: abaixo de 1024']",
      "['arquivo.porta: acima de 65535']",
      "['arquivo: campo desconhecido, prota']",
      "['arquivo.versao: esperava string']",
      "['arquivo.versao: não segue o formato']",
      "['arquivo.nivel: valor fora da lista']",
      "['arquivo.rotas[1]: esperava string']",
      "['arquivo: esperava object']",
    ]);
  });

  it("palavra que não entende é erro, e não regra ignorada", async () => {
    const saida = await run(
      `
for e in ('{"typo": "string"}', '{"type": "inteiro"}', '{"minimum": "1"}', '{"a": 1,}', '{"properties": {"x": {"anyOf": []}}}', "[]"):
    try: print("ACEITOU", conferir_esquema(e, {}))
    except ErroDeEsquema as erro: print(erro)
`,
      CONFERIR_ESQUEMA,
    );
    expect(saida).toBe(`arquivo: o conferidor desta página não entende typo
arquivo: type inteiro não existe
arquivo: minimum é um número, sem aspas
o esquema não é JSON: linha 1, coluna 8
arquivo.x: o conferidor desta página não entende anyOf
arquivo: um esquema é um objeto, entre chaves`);
  });
});
