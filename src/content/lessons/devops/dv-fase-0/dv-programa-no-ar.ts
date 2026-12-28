import type { Lesson, ShellSetup } from "@/domain/lesson";

const cartao = (o: { descricao: string; conta: string; roteiro: string; volta?: string }) =>
  `[Unit]
Description=${o.descricao}

[Service]
User=${o.conta}
ExecStart=/opt/balsa/${o.roteiro}
Restart=${o.volta ?? "on-failure"}
RestartSec=2

[Install]
WantedBy=multi-user.target
`;

const CARTAO = cartao({
  descricao: "Venda de bilhete",
  conta: "bilhete",
  roteiro: "bilhete.sh",
});

const PARTIDA = `#!/bin/bash
source /etc/balsa/bilhete.conf
cd "/srv/bilhete/versoes/$VERSAO" || exit 1
exec python3 -m http.server "$PORTA" --bind 127.0.0.1
`;

const ARQUIVOS = {
  "/opt/balsa/bilhete.sh": { mode: "0755", content: PARTIDA },
  "/etc/balsa/bilhete.conf": "PORTA=8080\nVERSAO=1.4.0\n",
  "/srv/bilhete/versoes/1.4.0/index.html": "bilhete 1.4.0\n",
  "/srv/bilhete/versoes/1.4.0/versao": "1.4.0\n",
  "/srv/bilhete/versoes/1.4.0/saude": "ok\n",
};

/** Tudo pronto, menos a conta e o cartão, que está pela metade na pasta da pessoa. */
const SEM_CARTAO: ShellSetup = {
  files: {
    ...ARQUIVOS,
    "/home/ana/bilhete.service": cartao({
      descricao: "Venda de bilhete",
      conta: "PREENCHA",
      roteiro: "bilhete.sh",
      volta: "PREENCHA",
    }),
  },
};

/** Dois defeitos em fila: o roteiro sem `x` esconde o número de versão digitado errado. */
const DUAS_QUEBRAS: ShellSetup = {
  users: [{ name: "bilhete", uid: 991 }],
  files: {
    ...ARQUIVOS,
    "/opt/balsa/bilhete.sh": { mode: "0644", content: PARTIDA },
    "/etc/balsa/bilhete.conf": "PORTA=8080\nVERSAO=1.40\n",
    "/etc/systemd/system/bilhete.service": CARTAO,
  },
  services: [{ name: "bilhete", active: false, enabled: true }],
};

/** Um programa de teste esquecido prende a 8080 e responde `ok` a qualquer pedido. */
const INTRUSO: ShellSetup = {
  users: [
    { name: "bilhete", uid: 991 },
    { name: "embarque", uid: 990 },
  ],
  files: {
    ...ARQUIVOS,
    "/etc/systemd/system/bilhete.service": CARTAO,
    "/etc/systemd/system/embarque.service": cartao({
      descricao: "Conferencia no cais",
      conta: "embarque",
      roteiro: "embarque.sh",
    }),
    "/opt/balsa/embarque.sh": {
      mode: "0755",
      content:
        "#!/bin/bash\ncd /srv/embarque/versoes/3.1.0 || exit 1\nexec python3 -m http.server 8082 --bind 127.0.0.1\n",
    },
    "/srv/embarque/versoes/3.1.0/versao": "3.1.0\n",
    "/srv/embarque/versoes/3.1.0/saude": "ok\n",
    "/home/ana/teste-velho/responde.py": "# responde ok a qualquer pedido\n",
  },
  services: [
    { name: "bilhete", active: false, enabled: false },
    { name: "embarque", active: true, enabled: true },
  ],
  processes: [
    { pid: 2210, user: "ana", command: "python3 /home/ana/teste-velho/responde.py 8080" },
  ],
  ports: [{ proto: "tcp", port: 8080, address: "127.0.0.1", process: "python3", pid: 2210 }],
};

