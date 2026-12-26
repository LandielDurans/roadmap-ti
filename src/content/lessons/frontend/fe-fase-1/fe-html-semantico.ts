import type { Lesson } from "@/domain/lesson";

const LUA =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path fill='gold' d='M26 4a17 17 0 1 0 10 25A15 15 0 0 1 26 4'/></svg>";
const FAROL =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 120'><path fill='midnightblue' d='M0 0h90v120H0z'/><path fill='khaki' d='M45 30 90 8v44z'/><path fill='tomato' d='M36 36h18l6 62H30z'/><path fill='white' d='M35 52h21l1 14H33zM37 24h16v12H37z'/><path fill='teal' d='M0 96h90v24H0z'/></svg>";
const TREM =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 120'><path fill='rebeccapurple' d='M0 0h90v120H0z'/><circle cx='66' cy='26' r='11' fill='moccasin'/><path fill='orange' d='M10 60h70v34H10z'/><path fill='lightyellow' d='M18 67h14v12H18zm20 0h14v12H38zm20 0h14v12H58z'/><path stroke='black' stroke-width='5' d='M0 98h90'/></svg>";

const NOITE = `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #f5f3ff;
  background: #1e1b4b;
}
`;

const ACOES_CSS = `${NOITE}.acao {
  display: inline-block;
  margin: 0 8px 12px 0;
  padding: 10px 18px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  color: #1e1b4b;
  background: #fde047;
  cursor: pointer;
}
:focus-visible {
  outline: 3px solid #f5f3ff;
  outline-offset: 3px;
}
`;
const ACOES_JS = `// Já pronto. As duas funções respondem a quem chama.
function irPara(id) {
  document.getElementById(id).scrollIntoView();
}
function lembrar() {
  document.querySelector("#recado").textContent = "Combinado. Avisamos na sexta de manhã.";
}
`;

const TABELA_CSS = `${NOITE}table {
  width: 100%;
  max-width: 40rem;
  border-collapse: collapse;
}
caption {
  padding-bottom: 12px;
  font-size: 1.25rem;
  font-weight: 700;
  text-align: start;
  color: #fde047;
}
th,
td {
  padding: 12px;
  border-bottom: 1px solid #4338ca;
  text-align: start;
}
`;

const JANELA_CSS = `${NOITE}button {
  padding: 10px 18px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  color: #1e1b4b;
  background: #fde047;
}
#sinopse {
  max-width: 24rem;
  padding: 24px;
  border: 0;
  border-radius: 16px;
  color: #1e1b4b;
  background: #f5f3ff;
}
#sinopse::backdrop {
  background: rgb(0 0 0 / 0.6);
}
`;

const JANELA_JS = `// Já pronto. Com <dialog>, abre com showModal(). Com uma div, só faz a caixa aparecer.
const janela = document.querySelector("#sinopse");

document.querySelector("#abrir").addEventListener("click", () => {
  if (janela.showModal) janela.showModal();
  else janela.hidden = false;
});
document.querySelector("#fechar").addEventListener("click", () => {
  if (janela.close) janela.close();
  else janela.hidden = true;
});
`;

const CINE_CSS = `/* Os estilos miram elementos. A cada troca certa, a página se monta. */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #f5f3ff;
  background: #1e1b4b;
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 16px 24px;
  font-weight: 700;
}
img {
  width: 28px;
}
nav {
  display: flex;
  gap: 8px;
  margin-inline-start: auto;
}
nav ul {
  display: contents;
  list-style: none;
}
nav a {
  padding: 6px 14px;
  border-radius: 999px;
  text-decoration: none;
  color: #f5f3ff;
  background: #3730a3;
}
main {
  max-width: 60rem;
  margin: 0 auto;
  padding: 24px;
}
h1 {
  max-width: 12ch;
  margin: 24px 0 8px;
  font-size: clamp(2.25rem, 1.5rem + 4vw, 4rem);
  line-height: 1.05;
  color: #fde047;
}
h2 {
  margin: 40px 0 16px;
}
h3,
.filme p,
article p {
  margin: 0;
}
main ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.filme,
article {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
  align-items: center;
  gap: 4px 20px;
  margin-bottom: 16px;
  padding: 16px;
  border-radius: 16px;
  background: #312e81;
}
.filme img,
article img {
  grid-row: span 3;
  width: 90px;
  border-radius: 8px;
}
button {
  justify-self: start;
  padding: 10px 18px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  color: #1e1b4b;
  background: #fde047;
  cursor: pointer;
}
footer {
  padding: 24px;
  text-align: center;
  background: #17153b;
}
:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}
`;
const CINE_JS = `// Já pronto: com o mouse, qualquer caixa "Guardar lugar" responde.
document.addEventListener("click", (e) => {
  const alvo = e.target.closest("button, .botao");
  if (alvo) alvo.textContent = "Lugar guardado";
});
`;

