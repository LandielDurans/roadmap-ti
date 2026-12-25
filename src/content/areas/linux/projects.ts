import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

export const PROJECTS: Project[] = [
  defineProject("lx-p01-laboratorio-e-caderno", {
    summary:
      "O laboratório onde todo o resto do roadmap acontece: uma máquina da família Debian e outra da família Red Hat, instaladas por você, com contas separadas, volta ao estado limpo em minutos e um caderno que permite a outra pessoa repetir cada passo.",
    extraTopicIds: ["lx-arvore-de-diretorios", "lx-usuarios-e-grupos", "lx-root-e-sudo"],
    components: [
      "Computador com virtualização ligada na BIOS/UEFI e um hipervisor (KVM com virt-manager, VirtualBox ou similar)",
      "Duas máquinas virtuais sem interface gráfica: Debian ou Ubuntu Server, e Rocky Linux ou AlmaLinux",
      "Repositório Git com o caderno em Markdown",
      "Uma pasta compartilhada entre três contas de teste",
    ],
    withoutHardware:
      "Um computador com 8 GB de memória roda as duas máquinas com 1 a 2 GB cada, uma por vez se apertar. Sem virtualização disponível, use o WSL para a parte de terminal e faça a instalação num computador antigo ou num pendrive.",
    architecture: [
      "As duas máquinas ficam na mesma rede interna do hipervisor e saem para a internet por NAT; nenhuma recebe conexão de fora da sua casa.",
      "Cada máquina tem um snapshot chamado `limpo`, tirado logo depois da instalação e da primeira atualização.",
      "O caderno tem uma página por tarefa, sempre no mesmo formato: objetivo, comando, saída esperada, como desfazer e diferença entre as duas famílias.",
      "A pasta `/srv/equipe` pertence a um grupo próprio, com o bit setgid, para que arquivo novo nasça do grupo e não de quem criou.",
    ],
    deliverables: [
      {
        id: "instalacao-documentada",
        text: "Roteiro de instalação das duas máquinas com as escolhas de disco, rede e conta explicadas, seguido por outra pessoa ou por você uma semana depois sem consultar mais nada.",
      },
      {
        id: "tabela-das-familias",
        text: "Tabela com pelo menos quinze tarefas e o comando em cada família: instalar pacote, listar serviço, ver log, abrir porta, trocar a configuração de rede.",
      },
      {
        id: "pasta-da-equipe",
        text: "Pasta compartilhada funcionando com três contas, e o teste que prova que quem está fora do grupo não lê nem grava.",
      },
      {
        id: "sudo-minimo",
        text: "Regra em `/etc/sudoers.d/` que deixa uma conta reiniciar um único serviço, com a saída de `sudo -l` e a tentativa negada de fazer outra coisa.",
      },
      {
        id: "volta-ao-limpo",
        text: "Tempo medido para voltar cada máquina ao snapshot `limpo` e a lista de conferência que diz se ela voltou mesmo.",
      },
    ],
    proves:
      "Que você instala, organiza acesso e documenta um servidor de forma que outra pessoa repita sem ligar para você.",
    stretchGoals: [
      "Instalar uma das máquinas sem responder a nenhuma pergunta, com preseed, autoinstall ou Kickstart.",
      "Acrescentar uma terceira máquina com Arch ou openSUSE e completar a tabela das famílias.",
      "Publicar o caderno como um site estático pequeno, com busca.",
    ],
    safety:
      "Confira duas vezes em qual disco o instalador vai gravar. Numa máquina física, instalar por cima apaga o sistema e os arquivos que estavam lá: faça e teste a cópia antes.",
  }),

  defineProject("lx-p02-caixa-de-ferramentas-em-shell", {
    summary:
      "Dois comandos seus, escritos como ferramenta de verdade: um transforma um log grande em resumo que cabe na tela, o outro libera espaço em disco sem nunca apagar o que não devia. Com ajuda, códigos de saída, simulação e testes.",
    extraTopicIds: ["lx-fluxos-pipes-e-filtros", "lx-ambiente-do-shell", "lx-shell-script"],
    components: [
      "Uma máquina virtual com Bash e as ferramentas GNU",
      "ShellCheck para revisar os scripts",
      "Um log de acesso de servidor web, gerado por você ou de exemplo público",
      "Repositório Git com os scripts, os testes e os dados de exemplo",
    ],
    withoutHardware:
      "Uma única máquina virtual pequena basta; WSL ou contêiner também servem. Gere o log de exemplo com um laço em shell, para controlar o resultado esperado de cada teste.",
    architecture: [
      "`resumo-log` lê de arquivo ou da entrada padrão e imprime total de linhas, respostas por código, endereços que mais pedem e as rotas com mais erro.",
      "`faxina` recebe uma pasta, uma idade mínima e um padrão de nome; por padrão só lista o que apagaria e só apaga com a opção `--executar`.",
      "Os dois mandam resultado para a saída padrão e mensagem para a saída de erro, e devolvem código diferente para uso errado, nada a fazer e falha.",
      "Uma pasta `testes/` cria arquivos temporários com `mktemp -d`, roda os comandos e compara com a saída esperada, inclusive com nomes que têm espaço, quebra de linha e hífen no começo.",
    ],
    deliverables: [
      {
        id: "resumo-de-log",
        text: "Comando `resumo-log` com opção de ajuda, leitura por pipe e tempo medido num arquivo de pelo menos um milhão de linhas.",
      },
      {
        id: "faxina-com-simulacao",
        text: "Comando `faxina` que simula por padrão, recusa pastas como `/`, `/home` e caminho vazio, e registra o que apagou.",
      },
      {
        id: "testes-automaticos",
        text: "Roteiro único que roda todos os testes e termina com código diferente de zero se algum falhar.",
      },
      {
        id: "shellcheck-limpo",
        text: "ShellCheck sem avisos; cada exceção, se houver, desligada só naquela linha e com o motivo no comentário.",
      },
      {
        id: "guia-de-uso",
        text: "README com instalação em `~/.local/bin`, três exemplos reais e a lista dos códigos de saída.",
      },
    ],
    proves:
      "Que você escreve script que outra pessoa pode rodar sem medo: previsível, testado e que falha avisando.",
    stretchGoals: [
      "Reescrever o miolo do resumo em `awk` puro e comparar o tempo com a versão feita de pipes.",
      "Rodar os testes a cada `push` numa ferramenta de integração contínua.",
      "Escrever a página de manual e instalá-la para que `man resumo-log` funcione.",
    ],
    safety:
      "Script que apaga arquivo destrói dados em segundos. Escreva e teste a `faxina` só em pasta temporária, dentro da máquina virtual, e nunca como root até os testes passarem.",
  }),

  defineProject("lx-p03-servico-que-se-recupera", {
    summary:
      "Um programa pequeno vira serviço do sistema: sobe no boot, roda com conta própria e o mínimo de acesso, volta sozinho quando cai, guarda log no lugar certo e tem uma tarefa agendada que cuida dele. Você derruba de propósito e mede a volta.",
    extraTopicIds: ["lx-servicos-com-systemd", "lx-processos-e-sinais"],
    components: [
      "Uma máquina virtual com systemd",
      "Um programa simples que responde por HTTP, em Python ou em qualquer linguagem que você já use",
      "Unidades `.service` e `.timer` escritas por você",
      "`journalctl` e `systemd-analyze` para provar o comportamento",
    ],
    withoutHardware:
      "Uma máquina virtual pequena resolve. Contêiner comum não serve aqui, porque normalmente não roda systemd como primeiro processo.",
    architecture: [
      "Conta de sistema própria, sem senha e sem shell de login, dona apenas da pasta de dados criada por `StateDirectory=`.",
      "Unidade com `Restart=on-failure`, espera entre tentativas e limite de reinícios, para que um defeito permanente vire serviço parado e visível em vez de laço infinito.",
      "Bloco de proteção com `NoNewPrivileges=`, `ProtectSystem=strict`, `ProtectHome=` e `PrivateTmp=`, acrescentado uma linha por vez, testando depois de cada uma.",
      "Um timer com `Persistent=true` chama a rotina de cuidado, como compactar dados antigos, e recupera a execução perdida se a máquina estava desligada.",
    ],
    deliverables: [
      {
        id: "unidades-no-repositorio",
        text: "Arquivos `.service` e `.timer` versionados, com um comentário curto para cada diretiva que não seja óbvia, e o roteiro de instalação.",
      },
      {
        id: "teste-de-queda",
        text: "Registro de três quedas provocadas (sinal, erro no programa e arquivo de configuração inválido) com o trecho do journal e o tempo até voltar ou parar de tentar.",
      },
      {
        id: "sobrevive-ao-reinicio",
        text: "Prova de que serviço e timer voltam depois de `systemctl reboot`, sem ninguém entrar na máquina.",
      },
      {
        id: "exposicao-antes-e-depois",
        text: "Saída de `systemd-analyze security` antes e depois da proteção, com a explicação de cada item que você decidiu não ligar.",
      },
    ],
    proves:
      "Que você entende o ciclo de vida de um serviço e projeta o que acontece quando ele falha, em vez de torcer para não falhar.",
    stretchGoals: [
      "Ativar o serviço por socket, para que ele suba só na primeira conexão.",
      "Limitar memória e CPU na própria unidade e mostrar o que acontece quando o limite estoura.",
      "Empacotar tudo num `.deb` ou `.rpm` que cria a conta e ativa a unidade na instalação.",
    ],
  }),

  defineProject("lx-p04-servidor-de-arquivos", {
    summary:
      "Um servidor de arquivos para uma equipe pequena: discos em LVM que crescem sem parar o serviço, a mesma pasta acessível de Linux e de Windows, permissões por grupo e, o principal, um backup que você restaurou de verdade.",
    extraTopicIds: [
      "lx-discos-e-particoes",
      "lx-sistemas-de-arquivos",
      "lx-tar-compactacao-e-rsync",
      "lx-permissoes-especiais-e-acl",
      "lx-hora-certa-e-agendamento",
    ],
    components: [
      "Três máquinas virtuais: servidor, cliente e destino do backup",
      "Três discos virtuais extras no servidor, para criar e aumentar volumes",
      "NFS e Samba",
      "restic ou BorgBackup, com repositório cifrado na máquina de destino",
      "Timer do systemd para a rotina diária",
    ],
    withoutHardware:
      "Tudo em máquina virtual, com discos virtuais de poucos gigabytes criados no hipervisor. Se faltar memória para três máquinas, o cliente pode ser o seu próprio computador.",
    architecture: [
      "Dois discos formam um grupo de volumes; os dados ficam num volume lógico separado do sistema, montado por UUID em `/etc/fstab` com a opção `nofail`.",
      "O grupo dono da pasta e uma ACL padrão decidem quem grava; NFS e Samba só publicam o que as permissões já permitem.",
      "O terceiro disco entra no grupo com o serviço no ar, e o volume e o sistema de arquivos crescem sem desmontar.",
      "O backup sai do servidor todo dia, cifrado, com retenção definida; a chave fica guardada fora do servidor e do repositório.",
    ],
    deliverables: [
      {
        id: "crescimento-a-quente",
        text: "Registro do aumento do volume com um cliente gravando ao mesmo tempo, mostrando `lsblk`, `lvs` e `df -h` antes e depois.",
      },
      {
        id: "acesso-dos-dois-lados",
        text: "Matriz de teste com três usuários, dois grupos e os dois protocolos: quem lê, quem grava e quem é barrado.",
      },
      {
        id: "restauracao-cronometrada",
        text: "Restauração de um arquivo e da pasta inteira numa máquina vazia, com o tempo medido e a conferência por hash.",
      },
      {
        id: "aviso-de-backup-parado",
        text: "Verificação que avisa quando o último backup bom tem mais de 26 horas, testada desligando a rotina de propósito.",
      },
      {
        id: "manual-de-operacao",
        text: "Manual curto com as quatro tarefas do dia a dia: criar usuário, aumentar espaço, restaurar arquivo e trocar disco.",
      },
    ],
    proves:
      "Que você cuida de dado dos outros: planeja o espaço, controla o acesso e sabe, com número, quanto tempo leva para trazer tudo de volta.",
    stretchGoals: [
      "Trocar um dos discos por RAID 1 em software, tirar um disco com o sistema ligado e acompanhar a reconstrução.",
      "Tirar um snapshot do LVM antes do backup para copiar um retrato consistente.",
      "Montar as pastas no cliente sob demanda, com autofs.",
    ],
    safety:
      "`mkfs`, `pvcreate` e `wipefs` apagam o disco indicado sem perguntar de novo. Confira o nome com `lsblk` antes de cada um e faça tudo na máquina virtual, nunca no disco do seu computador.",
  }),

  defineProject("lx-p05-site-no-ar", {
    summary:
      "Do servidor vazio ao site com cadeado: DNS, SSH só por chave, firewall que nega por padrão, Nginx na frente de uma aplicação, banco de dados que só escuta dentro da máquina e certificado que se renova sozinho.",
    extraTopicIds: ["lx-ssh", "lx-resolucao-de-nomes", "lx-endurecimento", "lx-logs-e-journal"],
    components: [
      "Um servidor Linux, virtual em casa ou pequeno na nuvem",
      "Nginx como servidor web e proxy reverso",
      "Uma aplicação simples com banco de dados (PostgreSQL ou MariaDB)",
      "`firewalld`, `ufw` ou `nftables`",
      "Certbot com Let's Encrypt, ou uma autoridade certificadora sua no laboratório",
    ],
    withoutHardware:
      "Dá para fazer inteiro em casa, sem domínio nem nuvem: crie uma autoridade certificadora própria, instale a raiz dela no seu navegador de teste e resolva o nome por `/etc/hosts` ou por um DNS local.",
    architecture: [
      "Só três portas chegam ao servidor: 22, 80 e 443. O resto é descartado, e a porta 80 serve apenas para redirecionar e validar o certificado.",
      "O Nginx termina o TLS e repassa para a aplicação em `127.0.0.1`; o banco escuta só em socket local ou em `127.0.0.1`.",
      "Aplicação e banco têm contas próprias, e a conta do banco usada pela aplicação não cria nem apaga tabela.",
      "Os logs do Nginx e da aplicação têm rotação, e a renovação do certificado roda por timer e recarrega o Nginx.",
    ],
    deliverables: [
      {
        id: "servidor-do-zero",
        text: "Roteiro do servidor vazio ao site no ar, na ordem em que você fez, executado uma segunda vez do começo para provar que está completo.",
      },
      {
        id: "portas-conferidas-de-fora",
        text: "Varredura de portas feita de outra máquina sua e a saída de `ss -tulpn`, com a explicação de cada porta aberta.",
      },
      {
        id: "tls-verificado",
        text: "Prova do certificado, da cadeia completa e do redirecionamento, com `openssl s_client` e `curl -I`, e o ensaio da renovação.",
      },
      {
        id: "banco-com-minimo",
        text: "Lista das permissões da conta da aplicação e o teste em que ela tenta apagar uma tabela e é negada.",
      },
      {
        id: "tres-defeitos",
        text: "Diário de três defeitos provocados (aplicação parada, permissão errada e nome que não resolve), com o que aparece no navegador, no log e no terminal.",
      },
    ],
    proves:
      "Que você coloca um serviço de verdade no ar, sabe por que cada porta está aberta e descobre em qual camada ele quebrou.",
    stretchGoals: [
      "Publicar uma versão nova da aplicação sem derrubar conexões e com volta em um comando.",
      "Dividir em duas máquinas, com o banco numa rede em que só a aplicação entra.",
      "Medir o site sob carga e ajustar o que o número mostrar, não o que o tutorial mandar.",
    ],
    safety:
      "Servidor na internet começa a receber tentativa de acesso em pouco tempo. Configure chave no SSH e firewall antes de publicar qualquer coisa, mantenha uma segunda sessão aberta enquanto mexe nos dois e apague a máquina quando terminar.",
  }),

  defineProject("lx-p06-servidor-vigiado", {
    summary:
      "O servidor do projeto anterior, agora preparado para gente mal-intencionada e para falha de madrugada: SELinux em modo enforcing, auditoria do que importa, verificação de integridade, métricas e um alerta que chega ao seu telefone com o que fazer.",
    extraTopicIds: [
      "lx-endurecimento",
      "lx-logs-e-journal",
      "lx-desempenho",
      "lx-pam-e-contas-centralizadas",
    ],
    components: [
      "O servidor do projeto 5, na família Red Hat, com SELinux em `enforcing`",
      "`auditd` e AIDE",
      "Prometheus, Node Exporter e Alertmanager numa segunda máquina",
      "Um canal de aviso que você realmente lê, como e-mail ou aplicativo de mensagem",
    ],
    withoutHardware:
      "Duas máquinas virtuais com 2 GB cada são suficientes. O alerta pode sair para um e-mail seu; o que importa é você receber e agir.",
    architecture: [
      "O site roda numa pasta e numa porta fora do padrão, e a política é ajustada com `semanage` e booleanos, sem desligar o SELinux nem criar módulo às cegas.",
      "As regras de auditoria vigiam poucos pontos: contas, `sudoers`, configuração do SSH e uso de privilégio. Regra demais gera ruído que ninguém lê.",
      "A base do AIDE é criada com o sistema limpo e guardada fora do servidor, porque quem invade poderia refazê-la.",
      "A máquina de monitoramento é separada, para que a queda do servidor também gere alerta.",
      "Cada alerta tem limite, duração, dono e um link para a página com os primeiros passos.",
    ],
    deliverables: [
      {
        id: "selinux-ligado",
        text: "Site funcionando em pasta e porta próprias com `getenforce` respondendo `Enforcing`, e cada ajuste ligado à negação que o motivou no log de auditoria.",
      },
      {
        id: "quem-mexeu",
        text: "Consulta com `ausearch` que responde quem alterou o `sudoers`, quando e por qual sessão, depois de uma mudança feita por você.",
      },
      {
        id: "mudanca-detectada",
        text: "Relatório do AIDE acusando a troca de um binário e a rotina que separa mudança por atualização de mudança suspeita.",
      },
      {
        id: "alerta-de-ponta-a-ponta",
        text: "Quatro alertas (disco enchendo, serviço parado, certificado perto de vencer e máquina muda) disparados de propósito, com o horário do defeito e o da chegada do aviso.",
      },
      {
        id: "pagina-de-resposta",
        text: "Página de resposta para cada alerta: como confirmar, o que olhar primeiro, como aliviar e quando chamar outra pessoa.",
      },
    ],
    proves:
      "Que você mantém a proteção ligada, consegue dizer quem fez o quê e descobre o problema antes do usuário.",
    stretchGoals: [
      "Mandar os logs para fora do servidor e provar que apagar o log local não apaga a evidência.",
      "Passar um perfil do OpenSCAP, corrigir o que fizer sentido e justificar por escrito o que ficou de fora.",
      "Trocar o alerta de disco por limite pela previsão de quando ele enche.",
    ],
    safety:
      "Regra de PAM ou de SSH errada tranca você do lado de fora. Tire um snapshot, mantenha uma sessão de root aberta e teste o acesso numa sessão nova antes de fechar a antiga.",
  }),

  defineProject("lx-p07-dia-de-pane", {
    summary:
      "Um simulado de plantão. Um roteiro quebra a máquina de dez jeitos, em ordem sorteada e sem dizer qual; você só recebe o sintoma, investiga, conserta, confere que o conserto sobrevive ao reinício e escreve o que aconteceu.",
    extraTopicIds: [
      "lx-boot-e-grub",
      "lx-desempenho",
      "lx-strace-perf-e-ebpf",
      "lx-sistemas-de-arquivos",
    ],
    components: [
      "Uma máquina virtual descartável com snapshot",
      "Um roteiro `quebrar` escrito por você ou por um colega, com os dez defeitos",
      "Acesso ao console da máquina virtual, para quando a rede ou o boot falharem",
      "Imagem de instalação da distribuição, para o modo de resgate",
      "Modelo de relatório de incidente",
    ],
    withoutHardware:
      "Uma máquina virtual com snapshot é obrigatória, porque alguns defeitos impedem o boot. Se fizer sozinho, escreva o roteiro, espere uma semana e sorteie: o que você esqueceu conta como surpresa.",
    architecture: [
      "Os defeitos cobrem camadas diferentes: `/etc/fstab` inválido, senha de root perdida, disco cheio por arquivo apagado e ainda aberto, inodes esgotados, serviço em laço, nome que não resolve, rota errada, porta barrada, rótulo do SELinux trocado e carregador de inicialização danificado.",
      "Cada defeito tem três partes no repositório: como plantar, o sintoma que o usuário relataria e a prova de que foi resolvido.",
      "Durante o exercício vale manual, `--help` e documentação oficial; não vale olhar o roteiro nem voltar o snapshot.",
      "O registro é feito enquanto acontece, com hora, hipótese, teste e resultado, e não de memória no fim.",
    ],
    deliverables: [
      {
        id: "roteiro-de-defeitos",
        text: "Roteiro que planta os dez defeitos de forma repetível, com a verificação automática de cada conserto.",
      },
      {
        id: "dez-relatorios",
        text: "Dez registros curtos com sintoma, hipóteses descartadas, causa, conserto e o tempo até o diagnóstico e até a solução.",
      },
      {
        id: "relatorio-sem-culpados",
        text: "Um relatório completo do pior caso, com linha do tempo, causa, o que ajudou, o que atrapalhou e duas ações de prevenção.",
      },
      {
        id: "arvore-de-decisao",
        text: "Uma página com o caminho que você segue quando recebe “está lento” e “não abre”, feita depois do exercício e a partir dele.",
      },
      {
        id: "segunda-rodada",
        text: "Repetição de três defeitos um mês depois, comparando os tempos com os da primeira vez.",
      },
    ],
    proves:
      "Que você investiga com método, mantém a calma quando a máquina não liga e deixa o ambiente melhor do que estava antes da falha.",
    stretchGoals: [
      "Fazer em dupla: um quebra, o outro conserta narrando em voz alta, e depois trocam.",
      "Incluir dois defeitos ao mesmo tempo, em que o primeiro esconde o segundo.",
      "Transformar os defeitos num laboratório público que outra pessoa possa baixar e rodar.",
    ],
    safety:
      "O roteiro destrói o sistema de propósito. Faça-o conferir o nome da máquina antes de agir e recusar qualquer outra; nunca o rode no seu computador nem num servidor em uso.",
  }),

  defineProject("lx-p08-parque-como-codigo", {
    summary:
      "O projeto que você mostra na entrevista: um parque de quatro servidores descrito em código, com balanceador, duas aplicações em contêiner, banco, backup e monitoramento. Um comando constrói, outro destrói, e o dado volta do backup.",
    extraTopicIds: [
      "lx-ansible",
      "lx-maquinas-virtuais-e-cloud-init",
      "lx-metricas-e-alertas",
      "lx-backup-e-restauracao",
      "lx-portfolio-e-entrevista",
    ],
    components: [
      "Quatro máquinas virtuais locais ou pequenas na nuvem: balanceador, duas de aplicação e uma de banco e monitoramento",
      "cloud-init para o primeiro boot e OpenTofu, ou as ferramentas do libvirt, para criar as máquinas",
      "Ansible com roles, coleções, inventário e Ansible Vault",
      "Podman com Quadlet para a aplicação como serviço do systemd",
      "Repositório Git com verificação automática a cada mudança",
    ],
    withoutHardware:
      "Com 16 GB de memória as quatro máquinas cabem no seu computador. Com 8 GB, reduza para três ou use a nuvem por poucas horas, sempre com alerta de gasto e com o comando de destruir testado antes.",
    architecture: [
      "O código tem três camadas separadas: criar máquinas, configurar o sistema e publicar a aplicação. Cada uma roda sozinha e pode ser repetida sem mudar nada.",
      "Uma role de base cuida de contas, SSH, firewall, atualização e coleta de métricas em todas as máquinas; as outras só acrescentam o que é próprio da função.",
      "As duas aplicações são atualizadas uma por vez, com conferência de saúde antes de voltar ao balanceador, e a troca para quando a primeira falha.",
      "Nenhum segredo aparece no repositório sem cifra, e a senha do cofre não está nele.",
      "O banco é restaurado do backup externo durante a construção; se o backup não existir, a construção avisa em vez de seguir em silêncio.",
    ],
    deliverables: [
      {
        id: "construir-e-destruir",
        text: "Gravação ou registro do ciclo completo: destruir tudo, construir de novo com um comando e abrir a aplicação com os dados antigos, com o tempo medido.",
      },
      {
        id: "segunda-execucao-sem-mudanca",
        text: "Saída da segunda execução do playbook com `changed=0` em todas as máquinas.",
      },
      {
        id: "verificacao-automatica",
        text: "Verificação que roda a cada mudança: `ansible-lint`, sintaxe e teste de pelo menos uma role numa máquina ou num contêiner limpo.",
      },
      {
        id: "atualizacao-sem-parada",
        text: "Atualização da aplicação com requisições contínuas durante a troca e o total de erros, mais o ensaio de uma versão ruim que é barrada na primeira máquina.",
      },
      {
        id: "decisoes-registradas",
        text: "Três registros curtos de decisão, com o que foi escolhido, a alternativa e o que faria você mudar de ideia.",
      },
      {
        id: "apresentacao-de-cinco-minutos",
        text: "README com diagrama, como rodar, limitações conhecidas e um roteiro de cinco minutos para apresentar o projeto a quem não viu nada.",
      },
    ],
    proves:
      "Que você trata servidor como algo que se refaz: sabe automatizar, testar, atualizar sem parar e explicar as próprias escolhas.",
    stretchGoals: [
      "Trocar a família da distribuição de uma das máquinas sem criar uma role nova.",
      "Montar uma réplica do banco e ensaiar a troca de principal, com o tempo de parada medido.",
      "Detectar diferença entre o código e o que está nas máquinas uma vez por dia e avisar.",
    ],
    safety:
      "Comando que destrói o parque destrói o que estiver no inventário errado. Separe os inventários por ambiente, exija confirmação com o nome do ambiente e, na nuvem, use uma conta só de estudo com alerta de gasto.",
  }),
];
