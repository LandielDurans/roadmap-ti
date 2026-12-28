import type { Lesson } from "@/domain/lesson";

// Conferido em: ps(1), pgrep(1), signal(7), sched(7), nohup(1), renice(1) e tmux(1) do Ubuntu 24.04;
// limits.conf(5) e pam_limits(8) do Linux-PAM ("all limit settings are set per login"); seção SIGNALS e
// `huponexit` do manual do bash. Zumbi, códigos de saída e o corte do nome
// em 15 letras foram executados num Linux de verdade.
const EXPORTA = `#!/bin/bash
# Copia os pedidos do dia para a pasta em que foi iniciado.
echo "exportando, pid $$"
exec 3>> relatorio.csv
while true; do
  date +%T >&3
  sleep 5
done
`;

const exportador = (pasta: string, descricao: string) => `[Unit]
Description=${descricao}

[Service]
User=ana
WorkingDirectory=${pasta}
ExecStart=/bin/bash /opt/exporta/exporta.sh
`;

const servicoDaAna = (descricao: string, script: string) => `[Unit]
Description=${descricao}

[Service]
User=ana
ExecStart=/bin/bash ${script}
`;

/** O programa que faz o trabalho é o que tem um \`sleep\` embaixo. */
const CARGA =
  "$(pgrep -u ana -x sleep | xargs -r ps -o ppid= -p | xargs -r ps -o pid=,args= -p | grep '[c]arga\\.sh' | awk '{print $1}')";

