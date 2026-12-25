import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_01: Topic[] = [
  defineTopic("fe-html-semantico", {
    summary:
      "Escolher o elemento HTML pelo que a coisa é: títulos como sumário, landmarks (regiões da página), botão ou link, tabela, imagem com texto alternativo e componentes nativos que já trazem teclado e foco.",
    why: "Uma pilha de `<div>` pode ficar idêntica na tela e ser inútil para quem usa leitor de tela, teclado, modo de leitura, tradutor ou busca. O elemento certo entrega papel, nome, foco e teclado sem uma linha de JavaScript. É também onde a IA mais escorrega: ela costuma cercar tudo com `<div>` e remendar com ARIA (atributos de acessibilidade) o que o HTML já resolveria.",
    subtopics: [
      {
        id: "fe-html-semantico--documento-minimo",
        text: 'Documento mínimo: `<!doctype html>`, `<html lang="pt-BR">`, `<meta charset="utf-8">`, viewport e um `<title>` diferente por página (critérios 3.1.1 e 2.4.2 da WCAG, as diretrizes de acessibilidade da W3C)',
      },
      {
        id: "fe-html-semantico--titulos-como-sumario",
        text: "Títulos de `h1` a `h6` como sumário: o nível vem da estrutura e nunca do tamanho desejado; leia só os títulos em voz alta e veja se a página ainda faz sentido",
      },
      {
        id: "fe-html-semantico--landmarks",
        text: "Regiões: `header`, `nav`, `main`, `aside`, `footer` e `search`; `section` só vira região quando tem nome (`aria-labelledby`), e um `header` dentro de `article` não conta como cabeçalho da página",
      },
      {
        id: "fe-html-semantico--botao-ou-link",
        text: "Botão ou link: `<a href>` leva a um endereço, `<button>` faz algo acontecer; `div` com clique perde foco, Enter, Espaço, papel e nome",
      },
      {
        id: "fe-html-semantico--listas-e-tabelas",
        text: "Lista para itens irmãos, `dl` para pares de termo e valor, `table` com `caption` e `th scope` para dado que se cruza em linha e coluna; tabela nunca é ferramenta de layout",
      },
      {
        id: "fe-html-semantico--texto-alternativo",
        text: 'Texto alternativo pela função: imagem que informa recebe a informação, imagem que é o único conteúdo do link recebe o destino (se o link já tem texto que diz o mesmo, `alt=""`), enfeite recebe `alt=""`, gráfico recebe a conclusão e os dados por perto; o atributo sempre existe',
      },
      {
        id: "fe-html-semantico--imagem-sem-salto",
        text: 'Imagem completa: `width` e `height` reservam espaço, `srcset` com `sizes` oferece tamanhos, `picture` troca o enquadramento e `loading="lazy"` fica fora da imagem principal',
      },
      {
        id: "fe-html-semantico--interativos-nativos",
        text: "Interativos nativos antes de biblioteca: `details` com `summary`, `dialog` com `showModal()` e o atributo `popover`; confira o Baseline de cada um na MDN e teste foco e Esc",
      },
      {
        id: "fe-html-semantico--ordem-do-codigo",
        text: "A ordem do código é a ordem de leitura e de foco (critérios 1.3.2 e 2.4.3); arrume no HTML em vez de usar `tabindex` positivo",
      },
      {
        id: "fe-html-semantico--midia-e-incorporados",
        text: "Mídia e incorporados: `figure` com `figcaption`, `video` com `track` de legendas e `iframe` com `title` que diz o que há dentro",
      },
    ],
    tools: [
      "Validador de HTML da W3C (Nu Html Checker)",
      "Painel Accessibility do DevTools",
      "Leitor de tela do sistema: NVDA no Windows, VoiceOver no macOS, Orca no Linux",
      "Modo de leitura do navegador, como teste rápido de estrutura",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: estruturar conteúdo com HTML",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Structuring_content",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "W3C: tutorial de estrutura de página",
        url: "https://www.w3.org/WAI/tutorials/page-structure/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C: árvore de decisão do texto alternativo",
        url: "https://www.w3.org/WAI/tutorials/images/decision-tree/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C: regiões da página e os elementos que as criam",
        url: "https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "HTML Living Standard",
        url: "https://html.spec.whatwg.org/multipage/",
        free: true,
        lang: "en",
        note: "Consulte a seção do elemento: ela diz onde ele pode aparecer e o que pode conter.",
      },
    ],
    ai: {
      strategy:
        "Escreva a estrutura antes do visual, em texto puro: títulos, regiões e ações. Depois peça à IA uma revisão de elemento por elemento, exigindo a alternativa nativa antes de qualquer ARIA. Confirme com teclado e leitor de tela, porque atributo correto no código ainda pode soar errado.",
      prompt:
        "Revise o HTML abaixo como quem vai usá-lo sem ver a tela.\n\nO que a página faz: [tarefa]. Onde o trecho aparece: [página inteira, componente, lista].\nHTML:\n[cole o trecho]\n\nEntregue uma tabela com uma linha por problema: elemento atual | elemento indicado | o que a pessoa perde hoje (papel, nome, foco, teclado, leitura) | critério da WCAG 2.2, só se tiver certeza do número.\n\nRegras:\n1. HTML nativo primeiro. Só proponha ARIA quando nenhum elemento resolver, e explique por quê.\n2. Não mude o visual nem o texto. Se um texto estiver ruim, anote à parte.\n3. Para cada imagem, pergunte a função dela antes de escrever o `alt`.\n4. Não afirme como um leitor de tela vai falar: escreva o que eu devo testar e em qual combinação de navegador e leitor.\n\nDepois mostre: o sumário formado pelos títulos, a lista de regiões e a ordem de foco esperada.\nPronto quando: eu conseguir ler o sumário e entender a página sem ver o resto.",
    },
    challenge:
      "Peça à IA uma página de programação de um festival usando só `div` e `span`, com cartões clicáveis, menu e tabela de horários. Reescreva a marcação sem mudar o texto. Teste três vezes: com o CSS desligado, só com o teclado e com um leitor de tela lendo títulos e regiões. Entregue antes e depois, o sumário de títulos das duas versões e uma nota com cinco coisas que o leitor de tela anunciou diferente. O validador da W3C não pode apontar erro na versão final.",
    mastery: [
      "Escolhe entre link e botão em dez casos e justifica pelo comportamento.",
      "Monta um sumário de títulos que faz sentido lido sozinho.",
      "Escreve o texto alternativo certo para imagem informativa, funcional e decorativa.",
      "Navega a própria página só com teclado, na ordem em que ela é lida.",
    ],
    selfCheck: [
      {
        question:
          "O design pede um texto pequeno acima do título principal. Você usa `h3` seguido de `h1`?",
        answer:
          "Não. O nível do título descreve a estrutura, e pular do 3 para o 1 cria um sumário sem sentido para quem navega por títulos. Se o texto é uma categoria ou chamada, use um parágrafo com classe própria antes do `h1`, ou agrupe os dois em `hgroup`, que aceita parágrafos junto de um título. O tamanho visual fica com o CSS.",
      },
      {
        question: 'Por que não basta colocar `role="button"` em uma `div`?',
        answer:
          'O atributo muda o que é anunciado, não o que acontece. Você ainda precisaria incluir `tabindex="0"`, tratar Enter e Espaço, estado desativado, estilo de foco e envio de formulário. Cada peça esquecida é um defeito que só aparece para algumas pessoas. O `button` já traz tudo isso, e a aparência dele pode ser zerada com CSS.',
      },
      {
        question:
          "Uma foto decorativa entrou sem o atributo `alt`. Faz diferença, se ela não informa nada?",
        answer:
          'Faz. Com `alt=""` você declara que a imagem pode ser ignorada, e o leitor de tela passa direto. Sem o atributo, ele não sabe se houve esquecimento e pode ler o nome do arquivo ou o endereço. A decisão de não descrever também precisa ser escrita. O contrário vale igual: não preencha o `alt` com "imagem decorativa", porque isso será lido em voz alta.',
      },
    ],
  }),

  defineTopic("fe-css-fundamentos", {
    summary:
      "Como o CSS decide qual regra vence e quanto espaço cada coisa ocupa: cascata, especificidade, herança, modelo de caixa, unidades, posicionamento e transbordamento.",
    why: 'Quem não entende a cascata resolve conflito com `!important`, e cada um deles exige outro mais adiante. Quem não entende a caixa ajusta margem por tentativa até "encaixar", e a tela desmonta com o primeiro texto maior. CSS parece imprevisível só até você conhecer a ordem das regras. Com ela, dá para ler uma folha escrita por outra pessoa, ou pela IA, e prever o resultado antes de abrir o navegador.',
    subtopics: [
      {
        id: "fe-css-fundamentos--ordem-da-cascata",
        text: "A cascata em ordem: a regra se aplica? de que origem vem e tem `!important`? está no atributo `style`? em qual camada? qual especificidade? qual raiz de `@scope` está mais perto? qual aparece por último? Só se passa ao critério seguinte em caso de empate",
      },
      {
        id: "fe-css-fundamentos--especificidade-em-tres-colunas",
        text: "Especificidade em três colunas, ID, classe e tipo: `#menu a` vale 1-0-1 e vence `.nav .item a`, que vale 0-2-1; `:where()` vale zero, e `:is()`, `:not()` e `:has()` valem o argumento mais forte",
      },
      {
        id: "fe-css-fundamentos--heranca",
        text: 'Herança: cor e fonte passam para os filhos, margem e borda não; `inherit`, `initial`, `unset` e `revert` são quatro respostas diferentes para "volte ao normal"',
      },
      {
        id: "fe-css-fundamentos--modelo-de-caixa",
        text: "Modelo de caixa: conteúdo, `padding`, borda e margem; com `box-sizing: border-box` a largura declarada já inclui `padding` e borda, e a conta fecha",
      },
      {
        id: "fe-css-fundamentos--colapso-de-margens",
        text: "Margens verticais que se fundem: em fluxo de bloco vence a maior, e a do primeiro filho pode escapar do pai; em Flexbox e Grid isso não acontece, e `gap` evita o assunto",
      },
      {
        id: "fe-css-fundamentos--unidades-por-intencao",
        text: "Unidade pela intenção: `rem` acompanha a preferência de texto da pessoa, `em` acompanha o componente, `ch` limita a linha, `%` olha o contêiner, `dvh` olha a janela visível e `px` serve para borda",
      },
      {
        id: "fe-css-fundamentos--tamanho-e-fluxo",
        text: "Fluxo normal primeiro: bloco ocupa a largura, linha acompanha o texto; prefira `max-width` e `min-height` a tamanhos fixos, porque altura travada corta o texto que cresceu",
      },
      {
        id: "fe-css-fundamentos--posicionamento",
        text: "Posicionamento: `absolute` mede a partir do ancestral posicionado mais próximo; `fixed`, a partir da janela, salvo se um ancestral tiver `transform` ou `filter`; `sticky` gruda no ancestral de rolagem mais próximo, e `overflow` `hidden`, `auto` ou `scroll` no caminho muda quem ele é (`clip` não muda)",
      },
      {
        id: "fe-css-fundamentos--contexto-de-empilhamento",
        text: "Contexto de empilhamento: `z-index: 9999` perde se o pai estiver atrás do vizinho; `opacity` e `transform` também criam contexto, e `isolation: isolate` cria um de propósito",
      },
      {
        id: "fe-css-fundamentos--transbordamento-e-depuracao",
        text: "Transbordamento: palavra longa pede `overflow-wrap: anywhere`; para achar quem estoura, acenda `outline` em tudo; na aba Styles, a declaração riscada perdeu na cascata e a esmaecida com ícone não faz efeito ali (passe o mouse para ver o motivo); a Computed mostra quem venceu e de onde veio",
      },
    ],
    tools: [
      "DevTools, abas Styles, Computed e Layout",
      "Uma folha de reset curta que você saiba explicar linha por linha",
      "MDN como referência de cada propriedade",
      "Arquivo de laboratório com casos mínimos de conflito",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: estilização básica com CSS",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: lidar com conflitos",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics/Handling_conflicts",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: especificidade, com a conta detalhada",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "web.dev: Learn CSS",
        url: "https://web.dev/learn/css",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DevTools: ver e mudar CSS",
        url: "https://developer.chrome.com/docs/devtools/css",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar casos de treino e deixe a dúvida pontual para o DevTools. Peça exercícios de previsão, responda no papel e só então abra o navegador. Quando ela sugerir `!important`, `z-index` enorme ou altura fixa, pergunte qual regra está vencendo e por quê.",
      prompt:
        "Crie para mim um treino de previsão de CSS, nível [iniciante ou intermediário], sobre: [cascata, caixa, unidades, posicionamento ou empilhamento].\n\nFormato: 8 casos curtos. Cada caso tem um HTML de até 6 linhas, um CSS de até 12 linhas e uma pergunta com resposta única (cor final, largura em px, quem fica na frente, onde o elemento gruda).\n\nRegras:\n1. Mostre só os casos. Espere as minhas respostas antes de corrigir.\n2. Inclua pelo menos dois casos em que a intuição erra (margem que se funde, camada, `:is()` com ID dentro, `sticky` preso por `overflow`).\n3. Na correção, percorra a ordem oficial: origem e importância, atributo `style`, camada, especificidade em três colunas, proximidade de `@scope`, ordem de aparição.\n4. Diga como eu confirmo cada resposta no DevTools: qual aba e o que procurar.\n5. Se eu errar dois do mesmo tipo, crie mais dois desse tipo antes de seguir.\n\nPronto quando: eu acertar 8 seguidos e explicar cada vencedor sem consultar.",
    },
    challenge:
      "Peça à IA uma folha de estilo com dez conflitos escondidos para um cartão de produto: IDs, `!important`, `z-index` alto, altura fixa e margem que escapa. Antes de abrir o navegador, escreva o que vai acontecer em cada um. Abra, compare e marque os erros de previsão. Depois reescreva a folha com seletores de uma classe, sem `!important` e sem altura fixa. Entregue a tabela de previsões, a folha final e o teste com um nome de produto de 80 letras e texto em 200%.",
    mastery: [
      "Aponta a regra vencedora de um conflito e diz em qual passo da cascata ela venceu.",
      "Calcula a especificidade de um seletor com `:is()`, `:where()` e `:has()`.",
      "Explica por que um `z-index` maior ficou atrás e corrige sem aumentar o número.",
      "Escolhe a unidade de cada medida de um componente e justifica.",
    ],
    selfCheck: [
      {
        question:
          "Sua regra `.cartao p` não funciona porque `#lista p` está ganhando. Qual é a melhor saída?",
        answer:
          "Reduzir a força do vencedor, se você puder mexer nele: troque o ID por uma classe, ou envolva com `:where(#lista)`, que não soma especificidade. Se a folha for de terceiros, importe-a dentro de uma camada com `@layer`: o seu código sem camada passa a vencer. Aumentar o seu seletor ou usar `!important` resolve hoje e transfere o conflito para a próxima pessoa.",
      },
      {
        question:
          "O modal tem `z-index: 9999` e aparece atrás do cabeçalho, que tem `z-index: 10`. Como isso é possível?",
        answer:
          "O número só compete dentro do mesmo contexto de empilhamento. Algum ancestral do modal criou um contexto próprio, por `transform`, `opacity` ou `position` com `z-index`, e esse ancestral está abaixo do cabeçalho. Tudo dentro dele fica abaixo também. Aumentar o número não muda nada. Tire o modal daquele ancestral ou use `dialog` com `showModal()`, que vai para a camada superior do navegador.",
      },
      {
        question: "Por que evitar `font-size: 16px` no elemento raiz?",
        answer:
          "Porque muita gente aumenta o tamanho de texto padrão no navegador, e um valor em pixels na raiz ignora essa escolha: todos os `rem` passam a partir de 16. Deixe a raiz sem tamanho ou use porcentagem e defina o resto em `rem`. O zoom continua funcionando nos dois casos, mas zoom e preferência de texto são recursos diferentes, e a página deve respeitar ambos.",
      },
    ],
  }),

  defineTopic("fe-layout-flex-e-grid", {
    summary:
      "Montar qualquer composição com Flexbox (uma direção, guiada pelo conteúdo) e Grid (linhas e colunas, guiado pela estrutura), entendendo como cada um distribui o espaço que sobra e o que falta.",
    why: "Layout por tentativa vira número mágico: `margin-left: 37px`, `width: 317px`, `calc` que ninguém sabe explicar. Funciona com o texto de hoje e quebra com o de amanhã. Flexbox e Grid trabalham com relações (este cresce, aquele tem mínimo, os dois se alinham), e relação sobrevive a conteúdo novo. Saber como o navegador reparte o espaço também permite consertar em um minuto o vazamento lateral que a IA deixou.",
    subtopics: [
      {
        id: "fe-layout-flex-e-grid--escolher-flex-ou-grid",
        text: "Escolha pela pergunta: os itens decidem o tamanho e eu só organizo a fila? Flexbox. A estrutura decide e o conteúdo se encaixa? Grid. Página em Grid com barras em Flexbox é combinação comum",
      },
      {
        id: "fe-layout-flex-e-grid--eixos-e-alinhamento",
        text: "Dois eixos: no Flexbox, `justify-content` age no principal e `align-items` no cruzado, e `flex-direction: column` troca os dois; no Grid não há troca: `justify-*` segue a direção do texto e `align-*`, a das linhas empilhadas; `justify-self` vale no Grid e é ignorado no Flexbox",
      },
      {
        id: "fe-layout-flex-e-grid--crescer-encolher-base",
        text: "Crescer, encolher e base: `flex: 1` parte de base zero e divide o espaço todo por igual; `flex: auto` parte do tamanho do conteúdo e divide só a sobra",
      },
      {
        id: "fe-layout-flex-e-grid--armadilha-do-minimo",
        text: "A armadilha do mínimo: item flexível e trilha `1fr` não encolhem abaixo do conteúdo; texto longo ou tabela estoura a página até você usar `min-width: 0` ou `minmax(0, 1fr)`",
      },
      {
        id: "fe-layout-flex-e-grid--trilhas-do-grid",
        text: "Trilhas: `fr` reparte a sobra, `minmax()` põe limites, `auto` segue o conteúdo; itens que passam do combinado criam linhas implícitas, controladas por `grid-auto-rows`",
      },
      {
        id: "fe-layout-flex-e-grid--grade-sem-media-query",
        text: "Grade que se ajusta sozinha: `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`; `auto-fill` guarda as colunas vazias e `auto-fit` as recolhe",
      },
      {
        id: "fe-layout-flex-e-grid--areas-e-linhas-nomeadas",
        text: "Áreas nomeadas: `grid-template-areas` desenha o layout em texto; linhas nomeadas deixam o artigo em coluna estreita e a foto de ponta a ponta com `grid-column: total`",
      },
      {
        id: "fe-layout-flex-e-grid--subgrid",
        text: "`subgrid`: título, texto e botão de cartões vizinhos se alinham entre si porque usam as trilhas do pai, sem altura fixa",
      },
      {
        id: "fe-layout-flex-e-grid--espaco-e-empurrao",
        text: "Espaço entre irmãos é trabalho do `gap`, sem margem para anular no último item; `margin-inline-start: auto` empurra um item para o fim da barra sem elemento vazio",
      },
      {
        id: "fe-layout-flex-e-grid--ordem-visual-e-leitura",
        text: "`order`, `row-reverse` e posição no Grid mudam só o visual, e a leitura e o foco seguem o HTML; se a ordem importa, mude a marcação",
      },
      {
        id: "fe-layout-flex-e-grid--cinco-receitas",
        text: "Cinco receitas para saber de cabeça: pilha, fila que quebra, barra lateral que desce quando falta espaço, centralizado e grade de cartões; quase toda tela é combinação delas",
      },
    ],
    tools: [
      "Inspetor de Grid e de Flexbox do DevTools",
      "Papel quadriculado para desenhar as trilhas antes do código",
      "Conteúdo de teste longo, curto e ausente",
      "MDN como referência das propriedades",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: conceitos básicos de Flexbox",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: conceitos básicos de Grid",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Grid_layout/Basic_concepts",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: subgrid",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DevTools: inspecionar Grid",
        url: "https://developer.chrome.com/docs/devtools/css/grid",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Descreva o layout em relações antes de pedir código: quem cresce, quem tem mínimo, o que acontece quando falta espaço. A IA responde melhor a isso do que a "três colunas". Ao receber, procure número mágico, largura fixa e media query que o Grid tornaria desnecessária, e peça a justificativa de cada um.',
      prompt:
        "Monte apenas o layout, em HTML e CSS puros, sem cor nem enfeite. Use contorno cinza para eu ver as caixas.\n\nConteúdo, na ordem de leitura: [liste os blocos]\nRelações:\n- Cresce com o espaço: [bloco]\n- Tem largura mínima de: [bloco e medida em rem]\n- Alinha com o vizinho: [quais partes]\n- Quando falta espaço: [quem desce, quem rola, quem some e onde continua acessível]\n\nRegras:\n1. Diga em uma frase por que cada contêiner é Flexbox ou Grid.\n2. Sem altura fixa, sem largura fixa em px, sem margem negativa. Se um número não vier das minhas relações, comente a origem dele.\n3. Prefira `auto-fit` com `minmax()` a media query, quando resolver.\n4. A ordem do HTML é a ordem de leitura. Não use `order` nem `row-reverse` para corrigir a ordem.\n5. Aponte onde um texto longo estouraria e o que impede.\n\nPronto quando: a página não rolar para o lado em 320 px, com um título de 90 letras e com um cartão sem imagem. Liste como testar cada caso.",
    },
    challenge:
      "Um HTML, três layouts. Escreva a marcação de uma capa de jornal de bairro com manchete, seis notícias, agenda e anúncio. Sem mudar o HTML, faça três folhas de estilo: densa como jornal impresso, arejada como revista e em lista única para leitura rápida. Nenhuma pode ter largura ou altura fixa em `px`. Teste com uma manchete de 120 letras, uma notícia sem foto e janela de 320 px. Entregue as três versões, o desenho das trilhas de cada uma e a lista de números que você precisou justificar.",
    mastery: [
      "Decide entre Flexbox e Grid para um bloco e explica pela origem do tamanho.",
      "Prevê a largura de três itens com `flex` diferentes antes de abrir o DevTools.",
      "Corrige um vazamento lateral identificando qual item não consegue encolher.",
      "Alinha partes internas de cartões vizinhos com `subgrid`, sem altura fixa.",
      "Troca um conjunto de media queries por uma grade que se ajusta sozinha, quando cabe.",
    ],
    selfCheck: [
      {
        question:
          "Uma coluna `1fr` com uma tabela dentro faz a página inteira rolar para o lado. Por quê?",
        answer:
          "`1fr` equivale a `minmax(auto, 1fr)`, e o mínimo automático respeita o menor tamanho do conteúdo. A tabela não encolhe, então a trilha também não. Use `minmax(0, 1fr)` para permitir que a trilha fique menor que o conteúdo e deixe a rolagem na própria tabela, com um contêiner de `overflow-x: auto`. Em Flexbox a causa é a mesma e a correção é `min-width: 0` no item.",
      },
      {
        question: "Três itens têm `flex: 1` e outros três têm `flex: auto`. O que muda na tela?",
        answer:
          "Com `flex: 1` a base é zero: o espaço inteiro é dividido por igual, e os itens ficam do mesmo tamanho enquanto o conteúdo couber. Com `flex: auto` a base é o tamanho do conteúdo: primeiro cada um recebe o que precisa e só a sobra é dividida, então o item com texto maior fica maior. O primeiro serve para colunas iguais, e o segundo, para menus com rótulos de tamanhos diferentes.",
      },
      {
        question: "O design inverte foto e texto em seções alternadas. Usar `order` é aceitável?",
        answer:
          "Nesse caso costuma ser, porque foto e texto formam um par e a leitura continua lógica na ordem do HTML. O teste é percorrer com teclado e leitor de tela: se o foco pular para trás ou o sentido mudar, a troca visual virou problema. Em listas, formulários e passos numerados, a ordem carrega significado e precisa mudar na marcação.",
      },
    ],
  }),

  defineTopic("fe-responsivo-e-container-queries", {
    summary:
      "Fazer a tela se adaptar ao espaço disponível, à preferência da pessoa e ao aparelho: medidas fluidas, media queries para a página e container queries para o componente.",
    why: '"Celular, tablet e computador" é um modelo pobre. A mesma tela aparece em janela dividida, com zoom no máximo, em celular deitado, com teclado aberto e com texto aumentado. O componente também não sabe se vai morar na coluna larga ou na barra lateral. Quem desenha por aparelho remenda para sempre. Quem desenha por espaço e por conteúdo escreve menos regras e quebra menos.',
    subtopics: [
      {
        id: "fe-responsivo-e-container-queries--fluido-primeiro",
        text: "Fluido primeiro: comece sem media query, com o texto quebrando e a grade se ajustando; só crie um ponto de quebra onde o conteúdo fica ruim, seja qual for o aparelho",
      },
      {
        id: "fe-responsivo-e-container-queries--clamp",
        text: "Medida fluida com limites: `clamp(1rem, 0.75rem + 1.5vw, 2rem)`; a parte em `rem` mantém o texto obediente à preferência da pessoa, e `vw` sozinho impede o aumento; confira medindo: em algum passo do zoom, que no Chrome e no Firefox vai a 500%, o texto precisa chegar ao dobro, e um máximo de até 2,5 vezes o mínimo garante isso",
      },
      {
        id: "fe-responsivo-e-container-queries--media-query-para-a-pagina",
        text: "Media query para o que é da página: `@media (width >= 48rem)` muda a estrutura geral; escrever do estreito para o largo evita desfazer regra",
      },
      {
        id: "fe-responsivo-e-container-queries--preferencias-da-pessoa",
        text: "Preferências: `prefers-reduced-motion`, `prefers-color-scheme`, `prefers-contrast` e `forced-colors`; `hover` e `pointer` dizem como a pessoa aponta, e nada essencial depende de passar o mouse",
      },
      {
        id: "fe-responsivo-e-container-queries--container-query",
        text: "Container query: o pai recebe `container-type: inline-size`, e `@container (width > 30rem)` muda o filho; o próprio contêiner não reage à consulta dele, por isso costuma existir um elemento em volta",
      },
      {
        id: "fe-responsivo-e-container-queries--unidades-de-conteiner",
        text: "Unidades de contêiner: `cqi` é 1% da largura do contêiner no sentido do texto; bom para o título que cresce com o cartão, sempre somado a uma parte em `rem`",
      },
      {
        id: "fe-responsivo-e-container-queries--refluxo-em-320",
        text: "Refluxo (critério 1.4.10): em 320 px de largura, que é a janela de 1280 px com zoom de 400%, nada some e ninguém rola nos dois sentidos, salvo tabela, mapa e afins",
      },
      {
        id: "fe-responsivo-e-container-queries--janela-movel",
        text: "Janela no celular: `svh`, `lvh` e `dvh` lidam com a barra que aparece e some; nunca bloqueie o zoom com `user-scalable=no` nem trave a orientação (critério 1.3.4)",
      },
      {
        id: "fe-responsivo-e-container-queries--midia-responsiva",
        text: "Mídia: `aspect-ratio` guarda o lugar, `object-fit` decide o corte, `srcset` escolhe o arquivo, e `picture` troca a foto quando o assunto some no enquadramento estreito",
      },
      {
        id: "fe-responsivo-e-container-queries--tabela-e-menu-estreitos",
        text: "Tabela e menu em tela estreita: rolagem em região própria com nome e foco, colunas essenciais primeiro; esconder informação no celular é decisão de conteúdo e precisa de motivo",
      },
    ],
    tools: [
      "Modo de dispositivo do DevTools, com janela livre além dos modelos prontos",
      "Zoom do navegador em 200% e 400%",
      "Um celular real, de preferência modesto",
      "Painel de renderização do DevTools para simular preferências",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: design responsivo",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout/Responsive_Design",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: container queries",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: min(), max() e clamp()",
        url: "https://web.dev/articles/min-max-clamp",
        free: true,
        lang: "en",
        note: "Inclui o alerta sobre limitar o texto e falhar no aumento de 200%.",
      },
      {
        kind: "documentacao",
        title: "W3C: entender o critério de refluxo",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/reflow.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de pedir código, conte onde o componente vai morar e o que ele perde quando aperta. Peça à IA a lista de situações de teste além de larguras de aparelho e rode você mesmo. Ela costuma devolver três pontos de quebra decorados: pergunte o que quebra no conteúdo em cada um.",
      prompt:
        'Torne este componente responsivo pelo espaço que ele recebe, e não pelo aparelho.\n\nComponente e HTML atual:\n[cole]\nLugares onde ele aparece: [coluna principal, barra lateral, modal, grade de 3]\nO que não pode sumir em nenhum tamanho: [lista]\nO que pode mudar de forma: [ex.: foto vai para cima, preço vai para baixo do nome]\n\nEntregue:\n1. A versão base, estreita, sem consulta nenhuma.\n2. No máximo 2 container queries, cada uma com a frase "aqui o conteúdo quebra porque…".\n3. Media query só se a mudança for da página inteira ou de preferência da pessoa. Explique cada uma.\n4. Uma tabela de testes: situação | o que olhar | resultado esperado. Inclua 320 px, zoom de 400%, texto em 200%, título de 90 letras, celular deitado e movimento reduzido.\n\nRegras: medida em `rem`, `ch` ou unidade de contêiner. Todo `clamp()` com uma parte em `rem`. Não esconda conteúdo com `display: none` sem dizer onde ele continua acessível. Para suporte de navegador, escreva "conferir o Baseline na MDN".\nPronto quando: o mesmo HTML ficar bom nos quatro lugares sem classe extra.',
    },
    challenge:
      "Faça um cartão de evento (foto, título, data, local, botão) e coloque o mesmo HTML em quatro lugares da mesma página: destaque largo, grade de três, barra lateral de 16 rem e modal. Use só container queries para o cartão. Grave um vídeo curto redimensionando a janela de 320 px até 1600 px e outro com zoom de 400%. Entregue o código, os vídeos e a tabela de seis situações testadas, com o que falhou na primeira tentativa e a correção.",
    mastery: [
      "Escolhe entre media query e container query e explica de quem é a decisão.",
      "Escreve um `clamp()` que cresce com a tela e mostra, medindo o zoom, que o texto chega ao dobro.",
      "Usa a página inteira em 320 px sem rolagem lateral nem conteúdo perdido.",
      "Justifica cada ponto de quebra pelo conteúdo, sem citar nome de aparelho.",
    ],
    selfCheck: [
      {
        question:
          "O cartão fica ótimo no celular e na página principal, mas espreme na barra lateral do computador. Que ferramenta falta?",
        answer:
          "Container query. A media query só enxerga a janela, que está larga, e aplica o visual largo a um cartão que recebeu pouco espaço. Declare `container-type: inline-size` no elemento que envolve o cartão e mude o cartão pela largura desse contêiner. O componente passa a funcionar onde for colocado, e a página deixa de precisar de uma classe especial para cada lugar.",
      },
      {
        question: "O que há de errado em `font-size: 4vw` no título?",
        answer:
          "O tamanho fica preso à largura da janela. Quem aumenta o texto nas preferências não muda nada, e o zoom também não ajuda, porque a janela medida em pixels de CSS encolhe na mesma proporção. Além disso, fica minúsculo em tela estreita e enorme em monitor largo. Use `clamp()` com mínimo e máximo em `rem` e um meio que some `rem` com `vw`, e teste o aumento de 200%.",
      },
      {
        question: "Testar em 320 px não é exagero, se quase ninguém tem tela tão estreita?",
        answer:
          "A largura representa mais que um aparelho pequeno. Uma janela de 1280 px com zoom de 400% equivale a 320 px, e é assim que pessoas com baixa visão leem em computador comum. O critério 1.4.10 da WCAG usa essa conta. Janela dividida e aplicativo que abre página embutida também apertam. Se o conteúdo flui em 320 px, ele flui em quase todo lugar.",
      },
    ],
  }),

  defineTopic("fe-css-moderno", {
    summary:
      "Recursos que mudaram a forma de organizar CSS: camadas, aninhamento, `:has()`, propriedades personalizadas com tipo e escopo, com o cuidado de saber o que acontece onde eles faltam.",
    why: 'Boa parte do que exigia pré-processador, JavaScript ou convenção de nome longo hoje se resolve no próprio navegador. Só que muito material de estudo, e muito código sugerido por IA, ainda traz a solução antiga. Conhecer o recurso atual encurta a folha e tira dependência. O risco é o oposto: usar novidade em lugar crítico sem plano para quem ainda não a tem. O critério é o Baseline somado à pergunta "o que se perde sem isso?".',
    subtopics: [
      {
        id: "fe-css-moderno--camadas",
        text: "Camadas: `@layer reset, base, componentes, utilitarios;` declara a ordem uma vez, e a última vence sem olhar especificidade; código fora de camada vence todas, e com `!important` a ordem se inverte",
      },
      {
        id: "fe-css-moderno--terceiros-em-camada",
        text: 'Folha de terceiros sob controle: `@import url("lib.css") layer(terceiros);` põe a biblioteca abaixo do seu código sem aumentar nenhum seletor',
      },
      {
        id: "fe-css-moderno--aninhamento",
        text: "Aninhamento nativo: `&:hover` e `&.ativo` exigem o `&` colado; a especificidade segue a lógica de `:is()`, então uma lista com ID pesa em todos; dois níveis costumam bastar",
      },
      {
        id: "fe-css-moderno--has",
        text: "`:has()` estiliza a partir do que existe dentro ou depois: `.campo:has(:user-invalid)`, `figure:has(figcaption)`, `form:not(:has(:user-invalid))`; menos classe de estado colocada por JavaScript",
      },
      {
        id: "fe-css-moderno--propriedades-personalizadas",
        text: "Propriedades personalizadas são valores vivos: herdam, mudam por tema ou contêiner e aceitam reserva em `var(--cor, black)`; não funcionam dentro da condição de uma media query",
      },
      {
        id: "fe-css-moderno--property",
        text: "`@property` dá tipo, valor inicial e herança a uma propriedade; com tipo declarado o navegador sabe interpolar e até um ângulo de degradê pode ser animado",
      },
      {
        id: "fe-css-moderno--escopo",
        text: "`@scope (.cartao) to (.corpo)` limita até onde a regra desce e desempata pela proximidade; compare com camadas, que ordenam blocos, e com classes, que continuam bastando em projeto pequeno",
      },
      {
        id: "fe-css-moderno--propriedades-logicas",
        text: "Propriedades lógicas: `margin-inline`, `padding-block` e `inset-inline-start` seguem o sentido do texto e poupam retrabalho em idioma escrito da direita para a esquerda",
      },
      {
        id: "fe-css-moderno--menos-javascript",
        text: "Tarefas que saíram do JavaScript: caixa flutuante presa a um botão, entrada animada com `@starting-style`, campo que cresce com o texto (`field-sizing`), consulta a estilo do contêiner; veja o Baseline de cada uma antes",
      },
      {
        id: "fe-css-moderno--melhoria-progressiva",
        text: "Melhoria progressiva: primeiro a base que funciona, depois `@supports` com o recurso; se a falta dele só tira um detalhe, use hoje, e se quebra a tarefa, espere ou ofereça outro caminho",
      },
    ],
    tools: [
      "Tabelas de compatibilidade e selo Baseline da MDN",
      "DevTools, que mostra camadas e regras aninhadas na aba Styles",
      "Modern Web Guidance, conjunto de skills do time do Chrome para agentes de código",
      "Lint de CSS para achar seletor repetido e `!important`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: usar propriedades personalizadas",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: @layer",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: usar aninhamento em CSS",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting/Using",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: :has()",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Modern Web Guidance: guias de plataforma web para agentes de código",
        url: "https://developer.chrome.com/docs/modern-web-guidance",
        free: true,
        lang: "en",
        note: "Instala skills no agente; leia o que elas dizem antes de confiar.",
      },
    ],
    ai: {
      strategy:
        "A IA aprendeu CSS com muitos anos de código antigo e tende a repetir o costume da época. Peça sempre duas versões, a compatível e a atual, com a troca explicada. Confira o Baseline de cada recurso na MDN na hora da decisão, porque o estado muda e a memória do modelo não acompanha.",
      prompt:
        'Modernize esta folha de estilo sem mudar o resultado visual.\n\nCSS atual:\n[cole]\nHTML que ela atende (trecho): [cole]\nNavegadores que preciso atender: [lista ou "amplamente disponível no Baseline"]\n\nPasso 1, sem código: liste o que é contorno antigo (classe de estado posta por JavaScript, seletor longo só para ganhar especificidade, `!important`, valor repetido) e qual recurso atual resolveria.\nPasso 2: para cada troca, preencha: recurso | o que sai | o que acontece onde não há suporte | estado do Baseline (marque "conferir na MDN").\nPasso 3: depois da minha aprovação, entregue a folha nova com camadas declaradas na primeira linha.\n\nRegras: no máximo dois níveis de aninhamento. Não use recurso novo em algo que impeça a tarefa. Não crie propriedade personalizada para valor usado uma vez. Se a versão antiga for mais clara, diga que ela fica.\nPronto quando: a folha tiver menos regras, nenhum `!important` seu e a lista de capturas que devo comparar antes e depois.',
    },
    challenge:
      "Pegue uma folha de estilo com mais de 200 linhas (sua ou de um projeto aberto com licença que permita) e refatore em etapas, um commit por etapa: camadas, valores repetidos em propriedades personalizadas, aninhamento, `:has()` no lugar de uma classe de estado. Tire capturas antes e depois em três larguras e compare. Entregue o histórico, a contagem de linhas e de `!important` antes e depois e uma tabela com o Baseline de cada recurso adotado, com a data em que você conferiu.",
    mastery: [
      "Declara a ordem das camadas de um projeto e prevê o vencedor entre elas.",
      "Substitui uma classe de estado por `:has()` e descreve o que acontece sem suporte.",
      "Decide entre adotar, adotar com reserva ou esperar um recurso, citando o Baseline.",
      "Explica por que uma propriedade personalizada não serve na condição de media query.",
    ],
    selfCheck: [
      {
        question:
          "Você pôs seus componentes em camadas e a biblioteca continua vencendo. O que verificar?",
        answer:
          "Se a folha da biblioteca está fora de camada. Estilo sem camada vence qualquer estilo em camada, não importa a especificidade, então pôr só o seu código em `@layer` pode até piorar. Importe a biblioteca dentro de uma camada declarada antes das suas. Verifique também se ela usa `!important`, porque nesse caso a ordem das camadas se inverte e a primeira declarada passa a ganhar.",
      },
      {
        question: "Quando `:has()` é melhor que uma classe colocada por JavaScript?",
        answer:
          "Quando o estado já existe no documento: campo inválido, caixa marcada, legenda presente, lista vazia. O navegador mantém a regra em dia sem você sincronizar nada, e o visual não fica preso a um script que falhou. A classe continua melhor quando o estado vem de fora do DOM, como resposta da rede, ou quando o seletor ficaria tão específico que ninguém entenderia.",
      },
      {
        question:
          "Um recurso está no Baseline como recém-disponível. Dá para usar em uma tela de pagamento?",
        answer:
          "Como enfeite, sim. Como parte da tarefa, não sem alternativa. Recém-disponível fala das versões atuais dos navegadores principais, e quem paga pode estar em um aparelho que não atualiza. Construa a tela com o que é amplamente disponível, acrescente o recurso novo dentro de `@supports` e teste com ele desligado. Se a pessoa consegue pagar nos dois casos, está bom.",
      },
    ],
  }),

  defineTopic("fe-formularios", {
    summary:
      "Formulários que as pessoas conseguem terminar: pedir só o necessário, rotular com clareza, usar o teclado e o preenchimento automático certos e tratar erro sem punir ninguém.",
    why: "É no formulário que a pessoa decide continuar ou ir embora, e é ali que o visual bonito mais atrapalha: rótulo que some ao digitar, máscara que rejeita o que foi colado, erro que apaga a resposta. Cada campo a mais também é um dado a proteger. Um formulário bem-feito quase não se nota. Quando está malfeito, alguém liga, desiste ou digita qualquer coisa só para passar.",
    subtopics: [
      {
        id: "fe-formularios--protocolo-de-perguntas",
        text: "Protocolo de perguntas antes do layout: para cada campo, quem usa a resposta, para quê e o que acontece se ela não vier; a LGPD (Lei 13.709/2018) pede o mínimo necessário, e o campo sem dono sai",
      },
      {
        id: "fe-formularios--rotulo-visivel",
        text: "Rótulo sempre visível, ligado por `label for`; `placeholder` some, tem contraste baixo e não é rótulo; perguntas com várias opções usam `fieldset` e `legend` (critério 3.3.2)",
      },
      {
        id: "fe-formularios--tipo-e-teclado",
        text: 'Tipo e teclado: `type="email"`, `type="tel"` e `inputmode="numeric"`; `type="number"` serve para quantidade, e CPF, CEP e cartão são texto feito de dígitos; já o CNPJ novo pode ter letras desde julho de 2026, e os antigos continuam valendo: use `type="text"` sem teclado numérico e não apague letra na máscara',
      },
      {
        id: "fe-formularios--preenchimento-automatico",
        text: 'Preenchimento automático: `autocomplete="name"`, `"street-address"`, `"one-time-code"`, `"new-password"`; poupa digitação e atende ao critério 1.3.5',
      },
      {
        id: "fe-formularios--aceitar-e-limpar",
        text: "Aceite e limpe: CPF com ou sem ponto, espaço no fim, telefone colado; corrigir formato é trabalho do sistema, e só é erro o que não dá para interpretar",
      },
      {
        id: "fe-formularios--quando-validar",
        text: "Quando validar: por padrão ao enviar, nunca a cada tecla; `:user-invalid` evita vermelho antes da hora; o servidor valida sempre, porque o navegador pode ser contornado",
      },
      {
        id: "fe-formularios--mensagem-junto-do-campo",
        text: "Mensagem junto do campo, em texto, dizendo como corrigir, ligada por `aria-describedby` e com `aria-invalid`; em formulário longo, um resumo no topo recebe o foco (critérios 3.3.1 e 3.3.3)",
      },
      {
        id: "fe-formularios--envio-e-falha-de-rede",
        text: "Envio: mostre que está enviando, impeça o envio duplo e, se a rede falhar, mantenha tudo o que foi digitado; anuncie o resultado em uma região de status (critério 4.1.3)",
      },
      {
        id: "fe-formularios--uma-coisa-por-vez",
        text: "Uma coisa por página como ponto de partida em fluxos longos; não peça de novo o que já foi dado (3.3.7) e deixe revisar antes do que tem peso legal ou financeiro (3.3.4)",
      },
      {
        id: "fe-formularios--senha-sem-castigo",
        text: "Senha sem castigo: permita colar e usar gerenciador, ofereça mostrar a senha e diga a regra antes do erro; exigir memória ou enigma no acesso esbarra no critério 3.3.8",
      },
    ],
    tools: [
      "Preenchimento automático e gerenciador de senhas do navegador, ligados nos testes",
      "Celular real, para ver qual teclado aparece",
      "Leitor de tela para ouvir rótulo, dica e erro",
      "DevTools em modo offline para testar a falha de envio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: formulários na web",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Extensions/Forms",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: recuperar-se de erros de validação",
        url: "https://design-system.service.gov.uk/patterns/validation/",
        free: true,
        lang: "en",
        note: "Decisões tiradas de pesquisa; note que lá a validação nativa é desligada para padronizar as mensagens.",
      },
      {
        kind: "documentacao",
        title: "W3C: tutorial de formulários acessíveis",
        url: "https://www.w3.org/WAI/tutorials/forms/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "web.dev: Learn Forms",
        url: "https://web.dev/learn/forms",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: valores de autocomplete",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve à IA o protocolo de perguntas pronto e peça que ela tente cortar campos. Depois use-a para listar entradas estranhas porém válidas (nome com apóstrofo, endereço sem número, telefone de outro país). Teste cada uma no formulário de verdade.",
      prompt:
        'Preciso de um formulário para: [objetivo]. Quem preenche: [pessoa, situação, aparelho].\nCampos pedidos pela equipe: [lista]\n\nEtapa 1, cortar. Tabela: campo | quem usa a resposta | para quê | se não vier | manter, adiar ou tirar. Onde eu não informei o uso, escreva "sem dono" e me pergunte.\nEtapa 2, depois da minha resposta: HTML nativo com `label`, `fieldset` quando houver grupo, `type`, `inputmode` e `autocomplete` corretos para cada campo.\nEtapa 3, mensagens: para cada campo, o texto de "faltou" e o de "não entendi", dizendo como corrigir, sem culpa e sem "inválido".\nEtapa 4, testes: 12 entradas válidas que um validador apressado rejeitaria e 5 que devem ser recusadas, com o motivo.\n\nRegras: dica fica visível antes do campo, nunca só no `placeholder`. Não valide a cada tecla. Lembre onde a validação no servidor é obrigatória. Não proponha recolher dado sensível sem finalidade declarada.\nPronto quando: cada campo mantido tiver dono, rótulo visível, duas mensagens e pelo menos um teste.',
    },
    challenge:
      "Refaça um formulário real que você achou ruim (matrícula, agendamento, cadastro). Comece pelo protocolo de perguntas e corte o que não tem dono. Implemente em HTML nativo com erros no envio, resumo com foco e dados preservados quando a rede cai (teste em modo offline). Peça a três pessoas que preencham no celular, sem ajuda. Entregue a tabela dos campos cortados, o formulário, a lista de 12 entradas estranhas testadas e o que mudou depois de ver as três pessoas.",
    mastery: [
      "Justifica cada campo com uso e dono e corta os que não têm.",
      "Preenche o formulário inteiro com preenchimento automático e só com teclado.",
      "Escreve mensagens que dizem o que fazer, ligadas ao campo no HTML.",
      "Mostra que nada digitado se perde em erro de validação e em queda de rede.",
    ],
    selfCheck: [
      {
        question:
          'O design traz campos sem rótulo, só com `placeholder`, para "ficar limpo". O que você responde?',
        answer:
          "Que o texto some no primeiro caractere: quem se distrai, confere antes de enviar ou usa preenchimento automático fica diante de respostas sem pergunta. O `placeholder` também costuma ter contraste baixo e nem sempre serve de nome acessível de forma confiável. Proponha rótulo pequeno e visível acima do campo e use o espaço ganho cortando campos sem dono. Tirar perguntas limpa o formulário sem esconder informação.",
      },
      {
        question: 'Por que CPF não deve ser `type="number"`?',
        answer:
          'CPF é um identificador: ninguém soma nem incrementa. O tipo numérico pode eliminar zeros à esquerda no tratamento do valor, mostrar setas, mudar o número com a roda do mouse e rejeitar pontos colados. Use `type="text"` com `inputmode="numeric"`, que abre o teclado certo no celular, aceite pontos e traço e limpe no código. O mesmo vale para CEP, cartão e código de verificação.',
      },
      {
        question: "Se o navegador já valida, por que validar no servidor?",
        answer:
          "Porque a validação no navegador é uma cortesia para quem preenche e não protege nada. Qualquer pessoa pode enviar a requisição por fora, desligar o JavaScript ou usar uma versão antiga da página. O servidor é o único lugar onde a regra vale sempre, e a resposta dele precisa voltar como erro de campo legível, com o que foi digitado intacto. Manter as duas regras alinhadas faz parte do trabalho.",
      },
    ],
  }),
];
