import type { Lesson } from "@/domain/lesson";

const BOTOES_HTML = `<div class="ui">
  <h1>Café com Quintal</h1>
  <p>Episódio 42: o trompete da vizinha</p>
  <button type="button" class="btn btn-primario tocar">Tocar</button>
  <button type="button" class="btn btn-primario">Compartilhar</button>
</div>
`;
const BIBLIOTECA = `.ui .btn.btn-primario {
  padding: 0.75rem 1.25rem;
  border: 0;
  border-radius: 4px;
  font: inherit;
  font-weight: 700;
  color: white;
  background: royalblue;
}
`;
const RADIO = `body {
  margin: 0;
  padding: 1.5rem;
  font-family: system-ui, sans-serif;
  color: #1a2e05;
  background: #ecfccb;
}
.tocar {
  border-radius: 999px;
  background: #3f6212;
}
`;

const ANEL_HTML = `<article class="episodio">
  <div class="anel" aria-hidden="true"></div>
  <h1>O trompete da vizinha</h1>
  <label><input type="checkbox"> Já ouvi até o fim</label>
</article>
`;
const ANEL_CSS = `body {
  margin: 0;
  display: grid;
  place-items: center;
  min-height: 100dvh;
  font-family: system-ui, sans-serif;
  color: #1a2e05;
  background: #ecfccb;
}
.episodio {
  display: grid;
  justify-items: center;
  gap: 1rem;
  padding: 2rem;
  border-radius: 1.5rem;
  background: #fff;
}
h1 {
  margin: 0;
  font-size: 1.25rem;
}
.anel {
  --tocado: 25%;
  width: 8rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(#fff 58%, transparent 59%),
    conic-gradient(#4d7c0f var(--tocado), #d9f99d 0);
  transition: --tocado 1s ease-out;
}
.episodio:has(:checked) .anel {
  --tocado: 100%;
}
`;

const TEMAS_HTML = `<main class="ui">
  <fieldset class="temas">
    <legend>Tema da página</legend>
    <label><input type="radio" name="tema" id="quintal" checked> Quintal</label>
    <label><input type="radio" name="tema" id="noite"> Noite</label>
    <label><input type="radio" name="tema" id="feira"> Feira</label>
  </fieldset>

  <article class="programa">
    <div class="disco" aria-hidden="true"></div>
    <div>
      <h1>Café com Quintal</h1>
      <p>Episódio 42: o trompete da vizinha</p>
      <label class="btn btn-primario tocar">
        <input type="checkbox" id="tocar"> Tocar
      </label>
    </div>
  </article>
</main>
`;
const LIB_FINAL = `.ui .btn.btn-primario {
  display: inline-block;
  padding: 0.75rem 1.25rem;
  border-radius: 4px;
  font-weight: 700;
  color: white;
  background: royalblue;
}
`;
const RADIO_FINAL = `:root {
  --fundo: #ecfccb;
  --cartao: #ffffff;
  --texto: #1a2e05;
  --destaque: #3f6212;
}
body {
  margin: 0;
  min-height: 100dvh;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1a2e05;
  background: #ecfccb;
}
.ui {
  display: grid;
  gap: 2rem;
  max-width: 44rem;
  margin-inline: auto;
  padding: 1.5rem;
}
.temas {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  padding: 0;
  border: 0;
}
.programa {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2rem;
  padding: 2rem;
  border-radius: 2rem;
  background: #ffffff;
}
h1 {
  margin: 0;
  font-size: clamp(1.75rem, 1.25rem + 2vw, 2.5rem);
  line-height: 1.1;
}
.disco {
  width: 11rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle, #ffffff 0 5%, #3f6212 6% 32%, transparent 33%),
    conic-gradient(transparent 0 12%, rgb(255 255 255 / 0.25) 16%, transparent 20% 62%, rgb(255 255 255 / 0.25) 66%, transparent 70%),
    repeating-radial-gradient(circle, #1c1917 0 3px, #292524 4px 6px);
  animation: girar 4s linear infinite paused;
}
.tocar {
  border-radius: 999px;
  color: #ffffff;
  background: #3f6212;
}
@keyframes girar {
  to {
    rotate: 1turn;
  }
}
@media (prefers-reduced-motion: reduce) {
  .disco {
    animation: none;
  }
}
`;
const RADIO_PRONTA = RADIO_FINAL.replace(
  "  color: #1a2e05;\n  background: #ecfccb;",
  "  color: var(--texto);\n  background: var(--fundo);",
)
  .replace(
    "  border-radius: 2rem;\n  background: #ffffff;",
    "  border-radius: 2rem;\n  background: var(--cartao);",
  )
  .replace("#ffffff 0 5%, #3f6212 6% 32%", "var(--cartao) 0 5%, var(--destaque) 6% 32%")
  .replace(
    "  color: #ffffff;\n  background: #3f6212;",
    "  color: var(--cartao);\n  background: var(--destaque);",
  );

