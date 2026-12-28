import type { LessonProofs } from "../../proofs";

const fichaDoBotao = (
  t: Partial<Record<"serve" | "nao" | "estados" | "teclado" | "longo", string>>,
) =>
  [
    t.serve ?? "Serve para: acionar algo na própria tela, como pesar outra carga.",
    t.nao ?? "Não use: quando a pessoa vai para outra tela; nesse caso use <a>.",
    t.estados ?? "Estados: comum, foco, desabilitado, carregando.",
    t.teclado ?? "Teclado: espaço ou enter.",
    t.longo ?? "Texto longo: ocupa mais linhas, sem cortar nada.",
  ].join("\n");

const SEMANTICOS = `  --cor-fundo: var(--areia-10);
  --cor-superficie: var(--branco);
  --cor-texto: var(--musgo-90);
  --cor-texto-apoio: var(--musgo-70);
  --cor-borda: var(--musgo-50);
  --cor-acao: var(--azul-60);
  --cor-sobre-acao: var(--branco);
  --cor-sucesso: var(--verde-60);
`;

export const proofs: LessonProofs = {
  "nomes-que-vao-mentir": {
    accept: [{ answer: ["10", "7", "4", "3"] }],
    reject: [
      {
        why: "`--cor-erro` diz a função, e o vermelho está no primitivo",
        answer: ["3", "4", "7", "9"],
      },
      { why: "faltou o fundo branco", answer: ["3", "7", "10"] },
    ],
  },
  "a-faixa-que-nao-mudou": {
    accept: [{ answer: "green" }, { answer: "verde" }, { answer: "Verde" }],
    reject: [
      { why: "a conta foi feita em `:root`", answer: "purple" },
      { why: "a propriedade não ficou vazia", answer: "transparent" },
    ],
  },
  "o-arquivo-da-cooperativa": {
    accept: [{ answer: ["$value", "{cor.azul.60}", "dimension", "px"] }],
    reject: [
      {
        why: "a referência é o caminho inteiro, e não só o nome",
        answer: ["$value", "{azul.60}", "dimension", "px"],
      },
      { why: "faltou o cifrão", answer: ["value", "{cor.azul.60}", "dimension", "px"] },
      {
        why: "o formato só aceita px e rem",
        answer: ["$value", "{cor.azul.60}", "dimension", "em"],
      },
    ],
  },
  "tres-temas-um-cartao": {
    accept: [
      // Seletores com `.tela`, valores em `oklch()` e ação do Mar em outro matiz.
      {
        swap: [
          ['[data-theme="escuro"] {\n', '.tela[data-theme="escuro"] {\n'],
          ["  --cor-fundo: #121a16;\n", "  --cor-fundo: oklch(0.2 0.02 160);\n"],
          ["  --cor-superficie: #1e2923;\n", "  --cor-superficie: oklch(0.28 0.02 160);\n"],
          ["  --cor-acao: #9a3f12;\n", "  --cor-acao: rebeccapurple;\n"],
        ],
      },
      // Os dois temas de fundo claro dividem uma regra.
      {
        swap: [
          [
            '[data-theme="claro"] {\n  --cor-fundo: #f6f5f1;\n  --cor-superficie: #ffffff;\n',
            '[data-theme="claro"],\n[data-theme="mar"] {\n  --cor-fundo: #f6f5f1;\n  --cor-superficie: #ffffff;\n',
          ],
          [
            "  --cor-fundo: #fdf6ee;\n  --cor-superficie: #ffffff;\n  --cor-texto: #2b2118;\n  --cor-texto-apoio: #6a5a4a;\n",
            "",
          ],
        ],
      },
      // Seletor mais específico, e `color-scheme` junto dos tokens.
      {
        swap: [
          ['[data-theme="escuro"] {\n', '.mesa [data-theme="escuro"] {\n  color-scheme: dark;\n'],
          ['[data-theme="mar"] {\n', 'section.tela[data-theme="mar"] {\n'],
        ],
      },
      // Temas aninhados na regra da tela.
      {
        swap: [
          ['[data-theme="mar"] {\n', '.tela {\n  &[data-theme="mar"] {\n'],
          [
            "  --cor-acao: #9a3f12;\n  --cor-sobre-acao: #ffffff;\n}\n",
            "  --cor-acao: #9a3f12;\n  --cor-sobre-acao: #ffffff;\n  }\n}\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o tema do Mar esqueceu um token",
        swap: [["  --cor-texto-apoio: #6a5a4a;\n", ""]],
      },
      {
        why: "no escuro o cartão afunda",
        swap: [["  --cor-superficie: #1e2923;\n", "  --cor-superficie: #060907;\n"]],
      },
      {
        why: "o tema escuro saiu claro",
        swap: [
          ["  --cor-fundo: #121a16;\n", "  --cor-fundo: #d6d3d1;\n"],
          ["  --cor-superficie: #1e2923;\n", "  --cor-superficie: #e7e5e4;\n"],
          ["  --cor-texto: #e9ede9;\n", "  --cor-texto: #111111;\n"],
          ["  --cor-texto-apoio: #adb9b1;\n", "  --cor-texto-apoio: #333333;\n"],
        ],
      },
      {
        why: "o Mar ficou com a ação do claro",
        swap: [["  --cor-acao: #9a3f12;\n", "  --cor-acao: #1d5b8f;\n"]],
      },
      {
        why: "o texto do botão escuro continuou branco",
        swap: [["  --cor-sobre-acao: #10202e;\n", "  --cor-sobre-acao: #ffffff;\n"]],
      },
      {
        why: "o apoio do escuro não tem contraste",
        swap: [["  --cor-texto-apoio: #adb9b1;\n", "  --cor-texto-apoio: #55635b;\n"]],
      },
      {
        why: "um componente ainda pergunta pelo tema",
        swap: [[".botao {\n", '[data-theme="mar"] .botao {\n  border-radius: 0;\n}\n.botao {\n']],
      },
      {
        why: "a regra do cartão pergunta pelo tema, mesmo mudando só um token",
        swap: [
          [
            ".botao {\n",
            '[data-theme="mar"] .cartao {\n  --cor-superficie: #fffaf5;\n}\n.botao {\n',
          ],
        ],
      },
      {
        why: "o bloco do tema pinta a tela direto, sem token",
        swap: [
          ['[data-theme="mar"] {\n', '[data-theme="mar"] {\n  border-top: 4px solid #9a3f12;\n'],
        ],
      },
    ],
  },
  "a-ficha-do-botao": {
    accept: [
      { answer: fichaDoBotao({}) },
      {
        answer: fichaDoBotao({
          serve: "- **Serve para:** mandar o sistema fazer uma ação, por exemplo pesar.",
          nao: "- **Não use:** para navegar. Link existe para isso.",
          estados: "- **Estados:** normal, hover, com foco visível, inativo e aguardando resposta.",
          teclado: "- **Teclado:** funciona com Enter e com a barra de espaço.",
          longo: "- **Texto longo:** a altura aumenta. Nada de reticências.",
        }),
      },
      {
        answer: fichaDoBotao({
          nao: "Nao use: se o destino é outra página, aí é a âncora (link).",
          estados: "Estados: foco, desativado (com o motivo do lado) e pesando...",
          longo: "Texto longo: o botão cresce e não corta a palavra.",
        }),
      },
      {
        answer: fichaDoBotao({
          estados: "Estados: normal, focado, desativado e carregando.",
          longo: "Texto longo: passa para a linha de baixo e o botão fica mais alto.",
        }),
      },
    ],
    reject: [
      { why: "não diz para que serve", answer: fichaDoBotao({ serve: "Serve para: clicar" }) },
      {
        why: "não diz o que usar no lugar",
        answer: fichaDoBotao({ nao: "Não use: em qualquer lugar da tela." }),
      },
      {
        why: "esqueceu o foco",
        answer: fichaDoBotao({ estados: "Estados: comum, desativado, carregando." }),
      },
      {
        why: "esqueceu a espera",
        answer: fichaDoBotao({ estados: "Estados: comum, foco, desativado." }),
      },
      { why: "faltou uma tecla", answer: fichaDoBotao({ teclado: "Teclado: Enter." }) },
      {
        why: "o texto longo é cortado",
        answer: fichaDoBotao({
          longo: "Texto longo: corta com reticências para manter a altura.",
        }),
      },
    ],
  },
  "o-recibo-gerado": {
    accept: [{ answer: ["13", "9", "5", "3"] }],
    reject: [
      { why: "margem zero não é decisão do sistema", answer: ["3", "5", "8", "9", "13"] },
      { why: "deixou passar o quase verde", answer: ["3", "5", "13"] },
    ],
  },
  "a-balanca-sem-cor-solta": {
    accept: [
      // Primitivos em `oklch()` com nome próprio, `html` no lugar de `:root` e um estado com `color-mix()`.
      {
        swap: [
          ["  --branco: #ffffff;\n", "  --papel: oklch(1 0 0);\n"],
          ["  --cor-superficie: var(--branco);\n", "  --cor-superficie: var(--papel);\n"],
          ["  --cor-sobre-acao: var(--branco);\n", "  --cor-sobre-acao: var(--papel);\n"],
          [':root[data-theme="escuro"] {\n', 'html[data-theme="escuro"] {\n'],
          [
            ".nota {\n",
            ".pesar:hover {\n  background: color-mix(in oklch, var(--cor-acao), black 15%);\n  white-space: nowrap;\n}\n.nota {\n",
          ],
        ],
      },
      // Primitivos num bloco, semânticos em outro.
      {
        swap: [["\n  /* Semânticos: para que serve. */\n", "}\n:root {\n"]],
      },
      // `:root` divide a regra com o tema claro, e os componentes moram numa camada.
      {
        swap: [
          [":root {\n  /* Primitivos", ':root,\n[data-theme="claro"] {\n  /* Primitivos'],
          ["\nbody {\n", "\n@layer componentes {\nbody {\n"],
          [
            "  font: inherit;\n  font-weight: 700;\n}\n",
            "  font: inherit;\n  font-weight: 700;\n}\n}\n",
          ],
        ],
      },
      // O tema escuro aninhado em `:root`, e uma transição nas cores.
      {
        swap: [
          [
            '  --cor-sucesso: var(--verde-60);\n}\n:root[data-theme="escuro"] {\n',
            '  --cor-sucesso: var(--verde-60);\n  &[data-theme="escuro"] {\n',
          ],
          ["  --cor-sucesso: var(--verde-30);\n}\n", "  --cor-sucesso: var(--verde-30);\n  }\n}\n"],
          [
            ".tela {\n",
            "body, .cartao, .pesar, .aceita {\n  transition: background 0.3s, color 0.3s;\n}\n.tela {\n",
          ],
        ],
      },
      // Borda transparente e `currentcolor` não são cor nova.
      {
        swap: [
          [
            ".nota {\n",
            ".tela {\n  border: 1px solid transparent;\n  outline: 0 solid currentcolor;\n}\n.nota {\n",
          ],
        ],
      },
      // Em `forced-colors`, as cores de sistema são as que a pessoa escolheu.
      {
        swap: [
          [
            ".nota {\n",
            "@media (forced-colors: active) {\n  .pesar {\n    border-color: ButtonText;\n    color: ButtonText;\n  }\n}\n.nota {\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o componente cita o tema por aninhamento",
        swap: [
          [
            ':root[data-theme="escuro"] {\n',
            ':root[data-theme="escuro"] {\n  .cartao {\n    background: var(--musgo-85);\n  }\n',
          ],
        ],
      },
      {
        why: "a cor solta foi parar dentro de um `@media`",
        swap: [
          [
            ".nota {\n",
            "@media (width >= 1px) {\n  .cartao {\n    background: #ffffff;\n  }\n}\n.nota {\n",
          ],
        ],
      },
      {
        why: "um semântico guarda o valor direto, sem primitivo",
        swap: [["  --cor-sucesso: var(--verde-60);\n", "  --cor-sucesso: #2b6b3f;\n"]],
      },
      {
        why: "os semânticos não existem",
        swap: [
          [SEMANTICOS, ""],
          [
            "  color: var(--cor-texto);\n  background: var(--cor-fundo);\n",
            "  color: var(--musgo-90);\n  background: var(--areia-10);\n",
          ],
        ],
      },
      {
        why: "o aviso de carga aceita segue a ação",
        swap: [["  color: var(--cor-sucesso);\n", "  color: var(--cor-acao);\n"]],
      },
      {
        why: "o botão usa o primitivo e não acompanha a ação",
        swap: [["  background: var(--cor-acao);\n", "  background: var(--azul-60);\n"]],
      },
      {
        why: "a ação continua verde",
        swap: [["  --azul-60: #1d5b8f;\n", "  --azul-60: #2b6b3f;\n"]],
      },
      {
        why: "o tema escuro ficou claro",
        swap: [["  --cor-fundo: var(--musgo-95);\n", "  --cor-fundo: var(--musgo-30);\n"]],
      },
      {
        why: "um componente cita o tema",
        swap: [
          [
            ".nota {\n",
            ':root[data-theme="escuro"] .cartao {\n  background: var(--musgo-85);\n}\n.nota {\n',
          ],
        ],
      },
      {
        why: "sobrou uma cor em `rgb()` num componente",
        swap: [
          [
            "  border-radius: 12px;\n",
            "  border-radius: 12px;\n  outline: 1px solid rgb(46 133 88);\n",
          ],
        ],
      },
      {
        why: "sobrou um nome de cor fora da lista comum",
        swap: [[".nota {\n", ".cartao {\n  border-color: tomato;\n}\n.nota {\n"]],
      },
      {
        why: "sobrou `gold` num contorno",
        swap: [[".nota {\n", ".cartao {\n  outline: 1px solid gold;\n}\n.nota {\n"]],
      },
      {
        why: "a cor solta está num componente que começa por `:root`",
        swap: [[".nota {\n", ":root .cartao {\n  border-color: #d0d0d0;\n}\n.nota {\n"]],
      },
      {
        why: "a cor solta é a reserva de um `var()`",
        swap: [[".nota {\n", ".cartao {\n  border-color: var(--nada, #d0d0d0);\n}\n.nota {\n"]],
      },
      {
        why: "a mistura não parte de nenhum token",
        swap: [
          [
            ".nota {\n",
            ".cartao {\n  background: color-mix(in srgb, #ffffff, #eeeeee);\n}\n.nota {\n",
          ],
        ],
      },
      {
        why: "sobrou `white` no botão",
        swap: [["  color: var(--cor-sobre-acao);\n", "  color: white;\n"]],
      },
      {
        why: "no escuro o texto do botão continua branco",
        swap: [["  --cor-sobre-acao: var(--azul-90);\n", ""]],
      },
      {
        why: "no claro o apoio não tem contraste",
        swap: [["  --musgo-70: #55635b;\n", "  --musgo-70: #8a978f;\n"]],
      },
      {
        why: "o bloco do tema escuro pinta o fundo, em vez de só trocar tokens",
        swap: [
          [
            ':root[data-theme="escuro"] {\n',
            ':root[data-theme="escuro"] {\n  background: var(--cor-fundo);\n  color: var(--cor-texto);\n',
          ],
        ],
      },
    ],
  },
};