export const lesson: Lesson = {
  topicId: "fe-html-semantico",
  opening:
    "Rosa é cega e quer saber a que horas começa o filme de sexta no cineclube da praça. Ela pede ao leitor de tela a lista de títulos da página, para pular direto às sessões. A lista vem vazia. Pede os botões: vazia também. Só que na tela existe um título enorme e um botão amarelo bem no meio. Onde eles foram parar?",
  goal: "No fim você pega uma página feita só de `div`, troca cada caixa pelo elemento certo e entrega uma página que dá para usar só com o teclado ou só de ouvido.",
  chapters: [
    {
      id: "faz-ou-leva",
      title: "Faz algo ou leva a algum lugar?",
      covers: ["fe-html-semantico--botao-ou-link"],
      blocks: [
        {
          k: "texto",
          text: "Lembre da árvore de acessibilidade, a versão da página que o leitor de tela consulta: cada coisa com seu papel, seu nome e seu estado. O título enorme e o botão amarelo que a Rosa procurava eram `div`. No desenho eles aparecem. Na árvore, são só texto solto.",
        },
        {
          k: "texto",
          text: "Quem põe papel na árvore é o elemento que você escolhe. Para tudo o que se clica, a escolha cabe numa pergunta: isso leva a um endereço ou faz algo acontecer aqui? Se leva, `<a href>`. Se faz, `<button>`. A aparência não entra na conta, porque um link pode ter cara de botão e o contrário também.",
        },
        {
          k: "tabela",
          caption: "O que vem de fábrica",
          head: ["Elemento", "Recebe Tab", "Enter", "Espaço", "Papel na árvore"],
          rows: [
            ["`<div onclick>`", "não", "não", "não", "nenhum"],
            ["`<a href>`", "sim", "segue o link", "rola a página", "link"],
            ["`<button>`", "sim", "aciona", "aciona", "botão"],
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: 'Remendar com `role="button"`',
          text: "É o conserto que a IA mais sugere. O `role` muda o que é anunciado, e só. A `div` continua fora do Tab, surda a Enter e a Espaço, sem estado desativado e sem enviar formulário. Você escreveria tudo isso à mão para chegar aonde o `<button>` já está. Do mesmo jeito, um `<a>` sem `href` não é link: nem Tab ele recebe.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "acoes-da-sessao",
            kind: "web",
            level: "aquecimento",
            title: "Duas caixas que fingem",
            prompt:
              "Com o mouse, as duas caixas amarelas funcionam. Com o teclado, o Tab passa reto. Troque cada `div` pelo elemento certo:\n- `Ver no mapa` leva à parte da página com `id` igual a `mapa`\n- `Quero um lembrete` chama `lembrar()` e responde a Enter e a Espaço\n- os dois mantêm a classe `acao`, que cuida do visual",
            editable: ["html"],
            starter: {
              html: `<p>Sexta, 19h30, na Praça do Coreto.</p>

<div class="acao" onclick="irPara('mapa')">Ver no mapa</div>
<div class="acao" onclick="lembrar()">Quero um lembrete</div>
<p id="recado" role="status"></p>

<section id="mapa">
  <h2>Como chegar</h2>
  <p>A tela fica diante do coreto, do lado da biblioteca.</p>
</section>
`,
              css: ACOES_CSS,
              js: ACOES_JS,
            },
            solution: {
              html: `<p>Sexta, 19h30, na Praça do Coreto.</p>

<a class="acao" href="#mapa">Ver no mapa</a>
<button class="acao" type="button" onclick="lembrar()">Quero um lembrete</button>
<p id="recado" role="status"></p>

<section id="mapa">
  <h2>Como chegar</h2>
  <p>A tela fica diante do coreto, do lado da biblioteca.</p>
</section>
`,
              css: ACOES_CSS,
              js: ACOES_JS,
            },
            tests: [
              {
                name: "`Ver no mapa` leva a um endereço",
                hint: "Quem leva a algum lugar tem `href`. Para um ponto da mesma página, o endereço é `#` seguido do `id`.",
                check:
                  "const a = $$('a[href]').find((e) => e.textContent.trim() === 'Ver no mapa'); return a?.getAttribute('href') === '#mapa'",
              },
              {
                name: "`Quero um lembrete` responde a Enter",
                hint: "Ele não muda de endereço, ele faz algo.",
                check:
                  "const b = $$('.acao').find((e) => e.textContent.trim() === 'Quero um lembrete'); await key(b, 'Enter'); return $('#recado').textContent.includes('Combinado')",
              },
              {
                name: "e também à barra de espaço",
                hint: "Link não responde a Espaço. Qual elemento responde às duas teclas?",
                check:
                  "const b = $$('.acao').find((e) => e.textContent.trim() === 'Quero um lembrete'); await key(b, ' '); return $('#recado').textContent.includes('Combinado')",
              },
              {
                name: "o Tab para nos dois, na ordem em que aparecem",
                check:
                  "const [a, b] = $$('.acao'); a.focus(); if (document.activeElement !== a) return false; await key(a, 'Tab'); return document.activeElement === b",
              },
            ],
            hints: [
              "Faça a pergunta para cada caixa: leva a um endereço ou faz algo acontecer aqui?",
              'A primeira vira `<a class="acao" href="#mapa">` e perde o `onclick`.',
              'A segunda vira `<button class="acao" type="button" onclick="lembrar()">`.',
            ],
            explain:
              'Você não escreveu nenhum código de teclado, e o teclado passou a funcionar. O link ainda ganhou o que o `onclick` nunca daria: abrir em outra aba, copiar o endereço, aparecer na lista de links. O `type="button"` importa porque, dentro de um formulário, um `<button>` sem tipo envia os dados.',
          },
        },
      ],
    },
    {
      id: "so-os-titulos",
      title: "Leia só os títulos",
      covers: ["fe-html-semantico--titulos-como-sumario", "fe-html-semantico--landmarks"],
      blocks: [
        {
          k: "texto",
          text: "Você passa o olho pela página e para no que interessa. Rosa faz o mesmo com os títulos: um atalho pula de um para o outro e uma lista mostra todos com o nível. Os níveis de `h1` a `h6` formam um sumário. `h1` é o assunto da página, `h2` são as partes dele e `h3` divide cada parte.",
        },
        {
          k: "diagrama",
          caption: "A página do cineclube lida só pelos títulos. Dá para entender sem ver o resto.",
          diagram: {
            type: "arvore",
            root: {
              label: "h1: Cinema na praça, toda sexta",
              accent: true,
              children: [
                {
                  label: "h2: Próximas sessões",
                  children: [{ label: "h3: O farol de Itaúna" }, { label: "h3: O trem da noite" }],
                },
                { label: "h2: Como chegar" },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "O nível responde à pergunta: isto está dentro de quê? Ele nunca responde de que tamanho deve ficar. Se o design pede uma frase pequena acima do título principal, um `h4` ali deixaria o sumário começando pelo meio. Use um parágrafo com classe própria ou junte os dois em `<hgroup>`, que aceita um título e parágrafos ao lado dele. O tamanho é assunto do CSS.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "sumario-torto",
            kind: "achar-linha",
            level: "aquecimento",
            title: "O sumário torto",
            prompt:
              "Leia só os títulos deste trecho, de cima para baixo. Duas linhas estragam o sumário: uma entrou como título só para ficar com letra menor, e outra é título na tela e nada na árvore. Marque as duas.",
            lang: "html",
            code: `<h1>Cineclube da Praça</h1>
<h4>Toda sexta, às 19h30</h4>
<h2>Próximas sessões</h2>
<h3>O farol de Itaúna</h3>
<p>Drama, 94 minutos.</p>
<h3>O trem da noite</h3>
<p>Suspense, 101 minutos.</p>
<div class="titulo-medio">Como chegar</div>
<p>A tela fica diante do coreto.</p>`,
            lines: [2, 8],
            hints: [
              "Procure um salto de nível: depois do 1 vem o 2.",
              "A outra não tem `h` nenhum. O nome da classe entrega a intenção de quem escreveu.",
            ],
            explain:
              "A linha 2 é um complemento do título e vira parágrafo. A linha 8 abre uma parte da página, então é `h2`: sem ele, quem navega por títulos acha que a página acaba no trem. Um erro põe título demais, o outro esconde um que faltava, e nenhum dos dois aparece no desenho.",
          },
        },
        {
          k: "texto",
          text: "Os títulos dizem o assunto. As regiões dizem que parte da página é aquela: `header` no topo, `nav` para o menu, `main` para o conteúdo principal (um só), `aside` para o que é de lado, `footer` no fim e `search` em volta de uma busca ou filtro. Com elas dá para pular o menu e cair direto no `main`.",
        },
        {
          k: "pense",
          question:
            "Cada filme é um `<article>` com um `<header>` dentro, com nome e duração. A página fica com três cabeçalhos principais?",
          answer:
            "Não. Um `header` ou `footer` só vale como região da página quando está fora de `article`, `section`, `main`, `nav` e `aside`. Dentro deles, é o cabeçalho daquele pedaço. A `section` tem uma regra parecida: ela só vira região se tiver nome, por exemplo com `aria-labelledby` apontando para o próprio título. Sem nome, para a árvore ela vale tanto quanto uma `div`.",
        },
      ],
    },
    {
      id: "antes-do-primeiro-titulo",
      title: "O que vem antes do primeiro título",
      covers: ["fe-html-semantico--documento-minimo"],
      blocks: [
        {
          k: "texto",
          text: "Cinco linhas no começo do arquivo mudam a página inteira, e a falta delas costuma ser descoberta tarde. `<!doctype html>` liga o modo padrão. Sem ele o navegador entra num modo que imita os sites dos anos 90, e contas como a da altura em porcentagem mudam. `charset` diz como ler os acentos. A `meta` de `viewport` diz ao celular para usar a largura da tela, em vez de desenhar uma página larga e encolher tudo.",
        },
        {
          k: "texto",
          text: 'As outras duas falam com pessoas. O `lang` escolhe a voz do leitor de tela, as regras de hifenização e a oferta de tradução: um texto em português marcado como `lang="en"` sai com pronúncia inglesa. O `<title>` é o nome da aba, do favorito e do resultado de busca, e a primeira coisa anunciada quando a página abre. Ponha o que é único na frente. Com dez abas abertas, dez vezes "Cineclube da Praça" não ajuda ninguém.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "cabeca-do-documento",
            kind: "lacunas",
            level: "pratica",
            title: "A cabeça do documento",
            prompt:
              "Complete o começo da página de sessões. A página está em português do Brasil, tem acentos e precisa abrir bem no celular.",
            lang: "html",
            template: `<!doctype {{1}}>
<html {{2}}="pt-BR">
  <head>
    <meta charset="{{3}}">
    <meta name="{{4}}" content="width={{5}}, initial-scale=1">
    <{{6}}>Sessões de sexta | Cineclube da Praça</title>
  </head>`,
            blanks: [
              { accept: ["html"], ignoreCase: true },
              { accept: ["lang"], ignoreCase: true },
              { accept: ["utf-8", "utf8"], ignoreCase: true },
              { accept: ["viewport"], ignoreCase: true },
              { accept: ["device-width"], ignoreCase: true },
              { accept: ["title"], ignoreCase: true },
            ],
            hints: [
              "Todas as respostas estão nos dois parágrafos acima ou são o nome de uma coisa que eles descrevem.",
              "A largura do aparelho, em inglês, é `device-width`. O nome da `meta` é a janela por onde se vê a página.",
            ],
            explain:
              "Nenhuma dessas linhas aparece no desenho, e por isso são as primeiras a sumir quando alguém monta a página a partir de um trecho. Vale abrir o HTML de qualquer projeto que você receber e começar a leitura por elas.",
          },
        },
      ],
    },
    {
      id: "linha-e-coluna",
      title: "Itens, pares e cruzamentos",
      covers: ["fe-html-semantico--listas-e-tabelas"],
      blocks: [
        {
          k: "texto",
          text: "Itens irmãos vão em `ul`, ou em `ol` quando trocar a ordem muda o sentido. O leitor de tela avisa quantos são, e Rosa decide se ouve todos. Pares de termo e valor, como duração e classificação, vão em `dl`, com `dt` para o termo e `dd` para o valor.",
        },
        {
          k: "texto",
          text: "Tabela serve para dado que só faz sentido no cruzamento de uma linha com uma coluna. O horário `20h30`, sozinho, não diz nada. Ele precisa do filme, que está à esquerda, e do dia, que está em cima. Quem vê a grade cruza com os olhos. Quem ouve depende de você marcar quais células são cabeçalho e para que lado elas apontam.",
        },
        {
          k: "codigo",
          lang: "html",
          title: "Uma linha que se explica",
          code: `<table>
  <caption>Ingressos retirados</caption>
  <thead>
    <tr>
      <th scope="col">Ponto</th>
      <th scope="col">Março</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Biblioteca</th>
      <td>212</td>
    </tr>
  </tbody>
</table>`,
          notes: [
            { from: 2, text: "O nome da tabela, lido antes de entrar nela." },
            { from: 5, to: 6, text: '`scope="col"` aponta para baixo.' },
            {
              from: 11,
              text: '`scope="row"` aponta para o lado. Na célula `212`, dá para ouvir Biblioteca, Março, 212.',
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "grade-de-horarios",
            kind: "web",
            level: "pratica",
            title: "A grade de horários",
            prompt:
              "Transforme esta pilha de `div` em tabela, sem mudar nenhum texto:\n- `Horários da semana` é o nome da tabela\n- a primeira linha tem os cabeçalhos de coluna\n- o nome do filme é o cabeçalho de cada linha\n\nO primeiro teste procura um horário do mesmo jeito que um leitor de tela: pelo cabeçalho da linha e o da coluna.",
            editable: ["html"],
            starter: {
              html: `<div>Horários da semana</div>
<div>
  <div>Filme</div>
  <div>Sexta</div>
  <div>Sábado</div>
</div>
<div>
  <div>O farol de Itaúna</div>
  <div>19h30</div>
  <div>18h</div>
</div>
<div>
  <div>O trem da noite</div>
  <div>21h15</div>
  <div>20h30</div>
</div>
`,
              css: TABELA_CSS,
              js: "",
            },
            solution: {
              html: `<table>
  <caption>Horários da semana</caption>
  <thead>
    <tr>
      <th scope="col">Filme</th>
      <th scope="col">Sexta</th>
      <th scope="col">Sábado</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">O farol de Itaúna</th>
      <td>19h30</td>
      <td>18h</td>
    </tr>
    <tr>
      <th scope="row">O trem da noite</th>
      <td>21h15</td>
      <td>20h30</td>
    </tr>
  </tbody>
</table>
`,
              css: TABELA_CSS,
              js: "",
            },
            tests: [
              {
                name: "`O trem da noite` com `Sábado` dá `20h30`",
                hint: "Os dois precisam ser `th`, cada um com o `scope` do lado para onde aponta.",
                check:
                  "const acha = (scope, t) => $$('th[scope=' + scope + ']').find((e) => e.textContent.trim() === t); const linha = acha('row', 'O trem da noite'); const coluna = acha('col', 'Sábado'); if (!linha || !coluna) return false; return linha.closest('tr').cells[coluna.cellIndex]?.textContent.trim() === '20h30'",
              },
              {
                name: "os três cabeçalhos de coluna e os dois de linha estão marcados",
                hint: "`Filme` também é cabeçalho de coluna.",
                check:
                  "return $$('th[scope=col]').length === 3 && $$('th[scope=row]').length === 2 && $$('td').length === 4",
              },
              {
                name: "nenhum texto mudou de lugar",
                hint: "São três linhas de três células, na ordem em que os textos já estavam.",
                check:
                  "return $$('tr').map((l) => [...l.cells].map((c) => textOf(c)).join(' / ')).join(' | ') === 'Filme / Sexta / Sábado | O farol de Itaúna / 19h30 / 18h | O trem da noite / 21h15 / 20h30'",
              },
              {
                name: "a tabela tem nome",
                hint: "O nome é o primeiro filho da tabela e tem elemento próprio.",
                check: "return textOf('table > caption') === 'Horários da semana'",
              },
            ],
            hints: [
              "De fora para dentro: `table`, depois `caption`, depois um `tr` para cada linha.",
              "Na primeira linha tudo é `th`. Nas outras, só o primeiro.",
              'Uma linha pronta: `<tr><th scope="row">O trem da noite</th><td>21h15</td><td>20h30</td></tr>`',
            ],
            explain:
              "A tabela ficou alinhada sem uma linha de CSS sua, mas o ganho maior é a pergunta que ela passou a responder: que horas tal filme passa em tal dia. Isso também vale ao contrário. Usar `table` para pôr um menu ao lado do texto promete um cruzamento que não existe, e quem ouve se perde procurando.",
          },
        },
      ],
    },
    {
      id: "o-que-a-imagem-diz",
      title: "O que esta imagem faz aqui?",
      covers: [
        "fe-html-semantico--texto-alternativo",
        "fe-html-semantico--imagem-sem-salto",
        "fe-html-semantico--midia-e-incorporados",
      ],
      blocks: [
        {
          k: "texto",
          text: 'A mesma foto da lua pede textos diferentes conforme o lugar. No topo da página, é enfeite: `alt=""`. Como único conteúdo de um link para o início, o texto é o destino: "Página inicial". Numa notícia sobre o eclipse, o texto conta o que ela mostra. Antes de descrever, pergunte o que se perderia se a imagem não carregasse, e escreva isso.',
        },
        {
          k: "texto",
          text: 'O atributo existe sempre. Com `alt=""` você declara que a imagem pode ser ignorada. Sem ele, o leitor de tela não sabe se foi esquecimento e pode acabar lendo o nome do arquivo. E não comece com "imagem de": o papel já é anunciado.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "alt-pela-funcao",
            kind: "associar",
            level: "pratica",
            title: "O texto pela função",
            prompt:
              "Cinco imagens do site do cineclube. Ligue cada situação ao texto alternativo que serve a ela.",
            pairs: [
              {
                left: "Foto da praça cheia, abrindo a notícia sobre o recorde",
                right: '`alt="Gente sentada até na escada da igreja"`',
              },
              {
                left: "A mesma foto, pequena, sozinha dentro do link para o álbum",
                right: '`alt="Ver todas as imagens da noite"`',
              },
              {
                left: "Alfinete de mapa ao lado das palavras Como chegar, no mesmo link",
                right: '`alt=""`',
              },
              {
                left: "Logotipo sozinho dentro do link que volta ao início",
                right: '`alt="Cineclube, página inicial"`',
              },
              {
                left: "Gráfico de público por mês",
                right: '`alt="Dobrou entre março e junho, de 80 para 160 pessoas"`',
              },
            ],
            hints: [
              "Uma das imagens repete o que o texto ao lado já diz. Descrevê-la faria a pessoa ouvir duas vezes.",
              "No link, o que importa é para onde ele vai. No gráfico, a conclusão.",
            ],
            explain:
              "A mesma foto recebeu dois textos, porque fazia dois trabalhos: contar uma notícia e levar ao álbum. É por isso que uma ferramenta que descreve fotos sozinha erra tanto. Ela vê a praça, mas não vê o link. Use a sugestão da IA como rascunho e responda você à pergunta sobre a função.",
          },
        },
        {
          k: "codigo",
          lang: "html",
          title: "A foto principal, completa",
          code: `<img
  src="praca-800.jpg"
  srcset="praca-400.jpg 400w, praca-800.jpg 800w, praca-1600.jpg 1600w"
  sizes="(width >= 48rem) 50vw, 100vw"
  width="1600"
  height="900"
  alt="Praça cheia ao anoitecer, com a tela diante do coreto"
>`,
          notes: [
            {
              from: 3,
              text: "Os arquivos que existem e a largura real de cada um. O `w` quer dizer pixels do arquivo.",
            },
            {
              from: 4,
              text: "Quanto espaço a foto vai ocupar: meia janela em tela larga, a janela toda no resto.",
            },
            {
              from: 5,
              to: 6,
              text: "Guardam o lugar da foto, como você viu na aula sobre o navegador.",
            },
          ],
        },
        {
          k: "texto",
          text: 'Com `srcset` e `sizes`, quem escolhe o arquivo é o navegador: ele sabe a largura da janela e a densidade da tela, você não. Se o problema for outro, como um rosto que some na foto estreita, use `<picture>` e troque o enquadramento. `loading="lazy"` adia o que está longe. Não ponha na foto principal, que é a primeira coisa que a pessoa espera ver.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "largura-do-arquivo",
            kind: "numero",
            level: "pratica",
            title: "De que tamanho é o arquivo?",
            prompt:
              "Um notebook abre a página do exemplo numa janela de 1000 px. A tela dele usa 2 pixels físicos para cada pixel de CSS. Pelo `sizes`, a foto ocupa quanto da janela? Quantos pixels de largura o arquivo precisa ter, no mínimo, para encher esse espaço sem borrar?",
            answer: 1000,
            tolerance: 0.5,
            unit: "px",
            hints: [
              "48rem são 768 px na letra padrão. A janela passa disso, então vale a primeira parte do `sizes`.",
              "Metade de 1000 é o espaço em pixels de CSS. Falta multiplicar pela densidade.",
            ],
            explain:
              "Meia janela dá 500 px de CSS, e com densidade 2 são 1000 pixels de arquivo. O de 800 borraria, então o navegador tende a pegar o de 1600. Tende, porque a escolha é dele: com a conexão ruim, pode preferir o menor. Num celular de 360 px com a mesma densidade, a conta dá 720, e o de 800 basta.",
          },
        },
        {
          k: "texto",
          text: 'Os outros tipos de mídia seguem a mesma ideia: diga o que há ali. `<figure>` com `<figcaption>` prende a legenda à imagem que ela explica. `<video>` leva um `<track kind="captions">` com as legendas, que também servem a quem está no ônibus sem fone. E todo `<iframe>` tem `title`, como `title="Mapa da Praça do Coreto"`, porque sem ele a pessoa só sabe que existe um quadro.',
        },
      ],
    },
    {
      id: "janela-e-ordem",
      title: "A janela que já sabe fechar",
      covers: ["fe-html-semantico--interativos-nativos", "fe-html-semantico--ordem-do-codigo"],
      blocks: [
        {
          k: "texto",
          text: "Janela que abre por cima, pergunta que expande, menu que flutua: antes de instalar uma biblioteca para isso, veja o que o navegador já traz. `<details>` com `<summary>` mostra e esconde um trecho sem JavaScript. O atributo `popover` faz uma caixa flutuante que fecha com Esc ou com um clique fora. E `<dialog>`, aberto com `showModal()`, interrompe a página até a pessoa responder.",
        },
        {
          k: "lista",
          items: [
            "Perguntas frequentes, detalhes que pouca gente abre: `details`.",
            "Menu de opções, dica, aviso que não interrompe: `popover`.",
            "Decisão que precisa de resposta antes de continuar: `dialog` com `showModal()`.",
          ],
        },
        {
          k: "texto",
          text: "O `dialog` modal cuida das três partes que quase todo código feito à mão esquece. O foco entra na janela quando ela abre. O que está atrás fica inerte, fora do alcance do Tab. Ao fechar, o foco volta para o botão que abriu. No selo Baseline, `details` e `dialog` aparecem como amplamente disponíveis. O `popover` é recém-disponível, desde janeiro de 2025. O `name`, que deixa só um `details` aberto por vez, também é mais novo que o próprio `details`: confira o selo do pedaço que for usar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "janela-da-sinopse",
            kind: "web",
            level: "pratica",
            title: "A sinopse numa janela",
            prompt:
              "Esta janela foi feita com uma `div` que aparece e some. O foco fica perdido atrás dela, e Esc não faz nada. O JavaScript já sabe abrir as duas versões. No HTML:\n- troque a `div` por um `<dialog>` que começa fechado\n- dê à janela o nome `Sinopse`, que já está escrito no título dela",
            editable: ["html"],
            starter: {
              html: `<h1>O farol de Itaúna</h1>
<button type="button" id="abrir">Ler a sinopse</button>

<div id="sinopse" hidden>
  <h2 id="nome">Sinopse</h2>
  <p>Uma faroleira de 70 anos decide apagar a luz. Na mesma noite, um barco pede passagem.</p>
  <button type="button" id="fechar">Fechar</button>
</div>
`,
              css: JANELA_CSS,
              js: JANELA_JS,
            },
            solution: {
              html: `<h1>O farol de Itaúna</h1>
<button type="button" id="abrir">Ler a sinopse</button>

<dialog id="sinopse" aria-labelledby="nome">
  <h2 id="nome">Sinopse</h2>
  <p>Uma faroleira de 70 anos decide apagar a luz. Na mesma noite, um barco pede passagem.</p>
  <button type="button" id="fechar">Fechar</button>
</dialog>
`,
              css: JANELA_CSS,
              js: JANELA_JS,
            },
            tests: [
              {
                name: "a página abre com a janela fechada",
                hint: "Um `dialog` começa fechado sozinho. O atributo `open` abre sem prender o foco.",
                check: "return box('#sinopse').height === 0 && box('#abrir').height > 0",
              },
              {
                name: "ao abrir, o foco entra na janela",
                hint: "Só o `<dialog>` tem `showModal()`, que prende o foco. A `div` apenas aparece.",
                check:
                  "await click('#abrir'); return $('#sinopse').matches(':modal') && $('#sinopse').contains(document.activeElement)",
              },
              {
                name: "Esc fecha e o foco volta para `Ler a sinopse`",
                hint: "Com `dialog` e `showModal()` isso vem pronto: não escreva código para o Esc.",
                check:
                  "await click('#abrir'); await key(document.activeElement, 'Escape'); return box('#sinopse').height === 0 && document.activeElement === $('#abrir')",
              },
              {
                name: "`Fechar` fecha",
                check:
                  "await click('#abrir'); const abriu = box('#sinopse').height > 0; await click('#fechar'); return abriu && box('#sinopse').height === 0",
              },
              {
                name: "a janela se chama `Sinopse`",
                hint: "`aria-labelledby` recebe o `id` do elemento onde o nome já está escrito.",
                check:
                  "return $('#sinopse').tagName === 'DIALOG' && nameOf('#sinopse').startsWith('Sinopse') && ($('#sinopse').hasAttribute('aria-labelledby') || $('#sinopse').hasAttribute('aria-label')) && nameOf('#sinopse').length < 20",
              },
            ],
            hints: [
              "A abertura e o fechamento da `div` mudam de nome, e o resto do conteúdo fica como está.",
              "Se a janela não aparece, veja se o `hidden` ficou no `<dialog>`. Ele já começa fechado sozinho.",
              '`<dialog id="sinopse" aria-labelledby="nome">`',
            ],
            explain:
              "Uma etiqueta trocada, e a janela ganhou foco preso, Esc, fundo inerte e retorno do foco. Ao abrir, o leitor de tela diz o nome dela. No trabalho, abra a janela e aperte Tab até cansar: se o foco escapar para trás, alguém usou `show()`, que mostra sem interromper, no lugar de `showModal()`.",
          },
        },
        {
          k: "texto",
          text: 'Falta a ordem. O Tab e a leitura seguem o HTML de cima para baixo. Se o foco pula de um jeito estranho, o conserto é mudar a marcação de lugar. O atalho errado é numerar com `tabindex="1"`, `tabindex="2"`: todo número positivo passa na frente da página inteira, e o próximo botão que alguém criar cai no fim da fila. Só dois valores são úteis: `0` põe na ordem natural algo que não era focável, e `-1` deixa o código focar sem entrar no Tab.',
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Ouça a sua página uma vez",
          text: "Ligue o leitor de tela que o seu sistema já tem ou baixe o NVDA, no Windows. No NVDA, a tecla `H` pula de título em título e `Insert+F7` abre a lista de elementos. No Mac, o VoiceOver liga com `Cmd+F5`, e `Ctrl+Option+U` abre o rotor. Dez minutos na sua página ensinam mais que qualquer lista de atributos.",
        },
      ],
    },
  ],
  challenge: {
    id: "pagina-do-cineclube",
    kind: "web",
    level: "desafio",
    title: "A página que a Rosa consegue usar",
    prompt:
      "Reescreva a marcação sem mudar os textos visíveis:\n- o idioma é português do Brasil, e a aba diz `Cinema na praça | Cineclube da Praça`\n- topo, menu, conteúdo principal e rodapé são regiões\n- `Cinema na praça, toda sexta` é título de nível 1, `Próximas sessões` e `Como chegar` são nível 2, e cada filme é nível 3\n- os dois itens do menu levam às partes `sessoes` e `chegar`\n- `Guardar lugar` responde a Enter e a Espaço\n- a lua é enfeite, e o `alt` de cada cartaz conta a cena, sem começar por `imagem de`: um farol aceso no mar, um trem sob a lua\n- o foco segue a ordem do código",
    editable: ["html"],
    starter: {
      html: `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Document</title>
</head>
<body>
  <div>
    <img src="${LUA}">
    <div>Cineclube da Praça</div>
    <div>
      <div>Sessões</div>
      <div>Como chegar</div>
    </div>
  </div>

  <div>
    <div>Cinema na praça, toda sexta</div>
    <div>Traga cadeira e casaco. Se chover, a sessão vai para o salão da biblioteca.</div>

    <div id="sessoes">Próximas sessões</div>
    <div class="filme">
      <img src="${FAROL}">
      <div>O farol de Itaúna</div>
      <div>Uma faroleira de 70 anos decide apagar a luz.</div>
      <div class="botao" tabindex="2">Guardar lugar</div>
    </div>
    <div class="filme">
      <img src="${TREM}">
      <div>O trem da noite</div>
      <div>O último vagão não consta no horário.</div>
      <div class="botao" tabindex="1">Guardar lugar</div>
    </div>

    <div id="chegar">Como chegar</div>
    <div>A tela fica diante do coreto, do lado da biblioteca.</div>
  </div>

  <div>Feito por quem mora aqui.</div>
</body>
</html>
`,
      css: CINE_CSS,
      js: CINE_JS,
    },
    solution: {
      html: `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cinema na praça | Cineclube da Praça</title>
</head>
<body>
  <header>
    <img src="${LUA}" alt="">
    <p>Cineclube da Praça</p>
    <nav>
      <ul>
        <li><a href="#sessoes">Sessões</a></li>
        <li><a href="#chegar">Como chegar</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <h1>Cinema na praça, toda sexta</h1>
    <p>Traga cadeira e casaco. Se chover, a sessão vai para o salão da biblioteca.</p>

    <h2 id="sessoes">Próximas sessões</h2>
    <article class="filme">
      <img src="${FAROL}" alt="Cartaz: um farol vermelho aceso no meio do mar">
      <h3>O farol de Itaúna</h3>
      <p>Uma faroleira de 70 anos decide apagar a luz.</p>
      <button type="button">Guardar lugar</button>
    </article>
    <article class="filme">
      <img src="${TREM}" alt="Cartaz: um trem laranja parado sob a lua">
      <h3>O trem da noite</h3>
      <p>O último vagão não consta no horário.</p>
      <button type="button">Guardar lugar</button>
    </article>

    <h2 id="chegar">Como chegar</h2>
    <p>A tela fica diante do coreto, do lado da biblioteca.</p>
  </main>

  <footer>Feito por quem mora aqui.</footer>
</body>
</html>
`,
      css: CINE_CSS,
      js: CINE_JS,
    },
    tests: [
      {
        name: "os textos visíveis são os mesmos, na mesma ordem",
        hint: "Só a marcação muda. Compare com o começo pelo botão Restaurar, se precisar.",
        check:
          "return textOf(document.body) === 'Cineclube da Praça Sessões Como chegar Cinema na praça, toda sexta Traga cadeira e casaco. Se chover, a sessão vai para o salão da biblioteca. Próximas sessões O farol de Itaúna Uma faroleira de 70 anos decide apagar a luz. Guardar lugar O trem da noite O último vagão não consta no horário. Guardar lugar Como chegar A tela fica diante do coreto, do lado da biblioteca. Feito por quem mora aqui.'",
      },
      {
        name: "o sumário tem cinco títulos, nos níveis pedidos",
        hint: "Leia só os `h`: 1, 2, 3, 3, 2, na ordem da página.",
        check:
          "const s = $$('h1,h2,h3,h4,h5,h6').map((h) => h.tagName[1] + ' ' + h.textContent.trim()); return s.join('|') === '1 Cinema na praça, toda sexta|2 Próximas sessões|3 O farol de Itaúna|3 O trem da noite|2 Como chegar'",
      },
      {
        name: "topo, menu, conteúdo principal e rodapé são regiões",
        hint: "Um `header` dentro de `main` ou de `article` não conta como topo da página.",
        check:
          "const daPagina = (s) => $$(s).filter((e) => !e.closest('main, article, section, aside, nav')); const m = $$('main'); return daPagina('header').some((e) => e.textContent.includes('Cineclube da Praça')) && daPagina('footer').some((e) => e.textContent.includes('Feito por')) && m.length === 1 && m[0].textContent.includes('O trem da noite') && $$('nav').some((n) => n.textContent.includes('Sessões') && !m[0].contains(n))",
      },
      {
        name: "o menu leva às partes `sessoes` e `chegar`",
        hint: "O endereço é `#` mais o `id`, e o `id` precisa continuar na página.",
        check:
          "const a = $$('nav a[href]'); return a.map((e) => e.getAttribute('href')).join() === '#sessoes,#chegar' && a.every((e) => document.getElementById(e.getAttribute('href').slice(1)))",
      },
      {
        name: "`Guardar lugar` responde a Enter no primeiro filme e a Espaço no segundo",
        hint: "Se só uma das teclas funciona, você usou link onde a ação pede outra coisa.",
        check:
          "const alvos = $$('body *').filter((e) => !e.children.length && e.textContent.trim() === 'Guardar lugar').map((e) => e.closest('button, a, [tabindex]') ?? e); if (alvos.length !== 2) return false; await key(alvos[0], 'Enter'); await key(alvos[1], ' '); return alvos.every((e) => e.textContent.trim() === 'Lugar guardado')",
      },
      {
        name: "a lua é ignorada e cada cartaz diz o que mostra",
        hint: "Enfeite tem `alt` vazio, e não ausente. Num cartaz, repetir o título não conta nada: diga o que aparece no desenho.",
        check:
          "const alt = $$('img').map((i) => i.getAttribute('alt')?.trim()); const [lua, farol = '', trem = ''] = alt; return alt.length === 3 && lua === '' && !/^imagem/i.test(farol) && !/^imagem/i.test(trem) && /farol/i.test(farol) && /\\bmar\\b|onda|água|oceano|aces[oa]|luz|ilumin/i.test(farol) && /trem|vag[ãõ]|locomotiva|trilho/i.test(trem) && /\\blua\\b|luar/i.test(trem)",
      },
      {
        name: "o foco anda na ordem do código",
        hint: "Procure `tabindex` com número positivo e apague.",
        check:
          "const f = $$('a[href], button, [tabindex]'); return f.length >= 4 && f.every((e) => e.tabIndex === 0 || e.tabIndex === -1)",
      },
      {
        name: "a página diz o idioma e tem nome próprio na aba",
        hint: "Um fica em `<html>`, o outro dentro de `<head>`.",
        check:
          "return /^pt(-br)?$/i.test(document.documentElement.lang) && document.title.trim() === 'Cinema na praça | Cineclube da Praça'",
      },
    ],
    hints: [
      "Comece pelas quatro regiões. Depois desça e faça uma pergunta por `div`: é título, texto, link ou botão?",
      'Mantenha `id="sessoes"` e `id="chegar"` nos novos títulos, e a classe `filme` nos cartões.',
      'Um cartão pronto: `<article class="filme">` com `<img alt="…">`, `<h3>`, `<p>` e `<button type="button">`.',
    ],
    explain:
      "Aqui o CSS mirava os elementos, e por isso a página foi se montando a cada troca. Num projeto comum as `div` teriam classe e a tela seria igual do começo ao fim: a diferença só apareceria para quem usa teclado, leitor de tela ou modo de leitura. Agora Rosa pede os títulos e recebe cinco. Pede os botões e recebe dois.",
  },
  recap: [
    "O elemento decide papel, nome, foco e teclado. A `div` não traz nenhum deles.",
    "Leva a um endereço: `<a href>`. Faz algo acontecer: `<button>`.",
    "Os títulos formam um sumário. O nível vem da estrutura, e o tamanho fica com o CSS.",
    "O `alt` diz o que se perde sem a imagem. Se não se perde nada, ele fica vazio, mas existe.",
    "Janela que interrompe é `<dialog>` com `showModal()`: foco, Esc e volta já vêm prontos.",
    "Leitura e Tab seguem o HTML. Ordem errada se conserta mudando a marcação de lugar.",
  ],
};
