import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "chegou-inteiro": {
    accept: [{ answer: ["4", "1"] }],
    reject: [
      { why: "acha que todo arquivo com imagem perde algo", answer: ["1", "3", "4", "5"] },
      { why: "esquece o PDF longo", answer: ["1"] },
      { why: "troca o PDF curto pelo longo", answer: ["1", "3"] },
    ],
  },
  "arrume-a-planilha": {
    accept: [
      {
        swap: [
          ["1240,00", "1240.00"],
          ["120,50", "120.5"],
          ["Valor em reais", "valor (reais)"],
        ],
      },
      {
        swap: [
          ["980\n", "980,00\n"],
          [";350\n", " ; 350 \n"],
        ],
      },
      { swap: [["Data;Fornecedor;Valor em reais", "data;fornecedor;valor_em_reais"]] },
    ],
    reject: [
      {
        why: "deixa o título em cima",
        swap: [["Data;Fornecedor", "Gastos de novembro\nData;Fornecedor"]],
      },
      { why: "não põe a unidade", swap: [["Valor em reais", "Valor"]] },
      {
        why: "deixa a data vazia",
        swap: [["05/11;Limpeza Brilho;120,50", ";Limpeza Brilho;120,50"]],
      },
      { why: "deixa o ponto de milhar", swap: [["1240,00", "1.240,00"]] },
      { why: "deixa a palavra no valor", swap: [[";350\n", ";350 reais\n"]] },
      {
        why: "deixa o total no meio dos dados",
        swap: [["Jardim do Zé;350\n", "Jardim do Zé;350\nTOTAL;;2690,50\n"]],
      },
      {
        why: "apaga a linha difícil em vez de arrumar",
        swap: [["05/11;Limpeza Brilho;120,50\n", ""]],
      },
      {
        why: "tira o celular do cabeçalho e deixa nas linhas",
        swap: [["Jardim do Zé;350", "Jardim do Zé;350;98888-0003"]],
      },
      {
        why: "troca os valores de lugar",
        swap: [
          ["Brilho;980", "Brilho;350"],
          ["Zé;350", "Zé;980"],
        ],
      },
    ],
  },
  "a-pagina-certa": {
    accept: [{ answer: "41" }],
    reject: [
      { why: "subtrai em vez de somar", answer: "33" },
      { why: "usa a página impressa", answer: "37" },
      { why: "soma a página 16 inteira", answer: "53" },
    ],
  },
  "monte-o-pedido": {
    accept: [{ answer: ["Dias", "Trecho", "Visualizador", "Não consta", "Calcular"] }],
    reject: [
      {
        why: "troca as duas saídas de campo sem valor",
        answer: ["dias", "trecho", "visualizador", "calcular", "não consta"],
      },
      {
        why: "deixa a unidade para o fim",
        answer: ["não consta", "trecho", "visualizador", "dias", "calcular"],
      },
    ],
  },
  "linhas-que-sumiram": {
    accept: [{ answer: "7" }, { answer: "7 gastos" }],
    reject: [
      { why: "conta cabeçalho e total como gasto", answer: "9" },
      { why: "tira só o cabeçalho", answer: "8" },
      { why: "responde quantos existem", answer: "212" },
    ],
  },
  "o-grafico-mal-lido": {
    accept: [{ swap: [["10%", "10,0 %"]] }, { swap: [['"agosto">50<', '"agosto">50 m³<']] }],
    reject: [
      { why: "deixa agosto e setembro trocados", swap: [['"agosto">50<', '"agosto">45<']] },
      { why: "compara a altura das barras", swap: [["10%", "50%"]] },
      { why: "divide pelo mês mais alto", swap: [["10%", "9%"]] },
      { why: "estraga o que estava certo", swap: [['"outubro">50<', '"outubro">45<']] },
    ],
  },
  "o-que-muda-de-verdade": {
    accept: [{ swap: [["[2, 3, 4]", "[4, 2, 3]"]] }, { swap: [["[2, 3, 4]", "(2, 3, 4)"]] }],
    reject: [
      { why: "marca tudo o que a ferramenta acusou", swap: [["[2, 3, 4]", "[1, 2, 3, 4, 5]"]] },
      { why: "não vê a palavra `úteis`", swap: [["[2, 3, 4]", "[3, 4]"]] },
      { why: "não vê a renovação automática", swap: [["[2, 3, 4]", "[2, 3]"]] },
      { why: "não vê quem passou a decidir a peça", swap: [["[2, 3, 4]", "[2, 4]"]] },
      { why: "marca a troca de nome", swap: [["[2, 3, 4]", "[1, 2, 3, 4]"]] },
    ],
  },
  "a-extracao-contra-o-contrato": {
    accept: [{ answer: ["16", "12", "13"] }],
    reject: [
      { why: "confia no trecho sem procurar o aditivo", answer: ["13", "16"] },
      { why: "não nota que o trecho diz menos que o valor", answer: ["12", "16"] },
      { why: "acusa o `não consta` do anexo que faltou", answer: ["12", "13", "15", "16"] },
      { why: "acusa a multa que o contrato não traz", answer: ["12", "13", "16", "17"] },
    ],
  },
};
