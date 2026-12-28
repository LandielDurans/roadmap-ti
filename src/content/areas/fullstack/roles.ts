import type { Role } from "@/domain/content";

// Oito jeitos de trabalhar atravessando camadas. Sem remuneração nem promessa de vaga: só o que o papel faz
// e como se preparar. O jeito como os cargos aparecem vem de uma amostra pequena de anúncios lida em 2026-12-28.
export const ROLES: Role[] = [
  {
    id: "fs-dev-junior",
    name: "Pessoa Desenvolvedora Full Stack Júnior",
    tag: "Porta de entrada",
    description:
      "Entrega fatias pequenas com revisão: um campo novo que vai da tela à tabela, uma lista com filtro, a correção de um defeito com o teste que o impede de voltar. Nos anúncios costuma vir com React, Node e TypeScript, API REST, SQL e Git, e muitos com o rótulo full stack pedem, na descrição, experiência que já não é de júnior: leia as tarefas antes do título.",
    coreTopicIds: [
      "fs-esquema-na-porta",
      "fs-consulta-que-monta-a-tela",
      "fs-lista-no-endereco",
      "fs-formulario-de-ponta-a-ponta",
    ],
    portfolioProjectIds: ["fs-p02-achados-e-perdidos", "fs-p04-trocas-de-livros"],
    entryTips: [
      "Leve um projeto que outra pessoa consiga rodar pelo README em poucos minutos, e peça a alguém que tente antes de mandar.",
      "Treine contar o caminho de um clique em voz alta, dizendo onde você olharia se ele falhasse em cada passo.",
      "Mostre uma correção sua em pull request, com o teste que falhava antes; ela fala do trabalho do dia a dia melhor do que mais um projeto começado.",
    ],
  },
  {
    id: "fs-dev-pleno",
    name: "Pessoa Desenvolvedora Full Stack",
    tag: "Papel central",
    description:
      "Leva uma funcionalidade do pedido ao ar e responde por ela depois: permissão, transação, teste, publicação e registro. Conversa com quem pediu, combina o recorte e avisa cedo quando o prazo não fecha. Em equipe grande costuma ter um lado mais forte; em equipe pequena cobre os dois.",
    coreTopicIds: [
      "fs-permissao-na-fatia-inteira",
      "fs-invalidar-ao-gravar",
      "fs-trabalho-fora-do-clique",
      "fs-publicar-com-gente-dentro",
    ],
    portfolioProjectIds: ["fs-p05-chaves-do-condominio", "fs-p09-volta-ensaiada"],
    entryTips: [
      "Prepare a história de uma mudança de banco feita com gente usando, com as etapas e o que daria para desfazer em cada uma.",
      "Diga onde você é mais forte e onde é raso, com um exemplo de cada, antes que perguntem.",
      "Leve uma falha sua contada em ordem: o que as pessoas viram, o que você fez primeiro e o que mudou no sistema.",
    ],
  },
  {
    id: "fs-dev-produto",
    name: "Pessoa Engenheira de Produto",
    tag: "Produto",
    description:
      "Decide o recorte junto com quem usa, constrói e volta para ver se serviu. O título aparece bastante em inglês, como product engineer, em anúncios que misturam full stack, conversa com clientes e, com frequência na amostra lida, recursos com IA. O que pesa é escolher o que não fazer e provar com uso, e não a quantidade de telas entregues.",
    coreTopicIds: [
      "fs-recortar-a-fatia",
      "fs-tela-que-se-sustenta",
      "fs-ligar-para-poucos",
      "fs-medir-uso-com-respeito",
    ],
    portfolioProjectIds: ["fs-p04-trocas-de-livros", "fs-p10-produto-em-uso"],
    entryTips: [
      "Conte um pedido que chegou como solução e virou outra coisa depois da conversa, com o que ficou de fora.",
      "Traga um número com tamanho e condição, como “3 de 9 conseguiram a vaga”, e a decisão que ele mudou.",
      "Observe alguém usando um produto seu, sem ajudar, e leve o que você descobriu ali.",
    ],
  },
  {
    id: "fs-primeira-pessoa-tecnica",
    name: "Primeira pessoa de tecnologia de uma empresa pequena",
    tag: "Equipe pequena",
    description:
      "Escolhe a pilha, constrói, publica, atende e prepara a chegada da segunda pessoa. Decide com pouca informação e convive com a decisão. O risco do papel é virar três trabalhos num só: combinar limite, prioridade e plantão faz parte dele tanto quanto programar.",
    coreTopicIds: [
      "fs-escolher-a-pilha",
      "fs-onde-cada-peca-mora",
      "fs-copia-que-volta",
      "fs-rotina-de-poucas-maos",
    ],
    portfolioProjectIds: ["fs-p09-volta-ensaiada", "fs-p10-produto-em-uso"],
    entryTips: [
      "Leve uma decisão de tecnologia escrita em uma página, com o que foi descartado e a condição de rever.",
      "Pergunte quem define prioridade, o que já existe no ar, quem tem as senhas hoje e como foi a última falha.",
      "Mostre a pasta de passagem de um projeto seu e diga quem conseguiu segui-la.",
    ],
  },
  {
    id: "fs-freelancer",
    name: "Pessoa Desenvolvedora Autônoma",
    tag: "Por conta própria",
    description:
      "Fecha um escopo pequeno por escrito, entrega no ar e deixa um manual que o cliente entende. Nos pedidos publicados em plataformas aparecem escopo fechado, pagamento por etapa, código num repositório e documento de publicação. Quem paga a hospedagem, de quem são as contas e o que acontece depois da entrega precisam estar no combinado.",
    coreTopicIds: [
      "fs-recortar-a-fatia",
      "fs-email-do-produto",
      "fs-dependencias-em-dia",
      "fs-rotina-de-poucas-maos",
    ],
    portfolioProjectIds: ["fs-p01-mural-do-predio", "fs-p10-produto-em-uso"],
    entryTips: [
      "Escreva um modelo de proposta com o que entra, o que fica de fora, a cena que dá cada etapa por pronta e quem é dono das contas.",
      "Comece por um problema que você conhece de perto e entregue inteiro, com domínio, cópia de segurança e manual.",
      "Contrato, imposto e responsabilidade por dados pedem orientação profissional antes do primeiro cliente, e não depois.",
    ],
  },
  {
    id: "fs-ferramentas-internas",
    name: "Pessoa Desenvolvedora de Ferramentas Internas",
    tag: "Dentro da empresa",
    description:
      "Faz telas para colegas: cadastro, painel de operação, atendimento e registro de quem mudou o quê. Quem usa está na sala ao lado e reclama no mesmo dia, o que acelera o aprendizado. Anúncios com o nome internal tools aparecem sobretudo em inglês; na amostra em português, o mesmo trabalho veio descrito como implementar e manter sistemas internos.",
    coreTopicIds: [
      "fs-area-de-atendimento",
      "fs-varios-clientes-um-banco",
      "fs-dado-vivo-na-tela",
      "fs-duas-pessoas-editando",
    ],
    portfolioProjectIds: ["fs-p05-chaves-do-condominio", "fs-p06-fila-de-atendimento"],
    entryTips: [
      "Mostre uma ação corretiva com motivo, prévia e registro de antes e depois, e explique por que ela substitui o comando feito à mão.",
      "Passe uma hora vendo alguém trabalhar numa planilha e desenhe a tela que tiraria a parte repetida.",
      "Tenha resposta para “quem pode ver o quê”: sistema interno também guarda dado de gente.",
    ],
  },
  {
    id: "fs-integracoes",
    name: "Pessoa Desenvolvedora de Integrações",
    tag: "Integração",
    description:
      "Liga o produto a pagamento, e-mail e parceiros e responde pelo aviso que não chegou. Lê contrato alheio, escreve o próprio, testa a queda do outro lado e concilia as duas listas. Na amostra lida, o título quase não apareceu: procure por full stack ou back-end com API REST, webhook, fila e documentação para parceiros, às vezes com sistemas antigos no caminho.",
    coreTopicIds: [
      "fs-contrato-escrito",
      "fs-servico-de-fora",
      "fs-webhook-que-chega",
      "fs-segundo-cliente",
    ],
    portfolioProjectIds: ["fs-p02-achados-e-perdidos", "fs-p07-ingressos-da-festa"],
    entryTips: [
      "Leve o desenho de um webhook que sobrevive a aviso repetido, fora de ordem e perdido, com a prova de cada caso.",
      "Documente uma API sua de modo que alguém faça o primeiro pedido em cinco minutos, e cronometre.",
      "Conte como você descobriria se a falha é do seu lado ou do fornecedor, e o que mandaria a ele como evidência.",
    ],
  },
  {
    id: "fs-ponte-front-back",
    name: "Pessoa de Front-end ou Back-end que passa a cobrir a fatia",
    tag: "Transição",
    description:
      "Já domina uma ponta e assume a outra, com atenção ao que se perde no meio. Quem vem da tela costuma precisar de transação, restrição e consulta; quem vem do servidor, de estado, espera, erro no campo e do que vaza para o navegador. A base que a pessoa já tem encurta o caminho, desde que ela aceite ser iniciante outra vez numa parte.",
    coreTopicIds: [
      "fs-tipo-que-sai-do-banco",
      "fs-onde-cada-parte-roda",
      "fs-escolher-a-costura",
      "fs-fluxo-no-navegador",
    ],
    portfolioProjectIds: ["fs-p03-banco-da-lavanderia", "fs-p08-suite-que-barra"],
    entryTips: [
      "Peça, no trabalho atual, uma fatia pequena que atravesse as duas pontas, com revisão de alguém do outro lado.",
      "Vindo do front-end, comece pelo projeto do banco; vindo do back-end, pela lista de trocas, com o JavaScript desligado e ligado.",
      "Na entrevista, conte um defeito que você só entendeu quando passou a olhar a outra camada.",
    ],
  },
];