/** Escolhe um tema, conclui as transições e lê a cor de cada parte que devia seguir uma propriedade. */
const TEMA = `const tema = async (id) => {
  await click('#' + id);
  await settle();
};
const ACIMA = ['html', 'body', '.ui', '.programa'];
const partes = (prop) =>
  ({
    '--fundo': [css('body', 'background-color') + css('html', 'background-color')],
    '--cartao': [css('.programa', 'background-color')],
    '--texto': [css('h1', 'color'), css('.programa p', 'color'), css('legend', 'color')],
    '--destaque': [css('.tocar', 'background-color'), css('.disco', 'background-image')],
  })[prop];
`;

/** Pedaço da nota de decisão: do nome do lugar até o próximo lugar. */
const NOTA = (lugar: string, resto: string) =>
  `^\\W*${lugar}\\W(?:(?!\\n\\W*(?:bal[ãa]o|menu|doar|selos)\\W)[\\s\\S])*?${resto}`;
const SELO = "(?:ampl|rec[ée]|limitad|widely|newly|limited|baseline|dispon|experiment)";
/** Do rótulo ao texto dele, sem sair da linha. */
const AQUI = "[^\\p{L}\\d\\n]+";
const QUANDO =
  "(?:\\d{1,2}[/.-]\\d{1,2}|\\d{4}-\\d{2}|janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|(?:\\d+|um|dois|tr[êe]s|seis) (?:m[êe]s|mes|ano|semana)|semestre|trimestre)";

