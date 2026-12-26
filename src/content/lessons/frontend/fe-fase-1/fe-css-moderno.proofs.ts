import type { LessonProofs } from "../../proofs";

const NOITE = ":root:has(#noite:checked)";
const FEIRA = ":root:has(#feira:checked)";

/** Nota que obedece a tudo. Cada prova errada estraga um pedaço dela. */
const NOTA = `Balão: USAR
Perde: a posição ao lado da palavra.
Recebe: o texto inteiro, no canto da tela.

Menu: RESERVA
Perde: o botão de pausar, que fica coberto.
Recebe: um menu fixo embaixo da tela.

Doar: ESPERAR
Perde: a chance de contribuir.
Recebe: o botão que existe hoje, parado e visível.

Selos: position-area, recém-disponível; animation-timeline, recém-disponível.
Conferido em: 26/12/2026
Rever em: 01/07/2027
`;
const sem = (de: string, para: string) => {
  if (NOTA.split(de).length !== 2) throw new Error(`trecho ausente ou repetido: ${de}`);
  return NOTA.replace(de, () => para);
};

export const proofs: LessonProofs = {
  "biblioteca-na-camada": {
    accept: [
      // Só a biblioteca em camada, sem nome. O código da rádio fica fora e vence.
      {
        swap: [
          ["@layer biblioteca, radio;\n", ""],
          ["@layer biblioteca {", "@layer {"],
          ["@layer radio {\n", ""],
          ["  background: #3f6212;\n}\n}", "  background: #3f6212;\n}"],
        ],
      },
    ],
    reject: [
      {
        why: "só o código da rádio foi para a camada",
        swap: [
          ["@layer biblioteca, radio;\n", ""],
          ["@layer biblioteca {\n", ""],
          ["  background: royalblue;\n}\n}", "  background: royalblue;\n}"],
        ],
      },
      {
        why: "a biblioteca ficou na camada mais forte",
        swap: [["@layer biblioteca, radio;", "@layer radio, biblioteca;"]],
      },
      { why: "o seletor cresceu", swap: [["\n.tocar {", "\n.ui .tocar {"]] },
      {
        why: "usou `!important`",
        swap: [["  background: #3f6212;", "  background: #3f6212 !important;"]],
      },
      {
        why: "`Compartilhar` perdeu o azul",
        swap: [["  background: royalblue;", "  background: #3f6212;"]],
      },
      { why: "o botão perdeu a borda redonda", swap: [["  border-radius: 999px;\n", ""]] },
    ],
  },
  "anel-que-enche": {
    accept: [
      {
        swap: [
          ['"<percentage>"', '"<length-percentage>"'],
          ["inherits: false", "inherits: true"],
          ["initial-value: 0%", "initial-value: 25%"],
        ],
      },
    ],
    reject: [
      { why: "falta `inherits`, e o bloco é ignorado", swap: [["  inherits: false;\n", ""]] },
      { why: "o tipo está sem aspas", swap: [['"<percentage>"', "<percentage>"]] },
      { why: "o tipo aceita qualquer coisa", swap: [['"<percentage>"', '"*"']] },
      { why: "o tipo é número, e 25% não cabe nele", swap: [['"<percentage>"', '"<number>"']] },
    ],
  },
  "tres-temas": {
    accept: [
      // `body:has`, tudo em camadas e troca de cor com transição.
      {
        swap: [
          ["@layer biblioteca {", "@layer biblioteca, radio;\n@layer biblioteca {"],
          [NOITE, "body:has(#noite:checked)"],
          [FEIRA, "body:has([id=feira]:checked)"],
          [
            "  background: var(--fundo);\n",
            "  background: var(--fundo);\n  transition: background-color 0.4s, color 0.4s;\n",
          ],
        ],
      },
      // Feira só muda o fundo: cartão branco e destaque verde como em Quintal.
      {
        swap: [
          ["--cartao: #fffbeb", "--cartao: #ffffff"],
          ["--destaque: #b91c1c", "--destaque: #3f6212"],
          ["--fundo: #1e1b2e", "--fundo: #475569"],
          ["  animation: girar 4s linear infinite paused;\n", ""],
          ["  animation-play-state: running;", "  animation: girar 3s linear infinite;"],
        ],
      },
      {
        swap: [
          [
            "  background: var(--destaque);",
            "  background: color-mix(in oklab, var(--destaque) 95%, black);",
          ],
          ["--fundo: #1e1b2e", "--fundo: #1e3a5f"],
        ],
      },
    ],
    reject: [
      {
        why: "o fundo está escrito à mão",
        swap: [["  background: var(--fundo);", "  background: #ecfccb;"]],
      },
      {
        why: "o cartão está escrito à mão",
        swap: [["  background: var(--cartao);", "  background: #ffffff;"]],
      },
      {
        why: "o texto está escrito à mão",
        swap: [["  color: var(--texto);", "  color: #1a2e05;"]],
      },
      {
        why: "o centro do disco está escrito à mão",
        swap: [["var(--destaque) 6% 32%", "#3f6212 6% 32%"]],
      },
      {
        why: "a biblioteca ainda pinta o botão",
        swap: [
          ["@layer biblioteca {\n", ""],
          ["  background: royalblue;\n}\n}", "  background: royalblue;\n}"],
        ],
      },
      {
        why: "o tema fica preso no `main`, e o fundo da página não muda",
        swap: [
          [NOITE, ".ui:has(#noite:checked)"],
          [FEIRA, ".ui:has(#feira:checked)"],
        ],
      },
      { why: "Noite tem fundo claro", swap: [["--fundo: #1e1b2e", "--fundo: #ddd6fe"]] },
      { why: "Feira não troca nada", swap: [[FEIRA, ":root:has(#nenhum:checked)"]] },
      {
        why: "letra branca fixa num destaque claro",
        swap: [["  color: var(--cartao);", "  color: white;"]],
      },
      { why: "texto escuro no tema Noite", swap: [["--texto: #f5f3ff", "--texto: #1a2e05"]] },
      { why: "o disco gira sempre", swap: [["infinite paused", "infinite"]] },
      { why: "o disco nunca gira", swap: [["  animation-play-state: running;\n", ""]] },
      {
        why: "usou `!important`",
        swap: [["  background: var(--destaque);", "  background: var(--destaque) !important;"]],
      },
    ],
  },
  "nota-de-decisao": {
    accept: [
      { answer: NOTA },
      {
        answer: `**Balão:** usar, sem @supports.
Perde: ele aparece longe do termo, só isso.
Recebe: a mesma explicação, aberta no canto e legível.

**Menu:** esperar.
Perde: não consegue parar o áudio enquanto o menu está aberto.
Recebe: a versão atual, com as velocidades em linha abaixo do player.

**Doar:** reserva.
Perde: nem fica sabendo que dá para apoiar a rádio.
Recebe: o convite à mostra desde que a página abre, sem o efeito.

Selos:
- position-area: Baseline 2026, newly available
- animation-timeline: Baseline 2026, newly available
Conferido em: 5 de janeiro de 2027
Rever em: seis meses
`,
      },
      {
        answer: `Balão: USAR, não precisa de reserva
Perde: um detalhe visual
Recebe: o balão no canto, com tudo que ele dizia

Menu: RESERVA
Perde: o acesso ao controle que fica embaixo dele, tapado
Recebe: menu com posição fixa no rodapé, fora do @supports

Doar: RESERVA
Perde: a pessoa quer colaborar e não acha onde
Recebe: nada de animação, e o botão já nasce visível

Selos: os dois são recentes na MDN (position-area e animation-timeline)
Conferido em: 2026-12-26
Rever em: junho, ou no próximo projeto
`,
      },
    ],
    reject: [
      {
        why: "deixou o balão para depois por causa de um detalhe",
        answer: sem("Balão: USAR", "Balão: ESPERAR"),
      },
      {
        why: "põe no ar o menu que cobre o botão de pausar",
        answer: sem("Menu: RESERVA", "Menu: USAR"),
      },
      { why: "põe no ar o botão invisível", answer: sem("Doar: ESPERAR", "Doar: USAR") },
      { why: "nega em vez de decidir", answer: sem("Balão: USAR", "Balão: não USAR") },
      {
        why: "diz que o balão perde a explicação, e ela está lá",
        answer: sem("a posição ao lado da palavra.", "a explicação inteira."),
      },
      {
        why: "não diz o que se perde no menu",
        answer: sem("Perde: o botão de pausar, que fica coberto.", "Perde: fica ruim."),
      },
      {
        why: "não diz o que se perde na doação",
        answer: sem("Perde: a chance de contribuir.\n", ""),
      },
      {
        why: "`Recebe:` ficou vazio",
        answer: sem("Recebe: o botão que existe hoje, parado e visível.", "Recebe:"),
      },
      { why: "`Perde:` ficou vazio", answer: sem("Perde: a chance de contribuir.", "Perde:") },
      {
        why: "reserva sem reserva",
        answer: sem("Recebe: um menu fixo embaixo da tela.", "Recebe: nada."),
      },
      {
        why: "um dos selos ficou de fora",
        answer: sem("; animation-timeline, recém-disponível", ""),
      },
      {
        why: "não diz qual é o selo",
        answer: sem(
          "position-area, recém-disponível; animation-timeline, recém-disponível.",
          "position-area e animation-timeline.",
        ),
      },
      { why: "não diz quando conferiu", answer: sem("Conferido em: 26/12/2026", "Conferido em:") },
      { why: "não diz quando rever", answer: sem("Rever em: 01/07/2027", "Rever em: algum dia") },
    ],
  },
};
