import type { Lesson } from "@/domain/lesson";

/** Liga ou desliga uma preferência da pessoa trocando a condição das media queries da página. */
const PEDE = `const pede = (nome, valor) => {
  const troca = (regras) => {
    for (const r of regras) {
      const m = r.media?.mediaText ?? '';
      if (m.includes(nome)) {
        const vale = m.includes(nome + ')') ? valor !== 'no-preference' : new RegExp(nome + ':\\\\s*' + valor).test(m);
        r.media.mediaText = vale === /^not/.test(m) ? 'not all' : 'all';
      }
      if (r.cssRules) troca(r.cssRules);
    }
  };
  for (const s of document.styleSheets) troca(s.cssRules);
};
`;

const paisagem = (ceu: string, sol: string, longe: string, perto: string) =>
  `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 200' preserveAspectRatio='xMidYMid slice'><path fill='${ceu}' d='M0 0h300v200H0z'/><circle cx='214' cy='62' r='24' fill='${sol}'/><path fill='${longe}' d='m0 140 62-62 48 44 52-68 74 84 64-40v102H0z'/><path fill='${perto}' d='M0 172q80-44 160-10t140-16v54H0z'/></svg>`;
const MANHA = paisagem("lightskyblue", "lemonchiffon", "cadetblue", "seagreen");
const TARDE = paisagem("lightsalmon", "gold", "indianred", "darkslategray");
const NOITE = paisagem("midnightblue", "lavender", "slateblue", "darkslategray");
const NEBLINA = paisagem("lightsteelblue", "white", "lightslategray", "darkolivegreen");

const TITULO_HTML = `<header class="capa">
  <p>Trilhas da Serra</p>
  <h1>Cachoeira do Andorinhão</h1>
  <p>6 km, quase todos na sombra. Dá para ir com criança.</p>
</header>
`;
const TITULO_BASE = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #ecfdf5;
  background: #134e4a;
}
.capa {
  padding: 4rem 1.5rem;
  background: linear-gradient(160deg, #0f766e, #134e4a 70%);
}
h1 {
  max-width: 12ch;
  margin: 0.25em 0;
  line-height: 1.05;
  overflow-wrap: anywhere;
}
`;

const AVISO_HTML = `<article class="cartao">
  <div class="ceu" aria-hidden="true"><div class="nuvem"></div></div>
  <h1>Pico do Vento</h1>
  <p>Saída às 5h30, na porteira azul.</p>
  <p class="dica">Leve dois litros de água. Lá em cima não tem.</p>
</article>
`;
const AVISO_BASE = `body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}
.cartao {
  max-width: 24rem;
  padding: 1rem;
  border: 1px solid #0f766e;
  border-radius: 1rem;
  color: #134e4a;
  background: #f0fdfa;
}
h1,
p {
  margin: 0.5rem 0 0;
}
.ceu {
  overflow: clip;
  box-sizing: border-box;
  height: 8rem;
  padding-top: 2.5rem;
  border-radius: 0.5rem;
  background: linear-gradient(#7dd3fc, #ccfbf1);
}
.nuvem {
  width: 7rem;
  height: 2rem;
  border-radius: 999px;
  background: #fff;
  box-shadow: 2rem -1rem 0 0.25rem #fff;
  animation: passar 5s ease-in-out infinite alternate;
}
@keyframes passar {
  from {
    transform: translateX(-2rem);
  }
  to {
    transform: translateX(16rem);
  }
}
`;

const linhas = [
  ["Cachoeira do Andorinhão", "6 km", "120 m", "2 h", "Leve"],
  ["Pico do Vento", "14 km", "860 m", "7 h", "Pesada"],
  ["Lagoa do Capim", "9 km", "240 m", "4 h", "Moderada"],
]
  .map(
    ([nome, ...resto]) =>
      `    <tr>\n      <th scope="row">${nome}</th>\n${resto.map((c) => `      <td>${c}</td>\n`).join("")}    </tr>\n`,
  )
  .join("");
const TABELA = `<table>
  <caption id="nome-tabela">Trilhas abertas</caption>
  <thead>
    <tr>
      <th scope="col">Trilha</th>
      <th scope="col">Distância</th>
      <th scope="col">Subida</th>
      <th scope="col">Duração</th>
      <th scope="col">Esforço</th>
    </tr>
  </thead>
  <tbody>
${linhas}  </tbody>
</table>
`;
const TABELA_CSS = `body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #134e4a;
  background: #f0fdfa;
}
table {
  min-width: 36rem;
  border-collapse: collapse;
}
caption {
  font-size: 1.25rem;
  font-weight: 700;
  text-align: start;
}
th,
td {
  padding: 0.75rem;
  border-bottom: 1px solid #99f6e4;
  text-align: start;
  background: #f0fdfa;
}
:focus-visible {
  outline: 3px solid #0f766e;
  outline-offset: 2px;
}
`;

const cartao = (foto: string, alt: string, nome: string, dados: string) => `<article class="trilha">
        <img class="foto" src="${foto}" alt="${alt}">
        <div class="texto">
          <h2>${nome}</h2>
          <p>${dados}</p>
          <a href="#ver">Ver o caminho</a>
        </div>
      </article>`;
const LUGARES_HTML = `<main class="pagina">
  <div class="conteudo">
    <div class="vaga destaque">
      ${cartao(MANHA, "Serra verde sob céu claro", "Cachoeira do Andorinhão", "6 km, leve, com sombra o caminho todo.")}
    </div>
    <div class="grade">
      <div class="vaga">
      ${cartao(TARDE, "Serra vermelha no fim da tarde", "Pico do Vento", "14 km, pesada. Saia antes do sol.")}
      </div>
      <div class="vaga">
      ${cartao(NEBLINA, "Serra coberta de neblina", "Lagoa do Capim", "9 km, moderada. Leve agasalho.")}
      </div>
    </div>
  </div>
  <aside class="lateral">
    <div class="vaga">
      ${cartao(NOITE, "Serra à noite, com lua", "Mirante da Lua", "3 km, leve, com guia e lanterna.")}
    </div>
  </aside>
