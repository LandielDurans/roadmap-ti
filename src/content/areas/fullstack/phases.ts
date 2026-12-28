import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "fs-fase-0",
    order: 0,
    code: "PARADA 0",
    title: "Da tela ao banco, uma vez inteira",
    short: "A primeira fatia",
    description:
      "Uma página, um servidor e uma tabela, sem framework e sem conhecimento anterior. No fim a pessoa tem um programa pequeno que grava, mostra e recusa, aberto em outro aparelho. Vale sozinha.",
    outcomes: [
      "Você aponta em que lugar está cada parte de uma ação: navegador, servidor ou banco.",
      "Você monta um formulário que entrega dados com nome, rótulo e tipo certos.",
      "Você escreve a regra que impede dois horários de se cruzarem e a chama do servidor.",
      "Você guarda e lista reservas numa tabela que sobrevive ao reinício.",
      "Você abre a sua primeira fatia no celular e explica o caminho do clique.",
    ],
    milestoneProjectIds: ["fs-p01-mural-do-predio"],
  },
  {
    id: "fs-fase-1",
    order: 1,
    code: "PARADA 1",
    title: "Combinar o que passa entre as pontas",
    short: "Contrato",
    description:
      "Endereços, tipos, esquemas e erros escritos num lugar só, para a tela e o servidor pararem de adivinhar. Inclui o que fazer quando o combinado muda e ainda há abas antigas abertas.",
    outcomes: [
      "Você desenha os pedidos de uma tela com verbo, endereço e código de resposta coerentes.",
      "Você confere na entrada do servidor o que chegou, com todos os erros de uma vez.",
      "Você devolve recusas que a tela sabe explicar, sem contar segredo do sistema.",
      "Você diz se uma mudança no contrato quebra quem já usa, e como fazê-la em etapas.",
    ],
    milestoneProjectIds: ["fs-p02-achados-e-perdidos"],
  },
  {
    id: "fs-fase-2",
    order: 2,
    code: "PARADA 2",
    title: "Desenhar o banco a partir da tela",
    short: "O banco visto pela tela",
    description:
      "Tabelas, restrições, consultas, horas e migrações do PostgreSQL, sempre a partir de uma tela concreta e do que precisa ser verdade mesmo com duas pessoas clicando juntas.",
    outcomes: [
      "Você sai de um rascunho de tela e chega às tabelas, separando o que se guarda do que se calcula.",
      "Você deixa no banco a regra que dois cliques no mesmo instante furariam.",
      "Você monta uma tela inteira com uma ou duas consultas e mostra quanto elas custam.",
      "Você grava hora, fuso e dinheiro sem surpresa na exibição.",
      "Você muda o banco no mesmo commit do código e refaz tudo do zero com um comando.",
    ],
    milestoneProjectIds: ["fs-p03-banco-da-lavanderia"],
  },
  {
    id: "fs-fase-3",
    order: 3,
    code: "PARADA 3",
    title: "Ler e mostrar dados na tela",
    short: "A tela que lê",
    description:
      "Componentes, a divisão entre servidor e navegador, listas com filtro no endereço e os finais possíveis de uma leitura. É aqui que o framework entra, para automatizar o que já foi feito à mão.",
    outcomes: [
      "Você monta uma tela com componentes e sabe dizer o que é estado e o que se calcula.",
      "Você decide o que roda no servidor e confere que nenhum segredo atravessou.",
      "Você faz uma lista com busca, filtro e página que sobrevive a recarregar e a voltar.",
      "Você provoca e resolve espera, vazio, recusa e falha numa mesma tela.",
    ],
    milestoneProjectIds: ["fs-p04-trocas-de-livros"],
  },
  {
    id: "fs-fase-4",
    order: 4,
    code: "PARADA 4",
    title: "Gravar sem perder nem repetir",
    short: "A tela que grava",
    description:
      "Do campo à linha gravada: erros no lugar certo, clique repetido, edição simultânea, tela que se adianta e o que significa apagar.",
    outcomes: [
      "Você constrói um formulário que grava mesmo antes de o JavaScript carregar.",
      "Você prova que vinte envios iguais deixam um registro só.",
      "Você impede que uma pessoa apague o trabalho da outra sem saber.",
      "Você escolhe entre apagar, arquivar e desfazer, e a consulta respeita a escolha.",
    ],
    milestoneProjectIds: ["fs-p04-trocas-de-livros"],
  },
  {
    id: "fs-fase-5",
    order: 5,
    code: "PARADA 5",
    title: "Saber quem entra e o que pode",
    short: "Conta e permissão",
    description:
      "Sessão construída uma vez à mão, senha e recuperação, conta de fora, papéis e vários clientes no mesmo banco, com as defesas que ficam na costura entre tela e servidor.",
    outcomes: [
      "Você explica o caminho do cookie até a pessoa e derruba uma sessão pelo servidor.",
      "Você cria cadastro e recuperação que não contam quem tem conta.",
      "Você aplica a mesma regra de permissão no botão, na ação e na consulta.",
      "Você separa os dados de cada organização e testa a tentativa de atravessar.",
      "Você entrega à pessoa os dados dela e exclui a conta com critério.",
    ],
    milestoneProjectIds: ["fs-p05-chaves-do-condominio"],
  },
  {
    id: "fs-fase-6",
    order: 6,
    code: "PARADA 6",
    title: "Manter a tela em dia",
    short: "Cache e tempo real",
    description:
      "O mesmo dado mora em vários lugares. Aqui se decide quem pode guardar cópia, quando ela vence, como avisar as telas abertas e o que acontece quando a rede cai.",
    outcomes: [
      "Você desenha o mapa das cópias de um dado e diz quem renova cada uma.",
      "Você faz a mudança aparecer na hora para quem gravou e logo depois para os outros.",
      "Você envia avisos do banco até a aba aberta e retoma do ponto certo depois de uma queda.",
      "Você escolhe entre perguntar de tempo em tempo, evento em mão única e mão dupla.",
    ],
    milestoneProjectIds: ["fs-p06-fila-de-atendimento"],
  },
  {
    id: "fs-fase-7",
    order: 7,
    code: "PARADA 7",
    title: "Ligar arquivos, tarefas e serviços de fora",
    short: "Arquivos e integrações",
    description:
      "O que não cabe no tempo de um clique ou depende de outra empresa: arquivo grande, fila, e-mail, serviço lento, aviso que chega repetido e pagamento em ambiente de teste.",
    outcomes: [
      "Você recebe arquivo com autorização curta, confere o conteúdo e entrega com prazo.",
      "Você tira trabalho demorado do clique e mostra o andamento na tela.",
      "Você mantém o produto de pé quando o serviço de fora cai ou demora.",
      "Você trata aviso repetido e fora de ordem sem cobrar nem gravar duas vezes.",
    ],
    milestoneProjectIds: ["fs-p07-ingressos-da-festa"],
  },
  {
    id: "fs-fase-8",
    order: 8,
    code: "PARADA 8",
    title: "Provar que a fatia funciona",
    short: "Testes da fatia",
    description:
      "Escolher poucos testes que valem: regra pura, ação com banco de verdade, fluxo no navegador e a tabela de quem não pode, mais uma revisão de segurança feita por quem escreveu.",
    outcomes: [
      "Você lista o que não pode dar errado e escolhe o teste mais barato para cada item.",
      "Você testa ações com PostgreSQL de verdade sem um teste sujar o outro.",
      "Você cobre de três a cinco fluxos no navegador e resolve o teste que falha às vezes.",
      "Você gera testes a partir da tabela de permissões, inclusive das recusas.",
    ],
    milestoneProjectIds: ["fs-p08-suite-que-barra"],
  },
  {
    id: "fs-fase-9",
    order: 9,
    code: "PARADA 9",
    title: "Colocar no ar e poder voltar",
    short: "No ar",
    description:
      "Configuração, imagem, hospedagem, domínio, esteira de um repositório só, publicação com gente usando e cópia de segurança que já foi restaurada.",
    outcomes: [
      "Você separa o que muda entre a sua máquina e o ar, e nenhum segredo vai para o navegador.",
      "Você sobe página, trabalhador e banco com um comando.",
      "Você publica por pull request, com conferência e prévia, a mesma imagem que foi testada.",
      "Você muda uma coluna com o produto em uso, sem derrubar a aba antiga.",
      "Você restaura uma cópia num banco novo e sabe quanto tempo leva.",
    ],
    milestoneProjectIds: ["fs-p09-volta-ensaiada", "fs-p10-produto-em-uso"],
  },
  {
    id: "fs-fase-10",
    order: 10,
    code: "PARADA 10",
    title: "Ver, medir e atender",
    short: "Observar e atender",
    description:
      "Descobrir o defeito antes da reclamação, seguir um pedido do clique à consulta, achar o andar lento, segurar abuso e ajudar uma pessoa sem mexer no banco à mão.",
    outcomes: [
      "Você acha a história de um pedido pelo número que a pessoa leu na tela.",
      "Você recebe o erro do navegador, do servidor e da fila no mesmo lugar.",
      "Você diz com número onde uma tela gasta o tempo antes de mexer nela.",
      "Você limita abuso sem punir quem usa direito.",
      "Você corrige o caso de uma pessoa por uma tela interna, com motivo registrado.",
    ],
    milestoneProjectIds: ["fs-p09-volta-ensaiada", "fs-p10-produto-em-uso"],
  },
  {
    id: "fs-fase-11",
    order: 11,
    code: "PARADA 11",
    title: "Crescer sem perder o pé",
    short: "Manter e crescer",
    description:
      "O produto já tem gente. Aqui se organiza o código por assunto, se atualiza aos poucos, se liga novidade para poucos e se troca uma peça com tudo funcionando.",
    outcomes: [
      "Você muda uma funcionalidade mexendo numa pasta só.",
      "Você atualiza dependências toda semana e decide se um aviso atinge o seu produto.",
      "Você libera uma novidade para poucos e a desliga sem publicar de novo.",
      "Você abre a mesma regra para um aplicativo ou parceiro, com chave e limite.",
    ],
    milestoneProjectIds: ["fs-p10-produto-em-uso"],
  },
  {
    id: "fs-fase-12",
    order: 12,
    code: "PARADA 12",
    title: "Dar conta sozinho e mostrar o trabalho",
    short: "Rotina e carreira",
    description:
      "Recortar pedidos, escolher tecnologia com critério, dirigir um agente de código, manter uma rotina que cabe na vida e contar tudo isso numa entrevista.",
    outcomes: [
      "Você corta um pedido grande até a menor fatia que já serve a alguém.",
      "Você escolhe uma tecnologia com critério escrito e diz quanto custa sair dela.",
      "Você revisa a mudança feita por um agente pelos pontos de risco, e explica cada linha.",
      "Você deixa o posto pronto para outra pessoa assumir.",
      "Você desenha uma funcionalidade inteira no quadro, do botão à tabela.",
    ],
    milestoneProjectIds: ["fs-p10-produto-em-uso"],
  },
];
