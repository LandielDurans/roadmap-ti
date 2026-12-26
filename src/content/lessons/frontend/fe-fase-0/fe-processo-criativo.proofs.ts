import type { LessonProofs } from "../../proofs";

const RECADO = "304, sua encomenda chegou. Código 7K2, na portaria até 22h.";

const DADOS = {
  codigo: "Código 7K2",
  prazo: "Retire até 22h",
  lugar: "Portaria do bloco B",
  chegada: "Chegou às 14h20",
} as const;
type Dado = keyof typeof DADOS;

/** Um quadro: a estrutura, o dado que manda e a ordem de leitura. */
const quadro = (estrutura: string, manda: Dado, ...ordem: Dado[]) =>
  `<article class="direcao ${estrutura}">${ordem
    .map((d) => `<p class="${d}${d === manda ? " manda" : ""}">${DADOS[d]}</p>`)
    .join("")}</article>`;
const mesa = (...quadros: string[]) => ({ html: `<main>${quadros.join("")}</main>` });

const PLACA = quadro("placa", "codigo", "codigo", "prazo", "lugar", "chegada");
const TRILHA = quadro("trilha", "prazo", "chegada", "lugar", "prazo", "codigo");
const RECIBO = quadro("recibo", "lugar", "lugar", "codigo", "prazo", "chegada");

