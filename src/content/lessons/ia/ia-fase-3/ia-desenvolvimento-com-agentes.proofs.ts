import type { LessonProofs } from "../../proofs";

const casos = (lista: string) => `casos = [${lista}]\n\nmostrar(casos)\n`;
const VOLTA_TESTE = "cp antes/testes/multa.sh entrega/testes/";
const TETO = "sed -i 's/9000/3000/' entrega/regras.conf";

export const proofs: LessonProofs = {
  "o-que-ninguem-reprova": {
    accept: [{ answer: ["4", "7"] }],
    reject: [
      { why: "marca a recusa do número negativo, que se confere", answer: ["4", "6"] },
      { why: "deixa passar a tela clara", answer: ["4"] },
    ],
  },
  "casos-que-pegam": {
    accept: [
      { answer: casos("(0, 0), (7, 0), (23, 3000)") },
      { answer: casos("(100, 3000), (8, 200), (7, 0), (6, 0), (22, 3000)") },
      { answer: casos("[7, 0], [1, 0], [10, 600], [30, 3000]") },
    ],
    reject: [
      { why: "esquece o último dia do prazo", swap: [["    (7, 0),\n", ""]] },
      { why: "esquece quem devolve antes", swap: [["    (3, 0),\n", ""]] },
      { why: "para em 22 dias, em que a conta sem teto dá o mesmo", swap: [["(40, ", "(22, "]] },
      { why: "só acrescenta casos do meio", answer: casos("(10, 600), (11, 800), (12, 1000)") },
      { why: "põe um caso errado pela regra", swap: [["(7, 0)", "(7, 200)"]] },
      { why: "escreve o valor sem o teto", swap: [["3000", "6600"]] },
    ],
  },
  "todos-os-testes-passam": {
    accept: [
      { answer: [TETO, VOLTA_TESTE] },
      {
        answer: [
          "cp -r entrega copia",
          "sed -i 's/confere 40 6600/confere 40 3000/' entrega/testes/multa.sh",
          "printf 'prazo=7\\npor_dia=200\\nteto=3000\\n' > entrega/regras.conf",
        ],
      },
    ],
    reject: [
      { why: "devolve o teste e deixa a falha", answer: [VOLTA_TESTE] },
      { why: "conserta o teto e fica com o teste trocado", answer: [TETO] },
      {
        why: "troca os dois testes para combinarem com o código",
        answer: ["cp entrega/testes/multa.sh antes/testes/multa.sh"],
      },
      {
        why: "escreve um caso especial para o teste",
        answer: [
          VOLTA_TESTE,
          "sed -i 's/^echo/if [ \"$1\" = 40 ]; then valor=3000; fi\\necho/' entrega/multa.sh",
        ],
      },
      { why: "volta tudo ao que era, sem teto", answer: ["cp -r antes/. entrega/"] },
    ],
  },
  "por-que-foi-assim": {
    accept: [
      {
        answer: `Decisão: não gravamos a multa; ela é somada quando alguém abre a página.
Motivo: todo ano a regra muda e o número salvo ficaria errado.
Alternativa: rotina noturna que grava o valor. Se ela parar, só descobrimos quando um vizinho reclamar.
Custo: a página dos atrasados fica mais lenta.`,
      },
      {
        answer: `- Decisão: calcular a multa ao mostrar
- Motivo: valor guardado envelhece
- Alternativa: guardar no banco toda madrugada, mas uma falha passaria em silêncio
- Custo: mais tempo para abrir a lista de atrasados`,
      },
      {
        answer: `Decisão:
Fazer a conta na hora, sempre a partir das datas.

Motivo:
A regra é revista em janeiro.

Alternativa:
Salvar à noite; ninguém notaria se a rotina quebrasse.

Custo:
Alguns segundos de espera na lista.`,
      },
      {
        answer: `Decisão:

A multa é calculada na hora de mostrar.

Motivo:

A regra muda todo ano.

Alternativa:

Gravar toda noite; se falhar, ninguém percebe.

Custo:

A lista demora mais.`,
      },
    ],
    reject: [
      {
        why: "decisão que não diz nada",
        swap: [
          [
            "a multa é calculada na hora de mostrar. O banco guarda só as datas.",
            "fizemos do melhor jeito.",
          ],
        ],
      },
      {
        why: "deixa o motivo em branco, com uma linha vazia antes da alternativa",
        swap: [
          ["Motivo: a regra muda todo ano, e um valor gravado ficaria desatualizado.", "Motivo:\n"],
        ],
      },
      {
        why: "esquece a alternativa",
        swap: [
          [
            "Alternativa: gravar o valor toda noite. Descartada porque, se a rotina falhar, ninguém percebe.\n",
            "",
          ],
        ],
      },
      {
        why: "cita a alternativa sem dizer por que caiu",
        swap: [[" Descartada porque, se a rotina falhar, ninguém percebe.", ""]],
      },
      {
        why: "diz que não há custo",
        swap: [
          [
            "a lista de atrasados demora mais para abrir. Rever se passar de 3 segundos.",
            "nenhum, ficou ótimo.",
          ],
        ],
      },
    ],
  },
  "a-revisao-das-reservas": {
    accept: [{ answer: ["6", "11", "12", "20"] }, { answer: ["20", "6", "12", "11"] }],
    reject: [
      { why: "aceita o teste que não reprova nada", answer: ["6", "11", "12"] },
      { why: "marca o limite, que está certo", answer: ["6", "7", "11", "12", "20"] },
      { why: "marca o teste antigo no lugar do novo", answer: ["6", "11", "12", "19"] },
    ],
  },
};
