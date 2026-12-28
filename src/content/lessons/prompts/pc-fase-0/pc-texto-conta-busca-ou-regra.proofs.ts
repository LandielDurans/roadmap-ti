import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "os-dezessete-dias": {
    accept: [{ answer: ["3"] }],
    reject: [{ why: "a maior linha não é a que falta", answer: ["4"] }],
  },
  "complete-a-formula": {
    accept: [{ answer: ["cont.se", "Atraso", "$C$2:$C$201"] }],
    reject: [
      { why: "soma no lugar de contagem", answer: ["SOMA", "atraso", "C2:C201"] },
      { why: "somou a coluna do assunto", answer: ["CONT.SE", "atraso", "B2:B201"] },
      { why: "parou uma linha antes", answer: ["CONT.SE", "atraso", "C2:C200"] },
    ],
  },
  "o-total-conhecido": {
    accept: [
      { answer: "FORMULA = '=somase(B:B; \"Atrasado\"; D:D)'\ncalcular(FORMULA)\n" },
      { answer: "FORMULA = '=SOMASE($B$2:$B$500;\"atrasado\";$D$2:$D$500)'\ncalcular(FORMULA)\n" },
    ],
    reject: [
      {
        why: "a coluna certa, parando em fevereiro",
        swap: [
          ["B2:B13", "B2:B9"],
          ["D2:D13", "D2:D9"],
        ],
      },
      { why: "o intervalo certo, somando a coluna C", swap: [["D2:D13", "C2:C13"]] },
      {
        why: "uma linha a menos em março",
        swap: [
          ["B2:B13", "B2:B12"],
          ["D2:D13", "D2:D12"],
        ],
      },
      { why: "os dois intervalos com tamanhos diferentes", swap: [["B2:B13", "B2:B9"]] },
      { why: "somou também os devolvidos", answer: "FORMULA = '=SOMA(D2:D13)'\n" },
      { why: "contou em vez de somar", answer: "FORMULA = '=CONT.SE(B2:B13;\"atrasado\")'\n" },
      { why: "escreveu o número no lugar da fórmula", answer: "FORMULA = '=47'\n" },
      {
        why: "vírgula no lugar de ponto e vírgula",
        answer: "FORMULA = '=SOMASE(B2:B13,\"atrasado\",D2:D13)'\n",
      },
    ],
  },
  "a-regra-na-tabela": {
    accept: [{ swap: [['"falar com o balcão"', '"Falar com o balcao"']] }],
    reject: [
      { why: "o sétimo dia ficou de fora", swap: [["7", "6"]] },
      { why: "o oitavo dia entrou", swap: [["7", "8"]] },
      { why: "a reserva foi esquecida", swap: [['"devolver"', '""']] },
      { why: "acima de 7 vai para o balcão", swap: [['"falar com o balcão"', '"devolver"']] },
      { why: "número entre aspas", swap: [["7", '"7"']] },
    ],
  },
  "a-vez-que-compensa": {
    accept: [{ answer: "5" }],
    reject: [
      { why: "com quatro dá empate", answer: "4" },
      { why: "esqueceu a conferência de cada foto", answer: "3" },
    ],
  },
  "a-semana-em-quatro-montes": {
    accept: [
      { swap: [['1: "texto"', '1: "Texto"']] },
      {
        answer:
          'MONTES = dict(enumerate(["texto", "conta", "busca", "regra", "texto", "conta", "busca", "conta", "regra", "texto", "busca", "regra"], 1))\nSEM_MODELO = 10\nseparar(MONTES, SEM_MODELO)\n',
      },
    ],
    reject: [
      { why: "contar o que foi lido não é leitura", swap: [['6: "conta"', '6: "texto"']] },
      { why: "dias úteis são conta, não busca", swap: [['8: "conta"', '8: "busca"']] },
      { why: "a lei pode ter mudado", swap: [['11: "busca"', '11: "regra"']] },
      { why: "quem ocupa o cargo muda", swap: [['3: "busca"', '3: "texto"']] },
      { why: "o regulamento responde pela criança", swap: [['9: "regra"', '9: "texto"']] },
      {
        why: "recibo igual todo mês não precisa ser escrito de novo",
        swap: [['12: "regra"', '12: "texto"']],
      },
      {
        why: "a tarefa longa não é a mais rápida à mão",
        swap: [["SEM_MODELO = 10", "SEM_MODELO = 5"]],
      },
      {
        why: "tudo é texto",
        answer: 'MONTES = {n: "texto" for n in range(1, 13)}\nSEM_MODELO = 10\n',
      },
    ],
  },
};
