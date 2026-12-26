import type { Lesson } from "@/domain/lesson";

const TOPO_HTML = `<header class="topo">
  <a class="marca" href="#">Aro 26</a>
  <a href="#">Serviços</a>
  <a href="#">Preços</a>
  <a class="entrar" href="#">Entrar</a>
</header>
`;
const LINHA_HTML = `<ul class="lista">
  <li class="linha">
    <span class="foto" aria-hidden="true">A</span>
    <div class="texto">
      <strong>Ana Lima</strong>
      <p class="resumo">A corrente está pulando na terceira marcha e o freio de trás chia quando chove</p>
    </div>
    <span class="hora">14:32</span>
  </li>
</ul>
`;
const LINHA_CSS = `body {
  margin: 0;
  font-family: sans-serif;
}
.lista {
  margin: 0;
  padding: 0;
  list-style: none;
}
.linha {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
}
.foto {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #cbd5e1;
}
.resumo {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
`;
const GRADE_CSS = `body {
  margin: 0;
  font-family: sans-serif;
}
.grade {
  padding: 16px;
}
.cartao {
  padding: 16px;
  border: 1px solid #94a3b8;
}
`;
const VITRINE_CSS = `body {
  margin: 0;
  font-family: sans-serif;
}
h2,
p {
  margin: 0;
}
.pagina {
  padding: 16px;
}
.filtros {
  padding: 16px;
  background: #e2e8f0;
}
.cartao {
  padding: 16px;
  border: 1px solid #94a3b8;
}
`;