</main>
`;
const LUGARES_BASE = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #134e4a;
  background: #ccfbf1;
}
.pagina,
.conteudo,
.grade {
  display: grid;
  gap: 1rem;
}
.pagina {
  padding: 1rem;
}
.grade {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}
.trilha {
  overflow: clip;
  height: 100%;
  border-radius: 1rem;
  background: #fff;
  box-shadow: 0 4px 16px rgb(19 78 74 / 0.15);
}
.foto {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
}
.texto {
  padding: 1rem;
}
.trilha h2 {
  margin: 0;
  line-height: 1.1;
  overflow-wrap: anywhere;
}
.trilha p {
  margin: 0.5rem 0;
}
.trilha a {
  font-weight: 700;
  color: #0f766e;
}
`;

export const lesson: Lesson = {
  topicId: "fe-responsivo-e-container-queries",
  opening:
    "O cartão da trilha ficou bonito no celular e na página principal. Aí a Bia pôs o mesmo HTML na barra lateral, num monitor de 27 polegadas, e a foto esmagou o título até sobrar uma palavra por linha. A regra dizia: tela larga, foto ao lado do texto. A tela era larguíssima. O que faltou perguntar?",
  goal: "No fim você monta um cartão que muda de forma conforme o lugar em que foi colocado, numa página que continua inteira em 320 px e com o texto no dobro do tamanho.",
  chapters: [
    {
      id: "largura-de-que",
      title: "Largura de quê?",
      covers: [
        "fe-responsivo-e-container-queries--fluido-primeiro",
        "fe-responsivo-e-container-queries--refluxo-em-320",
      ],
      blocks: [
        {
          k: "texto",
          text: 'A regra da Bia nasceu de uma lista: celular, tablet, computador. A lista não previu a barra lateral, e também não prevê a janela dividida ao meio, o celular deitado nem a página aberta dentro de um aplicativo. Troque "que aparelho é este?" por "quanto espaço tem aqui, e o conteúdo fica bem nele?".',
        },
        {
          k: "texto",
          text: "Comece sem nenhuma media query. HTML puro já é responsivo: o texto quebra, os blocos empilham. Some a isso uma grade com `auto-fit` e limites no lugar de medidas fixas, e muita página termina aí. Depois alargue a janela devagar. Quando algo ficar feio (linha comprida demais, buraco no meio, botão perdido), crie um ponto de quebra naquela largura, qualquer que seja o número.",
        },
        {
          k: "texto",
          text: "Há uma largura que você testa sempre: 320 px. Ela parece coisa de celular antigo, mas é sobretudo zoom. Ampliar para 200% faz cada pixel de CSS ocupar o dobro na tela, então cabe metade deles na janela. Um monitor de 1280 px com zoom de 400% entrega 320 px para a sua página, e é assim que muita gente com baixa visão lê. Nessa largura nada pode sumir, e ninguém deve precisar rolar para os dois lados. Tabela e mapa são exceção, porque perdem o sentido se quebrarem.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "largura-com-zoom",
            kind: "numero",
            level: "aquecimento",
            title: "Quanto sobra para a página?",
            prompt:
              "Seu Nonato usa a janela do navegador com 1440 px de largura e o zoom em 300%. Quantos pixels de CSS de largura a sua página recebe?",
            answer: 480,
            tolerance: 0.5,
            unit: "px",
            hints: [
              "Com 300%, cada pixel de CSS ocupa três na tela.",
              "Divida a largura da janela por 3.",
            ],
            explain:
              "São 480 px, menos que muito celular deitado. Por isso o zoom dispara os mesmos pontos de quebra que uma tela pequena: o Seu Nonato vê o layout de celular num monitor grande, e está certo assim. Quem escreve regra por aparelho nunca pensa nele.",
          },
        },
      ],
    },
    {
      id: "piso-e-teto",
      title: "Tamanho com piso e teto",
      covers: ["fe-responsivo-e-container-queries--clamp"],
      blocks: [
        {
          k: "texto",
          text: "Um título de 64 px é lindo no monitor e ocupa cinco linhas no celular. Dá para escrever um tamanho em cada ponto de quebra, ou uma medida que desliza entre dois limites. `clamp()` recebe três valores: o piso, a medida que varia e o teto.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Um subtítulo que desliza",
          code: "h2 {\n  font-size: clamp(1rem, 0.75rem + 1.5vw, 2rem);\n}",
          notes: [
            {
              from: 2,
              text: "`1vw` é 1% da largura da janela. Com 800 px: 12 px da parte em `rem` mais 12 px da parte em `vw`, 24 px. Com 320 px a conta dá 16,8. Com 1600 px daria 36, e o teto segura em 32.",
            },
          ],
        },
        {
          k: "pense",
          question:
            "Alguém escreve `font-size: 4vw` no título e diz que é mais simples. Uma pessoa dá zoom de 200% para enxergar melhor. O título cresce?",
          answer:
            "Não. O zoom dobra cada pixel de CSS, mas a janela passa a ter metade deles, então `4vw` vale a metade. Uma coisa cancela a outra e o título fica do mesmo tamanho. Mudar a letra padrão também não adianta, porque `vw` só olha para a janela. A parte em `rem` é o que obedece à pessoa.",
        },
        {
          k: "texto",
          text: "Nem todo `clamp()` com `rem` se salva. Com teto muito acima do piso, quem estava no teto e dá zoom vai descendo para o piso, e o texto quase não aumenta. A WCAG pede que ele possa chegar ao dobro. Uma folga segura é o teto valer até 2,5 vezes o piso, porque o zoom do Chrome e do Firefox vai a 500%. Confira medindo, como o último teste do exercício faz.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "titulo-que-desliza",
            kind: "web",
            level: "pratica",
            title: "O título que desliza",
            prompt:
              "Troque o `5vw` por um `clamp()`:\n- com a letra padrão, o título tem 32 px numa janela de 320 px e 64 px numa de 1200 px\n- em 640 px ele fica entre 34 e 62 px\n- se a pessoa aumentar a letra do navegador, ele cresce junto\n- com o zoom do navegador, ele consegue chegar ao dobro do tamanho",
            editable: ["css"],
            starter: {
              html: TITULO_HTML,
              css: `${TITULO_BASE}
h1 {
  font-size: 5vw;
}
`,
              js: "",
            },
            solution: {
              html: TITULO_HTML,
              css: `${TITULO_BASE}
h1 {
  font-size: clamp(2rem, 1rem + 5vw, 4rem);
}
`,
              js: "",
            },
            tests: [
              {
                name: "32 px em 320 e 64 px em 1200",
                hint: "32 px são `2rem` e 64 px são `4rem`: o piso e o teto.",
                check:
                  "const t = async (px) => { await width(px); return parseFloat(css('h1', 'font-size')); }; return Math.abs((await t(320)) - 32) < 1 && Math.abs((await t(1200)) - 64) < 1",
              },
              {
                name: "em 640 px ele está entre os dois limites",
                hint: "A parte do meio precisa passar do piso antes de 640 px, sem já ter batido no teto.",
                check:
                  "await width(640); const t = parseFloat(css('h1', 'font-size')); return t > 34 && t < 62",
              },
              {
                name: "cresce quando a pessoa aumenta a letra do navegador",
                hint: "Limites em `px` ignoram a preferência da pessoa.",
                check:
                  "await width(1200); const t = () => parseFloat(css('h1', 'font-size')); const antes = t(); document.documentElement.style.fontSize = '200%'; return t() / antes >= 1.25",
              },
              {
                name: "em algum passo do zoom, chega ao dobro do tamanho",
                hint: "O teste estreita a janela como o zoom faz e multiplica de volta. O teto está longe demais do piso?",
                check:
                  "const t = () => parseFloat(css('h1', 'font-size')); const antes = t(); for (const z of [4, 5]) { await width(Math.round(1280 / z)); if (t() * z >= antes * 1.99) return true; } return false",
              },
            ],
            hints: [
              "Escreva primeiro o piso e o teto em `rem`. O meio é uma soma de `rem` com `vw`.",
              "Para o meio, faça a conta em 320 px: `1rem + 5vw` dá 16 mais 16.",
              "`font-size: clamp(2rem, 1rem + 5vw, 4rem);`",
            ],
            explain:
              "Os limites em `rem` seguem a pessoa, e o `vw` do meio segue a janela. O teste do zoom é uma conta que você repete em qualquer projeto: tamanho na janela estreita, vezes o zoom, comparado com o tamanho original. `5vw` puro dá sempre o mesmo número, e aí a pessoa não tem como aumentar o título.",
          },
        },
      ],
    },
    {
      id: "pagina-ou-cartao",
      title: "Quem decide, a página ou o cartão?",
      covers: [
        "fe-responsivo-e-container-queries--media-query-para-a-pagina",
        "fe-responsivo-e-container-queries--container-query",
        "fe-responsivo-e-container-queries--unidades-de-conteiner",
      ],
      blocks: [
        {
          k: "texto",
          text: "Media query pergunta pela janela. Serve para o que é da página: se a barra lateral cabe ao lado, se o menu fica aberto. Escreva a versão estreita sem consulta nenhuma e acrescente o que muda no largo, como em `@media (width >= 48rem)`. No caminho contrário você passa o arquivo desfazendo regra.",
        },
        {
          k: "texto",
          text: "O cartão não sabe da janela e não devia querer saber. O que importa para ele é a largura do lugar onde o puseram. Essa pergunta é a container query, e ela pede dois passos: um elemento em volta se declara contêiner, e o que está dentro consulta a largura dele.",
        },
        {
          k: "comparacao",
          left: {
            title: "Pergunta pela janela",
            verdict: "evite",
            text: "Na barra lateral de um monitor grande, a condição é verdadeira e o cartão recebe a forma larga em 16rem.",
            code: {
              lang: "css",
              code: "@media (width >= 48rem) {\n  .trilha {\n    grid-template-columns:\n      2fr 3fr;\n  }\n}",
            },
          },
          right: {
            title: "Pergunta pelo lugar",
            verdict: "prefira",
            text: "Cada cópia do cartão decide por si. A mesma janela mostra as duas formas ao mesmo tempo.",
            code: {
              lang: "css",
              code: ".vaga {\n  container-type: inline-size;\n}\n@container (width > 30rem) {\n  .trilha {\n    grid-template-columns:\n      2fr 3fr;\n  }\n}",
            },
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O contêiner não consulta a si mesmo",
          text: "Se você puser `container-type` no próprio `.trilha`, a regra `@container` que mira `.trilha` vai procurar um contêiner acima dele e não acha nenhum. Faz sentido: se ele mudasse por causa da própria largura, a largura poderia mudar de novo. Por isso quase sempre existe uma `div` em volta, a vaga. E dê a ela uma largura vinda de fora, porque um contêiner desse tipo não se mede mais pelo conteúdo: solto numa fila flexível, ele pode acabar com largura zero.",
        },
        {
          k: "texto",
          text: "O contêiner também empresta uma unidade. `1cqi` é 1% da largura dele no sentido do texto. Com ela, o título do cartão desliza conforme o cartão, e não conforme a janela. A regra do capítulo anterior continua: some sempre uma parte em `rem`. Container queries e `cqi` são amplamente disponíveis no Baseline.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "esqueleto-do-conteiner",
            kind: "lacunas",
            level: "aquecimento",
            title: "O esqueleto da container query",
            prompt:
              "Complete a folha: `.vaga` vira o contêiner, o cartão muda quando ela passa de 30rem, e o título desliza entre 1,25rem e 2rem conforme a largura da vaga.",
            lang: "css",
            template: `.vaga {
  {{1}}: inline-size;
}
{{2}} (width > 30rem) {
  .trilha {
    grid-template-columns: 2fr 3fr;
  }
}
.trilha h2 {
  font-size: {{3}}(1.25rem, 1rem + 2{{4}}, 2rem);
}`,
            blanks: [
              { accept: ["container-type"] },
              { accept: ["@container"] },
              { accept: ["clamp"] },
              { accept: ["cqi", "cqw"] },
            ],
            hints: [
              "As duas primeiras estão na comparação acima.",
              "Na última, `vw` faria o título seguir a janela. Qual unidade segue o contêiner?",
            ],
            explain:
              "Repare onde cada coisa mora: a largura se declara em `.vaga`, e quem muda é o que está dentro. O título não precisou de consulta, porque `cqi` já é uma pergunta ao contêiner.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-responde",
            kind: "associar",
            level: "pratica",
            title: "A pergunta certa",
            prompt:
              "Quatro mudanças no site de trilhas. Ligue cada uma à pergunta que ela precisa fazer.",
            pairs: [
              {
                left: "O mapa passa para o lado da lista quando a página tem espaço para os dois",
                right: "`@media (width >= 60rem)`",
              },
              {
                left: "O cartão põe a foto ao lado do texto onde couber, até dentro de uma janela modal",
                right: "`@container (width > 30rem)`",
              },
              {
                left: "As nuvens param de passar para quem sente tontura com movimento",
                right: "`@media (prefers-reduced-motion: reduce)`",
              },
              {
                left: "O parágrafo ganha linhas quando a coluna aperta",
                right: "Nenhuma: isso já acontece sozinho",
              },
            ],
            hints: [
              "Pergunte de quem é a decisão: da janela, do lugar, da pessoa ou do texto.",
              "Um dos quatro casos não precisa de código.",
            ],
            explain:
              "Quando a resposta for `do lugar`, uma media query funciona até alguém mover o componente. Quando for `da pessoa`, a largura não tem nada com isso. E vale procurar sempre o caso em que você não precisa escrever nada.",
          },
        },
      ],
    },
    {
      id: "o-que-a-pessoa-pediu",
      title: "O que a pessoa já pediu",
      covers: ["fe-responsivo-e-container-queries--preferencias-da-pessoa"],
      blocks: [
        {
          k: "texto",
          text: "Muita gente já disse ao sistema o que precisa: menos movimento, tema escuro, mais contraste. O navegador repassa o pedido, e a sua folha responde ou ignora.",
        },
        {
          k: "tabela",
          caption: "Pedidos que chegam por media query",
          head: ["Consulta", "O que a pessoa pediu", "O que você faz"],
          rows: [
            [
              "`prefers-reduced-motion: reduce`",
              "menos movimento",
              "tira deslizes, paralaxe e laços; mudança de cor pode ficar",
            ],
            ["`prefers-color-scheme: dark`", "tema escuro", "troca as cores e mede o contraste"],
            [
              "`prefers-contrast: more`",
              "mais contraste",
              "reforça o texto, põe borda no que é só sombra",
            ],
            [
              "`forced-colors: active`",
              "as cores do sistema em tudo",
              "não luta: garante borda onde só havia fundo ou sombra",
            ],
          ],
        },
        {
          k: "texto",
          text: "Outras duas consultas contam como a pessoa aponta. `hover: hover` diz que dá para pairar sobre algo, e `pointer: coarse` diz que o apontador é um dedo. Use-as para enfeite e para o tamanho do alvo. Informação que só aparece ao passar o mouse não existe para quem usa o dedo ou o teclado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cartao-que-escuta",
            kind: "web",
            level: "pratica",
            title: "O cartão que escuta",
            prompt:
              "O cartão ignora três pedidos. Atenda a cada um:\n- quem pediu menos movimento vê a nuvem parada, e para os outros ela continua passando\n- quem pediu tema escuro recebe um cartão de fundo escuro e letra clara, com contraste de pelo menos 4,5 em todo o texto\n- o aviso da água aparece para todo mundo, sem depender do mouse e com a letra no tamanho dos outros parágrafos\n\nO teste liga cada preferência por conta própria.",
            editable: ["css"],
            starter: {
              html: AVISO_HTML,
              css: `${AVISO_BASE}
.dica {
  opacity: 0;
}
.cartao:hover .dica {
  opacity: 1;
}
`,
              js: "",
            },
            solution: {
              html: AVISO_HTML,
              css: `${AVISO_BASE}
.dica {
  font-weight: 700;
}
@media (prefers-reduced-motion: reduce) {
  .nuvem {
    animation: none;
  }
}
@media (prefers-color-scheme: dark) {
  .cartao {
    color: #ccfbf1;
    background: #042f2e;
  }
}
`,
              js: "",
            },
            tests: [
              {
                name: "o aviso da água está visível sem o mouse",
                hint: "Ele começa com `opacity: 0`. Quem está no celular nunca vê o contrário.",
                check:
                  "const letra = (s) => parseFloat(css(s, 'font-size')); return Number(css('.dica', 'opacity')) > 0.9 && css('.dica', 'visibility') === 'visible' && box('.dica').height > 10 && letra('.dica') >= letra('h1 + p') && contrast('.dica') >= 4.5",
              },
              {
                name: "com menos movimento, a nuvem para",
                hint: "Dentro de `@media (prefers-reduced-motion: reduce)`, tire a animação da `.nuvem`.",
                check: `${PEDE}pede('prefers-reduced-motion', 'reduce'); await wait(30); return box('.nuvem').width > 50 && $('.nuvem').getAnimations().every((a) => a.playState !== 'running' || a.effect.getComputedTiming().activeDuration < 100)`,
              },
              {
                name: "sem o pedido, ela continua passando",
                check: `${PEDE}pede('prefers-reduced-motion', 'no-preference'); await wait(30); return $('.nuvem').getAnimations().some((a) => a.playState === 'running')`,
              },
              {
                name: "no tema escuro, fundo escuro e texto legível",
                hint: "Mude as duas cores juntas. Texto claro sobre fundo claro reprova, e escuro sobre escuro também.",
                check: `${PEDE}pede('prefers-color-scheme', 'dark'); if (css(document.documentElement, 'color-scheme').includes('dark')) document.documentElement.style.colorScheme = 'dark'; const giz = document.createElement('span'); giz.style.color = 'white'; $('.cartao').append(giz); return contrast(giz) >= 4.5 && $$('h1, p').every((e) => contrast(e) >= 4.5)`,
              },
            ],
            hints: [
              "São duas media queries de preferência e uma regra para apagar.",
              "Na do movimento, `.nuvem { animation: none; }`. Na do tema, mude `color` e `background` do `.cartao`.",
              "Apague o `opacity: 0` do aviso e a regra com `:hover`.",
            ],
            explain:
              "Para ver as preferências sem mexer no sistema, abra o painel de renderização do DevTools e emule cada uma. O pedido por menos movimento costuma vir de quem passa mal com ele, então trate como requisito, e não como gosto.",
          },
        },
      ],
    },
    {
      id: "a-janela-que-encolhe",
      title: "A janela que encolhe no meio do uso",
      covers: [
        "fe-responsivo-e-container-queries--janela-movel",
        "fe-responsivo-e-container-queries--midia-responsiva",
      ],
      blocks: [
        {
          k: "texto",
          text: "No celular a barra de endereço aparece e some conforme a rolagem, e a altura da janela muda junto. `100vh` conta a janela sem a barra, a maior possível. Resultado: o botão que você prendeu no rodapé da capa começa escondido atrás dela. Existem três medidas para isso. `svh` é a menor janela, com a barra à vista. `lvh` é a maior. `dvh` acompanha o valor de agora, e por isso pode fazer o conteúdo se mexer durante a rolagem.",
        },
        {
          k: "texto",
          text: "Para uma capa que precisa caber inteira, `min-height: 100svh` é a escolha calma. Duas proibições vêm junto. Não peça para travar o zoom com `user-scalable=no` na `meta` de `viewport`: o Safari do iPhone ignora esse pedido desde o iOS 10, mas ele ainda atrapalha quem usa um navegador que obedece. E não obrigue ninguém a virar o aparelho. Há quem use o celular preso no braço de uma cadeira de rodas, sempre na mesma posição.",
        },
        {
          k: "texto",
          text: "A foto também precisa caber no espaço que mudou. `aspect-ratio: 3 / 2` guarda o lugar, e `object-fit: cover` preenche a caixa cortando o que sobra, sem achatar ninguém. Se o corte come o assunto, `object-position` escolhe que parte fica. Quando nem isso salva, `picture` troca o arquivo por outro já enquadrado para o estreito. Como `srcset` escolhe o tamanho, você viu na aula de HTML.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "capa-no-celular",
            kind: "achar-linha",
            level: "pratica",
            title: "Só quebra no celular",
            prompt:
              "No computador esta capa está certa. No celular, o botão `Começar` nasce atrás da barra do navegador, e em alguns aparelhos a página não amplia com dois dedos. Marque as duas linhas responsáveis.",
            lang: "html",
            code: `<meta name="viewport" content="width=device-width, user-scalable=no">
<style>
  .capa {
    display: grid;
    height: 100vh;
  }
  .capa img {
    aspect-ratio: 3 / 2;
    object-fit: cover;
  }
  .comecar {
    align-self: end;
  }
</style>`,
            lines: [1, 5],
            hints: [
              "Uma das linhas é sobre o que a pessoa pode fazer com os dedos.",
              "A outra mede a janela como se a barra do navegador não existisse.",
            ],
            explain:
              "Tire o `user-scalable=no` e troque por `min-height: 100svh`: a capa passa a caber com a barra à vista e ainda cresce se o texto pedir. O defeito da altura não aparece no modo de dispositivo do DevTools, que não tem a barra do navegador. Um celular na mão mostra em cinco segundos.",
          },
        },
      ],
    },
    {
      id: "tabela-no-aperto",
      title: "Tabela e menu no aperto",
      covers: ["fe-responsivo-e-container-queries--tabela-e-menu-estreitos"],
      blocks: [
        {
          k: "texto",
          text: "Uma tabela de cinco colunas não cabe em 320 px, e tudo bem: ela é das poucas coisas que podem rolar para o lado. A condição é rolar sozinha, dentro da própria caixa, e não arrastar a página junto. A caixa precisa receber foco, para quem rola com as setas do teclado, e precisa de um nome, para quem ouve saber onde entrou.",
        },
        {
          k: "texto",
          text: "Ponha a coluna mais importante primeiro e mantenha-a à vista. Resista a esconder as outras com `display: none`: a subida da trilha interessa mais a quem está no celular, já na estrada, do que a quem planeja no sofá. Esconder é decisão de conteúdo e pede um motivo. Com o menu vale o mesmo. Se os itens cabem em duas linhas, deixe quebrar. Se são muitos, um botão com a palavra Menu, que abre a lista inteira, serve melhor que uma escolha sua do que cortar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tabela-que-rola-sozinha",
            kind: "web",
            level: "pratica",
            title: "A tabela que rola sozinha",
            prompt:
              'Em 320 px esta tabela arrasta a página inteira. Ponha a tabela numa caixa que role sozinha:\n- a página não rola para o lado, e a caixa sim\n- a caixa recebe foco com Tab\n- ela é uma região com nome: `role="region"` ou uma `section`, e o nome vem do `caption`\n- enquanto a tabela rola, o nome da trilha continua à vista\n- nenhuma coluna some',
            editable: ["html", "css"],
            starter: { html: TABELA, css: TABELA_CSS, js: "" },
            solution: {
              html: `<div class="rolagem" role="region" aria-labelledby="nome-tabela" tabindex="0">
${TABELA}</div>
`,
              css: `${TABELA_CSS}.rolagem {
  overflow-x: auto;
}
th:first-child {
  position: sticky;
  left: 0;
}
`,
              js: "",
            },
            tests: [
              {
                name: "em 320 px a página não rola para o lado, e a tabela sim",
                hint: "A caixa em volta precisa de `overflow-x: auto`.",
                check:
                  "await width(320); let r = $('table'); while (r && !/auto|scroll/.test(css(r, 'overflow-x'))) r = r.parentElement; return Boolean(r) && r !== document.body && r !== document.documentElement && r.scrollWidth > r.clientWidth && document.documentElement.scrollWidth <= innerWidth",
              },
              {
                name: "a caixa recebe foco",
                hint: '`tabindex="0"` põe na ordem do Tab um elemento que não era focável.',
                check:
                  "await width(320); let r = $('table'); while (r && !/auto|scroll/.test(css(r, 'overflow-x'))) r = r.parentElement; if (!r) return false; r.focus(); return r.tabIndex === 0 && document.activeElement === r",
              },
              {
                name: "a caixa é uma região com nome",
                hint: "O nome já está escrito no `caption`. Aponte para o `id` dele.",
                check:
                  "await width(320); let r = $('table'); while (r && !/auto|scroll/.test(css(r, 'overflow-x'))) r = r.parentElement; if (!r) return false; return (r.getAttribute('role') === 'region' || r.tagName === 'SECTION') && (r.hasAttribute('aria-labelledby') || r.hasAttribute('aria-label')) && nameOf(r).trim() === 'Trilhas abertas'",
              },
              {
                name: "rolando até o fim, o nome da trilha continua à vista",
                hint: "`position: sticky` também funciona de lado: com `left: 0`, na primeira célula de cada linha.",
                check:
                  "await width(320); let r = $('table'); while (r && !/auto|scroll/.test(css(r, 'overflow-x'))) r = r.parentElement; if (!r) return false; r.scrollLeft = 9999; await wait(30); return r.scrollLeft > 50 && $$('th[scope=row]').every((t) => box(t).left >= box(r).left - 1 && box(t).right <= innerWidth)",
              },
              {
                name: "as cinco colunas continuam lá",
                check:
                  "await width(320); return $$('thead th').length === 5 && $$('th, td').every((c) => box(c).width > 0)",
              },
            ],
            hints: [
              "No HTML, uma `div` em volta da tabela com três atributos. No CSS, duas regras.",
              '`<div class="rolagem" role="region" aria-labelledby="nome-tabela" tabindex="0">`',
              "`.rolagem { overflow-x: auto; }` e `th:first-child { position: sticky; left: 0; }`",
            ],
            explain:
              "A tabela manteve as cinco colunas, e a página parou de andar. O fundo opaco nas células importa aqui: sem ele, os números passariam por trás do nome e ficariam ilegíveis. Repare no foco visível em volta da caixa. É ele que conta a quem usa teclado que as setas agora mexem na tabela.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "um-cartao-quatro-lugares",
    kind: "web",
    level: "desafio",
    title: "Um cartão, quatro lugares",
    prompt:
      "O mesmo cartão aparece no destaque, na grade e na barra lateral, sempre dentro de uma `.vaga`. Só com CSS:\n- vaga com mais de 30rem, foto à esquerda do texto; com menos, foto em cima\n- o título desliza com a largura da vaga, de 1,25rem a no máximo 2,25rem, e cresce com a letra da pessoa\n- a partir de 60rem de janela, a `.lateral` fica à direita do `.conteudo`, com 16rem; antes disso, embaixo dele\n- em 320 px, mesmo com a letra em 200%, nada vaza e nada some\n\nAlterne a prévia entre `Celular`, `Tablet` e `Computador` para ver tudo mudar.",
    editable: ["css"],
    starter: {
      html: LUGARES_HTML,
      css: `${LUGARES_BASE}
/* A versão estreita já está pronta. Acrescente o que muda com espaço. */
@media (width >= 48rem) {
  .trilha {
    display: grid;
    grid-template-columns: 2fr 3fr;
  }
}
`,
      js: "",
    },
    solution: {
      html: LUGARES_HTML,
      css: `${LUGARES_BASE}
.vaga {
  container-type: inline-size;
}
.trilha h2 {
  font-size: clamp(1.25rem, 0.75rem + 3cqi, 2.25rem);
}
@container (width > 30rem) {
  .trilha {
    display: grid;
    grid-template-columns: 2fr 3fr;
    align-items: center;
  }
  .foto {
    height: 100%;
  }
  .texto {
    padding: 2rem;
  }
}
@media (width >= 60rem) {
  .pagina {
    grid-template-columns: minmax(0, 1fr) 16rem;
    align-items: start;
  }
}
`,
      js: "",
    },
    tests: [
      {
        name: "em 1280 px, foto ao lado no destaque e em cima na lateral",
        hint: "A mesma janela mostra as duas formas. Uma media query não consegue isso.",
        check:
          "const aoLado = (s) => box(s + ' .foto').right <= box(s + ' .texto').left + 1; const emCima = (s) => box(s + ' .foto').bottom <= box(s + ' .texto').top + 1; return aoLado('.destaque') && emCima('.lateral')",
      },
      {
        name: "a foto troca de lugar quando a vaga passa de 30rem",
        hint: "O teste mede uma vaga de 29rem e outra de 31rem. O número da consulta é da vaga, não da janela.",
        check:
          "for (const px of [496, 528]) { await width(px); const larga = box('.destaque').width > 480; const f = box('.destaque .foto'); const t = box('.destaque .texto'); if (larga ? f.right > t.left + 1 : f.bottom > t.top + 1) return false; } return true",
      },
      {
        name: "em 61rem de janela a lateral fica à direita, com 16rem",
        hint: "Isto é da página: `@media (width >= 60rem)` mudando as colunas de `.pagina`.",
        check:
          "for (const px of [976, 1280]) { await width(px); const c = box('.conteudo'); const l = box('.lateral'); if (!(l.left >= c.right && Math.abs(l.top - c.top) < 2 && Math.abs(l.width - 256) < 2)) return false; } return true",
      },
      {
        name: "em 59rem ela ainda está embaixo, e o cartão dela tem a forma larga",
        hint: "Embaixo do conteúdo, a vaga da lateral tem a largura da página. Quem decide é ela, não a janela.",
        check:
          "for (const px of [700, 944]) { await width(px); if (box('.lateral').top < box('.conteudo').bottom || box('.lateral .foto').right > box('.lateral .texto').left + 1) return false; } return true",
      },
      {
        name: "o título desliza com a vaga, entre 1,25rem e 2,25rem",
        hint: "Use `cqi` somado a uma parte em `rem`, dentro de `clamp()`. Um tamanho por consulta anda em degraus, e não desliza.",
        check:
          "const t = (s) => parseFloat(css(s + ' h2', 'font-size')); const d = t('.destaque'); const l = t('.lateral'); await width(528); const menor = t('.destaque'); await width(700); const maior = t('.destaque'); await width(320); const piso = t('.destaque'); return l >= 19.5 && piso >= 19.5 && d <= 36.5 && maior <= 36.5 && d > l + 1 && maior > menor + 1",
      },
      {
        name: "o título cresce quando a pessoa aumenta a letra",
        hint: "`cqi` sozinho só olha para a vaga. A parte em `rem` é a que ouve a pessoa.",
        check:
          "const t = (s) => parseFloat(css(s + ' h2', 'font-size')); const antes = [t('.destaque'), t('.lateral')]; document.documentElement.style.fontSize = '150%'; return t('.destaque') > antes[0] + 1 && t('.lateral') > antes[1] + 1",
      },
      {
        name: "em 320 px a foto fica em cima e nada vaza, nem com a letra em 200%",
        hint: "O cartão corta o que passa da borda. Título que não quebra linha some por ali.",
        check:
          "await width(320); for (const letra of ['100%', '200%']) { document.documentElement.style.fontSize = letra; if (document.documentElement.scrollWidth > innerWidth || !$$('.trilha').every((c) => { const f = box(c.querySelector('.foto')); const t = box(c.querySelector('.texto')); return f.bottom <= t.top + 1 && t.right <= innerWidth && [...c.querySelectorAll('h2, p')].every((e) => box(e).right <= box(c).right + 1 && e.scrollWidth <= e.clientWidth + 1); })) return false; } return true",
      },
      {
        name: "os quatro cartões mostram tudo em qualquer largura",
        hint: "Se algo sumiu, procure `display: none` ou uma vaga com largura zero.",
        check:
          "for (const px of [320, 700, 1280]) { await width(px); if (!$$('.trilha :is(img, h2, p, a)').every((e) => box(e).width > 20 && box(e).height > 8)) return false; } return $$('.trilha').length === 4",
      },
    ],
    hints: [
      "Separe as decisões: a coluna da lateral é da página, a forma do cartão é da vaga.",
      "`.vaga { container-type: inline-size; }`, e a `@media` do começo vira `@container (width > 30rem)`.",
      "`font-size: clamp(1.25rem, 0.75rem + 3cqi, 2.25rem)` no `h2`, e `@media (width >= 60rem) { .pagina { grid-template-columns: minmax(0, 1fr) 16rem; } }`",
    ],
    explain:
      "O cartão da Bia agora vai para qualquer lugar sem classe extra. No meio da largura a lateral desce, ganha espaço e o cartão dela muda de forma sozinho, algo que ninguém precisou prever. Quando receber um componente que só funciona num canto da página, procure a media query dentro dele: quase sempre é ela.",
  },
  recap: [
    "Pergunte pelo espaço, nunca pelo aparelho. O ponto de quebra fica onde o conteúdo fica ruim.",
    "320 px é um monitor de 1280 com zoom de 400%. Nada some e ninguém rola nos dois sentidos.",
    "`clamp()` tem piso e teto em `rem` e um meio que soma `rem` com `vw` ou `cqi`.",
    "Media query decide pela página. Container query decide pelo lugar, e o contêiner é o elemento em volta.",
    "Movimento, tema e contraste são pedidos da pessoa. Nada essencial depende de passar o mouse.",
    "Tabela larga rola dentro da própria caixa, com nome e foco.",
  ],
};
