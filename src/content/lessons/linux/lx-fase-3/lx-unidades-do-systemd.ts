import type { Lesson } from "@/domain/lesson";

// Conferido em: systemd.unit(5), systemd.service(5), systemd.exec(5), systemd.resource-control(5),
// systemd.socket(5), systemctl(1) e systemd-analyze(1) do Ubuntu 24.04 (systemd 255). A conta do freio
// segue `ratelimit.c` da v255: a partida de número burst + 1 é recusada se cair no intervalo contado
// da primeira.
const COLETA_SH = `#!/bin/bash
# uso: coleta.sh CIDADE (le estacoes.txt da pasta atual)
set -e
[ $# -eq 1 ] || { echo "uso: coleta.sh CIDADE (recebi: $*)" >&2; exit 2; }
estacao=$(grep "^$1 " estacoes.txt | cut -d' ' -f2)
echo "coletando de $1, estacao $estacao"
while true; do
  echo "$1 temperatura 29.4"
  sleep 60
done
`;

const COLETA_SERVICE = `[Unit]
Description=Coleta de temperatura
After=network.target

[Service]
User=coleta
ExecStart=cd /srv/coleta && ./coleta.sh sao-luis >> /var/log/coleta.log
MemoriaMax=100M

[Install]
WantedBy=multi-user.target
`;

const VITRINE_SERVICE = `[Unit]
Description=Vitrine da loja
After=network.target

[Service]
User=www-data
WorkingDirectory=/srv/vitrine
ExecStart=/usr/bin/python3 -m http.server 8080
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target
`;

const PAINEL_SH = `#!/bin/bash
set -eu
cd /var/lib/painel
: "$SENHA_BANCO"
echo "inicio $(date +%T)" >> partidas.txt
exec python3 -m http.server "$PORTA"
`;

