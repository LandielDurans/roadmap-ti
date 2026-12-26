import type { LessonProofs } from "../../proofs";

const C = "~/loja/site.conf";
const PORTA = `sed -i '0,/^porta = 80$/s//porta = 8080/' ${C}`;
const CACHE = `sed -i 's/^# cache/cache/' ${C}`;
const UMA = `sed -i '6d' ${C}`;
const NAO = `sed -i 's/^manutencao = sim/manutencao = nao/' ${C}`;
/** Tira a seção [log] do meio e cola no fim. */
const LOG = [
  `sed -n '/^\\[log\\]/,/^nivel/p' ${C} > ~/log.txt`,
  `sed -i '/^\\[log\\]/,/^nivel/d' ${C}`,
  `cat ~/log.txt >> ${C}`,
];

/** Respostas do gabarito com uma lacuna trocada; `at` conta a partir de 1, como na tela. */
const lacuna = (base: readonly string[], at: number, keys: string) => ({
  answer: base.map((k, i) => (i === at - 1 ? keys : k)),
});
const TECLAS = ["118G", "G", "gg", "$", "2w"];
const PASSOS = ["dd", "u", "yyp", "c$"];

export const proofs: LessonProofs = {
  "teclas-para-chegar": {
    accept: [
      ...[":118", "118gg"].map((k) => lacuna(TECLAS, 1, k)),
      // O enunciado diz que o arquivo tem 300 linhas.
      ...[":$", "300G", ":300", "300gg"].map((k) => lacuna(TECLAS, 2, k)),
      ...["1G", ":1", "1gg", ":0"].map((k) => lacuna(TECLAS, 3, k)),
      lacuna(TECLAS, 4, "g_"),
      ...["ww", "WW", "wW", "Ww", "f8", "$b", "$h", "/80"].map((k) => lacuna(TECLAS, 5, k)),
    ],
    reject: [
      { why: "sem o G, 118 é só uma contagem", ...lacuna(TECLAS, 1, "118") },
      { why: "g minúsculo não leva ao fim", ...lacuna(TECLAS, 2, "g") },
      { why: "gg vai ao começo do arquivo", ...lacuna(TECLAS, 2, "gg") },
      { why: "um w só para no sinal de igual", ...lacuna(TECLAS, 5, "w") },
      { why: "$ para no 0, e o pedido é o começo do 80", ...lacuna(TECLAS, 5, "$") },
    ],
  },
  "apague-desfaca-troque": {
    accept: [
      lacuna(PASSOS, 1, ":d"),
      lacuna(PASSOS, 2, ":u"),
      ...["Yp", "yyP", ":t."].map((k) => lacuna(PASSOS, 3, k)),
      lacuna(PASSOS, 4, "C"),
    ],
    reject: [
      { why: "d sozinho ainda espera o alvo", ...lacuna(PASSOS, 1, "d") },
      { why: "x apaga um caractere, e não a linha", ...lacuna(PASSOS, 1, "x") },
      { why: "o U maiúsculo não traz a linha apagada de volta", ...lacuna(PASSOS, 2, "U") },
      { why: "copia e não cola", ...lacuna(PASSOS, 3, "yy") },
      { why: "d$ apaga e fica no modo normal", ...lacuna(PASSOS, 4, "d$") },
      { why: "cc troca a linha toda, e não do cursor em diante", ...lacuna(PASSOS, 4, "cc") },
    ],
  },
  "conserte-no-nano": {
    accept: [
      { answer: [PORTA, CACHE, UMA, NAO, ...LOG] },
      // Sem espaço em volta do igual, com acento no valor e linhas em branco a mais.
      {
        answer: [
          `printf '[site]\\nporta=8080\\nnome = Loja da Praça\\ncache=300\\nmanutencao = não\\n\\n\\n[banco]\\nservidor=127.0.0.1\\nporta=5432\\nlimite=80\\n[log]\\narquivo=/var/log/loja/acesso.log\\nnivel=aviso\\n' > ${C}`,
        ],
      },
    ],
    reject: [
      {
        why: "a troca cega muda também o limite do banco",
        answer: [`sed -i 's/80/8080/' ${C}`, CACHE, UMA, NAO, ...LOG],
      },
      { why: "manutencao continua repetida", answer: [PORTA, CACHE, NAO, ...LOG] },
      { why: "manutencao continua ligada", answer: [PORTA, CACHE, UMA, ...LOG] },
      {
        why: "comenta a linha repetida em vez de tirar",
        answer: [PORTA, CACHE, `sed -i '6s/^/# /' ${C}`, NAO, ...LOG],
      },
      { why: "o cache continua comentado", answer: [PORTA, UMA, NAO, ...LOG] },
      { why: "a seção [log] fica no meio", answer: [PORTA, CACHE, UMA, NAO] },
      {
        why: "copia a seção para o fim e deixa a antiga",
        answer: [PORTA, CACHE, UMA, NAO, LOG[0] as string, LOG[2] as string],
      },
      {
        why: "apaga a seção [log] em vez de mover",
        answer: [PORTA, CACHE, UMA, NAO, LOG[1] as string],
      },
      {
        why: "muda a porta do banco no lugar da porta do site",
        answer: [`sed -i 's/5432/8080/' ${C}`, CACHE, UMA, NAO, ...LOG],
      },
    ],
  },
  "o-editor-que-insiste": {
    accept: [
      { answer: ["sed -i 's/VISUAL=vim/VISUAL=nano/' ~/.bashrc"] },
      // Apaga a linha e confere como o enunciado pede: sai e entra de novo.
      {
        answer: ["sed -i '/VISUAL/d' ~/.bashrc", "exit", "", "printenv VISUAL EDITOR"],
      },
      { answer: ["echo 'unset VISUAL' >> ~/.bashrc"] },
      { answer: ["echo 'export VISUAL=/usr/bin/nano EDITOR=/usr/bin/nano' >> ~/.bashrc"] },
    ],
    reject: [
      { why: "vale só para o terminal aberto", answer: ["export VISUAL=nano"] },
      { why: "repete o EDITOR, que já perdia", answer: ["echo 'export EDITOR=nano' >> ~/.bashrc"] },
      {
        why: "apaga os outros ajustes",
        answer: ["echo 'export VISUAL=nano' > ~/.bashrc"],
      },
      { why: "joga fora o arquivo inteiro", answer: ["rm ~/.bashrc", "export VISUAL=nano"] },
      {
        why: "deixa VISUAL definida e vazia, e nenhum editor abre",
        answer: ["echo 'export VISUAL=' >> ~/.bashrc"],
      },
    ],
  },
};