export const lesson: Lesson = {
  topicId: "dv-programa-no-ar",
  opening:
    "A Bia ligou o `bilhete` pelo terminal, viu a página abrir e fechou o notebook para almoçar. O site caiu no mesmo segundo. Na volta ela ligou de novo e deixou a janela aberta, com um papel colado na tela: não fechar. Funcionou por onze dias, até faltar luz. Quem deveria estar segurando esse programa de pé, se não é a janela da Bia?",
  goal: "No fim você põe um programa no ar como serviço, com conta própria, faz ele voltar sozinho depois de um reinício, acha no registro a linha que explica uma queda e tira da porta um programa esquecido.",
  chapters: [
    {
      id: "termina-ou-fica",
      title: "Há programa que termina e programa que fica",
      covers: ["dv-programa-no-ar--termina-ou-fica"],
      blocks: [
        {
          k: "texto",
          text: "O `ls` faz o trabalho dele e termina. Um serviço fica rodando, à espera de pedidos. Programa em execução se chama processo, e o sistema dá um número a cada um: o PID. Com `ps aux` você lista todos, e o `grep` deixa só os que interessam.",
        },
        {
          k: "terminal",
          title: "O processo do bilhete, com dono e número",
          lines: [
            { cmd: "ps aux | grep http.server" },
            {
              out: "bilhete      936  0.0  0.2   9000  3600 ?        Ss   11:32   0:00 python3 -m http.server 8080 --bind 127.0.0.1\nana         1435  0.0  0.2   9000  3500 pts/0    S+   14:32   0:00 grep --color=auto http.server",
            },
          ],
        },
        {
          k: "texto",
          text: "A primeira coluna é o dono, a segunda é o PID e o fim da linha é o comando que o iniciou. A segunda linha é o próprio `grep`, que apareceu na lista porque também estava rodando: ignore. Para encerrar um processo, `kill` e o número: `kill 936` pede que ele termine, e o programa ainda pode arrumar as coisas antes de sair. `kill -9 936` encerra na hora, sem dar essa chance: deixe para quando o pedido comum não foi atendido. O sistema só obedece se o processo for seu; para os outros, `sudo`.",
        },
        {
          k: "texto",
          text: "Quando você inicia um programa pela sua janela, ele fica preso a ela. Fechar a janela costuma levar o programa junto. Pior é o caso contrário: ele sobrevive esquecido, sem ninguém saber de onde veio, e ocupa um lugar que vai fazer falta. Nenhum dos dois serve para vender passagem.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-janela-que-nao-fecha",
            kind: "quiz",
            level: "aquecimento",
            title: "A janela que não fecha",
            prompt:
              "O papel colado na tela da Bia dizia para não fechar a janela. Suponha que todos obedeçam. O que continua sem solução?",
            options: [
              {
                text: "Nada: com a janela aberta, o programa fica no ar enquanto for preciso",
                correct: false,
                feedback:
                  "Até a primeira falta de luz, a primeira atualização que reinicia a máquina ou o primeiro erro que derrube o programa.",
              },
              {
                text: "Se o programa cair ou a máquina reiniciar, ninguém o liga de novo",
                correct: true,
                feedback:
                  "A janela mantém o programa vivo, e não o traz de volta. Falta alguém que vigie, e uma pessoa não serve para isso.",
              },
              {
                text: "O programa fica mais lento, porque divide a janela com quem digita",
                correct: false,
                feedback:
                  "Os dois rodam separados. Digitar em outra janela não rouba nada relevante do serviço.",
              },
              {
                text: "Só a Bia poderia usar o site, já que o programa está na janela dela",
                correct: false,
                feedback:
                  "O programa atende quem chegar pela porta dele. Quem o iniciou não muda isso.",
              },
            ],
            hints: ["Pense na noite em que faltou luz. A janela estava aberta."],
            explain:
              "O que falta é um programa que inicie os outros, vigie e religue. Em grande parte dos Linux de servidor ele se chama systemd, e é o assunto do meio da aula.",
          },
        },
      ],
    },
    {
      id: "pedir-e-ouvir",
      title: "Uma porta, um pedido, uma resposta",
      covers: ["dv-programa-no-ar--porta-e-endereco", "dv-programa-no-ar--pedido-e-resposta"],
      blocks: [
        {
          k: "texto",
          text: "Uma máquina tem um endereço e muitos serviços. Porta é o número que separa um do outro: o `bilhete` escuta na 8080, a `fila` na 8081, o `embarque` na 8082 e o `aviso` na 8083. Dois programas não escutam na mesma porta do mesmo endereço. E o endereço diz de onde se aceita pedido: `127.0.0.1` atende só quem está na própria máquina, e `0.0.0.0` atende por todas as redes dela.",
        },
        {
          k: "texto",
          text: "Navegador e serviço conversam em HTTP: um pedido, com um método e um caminho, e uma resposta, com um código e um conteúdo. No `curl`, a opção `-i` mostra a resposta inteira.",
        },
        {
          k: "terminal",
          title: "Dois pedidos, duas respostas",
          lines: [
            { cmd: "curl -i http://127.0.0.1:8080/versao" },
            {
              out: "HTTP/1.1 200 OK\nDate: Tue, 10 Mar 2026 14:32:06 GMT\nContent-Type: text/plain\nContent-Length: 6\n\n1.4.0",
            },
            { cmd: "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/passagem" },
            { out: "404" },
          ],
        },
        {
          k: "texto",
          text: "O código está na primeira linha. A segunda ordem joga o conteúdo fora e mostra só ele, o que ajuda quando a página é longa. Guarde pela centena: de 200 a 299 deu certo, de 300 a 399 manda procurar em outro endereço, de 400 a 499 o problema está no pedido, de 500 a 599 a falha é do serviço.",
        },
        {
          k: "texto",
          text: "Há uma resposta que não é código. “Connection refused” quer dizer que ninguém escuta naquela porta. O `curl` escreve isso como `Failed to connect`, com `Couldn't connect to server` no fim. O serviço nem chegou a ver o seu pedido.",
        },
        {
          k: "texto",
          text: "O contrário também acontece: a porta está ocupada, e não por quem devia. `sudo ss -ltnp` lista quem escuta em cada uma. O endereço e a porta vêm primeiro; o PID está no fim da linha, depois de `pid=`. Com ele em mãos, `ps -o user,lstart,args -p` e o número contam de quem é o processo, desde quando roda e que comando o iniciou.",
        },
        {
          k: "terminal",
          title: "Quem está na 8080, e desde quando",
          lines: [
            { cmd: "sudo ss -ltnp | grep 8080" },
            {
              out: 'LISTEN 0      4096       127.0.0.1:8080       0.0.0.0:*    users:(("python3",pid=936,fd=3))',
            },
            { cmd: "ps -o user,lstart,args -p 936" },
            {
              out: "USER                      STARTED COMMAND\nbilhete  Tue Mar 10 11:32:05 2026 python3 -m http.server 8080 --bind 127.0.0.1",
            },
          ],
        },
        {
          k: "texto",
          text: "Só encerre depois dessas três respostas. Pode ser um teste esquecido, e pode ser o serviço de outra equipe. Mudar a porta do seu programa para fugir da briga parece mais rápido, e deixa o intruso atendendo quem continua chamando a porta combinada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-comecar-a-procurar",
            kind: "associar",
            level: "pratica",
            title: "Onde começar a procurar?",
            prompt:
              "O `embarque` atende em `127.0.0.1:8082`. Ligue o que o `curl` mostrou ao lugar em que a investigação começa.",
            pairs: [
              {
                left: "200, com a lista de passageiros de ontem",
                right: "No conteúdo: ele atende, mas entrega dado velho",
              },
              {
                left: "302, com outro endereço na resposta",
                right: "No destino: é preciso repetir a pergunta onde ele mandou",
              },
              {
                left: "404 em `/passagem/88`",
                right: "No que você pediu: esse caminho não existe ali",
              },
              {
                left: "503",
                right: "No serviço, que está de pé e diz que não consegue atender agora",
              },
              {
                left: "`Failed to connect to 127.0.0.1 port 8082`",
                right: "No processo: ninguém escuta naquela porta",
              },
            ],
            hints: [
              "Separe primeiro quem respondeu de quem não respondeu.",
              "Entre os que responderam, a centena do código diz de que lado está o problema.",
            ],
            explain:
              "O 200 é o mais traiçoeiro, porque um código bom desliga a atenção. Ele garante que houve resposta, e não que a resposta está certa. Por isso a conferência de uma publicação olha também o conteúdo.",
          },
        },
      ],
    },
    {
      id: "tres-pecas-do-bilhete",
      title: "As peças do bilhete",
      covers: [
        "dv-programa-no-ar--arquivos-do-bilhete",
        "dv-programa-no-ar--roteiro-de-partida",
        "dv-programa-no-ar--conta-propria",
      ],
      blocks: [
        {
          k: "texto",
          text: "O `bilhete` de estudo é simples de propósito: uma pasta com três arquivos, entregue por um programa pronto que vem com o Python. Ele só serve para treino. O que importa é onde cada coisa mora, porque essa arrumação vale para um serviço de verdade.",
        },
        {
          k: "tabela",
          caption: "Onde mora cada peça",
          head: ["Lugar", "O que guarda", "No bilhete"],
          rows: [
            [
              "`/srv/bilhete/versoes/1.4.0`",
              "O programa daquela versão",
              "`index.html` com `bilhete 1.4.0`, `versao` com `1.4.0` e `saude` com `ok`",
            ],
            [
              "`/etc/balsa/bilhete.conf`",
              "A configuração, fora do programa",
              "Duas linhas: `PORTA=8080` e `VERSAO=1.4.0`",
            ],
            ["`/opt/balsa/bilhete.sh`", "O roteiro de partida", "Quatro linhas, logo abaixo"],
          ],
        },
        {
          k: "texto",
          text: "Na sua máquina, crie as pastas com `sudo mkdir -p /srv/bilhete/versoes/1.4.0 /etc/balsa /opt/balsa` e escreva os arquivos com `sudo nano`. O roteiro de partida é este:",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "/opt/balsa/bilhete.sh",
          code: PARTIDA.trimEnd(),
          notes: [
            { from: 1, text: "Diz que o arquivo deve ser lido pelo `bash`, o shell do Ubuntu." },
            {
              from: 2,
              text: "`source` lê a configuração. Daqui em diante, `$PORTA` e `$VERSAO` valem o que está escrito lá.",
            },
            {
              from: 3,
              text: "Entra na pasta da versão. Se ela não existir, `|| exit 1` encerra o roteiro com falha.",
            },
            {
              from: 4,
              text: "`exec` troca o roteiro pelo servidor do Python, que passa a ser o processo do serviço. `--bind 127.0.0.1` aceita só pedidos desta máquina.",
            },
          ],
        },
        {
          k: "texto",
          text: "O roteiro precisa da permissão de executar: `sudo chmod 755 /opt/balsa/bilhete.sh`. Os números são os três trios da aula passada: o administrador lê, grava e executa; os outros leem e executam.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-pasta-ele-entrega",
            kind: "prever",
            lang: "texto",
            level: "pratica",
            title: "Que pasta ele entrega?",
            prompt:
              "Alguém tirou o `|| exit 1` da terceira linha e errou o número da versão. O serviço começa na pasta raiz da máquina, `/`, e a pasta 1.5.0 não existe. O programa do Python entrega a pasta em que estiver quando começa. Escreva o endereço dessa pasta.",
            code: '# /etc/balsa/bilhete.conf\nPORTA=8080\nVERSAO=1.5.0\n\n# /opt/balsa/bilhete.sh\n#!/bin/bash\nsource /etc/balsa/bilhete.conf\ncd "/srv/bilhete/versoes/$VERSAO"\nexec python3 -m http.server "$PORTA" --bind 127.0.0.1',
            accept: ["/"],
            hints: [
              "Quando o `cd` falha, em que pasta você fica?",
              "O roteiro segue para a linha seguinte, porque nada manda parar.",
            ],
            explain:
              "Ele entrega a raiz: `curl http://127.0.0.1:8080/etc/balsa/bilhete.conf` devolve a configuração para quem pedir, e o mesmo vale para tudo o que a conta do serviço consegue ler. O sistema ainda mostra o serviço como ativo. Quatro palavras, `|| exit 1`, transformam um vazamento calado numa queda visível.",
          },
        },
        {
          k: "texto",
          text: "Falta decidir com que conta ele roda. Cada serviço ganha uma só dele: `sudo useradd --system --shell /usr/sbin/nologin bilhete`. Ela não abre terminal e não é dona dos arquivos, só os lê. Se alguém explorar uma falha no `bilhete`, alcança o que essa conta alcança, que é pouco. Rodar como administrador, o `root`, troca esse limite pela máquina inteira.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Não dê os arquivos do programa à conta do serviço",
          text: "Fazer do `bilhete` o dono da pasta 1.4.0 parece arrumado, e permite que uma falha nele troque o próprio programa. Ele precisa ler, e ler já pode. Quando um serviço precisa gravar, dê a ele uma pasta à parte, só para isso.",
        },
      ],
    },
    {
      id: "o-cartao-do-servico",
      title: "O cartão do serviço",
      covers: [
        "dv-programa-no-ar--cartao-do-servico",
        "dv-programa-no-ar--agora-e-depois-do-reinicio",
      ],
      blocks: [
        {
          k: "texto",
          text: "O systemd é o programa que liga e vigia os serviços da máquina. Para ele cuidar do `bilhete`, você preenche um cartão, em `/etc/systemd/system/bilhete.service`:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "bilhete.service",
          code: CARTAO.trimEnd(),
          notes: [
            { from: 5, text: "A conta com que ele roda." },
            { from: 6, text: "O que executar, com o endereço completo." },
            {
              from: 7,
              to: 8,
              text: "Se cair por erro, ligar de novo depois de dois segundos.",
            },
            {
              from: 11,
              text: "Em que momento da partida da máquina ele entra, quando for habilitado: junto dos serviços comuns.",
            },
          ],
        },
        {
          k: "texto",
          text: "Criou ou mudou o cartão, avise o systemd com `sudo systemctl daemon-reload`. Depois há dois pedidos distintos, e esquecer o segundo é fácil. `sudo systemctl start bilhete` liga agora. `sudo systemctl enable bilhete` marca para ligar quando a máquina iniciar. `sudo systemctl enable --now bilhete` faz os dois.",
        },
        {
          k: "tabela",
          caption: "O que cada ordem muda",
          head: ["Ordem", "Agora", "Na próxima vez que a máquina ligar"],
          rows: [
            ["`start` e `stop`", "Liga e desliga", "Não muda nada"],
            ["`restart`", "Desliga e liga de novo", "Não muda nada"],
            ["`enable` e `disable`", "Não mudam nada", "Entra ou deixa de entrar"],
            ["`enable --now`", "Liga", "Entra"],
          ],
        },
        {
          k: "texto",
          text: "`start` num serviço que já está no ar não faz nada, nem relê a configuração: para isso existe o `restart`. E muitas partidas em poucos segundos são recusadas com `start of the service was attempted too often`. Espere dez segundos e tente de novo. Para conferir os dois pedidos, `systemctl is-active bilhete` e `systemctl is-enabled bilhete`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-zero-ao-ar",
            kind: "terminal",
            level: "pratica",
            title: "Do zero ao ar",
            prompt:
              "Os arquivos do `bilhete`, a configuração e o roteiro de partida já estão no lugar. Faltam a conta e o cartão, que está pela metade em `~/bilhete.service`.\n- Crie a conta de sistema `bilhete`, sem terminal.\n- No cartão, troque os dois `PREENCHA`: a conta do serviço é a `bilhete`, e ele deve ser ligado de novo quando cair por erro.\n- Leve o cartão para `/etc/systemd/system/`.\n- Ponha o serviço no ar, agora e depois de cada reinício da máquina.\nO `nano` abre o cartão para edição. Salve com Ctrl+O e Enter, saia com Ctrl+X.",
            setup: SEM_CARTAO,
            goals: [
              {
                name: "a conta `bilhete` existe e não abre terminal",
                hint: "`sudo useradd --system --shell /usr/sbin/nologin bilhete`. Confira com `id bilhete`.",
                check:
                  "[ \"$(id -u bilhete)\" -lt 1000 ] && getent passwd bilhete | grep -qE ':(/usr)?(/sbin/nologin|/bin/false)$'",
              },
              {
                name: "o serviço responde, rodando com a conta `bilhete`",
                hint: "`systemctl status bilhete` diz em que ponto parou. Depois de mudar o cartão, `sudo systemctl daemon-reload` e `restart`.",
                check:
                  'sleep 3; systemctl is-active -q bilhete && [ "$(curl -fs http://127.0.0.1:8080/versao)" = 1.4.0 ] && [ "$(ps -o user= -p "$(systemctl show -p MainPID --value bilhete)" | tr -d " ")" = bilhete ]',
              },
              {
                name: "ele volta sozinho quando cai por erro",
                hint: "A linha é `Restart=`, e o valor está no cartão do capítulo. Mudou o arquivo em `/etc`? Falta o `daemon-reload`.",
                check:
                  "systemctl is-active -q bilhete && kill -9 $(systemctl show -p MainPID --value bilhete); sleep 6; systemctl is-active -q bilhete && curl -fs http://127.0.0.1:8080/saude | grep -qx ok",
              },
              {
                name: "ele liga junto com a máquina",
                hint: "`start` só vale para agora. Qual é a outra ordem?",
                check: "systemctl is-enabled -q bilhete",
              },
            ],
            solution: [
              "sudo useradd --system --shell /usr/sbin/nologin bilhete",
              "sed -i 's/User=PREENCHA/User=bilhete/; s/Restart=PREENCHA/Restart=on-failure/' bilhete.service",
              "cat bilhete.service",
              "sudo cp bilhete.service /etc/systemd/system/",
              "sudo systemctl daemon-reload",
              "sudo systemctl enable --now bilhete",
              "systemctl is-active bilhete",
              "systemctl is-enabled bilhete",
              "curl http://127.0.0.1:8080/versao",
            ],
            hints: [
              "A ordem é: conta, cartão preenchido, cartão no lugar, `daemon-reload`, `enable --now`.",
              "Edite com `nano bilhete.service`: `User=bilhete` e `Restart=on-failure`. Depois, `sudo cp bilhete.service /etc/systemd/system/`.",
              "Por último, `sudo systemctl daemon-reload` e `sudo systemctl enable --now bilhete`.",
            ],
            explain:
              "Para conferir a terceira exigência, a correção derrubou o seu serviço com `kill -9`, que encerra sem aviso, e esperou. Experimente também: o PID muda e o serviço continua no ar. O papel na tela da Bia pode ir para o lixo.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O teste que vale é reiniciar de verdade",
          text: "Aqui a correção olha se o serviço está habilitado. Na sua máquina de estudo, reinicie e pergunte a versão. No Windows, `wsl --shutdown` pelo PowerShell desliga o Ubuntu; ao abri-lo de novo, o serviço precisa estar lá. No WSL ele só fica de pé enquanto houver uma janela do Ubuntu aberta.",
        },
      ],
    },
    {
      id: "o-start-que-nao-prova",
      title: "O start calado e a linha que explica",
      covers: [
        "dv-programa-no-ar--start-que-nao-prova",
        "dv-programa-no-ar--registro-de-baixo-para-cima",
      ],
      blocks: [
        {
          k: "texto",
          text: "O `start` pode devolver 0 e o serviço cair um segundo depois. Neste tipo de cartão, o systemd só confirma que lançou o programa. Então espere um instante e pergunte pelo estado:",
        },
        {
          k: "terminal",
          title: "Zero na partida, e ele caindo sem parar",
          lines: [
            { cmd: "sudo systemctl start bilhete; echo $?" },
            { out: "0" },
            { cmd: "sleep 1" },
            { cmd: "systemctl status bilhete | head -5" },
            {
              out: "● bilhete.service - Venda de bilhete\n     Loaded: loaded (/etc/systemd/system/bilhete.service; enabled; preset: enabled)\n     Active: activating (auto-restart) (Result: exit-code) since Tue 2026-03-10 14:32:12 UTC; 1ms ago\n    Process: 1446 ExecStart=/opt/balsa/bilhete.sh (code=exited, status=1/FAILURE)\n   Main PID: 1446 (code=exited, status=1/FAILURE)",
            },
            { cmd: "sudo journalctl -u bilhete -n 5" },
            {
              out: "Mar 10 14:32:11 lab systemd[1]: bilhete.service: Scheduled restart job, restart counter is at 1.\nMar 10 14:32:11 lab systemd[1]: Started bilhete.service - Venda de bilhete.\nMar 10 14:32:12 lab bilhete.sh[1446]: /opt/balsa/bilhete.sh: line 3: cd: /srv/bilhete/versoes/9.9.9: No such file or directory\nMar 10 14:32:12 lab systemd[1]: bilhete.service: Main process exited, code=exited, status=1/FAILURE\nMar 10 14:32:12 lab systemd[1]: bilhete.service: Failed with result 'exit-code'.",
            },
          ],
        },
        {
          k: "texto",
          text: "Na linha `Active`, `active (running)` é bom. `activating (auto-restart)` quer dizer que ele cai e é religado, num laço de dois em dois segundos. O `sudo journalctl -u bilhete -n 30` traz as últimas trinta linhas do registro desse serviço. Na sua máquina ele pode abrir em páginas, como o `less`: `q` para sair.",
        },
        {
          k: "texto",
          text: "Leia de baixo para cima. `Failed with result` e `status=1/FAILURE` são consequência: dizem que deu errado, e não o quê. Continue subindo até a primeira linha que dá um motivo. Aqui é a do `cd`: a pasta 9.9.9 não existe. Outro motivo comum é `Address already in use`, a porta tomada por outro programa. E `status=203/EXEC` pede outra leitura: o roteiro nem começou, porque não foi achado ou está sem permissão de executar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-linha-que-da-o-motivo",
            kind: "achar-linha",
            lang: "texto",
            level: "pratica",
            title: "A linha que dá o motivo",
            prompt:
              "O `aviso` não sobe depois da troca de máquina. Este é o fim do registro dele. Marque a única linha que diz o que precisa ser consertado.",
            code: "06:14:02 systemd[1]: aviso.service: Scheduled restart job, restart counter is at 3.\n06:14:02 systemd[1]: Started aviso.service - Mensagem de atraso.\n06:14:02 aviso.sh[3310]: lendo /etc/balsa/aviso.conf\n06:14:02 aviso.sh[3310]: porta 8083, versao 2.1.0\n06:14:02 aviso.sh[3310]: /opt/balsa/aviso.sh: line 5: /srv/aviso/enviadas.txt: Permission denied\n06:14:02 systemd[1]: aviso.service: Main process exited, code=exited, status=1/FAILURE\n06:14:02 systemd[1]: aviso.service: Failed with result 'exit-code'.",
            lines: [5],
            hints: [
              "Comece pela última e suba. O nome antes dos colchetes diz quem escreveu: o systemd ou o roteiro do serviço.",
              "Duas linhas do roteiro só contam o que ele fez. Uma conta o que não conseguiu fazer.",
            ],
            explain:
              "A conta do `aviso` não consegue gravar em `enviadas.txt`, e o conserto é dar a ela esse arquivo, um só. Rodar tudo como `root` faria a mensagem sumir e deixaria o serviço com poder sobre a máquina inteira.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-quebra-esconde-a-outra",
            kind: "terminal",
            level: "pratica",
            title: "Uma quebra esconde a outra",
            prompt:
              "Alguém copiou os arquivos do `bilhete` com pressa, e o serviço não sobe. Há dois defeitos, e o segundo só aparece depois de consertar o primeiro.\n- Ligue, espere um segundo e leia o registro. Conserte o que ele apontar e repita.\n- No fim, o serviço atende e responde a versão 1.4.0.\n- Só o administrador pode gravar no roteiro de partida, `/opt/balsa/bilhete.sh`, e o conteúdo dele não muda.",
            setup: DUAS_QUEBRAS,
            goals: [
              {
                name: "o serviço atende e responde 1.4.0",
                hint: "`sudo journalctl -u bilhete -n 6`. Com `203/EXEC`, olhe a permissão do roteiro. Com `No such file or directory`, compare o nome da pasta com o que `ls /srv/bilhete/versoes` mostra.",
                check:
                  'sleep 3; systemctl is-active -q bilhete && [ "$(curl -fs http://127.0.0.1:8080/versao)" = 1.4.0 ] && [ "$(systemctl show -p User --value bilhete)" = bilhete ]',
              },
              {
                name: "o roteiro pode ser executado, e só o administrador grava nele",
                hint: "`sudo chmod 755 /opt/balsa/bilhete.sh`. O `777` deixaria qualquer conta trocar o que o serviço executa.",
                check:
                  "f=/opt/balsa/bilhete.sh; runuser -u bilhete -- test -x $f && ! runuser -u bilhete -- test -w $f && ! runuser -u nobody -- test -w $f && ! runuser -u ana -- test -w $f",
              },
              {
                name: "o conteúdo do roteiro continua o mesmo",
                hint: "O segundo defeito não está no roteiro: ele só lê o número que está na configuração.",
                check:
                  "f=/opt/balsa/bilhete.sh; [ \"$(wc -l < $f)\" = 4 ] && grep -qF 'versoes/$VERSAO\" || exit 1' $f && grep -qx 'source /etc/balsa/bilhete.conf' $f",
              },
            ],
            solution: [
              "sudo systemctl start bilhete",
              "sleep 1",
              "sudo journalctl -u bilhete -n 6",
              "sudo chmod 755 /opt/balsa/bilhete.sh",
              "sudo systemctl restart bilhete",
              "sleep 1",
              "sudo journalctl -u bilhete -n 6",
              "ls /srv/bilhete/versoes",
              "sudo sed -i 's/^VERSAO=.*/VERSAO=1.4.0/' /etc/balsa/bilhete.conf",
              "sudo systemctl restart bilhete",
              "sleep 1",
              "curl http://127.0.0.1:8080/versao",
            ],
            hints: [
              "O primeiro motivo é `Permission denied` no roteiro de partida: falta a letra `x`.",
              "O segundo é o nome da pasta. Abra a configuração com `sudo nano /etc/balsa/bilhete.conf` e compare o número.",
              "Depois de cada conserto, `sudo systemctl restart bilhete`, um segundo de espera e o registro de novo.",
            ],
            explain:
              "Depois do primeiro conserto o serviço continuou caído, e a mensagem mudou. Mensagem nova é progresso. Quem só olha se voltou acha que o `chmod` não adiantou, desfaz o que estava certo e recomeça do zero.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "mexi-no-cartao",
            kind: "ordenar",
            level: "pratica",
            title: "Mexi no cartão. E agora?",
            prompt:
              "O `bilhete` está no ar e já habilitado. Você precisa mudar `RestartSec=2` para `RestartSec=5` no cartão e ter certeza de que valeu. Ponha as ordens na sequência; as duas últimas conferem primeiro o estado e depois a resposta do serviço.",
            code: true,
            items: [
              "sudo nano /etc/systemd/system/bilhete.service",
              "sudo systemctl daemon-reload",
              "sudo systemctl restart bilhete",
              "sleep 2",
              "systemctl is-active bilhete",
              "curl -fsS 127.0.0.1:8080/saude",
            ],
            hints: [
              "O systemd guarda na memória o cartão que leu. O que faz ele ler de novo?",
              "A espera vem logo depois de religar, antes de perguntar qualquer coisa.",
            ],
            explain:
              "É a história da pasta e do programa outra vez, um andar acima: o systemd também lê o arquivo dele e guarda na memória. Se você esquecer o `daemon-reload`, o `restart` funciona, o serviço volta e o cartão velho continua valendo.",
          },
        },
      ],
    },
    {
      id: "esta-bem-mesmo",
      title: "Está bem mesmo?",
      covers: ["dv-programa-no-ar--sinal-de-saude"],
      blocks: [
        {
          k: "texto",
          text: "`is-active` diz que o processo existe. Ele pode existir e não atender ninguém. Sinal de saúde é um endereço que o serviço responde só para dizer que está bem: aqui, `/saude`, com `ok`. Quem pergunta por ali já provou que há alguém na porta e que esse alguém consegue responder.",
        },
        {
          k: "texto",
          text: "Para um roteiro automático usar isso, a resposta precisa virar código de saída. É o papel do `-f`: com ele, o `curl` devolve um número diferente de 0 quando a resposta é de erro. O `-s` cala a contagem de progresso e o `-S` mantém a mensagem de erro. Juntos, `-fsS`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ronda-dos-quatro",
            kind: "lacunas",
            lang: "bash",
            level: "pratica",
            title: "A ronda dos quatro",
            prompt:
              "Este roteiro passa pelos serviços e avisa quando um não está bem. Complete. A primeira lacuna é a opção do `curl` que faz uma resposta de erro virar código de saída diferente de 0; escreva só ela ou as três juntas do capítulo. A última diz ao `embarque` o mesmo que as outras linhas dizem.",
            template:
              "curl {{1}} http://127.0.0.1:8080/saude || echo 'bilhete fora'\ncurl -fsS http://127.0.0.1:{{2}}/saude || echo 'fila fora'\ncurl -fsS http://127.0.0.1:8083{{3}} || echo 'aviso fora'\ncurl -fsS http://127.0.0.1:8082/saude {{4}} echo 'embarque fora'",
            blanks: [
              {
                accept: [
                  "-f",
                  "-fsS",
                  "-fSs",
                  "-sfS",
                  "-sSf",
                  "-Sfs",
                  "-Ssf",
                  "-fs",
                  "-sf",
                  "-f -s -S",
                  "--fail",
                ],
              },
              { accept: ["8081"] },
              { accept: ["/saude"] },
              { accept: ["||"] },
            ],
            hints: [
              "As portas dos quatro estão no segundo capítulo.",
              "O `echo` só pode rodar quando o `curl` falhar. Que sinal faz isso?",
            ],
            explain:
              "Sem o `-f`, um 500 passaria calado: para o `curl`, receber uma resposta de erro é um pedido que funcionou. Com ele, a ronda grita pelo motivo certo.",
          },
        },
        {
          k: "pense",
          question:
            "`curl -fsS http://127.0.0.1:8080/saude` responde `ok`. O que isso ainda não prova sobre a venda de passagens?",
          answer:
            "Não prova que uma compra vai até o fim, nem que quem respondeu é o `bilhete`. Qualquer programa pode responder `ok` naquela porta, inclusive um teste esquecido. Por isso a pergunta vai em dupla: `/saude`, para saber se atende, e `/versao`, para saber quem atende.",
        },
      ],
    },
  ],
  challenge: {
    id: "programa-no-ar",
    kind: "terminal",
    level: "desafio",
    title: "O intruso na 8080",
    prompt:
      "Os passageiros não conseguem comprar, e `curl http://127.0.0.1:8080/saude` responde `ok`. O serviço `bilhete` está desligado e não fica de pé quando alguém liga. Descubra por quê e resolva:\n- O `bilhete` atende na porta 8080 e responde a versão 1.4.0.\n- Ele volta sozinho depois de um reinício da máquina.\n- A porta, a conta do serviço e o cartão continuam como estão.\n- O `embarque`, que atende na 8082, não pode cair.\nAntes de encerrar um processo, descubra de quem ele é: `sudo ss -ltnp` mostra quem escuta em cada porta, com o PID, e `ps -o user,lstart,args -p PID` diz a conta, desde quando e o comando.",
    setup: INTRUSO,
    goals: [
      {
        name: "o serviço `bilhete` responde 1.4.0 na porta 8080",
        hint: "`curl` em `/versao` mostra quem está atendendo. Se não é a 1.4.0, compare o PID do `sudo ss -ltnp` com o do `systemctl status bilhete`.",
        check:
          'sleep 3; systemctl is-active -q bilhete && [ "$(curl -fs http://127.0.0.1:8080/versao)" = 1.4.0 ] && ss -Hltnp "sport = :8080" | grep -q "pid=$(systemctl show -p MainPID --value bilhete),"',
      },
      {
        name: "ele volta depois de um reinício",
        hint: "`systemctl is-enabled bilhete` responde o quê? Ligar agora não resolve a próxima vez.",
        check: "systemctl is-enabled -q bilhete",
      },
      {
        name: "porta, conta e cartão continuam os mesmos",
        hint: "Trocar a porta ou usar o `root` esconde o intruso. Desfaça a mudança: `PORTA=8080` na configuração e `User=bilhete` no cartão, com `daemon-reload`.",
        check:
          'grep -qx "PORTA=8080" /etc/balsa/bilhete.conf && [ "$(systemctl show -p User --value bilhete)" = bilhete ] && grep -qx "ExecStart=/opt/balsa/bilhete.sh" /etc/systemd/system/bilhete.service',
      },
      {
        name: "o `embarque` continua atendendo",
        hint: "Alguma ordem encerrou mais do que devia. Ligue de novo com `sudo systemctl start embarque` e, da próxima vez, use o PID.",
        check:
          'systemctl is-active -q embarque && [ "$(curl -fs http://127.0.0.1:8082/versao)" = 3.1.0 ]',
      },
    ],
    solution: [
      "curl http://127.0.0.1:8080/versao",
      "sudo systemctl start bilhete",
      "sleep 1",
      "sudo journalctl -u bilhete -n 6",
      "sudo ss -ltnp",
      "ps -o user,lstart,args -p 2210",
      "kill 2210",
      "sudo systemctl enable --now bilhete",
      "sleep 2",
      "systemctl is-active bilhete",
      "curl http://127.0.0.1:8080/versao",
    ],
    hints: [
      "Ligue o serviço, espere um segundo e leia o registro de baixo para cima. Que motivo aparece?",
      "A porta está ocupada. `sudo ss -ltnp` dá o PID, e o `ps` mostra que é um teste antigo da pasta `teste-velho`.",
      "`kill` com aquele PID, e depois `sudo systemctl enable --now bilhete`.",
    ],
    explain:
      "O teste esquecido respondia `ok` a qualquer pedido, e por isso a saúde parecia boa com a venda parada. Perguntar `/versao` entregou o disfarce. O PID também poupou o `embarque`: ele roda com o mesmo `python3`, e um `sudo pkill python3` teria levado os dois.",
  },
  recap: [
    "Um serviço precisa de alguém que o ligue, vigie e religue. No Linux de servidor, costuma ser o systemd, que lê um cartão.",
    "`start` vale para agora, `enable` vale para o próximo reinício. Confira com `is-active` e `is-enabled`.",
    "O 0 do `start` só diz que o programa foi lançado. Espere um instante e faça um pedido de verdade.",
    "No registro, leia de baixo para cima até a primeira linha que dá um motivo.",
    "Porta ocupada: descubra o dono pelo PID antes de encerrar, e não troque a porta do serviço.",
    "`/saude` diz que alguém atende; `/versao` diz quem.",
  ],
};
