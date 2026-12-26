import type { Lesson } from "@/domain/lesson";

const MATERIA_HTML = `<article class="materia">
  <h1>A última tipografia da rua</h1>
  <p>Seu Anselmo ainda monta convites letra por letra, com os mesmos tipos de chumbo que o avô comprou de uma gráfica falida. São <span class="destaque">14 gavetas</span>, e ele acha qualquer letra de olhos fechados.</p>
  <p>A oficina abre ao público no <span class="destaque">primeiro sábado do mês</span>. Quem chega cedo imprime o próprio nome e leva o papel ainda úmido para casa. <a class="destaque" href="#visita">Marque a visita</a>.</p>
</article>
`;
const MATERIA_CSS = `body {
  margin: 24px;
  font-family: Georgia, serif;
  color: #1c1917;
  background: #ffffff;
}
h1 {
  font-size: 24px;
  font-weight: 500;
}
p {
  font-size: 14px;
  font-weight: 300;
  line-height: 1.2;
}
.destaque {
  font-weight: bold;
}
`;

const SARAU_HTML = `<main>
  <h1>Sarau na praça</h1>
  <p class="quando">Sexta, 20h</p>
  <p class="nota">Traga um poema, seu ou emprestado. Se chover, vamos para a biblioteca.</p>
</main>
`;
const SARAU_CSS = `body {
  margin: 0;
  font-family: sans-serif;
  color: #1c1917;
  background: #ffffff;
}
main {
  padding: 24px;
}
h1 {
  margin: 0;
  font-size: 24px;
}
.quando,
.nota {
  font-size: 16px;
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

/** Conta quantos caracteres cabem na primeira linha do primeiro texto do elemento. */
const PRIMEIRA_LINHA =
  "const linha = (sel) => { const n = $(sel).firstChild; const r = document.createRange(); const pos = (i) => { r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); }; const y = pos(0).top; let i = 1; while (i < n.length && !(pos(i).width > 0 && pos(i).top > y + 4)) i++; return i; };";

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
          k: "texto",
          text: "Uma medida não sai pronta do DevTools: quantos caracteres cabem por linha. Conte uma linha, com os espaços. Em CSS, `max-width: 62ch` chega perto de limitar a isso, porque `ch` é a largura do algarismo zero na fonte em uso. Como a maioria das letras é mais estreita que o zero, costumam caber alguns caracteres a mais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "da-ficha-para-a-tela",
            title: "Da ficha para a tela",
            level: "pratica",
            prompt:
              "Faça o caminho de volta: recebeu a ficha, monte a página só com CSS. Corpo de 19 px com entrelinha 1,6. Entre 45 e 75 caracteres por linha em tela larga. Título com pelo menos 2,5 vezes o corpo. Dois pesos na página inteira, 400 e 700. Uma cor de destaque nos três `.destaque`, diferente da cor do texto e com contraste de 4,5 ou mais.",
            editable: ["css"],
            starter: { html: MATERIA_HTML, css: MATERIA_CSS, js: "" },
            solution: {
              html: MATERIA_HTML,
              css: `body {
  margin: 24px;
  font-family: Georgia, serif;
  color: #1c1917;
  background: #ffffff;
}
h1 {
  max-width: 14ch;
  margin: 0 0 24px;
  font-size: 52px;
  font-weight: 700;
  line-height: 1.05;
}
p {
  max-width: 60ch;
  font-size: 19px;
  font-weight: 400;
  line-height: 1.6;
}
.destaque {
  color: #b3261e;
}
`,
              js: "",
            },
            tests: [
              {
                name: "corpo de 19 px com entrelinha 1,6",
                hint: "As duas medidas ficam na regra do `p`. 1,6 vezes 19 dá 30,4 pixels.",
                check:
                  "return $$('p').every((e) => Math.abs(parseFloat(css(e, 'font-size')) - 19) < 0.3 && Math.abs(parseFloat(css(e, 'line-height')) - 30.4) < 0.6)",
              },
              {
                name: "em tela larga, a primeira linha tem de 45 a 75 caracteres",
                hint: "Sem limite de largura, a linha vai até o fim da tela. `max-width` em `ch` resolve.",
                check: `${PRIMEIRA_LINHA} await width(1200); const n = linha('p'); return n >= 45 && n <= 75`,
              },
              {
                name: "o título tem pelo menos 2,5 vezes o corpo",
                hint: "2,5 vezes 19 dá 47,5 pixels.",
                check:
                  "return parseFloat(css('h1', 'font-size')) >= 2.5 * parseFloat(css('p', 'font-size'))",
              },
              {
                name: "só existem os pesos 400 e 700",
                hint: "Confira o `font-weight` de três regras: `h1`, `p` e `.destaque`.",
                check:
                  "return [...new Set($$('h1, p, .destaque').map((e) => css(e, 'font-weight')))].sort().join() === '400,700'",
              },
              {
                name: "os três destaques têm a mesma cor, legível e diferente do texto",
                hint: "O link já nasce com a cor do navegador. Uma regra só, em `.destaque`, pega os três.",
                check:
                  "const c = new Set($$('.destaque').map((e) => css(e, 'color'))); return c.size === 1 && !c.has(css('p', 'color')) && $$('.destaque').every((e) => contrast(e) >= 4.5)",
              },
              {
                name: "em 320 pixels nada vaza para o lado",
                check:
                  "await width(320); return document.documentElement.scrollWidth <= innerWidth",
              },
            ],
            hints: [
              "Cada linha da ficha é uma propriedade: `font-size`, `line-height`, `max-width`, `font-weight` e `color`.",
              "Os pesos de partida são 500, 300 e `bold`. Deixe 700 no título e 400 no parágrafo.",
              "No `p`: `font-size: 19px`, `line-height: 1.6` e `max-width: 60ch`. Em `.destaque`, uma cor escura, como `#b3261e`.",
            ],
            explain:
              "Cinco medidas bastaram para a página mudar de voz, e nenhuma delas veio da palavra elegante. Compare com pedir a uma IA que deixe mais elegante: ela escolheria os números por você, e na próxima página escolheria outros.",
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
              "Outra peça do estacionamento: nos pilares, cada andar tem uma cor chapada do chão ao teto e só duas letras enormes, como B2. Nenhuma outra placa por perto. Alguém anotou que é um sinal bonito e limpo. Escreva a cadeia de uma decisão dessa peça, uma linha para cada parte: `Decisão:`, `Efeito:`, `Custo:` e `Falha quando:`.",
            starter: "É um sinal bonito e limpo.",
            rules: [
              {
                name: "Começa por uma decisão que dá para ver",
                must: ["decis[ãa]o:.{12,}"],
                fix: "O que alguém escolheu ali? Cor, tamanho, quantidade, posição.",
              },
              {
                name: "Diz o efeito em quem está no estacionamento",
                must: ["efeito:.{12,}"],
                fix: "O que a pessoa consegue fazer por causa dessa escolha?",
              },
              {
                name: "Diz o custo",
                must: ["custo:.{12,}"],
                fix: "O que essa escolha tirou? Espaço, informação, orçamento, precisão.",
              },
              {
                name: "Imagina uma situação de falha",
                must: ["falha[^:\\n]*:.{12,}"],
                fix: "Pense em quem não vê a cor, em quem chega à noite, em um prédio diferente.",
              },
              {
                name: "Não usa adjetivo de gosto",
                mustNot: [
                  "(?<![a-zà-ú])(bonit|elegant|modern|minimalist|(limp[oa]|fei[oa]|lind[oa]|legal)s?(?![a-zà-ú]))",
                ],
                fix: "Troque o adjetivo pela decisão que causou essa impressão.",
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
              "Mude só o CSS. O título ocupa numa linha só pelo menos 75% da largura da tela, tanto em 360 quanto em 1000 pixels, sem vazar. `.quando` é o segundo maior texto, com pelo menos metade do tamanho do título. A `.nota` continua pequena, até 20 pixels. A página inteira ganha uma cor de fundo forte, que não seja branco, com contraste de 4,5 ou mais em todos os textos.",
            editable: ["css"],
            starter: { html: SARAU_HTML, css: SARAU_CSS, js: "" },
            solution: {
              html: SARAU_HTML,
              css: `body {
  margin: 0;
  font-family: sans-serif;
  color: #1c1917;
  background: #facc15;
}
main {
  padding: 4vw;
}
h1 {
  margin: 0;
  font-size: 12vw;
  line-height: 1;
  white-space: nowrap;
}
.quando {
  margin: 0 0 8vw;
  font-size: 9vw;
}
.nota {
  max-width: 34ch;
  font-size: 18px;
}
`,
              js: "",
            },
            tests: [
              {
                name: "em 1000 pixels, o título ocupa 75% da largura em uma linha",
                hint: "Aumente o `font-size` em `vw` aos poucos e veja até onde ele vai.",
                check:
                  "await width(1000); const r = document.createRange(); r.selectNodeContents($('h1')); const b = r.getBoundingClientRect(); const t = parseFloat(css('h1', 'font-size')); return b.width >= 0.75 * innerWidth && b.right <= innerWidth && b.height < 2 * t",
              },
              {
                name: "em 360 pixels também, sem vazar",
                hint: "Um tamanho em pixels só acerta em uma largura. Em `vw`, ele acompanha as duas.",
                check:
                  "await width(360); const r = document.createRange(); r.selectNodeContents($('h1')); const b = r.getBoundingClientRect(); const t = parseFloat(css('h1', 'font-size')); return b.width >= 0.75 * innerWidth && b.right <= innerWidth && b.height < 2 * t && document.documentElement.scrollWidth <= innerWidth",
              },
              {
                name: "a data é o segundo maior texto e a nota continua pequena",
                hint: "`.quando` tem entre metade e o tamanho inteiro do título. `.nota` fica em 20 pixels ou menos.",
                check:
                  "const t = (s) => parseFloat(css(s, 'font-size')); const ok = () => t('.quando') >= 0.5 * t('h1') && t('.quando') < t('h1') && t('.nota') <= 20 && t('.nota') >= 14 && t('.nota') < t('.quando'); await width(1000); const a = ok(); await width(360); return a && ok()",
              },
              {
                name: "o fundo tem cor e todos os textos são legíveis",
                hint: "Ponha a cor no `body` e confira se a cor da letra ainda se destaca.",
                check:
                  "const branco = ['rgb(255, 255, 255)', 'rgba(0, 0, 0, 0)']; const fundo = ['html', 'body'].map((s) => css(s, 'background-color')).some((c) => !branco.includes(c)); return fundo && $$('h1, .quando, .nota').every((e) => contrast(e) >= 4.5)",
              },
            ],
            hints: [
              "Três regras fazem quase tudo: `background` no `body`, `font-size` no `h1` e no `.quando`.",
              "O título tem 14 caracteres. Experimente valores entre 10vw e 13vw.",
              "`h1 { font-size: 12vw; }`, `.quando { font-size: 9vw; }` e um fundo amarelo `#facc15` com a letra escura que já existe.",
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
          text: "E onde termina a influência e começa a cópia? A lei brasileira de direitos autorais, a Lei 9.610 de 1998, dá uma pista: ideias, sistemas e métodos ficam fora da proteção dela, e a obra pronta fica dentro. O número manda e o texto cabe na margem é um método. A paleta, a ilustração, a foto e o arranjo reconhecível pertencem à peça. Foto, fonte e ícone têm cada um a própria licença, e estar fácil de baixar não é licença.",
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
                text: "Fundo vermelho e um olho recortado, mas o olho é desenhado por mim.",
                correct: false,
                feedback:
                  "Refazer à mão não muda o que se reconhece: a cor, o objeto e o arranjo são os do cartaz.",
              },
              {
                text: "Um objeto só, enorme, e tudo o mais na margem. O objeto passa a ser uma tira de negativos, com a cor da própria oficina.",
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
      "A IA entregou a página da biblioteca com todos os cacoetes. Refaça só com CSS, usando uma regra de cada fonte. Do cartaz: o `.numero` é a imagem da página, com letra pelo menos 5 vezes maior que a da `.nota`. Da tabela de trem: as horas, nos `td`, alinhadas pela direita, com algarismos da mesma largura (`font-variant-numeric: tabular-nums`). Do jornal: a `.nota` em coluna estreita, de 28 a 48 caracteres por linha em tela larga, com entrelinha de 1,4 ou mais e alinhada à esquerda. Nada de degradê nem sombra. Tudo legível, com contraste de 4,5, e cabendo em 320 pixels.",
    editable: ["css"],
    starter: {
      html: BIBLIOTECA_HTML,
      css: `body {
  margin: 0;
  padding: 16px;
  font-family: sans-serif;
  text-align: center;
  color: #ffffff;
  background: linear-gradient(135deg, #a855f7, #ec4899);
}
.hoje,
.horario,
.nota {
  max-width: 640px;
  margin: 16px auto;
  padding: 24px;
  border-radius: 24px;
  background: #ffffff33;
  box-shadow: 0 8px 32px #00000033;
}
.numero {
  font-size: 20px;
}
`,
      js: "",
    },
    solution: {
      html: BIBLIOTECA_HTML,
      css: `body {
  margin: 0;
  padding: 24px;
  font-family: Georgia, serif;
  font-size: 18px;
  line-height: 1.5;
  color: #1c1917;
  background: #f5f0e6;
}
h1 {
  margin: 0;
  font-size: 18px;
}

/* do cartaz: um dado manda */
.hoje {
  margin: 0 0 32px;
}
.numero {
  display: block;
  font-size: clamp(140px, 44vw, 300px);
  line-height: 0.9;
  color: #9f1d20;
}

/* da tabela de trem: números em coluna */
.horario {
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
caption {
  padding-bottom: 8px;
  font-weight: bold;
  text-align: left;
}
tr {
  border-top: 1px solid #a8a29e;
}
th {
  padding: 8px 24px 8px 0;
  font-weight: normal;
  text-align: left;
}
td {
  padding: 8px 0 8px 24px;
  text-align: right;
}

/* do jornal: coluna estreita */
.nota {
  max-width: 34ch;
  margin: 32px 0 0;
}
`,
      js: "",
    },
    tests: [
      {
        name: "do cartaz: o número é a maior coisa da página, 5 vezes a nota",
        hint: "Com a nota em 18 pixels, o número precisa de pelo menos 90. Ninguém mais pode passar dele.",
        check:
          "const t = (e) => parseFloat(css(e, 'font-size')); return t('.nota') >= 14 && t('.numero') >= 5 * t('.nota') - 0.5 && $$('h1, .hoje, caption, th, td, .nota').every((e) => t(e) < t('.numero'))",
      },
      {
        name: "da tabela de trem: horas alinhadas pela direita, algarismos de mesma largura",
        hint: "Uma regra para `td` com `text-align` e, na tabela, `font-variant-numeric`.",
        check:
          "return $$('td').every((e) => ['right', 'end'].includes(css(e, 'text-align')) && css(e, 'font-variant-numeric').includes('tabular-nums'))",
      },
      {
        name: "do jornal: a nota tem de 28 a 48 caracteres por linha, à esquerda e com respiro",
        hint: "`max-width` em `ch` na `.nota`. Conte também o `padding`, se ele ainda existir, e o alinhamento que vem do `body`.",
        check: `${PRIMEIRA_LINHA} await width(1200); const n = linha('.nota'); const alto = parseFloat(css('.nota', 'line-height')) / parseFloat(css('.nota', 'font-size')); return n >= 28 && n <= 48 && alto >= 1.39 && ['left', 'start'].includes(css('.nota', 'text-align'))`,
      },
      {
        name: "nenhum degradê e nenhuma sombra",
        hint: "Um está no `body`, a outra está na regra dos três blocos.",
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
        hint: "O número pode crescer com a tela. `clamp()` ou `vw` ajudam, e o espaço dentro da tabela também conta.",
        check:
          "await width(320); return document.documentElement.scrollWidth <= innerWidth && box('.numero').right <= innerWidth",
      },
    ],
    hints: [
      "Comece apagando: o fundo do `body` e a regra que transforma os três blocos em cartão. Depois aplique uma fonte por vez.",
      "Do cartaz: `.numero { display: block; font-size: 140px; line-height: 0.9; }`. Do jornal: `.nota { max-width: 34ch; line-height: 1.5; }`.",
      "Da tabela: `.horario { font-variant-numeric: tabular-nums; }`, `td { text-align: right; padding-left: 24px; }` e `th { text-align: left; }`.",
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
