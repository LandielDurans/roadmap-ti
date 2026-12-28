import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "onde-mora-o-mapa": {
    accept: [
      { answer: ["cd treino/sul/.guardado", "pwd > ../../../onde.txt"] },
      { answer: ["echo ~/treino/sul/.guardado/ > onde.txt"] },
      { answer: ["dirname $(find ~ -name mapa.txt) > ~/onde.txt"] },
    ],
    reject: [
      { why: "gravou a pasta em que começou", answer: ["pwd > ~/onde.txt"] },
      { why: "endereço incompleto", answer: ["echo treino/sul/.guardado > ~/onde.txt"] },
      { why: "pôs o nome do arquivo junto", answer: ["find ~ -name mapa.txt > ~/onde.txt"] },
      {
        why: "parou no mapa antigo",
        answer: ["cd treino/norte", "pwd > ~/onde.txt"],
      },
      {
        why: "moveu o mapa",
        answer: ["cd treino/sul/.guardado", "pwd > ~/onde.txt", "mv mapa.txt ~/"],
      },
    ],
  },
  "o-que-ficou-no-arquivo": {
    accept: [{ answer: "cais novo\ncais da ponte\n" }],
    reject: [
      {
        why: "tratou `>` como `>>`",
        answer: "cais norte\ncais sul\ncais novo\ncais da ponte",
      },
      { why: "achou que `>>` também apaga", answer: "cais da ponte" },
    ],
  },
  "o-asterisco-vira-lista": {
    accept: [{ answer: "notas.txt regras.txt" }],
    reject: [
      { why: "incluiu a cópia .bak", answer: "notas.txt  notas.txt.bak  regras.txt" },
      { why: "esqueceu um", answer: "notas.txt" },
    ],
  },
  "tres-contas-do-mesmo-registro": {
    accept: [{ answer: "3\n4\n2" }],
    reject: [
      { why: "contou só falha nas três", answer: "2\n2\n2" },
      { why: "ignorou o aviso", answer: "2\n4\n2" },
    ],
  },
  "a-linha-que-apaga-demais": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "marcou o cd que falhou", answer: ["5"] },
      { why: "marcou também o par protegido", answer: ["4", "6"] },
    ],
  },
  "o-roteiro-que-nao-roda": {
    accept: [
      { answer: ["chmod +x conferir.sh", "export AMBIENTE='teste'", "./conferir.sh"] },
      {
        answer: [
          "chmod 700 conferir.sh",
          "AMBIENTE=teste",
          "export AMBIENTE",
          "/home/ana/embarque/conferir.sh",
        ],
      },
      { answer: ["export AMBIENTE=teste", "bash conferir.sh", "chmod 755 conferir.sh"] },
    ],
    reject: [
      {
        why: "abriu para todo mundo com 777",
        answer: ["chmod 777 conferir.sh", "export AMBIENTE=teste", "./conferir.sh"],
      },
      {
        why: "criou a variável sem export",
        answer: ["chmod u+x conferir.sh", "AMBIENTE=teste", "./conferir.sh"],
      },
      {
        why: "rodou com sudo, que não entrega a variável",
        answer: ["chmod u+x conferir.sh", "export AMBIENTE=teste", "sudo ./conferir.sh"],
      },
      {
        why: "rodou pelo bash e não deu a permissão",
        answer: ["export AMBIENTE=teste", "bash conferir.sh"],
      },
      {
        why: "escreveu a variável dentro do roteiro",
        answer: [
          "chmod u+x conferir.sh",
          "sed -i '2i AMBIENTE=teste' conferir.sh",
          "./conferir.sh",
        ],
      },
      {
        why: "deu a permissão e não executou",
        answer: ["chmod u+x conferir.sh", "export AMBIENTE=teste"],
      },
    ],
  },
  "so-o-que-viaja": {
    accept: [
      {
        answer: [
          "mkdir -p ~/pacote/app",
          "cp embarque/app/index.html embarque/app/regras.txt pacote/app",
          "cd embarque",
          "grep '^ERRO' registro.log | wc -l > ../falhas.txt",
        ],
      },
      {
        // O asterisco não pega nome que começa com ponto.
        answer: ["mkdir -p pacote/app", "cp embarque/app/* pacote/app/", "echo 3 > falhas.txt"],
      },
    ],
    reject: [
      {
        why: "copiou a pasta e não viu o `.env`",
        answer: [
          "mkdir pacote",
          "cp -r embarque/app pacote/",
          "grep -c '^ERRO' embarque/registro.log > falhas.txt",
        ],
      },
      {
        why: "copiou tudo",
        answer: ["cp -r embarque pacote", "grep -c '^ERRO' embarque/registro.log > falhas.txt"],
      },
      {
        why: "moveu em vez de copiar",
        answer: [
          "mkdir pacote",
          "mv embarque/app pacote/",
          "rm pacote/app/.env",
          "grep -c '^ERRO' embarque/registro.log > falhas.txt",
        ],
      },
      {
        why: "apagou o `.env` do original",
        answer: [
          "rm embarque/app/.env",
          "mkdir pacote",
          "cp -r embarque/app pacote/",
          "grep -c '^ERRO' embarque/registro.log > falhas.txt",
        ],
      },
      {
        why: "contou a palavra em qualquer lugar da linha",
        answer: [
          "mkdir -p pacote/app",
          "cp embarque/app/* pacote/app/",
          "grep -c ERRO embarque/registro.log > falhas.txt",
        ],
      },
      {
        why: "contou sem diferenciar maiúscula",
        answer: [
          "mkdir -p pacote/app",
          "cp embarque/app/* pacote/app/",
          "grep -ci erro embarque/registro.log > falhas.txt",
        ],
      },
      {
        why: "guardou as linhas, e não a conta",
        answer: [
          "mkdir -p pacote/app",
          "cp embarque/app/* pacote/app/",
          "grep '^ERRO' embarque/registro.log > falhas.txt",
        ],
      },
      {
        why: "arquivos vazios com o nome certo",
        answer: [
          "mkdir -p pacote/app",
          "touch pacote/app/index.html pacote/app/regras.txt",
          "echo 3 > falhas.txt",
        ],
      },
    ],
  },
};
