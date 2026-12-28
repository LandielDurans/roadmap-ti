import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "seis-adjetivos": {
    accept: [
      // Limites no outro extremo, outros verbos e outro caminho para o mesmo defeito.
      {
        answer:
          'CRITERIOS = {\n    "concisa": "no máximo 40 palavras",\n    "clara": "Frases de até 20 palavras.",\n    "completa": "Contém: ramal",\n    "firme": "tem: até",\n    "simples": "NÃO TEM: extraviado",\n    "acolhedora": "tem: isso acontece",\n}\n\ntestar(CRITERIOS)\n',
      },
      { swap: [["não tem: exemplar; extraviado", "não contém: exemplar, extraviado"]] },
      { swap: [["até 25 palavras", "não pode ter mais de 25 palavras"]] },
    ],
    reject: [
      { why: "deixou um adjetivo no lugar do critério", swap: [["até 25 palavras", "bem curta"]] },
      { why: "limite largo: a comprida passa", swap: [["até 25 palavras", "até 60 palavras"]] },
      {
        why: "pediu um piso, e as aprovadas são mais curtas que ele",
        swap: [["até 25 palavras", "pelo menos 25 palavras"]],
      },
      {
        why: "número exato, que nenhuma aprovada tem",
        swap: [["até 25 palavras", "exatamente 25 palavras"]],
      },
      {
        why: "limite apertado: barra as aprovadas",
        swap: [["até 25 palavras", "até 15 palavras"]],
      },
      {
        why: "barra só este texto, em vez de contar",
        swap: [["até 25 palavras", "não tem: contamos com você"]],
      },
      {
        why: "contou o texto inteiro, e não a frase",
        swap: [["frases de até 12 palavras", "até 20 palavras"]],
      },
      { why: "procura o que a devolvida também tem", swap: [["tem: ramal 14", "tem: livro"]] },
      { why: "exige a data de uma aprovada só", swap: [["não tem: em breve", "tem: 30/4"]] },
      {
        why: "proíbe palavra que as aprovadas usam",
        swap: [["exemplar; extraviado", "exemplar; livro"]],
      },
      { why: "trechos vazios", swap: [["não tem: descuido", "não tem:"]] },
      {
        why: "o mesmo critério nos seis",
        answer:
          'CRITERIOS = {\n    "concisa": "até 25 palavras",\n    "clara": "até 25 palavras",\n    "completa": "até 25 palavras",\n    "firme": "até 25 palavras",\n    "simples": "até 25 palavras",\n    "acolhedora": "até 25 palavras",\n}\n\ntestar(CRITERIOS)\n',
      },
    ],
  },
  "o-menor-teto": {
    accept: [{ answer: "42" }],
    reject: [
      { why: "somou tudo", answer: "73" },
      { why: "contou a saudação", answer: "51" },
    ],
  },
  "quem-confere-e-com-que": {
    accept: [{ answer: ["Contador", "busca", "planilha", "colega"] }],
    reject: [
      { why: "busca não soma barracas", answer: ["contador", "planilha", "busca", "colega"] },
    ],
  },
  "a-lista-de-pronto": {
    accept: [
      { swap: [["[4, 2, 5, 7, 3]", "[2, 3, 4, 5, 7]"]] },
      { swap: [["[4, 2, 5, 7, 3]", "(7, 5, 4, 3, 2)"]] },
    ],
    reject: [
      { why: "seis itens", swap: [["[4, 2, 5, 7, 3]", "[4, 2, 5, 7, 3, 11]"]] },
      { why: "item que divide a equipe", swap: [["[4, 2, 5, 7, 3]", "[1, 2, 3, 4, 5]"]] },
      { why: "número exato barra as boas", swap: [["[4, 2, 5, 7, 3]", "[4, 2, 5, 7, 6]"]] },
      { why: "sem limite, a comprida passa", swap: [["[4, 2, 5, 7, 3]", "[4, 2, 5, 7]"]] },
      {
        why: "sem a primeira frase, a notícia fica escondida",
        swap: [["[4, 2, 5, 7, 3]", "[2, 3, 5, 7, 11]"]],
      },
      { why: "sem o documento", swap: [["[4, 2, 5, 7, 3]", "[4, 2, 7, 3, 11]"]] },
      { why: "sem o em breve", swap: [["[4, 2, 5, 7, 3]", "[4, 2, 5, 3, 10]"]] },
      { why: "sem o dia", swap: [["[4, 2, 5, 7, 3]", "[4, 5, 7, 3]"]] },
      { why: "lista vazia", swap: [["[4, 2, 5, 7, 3]", "[]"]] },
      { why: "nenhuma boa passa pelos três motivos", swap: [["[4, 2, 5, 7, 3]", "[9]"]] },
    ],
  },
};
