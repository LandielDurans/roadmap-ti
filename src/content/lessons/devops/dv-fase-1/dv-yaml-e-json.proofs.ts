import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "por-que-o-json-voltou": {
    accept: [{ answer: ["4", "6", "7"] }],
    reject: [
      { why: "não vê a vírgula sobrando", answer: ["4", "6"] },
      { why: "marca a linha que fecha, acusada pelo leitor", answer: ["4", "6", "8"] },
    ],
  },
  "o-servico-que-sumiu": {
    accept: [{ answer: ["6"] }],
    reject: [{ why: "acusa o serviço que sumiu, e não a falta do traço", answer: ["4"] }],
  },
  "texto-numero-ou-depende": {
    accept: [{ answer: "número\ntexto\ndepende\nnúmero\ndepende\ntexto\n" }],
    reject: [
      {
        why: "acha que 1.10 é texto",
        answer: "texto\ntexto\ndepende\nnúmero\ndepende\ntexto",
      },
      {
        why: "esquece a família de `no`",
        answer: "número\ntexto\ntexto\nnúmero\ndepende\ntexto",
      },
      {
        why: "acha que três números viram número",
        answer: "número\ntexto\ndepende\nnúmero\ndepende\nnúmero",
      },
    ],
  },
  "as-quatro-perguntas": {
    accept: [{ answer: ["--raw-output", "--exit-status", "yq", "'.'", "'.limites.memoria'"] }],
    reject: [
      { why: "troca as duas opções", answer: ["-e", "-r", "yq", ".", ".limites.memoria"] },
      { why: "lê YAML com jq", answer: ["-r", "-e", "jq", ".", ".limites.memoria"] },
      { why: "procura a memória no topo", answer: ["-r", "-e", "yq", ".", ".memoria"] },
    ],
  },
  "o-esquema-que-barra": {
    accept: [
      {
        // Sem `type: object`, com os campos noutra ordem e descrição.
        answer: `ESQUEMA = '''{"title": "tablet", "additionalProperties": false,
"properties": {
  "versao": {"pattern": "^[0-9]+[.][0-9]+[.][0-9]+$", "type": "string", "description": "três números"},
  "porta": {"maximum": 65535, "minimum": 1024, "type": "integer"},
  "servico": {"type": "string"}},
"required": ["versao", "porta", "servico"]}'''`,
      },
      { swap: [["[0-9]+[.][0-9]+[.][0-9]+", "([0-9]+[.]){2}[0-9]+"]] },
    ],
    reject: [
      { why: "não exige os três", swap: [['["servico", "porta", "versao"]', '["servico"]']] },
      {
        why: "deixa entrar campo desconhecido",
        swap: [['  "additionalProperties": false,\n', ""]],
      },
      {
        why: "porta como texto",
        swap: [['"type": "integer", "minimum"', '"type": "string", "minimum"']],
      },
      { why: "porta aceita número quebrado", swap: [['"integer"', '"number"']] },
      { why: "faixa sem a ponta de baixo", swap: [["1024", "1025"]] },
      { why: "faixa frouxa em cima", swap: [["65535", "99999"]] },
      {
        why: "sem tipo na versão, 1.1 passa",
        swap: [['"type": "string", "pattern"', '"pattern"']],
      },
      {
        why: "versão sem o formato",
        swap: [[', "pattern": "^[0-9]+[.][0-9]+[.][0-9]+$"', ""]],
      },
      { why: "serviço sem tipo", swap: [['"servico": { "type": "string" }', '"servico": {}']] },
      {
        why: "recusa tudo, sem descrever nada",
        answer: 'ESQUEMA = \'{"type": "null"}\'',
      },
      {
        why: "decora o serviço do exemplo",
        swap: [['"servico": { "type": "string" }', '"servico": { "enum": ["embarque"] }']],
      },
    ],
  },
  "o-arquivo-que-mudou-de-ideia": {
    accept: [
      {
        // Grupo e itens numa linha só, aspas simples e outro recuo.
        answer: `CONFIG = """
rotas:
- {caminho: /entrada, prazo: 5}
- {caminho: "/saida", prazo: 8}
limites: {memoria: 256, pedidos: 40}
servico: 'embarque'
porta: 8082   # do cais
versao: '1.10'
aviso: False
pausa: '12:30'
"""`,
      },
      {
        answer: `CONFIG = '{"servico": "embarque", "porta": 8082, "versao": "1.10", "aviso": false, "pausa": "12:30", "limites": {"memoria": 256, "pedidos": 40}, "rotas": [{"caminho": "/entrada", "prazo": 5}, {"caminho": "/saida", "prazo": 8}]}'`,
      },
    ],
    reject: [
      {
        why: "aspas em tudo",
        swap: [
          ["porta: 8082", 'porta: "8082"'],
          ["aviso: false", 'aviso: "false"'],
          ["memoria: 256", 'memoria: "256"'],
          ["pedidos: 40", 'pedidos: "40"'],
        ],
      },
      { why: "a versão sem aspas perde o zero", swap: [['"1.10"', "1.10"]] },
      { why: "completa a versão em vez de guardar o texto pedido", swap: [['"1.10"', "1.10.0"]] },
      { why: "deixa `no`, que depende do leitor", swap: [["aviso: false", "aviso: no"]] },
      { why: "transforma o falso em texto", swap: [["aviso: false", 'aviso: "no"']] },
      { why: "confere só no leitor novo e deixa a pausa sem aspas", swap: [['"12:30"', "12:30"]] },
      {
        why: "recuo torto: só a memória entra em limites",
        swap: [["  pedidos: 40", "pedidos: 40"]],
      },
      {
        why: "os limites continuam no topo",
        swap: [["  memoria: 256\n  pedidos", "memoria: 256\npedidos"]],
      },
      {
        why: "falta o traço da segunda rota",
        swap: [["  - caminho: /saida", "    caminho: /saida"]],
      },
      {
        why: "apaga o nome repetido e perde a segunda rota",
        swap: [["  - caminho: /saida\n    prazo: 8\n", ""]],
      },
      {
        why: "copia os limites para dentro e deixa os do topo",
        swap: [["rotas:", "memoria: 256\nrotas:"]],
      },
      {
        why: "troca o leitor em vez de consertar o arquivo",
        answer: `CONFIG = "versao: 1.10"
certo = {"servico": "embarque", "porta": 8082, "versao": "1.10", "aviso": False, "pausa": "12:30", "limites": {"memoria": 256, "pedidos": 40}, "rotas": [{"caminho": "/entrada", "prazo": 5}, {"caminho": "/saida", "prazo": 8}]}
ler_yaml = ler_yaml_antigo = lambda texto: certo`,
      },
      { why: "troca o serviço", swap: [["servico: embarque", "servico: bilhete"]] },
    ],
  },
};
