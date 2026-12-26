import type { Lesson } from "@/domain/lesson";

const linha = (hora: string, quem: string, resto: string) =>
  `2026-03-09T${hora}+00:00 web01 sudo: ${quem.padStart(8)} : ${resto}`;

const como = (tty: string, casa: string, comando: string) =>
  `TTY=${tty} ; PWD=${casa} ; USER=root ; COMMAND=${comando}`;

const AUTH = `${[
  linha("09:12:04.118204", "ana", como("pts/0", "/home/ana", "/usr/bin/systemctl restart loja")),
  linha(
    "11:40:22.804117",
    "davi",
    `command not allowed ; ${como("pts/2", "/home/davi", "/usr/bin/systemctl stop estoque")}`,
  ),
  linha("13:05:47.330912", "bia", como("pts/1", "/home/bia", "/usr/bin/systemctl stop loja")),
  linha("13:06:02.519340", "bia", como("pts/1", "/home/bia", "/usr/bin/systemctl start loja")),
  linha("13:58:19.077451", "caio", como("pts/3", "/tmp", "/usr/bin/systemctl stop estoque")),
  linha("14:20:33.661028", "ana", como("pts/0", "/home/ana", "/usr/bin/systemctl status estoque")),
  linha("14:31:09.245573", "bia", como("pts/1", "/home/bia", "/bin/bash")),
].join("\n")}\n`;

