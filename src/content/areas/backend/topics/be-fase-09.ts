import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_09: Topic[] = [
  defineTopic("be-portfolio-e-documentacao", {
    summary:
      "Mostrar o que você sabe com poucos projetos bem acabados: README que alguém consegue seguir, decisões registradas, API documentada, histórico de commits legível e demonstração que funciona sem explicação ao vivo.",
    why: "Quem avalia abre o repositório por poucos minutos. Dez projetos de tutorial dizem menos que um que sobe com um comando, tem teste, explica por que a fila existe e admite o que ficou de fora. Escrever essas decisões também prepara a entrevista, porque obriga você a justificar escolhas que tomou no automático.",
    subtopics: [
      {
        id: "be-portfolio-e-documentacao--escolher-poucos",
        text: "Escolher de dois a três projetos com problema real, regra de negócio própria e pelo menos um desafio de back-end (concorrência, mensageria, integração, IA com avaliação); arquivar o resto",
      },
      {
        id: "be-portfolio-e-documentacao--readme-util",
        text: "README que responde em ordem: que problema resolve, como rodar em um comando, como testar, desenho da arquitetura, decisões principais e limites conhecidos; testado numa máquina limpa",
      },
      {
        id: "be-portfolio-e-documentacao--registro-de-decisoes",
        text: "ADR (Architecture Decision Record, registro de decisão de arquitetura): contexto, opções, decisão e consequência em uma página; a decisão antiga não se apaga, é substituída por outra",
      },
      {
        id: "be-portfolio-e-documentacao--tipos-de-documentacao",
        text: "Quatro tipos de texto que não se misturam: tutorial, guia prático, referência e explicação; OpenAPI cobre a referência, o resto alguém precisa escrever",
      },
      {
        id: "be-portfolio-e-documentacao--historico-e-pull-requests",
        text: "Histórico como evidência: commits pequenos com mensagem no imperativo, pull requests com motivo e forma de testar, changelog para quem usa; nada de 'ajustes finais 3'",
      },
      {
        id: "be-portfolio-e-documentacao--honestidade-e-seguranca",
        text: "Honestidade e segurança: dizer o que foi feito com IA e o que você verificou, licença escolhida de propósito, nenhum segredo no histórico, dado de exemplo inventado e nada de código do empregador",
      },
      {
        id: "be-portfolio-e-documentacao--demonstracao",
        text: "Demonstração: coleção de requisições pronta, vídeo curto ou GIF, números medidos com o método descrito e, se houver ambiente no ar, limite de uso e dados descartáveis",
      },
    ],
    tools: [
      "GitHub com README de perfil",
      "Mermaid para diagramas versionados junto ao código",
      "springdoc-openapi para a referência da API",
      "Bruno ou arquivos `.http` com requisições de exemplo",
      "gitleaks para procurar segredo no histórico",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: sobre READMEs",
        url: "https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Diátaxis: os quatro tipos de documentação",
        url: "https://diataxis.fr/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: Architecture Decision Record",
        url: "https://martinfowler.com/bliki/ArchitectureDecisionRecord.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Mantenha um changelog",
        url: "https://keepachangelog.com/pt-BR/1.1.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "Escolha uma licença de código aberto",
        url: "https://choosealicense.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que leia o repositório como alguém que nunca o viu e relate onde parou, em vez de pedir 'um README bonito'. Texto gerado de uma vez costuma ter adjetivos demais e afirmações que o código não sustenta: confira cada promessa e escreva você as decisões, porque é sobre elas que vão perguntar.",
      prompt:
        "Você é uma pessoa desenvolvedora back-end avaliando este repositório por 5 minutos, sem falar comigo. README e estrutura de pastas:\n\n```text\n[cole o README e a saída de git ls-files]\n```\n\nTarefa: (1) diga o que entendeu do problema e do projeto em 3 linhas; (2) siga os passos de execução e aponte onde travaria, com o que está faltando; (3) liste as afirmações do texto que você não consegue confirmar pelos arquivos; (4) faça as 6 perguntas que você me faria numa entrevista sobre este projeto; (5) indique o que cortar. Regras: não reescreva o README; não invente funcionalidade; separe problema de clareza de problema técnico; se algo parecer texto genérico, cite a frase.",
    },
    challenge:
      "Escolha o seu melhor projeto e prepare-o para um desconhecido. Peça a uma pessoa que não o conhece para clonar, subir e testar sem a sua ajuda, enquanto você só anota onde ela para. Corrija e repita com outra pessoa. Entregue o README final, três ADRs de decisões reais, o diagrama, a varredura de segredos no histórico e as duas listas de tropeços, antes e depois.",
    mastery: [
      "Faz um desconhecido subir o projeto em menos de 10 minutos só com o README.",
      "Explica por escrito três decisões e a opção que foi descartada em cada uma.",
      "Mantém um histórico em que cada commit conta uma mudança.",
      "Declara limites e uso de IA sem esconder nem exagerar.",
    ],
    selfCheck: [
      {
        question: "Vale a pena publicar um projeto incompleto?",
        answer:
          "Vale, desde que o que existe funcione e o texto diga onde ele termina. Uma API com três rotas testadas, documentada e com uma lista honesta do que falta mostra mais critério que um sistema enorme que não compila. O que prejudica é prometer no README o que o código não faz: quem avalia encontra a diferença em minutos e passa a duvidar do restante.",
      },
      {
        question: "Já revoguei a chave que vazou. Ainda preciso reescrever o histórico do Git?",
        answer:
          "Em geral, não. Chave revogada não abre nada, e a documentação do GitHub recomenda reescrever só quando o dado não pode ser revogado, como informação pessoal. A reescrita muda os identificadores dos commits, atrapalha clones e pull requests abertos, e o conteúdo ainda pode estar em forks e em páginas guardadas em cache. Gaste o esforço em conferir, no serviço de origem, se alguém usou a chave e em colocar um verificador de segredos no commit e no pipeline.",
      },
    ],
  }),

  defineTopic("be-ingles-e-comunicacao-tecnica", {
    summary:
      "Ler documentação em inglês sem travar, escrever mensagens que resolvem o assunto na primeira leitura, participar de revisão de código e explicar um problema técnico para quem não é da área.",
    why: "A documentação original, os relatos de erro e boa parte das discussões estão em inglês, e a tradução chega atrasada ou nem chega. E em qualquer idioma, muito trabalho técnico se perde por comunicação: chamado sem passo para reproduzir, revisão agressiva, proposta que ninguém entendeu. Escrever com clareza é habilidade treinável e aparece todos os dias.",
    subtopics: [
      {
        id: "be-ingles-e-comunicacao-tecnica--ler-documentacao",
        text: "Leitura técnica: começar por referência e exemplo, tolerar palavra desconhecida, montar um vocabulário próprio com frases reais; o vocabulário de back-end é pequeno e se repete",
      },
      {
        id: "be-ingles-e-comunicacao-tecnica--escrever-em-ingles",
        text: "Escrita curta em inglês: mensagem de commit, título de issue, comentário de código e pull request; frases diretas, um assunto por parágrafo, verbo no início do título",
      },
      {
        id: "be-ingles-e-comunicacao-tecnica--pedir-ajuda",
        text: "Pedir ajuda bem: contexto, o que tentou, o que esperava, o que aconteceu, versão e exemplo mínimo que reproduz; muitas vezes a resposta aparece ao escrever",
      },
      {
        id: "be-ingles-e-comunicacao-tecnica--revisao-de-codigo",
        text: "Revisão de código: comentar o código e não a pessoa, separar bloqueio de sugestão, explicar o motivo e receber comentário sem defesa automática; pull request pequeno é revisado melhor",
      },
      {
        id: "be-ingles-e-comunicacao-tecnica--proposta-tecnica",
        text: "Proposta técnica de uma a duas páginas: problema, restrições, opções com custo, recomendação e o que faria mudar de ideia; a conclusão vem primeiro",
      },
      {
        id: "be-ingles-e-comunicacao-tecnica--falar-com-nao-tecnicos",
        text: "Falar com quem não é técnico: efeito para o usuário e para o prazo antes do mecanismo, analogia com cuidado, estimativa com faixa e suposições declaradas",
      },
      {
        id: "be-ingles-e-comunicacao-tecnica--incidente-e-pos-morte",
        text: "Comunicação em incidente e relatório posterior sem culpados: linha do tempo, impacto, causas que contribuíram e ações com responsável e prazo",
      },
    ],
    tools: [
      "Dicionário monolíngue e leitor com marcação de frases",
      "Anki para vocabulário em contexto",
      "Modelo de pull request e de issue no repositório",
      "Gravador de voz para treinar explicação",
      "Corretor ou LLM para revisar texto que você já escreveu",
    ],
    resources: [
      {
        kind: "curso",
        title: "Google: cursos de escrita técnica",
        url: "https://developers.google.com/tech-writing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: práticas de engenharia para revisão de código",
        url: "https://google.github.io/eng-practices/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Conventional Commits",
        url: "https://www.conventionalcommits.org/pt-br/v1.0.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: cultura de post-mortem",
        url: "https://sre.google/sre-book/postmortem-culture/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro, no idioma que for, e só depois peça revisão. Solicite que a IA aponte os três erros que mais atrapalham a compreensão e explique a regra, sem reescrever tudo: assim você aprende e o texto continua seu. Para conversar, use-a como parceira de entrevista em inglês, com correção só no fim.",
      prompt:
        "Atue como revisor de escrita técnica em inglês. Leitor do texto: [colega de equipe, mantenedor de projeto aberto ou gestor]. Objetivo: [o que quero que ele faça depois de ler]. Meu rascunho:\n\n```text\n[cole aqui]\n```\n\nTarefa: (1) diga em uma frase o que você entendeu que estou pedindo; se não for o meu objetivo, mostre a frase que desviou; (2) aponte no máximo 5 problemas, do que mais prejudica a compreensão ao menos, com a regra e um exemplo parecido, sem corrigir a minha frase; (3) espere minha segunda versão; (4) compare as duas e liste os erros que se repetem para eu estudar. Regras: preserve o meu tom; não acrescente informação técnica que eu não escrevi; se um termo técnico estiver errado, sinalize e cite onde conferir.",
    },
    challenge:
      "Durante quatro semanas, leia por dia uma página de documentação oficial em inglês e escreva um resumo de cinco linhas em inglês. No mesmo período, abra uma issue bem descrita ou melhore a documentação de um projeto aberto, revise dois pull requests e escreva uma proposta de uma página sobre uma mudança num projeto seu. Entregue os resumos da primeira e da última semana lado a lado, os links e a proposta, com o comentário de alguém que a leu.",
    mastery: [
      "Resolve uma dúvida pela documentação oficial em inglês, sem tradução automática.",
      "Abre uma issue que outra pessoa consegue reproduzir sem perguntar nada.",
      "Faz revisão com motivo, gravidade e alternativa em cada comentário.",
      "Explica uma falha técnica a um gestor em dois minutos, com impacto e próximo passo.",
    ],
    selfCheck: [
      {
        question: "Devo esperar ficar fluente para ler documentação em inglês?",
        answer:
          "Não. Leitura técnica exige um vocabulário limitado e muito repetido, e se aprende lendo. Comece pela documentação de algo que você já usa, porque o contexto preenche as lacunas. Use o tradutor para uma frase e não para a página inteira, e anote a expressão com o exemplo. A fala é outra habilidade, com outro treino, e pode evoluir em paralelo.",
      },
      {
        question: "Discordo de um pull request do colega mais experiente. Como comento?",
        answer:
          "Com pergunta ou evidência, sobre o código: 'Se duas requisições chegarem juntas aqui, as duas passam pela verificação? Consegui reproduzir com este teste.' Diga se considera bloqueio ou sugestão e proponha uma alternativa. Se a conversa passar de três idas e voltas, combine cinco minutos ao vivo e registre a conclusão no pull request. Experiência não torna ninguém imune a condição de corrida.",
      },
    ],
  }),

  defineTopic("be-entrevistas-de-back-end", {
    summary:
      "Preparar-se para as etapas comuns de um processo seletivo de back-end: conversa inicial, fundamentos de Java e SQL, algoritmos, código ao vivo, desenho de sistemas, perguntas comportamentais e o que perguntar de volta.",
    why: "Entrevista mede um recorte, e quem trabalha bem pode ir mal por falta de treino em pensar em voz alta. O erro mais comum é decorar respostas: a segunda pergunta sempre é 'por quê?' ou 'e se?'. Preparação útil junta fundamentos explicados com exemplo seu, prática cronometrada e revisão honesta do que falhou.",
    subtopics: [
      {
        id: "be-entrevistas-de-back-end--entender-o-processo",
        text: "Mapear o processo: ler a vaga e separar exigência de desejo, perguntar as etapas e o formato, e distribuir o estudo conforme o que será avaliado",
      },
      {
        id: "be-entrevistas-de-back-end--fundamentos-de-java",
        text: "Fundamentos que voltam sempre: `equals` e `hashCode`, `HashMap`, imutabilidade, exceções, concorrência, coleta de lixo; cada resposta com definição curta, exemplo do seu código e armadilha",
      },
      {
        id: "be-entrevistas-de-back-end--sql-e-spring",
        text: "SQL e Spring na prática: junções, índices, níveis de isolamento, `@Transactional` e o proxy, N+1, códigos de status; resolver no papel e depois confirmar no banco",
      },
      {
        id: "be-entrevistas-de-back-end--algoritmos-ao-vivo",
        text: "Algoritmos: esclarecer entrada e limites, propor a solução simples com a complexidade, melhorar, escrever, testar com caso de borda; falar o raciocínio enquanto decide",
      },
      {
        id: "be-entrevistas-de-back-end--desenho-de-sistemas",
        text: "Desenho de sistemas: requisitos e números primeiro, fluxo principal, dados, gargalo, falhas e trocas; dizer o que você deixou de fora e por quê",
      },
      {
        id: "be-entrevistas-de-back-end--comportamental",
        text: "Histórias em formato STAR (situação, tarefa, ação, resultado): conflito, erro seu, prazo impossível, aprendizado; usar 'eu' no que você fez e número só quando ele é verdadeiro",
      },
      {
        id: "be-entrevistas-de-back-end--ia-na-entrevista",
        text: "IA no processo: perguntar a regra antes, nunca usar às escondidas, e saber contar como trabalha com ela, incluindo um erro que você pegou",
      },
      {
        id: "be-entrevistas-de-back-end--perguntar-e-revisar",
        text: "Perguntar de volta (como é o deploy, quem atende incidente, como se decide arquitetura) e, no mesmo dia, anotar o que não soube para virar estudo",
      },
    ],
    tools: [
      "Banco de perguntas desta área, respondido em voz alta",
      "Cronômetro e quadro ou papel",
      "Colega para entrevista simulada",
      "Anki para fundamentos",
      "Editor simples, sem autocompletar, para treinar código ao vivo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: aprender Java",
        url: "https://dev.java/learn/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT 6.006: introdução a algoritmos",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: isolamento de transações",
        url: "https://www.postgresql.org/docs/current/transaction-iso.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: lidar com sobrecarga",
        url: "https://sre.google/sre-book/handling-overload/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Anki: repetição espaçada",
        url: "https://apps.ankiweb.net/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como entrevistadora que insiste, não como gabarito. Responda em voz alta ou por escrito antes de ver qualquer resposta, peça uma pergunta de cada vez e avaliação por critério. Confira na documentação os pontos técnicos que ela corrigir: ela também erra detalhes de versão.",
      prompt:
        "Conduza uma entrevista simulada para back-end Java, nível [júnior ou pleno]. Vaga:\n\n```text\n[cole a descrição, sem dados pessoais]\n```\n\nMeus projetos, em 5 linhas: [resumo]. Etapa de hoje: [fundamentos, SQL e Spring, algoritmo, desenho de sistema ou comportamental].\n\nRegras: faça uma pergunta por vez e espere; depois de cada resposta, faça uma pergunta de aprofundamento do tipo 'por quê?' ou 'e se?'; não dê dica nem elogio durante a simulação; se eu enrolar, peça para ser direto. No fim, depois de 6 perguntas, avalie cada resposta em correção, clareza e profundidade, com a frase exata que me prejudicou, a resposta que você esperava em até 5 linhas e a página da documentação oficial onde confirmar. Termine com os 3 assuntos que devo estudar primeiro.",
    },
    challenge:
      "Faça quatro entrevistas simuladas de 45 minutos em quatro semanas, uma de cada tipo: fundamentos, algoritmo ao vivo, desenho de sistema e comportamental. Pelo menos duas com uma pessoa. Grave com autorização de todos e ouça depois. Entregue o registro com perguntas, notas por critério, o que não soube, o que estudou e a mesma pergunta refeita uma semana mais tarde, para mostrar a diferença.",
    mastery: [
      "Responde a um fundamento em dois minutos com definição, exemplo próprio e armadilha.",
      "Resolve um problema médio falando o raciocínio e testando casos de borda.",
      "Conduz um desenho de sistema partindo de requisitos e números.",
      "Conta um erro real, o que fez e o que mudou depois.",
      "Diz 'não sei' com um caminho para descobrir, sem inventar.",
    ],
    selfCheck: [
      {
        question: "Não sei a resposta. O que fazer?",
        answer:
          "Diga que não sabe e mostre como chegaria lá: o que você conhece perto do assunto, uma hipótese marcada como hipótese e como verificaria. 'Nunca usei `StampedLock`; sei que existe para leitura otimista, e eu compararia com `ReentrantReadWriteLock` num teste com o nosso perfil de carga.' Inventar é pior que a lacuna, porque a pergunta seguinte revela e passa a colocar em dúvida o que você acertou.",
      },
      {
        question: "Como falar de um projeto de estudo sem parecer que é produção?",
        answer:
          "Diga claramente que é de estudo e aprofunde nas decisões, nos testes e nos erros, que são reais em qualquer escala. 'Simulei 300 requisições por segundo na minha máquina e o gargalo era o pool' é honesto e mostra método. Aumentar números ou sugerir usuários que não existem costuma cair na primeira pergunta sobre operação.",
      },
      {
        question: "Quantos problemas de algoritmo preciso resolver?",
        answer:
          "Não há número mágico, e quantidade sem revisão rende pouco. Cubra os padrões que mais aparecem (mapa de frequência, dois ponteiros, pilha, busca binária, busca em grafo) com poucos problemas de cada, resolva sem ajuda por um tempo fixo, estude a solução e refaça dias depois. Você está pronto quando reconhece o padrão e explica a complexidade, não quando lembra do exercício.",
      },
    ],
  }),

  defineTopic("be-carreira-de-junior-a-senior", {
    summary:
      "O que muda de júnior a sênior além do tempo: autonomia, tamanho do problema, qualidade das decisões e efeito sobre o time; como planejar o crescimento, registrar evidências e usar IA sem parar de aprender.",
    why: "Senioridade não é quantidade de tecnologias no currículo. É conseguir pegar um problema mal definido, reduzir o risco e deixar o sistema e as pessoas em situação melhor. Sem plano, é fácil repetir o primeiro ano várias vezes. E com assistentes escrevendo boa parte do código, julgar, decidir e verificar passaram a pesar ainda mais.",
    subtopics: [
      {
        id: "be-carreira-de-junior-a-senior--o-que-muda-por-nivel",
        text: "O que muda por nível: o júnior entrega tarefa definida com apoio, o pleno cuida de uma funcionalidade inteira, o sênior trata problema aberto e prevê consequências; os títulos variam entre empresas, a autonomia é o que se compara",
      },
      {
        id: "be-carreira-de-junior-a-senior--profundidade-e-amplitude",
        text: "Perfil em T: uma especialidade profunda (dados, plataforma, segurança, IA aplicada) sobre uma base larga; escolher pela combinação de interesse, necessidade do time e prática disponível",
      },
      {
        id: "be-carreira-de-junior-a-senior--plano-e-evidencias",
        text: "Plano trimestral com um objetivo, um projeto que o exercite e um registro semanal de resultados: problema, ação, efeito medido, o que faria diferente; é a matéria-prima de avaliação e entrevista",
      },
      {
        id: "be-carreira-de-junior-a-senior--operar-o-que-constroi",
        text: "Aprender com a operação: participar do plantão com acompanhamento, ler relatórios de incidente e cuidar do serviço depois do deploy; é onde aparecem as consequências das decisões",
      },
      {
        id: "be-carreira-de-junior-a-senior--influencia",
        text: "Influência sem cargo: revisão que ensina, proposta escrita, documentação, mentoria e saber quando ceder; código simples que outros mantêm vale mais que solução brilhante de uma pessoa",
      },
      {
        id: "be-carreira-de-junior-a-senior--aprender-com-ia",
        text: "Aprender numa rotina com IA: tentar antes, pedir explicação depois, reescrever de memória e manter um dia ou tema sem assistente; delegar o que já domina, estudar o que não domina",
      },
      {
        id: "be-carreira-de-junior-a-senior--sustentabilidade",
        text: "Ritmo sustentável: limite de horas, sono, pausas, dizer não com alternativa, pedir retorno com pergunta específica e reconhecer quando o ambiente impede crescer",
      },
    ],
    tools: [
      "Registro semanal de resultados em texto simples",
      "Matriz de habilidades com evidência ao lado de cada item",
      "Conversas periódicas com a liderança, com pauta escrita",
      "Comunidades de Java (grupos de usuários, encontros locais)",
      "Contribuição em projeto aberto",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Book: estar de plantão",
        url: "https://sre.google/sre-book/being-on-call/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: como revisar código",
        url: "https://google.github.io/eng-practices/review/reviewer/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: encontrar formas de contribuir com código aberto",
        url: "https://docs.github.com/pt/get-started/exploring-projects-on-github/finding-ways-to-contribute-to-open-source-on-github",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Catálogo de refatorações",
        url: "https://refactoring.com/catalog/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para organizar o plano e fazer perguntas incômodas sobre as suas evidências, não para dizer em que nível você está: ela não viu o seu trabalho. Compare o que ela sugerir com o retorno de pessoas que trabalham com você. E revise a cada trimestre o que você deixou de saber fazer sozinho.",
      prompt:
        "Atue como mentor de carreira técnica, direto e sem elogio vazio. Contexto: [tempo de experiência, tipo de sistema, time]. Objetivo em 6 meses: [ex.: assumir uma funcionalidade de ponta a ponta]. Evidências reais dos últimos 3 meses:\n\n```text\n[liste: problema, o que eu fiz, resultado, quem mais participou]\n```\n\nTarefa: (1) para cada evidência, diga o que ela demonstra e o que não demonstra (autonomia, decisão técnica, operação, colaboração); (2) aponte as duas lacunas mais importantes para o objetivo; (3) proponha um plano de 12 semanas com um projeto principal, entregas quinzenais verificáveis e no máximo 6 horas semanais; (4) escreva 5 perguntas para eu fazer à minha liderança; (5) diga o que eu deveria parar de fazer. Regras: não prometa cargo nem remuneração; não invente critério da minha empresa; quando faltar informação, pergunte antes de concluir.",
    },
    challenge:
      "Monte uma matriz com 15 habilidades de back-end e, ao lado de cada uma, a evidência mais forte que você tem (link, número medido, relato de colega). Onde não houver, escreva 'sem evidência'. Escolha duas lacunas e execute um plano de 12 semanas. Entregue a matriz antes e depois, os registros semanais, um resultado que afetou outras pessoas (documento, revisão, ferramenta, mentoria) e o retorno escrito de alguém que trabalhou com você.",
    mastery: [
      "Descreve o próprio nível por evidências, e não por anos ou lista de tecnologias.",
      "Mantém um registro semanal de resultados por pelo menos um trimestre.",
      "Conduz uma mudança do problema mal definido até a operação.",
      "Ajuda outra pessoa a resolver sozinha um problema que antes dependia de você.",
      "Reconhece uma habilidade enfraquecida pelo uso de IA e retoma a prática.",
    ],
    selfCheck: [
      {
        question: "Com a IA escrevendo código, ainda vale estudar estruturas de dados e SQL?",
        answer:
          "Vale mais. Alguém precisa perceber que a consulta gerada varre a tabela inteira, que a lista deveria ser um mapa ou que a transação ficou aberta durante uma chamada HTTP. Sem os fundamentos, você aprova o que parece certo e descobre em produção. O que perde valor é decorar sintaxe; ganham valor modelar, prever falhas, testar e decidir o que não construir.",
      },
      {
        question: "Preciso virar gestor para continuar crescendo?",
        answer:
          "Não necessariamente. Muitas empresas têm trilha técnica paralela, em que o crescimento vem do alcance das decisões: padrões usados por vários times, sistemas críticos, orientação de outras pessoas. Gestão é outro trabalho, centrado em gente, prioridade e contratação, e pode ser experimentado aos poucos. Pergunte na sua empresa como as duas trilhas funcionam na prática e quem está em cada uma.",
      },
      {
        question: "Estou há seis meses fazendo só correções pequenas. O que fazer?",
        answer:
          "Mostre padrão nas correções: agrupe os defeitos por causa e proponha atacar uma delas na raiz, com escopo e prazo. É uma forma de transformar tarefas soltas num problema seu. Converse com a liderança com pedido concreto ('quero cuidar da próxima integração, com revisão da pessoa X'). Se depois de tentativas claras nada mudar, isso também é informação para decidir o próximo passo.",
      },
    ],
  }),
];
