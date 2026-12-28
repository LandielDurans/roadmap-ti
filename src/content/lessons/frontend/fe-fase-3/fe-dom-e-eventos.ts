import type { Lesson } from "@/domain/lesson";

const CSS = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1e1b4b;
  background: #fef3c7;
}
main {
  max-width: 36rem;
  margin-inline: auto;
}
h1 {
  margin: 0 0 1rem;
  line-height: 1.1;
}
ul {
  display: grid;
  gap: 0.5rem;
  margin: 1rem 0;
  padding: 0;
  list-style: none;
}
.objeto {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  padding: 0.75rem 1rem;
  border-left: 0.5rem solid #4338ca;
  background: #fff;
}
.nome {
  flex: 1 1 10rem;
  font-weight: 700;
}
button {
  min-height: 44px;
  padding: 0 1rem;
  border: 2px solid #4338ca;
  border-radius: 0.5rem;
  font: inherit;
  font-weight: 700;
  color: #3730a3;
  background: #fff;
}
button svg {
  width: 1em;
  height: 1em;
}
button[aria-pressed="true"] {
  color: #fff;
  background: #3730a3;
}
:focus-visible {
  outline: 4px solid #b45309;
  outline-offset: 2px;
}
.filtro {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-block: 0.5rem 1.25rem;
}
`;

const MOLDE_HTML = `<main>
  <h1>Achados e perdidos</h1>
  <ul id="lista"></ul>

  <template id="modelo">
    <li class="objeto">
      <span class="nome"></span>
      <span class="local"></span>
      <button type="button" data-acao="devolver">Devolver</button>
    </li>
  </template>
</main>

<script>
  // Veio do formulário público: qualquer pessoa escreve aqui.
  const objetos = [
    { id: "41", nome: "Guarda-chuva preto", local: "Plataforma 3" },
    { id: "42", nome: "Mochila <b>quase</b> nova", local: "Banco & bebedouro" },
    {
      id: "43",
      nome: "<img src=x onerror=\\"document.querySelector('h1').textContent='Invadido'\\">",
      local: "Ônibus das 7h",
    },
  ];
</script>
`;

const ICONE = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h9M7 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

const item = (nome: string) => `    <li class="objeto">
      <span class="nome">${nome}</span>
      <button type="button" data-acao="ficha">Ficha</button>
      <button type="button" data-acao="devolver">${ICONE} Devolver</button>
    </li>`;

const BALCAO_HTML = `<main>
  <h1>Achados e perdidos</h1>
  <p><b id="total">3</b> no balcão</p>
  <ul id="lista">
${["Guarda-chuva preto", "Mochila azul", "Violão sem corda"].map(item).join("\n")}
  </ul>
  <button type="button" id="chegou">Chegou mais um</button>
</main>

