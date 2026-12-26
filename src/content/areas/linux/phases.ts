import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "lx-fase-0",
    order: 0,
    code: "ETAPA 0",
    title: "Primeiros passos no terminal",
    short: "Terminal",
    description:
      "O que é Linux, como montar um laboratório que volta atrás e como conversar com o shell sem decorar comando.",
    outcomes: [
      "Você tem duas distribuições rodando em máquina virtual e volta a um ponto salvo em minutos.",
      "Você lê um comando desconhecido e diz o que é programa, opção e argumento.",
      "Você acha a resposta no manual antes de copiar da internet.",
    ],
    milestoneProjectIds: ["lx-p01-laboratorio-e-caderno"],
  },
  {
    id: "lx-fase-1",
    order: 1,
    code: "ETAPA 1",
    title: "Arquivos, usuários e permissões",
    short: "Arquivos e permissões",
    description:
      "A árvore de diretórios, inodes e links, o Vim, contas e grupos, permissões, ACLs e o uso medido do sudo.",
    outcomes: [
      "Você sabe onde procurar configuração, log e programa sem perguntar a ninguém.",
      "Você explica um `Permission denied` e corrige só o que falta, sem `chmod 777`.",
      "Você monta uma pasta compartilhada em que cada grupo faz só o que deve.",
      "Você entrega a um colega o direito de reiniciar um serviço, e nada além disso.",
    ],
    milestoneProjectIds: ["lx-p01-laboratorio-e-caderno"],
  },
  {
    id: "lx-fase-2",
    order: 2,
    code: "ETAPA 2",
    title: "Texto e shell script",
    short: "Texto e shell script",
    description:
      "Pipes, filtros, expressões regulares, sed, awk e jq, até o script que falha de um jeito seguro.",
    outcomes: [
      "Você responde uma pergunta sobre um log de um milhão de linhas em um comando.",
      "Você transforma uma tarefa repetida em script com argumentos e mensagem de erro útil.",
      "Você escreve scripts que podem rodar duas vezes sem estragar nada.",
    ],
    milestoneProjectIds: ["lx-p02-caixa-de-ferramentas-em-shell"],
  },
  {
    id: "lx-fase-3",
    order: 3,
    code: "ETAPA 3",
    title: "Processos, serviços e pacotes",
    short: "Processos e pacotes",
    description:
      "O que está rodando, quem iniciou, por que caiu, quando roda de novo e de onde veio o programa.",
    outcomes: [
      "Você encontra o processo que travou a máquina e o encerra pelo sinal certo.",
      "Você faz um programa seu subir com a máquina, registrar log e voltar depois de cair.",
      "Você agenda uma tarefa e prova que ela rodou.",
      "Você instala, atualiza, trava versão e desfaz nas famílias Debian e Red Hat.",
    ],
    milestoneProjectIds: ["lx-p03-servico-que-se-recupera"],
  },
  {
    id: "lx-fase-4",
    order: 4,
    code: "ETAPA 4",
    title: "Discos e backup",
    short: "Discos e backup",
    description:
      "Partições, sistemas de arquivos, fstab, LVM, RAID e a cópia que foi testada antes de ser necessária.",
    outcomes: [
      "Você adiciona um disco que continua montado depois do reinício.",
      "Você aumenta um volume cheio com o serviço no ar.",
      "Você troca um disco com defeito num RAID sem perder dado.",
      "Você restaura um backup numa máquina limpa e cronometra quanto levou.",
    ],
    milestoneProjectIds: ["lx-p04-servidor-de-arquivos"],
  },
  {
    id: "lx-fase-5",
    order: 5,
    code: "ETAPA 5",
    title: "Redes",
    short: "Redes",
    description:
      "Endereços, rotas, nomes, SSH, firewall e um método para achar em que ponto a conexão morre.",
    outcomes: [
      "Você divide uma rede em sub-redes e explica a tabela de rotas de uma máquina.",
      "Você entra em servidores só com chave e atravessa uma máquina de salto.",
      "Você libera só o necessário no firewall sem se trancar do lado de fora.",
      "Você diz se a falha é do cabo, da rota, do nome, da porta ou do programa.",
    ],
    milestoneProjectIds: ["lx-p05-site-no-ar"],
  },
  {
    id: "lx-fase-6",
    order: 6,
    code: "ETAPA 6",
    title: "Servidores no ar",
    short: "Servidores no ar",
    description:
      "Site com HTTPS, proxy reverso, banco de dados, arquivos compartilhados, DNS e saída de e-mail.",
    outcomes: [
      "Você publica uma aplicação atrás de um proxy com HTTPS que se renova sozinho.",
      "Você cria usuário e banco com o mínimo de permissão, faz cópia e restaura.",
      "Você compartilha pastas com Linux e Windows e resolve o acesso negado.",
    ],
    milestoneProjectIds: ["lx-p05-site-no-ar", "lx-p04-servidor-de-arquivos"],
  },
  {
    id: "lx-fase-7",
    order: 7,
    code: "ETAPA 7",
    title: "Segurança do servidor",
    short: "Segurança do servidor",
    description:
      "Linha de base, SELinux e AppArmor, autenticação, cifragem e o rastro de quem fez o quê.",
    outcomes: [
      "Você endurece um servidor com medida antes e depois, sem derrubar o serviço.",
      "Você resolve um bloqueio do SELinux ajustando o contexto, e nunca desligando.",
      "Você limita um serviço para que a invasão dele não vire a invasão da máquina.",
      "Você mostra quem entrou, o que executou e qual arquivo mudou.",
    ],
    milestoneProjectIds: ["lx-p06-servidor-vigiado"],
  },
  {
    id: "lx-fase-8",
    order: 8,
    code: "ETAPA 8",
    title: "Diagnóstico e recuperação",
    short: "Diagnóstico e recuperação",
    description:
      "Logs, desempenho, métricas, o caminho do boot, o kernel e a volta de um sistema que não sobe.",
    outcomes: [
      "Você acha a causa da lentidão com medida, não com palpite.",
      "Você cria um alerta que avisa antes do usuário e não toca à toa.",
      "Você conta o que acontece entre o botão de ligar e a tela de login.",
      "Você recupera uma máquina sem senha de root, com `fstab` errado ou sem GRUB.",
    ],
    milestoneProjectIds: ["lx-p07-dia-de-pane", "lx-p06-servidor-vigiado"],
  },
  {
    id: "lx-fase-9",
    order: 9,
    code: "ETAPA 9",
    title: "Contêineres, automação e nuvem",
    short: "Contêineres e nuvem",
    description:
      "Podman, namespaces e cgroups, Ansible, máquinas virtuais e servidores que nascem prontos.",
    outcomes: [
      "Você roda uma aplicação em contêiner sem root, gerenciada pelo systemd.",
      "Você explica o que é um contêiner criando um só com comandos do sistema.",
      "Você configura dez máquinas com o mesmo playbook e roda de novo sem mudar nada.",
      "Você cria um servidor na nuvem que já nasce configurado e fechado.",
    ],
    milestoneProjectIds: ["lx-p08-parque-como-codigo"],
  },
  {
    id: "lx-fase-10",
    order: 10,
    code: "ETAPA 10",
    title: "Operação, provas e carreira",
    short: "Provas e carreira",
    description:
      "Mudança com volta atrás, plantão, relatório de incidente, LPIC-1, RHCSA, portfólio e entrevista.",
    outcomes: [
      "Você planeja uma mudança com teste, janela e caminho de volta.",
      "Você escreve um relatório de incidente que evita o próximo.",
      "Você resolve uma prova prática simulada dentro do tempo.",
      "Você mostra um repositório que refaz seu laboratório inteiro.",
    ],
    milestoneProjectIds: ["lx-p08-parque-como-codigo", "lx-p07-dia-de-pane"],
  },
];