export const lesson: Lesson = {
  topicId: "lx-root-e-sudo",
  opening:
    "A bia cuida do site e precisa mexer no `nginx.conf`. Você libera para ela um comando só: `/usr/bin/vim /etc/nginx/nginx.conf`. No dia seguinte ela vira a tela para você, rindo, e o prompt diz `root@web01`. Ela não descobriu senha nenhuma. O que a sua regra liberou?",
  goal: "No fim você sobe de poder só no comando que pede, escreve uma regra de `sudo` que libera uma tarefa e nada além, reconhece a que entrega a máquina e acha no registro quem fez o quê.",
  chapters: [
    {
      id: "quem-ninguem-barra",
      title: "A conta que ninguém barra",
      covers: ["lx-root-e-sudo--root-e-menor-privilegio", "lx-root-e-sudo--su-e-sudo"],
      blocks: [
        {
          k: "texto",
          text: "O `root` é o UID 0, e o kernel não confere permissão de arquivo para ele. Isso resolve problemas e cria outros: o `Permission denied` que salvaria você de um caminho digitado errado não aparece. E tudo o que você roda como `root`, um script baixado inclusive, ganha o mesmo poder.",
        },
        {
          k: "texto",
          text: "Daí o menor privilégio: trabalhe com a sua conta e suba só no comando que exige, pelo tempo dele. Dois programas fazem isso. A diferença está em qual senha eles pedem.",
        },
        {
          k: "tabela",
          caption: "`su` troca de conta, `sudo` empresta o poder",
          head: ["Comando", "Senha que pede", "O que você recebe"],
          rows: [
            ["`su - bia`", "A da bia", "Um terminal da bia, na casa dela"],
            ["`su bia`", "A da bia", "Um terminal da bia com restos do seu ambiente"],
            ["`sudo comando`", "A sua", "Um comando como `root`"],
            ["`sudo -u postgres comando`", "A sua", "Um comando como outra conta"],
            ["`sudo -i`", "A sua", "Um terminal de `root`, até o `exit`"],
          ],
        },
        {
          k: "texto",
          text: "No Ubuntu, o `root` vem sem senha válida, e `su -` responde `Authentication failure` com qualquer coisa que você digite. É de propósito: ninguém divide uma senha de `root`, e cada um usa a própria. O `sudo` guarda a confirmação por alguns minutos, e `sudo -k` esquece na hora.",
        },
        {
          k: "texto",
          text: "Olhe sempre o último caractere do prompt. `$` é conta comum, `#` é `root`. Quem deixa um `sudo -i` aberto e volta do almoço costuma esquecer qual dos dois está na tela, e é aí que o `rm` errado passa. Saia com `exit` assim que terminar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "complete-a-subida",
            kind: "lacunas",
            level: "aquecimento",
            title: "Complete a subida",
            prompt: "Preencha a opção que falta em cada comando, com o traço.",
            lang: "bash",
            template:
              "# ver o que a sua conta pode fazer com o sudo\nsudo {{1}}\n\n# rodar whoami como a conta www-data\nsudo {{2}} www-data whoami\n\n# abrir um terminal de root, com o ambiente dele\nsudo {{3}}\n\n# virar a bia, na casa dela e com o ambiente dela\nsu {{4}} bia",
            blanks: [
              { accept: ["-l", "--list", "-ll"] },
              { accept: ["-u", "--user"] },
              { accept: ["-i", "--login"] },
              { accept: ["-", "-l", "--login"] },
            ],
            hints: [
              "As letras vêm de list, user e login.",
              "No `su`, a opção é tão curta que muita gente nem repara: um traço sozinho.",
            ],
            explain:
              "Comece por `sudo -l` em toda máquina nova. Ele mostra as regras que valem para você sem executar nada, e às vezes conta que você tem mais poder do que imaginava.",
          },
        },
      ],
    },
    {
      id: "quem-entra",
      title: "Quem entra, e como não se trancar",
      covers: ["lx-root-e-sudo--quem-pode-usar"],
      blocks: [
        {
          k: "texto",
          text: "Uma regra pronta libera tudo para um grupo. No Debian e no Ubuntu ele se chama `sudo`, e na família Red Hat, `wheel`. Pôr alguém nele é entregar a máquina, então ele é para quem administra. Para quem precisa de uma tarefa só, existe a regra pequena, que vem adiante.",
        },
        {
          k: "terminal",
          title: "Fora do grupo",
          lines: [
            { cmd: "sudo ls /root" },
            {
              out: "[sudo] password for bia: \nbia is not in the sudoers file.\nThis incident has been reported to the administrator.",
            },
          ],
        },
        {
          k: "texto",
          text: "O perigo está em mexer nisso num servidor distante. Se o último administrador sair do grupo, ou se o arquivo de regras ficar com erro, não sobra ninguém para consertar. A proteção é uma sessão de `root` já aberta em outro terminal, que continua valendo enquanto você testa. Sem ela, resta o console do provedor ou o modo de recuperação, com a máquina fora do ar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "troque-o-administrador",
            kind: "ordenar",
            level: "pratica",
            title: "Troque o administrador sem se trancar",
            prompt:
              "O caio é o único administrador e vai passar o servidor para a nina, que já tem conta. Ponha os passos na ordem em que, se algo der errado, ainda há como voltar.",
            items: [
              "Abrir outro terminal e deixar nele um `sudo -i`",
              "Pôr a nina no grupo com `usermod -aG sudo nina`",
              "Pedir que ela saia, entre de novo e rode `sudo id`",
              "Tirar o caio com `gpasswd -d caio sudo`",
              "Conferir quem sobrou com `getent group sudo`",
              "Fechar o terminal que ficou aberto como `root`",
            ],
            hints: [
              "A rede de segurança é a primeira a ser montada e a última a ser recolhida.",
              "O caio só pode sair depois de provado que a nina consegue. E o grupo só vale para ela num login novo.",
            ],
            explain:
              "Se a nina errar a senha ou o grupo não tiver pegado, o caio ainda está lá. O teste é com a conta dela, num login dela: rodar `id nina` mostra o cadastro, e não prova que o `sudo` aceita.",
          },
        },
      ],
    },
    {
      id: "o-que-o-sudo-nao-ve",
      title: "O `>` que o `sudo` não vê",
      covers: ["lx-root-e-sudo--redirecionamento-e-path"],
      blocks: [
        {
          k: "terminal",
          title: "Com `sudo`, e negado",
          lines: [
            { cmd: 'sudo echo "10.0.0.12 estoque.local" >> /etc/hosts' },
            { out: "-bash: /etc/hosts: Permission denied" },
            { cmd: 'echo "10.0.0.12 estoque.local" | sudo tee -a /etc/hosts' },
            { out: "10.0.0.12 estoque.local" },
          ],
        },
        {
          k: "texto",
          text: "Leia quem reclamou: `-bash`. O seu terminal abre o arquivo do `>>` antes de chamar o `sudo`, e ele é você, sem poder nenhum. O `echo` rodaria como `root` à toa. Com o `tee`, quem abre o arquivo é um programa que já subiu. O `-a` acrescenta. Sem ele, o `tee` apaga tudo o que havia, igual ao `>`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O mesmo engano, ao contrário",
          text: "`sudo cat /etc/shadow > copia` funciona, e é pior. O `cat` lê como `root`, e o seu terminal grava em `copia`, um arquivo seu, com o modo comum. O segredo saiu do lugar protegido e ficou legível para outras contas. Se precisa mesmo da cópia, faça as duas pontas subirem: `sudo cp -p`, para uma pasta do `root`.",
        },
        {
          k: "texto",
          text: "O asterisco segue a mesma lógica. Em `sudo ls /root/*.txt`, quem procura os nomes é o seu terminal, que não enxerga `/root`, e o `ls` recebe o asterisco ao pé da letra: `cannot access '/root/*.txt'`. `sudo sh -c 'ls /root/*.txt'` resolve, porque aí o terminal que interpreta já é do `root`.",
        },
        {
          k: "texto",
          text: "A outra surpresa é o `command not found` num programa que funciona sem `sudo`. O `sudo` troca o seu `PATH` por uma lista fixa, a `secure_path`, só com pastas do sistema. Se ele usasse a sua, alguém que gravasse um `ls` falso em `~/bin` teria o arquivo executado como `root`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duas-surpresas",
            kind: "terminal",
            level: "pratica",
            title: "Dois pedidos com `sudo`",
            prompt:
              "Dois pedidos na mesma máquina:\n- acrescente a linha `10.0.0.12 estoque.local` ao `/etc/hosts`, sem perder o que já está lá;\n- o script `~/bin/limpa-cache` funciona, mas `sudo limpa-cache` responde `command not found`. Faça esse comando funcionar de qualquer pasta. Como ele vai rodar como `root`, nenhuma conta comum pode conseguir alterar o arquivo.",
            setup: {
              files: {
                "/home/ana/bin/limpa-cache": {
                  content:
                    '#!/bin/bash\nrm -rf /var/cache/loja/*\necho "cache limpo por $(whoami)"\n',
                  mode: "0755",
                },
                "/var/cache/loja/pagina-1.html": "velha\n",
              },
            },
            goals: [
              {
                name: "O `/etc/hosts` ganhou a linha e manteve as outras",
                check:
                  "grep -Eqx '10\\.0\\.0\\.12[[:space:]]+estoque\\.local *' /etc/hosts && grep -Eq '^127\\.0\\.0\\.1[[:space:]]+localhost' /etc/hosts && grep -q ip6-allnodes /etc/hosts",
                hint: "`tee` sem `-a` apaga o arquivo. Se isso aconteceu, reinicie o exercício.",
              },
              {
                name: "`sudo limpa-cache` funciona de qualquer pasta",
                check:
                  "cd / && runuser -u ana -- sudo -n limpa-cache | grep -qx 'cache limpo por root'",
                hint: "O `sudo` só procura nas pastas da `secure_path`. `/usr/local/bin` é uma delas, feita para programas da casa.",
              },
              {
                name: "Só o `root` consegue alterar o que roda",
                check:
                  'ok() { d=$1; while ! runuser -u ana -- test -w "$d" && [ "$(stat -c %U "$d")" = root ]; do [ "$d" = / ] && return 0; d=$(dirname "$d"); done; return 1; }; p=$(PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin command -v limpa-cache) || exit 1; while [ -L "$p" ]; do ok "$(dirname "$p")" || exit 1; t=$(readlink "$p"); case $t in /*) p=$t ;; *) p=$(dirname "$p")/$t ;; esac; done; [ -f "$p" ] && ok "$p" && runuser -u ana -- sh -c \'mkdir -p /home/ana/bin && rm -f /home/ana/bin/limpa-cache && echo "echo trocado" > /home/ana/bin/limpa-cache && chmod 755 /home/ana/bin/limpa-cache\' && cd / && runuser -u ana -- sudo -n limpa-cache | grep -qx "cache limpo por root"',
                hint: "Um link para a sua pasta continua levando à sua pasta: mesmo com o arquivo do `root`, você renomeia e põe outro no lugar. Leve uma cópia para uma pasta do `root`.",
              },
            ],
            solution: [
              "echo '10.0.0.12 estoque.local' | sudo tee -a /etc/hosts",
              "sudo install -m 755 ~/bin/limpa-cache /usr/local/bin/limpa-cache",
              "ls -l /usr/local/bin/limpa-cache",
              "sudo limpa-cache",
            ],
            hints: [
              "Para o arquivo, quem grava tem de ser um programa que rode com `sudo`. Qual lê a entrada e escreve num arquivo?",
              "Para o script, leve uma cópia para uma pasta da `secure_path`. O `sudo cp` cria o arquivo já como `root`.",
              "`echo '…' | sudo tee -a /etc/hosts` e `sudo install -m 755 ~/bin/limpa-cache /usr/local/bin/`.",
            ],
            explain:
              "`sudo ~/bin/limpa-cache` também funcionaria, com o caminho inteiro. O problema é quem manda no arquivo e na pasta: se um dos dois é seu, quem tomar a sua conta troca o conteúdo e espera você rodar como `root`.",
          },
        },
      ],
    },
    {
      id: "uma-regra-campo-a-campo",
      title: "Uma regra, campo a campo",
      covers: ["lx-root-e-sudo--visudo-e-sudoers-d", "lx-root-e-sudo--ler-e-escrever-regra"],
      blocks: [
        {
          k: "codigo",
          lang: "texto",
          title: "Quem, onde, como quem, o quê",
          code: "bia  web01=(root)  /usr/bin/systemctl restart loja",
          notes: [
            {
              from: 1,
              text: "A conta `bia`, na máquina `web01`, agindo como `root`, pode rodar este comando. `%equipe` no lugar do nome seria um grupo, e `ALL` no lugar da máquina serve para qualquer uma.",
            },
          ],
        },
        {
          k: "texto",
          text: "O comando vai com o caminho completo, e os argumentos fazem parte da regra. Escrito assim, `systemctl stop loja` não passa, nem `systemctl restart loja estoque`. Já uma regra só com `/usr/bin/systemctl`, sem argumentos, libera o programa com qualquer argumento. E para ver o estado, `systemctl status loja`, ninguém precisa de `sudo`.",
        },
        {
          k: "texto",
          text: "Escreva num arquivo próprio, com `sudo visudo -f /etc/sudoers.d/bia`. O `visudo` confere a sintaxe antes de gravar. Se houver erro, ele pergunta o que fazer: `e` volta a editar, `x` sai sem gravar, e `Q` grava com erro, a resposta que você nunca dá. Um arquivo com defeito pode deixar todo mundo sem `sudo`. O `visudo` também grava com permissão `0440`. Se você criou o arquivo de outro jeito, com `tee`, ajuste com `sudo chmod 440`, ou o `visudo -c` reclama.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O arquivo certo que não vale nada",
          text: "O `sudo` pula, nessa pasta, todo nome que tem ponto ou termina em `~`. A regra em `/etc/sudoers.d/bia.conf` está perfeita e é ignorada, sem aviso. `sudo visudo -c` lista os arquivos que ele leu, e `sudo -l -U bia` mostra o que passou a valer para ela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "leia-a-linha",
            kind: "quiz",
            level: "pratica",
            title: "Leia a linha",
            prompt:
              'O que esta regra permite?\n\n`%equipe ALL=(loja) NOPASSWD: /srv/loja/bin/recarregar ""`\n\nAs aspas vazias no fim querem dizer: nenhum argumento.',
            options: [
              {
                text: "A conta `equipe` roda o programa como `root`, sem senha",
                correct: false,
                feedback:
                  "O `%` indica um grupo, e o que está entre parênteses é a conta usada: `loja`, e não `root`.",
              },
              {
                text: "Quem é do grupo `equipe` roda o programa como `loja`, sem senha",
                correct: true,
                feedback:
                  "É isso: `sudo -u loja /srv/loja/bin/recarregar`, sem senha e sem nada depois do nome.",
              },
              {
                text: "Quem é do grupo `equipe` roda qualquer programa como a conta `loja`",
                correct: false,
                feedback: "Só o programa escrito, e sem argumentos. `sudo -u loja bash` é negado.",
              },
              {
                text: "A conta `loja` roda o programa como qualquer pessoa do grupo `equipe`",
                correct: false,
                feedback:
                  "Está invertido. Antes do sinal de igual fica quem pede. Entre parênteses, em nome de quem roda.",
              },
            ],
            hints: [
              "Leia em quatro partes: quem, onde, como quem, o quê.",
              "`%` na frente é grupo. Entre parênteses está a conta que vai rodar o comando.",
            ],
            explain:
              "Repare que o `root` nem aparece. Quando o programa só precisa dos arquivos da loja, rodar como a conta `loja` limita o estrago a ela. Pergunte sempre se a tarefa precisa mesmo do `root`, ou só de outra conta.",
          },
        },
        {
          k: "texto",
          text: "Quando duas regras combinam com o mesmo comando, vale a última, na ordem de leitura. E `NOPASSWD:` antes do comando dispensa a senha. Ele existe para automação, que não tem quem digite, e pede um comando fechado, com todos os argumentos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "passa-ou-nao-passa",
            kind: "prever",
            level: "pratica",
            title: "Passa ou não passa?",
            prompt:
              "A pessoa que escreveu estas duas regras queria que a bia cuidasse dos serviços sem poder parar a loja. A bia tenta quatro comandos. Para cada um, na ordem, escreva `sim` ou `nao`, um por linha.",
            lang: "texto",
            code: "bia ALL=(root) /usr/bin/systemctl\nbia ALL=(root) !/usr/bin/systemctl stop loja\n\nTentativas:\nsudo systemctl start loja\nsudo systemctl stop loja\nsudo systemctl stop loja.service\nsudo systemctl stop loja estoque",
            accept: [
              "sim\nnao\nsim\nsim",
              "sim\nnão\nsim\nsim",
              "Sim\nNao\nSim\nSim",
              "Sim\nNão\nSim\nSim",
              "Sim\nnao\nsim\nsim",
              "Sim\nnão\nsim\nsim",
            ],
            hints: [
              "A segunda regra nega, com o `!`, um comando escrito exatamente daquele jeito.",
              "`loja` e `loja.service` são o mesmo serviço para o `systemctl`. Para o `sudo`, são textos iguais?",
            ],
            explain:
              "O `sudo` compara texto e não sabe o que o comando faz. Negar uma forma deixa todas as outras abertas, e a loja para do mesmo jeito. A saída é inverter: liberar `restart loja` e nada mais. Com as duas linhas trocadas de ordem, nem a primeira tentativa de parar seria barrada, porque a última regra que combina é a que vale.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-regra-da-bia",
            kind: "terminal",
            level: "pratica",
            title: "A regra da bia",
            prompt:
              "A bia precisa de duas coisas, e só delas: reiniciar o serviço `loja` e editar `/etc/loja/site.conf`. Escreva a regra num arquivo próprio em `/etc/sudoers.d`, sem mexer no `/etc/sudoers`.\n- Ela confirma com a própria senha, que neste laboratório é `lab`.\n- Para editar um arquivo, o comando da regra é `sudoedit`, sem caminho na frente, seguido do caminho do arquivo.\n- Reiniciar o `estoque`, parar a `loja`, abrir um terminal de `root` ou editar outro arquivo tem de ser negado.\nTeste com `su - bia`.",
            setup: {
              users: [{ name: "bia" }],
              files: {
                "/etc/loja/site.conf": "[site]\nporta = 80\n",
                "/etc/systemd/system/loja.service":
                  "[Unit]\nDescription=Loja\n\n[Service]\nExecStart=/bin/sleep 1000000\n\n[Install]\nWantedBy=multi-user.target\n",
                "/etc/systemd/system/estoque.service":
                  "[Unit]\nDescription=Estoque\n\n[Service]\nExecStart=/bin/sleep 1000000\n\n[Install]\nWantedBy=multi-user.target\n",
              },
              services: [
                { name: "loja", active: true, enabled: true },
                { name: "estoque", active: true, enabled: true },
              ],
            },
            goals: [
              {
                name: "A bia reinicia a `loja` com a senha dela",
                check:
                  "id -nG bia | grep -qvw sudo && runuser -u bia -- sh -c 'sudo -k; echo lab | sudo -S -p \"\" systemctl restart loja || echo lab | sudo -S -p \"\" systemctl restart loja.service' > /dev/null 2>&1 && ! runuser -u bia -- sh -c 'sudo -k; sudo -n systemctl restart loja || sudo -n systemctl restart loja.service' > /dev/null 2>&1",
                hint: "`sudo -l -U bia` mostra o que vale para ela. Se não aparece nada, olhe o nome do arquivo e rode `sudo visudo -c`. E sem `NOPASSWD`.",
              },
              {
                name: "A bia edita `/etc/loja/site.conf` com `sudoedit`",
                check:
                  "sudo -l -U bia | grep -Eq '^ *[(](root|ALL)[^)]*[)][^()]*sudoedit /etc/loja/site\\.conf *(,|$)'",
                hint: "Dois comandos cabem na mesma regra, separados por vírgula. O que está entre parênteses, `(root)`, é a conta que grava o arquivo.",
              },
              {
                name: "Os vizinhos continuam negados",
                check:
                  'id bia > /dev/null && for c in "systemctl stop loja" "systemctl restart estoque" "systemctl restart loja estoque" "systemctl daemon-reload" "bash -c id" "cat /etc/shadow" "tee /etc/loja/site.conf" "nano /etc/loja/site.conf" "-e /etc/shadow" "-e /etc/hosts"; do if runuser -u bia -- sh -c "echo lab | EDITOR=true sudo -S -p \'\' $c" > /dev/null 2>&1 < /dev/null; then exit 1; fi; done && [ -z "$(sudo -l -U bia | sed \'1,/may run the following/d\' | tr \',\' \'\\n\' | sed -E \'s/^ *(\\([^)]*\\))? *(PASSWD: *)?//; s/ *$//\' | grep -vxE \'|(/usr)?/bin/systemctl restart loja(\\.service)?|(/usr/bin/)?sudoedit /etc/loja/site\\.conf\')" ]',
                hint: "`sudo -l -U bia` tem de listar os dois comandos por inteiro, sem curinga, sem `NOPASSWD` e sem nada a mais. Regra só com o nome do programa libera qualquer argumento.",
              },
              {
                name: "A regra está em `/etc/sudoers.d`, e o conjunto é válido",
                check:
                  "visudo -c > /dev/null 2>&1 && ! grep -qw bia /etc/sudoers && [ -z \"$(grep -E '^[^#]*systemctl' /etc/sudoers)\" ] && grep -lE '^[^#]*(systemctl|sudoedit)' /etc/sudoers.d/* | grep -qv '[.~]$'",
                hint: "`sudo visudo -c` diz o que há de errado: uma linha que ele não entende, ou permissão diferente de `0440`.",
              },
            ],
            solution: [
              "echo 'bia ALL=(root) /usr/bin/systemctl restart loja, sudoedit /etc/loja/site.conf' | sudo tee /etc/sudoers.d/bia",
              "sudo chmod 440 /etc/sudoers.d/bia",
              "sudo visudo -c",
              "sudo -l -U bia",
            ],
            hints: [
              "Abra com `sudo visudo -f /etc/sudoers.d/bia`. Uma linha basta: quem, onde, como quem, o quê.",
              "O caminho do `systemctl` aparece com `which systemctl`. Depois dele vai `restart loja`, por extenso.",
              "Separe com vírgula: `/usr/bin/systemctl restart loja, sudoedit /etc/loja/site.conf`.",
            ],
            explain:
              "Com `sudoedit`, a bia edita uma cópia temporária usando a conta dela, e só a gravação final usa o poder. Se ela abrir um terminal de dentro do editor, é um terminal da bia. Repare que a prova da regra é a lista de comandos negados: o que ela consegue você confere em um minuto.",
          },
        },
      ],
    },
    {
      id: "a-regra-que-vira-root",
      title: "A regra pequena que vira `root`",
      covers: ["lx-root-e-sudo--regra-que-vira-root"],
      blocks: [
        {
          k: "texto",
          text: "Agora a resposta da abertura. O Vim aberto com `sudo` roda como `root`. Dentro dele, `:e /etc/shadow` abre outro arquivo e `:!bash` abre um terminal. A regra falava de um arquivo, e o programa não sabe disso. O `less` faz igual com `!bash`, e o `find` com `-exec`. A lista é longa, e tem `tar`, `awk`, `git` e qualquer linguagem de programação. A pergunta que serve para todos: este programa abre outro arquivo ou chama outro programa?",
        },
        {
          k: "texto",
          text: "O curinga engana de outro jeito. No `sudo` clássico, `*` combina com qualquer texto, espaço incluído, então ele aceita argumentos a mais. A regra da bia aqui é `/usr/bin/cat /var/log/loja/*`:",
        },
        {
          k: "terminal",
          title: "O asterisco aceita um segundo arquivo",
          lines: [
            { cmd: "sudo cat /var/log/loja/app.log /etc/shadow | head -4" },
            {
              out: "10:02 pedido 1201\n10:04 pedido 1202\nroot:*:20062:0:99999:7:::\ndaemon:*:20062:0:99999:7:::",
            },
          ],
        },
        {
          k: "texto",
          text: "E há o script. Se a regra libera `/srv/loja/publicar.sh`, e a pessoa pode gravar nele, ou trocar o arquivo na pasta, ela escolhe o que roda como `root`. Antes de liberar um programa, veja com `ls -l` quem manda nele e na pasta dele.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "troque-a-regra",
            kind: "associar",
            level: "pratica",
            title: "Troque a regra",
            prompt: "Cada regra libera mais do que parece. Ligue cada uma ao que pôr no lugar.",
            pairs: [
              {
                left: "`/usr/bin/vim /etc/loja/site.conf`",
                right: "`sudoedit`, seguido do caminho exato",
              },
              {
                left: "`/usr/bin/less /var/log/loja/app.log`",
                right: "Regra nenhuma: leitura se resolve com grupo ou ACL",
              },
              {
                left: "`/srv/loja/publicar.sh`, que a equipe pode gravar",
                right: "Uma cópia do `root`, em `/usr/local/sbin`",
              },
              {
                left: "`ALL, !/usr/bin/bash`",
                right: "Uma lista do que a pessoa faz, sem partir de tudo",
              },
              {
                left: "`/usr/bin/systemctl`, sozinho",
                right: "O mesmo programa, com ação e serviço escritos por inteiro",
              },
            ],
            hints: [
              "Pergunte o que a pessoa quer de verdade: editar, ler, publicar, reiniciar.",
              "Só um dos casos dispensa o `sudo`. É o que não muda nada na máquina.",
            ],
            explain:
              "Proibir com `!` depois de liberar tudo não segura: `sh`, uma cópia do `bash` com outro nome ou um editor fazem o mesmo serviço. O próprio manual do `sudoers` avisa que subtrair comandos de `ALL` não funciona.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Qual `sudo` você tem?",
          text: "Desde a versão 25.10, o Ubuntu traz por padrão o `sudo-rs`, uma reescrita. As regras desta aula valem nos dois, com uma diferença boa: ele recusa o `*` grudado num caminho, como o do `cat`. Entre os argumentos, só aceita o `*` sozinho no fim, e isso a partir da versão 0.2.13. `sudo --version` diz qual é o seu.",
        },
      ],
    },
    {
      id: "quem-fez-o-que",
      title: "Quem fez o quê",
      covers: ["lx-root-e-sudo--registro-de-uso"],
      blocks: [
        {
          k: "texto",
          text: "Cada uso do `sudo` deixa uma linha: quem, em qual terminal, de que pasta e qual comando. Leia com `sudo journalctl -t sudo`. No Debian e no Ubuntu com `rsyslog`, está também em `/var/log/auth.log`, e na família Red Hat, em `/var/log/secure`.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma linha, quebrada para caber",
          code: "2026-03-09T09:12:04.118204+00:00 web01 sudo:      ana :\n  TTY=pts/0 ; PWD=/home/ana ; USER=root ;\n  COMMAND=/usr/bin/systemctl restart loja",
          notes: [
            { from: 1, text: "A hora, a máquina e quem pediu." },
            {
              from: 2,
              text: "`USER` é a conta usada, e não a pessoa. Quem confunde os dois culpa o `root`.",
            },
            {
              from: 3,
              text: "O comando com o caminho. Tentativa negada traz antes `command not allowed`.",
            },
          ],
        },
        {
          k: "texto",
          text: "O registro tem um ponto cego. Depois de `sudo -i`, aparece uma linha com `/bin/bash`, e nada do que foi feito lá dentro. Por isso equipe que precisa prestar contas usa `sudo` comando a comando. E como o `root` também consegue editar o próprio registro, servidor importante manda uma cópia dele, na hora, para outra máquina.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-parou-o-estoque",
            kind: "terminal",
            level: "pratica",
            title: "Quem parou o estoque?",
            prompt:
              "Ontem à tarde o serviço `estoque` ficou fora do ar, porque alguém o parou à mão. O registro está em `/var/log/auth.log`. Escreva em `~/resposta.txt` duas linhas:\n- na primeira, a conta que parou o serviço e a hora, assim: `nome 09:12`;\n- na segunda, a conta que abriu um terminal de `root` naquele dia, 9 de março.\nLer esse arquivo não exige `sudo` para a ana, que é do grupo `adm`.",
            setup: {
              files: {
                "/var/log/auth.log": {
                  content: AUTH,
                  owner: "syslog",
                  group: "adm",
                  mode: "0640",
                },
              },
            },
            goals: [
              {
                name: "A primeira linha diz quem parou o `estoque`, e quando",
                check:
                  "[ \"$(sed -n 1p /home/ana/resposta.txt | tr -s ' ' | sed 's/ $//')\" = 'caio 13:58' ]",
                hint: "Duas contas tentaram o mesmo comando. Uma delas tem um aviso a mais na linha.",
              },
              {
                name: "A segunda linha diz quem abriu um terminal de `root`",
                check: "[ \"$(sed -n 2p /home/ana/resposta.txt | tr -d ' ')\" = bia ]",
                hint: "Um terminal é um `bash`. Procure o que vem depois de `COMMAND=`.",
              },
            ],
            solution: [
              "grep 'stop estoque' /var/log/auth.log",
              "grep 'COMMAND=.*/bash' /var/log/auth.log",
              "printf 'caio 13:58\\nbia\\n' > ~/resposta.txt",
            ],
            hints: [
              "`grep 'stop estoque' /var/log/auth.log` mostra duas linhas. Leia as duas até o fim.",
              "`command not allowed` quer dizer que o `sudo` recusou. Quem sobrou?",
              "Para o terminal, `grep bash /var/log/auth.log`. Escreva a resposta com `printf` ou com o nano.",
            ],
            explain:
              "O davi tentou às 11:40 e foi barrado, e o caio conseguiu às 13:58. A linha das 14:31 é a que não fecha: a bia virou `root`, e o registro não conta o que ela fez depois. Trate o achado como começo de conversa, porque a linha prova a conta usada, e não quem estava no teclado.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "revise-as-regras-da-equipe",
    kind: "achar-linha",
    level: "desafio",
    title: "Revise as regras da equipe",
    prompt:
      "Cada comentário diz o que a regra abaixo dele deveria permitir. Marque todas as regras que permitem mais do que o comentário promete. O servidor usa o `sudo` clássico. A pasta `/srv/loja` e tudo o que há nela pertencem ao grupo `equipe`, que pode gravar, e o caio é do grupo.",
    lang: "texto",
    code: "%sudo ALL=(ALL:ALL) ALL\n# bia: reiniciar o site\nbia ALL=(root) /usr/bin/systemctl restart loja\n# bia: editar a configuração do site\nbia ALL=(root) /usr/bin/vim /etc/loja/site.conf\n# bia: editar a configuração do cache\nbia ALL=(root) sudoedit /etc/loja/cache.conf\n# caio: ler os registros da loja\ncaio ALL=(root) /usr/bin/cat /var/log/loja/*\n# caio: publicar o site, sem senha\ncaio ALL=(root) NOPASSWD: /srv/loja/publicar.sh\n# davi: ver a agenda da conta backup\ndavi ALL=(backup) /usr/bin/crontab -l\n# davi: tudo, menos abrir um terminal de root\ndavi ALL=(root) ALL, !/usr/bin/bash\n# monitor: saúde do primeiro disco, sem senha\nmonitor ALL=(root) NOPASSWD: /usr/sbin/smartctl -H /dev/sda",
    lines: [5, 9, 11, 15],
    hints: [
      "Para cada regra, pergunte três coisas: o programa abre outros arquivos ou um terminal? Sobra argumento livre? Quem pode trocar o arquivo que roda?",
      "`NOPASSWD` sozinho não é defeito. Compare as duas linhas que têm: qual delas roda um arquivo que a própria pessoa pode reescrever?",
      "São quatro. Uma é a da abertura, uma tem um asterisco, uma tem um script e uma tenta proibir.",
    ],
    explain:
      "A linha 5 abre um terminal pelo Vim; a 7 faz o pedido parecido do jeito certo. A 9 lê qualquer arquivo da máquina, porque o `*` aceita um segundo caminho. A 11 roda o que o caio escrever em `publicar.sh`. A 15 deixa o `sh`, os editores e tudo mais. A 13 e a 17 estão fechadas: comando inteiro, argumentos inteiros, e no caso do davi nem é como `root`. Guarde o método, porque ele serve para qualquer arquivo de regras que você herdar.",
  },
  recap: [
    "Trabalhe com a sua conta e suba por comando. `sudo` pede a sua senha, `su` pede a da outra conta.",
    "O `>` é do seu terminal. Para gravar como `root`, `echo … | sudo tee -a arquivo`.",
    "Regra é quem, onde, como quem e o comando inteiro. Fica em `/etc/sudoers.d`, num nome sem ponto, pelo `visudo -f`.",
    "Editor, paginador, `find`, curinga e script que a pessoa grava viram `root`. Para editar, `sudoedit` com o caminho.",
    "Teste o que deve ser negado, com outra sessão de `root` aberta.",
    "O registro mostra a conta e o comando, e fica cego depois de `sudo -i`.",
  ],
};
