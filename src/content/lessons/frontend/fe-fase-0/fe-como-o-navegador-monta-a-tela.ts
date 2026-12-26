import type { Lesson } from "@/domain/lesson";

const BASE_CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #431407;
  background: #ffedd5;
}
main {
  max-width: 28rem;
  margin: 0 auto;
}
h1 {
  margin: 0 0 0.5rem;
  font-size: 2rem;
  line-height: 1.1;
}
button {
  min-height: 48px;
  padding: 0.75rem 1.25rem;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  color: #ffffff;
  background: #c2410c;
}
:focus-visible {
  outline: 3px solid #431407;
  outline-offset: 3px;
}
`;

const SACOLA_HTML = `<main>
  <h1>Seu pedido</h1>
  <p id="total">contando</p>

  <script>
    const itens = document.querySelectorAll("#sacola li");
    document.querySelector("#total").textContent = itens.length + " itens na sacola";
  </script>

  <ul id="sacola">
    <li>Pastel de queijo</li>
    <li>Pastel de carne</li>
    <li>Caldo de cana</li>
  </ul>
</main>
`;
const SACOLA_CSS = `${BASE_CSS}#total {
  margin: 0 0 1rem;
  font-weight: 700;
  color: #9a3412;
}
#sacola {
  margin: 0;
  padding: 0;
  border-radius: 20px;
  list-style: none;
  background: #ffffff;
}
#sacola li {
  padding: 0.9rem 1.25rem;
}
#sacola li + li {
  border-top: 1px solid #fed7aa;
}
`;

/** Meia-lua com a borda marcada a garfo e o queijo escapando. */
const PASTEL =
  '<path fill="#fef3c7" d="M0 0h600v240H0z"/><path fill="#fde047" d="M120 168h360v18q-60 14-90 0t-90 6-90-4-90-2z"/><path fill="#d97706" d="M80 170a220 130 0 0 1 440 0z"/><path stroke="#92400e" stroke-width="12" stroke-dasharray="5 13" d="M92 160h416"/>';

const GAVETA_HTML = `<main>
  <button id="abrir" aria-expanded="false" aria-controls="menu">Cardápio</button>

  <nav id="menu" class="gaveta">
    <a href="#pastel">Pastel</a>
    <a href="#caldo">Caldo de cana</a>
  </nav>

  <svg class="foto" viewBox="0 0 600 240" aria-hidden="true">${PASTEL}</svg>
  <h1>Pastel da Praça</h1>
  <p>Aberto até 23h</p>
</main>
`;
const GAVETA_CSS = `${BASE_CSS}main {
  display: grid;
  justify-items: start;
  gap: 1rem;
}
.foto {
  width: 100%;
  border-radius: 20px;
}
main p {
  margin: 0;
}
.gaveta {
  position: fixed;
  top: 84px;
  left: -240px;
  transition: left 250ms;
  /* transform: translateX(-100%); */
  width: 240px;
  padding: 1rem;
  border-radius: 0 20px 20px 0;
  background: #fde68a;
}
.gaveta.aberta {
  left: 0;
  /* transform: none; */
}
.gaveta a {
  display: block;
  padding: 0.75rem;
  font-weight: 700;
  color: #7c2d12;
}
`;
const GAVETA_JS = `const botao = document.querySelector("#abrir");
const menu = document.querySelector("#menu");
menu.inert = true; // fechado, o menu não recebe foco

botao.addEventListener("click", () => {
  const aberta = menu.classList.toggle("aberta");
  menu.inert = !aberta;
  botao.setAttribute("aria-expanded", String(aberta));
});
`;

const PASTEL_CSS = `${BASE_CSS}img {
  display: block;
  max-width: 100%;
  /* height: auto; */
  border-radius: 20px;
}
#sabores {
  margin: 0 0 1rem;
  font-weight: 700;
  color: #9a3412;
}
#anuncio {
  margin: 1rem 0;
  /* min-height: 0; */
}
.promo {
  display: grid;
  align-items: center;
  height: 90px;
  margin: 0;
  padding: 1rem 1.25rem;
  border-radius: 20px;
  font-weight: 700;
  background: #fde68a;
}
.acoes {
  display: flex;
  gap: 0.75rem;
}
#pedir {
  flex: 1;
}
#ligar {
  display: grid;
  place-items: center;
  width: 48px;
  padding: 0;
  background: #7c2d12;
}
#ligar svg {
  fill: currentColor;
}
#cardapio {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}
#cardapio li {
  padding: 0.9rem 1.25rem;
  border-radius: 16px;
  font-weight: 700;
  background: #ffffff;
}
`;
const PASTEL_JS = `// Aqui dentro não há rede, então este script finge a espera.
// Até a foto chegar, o lugar dela segue width e height, como no navegador.
const foto = document.querySelector("#foto");
const anuncio = document.querySelector("#anuncio");
const desenho = (w, h, partes) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" width="\${w}" height="\${h}">\${partes}</svg>\`,
  );

foto.src = desenho(foto.getAttribute("width") ?? 1, foto.getAttribute("height") ?? 1, "");

function chegaFoto() {
  foto.src = desenho(
    600,
    240,
    '${PASTEL}',
  );
}
function chegaAnuncio() {
  const promo = document.createElement("p");
  promo.className = "promo";
  promo.textContent = "Sexta tem caldo de cana em dobro";
  anuncio.replaceChildren(promo);
}

