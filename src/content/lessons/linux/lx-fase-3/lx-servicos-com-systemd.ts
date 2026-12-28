import type { Lesson } from "@/domain/lesson";

// Conferido em: systemctl(1), journalctl(1), systemd-analyze(1), systemd.unit(5), systemd.service(5) e
// systemd.exec(5) do Ubuntu 24.04 (systemd 255). As linhas "Dependency failed" vêm de `job.c` da v255.
const servico = (o: {
  descricao: string;
  comando: string;
  conta?: string;
  unit?: string;
}) => `[Unit]
Description=${o.descricao}
${o.unit ?? "After=network.target"}

[Service]
User=${o.conta ?? "www-data"}
ExecStart=${o.comando}

[Install]
WantedBy=multi-user.target
`;

const programa = (frase: string) => `#!/bin/bash
echo '${frase}'
exec sleep infinity
`;

const LOJA_CONF = `server {
    listen 8080;
    root /srv/loja;
    index index.html;
}
`;

const LOJA_CONF_NOVA = `server {
    listen 8080;
    root /srv/loja;
    index index.html;

    location = /promo {
        retorn 302 /junho.html;
    }
}
`;

export const lesson: Lesson = {
  topicId: "lx-servicos-com-systemd",
  opening:
    'Sexta, 22h: o servidor reinicia sozinho depois de uma queda de energia. O site não volta. Alguém entra, dá `systemctl start loja`, vê a página abrir, escreve "resolvido" no grupo e vai dormir. O site está no ar, e o problema continua exatamente onde estava. O que vai acontecer na próxima queda de energia?',
  goal: "No fim você prevê quais serviços voltam depois de um reinício, acha no journal a linha que é a causa, põe uma configuração nova no ar sem derrubar ninguém e impede um serviço aposentado de voltar.",
  chapters: [
    {
      id: "quem-sobe-tudo",
      title: "Quem sobe tudo",
      covers: ["lx-servicos-com-systemd--unidades"],
      blocks: [
        {
          k: "texto",
          text: "Quando o kernel termina de carregar, ele inicia um programa só, o PID 1. No Ubuntu, no Debian e na família Red Hat esse programa é o systemd, e tudo o mais nasce dele. Para o systemd, cada coisa que ele cuida é uma unidade, descrita num arquivo de texto. O final do nome do arquivo diz de que tipo ela é.",
        },
        {
          k: "tabela",
          caption: "Os tipos que você mais encontra",
          head: ["Final do nome", "O que descreve"],
          rows: [
            ["`.service`", "Um programa: como iniciar, com que conta, como parar"],
            ["`.timer`", "Um horário em que outra unidade é acionada"],
            [
              "`.socket`",
              "Um endereço de rede ou arquivo de comunicação que o systemd escuta no lugar do programa",
            ],
            ["`.mount`", "Um sistema de arquivos ligado a uma pasta"],
            [
              "`.target`",
              "Um grupo de unidades, usado como marco: a rede está pronta, o boot acabou",
            ],
          ],
        },
        {
          k: "texto",
          text: "Quando você digita `systemctl status ssh`, o systemd completa para `ssh.service`. Para os outros tipos, escreva o final. E há duas listas, que respondem perguntas diferentes: `systemctl list-units --type=service` mostra o que está carregado na memória agora, e `systemctl list-unit-files --type=service` mostra o que está instalado no disco, rodando ou não. Um serviço parado e fora do boot costuma aparecer só na segunda.",
        },
        {
          k: "terminal",
          title: "A mesma máquina, duas perguntas",
          lines: [
            { cmd: "systemctl list-units --type=service | head -4" },
            {
              out: "  UNIT                        LOAD   ACTIVE SUB     DESCRIPTION\n  apparmor.service            loaded active exited  Load AppArmor profiles\n  cron.service                loaded active running Regular background program processing daemon\n  dbus.service                loaded active running D-Bus System Message Bus",
            },
            { cmd: "systemctl list-unit-files | grep fstrim" },
            {
              out: "fstrim.service                 static    -\nfstrim.timer                   enabled   enabled",
            },
          ],
        },
        {
          k: "texto",
          text: "Repare no `apparmor`: `active` com `exited`. Ele não caiu. É uma tarefa que carrega regras no boot, termina e continua valendo como feita. `ACTIVE` é o estado geral, igual para todos os tipos; `SUB` é o detalhe daquele tipo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-unidade-cuida-disso",
            kind: "associar",
            level: "aquecimento",
            title: "Que unidade cuida disso?",
            prompt: "Ligue cada situação ao tipo de unidade que a descreve.",
            pairs: [
              { left: "O site da loja, que fica de pé o dia inteiro", right: "`.service`" },
              { left: "As 3h da madrugada em que a cópia começa", right: "`.timer`" },
              {
                left: "A porta que já aceita o primeiro cliente com o programa ainda parado",
                right: "`.socket`",
              },
              { left: "O segundo disco, que aparece em `/srv/dados`", right: "`.mount`" },
              {
                left: "O momento do boot em que tudo o que é de servidor já subiu",
                right: "`.target`",
              },
            ],
            hints: [
              "Procure o que cada frase tem de próprio: um programa, uma hora, uma porta, uma pasta ou um marco.",
              "A cópia em si seria um serviço. A frase fala da hora em que ela começa.",
            ],
            explain:
              "A cópia da madrugada usa duas unidades: o timer guarda a hora, e o serviço de mesmo nome guarda o comando. Por isso `fstrim` apareceu duas vezes na lista. Quando algo não rodou, saiba qual das duas você está olhando.",
          },
        },
      ],
    },
    {
      id: "agora-e-no-proximo-boot",
      title: "Agora e no próximo boot",
      covers: ["lx-servicos-com-systemd--ativo-contra-habilitado"],
      blocks: [
        {
          k: "texto",
          text: "`start` e `stop` mudam o agora. `enable` e `disable` mudam o próximo boot. São duas chaves independentes, e o plantão de sexta mexeu só na primeira:",
        },
        {
          k: "terminal",
          title: "No ar, e fora do boot",
          lines: [
            { cmd: "sudo systemctl start loja" },
            { cmd: "systemctl is-active loja" },
            { out: "active" },
            { cmd: "systemctl is-enabled loja" },
            { out: "disabled" },
            { cmd: "sudo systemctl enable loja" },
            {
              out: "Created symlink /etc/systemd/system/multi-user.target.wants/loja.service → /etc/systemd/system/loja.service.",
            },
          ],
        },
        {
          k: "texto",
          text: "`enable` não guarda um sim ou não escondido: ele cria um link simbólico numa pasta do alvo do boot. No próximo boot o systemd chega a `multi-user.target`, vê o link e puxa o serviço. O `enable` não iniciou nada, e o `disable` não vai parar nada. Quem quer os dois efeitos usa `enable --now` ou `disable --now`. O melhor teste do boot é um reinício combinado, com alguém olhando: disco e rede que demoram só aparecem ali.",
        },
        {
          k: "tabela",
          caption: "As respostas do `is-enabled`",
          head: ["Resposta", "O que quer dizer"],
          rows: [
            ["`enabled`", "Existe o link: o boot puxa a unidade"],
            ["`disabled`", "Dá para habilitar, e ninguém habilitou"],
            [
              "`static`",
              "O arquivo não diz a que alvo se ligar. A unidade só roda se outra a puxar, ou se alguém iniciar",
            ],
            ["`masked`", "Proibida: nem o boot, nem outra unidade, nem você inicia"],
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Quem instalou já ligou?",
          text: "Depende da família. No Debian e no Ubuntu, instalar um servidor costuma iniciar e habilitar o serviço na mesma hora. Na família Red Hat, em geral, ele chega parado e desabilitado. Um roteiro escrito numa família e usado na outra falha calado, então termine toda instalação com `is-active` e `is-enabled`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "depois-do-reinicio",
            kind: "prever",
            level: "pratica",
            title: "Depois do reinício",
            prompt:
              "Esta é a foto da máquina agora. Só a unidade `loja` cita outras unidades: `Wants=` lista as que ela pede para iniciar junto. A máquina vai reiniciar. Quais serviços estarão no ar quando o boot terminar? Escreva os nomes, um por linha, na ordem da tabela. Suponha que nenhum programa falhe.",
            lang: "bash",
            code: "UNIDADE   is-active   is-enabled\nestoque   active      disabled\nloja      inactive    enabled\ncache     inactive    static\nantigo    inactive    masked\nfila      active      static\n\n$ systemctl cat loja | grep Wants=\nWants=cache.service antigo.service",
            accept: ["loja\ncache", "loja.service\ncache.service", "cache\nloja"],
            hints: [
              "A coluna `is-active` fala de agora. Ela ajuda a prever o boot?",
              "`static` sobe se alguém puxar. Quem puxa a `cache`? E a `fila`?",
              "`Wants=` não vence uma unidade proibida, e a `loja` sobe mesmo assim.",
            ],
            explain:
              "`estoque` é o site de sexta: no ar e condenado a sumir. A `fila` engana mais, porque está rodando e não aparece como `disabled`. Alguém a iniciou à mão, e nada no boot faz isso. Esta conta de dois comandos, `is-active` e `is-enabled`, vale para qualquer serviço antes de um reinício marcado.",
          },
        },
      ],
    },
    {
      id: "ler-antes-de-tentar-de-novo",
      title: "Ler antes de tentar de novo",
      covers: [
        "lx-servicos-com-systemd--ler-o-status",
        "lx-servicos-com-systemd--causa-no-journal",
      ],
      blocks: [
        {
          k: "texto",
          text: "O serviço não sobe. A reação comum é repetir o `start`, e o systemd responde sempre a mesma coisa, porque nada mudou. Pior: num serviço simples, o `start` pode não reclamar de nada e o programa já estar morto. O silêncio dele não prova que subiu. Olhe o status:",
        },
        {
          k: "terminal",
          title: "Um `start` calado e um serviço morto",
          lines: [
            { cmd: "sudo systemctl start estoque; echo $?" },
            { out: "0" },
            { cmd: "systemctl status estoque" },
            {
              out: "× estoque.service - API do estoque\n     Loaded: loaded (/etc/systemd/system/estoque.service; disabled; preset: enabled)\n     Active: failed (Result: exit-code) since Tue 2026-03-10 14:32:16 UTC; 2s ago\n    Process: 1454 ExecStart=/opt/estoque/serve (code=exited, status=203/EXEC)\n   Main PID: 1454 (code=exited, status=203/EXEC)\n        CPU: 9ms\n\nMar 10 14:32:16 lab (serve)[1454]: estoque.service: Failed to execute /opt/estoque/serve: Permission denied\nMar 10 14:32:16 lab (serve)[1454]: estoque.service: Failed at step EXEC spawning /opt/estoque/serve: Permission denied\nMar 10 14:32:16 lab systemd[1]: estoque.service: Main process exited, code=exited, status=203/EXEC\nMar 10 14:32:16 lab systemd[1]: estoque.service: Failed with result 'exit-code'.",
            },
          ],
        },
        {
          k: "lista",
          items: [
            "`Loaded` diz qual arquivo está valendo e, logo depois, se a unidade está habilitada. Aqui já aparece o segundo problema: `disabled`.",
            "`Active` diz o estado e desde quando. Um serviço que devia estar de pé há meses e tem 2 minutos caiu e voltou.",
            "`Main PID` é o processo principal. Com o serviço no ar, vem abaixo a lista de todos os processos do grupo.",
            "As últimas linhas são do journal, só as mais recentes. A causa pode ter ficado acima do corte.",
          ],
        },
        {
          k: "texto",
          text: 'O journal inteiro sai com `journalctl -u estoque -b -e`: `-u` escolhe a unidade, `-b` fica neste boot e `-e` abre no fim. `--since "10 min ago"` recorta por hora, e `-f` acompanha ao vivo. Do fim, suba até a primeira linha de erro daquela tentativa. As de baixo costumam ser o systemd contando as consequências. Quando o texto é longo demais, `-p err` deixa só o que foi gravado como erro ou pior. Use como atalho, e não como prova: muito programa escreve o motivo da queda como mensagem comum, e o filtro o esconde.',
        },
        {
          k: "texto",
          text: "Quando o programa nem chegou a rodar, o próprio systemd escolhe o código, e dois aparecem muito. `203/EXEC`: o arquivo não pôde ser executado, porque não existe, não tem o `x` ou aponta para um interpretador que falta. `217/USER`: a conta escrita em `User=` não existe. Já `1/FAILURE` é o programa que rodou e desistiu, e a explicação está na linha que ele mesmo escreveu. Para ver tudo o que caiu na máquina, `systemctl --failed`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-linha-que-e-causa",
            kind: "achar-linha",
            level: "pratica",
            title: "A linha que é causa",
            prompt:
              "A `loja` depende da `fila`, e a `fila` depende da `prepara`. Nada subiu. Marque a única linha que diz o que precisa ser consertado.",
            lang: "texto",
            code: "14:32:08 systemd[1]: Starting prepara.service - Prepara os dados da loja...\n14:32:08 prepara.sh[1445]: conferindo os dados de hoje\n14:32:08 prepara.sh[1445]: /opt/loja/prepara.sh: line 4: /srv/loja/hoje.txt: Permission denied\n14:32:08 systemd[1]: prepara.service: Main process exited, code=exited, status=1/FAILURE\n14:32:08 systemd[1]: prepara.service: Failed with result 'exit-code'.\n14:32:08 systemd[1]: Failed to start prepara.service - Prepara os dados da loja.\n14:32:08 systemd[1]: Dependency failed for fila.service - Fila de pedidos.\n14:32:08 systemd[1]: Dependency failed for loja.service - Site da loja.",
            lines: [3],
            hints: [
              "Leia de baixo para cima. Cada linha é consequência de qual?",
              "O nome antes dos dois-pontos diz quem escreveu: o systemd ou o programa.",
            ],
            explain:
              "Quem abriu `systemctl status loja` viu `inactive` e, no máximo, `Dependency failed`, que não diz a causa. Ela está em outra unidade, e nela em uma linha: a conta do serviço não consegue gravar em `/srv/loja`. `status=1/FAILURE` repete que deu errado, sem dizer o quê.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-perguntas-ao-journal",
            kind: "lacunas",
            level: "aquecimento",
            title: "Três perguntas ao journal",
            prompt: "Complete com a opção que responde cada pergunta.",
            lang: "bash",
            template:
              '# o que o estoque escreveu desde que a máquina ligou\njournalctl -u estoque {{1}}\n\n# o que ele escreveu nos últimos dez minutos\njournalctl -u estoque {{2}} "10 min ago"\n\n# e o que ele escrever daqui em diante, na hora\njournalctl -u estoque {{3}}',
            blanks: [
              { accept: ["-b", "--boot", "-b 0", "-b0", "-b -0", "--boot=0"] },
              { accept: ["--since", "-S"] },
              { accept: ["-f", "--follow", "-fn 0", "-f -n 0", "-n 0 -f"] },
            ],
            hints: [
              "A primeira é a inicial de boot.",
              "A segunda, em inglês, é a palavra para desde. A terceira é a mesma letra do `tail` que acompanha um arquivo.",
            ],
            explain:
              "`-b -1` mostra o boot anterior, que é o que você quer quando a máquina caiu e voltou. Só funciona se o journal estiver sendo guardado em disco: sem a pasta `/var/log/journal`, o costume é ele morar na memória e sumir no reinício.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "etiquetas-em-tres-camadas",
            kind: "terminal",
            level: "pratica",
            title: "Um erro atrás do outro",
            prompt:
              "O serviço `etiquetas` não sobe desde a mudança de ontem. São três defeitos, e cada um esconde o seguinte. Conserte um, tente subir, leia de novo.\n- No fim ele fica no ar, rodando com a conta `etiquetas`, que já existe.\n- A impressora desta loja é a `caixa-2`. O nome dela vai em `/etc/etiquetas/etiquetas.conf`, o arquivo que o programa lê. Há um modelo na mesma pasta.\n- Só o `root` pode alterar o programa.\nDepois de mudar o arquivo da unidade, em `/etc/systemd/system/etiquetas.service`, rode `sudo systemctl daemon-reload`.",
            setup: {
              users: [{ name: "etiquetas", uid: 991 }],
              files: {
                "/etc/systemd/system/etiquetas.service": servico({
                  descricao: "Impressao de etiquetas",
                  comando: "/opt/etiquetas/imprime",
                  conta: "etiqueta",
                }),
                "/opt/etiquetas/imprime": {
                  mode: "0644",
                  content: `#!/bin/bash
set -e
source /etc/etiquetas/etiquetas.conf
echo "imprimindo em $IMPRESSORA"
exec sleep infinity
`,
                },
                "/etc/etiquetas/etiquetas.conf.modelo":
                  "# Copie para etiquetas.conf e troque o nome\nIMPRESSORA=nome-da-impressora\n",
              },
              services: [{ name: "etiquetas", active: true, enabled: true }],
            },
            goals: [
              {
                name: "O serviço está no ar, com a conta `etiquetas`",
                check:
                  'systemctl is-active -q etiquetas && [ "$(systemctl show -p User --value etiquetas)" = etiquetas ]',
                hint: "`systemctl status etiquetas` traz o código. `217` fala da conta, `203` fala do arquivo do programa, e `1` manda ler a linha que o programa escreveu.",
              },
              {
                name: "Ele imprime na `caixa-2`, e o nome vem da configuração",
                check:
                  "f=/etc/etiquetas/etiquetas.conf; [ -s $f ] && systemctl restart etiquetas && journalctl -u etiquetas -o cat -n 2 | grep -qx 'imprimindo em caixa-2' && sed -i 's/caixa-2/caixa-9/' $f && systemctl restart etiquetas && journalctl -u etiquetas -o cat -n 2 | grep -qx 'imprimindo em caixa-9'",
                hint: "O modelo não é lido: ele é a base para criar `etiquetas.conf`. O programa registra no journal em que impressora ficou.",
              },
              {
                name: "Só o `root` altera o programa",
                check:
                  "p=/opt/etiquetas/imprime; [ -s $p ] && ! runuser -u etiquetas -- test -w $p && ! runuser -u nobody -- test -w $p && ! runuser -u ana -- test -w $p && ! runuser -u etiquetas -- test -w /opt/etiquetas",
                hint: "Executar é o `x`. A escrita continua só com o dono, que é o `root`.",
              },
            ],
            solution: [
              "sudo systemctl start etiquetas",
              "systemctl status etiquetas",
              "sudo sed -i 's/^User=.*/User=etiquetas/' /etc/systemd/system/etiquetas.service",
              "sudo systemctl daemon-reload",
              "sudo systemctl start etiquetas",
              "systemctl status etiquetas",
              "sudo chmod 755 /opt/etiquetas/imprime",
              "sudo systemctl start etiquetas",
              "journalctl -u etiquetas -n 5",
              "echo 'IMPRESSORA=caixa-2' | sudo tee /etc/etiquetas/etiquetas.conf",
              "sudo systemctl start etiquetas",
              "systemctl status etiquetas",
            ],
            hints: [
              "Suba, leia o `status` e olhe só o número depois de `status=`. Ele diz em que etapa parou.",
              "Ordem dos defeitos: a conta em `User=`, com `daemon-reload` depois; o `x` do programa; e o arquivo de configuração que falta.",
              "`sudo chmod 755 /opt/etiquetas/imprime` e `echo 'IMPRESSORA=caixa-2' | sudo tee /etc/etiquetas/etiquetas.conf`.",
            ],
            explain:
              "Cada conserto trocou a mensagem por outra, e isso é progresso: 217, depois 203, depois 1. Quem só confere se voltou acha que não adiantou nada e desfaz o que estava certo.",
          },
        },
      ],
    },
    {
      id: "trocar-a-configuracao-no-ar",
      title: "Trocar a configuração sem derrubar",
      covers: ["lx-servicos-com-systemd--reiniciar-ou-recarregar"],
      blocks: [
        {
          k: "texto",
          text: "`restart` para o programa e inicia outro: conexão aberta cai, e se a configuração nova tem um erro, o antigo já se foi e o novo não sobe. `reload` pede ao mesmo programa que releia o arquivo. O `nginx`, ao receber o pedido, confere a configuração, põe processos novos para atender e deixa os antigos terminarem o que começaram.",
        },
        {
          k: "comparacao",
          left: {
            title: "Reiniciar e torcer",
            verdict: "evite",
            text: "Um ponto e vírgula esquecido vira site fora do ar.",
            code: {
              lang: "bash",
              code: "sudo nano /etc/nginx/conf.d/loja.conf\nsudo systemctl restart nginx",
            },
          },
          right: {
            title: "Testar e recarregar",
            verdict: "prefira",
            text: "Com erro, o `&&` para antes e o site segue com a configuração antiga.",
            code: {
              lang: "bash",
              code: "sudo nano /etc/nginx/conf.d/loja.conf\nsudo nginx -t && sudo systemctl reload nginx",
            },
          },
        },
        {
          k: "texto",
          text: "Nem todo serviço sabe recarregar. O `cron` do Ubuntu responde `Job type reload is not applicable`, porque a unidade dele não diz como fazer isso. `reload-or-restart` recarrega quem sabe e reinicia quem não sabe, o que é cômodo num script e perigoso se você supôs que ninguém cairia. Para o SSH o teste é `sudo sshd -t`, e ele importa em dobro: configuração quebrada ali tranca você para fora.",
        },
        {
          k: "pense",
          question:
            "`sudo nginx -t` diz que está tudo certo, e o `start` falha com `bind() to 0.0.0.0:80 failed (98: Address already in use)`. Como os dois podem estar dizendo a verdade?",
          answer:
            "O teste lê a configuração, e ela está correta. Quem falhou foi o pedido da porta 80, que outro programa já ocupa. `sudo ss -tlnp 'sport = :80'` mostra o nome e o PID dele. Teste de configuração não prova que o serviço sobe: ele elimina uma classe de erro, a mais comum numa mudança de arquivo.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`reload` e `daemon-reload` são pedidos a pessoas diferentes",
          text: "`systemctl reload nginx` manda o `nginx` reler o `nginx.conf`. `systemctl daemon-reload` manda o systemd reler os arquivos das unidades. Mudou o `.service`, é o segundo, e depois um `restart` para o programa nascer com a unidade nova.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-promocao-entra-no-ar",
            kind: "terminal",
            level: "pratica",
            title: "A promoção entra no ar",
            prompt:
              "A bia deixou em `~/loja.conf` a configuração nova do site, que entra no lugar de `/etc/nginx/conf.d/loja.conf`. Ela saiu com pressa e não testou.\n- `http://localhost:8080/promo` precisa levar para a página `/junho.html`.\n- A página inicial continua respondendo.\n- Há gente comprando: o `nginx` não pode parar nem reiniciar, em momento nenhum.\nAqui, o pedido ao `nginx` é por `systemctl` ou `nginx -s`: nesta máquina simulada, o sinal HUP não tem efeito, nem pelo `kill` nem pelo `systemctl kill`.",
            setup: {
              files: {
                "/etc/nginx/conf.d/loja.conf": LOJA_CONF,
                "/home/ana/loja.conf": LOJA_CONF_NOVA,
                "/srv/loja/index.html": "loja no ar\n",
                "/srv/loja/junho.html": "promocao de junho\n",
              },
              services: [{ name: "nginx", active: true, enabled: true }],
            },
            goals: [
              {
                name: "`/promo` leva para `/junho.html`",
                check:
                  "curl -sI localhost:8080/promo | grep -Eq '^HTTP/1.1 30[1278]' && curl -sI localhost:8080/promo | tr -d '\\r' | grep -Eiq '^location: .*/junho\\.html$'",
                hint: "`curl -I localhost:8080/promo` mostra a resposta. Se ainda é 404, o `nginx` não leu o arquivo novo: `sudo nginx -t` diz por quê.",
              },
              {
                name: "A página inicial responde",
                check: "curl -fs localhost:8080 | grep -q 'loja no ar'",
                hint: "O site caiu. Veja `systemctl status nginx` e recomece o exercício: desta vez, teste antes.",
              },
              {
                name: "É o mesmo `nginx` das 11:32, sem reinício",
                check: "p=$(cat /run/nginx.pid) && ps -o lstart= -p $p | grep -q '11:32:05 2026'",
                hint: "O processo principal nasceu de novo, sinal de `restart` ou `stop`. Recomece o exercício e use o pedido que mantém o processo.",
              },
            ],
            solution: [
              "sudo cp loja.conf /etc/nginx/conf.d/loja.conf",
              "sudo nginx -t",
              "sudo sed -i 's/retorn/return/' /etc/nginx/conf.d/loja.conf",
              "sudo nginx -t && sudo systemctl reload nginx",
              "curl -I localhost:8080/promo",
            ],
            hints: [
              "Copie o arquivo para o lugar e rode `sudo nginx -t` antes de qualquer outra coisa. Ele dá o arquivo e a linha.",
              "Uma palavra da linha 7 está escrita errada. Corrija com `sudo nano /etc/nginx/conf.d/loja.conf` e teste de novo.",
              "`sudo nginx -t && sudo systemctl reload nginx`",
            ],
            explain:
              "Entre a cópia e a correção, o arquivo em disco estava quebrado e o site seguiu no ar com o que tinha na memória. É uma janela perigosa: se a máquina reiniciasse nesse minuto, o `nginx` não subiria. Por isso o teste vem logo depois da cópia, e não no fim do dia.",
          },
        },
      ],
    },
    {
      id: "puxar-e-esperar",
      title: "Puxar não é esperar",
      covers: ["lx-servicos-com-systemd--dependencia-e-ordem"],
      blocks: [
        {
          k: "texto",
          text: "Uma unidade pode dizer duas coisas sobre outra, e quase todo mundo escreve só uma. A primeira é o que puxar junto. `Wants=banco.service` pede o banco e segue mesmo que ele falhe. `Requires=` é mais dura: se alguém parar o banco, esta unidade para também. A segunda é a ordem. `After=banco.service` manda esperar o banco terminar de iniciar. Sem `After=`, os dois começam ao mesmo tempo, mesmo com `Requires=`. E `After=` sozinho não puxa ninguém: só vale se os dois forem iniciar.",
        },
        {
          k: "diagrama",
          caption:
            "`Requires=` sozinho deixa a loja procurar o banco antes de ele existir. Com `After=`, ela espera.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              {
                label: "Só `Requires=`",
                text: "banco e loja começam juntos; a loja não acha o banco",
              },
              {
                label: "Com `After=`",
                text: "banco começa e termina de iniciar; então a loja começa",
              },
            ],
          },
        },
        {
          k: "texto",
          text: "Terminou de iniciar, para o systemd, pode ser só o processo ter nascido. O banco ainda pode levar segundos para aceitar conexão. Um programa bem escrito tenta de novo, e nenhuma linha da unidade substitui isso. `Before=` é o `After=` escrito do outro lado: útil quando você não pode mexer na unidade que deve esperar.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O que cada unidade diz das outras (todas estão habilitadas)",
          code: "# banco.service\nAfter=network.target\n\n# loja.service\nWants=banco.service\nAfter=banco.service\n\n# migra.service      ajusta as tabelas e termina\nRequires=banco.service\nAfter=banco.service\nBefore=loja.service\n\n# painel.service\nRequires=loja.service\nAfter=loja.service\n\n# aviso.service      manda a mensagem de que tudo abriu\nWants=loja.service\nAfter=painel.service",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-da-partida",
            kind: "ordenar",
            level: "pratica",
            title: "A ordem da partida",
            prompt:
              "Com as cinco unidades acima, ponha a partida na ordem em que o systemd deixa cada uma começar.",
            items: [
              "`network.target`",
              "`banco.service`",
              "`migra.service`",
              "`loja.service`",
              "`painel.service`",
              "`aviso.service`",
            ],
            hints: [
              "Para a ordem, só `After=` e `Before=` contam. Risque `Wants=` e `Requires=`.",
              "A `loja` não fala da `migra`, mas a `migra` fala da `loja`.",
              "O `aviso` puxa a `loja` e espera o `painel`.",
            ],
            explain:
              "Se a `migra` falhar, a `loja` sobe assim mesmo: ninguém disse que precisava dela, só que vinha depois. Para uma alteração de tabela isso é um risco, e a correção é `Requires=migra.service` com `After=migra.service` na unidade da `loja`.",
          },
        },
        {
          k: "texto",
          text: "Na máquina de verdade você pergunta em vez de deduzir. `systemctl list-dependencies loja` mostra o que ela puxa, e com `--reverse`, quem a puxa. Quando o boot demora, `systemd-analyze critical-chain` mostra a corrente de unidades que segurou o fim. O tempo depois do `@` é quando a unidade ficou pronta; o depois do `+`, quanto ela demorou.",
        },
        {
          k: "terminal",
          title: "Quem segurou o boot",
          lines: [
            { cmd: "systemd-analyze critical-chain" },
            {
              out: 'The time when unit became active or started is printed after the "@" character.\nThe time the unit took to start is printed after the "+" character.\n\ngraphical.target @9.803s\n└─multi-user.target @9.802s\n  └─unattended-upgrades.service @5.694s +4.107s\n    └─network.target @5.690s\n      └─systemd-networkd.service @3.644s +2.044s\n        └─systemd-udevd.service @2.830s +812ms\n          └─sysinit.target @2.811s',
            },
          ],
        },
      ],
    },
    {
      id: "impedir-de-voltar",
      title: "Impedir de voltar",
      covers: ["lx-servicos-com-systemd--mask-e-alvos"],
      blocks: [
        {
          k: "texto",
          text: "Você deu `disable --now` no serviço aposentado. No dia seguinte ele está ativo. `disable` apagou o link do boot e mais nada: qualquer unidade com `Wants=` ou `Requires=` ainda o puxa, um timer ou socket ainda o aciona, e alguém ainda pode dar `start`.",
        },
        {
          k: "terminal",
          title: "O caminho de volta, e a porta fechada",
          lines: [
            { cmd: "systemctl list-dependencies --reverse sincroniza" },
            { out: "sincroniza.service\n● └─painel.service" },
            { cmd: "sudo systemctl mask --now sincroniza" },
            { out: "Created symlink /etc/systemd/system/sincroniza.service → /dev/null." },
            { cmd: "sudo systemctl start sincroniza" },
            {
              out: "Failed to start sincroniza.service: Unit sincroniza.service is masked.",
            },
          ],
        },
        {
          k: "texto",
          text: "`/etc/systemd/system` ganha de `/usr/lib/systemd/system`, que é onde os pacotes põem as unidades. `mask` aproveita isso: cria em `/etc` um link com o nome do serviço apontando para `/dev/null`, e o systemd passa a ler um arquivo vazio. O original fica intacto, e `systemctl unmask sincroniza` devolve tudo. Por isso mesmo, `mask` recusa uma unidade que já mora em `/etc/systemd/system`: o lugar do link está ocupado. Se ela é sua, tire o arquivo de lá.",
        },
        {
          k: "texto",
          text: "Quem puxava com `Wants=` continua subindo, sem o mascarado. Quem puxava com `Requires=` passa a falhar. Confira com `--reverse` antes de mascarar.",
        },
        {
          k: "texto",
          text: "Falta o destino do boot. `systemctl get-default` diz a que alvo a máquina chega: `graphical.target` inclui a tela gráfica, e `multi-user.target` para antes dela, com rede e serviços. Num servidor sem tela, o segundo basta: `sudo systemctl set-default multi-user.target`, que vale a partir do próximo boot. Há um `isolate`, que muda de alvo na hora e para o que não faz parte dele. Numa conexão remota, deixe-o quieto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-do-reinicio-de-sexta",
            kind: "terminal",
            level: "pratica",
            title: "Antes do reinício de sexta",
            prompt:
              "A máquina reinicia na sexta e ninguém estará olhando. Deixe cada serviço como deve ficar.\n- `site` está no ar e precisa voltar sozinho. Ele atende clientes agora: não reinicie.\n- `sincroniza` foi aposentado. Ele não roda mais, nem puxado por outra unidade, nem à mão. O arquivo dele em `/usr/lib/systemd/system` é de um pacote e fica onde está.\n- `painel` continua no ar e no boot, com a unidade dele sem alteração.\n- `homologa` é de teste: fica parado agora e depois do reinício.\n- É um servidor sem tela: o boot termina em `multi-user.target`.",
            setup: {
              files: {
                "/etc/systemd/system/site.service": servico({
                  descricao: "Site da loja",
                  comando: "/bin/bash /opt/loja/site.sh",
                }),
                "/etc/systemd/system/homologa.service": servico({
                  descricao: "Site de homologacao",
                  comando: "/bin/bash /opt/loja/site.sh",
                }),
                "/etc/systemd/system/painel.service": servico({
                  descricao: "Painel da loja",
                  comando: "/bin/bash /opt/loja/painel.sh",
                  unit: "Wants=sincroniza.service\nAfter=network.target",
                }),
                "/usr/lib/systemd/system/sincroniza.service": servico({
                  descricao: "Sincroniza precos com o sistema antigo",
                  comando: "/bin/bash /opt/loja/sincroniza.sh",
                }),
                "/opt/loja/site.sh": programa("site no ar"),
                "/opt/loja/painel.sh": programa("painel no ar"),
                "/opt/loja/sincroniza.sh": programa("copiando precos do sistema antigo"),
              },
              services: [
                { name: "site", active: true, enabled: false },
                { name: "painel", active: true, enabled: true },
                { name: "sincroniza", active: true, enabled: true },
                { name: "homologa", active: false, enabled: false },
              ],
            },
            goals: [
              {
                name: "O `site` volta no boot, e não foi reiniciado",
                check:
                  "systemctl is-active -q site && systemctl is-enabled -q site && ps -o lstart= -p $(systemctl show -p MainPID --value site) | grep -q '11:32:05 2026'",
                hint: "Ele já está no ar: falta só a parte do boot. Se a hora do início mudou, recomece o exercício.",
              },
              {
                name: "O `sincroniza` está parado e ninguém consegue iniciar",
                check:
                  "[ -s /usr/lib/systemd/system/sincroniza.service ] && ! systemctl is-active -q sincroniza && systemctl restart painel && ! systemctl is-active -q sincroniza && ! systemctl start sincroniza 2> /dev/null && ! systemctl is-active -q sincroniza",
                hint: "`disable` tira do boot, e o `painel` puxa de novo. Que ordem proíbe todo início?",
              },
              {
                name: "O `painel` segue no ar, no boot e com a mesma unidade",
                check:
                  "systemctl is-active -q painel && systemctl is-enabled -q painel && grep -qx 'Wants=sincroniza.service' /etc/systemd/system/painel.service && [ ! -d /etc/systemd/system/painel.service.d ]",
                hint: "O `painel` não muda. O problema se resolve do lado do `sincroniza`.",
              },
              {
                name: "O `homologa` continua fora do ar e do boot",
                check:
                  '! systemctl is-active -q homologa && [ "$(systemctl is-enabled homologa)" = disabled ]',
                hint: "Ele já estava certo. `sudo systemctl disable --now homologa` devolve ao estado do começo.",
              },
              {
                name: "O boot termina em `multi-user.target`",
                check: '[ "$(systemctl get-default)" = multi-user.target ]',
                hint: "`systemctl get-default` mostra o de hoje. O par dele é `set-default`.",
              },
            ],
            solution: [
              "systemctl is-active site painel sincroniza homologa",
              "systemctl is-enabled site painel sincroniza homologa",
              "sudo systemctl enable site",
              "systemctl list-dependencies --reverse sincroniza",
              "sudo systemctl disable --now sincroniza",
              "sudo systemctl mask sincroniza",
              "sudo systemctl set-default multi-user.target",
            ],
            hints: [
              "Comece com `is-active` e `is-enabled` dos quatro e compare com a lista. Um deles já está certo.",
              "Para o `site`, `enable` sem `--now` e sem `restart`. Para o `sincroniza`, `disable` não basta.",
              "`sudo systemctl enable site`, `sudo systemctl mask --now sincroniza` e `sudo systemctl set-default multi-user.target`.",
            ],
            explain:
              "Você acaba de fazer a revisão que evita a sexta-feira da abertura. Um detalhe do futuro: quem encontrar o `sincroniza` mascarado daqui a um ano não vai saber por quê. O systemd não guarda motivo, então anote onde a equipe olha.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-roteiro-do-plantao",
    kind: "achar-linha",
    level: "desafio",
    title: "O roteiro do plantão",
    prompt:
      "Este script roda como `root` na manutenção de quinta. Cada comentário diz o que o trecho deve conseguir. Marque todas as linhas em que o comando não entrega o que o comentário promete.",
    lang: "bash",
    code: `# Site: entra a configuração nova sem derrubar quem está comprando
cp nova/loja.conf /etc/nginx/conf.d/loja.conf
nginx -t || exit 1
systemctl restart nginx

# Fila: começa hoje e volta sozinha depois de qualquer reinício
systemctl start fila
systemctl is-active fila

# Sincroniza: aposentado, não roda mais. O painel tem Wants= dele e não muda
systemctl disable --now sincroniza

# SSH: entra a regra nova, sem trancar ninguém para fora se houver erro
sshd -t && systemctl reload ssh

# Etiquetas (já habilitado): para agora, para trocar o papel, e volta no próximo boot
systemctl stop etiquetas

# Relatório: sai do boot, mas a bia ainda o inicia quando precisa
systemctl disable relatorio`,
    lines: [4, 7, 11],
    hints: [
      "Para cada trecho, separe o que o comentário pede em duas perguntas: como fica agora, e como fica depois do reinício?",
      "Testar antes evita subir com erro. Evita também que a conexão caia?",
      "São três linhas, em três trechos diferentes. Os dois últimos trechos estão certos.",
    ],
    explain:
      "As trocas são `systemctl reload nginx`, `systemctl enable --now fila` e `systemctl mask --now sincroniza`. Repare que o `is-active` da linha 8 responderia `active`, e o roteiro terminaria verde. É o `resolvido` da sexta à noite de novo: a conferência olhou o agora, e a promessa falava do reinício.",
  },
  recap: [
    "`start` vale agora, `enable` vale no boot. Antes de um reinício, confira os dois com `is-active` e `is-enabled`.",
    "No `status`, leia `Loaded` e `Active` antes das mensagens. O `start` calado não prova que o serviço ficou de pé.",
    "A causa é o primeiro erro da tentativa. `203/EXEC` é o arquivo do programa, `217/USER` é a conta, `1` é o programa que falou.",
    "Teste a configuração e use `reload`. `restart` derruba conexões e, com erro, derruba o serviço.",
    "`Wants=` e `Requires=` puxam; `After=` e `Before=` põem em ordem. Uma coisa não traz a outra.",
    "`disable` tira do boot. `mask` proíbe tudo, até o `unmask`.",
  ],
};