export const lesson: Lesson = {
  topicId: "lx-unidades-do-systemd",
  opening:
    "A unidade foi copiada de um fórum e funcionou de primeira: `Restart=always`, `RestartSec=3`. Na noite em que o banco saiu do ar, o programa caiu e voltou a cada três segundos, das 23h às 7h. Foram mais de nove mil partidas, todas como `root`, todas escrevendo a mesma mensagem no log. O systemd tem um freio para isso, e ele estava ligado. Por que não freou?",
  goal: "No fim você escreve a unidade de um programa seu, com conta própria, um freio que funciona e teto de memória, confere o arquivo antes de instalar, e muda um serviço de pacote sem tocar no arquivo dele.",
  chapters: [
    {
      id: "tres-secoes",
      title: "Três seções e um lugar",
      covers: ["lx-unidades-do-systemd--anatomia"],
      blocks: [
        {
          k: "texto",
          text: "Um programa que mora num `tmux` depende de alguém lembrar o comando. A unidade é esse comando por escrito, com as respostas às perguntas que o systemd faz: o que é, como rodar, quem o chama no boot.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/systemd/system/coleta.service",
          code: "[Unit]\nDescription=Coleta de temperatura\nAfter=network.target\n\n[Service]\nUser=coleta\nWorkingDirectory=/srv/coleta\nExecStart=/srv/coleta/coleta.sh sao-luis\n\n[Install]\nWantedBy=multi-user.target",
          notes: [
            {
              from: 1,
              to: 3,
              text: "O que é e como se relaciona com as outras. A descrição é o texto que aparece no `status` e no journal.",
            },
            {
              from: 5,
              to: 8,
              text: "Como rodar. Sem `User=`, o programa roda como `root`.",
            },
            {
              from: 10,
              to: 11,
              text: "Só o `enable` lê esta parte: é ela que diz em que alvo criar o link. Sem ela, a unidade fica `static`.",
            },
          ],
        },
        {
          k: "texto",
          text: "As suas unidades moram em `/etc/systemd/system`. As que vieram em pacote, em `/usr/lib/systemd/system`, e ali você não edita: a próxima atualização troca o arquivo e a sua mudança some sem aviso. O systemd guarda na memória o que leu, então toda vez que um arquivo nasce ou muda, rode `sudo systemctl daemon-reload`. Ele relê os arquivos e não reinicia nada. O programa que já estava rodando segue com as regras antigas até um `restart`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "monte-o-esqueleto",
            kind: "lacunas",
            level: "aquecimento",
            title: "Monte o esqueleto",
            prompt:
              "O programa `/opt/fila/fila.sh` precisa rodar com a conta `fila`, iniciar depois do banco e subir no boot de um servidor sem tela. Complete a unidade e, abaixo dela, o comando que vem antes do primeiro `enable --now`.",
            lang: "texto",
            template:
              "[Unit]\nDescription=Fila de pedidos\nWants=banco.service\n{{1}}=banco.service\n\n[{{2}}]\n{{3}}=fila\nExecStart=/opt/fila/fila.sh\n\n[Install]\nWantedBy={{4}}\n\n$ sudo systemctl {{5}}",
            blanks: [
              { accept: ["After"] },
              { accept: ["Service"] },
              { accept: ["User"] },
              { accept: ["multi-user.target"] },
              { accept: ["daemon-reload"] },
            ],
            hints: [
              "`Wants=` já puxa o banco. Falta a diretiva que manda esperar.",
              "A seção do meio tem o nome do tipo da unidade. O alvo é o do boot com rede e serviços, sem tela gráfica.",
              "O último comando faz o systemd reler os arquivos de unidade.",
            ],
            explain:
              "Maiúscula conta: `after=` é uma diretiva desconhecida, e o systemd segue sem ela. Diretiva na seção errada tem o mesmo destino, e é assim que uma unidade que parece certa roda como `root` ou sem freio.",
          },
        },
      ],
    },
    {
      id: "nao-ha-shell-ali",
      title: "Não há shell ali",
      covers: ["lx-unidades-do-systemd--execstart-nao-e-shell"],
      blocks: [
        {
          k: "texto",
          text: "`ExecStart=` parece uma linha de terminal e não é. O systemd separa as palavras e executa o primeiro item, entregando o resto como argumentos. `|`, `>`, `&&` e `~` quem interpreta é o shell, e não há shell no caminho. Veja o que o programa recebeu quando alguém tentou guardar a saída num arquivo:",
        },
        {
          k: "terminal",
          title: "O sinal de maior virou argumento",
          lines: [
            { cmd: "systemctl cat coleta | grep ExecStart" },
            { out: "ExecStart=/srv/coleta/coleta.sh sao-luis >> /var/log/coleta.log" },
            { cmd: "journalctl -u coleta -o cat -n 4 | head -2" },
            {
              out: "Started coleta.service - Coleta de temperatura.\nuso: coleta.sh CIDADE (recebi: sao-luis >> /var/log/coleta.log)",
            },
          ],
        },
        {
          k: "tabela",
          caption: "O que você faria no shell e onde isso vai na unidade",
          head: ["No terminal", "Na unidade"],
          rows: [
            ["`cd /srv/coleta`", "`WorkingDirectory=/srv/coleta`"],
            [
              "`>> /var/log/coleta.log 2>&1`",
              "Nada: a saída vai para o journal. Se precisar do arquivo, `StandardOutput=append:/var/log/coleta.log`",
            ],
            ["`export CIDADE=sao-luis`", "`Environment=CIDADE=sao-luis`"],
            ["`a | b`, `a && b`, laços", "Um script, chamado pelo caminho absoluto"],
          ],
        },
        {
          k: "texto",
          text: "O outro engano é o nome errado. Uma diretiva que o systemd não conhece vira um aviso no journal e é ignorada. O serviço sobe, e você só descobre que o limite de memória não existia no dia em que precisar dele. `systemd-analyze verify /etc/systemd/system/coleta.service` lê o arquivo sem iniciar nada, aponta a linha da diretiva desconhecida e avisa se o programa não existe ou não é executável. Saída vazia é o que você quer ver.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-coleta-que-pensa-que-e-shell",
            kind: "terminal",
            level: "pratica",
            title: "A unidade que pensa que é shell",
            prompt:
              "Alguém escreveu `/etc/systemd/system/coleta.service` como quem digita no terminal, e ela não sobe. Conserte a unidade, sem mudar o `coleta.sh`.\n- O serviço fica no ar com a conta `coleta`, e o programa lê o `estacoes.txt` da pasta `/srv/coleta`.\n- As leituras aparecem em `journalctl -u coleta`.\n- O limite de memória de 100 MB, que a pessoa quis pôr, passa a valer.\n- `systemd-analyze verify` não reclama de nada.",
            setup: {
              users: [{ name: "coleta", uid: 991 }],
              files: {
                "/srv/coleta/coleta.sh": { mode: "0755", content: COLETA_SH },
                "/srv/coleta/estacoes.txt": "sao-luis SLZ1\nbelem BEL4\n",
                "/etc/systemd/system/coleta.service": COLETA_SERVICE,
              },
              services: [{ name: "coleta", active: true, enabled: true }],
            },
            goals: [
              {
                name: "O serviço está no ar, com a conta `coleta`",
                check:
                  'systemctl is-active -q coleta && [ "$(systemctl show -p User --value coleta)" = coleta ] && systemctl restart coleta && sleep 2 && systemctl is-active -q coleta',
                hint: "`systemctl status coleta` mostra o que ele tentou executar. O `cd` não é um programa: que diretiva faz o papel dele?",
              },
              {
                name: "As leituras chegam ao journal, com a estação certa",
                check:
                  "systemctl restart coleta && sleep 2 && journalctl -u coleta -o cat -n 3 | grep -qx 'coletando de sao-luis, estacao SLZ1' && journalctl -u coleta -o cat -n 3 | grep -qx 'sao-luis temperatura 29.4'",
                hint: "O programa precisa receber só a cidade. O `>>` e o que vem depois saem da linha: o systemd já guarda a saída.",
              },
              {
                name: "O limite de 100 MB está valendo",
                check:
                  '[ "$(systemctl show -p MemoryMax --value coleta)" = 104857600 ] || [ "$(systemctl show -p MemoryMax --value coleta)" = 100000000 ]',
                hint: "`systemctl show -p MemoryMax coleta` responde `infinity` quando não há limite. Os nomes das diretivas são em inglês.",
              },
              {
                name: "`systemd-analyze verify` sai limpo",
                check:
                  '[ -s /etc/systemd/system/coleta.service ] && [ -z "$(systemd-analyze verify /etc/systemd/system/coleta.service 2>&1)" ]',
                hint: "Rode `systemd-analyze verify /etc/systemd/system/coleta.service` e leia a linha apontada.",
              },
              {
                name: "O `coleta.sh` continua o mesmo",
                check:
                  "grep -q '^\\[ \\$# -eq 1 \\]' /srv/coleta/coleta.sh && grep -q 'estacoes.txt | cut' /srv/coleta/coleta.sh && ! grep -q '^cd ' /srv/coleta/coleta.sh",
                hint: "O programa está certo. O conserto cabe na unidade.",
              },
            ],
            solution: [
              "systemctl status coleta",
              "systemd-analyze verify /etc/systemd/system/coleta.service",
              "sudo sed -i -e 's|^ExecStart=.*|ExecStart=/srv/coleta/coleta.sh sao-luis|' -e '/^ExecStart=/i WorkingDirectory=/srv/coleta' -e 's/^MemoriaMax/MemoryMax/' /etc/systemd/system/coleta.service",
              "systemd-analyze verify /etc/systemd/system/coleta.service",
              "sudo systemctl daemon-reload",
              "sudo systemctl restart coleta",
              "journalctl -u coleta -n 3",
            ],
            hints: [
              "Abra com `sudo nano /etc/systemd/system/coleta.service`. São duas linhas a corrigir e uma a acrescentar.",
              "`WorkingDirectory=/srv/coleta` no lugar do `cd`, e `ExecStart=` só com o caminho absoluto do script e a cidade.",
              "`MemoriaMax` vira `MemoryMax`. Salve, rode `sudo systemctl daemon-reload` e `sudo systemctl restart coleta`.",
            ],
            explain:
              "`/bin/bash -c 'cd /srv/coleta && …'` também funcionaria, e aí há um shell porque você pediu um. Use quando precisar mesmo; na maioria das vezes a diretiva pronta é mais curta e o `status` mostra o programa pelo nome.",
          },
        },
      ],
    },
    {
      id: "quando-esta-iniciado",
      title: "Quando está iniciado?",
      covers: ["lx-unidades-do-systemd--tipos"],
      blocks: [
        {
          k: "texto",
          text: "`Type=` responde uma pergunta só: em que momento o systemd pode dizer que o serviço iniciou, liberar quem esperava com `After=` e devolver o seu cursor. Escolha pelo comportamento do programa, e não pelo que estava na unidade que você copiou.",
        },
        {
          k: "tabela",
          caption: "Quando cada tipo conta como iniciado",
          head: ["Tipo", "Iniciou quando", "Se errar a escolha"],
          rows: [
            [
              "`simple`, o padrão",
              "O processo nasceu, antes mesmo de executar o programa",
              "`start` diz que deu certo até para um arquivo que não existe",
            ],
            [
              "`exec`",
              "O programa foi executado de fato",
              "Raramente erra: é o `simple` com essa conferência",
            ],
            [
              "`oneshot`",
              "O programa terminou",
              "Num programa que não termina, o `start` fica esperando",
            ],
            [
              "`notify`",
              "O programa avisou que está pronto",
              "Sem o aviso, o systemd espera, desiste e encerra",
            ],
            [
              "`forking`",
              "O processo original saiu e deixou um filho",
              "Num programa que fica na frente, o `start` trava até estourar o tempo",
            ],
          ],
        },
        {
          k: "texto",
          text: "Uma tarefa `oneshot` que termina bem aparece como `inactive (dead)`, o que assusta quem não espera. Se o efeito dela permanece, como uma regra de firewall carregada, acrescente `RemainAfterExit=yes`: a unidade fica `active (exited)`, e o `stop` passa a ter sentido.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-tipo-e-este-programa",
            kind: "associar",
            level: "pratica",
            title: "Que tipo é este programa?",
            prompt: "Ligue cada programa ao `Type=` que descreve o comportamento dele.",
            pairs: [
              {
                left: "Ajusta as tabelas do banco e sai. O site só pode subir depois",
                right: "`oneshot`",
              },
              {
                left: "Leva 20 segundos lendo o disco e tem código para dizer ao systemd que já atende",
                right: "`notify`",
              },
              {
                left: "Servidor antigo: cria uma cópia de si em segundo plano e o original sai",
                right: "`forking`",
              },
              {
                left: "Fica na frente o tempo todo, e o `start` precisa acusar se o arquivo não executar",
                right: "`exec`",
              },
              {
                left: "Fica na frente o tempo todo, e ninguém escreveu a linha do tipo",
                right: "`simple`",
              },
            ],
            hints: [
              "Separe em dois grupos: quem fica rodando na frente e quem não fica.",
              "Entre os dois últimos, a diferença é o que acontece quando o arquivo não pode ser executado.",
            ],
            explain:
              "Para um programa seu, `exec` costuma ser a melhor escolha, e o próprio manual a recomenda sobre o `simple`. `forking` ficou para programas antigos: se o seu tem uma opção para não ir para segundo plano, use a opção e fique com `exec`.",
          },
        },
      ],
    },
    {
      id: "o-freio-que-nao-freou",
      title: "O freio que não freou",
      covers: ["lx-unidades-do-systemd--reinicio-com-freio"],
      blocks: [
        {
          k: "texto",
          text: "`Restart=on-failure` traz o programa de volta quando ele sai com erro, é morto por um sinal como KILL ou estoura um prazo. Se ele sai com 0, ou se você dá `systemctl stop`, fica parado. Um `kill` comum, com TERM, também conta como saída limpa: para testar a volta, use `kill -9` no PID principal. `Restart=always` volta até depois do 0, e serve para programa que nunca deveria terminar.",
        },
        {
          k: "texto",
          text: "Sem mais nada, a espera entre a queda e a nova partida é de 100 milissegundos. `RestartSec=5s` dá tempo para o banco voltar e poupa o log. E há o freio, na seção `[Unit]`: `StartLimitBurst=` diz quantas partidas cabem num intervalo, e `StartLimitIntervalSec=` diz o tamanho dele. O padrão é 5 partidas em 10 segundos. A partida seguinte dentro do intervalo é recusada, e a unidade para em `failed`.",
        },
        {
          k: "terminal",
          title: "O freio padrão, sem `RestartSec=`",
          lines: [
            { cmd: "journalctl -u envio -n 4" },
            {
              out: "Mar 10 14:32:53 lab systemd[1]: envio.service: Scheduled restart job, restart counter is at 5.\nMar 10 14:32:53 lab systemd[1]: envio.service: Start request repeated too quickly.\nMar 10 14:32:53 lab systemd[1]: envio.service: Failed with result 'exit-code'.\nMar 10 14:32:53 lab systemd[1]: Failed to start envio.service - Envio de pedidos.",
            },
          ],
        },
        {
          k: "pense",
          question:
            "Na noite da abertura, `RestartSec=3` e o freio padrão. O programa caía assim que nascia. Quantas partidas cabiam em 10 segundos?",
          answer:
            "Quatro: nos segundos 0, 3, 6 e 9. A sexta só viria no segundo 15, fora do intervalo, então o freio nunca contou o bastante. Quem aumenta a espera precisa aumentar o intervalo junto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-conta-do-freio",
            kind: "numero",
            level: "pratica",
            title: "A conta do freio",
            prompt:
              "Um programa leva 1 segundo para descobrir que o banco não responde e sair com erro. A unidade tem `Restart=on-failure`, `RestartSec=5s` e `StartLimitBurst=5`. Contando da primeira partida como segundo zero, em que segundo ele tentaria a sexta partida?",
            answer: 30,
            tolerance: 0,
            unit: "s",
            hints: [
              "De uma partida até a seguinte passam a vida do programa e a espera.",
              "São 6 segundos por volta. Quantas voltas há entre a primeira partida e a sexta?",
              "Cinco voltas de 6 segundos.",
            ],
            explain:
              "Para o freio agir, `StartLimitIntervalSec=` precisa passar de 30 com folga: 60 ou 120 servem. Com os 10 segundos de fábrica, ele tentaria para sempre. A conta geral é o número de partidas vezes a soma da espera com o tempo que o programa leva para cair.",
          },
        },
        {
          k: "texto",
          text: "Quando o freio age, até o seu `start` é recusado enquanto o intervalo não passa. Leia a causa no journal, conserte, e rode `sudo systemctl reset-failed envio` antes do `start`: ele zera a contagem. E não use o reinício para esconder um defeito: um serviço que volta sozinho vinte vezes por dia aparece verde no painel e perde o trabalho em cada queda. O contador `restart counter is at` no journal conta essa história.",
        },
      ],
    },
    {
      id: "conta-pasta-e-segredo",
      title: "Conta, pasta e segredo",
      covers: ["lx-unidades-do-systemd--usuario-e-ambiente"],
      blocks: [
        {
          k: "texto",
          text: "O programa invadido pode fazer tudo o que a conta dele pode. Dê a cada serviço uma conta sem senha e sem shell, com `sudo useradd --system --shell /usr/sbin/nologin coleta` e `User=coleta`. Ou escreva `DynamicUser=yes`, e o systemd cria uma conta temporária na partida e a desfaz na parada.",
        },
        {
          k: "texto",
          text: "Essa conta não pode gravar quase em lugar nenhum, e é o que você quer. Para os dados dela, `StateDirectory=coleta` cria `/var/lib/coleta` com o dono certo a cada partida, sem `mkdir` e `chown` num roteiro à parte. Há irmãs para log e cache, `LogsDirectory=` e `CacheDirectory=`.",
        },
        {
          k: "texto",
          text: "O serviço também não lê o seu `~/.bashrc` nem o `/etc/profile`. As variáveis dele vêm de `Environment=`, na unidade, ou de `EnvironmentFile=`, que aponta para um arquivo com um `NOME=valor` por linha.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Senha em `Environment=` é pública dentro da máquina",
          text: "Qualquer conta lê com `systemctl show`, e o arquivo da unidade costuma estar aberto para leitura. Num `EnvironmentFile=` de dono `root` e modo 600 ela não aparece ali, porque quem abre o arquivo é o systemd, antes de trocar de conta. Ainda assim a variável passa para todos os processos que o programa iniciar. O manual recomenda `LoadCredential=`, que entrega o segredo num arquivo só para o serviço, quando o programa souber ler de arquivo.",
        },
        {
          k: "pense",
          question:
            "O script roda perfeito quando você o chama no terminal, e como serviço diz que não achou o arquivo ou o comando. O que mudou entre os dois?",
          answer:
            "Quase tudo em volta dele. A conta é outra, a pasta inicial é `/`, o `PATH` traz só as pastas do sistema, e nenhuma variável do seu login existe. Para reproduzir no terminal, tire o seu ambiente do caminho: `sudo -u coleta env -i PATH=/usr/bin:/bin /srv/coleta/coleta.sh sao-luis`, a partir de `/`. Se falhar igual, você já pode consertar sem reiniciar o serviço a cada tentativa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-unidade-do-forum",
            kind: "achar-linha",
            level: "pratica",
            title: "A unidade do fórum",
            prompt:
              "O programa `envia` fica em primeiro plano e escreve na saída comum. Quem adaptou a unidade queria mandar a saída para o log do sistema, esperar 5 segundos entre as tentativas e desistir depois de 5 partidas em um minuto. Marque as linhas que não fazem o que a pessoa quis, ou que expõem o que não deviam.",
            lang: "texto",
            code: "[Unit]\nDescription=Envia os pedidos para o parceiro\nAfter=network.target\n\n[Service]\nType=forking\nUser=envio\nEnvironment=CIDADE=sao-luis\nEnvironment=SENHA_API=troque-me\nExecStart=/opt/envio/envia --lote 50 | logger\nRestart=on-failure\nRestartSec=5s\nStartLimitIntervalSec=60s\n\n[Install]\nWantedBy=multi-user.target",
            lines: [6, 9, 10, 13],
            hints: [
              "Compare o tipo com o comportamento do programa, descrito no enunciado.",
              "Uma linha fala com um shell que não existe. Outra está certa, mas na seção errada.",
              "São quatro. A última é um segredo à vista.",
            ],
            explain:
              "A linha 13 é a mais traiçoeira: em `[Service]` ela é desconhecida, o systemd avisa no journal e segue com os 10 segundos de fábrica. As consertadas: sem `Type=` ou com `exec`, a senha num `EnvironmentFile=` fechado, `ExecStart=` sem o `| logger`, e o freio em `[Unit]`.",
          },
        },
      ],
    },
    {
      id: "mudar-sem-tocar",
      title: "Mudar sem tocar no original",
      covers: ["lx-unidades-do-systemd--systemctl-edit"],
      blocks: [
        {
          k: "texto",
          text: "O serviço de um pacote está quase bom, e você quer mudar uma linha. `sudo systemctl edit vitrine` abre um arquivo vazio e grava só a sua diferença em `/etc/systemd/system/vitrine.service.d/override.conf`. O original continua do pacote e recebe as atualizações dele; a sua parte se soma por cima. Ao sair do editor ele já faz o `daemon-reload`, e falta só o `restart`. O complemento também leva o nome da seção.",
        },
        {
          k: "texto",
          text: "A soma tem uma regra por diretiva. As de valor único, como `MemoryMax=`, ficam com a última lida. As que aceitam lista, como `After=` e `Environment=`, acumulam. `ExecStart=` também acumula, e um serviço comum não aceita dois comandos. Por isso, para trocar o comando, a primeira linha vem vazia: ela limpa a lista.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/systemd/system/vitrine.service.d/override.conf",
          code: "[Service]\nExecStart=\nExecStart=/opt/vitrine/serve --porta 9090",
        },
        {
          k: "texto",
          text: "Pode haver vários complementos na mesma pasta, e eles são lidos em ordem alfabética do nome. Para saber o que vale, não some de cabeça: `systemctl cat vitrine` mostra os arquivos na ordem em que foram lidos, e `systemd-delta` lista tudo o que foi modificado na máquina. `sudo systemctl revert vitrine` apaga os complementos e volta ao original.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-soma-dos-tres-arquivos",
            kind: "prever",
            level: "pratica",
            title: "A soma dos três arquivos",
            prompt:
              "Com estes três arquivos, com que valores o serviço roda? Escreva quatro linhas, só com os valores: a conta, a porta, o limite de memória e o `Restart`.",
            lang: "texto",
            code: "$ systemctl cat vitrine\n# /usr/lib/systemd/system/vitrine.service\n[Service]\nUser=www-data\nExecStart=/opt/vitrine/serve --porta 8080\nMemoryMax=100M\nRestart=on-failure\n\n# /etc/systemd/system/vitrine.service.d/90-memoria.conf\n[Service]\nMemoryMax=300M\nRestart=always\n\n# /etc/systemd/system/vitrine.service.d/override.conf\n[Service]\nExecStart=\nExecStart=/opt/vitrine/serve --porta 9090\nMemoryMax=200M",
            accept: ["www-data\n9090\n200M\nalways"],
            hints: [
              "O que nenhum complemento cita continua como no original.",
              "`MemoryMax=` aparece três vezes. Qual arquivo foi lido por último?",
            ],
            explain:
              "Alguém criou o `90-memoria.conf` esperando ganhar por causa do 90. Só que o `9` vem antes do `o` na ordem alfabética, e o `override.conf` fala por último. `systemctl cat` já mostra nessa ordem: leia de baixo para cima.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "outra-porta-sem-tocar-no-pacote",
            kind: "terminal",
            level: "pratica",
            title: "Outra porta, mesmo pacote",
            prompt:
              "A `vitrine` veio de um pacote e responde na porta 8080. Ela precisa passar para a 9090, e na próxima atualização do pacote a mudança tem de continuar valendo.\n- `http://localhost:9090` responde, e a 8080 fica livre.\n- O arquivo do pacote, `/usr/lib/systemd/system/vitrine.service`, não muda.\n- Guarde só a diferença, num complemento, e não uma cópia da unidade inteira em `/etc`: a cópia deixaria de receber as correções do pacote.",
            setup: {
              files: {
                "/usr/lib/systemd/system/vitrine.service": VITRINE_SERVICE,
                "/srv/vitrine/index.html": "vitrine no ar\n",
              },
              services: [{ name: "vitrine", active: true, enabled: true }],
            },
            goals: [
              {
                name: "A vitrine responde na 9090, e a 8080 está livre",
                check:
                  "curl -fs localhost:9090 | grep -q 'vitrine no ar' && ! ss -Hltn 'sport = :8080' | grep -q . && systemctl is-active -q vitrine",
                hint: "Depois do complemento, falta `daemon-reload` (o `systemctl edit` já faz) e `restart`. Se o systemd recusar por ter dois `ExecStart=`, falta a linha vazia.",
              },
              {
                name: "O arquivo do pacote está como veio",
                check:
                  "grep -qx 'ExecStart=/usr/bin/python3 -m http.server 8080' /usr/lib/systemd/system/vitrine.service && [ \"$(wc -l < /usr/lib/systemd/system/vitrine.service)\" = 13 ]",
                hint: "Desfaça a mudança em `/usr/lib`. O seu lugar é `/etc/systemd/system/vitrine.service.d/`.",
              },
              {
                name: "A mudança é um complemento, só com a diferença",
                check:
                  "ls /etc/systemd/system/vitrine.service.d/*.conf > /dev/null 2>&1 && [ ! -e /etc/systemd/system/vitrine.service ] && ! cat /etc/systemd/system/vitrine.service.d/*.conf | grep -Eq '^(User|WantedBy|Description)='",
                hint: "O complemento leva `[Service]`, o `ExecStart=` vazio e o novo. O resto vem do original.",
              },
            ],
            solution: [
              "sudo mkdir -p /etc/systemd/system/vitrine.service.d",
              "printf '[Service]\\nExecStart=\\nExecStart=/usr/bin/python3 -m http.server 9090\\n' | sudo tee /etc/systemd/system/vitrine.service.d/override.conf",
              "sudo systemctl daemon-reload",
              "sudo systemctl restart vitrine",
              "systemctl cat vitrine",
              "curl localhost:9090",
            ],
            hints: [
              "Veja o comando de hoje com `systemctl cat vitrine`. Depois, `sudo systemctl edit vitrine` abre o complemento no `nano`.",
              "Três linhas: `[Service]`, `ExecStart=` vazio e `ExecStart=` com o comando inteiro e a porta nova.",
              "Salve com `Ctrl+O` e Enter, saia com `Ctrl+X` e rode `sudo systemctl restart vitrine`.",
            ],
            explain:
              "`systemctl edit --full` faria a cópia inteira. Ela funciona hoje e congela a unidade: quando o pacote trouxer uma correção, a sua cópia continua ganhando, sem aviso.",
          },
        },
      ],
    },
    {
      id: "teto-e-porta",
      title: "Teto para tudo, e uma porta que chama",
      covers: [
        "lx-unidades-do-systemd--limites-de-recursos",
        "lx-unidades-do-systemd--ativacao-por-socket",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um vazamento de memória num serviço pequeno derruba o banco ao lado, porque quem escolhe a vítima é o kernel. O teto na unidade põe a culpa no lugar certo. `MemoryMax=300M` faz o corte acontecer dentro daquele serviço, e com `Restart=on-failure` ele volta zerado. `CPUQuota=50%` vale meia CPU; duas CPUs inteiras são 200%. `TasksMax=` limita processos e threads, e `LimitNOFILE=`, os arquivos abertos.",
        },
        {
          k: "texto",
          text: "Para escolher o número, meça antes. O `status` traz o uso atual e o pico na linha `Memory`, e `systemd-cgtop` mostra os serviços ordenados por consumo, ao vivo. Um teto colado no pico normal vira queda no primeiro dia de movimento.",
        },
        {
          k: "texto",
          text: "O último recurso muda quem segura a porta. Numa unidade `.socket`, com `ListenStream=8500`, o systemd abre a porta no boot e o programa fica parado. Quando chega a primeira conexão, ele inicia o `.service` de mesmo nome e entrega a porta já aberta. O programa precisa saber recebê-la. Serve para o que se usa pouco, e também para não perder conexão durante um reinício: elas esperam na fila.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/systemd/system/relatorio.socket",
          code: "[Unit]\nDescription=Porta do relatorio\n\n[Socket]\nListenStream=8500\n\n[Install]\nWantedBy=sockets.target",
          notes: [
            {
              from: 5,
              text: "Só o número vale para todos os endereços da máquina. `127.0.0.1:8500` aceita apenas conexões de dentro dela.",
            },
            {
              from: 8,
              text: "Quem se habilita é o `.socket`. O `relatorio.service` pode ficar sem `[Install]`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-porta-que-nao-fecha",
            kind: "quiz",
            level: "pratica",
            title: "A porta que não fecha",
            prompt:
              "Você rodou `sudo systemctl stop relatorio.service` para liberar a porta 8500. O serviço está `inactive`, e o `sudo ss -tlnp` ainda mostra a 8500 em `LISTEN`, com o processo `systemd`, PID 1. O que fazer?",
            options: [
              {
                text: "Parar também o `relatorio.socket`, que é quem abriu a porta",
                correct: true,
                feedback:
                  "E use `disable --now` nele, se a porta não deve voltar no próximo boot. Só o serviço parado seria iniciado de novo na primeira conexão.",
              },
              {
                text: "Esperar alguns minutos, até o kernel soltar a porta do processo encerrado",
                correct: false,
                feedback:
                  "Essa espera existe para conexões que acabaram de fechar. Aqui há um dono vivo escutando, e ele não vai sair sozinho.",
              },
              {
                text: "Mascarar o `relatorio.service`, para nada conseguir iniciar o programa",
                correct: false,
                feedback:
                  "A primeira conexão derruba o próprio `relatorio.socket` em `failed`. A porta fecha pelo erro, e não por decisão sua.",
              },
              {
                text: "Rodar `daemon-reload`, porque o systemd ficou com a unidade antiga na memória",
                correct: false,
                feedback:
                  "Nenhum arquivo mudou. O systemd está fazendo exatamente o que a unidade manda.",
              },
            ],
            hints: [
              "Quem aparece como dono da porta não é o seu programa.",
              "Que tipo de unidade faz o systemd escutar no lugar de alguém?",
            ],
            explain:
              "`systemctl list-units --type=socket` lista as portas que o systemd segura. É a primeira coisa a olhar quando uma porta aparece aberta em nome do PID 1 e o serviço dela está parado.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "do-tmux-para-o-boot",
    kind: "terminal",
    level: "desafio",
    title: "Do `tmux` para o boot",
    prompt:
      "O painel roda há meses num `tmux`, com `sudo`. Escreva `/etc/systemd/system/painel.service` para `/opt/painel/painel.sh`, que fica em primeiro plano e grava em `/var/lib/painel`. Não mude o script.\n- Roda com a conta `painel`, que já existe e está sem nenhuma permissão especial.\n- A pasta `/var/lib/painel` é criada pelo systemd na partida.\n- A porta e a senha vêm de `/etc/painel/painel.env`. Esse arquivo continua legível só pelo `root`, e a senha não aparece na unidade.\n- Volta sozinho 5 segundos depois de uma queda, e desiste quando passar de 5 partidas em 2 minutos.\n- Teto de 200 MB de memória.\n- Está no ar na porta 8080 e sobe no boot.",
    setup: {
      users: [{ name: "painel", uid: 991 }],
      files: {
        "/opt/painel/painel.sh": { mode: "0755", content: PAINEL_SH },
        "/etc/painel/painel.env": {
          mode: "0600",
          content: "PORTA=8080\nSENHA_BANCO=troque-esta\n",
        },
      },
    },
    goals: [
      {
        name: "O painel responde na 8080 e sobe no boot",
        check:
          "systemctl is-active -q painel && systemctl is-enabled -q painel && curl -fs localhost:8080/partidas.txt | grep -q '^inicio '",
        hint: "`systemctl status painel` e `journalctl -u painel` dizem onde parou. Uma variável vazia costuma ser o `EnvironmentFile=` que faltou.",
      },
      {
        name: "Roda com a conta `painel`, e a pasta nasce com ela",
        check:
          '[ "$(systemctl show -p User --value painel)" = painel ] && systemctl stop painel && rm -rf /var/lib/painel && systemctl start painel && sleep 1 && systemctl is-active -q painel && [ "$(stat -c %U /var/lib/painel)" = painel ]',
        hint: "Se alguém apagar `/var/lib/painel`, a próxima partida precisa criá-la com o dono certo. Há uma diretiva que faz isso.",
      },
      {
        name: "A porta e a senha vêm do `painel.env`, que segue fechado",
        check:
          '[ "$(stat -c %U:%a /etc/painel/painel.env)" = root:600 ] && systemctl cat painel > /tmp/u.txt && ! grep -q "troque-esta" /tmp/u.txt && [ -z "$(getfacl -cp /etc/painel/painel.env | grep :painel:)" ] && sed -i "s/^PORTA=.*/PORTA=8090/" /etc/painel/painel.env && systemctl restart painel && sleep 1 && curl -fs localhost:8090/partidas.txt | grep -q "^inicio "',
        hint: "O systemd lê o arquivo como `root` antes de trocar de conta. Não precisa abrir a leitura para ninguém, nem copiar os valores: mudou a porta no arquivo, muda na próxima partida.",
      },
      {
        name: "Volta 5 segundos depois de cair, e não antes",
        check:
          "systemctl reset-failed painel; systemctl kill -s KILL painel; sleep 3; ! systemctl is-active -q painel && sleep 4 && systemctl is-active -q painel",
        hint: "Teste com `sudo systemctl kill -s KILL painel`, `sleep 7` e `systemctl status painel`. São duas diretivas: se volta, e quanto espera.",
      },
      {
        name: "O freio está onde o systemd lê, com 5 partidas em 2 minutos",
        check:
          "systemctl cat painel | tr -d ' \\t' | awk '/^\\[/ {s=$0} s==\"[Unit]\"' > /tmp/unit.txt; grep -Eq '^StartLimitIntervalSec=(120(s|sec|second|seconds)?|2(m|min|minute|minutes))$' /tmp/unit.txt && { grep -qx 'StartLimitBurst=5' /tmp/unit.txt || ! grep -q '^StartLimitBurst=' /tmp/unit.txt; }",
        hint: "As duas diretivas começam com `StartLimit` e ficam em `[Unit]`. Em `[Service]`, `StartLimitIntervalSec=` é ignorada, e o `verify` avisa.",
      },
      {
        name: "Teto de 200 MB, e o arquivo passa no `verify`",
        check:
          'm=$(systemctl show -p MemoryMax --value painel); { [ "$m" = 209715200 ] || [ "$m" = 200000000 ]; } && [ -z "$(systemd-analyze verify /etc/systemd/system/painel.service 2>&1)" ]',
        hint: "`systemctl show -p MemoryMax painel` mostra o que vale. `systemd-analyze verify` aponta nome errado e seção errada.",
      },
      {
        name: "O `painel.sh` continua o mesmo",
        check:
          "[ \"$(wc -l < /opt/painel/painel.sh)\" = 6 ] && grep -qx 'cd /var/lib/painel' /opt/painel/painel.sh && grep -qx ': \"$SENHA_BANCO\"' /opt/painel/painel.sh",
        hint: "O script está certo. Tudo o que falta cabe na unidade.",
      },
    ],
    solution: [
      "cat /opt/painel/painel.sh",
      "cat > painel.service <<'FIM'",
      "[Unit]",
      "Description=Painel da loja",
      "After=network.target",
      "StartLimitIntervalSec=2min",
      "StartLimitBurst=5",
      "",
      "[Service]",
      "Type=exec",
      "User=painel",
      "StateDirectory=painel",
      "EnvironmentFile=/etc/painel/painel.env",
      "ExecStart=/opt/painel/painel.sh",
      "Restart=on-failure",
      "RestartSec=5s",
      "MemoryMax=200M",
      "",
      "[Install]",
      "WantedBy=multi-user.target",
      "FIM",
      "sudo install -m 644 painel.service /etc/systemd/system/painel.service",
      "systemd-analyze verify /etc/systemd/system/painel.service",
      "sudo systemctl daemon-reload",
      "sudo systemctl enable --now painel",
      "sudo systemctl kill -s KILL painel",
      "sleep 7",
      "systemctl status painel",
    ],
    hints: [
      "Comece pelo esqueleto de três seções, com `User=` e `ExecStart=`, e suba. Depois some uma exigência por vez, com `verify`, `daemon-reload` e `restart` entre elas.",
      "Uma diretiva por linha do pedido: `StateDirectory=`, `EnvironmentFile=`, `Restart=`, `RestartSec=`, `MemoryMax=`. O freio são mais duas, em `[Unit]`.",
      "`StateDirectory=painel` leva só o nome, sem `/var/lib`. O intervalo do freio é `StartLimitIntervalSec=2min`.",
    ],
    explain:
      "Compare com a unidade da abertura: a conta não é `root`, a espera e o intervalo combinam, e um vazamento morre dentro dos 200 MB. Aqui o freio foi conferido pelo que está escrito. Na sua máquina, prove os dois lados: mate o processo e veja voltar, depois estrague a configuração e veja a unidade parar em `failed`.",
  },
  recap: [
    "`[Unit]` diz o que é e a ordem, `[Service]` diz como rodar, `[Install]` diz quem chama no boot. Mudou o arquivo, `daemon-reload`.",
    "`ExecStart=` não passa por shell. Rode `systemd-analyze verify` antes de instalar: diretiva errada é só ignorada.",
    "`Type=` descreve o programa: `exec` para quem fica na frente, `oneshot` para quem termina, `notify` para quem avisa.",
    "O intervalo do freio precisa passar de partidas vezes (espera mais tempo até cair).",
    "Conta própria, `StateDirectory=` para os dados, e segredo fora de `Environment=`.",
    "Unidade de pacote se muda com `systemctl edit`. Para trocar o comando, `ExecStart=` vazio antes do novo.",
  ],
};
