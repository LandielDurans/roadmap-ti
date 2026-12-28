import type { LessonProofs } from "../../proofs";

const linha = (nome: string, de: string, para: string): readonly [string, string] => [
  `"${nome}": ${de}`,
  `"${nome}": ${para}`,
];

export const proofs: LessonProofs = {
  "o-prazo-que-voltou": {
    accept: [{ answer: ["4", "3"] }],
    reject: [
      { why: "a resposta final não existia quando ele a escreveu", answer: ["3", "4", "10"] },
      { why: "falta a frase pronta do primeiro cartaz", answer: ["3"] },
      { why: "as linhas do prazo novo não têm o problema", answer: ["7", "8"] },
    ],
  },
  "prenda-as-datas": {
    accept: [{ answer: ["vinte e quatro", "27", "21"] }],
    reject: [
      { why: "a sexta da semana seguinte", answer: ["24", "3", "21"] },
      { why: "o sábado que vem no lugar do que passou", answer: ["24", "27", "28"] },
    ],
  },
  "o-dia-que-ele-supos": {
    accept: [{ answer: "10 dias" }],
    reject: [
      { why: "é a suspensão certa, não a diferença", answer: "14" },
      { why: "é a diferença em dias de atraso, sem a regra", answer: "5" },
    ],
  },
  "que-pergunta-denuncia": {
    accept: [
      { answer: "PERGUNTAS = [8, 7, 3]\n\nprovar(PERGUNTAS)\n" },
      { answer: "PERGUNTAS = (3, 5, 8)\nprovar(PERGUNTAS)\n" },
    ],
    reject: [
      { why: "nenhuma pergunta sobre o começo", swap: [["[3, 5, 8]", "[7, 5, 8]"]] },
      { why: "nenhuma pergunta sobre o meio", swap: [["[3, 5, 8]", "[3, 1, 8]"]] },
      { why: "nenhuma pergunta sobre o fim", swap: [["[3, 5, 8]", "[3, 5, 7]"]] },
      { why: "só perguntas de bom senso", swap: [["[3, 5, 8]", "[2, 4, 6]"]] },
      { why: "todas as oito, quando são três", swap: [["[3, 5, 8]", "[1, 2, 3, 4, 5, 6, 7, 8]"]] },
      { why: "quatro perguntas", swap: [["[3, 5, 8]", "[3, 5, 7, 8]"]] },
      { why: "repetida para completar três", swap: [["[3, 5, 8]", "[3, 5, 5]"]] },
      { why: "número que não existe na lista", swap: [["[3, 5, 8]", "[3, 5, 9]"]] },
    ],
  },
  "monte-o-envelope": {
    accept: [
      // Quem apaga da lista o que não vai também acertou.
      {
        answer:
          'PACOTE = {\n    "data de hoje": True,\n    "horário de sábado": True,\n    "regulamento em texto": True,\n    "decisão de ontem, em uma linha": True,\n    "ficha do empréstimo, sem nome": True,\n}\n\nenviar(PACOTE)\n',
      },
    ],
    reject: [
      {
        why: "manda tudo, por garantia",
        swap: [
          linha("foto do regulamento", "False", "True"),
          linha("cadastro completo da leitora", "False", "True"),
          linha("conversa inteira de ontem", "False", "True"),
          linha("link do site da biblioteca", "False", "True"),
        ],
      },
      { why: "falta a data", swap: [linha("data de hoje", "True", "False")] },
      { why: "falta a ficha", swap: [linha("ficha do empréstimo, sem nome", "True", "False")] },
      {
        why: "o regulamento foi só em foto",
        swap: [
          linha("regulamento em texto", "True", "False"),
          linha("foto do regulamento", "False", "True"),
        ],
      },
      {
        why: "a conversa inteira no lugar da decisão",
        swap: [
          linha("decisão de ontem, em uma linha", "True", "False"),
          linha("conversa inteira de ontem", "False", "True"),
        ],
      },
      {
        why: "o cadastro completo sobra, com dado pessoal",
        swap: [linha("cadastro completo da leitora", "False", "True")],
      },
      {
        why: "o link no lugar do horário",
        swap: [
          linha("horário de sábado", "True", "False"),
          linha("link do site da biblioteca", "False", "True"),
        ],
      },
      { why: "texto no lugar de True", swap: [linha("data de hoje", "True", '"True"')] },
    ],
  },
};
