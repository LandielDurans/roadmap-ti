import type { LessonProofs } from "../../proofs";

const CLAMP = "clamp(2rem, 1rem + 5vw, 4rem)";
const DICA = ".dica {\n  font-weight: 700;\n}\n";
const PARA = `@media (prefers-reduced-motion: reduce) {
  .nuvem {
    animation: none;
  }
}
`;
const ESCURO = "    color: #ccfbf1;\n    background: #042f2e;\n";
const CAIXA = `<div class="rolagem" role="region" aria-labelledby="nome-tabela" tabindex="0">`;
const GRUDA = "  position: sticky;\n  left: 0;\n";
const TITULO = "clamp(1.25rem, 0.75rem + 3cqi, 2.25rem)";
const LARGO = `    display: grid;
    grid-template-columns: 2fr 3fr;
    align-items: center;
`;
const DUAS = `    grid-template-columns: minmax(0, 1fr) 16rem;
    align-items: start;
`;

export const proofs: LessonProofs = {
  "titulo-que-desliza": {
    accept: [
      { swap: [[CLAMP, "max(2rem, min(1.2rem + 4vw, 4rem))"]] },
      { swap: [[CLAMP, "clamp(2rem, 8vw, 4rem)"]] },
      {
        swap: [
          [
            `font-size: ${CLAMP};\n}`,
            "font-size: 2rem;\n}\n@media (width >= 30rem) { h1 { font-size: 3rem; } }\n@media (width >= 60rem) { h1 { font-size: 4rem; } }",
          ],
        ],
      },
    ],
    reject: [
      { why: "tamanho fixo", swap: [[CLAMP, "4rem"]] },
      { why: "limites em px não ouvem a letra", swap: [[CLAMP, "clamp(32px, 16px + 5vw, 64px)"]] },
      {
        why: "teto longe demais do piso: o zoom não dobra o título",
        swap: [[CLAMP, "clamp(1.25rem, 5.4vw, 4rem)"]],
      },
      { why: "em 640 px ainda está no piso", swap: [[CLAMP, "clamp(2rem, 5vw, 4rem)"]] },
    ],
  },
  "cartao-que-escuta": {
    accept: [
      // Movimento só para quem não pediu para parar, e `light-dark()` no lugar da consulta de tema.
      {
        swap: [
          ["  animation: passar 5s ease-in-out infinite alternate;\n", ""],
          [
            PARA,
            "@media (prefers-reduced-motion: no-preference) {\n  .nuvem {\n    animation: passar 5s ease-in-out infinite alternate;\n  }\n}\n",
          ],
          [
            `@media (prefers-color-scheme: dark) {\n  .cartao {\n${ESCURO}  }\n}`,
            ":root { color-scheme: light dark; }\n.cartao { color: light-dark(#134e4a, #ccfbf1); background: light-dark(#f0fdfa, #042f2e); }",
          ],
        ],
      },
      {
        swap: [
          ["    animation: none;\n", "    animation-play-state: paused;\n"],
          [ESCURO, "    color: #fff;\n    background: #0f766e;\n"],
          [DICA, ""],
        ],
      },
      {
        swap: [
          [
            "    animation: none;\n",
            "    animation-duration: 0.01ms !important;\n    animation-iteration-count: 1 !important;\n",
          ],
          [ESCURO, "    color: #fff;\n    background: #475569;\n"],
        ],
      },
    ],
    reject: [
      { why: "a nuvem não para", swap: [[PARA, ""]] },
      { why: "a nuvem some", swap: [["    animation: none;\n", "    display: none;\n"]] },
      {
        why: "a nuvem para para todo mundo",
        swap: [["@media (prefers-reduced-motion: reduce) {", "@media all {"]],
      },
      {
        why: "só o fundo escureceu",
        swap: [[ESCURO, "    background: #042f2e;\n"]],
      },
      { why: "só a letra clareou", swap: [[ESCURO, "    color: #ccfbf1;\n"]] },
      {
        why: "contraste baixo no tema escuro",
        swap: [[ESCURO, "    color: #0d9488;\n    background: #134e4a;\n"]],
      },
      {
        why: "o tema escuro continua claro",
        swap: [[ESCURO, "    color: #134e4a;\n    background: #ccfbf1;\n"]],
      },
      {
        why: "o aviso só aparece com o mouse",
        swap: [[DICA, ".dica { opacity: 0; }\n.cartao:hover .dica { opacity: 1; }\n"]],
      },
      {
        why: "o aviso está lá, em letra ilegível",
        swap: [[DICA, ".dica { font-size: 1px; line-height: 12px; }\n"]],
      },
      { why: "o aviso está apagado no fundo", swap: [[DICA, ".dica { color: #ccfbf1; }\n"]] },
    ],
  },
  "tabela-que-rola-sozinha": {
    accept: [
      {
        swap: [
          [CAIXA, `<section class="rolagem" aria-label="Trilhas abertas" tabindex="0">`],
          ["</table>\n</div>", "</table>\n</section>"],
          ["overflow-x: auto", "overflow: auto"],
          ["th:first-child", "tr > :first-child"],
          ["  left: 0;", "  inset-inline-start: 0;"],
        ],
      },
    ],
    reject: [
      {
        why: "a página continua rolando para o lado",
        swap: [["  overflow-x: auto;\n", ""]],
      },
      {
        why: "a tabela foi cortada em vez de rolar",
        swap: [["overflow-x: auto", "overflow-x: hidden"]],
      },
      { why: "a caixa não recebe foco", swap: [[` tabindex="0"`, ""]] },
      { why: "a caixa não é região", swap: [[` role="region"`, ""]] },
      { why: "a região não tem nome", swap: [[` aria-labelledby="nome-tabela"`, ""]] },
      {
        why: "o nome não é o da tabela",
        swap: [[` aria-labelledby="nome-tabela"`, ` aria-label="tabela"`]],
      },
      { why: "o nome da trilha rola embora", swap: [[GRUDA, ""]] },
      {
        why: "as últimas colunas somem",
        swap: [
          [
            ".rolagem {",
            "@media (width < 30rem) { th:nth-child(5), td:nth-child(5) { display: none; } }\n.rolagem {",
          ],
        ],
      },
    ],
  },
  "um-cartao-quatro-lugares": {
    accept: [
      // Contêiner com nome, `flex` no cartão e na página, e `cqw` no título.
      {
        swap: [
          ["  container-type: inline-size;", "  container: vaga / inline-size;"],
          ["@container (width > 30rem)", "@container vaga (min-width: 30rem)"],
          [LARGO, "    display: flex;\n    align-items: center;\n"],
          ["    height: 100%;\n  }\n  .texto", "    flex: none;\n    width: 40%;\n  }\n  .texto"],
          ["3cqi", "3cqw"],
          [
            `  .pagina {\n${DUAS}  }`,
            "  .pagina { display: flex; align-items: flex-start; }\n  .conteudo { flex: 1; min-width: 0; }\n  .lateral { flex: 0 0 16rem; }",
          ],
        ],
      },
      { swap: [[TITULO, "clamp(1.25rem, 1.1rem + 1.2cqi, 2.25rem)"]] },
      { swap: [[TITULO, "clamp(1.25rem, 5cqi, 2.25rem)"]] },
    ],
    reject: [
      {
        why: "a forma do cartão segue a janela",
        swap: [["@container (width > 30rem)", "@media (width > 48rem)"]],
      },
      { why: "muda cedo demais, em 20rem", swap: [["(width > 30rem)", "(width > 20rem)"]] },
      { why: "muda tarde demais, em 32rem", swap: [["(width > 30rem)", "(width > 32rem)"]] },
      {
        why: "o cartão é o próprio contêiner",
        swap: [[".vaga {\n  container-type", ".trilha {\n  container-type"]],
      },
      {
        why: "a foto foi para a direita",
        swap: [["    height: 100%;\n", "    height: 100%;\n    order: 1;\n"]],
      },
      { why: "o título segue a janela", swap: [["3cqi", "3vw"]] },
      { why: "o título não muda", swap: [[TITULO, "1.5rem"]] },
      {
        why: "o título muda em degrau, sem deslizar",
        swap: [
          [TITULO, "1.25rem"],
          [
            "  .texto {\n    padding: 2rem;",
            "  .trilha h2 {\n    font-size: 2rem;\n  }\n  .texto {\n    padding: 2rem;",
          ],
        ],
      },
      { why: "o título passa do teto", swap: [[TITULO, "clamp(1.25rem, 0.75rem + 5cqi, 4rem)"]] },
      {
        why: "o título fica abaixo do piso",
        swap: [[TITULO, "clamp(1rem, 0.25rem + 4cqi, 2.25rem)"]],
      },
      {
        why: "o título ignora a letra da pessoa",
        swap: [[TITULO, "clamp(20px, 12px + 3cqi, 36px)"]],
      },
      {
        why: "a lateral vai para o lado antes de 60rem",
        swap: [["@media (width >= 60rem)", "@media (width >= 58rem)"]],
      },
      {
        why: "a lateral só vai para o lado em 62rem",
        swap: [["@media (width >= 60rem)", "@media (width >= 62rem)"]],
      },
      {
        why: "a lateral tem outra largura",
        swap: [["minmax(0, 1fr) 16rem", "minmax(0, 1fr) 20rem"]],
      },
      { why: "a lateral foi para a esquerda", swap: [[DUAS, `${DUAS}    direction: rtl;\n`]] },
      {
        why: "a foto some no celular",
        swap: [[".vaga {", "@media (width < 30rem) { .foto { display: none; } }\n.vaga {"]],
      },
      {
        why: "o título não quebra e vaza com a letra grande",
        swap: [[".vaga {", ".trilha h2 { white-space: nowrap; }\n.vaga {"]],
      },
    ],
  },
};
