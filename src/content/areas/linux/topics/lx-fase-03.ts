import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_03: Topic[] = [
  defineTopic("lx-processos-e-sinais", {
    summary:
      "Ver o que está rodando, quem iniciou e em que estado está; encerrar pelo sinal certo, dosar prioridade e limites e manter um trabalho vivo depois de sair do terminal.",
    why: "A máquina ficou lenta, a porta está ocupada, o programa não responde. Quem não sabe ler processos reinicia tudo ou sai mandando `kill -9`, que corta o programa no meio de uma gravação e deixa arquivo pela metade. Com a árvore de processos, o estado e o sinal certo, você encerra só o culpado e dá a ele a chance de fechar os arquivos.",
    subtopics: [
      {
        id: "lx-processos-e-sinais--programa-processo-e-arvore",
        text: "Programa é arquivo, processo é a execução dele, com PID, pai (PPID), dono e diretório atual. Ver a árvore com `ps -ef --forest` ou `pstree -p` e espiar `/proc/PID`: `cmdline`, `cwd` e `fd`",
      },
      {
        id: "lx-processos-e-sinais--achar-o-processo-certo",
        text: "Achar o processo certo: `pgrep -af nome`, `ps -o pid,ppid,user,stat,etime,cmd -p PID` e o `top` ordenado por CPU (`P`) ou memória (`M`). Por que `ps aux | grep nome` mostra também o próprio `grep`",
      },
      {
        id: "lx-processos-e-sinais--estados",
        text: "Estados na coluna STAT: `R` rodando ou na fila, `S` esperando um evento, `D` esperando o kernel (quase sempre disco ou rede), `T` parado. Um processo em `D` só trata o sinal quando a espera termina",
      },
      {
        id: "lx-processos-e-sinais--sinais",
        text: "Sinais: `kill PID` manda TERM, que o programa pode tratar; KILL (9) o kernel aplica sem avisar. INT é o `Ctrl+C` e HUP costuma recarregar configuração. Ordem segura: TERM, esperar, KILL. Código de saída 143 é TERM e 137 é KILL",
      },
      {
        id: "lx-processos-e-sinais--zumbi-e-orfao",
        text: "Zumbi (`Z`) já terminou e só falta o pai ler o código de saída: não há o que matar, corrige-se ou reinicia-se o pai. Órfão perdeu o pai, foi adotado por outro processo (em geral o PID 1) e segue rodando normalmente",
      },
      {
        id: "lx-processos-e-sinais--trabalhos-do-shell",
        text: "Trabalhos do shell: `comando &`, `Ctrl+Z` para suspender, `jobs`, `bg`, `fg %1`, `kill %1` e `wait`. O número com `%` só vale no shell que criou o trabalho",
      },
      {
        id: "lx-processos-e-sinais--sobreviver-ao-logout",
        text: "Sobreviver ao fim da sessão: o fechamento do terminal manda HUP; `nohup comando &` e `disown -h` evitam isso, e o `tmux` (`tmux new -s carga`, `Ctrl+b` e `d`, `tmux attach -t carga`) guarda a tela inteira. O que precisa rodar sempre vira serviço",
      },
      {
        id: "lx-processos-e-sinais--prioridade-e-limites",
        text: "Prioridade e limites: `nice` vai de -20 (mais CPU) a 19 (mais gentil), e usuário comum só costuma poder ceder; `renice` muda quem já roda e `chrt -p PID` mostra a política de escalonamento. `ulimit -n` limita arquivos abertos: limite `soft`, `hard` e `/etc/security/limits.conf`",
      },
    ],
    tools: [
      "`ps`, `pstree`, `pgrep`, `pkill` e `top`",
      "`kill`, `nice`, `renice` e `chrt`",
      "`tmux` para sessões que continuam depois da queda da conexão",
      "`/proc`, a visão que o kernel dá de cada processo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Referência Debian: tutoriais GNU/Linux (sinais e trabalhos)",
        url: "https://www.debian.org/doc/manuals/debian-reference/ch01.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Texto em português de Portugal.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: ps",
        url: "https://man7.org/linux/man-pages/man1/ps.1.html",
        free: true,
        lang: "en",
        note: "Vá direto à seção PROCESS STATE CODES.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: signal",
        url: "https://man7.org/linux/man-pages/man7/signal.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do tmux",
        url: "https://man.openbsd.org/tmux.1",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Operating Systems: Three Easy Pieces",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
        free: true,
        lang: "en",
        note: "Os capítulos de processos e escalonamento explicam o que o kernel faz.",
      },
    ],
    ai: {
      strategy:
        "Cole a saída do `ps` e pergunte o que confirmar, não o que matar. A IA tende a sugerir `kill -9` como primeiro passo e a tratar zumbi como problema de memória. Cobre dela o efeito de cada sinal naquele programa e confira no manual se ele trata HUP ou TERM.",
      prompt:
        "Me ajude a decidir o que fazer com um processo num servidor Linux que eu administro. Ainda não encerrei nada.\n\nSintoma e desde quando: [ex.: site lento há 20 minutos].\nFunção do servidor: [ex.: banco e aplicação].\n\nSaídas:\n```text\n[ps -eo pid,ppid,user,stat,ni,etime,%cpu,%mem,cmd --sort=-%cpu | head -20]\n[ps -ef --forest, só o trecho do suspeito]\n[systemctl status PID]\n```\n\nTarefa:\n1. Diga quem iniciou o processo suspeito (serviço, sessão, cron) e que linha prova isso.\n2. Explique o estado mostrado em STAT e se um sinal faria efeito agora.\n3. Proponha a ordem de ação, da menos destrutiva à mais destrutiva, com o risco de cada passo para os dados.\n4. Diga o que coletar ANTES de encerrar, para eu descobrir a causa depois.\nRegras: não sugira kill -9 como primeiro passo. Se faltar dado, peça o comando exato.",
    },
    challenge:
      "Crie quatro processos difíceis e resolva cada um. (1) Um que gasta CPU: `yes > /dev/null &`. (2) Um que ignora TERM: um script com `trap '' TERM` e um laço com `sleep`. (3) Um zumbi: `bash -c 'sleep 1 & exec sleep 300' &`. (4) Um trabalho longo dentro do `tmux`, que continua depois de você fechar o terminal e entrar de novo. Entregue uma tabela com PID, PPID, STAT, o comando que você usou para achar cada um, o sinal que resolveu, o código de saída quando houver e, no caso do zumbi, por que foi preciso agir no pai.",
    mastery: [
      "Diz quem iniciou um processo e desde quando, sem adivinhar pelo nome.",
      "Encerra um programa com TERM, espera e só então usa KILL, explicando o risco.",
      "Explica por que um zumbi não morre com `kill` e o que fazer com o pai.",
      "Mantém uma tarefa longa viva depois da queda da conexão e volta a ela.",
    ],
    selfCheck: [
      {
        question:
          "Você mandou `kill -9` num processo em estado `D` e ele continua lá. O que houve?",
        answer:
          "Ele está dentro de uma operação do kernel que não pode ser interrompida, em geral esperando disco ou um servidor de arquivos que não responde. O sinal fica pendente e só vale quando a espera acaba. O problema a resolver é o disco ou a montagem de rede.",
      },
      {
        question: "Por que mandar TERM antes de KILL, se KILL é mais certeiro?",
        answer:
          "TERM pode ser tratado: o programa grava o que falta, fecha conexões, apaga o arquivo de trava e sai. KILL não chega ao programa, o kernel apenas o remove. Num banco de dados isso significa recuperação na próxima partida; num script, arquivo pela metade.",
      },
      {
        question: "O script terminou com código 137. O que isso conta?",
        answer:
          "Códigos acima de 128 costumam ser 128 mais o número do sinal: 137 é o sinal 9, KILL. Alguém mandou `kill -9` ou o kernel encerrou o processo por falta de memória. Procure a mensagem de falta de memória no `journalctl -k` antes de culpar uma pessoa.",
      },
    ],
  }),

  defineTopic("lx-servicos-com-systemd", {
    summary:
      "Iniciar, parar e habilitar serviços, separar o que roda agora do que sobe no boot e achar no status e no journal o motivo de uma falha.",
    why: "O serviço funcionou o ano todo e não voltou depois do reinício: alguém deu `start` e esqueceu o `enable`. Ou ele não sobe e a pessoa reinicia dez vezes sem ler a mensagem. O systemd guarda as duas respostas. Quem sabe onde ler troca tentativa por diagnóstico e descobre o reinício quebrado antes que ele aconteça.",
    subtopics: [
      {
        id: "lx-servicos-com-systemd--unidades",
        text: "O systemd é o PID 1 e cuida de unidades: `service`, `socket`, `timer`, `mount` e `target`. Listar com `systemctl list-units --type=service` (carregadas agora) e `systemctl list-unit-files` (instaladas)",
      },
      {
        id: "lx-servicos-com-systemd--ativo-contra-habilitado",
        text: "Ativo contra habilitado: `start` vale agora, `enable` vale no próximo boot e `enable --now` faz os dois. Conferir com `is-active` e `is-enabled`. No Debian e no Ubuntu o pacote costuma já iniciar e habilitar; na família Red Hat, em geral, isso fica por sua conta",
      },
      {
        id: "lx-servicos-com-systemd--ler-o-status",
        text: "Ler `systemctl status`: linha `Loaded` (arquivo da unidade e se está habilitada), `Active` (estado e desde quando), PID principal, processos do grupo e últimas linhas do log. `systemctl --failed` lista o que caiu",
      },
      {
        id: "lx-servicos-com-systemd--causa-no-journal",
        text: 'Achar a causa: `journalctl -u nome -b -e` mostra este boot a partir do fim, `--since "10 min ago"` recorta e `-f` acompanha. Suba até o primeiro erro. `status=203/EXEC` é programa que não pôde ser executado e `217/USER`, usuário que não existe',
      },
      {
        id: "lx-servicos-com-systemd--reiniciar-ou-recarregar",
        text: "Reiniciar ou recarregar: `restart` derruba conexões, `reload` pede que o programa releia a configuração, se ele souber. Testar antes: `nginx -t`, `sshd -t`. `reload-or-restart` escolhe o que existir",
      },
      {
        id: "lx-servicos-com-systemd--dependencia-e-ordem",
        text: "Dependência e ordem são coisas separadas: `Requires=` e `Wants=` dizem o que puxar junto, `After=` diz quem vem primeiro. `systemctl list-dependencies nome`, com `--reverse` para ver quem precisa dele, e `systemd-analyze critical-chain` para o caminho do boot",
      },
      {
        id: "lx-servicos-com-systemd--mask-e-alvos",
        text: "`disable` só tira do boot: outra unidade ainda pode iniciar o serviço. `mask` aponta a unidade para `/dev/null` e proíbe tudo até o `unmask`. Alvo padrão: `systemctl get-default` e `set-default multi-user.target` num servidor sem tela",
      },
    ],
    tools: [
      "`systemctl` e `journalctl`",
      "`systemd-analyze` para o tempo e a ordem do boot",
      "Duas máquinas virtuais, uma Debian ou Ubuntu e uma Rocky, Alma ou Fedora",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: serviços Unix",
        url: "https://www.debian.org/doc/manuals/debian-handbook/unix-services.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Fedora: entender e administrar o systemd",
        url: "https://docs.fedoraproject.org/en-US/quick-docs/systemd-understanding-and-administering/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do systemctl",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemctl.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do journalctl",
        url: "https://www.freedesktop.org/software/systemd/man/latest/journalctl.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA lê bem um journal colado, desde que você mande o trecho a partir do primeiro erro e a unidade inteira (`systemctl cat nome`). Desconfie quando ela mandar editar arquivo em `/usr/lib/systemd` ou desligar uma proteção para testar. Peça sempre o comando que confirma a hipótese antes da correção.",
      prompt:
        "Um serviço não sobe no meu servidor Linux e quero achar a causa, além de fazer voltar.\n\nDistribuição: [nome e versão]. Serviço: [nome]. O que mudou antes da falha: [atualização, configuração, disco, nada que eu saiba].\n\nSaídas:\n```text\n[systemctl status nome --no-pager -l]\n[journalctl -u nome -b --no-pager, a partir do primeiro erro]\n[systemctl cat nome]\n```\n\nTarefa:\n1. Aponte a linha que é causa e as que são só consequência.\n2. Dê até 3 hipóteses em ordem de probabilidade e, para cada uma, um comando de leitura que confirma ou descarta.\n3. Só depois, proponha a correção para a hipótese principal e como desfazer.\n4. Diga como provar que o serviço sobe também depois de reiniciar a máquina.\nRegras: não sugira editar arquivos em /usr/lib/systemd. Não invente mensagem que não está na saída. Diga se algo muda entre Debian e Red Hat.",
    },
    challenge:
      "Instale um servidor web nas duas máquinas do laboratório e quebre-o de três jeitos: erro de sintaxe na configuração, outro programa ocupando a porta 80 e arquivo de configuração que não existe mais. Para cada quebra, entregue: o trecho do `systemctl status`, a primeira linha do journal que aponta a causa, a correção e o comando que provou que voltou. Feche com uma tabela dos quatro estados possíveis (ativo ou inativo, habilitado ou não), o que você espera de cada um depois de reiniciar e o resultado real que viu reiniciando a máquina.",
    mastery: [
      "Prevê, só com `is-active` e `is-enabled`, o que acontece depois do reinício.",
      "Aponta no journal a linha que é causa e ignora as que são consequência.",
      "Escolhe entre `reload` e `restart` e testa a configuração antes.",
      "Explica a diferença entre `disable` e `mask` com um caso em que `disable` não basta.",
    ],
    selfCheck: [
      {
        question:
          "`systemctl start nginx` funcionou e o site está no ar. O que falta para o plantão dormir tranquilo?",
        answer:
          "Falta saber se ele sobe sozinho. `start` não muda o boot. Rode `systemctl is-enabled nginx`; se a resposta for `disabled`, use `systemctl enable nginx`. Depois confirme com um reinício combinado, porque dependência de disco ou de rede só aparece no boot de verdade.",
      },
      {
        question: "Uma unidade tem `Requires=postgresql.service` e nada mais. Ela espera o banco?",
        answer:
          "Não necessariamente. `Requires=` só puxa o banco junto: os dois podem começar ao mesmo tempo. Para esperar, acrescente `After=postgresql.service`. E mesmo assim o programa precisa saber tentar de novo, porque iniciado nem sempre quer dizer pronto para receber conexão.",
      },
      {
        question:
          "Você deu `disable` e `stop` num serviço e, uma hora depois, ele está ativo. Por quê?",
        answer:
          "`disable` só remove o início automático no boot. Outra unidade pode ter puxado o serviço como dependência, ou um socket ou timer o ativou. Veja quem depende dele com `systemctl list-dependencies --reverse nome`. Se ele não pode rodar de jeito nenhum, use `systemctl mask --now nome`.",
      },
    ],
  }),

  defineTopic("lx-unidades-do-systemd", {
    summary:
      "Escrever a unidade que faz o seu programa subir no boot, rodar com usuário próprio, registrar no journal, voltar depois de cair e respeitar limite de memória.",
    why: "Programa importante rodando num `tmux` aberto por alguém é queda marcada: a máquina reinicia e ninguém lembra do comando. Um arquivo de poucas linhas resolve o início, o log, o reinício e os limites. Escrito sem entender, o mesmo arquivo cria um laço de reinício ou roda tudo como root.",
    subtopics: [
      {
        id: "lx-unidades-do-systemd--anatomia",
        text: "As três seções: `[Unit]` (descrição e ordem), `[Service]` (como rodar) e `[Install]` (a quem se ligar no `enable`, em geral `WantedBy=multi-user.target`). A sua unidade mora em `/etc/systemd/system`; depois de criar ou mudar o arquivo, `systemctl daemon-reload`",
      },
      {
        id: "lx-unidades-do-systemd--execstart-nao-e-shell",
        text: "`ExecStart=` não passa por um shell: `|`, `>`, `&&` e `~` não funcionam. Use caminho absoluto e `WorkingDirectory=`, e deixe a lógica num script. `systemd-analyze verify arquivo` acusa diretiva escrita errada, que o systemd apenas ignora com um aviso",
      },
      {
        id: "lx-unidades-do-systemd--tipos",
        text: "Tipos: `simple` (padrão), `exec` (só considera iniciado se o programa executou), `oneshot` para tarefa que termina, com `RemainAfterExit=yes` quando for o caso, `notify` para quem avisa que está pronto e `forking` para programa antigo que vai para segundo plano",
      },
      {
        id: "lx-unidades-do-systemd--reinicio-com-freio",
        text: "Voltar depois de cair: `Restart=on-failure` com `RestartSec=5s`. O freio fica em `[Unit]`: `StartLimitIntervalSec=` e `StartLimitBurst=`. O padrão, 5 partidas em 10 segundos, nunca estoura com essa espera; aumente o intervalo. Ao estourar, a unidade para em `failed` até o `systemctl reset-failed`",
      },
      {
        id: "lx-unidades-do-systemd--usuario-e-ambiente",
        text: "Usuário e ambiente: `User=` com conta de serviço ou `DynamicUser=yes`, `StateDirectory=` para o systemd criar a pasta em `/var/lib` com o dono certo, `Environment=` e `EnvironmentFile=`. O serviço não lê o seu `.bashrc`, e segredo em `Environment=` aparece no `systemctl show`",
      },
      {
        id: "lx-unidades-do-systemd--systemctl-edit",
        text: "Mudar unidade de pacote sem perder na atualização: `systemctl edit nome` cria o complemento em `/etc/systemd/system/nome.service.d/override.conf`. Para trocar o comando, escreva `ExecStart=` vazio antes do novo. `systemctl cat` mostra a soma e `systemctl revert` desfaz",
      },
      {
        id: "lx-unidades-do-systemd--limites-de-recursos",
        text: "Limites por serviço: `MemoryMax=300M` encerra quem passar, `CPUQuota=50%` vale meia CPU, `TasksMax=` limita processos e `LimitNOFILE=` arquivos abertos, já que o `limits.conf` não vale para serviço. Conferir com `systemctl status` e `systemd-cgtop`",
      },
      {
        id: "lx-unidades-do-systemd--ativacao-por-socket",
        text: "Ativação por socket: uma unidade `.socket` com `ListenStream=` segura a porta e só inicia o serviço quando chega a primeira conexão. É por isso que uma porta pode aparecer aberta em nome do `systemd` com o serviço parado",
      },
    ],
    tools: [
      "`systemctl edit`, `systemctl cat` e `systemd-delta`",
      "`systemd-analyze verify` para revisar antes de instalar",
      "`systemd-run` para testar opções sem criar arquivo",
      "Um programa seu, em qualquer linguagem, que fique escutando numa porta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do systemd: systemd.service",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html",
        free: true,
        lang: "en",
        note: "Tipos, reinício e, no fim da página, exemplos prontos.",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd: systemd.unit",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd: systemd.exec",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html",
        free: true,
        lang: "en",
        note: "Traz a tabela dos códigos de saída, como 203/EXEC.",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd: systemd.resource-control",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve uma unidade plausível em segundos e erra nos detalhes: diretiva na seção errada, `Restart=always` sem freio, `Type=forking` para programa que não faz isso. Peça a justificativa de cada linha, passe `systemd-analyze verify` e derrube o processo de propósito para ver se ele volta.",
      prompt:
        "Escreva e explique uma unidade do systemd para um programa meu.\n\nPrograma: [comando completo e caminho absoluto]. Ele fica em primeiro plano ou vai sozinho para segundo plano: [resposta, ou não sei]. Lê ou grava em: [pastas]. Porta: [número]. Depende de: [rede, banco, disco montado]. Memória que usa normalmente: [valor]. Distribuição: [nome e versão].\n\nTarefa:\n1. Escreva o arquivo .service completo, com usuário sem privilégio, reinício em caso de falha com freio e limite de memória.\n2. Explique cada linha em uma frase: o que faz e o que aconteceria sem ela.\n3. Diga em que seção cada diretiva precisa ficar.\n4. Faça a conta do freio: com esse RestartSec, em quanto tempo o limite de partidas é atingido?\n5. Dê os comandos para verificar, instalar, iniciar, habilitar e ver o log.\n6. Dê 3 testes de falha: matar o processo, reiniciar a máquina e estourar a memória, com o resultado esperado de cada um.\nRegras: não use diretiva que você não consiga situar no manual do systemd. Não coloque senha no arquivo. Se faltar informação sobre o programa, pergunte antes.",
    },
    challenge:
      "Transforme um programa seu (pode ser `python3 -m http.server` numa pasta própria) em serviço. Requisitos: usuário sem privilégio, `Restart=on-failure` com espera de 5 segundos e um freio que funcione com ela, `MemoryMax`, log no journal e início no boot. Depois use `systemctl edit` para mudar só a porta, sem tocar no arquivo original. Entregue o arquivo, o complemento e a prova de cinco testes: `systemd-analyze verify` limpo, volta depois de `kill -9` no PID principal, parada definitiva quando o programa falha sempre, volta depois de reiniciar a máquina e `systemctl cat` mostrando a soma dos dois arquivos.",
    mastery: [
      "Escreve uma unidade que passa no `systemd-analyze verify` e explica cada linha.",
      "Escolhe o `Type=` pelo comportamento do programa, sem copiar de outro serviço.",
      "Muda um serviço de pacote com `systemctl edit` e desfaz com `revert`.",
      "Demonstra o serviço voltando depois da queda e parando quando a falha é permanente.",
    ],
    selfCheck: [
      {
        question:
          "`ExecStart=/opt/app/coletar.sh > /var/log/coletar.log` não cria o arquivo de log. Por quê?",
        answer:
          "Porque o systemd executa o programa direto, sem shell. O `>` e o caminho viram argumentos do script. Deixe a saída ir para o journal e leia com `journalctl -u`, ou use `StandardOutput=append:/var/log/coletar.log`. Se precisar mesmo de um shell, chame `/bin/bash -c` de forma explícita.",
      },
      {
        question:
          "Você editou `/usr/lib/systemd/system/nginx.service` e funcionou. Qual é o problema?",
        answer:
          "Esse arquivo pertence ao pacote. Na próxima atualização ele é substituído e a sua mudança some sem aviso. O lugar certo é `/etc/systemd/system`, de preferência com `systemctl edit nginx`, que guarda só a diferença e continua valendo depois da atualização.",
      },
      {
        question:
          "O programa falha logo ao iniciar e a unidade parou em `failed`, mesmo com `Restart=on-failure`. É defeito?",
        answer:
          "É o freio funcionando. O systemd tentou mais vezes do que `StartLimitBurst` permite dentro do intervalo e desistiu, para não gastar CPU nem encher o log. Leia a causa no journal, corrija e rode `systemctl reset-failed nome` seguido de `start`.",
      },
    ],
  }),

  defineTopic("lx-hora-certa-e-agendamento", {
    summary:
      "Manter o relógio certo com NTP e agendar tarefas com cron, at e timers do systemd, com registro que prova que a tarefa rodou e quando.",
    why: "Relógio adiantado quebra certificado, login com segundo fator e comparação de logs entre máquinas. Tarefa agendada que falha calada é pior: o backup parou há três meses e ninguém soube. Os dois assuntos se encontram no mesmo ponto. Tarefa boa roda na hora certa, com o ambiente que precisa, e avisa quando não rodou.",
    subtopics: [
      {
        id: "lx-hora-certa-e-agendamento--dois-relogios-e-fuso",
        text: "Dois relógios: o do sistema, mantido pelo kernel, e o de hardware (RTC), que segue contando desligado e deve ficar em UTC. `timedatectl` mostra os dois, `timedatectl set-timezone America/Sao_Paulo` muda o fuso e `hwclock --show` lê o RTC",
      },
      {
        id: "lx-hora-certa-e-agendamento--ntp-com-chrony",
        text: "Hora pela rede (NTP): `chrony` ou `systemd-timesyncd`, um só por máquina. Conferir com `chronyc tracking` e `chronyc sources -v`, ou `timedatectl timesync-status`. O arquivo é `/etc/chrony/chrony.conf` no Debian e `/etc/chrony.conf` na família Red Hat. No Brasil, use os servidores do NTP.br",
      },
      {
        id: "lx-hora-certa-e-agendamento--crontab",
        text: "Os cinco campos do `crontab -e`: minuto, hora, dia do mês, mês e dia da semana. `*/15` é a cada quinze minutos. Se dia do mês e dia da semana estiverem preenchidos, basta um deles bater. `crontab -l` lista e `crontab -r` apaga tudo sem perguntar",
      },
      {
        id: "lx-hora-certa-e-agendamento--ambiente-do-cron",
        text: "Funciona na mão e falha no cron: o PATH é curto, o `.bashrc` não é lido, a pasta inicial é a do usuário e `%` vira quebra de linha se não vier como `\\%`. Use caminho absoluto, redirecione saída e erro e evite duas cópias juntas com `flock -n`",
      },
      {
        id: "lx-hora-certa-e-agendamento--cron-do-sistema",
        text: "Cron do sistema: `/etc/crontab` e `/etc/cron.d/` têm um sexto campo, o usuário; `/etc/cron.daily/` guarda scripts, e no Debian nome com ponto, como `backup.sh`, é ignorado. O `anacron` recupera o que se perdeu com a máquina desligada. O serviço é `cron` no Debian e `crond` na família Red Hat",
      },
      {
        id: "lx-hora-certa-e-agendamento--at-para-uma-vez",
        text: "Uma vez só: `at 22:30` ou `at now + 10 minutes`, com `atq` para listar e `atrm` para cancelar. `batch` espera a carga da máquina baixar. Precisa do serviço `atd`, e `at.allow` e `cron.allow` dizem quem pode agendar",
      },
      {
        id: "lx-hora-certa-e-agendamento--timers-do-systemd",
        text: "Timers: um `.timer` aciona o `.service` de mesmo nome. `OnCalendar=` agenda, `systemd-analyze calendar 'Mon..Fri 03:15'` mostra a próxima vez, `Persistent=true` recupera a execução perdida e `RandomizedDelaySec=` espalha o início. Habilite o `.timer`, não o `.service`",
      },
      {
        id: "lx-hora-certa-e-agendamento--provar-que-rodou",
        text: "Provar que rodou: `systemctl list-timers` mostra a última e a próxima vez, `journalctl -u nome` guarda saída e código de saída. `systemd-run --on-active=10m comando` cria uma tarefa única sem arquivo. Alarme bom avisa quando o sucesso de ontem não apareceu",
      },
    ],
    tools: [
      "`timedatectl`, `chronyc` e `hwclock`",
      "`crontab`, `at` e `flock`",
      "`systemd-analyze calendar` e `systemd-run`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NTP.br: guia de configuração para Linux",
        url: "https://ntp.br/guia/linux/",
        free: true,
        lang: "pt-BR",
        note: "Traz a lista de servidores brasileiros e o arquivo do chrony.",
      },
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: cron e atd",
        url: "https://www.debian.org/doc/manuals/debian-handbook/sect.task-scheduling-cron-atd.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd: systemd.timer",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do systemd: systemd.time",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.time.html",
        free: true,
        lang: "en",
        note: "A sintaxe completa do OnCalendar, com exemplos.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: crontab",
        url: "https://man7.org/linux/man-pages/man5/crontab.5.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para traduzir a agenda nos dois sentidos: da frase para o cron e do cron para a frase. Confira a próxima execução com `systemd-analyze calendar`, porque ela erra a regra do dia do mês com dia da semana e esquece o `%`. Ela ajuda mais a listar o que muda entre o seu shell e o ambiente do cron.",
      prompt:
        "Tenho uma tarefa para agendar num servidor Linux e quero escolher entre cron e timer do systemd.\n\nTarefa: [o que faz, quanto demora]. Quando: [frase em português, com fuso]. A máquina fica ligada o tempo todo: [sim ou não]. Pode rodar duas vezes ao mesmo tempo: [sim ou não]. Se falhar, quem precisa saber: [pessoa ou canal]. Distribuição: [nome].\n\nScript ou comando atual:\n```bash\n[cole aqui]\n```\n\nTarefa:\n1. Compare cron e timer para ESTE caso e recomende um, com o motivo.\n2. Escreva a configuração completa e diga onde cada arquivo fica.\n3. Liste o que no meu script depende do meu shell interativo (PATH, variáveis, pasta atual, chaves) e corrija.\n4. Evite execução sobreposta e registre início, fim e código de saída.\n5. Diga como testar agora, sem esperar o horário, e como eu descubro amanhã que ela NÃO rodou.\nRegras: escreva as 3 próximas execuções previstas, para eu conferir com systemd-analyze calendar. Não descarte a saída de erro em /dev/null.",
    },
    challenge:
      "Agende a mesma tarefa, um script que grava o espaço livre em disco num arquivo com data, de duas formas: por cron e por timer. No timer, use `Persistent=true`, desligue a máquina na hora marcada e mostre que ele rodou ao voltar. Depois quebre de propósito: use um comando fora do PATH do cron e uma data com `%`, e mostre o erro e a correção. Entregue as duas configurações, a saída de `systemctl list-timers`, o journal com o código de saída, a saída de `chronyc tracking` ou `timedatectl timesync-status` explicada linha a linha e um texto curto dizendo qual das duas você deixaria em produção.",
    mastery: [
      "Traduz uma agenda em português para cron e para `OnCalendar`, e confere a próxima execução.",
      "Lista as diferenças entre o seu shell e o ambiente do cron e escreve o script sem depender delas.",
      "Mostra quando a tarefa rodou pela última vez e com que código de saída.",
      "Diz se o relógio está sincronizado, com quem e qual é o desvio.",
    ],
    selfCheck: [
      {
        question: "O que `0 3 1 * 1` faz? Muita gente lê errado.",
        answer:
          "Roda às 3h no dia 1 de cada mês e também toda segunda-feira. Quando os dois campos de dia estão preenchidos, basta um deles bater. Para rodar só na segunda-feira que cai no dia 1, use um timer com `OnCalendar=Mon *-*-01 03:00:00`, que exige as duas condições.",
      },
      {
        question:
          "O script roda perfeito no terminal e no cron diz `command not found`. O que mudou?",
        answer:
          "O ambiente. O cron não lê seus arquivos de inicialização e usa um PATH curto, então um programa na sua pasta `~/bin` some. Use o caminho completo ou defina o PATH no topo do crontab, escrito por extenso, porque ali `$HOME` e `$PATH` não são expandidos.",
      },
      {
        question:
          "O relógio de um servidor está quatro minutos adiantado. Por que corrigir de uma vez pode ser ruim?",
        answer:
          "Um salto para trás faz o mesmo horário existir duas vezes: log fora de ordem, tarefa repetida e banco confuso. Por isso o serviço de hora prefere acelerar ou atrasar o relógio aos poucos. Com diferença grande, o salto se faz na partida ou em janela combinada, com `chronyc makestep`.",
      },
    ],
  }),

  defineTopic("lx-pacotes", {
    summary:
      "Instalar, atualizar, travar versão, desfazer e descobrir de que pacote veio um arquivo, nas famílias Debian e Red Hat, com repositórios assinados.",
    why: "Quase todo programa do servidor chega por pacote, e é por ali que chegam as correções de segurança. Repositório qualquer adicionado às pressas passa a instalar software como root na sua máquina. Atualização sem plano de volta vira madrugada perdida. Saber perguntar ao gerenciador de onde veio, o que mudou e como voltar evita as duas situações.",
    subtopics: [
      {
        id: "lx-pacotes--pacote-repositorio-e-indice",
        text: "O que há num pacote: arquivos, versão, dependências e scripts de instalação. `apt` e `dnf` resolvem dependências pelo repositório; `dpkg` e `rpm` tratam o arquivo local. `apt update` só atualiza a lista, quem atualiza programas é `apt upgrade`; o `dnf upgrade` faz os dois",
      },
      {
        id: "lx-pacotes--buscar-instalar-remover",
        text: "Buscar, instalar e remover: `apt search`, `apt show`, `apt install`, `apt remove`; `dnf search`, `dnf info`, `dnf install`, `dnf remove`. No Debian, `purge` apaga também a configuração. Leia a lista do que será removido antes de confirmar",
      },
      {
        id: "lx-pacotes--de-quem-e-este-arquivo",
        text: "De quem é este arquivo: `dpkg -S /caminho` ou `rpm -qf /caminho`; o que o pacote trouxe: `dpkg -L` ou `rpm -ql`; o que foi alterado: `dpkg -V` ou `rpm -V`. Para arquivo que ainda não existe na máquina, `apt-file search` ou `dnf provides`",
      },
      {
        id: "lx-pacotes--repositorios-e-chaves",
        text: "Repositório de terceiro com chave própria: no Debian, um arquivo `.sources` com `Signed-By:` e a chave em `/etc/apt/keyrings`, no lugar do antigo `apt-key`; na família Red Hat, um `.repo` em `/etc/yum.repos.d` com `gpgcheck=1` e `gpgkey=`. Não misture versões da distribuição",
      },
      {
        id: "lx-pacotes--travar-versao",
        text: "Travar versão: `apt-mark hold nome` e `dnf versionlock add nome` (no DNF 4 pede um plugin). Ver o que há com `apt policy nome` e `dnf list --showduplicates nome`. Trava também segura correção de segurança: anote o motivo e a data de rever",
      },
      {
        id: "lx-pacotes--desfazer",
        text: "Desfazer: `dnf history list` mostra as transações e `dnf history undo 42` reverte uma, se a versão antiga ainda estiver no repositório. No Debian, leia `/var/log/apt/history.log` e instale `nome=versão`. Instalação interrompida: `dpkg --configure -a` e `apt --fix-broken install`",
      },
      {
        id: "lx-pacotes--configuracao-na-atualizacao",
        text: "Sua configuração na atualização: o `dpkg` pergunta e pode deixar `.dpkg-dist` ou `.dpkg-old`; o `rpm` deixa `.rpmnew` ou `.rpmsave`. Compare com `diff` e junte à mão, senão uma opção nova ou obrigatória passa despercebida",
      },
      {
        id: "lx-pacotes--atualizacao-automatica",
        text: "Correção automática: `unattended-upgrades` no Debian e no Ubuntu, `dnf-automatic` na família Red Hat (no DNF 5, `dnf5-automatic`). Saber se falta reiniciar: no Ubuntu, o arquivo `/var/run/reboot-required`; no DNF 4, `dnf needs-restarting -r`, que no DNF 5 é o mesmo comando sem o `-r`",
      },
      {
        id: "lx-pacotes--zypper-e-traducao",
        text: "Traduzir entre famílias: no openSUSE e no SUSE o `zypper` faz o mesmo papel, com `zypper refresh`, `search`, `install`, `addlock` e `patch`, sobre pacotes RPM. A pergunta é a mesma em toda parte (de quem é, que versões há, como volto); muda o comando",
      },
    ],
    tools: [
      "`apt`, `apt-file` e `dpkg` numa máquina Debian ou Ubuntu",
      "`dnf` e `rpm` numa Rocky, Alma ou Fedora",
      "`unattended-upgrades` e `dnf-automatic`",
      "`zypper` numa openSUSE, se quiser a terceira família",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: manutenção e atualização (APT)",
        url: "https://www.debian.org/doc/manuals/debian-handbook/apt.pt-br.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "O Manual do Administrador Debian: autenticidade dos pacotes",
        url: "https://www.debian.org/doc/manuals/debian-handbook/sect.package-authentication.pt-br.html",
        free: true,
        lang: "pt-BR",
        note: "Nas versões novas, prefira `Signed-By` ao `apt-key` citado em textos antigos.",
      },
      {
        kind: "livro-livre",
        title: "Rocky Linux: gerenciamento de software",
        url: "https://docs.rockylinux.org/books/admin_guide/13-softwares/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Red Hat Enterprise Linux: procurar pacotes com o DNF",
        url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/managing_software_with_the_dnf_tool/searching-for-rhel-content",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Fedora: usar o DNF",
        url: "https://docs.fedoraproject.org/en-US/quick-docs/dnf/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir um procedimento de uma família para a outra e para explicar um conflito de dependência. Ela costuma repetir receita antiga com `apt-key add` e inventar nome de pacote que só existe na outra distribuição. Confirme o nome com `apt policy` ou `dnf info` antes de instalar.",
      prompt:
        "Preciso instalar e manter um programa em duas famílias de Linux. Quero o procedimento comparado.\n\nPrograma: [nome]. Máquinas: [ex.: Debian estável e Rocky Linux]. Versão mínima: [número ou tanto faz]. Vem do repositório oficial ou de um terceiro: [resposta e endereço da documentação do fabricante].\n\nTarefa:\n1. Monte uma tabela com três colunas (objetivo, Debian, Red Hat) cobrindo: buscar, ver versões disponíveis, instalar, ver arquivos, travar versão, atualizar e desfazer.\n2. Se for repositório de terceiro, mostre o arquivo de configuração com a chave restrita àquele repositório e diga como conferir a impressão digital da chave.\n3. Diga que serviços reiniciam na atualização e como saber se a máquina precisa reiniciar.\n4. Escreva o plano de volta se a versão nova falhar, incluindo dados que não voltam só trocando o pacote.\nRegras: não use apt-key nem desligue a verificação de assinatura. Se não tiver certeza do nome do pacote numa das famílias, diga e dê o comando de busca.",
    },
    challenge:
      "Nas duas máquinas do laboratório, instale o mesmo programa, descubra a que pacote pertence `/usr/bin/ssh`, trave uma versão, tente atualizar e mostre que ela ficou, destrave e atualize. Depois instale um pacote pequeno e desfaça a instalação: com `dnf history undo` numa e pelo histórico do `apt` na outra. Por fim, adicione um repositório de terceiro oficial seguindo a documentação do fabricante, com chave própria. Entregue uma tabela de equivalência com os comandos que você rodou de verdade, o arquivo do repositório comentado e a resposta: o que acontece com as correções de segurança do pacote travado?",
    mastery: [
      "Responde de que pacote veio um arquivo e se ele foi alterado desde a instalação.",
      "Adiciona um repositório de terceiro com a chave presa só a ele.",
      "Trava e destrava uma versão, com motivo e data de revisão anotados.",
      "Desfaz uma atualização na família Red Hat e na Debian e diz quando isso não basta.",
    ],
    selfCheck: [
      {
        question: "Você rodou `apt update` e o programa continua na versão antiga. Está errado?",
        answer:
          "Está certo. `apt update` só baixa a lista do que existe nos repositórios. Quem instala a versão nova é `apt upgrade`, ou `apt install nome` para um pacote só. No `dnf` os dois passos vêm juntos, e a troca de família confunde muita gente.",
      },
      {
        question: "Por que adicionar uma chave global para um repositório de terceiro é arriscado?",
        answer:
          "Porque uma chave aceita para tudo permite que aquele fornecedor assine qualquer pacote, inclusive um com o nome de outro da distribuição. Com `Signed-By` a chave só vale para o repositório dela. Mesmo assim, os scripts do pacote rodam como root: adicione só fonte em que você confiaria a senha do servidor.",
      },
      {
        question: "A correção da biblioteca TLS foi instalada. Os serviços já estão protegidos?",
        answer:
          "Ainda não. O processo que já rodava segue com a versão antiga na memória até reiniciar. Reinicie os serviços que usam a biblioteca: `dnf needs-restarting -s` lista os serviços afetados e, no Debian e no Ubuntu, o `needrestart` faz esse papel. Correção de kernel pede reinício da máquina.",
      },
    ],
  }),

  defineTopic("lx-software-de-fora", {
    summary:
      "Instalar o que não está no repositório sem estragar o sistema: bibliotecas compartilhadas, Flatpak, compilação em pasta separada e conferência da origem.",
    why: "Mais cedo ou mais tarde o programa que você precisa não está no repositório. O caminho rápido, colar `curl | sudo bash`, entrega a máquina a um endereço da internet. O caminho certo começa por outra pergunta: quem vai avisar e aplicar a correção daqui a seis meses? E quando faltar uma biblioteca, você precisa ler o erro em vez de copiar arquivo para `/usr/lib`.",
    subtopics: [
      {
        id: "lx-software-de-fora--ordem-de-preferencia",
        text: "Ordem de preferência: pacote da distribuição, repositório assinado do fabricante, Flatpak ou contêiner, código-fonte e, por último, binário avulso. Quanto mais longe do começo, mais você vira o responsável por atualizar",
      },
      {
        id: "lx-software-de-fora--bibliotecas-compartilhadas",
        text: "Bibliotecas compartilhadas: o programa pede um nome com versão, como `libz.so.1` (o soname). `ldd` mostra a árvore e quem está `not found`. Em arquivo sem confiança use `objdump -p arquivo | grep NEEDED`, porque o `ldd` pode acabar executando código dele",
      },
      {
        id: "lx-software-de-fora--ldconfig-e-ld-library-path",
        text: "Onde o carregador procura: `LD_LIBRARY_PATH`, o cache do `ldconfig` e as pastas padrão. Biblioteca nova em `/usr/local/lib` pode pedir um arquivo em `/etc/ld.so.conf.d` e o `ldconfig`; `ldconfig -p` lista o cache. `LD_LIBRARY_PATH` serve para teste, não para virar configuração",
      },
      {
        id: "lx-software-de-fora--flatpak",
        text: "Flatpak para programa de mesa: `flatpak remote-add --if-not-exists`, `flatpak install`, `flatpak run`, `flatpak update` e `flatpak uninstall --unused`. Cada aplicativo traz o ambiente dele e roda isolado: veja as permissões com `flatpak info --show-permissions` e corte com `flatpak override`",
      },
      {
        id: "lx-software-de-fora--compilar-em-usr-local",
        text: "Compilar: ferramentas (`build-essential` ou o grupo Development Tools), pacotes de cabeçalho `-dev` ou `-devel`, `./configure --prefix=/usr/local`, `make` e só o `make install` como root. `/usr/local` fica fora do alcance do gerenciador de pacotes; guarde a pasta do código e a lista do que foi instalado",
      },
      {
        id: "lx-software-de-fora--conferir-a-origem",
        text: "Conferir a origem: `sha256sum -c` prova que o arquivo chegou inteiro; a assinatura com `gpg --verify` prova quem publicou, desde que a chave tenha vindo de outro caminho. Soma de verificação no mesmo site do download não protege contra site invadido",
      },
      {
        id: "lx-software-de-fora--curl-para-o-shell",
        text: "Por que `curl | sh` é risco: roda sem você ler, com o poder de quem chamou, e uma conexão cortada pode executar meio script. Alternativa: baixar para arquivo, ler, rodar sem root numa máquina de teste e comparar o que mudou",
      },
    ],
    tools: [
      "`ldd`, `ldconfig` e `objdump`",
      "Flatpak",
      "`gcc`, `make` e os pacotes de cabeçalho",
      "`sha256sum` e `gpg --verify`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Linux man-pages: ld.so, o carregador de bibliotecas",
        url: "https://man7.org/linux/man-pages/man8/ld.so.8.html",
        free: true,
        lang: "en",
        note: "A ordem de busca está logo no começo.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: ldd",
        url: "https://man7.org/linux/man-pages/man1/ldd.1.html",
        free: true,
        lang: "en",
        note: "Leia a seção Security.",
      },
      {
        kind: "documentacao",
        title: "Flatpak: usar pela linha de comando",
        url: "https://docs.flatpak.org/en/latest/using-flatpak.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Filesystem Hierarchy Standard: o papel de /usr/local e /opt",
        url: "https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GnuPG: manual de privacidade",
        url: "https://www.gnupg.org/gph/en/manual.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de rodar um instalador da internet, cole o script e peça um resumo do que ele altera, linha por linha. É uma boa leitura guiada, mas confira você os endereços que ele baixa: a IA pode não notar um domínio trocado. Em erro de compilação, mande a primeira mensagem de erro, não a última.",
      prompt:
        "Quero instalar um programa que não está no repositório da minha distribuição. Antes de rodar qualquer coisa, me ajude a avaliar.\n\nPrograma e site oficial: [nome e endereço]. Distribuição: [nome e versão]. É servidor ou computador pessoal: [resposta]. Formas de instalar que o site oferece: [lista].\n\nInstalador que o site sugere:\n```bash\n[cole o conteúdo do script, baixado para arquivo]\n```\n\nTarefa:\n1. Resuma o que o script faz: arquivos criados, usuário usado, serviços habilitados, repositórios e chaves adicionados, endereços acessados.\n2. Aponte as linhas de maior risco e por quê.\n3. Compare as formas de instalar por: quem aplica correções, isolamento e facilidade de remover por completo.\n4. Recomende uma e escreva o procedimento, incluindo como conferir soma e assinatura e como desinstalar.\nRegras: não afirme que é seguro, diga o que você viu e o que não dá para saber lendo. Não sugira desligar verificação de certificado nem de assinatura.",
    },
    challenge:
      "Compile um programa pequeno e livre a partir do código oficial, com prefixo numa pasta sua (por exemplo, `$HOME/opt/nome`), depois de conferir a soma e a assinatura do pacote de código. Rode `ldd` no resultado e explique cada linha. Em seguida provoque o erro `cannot open shared object file`: compile uma biblioteca mínima sua e um programa que a usa, mostre a falha e resolva de duas formas, com `LD_LIBRARY_PATH` e com `/etc/ld.so.conf.d` mais `ldconfig`, numa máquina de laboratório. Entregue os comandos, o erro, as duas correções, como remover tudo e qual forma você deixaria em produção.",
    mastery: [
      "Lê `cannot open shared object file` e diz que biblioteca falta e onde o sistema procurou.",
      "Instala em prefixo separado e remove por completo depois.",
      "Diferencia o que a soma de verificação prova do que a assinatura prova.",
      "Avalia um instalador de terceiro e escreve quem vai atualizar aquele programa.",
    ],
    selfCheck: [
      {
        question:
          "Falta `libfoo.so.2`, mas existe `libfoo.so.3`. Um fórum manda criar um link de uma para a outra. Boa ideia?",
        answer:
          "Não. O número no soname muda justamente quando a interface binária ficou incompatível. O link faz o programa abrir e depois falhar em lugar imprevisível, ou gravar dado errado. Instale o pacote com a versão 2, que muitas vezes convive com a 3, ou recompile o programa.",
      },
      {
        question:
          "O site publica o arquivo e a soma SHA-256 ao lado. Conferir a soma protege de quê?",
        answer:
          "De download corrompido ou incompleto. Quem invadir o site troca o arquivo e a soma juntos. Contra isso, só a assinatura do projeto, com a chave obtida por outro caminho, ou o pacote da distribuição, que já traz essa conferência.",
      },
      {
        question: "Por que compilar com `--prefix=/usr` num servidor é um erro?",
        answer:
          "Porque `/usr` pertence ao gerenciador de pacotes. Seus arquivos podem sobrescrever os dele, e a próxima atualização sobrescreve os seus, sem aviso para nenhum dos lados. `/usr/local`, `/opt` ou uma pasta própria mantêm as duas coisas separadas e tornam a remoção possível.",
      },
    ],
  }),
];