export const lesson: Lesson = {
  topicId: "lx-processos-e-sinais",
  opening:
    "São 11h, a loja está lenta e o `top` mostra um `python3` ocupando uma CPU inteira. Há três `python3` na máquina: um serve o site, outro fecha o caixa do mês e o terceiro ninguém reconhece. O comando para encerrar você já conhece. O que falta é saber qual deles encerrar, e o que se perde se for o errado.",
  goal: "No fim você diz de quem é um processo e desde quando ele roda, encerra só o culpado dando a ele tempo de gravar, reconhece quem não vai obedecer a sinal nenhum, faz um trabalho pesado ceder a vez e deixa uma tarefa longa rodando depois que a conexão cai.",
  chapters: [
    {
      id: "o-arquivo-e-a-execucao",
      title: "O arquivo e a execução",
      covers: ["lx-processos-e-sinais--programa-processo-e-arvore"],
      blocks: [
        {
          k: "texto",
          text: "Programa é um arquivo parado no disco. Processo é uma execução dele, e o mesmo arquivo pode estar rodando cinco vezes. Cada execução tem o seu número, o PID, e carrega informações que o nome não conta: quem é o pai (PPID), com que conta roda, em que pasta trabalha e que arquivos tem abertos.",
        },
        {
          k: "terminal",
          title: "A ficha de um processo",
          lines: [
            { cmd: "ps -o pid,ppid,user,lstart,cmd -p 907" },
            {
              out: "    PID    PPID USER                      STARTED CMD\n    907       1 www-data Tue Mar 10 11:32:05 2026 /bin/bash estoque.sh",
            },
            { cmd: "sudo readlink /proc/907/cwd" },
            { out: "/srv/loja" },
            { cmd: "sudo ls -l /proc/907/fd/3" },
            {
              out: "l-wx------ 1 www-data www-data 64 Mar 10 11:32 /proc/907/fd/3 -> /srv/loja/estoque.log",
            },
          ],
        },
        {
          k: "texto",
          text: "`/proc` não está no disco. É o kernel respondendo em forma de arquivos, com uma pasta por processo. `cwd` aponta para a pasta de trabalho, `fd` lista os arquivos abertos e `cmdline` guarda o comando completo, com um byte nulo entre os argumentos: `tr '\\0' ' ' < /proc/907/cmdline` deixa legível. O `sudo` entrou porque o processo é de outra conta.",
        },
        {
          k: "texto",
          text: "O PPID responde quem iniciou. Se é 1, o pai é o systemd: ou o processo é um serviço, ou o pai original já terminou. `systemctl status 907` aceita o PID e diz a qual serviço ele pertence. Se o pai é um `bash`, alguém digitou o comando numa sessão. `ps -ef --forest` desenha a família inteira com recuo, e `pstree -p` faz o mesmo em menos linhas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-mesmo-script-duas-vezes",
            kind: "terminal",
            level: "pratica",
            title: "O mesmo script, duas vezes",
            prompt:
              "O `exporta.sh` está rodando duas vezes, com a mesma conta e a mesma linha de comando. O que trabalha em `/srv/loja` está certo. O que trabalha em `/srv/teste` foi esquecido ligado.\n1. Descubra o PID do esquecido.\n2. Antes de encerrar, guarde a ficha dele em `~/encerrado.txt`, com PID, conta, início e comando: `ps -o pid,user,lstart,cmd -p PID`.\n3. Encerre só ele. O da loja não pode parar nem reiniciar.",
            setup: {
              dirs: [
                { path: "/srv/loja", owner: "ana", group: "ana" },
                { path: "/srv/teste", owner: "ana", group: "ana" },
              ],
              files: {
                "/opt/exporta/exporta.sh": EXPORTA,
                "/etc/systemd/system/exporta-loja.service": exportador(
                  "/srv/loja",
                  "Exporta os pedidos da loja",
                ),
                "/etc/systemd/system/exporta-antigo.service": exportador(
                  "/srv/teste",
                  "Exporta os pedidos",
                ),
              },
              services: [
                { name: "exporta-antigo", active: true, enabled: false },
                { name: "exporta-loja", active: true, enabled: true },
              ],
            },
            goals: [
              {
                name: "O esquecido parou",
                check:
                  "! systemctl is-active -q exporta-antigo && ! pgrep -f '[e]xporta.sh' | xargs -r pwdx | grep -q /srv/teste",
                hint: "`pgrep -af exporta` dá os dois PIDs. `pwdx PID`, ou o `cwd` em `/proc/PID`, separa um do outro.",
              },
              {
                name: "O da loja continua o mesmo, sem ter reiniciado",
                check:
                  'p=$(systemctl show -p MainPID --value exporta-loja); [ "$p" != 0 ] && ps -o lstart= -p $p | grep -q "11:32:05 2026"',
                hint: "Ele foi encerrado ou reiniciado. Use o botão que recomeça o exercício e confira a pasta antes do `kill`.",
              },
              {
                name: "A ficha guardada é a do esquecido, com a hora do início",
                check:
                  'p=$(journalctl -u exporta-antigo -o cat | sed -n "s/^exportando, pid //p" | tail -1); grep -Eq "^ *$p +ana +.*11:32:05 2026 .*exporta\\.sh" /home/ana/encerrado.txt && [ "$(grep -c exporta.sh /home/ana/encerrado.txt)" = 1 ]',
                hint: "Acrescente `> ~/encerrado.txt` ao comando do `ps`. Depois que o processo termina, o `ps` já não tem o que mostrar.",
              },
            ],
            solution: [
              "pgrep -af exporta",
              "pwdx $(pgrep -f exporta.sh)",
              "p=$(pwdx $(pgrep -f exporta.sh) | awk -F: '/teste/ {print $1}')",
              "ps -o pid,user,lstart,cmd -p $p > ~/encerrado.txt",
              "kill $p",
            ],
            hints: [
              "A linha de comando é igual nos dois. O que muda é a pasta de trabalho.",
              "`pgrep -af exporta` lista os PIDs, e `pwdx PID` mostra a pasta de cada um.",
              "Com o PID certo em mãos: primeiro o `ps -o … -p PID > ~/encerrado.txt`, depois `kill PID`.",
            ],
            explain:
              "`pkill -f exporta.sh` teria levado os dois. A ficha parece burocracia até alguém perguntar, no dia seguinte, o que era aquilo e desde quando rodava: depois do `kill`, o `/proc/PID` some junto. Como ele era um serviço, `sudo systemctl stop exporta-antigo` também resolvia, e deixa a parada registrada.",
          },
        },
      ],
    },
    {
      id: "achar-sem-chutar",
      title: "Achar sem chutar",
      covers: ["lx-processos-e-sinais--achar-o-processo-certo"],
      blocks: [
        {
          k: "texto",
          text: "O caminho antigo é `ps aux | grep estoque`, e ele tem um defeito conhecido:",
        },
        {
          k: "terminal",
          title: "O `grep` que se acha",
          lines: [
            { cmd: "ps aux | grep estoque" },
            {
              out: "www-data     907  0.0  0.2   9000  3600 ?        Ss   11:32   0:00 /bin/bash estoque.sh\nana         2544  0.0  0.2   9000  3500 pts/0    S+   14:32   0:00 grep --color=auto estoque",
            },
          ],
        },
        {
          k: "texto",
          text: "Os dois lados do pipe rodam ao mesmo tempo, então o `grep` já é um processo quando o `ps` tira a foto, e a palavra procurada está na linha de comando dele. `pgrep` faz a mesma busca sem se incluir. Só que ele olha o nome do processo, cortado em 15 letras, e não o comando inteiro. Script iniciado com `bash estoque.sh` se chama `bash`. Para procurar no comando todo, use `-f`; para ver o que foi achado, some `-a`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-o-pgrep-acha",
            kind: "prever",
            level: "aquecimento",
            title: "O que o `pgrep` acha?",
            prompt:
              "A listagem mostra o nome do processo, na coluna `COMMAND`, e o comando inteiro, em `CMD`. Escreva o que os três `pgrep` imprimem, um PID por linha, na ordem crescente. Nenhum outro processo da máquina tem `backup` no nome ou no comando.",
            lang: "bash",
            code: "$ ps -eo pid,user,comm,cmd\n    PID USER     COMMAND         CMD\n   2210 ana      python3         /usr/bin/python3 /srv/loja/backup.py\n   2230 root     backup          /bin/bash /usr/local/bin/backup\n   2251 bia      nano            nano /home/bia/backup.txt\n   2260 ana      python3         /usr/bin/python3 /srv/loja/site.py\n\n$ pgrep backup\n$ pgrep -f backup\n$ pgrep -u ana -f backup",
            accept: ["2230\n2210\n2230\n2251\n2210"],
            hints: [
              "Sem `-f`, vale só a coluna `COMMAND`. Em quantas linhas ela traz `backup`?",
              "Com `-f`, vale o comando inteiro, e um editor aberto no arquivo também conta.",
              "São uma linha, depois três, depois uma.",
            ],
            explain:
              "Agora troque `pgrep` por `pkill` e releia a segunda linha: `pkill -f backup` encerraria a cópia, o script do root e o nano da bia, com o texto dela. Rode sempre o `pgrep -af` primeiro, com o mesmo filtro. Só quando a lista for exatamente a que você quer, troque uma letra e encerre.",
          },
        },
        {
          k: "texto",
          text: "Quando o sintoma é lentidão, comece pelo consumo. No `top`, `P` ordena por CPU, `M` por memória e `q` sai. A mesma pergunta numa linha, que dá para guardar num arquivo:",
        },
        {
          k: "terminal",
          title: "Quem mais gasta, e há quanto tempo",
          lines: [
            { cmd: "ps -eo pid,user,ni,stat,etime,%cpu,%mem,cmd --sort=-%cpu | head -3" },
            {
              out: "    PID USER      NI STAT     ELAPSED %CPU %MEM CMD\n   2480 ana        0 Rs      02:59:16 96.0  4.0 /usr/bin/python3 /opt/caixa/fecha_mes.py\n      1 root       0 Ss    3-05:17:33  0.0  0.7 /sbin/init",
            },
          ],
        },
        {
          k: "texto",
          text: "`etime` é o tempo desde o início, em dias-horas:minutos:segundos, e costuma dizer mais que o consumo. Um fechamento de mês com três horas pode ser normal. Um script de dois minutos com três horas, não. Um cuidado: o `%CPU` do `ps` é a média desde que o processo nasceu, e o do `top` é o do último intervalo. Os dois podem discordar sem que nenhum esteja errado.",
        },
      ],
    },
    {
      id: "o-que-a-letra-conta",
      title: "O que a letra conta",
      covers: ["lx-processos-e-sinais--estados", "lx-processos-e-sinais--zumbi-e-orfao"],
      blocks: [
        {
          k: "texto",
          text: "Você mandou encerrar e nada aconteceu. Antes de mandar mais forte, olhe a primeira letra da coluna `STAT`: ela diz se um sinal tem chance de funcionar agora.",
        },
        {
          k: "tabela",
          caption: "A primeira letra do `STAT` e o que esperar de um sinal",
          head: ["Letra", "O que o processo está fazendo", "E o sinal?"],
          rows: [
            ["`R`", "Rodando, ou na fila da CPU", "Chega logo"],
            ["`S`", "Dormindo à espera de algo: rede, relógio, teclado", "Acorda e trata"],
            [
              "`D`",
              "Preso numa operação do kernel, quase sempre disco ou rede",
              "Fica na fila até a operação acabar",
            ],
            [
              "`T`",
              "Parado por alguém, com `Ctrl+Z` por exemplo",
              "TERM espera o CONT; KILL encerra na hora",
            ],
            ["`Z`", "Já terminou. Sobrou a linha na tabela", "Não há a quem entregar"],
          ],
        },
        {
          k: "texto",
          text: "As letras seguintes são detalhes: `s` é líder de sessão, `+` está em primeiro plano, `N` cede a vez. Uma fila de processos em `D` pesa no `load average` com a CPU parada, e o problema a resolver está no disco ou na montagem de rede, não neles.",
        },
        {
          k: "texto",
          text: "O zumbi confunde mais. Quando um processo termina, o kernel guarda o código de saída até o pai ler. Pai bem escrito lê na hora. Se ele não lê, a linha fica:",
        },
        {
          k: "terminal",
          title: "Um zumbi feito de propósito",
          lines: [
            { cmd: "bash -c 'sleep 1 & exec sleep 300' &" },
            { out: "[1] 2549" },
            { cmd: "ps -o pid,ppid,stat,cmd --ppid 2549" },
            {
              out: "    PID    PPID STAT CMD\n   2551    2549 Z    [sleep] <defunct>",
            },
          ],
        },
        {
          k: "texto",
          text: "O `bash` criou um filho e virou outro programa, que nem sabe que tem filho. `kill -9 2551` não dá erro e não muda nada: o processo já acabou, não usa CPU nem memória, só um lugar na tabela. Quem está errado é o pai, 2549. Encerre ou reinicie o pai, e o systemd adota o zumbi, lê o código e a linha some. Um zumbi isolado não faz mal. Uma lista que cresce pode esgotar os PIDs e merece conserto no programa.",
        },
        {
          k: "texto",
          text: "Órfão é o contrário: o pai morreu e o filho está vivo. Outro processo o adota, em geral o PID 1, e ele segue trabalhando como se nada fosse. Não é defeito, mas explica por que um comando que você iniciou aparece com PPID 1 depois que a sessão acabou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-o-sinal-nao-chega",
            kind: "achar-linha",
            level: "pratica",
            title: "Onde o KILL não adianta agora?",
            prompt:
              "O disco `sdc` parou de responder há vinte minutos. Marque as linhas dos processos que continuariam na lista mesmo depois de um `sudo kill -9` com o PID deles.",
            lang: "texto",
            code: "    PID    PPID USER     STAT     ELAPSED CMD\n   2104       1 loja     Ss      04:12:09 /usr/bin/python3 /srv/loja/site.py\n   2310    1432 ana      T          38:20 bash importa.sh\n   2391    1432 root     D          21:47 dd if=/dev/sdc of=/srv/copia.img\n   2402    2398 loja     Z          12:03 [miniatura] <defunct>\n   2417       1 ana      RN         02:58 bash converte.sh\n   2488    2104 loja     S          00:41 /usr/bin/python3 /srv/loja/site.py",
            lines: [4, 5],
            hints: [
              "Procure as duas letras da tabela em que o sinal não tem como agir agora.",
              "Parado com `Ctrl+Z` não é imune: o KILL não depende de o programa acordar.",
            ],
            explain:
              "O `dd` só trata o sinal quando o disco responder ou o kernel desistir da leitura, então a atenção vai para o `sdc`. No zumbi, o PID que interessa é o do pai, 2398. Repare na linha 3: em `T`, um `kill` comum fica esperando o CONT, e o KILL encerra na hora.",
          },
        },
        {
          k: "terminal",
          title: "A listagem do próximo exercício",
          lines: [
            { cmd: "ps -u loja -o pid,ppid,user,stat,etime,cmd" },
            {
              out: "    PID    PPID USER     STAT     ELAPSED CMD\n   1980       1 loja     Ss    1-02:10:44 /usr/bin/python3 /srv/loja/fila.py\n   1996    1980 loja     S     1-02:10:40 /srv/loja/miniaturas\n   2041    1996 loja     Z       06:12:19 [converte] <defunct>\n   2077    1996 loja     Z       03:40:02 [converte] <defunct>\n   2093    1996 loja     S          00:03 /srv/loja/converte foto-812.jpg\n   2112    1996 loja     Z       01:15:37 [converte] <defunct>",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "em-que-pid-voce-age",
            kind: "numero",
            level: "pratica",
            title: "Em que PID você age?",
            prompt:
              "O alerta avisou que há zumbis se acumulando nesta máquina. Com a listagem acima, escreva o PID do processo que precisa ser corrigido ou reiniciado para eles sumirem.",
            answer: 1996,
            tolerance: 0,
            unit: "PID",
            hints: [
              "Que coluna diz quem deveria ter lido o código de saída deles?",
              "Os três zumbis têm o mesmo PPID.",
            ],
            explain:
              "É o `miniaturas`: ele abre um `converte` por foto e nunca lê o resultado. Reiniciar limpa a lista de hoje, e amanhã ela volta, então o conserto de verdade é no código dele. Um dos `converte` ainda está trabalhando, o que é um bom motivo para esperar a foto terminar.",
          },
        },
      ],
    },
    {
      id: "pedir-antes-de-arrancar",
      title: "Pedir antes de arrancar",
      covers: ["lx-processos-e-sinais--sinais"],
      blocks: [
        {
          k: "texto",
          text: "`kill` é um nome infeliz: o comando entrega um sinal, e quase todo sinal pode ser tratado pelo programa. Um banco que recebe TERM termina as transações, grava e sai. Com KILL, o programa nem fica sabendo: o kernel o remove onde ele estiver.",
        },
        {
          k: "tabela",
          caption: "Os sinais do dia a dia",
          head: ["Sinal", "Número", "Como chega", "O que costuma causar"],
          rows: [
            ["TERM", "15", "`kill PID`", "Encerramento limpo, se o programa tratar"],
            ["INT", "2", "`Ctrl+C`", "Parecido, para quem está em primeiro plano"],
            [
              "HUP",
              "1",
              "O terminal fechou, ou `kill -HUP PID`",
              "Encerra; muitos serviços releem a configuração",
            ],
            ["KILL", "9", "`kill -9 PID`", "Fim imediato, sem gravar"],
            [
              "STOP e CONT",
              "19 e 18",
              "`kill -STOP PID`, `kill -CONT PID`",
              "Pausa, sem o programa opinar, e retoma",
            ],
          ],
        },
        {
          k: "texto",
          text: "A ordem segura é TERM, espera, e KILL só se ele não saiu. A espera é a parte que todo mundo pula. Dez segundos depois do TERM, o processo ainda na lista pode estar gravando. Veja se ele está avançando: o arquivo cresce? O tempo de CPU muda? Um KILL nessa hora corta a gravação no meio, e você troca um processo lento por um arquivo pela metade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-fila-e-o-surdo",
            kind: "terminal",
            level: "pratica",
            title: "Um demora, o outro não ouve",
            prompt:
              "Dois programas da ana precisam sair: `fila.sh` e `painel.sh`. Ao receber TERM, o `fila.sh` grava os pedidos da memória em `/srv/fila/pendentes.txt`, um a cada dois segundos, e a última linha do arquivo é `fim`. O `painel.sh` não tem nada a gravar, e ignora o TERM. Encerre os dois sem perder pedido. Se cortar a gravação no meio, recomece o exercício: a memória não volta.",
            setup: {
              dirs: [{ path: "/srv/fila", owner: "ana", group: "ana" }],
              files: {
                "/opt/loja/fila.sh": `#!/bin/bash
# Ao receber TERM, grava o que está na memória e sai.
gravar() {
  for n in 811 812 813 814 815 816; do
    echo "pedido $n" >> /srv/fila/pendentes.txt
    sleep 2
  done
  echo fim >> /srv/fila/pendentes.txt
  exit 0
}
trap gravar TERM
while true; do sleep 1; done
`,
                "/opt/loja/painel.sh": `#!/bin/bash
trap '' TERM INT HUP
while true; do sleep 1; done
`,
                "/etc/systemd/system/fila.service": servicoDaAna(
                  "Fila de pedidos",
                  "/opt/loja/fila.sh",
                ),
                "/etc/systemd/system/painel.service": servicoDaAna(
                  "Painel da loja",
                  "/opt/loja/painel.sh",
                ),
              },
              services: [
                { name: "fila", active: true, enabled: false },
                { name: "painel", active: true, enabled: false },
              ],
            },
            goals: [
              {
                name: "O `fila.sh` terminou",
                check: "! pgrep -f '[f]ila.sh' > /dev/null",
                hint: "`pgrep -af fila` mostra o PID. Depois do TERM ele leva uns doze segundos para sair: use `sleep 5` e olhe de novo.",
              },
              {
                name: "Os seis pedidos foram gravados até o fim",
                check:
                  '[ "$(cat /srv/fila/pendentes.txt)" = "$(printf \'pedido %s\\n\' 811 812 813 814 815 816; echo fim)" ]',
                hint: "Enquanto `cat /srv/fila/pendentes.txt` cresce, ele está trabalhando. Se o processo já saiu e falta o `fim`, houve corte: recomece.",
              },
              {
                name: "O `painel.sh` terminou",
                check: "! pgrep -f '[p]ainel.sh' > /dev/null",
                hint: "Você já pediu com TERM e ele continua em `S`, sem mudar nada. Agora o `-9` se justifica.",
              },
            ],
            solution: [
              "pgrep -af loja",
              "pkill -f fila.sh",
              "pkill -f painel.sh",
              "sleep 5",
              "cat /srv/fila/pendentes.txt",
              "sleep 10",
              "pgrep -af loja",
              "pkill -9 -f painel.sh",
            ],
            hints: [
              "Mande TERM para os dois e observe por alguns segundos antes de decidir qualquer coisa.",
              "`sleep 5` faz o relógio da máquina andar. O arquivo de um deles cresce. O outro não muda.",
              "Quando `pgrep -af loja` mostrar só o `painel.sh`, use `pkill -9 -f painel.sh`.",
            ],
            explain:
              "Os dois pareciam iguais cinco segundos depois do TERM. O que separou um do outro foi olhar o efeito: um arquivo crescendo. O `systemctl stop` automatiza essa espera, com TERM primeiro e KILL depois de 90 segundos, se a unidade não disser outro prazo.",
          },
        },
        {
          k: "texto",
          text: "Quem chamou o programa fica sabendo como ele acabou pelo código de saída. Morto por sinal, o shell devolve 128 mais o número: 143 é TERM, 137 é KILL, 130 é `Ctrl+C`. Um 137 que ninguém mandou merece uma busca em `journalctl -k`: quando a memória acaba, o kernel escolhe um processo e manda KILL.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-codigo-de-saida",
            kind: "prever",
            level: "desafio",
            title: "Com que código cada um saiu?",
            prompt:
              "O `wait` espera o processo terminar e devolve o código dele. Nas duas últimas partes, o `bash -c` manda TERM para si mesmo. Escreva as quatro linhas dos `echo`, sem os avisos que o bash manda para a saída de erros.",
            lang: "bash",
            code: 'sleep 60 &\nkill $!\nwait $!\necho "a: $?"\n\nsleep 60 &\nkill -9 $!\nwait $!\necho "b: $?"\n\nbash -c \'trap "exit 4" TERM; kill $$; sleep 1; exit 0\'\necho "c: $?"\n\nbash -c \'trap "" TERM; kill $$; exit 0\'\necho "d: $?"',
            accept: ["a: 143\nb: 137\nc: 4\nd: 0"],
            hints: [
              "Os dois primeiros morrem pelo sinal: some 128 ao número dele.",
              '`trap "exit 4" TERM` trata o sinal e escolhe a saída. `trap "" TERM` ignora, e o script segue.',
            ],
            explain:
              "O 143 aparece quando o programa não tratou o TERM. Se tratou, o código é o que ele escolheu, e um encerramento limpo costuma sair com 0. Por isso 143 num serviço que deveria gravar antes de sair é uma pista: o tratamento não está lá.",
          },
        },
      ],
    },
    {
      id: "dois-trabalhos-um-teclado",
      title: "Vários trabalhos, um teclado",
      covers: ["lx-processos-e-sinais--trabalhos-do-shell"],
      blocks: [
        {
          k: "texto",
          text: "Um `&` no fim da linha põe o comando em segundo plano e devolve o cursor. Se você esqueceu do `&`, `Ctrl+Z` suspende o que está na frente, em estado `T`, e `bg` o faz continuar atrás. `fg` traz de volta para a frente, e aí o `Ctrl+C` volta a valer para ele.",
        },
        {
          k: "terminal",
          title: "A lista de trabalhos desta sessão",
          lines: [
            { cmd: "jobs -l" },
            {
              out: "[1]-  2549 Running                 bash converte.sh videos &\n[2]+  2590 Running                 bash confere.sh &",
            },
          ],
        },
        {
          k: "texto",
          text: "O número entre colchetes é do trabalho, e o seguinte é o PID. Com `%` na frente, o número do trabalho serve em `fg %1`, `bg %1`, `kill %1` e `wait %1`. O `+` marca o trabalho atual, que é o alvo quando você não diz qual. Essa numeração pertence ao shell que criou a lista. Em outra janela, `%1` é outra coisa ou nada, e lá só o PID serve.",
        },
        {
          k: "texto",
          text: "`wait` sem argumento segura o cursor até todos terminarem. Num script é ele que permite começar dois lotes juntos e só seguir quando ambos acabarem. `wait PID` ainda devolve o código daquele processo, e é assim que você descobre qual dos dois falhou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-teclado-de-volta",
            kind: "lacunas",
            level: "aquecimento",
            title: "O teclado de volta",
            prompt:
              "A conversão foi iniciada sem `&` e prendeu o terminal. Complete a sessão com o comando ou o símbolo que falta em cada espaço.",
            lang: "bash",
            template:
              "$ bash converte.sh videos\n^Z\n[1]+  Stopped                 bash converte.sh videos\n\n$ {{1}}          # a conversão continua, em segundo plano\n[1]+ bash converte.sh videos &\n\n$ bash confere.sh {{2}}   # este já nasce em segundo plano\n[2] 2590\n\n$ {{3}}          # pede para o confere.sh sair, pelo número do trabalho\n\n$ {{4}}          # segura o cursor até a conversão terminar, sem trazê-la para a frente",
            blanks: [
              { accept: ["bg", "bg %1", "bg 1", "bg %+", "bg %%", "bg %"] },
              { accept: ["&"] },
              {
                accept: [
                  "kill %2",
                  "kill -TERM %2",
                  "kill -15 %2",
                  "kill -SIGTERM %2",
                  "kill -s TERM %2",
                  "kill -s SIGTERM %2",
                ],
              },
              { accept: ["wait", "wait %1", "wait %2 %1", "wait %1 %2"] },
            ],
            hints: [
              "Segundo plano em inglês é background: o comando são as duas iniciais das partes da palavra.",
              "O número do trabalho leva `%` na frente. Sem ele, o `kill` entenderia o PID 2.",
              "O último é o comando que espera os filhos do shell.",
            ],
            explain:
              "Esquecer o `%` tem consequência: `kill 2` fala com o processo de PID 2, que é do kernel, e por sorte a sua conta não tem permissão. Como `root`, evite números curtos sem conferir.",
          },
        },
      ],
    },
    {
      id: "sair-sem-derrubar",
      title: "Sair sem derrubar",
      covers: ["lx-processos-e-sinais--sobreviver-ao-logout"],
      blocks: [
        {
          k: "texto",
          text: "Quando a conexão cai, o terminal deixa de existir e o shell recebe HUP. Antes de sair, o `bash` repassa o HUP a todos os trabalhos da lista, e quem não trata o sinal morre. O `&` não protege disso. Se você digita `exit`, com a configuração de fábrica, o `bash` não manda o HUP, e daí vem a confusão: ontem sobreviveu ao `exit`, hoje a rede caiu e a carga foi junto.",
        },
        {
          k: "tabela",
          caption: "Três proteções, da mais simples à mais confortável",
          head: ["Comando", "O que faz", "O que falta"],
          rows: [
            [
              "`nohup comando > saida.log 2>&1 &`",
              "O programa já nasce ignorando o HUP",
              "Só vale para o que você ainda vai iniciar",
            ],
            [
              "`disown -h %1`",
              "O shell não repassa o HUP a um trabalho já iniciado",
              "A saída continua presa ao terminal que vai sumir",
            ],
            [
              "`tmux new -s carga`",
              "Um terminal que mora no servidor e guarda a tela",
              "Precisa ter sido aberto antes",
            ],
          ],
        },
        {
          k: "texto",
          text: "No `tmux`, `Ctrl+b` e depois `d` sai deixando tudo rodando, `tmux ls` lista as sessões e `tmux attach -t carga` volta à mesma tela, de qualquer computador. Prefira ele quando for acompanhar o trabalho, ou quando o programa faz perguntas. O `nohup` serve para o comando que não precisa de você.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O que precisa rodar sempre vira serviço",
          text: "Nenhuma das três sobrevive a um reinício da máquina, e nenhuma religa o programa se ele cair. Elas são para a tarefa de uma vez. Coleta, site e fila são assunto do systemd, na próxima aula.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-carga-de-uma-hora",
            kind: "terminal",
            level: "pratica",
            title: "A carga de uma hora",
            prompt:
              "`~/carga.sh` leva uma hora, e o seu Wi-Fi cai toda tarde. Comece a carga agora, uma vez só, de modo que:\n- ela rode em segundo plano;\n- a queda da conexão não a encerre;\n- a saída comum e a de erros vão para `~/carga.log`.\nO `tmux` não roda nesta máquina simulada. Se errar, encerre a cópia que ficou antes de começar outra.",
            setup: {
              files: {
                "/home/ana/carga.sh": {
                  mode: "0755",
                  content: `#!/bin/bash
for i in $(seq 1 720); do
  echo "lote $i de 720"
  if [ $((i % 2)) -eq 1 ]; then echo "lote $i: 2 linhas recusadas" >&2; fi
  sleep 5
done
`,
                },
              },
            },
            goals: [
              {
                name: "Uma carga está rodando, e só uma",
                check: `[ "$(echo ${CARGA} | wc -w)" = 1 ]`,
                hint: "`pgrep -af carga.sh` mostra quantas estão no ar. Se houver duas, encerre uma com `kill`.",
              },
              {
                name: "A queda da conexão não a derruba",
                check: `p=${CARGA}; [ "$(echo $p | wc -w)" = 1 ] || exit 1; [ "$(ps -o ppid= -p $p | tr -d ' ')" = 1 ] || [ "$(ps -o tty= -p $p | tr -d ' ')" = "?" ] || [ "$(lab jobs)" = 0 ] || { lab ran 'nohup .*carga[.]sh' && [ "$(readlink /proc/$p/fd/0)" = /dev/null ]; } || lab ran 'disown.*-h|trap +(""|'"''"') .*HUP'`,
                hint: "Só com `&`, o `bash` repassa o HUP a ela quando a conexão cai. O `nohup` vem antes do comando; o `disown -h`, depois.",
              },
              {
                name: "A saída e os erros chegam a `~/carga.log`",
                check:
                  "grep -qx 'lote 1 de 720' /home/ana/carga.log && { grep -qx 'lote 1: 2 linhas recusadas' /home/ana/carga.log || lab ran 'nohup .*carga[.]sh *> *[^ ]*carga[.]log *&'; }",
                hint: "São dois canais. `> ~/carga.log` leva um; o que leva o outro para o mesmo lugar?",
              },
            ],
            solution: ["nohup ./carga.sh > ~/carga.log 2>&1 &", "sleep 6", "tail -2 ~/carga.log"],
            hints: [
              "Junte três peças numa linha: quem ignora o HUP, para onde vai a saída e o `&`.",
              "`2>&1` vem depois do `>`. Sem nenhum redirecionamento, o `nohup` escreve num arquivo chamado `nohup.out`.",
              "`nohup ./carga.sh > ~/carga.log 2>&1 &`",
            ],
            explain:
              "Amanhã você entra de novo e acompanha com `tail -f ~/carga.log`. Repare que `jobs` virá vazio: a lista morreu com a sessão antiga, e quem acha a carga é `pgrep -af carga`.",
          },
        },
      ],
    },
    {
      id: "ceder-a-vez-e-ter-teto",
      title: "Ceder a vez, e ter teto",
      covers: ["lx-processos-e-sinais--prioridade-e-limites"],
      blocks: [
        {
          k: "texto",
          text: "O fechamento do mês gasta a CPU inteira e não pode ser encerrado. Dá para pedir que ele ceda. A gentileza, `nice`, vai de -20, que passa na frente, a 19, que espera todo mundo. O normal é 0. `nice -n 10 comando` já inicia gentil, e `renice -n 10 -p PID` muda quem está rodando.",
        },
        {
          k: "terminal",
          title: "Para baixo pode, para cima não",
          lines: [
            { cmd: "nice -n 10 bash importa.sh &" },
            { out: "[1] 2594" },
            { cmd: "renice -n 15 -p 2594" },
            { out: "2594 (process ID) old priority 10, new priority 15" },
            { cmd: "renice -n 5 -p 2594" },
            {
              out: "renice: failed to set priority for 2594 (process ID): Permission denied",
            },
          ],
        },
        {
          k: "texto",
          text: "Conta comum só aumenta a gentileza; diminuir, em geral, pede `root`. E ela é relativa. Com a CPU sobrando, um processo em 19 roda na mesma velocidade. Ela também só vale entre processos do mesmo grupo de escalonamento, que costuma ser a sua sessão ou o serviço. Dois serviços do systemd ficam em grupos separados, e entre eles quem decide é o peso escrito na unidade, `CPUWeight=`.",
        },
        {
          k: "texto",
          text: "`chrt -p PID` mostra a política de escalonamento. Quase tudo é `SCHED_OTHER`, a comum, em que a gentileza conta. `SCHED_FIFO` e `SCHED_RR` são de tempo real e passam na frente de qualquer processo comum: um laço infinito ali pode deixar a máquina sem responder.",
        },
        {
          k: "texto",
          text: "O outro ajuste é um teto. Cada processo pode abrir um número limitado de arquivos, e conexão de rede conta como arquivo. Quem passa recebe `Too many open files`. `ulimit -Sn` mostra o limite `soft`, o que está valendo, e `ulimit -Hn` o `hard`, até onde a conta pode subir sozinha. O ajuste vale para aquele shell e para o que ele iniciar. Para valer em todo login, a linha vai em `/etc/security/limits.conf`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "arquivos-demais",
            kind: "quiz",
            level: "pratica",
            title: "Arquivos demais",
            prompt:
              "O serviço `loja`, iniciado pelo systemd no boot, registra `Too many open files` nas horas de pico. `/proc/PID/limits` mostra 1024 em `Max open files`, na coluna do limite `soft`. O programa está certo, só tem muitos clientes. O que resolve?",
            options: [
              {
                text: "Pôr `loja soft nofile 8192` em `/etc/security/limits.conf` e reiniciar o serviço",
                correct: false,
                feedback:
                  "Esse arquivo é lido no login, por um módulo do PAM. O serviço não passa por login nenhum.",
              },
              {
                text: "Rodar `ulimit -n 8192` no seu terminal e depois `systemctl restart loja`",
                correct: false,
                feedback:
                  "O limite passa de pai para filho. O pai do serviço é o systemd, e não o seu shell: o `systemctl` só faz um pedido a ele.",
              },
              {
                text: "Subir o limite na unidade do serviço, com `LimitNOFILE=8192`, e reiniciar",
                correct: true,
                feedback:
                  "Quem inicia o serviço é quem define o limite dele. Depois confira em `/proc/PID/limits`, com o PID novo.",
              },
              {
                text: "Usar `renice -n -10` no processo, para ele atender e fechar as conexões antes",
                correct: false,
                feedback:
                  "Prioridade de CPU não muda quantos arquivos ele pode abrir. No pico, as conexões estão abertas ao mesmo tempo.",
              },
            ],
            hints: [
              "O limite é herdado. Quem é o pai desse processo?",
              "O `limits.conf` age numa sessão aberta com login. Um serviço abre sessão?",
            ],
            explain:
              "O caminho do diagnóstico é sempre `/proc/PID/limits`, porque mostra o que vale para aquele processo, seja qual for o arquivo que alguém editou. Se o número de arquivos abertos só cresce e nunca desce, subir o teto adia o problema: aí o programa está esquecendo de fechar.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "quatro-processos-nenhum-reinicio",
    kind: "terminal",
    level: "desafio",
    title: "Quatro processos, nenhum reinício",
    prompt:
      "A máquina está lenta e ninguém pode reiniciá-la. Os quatro processos abaixo são da conta `ana`:\n- `coletor.sh` foi desativado, mas volta segundos depois de cada `kill`. Pare de vez, e grave em `~/plantao.txt` uma linha `pai=` com o nome do script que o recriava.\n- `importa.sh` está parado desde que alguém apertou `Ctrl+Z`. Ele precisa continuar de onde estava e terminar: a última linha de `/srv/importa/andamento.txt` será `pronto`.\n- `fecha_mes.py` precisa continuar, sem reiniciar, com gentileza 10 ou mais.\n- `antigo.sh` não serve a ninguém e não obedece ao TERM. Encerre.\nO SSH e os outros serviços da máquina ficam como estão.",
    setup: {
      dirs: [
        { path: "/srv/coletor", owner: "ana", group: "ana" },
        { path: "/srv/importa", owner: "ana", group: "ana" },
      ],
      files: {
        "/opt/coletor/vigia.sh": `#!/bin/bash
while true; do
  bash /opt/coletor/coletor.sh
  sleep 1
done
`,
        "/opt/coletor/coletor.sh": `#!/bin/bash
while true; do
  date +%T >> /srv/coletor/leituras.txt
  sleep 5
done
`,
        "/opt/importa/importa.sh": `#!/bin/bash
cd /srv/importa
echo 'lote 1 de 2' > andamento.txt
kill -STOP $$   # faz o papel do Ctrl+Z que alguém apertou
echo 'lote 2 de 2' >> andamento.txt
echo pronto >> andamento.txt
echo 'importacao concluida'
`,
        "/opt/antigo/antigo.sh": `#!/bin/bash
trap '' TERM
while true; do sleep 1; done
`,
        "/etc/systemd/system/precos.service": servicoDaAna(
          "Coleta de precos",
          "/opt/coletor/vigia.sh",
        ),
        "/etc/systemd/system/importa.service": servicoDaAna(
          "Importa o catalogo",
          "/opt/importa/importa.sh",
        ),
        "/etc/systemd/system/antigo.service": servicoDaAna(
          "Painel antigo",
          "/opt/antigo/antigo.sh",
        ),
      },
      processes: [
        {
          pid: 2480,
          user: "ana",
          command: "/usr/bin/python3 /opt/caixa/fecha_mes.py",
          cpu: 96,
          mem: 4,
        },
      ],
      services: [
        { name: "precos", active: true, enabled: false },
        { name: "importa", active: true, enabled: false },
        { name: "antigo", active: true, enabled: false },
      ],
    },
    goals: [
      {
        name: "O `coletor.sh` parou e não volta",
        check:
          "! pgrep -f '[c]oletor/(coletor|vigia)' > /dev/null && sleep 4 && ! pgrep -f '[c]oletor/(coletor|vigia)' > /dev/null",
        hint: "Ele volta com outro PID, então alguém o recria. `ps -o ppid= -p PID` leva a esse alguém.",
      },
      {
        name: "O plantão registra quem o recriava",
        check:
          "grep -Eqx '[[:space:]]*pai[[:space:]]*=[[:space:]]*(.*/)?vigia(\\.sh)?[[:space:]]*' /home/ana/plantao.txt",
        hint: "Olhe o comando do pai com `ps -o cmd= -p PPID`. A linha tem a forma `pai=nome.sh`.",
      },
      {
        name: "A importação continuou e terminou",
        check:
          '[ "$(cat /srv/importa/andamento.txt)" = "$(printf \'lote 1 de 2\\nlote 2 de 2\\npronto\')" ] && journalctl -u importa -o cat | grep -qx "importacao concluida"',
        hint: "A letra `T` no `STAT` é de parado. Existe um sinal que faz continuar, e não é o TERM.",
      },
      {
        name: "O fechamento do mês continua, com gentileza 10 ou mais",
        check:
          '[ "$(ps -o ni= -p 2480 | tr -d " ")" -ge 10 ] && ps -o args= -p 2480 | grep -q fecha_mes.py',
        hint: "`renice` muda quem já está rodando. Confira com `ps -o pid,ni,cmd -p PID`.",
      },
      {
        name: "O `antigo.sh` foi encerrado",
        check: "! pgrep -f '[a]ntigo.sh' > /dev/null",
        hint: "Ele ignora o TERM de propósito e não grava nada. Depois de pedir e esperar, qual sinal não pode ser ignorado?",
      },
      {
        name: "O SSH e o cron continuam no ar",
        check: "systemctl is-active -q ssh && systemctl is-active -q cron",
        hint: "Alguma coisa a mais foi encerrada. Recomece e use um filtro mais estreito, conferido antes com `pgrep -af`.",
      },
    ],
    solution: [
      "ps -o pid,ppid,stat,ni,cmd -u ana",
      "p=$(pgrep -f coletor/coletor.sh)",
      "ps -o cmd= -p $(ps -o ppid= -p $p)",
      "echo 'pai=vigia.sh' > ~/plantao.txt",
      "pkill -f vigia.sh",
      "pkill -CONT -f importa.sh",
      "renice -n 10 -p 2480",
      "pkill -f antigo.sh",
      "sleep 5",
      "pkill -9 -f antigo.sh",
      "sleep 3",
      "ps -o pid,ppid,stat,ni,cmd -u ana",
    ],
    hints: [
      "Comece por uma foto de tudo: `ps -o pid,ppid,stat,ni,cmd -u ana`. Ela já traz o estado, o pai e a gentileza dos quatro.",
      "Para o que volta, encerre o pai, e não o filho. Para o que está em `T`, mande CONT.",
      "`renice -n 10 -p 2480` para o fechamento. Para o surdo, TERM, `sleep 5` e só então `-9`.",
    ],
    explain:
      "Nenhum dos quatro pedia o mesmo remédio, e a foto do começo já dava as respostas: o PPID do que voltava, o `T` do que estava parado, o `NI` em 0 do que disputava a CPU. O `vigia.sh` faz à mão o que um serviço faz com uma linha, e é assim que se chega ao processo que ninguém consegue encerrar.",
  },
  recap: [
    "Antes de encerrar, junte a ficha: PID, pai, conta, início, pasta. `ps -o` e `/proc/PID` respondem, e tudo some com o processo.",
    "`pgrep` compara o nome, e `-f` compara o comando inteiro. Rode o `pgrep -af` antes de trocar por `pkill`.",
    "`D` espera o kernel, `Z` já acabou: nos dois, mandar mais forte não ajuda. No zumbi, quem importa é o pai.",
    "TERM, esperar olhando o efeito, e só então KILL. 143 é TERM, 137 é KILL.",
    "`&` não protege da queda da conexão. `nohup` ou `tmux` antes, `disown -h` depois.",
    "`renice` faz ceder a CPU sem encerrar, e só conta quando há disputa. Limite de arquivos de serviço fica na unidade.",
  ],
};