export const lesson: Lesson = {
  topicId: "fe-css-moderno",
  opening:
    "O site da Rádio Quintal usa uma biblioteca de botões azuis, e os botões da rádio são verdes. Você escreve `.tocar`, perde para `.ui .btn.btn-primario`, aumenta o seu seletor e ganha. Na atualização seguinte, a biblioteca aumentou o dela. Vocês podem passar o ano nessa escalada. E se o tamanho do seletor parasse de contar?",
  goal: "No fim você põe uma biblioteca no lugar dela com camadas, troca o tema da página inteira com `:has()` e propriedades personalizadas, sem JavaScript, e decide com o Baseline o que já dá para usar.",
  chapters: [
    {
      id: "quem-vem-depois-manda",
      title: "Quem vem depois manda",
      covers: ["fe-css-moderno--camadas", "fe-css-moderno--terceiros-em-camada"],
      blocks: [
        {
          k: "texto",
          text: "Uma camada é um grupo de regras com nome. Quando duas camadas discutem, vence a que foi declarada por último, e o navegador nem olha a especificidade. Um `.titulo` na última camada ganha de um `#player .titulo` na anterior. A conta de três colunas só volta a valer dentro da mesma camada.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "A ordem inteira do projeto, na primeira linha",
          code: '@layer terceiros, reset, base, componentes, utilitarios;\n@import url("botoes.css") layer(terceiros);\n\n@layer componentes {\n  .tocar {\n    background: #3f6212;\n  }\n}',
          notes: [
            { from: 1, text: "Declara a ordem uma vez. Dali em diante, cada bloco só diz o nome." },
            {
              from: 2,
              text: "Todo o arquivo da biblioteca entra na camada mais fraca. O `@import` vem antes de qualquer regra comum, e só a linha de `@layer` pode ficar acima dele.",
            },
            { from: 5, text: "Uma classe basta para vencer qualquer seletor da biblioteca." },
          ],
        },
        {
          k: "texto",
          text: "Duas regras completam o quadro, e as duas surpreendem. Código fora de camada vence todas as camadas, como se morasse numa última, sem nome. E com `!important` a ordem se inverte: entre declarações importantes, ganha a primeira camada. Isso deixa um `reset` proteger algo essencial sem que ninguém passe por cima.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cor-do-titulo",
            kind: "prever",
            level: "aquecimento",
            title: "Que cor o título tem?",
            prompt:
              'O elemento é `<h1 class="titulo">` dentro de `<div id="player">`. Escreva só o nome da cor que aparece.',
            lang: "css",
            code: `@layer base, componentes, utilitarios;

@layer componentes {
  #player .titulo { color: orange; }
}
@layer utilitarios {
  .titulo { color: purple; }
}
@layer base {
  .titulo { color: teal !important; }
}`,
            accept: ["teal"],
            hints: [
              "Primeiro separe: há alguma declaração com `!important`?",
              "Ela disputa num nível acima das outras. Sem ela, venceria a camada `utilitarios`.",
            ],
            explain:
              "`teal` ganha porque a declaração importante é avaliada antes das comuns. Sem o `!important`, a cor seria `purple`: a camada `utilitarios` é a última da lista, e o ID do `#player` nem entra na conversa. A posição no arquivo também não contou, porque quem manda é a primeira linha.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "biblioteca-na-camada",
            kind: "web",
            level: "pratica",
            title: "A biblioteca no lugar dela",
            prompt:
              "O botão `Tocar` devia ser verde e redondo, e a biblioteca vence. Resolva com blocos `@layer`, porque aqui os dois códigos estão no mesmo arquivo:\n- a regra `.tocar` vence, com as cores e a borda que ela já tem\n- nenhum seletor muda, e não há `!important`\n- `Compartilhar` continua azul, do jeito da biblioteca",
            editable: ["css"],
            starter: {
              html: BOTOES_HTML,
              css: `/* ---- biblioteca ---- */\n${BIBLIOTECA}\n/* ---- rádio ---- */\n${RADIO}`,
              js: "",
            },
            solution: {
              html: BOTOES_HTML,
              css: `@layer biblioteca, radio;

/* ---- biblioteca ---- */
@layer biblioteca {
${BIBLIOTECA}}

/* ---- rádio ---- */
@layer radio {
${RADIO}}
`,
              js: "",
            },
            tests: [
              {
                name: "`Tocar` fica verde e redondo",
                hint: "Quem precisa ir para uma camada mais fraca é a biblioteca.",
                check:
                  "return css('.tocar', 'background-color') === 'rgb(63, 98, 18)' && parseFloat(css('.tocar', 'border-top-left-radius')) > 20",
              },
              {
                name: "`Compartilhar` continua azul, com o respiro da biblioteca",
                hint: "A regra da biblioteca não pode sumir: só muda de camada.",
                check:
                  "const b = $('.btn:not(.tocar)'); return css(b, 'background-color') === 'rgb(65, 105, 225)' && css(b, 'padding-left') === '20px' && css('.tocar', 'padding-left') === '20px'",
              },
              {
                name: "os seletores são os mesmos e não há `!important`",
                hint: "Nada de `.ui .btn.tocar` nem de ID. Com camadas, uma classe basta.",
                check:
                  "const s = []; const anda = (rs) => { for (const r of rs) { if (r.selectorText) s.push(r.selectorText); if (r.cssRules) anda(r.cssRules); } }; for (const f of document.styleSheets) anda(f.cssRules); const texto = [...document.styleSheets].flatMap((f) => [...f.cssRules]).map((r) => r.cssText).join(' '); return s.filter((x) => x.includes('tocar')).every((x) => x === '.tocar') && s.includes('.ui .btn.btn-primario') && !texto.includes('!important')",
              },
            ],
            hints: [
              "Basta uma das duas partes ir para dentro de um `@layer`. Qual delas precisa perder?",
              "Embrulhe a regra da biblioteca: `@layer biblioteca { … }`.",
              "Se quiser as duas em camadas, declare a ordem antes: `@layer biblioteca, radio;`",
            ],
            explain:
              "Você não mexeu em nenhum seletor e a escalada acabou: a biblioteca pode crescer quanto quiser que não alcança a sua camada. O engano comum é o contrário, pôr só o seu código em `@layer`. Como a biblioteca ficou fora, ela vence tudo, e o conserto piora o que já estava ruim.",
          },
        },
      ],
    },
    {
      id: "regra-dentro-da-regra",
      title: "Regra dentro da regra",
      covers: ["fe-css-moderno--aninhamento", "fe-css-moderno--escopo"],
      blocks: [
        {
          k: "texto",
          text: "O CSS agora aceita uma regra dentro da outra, sem pré-processador. O que está dentro vale para o que está dentro: `.faixa { .titulo { … } }` é o mesmo que `.faixa .titulo`. Para falar do próprio elemento, use `&`, colado no que vem depois. `&:hover` é a faixa com o mouse em cima. `& :hover`, com um espaço, é qualquer coisa dentro da faixa com o mouse em cima.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "espaco-que-muda-tudo",
            kind: "achar-linha",
            level: "aquecimento",
            title: "O espaço que muda tudo",
            prompt:
              'A lista de episódios usa `<li class="faixa ativa">` com um `<span class="titulo">` dentro. A faixa inteira devia clarear com o mouse em cima, e a faixa ativa devia ganhar uma borda. Nada disso acontece direito. Marque os dois seletores errados.',
            lang: "css",
            code: `.faixa {
  padding: 0.75rem;
  .titulo {
    font-weight: 700;
  }
  & :hover {
    background: #f7fee7;
  }
  & .ativa {
    border-inline-start: 4px solid;
  }
  &:focus-within {
    outline: 2px solid;
  }
}`,
            lines: [6, 9],
            hints: [
              "Em cada `&`, leia o espaço como a palavra dentro.",
              "`ativa` é uma classe da própria faixa, não de algo que está nela.",
            ],
            explain:
              "Com o espaço, só o pedaço sob o mouse clareava, e a borda procurava um `.ativa` que não existe lá dentro. `&:hover` e `&.ativa` falam da faixa. Já `.titulo` está certo sem `&`, porque ali a intenção é mesmo o que está dentro.",
          },
        },
        {
          k: "texto",
          text: "A especificidade segue a lógica de `:is()`: numa lista como `.faixa, #destaque { a { … } }`, os dois ramos pesam como o ID. E cada nível amarra o CSS ao desenho do HTML. Dois níveis costumam bastar. No terceiro, uma classe nova sai mais barato. Ah, e juntar pedaços de nome, como o `&__titulo` do Sass, não existe aqui.",
        },
        {
          k: "texto",
          text: "Às vezes o problema é outro: a regra desce demais. Você estiliza os links do cartão do episódio e, sem querer, pega os links da transcrição que alguém pôs dentro dele. `@scope` recebe onde começar e onde parar.",
        },
        {
          k: "codigo",
          lang: "css",
          code: "@scope (.episodio) to (.transcricao) {\n  a {\n    color: #3f6212;\n    text-decoration: none;\n  }\n}",
          notes: [
            {
              from: 1,
              text: "Vale do `.episodio` para dentro, até encontrar `.transcricao`. Os links de lá ficam intactos.",
            },
            {
              from: 2,
              text: "Um `a` com o peso de um `a`. O escopo não soma especificidade, e no empate vence a raiz mais próxima do elemento.",
            },
          ],
        },
        {
          k: "texto",
          text: "Camada e escopo resolvem coisas diferentes. Camada ordena blocos inteiros: biblioteca abaixo, seu código acima. Escopo limita o alcance de um componente. Em projeto pequeno, uma classe por elemento continua sendo o jeito mais simples, e não precisa de nenhum dos dois.",
        },
      ],
    },
    {
      id: "valores-vivos",
      title: "Valores que continuam vivos",
      covers: [
        "fe-css-moderno--propriedades-personalizadas",
        "fe-css-moderno--property",
        "fe-css-moderno--propriedades-logicas",
      ],
      blocks: [
        {
          k: "texto",
          text: "`--destaque: #3f6212` cria uma propriedade sua, e `var(--destaque)` lê o valor. Parece a variável de um pré-processador, com uma diferença que muda tudo: ela existe no navegador enquanto a página roda. Herda de pai para filho, e quem a redefine num pedaço da página muda tudo o que está ali dentro, sem repetir nenhuma regra.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "Uma definição, dois resultados",
          code: ":root {\n  --destaque: #3f6212;\n}\n.arquivo {\n  --destaque: #57534e;\n}\n.tocar {\n  background: var(--destaque, black);\n}",
          notes: [
            { from: 5, text: "Dentro de `.arquivo`, tudo o que lê `--destaque` fica cinza." },
            {
              from: 8,
              text: "`black` é a reserva, usada quando a propriedade não foi definida em lugar nenhum acima.",
            },
          ],
        },
        {
          k: "pense",
          question:
            "Você define `--quebra: 48rem` no `:root` e escreve `@media (width >= var(--quebra))`. Nada acontece. O que falta nessa conta?",
          answer:
            "Um elemento. A propriedade personalizada vive nos elementos: cada um tem o seu valor, herdado do pai. A condição da media query é avaliada fora de todos eles, então não há de quem ler. Escreva o número na consulta. O que você pode fazer é mudar propriedades dentro do bloco `@media`.",
        },
        {
          k: "texto",
          text: "Para o navegador, porém, `--tocado: 25%` é só um texto. Ele não sabe que é uma porcentagem e, sem saber, não consegue passar por 26 e 27 no caminho até 100. `@property` conta o tipo: `syntax` diz o que é, `inherits` diz se passa aos filhos e `initial-value` dá o valor de partida. Com tipo, dá para animar até a fatia de um degradê.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "anel-que-enche",
            kind: "web",
            level: "pratica",
            title: "O anel que enche",
            prompt:
              "Marque a caixa na prévia: o anel pula de 25% para 100%, embora a folha já peça uma transição de 1 segundo em `--tocado`. Declare a propriedade com `@property`, do tipo porcentagem, para ela deslizar. É só o que falta na folha.",
            editable: ["css"],
            starter: { html: ANEL_HTML, css: ANEL_CSS, js: "" },
            solution: {
              html: ANEL_HTML,
              css: `@property --tocado {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 0%;
}
${ANEL_CSS}`,
              js: "",
            },
            tests: [
              {
                name: "o anel começa em 25%",
                check: "return parseFloat(css('.anel', '--tocado')) === 25",
              },
              {
                name: "no meio da transição, o valor está no meio do caminho",
                hint: "O navegador só interpola se souber o tipo. O `syntax` vai entre aspas, com o nome entre os sinais de menor e maior.",
                check:
                  "await click('input'); const a = $('.anel').getAnimations().find((x) => x.transitionProperty === '--tocado'); if (!a) return false; a.pause(); a.currentTime = 400; const v = parseFloat(css('.anel', '--tocado')); return v > 30 && v < 99",
              },
              {
                name: "no fim, o anel está cheio",
                check:
                  "await click('input'); for (const a of $('.anel').getAnimations()) a.finish(); return parseFloat(css('.anel', '--tocado')) === 100",
              },
            ],
            hints: [
              "Falta um bloco `@property --tocado { … }` com três linhas dentro.",
              "As três são `syntax`, `inherits` e `initial-value`. Sem `syntax` ou `inherits`, o bloco inteiro é ignorado.",
              '`syntax: "<percentage>"; inherits: false; initial-value: 0%;`',
            ],
            explain:
              "Antes, o navegador tinha dois textos e nenhum caminho entre eles. Com o tipo, tem dois números. Se um navegador antigo ignorar o `@property`, o anel volta a pular, e a informação continua certa: é o tipo de perda que dá para aceitar.",
          },
        },
        {
          k: "texto",
          text: "Repare no `border-inline-start` de dois exercícios atrás. Propriedades lógicas falam do sentido do texto, e não de esquerda e direita: `margin-inline` são os dois lados da linha, `padding-block` é em cima e embaixo, `inset-inline-start` é onde a linha começa. Em português dá no mesmo. Se a rádio publicar em árabe, a borda da faixa ativa troca de lado sozinha.",
        },
      ],
    },
    {
      id: "o-pai-que-olha-para-dentro",
      title: "O pai que olha para dentro",
      covers: ["fe-css-moderno--has", "fe-css-moderno--menos-javascript"],
      blocks: [
        {
          k: "texto",
          text: "O anel usou, sem alarde, o recurso que mais tira JavaScript de uma página. `.episodio:has(:checked)` lê-se: o episódio que tem algo marcado dentro. Durante anos, um seletor só andava para baixo, e mudar o pai por causa do filho exigia um script que pusesse uma classe. Agora o próprio documento diz em que estado está.",
        },
        {
          k: "lista",
          items: [
            "`.campo:has(:user-invalid)`: o campo cuja resposta tem erro, depois que a pessoa passou por ele.",
            "`figure:has(figcaption)`: só as figuras com legenda.",
            "`h2:has(+ p)`: o título seguido direto de um parágrafo. O `+` olha para o vizinho.",
            "`form:not(:has(:user-invalid))`: o formulário sem nenhum erro à vista.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "estado-no-documento",
            kind: "quiz",
            level: "pratica",
            title: "Classe ou `:has()`?",
            prompt:
              "Quatro pedidos para o site da rádio. Marque os que `:has()` resolve sozinho, sem nenhum script.",
            options: [
              {
                text: "Destacar o cartão do episódio que tem a caixa `Já ouvi` marcada",
                correct: true,
                feedback:
                  "O estado mora na caixa, que está no documento. O seletor acompanha cada clique.",
              },
              {
                text: "Mostrar um texto de ajuda enquanto a lista de favoritos não tem nenhum item",
                correct: true,
                feedback:
                  "`.favoritos:not(:has(li))` descreve a lista vazia e deixa de valer quando chega o primeiro item.",
              },
              {
                text: "Avisar que o servidor recusou o comentário",
                correct: false,
                feedback:
                  "A resposta veio pela rede, e o CSS não enxerga a rede. Algum código precisa escrever isso na página.",
              },
              {
                text: "Marcar o episódio que a pessoa já ouviu em outro aparelho",
                correct: false,
                feedback:
                  "Essa informação está no servidor. Depois que o script a trouxer para o documento, aí sim o `:has()` serve.",
              },
            ],
            hints: [
              "Para cada pedido, pergunte onde está a informação: já no HTML da página ou fora dela?",
            ],
            explain:
              "`:has()` lê o documento, e só ele. Quando o estado já está lá, o navegador mantém tudo em dia e não há classe para esquecer de tirar. Quando vem de fora, a classe ou o atributo posto por um script continua sendo o caminho.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-temas",
            kind: "web",
            level: "pratica",
            title: "Três temas, zero JavaScript",
            prompt:
              "A página já define quatro propriedades de cor no `:root`, mas ninguém as lê: as cores continuam escritas à mão, e a biblioteca pinta o botão de azul. Faça a escolha do tema trocar a página inteira:\n- o fundo da página segue `--fundo`, o cartão segue `--cartao`, o texto segue `--texto`, e o botão e o centro do disco seguem `--destaque`\n- `Noite` tem fundo escuro, em que letra branca teria contraste de 7 ou mais\n- `Feira` tem um fundo diferente dos outros dois, e as outras cores são escolha sua\n- nos três temas, todo texto tem contraste de pelo menos 4,5\n- o disco gira só enquanto `Tocar` está marcado\n- nada de `!important`",
            editable: ["css"],
            starter: {
              html: TEMAS_HTML,
              css: `/* ---- biblioteca ---- */\n${LIB_FINAL}\n/* ---- rádio ---- */\n${RADIO_FINAL}\n/* Os temas e o disco girando entram aqui. */\n`,
              js: "",
            },
            solution: {
              html: TEMAS_HTML,
              css: `/* ---- biblioteca ---- */
@layer biblioteca {
${LIB_FINAL}}

/* ---- rádio ---- */
${RADIO_PRONTA}
:root:has(#noite:checked) {
  --fundo: #1e1b2e;
  --cartao: #2d2845;
  --texto: #f5f3ff;
  --destaque: #f0abfc;
}
:root:has(#feira:checked) {
  --fundo: #fde047;
  --cartao: #fffbeb;
  --texto: #450a0a;
  --destaque: #b91c1c;
}
.programa:has(#tocar:checked) .disco {
  animation-play-state: running;
}
`,
              js: "",
            },
            tests: [
              {
                name: "nos três temas, cada parte segue a propriedade dela",
                hint: "O teste muda uma propriedade por vez e olha a parte. Se ela não reage, a cor ainda está escrita à mão, ou a biblioteca está vencendo.",
                check: `${TEMA}for (const id of ['quintal', 'noite', 'feira']) { await tema(id); for (const prop of ['--fundo', '--cartao', '--texto', '--destaque']) { const antes = partes(prop); for (const s of ACIMA) $(s).style.setProperty(prop, 'rgb(1, 2, 3)', 'important'); await settle(); const depois = partes(prop); for (const s of ACIMA) $(s).style.removeProperty(prop); await settle(); if (depois.some((cor, i) => cor === antes[i])) return false; } } return true`,
              },
              {
                name: "os três temas têm fundos diferentes, e voltar para `Quintal` devolve as cores dele",
                hint: "Redefina as propriedades só enquanto a opção está marcada.",
                check: `${TEMA}const cores = async (id) => { await tema(id); return ['--fundo', '--cartao', '--texto', '--destaque'].map((p) => partes(p).join()); }; const q = await cores('quintal'); const n = await cores('noite'); const f = await cores('feira'); return new Set([q[0], n[0], f[0]]).size === 3 && (await cores('quintal')).join() === q.join()`,
              },
              {
                name: "nos três temas, todo texto tem contraste de 4,5 ou mais",
                hint: "O texto do botão também precisa vir do tema. Em `Noite`, letra branca num destaque claro some.",
                check: `${TEMA}for (const id of ['quintal', 'noite', 'feira']) { await tema(id); for (const e of ['h1', '.programa p', '.tocar', 'legend', '.temas label']) if (contrast(e) < 4.5) return false; } return true`,
              },
              {
                name: "o fundo de `Noite` é escuro",
                hint: "Escuro aqui quer dizer que letra branca teria contraste de 7 ou mais.",
                check: `${TEMA}await tema('noite'); const giz = document.createElement('span'); giz.style.color = 'white'; $('.ui').append(giz); return contrast(giz) >= 7`,
              },
              {
                name: "o disco gira só enquanto `Tocar` está marcado",
                hint: "A animação já existe e está pausada. Quem tem a caixa marcada dentro é o `.programa`.",
                check:
                  "const troca = (rs) => { for (const r of rs) { if (r.media?.mediaText.includes('prefers-reduced-motion')) r.media.mediaText = /no-preference/.test(r.media.mediaText) ? 'all' : 'not all'; if (r.cssRules) troca(r.cssRules); } }; for (const s of document.styleSheets) troca(s.cssRules); const gira = () => $('.disco').getAnimations().some((a) => a.playState === 'running'); const antes = gira(); await click('#tocar'); const durante = gira(); await click('#tocar'); return !antes && durante && !gira()",
              },
              {
                name: "sem `!important`",
                check:
                  "return ![...document.styleSheets].flatMap((s) => [...s.cssRules]).some((r) => r.cssText.includes('!important'))",
              },
            ],
            hints: [
              "Quatro passos: biblioteca numa camada, cores trocadas por `var()`, um bloco por tema, uma regra para o disco.",
              "O tema se escolhe na raiz: `:root:has(#noite:checked) { --fundo: …; }`. Lá dentro só há propriedades, nenhuma regra repetida.",
              "O disco: `.programa:has(#tocar:checked) .disco { animation-play-state: running; }`",
            ],
            explain:
              "Cada tema tem quatro linhas, e nenhuma delas sabe que existe botão ou disco. O estado mora nos controles, o `:has()` leva o estado até a raiz e a herança distribui as cores. Num produto você ainda guardaria a escolha entre visitas, e isso pede script. Mas, se o script falhar, a troca continua funcionando.",
          },
        },
        {
          k: "tabela",
          caption: "Outras tarefas que saíram do JavaScript",
          head: ["Tarefa", "Recurso", "O que se perde onde ele falta"],
          rows: [
            [
              "Prender uma caixa flutuante ao botão que a abriu",
              "`anchor-name` e `position-area`",
              "a posição; a caixa ainda abre",
            ],
            [
              "Animar a entrada de algo que acabou de aparecer",
              "`@starting-style`",
              "só a animação",
            ],
            [
              "Campo de texto que cresce com o que se escreve",
              "`field-sizing: content`",
              "o campo fica fixo, com rolagem",
            ],
            [
              "Mudar o filho conforme um valor do contêiner",
              "`@container style(--tema: noite)`",
              "o ajuste dentro da consulta",
            ],
          ],
        },
        {
          k: "texto",
          text: "Os quatro estavam como recém-disponíveis no Baseline em dezembro de 2026, quando esta aula foi conferida. Camadas, aninhamento e `:has()` já apareciam como amplamente disponíveis, e `@scope` e `@property`, como recém-disponíveis. O selo muda, então olhe a página do recurso na MDN no dia em que for usar.",
        },
      ],
    },
    {
      id: "usar-ou-esperar",
      title: "Usar hoje ou esperar?",
      covers: ["fe-css-moderno--melhoria-progressiva"],
      blocks: [
        {
          k: "texto",
          text: "O selo responde metade da pergunta. A outra metade é sua: o que a pessoa perde se o navegador dela não conhecer isto? Se perde um detalhe, use já. Se perde a tarefa, espere ou construa outro caminho. O CSS ajuda, porque ignora a declaração que não entende e segue adiante. Escreva a versão que funciona primeiro e a melhor depois.",
        },
        {
          k: "codigo",
          lang: "css",
          title: "A base primeiro, o extra dentro da pergunta",
          code: ".velocidades {\n  position: fixed;\n  inset: auto 1rem 1rem auto;\n}\n@supports (position-area: bottom) {\n  .velocidades {\n    position: absolute;\n    position-anchor: --botao;\n    position-area: bottom;\n    inset: auto;\n  }\n}",
          notes: [
            {
              from: 1,
              to: 4,
              text: "Todo mundo recebe o menu de velocidade no canto da tela. Não é o ideal, e funciona.",
            },
            {
              from: 5,
              text: "Só entra aqui quem sabe posicionar por âncora. A condição é uma declaração inteira, com propriedade e valor.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Seletor desconhecido derruba a lista",
          text: "Com propriedade, o navegador pula só a linha. Com seletor, pula a regra: em `.ativa, .faixa:has(:checked) { … }`, quem não conhece `:has()` descarta também a parte do `.ativa`. Separe em duas regras quando a primeira for a sua reserva. Para testar seletor, existe `@supports selector(:has(a))`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-se-perde",
            kind: "associar",
            level: "pratica",
            title: "O que se perde sem isso?",
            prompt:
              "Quatro recursos em telas reais da rádio. Ligue cada caso à decisão que ele pede.",
            pairs: [
              {
                left: "`field-sizing` no campo de comentário: sem ele, o campo ganha rolagem",
                right: "Usar já, numa linha solta, sem `@supports`",
              },
              {
                left: "Âncora no menu com o único botão de sair da conta: sem ela, o menu abre fora da tela",
                right: "Usar com `@supports` e uma posição de reserva que funcione",
              },
              {
                left: "Um seletor que só um navegador entende, para mostrar o campo do cartão na doação",
                right: "Não usar: ali a falta impede a tarefa",
              },
              {
                left: "`@layer` no projeto novo: está amplamente disponível",
                right: "Usar como base da folha, sem reserva",
              },
            ],
            hints: [
              "Leia o que acontece com quem não tem o recurso. É incômodo ou é porta fechada?",
              "Só um caso já está pronto para ser o alicerce do projeto.",
            ],
            explain:
              "O mesmo recurso muda de resposta conforme o lugar: âncora num balão de dica seria um `usar já`. Por isso a decisão se toma por tela, com a pergunta da perda, e o Baseline entra como dado. Anote a data em que conferiu, porque daqui a um ano a resposta pode ser outra.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "nota-de-decisao",
    kind: "texto",
    level: "desafio",
    title: "Três novidades, uma nota",
    prompt:
      "A Rádio Quintal quer três novidades, e a Nina testou cada uma num navegador que não as conhece:\n- `Balão`: a explicação da palavra `vinheta`, presa a ela com `position-area`. Sem o recurso, abre inteira no canto da tela.\n- `Menu`: o menu de velocidade, preso ao botão com `position-area`. Sem o recurso, abre em cima do botão de pausar.\n- `Doar`: o botão que surge com a rolagem, por `animation-timeline`. Sem o recurso, fica invisível.\n\nEscreva a nota de decisão, com três linhas para cada uma e o fecho:\n- depois do nome, `USAR` se a falta tira um detalhe, `RESERVA` ou `ESPERAR` se ela impede a tarefa\n- em `Perde:`, o que essa pessoa deixa de ver ou de fazer\n- em `Recebe:`, o que você entrega a ela no lugar\n- em `Selos:`, o selo que a MDN mostra hoje para `position-area` e `animation-timeline`\n- em `Conferido em:` e `Rever em:`, as duas datas",
    starter: `Balão:
Perde:
Recebe:

Menu:
Perde:
Recebe:

Doar:
Perde:
Recebe:

Selos:
Conferido em:
Rever em:
`,
    rules: [
      {
        name: "a decisão do balão combina com o que se perde nele",
        must: ["^\\W*bal[ãa]o\\W+usar(?![\\p{L}\\d])"],
        fix: "Escreva `Balão: USAR`. Sem o recurso ele abre no canto, inteiro: perde-se a posição, e não a explicação.",
      },
      {
        name: "a decisão do menu combina com o que se perde nele",
        must: ["^\\W*menu\\W+(?:usar com )?(?:reserva|esperar)(?![\\p{L}\\d])"],
        fix: "Depois de `Menu:`, escreva `RESERVA` ou `ESPERAR`. Um menu em cima do botão de pausar impede a pessoa de pausar.",
      },
      {
        name: "a decisão do botão de doar combina com o que se perde nele",
        must: ["^\\W*doar\\W+(?:usar com )?(?:reserva|esperar)(?![\\p{L}\\d])"],
        fix: "Depois de `Doar:`, escreva `RESERVA` ou `ESPERAR`. Um botão invisível é uma doação que não acontece.",
      },
      {
        name: "cada `Perde:` diz o que falta naquele caso",
        must: [
          NOTA(
            "bal[ãa]o",
            `perde${AQUI}[^\\n]*(?:lugar|posi[çc]|canto|pert|long|lado|encost|(?:n|à |com )a? ?palavra|pres[ao]|junt|detalhe|alinh|pr[óo]xim|v[íi]nculo|liga[çc]|solt|distan|afast|visual|est[ée]tic|enfeite)`,
          ),
          NOTA("menu", `perde${AQUI}[^\\n]*(?:paus|parar|interromp|bot[ãa]o|cobr|tap|em cima)`),
          NOTA("doar", `perde${AQUI}[^\\n]*(?:doa|bot[ãa]o|contribu|colabor|apoi|ajud)`),
        ],
        fix: "Fale da tela, e não do recurso. No balão, a posição ao lado da palavra. No menu, o botão de pausar coberto. Em `Doar`, o botão que a pessoa não vê.",
      },
      {
        name: "cada `Recebe:` descreve o que a pessoa encontra",
        must: [
          NOTA("bal[ãa]o", `recebe${AQUI}(?!nada\\W*$)\\S[^\\n]{14,}`),
          NOTA("menu", `recebe${AQUI}(?!nada\\W*$)\\S[^\\n]{14,}`),
          NOTA("doar", `recebe${AQUI}(?!nada\\W*$)\\S[^\\n]{14,}`),
        ],
        fix: "Em cada `Recebe:`, escreva uma frase com o que aparece na tela de quem não tem o recurso. `ESPERAR` também entrega algo: o que existe hoje.",
      },
      {
        name: "os dois recursos têm o selo do dia",
        must: [
          `selos(?:[\\s\\S]*\\n)?(?=[^\\n]*position-area)(?=[^\\n]*${SELO})`,
          `selos(?:[\\s\\S]*\\n)?(?=[^\\n]*animation-timeline)(?=[^\\n]*${SELO})`,
        ],
        fix: "Na linha `Selos:`, cite `position-area` e `animation-timeline` com o selo de cada um: ampla, recém-disponível ou limitada.",
      },
      {
        name: "a nota diz quando foi conferida e quando será revista",
        must: [`^\\W*conferido em${AQUI}[^\\n]*${QUANDO}`, `^\\W*rever em${AQUI}[^\\n]*${QUANDO}`],
        fix: "Preencha `Conferido em:` com a data de hoje e `Rever em:` com uma data ou um prazo, como `seis meses`.",
      },
    ],
    model: `Balão: USAR
Perde: só a posição ao lado da palavra. A explicação abre no canto da tela.
Recebe: o texto inteiro da vinheta, com o botão de fechar.

Menu: RESERVA
Perde: o botão de pausar, que fica coberto pelo menu.
Recebe: o menu preso embaixo da tela com position: fixed, longe dos controles. A âncora entra dentro de @supports.

Doar: RESERVA
Perde: a doação, porque o botão nunca aparece.
Recebe: o botão visível desde o começo, sem animação. O opacity: 0 passa para dentro do @supports, junto com a animação.

Selos: position-area e animation-timeline, os dois recém-disponíveis.
Conferido em: 26/12/2026
Rever em: junho de 2027, ou antes se a rádio trocar o player.
`,
    hints: [
      "Nos três casos, faça a mesma pergunta: essa pessoa ainda consegue ler, pausar e doar?",
      "O balão e o menu usam o mesmo recurso e pedem respostas diferentes. Só um deles atrapalha outra coisa na tela.",
      "Para `Recebe:`, pense no que você escreveria fora do `@supports`: um menu fixo embaixo, um botão que já nasce visível.",
    ],
    explain:
      "O balão e o menu dependem do mesmo recurso, com o mesmo selo, e receberam decisões diferentes. É essa a parte que nenhuma tabela de compatibilidade responde. O caso do botão é o mais traiçoeiro: basta deixar o `opacity: 0` fora do `@supports` para esconder a doação de quem usa um navegador antigo, e no seu computador tudo parece certo.",
  },
  recap: [
    "Entre camadas, vence a última declarada, sem olhar especificidade. Fora de camada vence todas.",
    "Biblioteca vai para a camada mais fraca, e uma classe sua basta para mudá-la.",
    "`&:hover` é o próprio elemento. `& :hover` é o que está dentro dele.",
    "Propriedade personalizada herda e muda por pedaço da página. Com `@property`, ela tem tipo e pode ser animada.",
    "`:has()` lê o que já está no documento. O que vem da rede ainda pede script.",
    "Antes de usar novidade, pergunte o que se perde sem ela e confira o Baseline no dia.",
  ],
};
