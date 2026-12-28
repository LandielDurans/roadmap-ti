import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "ae-fase-0",
    order: 0,
    code: "ATO 0",
    title: "O modelo dentro de um sistema",
    short: "Modelo no sistema",
    description:
      "O que separa uma demonstração de um serviço em uso, como se comporta uma peça que varia e cobra por uso, e a oficina para errar sem gastar.",
    outcomes: [
      "Você aponta, num pedido real, em que etapa está o defeito antes de culpar o modelo.",
      "Você explica por que a mesma pergunta pode dar respostas diferentes e o que isso muda no projeto.",
      "Você tem um projeto Python com Git, chave fora do código e um modelo simulado que falha quando você manda.",
    ],
    milestoneProjectIds: ["ae-p01-painel-das-chamadas"],
  },
  {
    id: "ae-fase-1",
    order: 1,
    code: "ATO 1",
    title: "Python e SQL para operar um sistema com modelo",
    short: "Python e SQL",
    description:
      "A linguagem na medida do trabalho: ler registros, dar nome e tipo aos dados, esperar várias respostas, testar o que é seu e investigar com consulta.",
    outcomes: [
      "Você lê um arquivo de chamadas, separa a linha torta e diz quantas falharam e quanto demoraram.",
      "Você faz dez chamadas ao mesmo tempo com teto, prazo e cancelamento.",
      "Você testa o caminho da falha sem depender da rede nem da sorte.",
      "Você responde com uma consulta SQL qual versão ficou mais lenta e mais cara.",
    ],
    milestoneProjectIds: ["ae-p01-painel-das-chamadas"],
  },
  {
    id: "ae-fase-2",
    order: 2,
    code: "ATO 2",
    title: "Dizer o que é bom antes de construir",
    short: "O que é bom",
    description:
      "Requisito com número, linha de base, conjunto de casos, rótulo em dupla e a conta que diz se uma versão é melhor ou só teve sorte.",
    outcomes: [
      "Você transforma um pedido vago em critério que pode reprovar o sistema.",
      "Você monta um conjunto de casos com origem, dono e versão.",
      "Você escolhe a métrica e o limiar pelo que cada erro custa.",
      "Você diz se a versão nova ganhou ou se a diferença cabe no acaso.",
    ],
    milestoneProjectIds: ["ae-p02-ficha-de-qualidade"],
  },
  {
    id: "ae-fase-3",
    order: 3,
    code: "ATO 3",
    title: "Contrato entre o modelo e o código",
    short: "Contrato",
    description:
      "Uma entrada única para o modelo, saída conferida em forma, valor e verdade, e a regra de negócio onde ela pode ser testada.",
    outcomes: [
      "Você troca de fornecedor mexendo num arquivo, com os mesmos testes passando.",
      "Você recusa uma saída bem formada e errada antes de ela chegar ao banco.",
      "Você decide, por motivo, entre reparar, repetir, recusar e chamar uma pessoa.",
    ],
    milestoneProjectIds: ["ae-p03-triagem-de-ponta-a-ponta"],
  },
  {
    id: "ae-fase-4",
    order: 4,
    code: "ATO 4",
    title: "O serviço em volta do modelo",
    short: "Serviço",
    description:
      "Rota, streaming, fila, conversa guardada, lote, contêiner e voz: o que faz o modelo caber num produto que outras pessoas usam.",
    outcomes: [
      "Você publica uma API em Python com erro previsível e documentação que sai do código.",
      "Você cancela o gasto quando a pessoa fecha a tela no meio da resposta.",
      "Você tira da requisição o que demora e mostra em que pé está.",
      "Você sobe serviço, fila e banco juntos em outra máquina sem receita verbal.",
    ],
    milestoneProjectIds: ["ae-p03-triagem-de-ponta-a-ponta"],
  },
  {
    id: "ae-fase-5",
    order: 5,
    code: "ATO 5",
    title: "Falha, tempo e custo sob controle",
    short: "Falha, tempo e custo",
    description:
      "Repetição com limite, cota dividida, cache que não vaza, plano B que já foi testado e a conta por tarefa resolvida.",
    outcomes: [
      "Você passa por uma hora ruim do fornecedor sem derrubar o seu serviço nem multiplicar chamadas.",
      "Você mostra onde foi cada segundo e o que dá para fazer em paralelo.",
      "Você diz quanto custa uma tarefa que deu certo, com a tentativa e a revisão na conta.",
      "Você sabe com quantos pedidos por minuto o sistema começa a atrasar.",
    ],
    milestoneProjectIds: ["ae-p04-dia-ruim-do-fornecedor"],
  },
  {
    id: "ae-fase-6",
    order: 6,
    code: "ATO 6",
    title: "Avaliação que não para",
    short: "Avaliação contínua",
    description:
      "Bancada com um comando, leitura de casos, juiz conferido contra gente, portão no merge e amostra do uso real.",
    outcomes: [
      "Você compara duas versões e mostra os casos que mudaram de lado.",
      "Você sabe em quantos casos o seu juiz automático erra, para cada lado.",
      "Você barra no merge a mudança que quebra um caso proibido.",
      "Você encontra o grupo de pessoas que a média escondia.",
    ],
    milestoneProjectIds: ["ae-p05-bancada-com-juiz-e-portao"],
  },
  {
    id: "ae-fase-7",
    order: 7,
    code: "ATO 7",
    title: "Documentos e dados em produção",
    short: "Busca em produção",
    description:
      "Busca que sustenta a resposta, carga diária, índice trocado sem parar, permissão respeitada e pergunta de número respondida com consulta.",
    outcomes: [
      "Você tira do ar em minutos um documento apagado na origem.",
      "Você prova com duas contas que ninguém recebe trecho que não poderia ler.",
      "Você troca o modelo de vetores sem parar a busca e com caminho de volta.",
      "Você responde pergunta de número com uma consulta conferida, não com um trecho parecido.",
    ],
    milestoneProjectIds: ["ae-p06-acervo-com-permissao"],
  },
  {
    id: "ae-fase-8",
    order: 8,
    code: "ATO 8",
    title: "Agentes que mexem no mundo",
    short: "Agentes com efeito",
    description:
      "Alçada, ferramenta que aguenta erro, efeito único, retomada depois da queda, aprovação, isolamento e teste com o mundo simulado.",
    outcomes: [
      "Você derruba o processo no meio e a ação não acontece duas vezes.",
      "Você define o que o agente faz sozinho, o que pede e o que nunca faz.",
      "Você testa o agente pelo estado que ele deixou, não pelo texto que escreveu.",
      "Você executa código gerado sem dar a ele rede, segredo nem disco seu.",
    ],
    milestoneProjectIds: ["ae-p07-agente-de-pedidos"],
  },
  {
    id: "ae-fase-9",
    order: 9,
    code: "ATO 9",
    title: "Ver o que o sistema está fazendo",
    short: "Observar",
    description:
      "Rastro com versões, registro sem dado pessoal, metas que incluem qualidade e o método para achar a causa de uma resposta ruim.",
    outcomes: [
      "Você sai de um print de tela e chega à etapa culpada.",
      "Você reconstrói o que foi enviado ao modelo numa resposta de ontem.",
      "Você é avisado quando a qualidade cai, mesmo com todas as respostas em HTTP 200.",
    ],
    milestoneProjectIds: ["ae-p08-sala-de-operacao"],
  },
  {
    id: "ae-fase-10",
    order: 10,
    code: "ATO 10",
    title: "Segurança, privacidade e norma no projeto",
    short: "Proteção e norma",
    description:
      "Projetar para quando a injeção funcionar, agir em nome de alguém sem herdar tudo, atender o titular do dado e transformar norma em tarefa.",
    outcomes: [
      "Você mostra que uma injeção bem-sucedida não consegue tirar dado nem disparar ação cara.",
      "Você atende um pedido de exclusão em banco, índice, cache e rastro, com prova.",
      "Você sabe a licença, a versão e a origem de cada modelo e conjunto de dados que usa.",
      "Você leva ao jurídico as perguntas certas, com a evidência junto.",
    ],
    milestoneProjectIds: ["ae-p08-sala-de-operacao"],
  },
  {
    id: "ae-fase-11",
    order: 11,
    code: "ATO 11",
    title: "Modelo próprio, quando vale a pena",
    short: "Modelo próprio",
    description:
      "Alugar ou hospedar, servir um modelo aberto com segurança, fazer a conta da GPU e tratar ajuste fino como decisão com prazo.",
    outcomes: [
      "Você calcula em que volume a máquina própria empata com a API.",
      "Você põe um modelo aberto atrás do mesmo contrato e o aprova com os mesmos casos.",
      "Você defende, com número, por que ajustar ou por que não ajustar.",
      "Você rastreia cada exemplo de treino até a origem e consegue retirá-lo.",
    ],
    milestoneProjectIds: ["ae-p09-modelo-aberto-no-ar"],
  },
  {
    id: "ae-fase-12",
    order: 12,
    code: "ATO 12",
    title: "Publicar, conter e melhorar",
    short: "Publicar e responder",
    description:
      "Um número para cada comportamento no ar, publicação gradual com volta, troca de modelo planejada, incidente apurado e melhoria toda semana.",
    outcomes: [
      "Você diz em segundos qual versão respondeu e volta à anterior em minutos.",
      "Você publica para poucos, compara e interrompe por um critério escrito antes.",
      "Você conduz um incidente em que nada caiu, mas as respostas saíram erradas.",
      "Você troca um modelo aposentado antes da data, sem surpresa.",
    ],
    milestoneProjectIds: ["ae-p10-um-mes-em-operacao"],
  },
  {
    id: "ae-fase-13",
    order: 13,
    code: "ATO 13",
    title: "Combinar, desenhar e ser contratado",
    short: "Pessoas e carreira",
    description:
      "Prometer uma taxa e não uma mágica, desenhar um sistema em voz alta, mostrar operação no portfólio e passar pela entrevista.",
    outcomes: [
      "Você apresenta o que o sistema acerta, onde falha e o que acontece nesse caso.",
      "Você desenha e estima um sistema com modelo em 45 minutos e defende a escolha.",
      "Você mostra um sistema mantido no ar, com número, incidente e conserto.",
    ],
    milestoneProjectIds: ["ae-p10-um-mes-em-operacao"],
  },
];