<script>
  // Atualiza o número lá em cima. Já está pronta: é só chamar.
  function contar() {
    const itens = document.querySelectorAll("#lista .objeto");
    document.querySelector("#total").textContent = itens.length;
  }
  // Simula a entrega de um objeto novo durante o dia.
  document.querySelector("#chegou").addEventListener("click", () => {
    const lista = document.querySelector("#lista");
    lista.insertAdjacentHTML(
      "beforeend",
      \`<li class="objeto"><span class="nome">Boné listrado</span>
        <button type="button" data-acao="ficha">Ficha</button>
        <button type="button" data-acao="devolver">${ICONE} Devolver</button></li>\`,
    );
    contar();
  });
</script>
`;

const FILTRO_HTML = `<main>
  <h1>Achados e perdidos</h1>
  <p id="t-lugar">Onde foi achado</p>
  <div class="filtro" id="lugar" role="toolbar" aria-labelledby="t-lugar">
    <button type="button" data-valor="plataforma" aria-pressed="false">Plataforma</button>
    <button type="button" data-valor="onibus" aria-pressed="false">Ônibus</button>
    <button type="button" data-valor="lanchonete" aria-pressed="false">Lanchonete</button>
  </div>
  <p id="t-tipo">O que é</p>
  <div class="filtro" id="tipo" role="toolbar" aria-labelledby="t-tipo">
    <button type="button" data-valor="roupa" aria-pressed="false">Roupa</button>
    <button type="button" data-valor="documento" aria-pressed="true">Documento</button>
    <button type="button" data-valor="bagagem" aria-pressed="false">Bagagem</button>
    <button type="button" data-valor="outros" aria-pressed="false">Outros</button>
  </div>
  <p>Última escolha: <b id="resultado" role="status">nenhuma</b></p>
  <button type="button" id="desligar">Desligar o primeiro filtro</button>
</main>

<script>
  // A página cria os dois filtros e ouve o aviso que eles mandam.
  document.addEventListener("DOMContentLoaded", () => {
    window.filtros = [
      criarFiltro(document.querySelector("#lugar")),
      criarFiltro(document.querySelector("#tipo")),
    ];
  });
  document.querySelector("main").addEventListener("filtro", (evento) => {
    document.querySelector("#resultado").textContent =
      evento.detail.valores.join(", ") || "nenhuma";
  });
  document.querySelector("#desligar").addEventListener("click", () => {
    window.filtros[0].destroy();
  });
</script>
`;

export const lesson: Lesson = {
  topicId: "fe-dom-e-eventos",
  opening:
    "A rodoviária tem um balcão de achados e perdidos, e uma tela lista o que chega durante o dia. De manhã, os botões `Devolver` funcionam. À tarde, os objetos que chegaram depois do almoço não respondem ao clique. E a Neide, que trabalha só com o teclado, perde o lugar na lista cada vez que devolve um guarda-chuva. O console não mostra erro. O que esse código não combinou com a página?",
  goal: "No fim você monta uma lista sem deixar texto virar código, atende cliques em itens que ainda nem chegaram, põe o foco no lugar certo e escreve um componente que se opera pelas setas e se desliga sem deixar nada para trás.",
  chapters: [
    {
      id: "ler-e-escrever-na-arvore",
      title: "Ler e escrever na árvore",
      covers: ["fe-dom-e-eventos--ler-e-alterar", "fe-dom-e-eventos--criar-em-lote"],
      blocks: [
        {
          k: "texto",
          text: "O navegador transforma o HTML numa árvore de objetos, o DOM, e é nela que o JavaScript mexe. `querySelector` recebe um seletor de CSS e devolve o primeiro elemento que serve, ou `null`. `querySelectorAll` devolve todos os que existem naquele instante. `closest` anda para o outro lado: começa no próprio elemento e sobe de pai em pai até achar um que sirva.",
        },
        {
          k: "texto",
          text: 'Um dado seu mora no elemento em atributos `data-`: `data-id="41"` vira `item.dataset.id`, sempre texto. Para mudar a aparência, ligue e desligue uma classe com `classList.toggle("atrasado", venceu)` e deixe o desenho no CSS.',
        },
        {
          k: "texto",
          text: "Texto entra por `textContent`. O `innerHTML` interpreta o que recebe como HTML, e a descrição de um objeto perdido vem de um formulário que qualquer um preenche. Basta alguém escrever uma imagem quebrada com um `onerror`, e o código dessa pessoa roda na tela do balcão. O nome disso é XSS, injeção de script na página. Com `textContent` nada é interpretado: quem escreve `<b>` vê `<b>`.",
        },
        {
          k: "texto",
          text: "Para criar muitos iguais, escreva o molde no HTML, dentro de `<template>`. O navegador guarda o conteúdo sem mostrar, e cada `cloneNode(true)` dá uma cópia inteira. Monte todas e entregue de uma vez: `append` soma ao que já existe, e `replaceChildren` troca tudo.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Um quadro de avisos feito de cópias",
          code: `const modelo = document.querySelector("#modelo-aviso");

const itens = avisos.map((aviso) => {
  const copia = modelo.content.cloneNode(true);
  copia.querySelector(".aviso").dataset.id = aviso.id;
  copia.querySelector(".texto").textContent = aviso.texto;
  return copia;
});

quadro.replaceChildren(...itens);`,
          notes: [
            { from: 4, text: "O molde fica em `content`. O `true` pede a cópia com os filhos." },
            { from: 10, text: "Uma escrita só na página, com a lista inteira no lugar da antiga." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-que-veio-de-fora",
            kind: "web",
            level: "pratica",
            title: "A lista que veio de fora",
            prompt:
              "Olhe o título na prévia: alguém escreveu código no nome de um objeto, e ele rodou. Reescreva `desenhar(lista, objetos)`:\n- cada objeto vira uma cópia do `<template>`: se o molde mudar, a próxima lista muda junto\n- o `li` recebe o `id` em `data-id`, e `.nome` e `.local` recebem os textos\n- o texto aparece como foi escrito, e nada dele vira elemento\n- chamar de novo troca a lista, sem somar à antiga",
            editable: ["js"],
            starter: {
              html: MOLDE_HTML,
              css: CSS,
              js: `function desenhar(lista, objetos) {
  for (const { id, nome, local } of objetos) {
    lista.innerHTML += \`<li class="objeto" data-id="\${id}">
      <span class="nome">\${nome}</span>
      <span class="local">\${local}</span>
    </li>\`;
  }
}

desenhar(document.querySelector("#lista"), objetos);
`,
            },
            solution: {
              html: MOLDE_HTML,
              css: CSS,
              js: `function desenhar(lista, objetos) {
  const modelo = document.querySelector("#modelo");
  const itens = objetos.map(({ id, nome, local }) => {
    const copia = modelo.content.cloneNode(true);
    copia.querySelector(".objeto").dataset.id = id;
    copia.querySelector(".nome").textContent = nome;
    copia.querySelector(".local").textContent = local;
    return copia;
  });
  lista.replaceChildren(...itens);
}

desenhar(document.querySelector("#lista"), objetos);
`,
            },
            tests: [
              {
                name: "cada objeto vira um item com nome, local, `data-id` e botão",
                hint: "O botão `Devolver` está no molde. Se ele não aparece, o item não veio de lá.",
                check:
                  "const i = $$('#lista > .objeto'); return i.length === 3 && i.map((e) => e.dataset.id).join() === '41,42,43' && textOf(i[0].querySelector('.nome')) === 'Guarda-chuva preto' && textOf(i[2].querySelector('.local')) === 'Ônibus das 7h' && i.every((e) => e.querySelector('button[data-acao=devolver]'))",
              },
              {
                name: "o texto aparece como foi escrito, e nada dele vira elemento",
                hint: "Procure `innerHTML`. Para texto existe outra propriedade.",
                check:
                  "const i = $$('#lista .nome'); return i.length === 3 && i[1].textContent.trim() === objetos[1].nome && i[2].textContent.trim() === objetos[2].nome && $$('#lista .local')[1].textContent.trim() === 'Banco & bebedouro' && !$('#lista .nome *, #lista .local *, #lista img') && textOf('h1') === 'Achados e perdidos' && (desenhar($('#lista'), [{ id: '7', nome: 'Boné', local: 'Guichê <b>2</b>' }]), $('#lista .local').textContent.trim() === 'Guichê <b>2</b>')",
              },
              {
                name: "desenhar de novo troca a lista",
                hint: "`append` soma. Quem troca tudo de uma vez é `replaceChildren`.",
                check:
                  "desenhar($('#lista'), [{ id: '90', nome: 'Boné', local: 'Guichê' }]); const um = $$('#lista > .objeto').length === 1 && $('#lista .objeto').dataset.id === '90'; desenhar($('#lista'), []); return um && $('#lista').children.length === 0",
              },
              {
                name: "se o molde muda, a próxima lista muda junto",
                hint: "Copie o conteúdo do `<template>` a cada chamada, em vez de repetir as etiquetas no JavaScript.",
                check:
                  "$('#modelo').content.querySelector('button').textContent = 'Entregar'; desenhar($('#lista'), objetos); return $$('#lista button').length === 3 && $$('#lista button').every((b) => textOf(b) === 'Entregar')",
              },
            ],
            hints: [
              "O exemplo do quadro de avisos tem quase a mesma forma. Troque os nomes.",
              "Dentro do `map`: copie `modelo.content`, preencha os três campos da cópia e devolva a cópia.",
              "No fim, `lista.replaceChildren(...itens)`. Com a lista vazia, ela esvazia a página.",
            ],
            explain:
              "O nome malicioso continua lá, agora inofensivo: virou texto na tela. Na revisão, procure `innerHTML`, `insertAdjacentHTML` e `outerHTML` e pergunte de onde vem o que entra. Se for texto fixo seu, tudo bem. Se passou por uma pessoa ou por um servidor, `textContent`.",
          },
        },
        {
          k: "texto",
          text: "Falta um cuidado com medidas. Quando você muda um estilo, o navegador deixa a conta das posições para depois. Se a linha seguinte pergunta `offsetHeight`, ele precisa calcular ali mesmo para responder. Num laço que lê e escreve a cada volta, a conta se repete por item: no Chromium, uma lista de 200 pediu 200 cálculos de layout.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duzentas-contas-de-layout",
            kind: "quiz",
            level: "aquecimento",
            title: "Duzentas contas para uma lista",
            prompt:
              "Um laço passa pelos 200 cartões da lista. Em cada volta ele lê `cartao.offsetHeight` e, com esse número, escreve `cartao.style.minHeight`. O que faz as 200 contas de layout virarem uma?",
            options: [
              {
                text: "Trocar `offsetHeight` por `getBoundingClientRect()`",
                correct: false,
                feedback:
                  "As duas perguntam a medida atual, e as duas forçam a conta. Com a troca, continuam sendo 200.",
              },
              {
                text: "Rodar o mesmo laço dentro de `requestAnimationFrame`",
                correct: false,
                feedback:
                  "Muda a hora em que o laço roda, e não o que ele faz. Dentro dele, leitura e escrita continuam se alternando: 200 contas.",
              },
              {
                text: "Ler todas as alturas num laço e escrever em outro",
                correct: true,
                feedback:
                  "A primeira leitura já acha tudo calculado, as outras aproveitam, e as escritas se acumulam para uma conta só no fim.",
              },
              {
                text: "Trocar o `for...of` por `forEach`",
                correct: false,
                feedback: "É o mesmo laço com outra roupa. A ordem das operações não mudou.",
              },
            ],
            hints: [
              "O problema está na alternância. O que acontece se nenhuma leitura vier depois de uma escrita?",
            ],
            explain:
              "As quatro versões foram medidas no Chromium: 200, 200, 1 e 200. Agrupar leituras e escritas vale para qualquer medida, como `offsetTop` e `scrollHeight`. E, antes de medir por JavaScript, veja se o CSS resolve: numa grade, os cartões da mesma linha já ficam com a mesma altura.",
          },
        },
      ],
    },
    {
      id: "o-caminho-do-clique",
      title: "O caminho do clique",
      covers: ["fe-dom-e-eventos--fluxo-do-evento", "fe-dom-e-eventos--controle-dos-ouvintes"],
      blocks: [
        {
          k: "texto",
          text: "Um clique não acontece só no botão. O navegador o anuncia pelo caminho inteiro: desce do topo da página até o alvo, a captura, e depois sobe de volta, o borbulhamento. `addEventListener` ouve na subida, a não ser que você peça `{ capture: true }`.",
        },
        {
          k: "diagrama",
          caption: "Um clique no botão passa duas vezes pela lista e uma pelo alvo.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "a", label: "ul", hint: "captura" },
              { id: "b", label: "li", hint: "captura" },
              { id: "c", label: "button", hint: "alvo", accent: true },
              { id: "d", label: "li", hint: "subida" },
              { id: "e", label: "ul", hint: "subida" },
            ],
            edges: [
              { from: "a", to: "b" },
              { from: "b", to: "c" },
              { from: "c", to: "d" },
              { from: "d", to: "e" },
            ],
          },
        },
        {
          k: "texto",
          text: "Dentro do ouvinte há dois elementos que se confundem. `target` é onde o evento nasceu, e pode ser até o desenho dentro do botão. `currentTarget` é quem está ouvindo agora.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-ouve-primeiro",
            kind: "prever",
            level: "aquecimento",
            title: "Quem ouve primeiro?",
            prompt:
              "A pessoa clica uma vez no botão. Escreva as três linhas do console. `tagName` devolve o nome da etiqueta em maiúsculas, como `UL`.",
            lang: "html",
            code: `<ul id="lista">
  <li><button id="botao">Devolver</button></li>
</ul>
<script>
  const lista = document.querySelector("#lista");
  const botao = document.querySelector("#botao");
  const diga = (quem) => (e) =>
    console.log(quem, e.target.tagName, e.currentTarget.tagName);

  lista.addEventListener("click", diga("lista"));
  botao.addEventListener("click", diga("botão"));
  lista.addEventListener("click", diga("captura"), { capture: true });
</script>`,
            accept: [
              "captura BUTTON UL\nbotão BUTTON BUTTON\nlista BUTTON UL",
              "captura BUTTON UL\nbotao BUTTON BUTTON\nlista BUTTON UL",
            ],
            hints: [
              "A ordem das linhas no código engana. Siga a descida e a subida.",
              "O clique nasceu no mesmo lugar nas três vezes, então a segunda palavra não muda.",
            ],
            explain:
              "Quem pediu captura ouve na descida, mesmo registrado por último. Depois vem o alvo, e a lista ouve na subida. O `target` foi o botão nas três linhas: é essa informação que deixa a lista saber de onde o clique veio.",
          },
        },
        {
          k: "texto",
          text: "Agora dá para explicar a tarde na rodoviária. O código procurou os botões com `querySelectorAll` de manhã e ligou um ouvinte em cada um. Os que chegaram depois nasceram surdos. A saída é ouvir na lista, que existe desde cedo, e perguntar a cada clique de que botão ele veio. Isso se chama delegação.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Um ouvinte para todos os avisos, de hoje e de amanhã",
          code: `quadro.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-acao='arquivar']");
  if (!botao) return;

  arquivar(botao.closest(".aviso").dataset.id);
});`,
          notes: [
            {
              from: 2,
              text: "O alvo pode ser o ícone. `closest` sobe dele até o botão, ou devolve `null` se o clique foi em outro lugar.",
            },
            { from: 5, text: "Do botão para o aviso, também subindo." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-que-cresce",
            kind: "web",
            level: "pratica",
            title: "A lista que cresce",
            prompt:
              "Na prévia, toque em `Chegou mais um` e tente devolver o boné. Conserte o JavaScript:\n- clicar em `Devolver` tira o objeto da lista, também nos que chegarem depois\n- clicar no desenho dentro do botão vale\n- `Ficha`, o nome e o espaço vazio não devolvem nada\n- depois de tirar, chame `contar()`, que já existe e atualiza o total",
            editable: ["js"],
            starter: {
              html: BALCAO_HTML,
              css: CSS,
              js: `const botoes = document.querySelectorAll("[data-acao='devolver']");

for (const botao of botoes) {
  botao.addEventListener("click", () => {
    botao.closest(".objeto").remove();
  });
}
`,
            },
            solution: {
              html: BALCAO_HTML,
              css: CSS,
              js: `const lista = document.querySelector("#lista");

lista.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-acao='devolver']");
  if (!botao) return;
  botao.closest(".objeto").remove();
  contar();
});
`,
            },
            tests: [
              {
                name: "devolver tira o objeto certo e atualiza o total",
                hint: "`contar()` precisa rodar depois de o item sair.",
                check:
                  "await click($$('[data-acao=devolver]')[1]); return textOf('#lista').includes('Violão') && !textOf('#lista').includes('Mochila') && $$('#lista .objeto').length === 2 && textOf('#total') === '2'",
              },
              {
                name: "o objeto que chegou depois também sai",
                hint: "`querySelectorAll` só acha o que existe na hora. Quem já estava na página e contém todos eles?",
                check:
                  "await click('#chegou'); await click('#chegou'); const antes = $$('#lista .objeto').length; await click($$('[data-acao=devolver]').at(-1)); return antes === 5 && $$('#lista .objeto').length === 4 && textOf('#total') === '4'",
              },
              {
                name: "clicar no desenho do botão vale",
                hint: "Nesse clique, `evento.target` é o `path` dentro do `svg`. Suba até o botão.",
                check:
                  "await click($('[data-acao=devolver] path')); return $$('#lista .objeto').length === 2 && !textOf('#lista').includes('Guarda-chuva')",
              },
              {
                name: "`Ficha`, o nome e o espaço vazio não devolvem nada",
                hint: "Procure o botão certo com `closest` e saia quando ele não existir.",
                check:
                  "await click('[data-acao=ficha]'); await click('.nome'); await click('.objeto'); await click('#lista'); return $$('#lista .objeto').length === 3",
              },
            ],
            hints: [
              "Troque quem ouve: em vez de um ouvinte por botão, um só na `#lista`.",
              "Dentro dele, `evento.target.closest(\"[data-acao='devolver']\")` acha o botão, ou `null`.",
              "Com o botão na mão, `botao.closest('.objeto').remove()` e depois `contar()`.",
            ],
            explain:
              "Sobrou um ouvinte em vez de um por botão, e nada precisa ser religado quando a lista muda. E, como Enter e espaço num `<button>` também disparam `click`, quem usa teclado já foi atendido junto.",
          },
        },
        {
          k: "texto",
          text: "Dois comandos mudam o destino de um evento, e muita gente os troca. `preventDefault()` cancela o que o navegador faria em seguida: seguir o link, enviar o formulário, rolar a página. `stopPropagation()` esconde o evento de quem está acima. Use quase nunca. Um menu que fecha com clique fora deixa de fechar, e a causa está num botão do outro lado da tela.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Ligar vários, desligar com uma linha",
          code: `const ouvintes = new AbortController();
const { signal } = ouvintes;

painel.addEventListener("click", aoClicar, { signal });
document.addEventListener("keydown", aoTeclar, { signal });
window.addEventListener("resize", aoMudar, { signal });

ouvintes.abort();`,
          notes: [
            {
              from: 8,
              text: "Tira os três de uma vez. Sem o `signal`, seriam três `removeEventListener`, cada um com a mesma função usada para ligar.",
            },
          ],
        },
      ],
    },
    {
      id: "a-pagina-sem-mouse",
      title: "A página sem mouse",
      covers: ["fe-dom-e-eventos--teclado-e-foco"],
      blocks: [
        {
          k: "texto",
          text: 'A Neide anda com Tab, setas, Enter, espaço e Esc. Links, botões e campos já entram na fila do Tab. `tabindex="0"` põe outro elemento na fila, no lugar que ele ocupa no HTML. `tabindex="-1"` deixa fora da fila, mas permite que o código chame `focus()`: serve para um título que precisa receber o foco.',
        },
        {
          k: "texto",
          text: "O foco precisa de dono. Quando o elemento focado some, `document.activeElement` volta a ser o `body`. O leitor de tela perde o lugar e, conforme o navegador, o próximo Tab recomeça do alto. Quem fecha um painel devolve o foco a quem abriu. Quem apaga um item escolhe o vizinho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-neide-nao-se-perde",
            kind: "web",
            level: "pratica",
            title: "A Neide não se perde",
            prompt:
              "O código devolve o objeto e deixa o foco solto. Depois de cada devolução, ponha o foco:\n- no `Devolver` do objeto que vinha logo depois\n- se era o último da lista, no `Devolver` do que ficou antes dele\n- se a lista ficou vazia, no título da página, que não pode entrar na fila do Tab\n\nExperimente na prévia: clique nela, use Tab e Enter e veja para onde vai o contorno laranja.",
            editable: ["js"],
            starter: {
              html: BALCAO_HTML,
              css: CSS,
              js: `const lista = document.querySelector("#lista");
const titulo = document.querySelector("h1");

lista.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-acao='devolver']");
  if (!botao) return;
  botao.closest(".objeto").remove();
  contar();
});
`,
            },
            solution: {
              html: BALCAO_HTML,
              css: CSS,
              js: `const lista = document.querySelector("#lista");
const titulo = document.querySelector("h1");
titulo.tabIndex = -1; // aceita foco, fica fora da fila do Tab

lista.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-acao='devolver']");
  if (!botao) return;
  const objeto = botao.closest(".objeto");
  const vizinho = objeto.nextElementSibling ?? objeto.previousElementSibling;
  objeto.remove();
  contar();

  const destino = vizinho?.querySelector("[data-acao='devolver']") ?? titulo;
  destino.focus();
});
`,
            },
            tests: [
              {
                name: "devolver o primeiro leva ao seguinte",
                hint: "Descubra o vizinho antes de remover: depois, o item já não tem vizinhos.",
                check:
                  "await key($$('[data-acao=devolver]')[0], 'Enter'); await wait(40); const a = document.activeElement; return $$('#lista .objeto').length === 2 && a.dataset.acao === 'devolver' && textOf(a.closest('.objeto')).includes('Mochila')",
              },
              {
                name: "devolver o do meio leva ao que vinha depois",
                hint: "O de baixo sobe para o lugar dele, e o foco também.",
                check:
                  "await key($$('[data-acao=devolver]')[1], 'Enter'); await wait(40); const a = document.activeElement; return $$('#lista .objeto').length === 2 && a.dataset.acao === 'devolver' && textOf(a.closest('.objeto')).includes('Violão')",
              },
              {
                name: "devolver o último leva ao anterior",
                hint: "`nextElementSibling` do último é `null`. O que usar no lugar?",
                check:
                  "await key($$('[data-acao=devolver]')[2], ' '); await wait(40); const a = document.activeElement; return $$('#lista .objeto').length === 2 && a.dataset.acao === 'devolver' && textOf(a.closest('.objeto')).includes('Mochila')",
              },
              {
                name: "com a lista vazia, o foco vai para o título",
                hint: "Um `h1` só aceita `focus()` se tiver `tabindex`, e com -1 ele não entra na fila.",
                check:
                  "for (let i = 0; i < 3; i++) await key($('[data-acao=devolver]'), 'Enter'); await wait(40); return $$('#lista .objeto').length === 0 && document.activeElement === $('h1') && $('h1').tabIndex === -1 && textOf('#total') === '0'",
              },
            ],
            hints: [
              "Guarde o vizinho numa variável antes do `remove()`.",
              "`objeto.nextElementSibling ?? objeto.previousElementSibling` dá o próximo, ou o anterior, ou `null`.",
              "`titulo.tabIndex = -1` no começo, e no fim `(vizinho?.querySelector(…) ?? titulo).focus()`.",
            ],
            explain:
              "Agora a Neide devolve cinco objetos apertando Enter cinco vezes. O leitor de tela lê o botão que recebeu o foco, e ela sabe onde está. A mesma pergunta vale para todo elemento que some, seja linha de tabela, aviso ou painel: quem fica com o foco?",
          },
        },
        {
          k: "texto",
          text: "Um grupo de botões parecidos pede outro cuidado. Com vinte filtros na tela, atravessar todos no Tab cansa. O costume é uma parada só para o grupo, e setas lá dentro. O botão da vez tem `tabindex` 0, e os outros, -1.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Setas que andam dentro do grupo",
          code: `grupo.addEventListener("keydown", (evento) => {
  const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
  if (!passo) return;
  evento.preventDefault();

  const botoes = [...grupo.querySelectorAll("button")];
  const atual = botoes.indexOf(document.activeElement);
  const vez = botoes.at((atual + passo) % botoes.length);
  for (const b of botoes) b.tabIndex = b === vez ? 0 : -1;
  vez.focus();
});`,
          notes: [
            {
              from: 2,
              text: "`evento.key` diz a tecla pelo nome: `ArrowRight`, `Home`, `Escape`.",
            },
            { from: 4, text: "A seta também rola a página. Aqui ela tem outro serviço." },
            {
              from: 8,
              text: "Depois do último vem o primeiro. Para trás, `at(-1)` devolve o último.",
            },
          ],
        },
        {
          k: "texto",
          text: "Duas gentilezas completam o teclado. Nunca apague o contorno de foco: se ele incomoda no clique, desenhe o seu em `:focus-visible`, que o navegador liga quando a pessoa precisa ver. E, num campo que envia com Enter, ignore a tecla enquanto `evento.isComposing` for verdadeiro: quem escreve em japonês usa Enter para confirmar a palavra que está montando.",
        },
      ],
    },
    {
      id: "o-que-o-navegador-ja-faz",
      title: "O que o navegador já faz",
      covers: ["fe-dom-e-eventos--nativo-primeiro"],
      blocks: [
        {
          k: "texto",
          text: 'Um `div` com clique precisaria entrar na fila do Tab, responder a Enter e a espaço, se anunciar como botão e saber ficar desligado. `<button type="button">` já é tudo isso. Vale o mesmo para peças maiores. Antes de escrever a sua, veja o que vem pronto e o que sobra para você.',
        },
        {
          k: "tabela",
          caption: "Quatro peças prontas e a sua parte em cada uma",
          head: ["Peça", "Já vem", "Fica com você"],
          rows: [
            [
              "`<dialog>` com `showModal()`",
              "camada de cima, resto da página parado, Esc, foco de volta a quem abriu",
              "nome, primeiro foco, botão de fechar, aviso de texto não salvo",
            ],
            [
              "atributo `popover`",
              "camada de cima, Esc, clique fora, aberto ou fechado anunciado no botão",
              "o papel do que há dentro e as setas, se for um menu",
            ],
            [
              "`<details>`",
              "abre com Enter e espaço, estado anunciado",
              "um `<summary>` que diga o que está escondido",
            ],
            [
              "`<select>`",
              "setas, busca pela primeira letra, lista própria no celular",
              "o rótulo; a aparência da lista aberta muda pouco",
            ],
          ],
        },
        {
          k: "texto",
          text: 'O trabalho que sobra no `<dialog>` é pequeno e costuma ser esquecido. O nome vem de `aria-labelledby`. `autofocus` escolhe quem recebe o primeiro foco. Um formulário com `method="dialog"` fecha a janela sem JavaScript. E o Esc dispara o evento `cancel` antes de fechar: é a sua chance de perguntar se a pessoa quer descartar o que escreveu.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ficha-do-objeto",
            kind: "lacunas",
            level: "pratica",
            title: "A ficha do objeto",
            prompt:
              "Esta é a janela que abre em `Ficha`. Complete para que ela tenha nome, comece pelo campo, feche pelo botão sem JavaScript e pergunte antes de jogar fora o que a Neide escreveu.",
            lang: "html",
            template: `<dialog id="ficha" aria-labelledby="{{1}}">
  <h2 id="titulo-da-ficha">Guarda-chuva preto</h2>
  <form method="{{2}}">
    <label>Quem veio buscar? <input name="quem" {{3}}></label>
    <button>Fechar</button>
  </form>
</dialog>

<script>
  const ficha = document.querySelector("#ficha");
  const campo = ficha.querySelector("input");

  // o Esc avisa antes de fechar
  ficha.addEventListener("{{4}}", (evento) => {
    const sujo = campo.value !== "";
    if (sujo && !confirm("Descartar o que você escreveu?")) {
      evento.{{5}}();
    }
  });
</script>`,
            blanks: [
              { accept: ["titulo-da-ficha"] },
              { accept: ["dialog"], ignoreCase: true },
              {
                accept: ["autofocus", 'autofocus=""', 'autofocus="autofocus"', 'autofocus="true"'],
                ignoreCase: true,
              },
              { accept: ["cancel"] },
              { accept: ["preventDefault"] },
            ],
            hints: [
              "A primeira lacuna repete um `id` que já está no trecho.",
              "Os quatro nomes que faltam estão nos dois últimos parágrafos do capítulo e no comando que cancela a ação do navegador.",
            ],
            explain:
              "Cinco palavras, e a janela ficou completa. O `cancel` tem um limite de propósito: se a pessoa aperta Esc outra vez sem ter feito mais nada, o navegador pode fechar mesmo assim, porque nenhuma página deve conseguir prender alguém. Por isso guarde o rascunho, em vez de contar só com a pergunta.",
          },
        },
      ],
    },
    {
      id: "aria-e-promessa",
      title: "ARIA é uma promessa",
      covers: ["fe-dom-e-eventos--aria-e-promessa"],
      blocks: [
        {
          k: "texto",
          text: '`role="button"` num `div` muda uma coisa só: o que o leitor de tela diz. Ele anuncia um botão, a pessoa aperta Enter, e nada acontece. ARIA descreve e não faz. Um `div` mudo é ruim; um que promete e não cumpre faz a pessoa achar que o erro é dela.',
        },
        {
          k: "texto",
          text: "Os estados são promessas também. `aria-expanded` diz se o que o botão controla está aberto, e `aria-controls` aponta o `id` do que ele abre. `aria-selected` marca a aba ou a opção escolhida. `aria-pressed` diz que o botão está ligado. Nenhum se atualiza sozinho: mude o atributo na mesma função que muda a tela.",
        },
        {
          k: "texto",
          text: 'O guia APG, do W3C, diz o teclado que cada papel promete. Abra a página do padrão antes de escrever o `role`, e cumpra inteiro. Se não vai cumprir, fique com o elemento comum: uma lista de links num `<details>` serve melhor que um `role="menu"` sem setas.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-foi-prometido",
            kind: "associar",
            level: "aquecimento",
            title: "O que foi prometido?",
            prompt:
              "Quem ouve cada papel ou estado passa a esperar um comportamento. Ligue o que está no HTML à expectativa de quem usa teclado e leitor de tela.",
            pairs: [
              {
                left: 'Abas: `role="tab"`',
                right: "Setas passam à vizinha, e Tab entra no conteúdo que ela mostra",
              },
              {
                left: 'Ações: `role="menuitem"` num `role="menu"`',
                right: "Setas percorrem as opções, e Esc fecha e devolve o foco a quem abriu",
              },
              { left: '`role="switch"`', right: "Espaço liga e desliga" },
              {
                left: '`aria-expanded="true"` no botão',
                right: "Aquilo que ele controla está à vista neste momento",
              },
              {
                left: '`role="dialog"` com `aria-modal="true"`',
                right: "Tab dá a volta sem sair dali, e o resto da página não responde",
              },
            ],
            hints: [
              "Dois deles usam setas. Num, o Tab continua para o que está embaixo; no outro, a tecla de saída é o Esc.",
              "Só um dos cinco descreve um estado, e não um tipo de elemento.",
            ],
            explain:
              "Tudo o que está à direita é código que alguém escreve, porque o atributo não traz nenhuma dessas teclas. Por isso `<dialog>` e `<details>` valem tanto: neles a promessa já vem cumprida. Ao revisar um componente, faça o caminho inverso: para cada `role`, procure a linha que atende cada tecla.",
          },
        },
      ],
    },
    {
      id: "deixe-o-navegador-avisar",
      title: "Deixe o navegador avisar",
      covers: ["fe-dom-e-eventos--observadores"],
      blocks: [
        {
          k: "texto",
          text: "Para saber se um item apareceu na tela, muita gente ouve `scroll` e mede tudo a cada disparo, dezenas de vezes por segundo. É a conta de layout do primeiro capítulo, agora durante a rolagem. Um observador inverte o trabalho: você diz o que interessa, e o navegador chama a sua função quando muda.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Marcar como visto o que passou pela tela",
          code: `const observador = new IntersectionObserver((entradas) => {
  for (const entrada of entradas) {
    if (entrada.isIntersecting) entrada.target.classList.add("visto");
  }
});

for (const objeto of document.querySelectorAll(".objeto")) {
  observador.observe(objeto);
}`,
          notes: [
            {
              from: 1,
              text: "A função recebe uma lista: vários elementos podem mudar no mesmo aviso.",
            },
            {
              from: 3,
              text: "O aviso chega na entrada e na saída, e também logo no começo. `isIntersecting` diz se está à vista.",
            },
          ],
        },
        {
          k: "texto",
          text: "São três irmãos com a mesma forma. `IntersectionObserver` cuida do que entra e sai da vista. `ResizeObserver`, do que muda de tamanho, mesmo que a janela continue igual. `MutationObserver`, do que muda na árvore, como um item acrescentado por um código que não é seu; ele recebe também o que vigiar, por exemplo `{ childList: true }`. Todos continuam trabalhando até alguém chamar `disconnect()`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-vigias",
            kind: "lacunas",
            level: "pratica",
            title: "Três vigias",
            prompt:
              "Escolha o observador de cada tarefa e complete a leitura do primeiro. A última linha roda quando a tela vai embora.",
            lang: "js",
            template: `// busca mais objetos quando o fim da lista aparece
const doFim = new {{1}}(([entrada]) => {
  if (entrada.{{2}}) buscarMais();
});
doFim.observe(fimDaLista);

// passa para uma coluna quando o painel fica estreito
const doPainel = new {{3}}(([entrada]) => {
  painel.classList.toggle("estreito", entrada.contentRect.width < 400);
});
doPainel.observe(painel);

// refaz a contagem quando um <li> entra ou sai da <ul>
const daLista = new {{4}}(contar);
daLista.observe(lista, { childList: true });

const sair = () => [doFim, doPainel, daLista].forEach((o) => o.{{5}}());`,
            blanks: [
              { accept: ["IntersectionObserver"] },
              { accept: ["isIntersecting"] },
              { accept: ["ResizeObserver"] },
              { accept: ["MutationObserver"] },
              { accept: ["disconnect"] },
            ],
            hints: [
              "Aparecer, mudar de tamanho e mudar de filhos: um observador para cada verbo.",
              "Os nomes diferenciam maiúsculas. O desligar é o mesmo nos três.",
            ],
            explain:
              "Confira se o CSS não resolve antes: para trocar o arranjo pela largura do painel, uma container query dispensa o segundo vigia. Os outros dois não têm equivalente em CSS. E nenhum deles para sozinho enquanto o elemento existir, por isso a última linha faz parte do trabalho.",
          },
        },
      ],
    },
    {
      id: "o-componente-que-sabe-ir-embora",
      title: "O componente que sabe ir embora",
      covers: ["fe-dom-e-eventos--componente-sem-framework"],
      blocks: [
        {
          k: "texto",
          text: "Dá para organizar tudo isso sem framework. Um componente é uma função que recebe um elemento raiz e só mexe do lado de dentro dele. O estado fica numa variável, e uma única função desenha a tela a partir dele. Para falar com o resto da página, o componente dispara um evento seu, e quem quiser ouve. No fim, devolve um jeito de ser desligado.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "Uma ficha que abre e fecha",
          code: `function criarFicha(raiz) {
  const botao = raiz.querySelector("button");
  const detalhes = raiz.querySelector(".detalhes");
  const ouvintes = new AbortController();
  let aberta = false;

  function desenhar() {
    botao.setAttribute("aria-expanded", String(aberta));
    detalhes.hidden = !aberta;
  }

  botao.addEventListener("click", () => {
    aberta = !aberta;
    desenhar();
    raiz.dispatchEvent(
      new CustomEvent("ficha", { bubbles: true, detail: { aberta } }),
    );
  }, { signal: ouvintes.signal });

  desenhar();
  return { destroy: () => ouvintes.abort() };
}`,
          notes: [
            {
              from: 2,
              to: 3,
              text: "Procura dentro da raiz, e não no `document`. É o que deixa duas fichas viverem na mesma página.",
            },
            { from: 5, text: "A verdade mora aqui. O atributo e o `hidden` só a mostram." },
            {
              from: 16,
              text: "`bubbles` faz o aviso subir como um clique, e `detail` leva os dados.",
            },
            {
              from: 21,
              text: "Quem criou guarda este objeto e chama `destroy()` ao tirar a ficha da página.",
            },
          ],
        },
        {
          k: "texto",
          text: "Desligar importa porque o navegador não adivinha. Ouvinte preso ao `document`, observador e `setInterval` seguem vivos depois que o elemento saiu, e seguram a memória dele. O sintoma aparece tarde: a tela abre e fecha dez vezes, e cada tecla passa a ser atendida dez vezes.",
        },
        {
          k: "texto",
          text: "Existe uma versão padronizada dessa ideia, o elemento personalizado. Você escreve uma classe, registra com um nome que tenha hífen, como `ficha-objeto`, e o navegador chama `connectedCallback` quando a etiqueta entra na página e `disconnectedCallback` quando sai. É o mesmo desenho, com o `destroy()` chamado por você ou pelo navegador.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-filtro-de-setas",
    kind: "web",
    level: "desafio",
    title: "O filtro de setas",
    prompt:
      'Escreva `criarFiltro(raiz)`. A página já cria um filtro em cada grupo, e a raiz é o elemento com `role="toolbar"`.\n1. Em cada grupo, um só botão tem `tabindex` 0. No começo é o primeiro.\n2. Seta para a direita e para a esquerda levam o foco e o `tabindex` 0 ao vizinho, dando a volta nas pontas. `Home` e `End` vão ao primeiro e ao último. Essas teclas não rolam a página, não marcam nada e não disparam evento. As outras continuam com o efeito de sempre.\n3. Clicar num botão, ou apertar Enter ou espaço nele, liga e desliga o `aria-pressed` só dele. O que vem ligado no HTML continua ligado.\n4. A cada mudança, a raiz dispara o evento `filtro`, que sobe pela página, com `detail.valores`: a lista de `data-valor` dos botões ligados, na ordem da tela.\n5. A função devolve um objeto com `destroy()`. Depois dele, clique e tecla não fazem mais nada naquele grupo, e o Tab volta a passar por todos os botões.\n6. Um grupo não interfere no outro.',
    editable: ["js"],
    starter: {
      html: FILTRO_HTML,
      css: CSS,
      js: `function criarFiltro(raiz) {
  const botoes = [...document.querySelectorAll(".filtro button")];

  for (const botao of botoes) {
    botao.addEventListener("click", () => {
      botao.setAttribute("aria-pressed", "true");
    });
  }

  return { destroy() {} };
}
`,
    },
    solution: {
      html: FILTRO_HTML,
      css: CSS,
      js: `function criarFiltro(raiz) {
  const botoes = [...raiz.querySelectorAll("button")];
  const ligado = (b) => b.getAttribute("aria-pressed") === "true";
  const ligados = new Set(botoes.filter(ligado));
  const ouvintes = new AbortController();
  const { signal } = ouvintes;
  let vez = botoes[0];

  function desenhar() {
    for (const b of botoes) {
      b.tabIndex = b === vez ? 0 : -1;
      b.setAttribute("aria-pressed", String(ligados.has(b)));
    }
  }

  raiz.addEventListener("keydown", (evento) => {
    const atual = botoes.indexOf(document.activeElement);
    const destino = {
      ArrowRight: (atual + 1) % botoes.length,
      ArrowLeft: atual - 1,
      Home: 0,
      End: -1,
    }[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    vez = botoes.at(destino);
    desenhar();
    vez.focus();
  }, { signal });

  raiz.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button");
    if (!botao) return;
    vez = botao;
    if (!ligados.delete(botao)) ligados.add(botao);
    desenhar();
    const valores = botoes.filter((b) => ligados.has(b)).map((b) => b.dataset.valor);
    raiz.dispatchEvent(new CustomEvent("filtro", { bubbles: true, detail: { valores } }));
  }, { signal });

  desenhar();
  return {
    destroy() {
      ouvintes.abort();
      for (const b of botoes) b.removeAttribute("tabindex");
    },
  };
}
`,
    },
    tests: [
      {
        name: "no começo, uma parada de Tab por grupo, no primeiro botão",
        hint: "Os outros recebem `tabindex` -1. Procure os botões dentro da `raiz`, e não na página inteira.",
        check:
          "return ['#lugar', '#tipo'].every((g) => $$(g + ' button').map((b) => b.tabIndex).join().replace(/,-1/g, '') === '0')",
      },
      {
        name: "as setas levam o foco e a parada de Tab, com volta nas pontas",
        hint: "Depois do último vem o primeiro, e antes do primeiro, o último. O `tabindex` 0 anda junto com o foco.",
        check:
          "const b = $$('#tipo button'); const la = (n) => document.activeElement === b[n] && b.every((x, i) => x.tabIndex === (i === n ? 0 : -1)); b[0].focus(); await key(b[0], 'ArrowRight'); const um = la(1); await key(b[1], 'ArrowLeft'); await key(b[0], 'ArrowLeft'); const fim = la(3); await key(b[3], 'ArrowRight'); return um && fim && la(0)",
      },
      {
        name: "`Home` e `End` vão às pontas",
        hint: "Os nomes em `evento.key` são `Home` e `End`.",
        check:
          "const b = $$('#tipo button'); b[0].focus(); await key(b[0], 'End'); const fim = document.activeElement === b[3] && b[3].tabIndex === 0; await key(b[3], 'Home'); return fim && document.activeElement === b[0] && b[0].tabIndex === 0 && b[3].tabIndex === -1",
      },
      {
        name: "essas teclas não rolam a página, não marcam e não avisam, e as outras passam",
        hint: "`preventDefault()` só nas quatro teclas que o componente atende. O Tab precisa continuar funcionando, e o evento só sai quando um botão liga ou desliga.",
        check:
          "let n = 0; $('main').addEventListener('filtro', () => n++); const b = $$('#tipo button'); b[0].focus(); const segura = (tecla) => { const e = new KeyboardEvent('keydown', { key: tecla, bubbles: true, cancelable: true }); document.activeElement.dispatchEvent(e); return e.defaultPrevented; }; const quatro = ['ArrowRight', 'ArrowLeft', 'End', 'Home'].every(segura); return quatro && n === 0 && !segura('Tab') && !segura('a') && b.map((x) => x.getAttribute('aria-pressed')).join() === 'false,true,false,false'",
      },
      {
        name: "clique, Enter e espaço ligam e desligam só aquele botão",
        hint: "`<button>` já transforma Enter e espaço em clique. Se você também ouvir essas teclas, liga e desliga na mesma hora.",
        check:
          "const b = $$('#lugar button'); const p = () => b.map((x) => x.getAttribute('aria-pressed')).join(); await click(b[1]); const a = p(); await key(b[2], 'Enter'); const c = p(); await key(b[1], ' '); return a === 'false,true,false' && c === 'false,true,true' && p() === 'false,false,true'",
      },
      {
        name: "o evento sobe com os valores ligados, na ordem da tela",
        hint: "`bubbles: true`, e a lista sai dos botões, não da ordem dos cliques. O que já vinha ligado no HTML conta.",
        check:
          "const v = []; $('main').addEventListener('filtro', (e) => v.push([e.target.id, ...e.detail.valores].join(' '))); await click('[data-valor=outros]'); await click('[data-valor=roupa]'); await click('[data-valor=documento]'); await click('[data-valor=lanchonete]'); return v.join('|') === 'tipo documento outros|tipo roupa documento outros|tipo roupa outros|lugar lanchonete'",
      },
      {
        name: "andar num grupo não mexe no outro",
        hint: "Cada chamada de `criarFiltro` precisa da própria lista de botões e da própria vez.",
        check:
          "const [l, t] = ['#lugar', '#tipo'].map((g) => $$(g + ' button')); const antes = l.map((b) => b.tabIndex + b.getAttribute('aria-pressed')).join(); t[0].focus(); await key(t[0], 'End'); await click(t[3]); const igual = l.map((b) => b.tabIndex + b.getAttribute('aria-pressed')).join() === antes; l[0].focus(); await key(l[0], 'ArrowLeft'); return igual && document.activeElement === l[2] && t[3].tabIndex === 0",
      },
      {
        name: "`destroy()` desliga aquele grupo, devolve o Tab e deixa o outro vivo",
        hint: "Um `AbortController` por chamada desliga os ouvintes. O `tabindex` é outra coisa que precisa ser desfeita.",
        check:
          "let n = 0; $('main').addEventListener('filtro', () => n++); const [l, t] = ['#lugar', '#tipo'].map((g) => $$(g + ' button')); await click(l[0]); filtros[0].destroy(); await click(l[1]); await key(l[1], 'ArrowRight'); const quieto = n === 1 && document.activeElement === l[1] && l[1].getAttribute('aria-pressed') === 'false' && l.every((b) => b.tabIndex === 0); await click(t[2]); return quieto && n === 2 && t[2].getAttribute('aria-pressed') === 'true'",
      },
    ],
    hints: [
      "Comece por `raiz.querySelectorAll('button')` e por uma função `desenhar()` que escreve `tabindex` e `aria-pressed` a partir de duas variáveis: de quem é a vez e quem está ligado.",
      "Um `keydown` na raiz muda a vez e chama `focus()`. Um `click` na raiz muda os ligados e dispara o `CustomEvent`. Os dois com o mesmo `signal`.",
      "Para os valores na ordem da tela, filtre `botoes`, que já está na ordem certa. No `destroy()`, `abort()` e depois `removeAttribute('tabindex')` em cada botão.",
    ],
    explain:
      "Você tem um componente que cabe em qualquer página: conversa por evento, vive dentro da raiz e sai sem deixar rastro. O teclado segue o padrão Toolbar do guia APG. Falta a parte que nenhum teste faz: ligue o leitor de tela do seu sistema, feche os olhos e tente filtrar por documento. As abas do desafio do tópico usam esse mesmo esqueleto.",
  },
  recap: [
    "Texto de fora entra por `textContent`. `innerHTML` interpreta, e isso abre a porta para o código dos outros.",
    "O evento desce e sobe. Ouça no pai, ache o botão com `closest`, e os itens futuros já estão atendidos.",
    "Quem tira um elemento da tela decide para onde vai o foco.",
    "Peça nativa primeiro. `role` e `aria-` descrevem, e o comportamento é por sua conta.",
    "Leia todas as medidas e depois escreva. Para o que muda sozinho, use um observador.",
    "Componente: raiz, estado num lugar só, uma função que desenha, um evento para avisar e `destroy()`.",
  ],
};
