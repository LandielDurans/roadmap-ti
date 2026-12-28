import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "por-qual-degrau-comecar": {
    accept: [
      { answer: ["haiku", "SONNET", "Claude Opus", "fable"] },
      { answer: ["Claude Haiku", "sonnet ", "opus", "Claude Fable"] },
    ],
    reject: [
      { why: "põe o mais capaz no volume", answer: ["Fable", "Sonnet", "Opus", "Haiku"] },
      {
        why: "troca tarefa delimitada por tarefa longa",
        answer: ["Haiku", "Opus", "Sonnet", "Fable"],
      },
      { why: "ignora que o Opus já falhou", answer: ["Haiku", "Sonnet", "Fable", "Opus"] },
    ],
  },
  "a-ficha-desmente": {
    accept: [{ answer: ["14", "11", "12"] }],
    reject: [
      { why: "confunde janela com resposta e não vê o erro", answer: ["12", "14"] },
      { why: "não nota que lançamento e corte são datas diferentes", answer: ["11", "14"] },
      { why: "não compara os dois preços", answer: ["11", "12"] },
      { why: "acusa a conclusão que a ficha confirma", answer: ["10", "11", "12", "14"] },
    ],
  },
  "a-conta-da-triagem": {
    accept: [{ answer: "2,7" }, { answer: "2.7" }, { answer: "2,70" }],
    reject: [
      { why: "conta só a entrada", answer: "1,8" },
      { why: "conta só a saída", answer: "0,9" },
      { why: "cobra a saída pelo preço da entrada", answer: "2,0" },
      { why: "cobra tudo pelo preço da saída", answer: "9,9" },
    ],
  },
  "o-barato-que-volta": {
    accept: [{ answer: "162" }, { answer: "162 minutos" }],
    reject: [
      { why: "conta só a A, sem descontar a B", answer: "216" },
      { why: "para na quantidade de mensagens", answer: "54" },
      { why: "usa a porcentagem como se fosse quantidade", answer: "18" },
    ],
  },
  "onde-o-nome-vai-quebrar": {
    accept: [{ answer: ["13", "10"] }],
    reject: [
      { why: "marca a configuração, que é onde se troca", answer: ["2", "10", "13"] },
      { why: "apaga o histórico", answer: ["10", "13", "15"] },
      { why: "esquece o manual da equipe", answer: ["10"] },
      { why: "esquece o boletim", answer: ["13"] },
    ],
  },
  "a-regra-da-loja": {
    accept: [
      {
        swap: [
          ['sem_documento = ["P6"]', 'sem_documento = "p6"'],
          ['escolha_triagem = "B"', 'escolha_triagem = "b"'],
          ['escolha_contrato = "H"', 'escolha_contrato = " h "'],
        ],
      },
      { swap: [['"segundos": 300', '"segundos": 5 * 60']] },
      { swap: [['["P6"]', '("P6",)']] },
    ],
    reject: [
      {
        why: "fica com o ponto de partida: o mais capaz em tudo",
        swap: [
          ['escolha_triagem = "B"', 'escolha_triagem = "E"'],
          ['escolha_contrato = "H"', 'escolha_contrato = "J"'],
        ],
      },
      {
        why: "escolhe a mais barata, que não passa",
        swap: [['escolha_triagem = "B"', 'escolha_triagem = "A"']],
      },
      {
        why: "lê `pelo menos 18` como `mais de 18`",
        swap: [['escolha_triagem = "B"', 'escolha_triagem = "C"']],
      },
      {
        why: "troca de família sem precisar",
        swap: [['escolha_contrato = "H"', 'escolha_contrato = "I"']],
      },
      {
        why: "aceita quem erra uma cláusula respondível",
        swap: [['escolha_contrato = "H"', 'escolha_contrato = "G"']],
      },
      { why: "não tira a pergunta sem documento", swap: [['["P6"]', "[]"]] },
      {
        why: "tira também a pergunta difícil para a nota subir",
        swap: [['["P6"]', '["P5", "P6"]']],
      },
      { why: "tira a pergunta e mantém a meta antiga", swap: [['"acertos": 7', '"acertos": 8']] },
      {
        why: "não usa o limite de tempo do contrato",
        swap: [['"segundos": 300', '"segundos": 600']],
      },
      { why: "afrouxa a meta da triagem", swap: [['"acertos": 18', '"acertos": 15']] },
    ],
  },
};
