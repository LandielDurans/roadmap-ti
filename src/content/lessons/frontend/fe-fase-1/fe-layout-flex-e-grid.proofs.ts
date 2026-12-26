import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "barra-do-topo": {
    accept: [
      // Grid com uma coluna elástica entre os três primeiros e o último.
      {
        swap: [
          [
            "  display: flex;\n",
            "  display: grid;\n  grid-template-columns: auto auto auto 1fr;\n",
          ],
          ["  margin-inline-start: auto;", "  justify-self: end;"],
        ],
      },
      { swap: [["margin-inline-start: auto", "margin-left: auto"]] },
    ],
    reject: [
      {
        why: "os links se espalham em vez de só o último ir para o fim",
        swap: [
          ["  gap: 16px;\n", "  justify-content: space-between;\n"],
          ["  margin-inline-start: auto;", ""],
        ],
      },
      { why: "os textos ficam desalinhados na vertical", swap: [["  align-items: center;\n", ""]] },
      { why: "o espaço entre os links não é o pedido", swap: [["gap: 16px", "gap: 24px"]] },
    ],
  },
  "item-que-nao-encolhe": {
    accept: [
      { swap: [["  min-width: 0;\n", "  overflow: hidden;\n"]] },
      // `margin` na hora no lugar de crescer o texto, e grade no lugar da fila.
      {
        swap: [
          [
            "  display: flex;\n  align-items: center;",
            "  display: grid;\n  align-items: center;\n  grid-template-columns: 48px minmax(0, 1fr) auto;",
          ],
        ],
      },
    ],
    reject: [
      { why: "a página continua rolando para o lado", swap: [["  min-width: 0;\n", ""]] },
      {
        why: "a hora não encosta no fim da linha",
        swap: [["  flex: 1;\n  min-width: 0;", "  min-width: 0;"]],
      },
      {
        why: "a foto encolhe",
        swap: [["  flex: none;\n  width: 48px;", "  flex: 0 1 12px;\n  min-width: 0;"]],
      },
      {
        why: "a hora é cortada",
        swap: [[".texto {", ".hora {\n  width: 20px;\n  overflow: hidden;\n}\n.texto {"]],
      },
    ],
  },
  "grade-que-se-ajusta": {
    accept: [
      {
        swap: [
          ["auto-fit, minmax(min(100%, 16rem), 1fr)", "auto-fill, minmax(min(16rem, 100%), 1fr)"],
        ],
      },
    ],
    reject: [
      { why: "não cabe em 240 px", swap: [["min(100%, 16rem)", "16rem"]] },
      { why: "as colunas não têm 16 px entre elas", swap: [["gap: 16px", "gap: 24px"]] },
      {
        why: "as colunas não ocupam a largura toda",
        swap: [["min(100%, 16rem), 1fr", "min(100%, 16rem), 17rem"]],
      },
      {
        why: "quantidade fixa de colunas",
        swap: [["repeat(auto-fit, minmax(min(100%, 16rem), 1fr))", "repeat(4, 1fr)"]],
      },
    ],
  },
  vitrine: {
    accept: [{ swap: [["flex: 999 1 60%", "flex: 99 1 50%"]] }],
    reject: [
      {
        why: "sem subgrid, os botões ficam em alturas diferentes",
        swap: [["  grid-template-rows: subgrid;\n", ""]],
      },
      { why: "no celular os filtros continuam ao lado", swap: [["  flex-wrap: wrap;\n", ""]] },
      { why: "a coluna passa da tela em 320 px", swap: [["min(100%, 14rem)", "20rem"]] },
      {
        why: "os filtros ocupam metade da tela larga",
        swap: [["flex: 999 1 60%", "flex: 1 1 60%"]],
      },
    ],
  },
};
