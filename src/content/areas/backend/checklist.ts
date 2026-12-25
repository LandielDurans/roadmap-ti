import type { ChecklistItem } from "@/domain/content";

// 20 itens nos 4 grupos, específicos de back-end Java.
export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo ---
  {
    id: "be-cv-uma-pagina",
    group: "curriculo",
    text: "Currículo de uma página, coluna única, com o cargo pretendido no topo (por exemplo Desenvolvimento Back-end Java) e links clicáveis para GitHub e LinkedIn.",
    why: "Quem tria lê rápido e precisa entender em segundos para qual vaga você serve; layout simples também é lido corretamente por sistemas automáticos.",
  },
  {
    id: "be-cv-stack-agrupada",
    group: "curriculo",
    text: "Habilidades agrupadas: linguagem (Java, SQL), framework (Spring Boot, Spring Data, Spring Security), dados (PostgreSQL, Redis), mensageria (Kafka), operação (Docker, CI/CD) e testes (JUnit, Testcontainers). Só entra o que você sabe explicar.",
    why: "Cada item listado pode virar pergunta; uma lista menor e verdadeira resiste melhor à entrevista que uma lista cheia.",
  },
  {
    id: "be-cv-projeto-com-problema-e-resultado",
    group: "curriculo",
    text: "Cada projeto em até três linhas: problema, decisão técnica e resultado medido por você. Exemplo de formato: reduzi a listagem de N consultas para 2 com projeção, verificado por teste que conta consultas.",
    why: "Listar tecnologia mostra contato; ligar decisão a resultado mostra julgamento. O número precisa ser real, porque será questionado.",
  },
  {
    id: "be-cv-experiencia-anterior-traduzida",
    group: "curriculo",
    text: "Se está em transição, descreva a experiência anterior pelo que serve ao back-end: processos que você automatizou, sistemas que usou a fundo, atendimento a cliente, prazos e dados que analisou.",
    why: "Conhecer um domínio, como saúde, varejo ou finanças, ajuda a entender regra de negócio, e isso raramente aparece se você não escrever.",
  },
  {
    id: "be-cv-ia-com-precisao",
    group: "curriculo",
    text: "Se citar IA, diga o que construiu e como avaliou: por exemplo, triagem com saída estruturada testada em 60 casos rotulados. Evite frases como domínio de IA.",
    why: "Afirmação vaga sobre IA virou comum; descrever avaliação, limites e testes diferencia quem fez de quem só usou.",
  },
  // --- LinkedIn ---
  {
    id: "be-li-titulo-objetivo",
    group: "linkedin",
    text: "Título com função e tecnologias principais, como Desenvolvimento Back-end | Java, Spring Boot, PostgreSQL, sem lista interminável nem frase motivacional.",
    why: "É o texto que aparece na busca e ao lado do seu nome em toda interação.",
  },
  {
    id: "be-li-sobre-com-provas",
    group: "linkedin",
    text: "Seção Sobre curta: o que você faz, dois projetos com link e o tipo de problema que gosta de resolver.",
    why: "Dá contexto para quem chegou pelo título e leva direto à prova de trabalho.",
  },
  {
    id: "be-li-post-de-investigacao",
    group: "linkedin",
    text: "Publique pelo menos três textos curtos sobre investigações suas: um N+1 encontrado, um plano de execução melhorado, uma condição de corrida reproduzida, sempre com o antes e o depois.",
    why: "Mostra raciocínio e comunicação escrita, duas coisas que o time avalia e que o código sozinho não revela.",
  },
  {
    id: "be-li-rede-com-contexto",
    group: "linkedin",
    text: "Ao se conectar com alguém da área, escreva uma mensagem específica sobre algo que a pessoa publicou ou construiu, sem pedir vaga na primeira frase.",
    why: "Conversa com assunto gera resposta; pedido genérico costuma ser ignorado.",
  },
  // --- GitHub ---
  {
    id: "be-gh-sobe-com-um-comando",
    group: "github",
    text: "Cada projeto fixado sobe com um comando (`docker compose up` ou o wrapper do build) e foi testado num clone limpo, de preferência por outra pessoa.",
    why: "Quem avalia tem poucos minutos; se o projeto não roda de primeira, dificilmente haverá uma segunda tentativa.",
  },
  {
    id: "be-gh-readme-de-servico",
    group: "github",
    text: "README com problema, diagrama, como rodar, exemplo de requisição e resposta, decisões tomadas e limitações conhecidas.",
    why: "Admitir limites mostra maturidade e conduz a entrevista para um assunto que você domina.",
  },
  {
    id: "be-gh-testes-e-pipeline",
    group: "github",
    text: "Testes unitários e de integração com banco real rodando num pipeline verde, com o resultado visível no README.",
    why: "É a evidência mais rápida de que você trabalha como um time profissional espera.",
  },
  {
    id: "be-gh-historico-legivel",
    group: "github",
    text: "Commits pequenos com mensagens que dizem o porquê e, em pelo menos um projeto, pull requests com descrição, mesmo trabalhando sozinho.",
    why: "O histórico mostra o seu processo; um único commit gigante sugere código copiado.",
  },
  {
    id: "be-gh-sem-segredos-e-com-licenca",
    group: "github",
    text: "Nenhuma senha, chave de API ou arquivo `.env` no histórico, um `.env.example` com valores falsos e licença declarada.",
    why: "Credencial exposta é explorada rapidamente e, para quem avalia uma pessoa de back-end, é um sinal de alerta imediato.",
  },
  {
    id: "be-gh-contribuicao-real",
    group: "github",
    text: "Pelo menos uma contribuição aceita em projeto aberto do ecossistema Java, nem que seja documentação ou um teste que reproduz um defeito.",
    why: "Prova que você lê código alheio, segue regras de um projeto e recebe revisão, que é a rotina do trabalho.",
  },
  // --- Candidatura ---
  {
    id: "be-ca-vaga-lida-por-inteiro",
    group: "candidatura",
    text: "Para cada vaga, separe requisitos em tenho prova, tenho base e não tenho, e adapte o currículo com os termos da descrição que são verdadeiros para você.",
    why: "Evita candidatura em massa sem retorno e mostra o que estudar em seguida.",
  },
  {
    id: "be-ca-roteiro-do-projeto",
    group: "candidatura",
    text: "Treine apresentar o seu melhor projeto em três minutos: problema, desenho, uma decisão difícil, uma falha e o que mudaria.",
    why: "Quase toda conversa técnica começa por aí, e a resposta ensaiada libera sua atenção para as perguntas seguintes.",
  },
  {
    id: "be-ca-treino-de-codigo",
    group: "candidatura",
    text: "Mantenha treino regular de exercícios explicando em voz alta, com tempo marcado, e revise estruturas de dados, SQL e concorrência em Java.",
    why: "Resolver em silêncio é outra habilidade; na entrevista contam o raciocínio, as perguntas e a reação a uma dica.",
  },
  {
    id: "be-ca-desafio-tecnico",
    group: "candidatura",
    text: "Em desafio para casa, entregue menos escopo com qualidade: README, testes, decisões e o que faria com mais tempo. Leia a regra sobre uso de IA e informe o que usou.",
    why: "O avaliador julga critério e honestidade; código que você não sabe defender é percebido na conversa seguinte.",
  },
  {
    id: "be-ca-registro-de-processos",
    group: "candidatura",
    text: "Registre cada processo: vaga, data, etapas, perguntas que errou e retorno. Estude cada pergunta errada na mesma semana.",
    why: "Transforma recusa em plano de estudo e revela padrões, como cair sempre na etapa de banco de dados.",
  },
];
