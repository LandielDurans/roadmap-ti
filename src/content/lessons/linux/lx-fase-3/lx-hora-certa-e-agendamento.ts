import type { Lesson } from "@/domain/lesson";

// Conferido em: timedatectl(1), hwclock(8), chronyc(1), at(1), anacron(8), run-parts(8), systemd.timer(5),
// systemd.time(7) e systemd-run(1) do Ubuntu 24.04; crontab(5) do Debian 12; código do cron 3.0pl1-184ubuntu2
// (arquivo com erro é ignorado inteiro) e do systemd 255 (salto do timesyncd acima de 0,4 s); servidores e chrony.conf no
// guia do NTP.br. O calendário de março de 2026 e as agendas foram conferidos com `systemd-analyze`.
// O `flock` sem `-n` e sem `-w` trava o simulador quando a trava está ocupada: a conferência do exercício
// da cópia lê a opção antes de ocupar a trava.
const COPIA =
  "30 2 * * * tar czf /srv/copias/loja-$(date +%F).tgz -C /srv loja >> /home/ana/copia.log 2>&1";
const PING = "0 * * * * /home/ana/bin/vivo.sh";

const ESPACO_SH = `#!/bin/bash
set -euo pipefail
livre=$(livre-em-gb /)
echo "$(date +%F) $livre" >> /var/lib/espaco/historico.txt
echo "gravado: $livre GB livres"
`;

const CRON_D = `# tarefas da loja
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin

*/10 * * * * www-data /usr/local/bin/fila.sh
15 3 * * 1-5 espaco /usr/local/bin/espaco.sh > /dev/null 2>&1
`;

/** Horários de uma agenda do arquivo, um por linha. */
const proximas = (nome: string, quantas: number) =>
  `v=$(sed -n 's/^[[:space:]]*${nome}[[:space:]]*=[[:space:]]*//p' /home/ana/agendas.txt | tr -d "\\"'" | sed 's/^OnCalendar=//;s/[[:space:]]*$//') && [ -n "$v" ] && systemd-analyze calendar --iterations=${quantas} "$v" 2> /dev/null | grep -oE '20[0-9]{2}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}'`;

