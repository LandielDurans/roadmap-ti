import type { LessonProofs } from "../../proofs";

/** O HTML do gráfico com outras palavras nos dias calmos e nos altos. */
const ONDAS = (calmo: string, alto: string) => `<main>
  <h1>Ondas na barra</h1>
  <p class="regra">Com mais de 1,5 m a saída fecha. Em julho mudou <a href="#medida">o lugar da medida</a>.</p>
  <ul class="ondas">
${[0.8, 2.1, 1.3, 1.9, 1.1]
  .map((m) => {
    const classe = m > 1.5 ? "alto" : "calmo";
    const estado = m > 1.5 ? alto : calmo;
    return `    <li class="dia ${classe}"><span class="nome">Dia</span><span class="barra" style="--altura: ${m}"></span><span class="valor">${m} m</span><span class="estado">${estado}</span></li>`;
  })
  .join("\n")}
  </ul>
</main>
`;

export const proofs: LessonProofs = {
  "a-rampa-do-casco": {
    accept: [
      // Outro matiz, luminosidade em porcentagem, passos com a folga do enunciado.
      {
        swap: [
          ["--tom-1: oklch(0.96 0.02 240);", "--tom-1: oklch(97% 0.015 30deg);"],
          ["--tom-2: oklch(0.82 0.07 240);", "--tom-2: oklch(84% 0.06 30deg);"],
          ["--tom-3: oklch(0.68 0.11 240);", "--tom-3: oklch(69% 0.13 30deg);"],
          ["--tom-4: oklch(0.54 0.11 240);", "--tom-4: oklch(55% 0.15 30deg);"],
          ["--tom-5: oklch(0.4 0.08 240);", "--tom-5: oklch(41% 0.12 30deg);"],
          ["--tom-6: oklch(0.26 0.04 240);", "--tom-6: oklch(28% 0.06 30deg);"],
        ],
      },
      // Limites exatos: 0,94, 0,30, metade do croma e 0,08 no meio.
      {
        swap: [
          ["--tom-1: oklch(0.96 0.02 240);", "--tom-1: oklch(0.94 0.04 240);"],
          ["--tom-2: oklch(0.82 0.07 240);", "--tom-2: oklch(0.812 0.08 240);"],
          ["--tom-3: oklch(0.68 0.11 240);", "--tom-3: oklch(0.684 0.08 240);"],
          ["--tom-4: oklch(0.54 0.11 240);", "--tom-4: oklch(0.556 0.08 240);"],
          ["--tom-5: oklch(0.4 0.08 240);", "--tom-5: oklch(0.428 0.08 240);"],
          ["--tom-6: oklch(0.26 0.04 240);", "--tom-6: oklch(0.3 0.04 240);"],
        ],
      },
    ],
    reject: [
      {
        why: "um tom saiu do matiz",
        swap: [["--tom-4: oklch(0.54 0.11 240);", "--tom-4: oklch(0.54 0.11 260);"]],
      },
      {
        why: "um tom ficou em hexadecimal",
        swap: [["--tom-4: oklch(0.54 0.11 240);", "--tom-4: #2176a8;"]],
      },
      {
        why: "a vírgula invalidou a cor",
        swap: [["--tom-4: oklch(0.54 0.11 240);", "--tom-4: oklch(0.54, 0.11, 240);"]],
      },
      {
        why: "dois degraus quase iguais",
        swap: [["--tom-3: oklch(0.68 0.11 240);", "--tom-3: oklch(0.6 0.11 240);"]],
      },
      {
        why: "a rampa começa escura demais para ser fundo",
        swap: [
          ["--tom-1: oklch(0.96 0.02 240);", "--tom-1: oklch(0.91 0.02 240);"],
          ["--tom-2: oklch(0.82 0.07 240);", "--tom-2: oklch(0.78 0.07 240);"],
          ["--tom-3: oklch(0.68 0.11 240);", "--tom-3: oklch(0.65 0.11 240);"],
          ["--tom-4: oklch(0.54 0.11 240);", "--tom-4: oklch(0.52 0.11 240);"],
          ["--tom-5: oklch(0.4 0.08 240);", "--tom-5: oklch(0.39 0.08 240);"],
        ],
      },
      {
        why: "a rampa termina clara demais para ser texto",
        swap: [
          ["--tom-2: oklch(0.82 0.07 240);", "--tom-2: oklch(0.84 0.07 240);"],
          ["--tom-3: oklch(0.68 0.11 240);", "--tom-3: oklch(0.72 0.11 240);"],
          ["--tom-4: oklch(0.54 0.11 240);", "--tom-4: oklch(0.6 0.11 240);"],
          ["--tom-5: oklch(0.4 0.08 240);", "--tom-5: oklch(0.48 0.08 240);"],
          ["--tom-6: oklch(0.26 0.04 240);", "--tom-6: oklch(0.36 0.04 240);"],
        ],
      },
      {
        why: "a ponta clara tem croma demais",
        swap: [["--tom-1: oklch(0.96 0.02 240);", "--tom-1: oklch(0.96 0.07 240);"]],
      },
      {
        why: "a ponta escura tem croma demais",
        swap: [["--tom-6: oklch(0.26 0.04 240);", "--tom-6: oklch(0.26 0.09 240);"]],
      },
      {
        why: "saiu uma rampa de cinzas",
        swap: [
          ["--tom-1: oklch(0.96 0.02 240);", "--tom-1: oklch(0.96 0.005 240);"],
          ["--tom-2: oklch(0.82 0.07 240);", "--tom-2: oklch(0.82 0.02 240);"],
          ["--tom-3: oklch(0.68 0.11 240);", "--tom-3: oklch(0.68 0.02 240);"],
          ["--tom-4: oklch(0.54 0.11 240);", "--tom-4: oklch(0.54 0.02 240);"],
          ["--tom-5: oklch(0.4 0.08 240);", "--tom-5: oklch(0.4 0.02 240);"],
          ["--tom-6: oklch(0.26 0.04 240);", "--tom-6: oklch(0.26 0.01 240);"],
        ],
      },
    ],
  },
  "o-cinza-na-areia": {
    accept: [{ answer: "3,91" }, { answer: "3.913" }, { answer: "3,9" }],
    reject: [
      { why: "dividiu sem somar 0,05", answer: "4,72" },
      { why: "manteve a razão do branco", answer: "4,57" },
      { why: "arredondou para um inteiro", answer: "4" },
    ],
  },
  "a-tabela-de-pares": {
    accept: [{ answer: ["6", "5", "4", "1"] }],
    reject: [
      { why: "arredondou 4,49", answer: ["4", "5", "6"] },
      { why: "tratou o negrito de 19 px como texto comum", answer: ["1", "3", "4", "5", "6"] },
      { why: "o desativado está isento", answer: ["1", "4", "5", "6", "8"] },
    ],
  },
  "as-ondas-da-semana": {
    accept: [
      // Outras palavras, contorno por `outline`, altura da barra e sublinhado feito com borda.
      {
        swap: [
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  height: 2.25rem;\n  background: rgb(185 28 28);\n",
          ],
          [
            "  color: #0369a1;\n",
            "  color: #0369a1;\n  text-decoration: none;\n  border-bottom: 2px solid;\n",
          ],
        ],
      },
      // Uma cor só nas duas, em `oklch()`, e a diferença no contorno.
      {
        swap: [
          ["  background: #15803d;\n", "  background: oklch(0.45 0.1 240);\n"],
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  outline: 2px solid #0f2533;\n  outline-offset: 2px;\n  background: oklch(0.45 0.1 240);\n",
          ],
        ],
      },
      // Barra vazada: quem contrasta é o contorno. As palavras são outras.
      {
        answer: {
          html: ONDAS("Saída aberta", "Não abre"),
        },
        swap: [
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  border: 3px solid #7f1d1d;\n  background: none;\n",
          ],
        ],
      },
      // Listra com vão transparente: vale a cor de baixo.
      {
        swap: [
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  background: #b91c1c repeating-linear-gradient(90deg, transparent 0 6px, rgb(0 0 0 / 0.4) 6px 12px);\n",
          ],
        ],
      },
      // A negação que confirma a palavra também vale.
      { answer: { html: ONDAS("Aberta (não fecha)", "Não está aberta") } },
      { answer: { html: ONDAS("Pode sair", "Não pode sair") } },
    ],
    reject: [
      {
        why: "a listra transparente deixa ver um fundo claro demais",
        swap: [
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  background: repeating-linear-gradient(90deg, transparent 0 6px, #7f1d1d 6px 12px);\n",
          ],
        ],
      },
      {
        why: "um dia alto diz que a saída abre",
        swap: [
          [
            '2,1 m</span>\n      <span class="estado">Fechada',
            '2,1 m</span>\n      <span class="estado">Aberta',
          ],
        ],
      },
      {
        why: "a barra calma continua clara demais",
        swap: [["  background: #15803d;\n", "  background: #4ade80;\n"]],
      },
      {
        why: "uma das cores da listra some no branco",
        swap: [
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  background: repeating-linear-gradient(45deg, #fca5a5 0 6px, #7f1d1d 6px 12px);\n",
          ],
        ],
      },
      {
        why: "a barra vazada tem contorno claro demais",
        swap: [
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  border: 3px solid #fca5a5;\n  background: none;\n",
          ],
        ],
      },
      {
        why: "a barra alta ficou quase transparente",
        swap: [
          ["  border: 3px solid #7f1d1d;\n", "  opacity: 0.2;\n  border: 3px solid #7f1d1d;\n"],
        ],
      },
      {
        why: "as palavras estão trocadas: o dia calmo diz fechada",
        answer: { html: ONDAS("Fechada", "Aberta") },
      },
      {
        why: "as palavras dizem a cor, e não se a saída abre",
        answer: { html: ONDAS("Verde", "Vermelha") },
      },
      {
        why: "a única diferença é a cor",
        swap: [
          [
            "  border: 3px solid #7f1d1d;\n  background: repeating-linear-gradient(45deg, #b91c1c 0 6px, #7f1d1d 6px 12px);\n",
            "  background: #b91c1c;\n",
          ],
        ],
      },
      {
        why: "o link continua sem sublinhado",
        swap: [["  color: #0369a1;\n", "  color: #0369a1;\n  text-decoration: none;\n"]],
      },
      {
        why: "o estado continua em cinza claro",
        swap: [["  font-weight: 700;\n", "  font-weight: 700;\n  color: #94a3b8;\n"]],
      },
      {
        why: "as barras sumiram",
        swap: [["  height: 1.5rem;\n", "  height: 0;\n"]],
      },
      {
        why: "o dia alto diz que a saída nunca fecha",
        answer: { html: ONDAS("Aberta", "Nunca fecha") },
      },
      {
        why: "o dia alto diz as duas coisas",
        answer: { html: ONDAS("Aberta", "Aberta, mas fecha às 9h") },
      },
      { why: "o dia calmo diz que não abre", answer: { html: ONDAS("Nunca abre", "Fechada") } },
    ],
  },
  "quem-escolhe-o-tema": {
    accept: [{ answer: "Navy" }, { answer: "azul-marinho" }, { answer: "Azul-marinho" }],
    reject: [
      { why: "quem decide é o `color-scheme`, e não o celular", answer: "white" },
      { why: "a função devolve um valor só", answer: "navy, white" },
    ],
  },
  "a-camada-e-a-espuma": {
    accept: [{ answer: "102" }, { answer: "102,0" }],
    reject: [
      { why: "usou os 60% da camada", answer: "153" },
      { why: "esqueceu a foto", answer: "0" },
    ],
  },
  "mare-de-dia-e-de-noite": {
    accept: [
      // O caminho longo: variáveis repetidas por tema, sem `light-dark()`, com hexadecimal.
      {
        swap: [
          [
            `  --fundo: light-dark(oklch(0.97 0.01 85), oklch(0.2 0.02 240));
  --superficie: light-dark(oklch(1 0 85), oklch(0.27 0.025 240));
  --texto: light-dark(oklch(0.25 0.04 240), oklch(0.93 0.01 85));
  --apoio: light-dark(oklch(0.45 0.04 240), oklch(0.78 0.02 240));
  --borda: light-dark(oklch(0.58 0.04 240), oklch(0.6 0.03 240));
  --acao: light-dark(oklch(0.45 0.1 245), oklch(0.8 0.08 235));
  --sobre-acao: light-dark(oklch(0.99 0.005 85), oklch(0.2 0.02 240));
  --foco: light-dark(oklch(0.55 0.15 45), oklch(0.8 0.12 65));
  --aviso: light-dark(oklch(0.45 0.09 70), oklch(0.85 0.1 80));
  --erro: light-dark(oklch(0.45 0.16 28), oklch(0.78 0.1 25));
`,
            `  --fundo: #faf6ee;
  --superficie: #ffffff;
  --texto: #0e2433;
  --apoio: #41596a;
  --borda: #657e90;
  --acao: #185a89;
  --sobre-acao: #ffffff;
  --foco: #b64e10;
  --aviso: #754b10;
  --erro: #9b1f1b;
`,
          ],
          [
            ":root:has(#escuro:checked) {\n  color-scheme: dark;\n",
            `:root:has(#escuro:checked) {
  color-scheme: dark;
  --fundo: #0e171e;
  --superficie: #1b2832;
  --texto: #ebe7e0;
  --apoio: #acb9c3;
  --borda: #718391;
  --acao: #8ac7ea;
  --sobre-acao: #0e171e;
  --foco: #f3ad66;
  --aviso: #f0c781;
  --erro: #f19e97;
`,
          ],
        ],
      },
      // A troca de tema com transição, inclusive no contorno de foco.
      {
        swap: [
          [
            "/* Daqui para baixo tudo já usa os papéis. */\n",
            "body, .painel, .acao, #barco {\n  transition: background-color 0.4s, color 0.4s, border-color 0.4s, outline-color 0.4s;\n}\n",
          ],
        ],
      },
      // Limites: fundo escuro em 0,30, painel 0,03 acima, bordas perto de 3.
      {
        swap: [
          [
            "oklch(0.97 0.01 85), oklch(0.2 0.02 240));\n  --sup",
            "oklch(0.9 0.01 85), oklch(0.3 0.02 240));\n  --sup",
          ],
          ["oklch(1 0 85), oklch(0.27 0.025 240)", "white, oklch(0.332 0.025 240)"],
          ["oklch(0.6 0.03 240)", "oklch(0.65 0.03 240)"],
        ],
      },
    ],
    reject: [
      {
        why: "`Automático` só conhece o claro",
        swap: [["  color-scheme: light dark;\n", "  color-scheme: light;\n"]],
      },
      {
        why: "`Escuro` não faz nada",
        swap: [[":root:has(#escuro:checked) {\n  color-scheme: dark;\n}\n", ""]],
      },
      {
        why: "`Claro` não faz nada",
        swap: [[":root:has(#claro:checked) {\n  color-scheme: light;\n}\n", ""]],
      },
      {
        why: "o texto de apoio reprova no claro",
        swap: [
          [
            "light-dark(oklch(0.45 0.04 240), oklch(0.78",
            "light-dark(oklch(0.62 0.04 240), oklch(0.78",
          ],
        ],
      },
      {
        why: "o erro do tema claro foi reaproveitado no escuro",
        swap: [["oklch(0.78 0.1 25)", "oklch(0.45 0.16 28)"]],
      },
      {
        why: "o texto do botão ficou claro sobre a ação clara",
        swap: [["oklch(0.99 0.005 85), oklch(0.2 0.02 240)", "oklch(0.99 0.005 85), white"]],
      },
      {
        why: "a borda do claro some",
        swap: [["light-dark(oklch(0.58 0.04 240)", "light-dark(oklch(0.8 0.04 240)"]],
      },
      {
        why: "o foco do escuro some",
        swap: [["oklch(0.8 0.12 65)", "oklch(0.4 0.12 65)"]],
      },
      {
        why: "o contorno de foco foi desligado",
        swap: [["  outline: 3px solid var(--foco);\n", "  outline: none;\n"]],
      },
      {
        why: "o fundo escuro é preto absoluto",
        swap: [["oklch(0.97 0.01 85), oklch(0.2 0.02 240)", "oklch(0.97 0.01 85), black"]],
      },
      {
        why: "o fundo escuro é claro demais",
        swap: [
          ["oklch(0.97 0.01 85), oklch(0.2 0.02 240)", "oklch(0.97 0.01 85), oklch(0.33 0.02 240)"],
          ["oklch(0.27 0.025 240)", "oklch(0.37 0.025 240)"],
        ],
      },
      {
        why: "o fundo claro é cinza médio",
        swap: [
          [
            "light-dark(oklch(0.97 0.01 85), oklch(0.2",
            "light-dark(oklch(0.86 0.01 85), oklch(0.2",
          ],
        ],
      },
      {
        why: "no escuro o painel afunda",
        swap: [["oklch(0.27 0.025 240)", "oklch(0.15 0.02 240)"]],
      },
      {
        why: "o painel quase não se separa do fundo",
        swap: [["oklch(0.27 0.025 240)", "oklch(0.22 0.02 240)"]],
      },
      {
        why: "a ação ficou mais viva no escuro",
        swap: [["oklch(0.8 0.08 235)", "oklch(0.8 0.12 235)"]],
      },
    ],
  },
};
