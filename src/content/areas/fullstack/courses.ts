import type { Course } from "@/domain/content";

/** Sites de quem oferece os cursos: valem só para cursos (ADR 0010). */
export const COURSE_DOMAINS: readonly string[] = [
  "crunchydata.com", // Crunchy Data: tutoriais de PostgreSQL no navegador.
  "cursoemvideo.com", // Curso em Vídeo: página oficial dos cursos do professor Gustavo Guanabara.
  "freecodecamp.org", // freeCodeCamp: currículo aberto e provas gratuitas.
  "fullstackopen.com", // Full Stack Open: página oficial do curso da Universidade de Helsinque.
  "theodinproject.com", // The Odin Project: página oficial da trilha.
  "totaltypescript.com", // Total TypeScript: tutorial gratuito de TypeScript.
];

/**
 * Cursos da área, conferidos na página de quem oferece em 2026-12-28. Sem preço: a página oficial é a fonte.
 * Os do freeCodeCamp só montam a página com JavaScript: os módulos foram lidos no repositório público do projeto.
 */
export const COURSES: Course[] = [
  // --- Para começar, em português ---
  {
    id: "fs-curso-guanabara-javascript",
    kind: "curso",
    title: "JavaScript, do Curso em Vídeo",
    provider: "Curso em Vídeo",
    url: "https://www.cursoemvideo.com/curso/javascript/",
    lang: "pt-BR",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Quarenta horas em vídeo, do primeiro comando a funções, passando por condição, repetição e a página reagindo ao que a pessoa faz.",
    bestFor:
      "Quem travou em `fs-regra-em-javascript` e aprende melhor vendo alguém digitar. Pare quando conseguir escrever sozinho a regra do horário que não se cruza e volte para a primeira fatia.",
    caveat:
      "Fica no navegador: não há servidor, banco, módulos em arquivos separados nem `async`. Pede cadastro, e o certificado é pago. Assistir sem escrever junto rende pouco.",
    topicIds: ["fs-regra-em-javascript", "fs-pagina-que-recolhe-dados"],
  },
  {
    id: "fs-curso-guanabara-git",
    kind: "curso",
    title: "Git e GitHub, do Curso em Vídeo",
    provider: "Curso em Vídeo",
    url: "https://www.cursoemvideo.com/curso/curso-de-git-e-github/",
    lang: "pt-BR",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Treze aulas sobre versões de um projeto: repositório local e remoto pelo GitHub Desktop, clone, ramos, issues, Markdown e publicação de página simples.",
    bestFor:
      "Quem nunca usou Git e se assusta com o terminal. Dá a ideia de versão, ramo e repositório antes dos comandos de `fs-oficina-pronta`.",
    caveat:
      "Boa parte passa pelo programa com janelas, então os comandos precisam ser praticados à parte. Não trata de pull request com testes automáticos, que esta área usa da parada 9 em diante. O certificado é pago.",
    topicIds: ["fs-oficina-pronta"],
  },
  {
    id: "fs-curso-ms-introducao-ao-github",
    kind: "curso",
    title: "Introdução ao GitHub",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/modules/introduction-to-github/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Módulo curto de oito unidades, em texto, sobre repositório, ramo, commit, pull request e colaboração, com um exercício no próprio GitHub e uma avaliação no fim.",
    bestFor:
      "Quem já registra commits na própria máquina e quer entender o pull request antes de proteger o ramo principal do projeto.",
    caveat:
      "Pede conta no GitHub para o exercício. É introdução: resolver conflito, desfazer engano e montar a conferência automática ficam para depois.",
    topicIds: ["fs-oficina-pronta", "fs-da-mudanca-ao-ar"],
  },
  // --- Caminhos longos ---
  {
    id: "fs-curso-full-stack-open",
    kind: "formacao",
    title: "Full Stack Open, versão em português",
    provider: "Universidade de Helsinque",
    url: "https://fullstackopen.com/ptbr/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Uma aplicação levada da tela em React ao servidor em Node, com banco, testes e login, por meio de exercícios entregues a cada parte.",
    bestFor:
      "Quem terminou a parada 3 e quer repetir o percurso com outra pilha e outra voz. As partes 0 a 5 estão em português e cobrem a tela, o servidor, os testes e o login.",
    caveat:
      "Pede que você já programe com desenvoltura. Da parte 6 em diante a página avisa que o texto está só em inglês, e a tradução pode ficar atrás do original. O banco das primeiras partes não é relacional: restrição, transação e junção você estuda por fora.",
    topicIds: [
      "fs-tela-em-componentes",
      "fs-servidor-que-responde",
      "fs-pedido-bem-desenhado",
      "fs-sessao-por-dentro",
      "fs-fluxo-no-navegador",
    ],
  },
  {
    id: "fs-curso-odin-full-stack",
    kind: "formacao",
    title: "Full Stack JavaScript: Databases e NodeJS",
    provider: "The Odin Project",
    url: "https://www.theodinproject.com/paths/full-stack-javascript",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Trilha aberta em sete cursos. Os que interessam aqui são o de banco, bem curto, e o de Node, com Express, PostgreSQL, login, API e nove projetos.",
    bestFor:
      "Quem já faz telas e quer construir o outro lado com projetos, inclusive um de API separada da tela, sem o framework escondendo o caminho.",
    caveat:
      "Em inglês, só leitura e projeto, sem correção de professor. A parte de banco é breve para o que o produto cobra: use junto os tópicos da parada 2. Quem está começando faz antes o Foundations, no mesmo site.",
    topicIds: [
      "fs-servidor-que-responde",
      "fs-guardar-em-tabela",
      "fs-escolher-a-costura",
      "fs-sessao-por-dentro",
    ],
  },
  {
    id: "fs-curso-cs50-web",
    kind: "curso",
    title: "CS50's Web Programming with Python and JavaScript",
    provider: "Universidade Harvard",
    url: "https://cs50.harvard.edu/web/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "intermediario",
    focus:
      "Nove semanas em vídeo com projetos: HTML e CSS, Git, Python, Django, SQL e migrações, JavaScript, interface, testes com integração contínua e, por fim, escala e segurança.",
    bestFor:
      "Quem quer ver a mesma fatia feita com um framework que traz tudo pronto, administração inclusive. Comparar o Django com a pilha daqui ajuda muito em `fs-escolher-a-pilha`.",
    caveat:
      "Em inglês e com Python no servidor: nada de TypeScript de ponta a ponta. Supõe o CS50 anterior ou experiência com programação. Estudar é gratuito; o certificado verificado, pelo edX, é pago.",
    topicIds: [
      "fs-escolher-a-pilha",
      "fs-migracao-junto-do-codigo",
      "fs-formulario-de-ponta-a-ponta",
      "fs-da-mudanca-ao-ar",
    ],
  },
  {
    id: "fs-curso-fcc-full-stack",
    kind: "certificacao",
    title: "Certified Full-Stack Developer Curriculum",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/full-stack-developer-v9/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Prova final que reúne as certificações do site: páginas, JavaScript, bibliotecas de tela, Python, banco relacional e servidor com APIs.",
    bestFor:
      "Quem gosta de meta com nome e quer um comprovante gratuito para o fim de um caminho longo, feito por etapas que já valem sozinhas.",
    caveat:
      "Em 28/12/2026, o repositório do projeto ainda marcava a prova final como em desenvolvimento: confira na página antes de planejar. Exige as certificações anteriores e está em inglês. Certificado não substitui um produto no ar.",
    topicIds: ["fs-produto-no-portfolio", "fs-entrevista-full-stack"],
  },
  // --- Tela e TypeScript ---
  {
    id: "fs-curso-total-typescript-iniciante",
    kind: "curso",
    title: "Beginner's TypeScript",
    provider: "Total TypeScript",
    url: "https://www.totaltypescript.com/tutorials/beginners-typescript",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Dezoito lições de resolver e conferir: tipo de variável, função, objeto e erro, com o hábito de procurar a resposta na documentação.",
    bestFor:
      "Quem já escreve JavaScript e quer destravar os erros vermelhos do editor em duas ou três sessões curtas, junto de `fs-tipos-nos-dois-lados`.",
    caveat:
      "Em inglês, e o site também vende cursos maiores. Fica no tipo: conferir o que chega pela rede é outro assunto, e está no tópico do esquema.",
    topicIds: ["fs-tipos-nos-dois-lados"],
  },
  {
    id: "fs-curso-next-react-foundations",
    kind: "curso",
    title: "React Foundations",
    provider: "Next.js Learn",
    url: "https://nextjs.org/learn/react-foundations",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Um projeto pequeno que começa em JavaScript puro, passa para React e termina em Next.js, mostrando o que cada passagem resolve.",
    bestFor:
      "Quem fez a primeira fatia à mão e está entrando na parada 3. A ordem é a mesma daqui: primeiro sentir o trabalho manual, depois ver o que a ferramenta assume.",
    caveat:
      "Curto e em inglês. Não grava nada: formulário, banco e permissão não aparecem. Pede Node instalado e HTML, CSS e JavaScript básicos.",
    topicIds: ["fs-tela-em-componentes", "fs-onde-cada-parte-roda"],
  },
  {
    id: "fs-curso-next-dashboard",
    kind: "curso",
    title: "App Router: um painel com PostgreSQL",
    provider: "Next.js Learn",
    url: "https://nextjs.org/learn/dashboard-app",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Painel financeiro com banco, busca e página no endereço, envio aos poucos, gravação por função no servidor, erro, página não encontrada, validação e login.",
    bestFor:
      "Quem quer ver num projeto só as peças das paradas 3 a 5. Refaça depois com o seu domínio, trocando as faturas por reservas, e acrescente o que ele não faz.",
    caveat:
      "Em inglês, e o roteiro passa por contas no GitHub e na Vercel. Não trata de duas pessoas no mesmo horário, envio repetido nem separação entre clientes, que são o centro desta área.",
    topicIds: [
      "fs-lista-no-endereco",
      "fs-espera-vazio-e-recusa",
      "fs-formulario-de-ponta-a-ponta",
      "fs-invalidar-ao-gravar",
    ],
  },
  {
    id: "fs-curso-web-dev-forms",
    kind: "curso",
    title: "Learn Forms",
    provider: "web.dev, do Google",
    url: "https://web.dev/learn/forms",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Módulos curtos em texto sobre o elemento de formulário, campos, validação, preenchimento automático, acesso, segurança, endereço, pagamento e teste com pessoas.",
    bestFor:
      "Quem terminou o primeiro formulário e quer descobrir quanto o navegador já faz sozinho antes de escrever JavaScript para isso.",
    caveat:
      "Trata da metade que fica no navegador. A gravação, a recusa do banco e o clique repetido estão na parada 4. Em inglês e sem certificado.",
    topicIds: [
      "fs-pagina-que-recolhe-dados",
      "fs-formulario-de-ponta-a-ponta",
      "fs-erro-no-campo-certo",
    ],
  },
  // --- Banco e servidor ---
  {
    id: "fs-curso-cs50-sql",
    kind: "curso",
    title: "CS50's Introduction to Databases with SQL",
    provider: "Universidade Harvard",
    url: "https://cs50.harvard.edu/sql/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Consultar, relacionar, desenhar, gravar, criar visões, acelerar e crescer: sete blocos em vídeo com exercícios, começando em SQLite.",
    bestFor:
      "Quem chegou à parada 2 sem base de SQL. Faça os blocos de relacionar e desenhar antes de `fs-da-tela-as-tabelas` e o de otimizar junto da tela lenta.",
    caveat:
      "Em inglês. O PostgreSQL só entra no fim, então a restrição que impede horário cruzado, as migrações e a corrida entre dois pedidos ficam de fora. Enviar exercícios pede conta no edX; o certificado de lá é pago.",
    topicIds: ["fs-guardar-em-tabela", "fs-da-tela-as-tabelas", "fs-consulta-que-monta-a-tela"],
  },
  {
    id: "fs-curso-fcc-banco-relacional",
    kind: "certificacao",
    title: "Relational Databases",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/relational-databases-v9/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "PostgreSQL pelo terminal, com Bash e Git no mesmo pacote: oficinas guiadas, projetos como uma agenda de salão e uma prova no fim.",
    bestFor:
      "Quem quer ganhar mão no `psql` e no terminal ao mesmo tempo, digitando muito. A parte de Git serve de reforço para a parada 0.",
    caveat:
      "Em inglês, e boa parte do esforço é script de terminal, que esta área usa pouco. As oficinas rodam numa máquina virtual do GitHub Codespaces, que tem cota mensal. Não há tela nem servidor web.",
    topicIds: ["fs-guardar-em-tabela", "fs-regra-que-o-banco-segura", "fs-oficina-pronta"],
  },
  {
    id: "fs-curso-crunchy-postgres",
    kind: "curso",
    title: "Postgres Tutorials",
    provider: "Crunchy Data",
    url: "https://www.crunchydata.com/developers/tutorials",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Exercícios avulsos com um PostgreSQL aberto na própria página. Para esta área, os de restrição, transação, `LATERAL`, JSON, tempo, dinheiro e segurança por linha.",
    bestFor:
      "Quem quer experimentar um recurso em quinze minutos, sem instalar nada, antes de levá-lo para a migração do projeto.",
    caveat:
      "São peças soltas, em inglês, sem ordem de curso nem projeto. A empresa vende PostgreSQL, e isso aparece em parte dos textos. Repita no seu banco o que for usar.",
    topicIds: [
      "fs-regra-que-o-banco-segura",
      "fs-uma-acao-uma-transacao",
      "fs-hora-fuso-e-dinheiro",
      "fs-varios-clientes-um-banco",
    ],
  },
  {
    id: "fs-curso-fcc-servidor-e-apis",
    kind: "certificacao",
    title: "Back-End Development and APIs",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/back-end-development-and-apis-v9/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Node por dentro, HTTP, Express, API REST, tratamento de erro com parada limpa, WebSocket e autenticação, em oficinas curtas e projetos com prova final.",
    bestFor:
      "Quem gostou de `fs-servidor-que-responde` e quer mais horas com servidor em Node, sem tela, antes de entrar num framework.",
    caveat:
      "Em inglês. O login é ensinado com JWT, escolha diferente da sessão no banco que esta área defende para um produto só: compare os motivos. O PostgreSQL fica em outro curso do site.",
    topicIds: ["fs-servidor-que-responde", "fs-pedido-bem-desenhado", "fs-sala-nos-dois-sentidos"],
  },
  // --- Segurança, privacidade e testes ---
  {
    id: "fs-curso-portswigger",
    kind: "curso",
    title: "Web Security Academy",
    provider: "PortSwigger",
    url: "https://portswigger.net/web-security",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Textos e laboratórios vulneráveis no servidor deles. Para quem constrói, os de controle de acesso, CSRF, CORS, lógica de negócio, envio de arquivo e corrida entre pedidos.",
    bestFor:
      "Quem acabou de escrever `fs-ataque-na-costura` e quer sentir a falha do outro lado, para depois transformá-la em teste no próprio projeto.",
    caveat:
      "Em inglês, com conta gratuita para guardar o progresso. Pratique só no laboratório deles ou na sua máquina: testar site alheio sem autorização pode ser crime. O acervo é enorme, então escolha pelos seus tópicos.",
    topicIds: ["fs-ataque-na-costura", "fs-permissao-na-fatia-inteira", "fs-revisao-de-seguranca"],
  },
  {
    id: "fs-curso-web-dev-privacy",
    kind: "curso",
    title: "Learn Privacy",
    provider: "web.dev, do Google",
    url: "https://web.dev/learn/privacy",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Poucos módulos em texto: guardar só o dado necessário, terceiros na página, identificação do aparelho, criptografia e boas práticas.",
    bestFor:
      "Quem vai decidir o que medir e o que guardar, e quer perguntas prontas para fazer antes de criar mais uma coluna.",
    caveat:
      "Em inglês e sem a lei brasileira: LGPD, prazos e bases legais ficam por conta dos tópicos e da orientação jurídica. O curso é do Google, que também vive de anúncio; leia com isso em mente.",
    topicIds: ["fs-medir-uso-com-respeito", "fs-sair-exportar-e-excluir"],
  },
  {
    id: "fs-curso-web-dev-testing",
    kind: "curso",
    title: "Learn Testing",
    provider: "web.dev, do Google",
    url: "https://web.dev/learn/testing",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "O que é testar, onde o teste roda, que tipos existem, como decidir o que merece teste, componente em React com Vitest e o papel da análise estática.",
    bestFor:
      "Quem nunca escreveu um teste e quer vocabulário antes da lista de medos. A parte sobre o que testar conversa direto com a parada 8.",
    caveat:
      "Em inglês, e ainda há partes anunciadas como futuras na página. O exemplo principal é de tela: banco de verdade, corrida e recusa por papel você treina no projeto da suíte.",
    topicIds: ["fs-qual-teste-para-qual-medo", "fs-testar-a-acao-com-banco"],
  },
  // --- Publicação ---
  {
    id: "fs-curso-docker-workshop",
    kind: "curso",
    title: "Get started with Docker containers",
    provider: "Docker",
    url: "https://docs.docker.com/get-started/workshop/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Quatro partes práticas, pouco mais de uma hora: o que é um contêiner, rodar e inspecionar um, guardar dados em volume e subir aplicação com banco pelo Compose.",
    bestFor:
      "Quem sobe o PostgreSQL de estudo copiando o comando e quer entender o que ele faz antes de empacotar o próprio projeto.",
    caveat:
      "Em inglês. Escrever o `Dockerfile` fica em outro roteiro do mesmo site. Saúde, ordem de partida, migração e parada limpa não aparecem: estão em `fs-empacotar-o-conjunto`.",
    topicIds: ["fs-empacotar-o-conjunto"],
  },
  {
    id: "fs-curso-ms-github-actions",
    kind: "curso",
    title: "Automatizar seu fluxo de trabalho com o GitHub Actions, parte 1",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/paths/github-actions/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Quatro módulos em texto com exercício: criar uma automação, integração contínua, implantação e tarefas de repositório com script.",
    bestFor:
      "Quem tem testes que rodam na própria máquina e quer que eles decidam se o pull request pode entrar.",
    caveat:
      "O módulo de implantação usa o Azure, que pede conta: dá para pular sem perder o resto. Banco de serviço, prévia por pull request e volta ensaiada não fazem parte.",
    topicIds: ["fs-da-mudanca-ao-ar"],
  },
];
