import type { Course } from "@/domain/content";

/** Site de quem oferece o curso. Vale só para cursos: não libera o domínio nos tópicos. */
export const COURSE_DOMAINS: readonly string[] = [
  "linuxupskillchallenge.org", // Linux Upskill Challenge: curso aberto de administração de servidor.
  "netacad.com", // Cisco Networking Academy: página oficial dos cursos de Linux.
  "sadservers.com", // SadServers: servidores quebrados de verdade para consertar.
  "linuxfromscratch.org", // Linux From Scratch: livro aberto do projeto.
  "pwn.college", // Curso aberto da Arizona State University.
  "esr.rnp.br", // Escola Superior de Redes, da Rede Nacional de Ensino e Pesquisa.
];

/**
 * Cursos, formações e certificações da área, conferidos na página de quem oferece em 2026-12-25.
 * Sem preço: a página oficial é a fonte.
 */
export const COURSES: Course[] = [
  {
    id: "lx-curso-lpi-linux-essentials",
    kind: "curso",
    title: "Linux Essentials: material de aprendizagem do LPI",
    provider: "Linux Professional Institute",
    url: "https://learning.lpi.org/pt/learning-materials/010-160/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Lições curtas com exercícios guiados e exploratórios, com resposta, sobre código aberto, linha de comando, arquivos, scripts simples, redes, usuários e permissões.",
    bestFor:
      "Quem nunca usou Linux e prefere ler em português. Acompanha bem as etapas 0 a 2 deste roadmap e não exige nada antes.",
    caveat:
      "É leitura com exercício no papel: sem uma máquina virtual aberta ao lado, o conteúdo escorre. Fica no básico e não ensina a administrar serviços, discos ou segurança.",
    topicIds: [
      "lx-o-que-e-linux",
      "lx-terminal-e-shell",
      "lx-arquivos-e-links",
      "lx-usuarios-e-grupos",
      "lx-permissoes",
    ],
  },
  {
    id: "lx-curso-lpi-lpic-1",
    kind: "curso",
    title: "LPIC-1: material de aprendizagem do LPI",
    provider: "Linux Professional Institute",
    url: "https://learning.lpi.org/pt/learning-materials/101-500/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "O material oficial da certificação, organizado pelos objetivos da prova: arquitetura, instalação e pacotes, comandos GNU, dispositivos e sistemas de arquivos. A prova 102 tem página própria no mesmo portal.",
    bestFor:
      "Quem vai prestar a LPIC-1 ou quer conferir se ficou algum buraco na base. Vale a leitura depois da etapa 4, como revisão guiada.",
    caveat:
      "Segue a prova, então dá espaço a ferramentas que o dia a dia quase aposentou. A tradução para o português pode estar uma versão atrás do original em inglês: compare a data dos arquivos.",
    topicIds: [
      "lx-preparacao-lpic-1",
      "lx-fluxos-pipes-e-filtros",
      "lx-pacotes",
      "lx-sistemas-de-arquivos",
      "lx-boot-e-grub",
    ],
  },
  {
    id: "lx-curso-introduction-to-linux-lfs101",
    kind: "curso",
    title: "Introduction to Linux (LFS101)",
    provider: "Linux Foundation",
    url: "https://training.linuxfoundation.org/training/introduction-to-linux/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Dezoito capítulos sobre a filosofia do sistema, inicialização, ambiente gráfico, linha de comando, processos, arquivos, editores, texto, redes, Bash e princípios de segurança local.",
    bestFor:
      "Quem lê inglês e quer uma visão larga e organizada, do computador pessoal ao terminal, feita pela fundação que abriga o projeto do kernel.",
    caveat:
      "O acesso dura um período limitado depois da matrícula, então só comece quando tiver agenda. Passa por muita coisa sem aprofundar administração de servidor.",
    topicIds: [
      "lx-o-que-e-linux",
      "lx-instalacao-e-laboratorio",
      "lx-ajuda-e-metodo",
      "lx-editor-de-texto",
      "lx-shell-script",
    ],
  },
  {
    id: "lx-curso-rhel-technical-overview-rh024",
    kind: "curso",
    title: "Red Hat Enterprise Linux Technical Overview (RH024)",
    provider: "Red Hat",
    url: "https://www.redhat.com/en/services/training/rh024-red-hat-linux-technical-overview",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Série curta de vídeos sobre shell, kernel e espaço do usuário, hierarquia de arquivos, Vim, usuários, permissões, pacotes, rede, inicialização, contêineres e Cockpit.",
    bestFor:
      "Quem vem do Windows ou da família Debian e quer ver como as mesmas ideias aparecem na família Red Hat antes de instalar uma.",
    caveat:
      "É apresentação, não treino: não há laboratório avaliado nem profundidade para trabalhar com aquilo. Assista e repita cada demonstração na sua máquina virtual.",
    topicIds: [
      "lx-o-que-e-linux",
      "lx-arvore-de-diretorios",
      "lx-pacotes",
      "lx-servicos-com-systemd",
    ],
  },
  {
    id: "lx-curso-linux-unhatched",
    kind: "curso",
    title: "Linux Unhatched",
    provider: "Cisco Networking Academy e NDG",
    url: "https://www.netacad.com/courses/linux-unhatched",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Introdução de cerca de oito horas à linha de comando, com um terminal no próprio navegador: navegar, mexer em arquivos, permissões, processos e pacotes.",
    bestFor:
      "Quem ainda não conseguiu instalar nada e quer sentir o terminal no mesmo dia, sem risco de estragar o próprio computador.",
    caveat:
      "Pede cadastro e termina cedo: serve para decidir se você gosta, não para se formar. A lista de idiomas muda, confira na página antes de se matricular.",
    topicIds: ["lx-terminal-e-shell", "lx-arquivos-e-links", "lx-permissoes"],
  },
  {
    id: "lx-curso-overthewire-bandit",
    kind: "curso",
    title: "Bandit, wargame para iniciantes",
    provider: "OverTheWire",
    url: "https://overthewire.org/wargames/bandit/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Jogo por SSH em que cada nível esconde a senha do próximo: arquivos com nomes estranhos, permissões, `find`, `grep`, pipes, compactação, SSH, portas, `cron` e Git.",
    bestFor:
      "Quem já conhece os comandos básicos e quer aprender a ler o manual por necessidade. É a melhor forma gratuita de treinar curiosidade no terminal.",
    caveat:
      "Só em inglês e sem aula: quando travar, leia o manual antes de procurar a solução pronta. As regras do projeto proíbem publicar as senhas dos níveis.",
    topicIds: [
      "lx-ajuda-e-metodo",
      "lx-busca-e-regex",
      "lx-fluxos-pipes-e-filtros",
      "lx-permissoes-especiais-e-acl",
      "lx-ssh",
    ],
  },
  {
    id: "lx-curso-linux-luminarium",
    kind: "curso",
    title: "Linux Luminarium",
    provider: "pwn.college, Arizona State University",
    url: "https://pwn.college/linux-luminarium/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Mais de cem desafios pequenos no navegador, um conceito por vez: caminhos, documentação, curingas, pipes, variáveis, processos, usuários, permissões, `PATH` e multiplexador de terminal.",
    bestFor:
      "Quem aprende por repetição curta com correção imediata e quer fixar a base de shell antes de escrever scripts.",
    caveat:
      "Em inglês e parado na linha de comando: nada de systemd, discos, redes ou servidores. Quem já usa o terminal todo dia vai achar os primeiros módulos lentos.",
    topicIds: [
      "lx-terminal-e-shell",
      "lx-ajuda-e-metodo",
      "lx-fluxos-pipes-e-filtros",
      "lx-processos-e-sinais",
      "lx-permissoes",
    ],
  },
  {
    id: "lx-curso-missing-semester",
    kind: "curso",
    title: "The Missing Semester of Your CS Education",
    provider: "MIT CSAIL",
    url: "https://missing.csail.mit.edu/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Aulas gravadas com exercícios sobre shell, ambiente de linha de comando, depuração e medição de desempenho, Git e empacotamento de código, no nível de quem usa isso todo dia.",
    bestFor:
      "Quem programa e quer parar de brigar com o terminal. Combina com as etapas 2 e 3 e com a preparação para o trabalho com Git no Ansible.",
    caveat:
      "Fala com quem desenvolve software, não com quem administra servidor: serviços, discos e segurança do sistema quase não aparecem. As traduções são da comunidade e podem estar atrás da edição atual.",
    topicIds: [
      "lx-ambiente-do-shell",
      "lx-shell-script",
      "lx-scripts-robustos",
      "lx-ansible-em-equipe",
    ],
  },
  {
    id: "lx-curso-linux-upskill-challenge",
    kind: "curso",
    title: "Linux Upskill Challenge",
    provider: "Projeto aberto Linux Upskill Challenge",
    url: "https://linuxupskillchallenge.org/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Um mês de lições diárias num servidor remoto seu: SSH, `sudo`, pacotes, Apache, logs, firewall, `cron`, SFTP, usuários, permissões, compilação, `logrotate`, inodes e scripts.",
    bestFor:
      "Quem já passou pelas etapas 0 a 2 e quer transformar comandos soltos em rotina de administrador, com uma turma que recomeça todo mês.",
    caveat:
      "Pede um servidor exposto na internet: use uma máquina descartável, só com chave no SSH, e apague no fim. O texto usa Ubuntu, então repita na família Red Hat para não ficar com metade da visão.",
    topicIds: [
      "lx-ssh",
      "lx-pacotes",
      "lx-servidor-web-e-proxy",
      "lx-logs-e-journal",
      "lx-hora-certa-e-agendamento",
      "lx-firewall",
    ],
  },
  {
    id: "lx-curso-esr-administracao-de-sistemas-linux",
    kind: "curso",
    title: "Administração de Sistemas Linux",
    provider: "Escola Superior de Redes (RNP)",
    url: "https://esr.rnp.br/curso/administracao-de-sistemas-linux-ead-ads13/",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Curso de 40 horas com aulas online ao vivo: sistema de arquivos e ACLs, usuários e PAM, discos e LVM, processos e agendamento, logs, impressão, backup, boot e kernel, segurança e ferramentas de gestão.",
    bestFor:
      "Quem trabalha com infraestrutura, sobretudo em instituição pública ou de ensino, e rende mais com professor, turma e horário marcado em português.",
    caveat:
      "Pago e com calendário de turmas: confira datas na página. Quarenta horas dão a visão geral do ofício, sem espaço para SELinux, automação com Ansible ou nuvem em profundidade.",
    topicIds: [
      "lx-lvm",
      "lx-permissoes-especiais-e-acl",
      "lx-pam-e-contas-centralizadas",
      "lx-backup-e-restauracao",
      "lx-logs-e-journal",
      "lx-boot-e-grub",
    ],
  },
  {
    id: "lx-formacao-red-hat-system-administration",
    kind: "formacao",
    title: "Red Hat System Administration I e II (RH124 e RH134)",
    provider: "Red Hat",
    url: "https://www.redhat.com/en/services/training/rh124-red-hat-system-administration-i",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "A dupla que leva à RHCSA. O primeiro cobre linha de comando, usuários, pacotes, serviços, rede e SSH; o segundo segue com scripts, agendamento, logs, SELinux, LVM, boot, firewall, armazenamento em rede e Podman.",
    bestFor:
      "Quem trabalha numa empresa que usa Red Hat e consegue que ela pague, ou quer laboratório guiado pronto para a prova prática.",
    caveat:
      "Paga e presa a uma família de distribuições. Os mesmos objetivos podem ser treinados de graça com a documentação oficial e uma distribuição compatível; o que se compra é laboratório pronto e instrutor.",
    topicIds: [
      "lx-preparacao-rhcsa",
      "lx-selinux",
      "lx-lvm",
      "lx-recuperacao-de-desastre",
      "lx-compartilhar-arquivos",
    ],
  },
  {
    id: "lx-curso-ansible-basics-au094",
    kind: "curso",
    title: "Ansible Basics: Automation Technical Overview (AU094)",
    provider: "Red Hat",
    url: "https://www.redhat.com/en/services/training/do007-ansible-essentials-simplicity-automation-technical-overview",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Vídeos sob demanda sobre fundamentos do Ansible, variáveis, estruturas de controle, modelos, roles, coleções, controle de acesso e fluxos de automação.",
    bestFor:
      "Quem já administra uma máquina à mão, entende SSH e `sudo` e quer ver a ideia inteira do Ansible antes do primeiro playbook.",
    caveat:
      "Parte do conteúdo trata da plataforma comercial. O Ansible de linha de comando, usado neste roadmap, basta para aprender e para automatizar um parque pequeno.",
    topicIds: ["lx-ansible", "lx-ansible-em-equipe"],
  },
  {
    id: "lx-curso-sadservers",
    kind: "curso",
    title: "SadServers: servidores quebrados para consertar",
    provider: "SadServers",
    url: "https://sadservers.com/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Máquinas de verdade no navegador, cada uma com um defeito ou uma tarefa: Linux e Bash, servidor web, banco de dados, contêineres e observabilidade, com verificação automática do conserto.",
    bestFor:
      "Quem terminou a etapa 5 e quer treinar diagnóstico contra o relógio, que é o formato de muita entrevista técnica.",
    caveat:
      "Só uma parte dos cenários é aberta sem assinatura, com limite diário. Há dica e verificação, mas não aula: use para medir o que você já estudou.",
    topicIds: [
      "lx-diagnostico-de-rede",
      "lx-recuperacao-de-desastre",
      "lx-desempenho",
      "lx-portfolio-e-entrevista",
    ],
  },
  {
    id: "lx-curso-linux-from-scratch",
    kind: "curso",
    title: "Linux From Scratch",
    provider: "Projeto Linux From Scratch",
    url: "https://www.linuxfromscratch.org/lfs/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Livro aberto que guia a construção de um sistema Linux inteiro a partir do código-fonte: ferramentas, bibliotecas, programas básicos, configuração, kernel e carregador de inicialização.",
    bestFor:
      "Quem já administra bem e quer entender por que cada peça existe e de quem ela depende. É o antídoto para tratar a distribuição como caixa preta.",
    caveat:
      "Exige dias de compilação e atenção a cada linha. O resultado não é um servidor para manter em produção: não há gerenciador de pacotes nem atualização de segurança pronta.",
    topicIds: ["lx-software-de-fora", "lx-boot-e-grub", "lx-kernel-e-hardware"],
  },
  {
    id: "lx-cert-lpic-1",
    kind: "certificacao",
    title: "LPIC-1: Certified Linux Administrator",
    provider: "Linux Professional Institute",
    url: "https://www.lpi.org/our-certifications/lpic-1-overview/",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Duas provas, 101 e 102, de 60 questões em 90 minutos cada, com múltipla escolha e preenchimento de lacuna. Cobre comandos, pacotes, discos, shell, serviços essenciais, rede e segurança, sem prender em uma distribuição.",
    bestFor:
      "Quem quer uma certificação que vale para as famílias Debian e Red Hat e pode ser feita em português brasileiro, em centro de prova ou online.",
    caveat:
      "É prova de conhecimento, não de execução: decorar opção de comando ajuda a passar e não a trabalhar. Cobra impressão e ambiente gráfico, raros em servidor. Vale por cinco anos.",
    topicIds: [
      "lx-preparacao-lpic-1",
      "lx-pacotes",
      "lx-fluxos-pipes-e-filtros",
      "lx-hora-certa-e-agendamento",
    ],
  },
  {
    id: "lx-cert-rhcsa",
    kind: "certificacao",
    title: "Red Hat Certified System Administrator (RHCSA, prova EX200)",
    provider: "Red Hat",
    url: "https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Prova prática numa máquina de verdade, sem internet e sem anotações: usuários, pacotes RPM e Flatpak, scripts, boot, LVM, sistemas de arquivos, NFS, rede, `firewalld` e SELinux. Tudo precisa continuar valendo depois do reinício.",
    bestFor:
      "Quem mira empresa que usa Red Hat ou quer uma prova que mostra execução. Combina com o fim da etapa 8 deste roadmap.",
    caveat:
      "Só da família Red Hat, e os objetivos mudam com a versão do sistema: leia a lista oficial na semana da inscrição. Vale por três anos.",
    topicIds: [
      "lx-preparacao-rhcsa",
      "lx-selinux",
      "lx-lvm",
      "lx-firewall",
      "lx-compartilhar-arquivos",
      "lx-recuperacao-de-desastre",
    ],
  },
  {
    id: "lx-cert-lfcs",
    kind: "certificacao",
    title: "Linux Foundation Certified System Administrator (LFCS)",
    provider: "Linux Foundation",
    url: "https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Prova prática online de duas horas na linha de comando, dividida em implantação e operação, redes, armazenamento, comandos essenciais e usuários. Inclui simulador e uma segunda tentativa.",
    bestFor:
      "Quem quer provar execução sem se ligar a um fabricante e já resolve tarefas de rede, disco e serviço sem consultar tutorial.",
    caveat:
      "Vale por dois anos, menos que LPIC-1 e RHCSA. Antes de escolher, leia dez anúncios de vaga da sua região e conte qual das três aparece.",
    topicIds: [
      "lx-configurar-a-rede",
      "lx-lvm",
      "lx-servicos-com-systemd",
      "lx-usuarios-e-grupos",
      "lx-diagnostico-de-rede",
    ],
  },
  {
    id: "lx-cert-ex294-ansible",
    kind: "certificacao",
    title: "Red Hat Certified Advanced System Administrator in Ansible (EX294)",
    provider: "Red Hat",
    url: "https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Prova prática em que as tarefas da RHCSA são feitas por playbook: inventário, módulos, variáveis, condições, handlers, roles, coleções, modelos em Jinja2 e segredos com Ansible Vault.",
    bestFor:
      "Quem já tem a RHCSA ou domina o que ela cobra e quer a vaga em que o trabalho é automatizar muitas máquinas.",
    caveat:
      "Só faz sentido depois da administração manual. A Red Hat renomeou as certificações em 2026: esta é a prova antes chamada só de RHCE, e o título de engenheiro depende de ter também a RHCSA.",
    topicIds: ["lx-ansible", "lx-ansible-em-equipe", "lx-portfolio-e-entrevista"],
  },
];
