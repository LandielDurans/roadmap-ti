import type { Course } from "@/domain/content";

/** Site de quem oferece o curso. Vale só para cursos: não libera o domínio nos tópicos. */
export const COURSE_DOMAINS: readonly string[] = [
  "academy.langchain.com", // LangChain Academy: curso oficial de LangGraph, de quem mantém o framework.
  "deeplearning.ai", // DeepLearning.AI: páginas oficiais dos cursos de Andrew Ng.
  "karpathy.ai", // Site do autor da série Neural Networks: Zero to Hero.
  "hanlab.mit.edu", // Laboratório do MIT que publica as aulas da disciplina 6.5940.
  "course.fast.ai", // fast.ai: site oficial do curso Practical Deep Learning for Coders.
  "anthropic-partners.skilljar.com", // Anthropic Partner Academy: página oficial que diz quem pode fazer as certificações Claude.
  "alura.com.br", // Alura: página da carreira de Engenharia de Agentes de IA, em português.
  "ev.org.br", // Escola Virtual da Fundação Bradesco: curso gratuito de IA para quem não programa, em português.
  "datascienceacademy.com.br", // Data Science Academy: curso gratuito de Python em português.
  "utfpr.edu.br", // Universidade Tecnológica Federal do Paraná: página da especialização.
  "fiap.com.br", // FIAP: página da pós-graduação para devs, no subdomínio postech.
  "inf.ufg.br", // Instituto de Informática da UFG: página do bacharelado em IA.
];

