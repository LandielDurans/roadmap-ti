import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "quanto-ela-esperou": {
    accept: [{ answer: "4.220" }, { answer: "4220" }],
    reject: [
      { why: "deu o total, com o trabalho dentro", answer: "4320" },
      { why: "contou só a maior espera", answer: "2520" },
      { why: "deu o trabalho", answer: "100" },
      { why: "respondeu em horas", answer: "70.3" },
    ],
  },
  "antes-e-depois-de-reiniciar": {
    accept: [{ answer: "1.3.2\n1.4.0\n1.4.0\n" }],
    reject: [
      { why: "seguiu o arquivo nas três perguntas", answer: "1.4.0\n1.4.0\n1.3.2" },
      { why: "achou que a última troca vale na hora", answer: "1.3.2\n1.4.0\n1.3.2" },
    ],
  },
  "leia-a-ficha": {
    accept: [
      { answer: ["cat ~/mudanca-318.txt", "printf '1.4.0' > /home/ana/esperada.txt"] },
      { answer: ["cat mudanca-318.txt", "echo '1.4.0 ' > ./esperada.txt"] },
      { answer: ["grep -oE '[0-9]+\\.[0-9]+\\.[0-9]+' mudanca-318.txt > esperada.txt"] },
    ],
    reject: [
      { why: "copiou a ficha inteira", answer: ["cat mudanca-318.txt > esperada.txt"] },
      {
        why: "gravou por cima da ficha",
        answer: ["echo 1.4.0 > esperada.txt", "echo 1.4.0 > mudanca-318.txt"],
      },
      { why: "só mostrou na tela", answer: ["echo 1.4.0"] },
      { why: "anotou o número da mudança", answer: ["echo 318 > esperada.txt"] },
    ],
  },
  "que-versao-esta-no-ar": {
    accept: [
      {
        // Outra ordem das linhas, com espaço em volta do sinal.
        answer: [
          "echo 'falta = Reiniciar' > ~/resposta.txt",
          "echo 'esperada = 2.1.0' >> ~/resposta.txt",
          'echo "no-ar = $(curl -s http://127.0.0.1:8083/versao)" >> ~/resposta.txt',
        ],
      },
      {
        answer: ["printf 'no-ar=2.0.4\\n\\nesperada=2.1.0\\nfalta=reiniciar\\n' > resposta.txt"],
      },
    ],
    reject: [
      {
        why: "leu a configuração em vez do serviço",
        answer: [
          "echo no-ar=2.1.0 > resposta.txt",
          "echo esperada=2.1.0 >> resposta.txt",
          "echo falta=reiniciar >> resposta.txt",
        ],
      },
      {
        why: "despejou todos os arquivos na resposta",
        answer: [
          "cat *.txt /etc/balsa/aviso.conf > resposta.txt",
          "curl -s http://127.0.0.1:8083/versao >> resposta.txt",
        ],
      },
      {
        why: "escreveu as três palavras possíveis",
        answer: [
          "echo no-ar=2.0.4 > resposta.txt",
          "echo esperada=2.1.0 >> resposta.txt",
          "echo falta=instalar >> resposta.txt",
          "echo falta=apontar >> resposta.txt",
          "echo falta=reiniciar >> resposta.txt",
        ],
      },
      {
        why: "disse que falta apontar, com a configuração já apontando",
        answer: [
          "echo no-ar=2.0.4 > resposta.txt",
          "echo esperada=2.1.0 >> resposta.txt",
          "echo falta=apontar >> resposta.txt",
        ],
      },
      {
        why: "trocou as duas versões de lugar",
        answer: [
          "echo no-ar=2.1.0 > resposta.txt",
          "echo esperada=2.0.4 >> resposta.txt",
          "echo falta=reiniciar >> resposta.txt",
        ],
      },
    ],
  },
  "o-laudo-da-325": {
    accept: [
      {
        answer: ["3.2.0", "3.1.0", "Não", "nao", "não", "NÃO", "Sim", "Conferida", "Empacotar"],
      },
    ],
    reject: [
      {
        why: "acreditou no número do pacote",
        answer: ["3.2.0", "3.1.0", "não", "não", "não", "sim", "sim", "guardada", "instalar"],
      },
      {
        why: "achou que faltava aprovar",
        answer: ["3.2.0", "3.1.0", "não", "não", "não", "não", "não", "escrita", "conferir"],
      },
    ],
  },
};
