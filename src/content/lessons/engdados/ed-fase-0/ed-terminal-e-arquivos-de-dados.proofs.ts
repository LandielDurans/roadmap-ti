import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "ed03-term-amostra-e-contagem": {
    accept: [
      {
        answer: [
          "sed -n '1p' /home/ana/lote/manifestos.csv > /home/ana/cabecalho.txt",
          "awk 'NR>1 {c++} END {print c}' /home/ana/lote/manifestos.csv > /home/ana/total_registros.txt",
        ],
      },
    ],
    reject: [
      {
        why: "contou o cabeçalho junto (gravou 13 em vez de 12)",
        answer: [
          "head -n 1 /home/ana/lote/manifestos.csv > /home/ana/cabecalho.txt",
          "wc -l < /home/ana/lote/manifestos.csv > /home/ana/total_registros.txt",
        ],
      },
      {
        why: "copiou o arquivo inteiro para cabecalho.txt em vez de apenas a primeira linha",
        answer: [
          "cp /home/ana/lote/manifestos.csv /home/ana/cabecalho.txt",
          "tail -n +2 /home/ana/lote/manifestos.csv | wc -l > /home/ana/total_registros.txt",
        ],
      },
    ],
  },
  "ed03-term-portos-distintos": {
    accept: [
      {
        answer: [
          "awk -F, 'NR>1 {print $2}' /home/ana/dados/despachos.csv | sort | uniq > /home/ana/portos.txt",
        ],
      },
    ],
    reject: [
      {
        why: "esqueceu de descartar o cabeçalho porto_id",
        answer: ["cut -d, -f2 /home/ana/dados/despachos.csv | sort -u > /home/ana/portos.txt"],
      },
      {
        why: "rodou uniq sem ordenar antes, deixando códigos repetidos",
        answer: [
          "tail -n +2 /home/ana/dados/despachos.csv | cut -d, -f2 | uniq > /home/ana/portos.txt",
        ],
      },
    ],
  },
  "ed03-lacunas-grep": {
    accept: [{ answer: ["ci", "-E", "|"] }, { answer: ["ic", "-E", "|"] }],
    reject: [
      { why: "usou vírgula em vez de pipe na expressão regular", answer: ["ci", "-E", ","] },
    ],
  },
  "ed03-achar-bom-crlf": {
    accept: [{ answer: ["3", "5"] }, { answer: ["5", "3"] }],
    reject: [
      { why: "marcou ASCII como incompatível com UTF-8", answer: ["1", "3", "5"] },
      { why: "esqueceu o arquivo ISO-8859", answer: ["3"] },
    ],
  },
  "ed03-conta-descompressao": {
    accept: [{ answer: "0" }],
    reject: [
      { why: "achou que descompactava os 10 GB em disco", answer: "10" },
      { why: "respondeu o tamanho compactado", answer: "2" },
    ],
  },
  "ed03-desafio-diagnostico-terminal": {
    accept: [
      {
        answer: [
          "mkdir -p ~/relatorio",
          "awk 'NR>1 {n++} END {print n}' ~/entrada/manifestos.csv > ~/relatorio/total.txt",
          "awk -F, 'NR>1 {print $2}' ~/entrada/manifestos.csv | sort | uniq > ~/relatorio/portos.txt",
          "awk -F, '$4==\"FALHA\"' ~/entrada/manifestos.csv > ~/relatorio/erros.txt",
        ],
      },
    ],
    reject: [
      {
        why: "incluiu o cabeçalho na contagem (15 em vez de 14)",
        answer: [
          "mkdir -p /home/ana/relatorio",
          "wc -l < /home/ana/entrada/manifestos.csv > /home/ana/relatorio/total.txt",
          "tail -n +2 /home/ana/entrada/manifestos.csv | cut -d, -f2 | sort -u > /home/ana/relatorio/portos.txt",
          "grep 'FALHA' /home/ana/entrada/manifestos.csv > /home/ana/relatorio/erros.txt",
        ],
      },
      {
        why: "copiou o arquivo inteiro para erros.txt em vez de filtrar FALHA",
        answer: [
          "mkdir -p /home/ana/relatorio",
          "tail -n +2 /home/ana/entrada/manifestos.csv | wc -l > /home/ana/relatorio/total.txt",
          "tail -n +2 /home/ana/entrada/manifestos.csv | cut -d, -f2 | sort -u > /home/ana/relatorio/portos.txt",
          "cp /home/ana/entrada/manifestos.csv /home/ana/relatorio/erros.txt",
        ],
      },
      {
        why: "apagou o arquivo original de entrada",
        answer: [
          "mkdir -p /home/ana/relatorio",
          "tail -n +2 /home/ana/entrada/manifestos.csv | wc -l > /home/ana/relatorio/total.txt",
          "tail -n +2 /home/ana/entrada/manifestos.csv | cut -d, -f2 | sort -u > /home/ana/relatorio/portos.txt",
          "grep 'FALHA' /home/ana/entrada/manifestos.csv > /home/ana/relatorio/erros.txt",
          "rm /home/ana/entrada/manifestos.csv",
        ],
      },
    ],
  },
};