/** Cursos, formações e certificações da área. Sem preço: a página oficial é a fonte. */
export const COURSES: Course[] = [
  // Uso, limites e Claude
  {
    id: "ia-curso-fluencia-bradesco",
    kind: "curso",
    title: "FluêncIA em Inteligência Artificial",
    provider: "Fundação Bradesco, com a Microsoft",
    url: "https://www.ev.org.br/cursos/fluencia",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "São oito módulos em vídeo: história da IA, IA generativa, busca, produtividade, Microsoft 365, ética, como escrever bons prompts e criação de um agente simples. Cerca de 4 horas.",
    bestFor:
      "Quem usa IA no estudo ou no trabalho, nunca programou e quer começar em português, com certificado gratuito. A idade mínima é 16 anos.",
    caveat:
      "Cinco dos oito módulos são sobre o Copilot, da Microsoft: leve o método para o assistente que você usa. As partes de Microsoft 365 e de agentes podem depender da licença da sua empresa. São 60 dias para concluir, com 70% na avaliação final. O site está trocando de plataforma: baixe o certificado assim que terminar.",
    topicIds: [
      "ia-panorama-da-ia",
      "ia-anatomia-de-um-prompt",
      "ia-privacidade-etica-e-lgpd",
      "ia-produtividade-com-ia",
    ],
  },
  {
    id: "ia-curso-ai-fluency",
    kind: "curso",
    title: "AI Fluency: Framework & Foundations",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/ai-fluency-framework-foundations",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Ensina a trabalhar com IA por quatro competências: decidir o que delegar, descrever bem o pedido, julgar a resposta e responder pelo uso. São 14 lições, cerca de 4 horas.",
    bestFor:
      "Quem usa IA por tentativa e erro e quer um método que sirva para qualquer assistente. Não exige programação.",
    caveat:
      "Sem versão em português (há em espanhol). É mais sobre critério do que sobre truque de prompt: não ensina API nem código.",
    topicIds: [
      "ia-anatomia-de-um-prompt",
      "ia-iteracao-e-teste-de-prompts",
      "ia-pensamento-critico-com-ia",
      "ia-privacidade-etica-e-lgpd",
      "ia-produtividade-com-ia",
    ],
  },
  {
    id: "ia-curso-capacidades-e-limites",
    kind: "curso",
    title: "AI Capabilities and Limitations",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/ai-capabilities-and-limitations",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Explica por que o modelo acerta e por que erra: previsão do próximo token, limite do que ele sabe, memória de trabalho e direcionamento. São 13 lições, cerca de 3 horas e meia.",
    bestFor:
      "Quem quer saber quando confiar na resposta sem estudar matemática. Não tem pré-requisito e combina com a primeira fase do roadmap.",
    caveat:
      "Sem versão em português (há em espanhol). É conceitual: para ver o mecanismo em código, siga depois para o curso de Andrej Karpathy ou o da Hugging Face.",
    topicIds: [
      "ia-panorama-da-ia",
      "ia-como-llms-funcionam",
      "ia-limites-e-verificacao",
      "ia-engenharia-de-contexto",
    ],
  },
  {
    id: "ia-curso-claude-no-dia-a-dia",
    kind: "curso",
    title: "Claude 101",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/claude-101",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Apresenta o aplicativo do Claude no trabalho do dia a dia: primeira conversa, conexão com outros aplicativos, artefatos, projetos e skills. São 9 lições, cerca de 1 hora e meia.",
    bestFor:
      "Quem vai começar pelo Claude e quer conhecer os recursos antes de montar a própria rotina. Uma conta gratuita basta para iniciar.",
    caveat:
      "Sem versão em português (há em espanhol). Parte dos recursos mostrados depende do plano, e a tela muda com frequência: confira na central de ajuda o que vale hoje.",
    topicIds: [
      "ia-claude-app-projetos-e-artefatos",
      "ia-claude-pesquisa-conectores-e-memoria",
      "ia-claude-skills",
      "ia-produtividade-com-ia",
    ],
  },
  {
    id: "ia-curso-claude-code-101",
    kind: "curso",
    title: "Claude Code 101",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/claude-code-101",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Mostra o ciclo explorar, planejar, codar e registrar, e como configurar `CLAUDE.md`, subagentes, MCP e hooks. São 12 lições, cerca de 1 hora e meia.",
    bestFor:
      "Quem já se vira com editor de código e terminal e quer adotar o Claude Code com método, revisando o que ele faz.",
    caveat:
      "O curso é gratuito, mas o Claude Code pede plano pago ou chave de API. Sem versão em português (há em espanhol). Para sessões longas e automação, a continuação é Claude Code in action, no mesmo site.",
    topicIds: [
      "ia-claude-code-fundamentos",
      "ia-claude-code-contexto-do-projeto",
      "ia-claude-code-extensoes",
      "ia-desenvolvimento-com-agentes",
    ],
  },
  {
    id: "ia-curso-agent-skills",
    kind: "curso",
    title: "Introduction to agent skills",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/introduction-to-agent-skills",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cria uma skill do zero: `SKILL.md`, descrição que dispara na hora certa, `allowed-tools`, referências e scripts carregados sob demanda, compartilhamento e diagnóstico. São 6 lições, cerca de 1 hora.",
    bestFor:
      "Quem repete as mesmas instruções no Claude Code e quer transformá-las em um pacote do time. Precisa de editor, Git e Claude Code instalado.",
    caveat:
      "Curto e sem selo de conclusão. Sem versão em português (há em espanhol). Mostra como escrever, mas pouco sobre medir se a skill melhora o resultado: complete com os tópicos de teste do roadmap.",
    topicIds: [
      "ia-claude-skills",
      "ia-skill-anatomia-cirurgica",
      "ia-skill-gatilho-e-descricao",
      "ia-skill-scripts-e-referencias",
      "ia-skill-biblioteca-e-seguranca",
    ],
  },

  // Engenharia de aplicações, RAG, agentes, MCP e avaliação
  {
    id: "ia-curso-claude-platform-101",
    kind: "curso",
    title: "Claude Platform 101",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/claude-platform-101",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Vai da primeira chamada à API até o laço do agente, com uso de ferramentas, raciocínio estendido, skills, MCP e gestão de contexto. São 13 lições, cerca de 1 hora e meia.",
    bestFor:
      "Quem programa em Python ou TypeScript e vai integrar o Claude a um produto pela primeira vez.",
    caveat:
      "Sem versão em português (há em espanhol). Acompanhar com código pede conta no Console com crédito. A parte de agentes gerenciados está em beta: confirme na documentação antes de levar para produção.",
    topicIds: [
      "ia-api-de-mensagens",
      "ia-tool-use",
      "ia-thinking-cache-e-lotes",
      "ia-agent-sdk-e-multiagentes",
      "ia-mcp",
    ],
  },
  {
    id: "ia-curso-microsoft-ia-generativa",
    kind: "curso",
    title: "IA Generativa para Iniciantes",
    provider: "Microsoft (repositório oficial)",
    url: "https://github.com/microsoft/generative-ai-for-beginners/blob/main/translations/pt-BR/README.md",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "São 21 lições com código em Python e TypeScript: prompts, geração de texto, busca com embeddings, chamada de funções, RAG, agentes, segurança e ajuste fino.",
    bestFor:
      "Quem já programa um pouco e quer, em português, uma visão ampla antes de escolher onde se aprofundar.",
    caveat:
      "A tradução é automática: na dúvida, compare com o original em inglês. Os exemplos passam pelos serviços da Microsoft ou por um provedor com chave de API, que pode ter custo.",
    topicIds: [
      "ia-como-llms-funcionam",
      "ia-anatomia-de-um-prompt",
      "ia-embeddings",
      "ia-tool-use",
      "ia-rag-fundamentos",
      "ia-seguranca-de-llms",
      "ia-fine-tuning",
    ],
  },
  {
    id: "ia-curso-servidor-mcp",
    kind: "curso",
    title: "Build an MCP server",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/build-an-mcp-server",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Transforma uma API existente em servidor MCP: ferramentas, recursos e prompts, teste com o MCP Inspector, acesso por Streamable HTTP e login de usuários. São 13 lições, cerca de 2 horas e meia.",
    bestFor:
      "Quem lê Python, já chamou uma API HTTP e precisa ligar um sistema da empresa ao assistente.",
    caveat:
      "É leitura guiada em cima de um caso fictício, sem projeto para baixar ou rodar. Monte o seu servidor em paralelo, ou o conteúdo não fixa. Só em inglês.",
    topicIds: ["ia-mcp", "ia-mcp-em-producao", "ia-tool-use"],
  },
  {
    id: "ia-curso-microsoft-mcp",
    kind: "curso",
    title: "MCP para Iniciantes",
    provider: "Microsoft (repositório oficial)",
    url: "https://github.com/microsoft/mcp-for-beginners/blob/main/translations/pt-BR/README.md",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Ensina o Model Context Protocol com servidores e clientes de exemplo em Python, TypeScript, JavaScript, Java, C# e Rust, passando por segurança, testes e implantação.",
    bestFor:
      "Quem prefere aprender rodando código na linguagem em que já trabalha e quer o material em português.",
    caveat:
      "Tradução automática. O protocolo muda por revisões, e alguns exemplos ainda seguem a anterior: confira se a versão da lição é a mesma da biblioteca que você instalou.",
    topicIds: ["ia-mcp", "ia-mcp-em-producao", "ia-seguranca-de-llms"],
  },
  {
    id: "ia-curso-hf-agentes",
    kind: "curso",
    title: "AI Agents Course",
    provider: "Hugging Face",
    url: "https://huggingface.co/learn/agents-course/unit0/introduction",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Parte do que é um agente e chega a um projeto final avaliado, comparando smolagents, LlamaIndex e LangGraph. Tem unidades extras de chamada de funções e de observabilidade.",
    bestFor:
      "Quem sabe Python básico e quer construir agentes com modelos abertos, em ritmo próprio e com certificado gratuito.",
    caveat:
      "Reserve de 3 a 4 horas por unidade. Os frameworks mudam rápido, e um exemplo pode pedir ajuste de versão. Conteúdo em inglês.",
    topicIds: [
      "ia-padroes-de-agentes",
      "ia-escolher-framework-de-agentes",
      "ia-crewai-e-smolagents",
      "ia-langgraph",
      "ia-rag-agentico-e-multimodal",
      "ia-observabilidade-e-llmops",
    ],
  },
  {
    id: "ia-curso-hf-contexto",
    kind: "curso",
    title: "Context Course",
    provider: "Hugging Face",
    url: "https://huggingface.co/learn/context-course/unit0/introduction",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Trata engenharia de contexto para agentes de código: skills, MCP, plugins, subagentes e hooks, e termina com um agente mínimo em Python para ler por dentro. Os exemplos comparam Claude Code, Codex e OpenCode.",
    bestFor:
      "Quem já usa um agente de código, sabe Python básico e terminal e quer um conjunto de skills e ferramentas que sirva em mais de um agente. Reserve de 2 a 3 horas por unidade.",
    caveat:
      "O certificado inicial sai com os testes das duas primeiras unidades; o completo depende de um projeto final que a página ainda trata como a anunciar. Só em inglês, e o agente de código pode exigir plano pago.",
    topicIds: [
      "ia-engenharia-de-contexto",
      "ia-claude-code-extensoes",
      "ia-desenvolvimento-com-agentes",
      "ia-skill-anatomia-cirurgica",
      "ia-skill-biblioteca-e-seguranca",
      "ia-mcp",
    ],
  },
  {
    id: "ia-curso-langgraph",
    kind: "curso",
    title: "Introduction to LangGraph",
    provider: "LangChain Academy",
    url: "https://academy.langchain.com/courses/intro-to-langgraph",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Constrói agentes como grafo de estados: roteamento, memória curta e longa, pausa para aprovação humana, subgrafos, paralelismo e implantação. São cerca de 6 horas de vídeo.",
    bestFor:
      "Quem programa em Python e já decidiu que precisa controlar cada passo do agente, com estado salvo e retomada.",
    caveat:
      "É o curso de quem vende a plataforma: os módulos de painel e implantação usam produtos da empresa. Não escolha se uma chamada simples com ferramentas resolve. Em inglês.",
    topicIds: [
      "ia-langgraph",
      "ia-memoria-e-tarefas-longas",
      "ia-padroes-de-agentes",
      "ia-escolher-framework-de-agentes",
    ],
  },
  {
    id: "ia-curso-agentic-ai",
    kind: "curso",
    title: "Agentic AI",
    provider: "DeepLearning.AI",
    url: "https://www.deeplearning.ai/courses/agentic-ai",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "intermediario",
    focus:
      "Andrew Ng implementa em Python os padrões de reflexão, uso de ferramentas, planejamento e múltiplos agentes, com ênfase em avaliação e análise de erros. São cerca de 10 horas.",
    bestFor:
      "Quem tem Python intermediário, já chamou a API de um modelo e quer entender os padrões antes de adotar um framework.",
    caveat:
      "No plano gratuito dá para ver as aulas, mas o acesso aos laboratórios é limitado. Tarefas avaliadas e certificado ficam no plano pago. Em inglês.",
    topicIds: [
      "ia-padroes-de-agentes",
      "ia-tool-use",
      "ia-avaliacao-de-agentes",
      "ia-automacao-de-processos",
    ],
  },
  {
    id: "ia-curso-llm-zoomcamp",
    kind: "curso",
    title: "LLM Zoomcamp",
    provider: "DataTalks.Club",
    url: "https://github.com/DataTalksClub/llm-zoomcamp",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Monta um sistema que responde sobre a sua base de conhecimento: RAG agêntico, busca vetorial, orquestração, avaliação e monitoramento, com projeto final de ponta a ponta.",
    bestFor:
      "Quem sabe Python, linha de comando e o básico de Docker e quer sair com um projeto de portfólio. Não precisa de GPU.",
    caveat:
      "O material fica aberto, mas correção e certificado só existem durante a turma ao vivo: veja no repositório se há uma marcada. Há um pequeno gasto com API. Em inglês.",
    topicIds: [
      "ia-rag-fundamentos",
      "ia-bancos-vetoriais",
      "ia-busca-lexical-e-hibrida",
      "ia-avaliacao-de-rag",
      "ia-observabilidade-e-llmops",
      "ia-portfolio-de-ia",
    ],
  },
  {
    id: "ia-curso-neo4j-genai",
    kind: "curso",
    title: "Neo4j & GenerativeAI Fundamentals",
    provider: "Neo4j GraphAcademy",
    url: "https://graphacademy.neo4j.com/courses/genai-fundamentals",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Liga grafo de conhecimento e LLM na prática: índice vetorial no Neo4j, busca que percorre relações, GraphRAG e geração de Cypher a partir de texto. São cerca de 2 horas.",
    bestFor:
      "Quem lê Python simples, já entende RAG e tem dados em que a relação entre as coisas importa.",
    caveat:
      "Faça antes o curso Neo4j Fundamentals, do mesmo site. Os exercícios usam chave de API da OpenAI, e adaptar para outro provedor fica por sua conta. Em inglês.",
    topicIds: [
      "ia-grafos-de-conhecimento",
      "ia-neo4j-e-cypher",
      "ia-graphrag-na-pratica",
      "ia-rag-hibrido-vetor-e-grafo",
    ],
  },
  {
    id: "ia-curso-evals",
    kind: "curso",
    title: "Introduction to evals",
    provider: "Anthropic (Claude Academy)",
    url: "https://academy.claude.com/courses/introduction-to-evals",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Ensina a trocar a impressão pela medida: montar casos de teste, escolher como corrigir, rodar a avaliação na integração contínua e perceber quando o resultado piora. São 4 lições, cerca de 1 hora.",
    bestFor:
      "Quem já tem um prompt em uso e precisa mudar modelo ou instrução sem quebrar o que funcionava.",
    caveat:
      "Cobre só prompts de uma chamada: avaliação de agentes e de latência fica de fora. Sem versão em português (há em espanhol).",
    topicIds: ["ia-evals", "ia-iteracao-e-teste-de-prompts", "ia-skill-testes-e-medida"],
  },

  // Python, machine learning, deep learning e modelos do zero
  {
    id: "ia-curso-python-dsa",
    kind: "curso",
    title: "Fundamentos de Linguagem Python: Do Básico a Aplicações de IA",
    provider: "Data Science Academy",
    url: "https://www.datascienceacademy.com.br/course/fundamentos-de-linguagem-python-do-basico-a-aplicacoes-de-ia",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Começa na lógica de programação e avança por NumPy, Pandas, modelos de classificação e PyTorch, até projetos com RAG, agentes e Streamlit.",
    bestFor:
      "Quem nunca programou e quer entrar em Python e dados em português, com certificado gratuito após a avaliação final.",
    caveat:
      "São 96 horas-aula com prazo de acesso, e muitos assuntos em pouca profundidade no fim. Use como base e aprofunde RAG e agentes em outro curso.",
    topicIds: ["ia-python-para-ia", "ia-ml-classico", "ia-pytorch-e-autograd"],
  },
  {
    id: "ia-curso-google-ml",
    kind: "curso",
    title: "Curso intensivo de machine learning",
    provider: "Google for Developers",
    url: "https://developers.google.com/machine-learning/crash-course?hl=pt-br",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Cobre regressão, classificação, preparo de dados, sobreajuste, redes neurais, embeddings, introdução a LLMs, sistemas em produção e justiça, com exercícios interativos e de programação.",
    bestFor:
      "Quem sabe o básico de Python e álgebra e quer entender machine learning em português antes de um curso longo.",
    caveat:
      "A tradução é feita com IA e pode ter erros. Dá a base, mas não substitui um projeto com dados seus.",
    topicIds: [
      "ia-matematica-para-modelos",
      "ia-ml-classico",
      "ia-redes-neurais-e-treino",
      "ia-embeddings",
    ],
  },
  {
    id: "ia-curso-cs50-ai",
    kind: "curso",
    title: "CS50's Introduction to Artificial Intelligence with Python",
    provider: "Universidade Harvard",
    url: "https://cs50.harvard.edu/ai/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Apresenta em sete semanas as ideias que vieram antes e por baixo dos LLMs: busca, lógica, probabilidade, otimização, aprendizado de máquina, redes neurais e linguagem, com projetos em Python.",
    bestFor:
      "Quem já fez o CS50x ou tem cerca de um ano de Python e quer base de ciência da computação, não só uso de biblioteca.",
    caveat:
      "São dois certificados: o do próprio CS50 é gratuito e pede pelo menos 70% em cada projeto; o verificado do edX é pago. Para o gratuito, inscreva-se no edX pela opção de auditar. A edição atual vai até 30 de junho de 2027: planeje entregar os projetos antes. Em inglês, com pouco sobre LLMs atuais.",
    topicIds: ["ia-panorama-da-ia", "ia-ml-classico", "ia-redes-neurais-e-treino"],
  },
  {
    id: "ia-curso-ml-specialization",
    kind: "curso",
    title: "Machine Learning Specialization",
    provider: "DeepLearning.AI e Stanford Online",
    url: "https://www.deeplearning.ai/specializations/machine-learning",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Três cursos de Andrew Ng: regressão e classificação, redes neurais e árvores de decisão, e depois agrupamento, recomendação e aprendizado por reforço, com NumPy, scikit-learn e TensorFlow.",
    bestFor:
      "Quem quer uma base sólida e bem explicada, com a matemática mais pesada em vídeos opcionais. Ajuda saber laços e funções em Python.",
    caveat:
      "São cerca de 95 horas em inglês. No plano gratuito o laboratório é limitado, e tarefas avaliadas e certificado são pagos. A parte de redes neurais usa TensorFlow, não PyTorch.",
    topicIds: ["ia-matematica-para-modelos", "ia-ml-classico", "ia-redes-neurais-e-treino"],
  },
  {
    id: "ia-curso-fastai",
    kind: "curso",
    title: "Practical Deep Learning for Coders",
    provider: "fast.ai",
    url: "https://course.fast.ai/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Ensina de cima para baixo: você publica um modelo já nas primeiras aulas e depois abre as peças, com visão, texto, dados tabulares e recomendação em PyTorch. A parte 2 vai dos fundamentos até recriar o Stable Diffusion.",
    bestFor:
      "Quem programa há cerca de um ano e aprende melhor vendo funcionar antes da teoria. Não exige matemática universitária nem GPU própria.",
    caveat:
      "A parte 1 foi gravada em 2022: a didática continua ótima, mas bibliotecas e serviços mudaram, e LLMs quase não aparecem. Em inglês, e a página não promete certificado.",
    topicIds: ["ia-pytorch-e-autograd", "ia-redes-neurais-e-treino", "ia-ml-classico"],
  },
  {
    id: "ia-curso-karpathy",
    kind: "curso",
    title: "Neural Networks: Zero to Hero",
    provider: "Andrej Karpathy",
    url: "https://karpathy.ai/zero-to-hero.html",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Escreve tudo em código, linha a linha: retropropagação, modelos de linguagem simples, normalização, um GPT pequeno e o tokenizador.",
    bestFor:
      "Quem programa bem em Python, lembra o que é derivada e quer entender o modelo por dentro, não só usar.",
    caveat:
      "São vídeos longos em inglês, sem correção nem certificado. Só rende se você digitar junto e refazer sem olhar.",
    topicIds: [
      "ia-pytorch-e-autograd",
      "ia-redes-neurais-e-treino",
      "ia-tokenizador-do-zero",
      "ia-transformer-do-zero",
    ],
  },
  {
    id: "ia-curso-hf-llm",
    kind: "curso",
    title: "LLM Course",
    provider: "Hugging Face",
    url: "https://huggingface.co/learn/llm-course/chapter1/1",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Ensina a usar e ajustar modelos abertos com Transformers, Datasets e Tokenizers, e segue para curadoria de dados, fine-tuning e modelos de raciocínio.",
    bestFor:
      "Quem tem bom Python e noção de deep learning e quer treinar ou adaptar modelos abertos.",
    caveat:
      "A tradução em português existe, mas é antiga e não tem os capítulos novos: prefira o original. Os treinos maiores pedem GPU, própria ou alugada. Não dá certificado.",
    topicIds: [
      "ia-modelos-abertos-e-locais",
      "ia-fine-tuning",
      "ia-tokenizador-do-zero",
      "ia-dados-de-pre-treinamento",
      "ia-pos-treinamento",
    ],
  },
  {
    id: "ia-curso-hf-treinar-agentes",
    kind: "curso",
    title: "Training Agents Course",
    provider: "Hugging Face",
    url: "https://huggingface.co/learn/training-agents-course/unit0/introduction",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Pega um modelo aberto pequeno e o treina para resolver problemas de Python com ferramenta: ajuste supervisionado, destilação e aprendizado por reforço com GRPO, medindo a cada etapa se ele melhorou.",
    bestFor:
      "Quem já entende LLMs e quer aprender pós-treinamento na prática. As unidades prontas valem para qualquer modelo de linguagem, não só para agentes.",
    caveat:
      "Só as unidades 0 a 4 estão publicadas; ambientes, escala e projeto final ainda não. O que existe forma um bloco completo. Ler é gratuito, mas o certificado exige treinar e enviar um modelo, e o treino gasta créditos na plataforma. Em inglês.",
    topicIds: ["ia-pos-treinamento", "ia-fine-tuning", "ia-avaliacao-de-agentes"],
  },
  {
    id: "ia-curso-nanochat",
    kind: "curso",
    title: "nanochat",
    provider: "Andrej Karpathy",
    url: "https://github.com/karpathy/nanochat",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Código aberto e enxuto que cobre a vida inteira de um LLM pequeno: tokenizador, pré-treino, ajuste fino, avaliação, inferência e conversa pelo terminal, com guias do autor explicando as escolhas.",
    bestFor:
      "Quem terminou a série Zero to Hero e quer ver as peças juntas em um projeto real que dá para ler, alterar e medir.",
    caveat:
      "É material aberto, não curso: não há aulas em sequência nem certificado. O treino de referência usa oito GPUs alugadas; no computador comum roda só uma versão reduzida, de resultado fraco. O primeiro guia já tem partes defasadas.",
    topicIds: [
      "ia-tokenizador-do-zero",
      "ia-transformer-do-zero",
      "ia-pre-treinar-modelo-pequeno",
      "ia-leis-de-escala",
      "ia-pos-treinamento",
      "ia-gpu-e-desempenho",
    ],
  },
  {
    id: "ia-curso-cs336",
    kind: "curso",
    title: "CS336: Language Modeling from Scratch",
    provider: "Universidade Stanford",
    url: "https://cs336.stanford.edu/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Constrói um modelo de linguagem inteiro em cinco trabalhos: tokenizador e Transformer, desempenho em GPU e treino distribuído, leis de escala, limpeza de dados da web e alinhamento.",
    bestFor:
      "Quem domina Python e PyTorch, tem cálculo, álgebra linear e probabilidade, e quer trabalhar perto do treino do modelo.",
    caveat:
      "É uma disciplina puxada, com muito código e pouca estrutura pronta. As gravações são abertas, mas de fora não há correção nem certificado, e a GPU alugada sai do seu bolso.",
    topicIds: [
      "ia-tokenizador-do-zero",
      "ia-transformer-do-zero",
      "ia-dados-de-pre-treinamento",
      "ia-pre-treinar-modelo-pequeno",
      "ia-leis-de-escala",
      "ia-pos-treinamento",
      "ia-kernels-de-gpu",
      "ia-treino-distribuido",
    ],
  },
  {
    id: "ia-curso-mit-ia-eficiente",
    kind: "curso",
    title: "6.5940: TinyML and Efficient AI Computing",
    provider: "MIT HAN Lab",
    url: "https://hanlab.mit.edu/courses/2026-fall-65940",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Mostra como fazer o modelo caber e correr: poda, quantização, destilação, treino distribuído e aceleração de LLMs, até rodar um deles no notebook.",
    bestFor:
      "Quem já treinou redes neurais e quer reduzir memória, latência e custo de inferência.",
    caveat:
      "Slides e vídeos são da turma do segundo semestre de 2026. É disciplina de doutorado: pede arquitetura de computadores e aprendizado de máquina antes. Em inglês, sem correção nem certificado para quem é de fora.",
    topicIds: [
      "ia-quantizacao",
      "ia-gpu-e-desempenho",
      "ia-treino-distribuido",
      "ia-inferencia-em-larga-escala",
      "ia-arquiteturas-eficientes",
    ],
  },

  // Certificações e formações
  {
    id: "ia-cert-azure-ai-901",
    kind: "certificacao",
    title: "Azure AI Fundamentals (exame AI-901)",
    provider: "Microsoft",
    url: "https://learn.microsoft.com/pt-br/credentials/certifications/azure-ai-fundamentals/",
    lang: "pt-BR",
    cost: "pago",
    level: "base",
    focus:
      "Cobra conceitos de IA e o básico de criar soluções no Microsoft Foundry: modelos generativos, agentes, texto, fala, visão e extração de informações.",
    bestFor:
      "Quem trabalha ou quer trabalhar em empresa que usa Azure e sabe ler Python. O exame é oferecido em português do Brasil.",
    caveat:
      "O exame é pago, mas o roteiro de estudo no Microsoft Learn é gratuito e vale mesmo sem a prova. Mais da metade é ferramenta da Microsoft: comprova noções, não experiência.",
    topicIds: [
      "ia-panorama-da-ia",
      "ia-mapa-de-ferramentas",
      "ia-api-de-mensagens",
      "ia-padroes-de-agentes",
    ],
  },
  {
    id: "ia-cert-aws-ai-practitioner",
    kind: "certificacao",
    title: "AWS Certified AI Practitioner",
    provider: "Amazon Web Services",
    url: "https://aws.amazon.com/pt/certification/certified-ai-practitioner/",
    lang: "pt-BR",
    cost: "pago",
    level: "base",
    focus:
      "Cobra conceitos de IA, machine learning e IA generativa, casos de uso e os serviços da AWS para isso. São 65 perguntas em 90 minutos, em centro de provas ou online com supervisão.",
    bestFor:
      "Quem trabalha com AWS em nuvem, dados, desenvolvimento ou negócio e quer validar a base. O exame é oferecido em português do Brasil.",
    caveat:
      "O exame é pago e a certificação vale 3 anos. Mede reconhecimento de conceitos e serviços, não capacidade de construir. Quem nunca usou AWS deve começar pelo curso introdutório de nuvem. Escolha esta ou a da Azure, conforme a empresa.",
    topicIds: ["ia-panorama-da-ia", "ia-mapa-de-ferramentas", "ia-ml-classico"],
  },
  {
    id: "ia-cert-claude",
    kind: "certificacao",
    title: "Certificações Claude: Associate, Developer e Architect",
    provider: "Anthropic",
    url: "https://anthropic-partners.skilljar.com/page/certification-eligibility",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Exames supervisionados por função: uso do Claude em projetos, construção de aplicações com a API e ferramentas, e desenho de soluções com agentes, avaliação e governança.",
    bestFor:
      "Quem trabalha em empresa da Claude Partner Network e tem e-mail corporativo no cadastro de parceiro. É preciso ter 18 anos ou mais.",
    caveat:
      "Não é aberta ao público: quem está fora da rede de parceiros não consegue se inscrever, e e-mail pessoal não serve. O exame sai só em inglês e japonês, e a credencial vale 12 meses. Para os demais, a própria Anthropic indica a Claude Academy, gratuita e com certificado de conclusão.",
    topicIds: [
      "ia-api-de-mensagens",
      "ia-tool-use",
      "ia-mcp",
      "ia-agent-sdk-e-multiagentes",
      "ia-arquitetura-de-sistemas-com-ia",
    ],
  },
  {
    id: "ia-formacao-alura-agentes",
    kind: "formacao",
    title: "Carreira em Engenharia de Agentes de IA",
    provider: "Alura",
    url: "https://www.alura.com.br/carreiras/engenharia-de-ia",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Trilha de 24 cursos: Python, RAG com LangChain, LangGraph, MCP e protocolos de agentes, depois PyTorch e Transformers, e por fim observabilidade, avaliação automática e MLflow, com projeto de revisão ao fim dos níveis.",
    bestFor:
      "Quem quer estudar em português com ordem definida e tem constância para aproveitar a assinatura. O nível base atende quem ainda não programa.",
    caveat:
      "É assinatura da plataforma inteira: só compensa se você estudar toda semana. São mais de 230 horas, e os exemplos dependem de bibliotecas que mudam. Confira o programa e a data de cada curso antes de assinar.",
    topicIds: [
      "ia-python-para-ia",
      "ia-rag-fundamentos",
      "ia-recuperacao-avancada",
      "ia-langgraph",
      "ia-mcp",
      "ia-pytorch-e-autograd",
      "ia-observabilidade-e-llmops",
    ],
  },
  {
    id: "ia-formacao-utfpr-ia-generativa",
    kind: "formacao",
    title: "Especialização em Inteligência Artificial Generativa Aplicada",
    provider: "UTFPR (universidade federal)",
    url: "https://www.utfpr.edu.br/cursos/especializacao/ct/inteligencia-artificial-generativa-aplicada",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Pós-graduação de 360 horas que vai de Python e deep learning a Transformer, RAG, fine-tuning, agentes com LangGraph, LLMOps, ética e estratégia de produto.",
    bestFor:
      "Quem é formado em computação, engenharia ou área próxima e quer título de especialista com aulas online ao vivo, às sextas à noite e aos sábados.",
    caveat:
      "É paga, embora a universidade seja federal, e dura dois anos. Abre por turma: leia o edital antes. O conteúdo técnico também se aprende de graça; aqui você paga por ritmo, professor e certificado de especialista.",
    topicIds: [
      "ia-python-para-ia",
      "ia-redes-neurais-e-treino",
      "ia-rag-fundamentos",
      "ia-fine-tuning",
      "ia-langgraph",
      "ia-observabilidade-e-llmops",
      "ia-privacidade-etica-e-lgpd",
    ],
  },
  {
    id: "ia-formacao-fiap-ia-para-devs",
    kind: "formacao",
    title: "Pós Tech IA para Devs",
    provider: "FIAP e Alura",
    url: "https://postech.fiap.com.br/curso/ia-para-devs",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Pós-graduação online de 360 horas para quem desenvolve software: machine learning com deploy, LLMs, RAG, agentes, MCP, segurança e operação de modelos em produção.",
    bestFor:
      "Quem já programa e quer uma trilha pronta em português, com aulas gravadas no próprio ritmo e certificado de pós-graduação em cerca de 10 meses.",
    caveat:
      "É paga, cobre muita ferramenta em pouco tempo e exige graduação completa, com colação de grau: curso sequencial ou de formação específica não serve. Abre por turma: compare o programa com o roadmap e pergunte sobre suporte, reajuste do parcelamento longo e cancelamento antes de se inscrever.",
    topicIds: [
      "ia-ml-classico",
      "ia-rag-fundamentos",
      "ia-padroes-de-agentes",
      "ia-mcp",
      "ia-observabilidade-e-llmops",
      "ia-arquitetura-de-sistemas-com-ia",
    ],
  },
  {
    id: "ia-formacao-ufg-bacharelado",
    kind: "formacao",
    title: "Bacharelado em Inteligência Artificial",
    provider: "UFG (universidade federal)",
    url: "https://inf.ufg.br/p/44958-inteligencia-artificial",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Graduação de 8 semestres com fundamentos de computação e matemática, técnicas de IA e uma etapa final de integração, incluindo sistemas embarcados e autônomos.",
    bestFor:
      "Quem ainda vai escolher a graduação, pode estudar em período integral em Goiânia e quer base para pesquisa ou engenharia de IA.",
    caveat:
      "Presencial, com 40 vagas por ano pelo Sisu. Sem mensalidade, mas pede dedicação integral por quatro anos. Quem já tem diploma costuma avançar mais rápido com uma especialização e projetos.",
    topicIds: ["ia-matematica-para-modelos", "ia-ml-classico", "ia-redes-neurais-e-treino"],
  },
];
