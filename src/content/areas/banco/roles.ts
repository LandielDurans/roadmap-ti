import type { Role } from "@/domain/content";

// O nome do cargo varia muito entre empresas: compare o que a vaga pede para fazer, não o título.
export const ROLES: Role[] = [
  {
    id: "bd-dba-junior",
    name: "Pessoa Administradora de Banco de Dados Júnior",
    tag: "Porta de entrada",
    description:
      "Atende pedido de acesso, confere se a cópia rodou e voltou, executa manutenção marcada e investiga consulta lenta com apoio. Trabalha com roteiro e aprende o banco pelo que falha nele.",
    coreTopicIds: [
      "bd-laboratorio-postgres",
      "bd-mudar-com-cuidado",
      "bd-copia-logica",
      "bd-papeis-e-permissoes",
    ],
    portfolioProjectIds: ["bd-p01-do-caderno-ao-banco", "bd-p05-autopsia-de-uma-tabela"],
    entryTips: [
      "Mostre um conserto com ensaio: o que previu, o que o banco respondeu e como teria voltado.",
      "Treine dizer o que você faria antes de mexer e o que anotaria se desse errado.",
      "Pergunte na entrevista quem aprova mudança em produção e quando a cópia foi restaurada pela última vez.",
    ],
  },
  {
    id: "bd-dba",
    name: "Pessoa Administradora de Banco de Dados (DBA)",
    tag: "Papel central",
    description:
      "Responde pelo banco de pé, pela cópia que volta, pelo desempenho e pela mudança em produção. Decide junto das equipes o que o banco aguenta e o que precisa mudar antes.",
    coreTopicIds: [
      "bd-vigiar-o-banco",
      "bd-voltar-a-um-instante",
      "bd-consulta-lenta",
      "bd-subir-de-versao",
    ],
    portfolioProjectIds: [
      "bd-p08-painel-de-doze-perguntas",
      "bd-p09-apagaram-a-safra",
      "bd-p10-o-lider-caiu",
    ],
    entryTips: [
      "Leve um ensaio de restauração com o tempo por etapa e o que quebrou na primeira vez.",
      "Saiba dizer quanto se perderia hoje, em minutos, e de onde vem esse número.",
      "Pergunte como é o plantão, quantos bancos há e quem mais sabe restaurar.",
    ],
  },
  {
    id: "bd-desenvolvimento-sql",
    name: "Pessoa Desenvolvedora de Banco de Dados",
    tag: "SQL",
    description:
      "Escreve consulta, carga e código dentro do banco, com teste e plano. Trabalha perto de quem faz o sistema e de quem lê os relatórios.",
    coreTopicIds: [
      "bd-janelas-vizinhas",
      "bd-gravar-em-conjunto",
      "bd-codigo-dentro-do-banco",
      "bd-ler-um-plano",
    ],
    portfolioProjectIds: ["bd-p02-fechamento-da-safra", "bd-p04-rastro-do-pote"],
    entryTips: [
      "Mostre uma consulta que você conferiu por outro caminho e o erro que a conferência pegaria.",
      "Pratique no quadro: diga o que é uma linha do resultado antes de escrever.",
      "Deixe o repositório com carga que roda duas vezes sem mudar nada.",
    ],
  },
  {
    id: "bd-modelagem-de-dados",
    name: "Pessoa Modeladora de Dados",
    tag: "Modelagem",
    description:
      "Ouve quem faz o trabalho, desenha, documenta e defende o modelo usado por vários sistemas. Passa tanto tempo perguntando e escrevendo quanto desenhando.",
    coreTopicIds: [
      "bd-da-conversa-ao-modelo",
      "bd-dependencia-e-forma-normal",
      "bd-valor-com-prazo",
      "bd-desenho-em-revisao",
    ],
    portfolioProjectIds: ["bd-p03-modelo-em-revisao"],
    entryTips: [
      "Leve um modelo com a linha estranha que mudou o desenho e a alternativa que você descartou.",
      "Explique uma ligação em frase, sem usar o diagrama, e ouça a exceção.",
      "Conte como o dicionário fica em dia sem depender da memória de alguém.",
    ],
  },
  {
    id: "bd-desempenho-de-banco",
    name: "Pessoa Especialista em Desempenho de Banco",
    tag: "Desempenho",
    description:
      "Entra quando o banco inteiro está lento, separa fila de trabalho, acha a causa e prova o conserto, inclusive o que ele custa na gravação.",
    coreTopicIds: [
      "bd-consulta-lenta",
      "bd-estimativa-e-estatistica",
      "bd-travas-e-espera",
      "bd-memoria-e-disco",
    ],
    portfolioProjectIds: ["bd-p06-dez-consultas-lentas", "bd-p07-o-ultimo-tambor"],
    entryTips: [
      "Apresente um caso com hipótese escrita antes, páginas antes e depois e o que não funcionou.",
      "Treine ler um plano desconhecido em voz alta, de dentro para fora.",
      "Conte um caso em que a resposta não era índice.",
    ],
  },
  {
    id: "bd-confiabilidade-de-banco",
    name: "Pessoa Engenheira de Confiabilidade de Banco (DBRE)",
    tag: "Automação",
    description:
      "Trata o banco como software: ambiente criado por roteiro, troca de líder ensaiada, cópia testada sozinha e mudança em etapas, com alarme que leva a uma ação.",
    coreTopicIds: [
      "bd-troca-de-lider",
      "bd-ensaio-de-restauracao",
      "bd-alterar-sem-parar",
      "bd-conexao-e-agrupador",
    ],
    portfolioProjectIds: [
      "bd-p09-apagaram-a-safra",
      "bd-p10-o-lider-caiu",
      "bd-p11-mudanca-de-casa",
    ],
    entryTips: [
      "Mostre um roteiro que reprova sozinho quando a cópia está estragada.",
      "Leve o tempo medido de uma troca de líder e o que se perde com confirmação assíncrona.",
      "Diga o que você automatizou, o que preferiu deixar com uma pessoa e por quê.",
    ],
  },
  {
    id: "bd-migracao-e-nuvem",
    name: "Pessoa Especialista em Migração e Banco em Nuvem",
    tag: "Migração",
    description:
      "Leva banco de um fabricante ou centro de dados para outro, confere que nada ficou para trás e diz o que continua com a equipe quando o serviço é gerenciado.",
    coreTopicIds: [
      "bd-mudar-de-banco",
      "bd-outro-relacional",
      "bd-banco-gerenciado",
      "bd-replicacao-logica",
    ],
    portfolioProjectIds: ["bd-p11-mudanca-de-casa", "bd-p12-um-banco-para-mostrar"],
    entryTips: [
      "Mostre um inventário e a lista do que a ferramenta de carga não levou.",
      "Tenha um exemplo de consulta que roda nos dois bancos e devolve coisas diferentes.",
      "Para nuvem, separe em duas colunas o que é do provedor e o que continua seu.",
    ],
  },
];
