import type { Role } from "@/domain/content";

// Oito funções, da primeira vaga à arquitetura. Sem remuneração: só o que o cargo faz e como se preparar.
export const ROLES: Role[] = [
  {
    id: "ae-engenharia-de-ia-junior",
    name: "Pessoa Engenheira de IA Júnior",
    tag: "Porta de entrada",
    description:
      "Encaixa um modelo num serviço que já existe: recebe o pedido, chama, confere a saída, trata a falha e deixa registro. Escreve casos de teste, investiga reclamação com consulta no banco e trabalha com alguém mais experiente revisando. Boa parte do dia é Python comum.",
    coreTopicIds: [
      "ae-contrato-de-saida",
      "ae-servico-http-em-python",
      "ae-conjunto-de-casos",
      "ae-sql-para-investigar-chamadas",
      "ae-testes-do-que-e-seu",
    ],
    portfolioProjectIds: ["ae-p01-painel-das-chamadas", "ae-p03-triagem-de-ponta-a-ponta"],
    entryTips: [
      "Abra a triagem na entrevista e mostre o que acontece com um anexo quebrado, uma recusa e uma saída cortada. A parte feia é a que interessa a quem vai manter.",
      "Treine escrever, sem ajuda, uma função que lê registros com linha torta e devolve uma conta certa: é o exercício que mais se parece com o trabalho.",
      "Quem vem de back-end, dados ou suporte já traz metade: diga qual sistema você manteve e o que quebrou nele.",
    ],
  },
  {
    id: "ae-engenharia-de-ia",
    name: "Pessoa Engenheira de IA",
    tag: "Papel central",
    description:
      "Responde por uma funcionalidade com modelo do primeiro requisito ao plantão. Combina com produto o que conta como erro, escolhe a arquitetura, defende o custo por tarefa resolvida, publica aos poucos e volta atrás quando o número manda.",
    coreTopicIds: [
      "ae-bancada-de-avaliacao",
      "ae-plano-b-ensaiado",
      "ae-custo-por-tarefa",
      "ae-publicar-aos-poucos",
      "ae-conter-a-injecao",
    ],
    portfolioProjectIds: ["ae-p05-bancada-com-juiz-e-portao", "ae-p10-um-mes-em-operacao"],
    entryTips: [
      "Conte uma mudança que você descartou porque a avaliação não sustentou a melhora. Vale mais que a lista do que você publicou.",
      "Leve a conta inteira de uma tarefa: chamadas repetidas, revisão humana e lote, não só o consumo do modelo.",
      "Espere a pergunta “e se o fornecedor cair agora?”. Responda com o ensaio que você fez, não com o que faria.",
    ],
  },
  {
    id: "ae-engenharia-de-avaliacao",
    name: "Pessoa Engenheira de Avaliação de IA",
    tag: "Qualidade",
    description:
      "Cuida da régua que os outros usam: guia de rótulo, casos, gabarito, juízes, bancada e o critério que barra uma versão. Passa o dia lendo resposta ruim, dando nome ao tipo de erro e explicando para a equipe quando uma diferença é só sorteio.",
    coreTopicIds: [
      "ae-rotular-em-dupla",
      "ae-comparar-versoes",
      "ae-juiz-calibrado",
      "ae-fatias-e-grupos",
      "ae-qualidade-com-trafego-real",
    ],
    portfolioProjectIds: ["ae-p02-ficha-de-qualidade", "ae-p05-bancada-com-juiz-e-portao"],
    entryTips: [
      "Mostre um guia de rótulo na primeira e na última versão, com os casos em que você e outra pessoa discordaram.",
      "Saiba dizer de cabeça o que um conjunto de cem casos consegue e não consegue provar.",
      "Quem vem de qualidade de software, linguística, pesquisa ou do próprio atendimento tem vantagem: conhece o erro que o cliente sente.",
    ],
  },
  {
    id: "ae-engenharia-de-busca-e-conhecimento",
    name: "Pessoa Engenheira de Busca e Conhecimento",
    tag: "Documentos",
    description:
      "Mantém o acervo que o modelo consulta: carga diária, documento que mudou, documento apagado, vigência, permissão e troca do modelo de vetores sem parar o serviço. Mede a busca sozinha, antes de culpar a resposta.",
    coreTopicIds: [
      "ae-ingestao-todo-dia",
      "ae-trocar-o-indice-sem-parar",
      "ae-permissao-por-documento",
      "ae-busca-vigiada",
    ],
    portfolioProjectIds: ["ae-p06-acervo-com-permissao"],
    entryTips: [
      "Demonstre com duas contas abertas: a mesma pergunta, respostas diferentes, e a prova de que nada vaza pelo cache.",
      "Tenha uma resposta pronta para “apaguei o documento, em quanto tempo ele some da busca?”, com o número que você mediu.",
      "Experiência com engenharia de dados, biblioteconomia ou gestão de documento conta muito aqui. Escreva no currículo.",
    ],
  },
  {
    id: "ae-engenharia-de-agentes",
    name: "Pessoa Engenheira de Agentes",
    tag: "Automação com efeito",
    description:
      "Constrói fluxos em que o modelo age em sistema real: abre chamado, altera pedido, devolve dinheiro. Desenha ferramenta para um chamador que erra, garante que a ação saia uma vez só, pede aprovação onde dói e prova tudo num mundo de mentira.",
    coreTopicIds: [
      "ae-ferramenta-para-quem-erra",
      "ae-efeito-uma-vez-so",
      "ae-agente-que-sobrevive-a-queda",
      "ae-mundo-simulado",
    ],
    portfolioProjectIds: ["ae-p07-agente-de-pedidos"],
    entryTips: [
      "Derrube o processo no meio de um reembolso, ao vivo, e mostre o banco depois. É a melhor demonstração que um agente pode ter.",
      "Explique quando você não usaria agente. Quem só sabe dizer sim para agente preocupa quem vai manter.",
      "Base de back-end faz diferença: transação, fila e repetição aparecem na entrevista antes de qualquer framework.",
    ],
  },
  {
    id: "ae-operacao-de-ia",
    name: "Pessoa Engenheira de Operação de IA (LLMOps)",
    tag: "Operação",
    description:
      "Olha por vários serviços com modelo ao mesmo tempo: rastro, metas, alerta, versão no ar, cota dividida entre equipes, gasto e incidente. Cuida para que qualquer pessoa consiga dizer qual versão respondeu a um pedido de ontem.",
    coreTopicIds: [
      "ae-rastro-que-explica",
      "ae-metas-e-alertas",
      "ae-pacote-de-comportamento",
      "ae-incidente-com-modelo",
      "ae-limites-e-filas-justas",
    ],
    portfolioProjectIds: ["ae-p04-dia-ruim-do-fornecedor", "ae-p08-sala-de-operacao"],
    entryTips: [
      "Leve um relatório de incidente seu, com linha do tempo e as ações que tinham dono. Pode ser ensaio, desde que esteja escrito que foi.",
      "Conte de um alerta que acordava gente à toa e do que você pôs no lugar. Quem opera sabe que aviso demais é o mesmo que nenhum.",
      "Vindo de DevOps ou SRE, estude primeiro avaliação. A infraestrutura você já conhece; resposta errada com HTTP 200 é que é novo.",
    ],
  },
  {
    id: "ae-plataforma-de-inferencia",
    name: "Pessoa Engenheira de Plataforma de Inferência",
    tag: "Modelo próprio",
    description:
      "Hospeda modelo aberto e o oferece às outras equipes como serviço com meta de demora e vazão. Escolhe e fixa a versão dos pesos, calcula memória de GPU, regula a fila, protege as rotas e defende a conta quando alugar uma API sairia melhor.",
    coreTopicIds: [
      "ae-servir-modelo-aberto",
      "ae-gpu-na-conta",
      "ae-origem-das-pecas",
      "ae-adaptador-do-treino-ao-ar",
    ],
    portfolioProjectIds: ["ae-p09-modelo-aberto-no-ar"],
    entryTips: [
      "Um modelo pequeno medido com carga de verdade ensina e prova mais que um grande que só respondeu uma vez.",
      "Leve a decisão escrita, com os dois lados da conta e a pergunta “o que me faria voltar para a API?”.",
      "Linux, contêiner e rede pesam tanto quanto IA. Se for o seu ponto fraco, faça antes o roadmap de Linux.",
    ],
  },
  {
    id: "ae-arquitetura-de-ia",
    name: "Pessoa Arquiteta de Soluções de IA",
    tag: "Sênior",
    description:
      "Escolhe o desenho entre várias opções possíveis, faz a conta aparecer e combina limite com produto, segurança e jurídico antes de alguém prometer demais. Escreve decisões, revisa sistemas dos outros e às vezes conclui que o problema não pede modelo nenhum.",
    coreTopicIds: [
      "ae-desenho-de-sistema-no-quadro",
      "ae-alugar-ou-hospedar",
      "ae-norma-virando-tarefa",
      "ae-combinar-com-produto-e-juridico",
    ],
    portfolioProjectIds: ["ae-p10-um-mes-em-operacao"],
    entryTips: [
      "Não é primeira vaga. Chega-se aqui depois de manter sistema no ar e de ter voltado atrás numa escolha própria.",
      "Pratique dizer não com proposta: o que dá para lançar agora, com qual limite escrito, e o que precisa mudar para o resto entrar.",
      "Registre decisões com alternativas, consequência e data de revisão. Três dessas, lidas com calma, contam mais que um diagrama bonito.",
    ],
  },
];