export const lesson: Lesson = {
  topicId: "fe-layout-flex-e-grid",
  opening:
    "A tela ficou perfeita no seu computador. Aí entrou um cliente chamado Maximiliano Albuquerque de Vasconcelos, o nome empurrou o botão para fora e a página inteira passou a rolar para o lado no celular. Alguém resolveu com `margin-left: 37px`, e no dia seguinte quebrou de novo com outro nome.",
  goal: "No fim você monta uma vitrine com filtros ao lado e cartões alinhados, que se ajusta de 320 px até o monitor largo sem media query e sem número mágico.",
  chapters: [
    {
      id: "quem-manda-no-tamanho",
      title: "Quem manda no tamanho?",
      covers: [
        "fe-layout-flex-e-grid--escolher-flex-ou-grid",
        "fe-layout-flex-e-grid--eixos-e-alinhamento",
        "fe-layout-flex-e-grid--espaco-e-empurrao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Antes de escrever `display`, responda: o tamanho vem do conteúdo ou da estrutura? Num menu, cada link tem o tamanho do próprio texto e você só organiza a fila. Isso é Flexbox. Numa grade de cartões, as colunas existem primeiro e o conteúdo se encaixa nelas. Isso é Grid. Uma página comum usa os dois: Grid para o esqueleto, Flexbox para as barras dentro dele.",
        },
        {
          k: "texto",
          text: "O Flexbox tem dois eixos. O principal é a direção da fila, e o cruzado é o outro. `justify-content` distribui os itens no principal, `align-items` alinha no cruzado. Quando você escreve `flex-direction: column`, a fila fica em pé e os eixos trocam: agora é `justify-content` que mexe na vertical. É por isso que a mesma linha de CSS às vezes centraliza na horizontal e às vezes não faz nada visível.",
        },
        {
          k: "tabela",
          caption: "O que cada propriedade move",
          head: ["Propriedade", "Flexbox em linha", "Flexbox em coluna", "Grid"],
          rows: [
            ["`justify-content`", "horizontal", "vertical", "horizontal"],
            ["`align-items`", "vertical", "horizontal", "vertical"],
            ["`justify-self` no item", "ignorado", "ignorado", "horizontal"],
          ],
        },
        {
          k: "texto",
          text: "No Grid nada troca: `justify-*` segue a direção do texto e `align-*` segue as linhas empilhadas. O espaço entre irmãos, nos dois, é trabalho do `gap`. Ele só existe entre os itens, então não sobra margem para anular no último. E quando um item precisa ir para o fim da barra, dê a ele `margin-inline-start: auto`: a margem automática engole toda a sobra daquele lado e empurra o item, sem elemento vazio no HTML.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "barra-do-topo",
            kind: "web",
            level: "aquecimento",
            title: "A barra do topo",
            prompt:
              "Arrume a barra só com CSS. Os quatro links ficam numa fila, centralizados na vertical, com 16 px entre eles. `Entrar` vai para o fim da barra, encostado no respiro da direita. O HTML não muda.",
            editable: ["css"],
            starter: {
              html: TOPO_HTML,
              css: `body {
  margin: 0;
  font-family: sans-serif;
}
.topo {
  padding: 12px 16px;
  background: #e2e8f0;
}
.marca {
  font-size: 24px;
}
.entrar {
  /* o que empurra este link para o fim? */
}
`,
              js: "",
            },
            solution: {
              html: TOPO_HTML,
              css: `body {
  margin: 0;
  font-family: sans-serif;
}
.topo {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #e2e8f0;
}
.marca {
  font-size: 24px;
}
.entrar {
  margin-inline-start: auto;
}
`,
              js: "",
            },
            tests: [
              {
                name: "os links ficam centralizados na mesma linha",
                hint: "Quem alinha no eixo cruzado é o contêiner, com `align-items`.",
                check:
                  "const meio = $$('.topo a').map((a) => { const r = document.createRange(); r.selectNodeContents(a); const b = r.getBoundingClientRect(); return b.top + b.height / 2; }); return Math.max(...meio) - Math.min(...meio) < 1.5",
              },
              {
                name: "há 16 px entre a marca e `Serviços`",
                hint: "Espaço entre irmãos é o `gap` do contêiner.",
                check:
                  "const [marca, servicos] = $$('.topo a'); return Math.abs(box(servicos).left - box(marca).right - 16) < 1",
              },
              {
                name: "`Entrar` encosta no fim da barra",
                hint: "Uma margem automática do lado certo engole a sobra.",
                check: "return Math.abs(box($('.topo')).right - 16 - box($('.entrar')).right) < 1",
              },
            ],
            hints: [
              "Comece transformando a barra em fila: qual `display` faz isso?",
              "No `.topo`: `display: flex`, `align-items` e `gap`. No `.entrar`: uma margem.",
              "`margin-inline-start: auto` no `.entrar` empurra o link para o fim.",
            ],
            explain:
              "A margem automática absorve a sobra do eixo principal, então `Entrar` fica no fim com qualquer largura de tela e qualquer quantidade de links. Com `justify-content: space-between` os quatro se espalhariam, e com `margin-left: 600px` a barra só estaria certa na sua tela.",
          },
        },
      ],
    },
    {
      id: "repartir-o-espaco",
      title: "Como a sobra é repartida",
      covers: ["fe-layout-flex-e-grid--crescer-encolher-base"],
      blocks: [
        {
          k: "texto",
          text: "Cada item flexível tem três números: quanto cresce, quanto encolhe e de que tamanho parte. `flex: 1` é a forma curta de `flex: 1 1 0%`. A base é zero, então o navegador reparte o espaço inteiro. `flex: auto` é `flex: 1 1 auto`: cada item recebe primeiro o tamanho do próprio conteúdo, e só a sobra é repartida.",
        },
        {
          k: "comparacao",
          left: {
            title: "`flex: 1`",
            verdict: "neutro",
            text: "Colunas iguais, porque ninguém sai na frente. Serve para três blocos que valem o mesmo.",
            code: { lang: "css", code: ".plano {\n  flex: 1;\n}" },
          },
          right: {
            title: "`flex: auto`",
            verdict: "neutro",
            text: "O item com texto maior fica maior. Serve para abas e menus com rótulos de tamanhos diferentes.",
            code: { lang: "css", code: ".aba {\n  flex: auto;\n}" },
          },
        },
        {
          k: "texto",
          text: "A conta tem sempre a mesma ordem. Tire os espaços do `gap`. Tire as bases. Divida o que sobrou pela soma dos números de crescer. Quando a sobra é negativa, vale o segundo número: os itens encolhem na proporção do tamanho que tinham, e `flex: none` (que é `0 0 auto`) avisa que aquele item não participa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "largura-do-terceiro",
            kind: "numero",
            level: "pratica",
            title: "Preveja a largura",
            prompt:
              "Uma fila de 620 px tem `gap: 10px` e três itens: os dois primeiros com `flex: 1` e o terceiro com `flex: 2`. O conteúdo cabe em todos. Quantos pixels de largura tem o terceiro?",
            answer: 300,
            tolerance: 0.5,
            unit: "px",
            hints: [
              "São dois espaços de 10 px entre três itens. Tire-os antes de dividir.",
              "Sobram 600 px para 1 + 1 + 2 partes.",
            ],
            explain:
              "620 menos 20 de `gap` dá 600, e 600 dividido por 4 partes dá 150. O terceiro leva duas partes: 300 px. Com `flex: auto` não daria para responder sem saber o conteúdo, porque a base deixaria de ser zero.",
          },
        },
      ],
    },
    {
      id: "a-pagina-vaza",
      title: "Por que a página vaza para o lado",
      covers: ["fe-layout-flex-e-grid--armadilha-do-minimo"],
      blocks: [
        {
          k: "texto",
          text: 'Voltemos ao Maximiliano. Um item flexível pode encolher, mas tem um piso que ninguém escreveu: o menor tamanho do conteúdo. Por padrão, `min-width` de um item flexível vale `auto`, e isso significa "não fique menor que a sua palavra mais longa". Uma frase com `white-space: nowrap`, uma tabela ou um endereço comprido contam como uma palavra só. O item não encolhe, a fila passa da tela e a página ganha rolagem lateral.',
        },
        {
          k: "pense",
          question:
            'No Grid, `1fr` parece dizer "uma parte da sobra". Uma tabela larga dentro de uma coluna `1fr` faz a página vazar. O que `1fr` esconde?',
          answer:
            "`1fr` é a forma curta de `minmax(auto, 1fr)`. O `auto` do mínimo respeita o conteúdo, igual ao `min-width: auto` do Flexbox. Escrevendo `minmax(0, 1fr)` você libera a coluna para ficar menor que a tabela, e aí a rolagem pode ficar só na tabela, com `overflow-x: auto`.",
        },
        {
          k: "texto",
          text: "O conserto é dizer que o piso é zero: `min-width: 0` no item que deve ceder, no Flexbox, ou `minmax(0, 1fr)` na trilha, no Grid. Procure sempre o item certo. Quem precisa de `min-width: 0` é o filho direto da fila, mesmo que o texto comprido esteja três níveis abaixo dele. Esconder a sobra com `overflow: hidden` no `body` só tira a barra de rolagem: o botão continua fora da tela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "item-que-nao-encolhe",
            kind: "web",
            level: "pratica",
            title: "A lista que não cabe",
            prompt:
              "Em 360 px esta lista rola para o lado. Mude só o CSS para que o resumo seja cortado com reticências, a foto continue com 48 px e a hora fique inteira, encostada no fim da linha.",
            editable: ["css"],
            starter: { html: LINHA_HTML, css: LINHA_CSS, js: "" },
            solution: {
              html: LINHA_HTML,
              css: `${LINHA_CSS.replace("  width: 48px;", "  flex: none;\n  width: 48px;")}.texto {
  flex: 1;
  min-width: 0;
}
`,
              js: "",
            },
            tests: [
              {
                name: "em 360 px a página não rola para o lado",
                hint: "Qual filho direto de `.linha` tem o conteúdo que não quebra?",
                check:
                  "await width(360); return document.documentElement.scrollWidth <= innerWidth",
              },
              {
                name: "em 360 px o resumo termina em reticências",
                hint: "O resumo já sabe cortar. Falta a caixa em volta dele poder encolher.",
                check:
                  "await width(360); const r = $('.resumo'); return r.scrollWidth > r.clientWidth && box(r).right <= innerWidth",
              },
              {
                name: "a foto continua com 48 px",
                hint: "Se a foto encolheu, diga que ela não participa: `flex: none`.",
                check: "await width(360); return Math.abs(box($('.foto')).width - 48) < 0.5",
              },
              {
                name: "a hora aparece inteira",
                hint: "Quem perde espaço é o texto do meio, não a hora.",
                check:
                  "await width(360); const h = $('.hora'); return h.scrollWidth <= h.clientWidth && linesOf(h).length === 1 && box(h).right <= innerWidth",
              },
              {
                name: "em 800 px a hora encosta no fim da linha",
                hint: "Alguém precisa ocupar a sobra: faça o texto crescer.",
                check:
                  "await width(800); return Math.abs(box($('.linha')).right - 12 - box($('.hora')).right) < 1",
              },
            ],
            hints: [
              "A fila tem três filhos diretos. Decida quem cresce, quem encolhe e quem não muda.",
              "`.texto` precisa crescer e também poder ficar menor que o próprio conteúdo.",
              "`.texto { flex: 1; min-width: 0; }`",
            ],
            explain:
              "`flex: 1` faz o texto ocupar a sobra e `min-width: 0` retira o piso que segurava a linha. Essa dupla aparece em lista de mensagens, tabela de arquivos e cartão com título longo. Quando uma tela vazar, procure o filho direto que não consegue encolher antes de mexer em qualquer outra coisa.",
          },
        },
      ],
    },
    {
      id: "trilhas",
      title: "Desenhe as trilhas",
      covers: [
        "fe-layout-flex-e-grid--trilhas-do-grid",
        "fe-layout-flex-e-grid--grade-sem-media-query",
      ],
      blocks: [
        {
          k: "texto",
          text: "No Grid você descreve as colunas no pai, com `grid-template-columns`. Cada coluna ou linha se chama trilha. `fr` reparte a sobra, `auto` segue o conteúdo e `minmax()` põe um piso e um teto. Se os itens passam das trilhas que você descreveu, o navegador cria linhas implícitas, e `grid-auto-rows` diz de que tamanho elas são.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Uma ficha com rótulo e valor",
          code: ".ficha {\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr);\n  gap: 8px 16px;\n}",
          notes: [
            {
              from: 3,
              text: "A primeira coluna tem a largura do maior rótulo. A segunda leva a sobra e pode encolher.",
            },
            { from: 4, text: "8 px entre as linhas, 16 px entre as colunas." },
          ],
        },
        {
          k: "texto",
          text: "Agora a grade que decide sozinha quantas colunas tem. `repeat(auto-fit, minmax(16rem, 1fr))` quer dizer: ponha quantas colunas de pelo menos 16rem couberem e estique todas para ocupar a sobra. Falta um cuidado. Numa tela de 240 px, uma coluna de 16rem (256 px) não cabe e vaza. Trocar o piso por `min(100%, 16rem)` resolve: ele nunca passa da largura do contêiner.",
        },
        {
          k: "texto",
          text: "`auto-fill` faz quase o mesmo, com uma diferença que só aparece com poucos itens. Com dois cartões numa tela larga, `auto-fill` guarda o lugar das colunas vazias e os cartões ficam pequenos à esquerda. `auto-fit` recolhe as vazias e os dois cartões dividem a tela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "grade-que-se-ajusta",
            kind: "web",
            level: "pratica",
            title: "Grade sem media query",
            prompt:
              "Faça os seis cartões se organizarem sozinhos: colunas de pelo menos 16rem, com 16 px entre elas, ocupando toda a largura. Em 320 px fica uma coluna, em 700 px ficam duas, em 1200 px ficam quatro. Sem `@media`.",
            editable: ["css"],
            starter: {
              html: `<ul class="grade" style="list-style: none; margin: 0">
  <li class="cartao">Revisão geral</li>
  <li class="cartao">Troca de corrente</li>
  <li class="cartao">Regulagem de câmbio</li>
  <li class="cartao">Alinhamento de roda</li>
  <li class="cartao">Troca de pneu</li>
  <li class="cartao">Lavagem</li>
</ul>
`,
              css: GRADE_CSS,
              js: "",
            },
            solution: {
              html: `<ul class="grade" style="list-style: none; margin: 0">
  <li class="cartao">Revisão geral</li>
  <li class="cartao">Troca de corrente</li>
  <li class="cartao">Regulagem de câmbio</li>
  <li class="cartao">Alinhamento de roda</li>
  <li class="cartao">Troca de pneu</li>
  <li class="cartao">Lavagem</li>
</ul>
`,
              css: GRADE_CSS.replace(
                "  padding: 16px;\n}\n.cartao",
                "  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));\n  gap: 16px;\n  padding: 16px;\n}\n.cartao",
              ),
              js: "",
            },
            tests: [
              {
                name: "1, 2 e 4 colunas em 320, 700 e 1200 px",
                hint: "Quem decide a quantidade é `repeat(auto-fit, …)`, com um piso em `minmax()`.",
                check:
                  "const colunas = async (px) => { await width(px); return new Set($$('.cartao').map((c) => Math.round(box(c).left))).size; }; return (await colunas(320)) === 1 && (await colunas(700)) === 2 && (await colunas(1200)) === 4",
              },
              {
                name: "os cartões ocupam a largura toda",
                hint: "O teto de cada coluna precisa repartir a sobra.",
                check:
                  "await width(1200); return Math.abs(Math.max(...$$('.cartao').map((c) => box(c).right)) - (innerWidth - 16)) < 1",
              },
              {
                name: "há 16 px entre as colunas",
                hint: "Espaço entre cartões é o `gap` da grade.",
                check:
                  "await width(1200); const [a, b] = $$('.cartao').map(box); return Math.abs(b.left - a.right - 16) < 1",
              },
              {
                name: "cabe até em 240 px",
                hint: "16rem são 256 px. O piso não pode passar de `100%`.",
                check:
                  "await width(240); return document.documentElement.scrollWidth <= innerWidth && box($('.cartao')).right <= innerWidth - 15",
              },
              {
                name: "sem `@media`",
                check:
                  "return [...document.styleSheets].every((s) => [...s.cssRules].every((r) => !(r instanceof CSSMediaRule)))",
              },
            ],
            hints: [
              "`display: grid`, um `gap` e uma linha de `grid-template-columns`.",
              "`repeat(auto-fit, minmax(PISO, 1fr))`: o piso é a menor coluna aceitável.",
              "Para caber em 240 px, o piso é `min(100%, 16rem)`.",
            ],
            explain:
              "A grade mede o próprio contêiner, não a tela. Por isso o mesmo componente funciona na página inteira e dentro de uma coluna estreita, onde uma media query erraria. Guarde essa linha: ela substitui três ou quatro pontos de quebra.",
          },
        },
      ],
    },
    {
      id: "nomes-e-subgrid",
      title: "Áreas com nome e cartões que se alinham",
      covers: ["fe-layout-flex-e-grid--areas-e-linhas-nomeadas", "fe-layout-flex-e-grid--subgrid"],
      blocks: [
        {
          k: "texto",
          text: "Quando a estrutura tem partes diferentes, dê nome a elas. `grid-template-areas` é um desenho em texto: cada linha entre aspas é uma linha da grade, e um nome repetido ocupa mais de uma célula. Quem lê o CSS enxerga a página. Para mudar o layout, você redesenha o texto e não toca nos filhos.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "A página desenhada em texto",
          code: '.pagina {\n  display: grid;\n  grid-template-columns: 14rem minmax(0, 1fr);\n  grid-template-areas:\n    "topo  topo"\n    "menu  artigo";\n}\n.artigo {\n  grid-area: artigo;\n}',
          notes: [
            { from: 5, to: 6, text: "`topo` ocupa as duas colunas porque aparece duas vezes." },
            { from: 9, text: "Cada filho diz só o nome da área dele." },
          ],
        },
        {
          k: "texto",
          text: "Linhas também aceitam nome, e isso resolve o artigo com foto de ponta a ponta. Declare `[total-start] 1fr [texto-start] minmax(0, 65ch) [texto-end] 1fr [total-end]` nas colunas. Os parágrafos usam `grid-column: texto` e a foto usa `grid-column: total`. Os sufixos `-start` e `-end` são o que permite escrever só `total`.",
        },
        {
          k: "texto",
          text: "Agora o problema dos cartões vizinhos. O título de um tem duas linhas, o do outro tem uma, e os botões ficam desencontrados. Cada cartão é uma grade separada e não sabe do vizinho. Com `grid-template-rows: subgrid`, o cartão deixa de ter linhas próprias e usa as do pai. Basta dizer quantas ele ocupa, com `grid-row: span 3`. O título mais alto da fileira define a altura da linha para todos, e os botões se alinham sem altura fixa.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`subgrid` sem efeito",
          text: "Ele só funciona se o elemento já for `display: grid` e for filho direto de outra grade. Se o cartão está dentro de um `li`, a grade precisa passar pelo `li` também. E lembre do `span`: sem ele o cartão ocupa uma linha só do pai, e as três partes caem todas nela.",
        },
      ],
    },
    {
      id: "ordem-e-receitas",
      title: "Leitura e cinco receitas",
      covers: [
        "fe-layout-flex-e-grid--ordem-visual-e-leitura",
        "fe-layout-flex-e-grid--cinco-receitas",
      ],
      blocks: [
        {
          k: "texto",
          text: "`order`, `row-reverse` e a posição no Grid mudam só o desenho. O leitor de tela e a tecla Tab continuam seguindo o HTML. Se você jogar o botão `Confirmar` para antes do `Cancelar` só no visual, quem navega pelo teclado vê o foco andar para trás. Teste apertando Tab do começo ao fim: se o destaque pular, a ordem certa precisa ir para a marcação.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-pode-inverter",
            kind: "quiz",
            level: "aquecimento",
            title: "Quando `order` é aceitável?",
            prompt:
              "Quatro pedidos do time de design envolvem trocar a posição de elementos na tela. Em qual deles usar `order`, sem mexer no HTML, não prejudica ninguém?",
            options: [
              {
                text: "A foto troca de lado com o texto a cada seção",
                correct: true,
                feedback:
                  "Foto e texto formam um par. Lidos na ordem do HTML continuam fazendo sentido, e a foto nem recebe foco.",
              },
              {
                text: "O passo 3 de um cadastro deve aparecer antes do passo 2",
                correct: false,
                feedback:
                  "Em passos numerados a ordem é a informação. Quem ouve a página faria o cadastro na sequência antiga.",
              },
              {
                text: "O campo `Senha` deve subir para antes do campo `E-mail`",
                correct: false,
                feedback:
                  "O foco iria para o e-mail, embaixo, e depois voltaria para a senha, em cima. Mude a ordem no HTML.",
              },
              {
                text: "O aviso de erro, que está no fim do HTML, deve aparecer no topo da tela",
                correct: false,
                feedback:
                  "Quem usa leitor de tela só chegaria ao aviso depois de ouvir a página inteira. Ele precisa estar no topo da marcação.",
              },
            ],
            hints: [
              "Imagine alguém lendo a página em voz alta, na ordem do HTML. Em qual caso a leitura continua boa?",
            ],
            explain:
              "O teste é sempre o mesmo: se a ordem carrega sentido, ela pertence ao HTML. Troca visual fica para pares em que tanto faz quem vem primeiro.",
          },
        },
        {
          k: "texto",
          text: "Quase toda tela é uma combinação de cinco receitas. Decore a ideia de cada uma, não o CSS. Quando receber um desenho, comece dizendo quais receitas estão ali e quem fica dentro de quem.",
        },
        {
          k: "lista",
          items: [
            "Pilha: blocos um embaixo do outro com espaço igual. `display: grid` e `gap`.",
            "Fila que quebra: etiquetas e botões. `display: flex`, `flex-wrap: wrap` e `gap`.",
            "Barra lateral que desce: `flex-wrap: wrap` no pai, `flex: 1 1 14rem` na barra e `flex: 999 1 60%` no conteúdo. Quando os dois não cabem lado a lado, o conteúdo vai para baixo.",
            "Centralizado: `display: grid` e `place-items: center`.",
            "Grade de cartões: a linha de `auto-fit` com `minmax()` do capítulo das trilhas.",
          ],
        },
        {
          k: "texto",
          text: "Na barra lateral, o 999 parece número mágico e tem motivo: quando os dois estão na mesma linha, o conteúdo leva praticamente toda a sobra e a barra fica nos 14rem. Quando a linha quebra, cada um fica sozinho na sua e cresce até ocupar tudo.",
        },
      ],
    },
  ],
  challenge: {
    id: "vitrine",
    kind: "web",
    level: "desafio",
    title: "A vitrine inteira",
    prompt:
      "Monte a vitrine só com CSS. Em telas largas, `.filtros` fica à esquerda com cerca de 14rem e `.produtos` ocupa o resto. No celular, os filtros ficam em cima. Os cartões formam uma grade que se ajusta sozinha, com colunas de pelo menos 14rem. Em cada fileira, os textos e os botões dos cartões ficam alinhados entre si, sem altura fixa. Nada de `@media`.",
    editable: ["css"],
    starter: {
      html: `<main class="pagina">
  <aside class="filtros">Filtros: aro, marca, uso</aside>
  <section class="produtos">
    <article class="cartao">
      <h2>Capacete</h2>
      <p>Regulagem atrás e viseira que sai.</p>
      <button type="button">Ver</button>
    </article>
    <article class="cartao">
      <h2>Farol recarregável com suporte para guidão</h2>
      <p>Três níveis de luz.</p>
      <button type="button">Ver</button>
    </article>
    <article class="cartao">
      <h2>Bomba de pé</h2>
      <p>Manômetro grande, fácil de ler agachado, e bico para os dois tipos de válvula.</p>
      <button type="button">Ver</button>
    </article>
  </section>
</main>
`,
      css: VITRINE_CSS,
      js: "",
    },
    solution: {
      html: `<main class="pagina">
  <aside class="filtros">Filtros: aro, marca, uso</aside>
  <section class="produtos">
    <article class="cartao">
      <h2>Capacete</h2>
      <p>Regulagem atrás e viseira que sai.</p>
      <button type="button">Ver</button>
    </article>
    <article class="cartao">
      <h2>Farol recarregável com suporte para guidão</h2>
      <p>Três níveis de luz.</p>
      <button type="button">Ver</button>
    </article>
    <article class="cartao">
      <h2>Bomba de pé</h2>
      <p>Manômetro grande, fácil de ler agachado, e bico para os dois tipos de válvula.</p>
      <button type="button">Ver</button>
    </article>
  </section>
</main>
`,
      css: `${VITRINE_CSS}
.pagina {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.filtros {
  flex: 1 1 14rem;
}
.produtos {
  flex: 999 1 60%;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 16px;
}
.cartao {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}
`,
      js: "",
    },
    tests: [
      {
        name: "em 1200 px os filtros ficam à esquerda, com cerca de 14rem",
        hint: "É a receita da barra lateral: a barra parte de 14rem e o conteúdo cresce muito mais.",
        check:
          "await width(1200); const f = box($('.filtros')); const p = box($('.produtos')); return f.right <= p.left && Math.abs(f.top - p.top) < 1 && f.width > 215 && f.width < 270",
      },
      {
        name: "em 360 px os filtros ficam em cima, na largura toda",
        hint: "Sem espaço para os dois, a fila precisa poder quebrar.",
        check:
          "await width(360); const f = box($('.filtros')); const p = box($('.produtos')); return f.bottom <= p.top && Math.abs(f.width - p.width) < 1",
      },
      {
        name: "em 1200 px os três cartões ficam na mesma fileira",
        hint: "A grade de cartões é a linha com `auto-fit` e `minmax()`.",
        check:
          "await width(1200); const topos = $$('.cartao').map((c) => Math.round(box(c).top)); const lados = new Set($$('.cartao').map((c) => Math.round(box(c).left))); return new Set(topos).size === 1 && lados.size === 3",
      },
      {
        name: "textos e botões se alinham entre os cartões",
        hint: "O cartão precisa usar as linhas do pai: `subgrid`, e um `span` com o número de partes.",
        check:
          "await width(1200); const reto = (s) => { const t = $$(s).map((e) => box(e).top); return Math.max(...t) - Math.min(...t) < 1; }; return reto('.cartao p') && reto('.cartao button')",
      },
      {
        name: "em 320 px nada vaza para o lado",
        hint: "O piso da coluna não pode passar de `100%`.",
        check: "await width(320); return document.documentElement.scrollWidth <= innerWidth",
      },
      {
        name: "sem `@media` e sem altura fixa",
        check:
          "return [...document.styleSheets].every((s) => [...s.cssRules].every((r) => !(r instanceof CSSMediaRule) && !r.style?.height))",
      },
    ],
    hints: [
      "São duas receitas, uma dentro da outra: barra lateral que desce em `.pagina`, grade de cartões em `.produtos`.",
      "`.produtos` é item da fila de fora e contêiner da grade de dentro ao mesmo tempo. Ele aceita `flex` e `display: grid` juntos.",
      "No cartão: `display: grid; grid-row: span 3; grid-template-rows: subgrid;`",
    ],
    explain:
      "Cada decisão veio de uma relação: a barra parte de 14rem, o conteúdo leva a sobra, a coluna tem piso, o cartão usa as linhas do pai. Nenhum número depende do texto que está ali hoje, então um título de quatro linhas ou um cartão a mais não quebram nada.",
  },
  recap: [
    "Tamanho vindo do conteúdo pede Flexbox. Tamanho vindo da estrutura pede Grid.",
    "`flex: 1` reparte o espaço inteiro. `flex: auto` dá o tamanho do conteúdo e reparte só a sobra.",
    "Página que rola para o lado tem um filho que não consegue encolher: `min-width: 0` ou `minmax(0, 1fr)`.",
    "`repeat(auto-fit, minmax(min(100%, 16rem), 1fr))` é a grade que decide sozinha quantas colunas tem.",
    "Com `subgrid` os cartões vizinhos usam as mesmas linhas e se alinham sem altura fixa.",
    "Leitura e foco seguem o HTML. `order` só muda o desenho.",
  ],
};
