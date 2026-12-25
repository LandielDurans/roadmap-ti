import type { Course } from "@/domain/content";

/** Site de quem oferece o curso. Vale só para cursos: não libera o domínio nos tópicos. */
export const COURSE_DOMAINS: readonly string[] = [
  "cursoemvideo.com", // Curso em Vídeo: plataforma do professor Gustavo Guanabara, em português.
  "alura.com.br", // Alura: página da carreira de Desenvolvimento Front-End React, em português.
  "rocketseat.com.br", // Rocketseat: página da formação em React, em português.
  "theodinproject.com", // The Odin Project: currículo aberto mantido pela comunidade.
  "fullstackopen.com", // Full Stack Open: curso aberto da Universidade de Helsinque.
  "vercel.com", // Vercel Academy: curso oficial do AI SDK, de quem mantém a biblioteca.
  "origamid.com", // Origamid: cursos brasileiros de UI Design e front-end.
  "grow.google", // Google: página oficial do certificado de UX Design.
  "epicreact.dev", // Epic React: site do autor, Kent C. Dodds.
  "threejs-journey.com", // Three.js Journey: site do autor, Bruno Simon.
];

/** Cursos, formações e certificações da área. Sem preço: a página oficial é a fonte. */
export const COURSES: Course[] = [
  // Base da web
  {
    id: "fe-curso-html-css-curso-em-video",
    kind: "curso",
    title: "HTML5 e CSS3: módulo 1 de 5",
    provider: "Curso em Vídeo",
    url: "https://www.cursoemvideo.com/curso/html5-css3-modulo1/",
    lang: "pt-BR",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Explica como a internet funciona, prepara o editor e o navegador e constrói as primeiras páginas: estrutura do documento, semântica, imagens, áudio, vídeo e introdução ao CSS.",
    bestFor:
      "Quem nunca escreveu código e quer começar em português, com videoaula, material em PDF e exercícios.",
    caveat:
      "É só o primeiro de cinco módulos: layout e CSS a sério ficam para os seguintes. As aulas são gratuitas com cadastro, e o certificado exige comprar crédito.",
    topicIds: ["fe-como-o-navegador-monta-a-tela", "fe-html-semantico", "fe-css-fundamentos"],
  },
  {
    id: "fe-curso-mdn-curriculum",
    kind: "curso",
    title: "MDN Curriculum",
    provider: "Mozilla (MDN)",
    url: "https://developer.mozilla.org/en-US/curriculum/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Define o que um dev front-end iniciante precisa saber, em ordem: padrões da web, HTML semântico, CSS, JavaScript, acessibilidade, noções de design e controle de versão, com extensões de desempenho, segurança e testes.",
    bestFor:
      "Quem estuda por conta própria e quer conferir se está deixando buraco. Use como régua para qualquer outro curso desta lista.",
    caveat:
      "É um guia, não videoaula: cada módulo resume e aponta leituras da própria MDN. A página divulga um curso parceiro que tem parte paga, e você não precisa dele. Em inglês.",
    topicIds: [
      "fe-como-usar-este-roadmap",
      "fe-html-semantico",
      "fe-css-fundamentos",
      "fe-javascript-essencial",
      "fe-acessibilidade",
      "fe-ferramentas-e-build",
    ],
  },
  {
    id: "fe-curso-freecodecamp-web-design",
    kind: "curso",
    title: "Web Design with HTML, CSS, and JavaScript",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/html-css-javascript/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Ensina escrevendo código no navegador, do primeiro HTML a flexbox, grid, acessibilidade, DOM, formulários e JavaScript assíncrono, com projetos no caminho, como página de produto, bateria e aplicativo de clima.",
    bestFor:
      "Quem quer praticar todo dia em passos pequenos, sem instalar nada, e terminar com um exame de certificação gratuito.",
    caveat:
      "O currículo foi reorganizado: os cursos antigos de design responsivo e de JavaScript não dão mais certificado, então comece por este. Os passos guiados viram cópia fácil; refaça cada projeto do zero. Em inglês.",
    topicIds: [
      "fe-html-semantico",
      "fe-css-fundamentos",
      "fe-layout-flex-e-grid",
      "fe-formularios",
      "fe-javascript-essencial",
      "fe-dom-e-eventos",
      "fe-assincrono-e-rede",
    ],
  },
  {
    id: "fe-curso-css-web-dev",
    kind: "curso",
    title: "Aprenda CSS",
    provider: "Google (web.dev)",
    url: "https://web.dev/learn/css?hl=pt-br",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Percorre o CSS por módulos curtos com exemplos ao vivo: modelo de caixa, cascata, especificidade, flexbox, grid, consultas de contêiner, propriedades personalizadas e animação.",
    bestFor:
      "Quem já montou uma página e quer entender por que o CSS se comporta daquele jeito, em vez de decorar propriedade.",
    caveat:
      "A tradução é automática e pode ter erros. É texto com exemplos, sem projeto nem certificado: aplique cada módulo em uma tela sua.",
    topicIds: [
      "fe-css-fundamentos",
      "fe-layout-flex-e-grid",
      "fe-responsivo-e-container-queries",
      "fe-css-moderno",
      "fe-tipografia",
    ],
  },
  {
    id: "fe-curso-javascript-curso-em-video",
    kind: "curso",
    title: "Curso de JavaScript",
    provider: "Curso em Vídeo",
    url: "https://www.cursoemvideo.com/curso/javascript/",
    lang: "pt-BR",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Ensina a programar do zero com JavaScript: variáveis, operadores, condições, repetições, funções e os primeiros eventos no DOM, com exercícios em cada módulo.",
    bestFor:
      "Quem vem de HTML e CSS e nunca programou. A explicação é lenta de propósito e em português.",
    caveat:
      "Para na base: não chega a promessas, busca de dados nem módulos. Continue com The Odin Project ou o guia da MDN. O certificado exige comprar crédito.",
    topicIds: ["fe-javascript-essencial", "fe-dom-e-eventos"],
  },
  {
    id: "fe-curso-odin-javascript",
    kind: "curso",
    title: "Full Stack JavaScript",
    provider: "The Odin Project",
    url: "https://www.theodinproject.com/paths/full-stack-javascript",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Sete cursos em ordem, puxados por projetos: HTML e CSS intermediário e avançado, JavaScript, React, banco de dados e Node.js, com leitura selecionada e comunidade.",
    bestFor:
      "Quem quer um caminho completo e gratuito e aprende construindo. Faça antes o curso Foundations, do mesmo site.",
    caveat:
      "É longo, em inglês e baseado em leitura, sem professor nem certificado. A parte final é back-end: se o foco é interface, pare depois de React.",
    topicIds: [
      "fe-layout-flex-e-grid",
      "fe-formularios",
      "fe-javascript-essencial",
      "fe-dom-e-eventos",
      "fe-assincrono-e-rede",
      "fe-ferramentas-e-build",
      "fe-react-fundamentos",
      "fe-portfolio",
    ],
  },

  // React, Next.js e interface com IA
  {
    id: "fe-curso-react-documentacao-oficial",
    kind: "curso",
    title: "Aprenda React",
    provider: "React (documentação oficial)",
    url: "https://pt-br.react.dev/learn",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Percurso guiado do primeiro componente aos Hooks personalizados: um jogo da velha passo a passo e quatro capítulos sobre interface, interatividade, estado e efeitos, com mais de 80 desafios com solução, resolvidos no navegador.",
    bestFor:
      "Quem já sabe HTML, CSS e JavaScript e quer aprender React em português, sem pagar, com quem mantém a biblioteca. Combina com um projeto seu em paralelo.",
    caveat:
      "É texto com exercícios, não videoaula, sem correção nem certificado. A tradução é da comunidade e ainda tem trechos em inglês, como a página sobre reducer. Testes ficam de fora, e rotas e busca de dados aparecem só de passagem: siga depois para um curso de Next.js.",
    topicIds: ["fe-react-fundamentos", "fe-estado-e-efeitos"],
  },
  {
    id: "fe-curso-react-rocketseat",
    kind: "curso",
    title: "Formação em React",
    provider: "Rocketseat",
    url: "https://www.rocketseat.com.br/produtos/desenvolvimento/react-2025",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Vai do que é o React a estados, hooks, contexto e requisições, com Vite e Tailwind CSS, em projetos de calculadora, lista de tarefas e álbum de fotos. Fecha com um módulo de React 19.",
    bestFor:
      "Quem já sabe HTML, CSS e JavaScript e quer aprender React em português com vídeo curto e projeto, em cerca de 19 horas.",
    caveat:
      "É pago, avulso ou pela assinatura, com acesso por 12 meses. A parte de React 19 é pequena e testes não aparecem no programa. Confira a ementa e desconte as promessas de vaga e de ganho da página.",
    topicIds: ["fe-react-fundamentos", "fe-estado-e-efeitos", "fe-componentes-e-estilo"],
  },
  {
    id: "fe-formacao-react-alura",
    kind: "formacao",
    title: "Carreira em Desenvolvimento Front-End React",
    provider: "Alura",
    url: "https://www.alura.com.br/carreiras/desenvolvimento-frontend-react",
    lang: "pt-BR",
    cost: "pago",
    level: "base",
    focus:
      "Trilha de 48 cursos que parte de HTML, CSS e JavaScript, passa por React, TypeScript, Next.js e testes e chega a desempenho, segurança, design system, observabilidade e microfrontends.",
    bestFor:
      "Quem quer um caminho longo em português, do zero ao nível avançado, e prefere ficar em uma plataforma só, com projeto de revisão ao fim dos níveis.",
    caveat:
      "São cerca de 550 horas por assinatura: planeje quantos meses vai levar antes de pagar. Não siga tudo em linha reta; quem já sabe a base pode entrar no nível de React. Confira o programa e a data de cada curso.",
    topicIds: [
      "fe-html-semantico",
      "fe-javascript-essencial",
      "fe-react-fundamentos",
      "fe-estado-e-efeitos",
      "fe-typescript",
      "fe-nextjs",
      "fe-testes-de-interface",
      "fe-tokens-e-sistema-de-design",
    ],
  },
  {
    id: "fe-curso-full-stack-open",
    kind: "curso",
    title: "Full Stack Open",
    provider: "Universidade de Helsinque",
    url: "https://fullstackopen.com/en/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Aprofunda React com exercícios exigentes: estado, comunicação com servidor, testes e gerência de estado, e depois TypeScript, GraphQL, integração contínua e Next.js em partes extras.",
    bestFor:
      "Quem já programa com segurança, conhece Git e quer nível de universidade, com certificado gratuito pelos exercícios.",
    caveat:
      "Não é para o primeiro contato com programação. A tradução em português cobre só o começo e está defasada: siga em inglês. As partes extras ficam em outra plataforma da universidade.",
    topicIds: [
      "fe-react-fundamentos",
      "fe-estado-e-efeitos",
      "fe-dados-e-mutacoes",
      "fe-typescript",
      "fe-testes-de-interface",
      "fe-nextjs",
    ],
  },
  {
    id: "fe-curso-nextjs-foundations",
    kind: "curso",
    title: "Next.js Foundations: App Router",
    provider: "Next.js (Vercel)",
    url: "https://nextjs.org/learn/dashboard-app",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Constrói um painel financeiro completo: rotas, busca de dados com streaming, busca e paginação, mutações, tratamento de erro, formulário acessível, autenticação e metadados.",
    bestFor: "Quem já faz componentes em React e vai usar Next.js no trabalho ou no portfólio.",
    caveat:
      "Em inglês, com contas no GitHub e na Vercel. Se React ainda é novo, faça antes o React Foundations, no mesmo site. O projeto é igual para todo mundo: mude o tema antes de pôr no portfólio.",
    topicIds: [
      "fe-nextjs",
      "fe-dados-e-mutacoes",
      "fe-formularios",
      "fe-busca-e-metadados",
      "fe-publicar-e-medir",
    ],
  },
  {
    id: "fe-curso-epic-react",
    kind: "curso",
    title: "Epic React",
    provider: "Kent C. Dodds",
    url: "https://www.epicreact.dev/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Sete oficinas de exercícios em TypeScript com React 19: APIs avançadas, Suspense, padrões de componente, diagnóstico de desempenho com profiler e Server Components, construindo um pequeno framework para entender como funcionam.",
    bestFor:
      "Quem já entrega React no trabalho e quer entender por que renderiza, trava ou quebra. Dá para testar antes com o tutorial gratuito do próprio site.",
    caveat:
      "É pago e todo em inglês. As duas primeiras oficinas revisam o básico, e o foco é React puro, sem Next.js nem outro framework. Se a base ainda falha, faça antes o Full Stack Open, gratuito.",
    topicIds: [
      "fe-estado-e-efeitos",
      "fe-react-fundamentos",
      "fe-dados-e-mutacoes",
      "fe-desempenho",
      "fe-typescript",
    ],
  },
  {
    id: "fe-curso-desempenho-web-dev",
    kind: "curso",
    title: "Learn Performance",
    provider: "Google (web.dev)",
    url: "https://web.dev/learn/performance",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Explica o que deixa a página lenta e como resolver: caminho crítico de renderização, dicas de recurso, imagens, vídeo, fontes, divisão de JavaScript, carregamento sob demanda e web workers.",
    bestFor:
      "Quem já publica páginas e quer melhorar o carregamento sabendo a causa, não só seguir a nota de uma ferramenta.",
    caveat:
      "É introdução em texto, só em inglês, sem projeto. Meça a sua página antes e depois de cada módulo. Otimização específica de React fica de fora.",
    topicIds: ["fe-desempenho", "fe-como-o-navegador-monta-a-tela", "fe-publicar-e-medir"],
  },
  {
    id: "fe-curso-ai-sdk-vercel",
    kind: "curso",
    title: "Builders Guide to the AI SDK",
    provider: "Vercel Academy",
    url: "https://vercel.com/academy/ai-sdk",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cria recursos de IA dentro da interface: extração de dados, classificação e resumo nos bastidores, e um chat com resposta em streaming, ferramentas e componentes gerados pela conversa.",
    bestFor:
      "Quem conhece React e TypeScript básico e quer entender na prática como se constrói a tela de um copiloto.",
    caveat:
      "As aulas são abertas, mas cada chamada ao modelo consome crédito de um provedor. Os exemplos seguem as ferramentas da Vercel e a versão atual da biblioteca, que muda rápido. Em inglês.",
    topicIds: ["fe-respostas-em-streaming", "fe-chat-e-copilotos", "fe-interface-generativa"],
  },
  {
    id: "fe-curso-claude-code-em-acao",
    kind: "curso",
    title: "Claude Code in action",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/claude-code-in-action",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Ensina a conduzir sessões longas do Claude Code: revisar o plano, escrever um `CLAUDE.md` que ele siga, definir permissões e hooks, automatizar tarefas e conferir o que foi feito. Cerca de 1 hora.",
    bestFor:
      "Quem já usa o Claude Code em tarefas pequenas no front-end e quer delegar mais sem perder o controle.",
    caveat:
      "Não é específico de front-end: a parte de direção de arte e captura de tela você treina no roadmap. O curso é gratuito, mas a ferramenta e as tarefas agendadas pedem plano pago. Sem versão em português (há em espanhol).",
    topicIds: ["fe-claude-code-no-front", "fe-skills-de-front"],
  },
  {
    id: "fe-curso-ia-no-trabalho-criativo",
    kind: "curso",
    title: "AI Fluency for creative work",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/ai-fluency-for-creative-work",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Parte do trabalho sem IA e ajuda a decidir se, onde e como ela entra: o que dá valor ao que você cria, qual é o seu padrão de qualidade e o que declarar ao público. São 8 lições, cerca de 5 horas.",
    bestFor:
      "Designers, redatores e devs de interface que não querem entregar tela com cara de modelo pronto. Serve com qualquer assistente.",
    caveat:
      "É reflexão e método, não tutorial de ferramenta: você não sai com uma tela pronta. Rende mais depois do curso AI Fluency geral. Sem versão em português (há em espanhol).",
    topicIds: [
      "fe-pensamento-critico",
      "fe-processo-criativo",
      "fe-direcao-de-arte-com-ia",
      "fe-conteudo-com-ia",
    ],
  },

  // Design, UX e acessibilidade
  {
    id: "fe-curso-acessibilidade-w3c",
    kind: "curso",
    title: "Digital Accessibility Foundations",
    provider: "W3C (Web Accessibility Initiative)",
    url: "https://www.w3.org/WAI/courses/foundations-course/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Mostra como pessoas com deficiência usam a web, o que pedem as diretrizes WCAG, como fazer as primeiras verificações em uma página e como organizar isso em um projeto.",
    bestFor:
      "Quem desenha, programa ou escreve para a web e quer aprender com quem mantém o padrão. Não tem pré-requisito.",
    caveat:
      "São de 16 a 20 horas em inglês, no edX. Acompanhar é gratuito e o certificado é pago; escolha a opção de auditar, porque a página destaca o teste pago. Dá a base, não ensina a corrigir componente por componente.",
    topicIds: ["fe-acessibilidade", "fe-html-semantico", "fe-cor-e-contraste"],
  },
  {
    id: "fe-curso-figma-iniciantes",
    kind: "curso",
    title: "Figma Design for beginners",
    provider: "Figma",
    url: "https://help.figma.com/hc/en-us/articles/30848209492887-Course-overview-Figma-Design-for-beginners-2025",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Desenha um site de portfólio do zero no Figma: formas, texto, frames, auto layout, componentes, versão responsiva e protótipo interativo.",
    bestFor:
      "Quem nunca abriu o Figma e precisa desenhar antes de codar ou ler o arquivo do time de design.",
    caveat:
      "Ensina a ferramenta, não o gosto: junte com hierarquia, tipografia e cor. Os vídeos são de 2025, em inglês com dublagem automática, e a tela pode ter mudado. O plano gratuito basta.",
    topicIds: ["fe-design-para-codigo", "fe-hierarquia-e-composicao", "fe-portfolio"],
  },
  {
    id: "fe-curso-ui-design-origamid",
    kind: "curso",
    title: "UI Design para Iniciantes",
    provider: "Origamid",
    url: "https://www.origamid.com/curso/ui-design-para-iniciantes/",
    lang: "pt-BR",
    cost: "pago",
    level: "base",
    focus:
      "Ensina espaço, tipografia, cor, imagem, navegação e formulários, passa por pesquisa e wireframe e desenha dois sites completos no Figma. São cerca de 17 horas de vídeo.",
    bestFor:
      "Quem programa e quer aprender a desenhar interface em português, com os motivos por trás de cada escolha.",
    caveat:
      "É pago, com algumas aulas abertas para você avaliar antes. As aulas são de 2022, então a tela do Figma já mudou, embora os princípios continuem. A parte de UX é curta.",
    topicIds: [
      "fe-hierarquia-e-composicao",
      "fe-tipografia",
      "fe-cor-e-contraste",
      "fe-ux-e-fluxos",
      "fe-tokens-e-sistema-de-design",
      "fe-portfolio",
    ],
  },
  {
    id: "fe-curso-ux-google",
    kind: "curso",
    title: "Google UX Design Certificate",
    provider: "Google (no Coursera)",
    url: "https://grow.google/certificates/ux-design/",
    lang: "en",
    cost: "pago",
    level: "base",
    focus:
      "Percorre o processo de UX: personas e jornadas, wireframes, protótipos, estudos de usabilidade e iteração, com projetos de portfólio ao longo de vários cursos.",
    bestFor:
      "Quem quer migrar para UX ou dividir decisões de produto com o design, e gosta de um programa guiado do começo ao fim.",
    caveat:
      "É longo, passa de 200 horas, e cobrado por assinatura: quem demora paga mais. Ensinado em inglês, com tradução automática. As promessas de vaga da página são dos Estados Unidos.",
    topicIds: [
      "fe-ux-e-fluxos",
      "fe-processo-criativo",
      "fe-critica-de-design",
      "fe-portfolio",
      "fe-acessibilidade",
    ],
  },

  // Visual avançado
  {
    id: "fe-curso-threejs-journey",
    kind: "curso",
    title: "Three.js Journey",
    provider: "Bruno Simon",
    url: "https://threejs-journey.com/",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Vai da primeira cena 3D no navegador a luz, materiais, modelos do Blender, física, shaders e otimização.",
    bestFor:
      "Quem conhece o básico de JavaScript e quer fazer da experiência 3D um diferencial, não um enfeite.",
    caveat:
      "É pago, com as primeiras aulas abertas, e passa de 90 horas de vídeo em inglês: só compensa se 3D fizer parte do seu trabalho. O curso de WebGPU e TSL é vendido à parte ou em pacote. Cena pesada trava celular fraco, então estude desempenho junto.",
    topicIds: ["fe-3d-na-web", "fe-svg-e-canvas", "fe-animacao-com-proposito", "fe-desempenho"],
  },
];