setTimeout(chegaFoto, 700);
setTimeout(chegaAnuncio, 1500);
`;
const TELEFONE = `<svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 2l4 1 1 5-3 2q2 3 4 4l2-3 5 1 1 4q-7 4-13-3T4 2z"/></svg>`;
const PASTEL_HTML = `<main>
  <h1>Pastel da Praça</h1>
  <p id="sabores">contando</p>

  <script>
    const total = document.querySelectorAll("#cardapio li").length;
    document.querySelector("#sabores").textContent = total + " sabores hoje";
  </script>

  <img id="foto" alt="Pastel aberto ao meio, com queijo derretido">
  <div id="anuncio"></div>
  <div class="acoes">
    <button id="pedir">Pedir</button>
    <button id="ligar">${TELEFONE}</button>
  </div>

  <ul id="cardapio">
    <li>Queijo</li>
    <li>Carne</li>
    <li>Palmito</li>
    <li>Banana</li>
  </ul>
</main>
`;

export const lesson: Lesson = {
  topicId: "fe-como-o-navegador-monta-a-tela",
  opening:
    "No seu notebook, a página da pastelaria abre na hora. No celular do dono, na rua, a tela fica branca por três segundos. Depois o cardápio aparece, ele vai tocar em Pedir e o botão desce: chegou um anúncio por cima. Ele toca de novo, e nada responde por um instante. São três defeitos em três lugares diferentes do caminho. Você saberia dizer qual é qual?",
  goal: "No fim você narra o caminho do endereço até os pixels, aponta a etapa em que um sintoma nasce e conserta uma página que conta errado, pula e tem um botão sem nome.",
  chapters: [
    {
      id: "antes-do-primeiro-byte",
      title: "Antes do primeiro byte",
      covers: [
        "fe-como-o-navegador-monta-a-tela--do-endereco-a-resposta",
        "fe-como-o-navegador-monta-a-tela--resposta-http",
      ],
      blocks: [
        {
          k: "texto",
          text: "O dono digita o endereço e aperta Enter. O navegador ainda não sabe onde fica o servidor, então pergunta a um serviço de nomes, o DNS, que devolve um número de IP. Depois abre uma conexão com esse número e combina a criptografia, um acordo chamado TLS. Só então faz o pedido HTTP. Até aqui, nenhuma letra da sua página viajou.",
        },
        {
          k: "diagrama",
          caption:
            "Cada par de setas é uma ida e volta, e o navegador espera cada uma terminar para começar a próxima.",
          diagram: {
            type: "sequencia",
            actors: ["Navegador", "DNS", "Servidor"],
            messages: [
              { from: 0, to: 1, label: "qual é o IP de pasteldapraca?" },
              { from: 1, to: 0, label: "é este", dashed: true },
              { from: 0, to: 2, label: "podemos conversar? (TCP)" },
              { from: 2, to: 0, label: "podemos", dashed: true },
              { from: 0, to: 2, label: "vamos cifrar assim? (TLS)" },
              { from: 2, to: 0, label: "combinado", dashed: true },
              { from: 0, to: 2, label: "GET / (HTTP)" },
              { from: 2, to: 0, label: "200 e o HTML", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "O TLS 1.3 fecha o acordo em uma ida e volta; o TLS 1.2 precisa de duas. O HTTP/3 junta a conexão e a criptografia num acordo só. Em qualquer versão vale a mesma regra prática: cada domínio novo na página, como o da fonte ou o do anúncio, repete a consulta e os acordos antes de entregar qualquer coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "primeiro-byte",
            title: "Quando chega o primeiro byte?",
            level: "aquecimento",
            prompt:
              "Na rede do dono, uma ida e volta até o servidor leva 120 ms, e a consulta ao DNS leva 40 ms. A conexão usa TCP e TLS 1.3, uma ida e volta para cada um. Depois vêm o pedido e a resposta, mais uma. O servidor gasta 60 ms para preparar o HTML. Quantos milissegundos passam até chegar o primeiro byte da página?",
            answer: 460,
            tolerance: 0,
            unit: "ms",
            hints: [
              "Conte as idas e voltas até o servidor: conexão, criptografia, pedido.",
              "São 3 vezes 120, mais o DNS e o tempo do servidor.",
            ],
            explain:
              "40 + 360 + 60 = 460 ms, e a página ainda nem começou a ser lida. Repare que dobrar a velocidade da internet não muda essa conta: ela depende da distância e do número de idas e voltas. Uma fonte vinda de outro domínio, com os mesmos tempos de rede, gasta pelo menos mais 400 ms até o primeiro byte dela.",
          },
        },
        {
          k: "texto",
          text: "A resposta vem em duas partes: os cabeçalhos e o conteúdo. No terminal, `curl -I` seguido do endereço mostra só os cabeçalhos. Três coisas ali explicam muito mistério: o código, o `content-type`, que diz o que o arquivo é, e o `cache-control`, que diz por quanto tempo o navegador pode guardar uma cópia.",
        },
        {
          k: "codigo",
          lang: "http",
          title: "Os cabeçalhos de uma folha de estilo",
          code: "HTTP/2 200\ncontent-type: text/css; charset=utf-8\ncache-control: max-age=604800\ncontent-length: 18230",
          notes: [
            {
              from: 2,
              text: "Se aqui viesse `text/html`, seria sinal de que o servidor mandou uma página de erro no lugar do CSS.",
            },
            {
              from: 3,
              text: "Em segundos: 604800 é uma semana. Durante esse tempo, o navegador usa a cópia guardada sem perguntar nada ao servidor.",
            },
          ],
        },
        {
          k: "tabela",
          caption: "Os códigos que você mais vai ver na aba Network",
          head: ["Código", "O que o servidor disse", "O que fazer"],
          rows: [
            ["`200`", "Aqui está", "Nada"],
            [
              "`301`",
              "Mudou de endereço, para sempre",
              "Apontar o link direto para o novo e poupar uma ida e volta",
            ],
            ["`304`", "A sua cópia ainda vale", "Nada: o conteúdo nem foi enviado de novo"],
            ["`404`", "Não existe nada aqui", "Conferir o caminho e as maiúsculas do arquivo"],
            ["`500`", "Eu quebrei", "Olhar o registro de erros do servidor, não o HTML"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "versao-antiga",
            title: "Aqui ainda aparece a antiga",
            level: "pratica",
            prompt:
              "Você publicou o `estilo.css` novo ontem. O arquivo sai com `cache-control: max-age=604800`, e clientes que visitaram a página na véspera continuam vendo o visual antigo. O HTML sai com `no-cache`, ou seja, é conferido com o servidor a cada visita. O que resolve para todos, hoje?",
            options: [
              {
                text: "Trocar o `max-age` do `estilo.css` por `no-cache` no servidor.",
                correct: false,
                feedback:
                  "Ajuda quem chegar daqui em diante. Quem já guardou a cópia tem ordem de usá-la por uma semana sem perguntar, então nem fica sabendo da mudança.",
              },
              {
                text: "Publicar o estilo como `estilo.v2.css` e trocar o nome no HTML.",
                correct: true,
                feedback:
                  "O HTML é conferido a cada visita e já chega com o nome novo. Para o navegador é outro arquivo, sem cópia guardada.",
              },
              {
                text: "Esperar, porque a cada visita o navegador pergunta se o arquivo mudou.",
                correct: false,
                feedback:
                  "Ele só pergunta depois que o prazo acaba. Dentro do `max-age`, usa a cópia direto.",
              },
              {
                text: "Pedir aos clientes que limpem o cache.",
                correct: false,
                feedback:
                  "Funciona para quem ler o aviso e souber fazer. Os outros continuam com a página velha, e você nem fica sabendo.",
              },
            ],
            hints: [
              "Dentro do prazo, o navegador não fala com o servidor sobre aquele arquivo.",
              "Qual dos dois arquivos é conferido sempre? Use esse para avisar da mudança.",
            ],
            explain:
              "Este é o motivo dos nomes estranhos que as ferramentas de build geram, como `estilo.9f2c1a.css`. O nome muda quando o conteúdo muda, e assim o arquivo pode ficar guardado por muito tempo sem risco.",
          },
        },
      ],
    },
    {
      id: "duas-arvores",
      title: "Do mesmo HTML, duas árvores",
      covers: [
        "fe-como-o-navegador-monta-a-tela--html-vira-dom",
        "fe-como-o-navegador-monta-a-tela--arvore-de-acessibilidade",
      ],
      blocks: [
        {
          k: "texto",
          text: "O HTML chega como texto, e o navegador o transforma numa árvore de objetos na memória, o DOM. O CSS e o JavaScript conversam com essa árvore, e nunca com o seu arquivo. E ela pode sair diferente do que você escreveu, porque o navegador conserta marcação errada sem avisar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quantos-paragrafos",
            title: "Quantos parágrafos?",
            level: "pratica",
            prompt:
              "Um `<p>` só aceita texto e elementos de linha. Quando o navegador encontra uma `<div>` dentro dele, fecha o parágrafo ali mesmo. Mais adiante aparece um `</p>` sem par, e para esse ele cria um parágrafo vazio. Quantos elementos `<p>` existem no DOM no fim? Escreva só o número.",
            lang: "html",
            code: '<p class="aviso">\n  Hoje tem:\n  <div>Pastel de queijo</div>\n</p>',
            accept: ["2", "dois"],
            hints: [
              "Percorra o código como o navegador: abre o `p`, lê o texto, encontra a `div`.",
              "O primeiro parágrafo termina antes da `div`. O `</p>` do final cria outro.",
            ],
            explain:
              'São dois: um com o texto "Hoje tem:" e outro vazio no fim. O pastel ficou do lado de fora, então o fundo que você deu a `.aviso` não chega nele. Quem olha só o arquivo procura o defeito no CSS por meia hora. A aba Elements mostra a árvore de verdade, e o conserto é trocar o `<p>` por uma `<div>`.',
          },
        },
        {
          k: "texto",
          text: "Quando o código-fonte e a aba Elements discordam, os dois estão certos sobre momentos diferentes. O fonte é o texto que chegou. Elements é a árvore agora, depois do conserto e depois de qualquer script. A diferença entre os dois é uma pista.",
        },
        {
          k: "texto",
          text: 'Do DOM o navegador tira uma segunda árvore, a de acessibilidade. É ela que o leitor de tela consulta. Cada controle entra ali com papel (o que é), nome (como se chama) e estado (marcado, aberto). O visual não conta: um ícone lindo sem nome é lido apenas como "botão".',
        },
        {
          k: "tabela",
          caption: "O que chega à árvore de acessibilidade, conferido no Chromium",
          head: ["No HTML", "Papel", "Nome", "Estado"],
          rows: [
            ["`<button>Pedir</button>`", "botão", "Pedir", "nenhum"],
            ['`<div onclick="pedir()">Pedir</div>`', "genérico", "nenhum", "nenhum"],
            ["`<button><svg></svg></button>`", "botão", "nenhum", "nenhum"],
            ['`<button aria-expanded="false">Menu</button>`', "botão", "Menu", "recolhido"],
            [
              '`<label><input type="checkbox" checked> Sem cebola</label>`',
              "caixa de seleção",
              "Sem cebola",
              "marcada",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "controles-mudos",
            title: "Os controles mudos",
            level: "pratica",
            prompt:
              "Imagine a página lida em voz alta. Marque as três linhas em que a pessoa não saberia o que o controle é ou para que serve.",
            lang: "html",
            code: '<button>Ver cardápio</button>\n<button><svg><!-- telefone --></svg></button>\n<a href="#mapa">Como chegar</a>\n<a href="#sacola"><svg><!-- sacola --></svg></a>\n<div onclick="pedir()">Pedir</div>\n<button aria-label="Fechar"><svg><!-- x --></svg></button>',
            lines: [2, 4, 5],
            hints: [
              "Em cada linha, procure o papel e o nome. O desenho não serve como nome.",
              "Duas têm papel e não têm nome. Uma tem texto e não tem papel.",
            ],
            explain:
              "A última linha mostra o conserto dos ícones: `aria-label` dá o nome. A `div` precisa virar `<button>`, que traz de brinde o foco e o teclado. No DevTools, o painel de acessibilidade ao lado de Elements mostra papel, nome e estado do elemento escolhido.",
          },
        },
      ],
    },
    {
      id: "tela-branca",
      title: "O que segura a tela branca",
      covers: [
        "fe-como-o-navegador-monta-a-tela--css-bloqueia-a-pintura",
        "fe-como-o-navegador-monta-a-tela--scripts-async-defer",
        "fe-como-o-navegador-monta-a-tela--onde-nasce-o-html",
      ],
      blocks: [
        {
          k: "texto",
          text: "Com o HTML chegando, o navegador poderia ir mostrando a página aos poucos. Duas coisas costumam impedir. A primeira é a folha de estilo. Dela sai outra árvore, o CSSOM, e sem ela a página apareceria crua e trocaria de roupa na sua frente. Por isso o navegador continua lendo o HTML enquanto o CSS baixa, mas não pinta nada até ele chegar.",
        },
        {
          k: "texto",
          text: 'A segunda é o script clássico, `<script src="…">` sem mais nada. Ele pode mudar o que vem depois, então a leitura do HTML para, o arquivo baixa, roda, e só então a leitura continua. Se houver um CSS pendente antes dele, o script ainda espera o CSS. Três escritas evitam essa parada:',
        },
        {
          k: "tabela",
          caption: "Quatro jeitos de carregar um script externo",
          head: ["Escrita", "A leitura do HTML", "Quando roda", "Ordem entre eles"],
          rows: [
            ["`<script src>`", "Para até baixar e rodar", "No ponto em que aparece", "A do HTML"],
            ["com `defer`", "Continua", "Depois do HTML inteiro", "A do HTML"],
            ["com `async`", "Continua, e para na hora de rodar", "Assim que chega", "A de chegada"],
            ['com `type="module"`', "Continua", "Depois do HTML inteiro", "A do HTML"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ordem-dos-scripts",
            title: "Quem roda primeiro?",
            level: "pratica",
            prompt:
              "No `<head>` estão três scripts, nesta ordem:\n- `menu.js`, clássico, demora 300 ms para baixar;\n- `precos.js`, com `defer`, 400 ms;\n- `pedido.js`, com `defer`, 50 ms.\nNo `<body>` está o parágrafo do cardápio e, no fim, um script curto escrito direto no HTML. Ponha os acontecimentos na ordem.",
            items: [
              "`menu.js` roda",
              "O parágrafo do cardápio entra no DOM",
              "O script curto do fim do `<body>` roda",
              "`precos.js` roda",
              "`pedido.js` roda",
            ],
            hints: [
              "O clássico no `<head>` segura tudo o que vem abaixo dele no arquivo.",
              "`pedido.js` chega antes, mas `defer` respeita a ordem do HTML e espera a leitura acabar.",
            ],
            explain:
              "Medimos esta página num Chromium, com os mesmos atrasos, e a ordem foi essa. O cardápio esperou 300 ms por um script que talvez só cuide de um menu. Com `defer` em `menu.js`, o parágrafo entraria primeiro. Com `async` nos outros dois, `pedido.js` poderia rodar antes de `precos.js`, e quebraria se dependesse dele.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "script-apressado",
            title: "O script apressado",
            level: "pratica",
            prompt:
              "A sacola tem três itens, e a página diz 0. O script conta os itens da lista num momento em que o navegador ainda não leu a lista. Faça a conta sair certa, mudando só a etiqueta `<script>`: ela fica no mesmo lugar, antes da lista, e o código de dentro continua igual. Como este script está escrito no próprio HTML, `defer` não tem efeito nele.",
            editable: ["html"],
            starter: {
              html: SACOLA_HTML,
              css: SACOLA_CSS,
              js: "",
            },
            solution: {
              html: SACOLA_HTML.replace("<script>", '<script type="module">'),
              css: SACOLA_CSS,
              js: "",
            },
            tests: [
              {
                name: "o total conta os três itens",
                hint: "Um dos quatro tipos de script espera o HTML inteiro, mesmo escrito dentro da página.",
                check:
                  "return $$('#sacola li').length === 3 && textOf('#total') === '3 itens na sacola'",
              },
              {
                name: "o script continua antes da lista, com o mesmo código",
                hint: "Mover o script para o fim também funciona no trabalho. Aqui, o treino é mudar quando ele roda.",
                check:
                  "const s = $$('script').find((e) => e.textContent.includes('#total')); return Boolean(s) && !/setTimeout|addEventListener|requestAnimationFrame/.test(s.textContent) && s.textContent.includes('itens.length + \" itens na sacola\"') && Boolean(s.compareDocumentPosition($('#sacola')) & Node.DOCUMENT_POSITION_FOLLOWING)",
              },
            ],
            hints: [
              "Volte à tabela: quais escritas só rodam depois do HTML inteiro?",
              "`defer` precisa de `src`. A outra opção é um valor do atributo `type`.",
              'Escreva `<script type="module">`.',
            ],
            explain:
              "O script clássico só enxerga o que já foi lido acima dele, e por isso contou zero. O módulo esperou a árvore ficar pronta. O mesmo defeito tem uma cara mais barulhenta: se o script procura um elemento que ainda não existe, `querySelector` devolve `null`, e a página para com um erro que fala de ler ou mudar uma propriedade de `null`.",
          },
        },
        {
          k: "texto",
          text: "Falta um motivo para a tela branca, e ele começa no servidor. O HTML pode ficar pronto no build, antes de qualquer visita. Pode ser montado no servidor a cada pedido. Ou pode chegar quase vazio, para o JavaScript criar tudo no navegador. Neste último caso, nada aparece até o script baixar e rodar.",
        },
        {
          k: "comparacao",
          left: {
            title: "Chega pronto",
            verdict: "neutro",
            text: "Feito no build ou no servidor. O texto aparece mesmo se o script falhar. Feito a cada pedido, custa tempo do servidor.",
            code: {
              lang: "html",
              code: '<main>\n  <h1>Pastel da Praça</h1>\n  <ul>\n    <li>Queijo</li>\n    <li>Carne</li>\n  </ul>\n</main>\n<script src="app.js" defer></script>',
            },
          },
          right: {
            title: "Nasce no navegador",
            verdict: "neutro",
            text: "Serve bem a ferramentas que ficam abertas o dia todo. Na primeira visita, a tela espera o `app.js` inteiro.",
            code: {
              lang: "html",
              code: '<div id="app"></div>\n<script src="app.js"\n  type="module"></script>',
            },
          },
        },
        {
          k: "pense",
          question: "Como descobrir, sem ver o código do servidor, de que jeito uma página nasce?",
          answer:
            "Desligue o JavaScript e recarregue. No Chrome, abra o DevTools, aperte `Ctrl+Shift+P` e procure por `Disable JavaScript`. Se o conteúdo continua ali, ele veio no HTML. Se sobra uma tela vazia, ele nasce no navegador. Ver o código-fonte da página conta a mesma história: procure ali uma frase que você leu na tela.",
        },
      ],
    },
    {
      id: "uma-fila-so",
      title: "Da árvore aos pixels, numa fila só",
      covers: [
        "fe-como-o-navegador-monta-a-tela--estilo-layout-pintura",
        "fe-como-o-navegador-monta-a-tela--thread-principal",
      ],
      blocks: [
        {
          k: "texto",
          text: "Com as árvores prontas, faltam quatro etapas. Estilo: que regras valem para cada elemento. Layout: tamanho e posição de cada caixa. Pintura: cores, letras e bordas viram pixels. Composição: as camadas pintadas são empilhadas. Toda mudança na tela refaz esse caminho a partir de algum ponto, e o que você muda decide de onde ele recomeça.",
        },
        {
          k: "diagrama",
          caption: "Quanto mais cedo a mudança entra, mais etapas ela obriga a refazer.",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "estilo", label: "Estilo", hint: "que regras valem" },
              { id: "layout", label: "Layout", hint: "width, top e left entram aqui" },
              { id: "pintura", label: "Pintura", hint: "color e box-shadow entram aqui" },
              {
                id: "composicao",
                label: "Composição",
                hint: "transform e opacity podem entrar aqui",
                accent: true,
              },
            ],
            edges: [
              { from: "estilo", to: "layout" },
              { from: "layout", to: "pintura" },
              { from: "pintura", to: "composicao" },
            ],
          },
        },
        {
          k: "texto",
          text: "Mudar `left` obriga o navegador a refazer posições, repintar e compor de novo, a cada quadro da animação. `transform` desloca o que já foi desenhado e deixa o layout como estava. Muitas vezes ele fica só na composição, a etapa mais barata. Muitas vezes, e não sempre: a aba Performance é quem confirma.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "gaveta-sem-layout",
            title: "Uma gaveta que não mexe no layout",
            level: "pratica",
            prompt:
              "Esta gaveta abre mudando `left`, e o layout é refeito a cada quadro. Faça o mesmo movimento com `transform`, mudando só o CSS. As linhas novas já estão lá, dentro de comentários:\n- Fechada, a gaveta fica toda fora da tela, à esquerda.\n- Aberta, ela encosta na borda esquerda.\n- O valor de `left` é o mesmo nos dois estados.\n- A transição passa a ser do `transform`, com a duração que você quiser.",
            editable: ["css"],
            starter: { html: GAVETA_HTML, css: GAVETA_CSS, js: GAVETA_JS },
            solution: {
              html: GAVETA_HTML,
              css: GAVETA_CSS.replace(
                "  left: -240px;\n  transition: left 250ms;\n  /* transform: translateX(-100%); */\n",
                "  left: 0;\n  transition: transform 250ms;\n  transform: translateX(-100%);\n",
              ).replace("  left: 0;\n  /* transform: none; */\n", "  transform: none;\n"),
              js: GAVETA_JS,
            },
            tests: [
              {
                name: "fechada, a gaveta fica toda fora da tela",
                hint: "`translateX(-100%)` desloca a caixa para a esquerda na medida da própria largura.",
                check: "return box('.gaveta').right <= 0.5 && box('.gaveta').width > 100",
              },
              {
                name: "aberta, ela encosta na borda esquerda",
                hint: "Na regra `.aberta`, desfaça o deslocamento. A posição base já precisa ser `left: 0`.",
                check:
                  "await click('#abrir'); await settle(); return textOf('.gaveta') !== '' && Math.abs(box('.gaveta').left) < 1",
              },
              {
                name: "abrir não muda a posição dela no layout, só a imagem se move",
                hint: "`left` ainda muda entre fechada e aberta. Deixe o mesmo valor nas duas.",
                check:
                  "const g = $('.gaveta'); const lugar = () => [g.offsetLeft, g.offsetTop, g.offsetWidth, g.offsetHeight].join(); const antes = lugar(); const x = box(g).left; await click('#abrir'); await settle(); return lugar() === antes && Math.abs(box(g).left - x) > 100",
              },
              {
                name: "a transição é do `transform`",
                hint: "`transition` ainda cita `left`.",
                check:
                  "return /transform|translate|all/.test(css('.gaveta', 'transition-property')) && css('.gaveta', 'transition-duration').split(',').some((d) => parseFloat(d) > 0)",
              },
            ],
            hints: [
              "São três trocas: a posição base, o deslocamento e a propriedade citada na transição.",
              "Na `.gaveta`, `left: 0` com `transform: translateX(-100%)`. O que a `.aberta` precisa desfazer?",
              "Na `.aberta`, troque `left: 0` por `transform: none`. Na `.gaveta`, escreva `transition: transform 250ms`.",
            ],
            explain:
              "Para o layout, a gaveta nunca saiu do lugar: só a imagem dela deslizou. O terceiro teste mediu isso com `offsetLeft`, que ignora o `transform`. A regra que sobra para o dia a dia: para mover e aparecer, tente primeiro `transform` e `opacity`.",
          },
        },
        {
          k: "texto",
          text: "Falta o sintoma do toque sem resposta. Script, estilo e layout dividem uma fila só, a thread principal, e ela atende um serviço por vez, até o fim. A 60 quadros por segundo sobram cerca de 16 ms para cada quadro. Um cálculo de 200 ms come doze quadros seguidos, e o toque do dono espera na fila atrás dele. Acima de 50 ms, a tarefa já é chamada de longa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "fila-do-clique",
            title: "Quem espera quem?",
            level: "pratica",
            prompt:
              "`setTimeout` com 0 põe uma função no fim da fila, como faz um clique que chega no meio do trabalho. O que aparece no console? Uma linha para cada mensagem, na ordem.",
            lang: "js",
            code: 'setTimeout(() => console.log("clique atendido"), 0);\n\nlet total = 0;\nfor (let i = 0; i < 50000; i++) {\n  total += i;\n}\nconsole.log("conta pronta");',
            accept: ["conta pronta\nclique atendido"],
            hints: [
              "Zero milissegundos quer dizer assim que a fila andar, e não agora.",
              "O laço e o último `console.log` fazem parte da tarefa que já está rodando.",
            ],
            explain:
              "A função do `setTimeout` estava pronta antes da conta e mesmo assim esperou. Troque a conta por um filtro em dez mil produtos e você tem o botão que não responde. O conserto é dividir o trabalho em pedaços e deixar a fila andar entre eles, assunto que volta quando você estudar JavaScript e desempenho.",
          },
        },
      ],
    },
    {
      id: "a-tela-que-pula",
      title: "Por que a tela pula",
      covers: ["fe-como-o-navegador-monta-a-tela--salto-de-layout"],
      blocks: [
        {
          k: "texto",
          text: "O botão que fugiu do dedo é defeito de layout. A foto chega depois do HTML. Enquanto ela não vem e ninguém disse o tamanho, o navegador reserva altura quase zero. Quando chega, precisa de espaço e empurra tudo o que está embaixo. Anúncio e aviso que entram por script fazem igual. Uma fonte externa também: ao trocar a letra provisória pela definitiva, muda a largura das palavras, e uma linha vira duas.",
        },
        {
          k: "texto",
          text: "Em todos os casos o conserto é avisar o tamanho antes. Na imagem, com `width` e `height` no HTML. O navegador tira dali a proporção e guarda o espaço certo mesmo que o CSS encolha a foto na tela estreita.",
        },
        {
          k: "codigo",
          lang: "html",
          title: "A foto que guarda o próprio lugar",
          code: '<img src="pastel.jpg" width="600" height="240"\n     alt="Pastel aberto ao meio">\n\n<style>\n  img { max-width: 100%; height: auto; }\n  #anuncio { min-height: 90px; }\n</style>',
          notes: [
            {
              from: 1,
              text: "O tamanho real do arquivo, sem unidade. O que importa aqui é a proporção de 600 por 240.",
            },
            {
              from: 5,
              text: "Sem `height: auto`, a largura encolhe, a altura fica em 240 e a foto sai espremida.",
            },
            {
              from: 6,
              text: "Conteúdo que entra depois ganha um espaço mínimo reservado. Se vier maior, ainda empurra um pouco.",
            },
          ],
        },
        {
          k: "texto",
          text: "Agora dá para ler uma reclamação como quem lê um mapa. Antes de abrir o código, pergunte em que momento o sintoma aparece: antes de ver qualquer coisa, enquanto as peças chegam ou depois de tudo pronto.",
        },
        {
          k: "tabela",
          caption: "Da reclamação à etapa",
          head: ["O que a pessoa conta", "Onde olhar primeiro"],
          rows: [
            [
              "Fica tudo branco e, de repente, aparece a página inteira",
              "CSS ou script clássico no `<head>` segurando a pintura",
            ],
            ["O texto desce quando a foto aparece", "Layout: imagem sem `width` e `height`"],
            [
              "Toco no botão e ele demora um segundo para reagir",
              "Thread principal: tarefa longa na frente do clique",
            ],
            ["Aqui ainda está o preço do mês passado", "Cache: cópia guardada dentro do prazo"],
            [
              "O leitor de tela lê só a palavra botão",
              "Árvore de acessibilidade: controle sem nome",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "narre-o-caminho",
            title: "Do Enter aos pixels, com as suas palavras",
            level: "pratica",
            prompt:
              "O dono da pastelaria pergunta o que acontece entre o Enter e a tela. Conte o caminho em oito linhas, uma por etapa, na ordem em que elas acontecem. Cada linha começa com o nome da etapa e dois-pontos e diz o que é feito ali. Os nomes, em ordem alfabética:\n- `Composição:`, `Conexão:`, `DNS:`, `DOM:`\n- `Estilo:`, `Layout:`, `Pedido:`, `Pintura:`\nTermine com dois diagnósticos, cada um com o nome de uma das oito etapas:\n- `Servidor não encontrado:` a etapa que falhou quando o navegador diz isso.\n- `Botão que desce:` a etapa refeita quando a foto chega e empurra o botão.",
            starter:
              "Composição:\nConexão:\nDNS:\nDOM:\nEstilo:\nLayout:\nPedido:\nPintura:\n\nServidor não encontrado:\nBotão que desce:",
            rules: [
              {
                name: "As oito etapas estão explicadas",
                must: [
                  "^[\\W\\d]{0,8}dns[\\s*]*:.*\\p{L}.{17,}",
                  "^[\\W\\d]{0,8}conex[ãa]o[\\s*]*:.*\\p{L}.{17,}",
                  "^[\\W\\d]{0,8}pedido[\\s*]*:.*\\p{L}.{17,}",
                  "^[\\W\\d]{0,8}dom[\\s*]*:.*\\p{L}.{17,}",
                  "^[\\W\\d]{0,8}estilo[\\s*]*:.*\\p{L}.{17,}",
                  "^[\\W\\d]{0,8}layout[\\s*]*:.*\\p{L}.{17,}",
                  "^[\\W\\d]{0,8}pintura[\\s*]*:.*\\p{L}.{17,}",
                  "^[\\W\\d]{0,8}composi[çc][ãa]o[\\s*]*:.*\\p{L}.{17,}",
                ],
                fix: "Alguma etapa ficou sem linha própria, ou com uma palavra só. Diga o que entra e o que sai dela.",
              },
              {
                name: "Primeiro a rede: endereço, conexão, pedido",
                must: [
                  "^[\\W\\d]{0,8}dns[\\s*]*:[\\s\\S]*^[\\W\\d]{0,8}conex[ãa]o[\\s*]*:",
                  "^[\\W\\d]{0,8}conex[ãa]o[\\s*]*:[\\s\\S]*^[\\W\\d]{0,8}pedido[\\s*]*:",
                  "^[\\W\\d]{0,8}pedido[\\s*]*:[\\s\\S]*^[\\W\\d]{0,8}dom[\\s*]*:",
                ],
                fix: "Volte ao desenho do primeiro capítulo. Sem saber o número do servidor, dá para conversar com ele? E dá para pedir antes de conversar?",
              },
              {
                name: "Depois a tela: da árvore às camadas",
                must: [
                  "^[\\W\\d]{0,8}dom[\\s*]*:[\\s\\S]*^[\\W\\d]{0,8}estilo[\\s*]*:",
                  "^[\\W\\d]{0,8}estilo[\\s*]*:[\\s\\S]*^[\\W\\d]{0,8}layout[\\s*]*:",
                  "^[\\W\\d]{0,8}layout[\\s*]*:[\\s\\S]*^[\\W\\d]{0,8}pintura[\\s*]*:",
                  "^[\\W\\d]{0,8}pintura[\\s*]*:[\\s\\S]*^[\\W\\d]{0,8}composi[çc][ãa]o[\\s*]*:",
                ],
                fix: "Uma etapa usa o resultado da outra. Para pintar uma caixa, o que já precisa estar decidido?",
              },
              {
                name: "Servidor não encontrado: a etapa certa",
                must: ["^[\\W\\d]{0,8}servidor n[ãa]o encontrado[\\s*]*:.*\\bdns\\b"],
                fix: "O navegador nem chegou a conversar com o servidor. Que pergunta ficou sem resposta?",
              },
              {
                name: "Botão que desce: a etapa certa",
                must: ["^[\\W\\d]{0,8}bot[ãa]o que desce[\\s*]*:.*\\blayout\\b"],
                fix: "A cor do botão é a mesma. O que mudou nele?",
              },
            ],
            model:
              "DNS: o navegador pergunta qual é o número de IP daquele endereço.\nConexão: os dois lados se cumprimentam e combinam a criptografia.\nPedido: o navegador pede a página, e o servidor responde com o HTML.\nDOM: o texto do HTML vira uma árvore de objetos na memória.\nEstilo: para cada elemento, decide que regras do CSS valem.\nLayout: calcula o tamanho e a posição de cada caixa.\nPintura: letras, cores e bordas viram pixels.\nComposição: as camadas pintadas são empilhadas na tela.\n\nServidor não encontrado: DNS\nBotão que desce: layout",
            hints: [
              "São três etapas de rede, uma que lê o HTML e quatro que terminam na tela.",
              "Para cada etapa, complete: recebe tal coisa e entrega tal outra. A entrega de uma é o que a seguinte recebe.",
              "A ordem começa em DNS, conexão, pedido e DOM. As outras quatro estão no diagrama do capítulo anterior.",
            ],
            explain:
              "Se você consegue contar para o dono, consegue usar para investigar: cada etapa tem um painel. Network mostra a rede e o cache, Performance mostra a fila, o layout e a pintura, e Elements mostra o DOM. A plataforma conferiu a ordem e os dois diagnósticos. O resto, confira lendo em voz alta para alguém que não programa.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "web",
    id: "pastelaria-na-rua",
    title: "A pastelaria no celular do dono",
    level: "desafio",
    prompt:
      "Esta é a página do começo da aula, com a rede lenta simulada pelo JavaScript: a foto chega em 0,7 segundo e o anúncio, em 1,5. Olhe a prévia e veja os botões descerem duas vezes. Conserte o HTML e o CSS:\n- A página diz 0 sabores, e o cardápio tem quatro. Quem escreve o número certo continua sendo o script.\n- Nem a foto nem o anúncio podem mexer no botão Pedir.\n- A foto original tem 600 por 240 pixels e não pode sair espremida, nem em 320 pixels de largura.\n- O anúncio tem 90 pixels de altura, e o espaço guardado para ele não passa de 120.\n- O botão do telefone precisa de um nome que diga para que ele serve. Botão e ícone não dizem.",
    editable: ["html", "css"],
    starter: {
      html: PASTEL_HTML,
      css: PASTEL_CSS,
      js: PASTEL_JS,
    },
    solution: {
      html: PASTEL_HTML.replace("<script>", '<script type="module">')
        .replace('id="foto"', 'id="foto" width="600" height="240"')
        .replace('id="ligar"', 'id="ligar" aria-label="Ligar para a pastelaria"'),
      css: PASTEL_CSS.replace("  /* height: auto; */\n", "  height: auto;\n").replace(
        "  /* min-height: 0; */\n",
        "  min-height: 90px;\n",
      ),
      js: PASTEL_JS,
    },
    tests: [
      {
        name: "o script conta os quatro sabores",
        hint: "Ele roda antes de o navegador ler o cardápio. Mude quando ele roda, ou de lugar.",
        check:
          "return $$('#cardapio li').length === 4 && $$('script').some((s) => s.textContent.includes('#cardapio li')) && textOf('#sabores') === '4 sabores hoje'",
      },
      {
        name: "em 360 pixels, a foto chega e o botão Pedir não se mexe",
        hint: "O navegador precisa saber a proporção da foto antes de ela chegar.",
        check:
          "await width(360); const f = $('#foto'); await f.decode(); const y = box('#pedir').top; chegaFoto(); await f.decode(); await wait(30); return Math.abs(box('#pedir').top - y) < 1 && box(f).height > 80",
      },
      {
        name: "em 360 pixels, o anúncio chega e o botão Pedir não se mexe",
        hint: "Reserve em `#anuncio` a altura que ele vai ocupar, sem deixar um buraco maior que o anúncio.",
        check:
          "await width(360); const y = box('#pedir').top; const vazio = box('#anuncio').height; chegaAnuncio(); await wait(30); return Math.abs(box('#pedir').top - y) < 1 && box('.promo').height > 60 && vazio <= 121",
      },
      {
        name: "em 320 pixels, a foto cabe e mantém a proporção",
        hint: "Se a foto ficou espremida, falta deixar a altura acompanhar a largura.",
        check:
          "await width(320); const f = $('#foto'); chegaFoto(); await f.decode(); await wait(30); const b = box(f); return b.width > 200 && Math.abs(b.width / b.height - 2.5) < 0.05 && document.documentElement.scrollWidth <= innerWidth",
      },
      {
        name: "o botão do telefone tem um nome que diz para que serve",
        hint: "O ícone não vira nome. Um atributo no botão resolve, com um verbo ou um destino dentro.",
        check:
          "const nome = nameOf('#ligar').toLowerCase().replace(/bot[ãa]o|[íi]cone|button|icon|clique|toque|aqui|\\b(de|do|da|o|um)\\b/g, ' ').trim(); return $('#ligar').matches('button, a[href]') && /\\p{L}{3,}/u.test(nome)",
      },
    ],
    hints: [
      "Cada defeito mora numa etapa: script, layout duas vezes e árvore de acessibilidade. Conserte um por vez e olhe a prévia.",
      '`type="module"` no script, `width="600" height="240"` na foto e `aria-label` no botão resolvem o HTML.',
      "No CSS as duas linhas que faltam estão comentadas: `height: auto` na regra `img` e `min-height` em `#anuncio`. A segunda precisa do número certo.",
    ],
    explain:
      "Os saltos não apareciam no seu notebook, porque ali tudo chega antes de você piscar. O zero e o botão sem nome estavam lá o tempo todo, esperando alguém conferir. Na sua máquina, repita com um site de verdade: aba Network com a rede lenta ligada, uma correção por vez, medindo antes e depois. Os tempos daqui são simulados e servem para enxergar o efeito, não para comparar desempenho.",
  },
  recap: [
    "Antes do HTML há DNS, conexão, TLS e pedido. Cada domínio novo repete quase tudo.",
    "`cache-control` diz por quanto tempo a cópia vale sem perguntar. Mudou o conteúdo, mude o nome do arquivo.",
    "O DOM é a árvore que o navegador entendeu, já com os consertos dele. Dela sai a árvore de acessibilidade, com papel, nome e estado.",
    "CSS pendente segura a pintura; script clássico segura a leitura. `defer` e módulo esperam o HTML inteiro, e `async` roda quando chega.",
    "`width` refaz o layout, `color` repinta, `transform` e `opacity` podem ficar só na composição. Script, estilo e layout dividem a mesma fila com o clique.",
    "A tela pula quando algo chega sem lugar reservado. Diga o tamanho antes.",
  ],
};
