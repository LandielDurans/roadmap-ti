import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "ia-cv-foco-do-cargo",
    group: "curriculo",
    text: 'O título e o resumo dizem que tipo de trabalho com IA você faz (aplicações com LLM, busca e RAG, automação, avaliação), em vez de "especialista em IA".',
    why: "O termo genérico não ajuda quem lê a encaixar você numa vaga e costuma gerar desconfiança quando não vem acompanhado de prova.",
  },
  {
    id: "ia-cv-resultado-medido",
    group: "curriculo",
    text: 'Cada projeto de IA informa o que foi medido, em quantos casos e contra qual base de comparação. Exemplo só de formato: "Busca híbrida acertou o trecho em 41 de 50 perguntas; a busca só vetorial, em 33".',
    why: "Uma porcentagem solta não pode ser avaliada. Número com contexto vira assunto de entrevista, e você só deve escrever o que consegue reproduzir.",
  },
  {
    id: "ia-cv-habilidades-em-camadas",
    group: "curriculo",
    text: "Habilidades separadas em programação (Python, SQL, Git, testes), sistemas com LLM (API, saídas estruturadas, RAG, agentes, MCP) e qualidade (evals, segurança, observabilidade).",
    why: "Mostra que existe base de engenharia por trás. Uma lista só com nomes de ferramentas de IA sugere uso superficial.",
  },
  {
    id: "ia-cv-uso-x-construcao",
    group: "curriculo",
    text: "Está claro o que você construiu e o que apenas usou: usar o Claude no dia a dia é diferente de integrar a API, e ambos são diferentes de treinar um modelo.",
    why: "Misturar os níveis é um dos exageros mais fáceis de descobrir na primeira pergunta técnica.",
  },
  {
    id: "ia-cv-experiencia-de-negocio",
    group: "curriculo",
    text: "Sua experiência anterior em outra área aparece ligada a um problema que você resolveu com IA.",
    why: "Conhecer o processo de saúde, direito, vendas ou indústria por dentro ajuda a escolher o problema certo, algo que ferramenta nenhuma ensina.",
  },

  // --- LinkedIn ---
  {
    id: "ia-li-projeto-explicado",
    group: "linkedin",
    text: "Pelo menos uma publicação explica um projeto seu em linguagem simples: problema, solução, o que falhou e o que você mediu.",
    why: "Mostra que você sabe comunicar. Contar uma falha com honestidade se destaca num assunto cheio de promessas.",
  },
  {
    id: "ia-li-destaque-com-demo",
    group: "linkedin",
    text: "A seção Em destaque traz o melhor projeto, com vídeo curto e link para o repositório.",
    why: "Quem recruta nem sempre vai clonar o código, mas assiste a dois minutos de demonstração.",
  },
  {
    id: "ia-li-sem-dados-de-cliente",
    group: "linkedin",
    text: "Nenhuma captura de tela, prompt ou exemplo publicado mostra dados de cliente, de colega ou da empresa.",
    why: "Um vazamento no próprio perfil desqualifica quem se candidata a trabalhar com dados e pode ter consequência legal.",
  },
  {
    id: "ia-li-cursos-com-aplicacao",
    group: "linkedin",
    text: "Cada curso de IA listado está ligado a algo que você fez com ele; os que não geraram nada ficaram de fora.",
    why: "Certificado comprova presença. A aplicação comprova aprendizado, e uma lista longa esconde o que interessa.",
  },

  // --- GitHub ---
  {
    id: "ia-gh-readme-com-limites",
    group: "github",
    text: "O README de cada projeto tem problema, como rodar, tabela de resultados, custo aproximado por uso e uma seção sobre o que o sistema não faz.",
    why: "A seção de limites é rara e mostra que você testou de verdade.",
  },
  {
    id: "ia-gh-evals-no-repositorio",
    group: "github",
    text: "O conjunto de avaliação e o comando que reproduz os números estão no repositório, com dados públicos ou fictícios.",
    why: "É a diferença mais visível entre um projeto de tutorial e um trabalho de engenharia com IA.",
  },
  {
    id: "ia-gh-sem-segredos",
    group: "github",
    text: "Nenhuma chave de API aparece no código nem no histórico do Git; existe um `.env.example` e a verificação de segredos do GitHub está ligada.",
    why: "Chave publicada é encontrada por robôs em pouco tempo e gera gasto na sua conta. Apagar no último commit não resolve: é preciso revogar a chave.",
  },
  {
    id: "ia-gh-instrucoes-para-agentes",
    group: "github",
    text: "Um dos repositórios tem um `CLAUDE.md` curto e útil, com comandos, convenções e armadilhas, e commits que mostram trabalho em etapas pequenas.",
    why: "Revela como você trabalha com agentes de código: com contexto, limites e revisão, e não com um único commit gigante.",
  },
  {
    id: "ia-gh-autoria-clara",
    group: "github",
    text: "O repositório informa onde houve ajuda de IA e quais decisões e verificações foram suas, e você consegue explicar qualquer arquivo dele.",
    why: "O uso de IA é esperado. O problema é não entender o que está publicado com o seu nome.",
  },

  // --- Candidatura ---
  {
    id: "ia-cand-ler-tarefas-da-vaga",
    group: "candidatura",
    text: "Antes de enviar, você classificou a vaga pelas tarefas (integrar modelos, treinar modelos, dados, plataforma, automação) e ajustou o projeto em destaque a ela.",
    why: "O mesmo título cobre trabalhos muito diferentes. Um projeto de RAG diz pouco para uma vaga de treino de modelos.",
  },
  {
    id: "ia-cand-demo-funcionando",
    group: "candidatura",
    text: "A demonstração foi testada numa máquina limpa na véspera, tem limite de gasto e um vídeo de reserva caso o serviço caia.",
    why: "Modelos são aposentados, cotas acabam e links quebram. Um vídeo garante que o trabalho seja visto.",
  },
  {
    id: "ia-cand-regras-de-uso-de-ia",
    group: "candidatura",
    text: "Você perguntou se pode usar IA no teste técnico e, quando usou, descreveu na entrega como usou e como verificou.",
    why: "As regras variam entre empresas. Combinar antes evita eliminação e transforma o uso em ponto a favor.",
  },
  {
    id: "ia-cand-desenho-de-sistema",
    group: "candidatura",
    text: "Você treinou em voz alta um desenho de sistema com IA em 30 minutos, cobrindo requisitos, dados, avaliação, falhas, custo e segurança.",
    why: "É onde a diferença entre usar uma ferramenta e projetar uma solução aparece, e falar em voz alta mostra as lacunas que a leitura esconde.",
  },
  {
    id: "ia-cand-perguntas-sobre-maturidade",
    group: "candidatura",
    text: "Você levou perguntas sobre como a empresa mede qualidade, que dados pode usar e quem responde quando a IA erra.",
    why: "As respostas mostram se existe um trabalho real esperando ou só a vontade de ter IA.",
  },
];
