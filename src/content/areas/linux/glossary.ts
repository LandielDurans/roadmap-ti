import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "lx-acl",
    term: "ACL",
    expansion: "Access Control List",
    definition:
      "Lista de permissões que complementa dono, grupo e outros: dá acesso a mais uma pessoa ou grupo sem mudar o dono do arquivo. Um `+` no fim da permissão no `ls -l` avisa que ela existe; `getfacl` mostra e `setfacl` altera.",
    topicIds: ["lx-permissoes-especiais-e-acl"],
    seeAlso: ["lx-permissoes", "lx-setgid", "lx-umask"],
  },
  {
    id: "lx-ansible",
    term: "Ansible",
    definition:
      "Ferramenta que configura muitas máquinas por SSH a partir de arquivos que descrevem o estado desejado. Não exige agente instalado no servidor, só SSH e Python na maioria dos módulos.",
    topicIds: ["lx-ansible", "lx-ansible-em-equipe"],
    seeAlso: ["lx-idempotencia", "lx-playbook"],
  },
  {
    id: "lx-apparmor",
    term: "AppArmor",
    definition:
      "Controle de acesso obrigatório usado por padrão no Ubuntu e no Debian, que limita cada programa por um perfil baseado em caminhos de arquivo. Cumpre o papel do SELinux, que a SUSE passou a usar no lugar dele a partir do SUSE Linux Enterprise 16.",
    topicIds: ["lx-apparmor-e-isolamento"],
    seeAlso: ["lx-selinux", "lx-capabilities"],
  },
  {
    id: "lx-arquivo-de-unidade",
    term: "Arquivo de unidade",
    expansion: "unit file",
    definition:
      "Texto que descreve ao systemd um serviço, timer, montagem ou outro recurso. As versões do pacote ficam em `/usr/lib/systemd/system` e as suas em `/etc/systemd/system`, que têm prioridade.",
    topicIds: ["lx-unidades-do-systemd", "lx-servicos-com-systemd"],
    seeAlso: ["lx-systemd", "lx-timer"],
  },
  {
    id: "lx-auditd",
    term: "auditd",
    definition:
      "Serviço que grava eventos de segurança vindos do kernel, como quem abriu, mudou ou executou algo, conforme regras que você define. As negações do SELinux também caem no registro dele, em `/var/log/audit/audit.log`.",
    topicIds: ["lx-auditoria-e-integridade"],
    seeAlso: ["lx-selinux", "lx-journal"],
  },
  {
    id: "lx-backup-incremental",
    term: "Backup incremental",
    definition:
      "Cópia que guarda só o que mudou desde a última cópia, seja ela qual for. Economiza espaço e tempo todo dia, mas a restauração depende da corrente inteira, por isso as ferramentas atuais verificam a integridade dela.",
    topicIds: ["lx-backup-e-restauracao"],
    seeAlso: ["lx-rpo", "lx-rto", "lx-snapshot", "lx-rsync"],
  },
  {
    id: "lx-bash",
    term: "Bash",
    expansion: "Bourne Again Shell",
    definition:
      "O shell mais comum em servidores Linux, do projeto GNU. Lê comandos digitados e scripts, e tem recursos que o `sh` padrão não garante, como vetores e `[[ ]]`.",
    topicIds: ["lx-terminal-e-shell", "lx-shell-script"],
    seeAlso: ["lx-shell", "lx-shebang"],
  },
  {
    id: "lx-bit-setuid",
    term: "Bit setuid",
    definition:
      "Permissão especial que faz um programa rodar com o usuário dono do arquivo, e não com o de quem o chamou. O `passwd` usa isso para alterar o `/etc/shadow`; um programa inesperado com esse bit é um achado de segurança.",
    topicIds: ["lx-permissoes-especiais-e-acl"],
    seeAlso: ["lx-setgid", "lx-sticky-bit", "lx-capabilities"],
  },
  {
    id: "lx-cache-de-pagina",
    term: "Cache de página",
    expansion: "page cache",
    definition:
      "Memória que o kernel usa para guardar conteúdo de arquivos lidos há pouco. É devolvida assim que um programa precisa, por isso pouca memória livre no `free` não significa falta de memória.",
    topicIds: ["lx-desempenho"],
    seeAlso: ["lx-swap", "lx-oom-killer"],
  },
  {
    id: "lx-capabilities",
    term: "Capabilities",
    definition:
      "Divisão dos poderes do root em partes menores, como abrir porta abaixo de 1024 ou mudar a hora. Permitem dar a um programa só o poder de que ele precisa, sem rodá-lo como root.",
    topicIds: ["lx-apparmor-e-isolamento", "lx-permissoes-especiais-e-acl"],
    seeAlso: ["lx-bit-setuid", "lx-conteiner"],
  },
  {
    id: "lx-carga",
    term: "Carga",
    expansion: "load average",
    definition:
      "Média de processos prontos para rodar ou em espera ininterrupta nos últimos 1, 5 e 15 minutos. No Linux inclui quem espera disco, então carga alta não quer dizer, sozinha, CPU ocupada.",
    topicIds: ["lx-desempenho", "lx-processos-e-sinais"],
    seeAlso: ["lx-processo"],
  },
  {
    id: "lx-cgroup",
    term: "cgroup",
    expansion: "control group",
    definition:
      "Mecanismo do kernel que agrupa processos para medir e limitar CPU, memória, disco e quantidade de processos. O systemd coloca cada serviço num cgroup, e os contêineres dependem dele.",
    topicIds: ["lx-namespaces-e-cgroups"],
    seeAlso: ["lx-namespace", "lx-conteiner", "lx-systemd", "lx-oom-killer"],
  },
  {
    id: "lx-chamada-de-sistema",
    term: "Chamada de sistema",
    expansion: "system call",
    definition:
      "Pedido que um programa faz ao kernel para algo que não pode fazer sozinho, como abrir um arquivo ou uma conexão. O `strace` mostra essa conversa linha a linha.",
    topicIds: ["lx-strace-perf-e-ebpf", "lx-o-que-e-linux"],
    seeAlso: ["lx-kernel", "lx-strace"],
  },
  {
    id: "lx-chave-ssh",
    term: "Chave SSH",
    definition:
      "Par de chaves que identifica você: a pública vai para o `authorized_keys` do servidor, a privada fica só na sua máquina, com senha. Substitui a senha no login, e a parte privada nunca trafega pela rede.",
    topicIds: ["lx-ssh"],
    seeAlso: ["lx-ssh"],
  },
  {
    id: "lx-chroot",
    term: "chroot",
    expansion: "change root",
    definition:
      "Executa um programa tratando outra pasta como a raiz do sistema. É o passo central para consertar um sistema que não liga a partir de um pendrive; não é uma barreira de segurança contra o root.",
    topicIds: ["lx-recuperacao-de-desastre"],
    seeAlso: ["lx-initramfs", "lx-namespace", "lx-conteiner"],
  },
  {
    id: "lx-cidr",
    term: "CIDR",
    expansion: "Classless Inter-Domain Routing",
    definition:
      "Forma de escrever uma rede com o endereço e a quantidade de bits fixos, como `10.0.8.0/24`. Quanto maior o número depois da barra, menor a rede.",
    topicIds: ["lx-tcp-ip-para-administradores"],
    seeAlso: ["lx-gateway", "lx-rota"],
  },
  {
    id: "lx-cloud-init",
    term: "cloud-init",
    definition:
      "Programa que configura a máquina virtual no primeiro boot com os dados entregues pela nuvem ou pelo hipervisor: nome, chaves SSH, usuários, pacotes e comandos. Se a máquina subiu sem nada disso, o log dele é o primeiro lugar a olhar.",
    topicIds: ["lx-maquinas-virtuais-e-cloud-init", "lx-linux-na-nuvem"],
    seeAlso: ["lx-ansible"],
  },
  {
    id: "lx-codigo-de-saida",
    term: "Código de saída",
    expansion: "exit status",
    definition:
      "Número de 0 a 255 que todo programa devolve ao terminar, lido em `$?`. Zero é sucesso; qualquer outro valor é falha, e é nele que `if`, `&&` e o systemd se baseiam.",
    topicIds: ["lx-shell-script", "lx-scripts-robustos"],
    seeAlso: ["lx-bash", "lx-pipe", "lx-shell"],
  },
  {
    id: "lx-conteiner",
    term: "Contêiner",
    definition:
      "Processo comum do kernel com visão e recursos limitados por namespaces e cgroups, rodando sobre um sistema de arquivos vindo de uma imagem. Divide o kernel com o hospedeiro, ao contrário da máquina virtual.",
    topicIds: ["lx-conteineres-com-podman", "lx-namespaces-e-cgroups"],
    seeAlso: ["lx-namespace", "lx-cgroup", "lx-podman", "lx-quadlet"],
  },
  {
    id: "lx-contexto-de-seguranca",
    term: "Contexto de segurança",
    definition:
      "Rótulo que o SELinux dá a processos, arquivos e portas, no formato `usuario:papel:tipo:nivel`. Na prática, quase sempre o que importa é o tipo, como `httpd_sys_content_t`. Veja com `ls -Z` e `ps -Z`.",
    topicIds: ["lx-selinux"],
    seeAlso: ["lx-selinux"],
  },
  {
    id: "lx-cron",
    term: "cron",
    definition:
      "Agendador clássico do Unix: uma linha com minuto, hora, dia, mês e dia da semana, e o comando. Roda com um ambiente mínimo, motivo pelo qual um script que funciona na sua tela pode falhar nele.",
    topicIds: ["lx-hora-certa-e-agendamento"],
    seeAlso: ["lx-timer", "lx-path", "lx-variavel-de-ambiente"],
  },
  {
    id: "lx-daemon",
    term: "Daemon",
    definition:
      "Programa que roda em segundo plano, sem terminal, à espera de trabalho, como o `sshd`. Muitos nomes terminam em `d` por causa disso. No Linux atual, quase todos são iniciados e vigiados pelo systemd.",
    topicIds: ["lx-servicos-com-systemd", "lx-processos-e-sinais"],
    seeAlso: ["lx-systemd", "lx-processo", "lx-arquivo-de-unidade"],
  },
  {
    id: "lx-descritor-de-arquivo",
    term: "Descritor de arquivo",
    expansion: "file descriptor",
    definition:
      "Número com que um processo se refere a um arquivo, pipe ou conexão aberta. 0, 1 e 2 são entrada, saída e erro. Enquanto houver um aberto, o espaço de um arquivo apagado não é liberado.",
    topicIds: ["lx-fluxos-pipes-e-filtros", "lx-processos-e-sinais"],
    seeAlso: ["lx-pipe", "lx-redirecionamento", "lx-inode"],
  },
  {
    id: "lx-distribuicao",
    term: "Distribuição",
    definition:
      "Sistema completo montado em volta do kernel Linux: programas, gerenciador de pacotes, instalador e ritmo de atualização. Debian e Red Hat dão origem às duas famílias mais comuns em servidor.",
    topicIds: ["lx-o-que-e-linux"],
    seeAlso: ["lx-kernel", "lx-lts", "lx-repositorio"],
  },
  {
    id: "lx-dns",
    term: "DNS",
    expansion: "Domain Name System",
    definition:
      "Sistema distribuído que traduz nomes em endereços e guarda outros registros, como os de e-mail. Boa parte dos defeitos que parecem de rede é de nome, e `dig` mostra em que ponto a resposta se perde.",
    topicIds: ["lx-resolucao-de-nomes", "lx-dns-dhcp-e-email"],
    seeAlso: ["lx-ttl"],
  },
  {
    id: "lx-ebpf",
    term: "eBPF",
    definition:
      "Tecnologia que permite rodar pequenos programas verificados dentro do kernel, para observar, filtrar rede ou aplicar segurança. Responde perguntas como “qual processo abre este arquivo” com custo baixo em produção.",
    topicIds: ["lx-strace-perf-e-ebpf"],
    seeAlso: ["lx-strace", "lx-kernel", "lx-chamada-de-sistema"],
  },
  {
    id: "lx-regex",
    term: "Expressão regular",
    expansion: "regular expression",
    definition:
      "Padrão que descreve um formato de texto, usado por `grep`, `sed` e muitos programas. Não é o mesmo que o curinga do shell: em expressão regular, `*` repete o item anterior.",
    topicIds: ["lx-busca-e-regex"],
    seeAlso: ["lx-shell"],
  },
  {
    id: "lx-fhs",
    term: "FHS",
    expansion: "Filesystem Hierarchy Standard",
    definition:
      "Padrão que define o papel de cada pasta do sistema: configuração em `/etc`, dados que mudam em `/var`, programas em `/usr`. Conhecer o padrão é o que permite achar as coisas numa máquina nova.",
    topicIds: ["lx-arvore-de-diretorios"],
    seeAlso: ["lx-ponto-de-montagem"],
  },
  {
    id: "lx-firewall",
    term: "Firewall",
    definition:
      "Filtro que decide quais pacotes entram, saem ou atravessam a máquina. No Linux quem filtra é o kernel, pelo nftables; `firewalld` e `ufw` são formas mais simples de escrever as regras.",
    topicIds: ["lx-firewall"],
    seeAlso: ["lx-nftables", "lx-nat", "lx-porta"],
  },
  {
    id: "lx-fstab",
    term: "fstab",
    expansion: "file systems table",
    definition:
      "Arquivo `/etc/fstab`, com o que deve ser montado no boot e com quais opções. Um erro nele pode levar a máquina ao modo de emergência; `findmnt --verify` confere antes de reiniciar.",
    topicIds: ["lx-sistemas-de-arquivos", "lx-boot-e-grub"],
    seeAlso: ["lx-uuid", "lx-ponto-de-montagem"],
  },
  {
    id: "lx-gateway",
    term: "Gateway",
    definition:
      "Roteador para onde a máquina manda o que não é da rede dela, registrado na rota padrão. Se ele estiver errado, a rede local funciona e a internet não.",
    topicIds: ["lx-tcp-ip-para-administradores", "lx-configurar-a-rede"],
    seeAlso: ["lx-rota", "lx-cidr", "lx-nat"],
  },
  {
    id: "lx-gpg",
    term: "GPG",
    expansion: "GNU Privacy Guard",
    definition:
      "Ferramenta de cifragem e assinatura do projeto GNU. Os gerenciadores de pacote usam assinaturas assim para garantir que o arquivo veio da distribuição e não foi alterado.",
    topicIds: ["lx-cifragem-e-assinaturas", "lx-pacotes"],
    seeAlso: ["lx-hash", "lx-repositorio"],
  },
  {
    id: "lx-grub",
    term: "GRUB",
    expansion: "Grand Unified Bootloader",
    definition:
      "Carregador de inicialização mais usado no Linux: mostra o menu, carrega o kernel e o initramfs e permite editar os parâmetros antes de iniciar. É a porta de entrada para recuperar uma máquina.",
    topicIds: ["lx-boot-e-grub"],
    seeAlso: ["lx-uefi", "lx-initramfs", "lx-kernel"],
  },
  {
    id: "lx-handler",
    term: "Handler",
    definition:
      "Tarefa do Ansible que só roda se outra avisar que mudou algo, normalmente para recarregar um serviço. Roda uma vez no fim do play, mesmo que várias tarefas avisem.",
    topicIds: ["lx-ansible"],
    seeAlso: ["lx-ansible", "lx-idempotencia", "lx-playbook"],
  },
  {
    id: "lx-hash",
    term: "Hash",
    definition:
      "Resumo de tamanho fixo calculado a partir de um conteúdo. Qualquer mudança no arquivo muda o resumo, por isso serve para conferir download, detectar alteração e, com algoritmo próprio e sal, guardar senhas.",
    topicIds: ["lx-cifragem-e-assinaturas", "lx-auditoria-e-integridade"],
    seeAlso: ["lx-gpg", "lx-shadow"],
  },
  {
    id: "lx-hipervisor",
    term: "Hipervisor",
    definition:
      "Camada que cria e executa máquinas virtuais. No Linux, o KVM faz isso dentro do próprio kernel, com o QEMU simulando os dispositivos e o libvirt cuidando da gestão.",
    topicIds: ["lx-maquinas-virtuais-e-cloud-init", "lx-instalacao-e-laboratorio"],
    seeAlso: ["lx-snapshot"],
  },
  {
    id: "lx-idempotencia",
    term: "Idempotência",
    definition:
      "Propriedade de uma operação que pode ser repetida sem mudar o resultado depois da primeira vez. É o que permite rodar um playbook ou um script de novo após uma falha, sem medo.",
    topicIds: ["lx-ansible", "lx-scripts-robustos"],
    seeAlso: ["lx-ansible", "lx-playbook"],
  },
  {
    id: "lx-initramfs",
    term: "initramfs",
    expansion: "initial RAM filesystem",
    definition:
      "Sistema de arquivos pequeno carregado na memória junto do kernel, com os módulos necessários para achar e montar a raiz verdadeira. Se faltar o módulo do disco nele, o boot para ali.",
    topicIds: ["lx-boot-e-grub"],
    seeAlso: ["lx-grub", "lx-modulo-do-kernel", "lx-kernel"],
  },
  {
    id: "lx-inode",
    term: "Inode",
    definition:
      "Registro do sistema de arquivos com dono, permissões, datas e a localização dos dados de um arquivo. O nome não fica nele, e sim no diretório. Podem acabar antes do espaço: `df -i` mostra.",
    topicIds: ["lx-arquivos-e-links", "lx-sistemas-de-arquivos"],
    seeAlso: ["lx-link-fisico", "lx-link-simbolico"],
  },
  {
    id: "lx-journal",
    term: "Journal",
    definition:
      "Registro de eventos do systemd, consultado com `journalctl` por serviço, prioridade, boot ou horário. Em algumas distribuições só fica na memória e se perde no reinício, até você ligar a gravação em disco.",
    topicIds: ["lx-logs-e-journal"],
    seeAlso: ["lx-systemd", "lx-logrotate"],
  },
  {
    id: "lx-kernel",
    term: "Kernel",
    definition:
      "Núcleo do sistema: fala com o hardware, divide CPU e memória entre os programas, aplica permissões e oferece as chamadas de sistema. Linux, a rigor, é o nome só dele.",
    topicIds: ["lx-o-que-e-linux", "lx-kernel-e-hardware"],
    seeAlso: ["lx-chamada-de-sistema", "lx-modulo-do-kernel", "lx-distribuicao"],
  },
  {
    id: "lx-link-fisico",
    term: "Link físico",
    expansion: "hard link",
    definition:
      "Outro nome para o mesmo inode. Os dados só somem quando o último nome é removido e ninguém mais tem o arquivo aberto. Não funciona entre sistemas de arquivos nem para diretórios.",
    topicIds: ["lx-arquivos-e-links"],
    seeAlso: ["lx-link-simbolico", "lx-inode"],
  },
  {
    id: "lx-link-simbolico",
    term: "Link simbólico",
    expansion: "symbolic link",
    definition:
      "Arquivo que guarda um caminho para outro. Pode apontar para diretórios e para outro sistema de arquivos, e fica quebrado se o alvo for movido ou apagado.",
    topicIds: ["lx-arquivos-e-links"],
    seeAlso: ["lx-link-fisico", "lx-inode"],
  },
  {
    id: "lx-logrotate",
    term: "logrotate",
    definition:
      "Ferramenta que troca, compacta e apaga logs antigos conforme regras. Se ela não avisar o serviço depois da troca, ele continua escrevendo no arquivo antigo.",
    topicIds: ["lx-logs-e-journal"],
    seeAlso: ["lx-journal", "lx-descritor-de-arquivo"],
  },
  {
    id: "lx-lts",
    term: "LTS",
    expansion: "Long Term Support",
    definition:
      "Versão que recebe correções por mais tempo que as demais, a escolha normal para servidor. O prazo está na página da distribuição: anote a data do fim do suporte junto da documentação da máquina.",
    topicIds: ["lx-o-que-e-linux", "lx-instalacao-e-laboratorio"],
    seeAlso: ["lx-distribuicao", "lx-repositorio"],
  },
  {
    id: "lx-luks",
    term: "LUKS",
    expansion: "Linux Unified Key Setup",
    definition:
      "Formato padrão de cifragem de disco no Linux, aberto com `cryptsetup`. Protege os dados de um disco roubado ou descartado, não os de uma máquina ligada e invadida. Guarde uma cópia do cabeçalho.",
    topicIds: ["lx-cifragem-e-assinaturas"],
    seeAlso: ["lx-lvm", "lx-hash"],
  },
  {
    id: "lx-lvm",
    term: "LVM",
    expansion: "Logical Volume Manager",
    definition:
      "Camada entre os discos e os sistemas de arquivos que permite aumentar volumes, juntar discos e tirar snapshots sem reparticionar. Discos viram volumes físicos, reunidos em um grupo, de onde saem os volumes lógicos.",
    topicIds: ["lx-lvm"],
    seeAlso: ["lx-snapshot", "lx-raid", "lx-sistema-de-arquivos"],
  },
  {
    id: "lx-modulo-do-kernel",
    term: "Módulo do kernel",
    definition:
      "Parte do kernel carregada quando necessária, em geral um driver. `lsmod` lista, `modprobe` carrega com as dependências e `modinfo` descreve. Módulo de terceiros pode falhar depois de uma atualização de kernel.",
    topicIds: ["lx-kernel-e-hardware"],
    seeAlso: ["lx-kernel", "lx-initramfs", "lx-sysctl"],
  },
  {
    id: "lx-namespace",
    term: "Namespace",
    definition:
      "Recurso do kernel que dá a um grupo de processos uma visão própria de algo: PIDs, rede, montagens, usuários. É o que separa a visão de um contêiner; quem limita o gasto dele são os cgroups.",
    topicIds: ["lx-namespaces-e-cgroups"],
    seeAlso: ["lx-cgroup", "lx-conteiner", "lx-chroot"],
  },
  {
    id: "lx-nat",
    term: "NAT",
    expansion: "Network Address Translation",
    definition:
      "Troca de endereços feita por um roteador, que permite a várias máquinas de rede interna saírem com um endereço público. Não é um firewall, embora esconda as máquinas de dentro.",
    topicIds: ["lx-roteamento-e-vpn", "lx-firewall"],
    seeAlso: ["lx-gateway", "lx-firewall", "lx-porta"],
  },
  {
    id: "lx-nfs",
    term: "NFS",
    expansion: "Network File System",
    definition:
      "Protocolo para usar pela rede uma pasta de outra máquina Linux como se fosse local. Na configuração comum, confia nos números de usuário enviados pelo cliente, então os UIDs precisam bater dos dois lados.",
    topicIds: ["lx-compartilhar-arquivos"],
    seeAlso: ["lx-samba", "lx-uid"],
  },
  {
    id: "lx-nftables",
    term: "nftables",
    definition:
      "Sistema atual de filtragem de pacotes do kernel, sucessor do iptables. O comando é `nft`, e o `firewalld` escreve regras nele por baixo.",
    topicIds: ["lx-firewall"],
    seeAlso: ["lx-firewall", "lx-nat"],
  },
  {
    id: "lx-ntp",
    term: "NTP",
    expansion: "Network Time Protocol",
    definition:
      "Protocolo que acerta o relógio pela rede, em geral com o `chronyd`. Hora errada quebra certificado, login centralizado e a leitura cruzada de logs. No Brasil, o NTP.br distribui a hora legal.",
    topicIds: ["lx-hora-certa-e-agendamento"],
    seeAlso: ["lx-tls", "lx-journal"],
  },
  {
    id: "lx-oom-killer",
    term: "OOM killer",
    expansion: "out of memory killer",
    definition:
      "Parte do kernel que encerra um processo quando a memória acaba, escolhendo pelo consumo e por ajustes. O registro fica no log do kernel, e a vítima nem sempre é a culpada.",
    topicIds: ["lx-desempenho", "lx-namespaces-e-cgroups"],
    seeAlso: ["lx-swap", "lx-cgroup", "lx-cache-de-pagina"],
  },
  {
    id: "lx-pam",
    term: "PAM",
    expansion: "Pluggable Authentication Modules",
    definition:
      "Sistema de módulos que decide como cada programa confere identidade, senha e abertura de sessão. Um erro em `/etc/pam.d` pode trancar todo mundo, inclusive o root: mexa com outra sessão aberta.",
    topicIds: ["lx-pam-e-contas-centralizadas"],
    seeAlso: ["lx-sudo", "lx-shadow"],
  },
  {
    id: "lx-path",
    term: "PATH",
    definition:
      "Variável com a lista de pastas em que o shell procura programas, na ordem. Pasta que qualquer um pode escrever nessa lista é falha de segurança. `type -a comando` mostra todos os candidatos.",
    topicIds: ["lx-ambiente-do-shell", "lx-terminal-e-shell"],
    seeAlso: ["lx-variavel-de-ambiente", "lx-shell"],
  },
  {
    id: "lx-permissoes",
    term: "Permissões",
    definition:
      "Regras de leitura, escrita e execução para dono, grupo e outros, mostradas pelo `ls -l` e escritas em letras ou números, como `640`. Em diretório, execução quer dizer poder atravessar.",
    topicIds: ["lx-permissoes"],
    seeAlso: ["lx-umask", "lx-acl", "lx-uid"],
  },
  {
    id: "lx-pid",
    term: "PID",
    expansion: "Process ID",
    definition:
      "Número que identifica um processo enquanto ele existe; depois pode ser reutilizado. O PID 1 é o primeiro processo, que inicia os outros: o systemd no sistema, ou o programa principal dentro de um contêiner.",
    topicIds: ["lx-processos-e-sinais"],
    seeAlso: ["lx-processo", "lx-sinal", "lx-systemd"],
  },
  {
    id: "lx-pipe",
    term: "Pipe",
    definition:
      "Ligação, escrita com `|`, que entrega a saída de um comando como entrada do próximo. Os dois rodam ao mesmo tempo, e o código de saída da linha é o do último, a não ser com `pipefail`.",
    topicIds: ["lx-fluxos-pipes-e-filtros"],
    seeAlso: ["lx-redirecionamento", "lx-descritor-de-arquivo", "lx-codigo-de-saida"],
  },
  {
    id: "lx-playbook",
    term: "Playbook",
    definition:
      "Arquivo YAML do Ansible que diz em quais máquinas aplicar quais tarefas, em ordem. Deve poder ser rodado de novo sem provocar mudança.",
    topicIds: ["lx-ansible"],
    seeAlso: ["lx-ansible", "lx-idempotencia"],
  },
  {
    id: "lx-podman",
    term: "Podman",
    definition:
      "Ferramenta de contêineres compatível com os comandos mais usados do Docker, sem serviço central e com uso comum sem root. É a padrão na família Red Hat e se integra ao systemd pelos Quadlets.",
    topicIds: ["lx-conteineres-com-podman"],
    seeAlso: ["lx-conteiner", "lx-quadlet"],
  },
  {
    id: "lx-ponto-de-montagem",
    term: "Ponto de montagem",
    definition:
      "Pasta em que um sistema de arquivos aparece dentro da árvore única do Linux. O que já existia nela fica escondido até desmontar. `findmnt` mostra tudo o que está montado.",
    topicIds: ["lx-sistemas-de-arquivos", "lx-arvore-de-diretorios"],
    seeAlso: ["lx-fstab", "lx-sistema-de-arquivos"],
  },
  {
    id: "lx-porta",
    term: "Porta",
    definition:
      "Número de 0 a 65535 que separa os serviços de uma mesma máquina, como 22 para SSH e 443 para HTTPS. `ss -tulpn` mostra quais estão em escuta, em qual endereço e por qual programa.",
    topicIds: ["lx-tcp-ip-para-administradores", "lx-diagnostico-de-rede"],
    seeAlso: ["lx-firewall", "lx-proxy-reverso"],
  },
  {
    id: "lx-processo",
    term: "Processo",
    definition:
      "Programa em execução, com número, dono, memória e arquivos abertos próprios. Todo processo nasce de outro, formando uma árvore que o `pstree` mostra.",
    topicIds: ["lx-processos-e-sinais"],
    seeAlso: ["lx-pid", "lx-sinal"],
  },
  {
    id: "lx-proxy-reverso",
    term: "Proxy reverso",
    definition:
      "Servidor que recebe os pedidos no lugar da aplicação e os repassa, cuidando de TLS, cache e distribuição de carga. Quando a aplicação atrás dele falha, é ele que devolve o erro 502.",
    topicIds: ["lx-servidor-web-e-proxy"],
    seeAlso: ["lx-tls", "lx-porta"],
  },
  {
    id: "lx-quadlet",
    term: "Quadlet",
    definition:
      "Arquivo que descreve um contêiner, volume ou rede do Podman, do qual um gerador cria o serviço do systemd. O contêiner passa a reiniciar e registrar log como qualquer outra unidade, e sobe no boot se o arquivo tiver a seção `[Install]`.",
    topicIds: ["lx-conteineres-com-podman"],
    seeAlso: ["lx-podman", "lx-arquivo-de-unidade", "lx-systemd"],
  },
  {
    id: "lx-raid",
    term: "RAID",
    expansion: "Redundant Array of Independent Disks",
    definition:
      "Conjunto de discos que funciona como um só, para resistir à falha de um deles ou ganhar velocidade. RAID 0 só divide e não protege nada. Nenhum nível é backup: o apagado por engano some em todos.",
    topicIds: ["lx-raid-e-saude-do-disco"],
    seeAlso: ["lx-smart", "lx-lvm", "lx-backup-incremental"],
  },
  {
    id: "lx-redirecionamento",
    term: "Redirecionamento",
    definition:
      "Troca do destino da saída ou da origem da entrada de um comando, com `>`, `>>`, `2>` e `<`. O arquivo é esvaziado antes de o comando começar, por isso `sort a > a` apaga o conteúdo.",
    topicIds: ["lx-fluxos-pipes-e-filtros"],
    seeAlso: ["lx-pipe", "lx-descritor-de-arquivo"],
  },
  {
    id: "lx-repositorio",
    term: "Repositório",
    definition:
      "Servidor com pacotes assinados e o índice deles, de onde o gerenciador instala e atualiza. Misturar repositório de outra versão ou distribuição é causa frequente de dependência quebrada.",
    topicIds: ["lx-pacotes", "lx-software-de-fora"],
    seeAlso: ["lx-gpg", "lx-rpm"],
  },
  {
    id: "lx-rota",
    term: "Rota",
    definition:
      "Regra que diz por qual interface e roteador se chega a uma rede. O kernel usa a mais específica que combina com o destino. `ip route get endereco` mostra a escolhida.",
    topicIds: ["lx-tcp-ip-para-administradores", "lx-roteamento-e-vpn"],
    seeAlso: ["lx-gateway", "lx-cidr"],
  },
  {
    id: "lx-rpm",
    term: "RPM",
    expansion: "RPM Package Manager",
    definition:
      "Formato de pacote e ferramenta de base da família Red Hat e do openSUSE. No dia a dia se usa o `dnf` ou o `zypper`, que resolvem dependências; o `rpm` serve para consultar e verificar.",
    topicIds: ["lx-pacotes"],
    seeAlso: ["lx-repositorio"],
  },
  {
    id: "lx-rpo",
    term: "RPO",
    expansion: "Recovery Point Objective",
    definition:
      "Quanto dado se aceita perder, medido em tempo. Se é de uma hora, backup diário não atende. Quem define é o negócio; a técnica diz quanto custa.",
    topicIds: ["lx-backup-e-restauracao", "lx-operacao-e-incidentes"],
    seeAlso: ["lx-rto", "lx-backup-incremental"],
  },
  {
    id: "lx-rsync",
    term: "rsync",
    definition:
      "Ferramenta que copia só as diferenças entre duas pastas, na máquina ou por SSH. A barra no fim da origem muda o resultado, e `--delete` apaga no destino: use `--dry-run` antes.",
    topicIds: ["lx-tar-compactacao-e-rsync"],
    seeAlso: ["lx-ssh", "lx-backup-incremental"],
  },
  {
    id: "lx-rto",
    term: "RTO",
    expansion: "Recovery Time Objective",
    definition:
      "Em quanto tempo o serviço precisa voltar depois de uma falha. Só dá para prometer um número depois de cronometrar uma restauração de verdade.",
    topicIds: ["lx-backup-e-restauracao", "lx-operacao-e-incidentes"],
    seeAlso: ["lx-rpo", "lx-backup-incremental"],
  },
  {
    id: "lx-samba",
    term: "Samba",
    definition:
      "Implementação aberta do protocolo SMB, que permite a um servidor Linux compartilhar pastas e impressoras com Windows. Tem senhas próprias, e o acesso ainda passa pelas permissões do sistema de arquivos.",
    topicIds: ["lx-compartilhar-arquivos"],
    seeAlso: ["lx-nfs", "lx-acl"],
  },
  {
    id: "lx-selinux",
    term: "SELinux",
    expansion: "Security-Enhanced Linux",
    definition:
      "Controle de acesso obrigatório que limita cada processo a tipos de arquivo e porta previstos numa política, mesmo que ele rode como root. Vem ligado na família Red Hat e, desde a versão 16, no SUSE Linux Enterprise. As negações ficam no log de auditoria.",
    topicIds: ["lx-selinux"],
    seeAlso: ["lx-contexto-de-seguranca", "lx-apparmor", "lx-auditd"],
  },
  {
    id: "lx-setgid",
    term: "setgid",
    definition:
      "Permissão especial. Em programa, faz rodar com o grupo do arquivo; em diretório, que é o uso mais comum, faz o que for criado ali nascer com o grupo da pasta. É a base da pasta de equipe.",
    topicIds: ["lx-permissoes-especiais-e-acl"],
    seeAlso: ["lx-bit-setuid", "lx-sticky-bit", "lx-acl"],
  },
  {
    id: "lx-shadow",
    term: "shadow",
    definition:
      "Arquivo `/etc/shadow`, com os hashes de senha e as regras de validade de cada conta, que usuário comum não lê: só o root e, no Debian e no Ubuntu, o grupo `shadow`. Fica separado do `/etc/passwd`, que todos os programas precisam ler.",
    topicIds: ["lx-usuarios-e-grupos", "lx-pam-e-contas-centralizadas"],
    seeAlso: ["lx-hash", "lx-pam", "lx-uid"],
  },
  {
    id: "lx-shebang",
    term: "Shebang",
    definition:
      "Primeira linha de um script, começando com `#!`, que diz ao kernel qual programa deve interpretá-lo. Se diz `#!/bin/sh`, não use recurso exclusivo do Bash.",
    topicIds: ["lx-shell-script"],
    seeAlso: ["lx-bash"],
  },
  {
    id: "lx-shell",
    term: "Shell",
    definition:
      "Programa que lê comandos, faz as expansões e executa outros programas. Bash e Zsh são exemplos. O terminal é só a janela em que ele aparece.",
    topicIds: ["lx-terminal-e-shell"],
    seeAlso: ["lx-bash", "lx-path"],
  },
  {
    id: "lx-sinal",
    term: "Sinal",
    definition:
      "Aviso curto que o kernel entrega a um processo. SIGTERM pede para encerrar, SIGKILL encerra sem conversa, SIGHUP costuma significar recarregar a configuração.",
    topicIds: ["lx-processos-e-sinais"],
    seeAlso: ["lx-processo", "lx-pid"],
  },
  {
    id: "lx-sistema-de-arquivos",
    term: "Sistema de arquivos",
    definition:
      "Organização dos dados num volume: nomes, pastas, permissões e blocos. ext4 é o padrão no Debian e no Ubuntu Server, e XFS no RHEL; os dois crescem montados. Reduzir, na prática, só o ext4, e desmontado.",
    topicIds: ["lx-sistemas-de-arquivos"],
    seeAlso: ["lx-inode", "lx-ponto-de-montagem"],
  },
  {
    id: "lx-smart",
    term: "SMART",
    expansion: "Self-Monitoring, Analysis and Reporting Technology",
    definition:
      "Autodiagnóstico dos discos, lido com `smartctl`. Setores remapeados crescendo são motivo para trocar o disco logo; resultado bom não garante que ele não vá falhar.",
    topicIds: ["lx-raid-e-saude-do-disco"],
    seeAlso: ["lx-raid"],
  },
  {
    id: "lx-snapshot",
    term: "Snapshot",
    definition:
      "Retrato de um volume ou máquina virtual num instante, útil para voltar atrás rápido ou copiar um estado parado. Fica junto do original, então não protege contra a perda do disco.",
    topicIds: ["lx-lvm", "lx-backup-e-restauracao"],
    seeAlso: ["lx-lvm", "lx-backup-incremental", "lx-hipervisor"],
  },
  {
    id: "lx-ssh",
    term: "SSH",
    expansion: "Secure Shell",
    definition:
      "Protocolo de acesso remoto cifrado, usado também para copiar arquivos e criar túneis. É a porta de entrada de quase todo servidor Linux, por isso é a primeira a ser protegida.",
    topicIds: ["lx-ssh"],
    seeAlso: ["lx-chave-ssh", "lx-rsync"],
  },
  {
    id: "lx-sticky-bit",
    term: "Sticky bit",
    definition:
      "Permissão especial em diretório que só deixa apagar um arquivo quem é dono dele, dono da pasta ou root. É o `t` no fim das permissões de `/tmp`.",
    topicIds: ["lx-permissoes-especiais-e-acl"],
    seeAlso: ["lx-setgid", "lx-bit-setuid", "lx-permissoes"],
  },
  {
    id: "lx-strace",
    term: "strace",
    definition:
      "Ferramenta que mostra as chamadas de sistema de um processo e o que o kernel respondeu. Boa para achar o arquivo que falta ou a conexão que não volta; deixa o programa mais lento enquanto observa.",
    topicIds: ["lx-strace-perf-e-ebpf"],
    seeAlso: ["lx-chamada-de-sistema", "lx-ebpf"],
  },
  {
    id: "lx-sudo",
    term: "sudo",
    definition:
      "Comando que executa algo como outro usuário, em geral root, conforme regras em `/etc/sudoers`, e registra quem pediu. Edite sempre com `visudo`, que confere a sintaxe antes de gravar.",
    topicIds: ["lx-root-e-sudo"],
    seeAlso: ["lx-pam", "lx-capabilities"],
  },
  {
    id: "lx-swap",
    term: "Swap",
    definition:
      "Área, em geral em disco, para onde o kernel manda páginas de memória pouco usadas; com zram, ela fica comprimida na própria memória. Ter um pouco ocupado é normal; troca constante, vista em `si` e `so` no `vmstat`, indica falta de memória.",
    topicIds: ["lx-desempenho", "lx-discos-e-particoes"],
    seeAlso: ["lx-oom-killer", "lx-cache-de-pagina"],
  },
  {
    id: "lx-sysctl",
    term: "sysctl",
    definition:
      "Comando que lê e muda parâmetros do kernel em execução, como o encaminhamento de pacotes. A mudança some no reinício, a menos que vá para um arquivo em `/etc/sysctl.d`.",
    topicIds: ["lx-kernel-e-hardware", "lx-endurecimento"],
    seeAlso: ["lx-kernel"],
  },
  {
    id: "lx-systemd",
    term: "systemd",
    definition:
      "Primeiro processo do sistema na maioria das distribuições. Inicia e vigia serviços, monta discos, agenda tarefas e reúne logs, tudo descrito em unidades e comandado por `systemctl`.",
    topicIds: ["lx-servicos-com-systemd"],
    seeAlso: ["lx-arquivo-de-unidade", "lx-journal", "lx-timer"],
  },
  {
    id: "lx-timer",
    term: "Timer",
    definition:
      "Unidade do systemd que dispara outra em horário ou intervalo definido. Registra log por execução e, com `Persistent=true`, recupera a que foi perdida com a máquina desligada.",
    topicIds: ["lx-hora-certa-e-agendamento", "lx-unidades-do-systemd"],
    seeAlso: ["lx-cron", "lx-systemd", "lx-arquivo-de-unidade"],
  },
  {
    id: "lx-tls",
    term: "TLS",
    expansion: "Transport Layer Security",
    definition:
      "Protocolo que cifra a conexão e comprova a identidade do servidor por certificado. É o que coloca o S em HTTPS. Certificado vencido ou cadeia incompleta são as falhas mais comuns.",
    topicIds: ["lx-https-e-certificados"],
    seeAlso: ["lx-hash", "lx-proxy-reverso", "lx-ntp"],
  },
  {
    id: "lx-ttl",
    term: "TTL",
    expansion: "Time To Live",
    definition:
      "No DNS, por quantos segundos uma resposta pode ficar guardada: reduza antes de migrar um serviço. No pacote IP, é o limite de roteadores que ele pode atravessar, que o `traceroute` explora.",
    topicIds: ["lx-resolucao-de-nomes", "lx-diagnostico-de-rede"],
    seeAlso: ["lx-dns", "lx-rota"],
  },
  {
    id: "lx-uefi",
    term: "UEFI",
    expansion: "Unified Extensible Firmware Interface",
    definition:
      "Firmware que sucedeu a BIOS. Inicia o sistema por um arquivo na partição EFI e pode exigir assinatura, com o Secure Boot. `efibootmgr` mostra a ordem de inicialização.",
    topicIds: ["lx-boot-e-grub", "lx-discos-e-particoes"],
    seeAlso: ["lx-grub", "lx-initramfs"],
  },
  {
    id: "lx-uid",
    term: "UID",
    expansion: "User ID",
    definition:
      "Número que identifica o usuário para o kernel; o nome é só um apelido. O zero é o root. Num disco levado para outra máquina ou no NFS comum, vale o número, e o dono pode virar outra pessoa; o `rsync` como root e o `tar` tentam casar pelo nome.",
    topicIds: ["lx-usuarios-e-grupos"],
    seeAlso: ["lx-shadow", "lx-permissoes", "lx-nfs"],
  },
  {
    id: "lx-umask",
    term: "umask",
    definition:
      "Máscara que retira permissões do que um programa pede ao criar arquivo ou pasta. Com `027`, os outros ficam sem acesso. Só remove, nunca acrescenta.",
    topicIds: ["lx-permissoes"],
    seeAlso: ["lx-permissoes", "lx-acl"],
  },
  {
    id: "lx-uuid",
    term: "UUID",
    expansion: "Universally Unique Identifier",
    definition:
      "Identificador gravado no sistema de arquivos ao criá-lo, mostrado por `blkid`. Use-o no `fstab`, porque nomes como `/dev/sdb` podem mudar entre reinícios.",
    topicIds: ["lx-discos-e-particoes", "lx-sistemas-de-arquivos"],
    seeAlso: ["lx-fstab"],
  },
  {
    id: "lx-variavel-de-ambiente",
    term: "Variável de ambiente",
    definition:
      "Par de nome e valor que um processo herda de quem o criou. `export` a entrega aos filhos; mudar no filho não afeta o pai. Não é bom lugar para segredo, porque vaza com facilidade.",
    topicIds: ["lx-ambiente-do-shell"],
    seeAlso: ["lx-path", "lx-shell", "lx-cron"],
  },
  {
    id: "lx-wireguard",
    term: "WireGuard",
    definition:
      "VPN moderna que faz parte do kernel, configurada com um par de chaves por máquina e a lista de redes de cada par. Não responde a quem não tem chave válida, o que dificulta descobri-la numa varredura.",
    topicIds: ["lx-roteamento-e-vpn"],
    seeAlso: ["lx-chave-ssh", "lx-rota", "lx-nat"],
  },
];
