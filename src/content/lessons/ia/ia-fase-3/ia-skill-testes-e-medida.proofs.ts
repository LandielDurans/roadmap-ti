import type { LessonProofs } from "../../proofs";

const ORDEM = 'ordem = ["com", "sem", "sem", "com", "com", "sem"]';

export const proofs: LessonProofs = {
  "quando-ela-se-paga": {
    accept: [{ answer: "12" }, { answer: "12 semanas" }],
    reject: [
      { why: "esquece a hora de medir", answer: "9" },
      { why: "conta fotos, não semanas", answer: "60" },
      { why: "divide horas por minutos", answer: "1" },
    ],
  },
  "o-criterio-que-nao-mede": {
    accept: [{ answer: ["2", "4", "7"] }],
    reject: [
      { why: "descarta o critério que piorou", answer: ["2", "5", "7"] },
      { why: "deixa o critério de gosto", answer: ["2", "7"] },
    ],
  },
  "iguale-os-bracos": {
    accept: [
      {
        answer: `com = {"modelo": "Haiku", "esforço": "baixo", "sessão": "Nova", "pasta": "cópia limpa", "skill": "On"}
sem = {**com, "skill": "OFF"}
ordem = ("sem", "com", "com", "sem", "sem", "com")
conferir(com, sem, ordem)
`,
      },
      {
        answer: `com = dict(modelo="sonnet", esforco="high", sessao="nova", pasta="copia limpa", skill="on")
sem = dict(modelo="sonnet", esforco="high", sessao="nova", pasta="copia limpa", skill="off")
ordem = "com sem sem com com sem".split()
conferir(com, sem, ordem)
`,
      },
    ],
    reject: [
      { why: "a skill está ligada nos dois", swap: [['"skill": "off"', '"skill": "on"']] },
      {
        why: "o com sempre começa",
        swap: [[ORDEM, 'ordem = ["com", "sem", "com", "sem", "com", "sem"]']],
      },
      {
        why: "faz os três de um lado e depois os três do outro",
        swap: [[ORDEM, 'ordem = ["com", "com", "com", "sem", "sem", "sem"]']],
      },
      {
        why: "um braço continua na conversa em que a skill foi escrita",
        swap: [
          [
            `"sessão": "nova",
    "pasta": "cópia limpa",
    "skill": "on"`,
            `"sessão": "a mesma",
    "pasta": "cópia limpa",
    "skill": "on"`,
          ],
        ],
      },
      {
        why: "modelos diferentes",
        swap: [['sem = {\n    "modelo": "opus"', 'sem = {\n    "modelo": "sonnet"']],
      },
    ],
  },
  "mediana-e-faixa": {
    accept: [
      { answer: ["41", "31", "45", "41", "não", "sim"] },
      { answer: ["41 s", "31", "45", "41", "NAO", "Sim"] },
    ],
    reject: [
      {
        why: "usa o número do meio da tabela sem ordenar",
        answer: ["46", "29", "52", "36", "não", "sim"],
      },
      { why: "usa a média", answer: ["42,3", "31", "45", "41,3", "não", "sim"] },
      { why: "vê ganho provado na placa", answer: ["41", "31", "45", "41", "não", "não"] },
    ],
  },
  "o-custo-de-cada-acerto": {
    accept: [{ answer: "3" }, { answer: "3 créditos" }],
    reject: [
      { why: "divide pelas rodadas feitas", answer: "2" },
      { why: "dá o custo, e não a diferença", answer: "9" },
    ],
  },
  "o-passo-que-nao-serviu": {
    accept: [{ answer: ["2", "8", "9"] }],
    reject: [{ why: "marca o contador, que pegou o excesso", answer: ["2", "7", "8"] }],
  },
  "o-quadro-e-a-decisao": {
    accept: [
      {
        swap: [
          ['"não abriu"', '"Nao abriu"'],
          ['"só gasta"', '"so gasta"'],
          ['"descrição"', '"descricao"'],
          ["= 17", "= 17.0"],
        ],
      },
      { swap: [["= 17", "= (11 + 12 + 11) / 2"]] },
      {
        swap: [
          ["= 17", '= "17"'],
          ['"vídeo mudo"', '"video mudo"'],
        ],
      },
    ],
    reject: [
      { why: "vê ajuda no show", swap: [['"show": "sem prova"', '"show": "ajuda"']] },
      { why: "não notou que a skill não abriu", swap: [['"não abriu"', '"sem prova"']] },
      { why: "chama o vídeo mudo de sem prova", swap: [['"só gasta"', '"sem prova"']] },
      { why: "dá o custo somado", swap: [["= 17", "= 34"]] },
      { why: "divide pelas feitas", swap: [["= 17", "= (11 + 12 + 11) / 3"]] },
      { why: "copia o meio impresso no quadro", swap: [["= 17", "= 11"]] },
      { why: "começa pelo corpo", swap: [['"descrição"', '"corpo"']] },
      {
        why: "marca tudo igual",
        swap: [
          ['"show": "sem prova"', '"show": "so gasta"'],
          ['"não abriu"', '"só gasta"'],
        ],
      },
    ],
  },
};
