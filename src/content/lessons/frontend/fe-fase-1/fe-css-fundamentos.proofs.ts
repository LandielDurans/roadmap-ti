import type { LessonProofs } from "../../proofs";

const TOPO = "  top: 0;\n  z-index: 1;\n";
const ISOLA = "  isolation: isolate;\n";
const SELO = "  z-index: 1;\n  padding: 0.25rem 0.75rem;";
const LARGURA = "  max-width: 340px;\n";

export const proofs: LessonProofs = {
  "ficha-que-acompanha": {
    accept: [
      {
        swap: [
          ["font-size: 2rem;", "font-size: calc(1rem * 2);"],
          ["padding: 0.3em 0.9em;", "padding-block: 0.25em; padding-inline: 1em;"],
          ["max-width: 55ch;", "width: min(100%, 52ch);"],
        ],
      },
      {
        swap: [
          ["font-size: 2rem;", "font-size: 200%;"],
          ["max-width: 55ch;", "max-width: 30rem;"],
        ],
      },
      { swap: [["max-width: 55ch;", "max-width: 42ch;"]] },
    ],
    reject: [
      { why: "nome em px não ouve a pessoa", swap: [["font-size: 2rem;", "font-size: 32px;"]] },
      {
        why: "nome pela largura da janela",
        swap: [["font-size: 2rem;", "font-size: 2.5vw;"]],
      },
      {
        why: "respiro do selo em `rem`",
        swap: [["padding: 0.3em 0.9em;", "padding: 0.3rem 0.9rem;"]],
      },
      { why: "respiro do selo em px", swap: [["padding: 0.3em 0.9em;", "padding: 4px 12px;"]] },
      {
        why: "só os lados do selo acompanham a letra",
        swap: [["padding: 0.3em 0.9em;", "padding: 4px 0.9em;"]],
      },
      { why: "o selo perdeu o respiro", swap: [["padding: 0.3em 0.9em;", "padding: 0;"]] },
      {
        why: "`70ch` dá mais de 70 caracteres",
        swap: [["max-width: 55ch;", "max-width: 70ch;"]],
      },
      { why: "linha curta demais", swap: [["max-width: 55ch;", "max-width: 25ch;"]] },
      {
        why: "largura fixa vaza em tela estreita",
        swap: [["max-width: 55ch;", "width: 55ch;"]],
      },
    ],
  },
  "menu-por-baixo": {
    accept: [
      {
        swap: [
          [SELO, "  padding: 0.25rem 0.75rem;"],
          [ISOLA, ""],
        ],
      },
      {
        swap: [
          [ISOLA, ""],
          [
            "  position: relative;\n  padding: 0.5rem;",
            "  position: relative;\n  isolation: isolate;\n  padding: 0.5rem;",
          ],
        ],
      },
      { swap: [[ISOLA, "  position: relative;\n  z-index: 0;\n"]] },
    ],
    reject: [
      { why: "topo e selo em 1, sem isolar a vitrine", swap: [[ISOLA, ""]] },
      { why: "só isolou a vitrine", swap: [[TOPO, "  top: 0;\n"]] },
      {
        why: "vitrine negativa vai para trás do `body` e perde o clique",
        swap: [
          [TOPO, "  top: 0;\n"],
          [ISOLA, "  position: relative;\n  z-index: -1;\n"],
        ],
      },
      { why: "corrida: topo em 10", swap: [[TOPO, "  top: 0;\n  z-index: 10;\n"]] },
      { why: "o selo ficou em 5", swap: [[SELO, SELO.replace("1;", "5;")]] },
      { why: "o selo foi para trás da foto", swap: [[SELO, SELO.replace("1;", "-1;")]] },
      {
        why: "escondeu o menu",
        swap: [["  position: absolute;\n  top: 100%;", "  display: none;\n  top: 100%;"]],
      },
    ],
  },
  "cartao-do-cafe": {
    accept: [
      {
        swap: [
          [":where(#loja) a {\n  color: #9a3412;\n}\n", "a { color: #9a3412; }\n"],
          ["  padding: 24px 20px;", "  display: flow-root;\n  padding: 0 20px 24px;"],
          ["  margin: 0 0 8px;", "  margin: 24px 0 8px;"],
          ["font-size: 1.75rem", "font-size: 1.75em"],
          [LARGURA, "  width: min(340px, 100%);\n"],
          [
            "  display: block;\n  padding: 12px;",
            "  display: block;\n  min-height: 48px;\n  padding: 12px;",
          ],
        ],
      },
      {
        swap: [
          [":where(#loja) a", "#loja a"],
          ["\n.botao {", "\n#loja .botao {"],
          ["overflow-wrap: anywhere", "overflow-wrap: break-word"],
          [LARGURA, "  max-width: 340px;\n  min-height: 440px;\n"],
        ],
      },
      {
        swap: [
          ["  position: relative;\n  background: #ea580c;", "  background: #ea580c;"],
          [LARGURA, "  position: relative;\n  max-width: 340px;\n"],
        ],
      },
    ],
    reject: [
      {
        why: "resolveu com `!important`",
        swap: [
          [":where(#loja) a", "#loja a"],
          ["  color: #fff;", "  color: #fff !important;"],
        ],
      },
      { why: "o botão continua marrom sobre marrom", swap: [[":where(#loja) a", "#loja a"]] },
      {
        why: "o texto do selo some no fundo",
        swap: [["  background: #fde68a;", "  color: #fde68a;\n  background: #fde68a;"]],
      },
      {
        why: "o selo mede a partir da página",
        swap: [["  position: relative;\n", ""]],
      },
      {
        why: "a margem do nome escapa e abre a faixa",
        swap: [
          ["  padding: 24px 20px;", "  padding: 0 20px 24px;"],
          ["  margin: 0 0 8px;", "  margin: 24px 0 8px;"],
        ],
      },
      { why: "o nome colou na foto", swap: [["  padding: 24px 20px;", "  padding: 0 20px 24px;"]] },
      {
        why: "a borda soma por fora dos 340",
        swap: [["box-sizing: border-box", "box-sizing: content-box"]],
      },
      { why: "largura fixa vaza em 320 px", swap: [[LARGURA, "  width: 340px;\n"]] },
      { why: "cartão menor que o pedido", swap: [[LARGURA, "  max-width: 300px;\n"]] },
      { why: "nome em px", swap: [["font-size: 1.75rem", "font-size: 28px"]] },
      { why: "o nome mudou de tamanho", swap: [["font-size: 1.75rem", "font-size: 1.25rem"]] },
      { why: "altura do cartão presa", swap: [[LARGURA, `${LARGURA}  height: 440px;\n`]] },
      {
        why: "altura do botão presa",
        swap: [
          [
            "  display: block;\n  padding: 12px;",
            "  display: block;\n  height: 48px;\n  padding: 12px;",
          ],
        ],
      },
      { why: "palavra comprida não quebra", swap: [["  overflow-wrap: anywhere;\n", ""]] },
    ],
  },
};
