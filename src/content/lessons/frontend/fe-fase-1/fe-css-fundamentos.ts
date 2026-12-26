import type { Lesson } from "@/domain/lesson";

const FICHA_HTML = `<article class="ficha">
  <p class="selo">Torra média</p>
  <h1 class="nome">Serra do Caparaó</h1>
  <p class="texto">
    Colhido a mais de mil metros, seco devagar no terreiro e torrado na terça. Na xícara,
    lembra caramelo, casca de laranja e um fim de cacau que demora a ir embora. Vai bem no
    coador de pano, com a água pouco antes de ferver.
  </p>
</article>
`;
const FICHA_BASE = `*,
*::before,
*::after {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #3b2417;
  background: #f6ead9;
}
.nome {
  margin: 0.75rem 0;
  line-height: 1.1;
  font-family: Georgia, serif;
}
.texto {
  margin: 0;
}
.selo {
  width: fit-content;
  margin: 0;
  border-radius: 999px;
  color: #fff;
  background: #9a3412;
}

/* Daqui para baixo é com você. */
`;

const TOPO_HTML = `<header class="topo">
  <strong>Torra da Serra</strong>
  <div class="grupo">
    <button type="button" aria-expanded="true">Cafés</button>
    <ul class="menu">
      <li><a href="#">Em grão</a></li>
      <li><a href="#">Moído para coador</a></li>
      <li><a href="#">Descafeinado</a></li>
    </ul>
  </div>
</header>

<ul class="vitrine">
  <li class="cartao">
    <div class="foto"></div>
    <span class="selo">Safra nova</span>
    <p>Serra do Caparaó</p>
  </li>
  <li class="cartao">
    <div class="foto"></div>
    <span class="selo">Últimos sacos</span>
    <p>Chapada de Minas</p>
  </li>
</ul>
`;
const TOPO_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #3b2417;
  background: #f6ead9;
}
.topo {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.75rem 1rem;
  color: #fff;
  background: #3b2417;
}
.grupo {
  position: relative;
}
.grupo button {
  padding: 0.25rem 0.75rem;
  border: 1px solid #fde68a;
  border-radius: 999px;
  font: inherit;
  color: #fde68a;
  background: none;
}
.menu a {
  color: #7c2d12;
}
.menu {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 9999;
  width: 13rem;
  margin: 0.5rem 0 0;
  padding: 0.5rem 1rem;
  border-radius: 12px;
  list-style: none;
  background: #fffaf3;
  box-shadow: 0 8px 24px rgb(59 36 23 / 0.35);
}
.menu li {
  padding-block: 0.75rem;
}
.vitrine {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 14rem));
  gap: 1rem;
  margin: 0;
  padding: 1rem;
  list-style: none;
}
.cartao {
  position: relative;
  padding: 0.5rem;
  border-radius: 16px;
  background: #fffaf3;
}
.foto {
  height: 9rem;
  border-radius: 10px;
  background: linear-gradient(#c2410c, #7c2d12);
}
.selo {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 5;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  background: #fde68a;
}
`;

const CAFE_HTML = `<main id="loja">
  <article class="cartao">
    <div class="foto">
      <svg viewBox="0 0 200 150" aria-hidden="true">
        <path fill="#7c2d12" d="M62 34h76l10 100H52z" />
        <path fill="#fde68a" d="M62 34h76l2 18H60zM72 74h56v36H72z" />
        <path fill="none" stroke="#7c2d12" stroke-width="4" d="M86 98c0-16 28-16 28-10s-16 8-28 10z" />
      </svg>
      <span class="selo">Safra nova</span>
    </div>
    <div class="info">
      <h2>Serra do Caparaó</h2>
      <p>Caramelo, casca de laranja e um fim de cacau.</p>
      <a class="botao" href="#sacola">Pôr na sacola</a>
    </div>
  </article>
</main>
`;
const CAFE_BASE = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #3b2417;
  background: #f6ead9;
}
#loja {
  padding: 16px;
}
#loja a {
  color: #9a3412;
}
.cartao {
  width: 340px;
  height: 440px;
  margin-inline: auto;
  border: 8px solid #c2410c;
  border-radius: 24px;
  overflow: clip;
  background: #c2410c;
}
.foto {
  background: #ea580c;
}
.foto svg {
  display: block;
  width: 100%;
}
.selo {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 9999;
  padding: 0.25em 0.75em;
  border-radius: 999px;
  font-weight: 700;
  background: #fde68a;
}
.info {
  padding: 0 20px 24px;
  background: #fffaf3;
}
.info h2 {
  margin: 24px 0 8px;
  font-family: Georgia, serif;
  font-size: 28px;
  line-height: 1.1;
}
.info p {
  margin: 0 0 20px;
}
.botao {
  display: block;
  height: 48px;
  padding: 12px;
  border-radius: 12px;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  color: #fff;
  background: #9a3412;
}
`;

export const lesson: Lesson = {
  topicId: "fe-css-fundamentos",
  opening:
    "O botão da loja de cafés devia ter letra branca. Você escreve `.botao { color: white }`, salva, recarrega: continua marrom sobre marrom. Acrescenta `!important` e funciona. Na semana seguinte alguém precisa daquela letra preta num fundo claro, e agora só outro `!important` resolve. Quem decidiu que o marrom ganhava?",
  goal: "No fim você diz qual regra vence um conflito antes de abrir o navegador, faz a conta do tamanho de uma caixa e conserta um cartão que desmonta com texto maior, sem `!important` e sem altura fixa.",
  chapters: [
    {
      id: "quem-ganha",
      title: "Quem ganha a briga",
      covers: [
        "fe-css-fundamentos--ordem-da-cascata",
        "fe-css-fundamentos--especificidade-em-tres-colunas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Na folha da loja havia outra linha: `#loja a { color: #9a3412 }`. Duas regras querem mandar na mesma propriedade do mesmo link, e o navegador precisa escolher. Ele não sorteia. Percorre uma fila de perguntas, sempre a mesma, e para na primeira que separa as duas. Essa fila é a cascata.",
        },
        {
          k: "diagrama",
          caption: "A fila da cascata. Só o empate leva à pergunta de baixo.",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "origem", label: "Origem e `!important`", hint: "sua folha, navegador" },
              { id: "style", label: "Atributo `style`", hint: "vence os seletores" },
              { id: "camada", label: "Camada", hint: "`@layer`" },
              { id: "peso", label: "Especificidade", hint: "quase tudo acaba aqui", accent: true },
              { id: "scope", label: "Raiz de `@scope` mais perto" },
              { id: "ordem", label: "Quem aparece por último" },
            ],
            edges: [
              { from: "origem", to: "style", label: "empate" },
              { from: "style", to: "camada", label: "empate" },
              { from: "camada", to: "peso", label: "empate" },
              { from: "peso", to: "scope", label: "empate" },
              { from: "scope", to: "ordem", label: "empate" },
            ],
          },
        },
        {
          k: "texto",
          text: "O `!important` fura a fila logo na primeira pergunta, e é por isso que ele resolve hoje e atrapalha amanhã: a próxima pessoa só vence com outro. A última pergunta também engana. Muita gente acha que a regra de baixo sempre ganha, mas a posição só conta quando todo o resto empatou.",
        },
        {
          k: "texto",
          text: "Origem quer dizer de quem é a folha: do navegador, da pessoa que está lendo ou sua. Em regra comum, a sua vence. Com `!important` essa ordem se inverte, e é de propósito: quem precisa de letra grande ou de contraste forte pode impor a própria folha, e você não passa por cima dela.",
        },
        {
          k: "texto",
          text: "Na prática, a maioria dos conflitos morre na especificidade. São três colunas. A primeira conta os IDs. A segunda conta classes, atributos como `[type]` e pseudoclasses como `:hover`. A terceira conta nomes de elemento e pseudoelementos. Compare da esquerda para a direita, como quem compara 1-0-1 com 0-9-9: um ID vence nove classes, porque a primeira coluna já decidiu.",
        },
        {
          k: "texto",
          text: "Quatro pseudoclasses fogem da regra. `:where()` vale zero, com tudo o que tiver dentro. `:is()`, `:not()` e `:has()` não somam nada por si, mas emprestam o peso do argumento mais forte da lista. Assim, `:is(#menu, .nav) a` vale 1-0-1 até para um link que está em `.nav` e longe de qualquer `#menu`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "placar-dos-seletores",
            kind: "lacunas",
            level: "aquecimento",
            title: "O placar dos seletores",
            prompt:
              "Escreva a especificidade de cada seletor no formato `0-0-0`: IDs, depois classes, depois elementos.",
            lang: "css",
            template: `#menu a               /* {{1}} */
.nav .item a          /* {{2}} */
a:hover               /* {{3}} */
:where(#menu) .item   /* {{4}} */
.cartao:has(#promo)   /* {{5}} */`,
            blanks: [
              { accept: ["1-0-1", "1,0,1", "1, 0, 1", "1 0 1", "101"] },
              { accept: ["0-2-1", "0,2,1", "0, 2, 1", "0 2 1", "021"] },
              { accept: ["0-1-1", "0,1,1", "0, 1, 1", "0 1 1", "011"] },
              { accept: ["0-1-0", "0,1,0", "0, 1, 0", "0 1 0", "010"] },
              { accept: ["1-1-0", "1,1,0", "1, 1, 0", "1 1 0", "110"] },
            ],
            hints: [
              "O espaço entre as partes não vale nada. Conte só IDs, classes e elementos.",
              "`:hover` conta como classe. `:where()` zera o que está dentro dele.",
              "`:has(#promo)` empresta o peso do ID, e `.cartao` soma na coluna do meio.",
            ],
            explain:
              "O último pega muita gente: `:has()` parece uma pergunta inocente e trouxe um ID para dentro da conta. No trabalho você quase nunca calcula à mão, porque o DevTools mostra o placar quando o mouse passa sobre o seletor. Mas é a conta que explica por que a sua regra perdeu.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-cor-vence",
            kind: "prever",
            level: "pratica",
            title: "Que cor o link tem?",
            prompt:
              "Percorra a fila inteira para o link do comentário e escreva só o nome da cor que aparece. Regra fora de camada vence regra dentro de camada.",
            lang: "css",
            code: `/* <main id="loja">
     <article class="cartao">
       <a class="comprar" href="#">Comprar</a>
     </article>
   </main> */

@layer base {
  #loja a { color: navy; }
}
.cartao .comprar { color: crimson; }
.cartao a { color: green; }
.comprar { color: orange; }`,
            accept: ["crimson"],
            hints: [
              "Comece eliminando: qual das quatro regras sai na pergunta sobre camada?",
              "Entre as três que sobram, faça o placar. A de baixo só ganharia se houvesse empate.",
            ],
            explain:
              "A regra com ID sai primeiro, porque está numa camada e as outras não. Sobram 0-2-0, 0-1-1 e 0-1-0, e vence a primeira, que é `crimson`. A última linha do arquivo perdeu duas vezes. É esse o raciocínio que evita o `!important`: descubra em que pergunta você perdeu e mexa nela.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Perdeu para um ID?",
          text: "Baixe a força do outro em vez de aumentar a sua. Se a folha é sua, troque o ID por uma classe ou escreva `:where(#loja) a`, que acerta o mesmo link com peso 0-0-1. Se é de uma biblioteca, ponha a folha dela numa camada. Uma classe por regra costuma bastar no resto do arquivo.",
        },
      ],
    },
    {
      id: "de-pai-para-filho",
      title: "De pai para filho",
      covers: ["fe-css-fundamentos--heranca", "fe-css-fundamentos--unidades-por-intencao"],
      blocks: [
        {
          k: "texto",
          text: "Quando nenhuma regra fala de uma propriedade, algumas vêm do elemento pai. São as de texto: cor, fonte, tamanho da letra, altura da linha. Por isso basta escolher a fonte no `body`. Margem, borda e fundo não passam, e ainda bem: uma borda no `article` desenharia caixas em volta de cada palavra em negrito.",
        },
        {
          k: "tabela",
          caption: 'Quatro jeitos de dizer "volte ao normal"',
          head: ["Valor", "`color` num link", "`display` numa `div`"],
          rows: [
            ["`inherit`", "a cor do pai", "o `display` do pai"],
            ["`initial`", "preto, o valor de fábrica da propriedade", "`inline`, idem"],
            ["`unset`", "a cor do pai, porque cor se herda", "`inline`, porque `display` não"],
            ["`revert`", "o azul de link do navegador", "`block`, como o navegador faz"],
          ],
        },
        {
          k: "texto",
          text: "`initial` surpreende porque ignora o elemento: devolve o valor de fábrica da propriedade, e uma `div` com `display: initial` vira texto corrido. Quem quer desfazer o próprio CSS quase sempre quer `revert`.",
        },
        {
          k: "texto",
          text: "A herança também explica as unidades. Cada uma pergunta o tamanho a alguém diferente, e a boa escolha é perguntar a quem interessa.",
        },
        {
          k: "tabela",
          caption: "A quem cada unidade pergunta",
          head: ["Unidade", "Olha para", "Boa para"],
          rows: [
            ["`rem`", "a letra da raiz, que segue a preferência da pessoa", "texto e espaços"],
            [
              "`em`",
              "a letra do próprio elemento; em `font-size`, a do pai",
              "respiro que cresce junto com a letra",
            ],
            [
              "`ch`",
              "a largura do `0` na fonte usada, não a das letras",
              "limitar o comprimento da linha",
            ],
            ["`%`", "o contêiner", "larguras relativas"],
            ["`dvh`", "a altura visível da janela, agora", "seção de tela cheia"],
            ["`px`", "ninguém", "borda e detalhe fino"],
          ],
        },
        {
          k: "texto",
          text: "Duas dessas enganam. O `em` em `font-size` se acumula: uma lista com `0.9em` dentro de outra lista igual encolhe duas vezes, porque cada uma parte da letra do pai. E o `ch` não conta caracteres. O zero é mais largo que a maioria das letras, então uma linha de `55ch` leva perto de 65 letras nas fontes comuns, e uma de `70ch` passa de 80. Escreva o limite e conte uma linha de verdade.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`html { font-size: 16px }`",
          text: "Parece inofensivo, já que 16 é o padrão. Só que muita gente aumenta a letra padrão no navegador, e essa linha ignora o pedido: todos os `rem` da página voltam a partir de 16. Deixe a raiz sem tamanho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ficha-que-acompanha",
            kind: "web",
            level: "pratica",
            title: "A ficha que acompanha a letra",
            prompt:
              "Escolha a unidade de cada medida:\n- o nome do café tem 32 px na letra padrão e dobra se a pessoa dobrar a letra do navegador\n- o respiro do selo (`padding`) cresce junto com a letra do próprio selo\n- numa tela larga, a linha mais comprida do texto tem de 40 a 70 caracteres, contando os espaços\n- numa tela de 320 px, o texto cabe inteiro",
            editable: ["css"],
            starter: {
              html: FICHA_HTML,
              css: `${FICHA_BASE}.nome {
  font-size: 32px;
}
.selo {
  font-size: 0.875rem;
  padding: 4px 12px;
}
.texto {
  width: 100%;
}
`,
              js: "",
            },
            solution: {
              html: FICHA_HTML,
              css: `${FICHA_BASE}.nome {
  font-size: 2rem;
}
.selo {
  font-size: 0.875rem;
  padding: 0.3em 0.9em;
}
.texto {
  max-width: 55ch;
}
`,
              js: "",
            },
            tests: [
              {
                name: "o nome tem 32 px na letra padrão e 64 px na letra dobrada",
                hint: "Qual unidade pergunta o tamanho à raiz da página?",
                check:
                  "const t = () => parseFloat(css('.nome', 'font-size')); const antes = t(); document.documentElement.style.fontSize = '200%'; return Math.abs(antes - 32) < 0.5 && Math.abs(t() - 64) < 1",
              },
              {
                name: "o respiro do selo cresce com a letra do selo",
                hint: "`rem` olharia para a raiz. Aqui quem manda é a letra do próprio elemento.",
                check:
                  "const s = $('.selo'); const lados = () => ['top', 'right', 'bottom', 'left'].map((l) => parseFloat(css(s, 'padding-' + l)) / parseFloat(css(s, 'font-size'))); const antes = lados(); s.style.fontSize = '40px'; return antes[3] > 0.1 && lados().every((n, i) => Math.abs(n - antes[i]) < 0.02)",
              },
              {
                name: "em 1280 px a linha mais comprida tem de 40 a 70 caracteres",
                hint: "`ch` é a largura do zero, e quase toda letra é mais estreita. Se passou de 70, baixe o número.",
                check:
                  "await width(1280); const n = Math.max(...linesOf('.texto').map((l) => l.trim().length)); return n >= 40 && n <= 70",
              },
              {
                name: "em 320 px o texto cabe na tela",
                check:
                  "await width(320); return document.documentElement.scrollWidth <= innerWidth && box('.texto').right <= innerWidth",
              },
            ],
            hints: [
              "São três medidas e três unidades diferentes: raiz, próprio elemento e largura do zero.",
              "32 dividido por 16 dá o valor em `rem`. No selo, use `em`.",
              "`.texto { max-width: 55ch; }`, sem `width`. O 55 é menor que 70 de propósito.",
            ],
            explain:
              "Cada medida ficou presa a quem importa para ela. O teste dobrou a letra da raiz, que é o que acontece quando alguém muda a preferência no navegador, e o nome obedeceu. Com `32px` ele teria ficado parado, e a tela pareceria certa para todo mundo menos para quem pediu ajuda. No texto, `55ch` deu linhas de menos de 70 letras. A conta muda com a fonte: numa serifada como a Georgia, o mesmo valor passa disso.",
          },
        },
      ],
    },
    {
      id: "a-conta-da-caixa",
      title: "A conta da caixa",
      covers: ["fe-css-fundamentos--modelo-de-caixa", "fe-css-fundamentos--colapso-de-margens"],
      blocks: [
        {
          k: "texto",
          text: "Todo elemento é uma caixa com quatro partes, de dentro para fora: conteúdo, `padding`, borda e margem. O fundo pinta até a borda. A margem é o espaço que a caixa pede aos vizinhos e nunca tem cor. A confusão está em `width`: de fábrica, ela mede só o conteúdo, e o resto é somado por fora.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-borda-a-borda",
            kind: "numero",
            level: "aquecimento",
            title: "De borda a borda",
            prompt:
              "Um cartão tem `width: 320px`, `padding: 24px` e `border: 2px solid`, sem mais nada na folha. Quantos pixels ele ocupa de borda a borda?",
            answer: 372,
            tolerance: 0.5,
            unit: "px",
            hints: [
              "`padding` e borda existem dos dois lados.",
              "320 do conteúdo, mais duas vezes 24, mais duas vezes 2.",
            ],
            explain:
              "Dá 372, e num celular de 360 px o cartão vaza. Com `box-sizing: border-box`, os 320 passam a incluir `padding` e borda, e quem encolhe é o conteúdo, para 268. Por isso quase todo projeto começa com `*, *::before, *::after { box-sizing: border-box }`: a largura que você escreve é a que aparece.",
          },
        },
        {
          k: "texto",
          text: "A outra surpresa são as margens de cima e de baixo. No fluxo normal elas se fundem: entre um título com 24 px embaixo e um parágrafo com 16 px em cima, sobram 24, a maior das duas. A fusão também atravessa o pai. Se o primeiro filho tem margem no topo e o pai não tem `padding`, borda nem texto antes dele, a margem escapa e empurra o pai inteiro. É aquela faixa de fundo que aparece acima da caixa e que ninguém pediu.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Segure a margem dentro do pai",
          code: ".info {\n  padding-top: 24px;\n  background: #fffaf3;\n}\n.info h2 {\n  margin-top: 0;\n}",
          notes: [
            { from: 2, text: "O espaço passou a ser do pai, e o fundo dele pinta esse pedaço." },
            {
              from: 6,
              text: "Sem margem no topo, não há o que escapar. Se você precisa dela, `display: flow-root` em `.info` cria um limite que a margem não atravessa.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "margem-na-grade",
            kind: "numero",
            level: "pratica",
            title: "Mudou o pai, mudou a distância",
            prompt:
              "O título tem `margin-bottom: 24px` e o parágrafo logo abaixo tem `margin-top: 16px`. Eles estavam a 24 px um do outro. Alguém pôs `display: grid` no pai, sem `gap`, e não mexeu em mais nada. Quantos pixels os separam agora?",
            answer: 40,
            tolerance: 0.5,
            unit: "px",
            hints: [
              "A fusão só acontece entre blocos no fluxo normal. Os filhos de uma grade estão no fluxo normal?",
              "Sem fusão, as duas margens valem inteiras.",
            ],
            explain:
              "Em Grid e Flexbox as margens não se fundem, então 24 e 16 somam 40. Quem não sabe disso passa a tarde caçando 16 px. O jeito de esquecer o assunto é tirar as margens dos filhos e usar `gap` no pai.",
          },
        },
      ],
    },
    {
      id: "deixe-crescer",
      title: "Deixe crescer",
      covers: ["fe-css-fundamentos--tamanho-e-fluxo"],
      blocks: [
        {
          k: "texto",
          text: "Sem nenhum CSS de layout, a página já se arruma: bloco ocupa a largura toda e empilha, elemento de linha acompanha o texto, e a altura sai do conteúdo. Isso é o fluxo normal, e ele funciona com qualquer texto. Cada medida fixa que você escreve tira um pedaço dessa liberdade.",
        },
        {
          k: "comparacao",
          left: {
            title: "Trava o tamanho",
            verdict: "evite",
            text: "Um nome com duas linhas a mais passa por cima do que vem depois.",
            code: { lang: "css", code: ".cartao {\n  width: 340px;\n  height: 440px;\n}" },
          },
          right: {
            title: "Dá um limite",
            verdict: "prefira",
            text: "Encolhe quando falta espaço e cresce quando o texto pede.",
            code: { lang: "css", code: ".cartao {\n  max-width: 340px;\n  min-height: 440px;\n}" },
          },
        },
        {
          k: "pense",
          question:
            "Um botão tem `height: 48px` para ser fácil de tocar. Alguém aumenta a letra para 200% e o rótulo passa a ocupar duas linhas. O que essa pessoa vê? Como manter os 48 px sem causar isso?",
          answer:
            "O fundo do botão continua com 48 px e a segunda linha sai por baixo, em cima do que vier depois. Com `min-height: 48px` a garantia do toque é a mesma, e a caixa cresce quando o texto pede. Quase toda altura que você escreve quer dizer `no mínimo isto`.",
        },
      ],
    },
    {
      id: "fora-do-fluxo",
      title: "Fora do fluxo e por cima",
      covers: [
        "fe-css-fundamentos--posicionamento",
        "fe-css-fundamentos--contexto-de-empilhamento",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando você posiciona algo com `top` e `right`, a pergunta é: a partir de quem? Com `absolute`, do ancestral posicionado mais próximo, isto é, o primeiro com `position` diferente de `static`. Se nenhum tiver, vale a página, e o selo do cartão vai parar no canto da tela. Daí o par clássico: `position: relative` no pai, `absolute` no filho.",
        },
        {
          k: "texto",
          text: "`fixed` mede a partir da janela, a não ser que um ancestral tenha `transform` ou `filter`: aí ele assume o lugar dela. `sticky` anda com a página e gruda ao chegar no `top` que você definiu, dentro do ancestral de rolagem mais próximo. Um `overflow` com `hidden`, `auto` ou `scroll` no caminho cria esse ancestral, mesmo sem barra nenhuma à vista. O `clip` corta sem criar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "barra-que-nao-gruda",
            kind: "achar-linha",
            level: "pratica",
            title: "A barra que não gruda",
            prompt:
              "A `.barra` devia ficar presa no alto da janela enquanto a página rola, e vai embora com o resto. Ela está direto dentro de `.pagina`, e a `.lista` vem depois dela. Uma linha causa o problema. Qual?",
            lang: "css",
            code: `.pagina {
  max-width: 70rem;
  margin-inline: auto;
  overflow-x: hidden;
}
.barra {
  position: sticky;
  top: 0;
  background: white;
}
.lista {
  max-height: 60dvh;
  overflow-y: auto;
}`,
            lines: [4],
            hints: [
              "Suba da `.barra` para os ancestrais e procure `overflow`.",
              "A `.lista` tem `overflow`, mas é irmã da barra, não ancestral.",
            ],
            explain:
              "O `overflow-x: hidden` transformou `.pagina` no ancestral de rolagem da barra. Só que `.pagina` não rola, quem rola é a janela, então a barra nunca chega ao ponto de grudar. Trocar por `overflow-x: clip` corta o excesso sem criar o problema, e melhor ainda é descobrir quem estava vazando.",
          },
        },
        {
          k: "texto",
          text: "Agora a sobreposição. `z-index` parece um ranking da página inteira, e o menu com 9999 devia ganhar de um selo com 5. Só que os números são comparados dentro de um grupo, o contexto de empilhamento. Para quem está fora, o grupo inteiro tem uma altura só. Se o cabeçalho está atrás dos cartões, tudo o que mora nele está também, não importa o número.",
        },
        {
          k: "diagrama",
          caption:
            "De cima para baixo, quem está na frente. O 9999 só compete dentro do cabeçalho.",
          diagram: {
            type: "camadas",
            layers: [
              {
                label: "Cartões e selos",
                text: "vêm depois no HTML, e o selo ainda tem `z-index: 5`",
              },
              {
                label: "Cabeçalho",
                text: "`position: sticky`, sem `z-index`: um grupo na altura 0",
                accent: true,
              },
              { label: "Menu, dentro do cabeçalho", text: "`z-index: 9999` preso ali" },
            ],
          },
        },
        {
          k: "texto",
          text: "Criam grupo: `position` com `z-index`, `sticky` e `fixed` sempre, `opacity` menor que 1, `transform`, `filter`. Dá para criar um de propósito com `isolation: isolate`, que não muda mais nada. É a ferramenta certa para um componente que empilha coisas por dentro e não deve se meter com o resto da página.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "menu-por-baixo",
            kind: "web",
            level: "pratica",
            title: "O menu por baixo dos cartões",
            prompt:
              "O menu está aberto e os cartões, com selo e tudo, aparecem por cima dele. Conserte sem corrida de números:\n- o menu continua aberto, e nada aparece por cima dele\n- nenhum `z-index` da página passa de 1\n- os selos continuam por cima das fotos, e os cartões ainda recebem clique",
            editable: ["css"],
            starter: { html: TOPO_HTML, css: TOPO_CSS, js: "" },
            solution: {
              html: TOPO_HTML,
              css: TOPO_CSS.replace("  top: 0;\n", "  top: 0;\n  z-index: 1;\n")
                .replace("  z-index: 9999;\n", "")
                .replace("  gap: 1rem;\n", "  gap: 1rem;\n  isolation: isolate;\n")
                .replace("  z-index: 5;\n", "  z-index: 1;\n"),
              js: "",
            },
            tests: [
              {
                name: "nada aparece por cima do menu",
                hint: "Quem precisa subir é o cabeçalho inteiro, porque o menu está preso no grupo dele.",
                check:
                  "const m = $('.menu'); const b = box(m); if (b.height < 100) return false; for (let x = b.left + 14; x < b.right - 14; x += 10) for (let y = b.top + 14; y < b.bottom - 14; y += 10) if (!m.contains(document.elementFromPoint(x, y))) return false; return true",
              },
              {
                name: "nenhum `z-index` passa de 1",
                hint: "Olhe também o menu e o selo. Com `isolation: isolate` na vitrine, o número do selo só vale lá dentro.",
                check: "return $$('body *').every((e) => !(parseInt(css(e, 'z-index'), 10) > 1))",
              },
              {
                name: "os selos continuam por cima das fotos, ao alcance do clique",
                hint: "Um `z-index` negativo na vitrine manda os cartões para trás do `body`, e o clique não chega neles.",
                check:
                  "$('.menu').style.display = 'none'; return $$('.cartao').every((c) => { const s = c.querySelector('.selo'); const b = box(s); const f = box(c.querySelector('.foto')); return b.top >= f.top && b.right <= f.right && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === s; })",
              },
            ],
            hints: [
              "Compare os grupos, e não os números de dentro: cabeçalho contra vitrine.",
              "O `.topo` já é um grupo. Falta ele ter uma altura maior que a da vitrine.",
              "`.topo { z-index: 1 }`, `.vitrine { isolation: isolate }`, e nada de 9999 nem de 5.",
            ],
            explain:
              "Dois grupos, uma comparação: cabeçalho em 1, vitrine em 0. O que acontece dentro de cada um deixou de vazar. Quando a janela precisa ficar acima de tudo, `<dialog>` com `showModal()` nem entra nessa conta, porque o navegador a desenha numa camada própria, por cima da página.",
          },
        },
      ],
    },
    {
      id: "da-queixa-a-causa",
      title: "Da queixa à causa",
      covers: ["fe-css-fundamentos--transbordamento-e-depuracao"],
      blocks: [
        {
          k: "texto",
          text: "Uma palavra comprida, como um endereço de site, não quebra sozinha e empurra a página para o lado. `overflow-wrap: anywhere` deixa cortá-la quando não houver outro jeito. Para achar quem está vazando, acenda tudo por um instante com `* { outline: 1px solid red }`. Use `outline`, e não `border`, porque ele desenha sem ocupar espaço e não muda o que você quer medir.",
        },
        {
          k: "texto",
          text: "O resto se lê no DevTools. Na aba Styles, declaração riscada perdeu na cascata ou tem erro de escrita. Declaração esmaecida com um ícone ao lado venceu, mas não faz efeito naquele elemento, e o ícone conta o motivo. A aba Computed responde à pergunta final: que valor ficou e de que regra ele veio.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "propriedade-apagada",
            kind: "quiz",
            level: "pratica",
            title: "Apagada, mas sem risco",
            prompt:
              "Você quer centralizar o botão do cartão. No DevTools, a linha `justify-content: center` de `.cartao` aparece esmaecida, com um ícone, sem risco. O botão não se mexe. Qual é o próximo passo?",
            options: [
              {
                text: "Pôr `display: flex` ou `display: grid` no `.cartao`",
                correct: true,
                feedback:
                  "A declaração venceu e não tem onde agir: `justify-content` só trabalha num contêiner flexível ou de grade.",
              },
              {
                text: "Aumentar a especificidade do seletor `.cartao`",
                correct: false,
                feedback:
                  "Isso serve para declaração riscada, que perdeu para outra. Esta não tem concorrente.",
              },
              {
                text: "Acrescentar `!important` à linha",
                correct: false,
                feedback:
                  "Ela já venceu a cascata. Com mais força, continuaria sem efeito, e agora com um `!important` para alguém limpar.",
              },
              {
                text: "Limpar o cache, porque o navegador está com a folha antiga",
                correct: false,
                feedback:
                  "Se a folha fosse antiga, a linha nem apareceria no painel. Ela chegou e foi lida.",
              },
            ],
            hints: [
              "Riscada e esmaecida contam histórias diferentes. Qual das duas fala de concorrência entre regras?",
            ],
            explain:
              "Riscado quer dizer que outra regra ganhou. Esmaecido com ícone quer dizer que a propriedade não combina com o elemento do jeito que ele está. Separar os dois casos evita meia hora mexendo em seletor quando o problema era o `display`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "cartao-do-cafe",
            kind: "web",
            level: "pratica",
            title: "O cartão que aguenta o nome comprido",
            prompt:
              "Esta folha tem seis defeitos. Antes de mexer, olhe a prévia e diga a causa de cada um. No fim:\n- os textos do botão e do selo têm contraste de 4,5 ou mais, sem `!important`\n- o selo fica a 12 px do topo e da direita da foto\n- a foto encosta na parte clara, com pelo menos 8 px entre ela e o nome\n- o cartão tem 340 px contando a borda, e encolhe para caber em 320 px de tela\n- o nome tem 28 px e cresce com a letra da pessoa\n- um nome comprido com letra em 200% não corta nem vaza nada",
            editable: ["css"],
            starter: { html: CAFE_HTML, css: CAFE_BASE, js: "" },
            solution: {
              html: CAFE_HTML,
              css: `*,
*::before,
*::after {
  box-sizing: border-box;
}
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #3b2417;
  background: #f6ead9;
}
#loja {
  padding: 16px;
}
:where(#loja) a {
  color: #9a3412;
}
.cartao {
  max-width: 340px;
  margin-inline: auto;
  border: 8px solid #c2410c;
  border-radius: 24px;
  overflow: clip;
  overflow-wrap: anywhere;
  background: #c2410c;
}
.foto {
  position: relative;
  background: #ea580c;
}
.foto svg {
  display: block;
  width: 100%;
}
.selo {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 0.25em 0.75em;
  border-radius: 999px;
  font-weight: 700;
  background: #fde68a;
}
.info {
  padding: 24px 20px;
  background: #fffaf3;
}
.info h2 {
  margin: 0 0 8px;
  font-family: Georgia, serif;
  font-size: 1.75rem;
  line-height: 1.1;
}
.info p {
  margin: 0 0 20px;
}
.botao {
  display: block;
  padding: 12px;
  border-radius: 12px;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  color: #fff;
  background: #9a3412;
}
`,
              js: "",
            },
            tests: [
              {
                name: "os textos do botão e do selo têm contraste de 4,5 ou mais",
                hint: "Faça o placar: `#loja a` contra `.botao`. Baixe a força de quem vence.",
                check: "return contrast('.botao') >= 4.5 && contrast('.selo') >= 4.5",
              },
              {
                name: "nenhuma declaração usa `!important`",
                check:
                  "return [...document.styleSheets].every((s) => [...s.cssRules].every((r) => !r.cssText.includes('!important')))",
              },
              {
                name: "o selo fica a 12 px do topo e da direita da foto",
                hint: "`absolute` mede a partir do ancestral posicionado mais próximo. Hoje não há nenhum.",
                check:
                  "const f = box('.foto'); const s = box('.selo'); return Math.abs(f.right - s.right - 12) < 1 && Math.abs(s.top - f.top - 12) < 1",
              },
              {
                name: "a foto encosta na parte clara",
                hint: "A faixa é uma margem que escapou do pai. Qual filho vem primeiro dentro de `.info`?",
                check:
                  "return Math.abs(box('.info').top - box('.foto').bottom) < 1 && box('.info h2').top - box('.info').top >= 8",
              },
              {
                name: "340 px com a borda, e cabe em 320 px de tela",
                hint: "São dois ajustes: a conta da caixa inclui a borda, e a largura vira limite.",
                check:
                  "const larga = box('.cartao').width; await width(320); const c = box('.cartao'); return Math.abs(larga - 340) < 1 && c.left >= 0 && c.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth",
              },
              {
                name: "o nome tem 28 px e cresce quando a pessoa aumenta a letra",
                hint: "Troque a unidade do tamanho do nome por uma que olhe para a raiz.",
                check:
                  "const t = () => parseFloat(css('.info h2', 'font-size')); const antes = t(); document.documentElement.style.fontSize = '200%'; return Math.abs(antes - 28) < 0.5 && Math.abs(t() / antes - 2) < 0.05",
              },
              {
                name: "nome comprido com letra em 200% não corta nem vaza",
                hint: "Procure duas alturas fixas. Depois, dê à palavra comprida permissão para quebrar.",
                check:
                  "document.documentElement.style.fontSize = '200%'; $('.info h2').textContent = 'Fazenda Paranapiacabaense da Mantiqueira, lote especial da colheita de inverno, peneira 17'; await width(320); const c = $('.cartao'); const b = $('.botao'); const dentro = [...c.querySelectorAll('.info *')].every((e) => box(e).right <= box('.info').right + 1 && e.scrollWidth <= e.clientWidth + 1); return dentro && b.scrollHeight <= b.clientHeight + 1 && box(b).bottom <= box('.info').bottom && box('.info').bottom <= box(c).bottom && document.documentElement.scrollWidth <= innerWidth",
              },
            ],
            hints: [
              "Vá de cima para baixo na lista do enunciado. Cada item é uma causa só, e quatro deles se resolvem mudando uma linha.",
              "`:where(#loja) a`, `position: relative` na `.foto`, e o espaço do topo de `.info` como `padding` em vez de margem do `h2`.",
              "Apague as duas alturas, troque `width` por `max-width`, some `box-sizing: border-box`, `1.75rem` no `h2` e `overflow-wrap: anywhere` no `.cartao`.",
            ],
            explain:
              "Nenhum conserto brigou com outro, porque cada um atacou a causa: força do seletor, referência da posição, margem que escapa, conta da caixa, unidade e altura presa. Guarde o último teste para o resto da vida. Nome comprido com letra em 200% derruba mais telas do que qualquer celular estranho.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "quatro-queixas",
    kind: "achar-linha",
    level: "desafio",
    title: "Quatro queixas, quatro linhas",
    prompt:
      "Esta folha está no ar e recebeu quatro queixas. O topo, a vitrine e o botão de ajuda ficam dentro de `.pagina`, nessa ordem. Marque a linha que causa cada queixa, uma por queixa, sem culpar linha que o resto da página usa.\n- Dobrei a letra do navegador e nada na página cresceu.\n- Abro o menu do topo e os cartões ficam por cima dele.\n- O botão do café esgotado devia ser cinza e continua marrom.\n- O botão de ajuda devia ficar parado no canto da janela e vai embora com a página.",
    lang: "css",
    code: `html {
  font-size: 16px;
}
.pagina {
  max-width: 64rem;
  margin-inline: auto;
  transform: translateZ(0);
}
.topo {
  position: sticky;
  top: 0;
  z-index: 0;
}
.topo .menu {
  position: absolute;
  z-index: 9999;
}
.vitrine .cartao a { background: #9a3412; }
.esgotado { background: #57534e; }
.cartao {
  position: relative;
  min-height: 20rem;
}
.cartao .selo {
  position: absolute;
  top: 1rem;
  right: 1rem;
}
.ajuda {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
}`,
    lines: [2, 7, 12, 18],
    hints: [
      "Cada queixa pertence a uma parte da aula: unidade, empilhamento, cascata e posição. Nenhuma se resolve com um número maior.",
      "No menu, compare o grupo do topo com o cartão, que é posicionado e vem depois. No botão cinza, faça o placar das duas regras de `background`.",
      "`fixed` mede a partir da janela, a não ser que um ancestral tenha uma certa propriedade. Procure em `.pagina`.",
    ],
    explain:
      "A raiz em 16 px ignora a preferência da pessoa, e todos os `rem` vão atrás. O topo em 0 empata com os cartões posicionados, que vêm depois e ganham, e o 9999 do menu fica preso ali. A regra da vitrine vale 0-2-1 contra 0-1-0 do `.esgotado`, então estar embaixo não ajuda. E o `transform` da `.pagina` tomou o lugar da janela. `position: relative` no cartão até participa da segunda queixa, mas é ele que segura o selo.",
  },
  recap: [
    "A cascata é uma fila de perguntas. A posição no arquivo só decide quando todo o resto empata.",
    "Especificidade tem três colunas: IDs, classes, elementos. Perdeu? Baixe a força do outro.",
    "`rem` ouve a pessoa, `em` ouve o componente, e `ch` limita a linha contando zeros, não letras.",
    "Com `border-box`, a largura escrita é a que aparece. Margens verticais se fundem no fluxo normal, e em Grid e Flexbox não.",
    "Prefira limites (`max-width`, `min-height`) a tamanhos fixos: o texto sempre cresce.",
    "`z-index` só vale dentro do grupo. Para vencer, suba o grupo, não o número.",
  ],
};
