import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_07: Topic[] = [
  defineTopic("lx-endurecimento", {
    summary:
      "Escolher uma linha de base, medir o servidor contra ela, fechar o que sobra e manter tudo atualizado, com exceções anotadas em vez de regra esquecida.",
    why: "Servidor recém-instalado vem pensado para funcionar em qualquer lugar, e isso inclui serviços e permissões que o seu caso não usa. Cada um deles é uma porta a vigiar. O outro extremo também falha: copiar uma lista de cinquenta ajustes da internet derruba a aplicação e ninguém sabe qual linha causou. O caminho que se sustenta é medir, mudar pouco por vez e conferir de novo.",
    subtopics: [
      {
        id: "lx-endurecimento--linha-de-base",
        text: "Linha de base: usar o CIS Benchmark da sua distribuição como ponto de partida, entender a diferença entre os níveis 1 e 2 e registrar cada exceção com motivo, dono e data. Por que não aplicar tudo de uma vez num servidor que já está em uso",
      },
      {
        id: "lx-endurecimento--medir-com-ferramenta",
        text: "Medir antes e depois: `oscap xccdf eval` com o conteúdo do `scap-security-guide` no RHEL e Fedora, ou `lynis audit system` em qualquer distribuição. Ler o relatório como lista de perguntas: a nota final não prova segurança, e falha pode ser regra que não se aplica",
      },
      {
        id: "lx-endurecimento--servicos-e-portas",
        text: "Desligar o que não se usa: cruzar `ss -tulpn` com `systemctl list-unit-files --state=enabled`, usar `disable --now` e `mask`, e lembrar das unidades `.socket`, que acordam o serviço. Conferir de outra máquina com `nmap`. Em sistema antigo, `xinetd` e TCP wrappers (`/etc/hosts.allow`)",
      },
      {
        id: "lx-endurecimento--contas-e-suid",
        text: "Revisão de contas: UID 0 além do root, conta sem senha em `/etc/shadow`, prazo com `chage -l` e shell de quem não precisa entrar. Listar SUID e SGID com `find / -xdev -type f -perm /6000`, guardar a lista e comparar no mês seguinte",
      },
      {
        id: "lx-endurecimento--limites-de-login",
        text: "Limites: `maxlogins`, `nproc` e `nofile` em `/etc/security/limits.d`, vistos com `ulimit -a`, e `/etc/nologin` para barrar entrada durante manutenção. Serviço do systemd não passa por esse arquivo: lá valem `LimitNOFILE=`, `TasksMax=` e `MemoryMax=`",
      },
      {
        id: "lx-endurecimento--atualizacao-automatica",
        text: "Correção de segurança sem depender de memória: `unattended-upgrades` no Debian e Ubuntu, ensaiado com `unattended-upgrade --dry-run --debug`, e `dnf-automatic` no RHEL com `upgrade_type = security`. Decidir o que entra sozinho e o que espera o ambiente de teste",
      },
      {
        id: "lx-endurecimento--reinicio-planejado",
        text: "Atualizar no disco não troca o que já roda: kernel novo pede reinício, e biblioteca nova pede reiniciar os serviços que a usam. Descobrir com `/var/run/reboot-required` e `needrestart` (Debian) ou `needs-restarting -r` (RHEL), marcar janela e avisar com `shutdown -r`",
      },
    ],
    tools: [
      "OpenSCAP e `scap-security-guide`",
      "Lynis",
      "`ss`, `nmap` (só nas suas máquinas), `systemctl`, `find` e `chage`",
      "`unattended-upgrades` ou `dnf-automatic`",
    ],
    resources: [
      {
        kind: "norma",
        title: "CIS Benchmarks",
        url: "https://www.cisecurity.org/cis-benchmarks",
        free: true,
        lang: "en",
        note: "O PDF é gratuito para uso não comercial, com cadastro.",
      },
      {
        kind: "documentacao",
        title: "OpenSCAP: manual da ferramenta oscap",
        url: "https://static.open-scap.org/openscap-1.3/oscap_user_manual.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Lynis: documentação",
        url: "https://cisofy.com/documentation/lynis/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ubuntu Server: atualizações automáticas",
        url: "https://ubuntu.com/server/docs/how-to/software/automatic-updates/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CERT.br: documentos sobre segurança de redes e sistemas",
        url: "https://cert.br/docs/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Dê à IA o resultado da medição e peça prioridade pelo seu cenário, não uma lista genérica de ajustes. Ela tende a sugerir `sysctl` copiado de tutorial velho. Aplique um item por vez, com teste da aplicação depois, e recuse qualquer passo que ela não saiba dizer como desfazer.",
      prompt:
        "Ajude a priorizar o endurecimento de um servidor de laboratório meu. O objetivo é reduzir exposição sem quebrar o serviço.\n\nSistema: [distribuição e versão]. Função: [ex.: site com Nginx e PostgreSQL local]. Quem acessa: [quem e por onde].\nPortas abertas (`ss -tulpn`):\n```text\n[cole]\n```\nItens reprovados pelo Lynis ou OpenSCAP:\n```text\n[cole os reprovados, sem dados internos da empresa]\n```\n\nTarefa:\n1. Agrupe os itens em: fazer hoje, planejar com janela, não se aplica aqui. Justifique cada um pela função do servidor.\n2. Para os cinco primeiros, dê: comando ou arquivo, risco de quebrar algo, teste que confirma e como voltar atrás.\n3. Aponte portas ou serviços da minha lista que eu deveria explicar por escrito.\n4. Escreva um modelo de registro de exceção com motivo, dono e data de revisão.\nRegras: nada de ajuste sem explicar o ataque que ele dificulta. Se a regra depender da versão, diga onde conferir.",
    },
    challenge:
      "Pegue uma máquina recém-instalada e uma cópia dela com o site da fase anterior no ar. Rode o Lynis ou o OpenSCAP, guarde o relatório, escolha dez itens e aplique um por vez, testando o site a cada passo. Entregue os relatórios de antes e depois, uma tabela com o que mudou, o teste feito e como desfazer, pelo menos duas exceções justificadas e a varredura de portas feita da outra máquina. Inclua a prova de que a atualização automática rodou (log) e de que você sabe se há reinício pendente.",
    mastery: [
      "Justifica cada porta aberta do servidor e fecha as que não têm dono.",
      "Lê um relatório de conformidade e separa risco real de regra que não se aplica.",
      "Aplica uma mudança de segurança com teste e caminho de volta, e registra a exceção quando não aplica.",
      "Diz, com comando, se a máquina está corrigida em disco e também na memória.",
    ],
    selfCheck: [
      {
        question:
          "Você desligou o serviço com `systemctl disable --now`, e minutos depois a porta está aberta de novo. Como?",
        answer:
          "Alguém o ligou por outro caminho. O mais comum é uma unidade `.socket` ativa, que escuta a porta e inicia o serviço na primeira conexão. Também pode ser dependência de outro serviço. Veja `systemctl list-sockets`, desabilite o socket e, se nada deve iniciá-lo, use `systemctl mask`, que impede até a partida manual.",
      },
      {
        question: "A nota do Lynis subiu de 60 para 85. O servidor ficou seguro?",
        answer:
          "Ficou mais próximo da lista de verificação dele, o que é útil para comparar a mesma máquina ao longo do tempo. A nota não vê senha fraca da aplicação, dado exposto por erro de código nem backup que não restaura. Use a diferença entre dois relatórios para achar regressão, e não o número como garantia.",
      },
      {
        question:
          "Você aumentou `nofile` em `/etc/security/limits.d`, e o Nginx segue com o limite antigo. Por quê?",
        answer:
          "Esse arquivo é aplicado pelo PAM quando uma pessoa abre sessão, e serviço do systemd não passa por ali. Defina `LimitNOFILE=` num ajuste criado com `systemctl edit nginx`, reinicie e confirme o valor real em `/proc/PID/limits` do processo.",
      },
    ],
  }),

  defineTopic("lx-selinux", {
    summary:
      "Entender o que o SELinux compara, ler a negação no log e corrigir o rótulo, o booleano ou a porta, mantendo o modo que bloqueia ligado.",
    why: "A permissão comum pergunta quem é o usuário. O SELinux pergunta o que aquele programa deveria fazer. Se o servidor web for invadido, ele continua sem ler o banco nem a pasta pessoal de ninguém, mesmo rodando com permissão para isso. A maioria desiste no primeiro erro e desliga tudo, porque nunca aprendeu a ler a mensagem que diz exatamente o que falta.",
    subtopics: [
      {
        id: "lx-selinux--modos",
        text: "Os modos: `enforcing` bloqueia e registra, `permissive` só registra e `disabled` não carrega política. `getenforce`, `sestatus` e o valor permanente em `/etc/selinux/config`. `setenforce 0` serve para um teste de minutos: responde se a culpa é do SELinux, e depois volta para 1",
      },
      {
        id: "lx-selinux--ler-contextos",
        text: "O contexto `usuário:papel:tipo:nível` de arquivo (`ls -Z`), processo (`ps -eZ`) e sessão (`id -Z`). Quase tudo se decide no tipo: o processo `httpd_t` lê arquivo `httpd_sys_content_t` e não lê `user_home_t`, seja qual for a permissão comum",
      },
      {
        id: "lx-selinux--copiar-mover-e-restaurar",
        text: "De onde vem o rótulo: arquivo novo segue o diretório, `cp` cria com o rótulo do destino e `mv` leva o antigo junto. Daí o site que quebra quando a página foi movida da pasta pessoal. Ver o esperado com `matchpathcon` e corrigir com `restorecon -Rv`",
      },
      {
        id: "lx-selinux--regra-permanente-de-arquivo",
        text: 'Pasta fora do lugar padrão: registrar com `semanage fcontext -a -t httpd_sys_content_t "/srv/site(/.*)?"` e aplicar com `restorecon -Rv /srv/site`. Usar `httpd_sys_rw_content_t` só onde o serviço grava. `chcon` some na próxima restauração, então fica para teste rápido',
      },
      {
        id: "lx-selinux--booleanos",
        text: "Booleanos: chaves prontas da política para casos previstos, como `httpd_can_network_connect` no proxy reverso. Descobrir com `semanage boolean -l`, ligar com `setsebool -P` (sem `-P`, volta no reinício) e preferir o mais específico, por exemplo `httpd_can_network_connect_db`",
      },
      {
        id: "lx-selinux--portas",
        text: "Porta também tem rótulo: serviço em porta diferente falha ao iniciar com `Permission denied`, mesmo como root. Consultar com `semanage port -l`, acrescentar com `semanage port -a -t http_port_t -p tcp 3131` e alterar uma que já tem outro tipo com `-m`",
      },
      {
        id: "lx-selinux--ler-a-negacao",
        text: "A linha AVC: `ausearch -m AVC,USER_AVC -ts recent` e os campos `scontext`, `tcontext`, `tclass` e a ação negada. `sealert` e `audit2why` explicam em texto. Quando falha sem deixar registro, `semodule -DB` mostra as negações silenciadas e `semodule -B` as esconde de novo",
      },
      {
        id: "lx-selinux--politica-propria",
        text: "Última opção: módulo próprio com `audit2allow -M`, lendo o arquivo `.te` antes de instalar com `semodule -i`. Deixar só um domínio em modo permissivo com `semanage permissive -a` enquanto coleta. Regra que libera `shadow_t` ou acesso amplo é sinal de rótulo errado, e não de política faltando",
      },
    ],
    tools: [
      "Rocky Linux, AlmaLinux, Fedora ou RHEL no laboratório",
      "`semanage` (pacote `policycoreutils-python-utils`), `restorecon` e `setsebool`",
      "`ausearch`, `audit2why` e `audit2allow`",
      "`sealert` (pacote `setroubleshoot-server`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Rocky Linux: segurança com SELinux",
        url: "https://docs.rockylinux.org/10/guides/security/learning_selinux/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Red Hat: estados e modos do SELinux",
        url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/using_selinux/changing-selinux-states-and-modes",
        free: true,
        lang: "en",
        note: "O mesmo livro cobre rótulos, portas e solução de problemas, na linha do que a RHCSA cobra.",
      },
      {
        kind: "documentacao",
        title: "Red Hat: o que é SELinux",
        url: "https://www.redhat.com/pt-br/topics/linux/what-is-selinux",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual do semanage fcontext",
        url: "https://man7.org/linux/man-pages/man8/semanage-fcontext.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do audit2allow e audit2why",
        url: "https://man7.org/linux/man-pages/man1/audit2allow.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole a linha AVC inteira e peça tradução campo a campo. O vício da IA é responder `setenforce 0` ou `audit2allow -M` para tudo. Exija que ela tente nesta ordem: rótulo de arquivo, booleano, porta e só então módulo próprio, com o motivo de descartar cada um.",
      prompt:
        "Traduza esta negação do SELinux e me ajude a corrigir sem sair do modo enforcing.\n\nSistema: [distribuição e versão]. Serviço: [ex.: nginx]. O que eu esperava que funcionasse: [ação]. O que mudei antes de falhar: [ex.: movi o site para /srv/site].\n\nLinha AVC:\n```text\n[saída de ausearch -m AVC -ts recent]\n```\nContextos:\n```text\n[ls -ldZ do arquivo e do diretório]\n[ps -eZ | grep do serviço]\n```\n\nTarefa:\n1. Explique cada campo da linha: quem tentou, o quê, em quê, e a ação negada.\n2. Teste as correções nesta ordem e diga qual serve: rótulo do arquivo (semanage fcontext + restorecon), booleano, rótulo de porta, módulo próprio.\n3. Dê os comandos exatos da opção escolhida, com versão permanente, e o comando que prova o resultado.\n4. Diga se a negação está certa: o serviço deveria mesmo ter esse acesso?\nRegras: não proponha desligar o SELinux nem chcon como solução final. Se sugerir módulo, mostre o conteúdo do .te e explique cada linha allow.",
    },
    challenge:
      "Numa máquina da família RHEL em `enforcing`, publique um site em `/srv/site`, na porta 3131, com proxy para uma aplicação em `127.0.0.1:3000` e uma pasta em que a aplicação web grava arquivos. Provoque e resolva quatro negações, uma de cada tipo: rótulo após um `mv`, pasta fora do padrão, booleano e porta. Entregue, para cada uma, a linha AVC, a tradução em uma frase, o comando permanente que resolveu e a prova depois de reiniciar a máquina. No fim, mostre `getenforce` e `semanage fcontext -l -C` com as suas regras.",
    mastery: [
      "Traduz uma linha AVC em uma frase: qual programa tentou fazer o quê, em qual objeto.",
      "Escolhe entre rótulo, booleano, porta e módulo e explica por que descartou os outros.",
      "Aplica correção que sobrevive a `restorecon` e a reinício.",
      "Prova se um problema é ou não do SELinux sem deixar o modo permissivo ligado.",
    ],
    selfCheck: [
      {
        question:
          "Você resolveu com `chcon -t httpd_sys_content_t` e, semanas depois, o site voltou a dar 403. O que houve?",
        answer:
          "Alguém rodou `restorecon`, ou houve uma nova rotulagem do sistema, e o rótulo voltou para o que a política registra para aquele caminho. O `chcon` muda o arquivo, mas não a regra. A correção duradoura é `semanage fcontext -a` com o padrão do diretório, seguida de `restorecon -Rv`.",
      },
      {
        question: "Por que `setenforce 0` não conta como solução?",
        answer:
          "Porque desliga a proteção de todos os serviços para calar o problema de um. Além disso vale só até o reinício, então o defeito volta quando ninguém está olhando. Ele é um teste: se com permissivo funciona, a negação está no log e diz o que ajustar. Depois do teste, volte com `setenforce 1`.",
      },
      {
        question:
          "O `audit2allow` sugeriu permitir que `httpd_t` leia `user_home_t`. Você instala o módulo?",
        answer:
          "Não. A sugestão libera que o servidor web leia arquivos pessoais de todos os usuários, para sempre. O motivo real quase sempre é uma página que veio de uma pasta pessoal com `mv` e manteve o rótulo. Um `restorecon` no diretório do site resolve sem abrir nada.",
      },
    ],
  }),

  defineTopic("lx-apparmor-e-isolamento", {
    summary:
      "Fazer um serviço rodar com o mínimo de poder: usuário próprio, capabilities contadas, diretórios somente leitura, chamadas de sistema filtradas e perfil do AppArmor.",
    why: "Quando um serviço é invadido, o estrago vai até onde o poder dele alcança. Um programa que roda como root com o disco inteiro à vista entrega a máquina. O mesmo programa num usuário sem privilégio, com o sistema em modo leitura e sem ferramenta para ganhar poder, entrega muito menos. O systemd já traz quase tudo pronto, e a maior parte dos serviços caseiros não usa nada disso.",
    subtopics: [
      {
        id: "lx-apparmor-e-isolamento--capabilities",
        text: "O poder do root em pedaços: `CAP_NET_BIND_SERVICE` abre porta abaixo de 1024 sem dar o resto. Ver em arquivo com `getcap -r /usr 2>/dev/null` e em processo no campo `CapEff` de `/proc/PID/status`, traduzido por `capsh --decode`. `CAP_SYS_ADMIN` é tão ampla que quase equivale a root",
      },
      {
        id: "lx-apparmor-e-isolamento--usuario-do-servico",
        text: "Quem o serviço é: `User=` ou `DynamicUser=yes`, `AmbientCapabilities=` para dar só o que falta, `CapabilityBoundingSet=` como teto e `NoNewPrivileges=yes`, que impede ganhar poder por SUID. Por isso `sudo` dentro do serviço para de funcionar",
      },
      {
        id: "lx-apparmor-e-isolamento--disco-visivel",
        text: "O que ele enxerga do disco: `ProtectSystem=strict` deixa tudo somente leitura, `StateDirectory=` cria e libera a pasta de dados, `ProtectHome=yes` esconde as pastas pessoais e `PrivateTmp=yes` dá um `/tmp` só dele. Reconhecer o erro `Read-only file system` e liberar com `ReadWritePaths=`",
      },
      {
        id: "lx-apparmor-e-isolamento--chamadas-de-sistema-e-rede",
        text: "Filtro de chamadas de sistema (seccomp): `SystemCallFilter=@system-service` com `SystemCallArchitectures=native`, e `RestrictAddressFamilies=` para limitar os tipos de rede. Programa barrado morre com o sinal `SIGSYS`; ver o grupo com `systemd-analyze syscall-filter @system-service`",
      },
      {
        id: "lx-apparmor-e-isolamento--medir-exposicao",
        text: "`systemd-analyze security nome.service`: uma nota de 0 a 10 sobre as opções ligadas, e não sobre falhas do programa. Método: `systemctl edit`, uma opção por vez, reiniciar, testar as funções do serviço e anotar o que quebrou",
      },
      {
        id: "lx-apparmor-e-isolamento--ler-perfil-do-apparmor",
        text: "AppArmor (padrão no Ubuntu, Debian e openSUSE): controla por caminho de arquivo, e não por rótulo. `aa-status` mostra o que está em bloqueio ou em reclamação; no perfil, ler permissões `r`, `w`, `ix` e `Px`, rede e capability. Ajuste local vai em `/etc/apparmor.d/local/`",
      },
      {
        id: "lx-apparmor-e-isolamento--criar-perfil-do-apparmor",
        text: "Criar um perfil: `aa-genprof` enquanto você usa o programa de ponta a ponta, `aa-complain` para observar alguns dias, `aa-logprof` para revisar cada pedido e `aa-enforce` no fim. Achar a negação com `journalctl -k -g apparmor` e recarregar com `apparmor_parser -r`",
      },
    ],
    tools: [
      "`systemd-analyze security` e `systemctl edit`",
      "`getcap`, `setcap`, `capsh` e `setpriv`",
      "`apparmor-utils` (`aa-status`, `aa-genprof`, `aa-logprof`, `aa-complain`, `aa-enforce`)",
      "Um serviço seu, pequeno, que grave em disco e escute numa porta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "systemd.exec: opções de isolamento de serviço",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html",
        free: true,
        lang: "en",
        note: "As seções de sandboxing e de capabilities são a referência deste tópico.",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: endurecer unidades do systemd",
        url: "https://docs.rockylinux.org/10/guides/security/systemd_hardening/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ubuntu Server: AppArmor",
        url: "https://ubuntu.com/server/docs/how-to/security/apparmor/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual de capabilities(7)",
        url: "https://man7.org/linux/man-pages/man7/capabilities.7.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA conhece bem os nomes das opções do systemd e mal o seu programa. Use-a para propor hipóteses do que o serviço precisa, a partir do que ele abre e grava, e descubra o resto testando. Quando ela mandar afrouxar três opções de uma vez, volte e afrouxe uma.",
      prompt:
        "Quero reduzir o poder de um serviço meu, passo a passo, sem parar de funcionar.\n\nUnidade atual (`systemctl cat [nome]`):\n```ini\n[cole sem segredos]\n```\nO que o programa faz: [descreva]. Lê: [caminhos]. Grava: [caminhos]. Escuta em: [porta]. Conecta em: [endereços ou nenhum]. Executa outros programas: [quais ou nenhum].\nNota atual em `systemd-analyze security`: [número]. Versão do systemd: [saída de systemctl --version].\n\nTarefa:\n1. Monte uma sequência de 6 a 8 opções, da que menos quebra para a que mais quebra, para eu ligar uma por vez.\n2. Para cada uma: o que ela impede num serviço invadido, qual falha posso ver no journal se for demais e como afrouxar só o necessário.\n3. Escreva o arquivo final para `systemctl edit`.\n4. Liste os testes funcionais que devo rodar depois de cada passo.\nRegras: use só opções documentadas em systemd.exec e avise se alguma exigir versão mais nova. Não copie a mesma receita para qualquer programa: justifique pela descrição que dei.",
    },
    challenge:
      "Pegue um serviço seu que hoje roda como root (ou crie um que grave um arquivo e responda na porta 80). Faça-o rodar com usuário próprio, disco somente leitura fora da pasta de dados, sem ganhar privilégio e com filtro de chamadas de sistema. Entregue a unidade antes e depois, a nota de `systemd-analyze security` nos dois momentos, a lista do que quebrou em cada passo com a linha do journal, e três provas feitas de dentro do serviço: não grava em `/etc`, não lê `/home` e não escuta em porta que não foi prevista. Se usar Ubuntu ou Debian, acrescente um perfil do AppArmor em modo de bloqueio.",
    mastery: [
      "Explica qual capability um programa precisa e concede só ela.",
      "Liga opções de isolamento uma a uma e identifica no log qual delas causou a falha.",
      "Lê um perfil do AppArmor e diz o que o programa pode e não pode fazer.",
      "Descreve o que um invasor ainda conseguiria dentro do serviço depois do isolamento.",
    ],
    selfCheck: [
      {
        question:
          "Um serviço com `ProtectSystem=strict` falha ao gravar em `/var/lib/app` com `Read-only file system`. O disco está com defeito?",
        answer:
          "Não. Para aquele serviço, o systemd montou o sistema inteiro como somente leitura, e só para ele. Declare `StateDirectory=app`, que cria `/var/lib/app` com o dono certo e a libera para escrita. `ReadWritePaths=` resolve o caso de um caminho que já existe. No seu shell, a mesma pasta continua gravável.",
      },
      {
        question: "Preciso rodar um programa como root só para ele usar a porta 443?",
        answer:
          "Não. Rode com usuário comum e conceda `CAP_NET_BIND_SERVICE`, com `AmbientCapabilities=` na unidade. Ele abre a porta e segue sem o resto do poder do root. Outra saída é um proxy na frente, com a aplicação em porta alta. `setcap` no binário também funciona, mas se perde quando o pacote é atualizado.",
      },
      {
        question:
          "Qual é a diferença prática entre AppArmor e SELinux ao mover um arquivo de lugar?",
        answer:
          "O AppArmor decide pelo caminho: movido o arquivo, vale a regra do novo caminho. O SELinux decide pelo rótulo gravado no arquivo, e o `mv` leva o rótulo antigo junto, daí a necessidade de `restorecon`. Os dois restringem o programa mesmo quando a permissão comum deixaria passar.",
      },
    ],
  }),

  defineTopic("lx-pam-e-contas-centralizadas", {
    summary:
      "Entender o caminho que o login percorre no PAM, acrescentar bloqueio e segundo fator sem se trancar para fora e ligar o servidor a um diretório central de contas.",
    why: "Com três servidores, criar conta em cada um funciona. Com trinta, sempre sobra o acesso de quem saiu da empresa. Contas centrais resolvem isso, e o segundo fator reduz o valor de uma senha vazada. O mesmo caminho, mal mexido, impede todo mundo de entrar, inclusive você. Por isso a parte mais importante aqui é saber testar e manter uma saída de emergência.",
    subtopics: [
      {
        id: "lx-pam-e-contas-centralizadas--pilha-do-pam",
        text: "A pilha do PAM em `/etc/pam.d`: quatro tipos (`auth`, `account`, `password`, `session`) e os controles `required`, `requisite` e `sufficient`, lidos de cima para baixo. Trechos comuns em `common-auth` (Debian) e `system-auth` (RHEL). Testar com uma sessão de root aberta ao lado",
      },
      {
        id: "lx-pam-e-contas-centralizadas--senha-e-bloqueio",
        text: "Qualidade e bloqueio: `pam_pwquality` recusa senha fraca, e `pam_faillock` bloqueia por tempo após erros seguidos. Ligar pela ferramenta da distribuição (`authselect enable-feature with-faillock` ou `pam-auth-update`) e soltar uma conta com `faillock --user ana --reset`. O risco de alguém bloquear os outros de propósito",
      },
      {
        id: "lx-pam-e-contas-centralizadas--segundo-fator-no-ssh",
        text: "Código temporário (TOTP) no SSH: `google-authenticator` por usuário, o módulo no PAM do `sshd`, `KbdInteractiveAuthentication yes` e `AuthenticationMethods publickey,keyboard-interactive`. Conferir o que vale com `sshd -T`, guardar os códigos de emergência e manter a hora certa",
      },
      {
        id: "lx-pam-e-contas-centralizadas--nss-ldap-e-kerberos",
        text: "Quem é e se pode entrar são perguntas separadas: o NSS (`/etc/nsswitch.conf`) diz que a conta existe, e o PAM decide o acesso. LDAP guarda pessoas e grupos, Kerberos prova a identidade com tíquetes. Testar em ordem: `getent passwd ana`, `kinit ana` e `klist`",
      },
      {
        id: "lx-pam-e-contas-centralizadas--sssd-e-cache",
        text: "SSSD, a peça que junta os dois e guarda cache: `sssd.conf` com permissão 0600, `cache_credentials` para entrar com o servidor fora do ar, `sssctl config-check` e os registros em `/var/log/sssd`. Limpar com `sss_cache -E` quando um grupo mudou e o servidor não viu",
      },
      {
        id: "lx-pam-e-contas-centralizadas--entrar-num-dominio",
        text: "Entrar num domínio Active Directory ou FreeIPA: `realm discover`, `realm join` e `realm permit -g` para liberar só um grupo. Depende de DNS que encontre o domínio e de relógio certo, porque o Kerberos recusa diferença maior que cinco minutos por padrão. Criar a pasta pessoal no primeiro acesso",
      },
      {
        id: "lx-pam-e-contas-centralizadas--conta-de-emergencia",
        text: "Conta local de emergência: não depende do diretório nem do segundo fator, tem credencial longa em cofre, exceção explícita no `sshd` (`Match User`) e alerta quando é usada. Testar todo mês e trocar depois do uso. Sem ela, uma queda do domínio tranca a equipe para fora",
      },
    ],
    tools: [
      "Linux-PAM, `authselect` (RHEL) ou `pam-auth-update` (Debian)",
      "`faillock` e `libpam-google-authenticator`",
      "SSSD, `realmd`, `sssctl` e `kinit`",
      "FreeIPA ou Samba AD numa máquina virtual para fazer o papel do domínio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Rocky Linux: módulos de autenticação PAM",
        url: "https://docs.rockylinux.org/10/guides/security/pam/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do pam_faillock",
        url: "https://man7.org/linux/man-pages/man8/pam_faillock.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SSSD: introdução",
        url: "https://sssd.io/docs/introduction.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SSSD: solução de problemas",
        url: "https://sssd.io/troubleshooting/basics.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do sshd_config",
        url: "https://man.openbsd.org/sshd_config",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que simule a pilha do PAM linha a linha para um caso concreto (senha certa, senha errada, conta bloqueada) antes de você salvar. Ela erra a ordem dos módulos e mistura Debian com RHEL. Nunca aplique alteração de PAM sugerida por ela sem uma segunda sessão de root aberta.",
      prompt:
        "Revise uma mudança de autenticação antes de eu aplicar no meu laboratório. O maior risco é eu me trancar para fora.\n\nSistema: [distribuição e versão]. Objetivo: [ex.: chave SSH mais TOTP para todos, menos a conta de emergência].\nArquivos com a mudança proposta:\n```text\n[/etc/pam.d/sshd]\n[trechos relevantes de sshd_config ou sssd.conf, sem senhas]\n```\n\nTarefa:\n1. Simule a pilha, módulo por módulo, em quatro casos: credencial certa, senha errada, conta sem segundo fator cadastrado, diretório central fora do ar. Diga o resultado final de cada um.\n2. Aponte a linha que mudaria o resultado se estivesse em outra posição.\n3. Escreva o roteiro de aplicação: sessão de reserva, validação (`sshd -t`, `sshd -T`), teste em nova conexão e como desfazer.\n4. Diga como a conta de emergência entra e o que alerta quando ela é usada.\nRegras: separe o que é gerado por authselect ou pam-auth-update do que se edita à mão. Não invente módulo.",
    },
    challenge:
      "Em laboratório, exija chave mais código temporário no SSH para todos, com uma conta de emergência fora dessa regra e com alerta no log. Ligue também o bloqueio após cinco erros. Depois una a máquina a um domínio FreeIPA ou Samba AD virtual e libere só um grupo. Entregue os arquivos alterados, a saída de `sshd -T` com as linhas relevantes e uma tabela de testes: entrada correta, sem segundo fator, conta bloqueada e solta, usuário do domínio fora do grupo e entrada com o servidor do domínio desligado. Descreva como você garantiu que não ficaria trancado para fora.",
    mastery: [
      "Lê um arquivo do PAM e prevê o resultado para senha certa, errada e conta bloqueada.",
      "Implanta segundo fator com caminho de volta testado e conta de emergência.",
      "Separa falha de identidade (NSS) de falha de autenticação (PAM, Kerberos) com um comando para cada.",
      "Une um servidor a um domínio e limita quem entra por grupo.",
    ],
    selfCheck: [
      {
        question:
          "`id ana` mostra a conta do domínio, mas o login falha. Em que lado está o problema?",
        answer:
          "A identidade funciona, então o NSS e o SSSD enxergam o diretório. Falta a autenticação ou a autorização. Teste `kinit ana`: se falhar, é senha, relógio ou Kerberos. Se passar, veja a regra de acesso (`realm permit`, `AllowGroups`) e o log do `sshd`, que mostra em qual fase o PAM negou.",
      },
      {
        question: "Por que um bloqueio que dura para sempre depois de três erros é má ideia?",
        answer:
          "Porque qualquer pessoa que saiba os nomes de usuário consegue trancar a equipe inteira errando de propósito. Bloqueio por alguns minutos já torna a tentativa em massa inviável e se desfaz sozinho. O ganho maior vem de não aceitar senha no SSH e de exigir segundo fator.",
      },
      {
        question: "Uma pessoa foi tirada do grupo no domínio e ainda entra no servidor. Por quê?",
        answer:
          "Provavelmente o SSSD está respondendo pelo cache, que evita consultar o diretório a cada login. Rode `sss_cache -E` e tente de novo. Confira também sessão já aberta e chave pública em `authorized_keys`: a chave funciona sem consultar o domínio se a regra de acesso não checar a conta.",
      },
    ],
  }),

  defineTopic("lx-cifragem-e-assinaturas", {
    summary:
      "Cifrar disco com LUKS sem perder a chave, cifrar e assinar arquivos com GnuPG, conferir a origem do que se instala e guardar segredo de serviço fora do código.",
    why: "Notebook perdido, disco descartado e backup em nuvem vazam dado que ninguém invadiu. Cifrar resolve, desde que a chave não more ao lado do dado e que alguém saiba recuperá-la. A assinatura cuida da outra metade: saber que o arquivo veio de quem diz e não foi trocado no caminho. As duas falham mais por gestão de chave do que por matemática.",
    subtopics: [
      {
        id: "lx-cifragem-e-assinaturas--o-que-cada-cifra-protege",
        text: "Escolher a proteção pelo risco: disco cifrado protege máquina desligada, roubada ou descartada, e nada faz contra invasor com o sistema ligado e o volume aberto. Arquivo cifrado protege a cópia em outro lugar. Conexão cifrada protege o caminho",
      },
      {
        id: "lx-cifragem-e-assinaturas--criar-e-abrir-luks",
        text: "Criar um volume: `cryptsetup luksFormat` (apaga o que havia), `cryptsetup open` cria `/dev/mapper/dados`, depois `mkfs` e montagem. As linhas em `/etc/crypttab` e `/etc/fstab`. Treinar com um arquivo de imagem em vez de um disco. `open` e o antigo `luksOpen` fazem o mesmo",
      },
      {
        id: "lx-cifragem-e-assinaturas--cabecalho-e-chaves",
        text: "O cabeçalho guarda a chave do volume, protegida por cada senha: sem ele, a senha certa não abre nada. Ver com `luksDump`, ter duas senhas com `luksAddKey` e copiar com `luksHeaderBackup` para fora do disco. A cópia antiga ainda abre com a senha antiga, então também é segredo",
      },
      {
        id: "lx-cifragem-e-assinaturas--desbloqueio-no-boot",
        text: "Quem digita a senha às 3 da manhã: console remoto, chip TPM 2.0 com `systemd-cryptenroll --tpm2-device=auto`, ou Clevis com servidor Tang na rede. O que cada opção protege se levarem só o disco ou a máquina inteira. Manter sempre uma chave de recuperação (`--recovery-key`)",
      },
      {
        id: "lx-cifragem-e-assinaturas--gnupg-cifrar-e-assinar",
        text: "GnuPG no dia a dia: criar a chave com validade, cifrar com `gpg -e -r`, assinar à parte com `gpg --detach-sign` e conferir com `gpg --verify`. Cifra-se com a chave pública do outro, assina-se com a própria chave privada. O `gpg-agent` guarda a senha por um tempo",
      },
      {
        id: "lx-cifragem-e-assinaturas--confianca-e-revogacao",
        text: "Confiar na chave certa: comparar a impressão digital por outro canal, entender o aviso de chave não confiável e guardar o certificado de revogação que o GnuPG cria em `~/.gnupg/openpgp-revocs.d`. O mesmo raciocínio nos pacotes: `Signed-By` no apt, `rpm -K` e soma SHA-256 de ISO com assinatura",
      },
      {
        id: "lx-cifragem-e-assinaturas--segredo-de-servico",
        text: "Senha de serviço fora do Git, da linha de comando (`ps` mostra) e de `Environment=`, que qualquer usuário lê com `systemctl show`. Usar `LoadCredential=` ou `systemd-creds encrypt` com `LoadCredentialEncrypted=`, ler em `$CREDENTIALS_DIRECTORY` e saber trocar o segredo sem parar o serviço",
      },
    ],
    tools: [
      "`cryptsetup` e `systemd-cryptenroll`",
      "GnuPG",
      "`systemd-creds`",
      "Um arquivo de imagem criado com `truncate` para treinar LUKS sem risco",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "cryptsetup: perguntas frequentes do projeto",
        url: "https://gitlab.com/cryptsetup/cryptsetup/-/wikis/FrequentlyAskedQuestions",
        free: true,
        lang: "en",
        note: "Leia as partes sobre cópia do cabeçalho e perda de senha.",
      },
      {
        kind: "documentacao",
        title: "Manual do GnuPG",
        url: "https://www.gnupg.org/documentation/manuals/gnupg/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "systemd: credenciais de serviço",
        url: "https://systemd.io/CREDENTIALS/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd-cryptenroll",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd-cryptenroll.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o plano de chaves: quem tem, onde está a cópia e o que acontece se a pessoa sair. Nunca cole senha, chave privada, cabeçalho nem segredo, mesmo antigo. Comando de `cryptsetup` que ela sugerir roda primeiro num arquivo de imagem: `luksFormat` no disco errado não tem volta.",
      prompt:
        "Critique o meu plano de cifragem e de recuperação. Não vou colar nenhuma senha nem chave.\n\nO que quero proteger: [ex.: disco do servidor de arquivos, backup na nuvem, senha do banco]. De quem ou do quê: [roubo do equipamento, descarte, provedor, invasor com acesso ao sistema].\nPlano atual:\n- Disco: [LUKS? quem sabe a senha? como abre no boot?]\n- Cópia do cabeçalho: [onde está]\n- Backup: [cifrado com quê? chave onde?]\n- Segredos de serviço: [onde ficam hoje]\n\nTarefa:\n1. Para cada ameaça que listei, diga se o plano protege, protege em parte ou não protege, e por quê.\n2. Encontre os pontos em que perder uma pessoa, um arquivo ou uma máquina significa perder o dado para sempre.\n3. Proponha até 5 mudanças em ordem de impacto, com o teste de recuperação de cada uma.\n4. Escreva o roteiro de troca de um segredo exposto, com verificação de que o antigo parou de funcionar.\nRegras: não invente opção de cryptsetup, gpg ou systemd. Diga quando a resposta depende da distribuição ou da versão.",
    },
    challenge:
      "Crie um arquivo de 200 MB, faça dele um volume LUKS, monte, grave dados e feche. Acrescente uma segunda senha, copie o cabeçalho e simule o desastre: estrague os primeiros megabytes de uma cópia da imagem, prove que não abre e recupere com o cabeçalho salvo. Depois crie duas identidades no GnuPG, troque um arquivo cifrado e assinado entre elas, altere um byte e mostre a verificação falhando. Por fim, faça um serviço ler uma senha por credencial do systemd. Entregue os comandos, as saídas e uma página dizendo onde fica cada chave e quem a recupera.",
    mastery: [
      "Explica contra o que a cifragem de disco protege e contra o que não protege.",
      "Recupera um volume LUKS com cabeçalho danificado a partir da cópia.",
      "Verifica a assinatura de um arquivo baixado e diz o que ela prova.",
      "Entrega um segredo a um serviço sem que ele apareça em Git, processo ou unidade.",
    ],
    selfCheck: [
      {
        question:
          "O servidor tem disco cifrado e alguém entrou pela aplicação web. O que a cifragem impediu?",
        answer:
          "Nada nesse caso. Com o sistema ligado, o volume está aberto e os arquivos são entregues normalmente a quem tem permissão. O LUKS protege o disco parado: roubo, conserto, descarte. Contra o invasor dentro do sistema, o que conta é permissão, isolamento do serviço e cifrar o dado mais sensível com chave que não mora ali.",
      },
      {
        question:
          "Você trocou a senha do LUKS porque a antiga vazou. A cópia do cabeçalho feita antes ainda importa?",
        answer:
          "Importa muito. Ela contém a chave do volume protegida pela senha antiga, então quem tiver a cópia e a senha vazada abre o disco. Destrua as cópias antigas e faça uma nova. Se houve exposição séria, use `cryptsetup reencrypt`, que troca a própria chave do volume.",
      },
      {
        question:
          "O `gpg --verify` disse `Good signature`, com aviso de que a chave não é certificada. Posso confiar?",
        answer:
          "A mensagem prova que o arquivo foi assinado por aquela chave e não mudou depois. O aviso diz que o GnuPG não sabe se a chave é mesmo de quem você pensa. Compare a impressão digital com a publicada no site oficial do projeto, ou por outro canal. Se ela não bater, trate o arquivo como falso.",
      },
    ],
  }),

  defineTopic("lx-auditoria-e-integridade", {
    summary:
      "Responder com evidência quem entrou, qual comando rodou e qual arquivo mudou, e guardar essa prova onde o invasor não consiga apagar.",
    why: "Depois de um incidente, a primeira pergunta é quem fez e quando. Se a única fonte é o log da própria máquina, quem ganhou root pode ter apagado. Registro de auditoria, verificação de integridade e log enviado para fora precisam existir antes do problema. Também ajudam em casos menos dramáticos: descobrir quem mudou o arquivo que derrubou o serviço na sexta.",
    subtopics: [
      {
        id: "lx-auditoria-e-integridade--quem-entrou",
        text: "Acessos: `who` e `w` mostram agora, `last` o histórico e `lastb` as tentativas erradas. No Debian 13 esses comandos saíram: `wtmpdb last` e `lastlog2` vêm em pacotes próprios, e `lslogins --failed` cobre parte do resto. Cruzar com `journalctl -u ssh` (`-u sshd` no RHEL) e desconfiar de lacunas",
      },
      {
        id: "lx-auditoria-e-integridade--auditd-por-dentro",
        text: "O auditd registra o que o kernel viu, e não o que o programa quis contar. O campo `auid` guarda quem fez o login original, mesmo depois de `sudo`. Vem ativo no RHEL e precisa ser instalado no Debian. Estado com `auditctl -s` e regras carregadas com `auditctl -l`",
      },
      {
        id: "lx-auditoria-e-integridade--regras-pequenas",
        text: "Poucas regras, com nome: `-a always,exit -F arch=b64 -F path=/etc/sudoers -F perm=wa -F key=sudoers` em `/etc/audit/rules.d/`, carregadas com `augenrules --load`. A forma antiga com `-w` ainda aparece em tutoriais, mas foi desaconselhada pelo custo. `-e 2` tranca as regras até o reinício",
      },
      {
        id: "lx-auditoria-e-integridade--consultar-eventos",
        text: "Ler o que foi registrado: `ausearch -k sudoers -i` traduz números em nomes, e um evento junta várias linhas (SYSCALL, CWD, PATH, PROCTITLE) com o mesmo identificador. Resumos com `aureport -au` para autenticação e `aureport -x --summary` para programas",
      },
      {
        id: "lx-auditoria-e-integridade--integridade-de-arquivos",
        text: "Saber o que mudou: AIDE cria uma fotografia (`aide --init`) e compara depois (`aide --check`). Guardar a base fora da máquina e refazê-la após cada atualização conferida. Para arquivos de pacote, `rpm -Va` e `dpkg --verify` já respondem sem preparo",
      },
      {
        id: "lx-auditoria-e-integridade--fail2ban",
        text: "Fail2ban: lê o log e bloqueia por um tempo o endereço que erra demais. Ajustes em `jail.local`, `backend = systemd` onde não há arquivo de log, estado com `fail2ban-client status sshd` e soltura com `unbanip`. Reduz ruído e não substitui chave no lugar de senha",
      },
      {
        id: "lx-auditoria-e-integridade--preservar-evidencia",
        text: "Suspeita de invasão: log já copiado para outra máquina, coleta do mais volátil para o menos (conexões e processos antes do disco, na linha da RFC 3227), saída gravada fora dali com soma SHA-256 e anotação de hora e autor. O que não fazer: reiniciar, atualizar ou apagar o suspeito",
      },
    ],
    tools: [
      "`auditd`, `ausearch`, `aureport` e `augenrules`",
      "AIDE, `rpm -Va` e `debsums`",
      "Fail2ban",
      "Uma segunda máquina para receber log e guardar a base do AIDE",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual das regras de auditoria: audit.rules(7)",
        url: "https://man7.org/linux/man-pages/man7/audit.rules.7.html",
        free: true,
        lang: "en",
        note: "Traz a forma recomendada das regras e o motivo de evitar `-w`.",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: laboratório de auditoria do sistema",
        url: "https://docs.rockylinux.org/10/labs/security/lab3-auditing_the_system/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Fail2ban: manual do jail.conf",
        url: "https://manpages.debian.org/stable/fail2ban/jail.conf.5.en.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 3227: coleta e guarda de evidência",
        url: "https://datatracker.ietf.org/doc/html/rfc3227",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Notas da versão do Debian: mudança em last, lastb e lastlog",
        url: "https://www.debian.org/releases/stable/release-notes/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA é boa em transformar um evento de auditoria em frase legível. Ela é ruim em dizer que houve invasão: tende a contar uma história completa com pouca prova. Tire nomes e endereços reais antes de colar e peça sempre três colunas: fato, hipótese e o que falta verificar.",
      prompt:
        "Ajude a reconstruir o que aconteceu num servidor de laboratório a partir de registros. Não conclua invasão sem prova.\n\nPergunta que preciso responder: [ex.: quem mudou /etc/sudoers entre 14h e 15h de ontem].\nSistema e fuso horário: [dados]. Contas legítimas e função de cada uma: [lista].\n\nRegistros (nomes e IPs trocados por apelidos):\n```text\n[saída de ausearch -k CHAVE -i]\n[saída de last ou wtmpdb last no período]\n[linhas do journal do sshd no período]\n```\n\nTarefa:\n1. Monte a linha do tempo com horário, conta de origem (auid), conta efetiva (uid), comando e arquivo.\n2. Separe em três listas: o que os registros provam, o que é provável e o que não dá para afirmar.\n3. Diga quais lacunas existem e qual registro eu deveria ter tido para preenchê-las.\n4. Sugira até 3 regras de auditoria pequenas que respondam isso da próxima vez, na forma `-a always,exit`, com o custo de cada uma.\nRegras: cite a linha que sustenta cada afirmação. Não peça para eu rodar comando que altere a máquina.",
    },
    challenge:
      "Em laboratório, crie três regras de auditoria (alteração em `/etc/sudoers`, uso de um programa sensível por usuário comum e mudança em `/etc/ssh`), uma base do AIDE guardada em outra máquina e envio de log para fora. Peça a um colega, ou a um script seu com sorteio, para fazer mudanças sem avisar. Descubra o que mudou, por qual conta e a que horas, usando só os registros. Entregue as regras, a linha do tempo com a evidência de cada fato, as somas SHA-256 dos arquivos coletados e um parágrafo com o que você não conseguiu provar e o que faria diferente.",
    mastery: [
      "Identifica a pessoa por trás de um comando executado com `sudo` usando o `auid`.",
      "Escreve regra de auditoria estreita, na forma atual, e mede se ela gera ruído.",
      "Aponta quais arquivos do sistema mudaram e separa atualização legítima de alteração estranha.",
      "Coleta evidência na ordem certa, com soma e registro, sem contaminar a máquina.",
    ],
    selfCheck: [
      {
        question: "O log mostra `uid=0` alterando o arquivo. Como saber qual pessoa foi?",
        answer:
          "Olhe o `auid` do mesmo evento: ele é gravado no login e não muda com `sudo` nem `su`. Se vier 1001, foi a sessão de quem tem esse número, e `ausearch -i` já mostra o nome. O valor 4294967295, exibido como `unset`, indica processo que não nasceu de um login, como um serviço ou tarefa agendada.",
      },
      {
        question:
          "O AIDE acusou duzentos arquivos alterados em `/usr/bin` hoje de manhã. É invasão?",
        answer:
          "Primeiro cruze com o histórico de pacotes: `dnf history` ou `/var/log/dpkg.log`. Atualização automática explica a maioria dos casos. Depois confira com `rpm -Va` ou `dpkg --verify`, que comparam com o pacote. Sobra suspeito o arquivo que mudou sem pacote correspondente. Confirmado, refaça a base e guarde-a fora da máquina.",
      },
      {
        question: "Você achou um processo estranho. Por que não reiniciar a máquina logo?",
        answer:
          "Porque o reinício apaga o que só existe na memória: processos, conexões abertas, arquivos já removidos do disco e ainda em uso. Isole a rede se puder, registre processos, conexões e sessões com horário, copie para fora com soma e só então decida o resto com quem responde pelo incidente. Sem isso, você limpa a máquina e nunca sabe por onde entraram.",
      },
    ],
  }),
];
