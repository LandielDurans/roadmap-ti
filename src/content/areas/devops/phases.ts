import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "dv-fase-0",
    order: 0,
    code: "ECLUSA 0",
    title: "Levar uma mudança até o ar, à mão",
    short: "No ar, à mão",
    description:
      "Terminal, serviço, Git, uma publicação feita passo a passo e o script que a repete. Não pede nada antes e vale sozinha: quem parar aqui já publica e volta uma versão.",
    outcomes: [
      "Você descobre que versão está mesmo no ar, perguntando ao serviço e não à pasta.",
      "Você acha por que um serviço não sobe, conserta e o deixa voltar depois de um reinício.",
      "Você separa duas mudanças misturadas e desfaz só a ruim.",
      "Você publica com um script que confere o resultado e volta sozinho quando a versão nova não responde.",
    ],
    milestoneProjectIds: ["dv-p01-publicar-e-voltar"],
  },
  {
    id: "dv-fase-1",
    order: 1,
    code: "ECLUSA 1",
    title: "Automatizar sem criar um problema novo",
    short: "Automação segura",
    description:
      "YAML, JSON, Python do zero, registro virando número, API com limite e automação que pode rodar de novo sem estragar o que já está certo.",
    outcomes: [
      "Você acha o valor que o YAML leu de um jeito diferente do que você escreveu.",
      "Você escreve um programa em Python que lê, decide e avisa pelo código de saída.",
      "Você diz em que minuto o serviço piorou e para quantos pedidos.",
      "Você busca todas as páginas de uma API sem insistir para sempre.",
      "Você entrega uma ferramenta com ensaio, que mostra o que faria antes de fazer.",
    ],
    milestoneProjectIds: ["dv-p02-caixa-de-operacao"],
  },
  {
    id: "dv-fase-2",
    order: 2,
    code: "ECLUSA 2",
    title: "Fazer a mudança andar em equipe",
    short: "Mudança em equipe",
    description:
      "Ramo que dura pouco, revisão que não vira fila, versão com significado e cinco medidas da entrega lidas com cuidado.",
    outcomes: [
      "Você corta um trabalho de duas semanas em mudanças que entram todo dia.",
      "Você revisa uma mudança olhando primeiro o que pode parar o serviço.",
      "Você escolhe o próximo número de versão e escreve notas para quem usa.",
      "Você calcula as cinco medidas da entrega e diz o que elas não mostram.",
    ],
    milestoneProjectIds: ["dv-p03-placar-da-entrega"],
  },
  {
    id: "dv-fase-3",
    order: 3,
    code: "ECLUSA 3",
    title: "Montar um pipeline em que se confia",
    short: "Pipeline",
    description:
      "Os mesmos comandos da sua máquina, rodando numa máquina limpa a cada mudança: na ordem certa, depressa e com o menor poder possível.",
    outcomes: [
      "Você monta um pipeline que roda também na sua máquina, com o mesmo comando.",
      "Você ordena as conferências pelo custo e pelo que cada uma costuma pegar.",
      "Você acha o caminho mais comprido do pipeline e o encurta com número antes e depois.",
      "Você impede que uma mudança de estranho alcance segredo ou publicação.",
    ],
    milestoneProjectIds: ["dv-p04-pipeline-que-barra"],
  },
  {
    id: "dv-fase-4",
    order: 4,
    code: "ECLUSA 4",
    title: "Fechar o pacote uma vez",
    short: "Pacote e imagem",
    description:
      "Construir uma vez, em imagem pequena e repetível, e promover o mesmo pacote de ambiente em ambiente, sem refazer nada no caminho.",
    outcomes: [
      "Você prova que o pacote testado é o mesmo que está no ar.",
      "Você explica o que um contêiner isola e o que ele divide com a máquina.",
      "Você reduz uma imagem e mostra o que saiu.",
      "Você sobe quatro serviços, banco e fila na sua máquina com um comando.",
    ],
    milestoneProjectIds: ["dv-p05-pacote-com-origem"],
  },
  {
    id: "dv-fase-5",
    order: 5,
    code: "ECLUSA 5",
    title: "Configurar, guardar segredo e provar a origem",
    short: "Segredo e origem",
    description:
      "O que muda entre ambientes, a senha que não aparece no repositório, o inventário do que foi dentro e a assinatura que diz quem construiu.",
    outcomes: [
      "Você barra uma configuração errada antes de o serviço subir com ela.",
      "Você troca uma senha com dois serviços usando, sem erro para quem usa.",
      "Você acha em minutos em que serviços está uma biblioteca com falha.",
      "Você recusa um pacote que não veio do seu pipeline.",
    ],
    milestoneProjectIds: ["dv-p05-pacote-com-origem"],
  },
  {
    id: "dv-fase-6",
    order: 6,
    code: "ECLUSA 6",
    title: "Descrever a infraestrutura em arquivo",
    short: "Infra em arquivo",
    description:
      "OpenTofu para criar, mudar e destruir com plano lido antes: estado, módulo, desvio, adoção do que já existe e aplicação com dono.",
    outcomes: [
      "Você lê um plano e aponta a linha que destruiria um recurso.",
      "Você explica o que há no estado e quem pode lê-lo.",
      "Você usa um módulo em dois ambientes sem copiar pasta.",
      "Você descobre uma mudança feita pela tela e decide se ela vira código ou some.",
    ],
    milestoneProjectIds: ["dv-p06-dois-ambientes"],
  },
  {
    id: "dv-fase-7",
    order: 7,
    code: "ECLUSA 7",
    title: "Rodar vários serviços num cluster",
    short: "Primeiro cluster",
    description:
      "Quando o cluster vale a pena, como ele decide, um serviço inteiro descrito em arquivo, a entrada do tráfego e manifestos que variam sem cópia.",
    outcomes: [
      "Você defende por escrito usar, ou não usar, um cluster.",
      "Você diz que peça do cluster agiu quando uma cópia morreu e outra nasceu.",
      "Você publica um serviço com cópias, configuração e sinal de saúde honesto.",
      "Você abre uma rota nova sem dar a chave da entrada inteira.",
    ],
    milestoneProjectIds: ["dv-p07-balsa-no-cluster"],
  },
  {
    id: "dv-fase-8",
    order: 8,
    code: "ECLUSA 8",
    title: "Cuidar do cluster",
    short: "Cluster em uso",
    description:
      "Espaço dividido entre equipes, cerca de rede e de permissão, dado que precisa durar, atualização sem parada e diagnóstico com evidência.",
    outcomes: [
      "Você calcula quantas cópias cabem e quem sai primeiro quando falta memória.",
      "Você fecha a rede e a permissão e prova o que continua passando.",
      "Você atualiza um nó com os serviços atendendo.",
      "Você chega à causa de uma cópia que não sobe sem reiniciar nada.",
    ],
    milestoneProjectIds: ["dv-p07-balsa-no-cluster"],
  },
  {
    id: "dv-fase-9",
    order: 9,
    code: "ECLUSA 9",
    title: "Enxergar vários serviços de uma vez",
    short: "Sinais do sistema",
    description:
      "OpenTelemetry, Prometheus, Loki e Tempo respondendo perguntas escritas antes: sinal certo, rótulo contado, prazo de guarda e olhar de fora.",
    outcomes: [
      "Você escreve a pergunta antes de escolher métrica, registro ou rastro.",
      "Você calcula quantas séries um rótulo novo cria e decide se ele entra.",
      "Você acha qual de quatro serviços atrasou um pedido.",
      "Você monta um painel que alguém de fora entende em um minuto.",
    ],
    milestoneProjectIds: ["dv-p08-da-queixa-ao-culpado"],
  },
  {
    id: "dv-fase-10",
    order: 10,
    code: "ECLUSA 10",
    title: "Publicar aos poucos e voltar depressa",
    short: "Publicar e voltar",
    description:
      "O que foi aprovado no Git é o que roda: troca sem perder pedido, fatia pequena com freio, mudança de banco em etapas e volta ensaiada.",
    outcomes: [
      "Você muda o cluster por uma revisão, sem comando direto.",
      "Você troca todas as cópias sob carga e conta quantos pedidos se perderam.",
      "Você publica para uma fatia e deixa a comparação decidir se segue ou volta.",
      "Você muda uma coluna com duas versões convivendo.",
      "Você volta uma versão dentro do tempo que prometeu e sabe o que não volta.",
    ],
    milestoneProjectIds: ["dv-p09-canario-com-freio"],
  },
  {
    id: "dv-fase-11",
    order: 11,
    code: "ECLUSA 11",
    title: "Prometer, medir e resistir",
    short: "Meta e resistência",
    description:
      "Indicador que a pessoa sentiria, meta com orçamento de erro, alerta pelo ritmo, carga ensaiada, falha provocada e retomada do zero.",
    outcomes: [
      "Você escolhe um indicador e defende o que ficou de fora.",
      "Você calcula quanto erro ainda cabe no mês e o que muda quando acaba.",
      "Você troca dez alarmes de causa por um de sintoma.",
      "Você provoca uma falha com hipótese escrita e botão de parar.",
      "Você refaz o ambiente do zero e mede quanto dado e tempo se perderam.",
    ],
    milestoneProjectIds: ["dv-p10-vespera-de-feriado"],
  },
  {
    id: "dv-fase-12",
    order: 12,
    code: "ECLUSA 12",
    title: "Atender a falha e aprender com ela",
    short: "Plantão e incidente",
    description:
      "Plantão que não adoece, condução com papéis, diagnóstico por hipótese, análise que não procura culpado e trabalho repetido virando botão.",
    outcomes: [
      "Você assume a condução de um incidente sem mexer no teclado.",
      "Você acha a mudança culpada cortando a busca ao meio.",
      "Você escreve uma análise que explica por que a decisão parecia boa na hora.",
      "Você conta o trabalho repetido do mês e automatiza o que mais paga.",
    ],
    milestoneProjectIds: ["dv-p11-incidente-de-ensaio"],
  },
  {
    id: "dv-fase-13",
    order: 13,
    code: "ECLUSA 13",
    title: "Servir outras equipes e mostrar o trabalho",
    short: "Plataforma e carreira",
    description:
      "Plataforma tratada como produto, caminho pronto para um serviço novo, conta repartida, agente com limite e um portfólio que qualquer pessoa liga.",
    outcomes: [
      "Você diz o que trava as equipes antes de construir ferramenta para elas.",
      "Você leva um serviço novo ao ar por um caminho pronto, com dono e meta.",
      "Você reparte a conta por serviço e por pedido atendido.",
      "Você limita o que um agente de IA pode fazer na operação e prova o limite.",
      "Você conta um incidente numa entrevista com número, decisão e erro seu.",
    ],
    milestoneProjectIds: ["dv-p12-plataforma-de-bolso"],
  },
];
