import type { Role } from "@/domain/content";

// O nome do cargo varia muito entre empresas: compare o que a vaga pede para fazer, não o título.
export const ROLES: Role[] = [
  {
    id: "dv-operacao-junior",
    name: "Analista de Operações e Automação",
    tag: "Porta de entrada",
    description:
      "Publica versões, acompanha registro, atende chamado e transforma passo repetido em script. Costuma trabalhar com roteiro escrito por outra pessoa e aprende o sistema pelo que falha nele.",
    coreTopicIds: [
      "dv-terminal-para-operar",
      "dv-script-de-publicacao",
      "dv-registro-vira-numero",
      "dv-rodar-duas-vezes",
      "dv-ferramenta-da-equipe",
    ],
    portfolioProjectIds: ["dv-p01-publicar-e-voltar", "dv-p02-caixa-de-operacao"],
    entryTips: [
      "Mostre um script seu que se recusa a agir quando não tem certeza. Vale mais que um que faz muita coisa.",
      "Treine explicar o que cada resposta de erro já descarta, sem abrir o computador.",
      "Pergunte na entrevista quem atende fora do horário e o que está escrito para esses casos.",
    ],
  },
  {
    id: "dv-engenharia-devops",
    name: "Pessoa Engenheira DevOps",
    tag: "Papel central",
    description:
      "Cuida do caminho da mudança: pipeline, pacote, infraestrutura em arquivo e publicação. Em empresa pequena responde pelo conjunto; em grande, por uma parte dele junto das equipes de produto.",
    coreTopicIds: [
      "dv-medir-a-entrega",
      "dv-primeiro-pipeline",
      "dv-imagem-enxuta",
      "dv-infra-no-pipeline",
      "dv-entregar-por-git",
    ],
    portfolioProjectIds: [
      "dv-p04-pipeline-que-barra",
      "dv-p06-dois-ambientes",
      "dv-p09-canario-com-freio",
    ],
    entryTips: [
      "Conte uma mudança do commit até quem usa, com o tempo de cada etapa e onde ela esperou.",
      "Leve uma mudança ruim que o seu pipeline barrou e uma que passou, com o que você fez depois.",
      "Leia a vaga pelos verbos: “manter servidores” e “construir plataforma” são trabalhos diferentes com o mesmo título.",
    ],
  },
  {
    id: "dv-engenharia-de-confiabilidade",
    name: "Pessoa Engenheira de Confiabilidade (SRE)",
    tag: "Confiabilidade",
    description:
      "Combina meta com o produto, vigia o orçamento de erro, conduz incidente e elimina trabalho repetido. Programa bastante, porque boa parte do conserto é código.",
    coreTopicIds: [
      "dv-indicador-do-usuario",
      "dv-meta-e-orcamento",
      "dv-alerta-que-acorda",
      "dv-carga-antes-do-feriado",
      "dv-conduzir-o-incidente",
    ],
    portfolioProjectIds: [
      "dv-p08-da-queixa-ao-culpado",
      "dv-p10-vespera-de-feriado",
      "dv-p11-incidente-de-ensaio",
    ],
    entryTips: [
      "Faça de cabeça a conta de uma meta: 99,5% em 30 dias deixam 216 minutos de falha. E saiba dizer quando a conta em minutos engana.",
      "Leve uma análise de incidente do seu laboratório com ação concluída e reteste.",
      "Pergunte quantas pessoas estão na escala e quantos chamados houve no último mês.",
    ],
  },
  {
    id: "dv-engenharia-de-plataforma",
    name: "Pessoa Engenheira de Plataforma",
    tag: "Plataforma",
    description:
      "Constrói o caminho pronto que outras equipes usam para criar e publicar serviço, e mede se ele ajudou. Além da parte técnica, conversa muito com quem usa e diz não com motivo.",
    coreTopicIds: [
      "dv-pipeline-para-muitos",
      "dv-espaco-para-todos",
      "dv-plataforma-como-produto",
      "dv-caminho-pronto",
      "dv-conta-com-dono",
    ],
    portfolioProjectIds: ["dv-p07-balsa-no-cluster", "dv-p12-plataforma-de-bolso"],
    entryTips: [
      "Peça a alguém que crie um serviço com o seu modelo e conte onde a pessoa travou.",
      "Fale de adoção e de tempo poupado antes de falar de ferramenta.",
      "Prepare um exemplo de pedido que você recusou e como explicou.",
    ],
  },
  {
    id: "dv-engenharia-de-entrega",
    name: "Pessoa Engenheira de Build e Entrega",
    tag: "Entrega",
    description:
      "Deixa a construção rápida, repetível e com origem provada para muitos repositórios. O usuário é a própria equipe de desenvolvimento, que sente cada minuto de fila.",
    coreTopicIds: [
      "dv-pipeline-rapido",
      "dv-onde-o-pipeline-roda",
      "dv-construir-igual",
      "dv-um-pacote-para-todos",
      "dv-servicos-que-combinam",
    ],
    portfolioProjectIds: ["dv-p04-pipeline-que-barra", "dv-p05-pacote-com-origem"],
    entryTips: [
      "Desenhe o caminho mais comprido do seu pipeline e mostre o que tentou e não adiantou.",
      "Saiba explicar por que o mesmo código pode dar pacotes diferentes.",
      "Contribua com o pipeline de um projeto aberto: a mudança fica pública e revisada.",
    ],
  },
  {
    id: "dv-seguranca-da-entrega",
    name: "Pessoa Engenheira de Segurança da Entrega",
    tag: "Segurança",
    description:
      "Reduz o poder do pipeline, cuida de segredo e decide o que pode entrar no cluster. Trabalha junto das equipes, porque barreira que ninguém entende acaba contornada.",
    coreTopicIds: [
      "dv-pipeline-com-pouco-poder",
      "dv-cofre-de-segredos",
      "dv-trocar-segredo-no-ar",
      "dv-origem-provada",
      "dv-cluster-cercado",
    ],
    portfolioProjectIds: ["dv-p05-pacote-com-origem", "dv-p07-balsa-no-cluster"],
    entryTips: [
      "Mostre a recusa acontecendo: imagem adulterada, permissão larga, rede fechada.",
      "Para cada barreira, diga o que ela ainda deixa passar.",
      "Conte uma troca de segredo sem parada, com a prova de que ninguém usava mais o antigo.",
    ],
  },
  {
    id: "dv-administracao-de-cluster",
    name: "Pessoa Administradora de Kubernetes",
    tag: "Cluster",
    description:
      "Mantém o cluster de várias equipes: espaço, cerca, atualização e diagnóstico. Passa parte do tempo lendo notas de versão, porque o que muda ali quebra o serviço dos outros.",
    coreTopicIds: [
      "dv-cluster-por-dentro",
      "dv-entrada-do-trafego",
      "dv-espaco-para-todos",
      "dv-atualizar-o-cluster",
      "dv-investigar-no-cluster",
    ],
    portfolioProjectIds: ["dv-p07-balsa-no-cluster", "dv-p11-incidente-de-ensaio"],
    entryTips: [
      "Peça a alguém que plante defeitos no seu cluster e treine com relógio: a prova CKA também é prática.",
      "Leve o roteiro de uma atualização feita com os serviços no ar e as falhas contadas.",
      "Saiba defender quando um cluster não é necessário.",
    ],
  },
];
