import type { Course } from "@/domain/content";

/** Sites de quem oferece os cursos: valem só para cursos (ADR 0010). */
export const COURSE_DOMAINS: readonly string[] = [
  "coursera.org", // Página oficial do curso de Python da USP.
  "penseallen.github.io", // Livro aberto Pense em Python, em português.
  "pythonfluente.com", // Livro aberto Python Fluente, publicado pelo autor.
  "learn.temporal.io", // Cursos oficiais da Temporal.
  "mlsysbook.ai", // Livro aberto Machine Learning Systems.
  "databricks.com", // Página oficial da certificação.
  "nvidia.com", // Página oficial da certificação.
];

/**
 * Cursos, livros abertos e certificações da área, conferidos na página de quem oferece em 2026-12-26.
 * Sem preço: a página oficial é a fonte. Em certificação, `lang` é a língua da prova.
 */
export const COURSES: Course[] = [
  {
    id: "ae-curso-usp-python-parte-1",
    kind: "curso",
    title: "Introdução à Ciência da Computação com Python, Parte 1",
    provider: "Universidade de São Paulo (USP), no Coursera",
    url: "https://www.coursera.org/learn/ciencia-computacao-python-conceitos",
    lang: "pt-BR",
    cost: "pago",
    level: "base",
    focus:
      "Nove módulos do zero: variáveis, condições, repetição, funções, depuração, listas e os primeiros testes com pytest, fechando com programas completos.",
    bestFor:
      "Quem nunca programou e quer aula gravada em português, com exercício corrigido, antes de ler os primeiros registros. Só pede matemática do ensino fundamental.",
    caveat:
      "O Coursera cobra pelo acesso com certificado; há pedido de auxílio financeiro, e a opção de cursar sem certificado aparece ou não na hora da matrícula. Não chega a arquivos, tipos nem rede: isso fica para os tópicos de Python daqui.",
    topicIds: ["ae-python-primeiros-registros", "ae-testes-do-que-e-seu"],
  },
  {
    id: "ae-curso-pense-em-python",
    kind: "curso",
    title: "Pense em Python, 2ª edição",
    provider: "Allen B. Downey, tradução publicada como livro aberto",
    url: "https://penseallen.github.io/PensePython2e/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Livro inteiro na web, de variáveis e funções a dicionários, arquivos e classes, com estudos de caso e um apêndice só sobre como depurar.",
    bestFor:
      "Quem aprende melhor lendo no próprio ritmo e quer voltar a um capítulo quantas vezes precisar. Os capítulos de listas, dicionários e arquivos casam com a leitura de lotes de chamadas.",
    caveat:
      "É leitura: ninguém corrige os exercícios. Não trata de anotação de tipo, `dataclass` nem `asyncio`, que você vai usar todo dia aqui.",
    topicIds: ["ae-python-primeiros-registros", "ae-python-arquivos-e-formatos"],
  },
  {
    id: "ae-curso-python-fluente",
    kind: "curso",
    title: "Python Fluente, 2ª edição",
    provider: "Luciano Ramalho, publicado como livro aberto",
    url: "https://pythonfluente.com/2/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Como a linguagem funciona por dentro e como escrever do jeito dela: estruturas de dados, classes de dados, dicas de tipo, protocolos, geradores e programação assíncrona.",
    bestFor:
      "Quem já escreve Python e quer parar de traduzir de outra linguagem. Leia os capítulos de classes de dados, protocolos e concorrência junto com os tópicos de tipos e de espera simultânea.",
    caveat:
      "O próprio autor avisa que não serve para quem está começando. Os exemplos foram testados no Python 3.10, então recurso mais novo, como o `TaskGroup`, você procura na documentação.",
    topicIds: [
      "ae-python-tipos-e-modulos",
      "ae-python-espera-simultanea",
      "ae-uma-porta-para-o-modelo",
    ],
  },
  {
    id: "ae-curso-cs50-python",
    kind: "curso",
    title: "CS50's Introduction to Programming with Python",
    provider: "Universidade Harvard",
    url: "https://cs50.harvard.edu/python/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Dez semanas de aula e lista de exercícios: funções, condições, laços, exceções, bibliotecas, testes de unidade, arquivos, expressões regulares e objetos.",
    bestFor:
      "Quem lê inglês e aprende resolvendo problema com correção automática. As semanas de exceções, testes e arquivos preparam direto para ler lotes de chamadas.",
    caveat:
      "Enviar exercício para correção pede conta no edX, e o certificado verificado é pago por lá. Não passa por programação assíncrona nem por banco de dados.",
    topicIds: [
      "ae-python-primeiros-registros",
      "ae-python-arquivos-e-formatos",
      "ae-testes-do-que-e-seu",
    ],
  },
  {
    id: "ae-curso-cs50-sql",
    kind: "curso",
    title: "CS50's Introduction to Databases with SQL",
    provider: "Universidade Harvard",
    url: "https://cs50.harvard.edu/sql/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Sete semanas que começam por consultar e juntar tabelas em SQLite e seguem por desenho, gravação, visões, otimização e uma passada por PostgreSQL e MySQL.",
    bestFor:
      "Quem vai investigar chamadas com consulta e nunca escreveu um `JOIN`. As duas primeiras semanas já bastam para o tópico de SQL; o resto prepara para guardar conversas e responder com consulta.",
    caveat:
      "O curso é geral: nada de modelo, custo por versão ou registro torto. Como no CS50 de Python, a correção pede conta no edX e o certificado é pago.",
    topicIds: ["ae-sql-para-investigar-chamadas", "ae-conversas-no-banco", "ae-perguntas-ao-banco"],
  },
  {
    id: "ae-curso-introduction-to-evals",
    kind: "curso",
    title: "Introduction to evals",
    provider: "Anthropic, na Claude Academy",
    url: "https://academy.claude.com/courses/introduction-to-evals",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Quatro lições em cerca de uma hora: escolher o modelo por medida, montar a menor avaliação que presta, mexer na instrução antes de subir de modelo e levar tudo à integração contínua.",
    bestFor:
      "Quem já escreveu requisito e casos e quer ver o caminho inteiro em código antes de montar a própria bancada.",
    caveat:
      "Só trata de tarefa resolvida em uma chamada: a página avisa que não cobre agente nem demora. Para aplicar ao seu caso é preciso ter chave de API, que cobra por uso.",
    topicIds: [
      "ae-conjunto-de-casos",
      "ae-comparar-versoes",
      "ae-bancada-de-avaliacao",
      "ae-portao-antes-do-merge",
    ],
  },
  {
    id: "ae-curso-evaluating-ai-agents",
    kind: "curso",
    title: "Evaluating AI Agents",
    provider: "DeepLearning.AI, com a Arize AI",
    url: "https://www.deeplearning.ai/courses/evaluating-ai-agents",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "intermediario",
    focus:
      "Quinze vídeos e seis exemplos de código sobre registrar os passos de um agente e avaliar cada parte dele: a escolha da ferramenta, o resultado de cada uma e o caminho percorrido.",
    bestFor:
      "Quem já tem um agente rodando e só sabe dizer se a resposta final pareceu boa. Vale antes de construir o mundo simulado.",
    caveat:
      "A página diz que o acesso é gratuito por tempo limitado, e a tarefa avaliada fica no plano pago. Os exemplos usam a ferramenta da empresa parceira: aproveite a ideia e guarde os dados num formato seu.",
    topicIds: [
      "ae-bancada-de-avaliacao",
      "ae-juiz-calibrado",
      "ae-mundo-simulado",
      "ae-rastro-que-explica",
    ],
  },
  {
    id: "ae-curso-llmops",
    kind: "curso",
    title: "LLMOps",
    provider: "DeepLearning.AI, com o Google Cloud",
    url: "https://www.deeplearning.ai/courses/llmops",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "intermediario",
    focus:
      "Uma hora e meia sobre a linha de montagem de um ajuste: preparar dados, versionar, automatizar o treino supervisionado com Kubeflow Pipelines e servir o resultado com filtro de segurança.",
    bestFor:
      "Quem está decidindo sobre ajuste fino e quer ver, do começo ao fim, o que ele exige além do treino.",
    caveat:
      "Tudo acontece dentro do Google Cloud e gira em torno de ajuste fino, então é uma fatia do assunto que o título promete. A gratuidade é anunciada como temporária e o teste avaliado é do plano pago.",
    topicIds: [
      "ae-decidir-o-ajuste-fino",
      "ae-dados-de-ajuste-com-linhagem",
      "ae-adaptador-do-treino-ao-ar",
    ],
  },
  {
    id: "ae-curso-genaiops-microsoft",
    kind: "formacao",
    title: "Operacionalizar aplicativos de IA generativos (GenAIOps)",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/paths/operationalize-gen-ai-apps/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Sete módulos de leitura e exercício: planejar, versionar instruções no GitHub, avaliar por experimento, ajustar modelo, automatizar a avaliação, monitorar e rastrear em produção.",
    bestFor:
      "Quem trabalha com Azure ou vai prestar a prova AI-300 e quer ver avaliação, observação e publicação gradual nas ferramentas da Microsoft, em português.",
    caveat:
      "Supõe que você já conhece os serviços básicos de IA do Azure, e os exercícios pedem assinatura, que pode cobrar pelo uso. A tradução tem trechos estranhos: na dúvida, abra a versão em inglês.",
    topicIds: [
      "ae-portao-antes-do-merge",
      "ae-rastro-que-explica",
      "ae-metas-e-alertas",
      "ae-pacote-de-comportamento",
    ],
  },
  {
    id: "ae-curso-ai-agents-for-beginners",
    kind: "curso",
    title: "Agentes de IA para Iniciantes",
    provider: "Microsoft, no GitHub",
    url: "https://github.com/microsoft/ai-agents-for-beginners/blob/main/translations/pt-BR/README.md",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Dezoito lições com cadernos em Python: uso de ferramenta, planejamento, vários agentes, protocolos, contexto, memória, publicação e proteção de agentes.",
    bestFor:
      "Quem ainda não montou nenhum agente e quer o vocabulário e alguns exemplos rodando antes de discutir alçada e efeito único.",
    caveat:
      "Os exemplos em nuvem pedem assinatura do Azure, e a página informa que a tradução foi feita por IA. Ensina a construir; retomar depois da queda e provar que a ação saiu uma vez ficam por sua conta.",
    topicIds: ["ae-alcada-do-agente", "ae-ferramenta-para-quem-erra", "ae-catalogo-de-ferramentas"],
  },
  {
    id: "ae-curso-llm-zoomcamp",
    kind: "curso",
    title: "LLM Zoomcamp",
    provider: "DataTalks.Club",
    url: "https://github.com/DataTalksClub/llm-zoomcamp",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Módulos gravados sobre busca com agente, vetores em PostgreSQL, orquestração, carga de dados, avaliação antes e depois de publicar e acompanhamento com painel, mais um projeto final.",
    bestFor:
      "Quem programa em Python, usa o terminal sem medo e quer praticar busca e acompanhamento num projeto só, com código aberto para comparar.",
    caveat:
      "No ritmo próprio não há correção nem certificado, que só saem na turma com prazo. Rodar os exercícios gasta um pouco de API. Permissão por documento e troca de índice em uso não são o foco.",
    topicIds: [
      "ae-busca-minima-que-responde",
      "ae-ingestao-todo-dia",
      "ae-qualidade-com-trafego-real",
      "ae-rastro-que-explica",
    ],
  },
  {
    id: "ae-curso-mlops-zoomcamp",
    kind: "curso",
    title: "MLOps Zoomcamp",
    provider: "DataTalks.Club",
    url: "https://github.com/DataTalksClub/mlops-zoomcamp",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Registro de experimento com MLflow, orquestração, publicação de modelo, monitoramento com Evidently e Grafana e boas práticas de entrega, fechando num projeto de ponta a ponta.",
    bestFor:
      "Quem vai operar também modelo clássico, de previsão ou classificação, e quer a base de operação que as vagas de plataforma costumam cobrar.",
    caveat:
      "Pede experiência com programação e noções de aprendizado de máquina. Na consulta não havia turma ao vivo planejada, e sem turma não há certificado. O modelo de linguagem não é o assunto.",
    topicIds: ["ae-perceber-a-mudanca", "ae-publicar-aos-poucos", "ae-ciclo-de-melhoria"],
  },
  {
    id: "ae-curso-temporal-101-python",
    kind: "curso",
    title: "Temporal 101 with Python",
    provider: "Temporal",
    url: "https://learn.temporal.io/courses/temporal_101/python/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cerca de duas horas no ritmo próprio sobre execução durável: fluxo, atividade, histórico de eventos e o que acontece quando o processo cai no meio.",
    bestFor:
      "Quem escreveu o diário de passos à mão e quer comparar com um serviço feito para isso antes de escolher.",
    caveat:
      "Mostra só o produto da casa. Faça depois da versão em tabela própria: quem começa por ele costuma não perceber qual problema está sendo resolvido.",
    topicIds: ["ae-agente-que-sobrevive-a-queda", "ae-efeito-uma-vez-so"],
  },
  {
    id: "ae-curso-smol-course",
    kind: "curso",
    title: "smol-course: Fine-Tuning Language Models",
    provider: "Hugging Face",
    url: "https://huggingface.co/learn/smol-course/unit0/1",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Ajuste de modelo pequeno na prática: treino por instrução, avaliação, alinhamento por preferência e modelos que leem imagem, com exercícios e certificado gratuito dos fundamentos.",
    bestFor:
      "Quem já decidiu, com número, que vale ajustar e conhece o básico de PyTorch e de Transformers. A primeira unidade já basta para treinar o adaptador que esta área pede.",
    caveat:
      "Na consulta, três unidades finais ainda apareciam como futuras. Ajuda ter GPU, própria ou alugada. O curso ensina a treinar; decidir se era o caso de treinar é o tópico anterior.",
    topicIds: [
      "ae-decidir-o-ajuste-fino",
      "ae-dados-de-ajuste-com-linhagem",
      "ae-adaptador-do-treino-ao-ar",
    ],
  },
  {
    id: "ae-curso-machine-learning-systems",
    kind: "curso",
    title: "Machine Learning Systems",
    provider: "Vijay Janapa Reddi, Universidade Harvard (livro aberto)",
    url: "https://mlsysbook.ai/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Livro de referência sobre o sistema em volta do modelo: dados, desempenho, aceleradores, serviço, operação e escala, com material de laboratório à parte.",
    bestFor:
      "Quem quer entender por que a conta da GPU, a demora e a operação saem do jeito que saem. Use para consulta quando a dúvida aparecer, não para ler de ponta a ponta.",
    caveat:
      "Só o primeiro volume está publicado; o segundo está em prévia e os outros, em preparação. É acadêmico e trata de aprendizado de máquina em geral, então a parte de modelo de linguagem fica diluída.",
    topicIds: ["ae-gpu-na-conta", "ae-orcamento-de-latencia", "ae-perceber-a-mudanca"],
  },
  {
    id: "ae-curso-sre-classroom",
    kind: "curso",
    title: "SRE Classroom",
    provider: "Google",
    url: "https://sre.google/classroom/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Material aberto de oficinas de desenho de sistema com conta na mão e de definição de metas de serviço, com slides, folha de exercício e guia de quem conduz.",
    bestFor:
      "Grupo de estudo que quer treinar desenho em voz alta. A oficina de metas ajuda antes de criar alertas; as de sistema grande, antes da entrevista.",
    caveat:
      "É roteiro de oficina, não aula gravada: sozinho rende pouco. Os problemas são de infraestrutura e não têm modelo no meio; leve a pergunta “como eu saberia que está certo?” você mesmo.",
    topicIds: ["ae-desenho-de-sistema-no-quadro", "ae-metas-e-alertas", "ae-carga-e-capacidade"],
  },
  {
    id: "ae-cert-aws-aip-c01",
    kind: "certificacao",
    title: "AWS Certified Generative AI Developer, Professional (AIP-C01)",
    provider: "Amazon Web Services",
    url: "https://aws.amazon.com/pt/certification/certified-generative-ai-developer-professional/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Prova de 75 questões em 180 minutos sobre construir e pôr em produção soluções de IA generativa na AWS, com o Amazon Bedrock no centro.",
    bestFor:
      "Quem já publica na AWS: a página recomenda dois anos com aplicações em produção e um com IA generativa. O guia da prova também serve para conferir lacunas, mesmo sem prestar.",
    caveat:
      "A página é em português, mas a prova, na consulta, saía em inglês, japonês, coreano e chinês simplificado. Cobra serviço da AWS: não substitui um sistema seu mantido no ar.",
    topicIds: [
      "ae-entrevista-de-engenharia-de-ia",
      "ae-alugar-ou-hospedar",
      "ae-conter-a-injecao",
      "ae-custo-por-tarefa",
    ],
  },
  {
    id: "ae-cert-azure-ai-300",
    kind: "certificacao",
    title: "Machine Learning Operations Engineer Associate (exame AI-300)",
    provider: "Microsoft",
    url: "https://learn.microsoft.com/pt-br/credentials/certifications/operationalizing-machine-learning-and-generative-ai-solutions/",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Cobra infraestrutura e ciclo de vida de modelo clássico no Azure Machine Learning e, na outra parte, publicação, avaliação, observação e otimização de aplicações generativas no Foundry.",
    bestFor:
      "Quem opera ou quer operar IA em empresa que usa Azure e já mexe com Python, GitHub Actions e infraestrutura como código.",
    caveat:
      "A página está em português e a prova, só em inglês na consulta. Quase metade é operação de modelo clássico, que esta área não ensina. A renovação é periódica e feita online.",
    topicIds: [
      "ae-entrevista-de-engenharia-de-ia",
      "ae-metas-e-alertas",
      "ae-publicar-aos-poucos",
      "ae-pacote-de-comportamento",
    ],
  },
  {
    id: "ae-cert-databricks-genai-engineer",
    kind: "certificacao",
    title: "Databricks Certified Generative AI Engineer Associate",
    provider: "Databricks",
    url: "https://www.databricks.com/learn/certification/genai-engineer-associate",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Prova de 45 questões em 90 minutos: desenho de aplicação, preparo de dados, desenvolvimento, publicação, governança, avaliação e acompanhamento, tudo na plataforma da empresa.",
    bestFor:
      "Quem trabalha onde os dados já vivem no Databricks. O português do Brasil está entre as línguas da prova, e a página recomenda seis meses de prática.",
    caveat:
      "Vale por dois anos e mede o jeito Databricks de resolver. Só cerca de um décimo da prova é avaliação e acompanhamento, que aqui são o coração da área.",
    topicIds: [
      "ae-busca-minima-que-responde",
      "ae-ingestao-todo-dia",
      "ae-bancada-de-avaliacao",
      "ae-entrevista-de-engenharia-de-ia",
    ],
  },
  {
    id: "ae-cert-nvidia-agentic-ai",
    kind: "certificacao",
    title: "NVIDIA-Certified Professional: Agentic AI",
    provider: "NVIDIA",
    url: "https://www.nvidia.com/en-us/learn/certification/agentic-ai-professional/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Prova de 60 a 70 questões em duas horas sobre desenho e desenvolvimento de agentes, avaliação, publicação em escala, memória, dados, operação, segurança e supervisão humana.",
    bestFor:
      "Quem já tem um ou dois anos na área e agente em produção, e quer um roteiro para achar o que ainda não sabe. Combina com os tópicos de agentes, operação e segurança.",
    caveat:
      "Só em inglês e com validade de dois anos. Uma parte trata da plataforma da própria NVIDIA, e operação pesa pouco na nota; o seu relatório de incidente diz mais sobre isso.",
    topicIds: [
      "ae-alcada-do-agente",
      "ae-mundo-simulado",
      "ae-aprovacao-que-protege",
      "ae-entrevista-de-engenharia-de-ia",
    ],
  },
];
