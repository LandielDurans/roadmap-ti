import type { Lesson } from "@/domain/lesson";

const BASE_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1c1917;
  background: #eceadf;
}
`;

const PECA_HTML = `<article class="peca">
  <p class="hora">20h</p>
  <h1 class="titulo">Quarteto da Estação</h1>
  <p class="texto">
    Quatro músicos, nenhum<br>
    microfone e a plataforma<br>
    vazia depois do último trem.
  </p>
  <p class="rodape">Entrada pela rua de trás</p>
</article>

<!-- a ficha: troque cada ? pela sua resposta -->
<dl class="ficha">
  <div><dt>O que se vê primeiro</dt><dd id="primeiro">?</dd></div>
  <div><dt>Maior letra dividida pela do texto</dt><dd id="proporcao">?</dd></div>
  <div><dt>Tamanhos de letra diferentes</dt><dd id="tamanhos">?</dd></div>
  <div><dt>Cores de letra</dt><dd id="cores">?</dd></div>
  <div><dt>Caracteres na linha mais longa do texto</dt><dd id="linha">?</dd></div>
</dl>
`;
const PECA_CSS = `${BASE_CSS}body {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: 1.5rem;
  align-items: start;
  max-width: 50rem;
  margin: 0 auto;
}
.peca {
  padding: 1.5rem;
  color: #fafaf9;
  background: #1c1917;
}
.peca > * {
  margin: 0 0 1.5rem;
}
.hora {
  font-size: 7rem;
  font-weight: 800;
  line-height: 0.9;
  color: #f59e0b;
}
.titulo {
  font-size: 1.75rem;
  line-height: 1.1;
}
.texto {
  font-size: 1rem;
  white-space: nowrap;
}
.peca .rodape {
  margin: 0;
  font-size: 1rem;
}
.ficha {
  margin: 0;
}
.ficha div {
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  padding: 0.6rem 0;
  border-top: 1px solid #a8a29e;
}
.ficha dd {
  margin: 0;
  font-weight: 700;
}
`;
/** `num(id)`: o número escrito numa linha da ficha. `letras`: os textos da peça. */
const PECA_TESTE =
  "const num = (s) => parseFloat(textOf(s).replace(',', '.').match(/\\d+(\\.\\d+)?/)?.[0] ?? 'NaN'); const letras = $$('.peca > *'); const t = (e) => parseFloat(css(e, 'font-size')); ";

const MATERIA_HTML = `<article class="materia">
  <svg class="tipos" viewBox="0 0 300 70" aria-hidden="true">
    <path fill="#1c1917" d="M0 0h54v70H0zM60 0h54v70H60zM120 0h54v70h-54zM180 0h54v70h-54zM240 0h54v70h-54z"/>
    <g fill="#eceadf" font-family="serif" font-size="44" font-weight="700" text-anchor="middle">
      <text x="27" y="50">T</text><text x="87" y="50">i</text><text x="147" y="50">p</text><text x="207" y="50">o</text><text x="267" y="50">s</text>
    </g>
  </svg>
  <h1>A última tipografia da rua</h1>
  <p>Seu Anselmo ainda monta convites letra por letra, com os mesmos tipos de chumbo que o avô comprou de uma gráfica falida. São <span class="destaque">14 gavetas</span>, e ele acha qualquer letra de olhos fechados.</p>
  <p>A oficina abre ao público no <span class="destaque">primeiro sábado do mês</span>. Quem chega cedo imprime o próprio nome e leva o papel ainda úmido para casa. <a class="destaque" href="#visita">Marque a visita</a>.</p>
</article>
`;
const MATERIA_CSS = `:root {
  --letra-do-corpo: 14px;
  --entrelinha-do-corpo: 1.2;
  --largura-da-linha: 120ch;
  --letra-do-titulo: 24px;
  --peso-do-titulo: 500;
  --peso-do-corpo: 300;
  --cor-do-destaque: #1c1917;
}
${BASE_CSS}.materia {
  max-width: 44rem;
  margin: 0 auto;
  font-family: Georgia, serif;
}
.tipos {
  display: block;
  width: 11rem;
  margin: 0 0 1.5rem;
}
h1 {
  max-width: 14ch;
  margin: 0 0 1.5rem;
  font-size: var(--letra-do-titulo);
  font-weight: var(--peso-do-titulo);
  line-height: 1.05;
  text-wrap: balance;
}
p {
  max-width: var(--largura-da-linha);
  margin: 0 0 1.25rem;
  font-size: var(--letra-do-corpo);
  font-weight: var(--peso-do-corpo);
  line-height: var(--entrelinha-do-corpo);
}
.destaque {
  font-weight: 600;
  color: var(--cor-do-destaque);
}
`;

const SARAU_HTML = `<main>
  <h1>Sarau na praça</h1>
  <p class="quando">Sexta, 20h</p>
  <p class="nota">Traga um poema, seu ou emprestado. Se chover, vamos para a biblioteca.</p>
</main>
`;
const SARAU_CSS = `:root {
  --letra-do-titulo: 24px;
  --letra-da-data: 16px;
  --letra-da-nota: 16px;
  --cor-do-fundo: #ffffff;
  --cor-da-letra: #1c1917;
}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  font-family: Arial, Helvetica, sans-serif;
  color: var(--cor-da-letra);
  background: var(--cor-do-fundo);
}
main {
  padding: 1rem 4vw;
}
h1 {
  margin: 0;
  font-size: var(--letra-do-titulo);
  font-weight: 700;
  line-height: 1.1;
  white-space: nowrap; /* o título não quebra em duas linhas */
}
.quando {
  margin: 0 0 1.5rem;
  font-size: var(--letra-da-data);
  font-weight: 700;
  line-height: 1.1;
}
.nota {
  max-width: 22rem;
  margin: 0;
  font-size: var(--letra-da-nota);
  line-height: 1.5;
}
`;

const BIBLIOTECA_HTML = `<main class="pagina">
  <h1>Biblioteca da Vila</h1>
  <p class="hoje">Hoje aberta até <strong class="numero">20h</strong></p>

  <table class="horario">
    <caption>Horário da semana</caption>
    <tr><th scope="row">Segunda a quinta</th><td>9h</td><td>20h</td></tr>
    <tr><th scope="row">Sexta</th><td>9h</td><td>18h</td></tr>
    <tr><th scope="row">Sábado</th><td>10h</td><td>14h</td></tr>
  </table>

  <p class="nota">Você leva até quatro livros por vez, por quinze dias. Se ninguém estiver esperando, dá para renovar pelo telefone. A sala do fundo é para quem precisa de silêncio; a da frente, para quem quer conversar sobre o que leu.</p>
