import type { LessonProofs } from "../../proofs";

const CONSERTA = "sed -i s/bicicleta=0/bicicleta=4/ tarifas.conf";
const GUARDA = "diff -u antes.conf tarifas.conf > reajuste.diff";

export const proofs: LessonProofs = {
  "a-linha-que-ninguem-pediu": {
    accept: [{ answer: ["9"] }],
    reject: [
      { why: "marcou uma mudança pedida", answer: ["5"] },
      { why: "marcou a linha que saiu", answer: ["8"] },
      { why: "marcou o cais da ilha, que foi pedido", answer: ["10"] },
    ],
  },
  "diga-o-porque": {
    accept: [
      {
        answer:
          "Última balsa do sul sai às 23h\n\nPedido 431: quem sai do turno das 22h40 perdia a das 22h30.",
      },
      {
        answer:
          "Adia para 23 h a última do cais sul\n\nEnfermeiras e técnicos chegavam ao cais depois da saída.\nVer pedido 431.\n",
      },
      {
        answer:
          "Muda horário do cais Sul\n\nSegundo o pedido nº 431, a equipe do hospital não conseguia embarcar.",
      },
    ],
    reject: [
      {
        why: "só diz o que mudou",
        answer: "Passa a última balsa do sul para 23h\n\nEra 22h30. Pedido 431.",
      },
      {
        why: "título genérico",
        answer: "Atualiza horários\n\nO turno do hospital termina às 22h40. Pedido 431.",
      },
      {
        why: "tudo numa linha só",
        answer:
          "Passa a última balsa do cais sul para 23h porque o turno do hospital termina às 22h40, pedido 431",
      },
      {
        why: "sem linha em branco",
        answer:
          "Passa a última balsa do sul para 23h\nO turno do hospital termina às 22h40. Pedido 431.",
      },
      {
        why: "esqueceu o pedido",
        answer: "Passa a última balsa do sul para 23h\n\nO turno do hospital termina às 22h40.",
      },
    ],
  },
  "sim-nao-sim": {
    accept: [{ answer: "+adulto=14\n+carro=45" }],
    reject: [
      { why: "incluiu o trecho recusado", answer: "+adulto=14\n+bicicleta=0\n+carro=45" },
      { why: "deu o que ficou de fora", answer: "+bicicleta=0" },
    ],
  },
  "diferenca-que-volta": {
    accept: [
      {
        // Desfez tudo e refez a mudança boa.
        answer: [
          "diff -u antes.conf tarifas.conf > tudo.diff",
          "patch -R tarifas.conf < tudo.diff",
          "sed -i s/adulto=12/adulto=14/ tarifas.conf",
          GUARDA,
        ],
      },
      {
        // Escreveu o arquivo inteiro e comparou de outra pasta.
        answer: [
          "printf 'adulto=14\\nmeia=6\\nbicicleta=4\\nmoto=15\\n' > tarifas.conf",
          "cd ..",
          "diff -u tarifas/antes.conf tarifas/tarifas.conf > tarifas/reajuste.diff",
        ],
      },
    ],
    reject: [
      {
        why: "voltou tudo e perdeu o reajuste",
        answer: ["cp antes.conf tarifas.conf", GUARDA],
      },
      { why: "guardou a diferença com o engano dentro", answer: [GUARDA] },
      {
        why: "guardou antes de consertar",
        answer: [GUARDA, CONSERTA],
      },
      { why: "esqueceu a diferença", answer: [CONSERTA] },
      {
        why: "diferença ao contrário",
        answer: [CONSERTA, "diff -u tarifas.conf antes.conf > reajuste.diff"],
      },
      {
        why: "guardou o arquivo, e não a diferença",
        answer: [CONSERTA, "cp tarifas.conf reajuste.diff"],
      },
      {
        why: "mudou a referência para a conta fechar",
        answer: [CONSERTA, GUARDA, "cp tarifas.conf antes.conf"],
      },
    ],
  },
  "o-contrario-de-uma": {
    accept: [
      { answer: ["sed -i 's/^bicicleta=.*/bicicleta=4/' tarifas.conf"] },
      { answer: ["cd ~", "patch -R ~/tarifas/tarifas.conf ~/tarifas/bicicleta.diff"] },
    ],
    reject: [
      {
        why: "copiou o arquivo de ontem por cima",
        answer: ["cp tarifas-de-ontem.conf tarifas.conf"],
      },
      {
        why: "acrescentou uma segunda linha de bicicleta",
        answer: ["echo bicicleta=4 >> tarifas.conf"],
      },
      { why: "apagou a linha", answer: ["sed -i '/bicicleta/d' tarifas.conf"] },
      { why: "aplicou no sentido errado", answer: ["patch tarifas.conf < bicicleta.diff"] },
    ],
  },
  "um-pouco-de-cada-lado": {
    accept: [{ answer: "norte=5h\nsul=5h30\nponte=6h15\nilha=7h\n" }],
    reject: [
      { why: "ficou com o lado de cima", answer: "norte=5h\nsul=5h\nponte=6h15\nilha=7h" },
      { why: "ficou com o lado de baixo", answer: "norte=5h\nsul=5h30\nponte=6h\nilha=7h" },
      { why: "esqueceu as linhas de fora", answer: "sul=5h30\nponte=6h15" },
    ],
  },
};