export const lesson: Lesson = {
  topicId: "lx-hora-certa-e-agendamento",
  opening:
    "O disco morreu, e a loja vai voltar da cópia de segurança. A tarefa roda toda noite às 2h30, há três meses. O `crontab -l` mostra a linha, certinha. A pasta das cópias está vazia. O arquivo de log que a própria linha deveria escrever também não existe. A tarefa rodou todas as noites, e não fez nada em nenhuma delas.",
  goal: "No fim você diz se o relógio de um servidor é confiável, traduz uma agenda para o cron e para o systemd, conserta uma tarefa que falha calada e monta um timer que prova quando rodou.",
  chapters: [
    {
      id: "dois-relogios",
      title: "Dois relógios e um fuso",
      covers: ["lx-hora-certa-e-agendamento--dois-relogios-e-fuso"],
      blocks: [
        {
          k: "texto",
          text: "A placa-mãe tem um relógio com bateria, o RTC, que segue contando com a máquina desligada. O kernel tem o dele: na partida ele copia a hora do RTC, e daí em diante conta sozinho. O que os programas veem é o do kernel. O RTC só importa de novo no próximo boot.",
        },
        {
          k: "terminal",
          title: "Os dois, lado a lado",
          lines: [
            { cmd: "timedatectl" },
            {
              out: "               Local time: Tue 2026-03-10 11:32:11 -03\n           Universal time: Tue 2026-03-10 14:32:11 UTC\n                 RTC time: Tue 2026-03-10 14:32:11\n                Time zone: America/Sao_Paulo (-03, -0300)\nSystem clock synchronized: yes\n              NTP service: active\n          RTC in local TZ: no",
            },
          ],
        },
        {
          k: "texto",
          text: "Por dentro, o Linux guarda a hora em UTC. O fuso é só a tradução para mostrar na tela, e trocar com `sudo timedatectl set-timezone America/Sao_Paulo` não adianta nem atrasa relógio nenhum. O RTC também fica em UTC: é o que `RTC in local TZ: no` confirma, e `sudo hwclock --show` lê direto dele. Em servidor, muita equipe deixa até o fuso em UTC, para que os logs de duas máquinas se comparem sem conta.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Três horas de diferença não é relógio errado",
          text: "Se a hora local está fora por um número redondo de horas e a `Universal time` está certa, o problema é o fuso. Acertar o relógio na mão nesse caso estraga o que estava bom: o UTC passa a mentir, e certificados e logins começam a falhar.",
        },
      ],
    },
    {
      id: "a-hora-pela-rede",
      title: "A hora pela rede",
      covers: ["lx-hora-certa-e-agendamento--ntp-com-chrony"],
      blocks: [
        {
          k: "texto",
          text: "Todo relógio de computador adianta ou atrasa um pouco. O NTP corrige perguntando a hora a servidores melhores e descontando o tempo que a resposta levou. No Ubuntu 24.04 quem faz isso é o `systemd-timesyncd`, um cliente simples, ligado de fábrica. O `chrony` é mais completo, e é o que o NTP.br recomenda. Use um só: dois programas corrigindo o mesmo relógio brigam. O NTP.br mantém servidores no Brasil, de `a.st1.ntp.br` a `e.st1.ntp.br`, e o guia dele traz o arquivo pronto. No Debian ele fica em `/etc/chrony/chrony.conf`; na família Red Hat, em `/etc/chrony.conf`.",
        },
        {
          k: "terminal",
          title: "Exemplo de `chronyc tracking`, só as linhas que decidem",
          lines: [
            { cmd: "chronyc tracking" },
            {
              out: "Reference ID    : C8A007BA (a.st1.ntp.br)\nStratum         : 2\nSystem time     : 0.000412000 seconds slow of NTP time\nRoot delay      : 0.024000000 seconds\nRoot dispersion : 0.001100000 seconds\nLeap status     : Normal",
            },
          ],
        },
        {
          k: "lista",
          items: [
            "`Reference ID` diz com quem você está sincronizado. `Leap status: Not synchronised` diz que com ninguém.",
            "`System time` é o desvio de agora. `slow` é atrasado, `fast` é adiantado.",
            "`Stratum` é a distância até um relógio de referência. Seu servidor está sempre um número acima da fonte.",
            "`Root delay` e `Root dispersion` são a incerteza: quanto a rede e os relógios do caminho podem ter escondido.",
          ],
        },
        {
          k: "texto",
          text: "`chronyc sources -v` lista os servidores e explica as colunas; o marcado com `*` é o escolhido. Sem o `chrony`, `timedatectl timesync-status` mostra o servidor em `Server` e o desvio em `Offset`. O `chronyd` corrige aos poucos, acelerando ou atrasando, salvo se `makestep` na configuração mandar saltar; o `systemd-timesyncd` salta quando o erro passa de 0,4 segundo. Um salto para trás faz a mesma hora acontecer duas vezes, com log fora de ordem e tarefa repetida. `sudo chronyc makestep` força o salto: deixe para uma janela combinada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ate-quanto-ele-pode-errar",
            kind: "numero",
            level: "pratica",
            title: "Até quanto ele pode errar?",
            prompt:
              "O manual do `chronyc` dá o erro máximo do relógio, supondo que a referência esteja certa: o desvio em `System time`, sem o sinal, mais `Root dispersion`, mais metade do `Root delay`. Com a saída acima, qual é esse máximo, em milissegundos? Escreva com três casas depois da vírgula.",
            answer: 13.512,
            tolerance: 0.001,
            unit: "ms",
            hints: [
              "Um segundo tem mil milissegundos: 0,000412 s são 0,412 ms.",
              "As parcelas são 0,412, 1,1 e metade de 24.",
            ],
            explain:
              "O desvio que aparece na tela é menor que meio milissegundo, e o erro possível é trinta vezes isso, quase tudo por causa da rede. Para comparar logs entre máquinas, é esse número que vale: dois eventos a 5 ms um do outro não têm ordem garantida.",
          },
        },
      ],
    },
    {
      id: "cinco-campos",
      title: "Cinco campos",
      covers: ["lx-hora-certa-e-agendamento--crontab"],
      blocks: [
        {
          k: "texto",
          text: "`crontab -e` abre a sua lista de tarefas. Cada linha tem cinco campos de tempo e o comando: minuto, hora, dia do mês, mês e dia da semana, com domingo valendo 0 ou 7. O cron acorda a cada minuto e roda as linhas que combinam. Há apelidos para o que é comum: `@daily` é meia-noite, `@hourly` é o minuto zero, `@reboot` é uma vez, quando o cron sobe com a máquina.",
        },
        {
          k: "tabela",
          caption: "O que cabe num campo",
          head: ["Escrita", "Exemplo", "Leitura"],
          rows: [
            ["`*`", "`* * * * *`", "Qualquer valor: todo minuto"],
            ["Lista", "`0 8,18 * * *`", "Às 8h e às 18h"],
            ["Faixa", "`0 8-18 * * *`", "De hora em hora, das 8h às 18h, com as duas pontas"],
            ["Passo", "`*/15 * * * *`", "Nos minutos 0, 15, 30 e 45"],
            ["Número", "`15 * * * *`", "No minuto 15 de cada hora, e não a cada 15"],
          ],
        },
        {
          k: "texto",
          text: "Um campo esquecido em `*` pesa: `* 3 * * *` roda sessenta vezes, uma por minuto das 3h às 3h59. E existe uma exceção que quase ninguém lembra. Todos os campos precisam combinar, menos quando dia do mês e dia da semana estão os dois preenchidos. Aí basta um deles.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-frase-para-o-cron",
            kind: "lacunas",
            level: "pratica",
            title: "Da frase para o cron",
            prompt:
              "Escreva os cinco campos de cada linha, separados por um espaço. Use números, e não nomes de dia ou mês.",
            lang: "bash",
            template:
              "# de segunda a sexta, às 6h30\n{{1}} /usr/local/bin/relatorio.sh\n\n# a cada 15 minutos, das 8h às 17h45, todos os dias\n{{2}} /usr/local/bin/fila.sh\n\n# no dia 1 de cada mês, às 3h\n{{3}} /usr/local/bin/fecha.sh\n\n# aos domingos, às 23h05\n{{4}} /usr/local/bin/compacta.sh",
            blanks: [
              {
                accept: [
                  "30 6 * * 1-5",
                  "30 06 * * 1-5",
                  "30 6 * * 1,2,3,4,5",
                  "30 06 * * 1,2,3,4,5",
                ],
              },
              {
                accept: [
                  "*/15 8-17 * * *",
                  "*/15 08-17 * * *",
                  "0-59/15 8-17 * * *",
                  "0,15,30,45 8-17 * * *",
                  "0,15,30,45 08-17 * * *",
                  "*/15 8,9,10,11,12,13,14,15,16,17 * * *",
                  "0,15,30,45 8,9,10,11,12,13,14,15,16,17 * * *",
                ],
              },
              {
                accept: [
                  "0 3 1 * *",
                  "00 3 1 * *",
                  "00 03 1 * *",
                  "0 03 1 * *",
                  "0 3 01 * *",
                  "00 03 01 * *",
                  "0 3 1 */1 *",
                  "0 3 1 1-12 *",
                ],
              },
              { accept: ["5 23 * * 0", "05 23 * * 0", "5 23 * * 7", "05 23 * * 7"] },
            ],
            hints: [
              "A ordem é do menor para o maior: minuto, hora, dia do mês, mês. O dia da semana vem no fim.",
              "Na segunda, o minuto tem passo e a hora tem faixa. A faixa inclui a última hora inteira.",
              "`30 6 * * 1-5` resolve a primeira. As outras seguem o mesmo molde.",
            ],
            explain:
              "Na segunda linha, `8-18` rodaria mais quatro vezes, até 18h45. Fim de faixa é o engano mais comum depois de trocar minuto e hora de lugar.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "em-que-dias-ele-roda",
            kind: "prever",
            level: "pratica",
            title: "Em que dias ele roda?",
            prompt:
              "Alguém quis rodar a revisão na segunda-feira que cai no dia 1. Em que dias de março de 2026 ela roda de verdade? Escreva os números em ordem, separados por espaço.",
            lang: "texto",
            code: "0 3 1 * 1 /usr/local/bin/revisao.sh\n\n     March 2026\nSu Mo Tu We Th Fr Sa\n 1  2  3  4  5  6  7\n 8  9 10 11 12 13 14\n15 16 17 18 19 20 21\n22 23 24 25 26 27 28\n29 30 31",
            accept: ["1 2 9 16 23 30", "1, 2, 9, 16, 23, 30", "1,2,9,16,23,30"],
            hints: [
              "Os dois campos de dia estão preenchidos.",
              "Conte o dia 1, que é domingo, e depois todas as segundas.",
            ],
            explain:
              "Seis vezes, e nenhuma é a que a pessoa queria. No cron não há como pedir as duas condições só com os campos. No timer do systemd há, e você vai escrever essa agenda daqui a pouco.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`crontab -r` fica ao lado do `-e`",
          text: "`-r` apaga a lista inteira, sem perguntar e sem cópia. Guarde uma antes de mexer: `crontab -l > ~/crontab.txt`. Para voltar, `crontab ~/crontab.txt`.",
        },
      ],
    },
    {
      id: "funciona-na-mao",
      title: "Funciona na mão, falha à noite",
      covers: ["lx-hora-certa-e-agendamento--ambiente-do-cron"],
      blocks: [
        {
          k: "texto",
          text: "O cron não abre a sua sessão. Ele roda o comando com `/bin/sh`, na sua pasta pessoal, com um `PATH` curto, em geral `/usr/bin:/bin`, e sem ler `~/.profile` nem `~/.bashrc`. Você já reproduziu essa falha com `env -i`. Falta a armadilha que não é do ambiente, e foi ela que esvaziou a pasta da abertura:",
        },
        {
          k: "terminal",
          title: "O que o cron executou de fato",
          lines: [
            { cmd: "journalctl -u cron -n 2" },
            {
              out: "Mar 10 14:33:07 lab CRON[1435]: (ana) CMD (tar czf /srv/copias/loja-$(date +)\nMar 10 14:33:07 lab CRON[1434]: (CRON) info (No MTA installed, discarding output)",
            },
          ],
        },
        {
          k: "texto",
          text: "A linha termina no `date +`. No crontab, `%` quer dizer quebra de linha, e tudo o que vem depois do primeiro vira entrada para o comando. Sobrou um pedaço de shell quebrado, e o `>> copia.log 2>&1`, que estava depois do `%`, foi embora junto. O erro que daria a pista foi para a saída, que o cron mandaria por e-mail se a máquina tivesse um servidor de e-mail. Escreva `\\%`, ou ponha o comando num script, onde o `%` é só um `%`. Uma linha `MAILTO=equipe@exemplo.com.br` no topo diz para quem vai a saída, mas só ajuda se a máquina entrega e-mail.",
        },
        {
          k: "texto",
          text: "Duas proteções completam a linha. Saída e erro num arquivo, para existir algo a ler. E uma trava: se a cópia de ontem ainda está rodando, a de hoje não deve começar por cima. `flock -n arquivo comando` tenta a trava e desiste na hora se ela estiver ocupada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-copia-que-nunca-existiu",
            kind: "terminal",
            level: "pratica",
            title: "A cópia que nunca existiu",
            prompt:
              "É a tarefa da abertura, no crontab da ana. Conserte para que, toda noite às 2h30:\n- `/srv/copias` receba um arquivo como `loja-2026-03-11.tgz`, com a data do dia e a pasta `loja` dentro;\n- a saída e os erros vão para `~/copia.log`;\n- ela não comece se a trava `/home/ana/copia.lock` estiver ocupada.\nA outra tarefa do crontab, a `vivo.sh`, continua como está. A máquina está em UTC; não mexa no fuso nem no relógio.",
            setup: {
              dirs: [{ path: "/srv/copias", owner: "ana", group: "ana" }],
              files: {
                "/srv/loja/pedidos.csv": "811;mouse;2\n812;teclado;1\n",
                "/home/ana/bin/vivo.sh": {
                  mode: "0755",
                  content: "#!/bin/bash\ndate +%T > /home/ana/vivo.txt\n",
                },
                "/var/spool/cron/crontabs/ana": `${PING}\n${COPIA}\n`,
              },
            },
            goals: [
              {
                name: "Depois das 2h30, a cópia do dia existe e abre",
                check:
                  "rm -rf /srv/copias/*; sleep 43500; tar tzf /srv/copias/loja-2026-03-11.tgz | grep -q '^loja/pedidos.csv$'",
                hint: "Cada `%` da linha precisa de uma barra invertida antes. Num script chamado pelo cron, não precisa.",
              },
              {
                name: "Se algo dá errado, `~/copia.log` conta",
                check:
                  "rm -f /home/ana/copia.log; mv /srv/loja /srv/loja-fora; sleep 43500; [ -s /home/ana/copia.log ]",
                hint: "`>> /home/ana/copia.log 2>&1` no fim da linha. Se ele estava depois de um `%` solto, o cron nunca o leu.",
              },
              {
                name: "Com a trava ocupada, ela não começa",
                check: `{ crontab -l -u ana; cat /home/ana/*.sh /home/ana/bin/* /usr/local/bin/*; cd /home/ana; crontab -l -u ana | grep -v '^ *#' | sed -E 's#~|[$]HOME#/home/ana#g' | grep -oE "[^ ;|&\\"'()<>]+" | while read -r f; do [ -f "$f" ] && head -c 4000 "$f"; done; } 2> /dev/null | grep -v '^ *#' | grep -qE 'flock +(-[^ ]+ +([0-9.]+ +)?)*-([a-z]*n|w|-nonblock|-nb|-wait|-timeout)' && crontab -l -u ana | sed -E 's/^30 0?2 /* * /' | crontab -u ana - && rm -rf /srv/copias/* && sleep 61; [ -n "$(ls -A /srv/copias)" ] && rm -rf /srv/copias/* && flock /home/ana/copia.lock bash -c 'sleep 75; [ -z "$(ls -A /srv/copias)" ]'`,
                hint: "`flock -n /home/ana/copia.lock` vem antes do comando, na mesma linha. O `-n` faz desistir em vez de esperar.",
              },
              {
                name: "O horário e a outra tarefa não mudaram",
                check:
                  "[ \"$(crontab -l -u ana | grep -Ec '^30 0?2 \\* \\* \\* ')\" = 1 ] && crontab -l -u ana | grep -qxF '0 * * * * /home/ana/bin/vivo.sh'",
                hint: "São duas linhas no crontab: `30 2 * * *` para a cópia e `0 * * * *` para a `vivo.sh`.",
              },
            ],
            solution: [
              "crontab -l > ~/crontab.txt",
              "echo '0 * * * * /home/ana/bin/vivo.sh' > novo.txt",
              "echo '30 2 * * * flock -n /home/ana/copia.lock tar czf /srv/copias/loja-$(date +\\%F).tgz -C /srv loja >> /home/ana/copia.log 2>&1' >> novo.txt",
              "crontab novo.txt",
              "crontab -l",
            ],
            hints: [
              "Abra com `crontab -e`. A linha tem um `%` só, e ele está sozinho.",
              "Troque `%F` por `\\%F` e ponha `flock -n /home/ana/copia.lock` antes do `tar`.",
              "`30 2 * * * flock -n /home/ana/copia.lock tar czf /srv/copias/loja-$(date +\\%F).tgz -C /srv loja >> /home/ana/copia.log 2>&1`",
            ],
            explain:
              "A conferência adiantou o relógio até as 2h30, e é isso que falta na vida real: ninguém espera a madrugada. Teste a linha com o horário de daqui a dois minutos, olhe o arquivo gerado, e só então ponha o horário definitivo.",
          },
        },
      ],
    },
    {
      id: "o-cron-da-maquina",
      title: "O cron da máquina, e o que roda uma vez",
      covers: [
        "lx-hora-certa-e-agendamento--cron-do-sistema",
        "lx-hora-certa-e-agendamento--at-para-uma-vez",
      ],
      blocks: [
        {
          k: "texto",
          text: "O crontab da pessoa some quando a conta é apagada. Tarefa da máquina vai em `/etc/cron.d/`, num arquivo por assunto, e ali a linha ganha um campo a mais, a conta que executa, entre o horário e o comando. Esquecido, o cron toma o comando pelo nome da conta. No Ubuntu 24.04 isso é erro de sintaxe, e o cron recusa o arquivo todo: nenhuma tarefa dele roda.",
        },
        {
          k: "texto",
          text: "Em `/etc/cron.daily/` não há horário nenhum: são scripts executáveis, rodados uma vez por dia. No Debian e no Ubuntu, um arquivo com ponto no nome é ignorado sem aviso. `backup.sh` não roda; `backup` roda. `run-parts --test /etc/cron.daily` lista o que seria executado. O serviço se chama `cron` no Debian e `crond` na família Red Hat.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-arquivo-do-cron-d",
            kind: "achar-linha",
            level: "pratica",
            title: "O arquivo da equipe",
            prompt:
              "Este é `/etc/cron.d/loja`. Cada comentário diz o que a tarefa seguinte deveria fazer. Marque as linhas de tarefa que não fazem o que o comentário diz. Julgue cada linha como se estivesse sozinha no arquivo.",
            lang: "bash",
            code: "SHELL=/bin/bash\nPATH=/usr/local/bin:/usr/bin:/bin\n# de hora em hora, no minuto zero\n0 * * * * www-data estoque.sh >> /var/log/loja/estoque.log 2>&1\n# todo dia às 4h10\n10 4 * * * /usr/local/bin/gira-logs.sh\n# a cada dez minutos\n10 * * * * www-data fila.sh\n# todo dia 15, às 23h50\n50 23 15 * * www-data fecha.sh\n# todo dia às 5h, num arquivo com a data\n0 5 * * * www-data relatorio.sh > /srv/rel/$(date +%F).txt\n# só na primeira segunda-feira do mês, às 3h\n0 3 1-7 * 1 root revisao.sh",
            lines: [6, 8, 12, 14],
            hints: [
              "Confira três coisas em cada tarefa: a conta, os campos e o `%`.",
              "O `PATH` do topo vale para todas, então nome sem caminho não é o problema aqui.",
              "São quatro. Na última, os dois campos de dia estão preenchidos.",
            ],
            explain:
              "Correções: a conta que faltou na linha 6, `*/10` na 8, `\\%F` na 12. A 14 roda do dia 1 ao 7 e também em toda segunda-feira. O jeito antigo é testar o dia dentro do comando; o mais claro é um timer. No Ubuntu 24.04, a linha 6 custa mais do que ela mesma: o cron recusa o arquivo inteiro, e nem a 4 nem a 10 rodariam.",
          },
        },
        {
          k: "texto",
          text: "O cron supõe que a máquina está ligada na hora marcada. Se não está, a execução se perde. O `anacron` trabalha em dias, não em horas: guarda a data da última vez e, quando a máquina liga, roda o que venceu. No Ubuntu, com ele instalado, é ele quem cuida de `/etc/cron.daily`.",
        },
        {
          k: "texto",
          text: "Para uma vez só, `at`. `echo '/usr/local/bin/compacta.sh' | at 22:30` agenda para hoje, ou para amanhã se já passou das 22h30. `at now + 10 minutes` também vale. `atq` lista, `atrm 3` cancela a de número 3, e `batch` espera a carga da máquina baixar. O pacote `at` e o serviço `atd` precisam estar instalados. Quem pode agendar é definido em `/etc/at.allow` e `/etc/cron.allow`, uma conta por linha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-ferramenta-agenda-isso",
            kind: "associar",
            level: "aquecimento",
            title: "Que ferramenta agenda isso?",
            prompt: "Ligue cada necessidade à ferramenta mais simples que a resolve.",
            pairs: [
              { left: "Reiniciar o painel hoje, às 22h30, e nunca mais", right: "`at 22:30`" },
              {
                left: "Converter os vídeos quando o servidor estiver folgado, sem hora marcada",
                right: "`batch`",
              },
              {
                left: "Faxina diária num notebook que passa a noite desligado; a hora tanto faz",
                right: "`anacron`",
              },
              {
                left: "De dez em dez minutos, num servidor que nunca desliga",
                right: "Uma linha em `/etc/cron.d`",
              },
            ],
            hints: [
              "Separe o que se repete do que acontece uma vez.",
              "Entre os que se repetem, em qual a máquina pode estar desligada?",
            ],
            explain:
              "Uma linha de cron para algo que roda uma vez é dívida: alguém precisa lembrar de apagar. No ano seguinte, ela roda de novo.",
          },
        },
      ],
    },
    {
      id: "o-timer",
      title: "O timer do systemd",
      covers: ["lx-hora-certa-e-agendamento--timers-do-systemd"],
      blocks: [
        {
          k: "texto",
          text: "Um timer são dois arquivos com o mesmo nome. O `.service` diz o que fazer, com tudo o que você já sabe escrever: conta, ambiente, limite. O `.timer` diz quando. O systemd não inicia a tarefa de novo enquanto a anterior roda, então a trava vem de graça. Além da hora marcada, há a contagem: `OnBootSec=5min` dispara cinco minutos depois do boot, e `OnUnitActiveSec=1h`, uma hora depois da última vez.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/systemd/system/copia.timer",
          code: "[Unit]\nDescription=Copia da loja toda noite\n\n[Timer]\nOnCalendar=*-*-* 02:30\nPersistent=true\nRandomizedDelaySec=10min\n\n[Install]\nWantedBy=timers.target",
          notes: [
            { from: 5, text: "Dia da semana, data e hora. O dia da semana pode faltar." },
            {
              from: 6,
              text: "Guarda em disco a última vez. Se a máquina estava desligada às 2h30, roda pouco depois de ligar.",
            },
            {
              from: 7,
              text: "Soma um atraso sorteado de até 10 minutos, para cem servidores não baterem juntos no mesmo lugar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Quem se habilita é o `.timer`: `sudo systemctl enable --now copia.timer`. Habilitar o `.service` faria a cópia rodar no boot, e nunca de madrugada. Na agenda, `Mon..Fri` é faixa, `Mon,Wed` é lista, e dia da semana e data precisam combinar os dois. Você não precisa confiar na sua leitura. Pergunte ao próprio systemd:",
        },
        {
          k: "terminal",
          title: "Pergunte antes de instalar",
          lines: [
            { cmd: "systemd-analyze calendar --iterations=2 'Mon..Fri 03:15'" },
            {
              out: "  Original form: Mon..Fri 03:15\nNormalized form: Mon..Fri *-*-* 03:15:00\n    Next elapse: Wed 2026-03-11 03:15:00 UTC\n       From now: 12h 42min left\n   Iteration #2: Thu 2026-03-12 03:15:00 UTC\n       From now: 1 day 12h left",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-agendas-para-o-systemd",
            kind: "terminal",
            level: "pratica",
            title: "Três agendas para o systemd",
            prompt:
              "Crie `~/agendas.txt` com três linhas, cada uma no formato `nome=agenda`, em que a agenda é o que iria depois de `OnCalendar=`.\n- `relatorio`: de segunda a sexta, às 6h30.\n- `fila`: a cada 15 minutos, das 8h às 17h45, todos os dias.\n- `revisao`: só na primeira segunda-feira de cada mês, às 3h.\nConfira cada uma com `systemd-analyze calendar --iterations=5 'agenda'` antes de gravar. A máquina está em UTC; não mexa no fuso nem no relógio.",
            setup: {},
            goals: [
              {
                name: "`relatorio` cai de segunda a sexta, às 6h30",
                check: `${proximas("relatorio", 5)} | tr '\\n' ' ' | grep -qx '2026-03-11 06:30:00 2026-03-12 06:30:00 2026-03-13 06:30:00 2026-03-16 06:30:00 2026-03-17 06:30:00 '`,
                hint: "A faixa de dias leva dois pontos seguidos, `Mon..Fri`, e a hora vem depois de um espaço.",
              },
              {
                name: "`fila` vai das 8h às 17h45, de 15 em 15, inclusive no sábado",
                check: `${proximas("fila", 173)} | sort -u | sed -n '$=' | grep -qx 173 && ${proximas("fila", 173)} | tail -1 | grep -qx '2026-03-14 17:45:00' && ${proximas("fila", 14)} | tail -1 | grep -qx '2026-03-11 08:00:00'`,
                hint: "Hora e minuto têm faixa e passo: `8..17` para a hora, `0/15` para o minuto.",
              },
              {
                name: "`revisao` cai só na primeira segunda-feira do mês, às 3h",
                check: `${proximas("revisao", 4)} | tr '\\n' ' ' | grep -qx '2026-04-06 03:00:00 2026-05-04 03:00:00 2026-06-01 03:00:00 2026-07-06 03:00:00 '`,
                hint: "A primeira segunda-feira cai sempre entre os dias 1 e 7. Aqui as duas condições precisam valer.",
              },
            ],
            solution: [
              "systemd-analyze calendar --iterations=5 'Mon *-*-1..7 03:00'",
              "echo 'relatorio=Mon..Fri 06:30' > ~/agendas.txt",
              "echo 'fila=*-*-* 8..17:0/15' >> ~/agendas.txt",
              "echo 'revisao=Mon *-*-1..7 03:00' >> ~/agendas.txt",
              "cat ~/agendas.txt",
            ],
            hints: [
              "A forma completa é `dia-da-semana ano-mês-dia hora:minuto`, e `*` serve em qualquer parte da data.",
              "`Mon..Fri 06:30` e `*-*-* 8..17:0/15`. Teste com as aspas simples, para o shell não mexer no `*`.",
              "Para a última, o dia da semana e uma faixa no dia: `Mon *-*-1..7 03:00`.",
            ],
            explain:
              "A `revisao` é a agenda que o cron da linha 14 não conseguia dizer. E repare no hábito: cinco execuções previstas mostram o fim de semana e a virada do mês, que é onde uma agenda errada se entrega.",
          },
        },
      ],
    },
    {
      id: "provar-que-rodou",
      title: "Provar que rodou",
      covers: ["lx-hora-certa-e-agendamento--provar-que-rodou"],
      blocks: [
        {
          k: "texto",
          text: "Agendado não é executado, e executado não é bem-sucedido. São três perguntas. Quando foi a última vez e quando é a próxima: `systemctl list-timers`, colunas `LAST` e `NEXT`. Um traço em `LAST` num timer antigo é a pista de que ele nunca disparou. O que ela disse e com que código saiu: `journalctl -u copia` e `systemctl status copia`. Se o resultado existe: abra o arquivo que ela deveria ter gerado. No cron só há a primeira resposta, e pela metade: o journal registra que o comando começou, e nada sobre como terminou.",
        },
        {
          k: "terminal",
          title: "A tarefa rodada na mão, sem esperar a hora",
          lines: [
            { cmd: "sudo systemctl start espaco.service" },
            { cmd: "journalctl -u espaco -o cat" },
            {
              out: "Starting espaco.service - Espaco livre em disco...\ngravado: 33 GB livres\nespaco.service: Deactivated successfully.\nFinished espaco.service - Espaco livre em disco.",
            },
          ],
        },
        {
          k: "texto",
          text: "Essa é a melhor diferença em relação ao cron: o `start` do serviço roda a tarefa agora, com a mesma conta e o mesmo ambiente da madrugada. Numa unidade `Type=oneshot`, o `start` ainda espera o fim e devolve erro se ela falhar. Para algo de uma vez só, `sudo systemd-run --on-active=10m /usr/local/bin/compacta.sh` cria timer e serviço temporários, com registro no journal, e nenhum arquivo para apagar depois.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-alarme-que-teria-avisado",
            kind: "quiz",
            level: "pratica",
            title: "O alarme que teria avisado",
            prompt:
              "Por três meses a cópia da abertura rodou e não gerou nada. Que alarme teria avisado na primeira manhã, seja qual for o motivo da falha?",
            options: [
              {
                text: "Mandar mensagem quando o comando da cópia sair com código diferente de 0",
                correct: false,
                feedback:
                  "Pega muitos casos, e não todos: se o cron estiver parado ou a linha for apagada, nada sai com código nenhum. O silêncio parece sucesso.",
              },
              {
                text: "Mandar mensagem toda vez que a cópia terminar bem, para alguém ler de manhã",
                correct: false,
                feedback:
                  "Em duas semanas ninguém lê, e ninguém percebe o dia em que a mensagem não veio.",
              },
              {
                text: "Verificar de manhã, em outra máquina, se há uma cópia de hoje com tamanho razoável",
                correct: true,
                feedback:
                  "Ele cobra a presença do resultado. Tarefa apagada, relógio errado, disco cheio e máquina desligada disparam o mesmo alarme.",
              },
              {
                text: "Procurar a palavra `error` no journal do cron todas as manhãs",
                correct: false,
                feedback:
                  "O journal daquela máquina dizia só `CMD` e `discarding output`. Não havia nenhum `error` para achar.",
              },
            ],
            hints: [
              "Imagine que a linha do crontab foi apagada por engano. Quais desses alarmes tocam?",
              "Procure o que cobra o resultado, em vez de esperar que a falha se anuncie.",
            ],
            explain:
              "Alarme bom dispara pela ausência do sucesso. E, no caso de cópia de segurança, a prova completa é outra: restaurar de vez em quando.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "do-cron-para-o-timer",
    kind: "terminal",
    level: "desafio",
    title: "Do cron para o timer",
    prompt:
      "Em `/etc/cron.d/loja`, a tarefa `espaco.sh` deveria gravar o espaço livre em `/var/lib/espaco/historico.txt`. Ela falha toda noite, e a linha joga o erro fora. Passe a tarefa para o systemd, com `espaco.service` e `espaco.timer` em `/etc/systemd/system`.\n- Descubra por que ela falha e conserte: uma execução grava uma linha com a data de hoje.\n- O serviço roda com a conta `espaco`, que já existe e é dona da pasta.\n- O timer dispara de segunda a sexta, às 3h15, e recupera a execução perdida se a máquina estava desligada.\n- O timer está ligado e volta no boot. O serviço não roda no boot.\n- A tarefa sai do cron, para não rodar em dobro. A outra linha do arquivo fica.\n- Rode uma vez agora, pelo serviço, e deixe o sucesso registrado no journal.\nA máquina está em UTC; não mexa no fuso nem no relógio.",
    setup: {
      users: [{ name: "espaco", uid: 991 }],
      dirs: [{ path: "/var/lib/espaco", owner: "espaco", group: "espaco" }],
      files: {
        "/etc/cron.d/loja": CRON_D,
        "/usr/local/bin/espaco.sh": { mode: "0755", content: ESPACO_SH },
        "/usr/local/bin/fila.sh": { mode: "0755", content: "#!/bin/bash\nexit 0\n" },
        "/opt/ferramentas/bin/livre-em-gb": {
          mode: "0755",
          content: "#!/bin/bash\ndf -BG --output=avail \"$1\" | tail -1 | tr -d ' G'\n",
        },
      },
    },
    goals: [
      {
        name: "Pelo serviço, com a conta `espaco`, a tarefa grava a linha de hoje",
        check:
          "[ \"$(systemctl show -p User --value espaco.service)\" = espaco ] && rm -f /var/lib/espaco/historico.txt && systemctl start espaco.service && sleep 2 && grep -Eqx '2026-03-1[0-9] [0-9]+' /var/lib/espaco/historico.txt",
        hint: "Suba com `sudo systemctl start espaco.service` e leia `journalctl -u espaco`. O programa que ela chama existe: `find /opt -name 'livre*'`.",
      },
      {
        name: "Ela já rodou uma vez com sucesso, e o journal guarda",
        check: "journalctl -u espaco.service -o cat | grep -Eq '^gravado: [0-9]+ GB livres$'",
        hint: "Rodar o script direto no terminal não deixa registro no journal da unidade. Use o `systemctl start`.",
      },
      {
        name: "O timer dispara de segunda a sexta, às 3h15",
        check:
          "systemctl cat espaco.timer | sed -n 's/^OnCalendar= *//p' | grep . | while read -r v; do systemd-analyze calendar --iterations=5 \"$v\" | grep -oE '20[0-9]{2}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}'; done | sort -u | head -5 | tr '\\n' ' ' | grep -qx '2026-03-11 03:15:00 2026-03-12 03:15:00 2026-03-13 03:15:00 2026-03-16 03:15:00 2026-03-17 03:15:00 '",
        hint: "`systemd-analyze calendar --iterations=5 'agenda'` mostra as próximas cinco. O sábado e o domingo aparecem?",
      },
      {
        name: "Execução perdida é recuperada",
        check: "systemctl cat espaco.timer | tr -d ' ' | grep -Eqix 'Persistent=(true|yes|on|1)'",
        hint: "É uma diretiva da seção `[Timer]`, que guarda em disco a última vez.",
      },
      {
        name: "O timer está ligado e volta no boot, e o serviço não",
        check:
          'systemctl is-active -q espaco.timer && systemctl is-enabled -q espaco.timer && [ -e /etc/systemd/system/espaco.service ] && [ "$(systemctl is-enabled espaco.service)" != enabled ]',
        hint: "`sudo systemctl enable --now espaco.timer`. O `.service` pode ficar sem `[Install]`.",
      },
      {
        name: "A tarefa saiu do cron, e a `fila.sh` ficou",
        check:
          "[ -z \"$(find /etc/cron.d /etc/crontab /var/spool/cron/crontabs -type f ! -name '*[!A-Za-z0-9_-]*' -exec grep -lE '^[^#]*espaco' {} + 2> /dev/null)\" ] && grep -qxF '*/10 * * * * www-data /usr/local/bin/fila.sh' /etc/cron.d/loja",
        hint: "Tire só a linha da `espaco.sh` de `/etc/cron.d/loja`.",
      },
    ],
    solution: [
      "sudo -u espaco env -i PATH=/usr/bin:/bin /usr/local/bin/espaco.sh",
      "find /opt -name 'livre*'",
      "printf '[Unit]\\nDescription=Espaco livre em disco\\n\\n[Service]\\nType=oneshot\\nUser=espaco\\nEnvironment=PATH=/opt/ferramentas/bin:/usr/bin:/bin\\nExecStart=/usr/local/bin/espaco.sh\\n' | sudo tee /etc/systemd/system/espaco.service",
      "printf '[Unit]\\nDescription=Espaco livre, de segunda a sexta\\n\\n[Timer]\\nOnCalendar=Mon..Fri 03:15\\nPersistent=true\\n\\n[Install]\\nWantedBy=timers.target\\n' | sudo tee /etc/systemd/system/espaco.timer",
      "sudo systemctl daemon-reload",
      "sudo systemctl start espaco.service",
      "journalctl -u espaco",
      "sudo systemctl enable --now espaco.timer",
      "sudo sed -i '/espaco.sh/d' /etc/cron.d/loja",
      "systemctl list-timers espaco.timer",
    ],
    hints: [
      "Escreva primeiro só o `.service`, com `Type=oneshot`, e suba. O journal mostra o erro que o `/dev/null` escondia.",
      "O programa que falta mora em `/opt/ferramentas/bin`. Uma linha `Environment=PATH=…` no serviço resolve, e o caminho completo no script também.",
      "No timer: `OnCalendar=Mon..Fri 03:15`, `Persistent=true` e `WantedBy=timers.target`. Depois `daemon-reload` e `enable --now espaco.timer`.",
    ],
    explain:
      "A causa era o velho `PATH` curto, e o journal disse isso na primeira execução, assim que o erro teve para onde ir. Se um dia a máquina passar a madrugada desligada, `list-timers` vai mostrar a execução logo depois do boot, e o `historico.txt` terá a linha daquele dia.",
  },
  recap: [
    "O fuso só muda a tela. Se a `Universal time` está certa, não mexa no relógio.",
    "`chronyc tracking` ou `timedatectl timesync-status` dizem com quem você está sincronizado e o desvio.",
    "Minuto, hora, dia, mês, dia da semana. Com os dois campos de dia preenchidos, basta um combinar.",
    "No crontab, `%` corta a linha: escreva `\\%`. Em `/etc/cron.d` há um campo a mais, a conta.",
    "Timer são dois arquivos. Confira a agenda com `systemd-analyze calendar` e habilite o `.timer`.",
    "Alarme bom cobra o resultado de hoje. Falha que só aparece quando alguém procura não é alarme.",
  ],
};
