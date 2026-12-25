import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_07: Topic[] = [
  defineTopic("fe-animacao-com-proposito", {
    summary:
      "Movimento serve para explicar uma mudança: de onde veio, para onde foi, o que respondeu ao toque. Você escolhe tempo, curva e propriedade com critério, usa View Transitions entre telas e oferece uma versão calma para quem prefere menos movimento.",
    why: "Animação é o recurso que mais rápido faz uma interface parecer cara ou insuportável. Tudo surgindo de baixo para cima ao rolar é sinal de tela feita no automático, e para quem tem sensibilidade vestibular, movimento grande causa tontura de verdade. Quem sabe dizer o que cada movimento explica usa poucos, curtos e baratos de desenhar, e a pessoa entende a tela sem reparar neles.",
    subtopics: [
      {
        id: "fe-animacao-com-proposito--teste-da-retirada",
        text: "Teste da retirada: tire a animação e veja se alguém entende menos. Se a compreensão não cai, ela é decoração e precisa se justificar por outro motivo, em poucos lugares. Bons motivos: ligar causa e efeito, manter o lugar, mostrar andamento",
      },
      {
        id: "fe-animacao-com-proposito--tempo",
        text: "Tempo: resposta a toque é quase imediata, e deslocamento grande pede mais tempo que um pequeno. Comece entre 100 e 300 ms, ajuste olhando em velocidade normal e guarde duas ou três durações como tokens. Quem repete a ação cem vezes por dia sente cada milissegundo",
      },
      {
        id: "fe-animacao-com-proposito--curva",
        text: "Curva: desacelerar (`ease-out`) para o que entra, acelerar (`ease-in`) para o que sai, `linear` para andamento e rotação contínua. `cubic-bezier()` faz a curva própria e `linear()` com vários pontos aproxima mola e quique",
      },
      {
        id: "fe-animacao-com-proposito--transicao-ou-keyframes",
        text: "Transição ou keyframes: `transition` liga dois estados e se inverte no meio do caminho quando a pessoa muda de ideia; `@keyframes` descreve sequência com vários momentos. Menu que não aceita interrupção parece travado",
      },
      {
        id: "fe-animacao-com-proposito--propriedades-baratas",
        text: "Propriedades baratas: `transform` e `opacity` costumam ser resolvidas na composição, enquanto `width`, `height`, `top` e `margin` refazem o layout a cada quadro. `will-change` só onde a medição mostrou ganho, porque reserva memória",
      },
      {
        id: "fe-animacao-com-proposito--entrada-e-saida",
        text: "Entrada e saída de elementos: `@starting-style` define o ponto de partida do que acabou de aparecer, e `transition-behavior: allow-discrete` permite animar a saída com `display`. Em `dialog` e popover, ponha também `overlay` na transição, senão o elemento deixa a camada superior antes do fim; confira na MDN o selo Baseline, que resume o suporte dos navegadores",
      },
      {
        id: "fe-animacao-com-proposito--view-transitions",
        text: "View Transitions: `document.startViewTransition()` fotografa o antes, aplica a mudança e anima até o depois; `view-transition-name` único liga a miniatura à foto grande. Entre páginas da mesma origem, a regra `@view-transition` liga o recurso. Sem suporte, a troca acontece direto",
      },
      {
        id: "fe-animacao-com-proposito--no-react",
        text: "No React: `<ViewTransition>` é estável desde a versão 19.3 e só reage a atualizações dentro de transição, `Suspense` ou `useDeferredValue`. Quem o usa não chama `startViewTransition` por conta própria, e o React não desliga a animação sozinho para quem prefere menos movimento",
      },
      {
        id: "fe-animacao-com-proposito--menos-movimento",
        text: "Menos movimento: em `prefers-reduced-motion: reduce`, troque deslocamento, escala e paralaxe por esmaecimento curto ou mudança imediata, sem apagar a informação. WCAG 2.2.2 (A) pede pausar o que se move sozinho por mais de 5 segundos junto de outro conteúdo; 2.3.3 (AAA), desligar movimento não essencial disparado por interação",
      },
    ],
    tools: [
      "Painéis de animações e de desempenho do DevTools, com CPU reduzida",
      "Emulação de `prefers-reduced-motion` no navegador e a opção real do sistema",
      "Biblioteca Motion quando houver gesto, layout animado ou mola",
      "Gravação de tela em câmera lenta para comparar curvas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: animações em CSS",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Animations/Using",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: View Transition API na prática",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: animações CSS de alto desempenho",
        url: "https://web.dev/articles/animations-guide",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: `prefers-reduced-motion`",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NN/g: duração de animação na interface",
        url: "https://www.nngroup.com/articles/animation-duration/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA não vê o movimento: ela escreve curvas plausíveis e erra o ritmo. Descreva a mudança em palavras de causa e efeito, peça variações com um eixo de diferença por vez (tempo, curva, distância) e escolha olhando na tela, em velocidade normal. Peça sempre a versão de movimento reduzido junto, porque ela costuma esquecer.",
      prompt:
        "Projete o movimento de uma mudança de estado.\n\nO que muda: [de qual estado para qual estado]\nO que a pessoa precisa entender com o movimento: [uma frase]\nQuantas vezes por dia ela vê isso: [número]\nPilha: [CSS puro | React com `ViewTransition` | Motion]\nTokens de duração e curva que já existem: [lista ou nenhum]\nCódigo atual:\n```\n[HTML e CSS do componente]\n```\n\nEntregue:\n1. O argumento: o que se perde sem movimento. Se nada se perde, diga isso e recomende não animar.\n2. Três variações que mudam só um eixo cada (tempo, curva, distância), com os valores em propriedades personalizadas no topo.\n3. O comportamento se a pessoa inverter a ação no meio.\n4. A versão para `prefers-reduced-motion: reduce`, que mantém a informação sem deslocamento.\n5. O que cada variação anima e se refaz layout.\n\nRegras:\n- Nada de animar entrada de seção ao rolar, brilho, gradiente em movimento ou quique sem motivo.\n- Prefira `transform` e `opacity`; se usar outra propriedade, explique.\n- Recurso recente vem com alternativa para navegador sem suporte.\n\nPronto quando: eu consigo trocar de variação mudando uma classe e a versão reduzida comunica a mesma coisa.",
    },
    challenge:
      "Escolha uma lista que abre um detalhe. Faça três versões: sem animação, com transição de estado e com View Transition ligando a miniatura à imagem grande. Mostre a cinco pessoas em ordem trocada e pergunte de onde veio o detalhe e como voltar. Entregue as versões no ar, a gravação do painel de desempenho com CPU reduzida, a versão de movimento reduzido e a decisão de qual fica, com o motivo.",
    mastery: [
      "Diz em uma frase o que cada animação da tela explica e remove as que não explicam nada.",
      "Mostra no painel de desempenho que a animação não refaz layout a cada quadro.",
      "Inverte a ação no meio do movimento sem salto nem espera.",
      "Demonstra a versão de movimento reduzido com a mesma informação.",
    ],
    selfCheck: [
      {
        question: "Respeitar movimento reduzido é colocar `animation: none` em tudo?",
        answer:
          "É melhor do que ignorar, mas pode apagar informação. Se um indicador de andamento some ou um item muda de lugar sem pista nenhuma, a pessoa ficou com menos do que as outras. O que incomoda é deslocamento grande, escala, paralaxe e giro. Troque isso por um esmaecimento curto, uma mudança de cor com texto ou a troca direta, e mantenha o que comunica estado.",
      },
      {
        question: "A animação de abrir um painel engasga no celular. O que olhar primeiro?",
        answer:
          "Qual propriedade está sendo animada. Mudar `height` ou `top` obriga o navegador a recalcular o layout a cada quadro, e em aparelho modesto isso não cabe no tempo. Grave no painel de desempenho com CPU reduzida, confirme o recálculo e troque por `transform`, ou anime um recorte. Se o layout não aparece, procure trabalho de JavaScript disputando a linha principal, sombra e desfoque grandes ou camadas demais.",
      },
    ],
  }),

  defineTopic("fe-svg-e-canvas", {
    summary:
      "Desenhar por código: SVG para ilustração, ícone e gráfico com elementos que se estilizam e se descrevem; Canvas para milhares de pontos e desenho pixel a pixel. Você aprende a escolher, deixar nítido, animar e tornar acessível.",
    why: "Ilustração própria é uma das saídas mais diretas da aparência genérica, e desenhar por código dá controle de cor, tema, tamanho e movimento que um arquivo pronto não dá. A IA escreve SVG com facilidade, mas entrega caminho torto, `viewBox` errado e dezenas de elementos inúteis. Quem lê um caminho e entende o sistema de coordenadas corrige em minutos; quem não lê só consegue pedir de novo.",
    subtopics: [
      {
        id: "fe-svg-e-canvas--escolher-a-tecnica",
        text: "Escolher a técnica: SVG quando há poucos elementos, texto, estilo por CSS e interação por item; Canvas quando há milhares de marcas ou desenho a cada quadro; foto e textura continuam sendo imagem. O limite entre eles se descobre medindo com os seus dados",
      },
      {
        id: "fe-svg-e-canvas--viewbox",
        text: "Sistema de coordenadas: `viewBox` define a janela do desenho e deixa o SVG acompanhar o espaço disponível; `preserveAspectRatio` decide se ele cabe inteiro ou é cortado. O eixo vertical cresce para baixo, o que inverte gráfico feito sem pensar",
      },
      {
        id: "fe-svg-e-canvas--formas-e-caminhos",
        text: "Formas e caminhos: comece por `rect`, `circle` e `line`, agrupe com `g` e só depois use `path`, lendo `M` (mover), `L` (linha), `C` (curva), `A` (arco) e `Z` (fechar). Desenho com poucos pontos bem postos é mais fácil de animar e de corrigir",
      },
      {
        id: "fe-svg-e-canvas--traco-e-tema",
        text: 'Traço e tema: `currentColor` herda a cor do texto, propriedades personalizadas trocam a paleta no tema escuro e `vector-effect="non-scaling-stroke"` mantém a espessura quando o desenho cresce',
      },
      {
        id: "fe-svg-e-canvas--icone-e-ilustracao-acessiveis",
        text: 'Ícone e ilustração acessíveis: decorativo recebe `aria-hidden="true"`; informativo recebe `role="img"` e nome por `aria-label` ou `title` referenciado; botão só com ícone tem o nome no botão, dizendo a ação e não o desenho',
      },
      {
        id: "fe-svg-e-canvas--linha-que-se-desenha",
        text: 'Linha que se desenha: `stroke-dasharray` e `stroke-dashoffset`, com `pathLength="1"` para não calcular o comprimento. Funciona bem para mostrar ordem ou trajeto; com movimento reduzido, a linha já aparece completa',
      },
      {
        id: "fe-svg-e-canvas--svg-de-terceiros",
        text: "SVG de terceiros é código: pode trazer script e referência externa. Usado em `img`, não executa script; colado na página, executa. Limpe o arquivo, remova metadados do editor e renomeie `id`, que colide quando dois desenhos convivem",
      },
      {
        id: "fe-svg-e-canvas--canvas-nitido",
        text: "Canvas nítido: a largura e a altura do elemento definem os pixels do desenho, e o CSS só estica. Multiplique pelo `devicePixelRatio`, ajuste a escala do contexto e redesenhe ao mudar de tamanho, porque redimensionar apaga tudo",
      },
      {
        id: "fe-svg-e-canvas--laco-de-desenho",
        text: "Laço de desenho: `requestAnimationFrame` com o tempo decorrido, e não um passo fixo por quadro, porque telas têm frequências diferentes. Desenhe o que não muda uma vez, fora da tela, e copie com `drawImage()`; pare quando nada se move ou o elemento sai da vista",
      },
      {
        id: "fe-svg-e-canvas--canvas-acessivel",
        text: "Canvas acessível: para a tecnologia assistiva, ele é um retângulo sem conteúdo. Ponha a informação em HTML ao lado ou dentro do elemento e use botões e campos de verdade para controlar o desenho",
      },
    ],
    tools: [
      "Editor de texto e navegador lado a lado, escrevendo SVG à mão",
      "Inkscape ou Figma para desenhar e exportar",
      "SVGO para limpar o arquivo exportado",
      "D3 para escalas e geração de caminhos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: SVG do zero",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/SVG/Tutorials/SVG_from_scratch",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: tutorial de Canvas",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API/Tutorial",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: como otimizar o Canvas",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: elemento `canvas`, limites e acessibilidade",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça SVG com restrição dura: grade, número máximo de elementos, formas básicas primeiro e nomes nos grupos. Isso dá um desenho que você consegue editar. Mostre a captura do resultado e aponte o defeito por coordenada, não por adjetivo. Para arte generativa, peça parâmetros com nome e semente fixa, para repetir o que gostou.",
      prompt:
        'Escreva um SVG que eu consiga editar à mão.\n\nIdeia: [o que o desenho comunica, em uma frase]\nOnde aparece: [tamanho mínimo e máximo, fundo claro e escuro]\nLinguagem visual: [traço de 2 unidades, cantos retos, sem gradiente, duas cores]\nReferência do meu sistema: [cole um SVG existente ou descreva]\n\nRegras de construção:\n1. `viewBox="0 0 [largura] [altura]"`, com tudo alinhado a uma grade de [8] unidades.\n2. No máximo [20] elementos. Use `rect`, `circle` e `line` antes de `path`; nenhum `path` com mais de [6] comandos.\n3. Grupos com `id` que diz o que é, prefixado com [nome-do-desenho].\n4. Cores só por `currentColor` e pelas variáveis [`--a`, `--b`].\n5. Sem texto convertido em caminho, sem filtro, sem imagem embutida e sem script.\n6. Atributos de acessibilidade para o caso [decorativo | informativo: descrição].\n\nAntes do código, descreva a composição em uma lista: cada parte, posição na grade e tamanho. Eu confiro a lista, e só depois você escreve.\n\nPronto quando: o desenho continua legível em [24] unidades de largura, cada coordenada cai na grade e eu consigo mover uma parte mudando um único grupo.',
    },
    challenge:
      "Crie uma ilustração em SVG para uma tela sua, escrita à mão, com no máximo 25 elementos, que troca de cor com o tema e tem uma parte animada com sentido. Depois desenhe os mesmos 5.000 pontos em SVG e em Canvas, com cor por categoria, e meça o tempo de desenho e a fluidez ao rolar num celular ou com CPU reduzida. Entregue a página, a tabela com os números e a frase que diz quando você troca de um para o outro.",
    mastery: [
      "Lê um `path` curto e muda uma curva sem abrir editor gráfico.",
      "Explica por que um Canvas está borrado e corrige com a densidade da tela.",
      "Dá nome certo a ícone informativo e esconde o decorativo do leitor de tela.",
      "Escolhe entre SVG e Canvas com uma medição própria, não por preferência.",
    ],
    selfCheck: [
      {
        question: "O desenho em Canvas está borrado no celular e nítido no monitor. Por quê?",
        answer:
          "Porque a tela do celular tem mais pixels físicos para cada pixel CSS, e o Canvas foi criado com o tamanho em CSS. O navegador estica a imagem e o borrão aparece. Crie o Canvas com largura e altura multiplicadas pelo `devicePixelRatio`, mantenha o tamanho visual pelo CSS e aplique a mesma escala no contexto antes de desenhar. Vale limitar a densidade: o número de pixels cresce com o quadrado dela.",
      },
      {
        question: "Um botão tem só um ícone de lixeira em SVG. Que nome acessível ele deve ter?",
        answer:
          'O nome da ação com o objeto, como "Excluir rascunho", posto no botão com texto visualmente oculto ou `aria-label`. O SVG fica com `aria-hidden="true"`, para não ser anunciado em dobro. "Lixeira" descreve o desenho, não o que acontece. Se houver vários botões iguais numa lista, o nome precisa dizer qual item será excluído.',
      },
    ],
  }),

  defineTopic("fe-visualizacao-de-dados", {
    summary:
      "Escolher o gráfico pela pergunta que ele responde, desenhar eixo e cor sem enganar e entregar os mesmos dados em texto e tabela. O resultado é um gráfico que resiste a uma pessoa desconfiada.",
    why: "Gráfico convence antes de ser lido. Uma barra que não começa do zero transforma diferença pequena em abismo, e uma pizza com nove fatias não responde a pergunta nenhuma. Ferramentas e IA geram gráfico bonito com qualquer tabela, sem perguntar o que ela quer dizer. Saber a pergunta, a escala e o que ficou de fora é o que separa informar de decorar, e protege quem vai decidir com base naquela tela.",
    subtopics: [
      {
        id: "fe-visualizacao-de-dados--pergunta-antes-do-grafico",
        text: "Pergunta antes do gráfico: comparar tamanhos pede barras; mudar no tempo pede linha; relação entre duas medidas pede dispersão; como os valores se espalham pede histograma; parte de um total pede barras empilhadas com poucas partes; valor exato pede tabela",
      },
      {
        id: "fe-visualizacao-de-dados--o-que-o-olho-compara-bem",
        text: "O que o olho compara bem: posição e comprimento numa mesma escala são lidos com mais precisão do que ângulo, área e tom de cor. Ponha a comparação mais importante em posição e deixe cor e tamanho para o que é secundário",
      },
      {
        id: "fe-visualizacao-de-dados--eixo-honesto",
        text: "Eixo honesto: barra e área partem sempre do zero, porque o comprimento é o dado. Linha e dispersão podem cortar o eixo para mostrar a variação, com os valores visíveis. Gráficos comparáveis usam a mesma escala; dois eixos verticais no mesmo gráfico quase sempre inventam relação",
      },
      {
        id: "fe-visualizacao-de-dados--contexto-do-numero",
        text: "Contexto do número: total ou taxa, período, base de comparação, fonte e data da coleta. Crescer de 2 para 4 casos é dobrar e continua sendo pouco; mostre a contagem junto da porcentagem e a incerteza quando houver amostra",
      },
      {
        id: "fe-visualizacao-de-dados--titulo-e-anotacao",
        text: 'Título e anotação: o título diz o que o gráfico mostra ("Reclamações caíram depois da troca de transportadora"), o subtítulo diz a medida e o período, o rótulo fica junto da linha em vez de numa legenda distante, e uma anotação marca o evento que explica a virada',
      },
      {
        id: "fe-visualizacao-de-dados--cor-com-funcao",
        text: "Cor com função: uma cor de destaque e o resto neutro resolve a maioria. Categorias pedem tons distintos, quantidade pede escala de um tom, e valor acima e abaixo de um ponto pede escala com meio neutro. Cor nunca é o único sinal (WCAG 1.4.1), e a parte gráfica necessária tem contraste 3:1 (1.4.11)",
      },
      {
        id: "fe-visualizacao-de-dados--alternativa-textual",
        text: "Alternativa textual em duas partes: descrição curta que identifica o gráfico e, ao lado, resumo do que ele revela com a tabela dos dados, visível para todo mundo. Dica ao passar o mouse também abre com foco, some com `Esc`, deixa o ponteiro ir até ela e não desaparece sozinha (1.4.13)",
      },
      {
        id: "fe-visualizacao-de-dados--dado-ausente",
        text: "Dado ausente não é zero: interrompa a linha onde faltou coleta, marque período incompleto (o mês corrente sempre parece uma queda) e desenhe os estados vazio, carregando e atrasado com a hora da última atualização",
      },
      {
        id: "fe-visualizacao-de-dados--construir-no-react",
        text: "Construir no React: D3 faz a conta (escalas, eixos, caminhos) e o React desenha o SVG, sem os dois disputarem o DOM. Números com `Intl.NumberFormat` em `pt-BR`, tamanho pelo espaço disponível e menos marcas de eixo no celular",
      },
    ],
    tools: [
      "Lápis e papel: três esboços da mesma pergunta antes do código",
      "D3 (`d3-scale`, `d3-shape`, `d3-array`) com SVG no React",
      "Planilha para conferir somas e taxas antes de desenhar",
      "Simulador de daltonismo do DevTools e impressão em tons de cinza",
      "Dados abertos do governo brasileiro para praticar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ONS (estatística oficial britânica): como escolher o tipo de gráfico",
        url: "https://service-manual.ons.gov.uk/data-visualisation/chart-types/choosing-a-chart-type",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONS: eixos e linhas de grade",
        url: "https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C WAI: alternativas para imagens complexas",
        url: "https://www.w3.org/WAI/tutorials/images/complex/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "D3: primeiros passos, inclusive com React",
        url: "https://d3js.org/getting-started",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA a pergunta e os dados, nunca só os dados. Peça alternativas de gráfico com o que cada uma esconde, e depois ponha a IA para atacar o gráfico pronto como leitora hostil. Os números do texto e do gráfico saem do seu código: se ela escrever uma conclusão com valor, recalcule na planilha antes de publicar.",
      prompt:
        "Critique meu gráfico como alguém que quer provar que ele engana.\n\nPergunta que ele deveria responder: [uma frase]\nQuem lê e que decisão toma: [descreva]\nDados, com unidade, período, fonte e forma de coleta:\n```\n[cole a tabela completa ou uma amostra e o total de linhas]\n```\nGráfico atual: [captura ou descrição: tipo, eixos, ordem, cores, título]\n\nTarefa:\n1. Escreva a conclusão que uma pessoa com cinco segundos tiraria. Depois diga se os dados sustentam essa conclusão.\n2. Verifique: início do eixo, escalas diferentes, ordem das categorias, período escolhido, base pequena, período incompleto, total no lugar de taxa, dado ausente tratado como zero.\n3. Sugira dois outros tipos de gráfico para a mesma pergunta e diga o que cada um mostraria pior.\n4. Escreva a descrição curta e o resumo em texto do gráfico, usando só números da tabela.\n5. Diga que dado, se existisse, poderia inverter a conclusão.\n\nRegras:\n- Todo número citado vem com a linha da tabela de onde saiu. Se você calculou, mostre a conta.\n- Não fale em causa se os dados só mostram que duas coisas aconteceram juntas.\n- Não elogie.\n\nPronto quando: eu sei se publico, corrijo ou descarto o gráfico, e por quê.",
    },
    challenge:
      "Pegue uma base pública com pelo menos três anos de dados e escreva uma pergunta. Desenhe três gráficos diferentes para ela, escolha um e construa no navegador com título que conclui, rótulo direto, resumo em texto e tabela. Faça também a versão desonesta, com os mesmos dados, a conclusão contrária e a palavra `enganoso` escrita dentro da própria imagem, e liste os truques usados. Entregue as duas, a planilha de conferência e o relato de três pessoas dizendo o que entenderam em cinco segundos.",
    mastery: [
      "Parte da pergunta para o gráfico e explica por que descartou outros dois tipos.",
      "Aponta num gráfico publicado o que induz a erro e redesenha com os mesmos dados.",
      "Entrega resumo e tabela que respondem à pergunta sem a imagem.",
      "Mostra o gráfico legível em tons de cinza, no celular e com teclado.",
      "Refaz na planilha cada número que aparece no título e no texto.",
    ],
    selfCheck: [
      {
        question: "Cortar o eixo vertical é sempre desonesto?",
        answer:
          "Não. Em gráfico de barras, sim, porque o comprimento representa o valor e cortar muda a proporção entre as barras. Em linha ou dispersão, o dado é a posição, e começar perto do menor valor pode ser o único jeito de ver a variação. O que decide é a leitura: os valores do eixo precisam estar claros, e a inclinação não pode sugerir um salto que, na unidade real, é irrelevante.",
      },
      {
        question: "A linha do mês atual despencou. O que verificar antes de avisar alguém?",
        answer:
          "Se o mês já acabou. Período incompleto somado como se estivesse fechado sempre parece uma queda. Depois veja se houve atraso na carga dos dados, mudança na forma de contar ou falta de coleta tratada como zero. Na tela, marque o período parcial com traço diferente e a data da última atualização, ou compare com os mesmos dias do mês anterior.",
      },
      {
        question: "Qual é a descrição textual adequada para um gráfico de linhas com 60 pontos?",
        answer:
          "Não é ler os 60 valores. A parte curta identifica: linha com o número de chamados por mês ao longo de cinco anos. A parte longa diz o que se vê: subida lenta, pico em março, queda pela metade após a troca de sistema. A tabela completa fica disponível ao lado ou atrás de um botão, para quem quer os valores exatos.",
      },
    ],
  }),

  defineTopic("fe-3d-na-web", {
    summary:
      "Three.js e React Three Fiber para colocar um objeto 3D na página quando girar, abrir ou medir ajuda a entender. Você monta a cena, controla o custo no celular, libera memória e oferece alternativa.",
    why: "3D impressiona na demonstração e costuma falhar no aparelho de quem usa: arquivo pesado, bateria drenada, aquecimento, tela preta em celular antigo. Também é onde se faz algo que nenhuma foto faz, como ver uma peça por trás ou o terreno de um trajeto. Quem domina isso sabe quando recusar, mede o custo antes de publicar e entrega um caminho para quem não pode ou não quer ver a cena.",
    subtopics: [
      {
        id: "fe-3d-na-web--quando-vale",
        text: "Quando vale: a pessoa precisa girar, abrir, comparar volume ou se localizar no espaço. Se a câmera é fixa, um vídeo curto ou uma imagem entrega o mesmo com muito menos custo. Escreva a pergunta que o 3D responde antes de instalar a biblioteca",
      },
      {
        id: "fe-3d-na-web--partes-da-cena",
        text: "Partes da cena: `Scene` guarda os objetos, `PerspectiveCamera` define o olhar, `Mesh` junta geometria (a forma) e material (a superfície), a luz revela o volume e o `WebGLRenderer` desenha no `canvas`. Tela preta costuma ser câmera dentro do objeto ou falta de luz. O `WebGPURenderer` é a alternativa mais nova e volta para WebGL 2 quando falta WebGPU",
      },
      {
        id: "fe-3d-na-web--laco-e-sob-demanda",
        text: 'Laço e desenho sob demanda: `setAnimationLoop()` desenha a cada quadro, usando o tempo decorrido. Se nada se move, desenhe só quando algo mudar; no React Three Fiber isso é `frameloop="demand"` com `invalidate()`. É a economia de bateria mais fácil que existe',
      },
      {
        id: "fe-3d-na-web--densidade-de-pixels",
        text: "Densidade de pixels: uma tela com `devicePixelRatio` 3 pede nove vezes mais pixels que uma com 1. Ponha teto em `setPixelRatio()` (2 já é bastante) e reduza quando a taxa de quadros cair",
      },
      {
        id: "fe-3d-na-web--modelo-e-textura",
        text: "Modelo e textura: glTF ou GLB com `GLTFLoader`, malha comprimida com Draco ou Meshopt, textura em KTX2. O tamanho do arquivo engana: uma textura de 4096 por 4096 sem compressão de GPU ocupa 64 MiB de memória, mesmo que o JPEG tenha 1 MB",
      },
      {
        id: "fe-3d-na-web--onde-esta-o-custo",
        text: "Onde está o custo: chamadas de desenho, triângulos, texturas, sombras e efeitos de tela cheia. `renderer.info` mostra os números; `InstancedMesh` desenha muitas cópias numa chamada só, e níveis de detalhe trocam o modelo quando ele fica longe",
      },
      {
        id: "fe-3d-na-web--liberar-memoria",
        text: "Liberar memória: tirar o objeto da cena não apaga nada da placa de vídeo. Geometria, material e textura têm `dispose()` próprios; entrar e sair da página dez vezes observando `renderer.info.memory` mostra o vazamento",
      },
      {
        id: "fe-3d-na-web--react-three-fiber",
        text: "React Three Fiber: a cena vira componentes, e a versão da biblioteca acompanha a versão principal do React. Em `useFrame`, mude a referência do objeto diretamente; guardar posição em estado a cada quadro renderiza a árvore sessenta vezes por segundo",
      },
      {
        id: "fe-3d-na-web--celular-e-alternativa",
        text: "Celular e alternativa: mostre primeiro uma imagem da cena, carregue o 3D depois do conteúdo ou no toque, pause fora da vista e trate falta de WebGL e contexto perdido. Descrição em texto, botões de girar e ampliar em HTML e versão parada para movimento reduzido completam a entrega",
      },
    ],
    tools: [
      "Three.js e, em projeto React, React Three Fiber com a coleção Drei",
      "Blender para simplificar o modelo e exportar em GLB",
      "Ferramenta de linha de comando do glTF Transform para comprimir malha e textura",
      "Celular intermediário de verdade, com inspeção remota pelo navegador",
      "`renderer.info` e o painel de desempenho",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Three.js: fundamentos",
        url: "https://threejs.org/manual/pages/fundamentals.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Three.js: desenhar só quando algo muda",
        url: "https://threejs.org/manual/pages/rendering-on-demand.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Three.js: como liberar objetos",
        url: "https://threejs.org/manual/pages/how-to-dispose-of-objects.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "React Three Fiber: desempenho em escala",
        url: "https://r3f.docs.pmnd.rs/advanced/scaling-performance",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: WebGL",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/API/WebGL_API",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "A IA monta uma cena inicial depressa e mistura versões: nomes de importação e propriedades de material mudaram ao longo dos anos. Informe a versão instalada e mande conferir na documentação. Use-a para gerar a lista de medições e para explicar conta de vetor com números pequenos. Aparência se ajusta na tela, com você mexendo nos parâmetros.",
      prompt:
        "Revise minha cena 3D pensando em celular intermediário.\n\nO que a cena ajuda a entender: [uma frase]\nVersões instaladas: [three, @react-three/fiber, @react-three/drei, react]\nMedições que eu fiz: [aparelho, quadros por segundo, `renderer.info` com chamadas, triângulos, geometrias e texturas, tamanho baixado]\nCódigo:\n```\n[componente da cena e carregamento do modelo]\n```\n\nTarefa:\n1. Diga se imagem, vídeo curto ou SVG resolveria a mesma pergunta, e o que se perderia.\n2. Ordene os custos pelo que as minhas medições mostram. Se faltar medição para concluir, diga qual e como obter.\n3. Proponha até cinco cortes, cada um com o ganho que devo observar e o comando ou trecho a mudar.\n4. Aponte o que não é liberado ao sair da página.\n5. Escreva a alternativa: imagem inicial, texto que descreve a cena, controles em HTML, comportamento sem WebGL e com movimento reduzido.\n\nRegras:\n- Não invente número de ganho. Diga o que medir antes e depois.\n- Se uma função depender da versão, escreva `CONFERIR` e a página da documentação.\n- Não acrescente efeito de tela cheia, partículas ou sombra nova.\n\nPronto quando: eu consigo aplicar um corte por vez e comparar com a medição anterior.",
    },
    challenge:
      "Coloque um objeto 3D que responda a uma pergunta real (como a peça encaixa, que tamanho tem perto de uma mão). Comece com o modelo pesado e registre tamanho baixado, chamadas de desenho, memória e quadros por segundo num celular. Aplique teto de densidade, compressão, desenho sob demanda e liberação de memória, medindo depois de cada passo. Entregue a página com imagem inicial, controles em HTML e descrição, e a tabela com a evolução das medidas.",
    mastery: [
      "Defende o uso do 3D pela pergunta que ele responde ou troca por algo mais barato.",
      "Lê `renderer.info` e aponta qual custo atacar primeiro.",
      "Entra e sai da página várias vezes sem a memória crescer.",
      "Mostra a cena parada sem desenhar quadros novos.",
      "Entrega a mesma informação sem WebGL, por texto e imagem.",
    ],
    selfCheck: [
      {
        question: "O arquivo do modelo tem 2 MB e o celular fecha a aba. Como isso é possível?",
        answer:
          "Porque o arquivo está comprimido e a memória não. Um JPEG de 1 MB com 4096 por 4096 pixels vira cerca de 64 MiB na placa de vídeo, e os níveis reduzidos da textura (mipmaps) somam mais um terço. Com cor, relevo e rugosidade em texturas separadas, a conta triplica. Reduza a resolução para o tamanho que aparece na tela e use textura com compressão de GPU, como KTX2, que continua comprimida na memória.",
      },
      {
        question: "Por que não atualizar a rotação com `useState` dentro do laço?",
        answer:
          "Porque cada mudança de estado faz o React renderizar o componente e os filhos, sessenta ou mais vezes por segundo, para alterar um número que só interessa ao objeto 3D. Em `useFrame`, altere a referência diretamente, multiplicando a velocidade pelo tempo decorrido. Deixe o estado do React para o que muda de vez em quando, como a peça selecionada.",
      },
    ],
  }),

  defineTopic("fe-narrativa-visual", {
    summary:
      "Uma página que conta uma história: uma ideia central, ritmo entre texto, imagem e dado, movimento ligado à leitura e a mesma história disponível sem efeito nenhum.",
    why: "Reportagem interativa, estudo de caso, lançamento e relatório anual competem com a vontade de fechar a aba. Efeito de rolagem segura por alguns segundos; o que segura até o fim é uma pergunta interessante, respondida em passos. A maioria das páginas geradas por IA falha aqui: oito seções do mesmo tamanho, cada uma com título, três cartões e nenhum motivo para continuar. Narrativa é edição, e edição é cortar.",
    subtopics: [
      {
        id: "fe-narrativa-visual--uma-frase",
        text: "Uma frase que a pessoa leva: escreva antes de desenhar e corte tudo o que não a sustenta. Se a frase serve para qualquer empresa ou assunto, ainda não é uma ideia",
      },
      {
        id: "fe-narrativa-visual--roteiro-em-passos",
        text: "Roteiro em passos: pergunta que prende, situação conhecida, evidência que complica, virada, limite do que se sabe e o que fazer com isso. Cada seção responde a uma pergunta e abre a próxima; teste lendo só os títulos em sequência",
      },
      {
        id: "fe-narrativa-visual--ritmo-e-contraste",
        text: "Ritmo e contraste: alterne trecho denso e respiro, mude a escala de propósito e guarde o maior momento visual para a virada. Seções iguais dizem que nada ali é mais importante que o resto",
      },
      {
        id: "fe-narrativa-visual--texto-que-conduz-o-grafico",
        text: "Texto que conduz o gráfico: painel fixo com `position: sticky` e blocos de texto passando ao lado; `IntersectionObserver` avisa qual passo está ativo e o gráfico muda de estado. Cada passo altera uma coisa só, e o caminho funciona para baixo e para cima",
      },
      {
        id: "fe-narrativa-visual--rolagem-e-da-pessoa",
        text: "A rolagem é da pessoa: não mude a velocidade, não prenda a página nem transforme rolagem em avanço lateral. Animação ligada à rolagem por CSS (`animation-timeline`) entra como melhoria, depois de conferir o Baseline, e some com movimento reduzido",
      },
      {
        id: "fe-narrativa-visual--historia-sem-efeito",
        text: "História sem efeito: o HTML traz texto, imagens e gráficos parados na ordem certa. Sem JavaScript, na impressão, no modo de leitura e no leitor de tela, a pessoa chega à mesma conclusão",
      },
      {
        id: "fe-narrativa-visual--peso-sob-controle",
        text: "Peso sob controle: a abertura carrega sozinha e rápido; vídeo, dados e 3D entram quando estão perto de aparecer, com espaço reservado. Defina um limite de tamanho antes de começar e trate cada extra como troca",
      },
      {
        id: "fe-narrativa-visual--fonte-e-transparencia",
        text: "Fonte e transparência: método, data dos dados, crédito das imagens e o que foi gerado por IA ficam na própria página. Imagem gerada não ilustra fato como se fosse registro",
      },
    ],
    tools: [
      "Documento de texto: a história inteira sem nenhuma imagem",
      "Papel em formato de tira, para desenhar o ritmo das seções",
      "`IntersectionObserver` e `position: sticky`",
      "D3 ou SVG para os estados do gráfico",
      "Modo de leitura e impressão do navegador, como teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: Intersection Observer API",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: animações conduzidas pela rolagem",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "WCAG 2.2, critério 2.3.3: animação a partir de interações",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html",
        free: true,
        lang: "en",
        note: "Explica por que movimento extra na rolagem, como paralaxe, faz mal a algumas pessoas.",
      },
      {
        kind: "documentacao",
        title: "ONS: anotações em gráficos",
        url: "https://service-manual.ons.gov.uk/data-visualisation/guidance/annotations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva você a frase central e a primeira versão do roteiro, mesmo ruim, antes de abrir a IA: é o que dá ponto de vista à página. Depois use-a como editora que corta e como leitora que desiste. Peça que ela marque onde pararia de ler e por quê. Dado e citação que ela trouxer só entram depois de você abrir a fonte.",
      prompt:
        "Você é editor de histórias visuais. Seu trabalho é cortar.\n\nFrase que a pessoa deve levar: [uma frase, minha]\nPara quem: [pessoa, o que já sabe, onde vai ler]\nMaterial que tenho e conferi: [dados, fotos, entrevistas, com a fonte de cada um]\nRoteiro atual:\n[cole a sequência: título de cada seção, texto e o visual previsto]\n\nTarefa:\n1. Leia só os títulos em ordem e diga que história eles contam. Compare com a minha frase.\n2. Marque o ponto em que uma pessoa cansada fecharia a aba, e o motivo.\n3. Corte pelo menos um terço. Mostre o que saiu e por quê.\n4. Para cada seção que ficou: a pergunta que ela responde, a pergunta que ela abre e o que o visual mostra que o texto não consegue.\n5. Aponte onde o movimento ajuda a entender e onde seria enfeite.\n6. Escreva a ordem de leitura sem visual nenhum, e diga se a conclusão ainda se sustenta.\n\nRegras:\n- Não acrescente dado, citação nem exemplo que não esteja no material.\n- Não escreva introdução genérica, frase de efeito nem conclusão que repita a abertura.\n- Se a minha frase central for fraca, diga antes de editar e faça três perguntas para eu melhorá-la.\n\nPronto quando: cada seção tem um motivo para existir e a leitura só dos títulos faz sentido.",
    },
    challenge:
      "Conte em uma página algo que você investigou, com pelo menos um conjunto de dados e uma imagem sua. Escreva primeiro só em texto e peça a uma pessoa que resuma. Depois monte a versão visual com um gráfico que muda em três ou mais passos conforme a leitura. Entregue a página, o texto original, a lista do que foi cortado, a impressão em PDF que ainda faz sentido e o resumo que três leitores novos fizeram, comparado com a sua frase central.",
    mastery: [
      "Resume a página numa frase, e leitores chegam a algo parecido sem ajuda.",
      "Mostra o que cortou e explica o que a página ganhou com isso.",
      "Faz o gráfico avançar e voltar com a leitura sem prender a rolagem.",
      "Entrega a mesma conclusão sem JavaScript, impressa e com leitor de tela.",
    ],
    selfCheck: [
      {
        question: "A página está linda e as pessoas abandonam na segunda seção. O que revisar?",
        answer:
          "A pergunta, antes do visual. Se a abertura não cria uma dúvida que a pessoa quer resolver, nenhum efeito segura. Leia só os títulos em sequência: se cada um poderia vir em qualquer ordem, não há história, há uma lista. Depois veja o peso, porque uma segunda seção que demora a aparecer parece fim de página. Mude uma coisa por vez e observe alguém lendo.",
      },
      {
        question:
          "Por que não controlar a rolagem para garantir que todos vejam a animação inteira?",
        answer:
          "Porque a rolagem é a ferramenta de leitura da pessoa: ela volta, pula, procura, usa teclado, leitor de tela ou zoom. Quando a página toma esse controle, fica lenta para quem lê rápido e impossível para quem depende de outro jeito de navegar. Faça cada passo compreensível em qualquer velocidade, com um estado final parado. Se a animação precisa ser vista inteira, ela é um vídeo, com botão de reproduzir.",
      },
    ],
  }),
];
