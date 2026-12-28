import type { Role } from "@/domain/content";

// O nome varia muito, e em várias empresas isto é parte de outra profissão. A descrição diz o trabalho
// e que palavras procurar. Sem remuneração e sem promessa de vaga.
export const ROLES: Role[] = [
  {
    id: "pc-redacao-e-edicao",
    name: "Redação e edição com IA",
    tag: "Porta de entrada",
    description:
      "Função dentro de comunicação, marketing, jornalismo e editoras: escrever a instrução, revisar o que volta, cuidar da voz da casa e guardar de onde veio cada parte. O anúncio costuma dizer “redator”, “revisor” ou “analista de conteúdo” e citar IA nas tarefas. Escrever bem sem o assistente continua sendo a base.",
    coreTopicIds: [
      "pc-criterio-que-da-para-conferir",
      "pc-portugues-do-brasil",
      "pc-voz-da-casa",
      "pc-separar-o-que-veio-de-onde",
      "pc-procedencia-e-aviso",
      "pc-direitos-do-que-entra-e-sai",
    ],
    portfolioProjectIds: ["pc-p02-respostas-de-atendimento", "pc-p08-carta-em-linguagem-simples"],
    entryTips: [
      "Leve um texto com três colunas: o que o modelo entregou, o que você mudou e o motivo. A terceira coluna mostra o seu trabalho.",
      "Tenha uma ficha de voz de uma página feita para uma instituição de verdade, com a prova às cegas e o que ela revelou.",
      "Saiba responder o que você faz quando o cliente pede para esconder que houve IA.",
    ],
  },
  {
    id: "pc-analise-de-atendimento",
    name: "Curadoria de assistente de atendimento",
    tag: "Atendimento",
    description:
      "Lê conversas do assistente que fala com o público, corrige respostas, mantém a base com data e dono e decide quando o caso vai para uma pessoa. Aparece em anúncios como analista de curadoria de IA, curador de IA conversacional ou analista de conteúdo de atendimento. Quem já atendeu gente sai na frente, porque reconhece a mensagem difícil.",
    coreTopicIds: [
      "pc-limites-e-excecoes",
      "pc-assistente-com-escopo",
      "pc-quem-manda-em-quem",
      "pc-contexto-vencido",
      "pc-casos-que-cobrem",
      "pc-ficha-de-nota",
    ],
    portfolioProjectIds: ["pc-p02-respostas-de-atendimento", "pc-p06-assistente-de-uma-tarefa"],
    entryTips: [
      "Mostre a tabela de exceções e as mensagens que a obrigaram a mudar. Ela diz mais que uma lista de ferramentas.",
      "Conte uma recusa que você escreveu e como a pessoa reagiu no teste.",
      "Leia o anúncio procurando a plataforma de conversa usada pela empresa e faça o tutorial oficial dela antes da entrevista.",
    ],
  },
  {
    id: "pc-engenharia-de-prompt",
    name: "Engenharia de prompt",
    tag: "Papel central",
    description:
      "Transforma uma necessidade em instrução testada, compara versões com os mesmos casos e responde por elas quando o modelo muda. Existe como cargo com esse nome e, também, como parte do trabalho de quem faz produto, conteúdo ou engenharia de IA. Parte das vagas pede Python; leia as tarefas antes de decidir pelo título.",
    coreTopicIds: [
      "pc-regras-que-brigam",
      "pc-escolher-exemplos",
      "pc-amostra-pequena",
      "pc-linha-culpada",
      "pc-prompt-versionado",
      "pc-mudar-de-familia",
      "pc-placar-de-versoes",
    ],
    portfolioProjectIds: [
      "pc-p09-duas-versoes-e-um-placar",
      "pc-p11-mudanca-de-familia",
      "pc-p12-um-prompt-em-uso-por-um-mes",
    ],
    entryTips: [
      "Mostre um placar em que a versão nova não ganhou e a decisão que você tomou. Prova que você mede, e não só escreve.",
      "Treine o exercício ao vivo: perguntar, escrever curto, testar com dois casos, um deles difícil, e mudar uma coisa só.",
      "Se a vaga pede código, faça a fase de Python e siga para a área de Engenharia de IA. Só o texto não cobre o resto do sistema.",
    ],
  },
  {
    id: "pc-engenharia-de-contexto",
    name: "Engenharia de contexto",
    tag: "Técnico",
    description:
      "Decide o que o modelo recebe a cada passo: ficha, trecho buscado, memória, ferramenta e histórico, com o que corta quando não cabe. O título aparece em anúncios em inglês; em português, procure a função dentro de vagas de IA, de produto e de documentação técnica. Pede conforto com arquivo, dado e um pouco de programação.",
    coreTopicIds: [
      "pc-orcamento-da-janela",
      "pc-achar-o-que-esta-no-meio",
      "pc-trecho-buscado-no-pedido",
      "pc-memoria-que-ajuda",
      "pc-descricao-de-ferramenta",
      "pc-cortar-por-orcamento",
      "pc-briefing-de-agente",
    ],
    portfolioProjectIds: ["pc-p04-ficha-que-passa-na-prova", "pc-p10-ataque-ao-proprio-assistente"],
    entryTips: [
      "Leve um antes e depois do mesmo pacote: o que saiu, quanto encolheu e quantas perguntas continuaram certas.",
      "Saiba explicar por que caber na janela não quer dizer ser usado, com um teste seu.",
      "Complete com RAG e ferramentas nas áreas de IA e de Engenharia de IA: esta área ensina a escolher o texto, e não a construir o buscador.",
    ],
  },
  {
    id: "pc-avaliacao-linguistica",
    name: "Avaliação linguística de IA",
    tag: "Qualidade",
    description:
      "Dá nota a respostas com uma ficha, descreve o padrão de erro e aponta problema de língua, tom e viés em português do Brasil. Aparece como linguista, avaliador de respostas ou especialista em língua portuguesa, muitas vezes por projeto. Formação em Letras ou Linguística é requisito em parte dos anúncios.",
    coreTopicIds: [
      "pc-ficha-de-nota",
      "pc-conferencia-independente",
      "pc-portugues-do-brasil",
      "pc-traduzir-com-glossario",
      "pc-vies-e-estereotipo",
      "pc-modelo-dando-nota",
    ],
    portfolioProjectIds: ["pc-p03-checagem-de-um-texto", "pc-p09-duas-versoes-e-um-placar"],
    entryTips: [
      "Mostre uma ficha antes e depois da conversa sobre as discordâncias, com a concordância de cada linha.",
      "Escreva o motivo da nota em uma frase que cite o trecho. Nota sem motivo não ajuda ninguém a consertar a resposta.",
      "Em trabalho por projeto, leia o contrato: sigilo, prazo de pagamento e o que acontece quando o projeto para. Desconfie de quem cobra para você começar.",
    ],
  },
  {
    id: "pc-gestao-do-conhecimento",
    name: "Gestão do conhecimento com IA",
    tag: "Documentos",
    description:
      "Prepara documento para ser lido por gente e por modelo, mantém base com dono e validade, resolve versões que se contradizem e organiza a biblioteca de prompts da equipe. Costuma morar em biblioteca, arquivo, qualidade, suporte interno ou recursos humanos, sem a palavra IA no título.",
    coreTopicIds: [
      "pc-preparar-o-documento",
      "pc-contexto-vencido",
      "pc-ficha-de-contexto",
      "pc-extrair-sem-pular-linha",
      "pc-comparar-documentos",
      "pc-biblioteca-que-se-usa",
    ],
    portfolioProjectIds: ["pc-p04-ficha-que-passa-na-prova", "pc-p05-dossie-de-documento-publico"],
    entryTips: [
      "Leve uma ficha de contexto com a prova das dez perguntas feita por uma pessoa e por um assistente.",
      "Conte uma contradição entre dois documentos que você achou, quem decidiu qual valia e onde ficou escrito.",
      "Mostre o que você aposentou, e não só o que organizou. Base que só cresce ninguém usa.",
    ],
  },
  {
    id: "pc-letramento-em-ia",
    name: "Formação de equipes em uso de IA",
    tag: "Educação e setor público",
    description:
      "Ensina colegas, professores ou servidores a pedir, conferir e proteger dado, escreve a página de uso da equipe e colhe as dúvidas que voltam. É função dentro de treinamento, tecnologia educacional, secretaria de educação e escola de governo. Pede didática e paciência, mais que ferramenta nova.",
    coreTopicIds: [
      "pc-pedido-completo",
      "pc-limpar-antes-de-colar",
      "pc-separar-o-que-veio-de-onde",
      "pc-linguagem-simples",
      "pc-regra-da-profissao",
      "pc-dica-com-desconfianca",
    ],
    portfolioProjectIds: ["pc-p01-cinco-pedidos-da-semana", "pc-p08-carta-em-linguagem-simples"],
    entryTips: [
      "Prepare uma oficina de uma hora com tarefa real de quem assiste, sem slide de promessa, e guarde o que as pessoas erraram.",
      "Tenha uma página “pode, pode com revisão, não pode” feita para uma instituição, com a norma e a data da consulta.",
      "Saiba dizer quando não usar. Quem só mostra truque perde a confiança no primeiro erro.",
    ],
  },
  {
    id: "pc-analise-juridica-com-ia",
    name: "Análise de documentos jurídicos com IA",
    tag: "Jurídico",
    description:
      "Função de estagiário, assistente ou analista em escritório, departamento jurídico e órgão público: extrair cláusula, comparar versão, resumir para quem decide e conferir cada citação. O advogado responde pelo que vai ao processo, e a regra da profissão vem antes da pressa. Exige formação na área ou supervisão de quem tem.",
    coreTopicIds: [
      "pc-extrair-sem-pular-linha",
      "pc-comparar-documentos",
      "pc-afirmacao-com-trecho",
      "pc-pesquisa-com-fonte-aberta",
      "pc-resumo-para-decidir",
      "pc-regra-da-profissao",
    ],
    portfolioProjectIds: ["pc-p03-checagem-de-um-texto", "pc-p05-dossie-de-documento-publico"],
    entryTips: [
      "Faça o dossiê com um edital ou contrato público e mostre a tabela com página e trecho em cada linha.",
      "Leve um caso em que a citação existia e não sustentava a conclusão, e explique qual palavra decidiu.",
      "Conheça a recomendação da OAB e, para tribunal, a resolução do CNJ. Diga a data em que consultou e o que faria com texto sob sigilo.",
    ],
  },
];
