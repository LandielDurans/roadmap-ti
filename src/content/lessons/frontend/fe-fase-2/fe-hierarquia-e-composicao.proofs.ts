import type { LessonProofs } from "../../proofs";

const ORDEM_ANTIGA = `<main>
  <h1>Balsa do Canal</h1>
  <section class="bloco">
    <h2>História da travessia</h2>
    <p>A primeira balsa cruzou o canal levando sal e gado.</p>
  </section>
  <section class="bloco agora" style="order: -1">
    <h2>Próxima saída</h2>
    <p class="hora">14h40</p>
    <p class="vagas">12 lugares para carro</p>
    <p class="portao">Embarque pelo portão 2</p>
  </section>
  <section class="bloco">
    <h2>Outras saídas</h2>
    <ol><li>16h00</li><li>17h20</li><li>18h40</li></ol>
  </section>
  <section class="bloco">
    <h2>Pagamento</h2>
    <p>Cartão ou dinheiro, na cabine.</p>
  </section>
</main>
`;

export const proofs: LessonProofs = {
  "saidas-a-mais": {
    accept: [{ answer: "7" }, { answer: "7,0" }],
    reject: [
      { why: "arredondou 17,5 para cima", answer: "8" },
      { why: "esqueceu o cabeçalho", answer: "9" },
    ],
  },
  "cinco-segundos": {
    accept: [{ answer: ["6", "2", "4"] }],
    reject: [
      { why: "a Dora viu a hora primeiro", answer: ["2", "4", "5", "6"] },
      { why: "faltou a história", answer: ["2", "4"] },
    ],
  },
  "rebaixe-o-resto": {
    accept: [
      // O menor caminho: apagar tudo e deixar só o que o link pede.
      {
        swap: [
          [
            ".faixa {\n  font-size: 1rem;\n}\n.rotulo {\n  font-size: 1rem;\n  color: #475569;\n}\n.detalhe {\n  font-size: 1rem;\n}\n",
            "",
          ],
        ],
      },
      // Pixels, peso 500, borda de baixo no lugar do sublinhado e respiro mantido.
      {
        swap: [
          [".faixa {\n  font-size: 1rem;", ".faixa {\n  padding: 0.75rem 0;\n  font-size: 14px;"],
          [".rotulo {\n  font-size: 1rem;", ".rotulo {\n  font-size: 18px;\n  font-weight: 500;"],
          [
            "  text-decoration: underline;",
            "  text-decoration: none;\n  border-bottom: 1px solid currentcolor;",
          ],
        ],
      },
      // Fundo e borda anulados em vez de apagados.
      {
        swap: [
          [
            ".faixa {\n  font-size: 1rem;",
            ".faixa {\n  border: 3px solid transparent;\n  background: transparent;\n  font-size: 1.1rem;",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "aumentou a hora em vez de rebaixar os vizinhos",
        swap: [["  font-size: 1.75rem;\n", "  font-size: 4rem;\n"]],
      },
      {
        why: "a faixa continua grande",
        swap: [[".faixa {\n  font-size: 1rem;", ".faixa {\n  font-size: 1.25rem;"]],
      },
      {
        why: "o rótulo ficou pequeno demais",
        swap: [[".rotulo {\n  font-size: 1rem;", ".rotulo {\n  font-size: 0.8125rem;"]],
      },
      {
        why: "o detalhe continua em negrito",
        swap: [[".detalhe {\n", ".detalhe {\n  font-weight: 600;\n"]],
      },
      {
        why: "a faixa manteve o fundo amarelo",
        swap: [[".faixa {\n", ".faixa {\n  background: #ffff00;\n"]],
      },
      {
        why: "a faixa ficou com borda em cima e embaixo",
        swap: [[".faixa {\n", ".faixa {\n  border-block: 3px solid;\n"]],
      },
      {
        why: "a seção ficou com uma barra vermelha do lado",
        swap: [[".faixa {\n", ".saida {\n  border-left: 12px solid #b91c1c;\n}\n.faixa {\n"]],
      },
      {
        why: "a seção ganhou borda preta",
        swap: [[".faixa {\n", ".saida {\n  border: 1px solid black;\n}\n.faixa {\n"]],
      },
      {
        why: "a seção manteve a sombra",
        swap: [[".faixa {\n", ".saida {\n  box-shadow: 0 4px 16px #0f172a;\n}\n.faixa {\n"]],
      },
      {
        why: "a ação não parece mais um link",
        swap: [["  text-decoration: underline;", "  text-decoration: none;"]],
      },
      { why: "a faixa foi escondida", swap: [[".faixa {\n", ".faixa {\n  display: none;\n"]] },
      {
        why: "rebaixou até ninguém ler",
        swap: [["  color: #475569;", "  color: #94a3b8;"]],
      },
    ],
  },
  "grupos-sem-caixa": {
    accept: [
      // Sem grade: só margens.
      {
        swap: [
          ["main {\n  display: grid;\n  gap: 48px;\n}\n", ""],
          ["  font-size: 1.5rem;\n", "  margin-bottom: 24px;\n  font-size: 1.5rem;\n"],
          [
            ".grupo {\n  display: grid;\n  gap: 4px;\n}\n",
            ".grupo {\n  margin-bottom: 32px;\n}\n.grupo > * + * {\n  margin-top: 8px;\n}\n",
          ],
        ],
      },
      // Espaço feito com `padding`, em rem.
      {
        swap: [
          ["  gap: 48px;\n", "  gap: 0;\n"],
          [
            ".grupo {\n  display: grid;\n  gap: 4px;\n}\n",
            ".grupo {\n  padding: 1rem 0;\n}\n.grupo p {\n  padding-top: 0.5rem;\n}\n",
          ],
        ],
      },
      // Rótulo mais perto da primeira linha do que as linhas entre si: 4 e 8.
      { swap: [["  gap: 4px;\n}\n", "  gap: 8px;\n}\nh2 {\n  margin-bottom: -4px;\n}\n"]] },
    ],
    reject: [
      {
        why: "os grupos continuam em caixas",
        swap: [["  gap: 4px;\n", "  gap: 4px;\n  border: 1px solid #000000;\n"]],
      },
      {
        why: "trocou a borda por um fundo",
        swap: [["  gap: 4px;\n", "  gap: 4px;\n  background: #ffffff;\n"]],
      },
      { why: "dentro do grupo há 12 px", swap: [["  gap: 4px;\n", "  gap: 12px;\n"]] },
      { why: "dentro do grupo não há espaço", swap: [["  gap: 4px;\n", "  gap: 0;\n"]] },
      { why: "entre os grupos há só 24 px", swap: [["  gap: 48px;\n", "  gap: 24px;\n"]] },
      { why: "entre os grupos há 80 px", swap: [["  gap: 48px;\n", "  gap: 80px;\n"]] },
      { why: "40 px não está na escala", swap: [["  gap: 48px;\n", "  gap: 40px;\n"]] },
      {
        why: "o título da ficha ficou com 50 px",
        swap: [["  font-size: 1.5rem;\n", "  margin-bottom: 2px;\n  font-size: 1.5rem;\n"]],
      },
    ],
  },
  "uma-quebra-so": {
    accept: [
      // Grade de duas colunas, e o acento também em cor.
      {
        swap: [
          [
            "  display: flex;\n  flex-wrap: wrap;\n  align-items: baseline;",
            "  display: grid;\n  grid-template-columns: 9rem minmax(0, 1fr);\n  align-items: center;",
          ],
          [
            ".hora {\n  flex: 0 0 8rem;\n}\n.proxima .hora {\n",
            ".proxima .hora {\n  color: #1d4ed8;\n",
          ],
        ],
      },
      // Uma coluna só: os lugares embaixo da hora.
      {
        swap: [
          ["  display: flex;\n  flex-wrap: wrap;\n", "  display: grid;\n"],
          ["  font-size: 2rem;", "  font-size: 1.5rem;"],
        ],
      },
      // Um fio entre as linhas: a última não tem, e a altura muda 1 px.
      {
        swap: [
          [
            ".proxima .hora {",
            ".saida:not(:last-child) {\n  border-bottom: 1px solid #64748b;\n}\n.proxima .hora {",
          ],
        ],
      },
      // O tamanho na linha inteira, devolvido nos lugares.
      {
        swap: [
          [
            ".proxima .hora {\n  font-size: 2rem;\n",
            ".proxima {\n  font-size: 2rem;\n}\n.proxima .lugares {\n  font-size: 1rem;\n}\n.proxima .hora {\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "uma das saídas comuns ficou vermelha",
        swap: [
          [".proxima .hora {", ".saida:nth-child(2) {\n  color: #b91c1c;\n}\n.proxima .hora {"],
        ],
      },
      {
        why: "uma das saídas comuns ficou mais alta",
        swap: [
          [".proxima .hora {", ".saida:nth-child(4) {\n  padding: 1rem 0;\n}\n.proxima .hora {"],
        ],
      },
      {
        why: "a linha da próxima ganhou fundo, e os lugares gritam junto",
        swap: [
          [
            ".proxima .hora {",
            ".proxima {\n  background: #facc15;\n}\n.proxima .lugares {\n  font-size: 2rem;\n  color: #b91c1c;\n  text-decoration: underline;\n}\n.proxima .hora {",
          ],
        ],
      },
      {
        why: "só o fundo da próxima mudou",
        swap: [[".proxima .hora {", ".proxima {\n  background: #facc15;\n}\n.proxima .hora {"]],
      },
      {
        why: "os lugares da próxima estão em negrito",
        swap: [
          [".proxima .hora {", ".proxima .lugares {\n  font-weight: 700;\n}\n.proxima .hora {"],
        ],
      },
      {
        why: "os lugares perderam o contraste",
        swap: [[".proxima .hora {", ".lugares {\n  color: #8390a2;\n}\n.proxima .hora {"]],
      },
      { why: "não há quebra nenhuma", swap: [["  font-size: 2rem;\n", ""]] },
      {
        why: "a quebra é tímida",
        swap: [["  font-size: 2rem;\n", "  font-size: 1.25rem;\n"]],
      },
      {
        why: "os lugares foram para a direita e cada um começa num ponto",
        swap: [["  flex-wrap: wrap;\n", "  justify-content: space-between;\n"]],
      },
      {
        why: "o título continua no centro",
        swap: [[".proxima .hora {", "h1 {\n  text-align: center;\n}\n.proxima .hora {"]],
      },
      {
        why: "em 320 px a segunda coluna sai da tela",
        swap: [
          ["  flex-wrap: wrap;\n", ""],
          ["flex: 0 0 8rem", "flex: 0 0 18rem"],
        ],
      },
      {
        why: "as saídas comuns foram escondidas",
        swap: [[".proxima .hora {", ".saida:not(.proxima) {\n  opacity: 0;\n}\n.proxima .hora {"]],
      },
      {
        why: "um contorno em volta da próxima é a segunda quebra",
        swap: [[".proxima .hora {", ".proxima {\n  outline: 4px solid;\n}\n.proxima .hora {"]],
      },
      {
        why: "uma barra ao lado da próxima é a segunda quebra",
        swap: [[".proxima .hora {", ".proxima {\n  border-left: 8px solid;\n}\n.proxima .hora {"]],
      },
      {
        why: "os lugares da próxima estão em maiúsculas",
        swap: [
          [
            ".proxima .hora {",
            ".proxima .lugares {\n  text-transform: uppercase;\n}\n.proxima .hora {",
          ],
        ],
      },
    ],
  },
  "a-tela-da-balsa": {
    accept: [
      // Margens no lugar de grade, outra ordem para os blocos do fim e fio de um lado só.
      {
        swap: [
          ["main {\n  display: grid;\n  gap: 48px;\n", "main {\n"],
          ["h1 {\n  font-size: 1rem;", "h1 {\n  margin-bottom: 32px;\n  font-size: 1rem;"],
          [
            ".bloco {\n  display: grid;\n  gap: 8px;\n}",
            ".bloco {\n  margin-bottom: 40px;\n}\n.bloco > * + * {\n  margin-top: 0.75rem;\n}\n.agora {\n  border-top: 2px solid #0f172a;\n}",
          ],
        ],
      },
      // Menos tamanhos: tudo em 16 px, menos a hora e os lugares.
      {
        swap: [
          ["  font-size: min(4rem, 20vw);", "  font-size: 3rem;\n  letter-spacing: -0.02em;"],
          ["  font-size: 1.375rem;", "  font-size: 1.25rem;"],
        ],
      },
    ],
    reject: [
      {
        why: "a próxima saída continua embaixo da história no HTML, e só `order` a sobe",
        answer: {
          html: ORDEM_ANTIGA,
        },
      },
      {
        why: "a hora não tem o dobro do segundo maior",
        swap: [["  font-size: min(4rem, 20vw);", "  font-size: 2.5rem;"]],
      },
      {
        why: "os lugares empatam com o resto",
        swap: [["  font-size: 1.375rem;", "  font-size: 1.125rem;"]],
      },
      {
        why: "são cinco tamanhos",
        swap: [
          ["h1 {\n  font-size: 1rem;", "h1 {\n  font-size: 1.05rem;"],
          ["  gap: 4px;\n", "  gap: 4px;\n  font-size: 0.9375rem;\n"],
          [".bloco {\n", ".portao {\n  font-size: 0.9rem;\n}\n.bloco {\n"],
        ],
      },
      {
        why: "o texto do portão tem 13 px",
        swap: [[".bloco {\n", ".portao {\n  font-size: 0.8125rem;\n}\n.bloco {\n"]],
      },
      { why: "os títulos perderam o contraste", swap: [["#475569", "#94a3b8"]] },
      {
        why: "os cartões continuam, sem a borda",
        swap: [[".bloco {\n", ".bloco {\n  background: #ffffff;\n"]],
      },
      {
        why: "os cartões continuam, só com a sombra",
        swap: [[".bloco {\n", ".bloco {\n  box-shadow: 0 1px 4px #0f172a;\n"]],
      },
      { why: "os blocos ficaram colados", swap: [["  gap: 48px;", "  gap: 16px;"]] },
      { why: "dentro do bloco há 24 px", swap: [["  gap: 8px;", "  gap: 24px;"]] },
      {
        why: "cada texto começa num lugar",
        swap: [[".bloco {\n", ".bloco {\n  justify-items: center;\n"]],
      },
      {
        why: "com letra maior a hora sai da tela",
        swap: [["  font-size: min(4rem, 20vw);", "  font-size: 6rem;"]],
      },
    ],
  },
};
