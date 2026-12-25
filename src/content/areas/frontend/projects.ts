import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// 8 projetos de FE_PROJECTS, na mesma ordem. Título, nível, horas e tópicos vêm do blueprint.
export const PROJECTS: Project[] = [
  defineProject("fe-p01-dez-direcoes", {
    summary:
      "Um único problema de tela resolvido de dez jeitos no papel, dois deles levados até um protótipo e uma escolha defendida. Treina a parte que a IA não faz por você: produzir opções que discordam entre si e decidir com critério.",
    extraTopicIds: [
      "fe-pensamento-critico",
      "fe-hierarquia-e-composicao",
      "fe-ux-e-fluxos",
      "fe-texto-de-interface",
      "fe-critica-de-design",
    ],
    components: [
      "Papel e caneta grossa, para impedir detalhe cedo demais",
      "Um problema real e pequeno, por exemplo escolher o horário de uma consulta",
      "Prancha com vinte referências, metade de fora da web, com uma nota em cada",
      "Ferramenta de protótipo ou HTML e CSS simples para as duas finalistas",
      "Três pessoas dispostas a tentar a tarefa por cinco minutos",
    ],
    withoutHardware:
      "Bastam papel, celular para fotografar os esboços e navegador. Não é preciso saber programar: o protótipo pode ser clicável em ferramenta com plano gratuito ou montado com papel na mesa.",
    architecture: [
      "Enunciado de meia página: pessoa, momento, tarefa, conteúdo real com o caso mais longo e o que fica de fora.",
      "Dez esboços em rodadas curtas, cada um com um eixo diferente (tempo, mapa, texto, comparação, conversa), sem repetir a composição.",
      "Critérios escritos antes de avaliar, com peso, para não escolher pela aparência do desenho.",
      "Duas finalistas levadas a protótipo com o mesmo conteúdo e testadas com as mesmas pessoas em ordem alternada.",
    ],
    deliverables: [
      {
        id: "enunciado",
        text: "Enunciado de meia página com pessoa, momento, tarefa, conteúdo real e três critérios de escolha com peso.",
      },
      {
        id: "dez-esbocos",
        text: "Foto dos dez esboços, cada um com a ideia em uma frase e a referência que a provocou.",
      },
      {
        id: "dois-prototipos",
        text: "Dois protótipos com o mesmo conteúdo, com contraste medido e alvos de toque confortáveis no celular.",
      },
      {
        id: "teste-com-pessoas",
        text: "Registro do teste com três pessoas: se concluíram a tarefa, em quanto tempo e onde hesitaram.",
      },
      {
        id: "escolha-defendida",
        text: "Uma página defendendo a escolha, o que ela sacrifica e em que situação a outra venceria.",
      },
    ],
    proves:
      "Que você gera alternativas de verdade antes de se apegar à primeira, avalia por critério e explica uma decisão de design sem recorrer a gosto pessoal.",
    stretchGoals: [
      "Pedir dez direções a uma IA com o mesmo enunciado e marcar quais repetem as suas e quais são a mesma ideia com outra cor.",
      "Refazer o exercício com uma restrição dura, como uma tela sem nenhuma cor ou só com texto.",
      "Apresentar a defesa a alguém que discorde e registrar o argumento que fez você mudar algo.",
    ],
    safety:
      "Não fotografe nem cite pessoas do teste sem autorização. Use dados fictícios no conteúdo e registre a origem de cada referência.",
  }),

  defineProject("fe-p02-pagina-que-resiste", {
    summary:
      "Uma página de conteúdo real, em HTML e CSS, que continua legível e utilizável quando o texto cresce, o zoom dobra, o mouse some, a tela encolhe e o CSS não carrega. Beleza aqui é não quebrar.",
    extraTopicIds: [
      "fe-css-fundamentos",
      "fe-formularios",
      "fe-css-moderno",
      "fe-acessibilidade",
      "fe-desempenho",
      "fe-como-o-navegador-monta-a-tela",
    ],
    components: [
      "Um editor de código e dois navegadores de motores diferentes",
      "Conteúdo verdadeiro de um serviço local, evento ou oficina, com um formulário",
      "Lista de maus-tratos escrita antes de começar",
      "Leitor de tela do sistema operacional",
      "Extensão ou ferramenta de verificação automática de acessibilidade",
    ],
    withoutHardware:
      "Funciona em qualquer computador com navegador. Sem celular à mão, use o modo de dispositivo do DevTools, mas teste pelo menos uma vez num aparelho emprestado: teclado virtual e toque mudam a página.",
    architecture: [
      "HTML que faz sentido sem CSS: títulos em ordem, regiões, lista, tabela quando houver comparação e formulário com rótulos visíveis.",
      "Layout com flex, grid e container queries, com medidas intrínsecas em vez de larguras fixas e sem altura travada em bloco de texto.",
      "Tamanhos de letra e espaço que acompanham a preferência da pessoa, com unidade relativa.",
      "Bateria de maus-tratos repetida a cada mudança, com o resultado anotado numa tabela.",
    ],
    deliverables: [
      {
        id: "pagina-publicada",
        text: "Página publicada num endereço aberto, com conteúdo real e formulário que valida e explica o erro.",
      },
      {
        id: "tabela-de-maus-tratos",
        text: "Tabela com texto três vezes maior, zoom de 200 e 400 por cento, 320 px de largura, só teclado, sem CSS e sem imagem: o que quebrou e como foi resolvido.",
      },
      {
        id: "verificacao-de-acessibilidade",
        text: "Resultado da verificação automática e do roteiro manual com leitor de tela, incluindo o que a ferramenta não viu.",
      },
      {
        id: "medicao",
        text: "Medição de LCP e CLS em rede lenta e de INP com CPU reduzida, usando o formulário, com a maior melhoria feita e o número antes e depois.",
      },
      {
        id: "decisao-de-layout",
        text: "Nota defendendo uma decisão de layout: a alternativa testada, o que ela quebrava e por que a escolhida aguenta.",
      },
    ],
    proves:
      "Que você domina a base: estrutura com significado, layout que se adapta ao conteúdo e o hábito de testar o caso difícil antes de dizer que terminou.",
    stretchGoals: [
      "Traduzir a página para um idioma de palavras longas e para um escrito da direita para a esquerda, usando propriedades lógicas.",
      "Acrescentar folha de impressão que caiba em uma página de papel.",
      "Pedir a mesma página a uma IA, aplicar a mesma bateria e comparar as duas tabelas.",
    ],
  }),

  defineProject("fe-p03-sistema-visual", {
    summary:
      "Um sistema visual pequeno e com opinião: tokens com nome por função, tipografia, cor em dois temas, de seis a oito componentes e um guia que ensina outra pessoa, ou uma IA, a usá-lo sem perguntar nada.",
    extraTopicIds: [
      "fe-hierarquia-e-composicao",
      "fe-componentes-e-estilo",
      "fe-design-para-codigo",
      "fe-repertorio-e-referencias",
      "fe-acessibilidade",
      "fe-desempenho",
    ],
    components: [
      "Arquivo de tokens, em CSS ou no formato aberto DTCG, com um conversor",
      "Duas famílias tipográficas com licença conferida e acentos do português",
      "Primitivos acessíveis para menu e janela, se você não quiser escrevê-los",
      "Rota de catálogo própria ou Storybook",
      "Verificador de contraste",
    ],
    withoutHardware:
      "Um computador comum com Node.js e navegador basta. O Figma é opcional: o sistema pode nascer direto no código, com o catálogo servindo de documento visual.",
    architecture: [
      "Três camadas de tokens: valor bruto, função (`texto-discreto`, `fundo-elevado`) e componente, com o tema trocando só a camada de função.",
      "Princípios curtos ligados ao assunto escolhido, cada um com um exemplo do que ele proíbe.",
      "Componentes com API pequena, sem margem externa e com todos os estados visíveis no catálogo.",
      "Checagem automática que reprova valor de cor ou espaço escrito fora dos tokens.",
      "Guia em que cada componente diz quando usar, quando não usar e o que fazer no lugar.",
    ],
    deliverables: [
      {
        id: "tokens-em-dois-temas",
        text: "Tokens publicados com tema claro e escuro, e tabela de contraste de todos os pares de texto e fundo.",
      },
      {
        id: "catalogo",
        text: "Catálogo com seis a oito componentes em todos os estados, inclusive texto muito longo e largura de 280 px.",
      },
      {
        id: "guia-de-uso",
        text: "Guia de uso com regra, motivo e contraexemplo para cada componente e para a escala tipográfica.",
      },
      {
        id: "tela-feita-por-outra-pessoa",
        text: "Uma tela montada por outra pessoa, ou por uma IA, só com o guia, e a lista do que ela não entendeu.",
      },
      {
        id: "decisoes-registradas",
        text: "Registro de três decisões defendidas: letra, cor de destaque e densidade, com a alternativa recusada em cada uma.",
      },
      {
        id: "peso-do-sistema",
        text: "Medição do CSS e das letras enviados na primeira visita, com o efeito no LCP antes e depois de ajustar.",
      },
    ],
    proves:
      "Que você transforma gosto em regra utilizável por outros, com nomes que sobrevivem à troca de tema e acessibilidade conferida par a par.",
    stretchGoals: [
      "Acrescentar um terceiro tema de alto contraste sem tocar nos componentes.",
      "Criar uma skill curta que ensine a IA a usar o sistema e comparar telas feitas com e sem ela.",
      "Sincronizar os tokens com variáveis do Figma e demonstrar uma mudança percorrendo o caminho inteiro.",
    ],
  }),

  defineProject("fe-p04-componente-acessivel", {
    summary:
      "Um combobox (campo que filtra e escolhe numa lista) escrito do zero em TypeScript, seguindo o padrão do W3C, com teclado completo, leitor de tela e testes. É um dos componentes mais difíceis da web e ensina a respeitar os outros.",
    extraTopicIds: [
      "fe-javascript-essencial",
      "fe-assincrono-e-rede",
      "fe-ferramentas-e-build",
      "fe-acessibilidade",
      "fe-testes-de-interface",
    ],
    components: [
      "Projeto Vite com TypeScript em modo estrito e nenhum pacote de interface",
      "Padrão de combobox do guia APG do W3C",
      "Lista de dados com pelo menos quinhentos itens e acentos, como os municípios de um estado",
      "Testes no navegador com Playwright ou Vitest",
      "Pelo menos um leitor de tela",
    ],
    withoutHardware:
      "Roda em qualquer computador com Node.js. Os leitores de tela NVDA (Windows), VoiceOver (macOS) e Orca (Linux) não têm custo de licença. Se só houver um sistema, registre quais combinações ficaram sem teste.",
    architecture: [
      "Estado descrito por união discriminada (fechado, aberto, filtrando, vazio, erro) e transições numa função pura, testada sem DOM.",
      "Foco sempre no campo, com o item ativo indicado por `aria-activedescendant`, e lista ligada por `aria-controls`.",
      "Filtro que ignora acento e caixa, com opção de busca remota que cancela o pedido anterior.",
      "Avisos de quantidade de resultados numa região de status, sem repetir a cada letra.",
      "Função `destroy()` que remove ouvintes e permite várias instâncias na mesma página.",
    ],
    deliverables: [
      {
        id: "componente",
        text: "Componente em TypeScript, sem dependência de interface, com página de demonstração que inclui lista vazia, erro e item desabilitado.",
      },
      {
        id: "tabela-de-teclado",
        text: "Tabela de cada tecla do padrão com o comportamento esperado, o obtido e o teste automático correspondente.",
      },
      {
        id: "testes",
        text: "Testes por papel e nome acessível cobrindo teclado, filtro com acento, resposta fora de ordem e remoção do componente.",
      },
      {
        id: "relato-de-leitor-de-tela",
        text: "Relato do uso com leitor de tela: o que foi anunciado em cada passo e o que precisou mudar.",
      },
      {
        id: "medicao-e-decisao",
        text: "Medição do tempo de resposta ao digitar com a lista cheia e nota defendendo quando usar este componente, um `<select>` ou um campo com `<datalist>`.",
      },
    ],
    proves:
      "Que você entende DOM, foco, eventos e tipos a ponto de construir o que normalmente se importa pronto, e sabe dizer quando não vale construir.",
    stretchGoals: [
      "Suportar escolha múltipla com remoção por teclado, sem quebrar o anúncio do leitor de tela.",
      "Empacotar como elemento personalizado e usar a mesma peça numa página React.",
      "Comparar com a versão de uma biblioteca de primitivos e listar três detalhes que ela trata e você não tratava.",
    ],
  }),

  defineProject("fe-p05-painel-de-dados", {
    summary:
      "Um painel com dados públicos em Next.js, com filtros na URL, leitura no servidor, uma alteração protegida e desempenho medido. A pergunta que ele responde vem antes de qualquer gráfico.",
    extraTopicIds: [
      "fe-react-fundamentos",
      "fe-estado-e-efeitos",
      "fe-componentes-e-estilo",
      "fe-typescript",
      "fe-visualizacao-de-dados",
      "fe-testes-de-interface",
      "fe-seguranca-no-front",
      "fe-acessibilidade",
    ],
    components: [
      "Next.js com TypeScript estrito e o seu conjunto de componentes",
      "Conjunto de dados públicos com alguns milhares de linhas e licença conferida",
      "Banco de dados pequeno, que pode ser SQLite local; com driver síncrono (`better-sqlite3`, `node:sqlite`) e `cacheComponents` ligado, chame `await io()` antes da consulta, dentro de `<Suspense>`, senão a leitura é feita no build e fica congelada",
      "Playwright para os testes e o relatório de desempenho do navegador",
      "Contêiner no próprio computador ou hospedagem com plano gratuito e banco externo, porque em função sem servidor o arquivo do SQLite não persiste",
    ],
    withoutHardware:
      "Um computador com Node.js basta: banco em arquivo, dados baixados e servidor local. Publicar é desejável, mas o projeto pode ser avaliado rodando a versão de produção na sua máquina com rede limitada pelo DevTools. Confira a gravação com `next build` e `next start`, não só com `next dev`.",
    architecture: [
      "Política de dados escrita: para cada consulta, quem vê, quanto pode envelhecer e o que a invalida.",
      "Leitura em componentes de servidor, com a casca da página pronta e as partes lentas chegando em fluxo com espaço reservado.",
      "Filtros, ordenação e página na URL, validados no servidor antes da consulta.",
      "Interação de cliente só nas folhas: filtro, detalhe do gráfico e botão de anotação.",
      "Ação de servidor para salvar uma anotação, com autenticação, permissão, validação e resposta otimista que se desfaz.",
      "Todo gráfico acompanhado de tabela equivalente e de uma frase com a conclusão.",
    ],
    deliverables: [
      {
        id: "painel",
        text: "Painel funcionando com a pergunta principal respondida na primeira tela e estados de vazio, espera e erro desenhados.",
      },
      {
        id: "politica-de-dados",
        text: "Tabela com a política de cada dado e a demonstração de que uma alteração aparece para quem a fez na hora.",
      },
      {
        id: "testes-de-uso",
        text: "Testes de ponta a ponta do filtro, da anotação com falha do servidor e da tentativa de alterar o registro de outra pessoa.",
      },
      {
        id: "acessibilidade",
        text: "Roteiro por teclado e leitor de tela, com o gráfico compreensível sem ver as cores.",
      },
      {
        id: "relatorio-de-desempenho",
        text: "Relatório com LCP e CLS em rede lenta, INP com CPU reduzida durante o uso do filtro e tamanho do JavaScript, antes e depois de três melhorias.",
      },
      {
        id: "decisao-de-arquitetura",
        text: "Registro defendendo onde passou a fronteira entre servidor e navegador e uma alternativa que foi medida e recusada.",
      },
    ],
    proves:
      "Que você constrói uma aplicação React completa, decide o que roda em cada lado, protege a alteração de dados e sustenta com números que ela é rápida.",
    stretchGoals: [
      "Acrescentar uma visão salva e compartilhável, com o mesmo resultado para quem abrir o link.",
      "Colocar limite de tamanho do pacote no CI e mostrar uma mudança sendo barrada.",
      "Fazer a tabela funcionar com cem mil linhas sem travar a digitação do filtro.",
    ],
    safety:
      "Confira a licença e a data dos dados e cite a fonte na tela. Não publique dado pessoal, mesmo que esteja num arquivo aberto, e mantenha credenciais só no servidor.",
  }),

  defineProject("fe-p06-tela-dirigida", {
    summary:
      "Uma tela, um briefing e três direções de arte produzidas com IA até o fim, comparadas com pessoas e defendidas por escrito. O resultado importa menos do que o registro de como você saiu do visual genérico.",
    extraTopicIds: [
      "fe-briefing-para-ia",
      "fe-claude-code-no-front",
      "fe-repertorio-e-referencias",
      "fe-hierarquia-e-composicao",
      "fe-tipografia",
      "fe-critica-de-design",
      "fe-acessibilidade",
    ],
    components: [
      "Claude Code ou outro agente de código que consiga abrir o navegador",
      "Briefing de uma página com conteúdo real e casos extremos",
      "Dez referências ligadas ao assunto, a maioria de fora da web",
      "Script de captura com Playwright em três larguras",
      "Uma skill curta escrita por você, com o critério de crítica",
    ],
    withoutHardware:
      "Um computador com navegador e acesso a um assistente que gere HTML basta. Sem agente no terminal, cole o código à mão, capture a tela pelo navegador e anexe a imagem na conversa: o ciclo é mais lento, mas é o mesmo.",
    architecture: [
      "Versão zero sem direção, guardada como referência do que o modelo faz sozinho.",
      "Três planos que discordam na ideia, cada um com um condutor diferente (número, imagem, texto), paleta, letras, composição, gesto único e sacrifício, comparados em esboço cinza e criticados antes de virar código.",
      "Uma cópia de trabalho do Git por direção, com dependências instaladas em cada uma, os mesmos dados, o mesmo briefing, os mesmos testes e um `DIRECAO.md` próprio, que o prompt de código manda ler; a estrutura do HTML pode mudar, porque a composição faz parte da direção.",
      "Rodadas de captura com no máximo três correções, registradas com critério, mudança e o que piorou.",
      "Comparação final às cegas, com tarefa e lembrança, e não com pergunta de preferência.",
    ],
    deliverables: [
      {
        id: "briefing-e-referencias",
        text: "Briefing e prancha de referências, com o que foi tirado de cada uma e o que foi ignorado.",
      },
      {
        id: "tres-direcoes",
        text: "Três telas funcionando com conteúdo real em 360 e 1280 px, cada uma com o seu `DIRECAO.md`, mais a versão zero para comparação.",
      },
      {
        id: "diario-de-rodadas",
        text: "Diário das rodadas com capturas, achados, correções escolhidas e pelo menos uma volta atrás.",
      },
      {
        id: "teste-as-cegas",
        text: "Teste com cinco pessoas: tarefa concluída, assunto adivinhado sem a marca e o que lembraram depois.",
      },
      {
        id: "conferencia-tecnica",
        text: "Contraste, teclado, movimento reduzido, LCP e CLS conferidos nas três, com a medida anotada.",
      },
      {
        id: "defesa-da-escolha",
        text: "Defesa de uma página: por que esta, o que ela sacrifica, o que veio da IA e o que foi decisão sua.",
      },
    ],
    proves:
      "Que você dirige a IA em vez de aceitar a primeira tela, reconhece o padrão genérico, melhora por critério e responde por cada decisão visual.",
    stretchGoals: [
      "Combinar a estrutura de uma direção com o gesto de outra e verificar se o resultado vence as três.",
      "Rodar o mesmo briefing três vezes com a sua skill e três sem ela e pedir que alguém compare sem saber a origem.",
      "Transformar a direção escolhida em tokens e aplicar numa segunda tela do mesmo produto.",
    ],
    safety:
      "Confira a licença de letras e imagens, declare o que foi gerado por IA e não imite a identidade de marca, artista ou estúdio existente. Antes de ligar o navegador ao agente, use um perfil sem contas abertas.",
  }),

  defineProject("fe-p07-copiloto", {
    summary:
      "Um copiloto dentro de um produto pequeno seu: responde em fluxo, mostra de onde tirou a informação, propõe alterações, só executa com aprovação e permite desfazer. O foco é a confiança de quem usa, não a esperteza do modelo.",
    extraTopicIds: [
      "fe-chat-e-copilotos",
      "fe-interface-generativa",
      "fe-dados-e-mutacoes",
      "fe-assincrono-e-rede",
      "fe-ux-e-fluxos",
      "fe-texto-de-interface",
      "fe-seguranca-no-front",
      "fe-testes-de-interface",
      "fe-acessibilidade",
    ],
    components: [
      "Aplicação própria com dados fictícios que possam ser alterados, como tarefas ou agenda",
      "API de um modelo de linguagem com chave guardada no servidor e limite de gasto configurado",
      "Conjunto de documentos curtos e versionados que servem de fonte",
      "Registro de ações com o estado anterior de cada item",
      "Modelo simulado, que devolve respostas gravadas, para os testes",
    ],
    withoutHardware:
      "Dá para fazer quase tudo com o modelo simulado: um servidor local que envia respostas gravadas em pedaços, com atraso e falha. Use a API real só na etapa final, com poucos casos, ou um modelo aberto rodando no próprio computador, se ele aguentar.",
    architecture: [
      "Rota de servidor que chama o modelo, envia a resposta em fluxo e aceita interrupção da pessoa a qualquer momento.",
      "Conversa descrita por estados explícitos: esperando, escrevendo, pedindo aprovação, executando, interrompida, com erro.",
      "Citação que abre o trecho exato da fonte, e texto honesto quando não há fonte para a afirmação.",
      "Ferramenta de leitura liberada e ferramenta de alteração sempre com prévia do antes e depois, aprovação e registro.",
      "Desfazer que restaura o estado anterior e trata o caso em que outra pessoa mudou o item nesse intervalo.",
      "Conteúdo de documento e resposta do modelo tratados como texto não confiável, sem HTML solto e com permissão checada no servidor.",
    ],
    deliverables: [
      {
        id: "copiloto-funcionando",
        text: "Copiloto dentro do produto, com resposta em fluxo, botão de parar, nova tentativa e edição do pedido.",
      },
      {
        id: "fontes-verificaveis",
        text: "Vinte perguntas de avaliação com a fonte esperada, incluindo cinco que não têm resposta nos documentos.",
      },
      {
        id: "aprovacao-e-desfazer",
        text: "Fluxo de aprovação com prévia, recusa, aprovação parcial e desfazer, coberto por testes de ponta a ponta.",
      },
      {
        id: "teste-de-ataque",
        text: "Teste com um documento que contém instrução maliciosa e a evidência de que nenhuma alteração ocorreu sem aprovação.",
      },
      {
        id: "acessibilidade-do-fluxo",
        text: "Uso completo por teclado e leitor de tela, com o anúncio da resposta sem interromper a cada palavra.",
      },
      {
        id: "medicao-e-defesa",
        text: "Medição do tempo até a primeira palavra, da taxa de recusa e de desfazer num teste com cinco pessoas, e defesa de quais ações exigem aprovação.",
      },
    ],
    proves:
      "Que você projeta e constrói interface de IA em que a pessoa entende o que aconteceu, confere a origem e mantém o controle, inclusive quando o modelo erra.",
    stretchGoals: [
      "Trocar a resposta em texto por um componente de interface quando o caso pedir, com alternativa em texto.",
      "Criar um painel com as recusas e os desfazeres da semana e usar o resultado para mudar uma regra.",
      "Comparar dois modelos com a mesma avaliação e defender a troca ou a permanência.",
    ],
    safety:
      "Nunca exponha a chave da API no navegador. Configure limite de gasto e de uso por pessoa, use dados fictícios e avise que há IA respondendo. Não ligue o copiloto a sistema real antes de passar no teste de ataque.",
  }),

  defineProject("fe-p08-historia-visual", {
    summary:
      "Uma reportagem visual interativa, publicada e medida, sobre um assunto que você pesquisou. Texto, dados e movimento contam a mesma história, com fonte para cada número e uma versão que funciona sem animação. É a peça de abertura do portfólio.",
    extraTopicIds: [
      "fe-animacao-com-proposito",
      "fe-svg-e-canvas",
      "fe-3d-na-web",
      "fe-direcao-de-arte-com-ia",
      "fe-iterar-com-captura",
      "fe-desempenho",
      "fe-acessibilidade",
      "fe-busca-e-metadados",
      "fe-publicar-e-medir",
      "fe-portfolio",
    ],
    components: [
      "Tema com pergunta clara e um conjunto de dados públicos de licença conferida",
      "Biblioteca de gráficos ou SVG escrito à mão",
      "API de animação do navegador ou biblioteca de movimento, só onde houver motivo",
      "Domínio ou endereço de hospedagem gratuita",
      "Medição de uso que respeite a privacidade e relatório de Core Web Vitals",
    ],
    withoutHardware:
      "Um computador comum e um celular intermediário bastam, e o celular é o aparelho mais importante do teste. Cena em 3D é opcional: se a sua máquina não aguenta, provavelmente a de quem lê também não.",
    architecture: [
      "Roteiro antes da tela: pergunta, três viradas, conclusão e o que o leitor deve lembrar no dia seguinte.",
      "Planilha de checagem em que cada afirmação tem fonte, data de acesso e quem conferiu, inclusive o que foi rascunhado com IA.",
      "HTML com a história completa em texto e dados em tabela; gráfico e movimento entram por cima.",
      "Rolagem que conduz sem sequestrar: a pessoa pode parar, voltar, pular e usar o teclado.",
      "Versão de movimento reduzido desenhada de propósito, com quadros parados que contam o mesmo.",
      "Orçamento de desempenho definido no começo e verificado a cada publicação.",
    ],
    deliverables: [
      {
        id: "historia-publicada",
        text: "História no ar, com metadados, imagem de compartilhamento, autoria, data, fontes e nota sobre o uso de IA.",
      },
      {
        id: "planilha-de-checagem",
        text: "Planilha de checagem com fonte para cada número e a lista do que foi cortado por falta de confirmação.",
      },
      {
        id: "versao-sem-movimento",
        text: "Versão de movimento reduzido e leitura completa por teclado e leitor de tela, testadas e registradas.",
      },
      {
        id: "medicao-de-desempenho",
        text: "LCP, INP e CLS medidos num celular intermediário dentro dos limites recomendados, com a otimização mais importante explicada.",
      },
      {
        id: "medicao-de-leitura",
        text: "Duas semanas de medição: até onde as pessoas chegam, onde param e uma mudança feita por causa disso.",
      },
      {
        id: "estudo-de-caso",
        text: "Estudo de caso para o portfólio com três decisões defendidas, uma direção abandonada e o que você faria diferente.",
      },
    ],
    proves:
      "Que você leva um projeto da pergunta à publicação: apura, dirige, constrói, mede e corrige. É a conversa que uma entrevista de front-end quer ter.",
    stretchGoals: [
      "Traduzir a história e verificar o que quebra em texto, número e data.",
      "Adaptar para um segundo formato, como vídeo curto ou carrossel, sem perder a ressalva dos dados.",
      "Pedir revisão a alguém que entende do assunto e publicar as correções com data.",
    ],
    safety:
      "Confira a licença de dados, letras, imagens e sons. Não exponha pessoas identificáveis, evite flashes (critério 2.3.1 da WCAG) e informe o que é medido na página.",
  }),
];