</main>
`;
const BIBLIOTECA_CSS = `:root {
  --letra-do-numero: 20px;
  --largura-da-nota: 100ch;
  --entrelinha-da-nota: 1.2;
  --alinhamento-da-nota: center;
  --alinhamento-das-horas: center;
  --cor-da-letra: #ffffff;
  --cor-do-numero: #ffffff;
  --cor-do-fundo: #ec4899;
}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: Georgia, serif;
  font-size: 18px;
  line-height: 1.5;
  color: var(--cor-da-letra);
  background: var(--cor-do-fundo);
}
.pagina {
  max-width: 40rem;
  margin: 0 auto;
}
h1 {
  margin: 0 0 1rem;
  font-size: 1.25rem;
}

/* o que a IA colou por cima */
body {
  background-image: linear-gradient(135deg, #a855f7, #ec4899);
}
.hoje,
.horario,
.nota {
  padding: 1.5rem;
  border-radius: 24px;
  background: #ffffff33;
  box-shadow: 0 8px 32px #00000033;
}

/* do cartaz */
.hoje {
  margin: 0 0 2rem;
}
.numero {
  display: block;
  font-size: var(--letra-do-numero);
  line-height: 0.9;
  color: var(--cor-do-numero);
}

/* da tabela de trem */
.horario {
  border-collapse: collapse;
  /* font-variant-numeric: tabular-nums; */
}
caption {
  padding-bottom: 0.5rem;
  font-weight: 700;
  text-align: left;
}
th {
  padding: 0.5rem 1.5rem 0.5rem 0;
  font-weight: 400;
  text-align: left;
}
td {
  width: 4rem;
  padding: 0.5rem 0;
  text-align: var(--alinhamento-das-horas);
}
th,
td {
  border-top: 1px solid currentColor;
}

/* do jornal */
.nota {
  max-width: var(--largura-da-nota);
  margin: 2rem 0 0;
  line-height: var(--entrelinha-da-nota);
  text-align: var(--alinhamento-da-nota);
}
`;

/** `linha(sel)`: quantos caracteres tem uma linha típica. A última linha, incompleta, não conta. */
const LINHA =
  "const linha = (s) => { const l = linesOf(s).map((t) => t.length); const c = l.slice(0, -1).sort((a, b) => a - b); return c[Math.floor(c.length / 2)] ?? l[0] ?? 0; }; ";
/** `titulo()`: a caixa do texto do título, em uma linha só, com 75% da largura e sem vazar. */
const TITULO =
  "const titulo = () => { const r = document.createRange(); r.selectNodeContents($('h1')); const b = r.getBoundingClientRect(); return linesOf('h1').length === 1 && b.width >= 0.75 * innerWidth && b.right <= innerWidth && b.left >= 0; }; ";
/** `livre()`: a tinta do número não encosta no que vem antes nem depois. */
const NUMERO_LIVRE =
  "const livre = () => { const f = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); }; const n = f($('.numero')); const folga = n.height * 0.2; return n.top + folga >= box('h1').bottom - 1 && n.bottom - folga <= box('.horario').top + 1 && n.right <= innerWidth; }; ";

export const lesson: Lesson = {
  topicId: "fe-repertorio-e-referencias",
  opening:
    "Você tem 200 capturas de tela numa pasta chamada inspiração. Chega o pedido de uma página para a biblioteca do bairro. Você abre a pasta, rola por meia hora, fecha e faz fundo branco, título grande e três cartões. Nada das 200 entrou no trabalho. O que ficou faltando guardar junto com as imagens?",
  goal: "No fim você olha para uma peça que admira, escreve as decisões dela com medida e custo, e monta uma página com regras de três fontes sem que ela pareça nenhuma das três.",
  chapters: [
    {
      id: "o-que-voce-ve",
      title: "O que exatamente você admira?",
      covers: [
        "fe-repertorio-e-referencias--desmontar-em-decisoes",
        "fe-repertorio-e-referencias--medir-em-vez-de-adjetivar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma captura guarda o resultado e esconde as decisões. Elegante, limpo e moderno descrevem o que você sentiu, e com sentimento não dá para montar outra página. Para aproveitar uma referência, desmonte-a com estas perguntas, nesta ordem:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "O que se vê primeiro, segundo e terceiro? Feche os olhos, abra e anote antes de pensar.",
            "Quantos tamanhos de texto existem? E quantos pesos?",
            "Onde as coisas se alinham? Encoste uma régua na tela: quantas bordas batem nela?",
            "Que papel cada cor cumpre? Se uma cor não tem função, anote isso também.",
            "O que se repete, e onde a repetição é quebrada de propósito?",
            "O que foi deixado de fora, e quem perde com isso?",
          ],
        },
        {
          k: "texto",
          text: "Agora troque os adjetivos por medidas. Clique com o botão direito no texto, escolha Inspecionar e abra a aba de estilos computados. Ali está o valor final de cada propriedade, em pixels, mesmo quando o autor escreveu em outra unidade. A mais comum é `rem`: 1rem vale o tamanho de letra padrão da página, 16 pixels se a pessoa não mudou nada.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "O CSS de uma revista que alguém chamou de elegante",
          code: ".materia {\n  font-size: 1.25rem;\n  line-height: 1.5;\n}\n\n.materia h1 {\n  font-size: 3.5rem;\n  font-weight: 400;\n}",
          notes: [
            { from: 2, text: "1,25 vezes 16. Faça a conta antes do exercício." },
            {
              from: 3,
              text: "Sem unidade, multiplica o tamanho da letra do próprio elemento. É a distância entre uma linha e a seguinte, chamada entrelinha.",
            },
            { from: 8, text: "Título enorme e sem negrito. O tamanho já faz a hierarquia." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "adjetivo-vira-medida",
            title: "De elegante para 20 pixels",
            level: "aquecimento",
            prompt:
              "Use o CSS da revista, com a letra padrão em 16 pixels, e complete a ficha. Escreva só os números. Na última lacuna, diga quantas vezes o título é maior que o corpo.",
            lang: "texto",
            template:
              "Corpo: {{1}} px\nEntrelinha: {{2}} px\nTítulo: {{3}} px, sem negrito\nTítulo dividido pelo corpo: {{4}}",
            blanks: [
              { accept: ["20", "20px", "20 px"] },
              { accept: ["30", "30px", "30 px"] },
              { accept: ["56", "56px", "56 px"] },
              { accept: ["2,8", "2.8", "2,80", "2.80"] },
            ],
            hints: [
              "Multiplique cada `rem` por 16. A entrelinha multiplica o corpo, e não os 16 pixels.",
              "1,25 vezes 16 dá 20. Metade a mais que 20 é a entrelinha. O título é 3,5 vezes 16.",
            ],
            explain:
              "O número que mais viaja é o último. O tamanho em pixels depende da página, mas a proporção de 2,8 entre título e corpo produz o mesmo contraste num cardápio ou num boletim. Quando comparar duas referências, compare proporções.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "meca-a-peca",
            title: "Meça este cartaz",
            level: "aquecimento",
            prompt:
              "Um cartaz de concerto está na tela, e a ficha ao lado dele está vazia. Olhe, meça e troque cada interrogação do HTML pela resposta, com os números em algarismos:\n- o que se vê primeiro;\n- quantas vezes a maior letra é maior que a do parágrafo `.texto`;\n- quantos tamanhos de letra existem na peça;\n- quantas cores de letra existem na peça;\n- quantos caracteres tem a linha mais longa do parágrafo, contando os espaços e o ponto.\nO CSS está travado, mas dá para ler. Inspecionar, com o botão direito na prévia, também serve.",
            editable: ["html"],
            starter: { html: PECA_HTML, css: PECA_CSS, js: "" },
            solution: {
              html: PECA_HTML.replace('"primeiro">?', '"primeiro">20h')
                .replace('"proporcao">?', '"proporcao">7')
                .replace('"tamanhos">?', '"tamanhos">3')
                .replace('"cores">?', '"cores">2')
                .replace('"linha">?', '"linha">28')
                .replace("<!-- a ficha: troque cada ? pela sua resposta -->\n", ""),
              css: PECA_CSS,
              js: "",
            },
            tests: [
              {
                name: "o que se vê primeiro",
                hint: "Feche os olhos, abra e diga a primeira coisa que chegou. Copie o texto dela.",
                check: "return /20\\s*h|hora|hor[áa]rio/i.test(textOf('#primeiro'))",
              },
              {
                name: "a proporção entre a maior letra e a do texto",
                hint: "No CSS as duas estão em `rem`. Divida uma pela outra.",
                check: `${PECA_TESTE}return Math.abs(num('#proporcao') - Math.max(...letras.map(t)) / t($('.texto'))) < 0.3`,
              },
              {
                name: "quantos tamanhos de letra existem",
                hint: "São quatro textos, e dois deles têm a mesma medida.",
                check: `${PECA_TESTE}return num('#tamanhos') === new Set(letras.map(t)).size`,
              },
              {
                name: "quantas cores de letra existem",
                hint: "O fundo não conta. Quantas cores diferentes os quatro textos usam?",
                check: `${PECA_TESTE}return num('#cores') === new Set(letras.map((e) => css(e, 'color'))).size`,
              },
              {
                name: "caracteres na linha mais longa",
                hint: "É a terceira linha do parágrafo. Conte letra por letra, com os espaços.",
                check: `${PECA_TESTE}return Math.abs(num('#linha') - Math.max(...linesOf('.texto').map((l) => l.length))) <= 1`,
              },
            ],
            hints: [
              "Comece pelo olho, sem ler o CSS: o que chegou primeiro, e quantos degraus de tamanho você enxerga?",
              "Depois confira nos valores de `font-size` e `color` de `.hora`, `.titulo`, `.texto` e `.rodape`.",
              "A proporção é 7rem dividido por 1rem. A linha mais longa termina em trem.",
            ],
            explain:
              "Forte virou uma receita: um salto de 7 vezes entre o maior texto e o menor, um degrau só no meio e uma cor reservada para a informação que manda. Faça a mesma ficha com uma peça sua, da sua rua ou da sua cozinha. Se ela tiver oito tamanhos de letra, você também acabou de descobrir por que parece bagunçada.",
          },
        },
        {
          k: "texto",
          text: "Uma medida não sai pronta do DevTools: quantos caracteres cabem por linha. Conte uma linha do meio do parágrafo, com os espaços. No CSS, `max-width: 55ch` limita essa largura. O `ch` é a largura do algarismo zero na fonte em uso, e quase toda letra é mais estreita que ele: com a fonte Georgia, cabem cerca de 30% a mais de caracteres que o número escrito, uns 70 em `55ch`. Escreva um valor, conte e ajuste.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "da-ficha-para-a-tela",
            title: "Da ficha para a tela",
            level: "pratica",
            prompt:
              "Faça o caminho de volta: você recebeu a ficha de uma revista e monta a página só com CSS. Os valores ficam no começo do arquivo:\n- Corpo de 19 px, com entrelinha 1,6.\n- Em tela larga, linhas de 45 a 75 caracteres.\n- Título com pelo menos 2,5 vezes o corpo.\n- Só dois pesos na página inteira, 400 e 700. O `.destaque` tem um terceiro, escrito na regra dele.\n- Uma cor nos três `.destaque`, diferente da cor do texto e com contraste de 4,5 ou mais.\n- Em 320 pixels nada vaza para o lado.",
            editable: ["css"],
            starter: { html: MATERIA_HTML, css: MATERIA_CSS, js: "" },
            solution: {
              html: MATERIA_HTML,
              css: MATERIA_CSS.replace("--letra-do-corpo: 14px", "--letra-do-corpo: 19px")
                .replace("--entrelinha-do-corpo: 1.2", "--entrelinha-do-corpo: 1.6")
                .replace("--largura-da-linha: 120ch", "--largura-da-linha: 55ch")
                .replace("--letra-do-titulo: 24px", "--letra-do-titulo: 48px")
                .replace("--peso-do-titulo: 500", "--peso-do-titulo: 700")
                .replace("--peso-do-corpo: 300", "--peso-do-corpo: 400")
                .replace("--cor-do-destaque: #1c1917", "--cor-do-destaque: #a31515")
                .replace("  font-weight: 600;\n", "  font-weight: 700;\n"),
              js: "",
            },
            tests: [
              {
                name: "corpo de 19 px com entrelinha 1,6",
                hint: "São os dois primeiros valores do arquivo. A entrelinha não leva unidade.",
                check:
                  "return $$('p').every((e) => Math.abs(parseFloat(css(e, 'font-size')) - 19) < 0.3 && Math.abs(parseFloat(css(e, 'line-height')) - 30.4) < 0.6)",
              },
              {
                name: "em tela larga, as linhas têm de 45 a 75 caracteres",
                hint: "Mude `--largura-da-linha` e conte uma linha do meio do parágrafo. O número em `ch` é menor que o de caracteres.",
                check: `${LINHA}await width(1200); const n = linha($$('p').at(-1)); return n >= 45 && n <= 75`,
              },
              {
                name: "o título tem pelo menos 2,5 vezes o corpo",
                hint: "2,5 vezes 19 dá 47,5 pixels.",
                check:
                  "return parseFloat(css('h1', 'font-size')) >= 2.5 * parseFloat(css('p', 'font-size'))",
              },
              {
                name: "só existem os pesos 400 e 700",
                hint: "Confira três lugares: o peso do título, o do corpo e o que está escrito dentro de `.destaque`.",
                check:
                  "return [...new Set($$('h1, p, .destaque').map((e) => css(e, 'font-weight')))].sort().join() === '400,700'",
              },
              {
                name: "os três destaques têm a mesma cor, legível e diferente do texto",
                hint: "Escolha uma cor escura: o fundo é claro. Vale para os três de uma vez em `--cor-do-destaque`.",
                check:
                  "const c = new Set($$('.destaque').map((e) => css(e, 'color'))); return c.size === 1 && !c.has(css('p', 'color')) && $$('.destaque').length === 3 && $$('.destaque, p, h1').every((e) => contrast(e) >= 4.5)",
              },
              {
                name: "em 320 pixels nada vaza para o lado",
                hint: "Uma palavra do título ficou mais larga que a tela.",
                check:
                  "await width(320); return document.documentElement.scrollWidth <= innerWidth",
              },
            ],
            hints: [
              "Cada linha da ficha é um valor do começo do arquivo. Troque um por vez e olhe o que mudou.",
              "Os pesos de partida são 500, 300 e 600. Deixe 700 no título e 400 no corpo, e escolha um dos dois para o destaque.",
              "Corpo `19px`, entrelinha `1.6`, linha `55ch`, título `48px` e uma cor escura no destaque, como `#a31515`.",
            ],
            explain:
              'Cinco medidas bastaram para a página mudar de voz, e nenhuma delas veio da palavra "elegante". Compare com pedir a uma IA que "deixe mais elegante": ela escolheria os números por você, e na próxima página escolheria outros.',
          },
        },
      ],
    },
    {
      id: "o-preco-da-beleza",
      title: "Toda decisão bonita tem um preço",
      covers: [
        "fe-repertorio-e-referencias--cadeia-decisao-efeito-custo",
        "fe-repertorio-e-referencias--ficha-de-referencia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Saber a medida ainda não diz se ela serve ao seu caso. Para isso, siga a decisão até o fim: o que ela causa, o que ela tira e em que situação isso vira defeito. Um título que ocupa a tela dá tom de manifesto. Custa espaço, porque o conteúdo desce. Numa campanha, ninguém se importa. Num sistema aberto dez vezes por dia, são dez rolagens por dia.",
        },
        {
          k: "diagrama",
          caption:
            "A cadeia completa de um achado. Sem as duas últimas, ele só serve para admirar.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "decisao", label: "Decisão", hint: "título gigante" },
              { id: "efeito", label: "Efeito", hint: "tom de manifesto" },
              { id: "custo", label: "Custo", hint: "o conteúdo desce" },
              { id: "falha", label: "Quando falha", hint: "uso diário", accent: true },
            ],
            edges: [
              { from: "decisao", to: "efeito" },
              { from: "efeito", to: "custo" },
              { from: "custo", to: "falha" },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "onde-isso-falha",
            title: "Onde isso falha?",
            level: "aquecimento",
            prompt:
              "Quatro decisões que funcionam bem nas telas de onde vieram. Ligue cada uma à situação em que ela viraria defeito.",
            pairs: [
              {
                left: "Barra só com ícones, sem palavra nenhuma",
                right: "Primeira visita de quem não conhece os símbolos",
              },
              {
                left: "Texto branco em cima de uma foto escura",
                right: "Fotos enviadas por qualquer pessoa, algumas quase brancas",
              },
              {
                left: "Um produto por tela, com muito espaço em volta",
                right: "Quem precisa comparar vinte opções",
              },
              {
                left: "Animação de entrada em cada seção",
                right: "Quinta visita do mesmo dia, para fazer a mesma tarefa",
              },
            ],
            hints: [
              "Pergunte de quem a decisão tirou alguma coisa: espaço, tempo, legenda ou contraste.",
              "Uma delas depende de o conteúdo ser sempre do mesmo tipo. Qual conteúdo a pessoa não controla?",
            ],
            explain:
              "Nenhuma das quatro é ruim. Elas pagam um preço que o lugar original podia pagar. Quando uma referência não funciona na sua página, procure o preço antes de culpar o seu gosto.",
          },
        },
        {
          k: "texto",
          text: "Registre tudo numa ficha curta. A captura sozinha perde o contexto em um mês, e o site pode mudar em uma semana. Por isso a ficha leva data, endereço e autoria.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "ficha-014.txt",
          code: "Peça: placa de vagas de um estacionamento, foto de 8 de maio, autoria desconhecida.\nContexto: lida de dentro do carro, em movimento, em dois segundos.\nDecisão 1: um número só, do tamanho da placa.\nDecisão 2: seta embaixo do número, mesma cor.\nDecisão 3: nenhum logotipo.\nFraqueza: em cima da hora, o número muda e ninguém entende por quê.\nResolve: decidir rápido, sem parar.",
          notes: [
            {
              from: 2,
              text: "Quem lê, onde e com quanto tempo. É esta linha que diz se a referência serve ao seu caso.",
            },
            { from: 6, text: "Se você não acha uma fraqueza, ainda está olhando como fã." },
            {
              from: 7,
              text: "A etiqueta para procurar depois. Na hora do projeto você busca pelo problema, e não por minimalista.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "escreva-a-cadeia",
            title: "Escreva a cadeia",
            level: "pratica",
            prompt:
              "Outra peça do estacionamento: nos pilares, cada andar tem uma cor chapada do chão ao teto e só duas letras enormes, como B2. Nenhuma outra placa por perto. Alguém anotou que é um sinal bonito e limpo. Escreva a cadeia de uma decisão dessa peça, em quatro linhas:\n- `Decisão:` algo que dá para apontar na peça, como a cor, as letras, o tamanho ou a falta de placas.\n- `Efeito:` o que muda para quem está no estacionamento.\n- `Custo:` o que essa escolha tira.\n- `Falha quando:` a situação em que ela vira defeito.\nNas duas primeiras linhas não entra adjetivo de gosto, como bonito, limpo, moderno ou elegante.",
            starter: "Decisão: um sinal bonito e limpo\nEfeito:\nCusto:\nFalha quando:",
            rules: [
              {
                name: "Decisão: aponta algo que está na peça",
                must: [
                  "^[\\W\\d]{0,8}decis[ãa]o[\\s*]*:(?=.{12,}).*(\\bcor|colori|pint|tinta|letra|texto|palavra|n[úu]mero|pilar|coluna|ch[ãa]o|teto|parede|placa|aviso|tamanho|enorme|gigante|grande|chapad|\\bB2\\b|andar)",
                ],
                fix: "O que alguém escolheu ali? Aponte para o pilar: cor, tamanho das letras, quantidade, posição.",
              },
              {
                name: "Efeito: diz o que muda para a pessoa",
                must: ["^[\\W\\d]{0,8}efeito[\\s*]*:.*\\p{L}.{14,}"],
                fix: "O que a pessoa consegue fazer por causa dessa escolha?",
              },
              {
                name: "Custo: diz o que a escolha tira",
                must: ["^[\\W\\d]{0,8}custo[\\s*]*:.*\\p{L}.{14,}"],
                fix: "O que não dá mais para fazer ali, ou o que ficou mais caro, por causa disso?",
              },
              {
                name: "Falha quando: imagina uma situação",
                must: ["^[\\W\\d]{0,8}(falha quando|quando falha|falha)[\\s*]*:.*\\p{L}.{14,}"],
                fix: "Pense em quem não vê a cor, em quem chega a pé, em um prédio diferente.",
              },
              {
                name: "Decisão e Efeito sem adjetivo de gosto",
                mustNot: [
                  "^[\\W\\d]{0,8}(decis[ãa]o|efeito)[\\s*]*:.*(?<!\\p{L})(bonit[oa]s?|limp[oa]s?|modern[oa]s?|elegantes?|minimalistas?|fei[oa]s?|lind[oa]s?|legal|legais|estilos[oa]s?|agrad[áa]ve(l|is)|bacanas?|sofisticad[oa]s?)(?!\\p{L})",
                ],
                fix: "Troque o adjetivo pela escolha que causou essa impressão, ou pelo que a pessoa consegue fazer.",
              },
            ],
            model:
              "Decisão: uma cor diferente em cada andar, cobrindo o pilar inteiro.\nEfeito: na volta, a pessoa reconhece o andar do carro antes de ler qualquer letra.\nCusto: a cor fica presa a essa função, e nenhum outro aviso do andar pode usar a mesma.\nFalha quando: dois andares têm tons próximos ou a pessoa não distingue vermelho de verde; aí só as letras salvam.",
            hints: [
              "Escolha uma decisão só: a cor, o tamanho das letras ou a falta de outras placas.",
              "Para o custo, complete: por causa disso, ali não dá mais para…",
            ],
            explain:
              "A plataforma confere só a estrutura. Para julgar o conteúdo, troque a peça: se a sua cadeia servisse igual para um cartaz de cinema, a decisão ainda está genérica demais. Repita com as outras duas decisões da placa e você terá uma ficha.",
          },
        },
      ],
    },
    {
      id: "mesmo-texto-outra-voz",
      title: "Mesmo texto, outra voz",
      covers: [
        "fe-repertorio-e-referencias--mesmo-html-outra-pele",
        "fe-repertorio-e-referencias--redesenhar-de-memoria",
      ],
      blocks: [
        {
          k: "texto",
          text: "Existe um site feito para treinar esse olhar. O CSS Zen Garden mantém o mesmo HTML há anos e troca só a folha de estilo. O texto é idêntico em todas as versões, e mesmo assim uma parece convite, outra parece relatório. Quando você abrir três delas, não anote qual é a mais bonita. Escreva o que cada uma faz você achar que o texto é.",
        },
        {
          k: "texto",
          text: "Dá para sentir isso com três linhas de texto. No exercício, o HTML está travado e parece um memorando. Sua missão é fazer as mesmas palavras gritarem do outro lado da rua. Vai ajudar uma unidade nova: `1vw` é um centésimo da largura da janela. Um título em `vw` cresce junto com a tela, como um cartaz ampliado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "de-memorando-a-cartaz",
            title: "De memorando a cartaz",
            level: "pratica",
            prompt:
              "Transforme o memorando em cartaz mudando os cinco valores do começo do CSS:\n- O título ocupa, numa linha só, pelo menos 75% da largura da tela, tanto em 360 quanto em 1000 pixels, sem vazar.\n- `.quando` é o segundo maior texto, com pelo menos metade do tamanho do título.\n- A `.nota` continua discreta, de 14 a 20 pixels.\n- A tela inteira ganha uma cor de fundo forte. Forte aqui tem medida: contraste de 1,3 ou mais com o branco. Um creme tem 1,1; um amarelo de cartaz tem 1,5.\n- Todos os textos têm contraste de 4,5 ou mais com o fundo.",
            editable: ["css"],
            starter: { html: SARAU_HTML, css: SARAU_CSS, js: "" },
            solution: {
              html: SARAU_HTML,
              css: SARAU_CSS.replace("--letra-do-titulo: 24px", "--letra-do-titulo: 11.5vw")
                .replace("--letra-da-data: 16px", "--letra-da-data: 9vw")
                .replace("--letra-da-nota: 16px", "--letra-da-nota: 18px")
                .replace("--cor-do-fundo: #ffffff", "--cor-do-fundo: #facc15"),
              js: "",
            },
            tests: [
              {
                name: "em 1000 pixels, o título ocupa 75% da largura em uma linha",
                hint: "Aumente `--letra-do-titulo` em `vw` aos poucos e veja até onde ele vai.",
                check: `${TITULO}await width(1000); return titulo()`,
              },
              {
                name: "em 360 pixels também, sem vazar",
                hint: "Um tamanho em pixels só acerta em uma largura. Em `vw`, ele acompanha as duas.",
                check: `${TITULO}await width(360); return titulo() && document.documentElement.scrollWidth <= innerWidth`,
              },
              {
                name: "a data é o segundo maior texto e a nota continua discreta",
                hint: "`.quando` fica entre metade e o tamanho inteiro do título. `.nota` tem de 14 a 20 pixels.",
                check:
                  "const t = (s) => parseFloat(css(s, 'font-size')); const ok = () => t('.quando') >= 0.5 * t('h1') && t('.quando') < t('h1') && t('.nota') <= 20 && t('.nota') >= 14 && t('.nota') < t('.quando'); await width(1000); const a = ok(); await width(360); return a && ok()",
              },
              {
                name: "a tela inteira tem uma cor de fundo forte",
                hint: "A cor ainda está perto demais do branco, ou não cobre a tela até embaixo.",
                check:
                  "await width(1000); const forte = (x, y) => { const e = document.elementFromPoint(x, y); const alvo = !e || (e === document.documentElement && css(e, 'background-color') === 'rgba(0, 0, 0, 0)') ? document.body : e; const i = document.createElement('i'); i.style.color = '#fff'; alvo.append(i); const c = contrast(i); i.remove(); return c >= 1.3; }; return forte(3, 3) && forte(3, innerHeight - 3) && forte(innerWidth - 3, innerHeight - 3)",
              },
              {
                name: "todos os textos são legíveis",
                hint: "Fundo e letra se escolhem juntos. Se o fundo é escuro, clareie `--cor-da-letra`.",
                check:
                  "return $$('h1, .quando, .nota').every((e) => textOf(e) !== '' && contrast(e) >= 4.5)",
              },
            ],
            hints: [
              "Três valores fazem quase tudo: a letra do título, a letra da data e a cor do fundo.",
              "O título tem 14 caracteres. Experimente valores entre 10vw e 13vw.",
              "Um caminho: título em `11.5vw`, data em `9vw` e um fundo amarelo, `#facc15`, com a letra escura que já existe.",
            ],
            explain:
              "Nenhuma palavra mudou, e a frase passou de aviso interno a convite. O CSS disse quem deve ler, de que distância e com que urgência. Um cuidado para o trabalho: letra só em `vw` não cresce quando a pessoa aumenta o zoom. Num cartaz de três linhas passa; em texto de leitura, use `rem`.",
          },
        },
        {
          k: "texto",
          text: "Para saber se você viu mesmo uma peça, tente redesenhar sem olhar. Olhe por dois minutos, feche, desenhe no papel e só então compare. O que saiu errado é o que o seu olho ainda pula.",
        },
        {
          k: "pense",
          question:
            "Você redesenhou de memória a página de um jornal. Acertou a foto, as cores e o título, mas espalhou as colunas e esqueceu uma linha fina entre as notícias. O que isso revela?",
          answer:
            "Você enxerga objetos e ainda pula a estrutura: alinhamento, distância e separação. São justamente as decisões que organizam a página e que ninguém elogia. Na próxima referência, comece por elas e deixe a foto para o fim. E guarde o desenho no caderno: cópia serve para treinar o olho, nunca para o portfólio.",
        },
      ],
    },
    {
      id: "fora-da-tela",
      title: "Busque fora da tela, leve a regra",
      covers: [
        "fe-repertorio-e-referencias--fora-da-web",
        "fe-repertorio-e-referencias--origem-e-contexto",
        "fe-repertorio-e-referencias--influencia-ou-copia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Galerias de sites premiados mostram o que outras pessoas fizeram depois de olhar as mesmas galerias. Fora da web há séculos de gente resolvendo problemas parecidos com menos recursos. Os acervos digitais de museus e bibliotecas, como os dois que estão nos recursos deste tópico, são um bom começo. A cozinha também é: uma bula, uma conta de luz e um rótulo dizem muito sobre hierarquia.",
        },
        {
          k: "tabela",
          caption: "Peças antigas, problemas atuais",
          head: ["Peça", "O problema que resolvia", "A regra que dá para levar"],
          rows: [
            [
              "Mapa do metrô de Londres, 1933",
              "Quem está no trem quer saber onde trocar de linha",
              "Distorça a medida que a pessoa não usa e preserve a ordem",
            ],
            [
              "Tabela de horários de trem",
              "Achar uma hora entre dezenas, com pressa",
              "Números na mesma coluna, alinhados pela direita",
            ],
            [
              "Jornal impresso",
              "Ler muito texto em pouco papel",
              "Coluna estreita: o olho volta fácil para a linha seguinte",
            ],
            [
              "Cartaz colado no poste",
              "Ser lido de longe, por quem está passando",
              "Um elemento manda; o resto é para quem parou",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repare na coluna do meio. Quem redesenhou o mapa do metrô, Harry Beck, abandonou as distâncias reais porque o passageiro não precisava delas. Quem copia as linhas coloridas em ângulo para enfeitar uma página de serviços leva a roupa e perde o motivo. Antes de usar um estilo, descubra para que ele servia e para quem. Com símbolo de uma cultura o cuidado dobra: bandeirinha de São João numa página de banco vira fantasia.",
        },
        {
          k: "texto",
          text: 'E onde termina a influência e começa a cópia? A lei brasileira de direitos autorais, a Lei 9.610 de 1998, dá uma pista: ideias, sistemas e métodos ficam fora da proteção dela, e a obra pronta fica dentro. "O número manda e o texto cabe na margem" descreve um método. A ilustração, a foto e o arranjo que todo mundo reconhece pertencem à peça. Uma cor sozinha em geral é livre; a mesma cor, com o mesmo objeto, no mesmo lugar, já é a peça de novo. Foto, fonte e ícone têm cada um a própria licença, e estar fácil de baixar não é licença.',
        },
        {
          k: "aviso",
          tone: "dica",
          title: "O teste do autor",
          text: "Imagine quem fez a referência olhando a sua página. Se ele reconhece o método, é influência. Se reconhece a peça, refaça. Misturar três fontes de campos diferentes quase sempre resolve, porque a combinação passa a ser sua.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "influencia-ou-copia",
            title: "O cartaz do olho",
            level: "pratica",
            prompt:
              "Você admira o cartaz de um festival: fundo vermelho, um único olho recortado que ocupa quase tudo e as datas espremidas na margem. O autor é um ilustrador conhecido. Agora você vai fazer a página de uma oficina de fotografia. Qual caminho leva a regra e deixa a peça?",
            options: [
              {
                text: "Fundo vermelho e um olho recortado que ocupa quase tudo, mas desenhado por mim.",
                correct: false,
                feedback:
                  "Refazer à mão não muda o que se reconhece: a cor, o objeto e o arranjo são os do cartaz.",
              },
              {
                text: "Um objeto só, enorme, e o resto na margem: uma tira de negativos, na cor da oficina.",
                correct: true,
                feedback:
                  "Ficou a regra, que é um método. Objeto, cor e assunto nasceram do seu problema.",
              },
              {
                text: "A imagem do cartaz, com o crédito do ilustrador no rodapé.",
                correct: false,
                feedback:
                  "Crédito informa quem fez. Autorização é outra coisa, e sem ela a imagem continua sendo dele.",
              },
              {
                text: "Um pedido à IA de uma arte no estilo desse ilustrador.",
                correct: false,
                feedback:
                  "O resultado tende a imitar a superfície, justamente a parte que é dele. E você continua sem saber qual decisão fazia o cartaz funcionar.",
              },
            ],
            hints: [
              "Descreva o que cada opção leva sem citar cor nem objeto. Sobra alguma regra?",
              "Faça o teste do autor nas quatro.",
            ],
            explain:
              "Uma regra bem escrita não cita cor, fonte nem marca. É por isso que ela serve para fotografia, para uma receita ou para um aviso de obra. Esta aula não substitui um advogado: se houver dinheiro ou marca conhecida no meio, confirme antes de publicar.",
          },
        },
      ],
    },
    {
      id: "colecao-que-trabalha",
      title: "Uma coleção que trabalha para você",
      covers: [
        "fe-repertorio-e-referencias--antirreferencias",
        "fe-repertorio-e-referencias--arquivo-de-versoes",
        "fe-repertorio-e-referencias--manutencao-da-colecao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Guarde também o que você não quer fazer. A IA, quando ninguém dirige, cai no que mais viu: degradê roxo, tudo em cartão, três colunas iguais, ícone que não informa, uma frase que serve a qualquer empresa. Uma lista dessas antirreferências só funciona com o motivo ao lado. Três colunas iguais dizem que os três assuntos têm o mesmo peso, e quase nunca têm.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "quebrou-o-briefing",
            title: "Quem quebrou o briefing?",
            level: "aquecimento",
            prompt:
              "O briefing da oficina de bicicletas proibia três coisas: degradê, porque some com o contraste do título; três colunas iguais, porque o conserto rápido é o serviço mais procurado; e sombra, porque faz tudo parecer clicável. Marque as três linhas em que a IA ignorou a lista.",
            lang: "css",
            code: ".topo {\n  padding: 48px 16px;\n  background: linear-gradient(135deg, #7c3aed, #2563eb);\n}\n\n.servicos {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}\n\n.servico {\n  border: 1px solid #a8a29e;\n  box-shadow: 0 8px 24px #00000022;\n}",
            lines: [3, 8, 14],
            hints: [
              "Procure uma linha em cada regra: `.topo`, `.servicos` e `.servico`.",
              "`gradient` é degradê, `repeat(3, 1fr)` cria três colunas iguais e `shadow` é sombra.",
            ],
            explain:
              "Com o motivo escrito, você consegue negociar: uma sombra discreta no único elemento clicável respeitaria a razão da regra. Sem motivo, a lista vira superstição, e daqui a um ano alguém troca o roxo por verde e acha que resolveu.",
          },
        },
        {
          k: "texto",
          text: "Outra fonte pouco usada são as versões antigas. O Wayback Machine guarda cópias de sites ao longo dos anos. Escolha um que você conhece, abra duas datas distantes e procure o que saiu. Cada remoção foi uma decisão de alguém que tinha dados que você não tem. A sua explicação continua sendo hipótese, então escreva junto o que a confirmaria:",
        },
        {
          k: "tabela",
          caption:
            "Leitura de duas versões da página de uma biblioteca, com cinco anos de distância",
          head: ["O que saiu", "Hipótese", "O que confirmaria"],
          rows: [
            [
              "Foto do prédio no alto",
              "Empurrava o horário para baixo no celular",
              "O horário subiu na mesma versão",
            ],
            [
              "Lista com 40 links",
              "Quase todo mundo usava os mesmos três",
              "Sobraram três links, iguais aos primeiros da lista",
            ],
            [
              "Notícias da semana",
              "Ninguém tinha tempo de atualizar",
              "A última notícia antiga já estava parada havia meses",
            ],
          ],
        },
        {
          k: "texto",
          text: "Por fim, a rotina. Reserve 15 minutos por semana e faça no máximo cinco fichas. Etiquete pelo problema: comparar, esperar, escolher, confirmar. Uma vez por mês, apague o que você não sabe explicar, mesmo que seja lindo. Vinte fichas que você entende valem mais que a pasta de 200, porque dá para achar a certa no meio de um projeto.",
        },
      ],
    },
  ],
  challenge: {
    kind: "web",
    id: "tres-fontes-uma-pagina",
    title: "Três fontes, uma página",
    level: "desafio",
    prompt:
      "A IA entregou a página da biblioteca com todos os cacoetes. Refaça só com CSS, usando uma regra de cada fonte. Os valores estão no começo do arquivo, e o que a IA colou está marcado num comentário:\n- Do cartaz: o `.numero` é a imagem da página, com letra pelo menos 5 vezes maior que a da `.nota`, sem encostar nos outros textos.\n- Da tabela de trem: as horas, nos `td`, ficam alinhadas pela direita e com algarismos da mesma largura (`font-variant-numeric: tabular-nums`).\n- Do jornal: a `.nota` fica numa coluna estreita, com linhas de 28 a 48 caracteres em tela larga, entrelinha de 1,4 ou mais e alinhada à esquerda.\n- Nenhum degradê e nenhuma sombra.\n- Todo texto tem contraste de 4,5 ou mais, e a página cabe em 320 pixels.",
    editable: ["css"],
    starter: { html: BIBLIOTECA_HTML, css: BIBLIOTECA_CSS, js: "" },
    solution: {
      html: BIBLIOTECA_HTML,
      css: BIBLIOTECA_CSS.replace(
        "--letra-do-numero: 20px",
        "--letra-do-numero: clamp(140px, 44vw, 280px)",
      )
        .replace("--largura-da-nota: 100ch", "--largura-da-nota: 32ch")
        .replace("--entrelinha-da-nota: 1.2", "--entrelinha-da-nota: 1.5")
        .replace("--alinhamento-da-nota: center", "--alinhamento-da-nota: left")
        .replace("--alinhamento-das-horas: center", "--alinhamento-das-horas: right")
        .replace("--cor-da-letra: #ffffff", "--cor-da-letra: #1c1917")
        .replace("--cor-do-numero: #ffffff", "--cor-do-numero: #a31515")
        .replace("--cor-do-fundo: #ec4899", "--cor-do-fundo: #eceadf")
        .replace(
          "/* o que a IA colou por cima */\nbody {\n  background-image: linear-gradient(135deg, #a855f7, #ec4899);\n}\n.hoje,\n.horario,\n.nota {\n  padding: 1.5rem;\n  border-radius: 24px;\n  background: #ffffff33;\n  box-shadow: 0 8px 32px #00000033;\n}\n\n",
          "",
        )
        .replace(
          "/* font-variant-numeric: tabular-nums; */",
          "font-variant-numeric: tabular-nums;",
        ),
      js: "",
    },
    tests: [
      {
        name: "do cartaz: o número é a maior coisa da página, 5 vezes a nota",
        hint: "A nota tem 18 pixels, então o número precisa de pelo menos 90.",
        check:
          "const t = (e) => parseFloat(css(e, 'font-size')); return textOf('.numero') === '20h' && t('.nota') >= 14 && t('.numero') >= 5 * t('.nota') - 0.5 && $$('h1, .hoje, caption, th, td, .nota').every((e) => t(e) < t('.numero'))",
      },
      {
        name: "do cartaz: o número não encosta nos outros textos",
        hint: "Olhe em cima e embaixo do número. Uma entrelinha muito baixa ou uma margem negativa faz ele invadir a tabela.",
        check: `${NUMERO_LIVRE}await width(1200); const a = livre(); await width(320); return a && livre()`,
      },
      {
        name: "da tabela de trem: horas alinhadas pela direita, algarismos de mesma largura",
        hint: "São dois lugares: `--alinhamento-das-horas` e a linha comentada dentro de `.horario`.",
        check:
          "return $$('td').every((e) => ['right', 'end'].includes(css(e, 'text-align')) && css(e, 'font-variant-numeric').includes('tabular-nums'))",
      },
      {
        name: "do jornal: linhas de 28 a 48 caracteres, à esquerda e com respiro",
        hint: "Mude a largura da nota e conte uma linha do meio. Depois olhe a entrelinha e o alinhamento.",
        check: `${LINHA}await width(1200); const n = linha('.nota'); const alto = parseFloat(css('.nota', 'line-height')) / parseFloat(css('.nota', 'font-size')); return n >= 28 && n <= 48 && alto >= 1.39 && ['left', 'start'].includes(css('.nota', 'text-align'))`,
      },
      {
        name: "nenhum degradê e nenhuma sombra",
        hint: "Os dois estão no trecho marcado como colado pela IA.",
        check:
          "return [document.documentElement, ...$$('body, body *')].filter((e) => !['SCRIPT', 'STYLE'].includes(e.tagName)).every((e) => !css(e, 'background-image').includes('gradient') && css(e, 'box-shadow') === 'none' && css(e, 'text-shadow') === 'none')",
      },
      {
        name: "todo texto tem contraste de 4,5 ou mais",
        hint: "Sem o degradê, a letra branca ficou em cima de quê? Escolha fundo e letra juntos.",
        check:
          "return $$('h1, .hoje, .numero, caption, th, td, .nota').every((e) => contrast(e) >= 4.5)",
      },
      {
        name: "cabe em 320 pixels",
        hint: "O número pode crescer com a tela: `40vw` é 40% da largura dela.",
        check: "await width(320); return document.documentElement.scrollWidth <= innerWidth",
      },
    ],
    hints: [
      "Comece apagando o trecho que a IA colou. Depois aplique uma fonte por vez, na ordem do enunciado.",
      "Para o número, `clamp(140px, 44vw, 280px)` quer dizer: 44% da tela, nunca menos que 140 nem mais que 280 pixels.",
      "Para a nota, `32ch`, `1.5` e `left`. Para as horas, `right`, e tire o `tabular-nums` de dentro do comentário.",
    ],
    explain:
      "A página responde à pergunta de quem está na rua antes de a pessoa ler uma frase, e nenhum dos três autores reconheceria a própria peça ali. Agora escreva o parágrafo que falta: o que veio de onde e o que você se recusou a copiar. Com ele, dá para defender cada escolha. Sem ele, sobra só gosto.",
  },
  recap: [
    "Captura guarda a aparência. O que ensina é a decisão, com medida, efeito, custo e a situação em que falha.",
    "Troque adjetivo por número: tamanho, entrelinha, caracteres por linha, pesos e a proporção entre título e corpo.",
    "O mesmo HTML muda de sentido quando muda o CSS. O que você erra ao redesenhar de memória é o que ainda não vê.",
    "Fora da tela há soluções que as galerias não repetem. Descubra o problema que a forma resolvia antes de usá-la.",
    "Leve o método e deixe a peça. Três fontes de campos diferentes, e licença lida para foto, fonte e ícone.",
    "Cinco fichas por semana, etiquetadas pelo problema, e a lista do que você se recusa a fazer, com o motivo.",
  ],
};
