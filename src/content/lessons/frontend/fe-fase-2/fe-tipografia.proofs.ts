import type { LessonProofs, ProofAnswer } from "../../proofs";

const TEXTO =
  "A <strong>casa amarela</strong> ficou fechada três verões. Ninguém sabia de quem era, e por isso cada vizinho inventou um dono: um capitão, uma viúva, <em>um dentista que não gostava de música</em>.";

/** A coluna de números com outros valores. */
const coluna = (...itens: readonly string[]): ProofAnswer => ({
  swap: [
    [
      "    <li>1.111</li>\n    <li>8.888</li>\n    <li>407</li>\n    <li>23</li>\n",
      itens.map((x) => `    <li>${x}</li>\n`).join(""),
    ],
  ],
});

export const proofs: LessonProofs = {
  "folha-de-prova": {
    accept: [
      // Outro texto, `b` e `i`, sinais em outra ordem e sem espaço, números a mais.
      {
        answer: {
          html: `<main class="prova">
  <h1>Feira de troca</h1>
  <p class="texto">Todo sábado a praça vira feira. A dona Conceição traz livros, o seu Müller traz <b>discos</b>, e as crianças trocam figurinhas até a hora do almoço, quando <i>o sino da igreja</i> manda todo mundo para casa.</p>
  <p class="sinais">Il1 O0 IlI<br>ãõçéÜ</p>
  <ul class="numeros"><li>8.888</li><li>1.111</li><li>12,50</li><li>9</li><li>700</li></ul>
</main>
`,
        },
      },
      { swap: [["  --familia: Georgia, serif;", "  --familia: monospace;"]] },
      // Preço, data, hora e porcentagem também são valores de coluna.
      {
        swap: [
          [
            "    <li>407</li>\n    <li>23</li>\n",
            "    <li>R$ 45,90</li>\n    <li>12/03/2026</li>\n    <li>14h40</li>\n    <li>25%</li>\n    <li>-407</li>\n",
          ],
        ],
      },
      // O par de mesma largura pode vir com moeda, centavos ou unidade.
      coluna("R$ 1.111", "R$ 8.888", "R$ 407", "R$ 23"),
      coluna("R$ 1.111,00", "R$ 8.888,00", "R$ 407,00", "R$ 23,00"),
      coluna("1.111 kg", "8.888 kg", "407 kg", "23 kg"),
    ],
    reject: [
      {
        why: "o texto é a frase de amostra em inglês",
        swap: [
          [
            TEXTO,
            "The <strong>quick</strong> brown fox jumps over the lazy dog while the five boxing wizards jump quickly and <em>pack my box</em> with five dozen liquor jugs for all of us here.",
          ],
        ],
      },
      {
        why: "o texto é curto demais",
        swap: [[TEXTO, "A <strong>casa</strong> ficou fechada três verões, até <em>março</em>."]],
      },
      {
        why: "o texto repete a mesma palavra para dar a conta",
        swap: [[TEXTO, `<strong>não</strong> <em>é</em> ${"maçã ".repeat(26).trim()}`]],
      },
      {
        why: "não há itálico",
        swap: [["<em>um dentista que não gostava de música</em>", "um dentista"]],
      },
      { why: "não há negrito", swap: [["<strong>casa amarela</strong>", "casa amarela"]] },
      { why: "faltam os sinais que se confundem", swap: [["ã õ ç é Ü Il1 O0", "ã õ ç é Ü"]] },
      { why: "falta o trema", swap: [["ã õ ç é Ü Il1 O0", "ã õ ç é Il1 O0"]] },
      { why: "a coluna tem três números", swap: [["    <li>23</li>\n", ""]] },
      { why: "um item da coluna não tem número", swap: [["<li>23</li>", "<li>abc</li>"]] },
      { why: "falta o par de mesma largura", swap: [["<li>8.888</li>", "<li>888</li>"]] },
      {
        why: "o par tem um algarismo a mais e já não é o pedido",
        ...coluna("11.111", "18.888", "407", "23"),
      },
      { why: "o par perdeu o ponto de milhar", ...coluna("1111", "8888", "407", "23") },
    ],
  },
  "os-degraus-da-escala": {
    accept: [{ answer: ["1.50", "2.25", "3.375"] }],
    reject: [
      { why: "somou 0,5 em vez de multiplicar", answer: ["1.5", "2", "2.5"] },
      { why: "arredondou", answer: ["1.5", "2.25", "3.4"] },
    ],
  },
  "sessenta-zeros": {
    accept: [{ answer: "70" }, { answer: "70,0" }],
    reject: [
      { why: "achou que `ch` conta caracteres", answer: "60" },
      { why: "dividiu ao contrário", answer: "51,4" },
    ],
  },
  "a-pagina-das-onze": {
    accept: [
      // Limite na página inteira, em rem, com o título fora dele e as aspas por `<q>` não valem: só texto.
      {
        swap: [
          ["  max-inline-size: 50ch;\n", ""],
          [".pagina {\n", ".pagina {\n  max-width: 31rem;\n"],
        ],
      },
      // Entrelinha declarada em cada um, em `em` no próprio elemento e em porcentagem.
      {
        swap: [
          [".pagina {\n  line-height: 1.6;\n}\n", ""],
          ["  line-height: 1.15;\n", "  line-height: 120%;\n"],
          ["  font-size: 1.125rem;\n", "  font-size: 1.125rem;\n  line-height: 1.5em;\n"],
        ],
      },
      // Título equilibrado à mão, sem `balance`.
      {
        swap: [
          ["  text-wrap: balance;\n", ""],
          ["devolvia os livros", "devolvia<br> os livros"],
          ["  font-size: 2.5rem;\n", "  font-size: 2rem;\n"],
        ],
      },
      { swap: [["  text-wrap: balance;\n", "  text-wrap-style: balance;\n"]] },
    ],
    reject: [
      { why: "a linha continua longa", swap: [["50ch", "80ch"]] },
      { why: "a linha ficou curta demais", swap: [["50ch", "28ch"]] },
      { why: "não há limite nenhum", swap: [["  max-inline-size: 50ch;\n", ""]] },
      {
        why: "a entrelinha é fixa e não acompanha a letra maior",
        swap: [["  line-height: 1.6;", "  line-height: 29px;"]],
      },
      {
        why: "o título herdou o corredor do texto",
        swap: [["  line-height: 1.15;\n", ""]],
      },
      { why: "o conto ficou apertado", swap: [["  line-height: 1.6;", "  line-height: 1.3;"]] },
      { why: "o conto ficou solto demais", swap: [["  line-height: 1.6;", "  line-height: 1.8;"]] },
      { why: "o título deixa palavra sozinha", swap: [["  text-wrap: balance;\n", ""]] },
      {
        why: "o conto continua justificado",
        swap: [
          ["  max-inline-size: 50ch;\n", "  max-inline-size: 50ch;\n  text-align: justify;\n"],
        ],
      },
      {
        why: "sobrou uma aspa reta",
        swap: [["“não foi o jardineiro”", '"não foi o jardineiro"']],
      },
      {
        why: "tirou as aspas em vez de trocar",
        swap: [["“não foi o jardineiro”", "não foi o jardineiro"]],
      },
    ],
  },
  "reserva-sob-medida": {
    accept: [{ answer: ["WOFF2", "swap", "local", "102.0"] }],
    reject: [
      {
        why: "`optional` desiste da troca quando a rede demora",
        answer: ["woff2", "optional", "local", "102"],
      },
      { why: "a conta foi feita ao contrário", answer: ["woff2", "swap", "local", "98"] },
      { why: "a reserva não vem de um endereço", answer: ["woff2", "swap", "url", "102"] },
    ],
  },
  "aguente-o-espaco": {
    accept: [
      // Pisos no lugar das alturas.
      {
        swap: [
          [
            ".titulo {\n  margin: 0 0 0.5rem;",
            ".titulo {\n  min-height: 3.25rem;\n  margin: 0 0 0.5rem;",
          ],
          [".resumo {\n", ".resumo {\n  min-height: 3rem;\n"],
        ],
      },
      // A ficha em grade, com o botão na largura toda.
      {
        swap: [
          [
            "  padding: 1rem;\n  background: #ffffff;\n",
            "  display: grid;\n  gap: 0.5rem;\n  padding: 1.25rem;\n  background: #ffffff;\n",
          ],
          ["  min-height: 44px;\n", "  min-height: 48px;\n  width: 100%;\n"],
        ],
      },
    ],
    reject: [
      {
        why: "o título continua com altura fixa",
        swap: [[".titulo {\n", ".titulo {\n  height: 3.25rem;\n  overflow: hidden;\n"]],
      },
      {
        why: "o resumo passa por cima da etiqueta",
        swap: [[".resumo {\n", ".resumo {\n  height: 3rem;\n"]],
      },
      {
        why: "a etiqueta continua fora do fluxo",
        swap: [[".etiqueta {\n", ".etiqueta {\n  position: absolute;\n"]],
      },
      {
        why: "o rótulo do botão é cortado",
        swap: [
          [
            "  min-height: 44px;\n",
            "  width: 10rem;\n  height: 44px;\n  overflow: hidden;\n  white-space: nowrap;\n",
          ],
        ],
      },
      {
        why: "a etiqueta foi escondida",
        swap: [[".etiqueta {\n", ".etiqueta {\n  display: none;\n"]],
      },
      {
        why: "o ajuste da pessoa foi desligado",
        swap: [["  letter-spacing: 0.12em !important;\n", ""]],
      },
      {
        why: "o ajuste perdeu a entrelinha",
        swap: [["  line-height: 1.5 !important;\n", ""]],
      },
      {
        why: "o ajuste perdeu o espaço entre palavras",
        swap: [["  word-spacing: 0.16em !important;\n", ""]],
      },
      {
        why: "o ajuste perdeu o espaço depois do parágrafo",
        swap: [["  margin-bottom: 2em !important;\n", ""]],
      },
      {
        why: "o botão encolheu",
        swap: [["  min-height: 44px;\n  padding: 0.5rem 1rem;\n", "  padding: 0.25rem 1rem;\n"]],
      },
      {
        why: "a ficha cresceu para caber",
        swap: [["  max-width: 20rem;\n", "  max-width: 40rem;\n"]],
      },
      {
        why: "a ficha continua com altura fixa",
        swap: [["  background: #ffffff;\n}", "  height: 15rem;\n  background: #ffffff;\n}"]],
      },
    ],
  },
  "a-folha-da-biblioteca": {
    accept: [{ answer: ["34", "5", "20", "24", "27", "30"] }],
    reject: [
      {
        why: "a declaração da fonte 900 é inocente: quem pede o arquivo é o texto",
        answer: ["5", "9", "20", "24", "30", "34"],
      },
      { why: "faltou o código", answer: ["5", "20", "24", "27", "30"] },
    ],
  },
};
