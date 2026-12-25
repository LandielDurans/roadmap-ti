import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_09: Topic[] = [
  defineTopic("lx-conteineres-com-podman", {
    summary:
      "O contêiner do ponto de vista de quem cuida do servidor: rodar sem root, publicar porta, guardar dado, ler log e entregar tudo ao systemd para voltar sozinho depois do reinício.",
    why: "Rodar um contêiner na mão é fácil. O problema aparece na segunda-feira: a máquina reiniciou e ele não subiu, o volume nasceu com dono estranho, o disco encheu de imagem velha e ninguém sabe qual versão estava no ar. Aqui o contêiner é tratado como qualquer outro serviço do servidor, com conta própria, unidade, log e limpeza.",
    subtopics: [
      {
        id: "lx-conteineres-com-podman--imagem-e-conteiner",
        text: "Imagem é um pacote de camadas só de leitura com metadados; contêiner é um processo rodando sobre ela. `podman pull`, `podman run`, `podman ps -a` e `podman inspect`, e por que apagar o contêiner leva junto o que foi gravado dentro dele",
      },
      {
        id: "lx-conteineres-com-podman--registro-tag-e-digest",
        text: "De onde a imagem vem: nome completo com registro (`docker.io/library/nginx`), tag que pode mudar de conteúdo e digest `sha256:` que não muda. Login no registro e o que conferir antes de confiar numa imagem de terceiros",
      },
      {
        id: "lx-conteineres-com-podman--sem-root-e-mapa-de-uid",
        text: "Rodar sem root: as faixas de `/etc/subuid` e `/etc/subgid`, o root de dentro que é a sua conta do lado de fora, `podman unshare` para ver os arquivos como o contêiner os vê e a recusa de porta abaixo de 1024",
      },
      {
        id: "lx-conteineres-com-podman--portas-e-redes",
        text: "Publicar porta: `-p 127.0.0.1:8080:80` atende só a máquina, `-p 8080:80` atende todo mundo. Rede criada com `podman network create`, em que um contêiner acha o outro pelo nome, e `ss -ltnp` para ver quem escuta de fato",
      },
      {
        id: "lx-conteineres-com-podman--volumes-e-selinux",
        text: "Dado fora do contêiner: volume nomeado ou pasta do servidor, dono do arquivo depois do mapa de UID e os sufixos `:z` e `:Z`, que trocam o rótulo do SELinux. Por que nunca usar `:Z` em pasta do sistema nem na sua pasta pessoal inteira",
      },
      {
        id: "lx-conteineres-com-podman--containerfile",
        text: "Escrever um `Containerfile`: base pequena e fixada, ordem das instruções que aproveita o cache de camadas, `USER` sem privilégio, processo que recebe o sinal de parada e construção em dois estágios com `podman build`",
      },
      {
        id: "lx-conteineres-com-podman--quadlet",
        text: "Quadlet: um arquivo `.container` em `~/.config/containers/systemd/`, do qual um gerador cria o serviço. `systemctl --user daemon-reload`, `WantedBy=default.target` no `[Install]` em vez de `enable`, e `loginctl enable-linger` para subir sem ninguém logado",
      },
      {
        id: "lx-conteineres-com-podman--log-saude-e-parada",
        text: "Operar no dia a dia: `podman logs`, journal da unidade, `podman stats`, verificação de saúde e parada com SIGTERM, seguida de SIGKILL depois de dez segundos por padrão. `podman exec` serve para diagnosticar, nunca para consertar",
      },
      {
        id: "lx-conteineres-com-podman--atualizar-e-limpar",
        text: "Trocar de versão e limpar: `podman auto-update` para a imagem marcada, que volta à anterior se o serviço não reiniciar, `podman system df` para ver o gasto e `podman system prune`, que preserva os volumes a não ser que você peça `--volumes`",
      },
      {
        id: "lx-conteineres-com-podman--docker-lado-a-lado",
        text: "Podman e Docker lado a lado: mesmas imagens e quase os mesmos comandos, mas o Docker costuma rodar por um serviço central com poder de root, e entrar no grupo `docker` equivale a ganhar root. O que muda ao migrar um servidor de um para o outro",
      },
    ],
    tools: [
      "Podman numa máquina virtual com Rocky Linux, AlmaLinux ou Fedora",
      "`systemctl --user`, `journalctl` e `loginctl`",
      "`podman unshare`, `ss` e `ls -Z` para diagnóstico",
      "Docker Engine numa segunda máquina, só para comparar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Podman: arquivos Quadlet (podman-systemd.unit)",
        url: "https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html",
        free: true,
        lang: "en",
        note: "Leia primeiro a parte de `[Install]` e a de depuração.",
      },
      {
        kind: "documentacao",
        title: "Podman: opções do comando run",
        url: "https://docs.podman.io/en/latest/markdown/podman-run.1.html",
        free: true,
        lang: "en",
        note: "Volumes, rótulo do SELinux, mapa de usuário e limites, com exemplo de cada um.",
      },
      {
        kind: "documentacao",
        title: "Podman: atualização automática",
        url: "https://docs.podman.io/en/latest/markdown/podman-auto-update.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: passos após a instalação no Linux",
        url: "https://docs.docker.com/engine/install/linux-postinstall/",
        free: true,
        lang: "en",
        note: "Traz o aviso oficial sobre o poder do grupo `docker`.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir um `podman run` comprido em arquivo Quadlet e para revisar um `Containerfile`. Ela mistura chave de versões diferentes e inventa opção com nome plausível. Passe todo arquivo pelo gerador em modo de ensaio e só confie no que ele aceitar.",
      prompt:
        "Me ajude a transformar um contêiner que rodo na mão em serviço do systemd com Quadlet, sem root.\n\nDistribuição: [nome e versão]. Versão do Podman: [saída de `podman --version`]. Comando que uso hoje:\n```bash\n[cole o podman run completo]\n```\nO serviço precisa: [subir no boot, falar com outro contêiner, guardar dado em tal pasta].\n\nTarefa:\n1. Escreva o arquivo `.container` e, se precisar, o `.volume` e o `.network`. Comente cada linha com a opção do `podman run` que ela substitui.\n2. Aponte o que muda por rodar sem root: porta, dono dos arquivos, sessão que precisa continuar depois do logout.\n3. Dê os comandos para validar antes de ligar, para iniciar e para provar que volta depois do reinício.\n4. Liste três jeitos de isso falhar e a linha do journal que eu veria em cada um.\nRegras: use só chaves que existem na documentação da minha versão e marque com [CONFERIR] as que você não tem certeza. Não proponha rodar como root para fugir do problema.",
    },
    challenge:
      "Numa máquina da família Red Hat com o SELinux ligado, crie uma conta sem `sudo` e coloque no ar, com ela, um site em contêiner e um banco que só ele enxerga, os dois como Quadlet. O conteúdo do site vem de uma pasta do servidor e o banco grava em volume. Entregue os arquivos, a saída de `ss -ltnp` provando que o banco não aparece para fora, o registro de um reinício da máquina com o site voltando sem ninguém logar, a troca de versão de uma das imagens com a volta à anterior e o espaço em disco antes e depois da limpeza. Termine explicando a quem pertencem, do lado de fora, os arquivos do banco e por que o número é aquele.",
    mastery: [
      "Explica por que um arquivo do volume aparece com um UID alto e lista a pasta como o contêiner a vê.",
      "Escreve um Quadlet que sobe no boot de uma conta comum e prova isso com um reinício.",
      "Resolve um erro de permissão em volume sem desligar o SELinux nem rodar como root.",
      "Diz, olhando `podman ps` e `ss`, o que está exposto para fora da máquina e o que não está.",
      "Troca a versão de uma imagem com caminho de volta e limpa o que sobrou sem perder dado.",
    ],
    selfCheck: [
      {
        question:
          "O contêiner sem root sobe quando você entra por SSH e some quando você sai. O que falta?",
        answer:
          "Falta manter viva a instância do systemd daquele usuário. Ela termina junto com a última sessão e leva os serviços. `loginctl enable-linger usuario` faz com que ela suba no boot e continue depois do logout. Confira também se o arquivo Quadlet tem `[Install]` com `WantedBy=default.target`: `systemctl enable` não funciona em unidade gerada.",
      },
      {
        question:
          "Você montou `/srv/site` no contêiner e ele recebe “Permission denied”, embora a pasta seja legível por todos. O que verificar primeiro?",
        answer:
          "O rótulo do SELinux. Um processo de contêiner só acessa arquivo com tipo próprio, como `container_file_t`, e a pasta do servidor tem outro. `ausearch -m avc -ts recent` confirma. A correção é montar com `:Z`, se só esse contêiner usa a pasta, ou `:z`, se vários usam. Em pasta do sistema ou na pasta pessoal inteira não se faz isso, porque os outros serviços perdem o acesso.",
      },
      {
        question: "Por que fixar a imagem por digest se a tag já diz a versão?",
        answer:
          "Porque a tag é um rótulo que o dono do repositório pode mover: `nginx:stable` de hoje não é o de um mês atrás. O digest é o resumo do conteúdo, então duas máquinas com o mesmo digest rodam a mesma imagem. O preço é que nada se atualiza sozinho, e você precisa de uma rotina que troque o digest e teste.",
      },
    ],
  }),

  defineTopic("lx-namespaces-e-cgroups", {
    summary:
      "Montar um contêiner com as próprias mãos, usando só recursos do kernel, para entender o que o Podman e o Docker fazem por você e conseguir diagnosticar quando a ferramenta não explica.",
    why: "Quando um contêiner morre sem log, some da rede ou acha que tem toda a memória da máquina, a resposta está no kernel, não na ferramenta. Quem já criou um namespace na mão sabe onde olhar: qual processo, qual visão, qual limite. O mesmo conhecimento serve para o systemd, que usa as mesmas peças para isolar serviços comuns.",
    subtopics: [
      {
        id: "lx-namespaces-e-cgroups--processo-visto-de-fora",
        text: "O contêiner visto de fora: achar o PID dele no servidor, comparar os links de `/proc/PID/ns` com os do seu shell e listar tudo com `lsns`. Número igual quer dizer a mesma visão; número diferente, visão separada",
      },
      {
        id: "lx-namespaces-e-cgroups--unshare-um-por-vez",
        text: "Um namespace por vez com `unshare`: nome da máquina, processos (que pedem `--fork` e um `/proc` novo), montagens, rede e IPC. O que cada um esconde e o que continua igual para todos, como o kernel e o relógio da parede",
      },
      {
        id: "lx-namespaces-e-cgroups--namespace-de-usuario",
        text: "Namespace de usuário: com `unshare --map-root-user` você é root só lá dentro. Ler `/proc/self/uid_map`, entender por que isso permite criar contêiner sem root e por que o Ubuntu restringe o recurso com o AppArmor",
      },
      {
        id: "lx-namespaces-e-cgroups--raiz-com-pivot-root",
        text: "Dar outra raiz ao processo: extrair a imagem numa pasta, montar `/proc`, trocar a raiz com `pivot_root` e desmontar a antiga. Por que `chroot` sozinho não isola e por que o `PATH` do servidor pode não servir depois da troca",
      },
      {
        id: "lx-namespaces-e-cgroups--rede-com-veth",
        text: "Rede de contêiner à mão: `ip netns add`, um par `veth` funcionando como cabo, endereço nas duas pontas, rota padrão e NAT para sair. Namespace de rede recém-criado só tem a interface `lo`, e desligada",
      },
      {
        id: "lx-namespaces-e-cgroups--camadas-com-overlayfs",
        text: "Camadas com overlayfs: `lowerdir` só de leitura, `upperdir` que recebe a escrita, cópia do arquivo para cima na primeira alteração e a marca especial que esconde o apagado. Por que remover um arquivo numa camada nova não diminui a imagem",
      },
      {
        id: "lx-namespaces-e-cgroups--limites-com-cgroups-v2",
        text: "cgroups v2: uma árvore só em `/sys/fs/cgroup`, com `memory.max`, `cpu.max` e `pids.max`, e os contadores `memory.events` e `cpu.stat`. Passar do limite de memória mata um processo; passar do de CPU só faz esperar",
      },
      {
        id: "lx-namespaces-e-cgroups--runtime-oci",
        text: "O padrão OCI: uma pasta `rootfs` e um `config.json`, que o `runc` ou o `crun` transformam em processo. O que o Podman já fez antes dessa etapa e onde entram as capabilities e o filtro seccomp",
      },
      {
        id: "lx-namespaces-e-cgroups--diagnostico-com-nsenter",
        text: "Diagnosticar por fora um contêiner sem ferramenta nenhuma dentro: `nsenter -t PID -n ss -ltnp` usa o programa do servidor com a rede do contêiner. Escolher quais visões trocar e quais manter",
      },
    ],
    tools: [
      "`unshare`, `nsenter` e `lsns`, do pacote util-linux",
      "`ip netns` e `systemd-run --user --scope`",
      "`runc` ou `crun` para o passo do padrão OCI",
      "Uma raiz pequena, como a do Alpine, exportada de uma imagem",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Linux man-pages: namespaces",
        url: "https://man7.org/linux/man-pages/man7/namespaces.7.html",
        free: true,
        lang: "en",
        note: "A tabela do começo liga cada tipo ao que ele isola e ao manual próprio.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: unshare",
        url: "https://man7.org/linux/man-pages/man1/unshare.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel Linux: Control Group v2",
        url: "https://docs.kernel.org/admin-guide/cgroup-v2.html",
        free: true,
        lang: "en",
        note: "Consulte os arquivos `memory.max`, `memory.high`, `cpu.max` e `pids.max`.",
      },
      {
        kind: "documentacao",
        title: "Kernel Linux: overlayfs",
        url: "https://docs.kernel.org/filesystems/overlayfs.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Open Container Initiative: especificações de imagem e execução",
        url: "https://opencontainers.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para prever a saída de cada comando antes de você rodar e compare com o que apareceu. A diferença é a aula. Ela confunde cgroup v1 com v2 e supõe que você é root: diga a versão, a distribuição e que vai rodar como usuário comum. Exija a página de manual de cada opção.",
      prompt:
        "Quero entender um contêiner montando um à mão, sem Podman nem Docker, numa máquina virtual de laboratório.\n\nDistribuição e kernel: [saída de `cat /etc/os-release` e `uname -r`]. Rodo como usuário comum. Pasta com a raiz extraída: [caminho].\n\nO que já fiz e a saída:\n```text\n[cole os comandos e o que apareceu]\n```\n\nTarefa:\n1. Diga em qual destas etapas eu estou: visão separada, raiz própria, camada de escrita, rede, limite de recurso.\n2. Explique a saída linha a linha e diga o que ela prova e o que ainda não prova sobre o isolamento.\n3. Proponha o próximo comando, só um, e escreva a saída que você espera antes de eu rodar.\n4. Se eu tiver um erro, dê duas causas possíveis e um teste que separa uma da outra.\nRegras: considere cgroup v2. Não me mande usar root se der para fazer com namespace de usuário. Cite a página de manual de cada opção e marque o que muda entre distribuições.",
    },
    challenge:
      "Escreva um script `minicaixa` que recebe uma pasta com uma raiz pequena e um comando, e o executa isolado, sem Podman, sem Docker e sem root: usuário, processos, montagens, nome e rede próprios, raiz trocada com `pivot_root`, camada de escrita separada com overlayfs e limite de 100 MB de memória e 50 processos dado por `systemd-run --user --scope`. Entregue o script comentado, uma tabela com cada isolamento e o comando que o prova, a demonstração de que a raiz original não mudou depois de apagar arquivos lá dentro e o registro em `memory.events` de um programa que passou do limite. Feche listando o que o Podman ainda faz e o seu script não.",
    mastery: [
      "Cria cada namespace separadamente e mostra, com um comando, o que ele esconde.",
      "Lê o mapa de UID e diz quem é, no servidor, o dono de um arquivo criado lá dentro.",
      "Distingue contêiner morto por memória de contêiner lento por limite de CPU usando os contadores do cgroup.",
      "Explica por que uma imagem não encolhe quando um arquivo grande é apagado numa camada posterior.",
      "Diagnostica a rede de um contêiner sem instalar nada dentro dele.",
    ],
    selfCheck: [
      {
        question:
          "Você roda `unshare --pid sh` com privilégio e `ps` continua mostrando todos os processos do servidor. Por quê?",
        answer:
          "Por dois motivos. O `unshare` muda o namespace dos filhos, não o do próprio processo, então é preciso `--fork` para que o shell nasça lá dentro como PID 1. E o `ps` lê `/proc`, que ainda é o do servidor: `--mount-proc` cria um namespace de montagem e monta um `/proc` novo. Com as duas opções, a lista passa a ter só o que está ali.",
      },
      {
        question:
          "O contêiner reinicia sozinho com código de saída 137 e nenhum erro no log do programa. Como confirmar a causa?",
        answer:
          "137 é 128 mais 9: o processo recebeu SIGKILL, que não dá chance de escrever log. Se foi memória, o arquivo `memory.events` do cgroup mostra `oom_kill` maior que zero e `journalctl -k` registra o processo escolhido. Se não foi, procure quem mandou o sinal, como uma parada que passou do prazo.",
      },
      {
        question: "Ser root dentro de um contêiner sem root é perigoso para o servidor?",
        answer:
          "Bem menos do que parece. O UID 0 de dentro é traduzido para a sua conta comum do lado de fora, então escapar do contêiner dá o poder dessa conta, e não o do root. Continua havendo risco: o kernel é o mesmo, e uma falha nele vale para todos. Por isso se somam capabilities reduzidas, seccomp e SELinux ou AppArmor.",
      },
    ],
  }),

  defineTopic("lx-ansible", {
    summary:
      "Descrever como um servidor deve estar e deixar o Ansible levar uma ou cinquenta máquinas até lá por SSH, com o mesmo resultado na primeira e na décima execução.",
    why: "O servidor configurado na mão funciona até precisar de um segundo igual. Aí se descobre que ninguém lembra de um ajuste feito há meses, e que as máquinas “iguais” têm diferenças que só aparecem na pane. O playbook guarda a decisão em texto, mostra o que vai mudar antes de mudar e refaz a máquina quando ela for perdida.",
    subtopics: [
      {
        id: "lx-ansible--do-laco-ao-estado",
        text: "Do laço de SSH ao estado desejado: o que se perde com um script rodado em vinte máquinas quando a sétima falha, e o que cada lado precisa ter. O Ansible fica só na sua máquina; nos servidores bastam SSH e Python para a maioria dos módulos",
      },
      {
        id: "lx-ansible--inventario-e-grupos",
        text: "Inventário: grupos por função e por ambiente, `group_vars` e `host_vars`, conferência com `ansible-inventory --graph` e `ansible all -m ping`, que testa login e Python, e não ICMP",
      },
      {
        id: "lx-ansible--modulos-e-comando-avulso",
        text: "Módulos que descrevem estado: `package`, `copy`, `file`, `user`, `service`, `lineinfile`. Experimentar um por vez com comando avulso, ler a ajuda com `ansible-doc` e reconhecer `ok`, `changed` e `failed`",
      },
      {
        id: "lx-ansible--primeiro-playbook",
        text: "Playbook: `hosts`, tarefas com nome que diz a intenção, `become` só onde precisa e recuo de YAML sem tropeço. Ler o `PLAY RECAP` e chegar à tarefa e à máquina que falharam",
      },
      {
        id: "lx-ansible--variaveis-fatos-e-condicoes",
        text: "Variáveis e fatos: o que o Ansible descobre de cada máquina, quem ganha quando o mesmo nome tem dois valores, com o `-e` da linha de comando acima de todos, e `when` para atender Debian e Red Hat no mesmo playbook",
      },
      {
        id: "lx-ansible--modelos-e-validacao",
        text: "Modelos Jinja2: gerar a configuração a partir de variáveis, com laço e valor padrão, e `validate` para testar o arquivo antes de substituir o bom, como `/usr/sbin/sshd -t -f %s` faz com o SSH",
      },
      {
        id: "lx-ansible--handlers",
        text: "Handlers: recarregar o serviço só se a configuração mudou, uma vez, depois das tarefas. O caso perigoso é a tarefa seguinte falhar: o arquivo já mudou, o aviso se perde e a segunda execução não vê diferença. `force_handlers` e `flush_handlers`",
      },
      {
        id: "lx-ansible--idempotencia-medida",
        text: "Idempotência medida: a segunda execução tem que terminar com `changed=0`. Consertar tarefa com `command` ou `shell` usando `creates` e `changed_when`, ou trocá-la por um módulo que saiba comparar",
      },
      {
        id: "lx-ansible--aplicar-com-freio",
        text: "Aplicar com freio: `--check --diff` mostra o que mudaria, mas pula o que o módulo não sabe simular; `--limit` atinge uma máquina primeiro e `serial` divide o parque em lotes, com `max_fail_percentage` para interromper cedo",
      },
    ],
    tools: [
      "Ansible instalado na sua máquina, num ambiente Python isolado ou pelo pacote da distribuição",
      "Duas ou três máquinas virtuais, uma de cada família",
      "`ansible-doc`, `ansible-inventory` e `ansible-playbook`",
      "Editor com suporte a YAML e Git desde o primeiro arquivo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Ansible: primeiros passos",
        url: "https://docs.ansible.com/projects/ansible/latest/getting_started/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ansible: handlers",
        url: "https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_handlers.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ansible: modos de verificação e de diferença",
        url: "https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html",
        free: true,
        lang: "en",
        note: "Mostra também como forçar ou impedir a simulação numa tarefa.",
      },
      {
        kind: "documentacao",
        title: "Ansible: variáveis e ordem de precedência",
        url: "https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_variables.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Rocky Linux: livro de Ansible",
        url: "https://docs.rockylinux.org/books/learning_ansible/01-basic/",
        free: true,
        lang: "en",
        note: "Curso progressivo com exercícios, bom para o primeiro contato.",
      },
    ],
    ai: {
      strategy:
        "A IA escreve playbook que roda e não é idempotente: recorre a `shell` onde havia módulo e esconde o erro com `ignore_errors`. Peça módulos pelo nome completo, rode duas vezes no laboratório e leve a segunda saída de volta para ela. Nunca cole senha, inventário real ou nome de cliente.",
      prompt:
        "Revise um playbook do Ansible que escrevi para o meu laboratório. Quero que ele seja idempotente e seguro de aplicar.\n\nMáquinas: [quantas, distribuição e versão de cada uma]. Objetivo: [o que o servidor deve fazer no fim].\n\n```yaml\n[cole o playbook, sem senha]\n```\n\nSaída da primeira e da segunda execução:\n```text\n[cole o PLAY RECAP e as tarefas marcadas como changed]\n```\n\nTarefa:\n1. Liste as tarefas que não são idempotentes e explique, em cada uma, o que o módulo não consegue comparar.\n2. Reescreva só essas tarefas, com o módulo certo ou com `creates` e `changed_when`, e diga qual dos dois é melhor no caso.\n3. Aponte onde uma falha no meio deixaria a máquina num estado estranho, como configuração trocada sem o serviço recarregado.\n4. Diga o que `--check --diff` não vai mostrar neste playbook.\nRegras: use o nome completo dos módulos. Não use `ignore_errors` nem `changed_when: false` para limpar o relatório. Se um módulo depender de coleção extra, avise.",
    },
    challenge:
      "Pegue o site com HTTPS e firewall que você montou na mão e descreva-o num playbook que serve para uma máquina da família Debian e outra da Red Hat. Use inventário com grupos, um modelo com validação antes de gravar, handler para recarregar o servidor web e nenhuma tarefa com `shell`. Entregue o repositório, a saída da primeira execução em máquina recém-instalada, a da segunda com `changed=0` e a de uma terceira, depois de você estragar três coisas na mão, mostrando que só essas três voltaram ao lugar. Inclua a saída de `--check --diff` de uma mudança e diga o que ela deixou de avisar.",
    mastery: [
      "Escreve um playbook que termina com `changed=0` na segunda execução em duas distribuições.",
      "Explica de onde veio o valor de uma variável definida em mais de um lugar.",
      "Prevê se um handler vai rodar quando uma tarefa posterior falha, e trata o caso.",
      "Aplica uma mudança primeiro numa máquina, confere e só então segue em lotes.",
    ],
    selfCheck: [
      {
        question:
          "Uma tarefa trocou o `nginx.conf` e avisou o handler. A tarefa seguinte falhou. Você corrige a segunda e roda de novo: tudo verde, e o Nginx continua com a configuração antiga. O que houve?",
        answer:
          "Na primeira vez, a falha encerrou o play naquela máquina antes dos handlers, então o recarregamento não aconteceu. Na segunda, o arquivo já estava certo, a tarefa deu `ok`, ninguém avisou e o handler não rodou. Saídas: `force_handlers: true`, um `flush_handlers` logo depois da mudança e, no fim do playbook, uma tarefa que confere o serviço de verdade.",
      },
      {
        question: "`--check` não acusou problema nenhum e a execução real falhou. Isso é defeito?",
        answer:
          "Não. O modo de verificação é uma simulação. Módulo que não sabe simular é pulado, e uma tarefa que depende do resultado de outra não tem o que avaliar: o pacote que seria instalado ainda não existe, logo o serviço dele também não. Use o modo para ver a diferença em arquivos e teste o playbook inteiro numa máquina descartável.",
      },
      {
        question: "Por que `ansible all -m ping` pode falhar numa máquina que responde ao `ping`?",
        answer:
          "Porque são coisas diferentes. O comando `ping` manda um pacote ICMP. O módulo `ping` entra por SSH, executa um pedacinho de Python e devolve `pong`. Ele falha com chave errada, usuário errado, porta 22 fechada ou Python ausente. Por isso é um bom primeiro teste do Ansible, e ruim para testar a rede.",
      },
    ],
  }),

  defineTopic("lx-ansible-em-equipe", {
    summary:
      "Fazer o playbook de uma pessoa virar código de um time: partes reutilizáveis, segredo cifrado, teste automático antes de encostar em servidor e mudança que passa por revisão.",
    why: "Playbook que só o autor roda, da máquina dele, com a senha num arquivo ao lado, vira o novo servidor sem documentação. Em equipe surgem outras perguntas: quem aprovou, qual versão está aplicada, o que quebra se eu mudar esta variável, quem viu a senha. As respostas vêm de estrutura e de processo, não de mais YAML.",
    subtopics: [
      {
        id: "lx-ansible-em-equipe--roles",
        text: "Role como peça com contrato: `tasks`, `handlers`, `templates`, `defaults` para o que se pode mudar e `vars` para o que não se deve. Validar a entrada com `argument_specs` e saber quando não criar uma role",
      },
      {
        id: "lx-ansible-em-equipe--colecoes-e-versoes",
        text: "Coleções: chamar o módulo pelo nome completo, como `ansible.posix.firewalld`, declarar dependências com versão em `requirements.yml` e instalar com `ansible-galaxy`, para que o colega e a esteira usem o mesmo que você",
      },
      {
        id: "lx-ansible-em-equipe--segredos-com-vault",
        text: "Segredos com Ansible Vault: arquivo `vault` cifrado ao lado de um `vars` legível, prefixo `vault_` nos nomes, senha do cofre fora do repositório e `no_log` na tarefa. O que o Vault não protege: o valor já gravado no servidor",
      },
      {
        id: "lx-ansible-em-equipe--lint-e-perfis",
        text: "Revisão automática com `ansible-lint`: perfis que vão de `min` a `production`, começar no baixo e subir, entender a regra antes de silenciá-la e rodar antes do commit",
      },
      {
        id: "lx-ansible-em-equipe--teste-com-molecule",
        text: "Testar a role com Molecule: criar a máquina descartável, aplicar, aplicar de novo para provar a idempotência, verificar e destruir. O que um contêiner não testa bem: kernel, boot, SELinux e disco",
      },
      {
        id: "lx-ansible-em-equipe--git-e-revisao",
        text: "Git como porta de entrada: um ramo por mudança, revisão com a saída de `--check --diff` anexada, quem pode aplicar em produção e desfazer por uma nova mudança, não por ajuste direto no servidor",
      },
      {
        id: "lx-ansible-em-equipe--esteira-e-desvio",
        text: "Esteira de entrega: lint, teste, homologação e produção nessa ordem, com a chave de acesso guardada na esteira. Execução agendada em modo de verificação para descobrir servidor que saiu do combinado",
      },
      {
        id: "lx-ansible-em-equipe--inventario-dinamico",
        text: "Inventário dinâmico: um plugin pergunta ao hipervisor ou à nuvem quais máquinas existem e agrupa por etiqueta. Conferir com `ansible-inventory --graph` antes de aplicar, porque um filtro errado atinge produção",
      },
    ],
    tools: [
      "`ansible-lint` e `ansible-playbook --syntax-check`",
      "Molecule com Podman para as máquinas de teste",
      "`ansible-vault` e um cofre de senhas para a chave dele",
      "Git com revisão de mudança e uma esteira de integração contínua",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Ansible: roles",
        url: "https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_reuse_roles.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ansible: cifrar conteúdo com o Vault",
        url: "https://docs.ansible.com/projects/ansible/latest/vault_guide/vault_encrypting_content.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ansible Lint: perfis",
        url: "https://docs.ansible.com/projects/lint/profiles/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Molecule: testar uma role",
        url: "https://docs.ansible.com/projects/molecule/getting-started-roles/",
        free: true,
        lang: "en",
        note: "Exemplo completo com contêineres do Podman.",
      },
      {
        kind: "documentacao",
        title: "Ansible: dicas e boas práticas",
        url: "https://docs.ansible.com/projects/ansible/latest/tips_tricks/ansible_tips_tricks.html",
        free: true,
        lang: "en",
        note: "Traz o arranjo de `vars` e `vault` que deixa o nome da variável pesquisável.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como revisora de contrato: peça que ela leia só o `defaults` e o README da role e diga o que não dá para saber. É ótima para gerar casos de teste e fraca para julgar se a mudança é segura no seu parque. Ela não vê produção: a aprovação é de uma pessoa.",
      prompt:
        "Você vai revisar uma role do Ansible como se fosse colega de equipe. Não reescreva tudo: aponte o que impede outra pessoa de usá-la com segurança.\n\nO que a role faz: [descrição]. Distribuições que ela diz atender: [lista].\n\ndefaults/main.yml:\n```yaml\n[cole]\n```\ntasks/main.yml:\n```yaml\n[cole]\n```\nTeste que já existe:\n```yaml\n[cole o verify do Molecule, ou diga que não existe]\n```\n\nTarefa:\n1. Diga o que um usuário novo entenderia errado lendo só o `defaults`.\n2. Encontre variável sem prefixo da role, valor fixo que deveria ser configurável e segredo que poderia aparecer na saída.\n3. Escreva 4 verificações para o teste que olhem o resultado no sistema (porta, arquivo, serviço), e não se a tarefa rodou.\n4. Liste o que o teste em contêiner não cobre e como eu cobriria.\nRegras: separe defeito de preferência de estilo. Se faltar informação para concluir, pergunte.",
    },
    challenge:
      "Transforme o seu playbook numa role com `defaults` documentados, validação de argumentos e um segredo no Vault. Monte uma esteira que roda o lint, o teste com Molecule em duas distribuições e o ensaio com `--check --diff` numa máquina de homologação. Depois abra três mudanças: uma correta, uma que quebra a idempotência e uma que deixaria o serviço fora do ar com configuração inválida. Entregue o repositório, o registro da esteira barrando as duas ruins e deixando passar a boa, e um README que permita a outra pessoa usar a role sem abrir o `tasks`. Diga também quem tem a senha do Vault e como ela é trocada.",
    mastery: [
      "Separa `defaults` de `vars` e justifica o que deixou aberto para quem usa a role.",
      "Escreve um teste que verifica o estado do sistema, e não que a tarefa foi executada.",
      "Guarda e troca um segredo sem deixá-lo no histórico do Git nem no log da esteira.",
      "Recusa uma mudança em revisão apontando o risco concreto na saída de `--check --diff`.",
    ],
    selfCheck: [
      {
        question:
          "A senha está cifrada com o Vault no repositório. Em que lugares ela ainda pode vazar?",
        answer:
          "Na saída da execução, se uma tarefa imprime o valor, o que `no_log` evita; no arquivo gerado no servidor, que fica em texto claro e depende da permissão; no histórico do Git, se já foi publicada antes de ser cifrada; e na senha do cofre guardada na máquina de cada um. Desde o ansible-core 2.22, valores do Vault são mascarados na saída, com limites que a documentação descreve.",
      },
      {
        question: "O Molecule passou e a role falhou no servidor. Que tipo de coisa ele não viu?",
        answer:
          "O que o contêiner de teste não tem igual: kernel próprio, módulos, boot, SELinux em modo obrigatório, discos, firewall e, às vezes, o próprio systemd. Também não viu o passado do servidor, como um pacote antigo ou um arquivo editado na mão. Para isso servem uma máquina virtual descartável e a homologação parecida com a produção.",
      },
      {
        question:
          "Alguém consertou um servidor na mão, de madrugada, e o playbook roda amanhã. O que acontece, e qual é o processo certo?",
        answer:
          "O playbook desfaz o conserto, porque leva a máquina de volta ao que está escrito. O conserto de emergência é aceitável, mas só termina quando a mudança entra no repositório. Uma execução agendada em modo de verificação ajuda: ela acusa a diferença antes de alguém apagá-la sem querer.",
      },
    ],
  }),

  defineTopic("lx-maquinas-virtuais-e-cloud-init", {
    summary:
      "Criar e descartar máquinas virtuais pelo terminal, a partir de uma imagem pronta que se configura sozinha no primeiro boot, sem clonar também a identidade da máquina original.",
    why: "Instalar um sistema clicando em telas serve para a primeira vez. Para testar de verdade é preciso uma máquina limpa em segundos, e é assim que a nuvem funciona: imagem pronta mais um arquivo de configuração. Quem entende essa dupla em casa entende a instância de qualquer provedor, e evita o defeito clássico de dez clones com a mesma chave de SSH.",
    subtopics: [
      {
        id: "lx-maquinas-virtuais-e-cloud-init--kvm-qemu-e-libvirt",
        text: "As três peças: KVM no kernel, QEMU simulando os dispositivos e libvirt guardando a definição e a rede. Conferir com `virt-host-validate` e não se perder entre `qemu:///system` e `qemu:///session`, que mostram listas diferentes",
      },
      {
        id: "lx-maquinas-virtuais-e-cloud-init--discos-e-imagem-de-base",
        text: "Disco virtual: `raw` e `qcow2`, espaço alocado conforme o uso e imagem de base com uma camada por cima, criada com `qemu-img create -f qcow2 -b base.qcow2 -F qcow2`. Por que alterar a base estraga todas as filhas",
      },
      {
        id: "lx-maquinas-virtuais-e-cloud-init--redes-virtuais",
        text: "Rede da máquina virtual: NAT padrão do libvirt, com DHCP e DNS do `dnsmasq`; bridge, para ela aparecer na sua rede; e rede isolada, para laboratório que não pode vazar. Achar o endereço com `virsh domifaddr`",
      },
      {
        id: "lx-maquinas-virtuais-e-cloud-init--criar-e-operar",
        text: "Criar e operar sem janela: `virt-install --import`, `virsh list --all`, `virsh console` para quando a rede falha, `virsh autostart`, `virsh dumpxml` e a diferença entre `shutdown`, que pede, e `destroy`, que corta a energia",
      },
      {
        id: "lx-maquinas-virtuais-e-cloud-init--user-data",
        text: "cloud-init: `user-data` que começa com `#cloud-config`, `meta-data` com o `instance-id`, conta, chave SSH, pacotes e `runcmd`. Validar com `cloud-init schema -c arquivo` antes de criar, porque a máquina sobe mesmo sem entender o arquivo",
      },
      {
        id: "lx-maquinas-virtuais-e-cloud-init--primeiro-boot-e-log",
        text: "O que roda uma vez e o que roda sempre: o `instance-id` diz ao cloud-init se este é o primeiro boot. Diagnóstico com `cloud-init status --long` e `/var/log/cloud-init-output.log`, e repetição em laboratório com `cloud-init clean`",
      },
      {
        id: "lx-maquinas-virtuais-e-cloud-init--clone-com-identidade-nova",
        text: "Modelo e clone: o que precisa nascer novo, como a chave do servidor SSH, o `/etc/machine-id`, o nome e o endereço MAC, e o defeito que aparece quando não nasce. Preparar o modelo com `cloud-init clean --machine-id --logs` ou `virt-sysprep`",
      },
      {
        id: "lx-maquinas-virtuais-e-cloud-init--convidado-e-snapshot",
        text: "Do lado de dentro: drivers `virtio`, agente convidado para desligar limpo e congelar o disco durante a cópia, `systemd-detect-virt` para saber onde se está e snapshot como volta rápida, que não substitui backup",
      },
    ],
    tools: [
      "KVM, QEMU e libvirt, com `virsh` e `virt-install`",
      "`qemu-img` para criar e inspecionar discos",
      "Imagem de nuvem oficial do Debian, do Ubuntu ou do Rocky Linux",
      "cloud-init, com a origem de dados NoCloud no laboratório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "cloud-init: rodar localmente com libvirt",
        url: "https://docs.cloud-init.io/en/latest/howto/launch_libvirt.html",
        free: true,
        lang: "en",
        note: "O caminho mais curto do arquivo à máquina funcionando.",
      },
      {
        kind: "documentacao",
        title: "cloud-init: como ele decide que é o primeiro boot",
        url: "https://docs.cloud-init.io/en/latest/explanation/first_boot.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "O Manual do(a) Administrador(a) Debian: virtualização",
        url: "https://www.debian.org/doc/manuals/debian-handbook/sect.virtualization.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "libvirt: manual do virsh",
        url: "https://libvirt.org/manpages/virsh.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "LPI: lição 102.6, Linux como convidado de virtualização",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/102/102.6/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o `user-data` a partir da lista do que a máquina precisa ter e valide com `cloud-init schema` antes de criar. O erro típico dela é chave no nível errado do YAML, que não gera mensagem na criação. Cole o log de saída do cloud-init quando algo faltar, sem as chaves privadas.",
      prompt:
        "Preciso de um arquivo user-data do cloud-init para máquinas virtuais do meu laboratório, criadas com libvirt a partir de uma imagem de nuvem oficial.\n\nDistribuição e versão da imagem: [dados]. A máquina deve nascer com: [conta, chave SSH pública, pacotes, fuso, serviço ligado, disco extra montado].\n\nTarefa:\n1. Escreva o `user-data` completo, com um comentário curto por bloco, e o `meta-data` mínimo.\n2. Diga o que roda só no primeiro boot e o que rodaria em todos.\n3. Dê o comando para validar o arquivo antes de criar a máquina e os três comandos para eu rodar lá dentro e provar que tudo foi aplicado.\n4. Mostre o que eu veria no log se o arquivo não começasse com a linha certa, e se um pacote não existisse.\n5. Liste o que preciso limpar se eu quiser transformar essa máquina em modelo para clones.\nRegras: não coloque senha em texto claro; use chave SSH. Se uma opção depender da versão do cloud-init, diga como conferir. Não invente módulo.",
    },
    challenge:
      "Escreva um script que cria uma máquina virtual pronta em um comando: disco por cima de uma imagem de base oficial, `user-data` com conta, chave e um servidor web, e espera até o site responder. Crie duas com ele e meça o tempo de cada uma. Depois faça do jeito errado: ligue duas cópias idênticas do disco de uma máquina já usada e mostre o que elas compartilham. Entregue o script, o tempo medido, a comparação das chaves do servidor SSH e do `machine-id` nos dois casos, a lista do que limpar num modelo e o log do cloud-init de uma falha que você provocou de propósito.",
    mastery: [
      "Cria e destrói uma máquina virtual pelo terminal em menos de cinco minutos, a partir de uma imagem oficial.",
      "Explica por que o `user-data` não foi aplicado, citando a linha do log que mostra.",
      "Prepara um modelo cujos clones nascem com chave de SSH, `machine-id` e nome próprios.",
      "Entra na máquina pela console quando a rede dela não funciona.",
    ],
    selfCheck: [
      {
        question:
          "Dois clones recebem o mesmo endereço por DHCP, embora tenham endereços MAC diferentes. O que pode ser?",
        answer:
          "O `/etc/machine-id` repetido. Alguns clientes DHCP, como o do systemd-networkd, se identificam ao servidor com um valor derivado desse arquivo, e não com o MAC. Para o servidor de endereços, as duas são a mesma máquina. O modelo deve ter o `machine-id` vazio, para cada clone gerar o seu no primeiro boot.",
      },
      {
        question:
          "Você corrigiu o `user-data` e reiniciou a máquina, e nada mudou. Como resolver no laboratório?",
        answer:
          "Quase tudo do cloud-init roda uma vez por instância, e reiniciar não muda o `instance-id`. No laboratório, recrie a máquina, que é o caminho mais honesto, ou rode `cloud-init clean --logs --reboot` para ele tratar o próximo boot como o primeiro. Em produção, uma máquina no ar se altera com ferramenta de configuração, não refazendo o primeiro boot.",
      },
      {
        question: "Por que não se deve ligar uma máquina direto pela imagem de base?",
        answer:
          "Porque as outras máquinas guardam só a diferença em relação a ela. Se a base muda, os blocos que as filhas supõem intactos passam a ser outros e o sistema de arquivos delas se corrompe. Deixe a base só para leitura, crie uma camada por máquina e, para atualizar, baixe uma base nova com outro nome.",
      },
    ],
  }),

  defineTopic("lx-linux-na-nuvem", {
    summary:
      "O que muda, e o que continua igual, quando o servidor Linux é uma instância alugada: disco e rede que se trocam por comando, identidade em vez de senha e tudo descrito em código.",
    why: "Uma máquina na nuvem é um Linux comum cercado de decisões que você não via antes. O site não abre e a causa está num filtro fora do sistema; o disco cresceu no painel e não no `df`; uma chave de acesso esquecida em disco vira invasão e conta alta. Aprender os conceitos, e não os botões de um provedor, permite trabalhar em qualquer um.",
    subtopics: [
      {
        id: "lx-linux-na-nuvem--instancia-por-partes",
        text: "A instância por partes: imagem, tipo de máquina, disco em bloco e rede, cada um trocável. O que o provedor garante, o que continua sendo seu (sistema, contas, dados) e como a escolha da região afeta demora, lei e custo",
      },
      {
        id: "lx-linux-na-nuvem--primeiro-acesso",
        text: "Do zero ao SSH: imagem publicada pelo próprio projeto, par de chaves, conta padrão que muda de imagem para imagem e cloud-init aplicando o resto. Conferir a impressão digital do servidor na saída da console antes de aceitar",
      },
      {
        id: "lx-linux-na-nuvem--disco-em-bloco",
        text: "Disco em bloco: anexar, formatar e montar por UUID com `nofail`. Crescer com o sistema no ar em três passos, no provedor, na partição com `growpart` e no sistema de arquivos. Snapshot, e disco local que se perde quando a máquina para",
      },
      {
        id: "lx-linux-na-nuvem--rede-virtual",
        text: "Rede virtual: sub-rede pública e privada, tabela de rotas, saída por NAT para quem não tem endereço público, endereço que pode mudar ao parar a máquina e por que o banco de dados não precisa de um",
      },
      {
        id: "lx-linux-na-nuvem--dois-filtros",
        text: "Dois filtros em série: o grupo de segurança, com estado e fora da máquina, e o firewall do sistema. Liberar por origem em vez de `0.0.0.0/0` e descobrir qual dos dois barrou com `ss`, `tcpdump` e o tipo de erro do cliente",
      },
      {
        id: "lx-linux-na-nuvem--identidade-da-maquina",
        text: "Identidade sem chave no disco: a instância assume um papel e recebe credencial temporária do serviço de metadados, em `169.254.169.254`. Permissão mínima e exigência de token nesse serviço, para uma falha do site não entregar a credencial",
      },
      {
        id: "lx-linux-na-nuvem--quando-o-ssh-nao-responde",
        text: "Quando o SSH não responde: ler a saída da console, usar a console serial, que precisa ser liberada antes e pede conta com senha, ou montar o disco em outra máquina. Acesso por agente do provedor, sem a porta 22 aberta",
      },
      {
        id: "lx-linux-na-nuvem--opentofu",
        text: "Infraestrutura como código com OpenTofu: provedor, recurso e variável, `tofu plan` lido linha a linha antes de `tofu apply`, e o estado, que guarda segredo em texto puro quando é local e precisa de trava quando é do time",
      },
      {
        id: "lx-linux-na-nuvem--conta-sem-surpresa",
        text: "Conta sem surpresa: alerta de orçamento antes da primeira máquina, etiqueta com dono e prazo, o que segue cobrando com a instância parada, como disco, snapshot e endereço reservado, e `tofu destroy` no fim do laboratório",
      },
    ],
    tools: [
      "OpenTofu, com o provedor do libvirt para treinar sem conta em nuvem",
      "Cliente de linha de comando do provedor escolhido",
      "`growpart`, `lsblk`, `resize2fs` e `xfs_growfs`",
      "`curl`, `ss` e `tcpdump` para separar problema de rede de problema do sistema",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: introdução",
        url: "https://opentofu.org/docs/intro/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: dado sensível no estado",
        url: "https://opentofu.org/docs/language/state/sensitive-data/",
        free: true,
        lang: "en",
        note: "Leia antes de guardar o estado no Git.",
      },
      {
        kind: "documentacao",
        title: "AWS: papéis para instâncias EC2",
        url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html",
        free: true,
        lang: "en",
        note: "Exemplo de um provedor; o conceito existe nos outros com outro nome.",
      },
      {
        kind: "documentacao",
        title: "Google Cloud: diagnóstico pela console serial",
        url: "https://cloud.google.com/compute/docs/troubleshooting/troubleshooting-using-serial-console",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS: aumentar o sistema de arquivos depois de crescer o disco",
        url: "https://docs.aws.amazon.com/ebs/latest/userguide/recognize-expanded-volume-linux.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que explique o plano do OpenTofu antes de você aplicar: o que será criado, trocado ou destruído. Ela costuma sugerir regra aberta para o mundo e chave fixa em arquivo, os dois erros que mais custam. Não cole identificador de conta, chave nem o arquivo de estado.",
      prompt:
        "Leia um plano do OpenTofu comigo antes de eu aplicar. É um ambiente de [laboratório ou homologação], no provedor [nome].\n\nO que eu quis mudar: [descrição em uma frase].\n\nSaída de `tofu plan`, sem identificadores nem segredos:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Separe os recursos em criar, alterar no lugar, substituir e destruir. Para cada substituição, diga qual atributo a provocou e que dado se perde.\n2. Diga se o plano faz algo além do que eu pedi.\n3. Procure exposição: porta aberta para qualquer origem, disco sem cifragem, permissão ampla demais, segredo em variável.\n4. Liste o que continua gerando cobrança se eu só desligar as máquinas.\n5. Escreva a verificação que devo fazer depois do `apply` e como voltar atrás.\nRegras: se o texto do plano não permitir concluir, diga isso. Não invente nome de recurso nem estime valores em dinheiro.",
    },
    challenge:
      "Descreva em OpenTofu um ambiente pequeno: uma rede, uma máquina com servidor web acessível de fora, uma máquina de banco sem endereço público e regras que só deixam a primeira falar com a segunda. Faça num provedor, com alerta de orçamento criado antes, ou na sua própria máquina com o provedor do libvirt. Entregue o código, o plano comentado, a prova de que o banco não responde de fora, a máquina web lendo um arquivo protegido sem nenhuma chave gravada nela (ou, no libvirt, a explicação de como seria), o disco aumentado com o site no ar e a saída do `tofu destroy` seguida da conferência de que nada sobrou.",
    mastery: [
      "Diz se uma conexão foi barrada pelo filtro do provedor ou pelo firewall do sistema, com evidência.",
      "Aumenta o disco de uma instância no ar e mostra os três passos no `lsblk` e no `df`.",
      "Substitui uma chave de acesso gravada em disco por um papel com a permissão mínima.",
      "Lê um plano e aponta a substituição que apagaria dado antes de ela acontecer.",
      "Destrói o ambiente inteiro e o refaz a partir do repositório.",
    ],
    selfCheck: [
      {
        question:
          "O disco passou de 20 para 50 GB no painel e o `df -h` continua mostrando 20. Quais passos faltam?",
        answer:
          "O provedor aumentou o dispositivo, mas a partição e o sistema de arquivos não sabem. `lsblk` mostra o disco com 50 e a partição com 20. `growpart` estende a partição, e depois vem `resize2fs` no ext4 ou `xfs_growfs` no XFS, tudo com o sistema no ar. Antes, tire um snapshot. Se houver LVM no meio, entram ainda `pvresize` e `lvextend`.",
      },
      {
        question: "Por que uma falha no site pode entregar a credencial da máquina inteira?",
        answer:
          "Porque o serviço de metadados responde a qualquer processo da instância. Se o site aceita uma URL do visitante e a busca, alguém pode pedir `169.254.169.254` e receber a credencial temporária do papel. Exigir token por sessão, como faz a segunda versão do serviço na AWS, dificulta o ataque, e a permissão mínima no papel reduz o que sobra para roubar.",
      },
      {
        question:
          "O `tofu plan` diz que vai substituir o banco porque você mudou um nome. Você aplica?",
        answer:
          "Não. Substituir é destruir e criar de novo, e o dado vai junto. Descubra qual atributo forçou a troca e se dá para mudá-lo sem recriar, ou desista do nome novo. Em recurso com dado, uma proteção contra destruição no código, como `prevent_destroy`, transforma esse erro em mensagem em vez de prejuízo. Backup restaurado continua sendo a garantia.",
      },
    ],
  }),
];