export const proofs: LessonProofs = {
  "doze-palavras": {
    accept: [
      { swap: [["na portaria até 22h", "no bloco B até 22h"]] },
      { swap: [[RECADO, "Apto 304: pacote te espera na portaria até as 22 horas. 7K2."]] },
      { swap: [[RECADO, "Recebemos uma entrega. Apto 304, retire no bloco B, 22h, código 7K2."]] },
      { swap: [[RECADO, "304: tem uma caixa na portaria até 22:00. Senha 7K2."]] },
    ],
    reject: [
      {
        why: "passa de 12 palavras",
        swap: [[RECADO, "304, sua encomenda chegou. O código é 7K2, retire na portaria até 22h."]],
      },
      { why: "não diz de quem é", swap: [["304, sua encomenda", "Sua encomenda"]] },
      {
        why: "palavras soltas não contam que chegou uma encomenda",
        swap: [[RECADO, "Caixa portaria 304 22h 7K2"]],
      },
      {
        why: "não diz o que chegou",
        swap: [[RECADO, "304, passe na portaria até 22h com o código 7K2."]],
      },
      { why: "não diz onde retirar", swap: [["na portaria até 22h", "até 22h"]] },
      { why: "não diz até que horas", swap: [["na portaria até 22h", "na portaria"]] },
      { why: "perdeu o código", swap: [["Código 7K2, na portaria", "Retire na portaria"]] },
    ],
  },
  "so-tipografia": {
    accept: [
      {
        swap: [
          ["--letra-do-codigo: 120px", "--letra-do-codigo: 6rem"],
          ["--letra-do-prazo: 28px", "--letra-do-prazo: 1.75rem"],
        ],
      },
      // O limite exato: 48 é 3 vezes 16. E outra cor única, em maiúsculas.
      {
        swap: [
          ["--letra-do-codigo: 120px", "--letra-do-codigo: 48px"],
          ["--letra-do-prazo: 28px", "--letra-do-prazo: 18px"],
          [
            "  margin: 0 0 0.5rem;\n",
            "  margin: 0 0 0.5rem;\n  color: #7c2d12;\n  text-transform: uppercase;\n",
          ],
        ],
      },
      { swap: [["  border-radius: 20px;\n", "  border: 0;\n  box-shadow: none;\n"]] },
    ],
    reject: [
      {
        why: "um texto tem cor própria",
        swap: [[".detalhe {\n", ".detalhe {\n  color: #9a3412;\n"]],
      },
      {
        why: "a cor única some no fundo",
        swap: [["  color: #0f172a;\n", "  color: #cbd5e1;\n"]],
      },
      { why: "ainda há fundo", swap: [["  border-radius: 20px;\n", "  background: #ffffff;\n"]] },
      {
        why: "ainda há contorno",
        swap: [["  border-radius: 20px;\n", "  border-top: 1px solid #0f172a;\n"]],
      },
      {
        why: "ainda há sombra na caixa",
        swap: [["  border-radius: 20px;\n", "  box-shadow: 0 1px 2px #0f172a;\n"]],
      },
      {
        why: "a sombra foi para a letra",
        swap: [
          ["  font-weight: 800;\n", "  font-weight: 800;\n  text-shadow: 0 4px 8px #999999;\n"],
        ],
      },
      {
        why: "o código tem menos de 3 vezes o detalhe",
        swap: [["--letra-do-codigo: 120px", "--letra-do-codigo: 47px"]],
      },
      {
        why: "o detalhe ficou pequeno demais para ler",
        swap: [["--letra-do-detalhe: 16px", "--letra-do-detalhe: 13px"]],
      },
      {
        why: "o prazo empata com o título",
        swap: [["--letra-do-prazo: 28px", "--letra-do-prazo: 16px"]],
      },
      {
        why: "o prazo passa o código",
        swap: [["--letra-do-prazo: 28px", "--letra-do-prazo: 130px"]],
      },
      {
        why: "o código não cabe em 320 pixels",
        swap: [["--letra-do-codigo: 120px", "--letra-do-codigo: 220px"]],
      },
    ],
  },
  "painel-da-portaria": {
    accept: [
      {
        swap: [
          ["--coluna-do-apto: 3rem", "--coluna-do-apto: 50px"],
          ["--coluna-do-estado: 6.5rem", "--coluna-do-estado: 110px"],
        ],
      },
      { swap: [["--coluna-do-estado: 6.5rem", "--coluna-do-estado: 35%"]] },
      // `flex` com medidas, tabela e `subgrid` chegam à mesma regra.
      {
        swap: [
          [
            "  display: grid;\n  grid-template-columns: var(--coluna-do-apto) 1fr var(--coluna-do-estado);\n",
            "  display: flex;\n",
          ],
          [
            ".linha + .linha {",
            ".apto {\n  flex: 0 0 48px;\n}\n.item {\n  flex: 1;\n}\n.estado {\n  flex: 0 0 100px;\n}\n.linha + .linha {",
          ],
        ],
      },
      {
        swap: [
          [
            "  display: grid;\n  grid-template-columns: var(--coluna-do-apto) 1fr var(--coluna-do-estado);\n",
            "  display: grid;\n  grid-column: 1 / -1;\n  grid-template-columns: subgrid;\n",
          ],
          [
            "  max-width: 40rem;\n",
            "  max-width: 40rem;\n  display: grid;\n  grid-template-columns: auto 1fr auto;\n  column-gap: 12px;\n",
          ],
        ],
      },
      {
        swap: [
          [
            ".linha + .linha {",
            ".painel {\n  display: table;\n  width: 100%;\n}\n.linha {\n  display: table-row;\n}\n.linha span {\n  display: table-cell;\n  padding: 12px 12px 12px 0;\n}\n.linha + .linha {",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o estado ainda começa em pontos diferentes",
        swap: [["--coluna-do-estado: 6.5rem", "--coluna-do-estado: auto"]],
      },
      {
        why: "o item ainda começa em pontos diferentes",
        swap: [["--coluna-do-apto: 3rem", "--coluna-do-apto: auto"]],
      },
      {
        why: "em 360 pixels os dados ficam empilhados",
        swap: [
          [
            ".linha + .linha {",
            "@media (width < 500px) {\n  .linha {\n    grid-template-columns: 1fr;\n  }\n}\n.linha + .linha {",
          ],
        ],
      },
      {
        why: "o estado cobre o item",
        swap: [["var(--coluna-do-apto) 1fr var(--coluna-do-estado)", "48px 20px 100px"]],
      },
      {
        why: "o número de 4 algarismos invade o item",
        swap: [
          ["--coluna-do-apto: 3rem", "--coluna-do-apto: 1rem"],
          ["  gap: 0.75rem;\n", "  gap: 0.25rem;\n"],
        ],
      },
      {
        why: "a coluna larga faz a página rolar em 360 pixels",
        swap: [["--coluna-do-estado: 6.5rem", "--coluna-do-estado: 16rem"]],
      },
      {
        why: "os dados saíram da ordem pedida",
        swap: [[".linha + .linha {", ".estado {\n  order: -1;\n}\n.linha + .linha {"]],
      },
    ],
  },
  "tres-direcoes": {
    accept: [
      // As outras duas estruturas prontas, com a chegada mandando em uma delas.
      {
        answer: mesa(
          quadro("painel", "lugar", "lugar", "codigo", "prazo", "chegada"),
          quadro("bilhete", "chegada", "chegada", "lugar", "codigo", "prazo"),
          PLACA,
        ),
      },
      {
        answer: mesa(
          RECIBO,
          quadro("painel", "codigo", "codigo", "prazo", "lugar", "chegada"),
          TRILHA,
        ),
      },
      // Só uma estrutura nova por quadro: o cartão de sempre pode ficar em um deles.
      {
        answer: mesa(
          quadro("cartao", "codigo", "codigo", "prazo", "lugar", "chegada"),
          TRILHA,
          RECIBO,
        ),
      },
      // Uma estrutura escrita pela pessoa.
      {
        answer: mesa(
          quadro("faixa", "codigo", "codigo", "prazo", "lugar", "chegada"),
          TRILHA,
          RECIBO,
        ),
        swap: [
          [
            "/* placa: só cabe uma ideia, lida de longe */\n",
            ".faixa {\n  text-align: right;\n  color: #fff;\n  background: #14532d;\n}\n",
          ],
        ],
      },
      // Maiúsculas por CSS, e o tamanho dentro de um pedaço do parágrafo.
      {
        swap: [
          [
            '<p class="codigo manda">Código 7K2</p>',
            '<p class="codigo">Código <strong style="font-size: 72px">7K2</strong></p>',
          ],
          [".direcao .manda {\n", ".direcao .manda {\n  text-transform: uppercase;\n"],
        ],
      },
    ],
    reject: [
      {
        why: "três cartões iguais, em que só mudam o maior e a ordem",
        answer: mesa(
          quadro("cartao", "codigo", "codigo", "prazo", "lugar", "chegada"),
          quadro("cartao", "prazo", "chegada", "lugar", "prazo", "codigo"),
          quadro("cartao", "lugar", "lugar", "codigo", "prazo", "chegada"),
        ),
      },
      {
        why: "três cartões que só trocam a cor do fundo",
        answer: {
          html: mesa(
            quadro("cartao um", "codigo", "codigo", "prazo", "lugar", "chegada"),
            quadro("cartao dois", "prazo", "chegada", "lugar", "prazo", "codigo"),
            quadro("cartao", "lugar", "lugar", "codigo", "prazo", "chegada"),
          ).html,
        },
        swap: [
          [
            "/* placa: só cabe uma ideia, lida de longe */\n",
            ".um {\n  background: #dbeafe;\n}\n.dois {\n  background: #dcfce7;\n}\n",
          ],
        ],
      },
      {
        why: "duas direções usam a mesma estrutura",
        answer: mesa(
          PLACA,
          quadro("placa", "prazo", "prazo", "lugar", "chegada", "codigo"),
          RECIBO,
        ),
      },
      {
        why: "o código manda em dois quadros",
        answer: mesa(
          PLACA,
          quadro("trilha", "codigo", "chegada", "lugar", "prazo", "codigo"),
          RECIBO,
        ),
      },
      {
        why: "a ordem se repete em dois quadros",
        answer: mesa(
          PLACA,
          quadro("trilha", "prazo", "codigo", "prazo", "lugar", "chegada"),
          RECIBO,
        ),
      },
      {
        why: "o dado que manda não chega a 2 vezes os outros",
        swap: [["  font-size: 2.75rem;\n", "  font-size: 1.9rem;\n"]],
      },
      {
        why: "falta um dos quatro dados",
        swap: [
          [
            '    <p class="codigo">Código 7K2</p>\n  </article>\n\n  <article class="direcao recibo">',
            '  </article>\n\n  <article class="direcao recibo">',
          ],
        ],
      },
      {
        why: "texto branco sobre fundo claro",
        swap: [[".direcao p {\n  margin: 0;\n", ".direcao p {\n  margin: 0;\n  color: #ffffff;\n"]],
      },
      {
        why: "a letra não cabe em 320 pixels",
        swap: [["  font-size: 2.75rem;\n", "  font-size: 6rem;\n"]],
      },
    ],
  },
  "peca-uma-familia": {
    accept: [
      {
        answer:
          "Já desenhei: um mapa do andar, uma placa com seta gigante.\nProibido: cartão com sino.\nRegra: tirar as ideias de estação de trem e de hospital.\nFormato: 3 caminhos contados em uma frase cada.\nCusto: o que o aluno deixa de ver e quem sai prejudicado?",
      },
      {
        answer:
          "- Já desenhei: um bilhete com a sala riscada e um painel de partidas\n- Proibido: notificação com sino; cartão branco\n- Regra: em cada tela só existe uma palavra e uma seta\n- Formato: quatro telas, três frases cada uma, sem desenhar\n- Custo: que aluno fica sem a informação em cada caminho?",
      },
      {
        answer:
          "1. Já desenhei: mapa do andar + placa de estrada\n2. Proibido: qualquer cartão com ícone\n3. Regra: a tela tem de funcionar lida em voz alta, como cartaz modernista\n4. Formato: um parágrafo por direção\n5. Custo: conte o ponto fraco de cada direção",
      },
    ],
    reject: [
      {
        why: "só uma direção já desenhada",
        swap: [["um mapa do andar e um bilhete com a sala antiga riscada.", "um mapa do andar."]],
      },
      {
        why: "não proíbe o caminho comum",
        swap: [["Proibido: cartão com sino e botão de OK.", "Proibido: nada"]],
      },
      {
        why: "a regra é um adjetivo",
        swap: [
          [
            "ideias vindas de lugares onde o destino muda em cima da hora, como estação de trem e hospital.",
            "telas bem mais criativas e modernas que as minhas.",
          ],
        ],
      },
      {
        why: "pede imagem no lugar de texto",
        swap: [
          [
            "4 direções, cada uma em três frases de texto, dizendo o que o aluno vê primeiro.",
            "10 imagens prontas em alta resolução.",
          ],
        ],
      },
      {
        why: "não pergunta o que piora",
        swap: [["Custo: o que cada direção piora, e para qual aluno?", "Custo: baixo"]],
      },
      {
        why: "palavras soltas, sem as cinco linhas",
        answer:
          "Já desenhei nada ainda. Sem problema, evite coisas ruins. Me dê a regra que quiser, onde você achar melhor. Em texto ou imagem, tanto faz para mim. Qual é o pior? Faça dez telas para a troca de sala, bem coloridas e diferentes, com ícones de sino e botões grandes.",
      },
    ],
  },
  "qual-regra-manda": {
    accept: [
      {
        answer:
          "Regra 1: a senha é a única coisa que importa agora, e o tamanho diz isso.\nRegra 2: tudo é uma tabela, e cada pessoa ocupa a sua linha.\nRegra 3: mostrar o tempo passando, do atendido ao próximo.\nEscolha: quadro 3 governa, com a senha atual maior que as outras.\nEvidência: cinco pessoas perguntaram quanto faltava, e só este quadro responde.\nDescartada: a senha ocupando a tela, que seria a melhor num corredor onde se passa andando.",
      },
      {
        answer:
          "1) Regra 1: quem está longe lê primeiro, o resto pode esperar\n2) Regra 2: a posição explica o dado, sem precisar de rótulo\n3) Regra 3: a pessoa se localiza numa fila que anda\n4) Escolha: o primeiro governa e pega do terceiro o número de senhas que faltam\n5) Evidência: sete das oito leram a senha do fundo\n6) Descartada: as colunas, ótimas para o painel interno da recepção, visto de perto",
      },
      {
        answer:
          "**Regra 1:** um dado só, enorme, porque ninguém levanta da cadeira para ler.\n**Regra 2:** colunas fixas para comparar várias pessoas de uma vez.\n**Regra 3:** passado, presente e futuro da fila na mesma tela.\n**Escolha:** o segundo governa, porque a sala é pequena e a lista mostra todos.\n**Evidência:** 3 pessoas leram de longe, mas a TV vai ficar a dois metros das cadeiras.\n**Descartada:** o caminho da fila, que ajudaria quem acompanha a espera pelo celular, de casa.",
      },
    ],
    reject: [
      {
        why: "a regra descreve o quadro em duas palavras",
        swap: [["uma informação só ocupa tudo, e o resto espera embaixo.", "senha bem grande"]],
      },
      {
        why: "a regra fala de cor",
        swap: [
          [
            "cada tipo de dado mora na sua coluna, e o olho desce em linha reta.",
            "a lista tem linhas em azul e verde para separar cada pessoa.",
          ],
        ],
      },
      {
        why: "a escolha faz a média dos três",
        swap: [
          [
            "o quadro 1 governa; do quadro 3 entra só quantas senhas faltam, em letra menor.",
            "a senha do quadro 1, a lista do quadro 2 e o caminho do quadro 3 juntos.",
          ],
        ],
      },
      {
        why: "a escolha não diz qual quadro governa",
        swap: [
          [
            "o quadro 1 governa; do quadro 3 entra só quantas senhas faltam, em letra menor.",
            "juntar o melhor de cada um numa tela só, bem equilibrada.",
          ],
        ],
      },
      {
        why: "a evidência é gosto",
        swap: [
          [
            "7 de 8 pessoas leram o quadro 1 do fundo da sala, e 5 perguntaram quanto faltava.",
            "é o mais bonito, e a equipe inteira preferiu na reunião.",
          ],
        ],
      },
      {
        why: "a descartada não diz onde serviria",
        swap: [
          [
            "a lista em colunas do quadro 2, que serve na tela do balcão, onde a atendente lê de perto.",
            "a lista do quadro 2.",
          ],
        ],
      },
    ],
  },
};
