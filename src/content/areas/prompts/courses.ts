import type { Course } from "@/domain/content";

/** Sites de quem oferece os cursos: valem só para cursos (ADR 0010). */
export const COURSE_DOMAINS: readonly string[] = [
  "aiforgood.itu.int", // AI for Good, da União Internacional de Telecomunicações: curso em português para servidor público.
  "deeplearning.ai", // DeepLearning.AI: curso curto de prompt para quem programa.
];

// Páginas abertas em 27/12/2026. Primeiro os em português, depois os de quem ensina ou coordena,
// e por último os que pedem código.
export const COURSES: Course[] = [
  {
    id: "pc-curso-ms-escreva-prompts",
    kind: "curso",
    title: "Escreva prompts eficazes para alcançar os melhores resultados",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/modules/write-effective-prompts-do-more-prompting/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Sete unidades curtas sobre as partes de um pedido: contexto, objetivo, origem e expectativas, com exemplos de escritório no Copilot.",
    bestFor:
      "Quem trabalha com Word, Excel e Outlook e quer começar em português, em uma tarde, sem instalar nada.",
    caveat:
      "Os exemplos supõem o Copilot, e parte dos recursos depende da licença que a sua empresa contratou. A ideia das quatro partes serve em qualquer assistente.",
    topicIds: ["pc-pedido-completo", "pc-o-que-o-modelo-recebe", "pc-corrigir-o-rumo"],
  },
  {
    id: "pc-curso-prompt-servidor-publico",
    kind: "curso",
    title: "Engenharia de prompt eficaz para servidores públicos",
    provider: "Apolitical, no AI for Good (ITU)",
    url: "https://aiforgood.itu.int/aifg-course/engenharia-de-prompt-eficaz-para-servidores-publicos/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Menos de uma hora, com atividades e questionários: o que é um bom pedido em tarefa de governo, como escrevê-lo e como avaliar e refinar a resposta.",
    bestFor:
      "Servidor municipal, estadual ou federal que quer um primeiro contato em português, com o próprio trabalho em mente.",
    caveat:
      "É uma introdução. O catálogo informa que é gratuito e tem certificado; confirme na inscrição, porque a página do curso não repete o custo. A regra do seu órgão sobre dados vem antes.",
    topicIds: ["pc-pedido-completo", "pc-regra-da-profissao", "pc-linguagem-simples"],
  },
  {
    id: "pc-curso-ms-prompts-educadores",
    kind: "curso",
    title: "Crie prompts com propósito, em parceria com ISTE+ASCD",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/modules/prompt-with-purpose/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Oito unidades para sair do pedido improvisado: propósito, público, restrições e critérios de revisão num modelo que se repete e que se ensina à turma.",
    bestFor:
      "Professor da escola ou da faculdade que quer planejar com IA e responder pela qualidade do que leva à sala.",
    caveat:
      "Os padrões citados são da ISTE e da UNESCO. Confira a BNCC e a regra da sua escola, e não ponha nome nem trabalho identificado de aluno no pedido.",
    topicIds: ["pc-leitor-e-uso", "pc-criterio-que-da-para-conferir", "pc-regra-da-profissao"],
  },
  {
    id: "pc-curso-ms-setor-publico",
    kind: "curso",
    title: "Aprimore os serviços do setor público com IA generativa",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/modules/enhance-public-sector-services-generative-ai/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Nove unidades sobre onde a IA generativa cabe no serviço público: produtividade, processos internos, segurança e uso responsável.",
    bestFor:
      "Quem coordena equipe em órgão público e precisa decidir por onde começar, mais do que escrever o pedido.",
    caveat:
      "Tem pouca prática de escrita e usa casos com produtos da empresa. Leia junto com a norma brasileira do seu órgão.",
    topicIds: ["pc-regra-da-profissao", "pc-texto-conta-busca-ou-regra", "pc-procedencia-e-aviso"],
  },
  {
    id: "pc-curso-enap-linguagem-simples",
    kind: "curso",
    title: "Linguagem simples aproxima o governo das pessoas. Como usar? (apostila)",
    provider: "Enap, com o (011).lab",
    url: "https://repositorio.enap.gov.br/handle/1/6181",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Apostila de 73 páginas, em três módulos, com o passo a passo para reescrever texto público e testar com quem lê. Licença aberta.",
    bestFor:
      "Quem vai fazer o projeto do comunicado e quer aprender a reescrever à mão antes de pedir a um assistente.",
    caveat:
      "É de 2020, anterior à Lei 15.263/2025, e não fala de IA. O método continua útil; para a obrigação legal, leia a lei.",
    topicIds: ["pc-linguagem-simples", "pc-portugues-do-brasil", "pc-leitor-e-uso"],
  },
  {
    id: "pc-curso-github-fundamentos-prompts",
    kind: "curso",
    title: "Generative AI for Beginners, lição 4: Fundamentos de Engenharia de Prompts",
    provider: "Microsoft, no GitHub",
    url: "https://github.com/microsoft/generative-ai-for-beginners/blob/main/translations/pt-BR/04-prompt-engineering-fundamentals/README.md",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Texto aberto que liga token, modelo base e instrução aos primeiros pedidos, com exercícios em caderno de Python.",
    bestFor:
      "Quem já programa um pouco e prefere ler no próprio ritmo, com o material salvo no computador.",
    caveat:
      "A tradução é automática e o próprio repositório avisa disso; na dúvida, abra o original em inglês. O caderno pede chave de um serviço pago, mas a leitura vale sem ele.",
    topicIds: ["pc-o-que-o-modelo-recebe", "pc-ordem-das-partes", "pc-prompt-como-molde"],
  },
  {
    id: "pc-curso-google-ai-professional",
    kind: "certificacao",
    title: "Google AI Professional Certificate",
    provider: "Google",
    url: "https://grow.google/prompting/",
    lang: "pt-BR",
    cost: "pago",
    level: "base",
    focus:
      "Oito cursos de cerca de uma hora: fundamentos e pedido, planejamento, pesquisa, escrita, imagem e vídeo, dados e criação de aplicativo, com atividades práticas.",
    bestFor:
      "Quem quer um caminho guiado, com certificado de marca conhecida, e pode assinar a plataforma por pouco tempo.",
    caveat:
      "É por assinatura e usa os produtos do Google. O original é em inglês, com tradução para o português do Brasil. Certificado não substitui um caso seu, com teste e resultado.",
    topicIds: [
      "pc-pedido-completo",
      "pc-pesquisa-com-fonte-aberta",
      "pc-mostrar-trabalho-de-prompt",
    ],
  },
  {
    id: "pc-curso-openai-academy",
    kind: "curso",
    title: "OpenAI Academy: cursos com selo",
    provider: "OpenAI",
    url: "https://help.openai.com/en/articles/20001270-openai-academy-courses",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Catálogo de cursos curtos: fundamentos, uso aplicado, agentes e avaliação. O de fundamentos trata de pedido, contexto e revisão.",
    bestFor:
      "Quem usa o ChatGPT no trabalho e quer praticar com o curso de fundamentos antes de escolher outro do catálogo.",
    caveat:
      "Pede conta para guardar o progresso. A própria empresa diz que o selo não é certificação oficial, e os exemplos são do produto dela.",
    topicIds: ["pc-pedido-completo", "pc-o-que-o-modelo-recebe", "pc-separar-o-que-veio-de-onde"],
  },
  {
    id: "pc-curso-ai-fluency",
    kind: "curso",
    title: "AI Fluency: Framework & Foundations",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/ai-fluency-framework-foundations",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Catorze lições em torno de quatro hábitos: o que delegar, como descrever, como julgar o que volta e como responder pelo resultado.",
    bestFor:
      "Quem já escreve pedidos e quer pôr nome no que faz antes e depois deles. Serve de base para os cursos por profissão da mesma casa.",
    caveat:
      "Em inglês e mais reflexivo que prático: reserve umas quatro horas e faça os exercícios com uma tarefa sua, ou fica só o vocabulário.",
    topicIds: [
      "pc-texto-conta-busca-ou-regra",
      "pc-separar-o-que-veio-de-onde",
      "pc-corrigir-o-rumo",
    ],
  },
  {
    id: "pc-curso-capacidades-e-limites",
    kind: "curso",
    title: "AI Capabilities and Limitations",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/ai-capabilities-and-limitations",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Treze lições que explicam o erro pela causa: previsão de palavra, conhecimento com data, memória de trabalho e obediência à instrução.",
    bestFor:
      "Quem decora dica e quer entender por que o meio do documento some ou por que a citação inventada parece real.",
    caveat:
      "São umas três horas e meia em inglês, com o modelo da casa como exemplo. O raciocínio vale para outros; limites e datas, confira na página do assistente que você usa.",
    topicIds: ["pc-o-que-o-modelo-recebe", "pc-achar-o-que-esta-no-meio", "pc-contexto-vencido"],
  },
  {
    id: "pc-curso-fluency-educadores",
    kind: "curso",
    title: "AI Fluency for Educators",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/ai-fluency-for-educators",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Quatro lições, em cerca de uma hora e meia, que levam os quatro hábitos para o desenho da disciplina, os materiais e as atividades.",
    bestFor:
      "Professor universitário que já fez o curso de fundamentos e quer aplicar na própria disciplina.",
    caveat:
      "O curso de fundamentos é recomendado antes. Para regra de uso em trabalho de aluno, siga a da sua instituição e as orientações nacionais.",
    topicIds: [
      "pc-regra-da-profissao",
      "pc-criterio-que-da-para-conferir",
      "pc-procedencia-e-aviso",
    ],
  },
  {
    id: "pc-curso-fluency-educacao-basica",
    kind: "curso",
    title: "AI Fluency for K-12 Educators",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/ai-fluency-for-k-12-educators",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Dez lições em que o professor escreve um documento reutilizável com seu papel, objetivos e valores, cria material para a turma e define limites de uso.",
    bestFor:
      "Professor de escola que lê em inglês e quer sair com a própria ficha de contexto pronta, e não só com ideias.",
    caveat:
      "Fala em ferramenta aprovada pelo distrito escolar, que aqui corresponde à sua rede ou escola. Troque o currículo pela BNCC e invente os alunos dos exemplos.",
    topicIds: ["pc-ficha-de-contexto", "pc-limpar-antes-de-colar", "pc-instrucao-fixa"],
  },
  {
    id: "pc-curso-fluency-terceiro-setor",
    kind: "curso",
    title: "AI Fluency for Nonprofits",
    provider: "Claude Academy (Anthropic), com a GivingTuesday",
    url: "https://academy.claude.com/courses/ai-fluency-for-nonprofits",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Nove lições com trabalho de organização social: pesquisa, escrita, privacidade de quem é atendido, análise de dados e fluxo de trabalho.",
    bestFor:
      "Equipe pequena de ONG, associação ou projeto comunitário que precisa combinar uso e cuidado ao mesmo tempo.",
    caveat:
      "São cerca de quatro horas em inglês, e a captação de recursos descrita segue outra realidade. Comece pela lição de privacidade e adapte o resto.",
    topicIds: ["pc-pesquisa-com-fonte-aberta", "pc-limpar-antes-de-colar", "pc-dividir-a-tarefa"],
  },
  {
    id: "pc-curso-fluency-pequeno-negocio",
    kind: "curso",
    title: "AI Fluency for Small Businesses",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/ai-fluency-for-small-businesses",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Oito lições que terminam em duas peças: um fluxo de trabalho com revisão de gente no meio e uma política de uso de IA em uma página.",
    bestFor:
      "Dono de loja, consultório ou oficina que faz tudo com pouca gente e quer um processo, e não uma lista de prompts.",
    caveat:
      "Não é curso de finanças nem de lei. Número que vai para imposto ou contrato continua com o contador e com o sistema.",
    topicIds: ["pc-dividir-a-tarefa", "pc-corrigir-o-rumo", "pc-procedencia-e-aviso"],
  },
  {
    id: "pc-curso-ensinar-fluencia",
    kind: "curso",
    title: "Teaching AI Fluency",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/teaching-ai-fluency",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Sete lições para quem ensina: desenhar trabalhos, conduzir a turma e avaliar se ela delega, descreve, julga e responde melhor pelo que faz.",
    bestFor:
      "Docente ou facilitador que já conhece os quatro hábitos, tem uma turma e precisa de um jeito de avaliar.",
    caveat:
      "Recomenda o curso de fundamentos antes e leva umas quatro horas e meia. É material para adaptar: a tarefa tem de sair do trabalho de quem está na sala.",
    topicIds: ["pc-dica-com-desconfianca", "pc-ficha-de-nota", "pc-regra-da-profissao"],
  },
  {
    id: "pc-curso-w3c-acessibilidade",
    kind: "curso",
    title: "Digital Accessibility Foundations",
    provider: "W3C WAI",
    url: "https://www.w3.org/WAI/courses/foundations-course/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Como pessoas com deficiência usam conteúdo digital, com que tecnologia, e os princípios e verificações que saem daí.",
    bestFor:
      "Quem vai descrever imagem ou transcrever áudio e precisa saber para quem escreve antes de pedir rascunho ao modelo.",
    caveat:
      "De 16 a 20 horas, em inglês, com o certificado cobrado à parte. Não fala de IA nem treina a escrita da descrição: para isso, use o guia de imagens do próprio W3C.",
    topicIds: ["pc-descrever-para-quem-nao-ve", "pc-audio-em-ata", "pc-leitor-e-uso"],
  },
  {
    id: "pc-curso-prompt-para-devs",
    kind: "curso",
    title: "ChatGPT Prompt Engineering for Developers",
    provider: "DeepLearning.AI, com a OpenAI",
    url: "https://www.deeplearning.ai/courses/chatgpt-prompt-eng",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "intermediario",
    focus:
      "Nove vídeos curtos com código ao lado: resumir, classificar, transformar, expandir e montar um atendente, sempre mudando o pedido e olhando o efeito.",
    bestFor:
      "Quem terminou a primeira parte da fase de Python e quer ver pedidos rodando dentro de um programa.",
    caveat:
      "Usa a API da OpenAI. A página descreve o acesso gratuito como temporário, e a conquista registrada no perfil exige o plano pago.",
    topicIds: ["pc-prompt-como-molde", "pc-conferir-com-regras", "pc-corrigir-o-rumo"],
  },
  {
    id: "pc-curso-contexto-certo",
    kind: "curso",
    title: "Give Claude the Right Context",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/give-claude-the-right-context",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Onze lições sobre o que vai em cada chamada: documento com citação, trecho buscado, contagem de tokens, conversa compactada e memória.",
    bestFor:
      "Quem já corta contexto por orçamento num programa e quer ver o mesmo problema dentro de um produto.",
    caveat:
      "Exige ler Python e já ter feito uma chamada à API da empresa, que cobra por uso. Quem não programa encontra as mesmas decisões na fase de contexto desta área.",
    topicIds: [
      "pc-orcamento-da-janela",
      "pc-cortar-por-orcamento",
      "pc-trecho-buscado-no-pedido",
      "pc-memoria-que-ajuda",
    ],
  },
  {
    id: "pc-curso-context-course",
    kind: "curso",
    title: "The Context Course",
    provider: "Hugging Face",
    url: "https://huggingface.co/learn/context-course/unit0/introduction",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Contexto para agentes de código: habilidades empacotadas, ferramentas ligadas por protocolo e ajudantes que começam sem a conversa.",
    bestFor:
      "Quem escreveu um briefing de agente e quer transformar aquilo em arquivos que a equipe reaproveita.",
    caveat:
      "Pede Python básico, terminal e um agente de código instalado. Os certificados saem com 70% nos questionários; o maior exige também um projeto final.",
    topicIds: ["pc-briefing-de-agente", "pc-descricao-de-ferramenta", "pc-biblioteca-que-se-usa"],
  },
  {
    id: "pc-curso-uso-de-ferramentas",
    kind: "curso",
    title: "Tool Use with the Messages API",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/tool-use-with-the-messages-api",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Nove lições sobre ligar ferramentas a um modelo. A primeira é a que mais interessa aqui: descrição e campos que levam à escolha certa.",
    bestFor:
      "Quem programa com a API e quer parar de resolver com código um problema que é de redação.",
    caveat:
      "O curso é gratuito, mas supõe ferramentas já funcionando no seu código e prática com chave de API, que pode gerar custo. Quem não programa pode ler só a primeira lição.",
    topicIds: ["pc-descricao-de-ferramenta", "pc-briefing-de-agente", "pc-segredo-fora-do-prompt"],
  },
  {
    id: "pc-curso-introducao-evals",
    kind: "curso",
    title: "Introduction to evals",
    provider: "Claude Academy (Anthropic)",
    url: "https://academy.claude.com/courses/introduction-to-evals",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Quatro lições: meta de acerto, casos com nota por código e por modelo, conserto do prompt antes de trocar de modelo e rodada automática a cada mudança.",
    bestFor:
      "Quem já fez um placar à mão, sabe o que é um caso bom e quer que a rodada aconteça sozinha.",
    caveat:
      "Supõe Python, a API da empresa e casos seus com resposta esperada. Leve daqui a escolha dos casos e a conta da amostra pequena.",
    topicIds: ["pc-casos-que-cobrem", "pc-modelo-dando-nota", "pc-placar-de-versoes"],
  },
  {
    id: "pc-curso-ms-avaliar-aplicativos",
    kind: "curso",
    title: "Avaliando aplicativos de IA generativos",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/modules/evaluate-generative-ai-apps/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Nove unidades: que dados usar no teste, que medida escolher, como funciona um avaliador escrito em prompt e que armadilhas há na leitura do resultado.",
    bestFor:
      "Quem quer o vocabulário de avaliação em português e trabalha numa empresa que já usa essa nuvem.",
    caveat:
      "O exercício pede assinatura da nuvem, que pode cobrar. Leia as unidades de conceito e faça a prática com a sua planilha.",
    topicIds: ["pc-ficha-de-nota", "pc-modelo-dando-nota", "pc-rodar-e-anotar"],
  },
  {
    id: "pc-curso-ms-versoes-no-github",
    kind: "curso",
    title: "Gerenciar prompts para agentes no Microsoft Foundry utilizando o GitHub",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/modules/prompt-versioning-genaiops/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Oito unidades sobre guardar o prompt em repositório, organizar as pastas, testar a mudança e publicar com segurança.",
    bestFor:
      "Equipe que saiu da pasta compartilhada e vai levar os prompts para o mesmo lugar em que guarda o código.",
    caveat:
      "O exercício depende da nuvem da empresa e de conhecer o básico dela e do GitHub. A organização das versões vale para qualquer fornecedor.",
    topicIds: ["pc-prompt-versionado", "pc-revisar-prompt-alheio", "pc-placar-de-versoes"],
  },
];
