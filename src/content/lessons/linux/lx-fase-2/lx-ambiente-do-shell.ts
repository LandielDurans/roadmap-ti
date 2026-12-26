import type { Lesson } from "@/domain/lesson";

const PERFIL = `# ~/.profile: executed by the command interpreter for login shells.

# if running bash
if [ -n "$BASH_VERSION" ]; then
    # include .bashrc if it exists
    if [ -f "$HOME/.bashrc" ]; then
	. "$HOME/.bashrc"
    fi
fi
`;

export const lesson: Lesson = {
  topicId: "lx-ambiente-do-shell",
  opening:
    "O relatório de vendas sai perfeito quando você roda o script à tarde. Às 3h da manhã, na mesma máquina e com a mesma conta, ele para com `somar: command not found`. Você entra, roda de novo e funciona. Troca a hora, reinicia o cron, e nada. O script não mudou, o programa `somar` não saiu do lugar. O que existe às 15h e não existe às 3h?",
  goal: "No fim você prevê se uma variável chega a um programa, põe cada ajuste no arquivo certo, reproduz com `env -i` a falha de uma tarefa agendada antes de corrigi-la e diz, pelos bytes, em que codificação um texto está.",
  chapters: [
    {
      id: "a-copia-que-nao-volta",
      title: "Uma cópia que não volta",
      covers: ["lx-ambiente-do-shell--variavel-e-export"],
      blocks: [
        {
          k: "texto",
          text: "Todo programa nasce com um pacote de textos no formato `NOME=valor`, entregue por quem o chamou. Esse pacote é o ambiente. Seu shell tem o dele, e quando você roda um script, o script recebe uma cópia.",
        },
        {
          k: "texto",
          text: "Só que nem tudo que você define entra na cópia. `turno=noite` cria uma variável do shell, que fica com você. `export turno` põe essa variável no ambiente, e dali em diante ela segue para os programas que você chamar.",
        },
        {
          k: "terminal",
          title: "Antes e depois do `export`",
          lines: [
            { cmd: "turno=noite" },
            { cmd: "bash -c 'echo \"filho viu: [$turno]\"'" },
            { out: "filho viu: []" },
            { cmd: "export turno" },
            { cmd: "bash -c 'echo \"filho viu: [$turno]\"'" },
            { out: "filho viu: [noite]" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-filho-muda-e-o-pai",
            level: "aquecimento",
            title: "O filho muda. E o pai?",
            prompt:
              "`bash -c '…'` abre outro shell, roda o que está entre aspas simples e sai. O que aparece, linha por linha?",
            lang: "bash",
            code: 'export cor=azul\ntom=claro\nbash -c \'echo "$cor [$tom]"; cor=verde; echo "$cor"\'\necho "$cor $tom"',
            accept: ["azul []\nverde\nazul claro"],
            hints: [
              "`tom` não foi exportada: no shell de dentro ela não existe.",
              "O shell de dentro mudou a cópia dele. O que acontece com essa cópia quando ele termina?",
            ],
            explain:
              "A cópia só anda para baixo. É por isso que um script com `cd /srv` e `export MODO=teste` não muda nada no seu terminal. Quando você quer que mude, rode com `source script.sh`: os comandos são lidos no próprio shell, sem filho. Use só em arquivo feito para isso, porque um `exit` ali fecha a sua sessão.",
          },
        },
        {
          k: "tabela",
          caption: "Como você define, e quem recebe",
          head: ["Forma", "Seu shell", "Programas que você chama"],
          rows: [
            ["`turno=noite`", "Vê, até a sessão fechar", "Não recebem"],
            [
              "`export turno=noite`",
              "Vê, até a sessão fechar",
              "Recebem uma cópia, e os filhos deles também",
            ],
            ["`turno=noite programa`", "Nem fica sabendo", "Só esse programa, só dessa vez"],
            ["`source arquivo`", "Passa a ter tudo que o arquivo definiu", "O que tiver `export`"],
          ],
        },
        {
          k: "lista",
          items: [
            "`printenv` mostra o ambiente, isto é, só o que os filhos recebem. `printenv PATH` mostra uma variável.",
            "`unset turno` apaga a variável.",
            "`EDITOR=nano crontab -e` define a variável só para aquele comando. Quando ele acaba, seu shell continua como era.",
          ],
        },
      ],
    },
    {
      id: "quem-atende-pelo-nome",
      title: "`PATH`: quem atende pelo nome",
      covers: ["lx-ambiente-do-shell--path"],
      blocks: [
        {
          k: "texto",
          text: "Quando você digita `somar`, o shell não vasculha o disco. Ele lê o `PATH`, uma lista de pastas separadas por dois-pontos, da esquerda para a direita, e executa o primeiro `somar` que encontrar. Se nenhuma pasta tem, a resposta é `command not found`, mesmo que o programa exista em outro lugar.",
        },
        {
          k: "terminal",
          title: "Existe, e não é achado",
          lines: [
            { cmd: "ls ferramentas/bin" },
            { out: "somar" },
            { cmd: "somar vendas.txt" },
            { out: "-bash: somar: command not found" },
            { cmd: 'export PATH="$HOME/ferramentas/bin:$PATH"' },
            { cmd: "somar vendas.txt" },
            { out: "480" },
            { cmd: "type somar" },
            { out: "somar is hashed (/home/ana/ferramentas/bin/somar)" },
          ],
        },
        {
          k: "texto",
          text: "Repare no `:$PATH` do final: ele repete a lista antiga depois da pasta nova. Sem esse pedaço, a lista passa a ter uma pasta só, e o próximo `ls` responde `command not found`. Nada foi apagado. Os programas continuam no disco, e `/usr/bin/ls` funciona pelo caminho completo. Para voltar, abra outra sessão ou digite `PATH=/usr/local/bin:/usr/bin:/bin`.",
        },
        {
          k: "texto",
          text: "O `hashed` da última resposta quer dizer que o Bash anotou onde achou o programa, para não percorrer a lista de novo. A anotação envelhece. Se você muda o programa de pasta, o Bash insiste no endereço velho e a mensagem é outra: `No such file or directory`, com o caminho completo. `hash -r` apaga as anotações.",
        },
        {
          k: "terminal",
          title: "Uma anotação velha",
          lines: [
            { cmd: "somar vendas.txt" },
            { out: "480" },
            { cmd: "mv v1/somar v2/somar" },
            { cmd: "somar vendas.txt" },
            { out: "-bash: /home/ana/v1/somar: No such file or directory" },
            { cmd: "hash -r" },
            { cmd: "somar vendas.txt" },
            { out: "480" },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Nunca ponha `.` no `PATH`",
          text: "O ponto é a pasta atual. Com ele na lista, entrar numa pasta de downloads e digitar um nome comum pode executar um arquivo que alguém deixou lá com esse nome. Dois-pontos sobrando no começo ou no fim têm o mesmo efeito: item vazio também quer dizer pasta atual.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "duas-versoes-do-mesmo-nome",
            level: "pratica",
            title: "Duas versões do mesmo nome",
            prompt:
              "Há um programa `versao` em duas pastas. O primeiro escreve `antiga`, o segundo, `nova`. O que os três comandos do fim imprimem?",
            lang: "bash",
            code: "mkdir a b\nprintf '#!/bin/bash\\necho antiga\\n' > a/versao\nprintf '#!/bin/bash\\necho nova\\n' > b/versao\nchmod +x a/versao b/versao\nPATH=\"$PWD/a:$PWD/b:$PATH\" bash -c 'versao'\nPATH=\"$PWD/b:$PWD/a:$PATH\" bash -c 'versao'\nPATH=\"$PWD/a:$PATH\" b/versao",
            accept: ["antiga\nnova\nnova"],
            hints: [
              "Vence a primeira pasta da lista que tiver o nome.",
              "No último comando há uma barra no nome. Com barra, o shell nem consulta o `PATH`.",
            ],
            explain:
              "É assim que uma versão instalada por você em `/usr/local/bin` passa na frente da que veio no pacote, em `/usr/bin`. Quando o programa que responde não é o que você esperava, `type -a versao` mostra todos os candidatos, na ordem.",
          },
        },
      ],
    },
    {
      id: "que-arquivo-cada-shell-le",
      title: "Que arquivo cada shell lê",
      covers: ["lx-ambiente-do-shell--arquivos-de-inicializacao"],
      blocks: [
        {
          k: "texto",
          text: "O `export` que você digita morre com a sessão. Para durar, ele vai num arquivo que o Bash lê ao começar. Qual arquivo depende de duas perguntas: esta sessão é um login? Há uma pessoa digitando?",
        },
        {
          k: "tabela",
          caption: "O que o Bash lê ao nascer",
          head: ["Como ele nasce", "O que ele lê"],
          rows: [
            [
              "Login: SSH, console, `su -`, `bash -l`",
              "`/etc/profile` e depois o primeiro que existir entre `~/.bash_profile`, `~/.bash_login` e `~/.profile`",
            ],
            [
              "Janela nova no ambiente gráfico, ou `bash` digitado",
              "`~/.bashrc`, depois do arquivo da distribuição",
            ],
            ["Script, `bash -c`, cron", "Nenhum deles"],
          ],
        },
        {
          k: "texto",
          text: "Na prática, o arquivo de login chama o `~/.bashrc`, para que uma sessão SSH tenha os dois. O Debian e o Ubuntu fazem isso a partir do `~/.profile`; a família Red Hat, a partir do `~/.bash_profile`. Cuidado com a palavra primeiro na tabela: se você criar um `~/.bash_profile` no Ubuntu, o `~/.profile` deixa de ser lido, e tudo que estava nele some das próximas sessões.",
        },
        {
          k: "terminal",
          title: "Um arquivo novo cala o outro",
          lines: [
            { cmd: "echo 'export MARCA=perfil' >> ~/.profile" },
            { cmd: "bash -lc 'echo $MARCA'" },
            { out: "perfil" },
            { cmd: "echo 'export OUTRA=sim' > ~/.bash_profile" },
            { cmd: "bash -lc 'echo \"[$MARCA] [$OUTRA]\"'" },
            { out: "[] [sim]" },
          ],
        },
        {
          k: "texto",
          text: "Agora a abertura se explica. O caminho de `somar` estava no perfil. Às 15h havia um login; às 3h, não. O cron chama o script com um ambiente mínimo: um `PATH` curto, em geral `/usr/bin:/bin`, e quase mais nada. O `env -i` cria essa mesma situação na sua mão: ele começa de um ambiente vazio e só põe o que você escrever.",
        },
        {
          k: "terminal",
          title: "A falha das 3h, às 15h",
          lines: [
            { cmd: "bash vendas.sh" },
            { out: "total: 480" },
            { cmd: "env -i PATH=/usr/bin:/bin bash vendas.sh" },
            { out: "vendas.sh: line 2: somar: command not found\ntotal: " },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-relatorio-das-tres",
            level: "pratica",
            title: "O relatório que só sai à tarde",
            prompt:
              "O cron roda `~/relatorio.sh` a cada cinco minutos, e o relatório nunca sai. Na sua sessão ele funciona. O registro está em `~/erros-do-cron.log`.\n- Primeiro reproduza a falha na sua sessão, com `env -i` e o `PATH` do cron, `/usr/bin:/bin`.\n- Depois corrija para que o cron gere `~/relatorio.txt` sozinho, com o total de `~/vendas.txt`, que muda ao longo do dia.\n- O script continua funcionando na sua sessão, e o agendamento continua a cada cinco minutos.\nNão mova nem copie o programa `somar`: outras pessoas usam aquele caminho.",
            setup: {
              files: {
                "/home/ana/.profile": `${PERFIL}\nexport PATH="$HOME/ferramentas/bin:$PATH"\n`,
                "/home/ana/ferramentas/bin/somar": {
                  mode: "0755",
                  content: "#!/bin/bash\nawk '{t += $2} END {print t}' \"$1\"\n",
                },
                "/home/ana/relatorio.sh": {
                  mode: "0755",
                  content:
                    "#!/bin/bash\n# Total de vendas do dia\nsomar /home/ana/vendas.txt > /home/ana/relatorio.txt\n",
                },
                "/home/ana/vendas.txt": "centro 210\nnorte 95\nsul 175\n",
                "/home/ana/erros-do-cron.log":
                  "/home/ana/relatorio.sh: line 3: somar: command not found\n",
                "/var/spool/cron/crontabs/ana":
                  "*/5 * * * * /home/ana/relatorio.sh 2> /home/ana/erros-do-cron.log\n",
              },
            },
            goals: [
              {
                name: "Você reproduziu a falha com `env -i`",
                check:
                  "lab ran '(^|[ ;|&(])env +(-i|-|--ignore-environment) .*(relatorio\\.sh|[^/]somar|sh *$)'",
                hint: "`env -i PATH=/usr/bin:/bin bash ~/relatorio.sh` roda o script como o cron rodaria. Chamar só o `somar` assim também serve, desde que pelo nome, sem o caminho.",
              },
              {
                name: "O cron gera o relatório com o total certo, e ele acompanha as vendas",
                check:
                  'rm -f /home/ana/relatorio.txt; sleep 301; [ "$(cat /home/ana/relatorio.txt)" = 480 ] && echo \'leste 20\' >> /home/ana/vendas.txt && sleep 300 && [ "$(cat /home/ana/relatorio.txt)" = 500 ]',
                hint: "O cron não lê o seu perfil. O caminho de `somar` precisa estar num lugar que ele lê: o próprio script.",
              },
              {
                name: "O script continua funcionando na sua sessão",
                check:
                  'rm -f /home/ana/relatorio.txt; runuser -l ana -c /home/ana/relatorio.sh && [ "$(cat /home/ana/relatorio.txt)" = 480 ]',
              },
              {
                name: "`somar` não saiu do lugar nem ganhou cópia",
                check:
                  "[ -x /home/ana/ferramentas/bin/somar ] && [ ! -L /home/ana/ferramentas/bin/somar ] && [ -z \"$(find /usr /home /opt -type f -name 'somar*' ! -path /home/ana/ferramentas/bin/somar)\" ]",
                hint: "Ajuste quem procura, e não o lugar do programa.",
              },
              {
                name: "O agendamento continua a cada cinco minutos",
                check:
                  "crontab -l -u ana | grep -Eq '^\\*/5([[:space:]]+\\*){4}[[:space:]].*relatorio\\.sh'",
              },
            ],
            solution: [
              "env -i PATH=/usr/bin:/bin bash ~/relatorio.sh",
              "sed -i '2i export PATH=\"/home/ana/ferramentas/bin:$PATH\"' relatorio.sh",
              "env -i PATH=/usr/bin:/bin bash ~/relatorio.sh",
              "cat relatorio.txt",
            ],
            hints: [
              "Rode `env -i PATH=/usr/bin:/bin bash ~/relatorio.sh`. A mensagem é a mesma do registro do cron? Então você tem a falha na mão.",
              "Abra o script com `nano ~/relatorio.sh`. Uma linha de `PATH` no começo, ou o caminho completo de `somar`, resolve.",
              'Logo abaixo de `#!/bin/bash`: `export PATH="/home/ana/ferramentas/bin:$PATH"`. Rode o `env -i` de novo para provar.',
            ],
            explain:
              "Com a falha reproduzida, cada tentativa custa um segundo em vez de uma noite. O caminho completo dentro do script é a correção mais direta; a linha de `PATH` compensa quando há vários programas. Pôr o ajuste no `~/.bashrc` não mudaria nada: o cron não passa por lá.",
          },
        },
      ],
    },
    {
      id: "cada-ajuste-no-seu-lugar",
      title: "Cada ajuste no seu lugar",
      covers: [
        "lx-ambiente-do-shell--onde-por-cada-ajuste",
        "lx-ambiente-do-shell--alias-e-funcao",
      ],
      blocks: [
        {
          k: "texto",
          text: "A tabela anterior já decide quase tudo. O que os programas precisam receber é variável exportada, e vai no arquivo de login: definida uma vez, desce para todos os filhos. O que serve só para quem digita, como apelido e prompt, vai no `~/.bashrc`, porque não é herdado e precisa ser refeito em cada shell. O que vale para todas as contas vai num arquivo seu em `/etc/profile.d`, com final `.sh`, sem tocar no `/etc/profile`.",
        },
        {
          k: "texto",
          text: "Mudou o arquivo? `source ~/.bashrc` relê na sessão atual. Antes de fechar essa sessão, prove em outra: `bash -lc 'printenv EDITOR'` simula um login novo. Um erro no arquivo de login pode impedir você de entrar, e a sessão aberta é a sua escada de volta.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Mensagem de boas-vindas no `~/.bashrc`",
          text: "Um `echo` ali parece inofensivo. O problema é que `scp` e `rsync` conversam com o outro lado pela saída do shell remoto, e o seu bem-vindo entra no meio da conversa. O sintoma é uma cópia que falha sem motivo claro. No Ubuntu, as primeiras linhas do `~/.bashrc` saem cedo quando ninguém está digitando: ponha seus ajustes abaixo delas.",
        },
        {
          k: "texto",
          text: "Apelido e função resolvem coisas diferentes. O apelido troca a primeira palavra da linha por um texto fixo: `alias hoje='date +%F'`. A função recebe argumentos, em `$1`, `$2` e assim por diante, e pode decidir. Quando você pensar em usar um argumento no meio, já é função.",
        },
        {
          k: "comparacao",
          left: {
            title: "Apelido",
            verdict: "neutro",
            text: "Um texto no lugar de outro. O que você digitar depois vai para o fim da linha, e só para o fim.",
            code: { lang: "bash", code: "alias erros='grep -i erro'\nerros app.log" },
          },
          right: {
            title: "Função",
            verdict: "neutro",
            text: "Um pequeno programa. O argumento entra onde você puser, quantas vezes quiser. Aqui, sem a cópia, o editor nem abre.",
            code: {
              lang: "bash",
              code: 'guarda() {\n  cp -a "$1" "$1.$(date +%F-%H%M)" &&\n    nano "$1"\n}\nguarda app.conf',
            },
          },
        },
        {
          k: "terminal",
          title: "Um apelido, uma função, e quem responde",
          lines: [
            { cmd: "alias hoje='date +%F'" },
            { cmd: "hoje" },
            { out: "2026-03-10" },
            { cmd: 'novapasta() { mkdir -p "$1" && cd "$1"; }' },
            { cmd: "novapasta notas/abril; pwd" },
            { out: "/home/ana/notas/abril" },
            { cmd: "type hoje" },
            { out: "hoje is aliased to `date +%F'" },
          ],
        },
        {
          k: "texto",
          text: "A função mudou a pasta da sua sessão, o que um script nunca conseguiria: ela roda dentro do seu shell. `type nome` diz se quem responde é apelido, função ou programa, `\\ls` ignora o apelido uma vez e `unalias hoje` remove. E não se acostume com `rm` virando `rm -i`: apelido não vale em script nem no servidor do vizinho, onde o `rm` apaga sem perguntar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "quatro-ajustes-quatro-lugares",
            level: "pratica",
            title: "Quatro ajustes, cada um no seu lugar",
            prompt:
              "Deixe estes ajustes valendo nas próximas sessões, sem quebrar o que já existe nos arquivos:\n- `EDITOR` com o valor `nano`, para todo programa que você chamar depois de um login. Prove com `bash -lc 'printenv EDITOR'`.\n- O apelido `hoje`, que mostra a data como `2026-03-10`.\n- A função `novapasta`, que cria a pasta recebida e entra nela, mesmo com espaço no nome.\n- `LOJA_URL` com o valor `http://10.0.0.21`, para todas as contas da máquina, num arquivo novo em `/etc/profile.d`.\nOs arquivos da sua casa são `~/.profile` e `~/.bashrc`. Em `/etc` você precisa de `sudo tee`.",
            setup: { users: [{ name: "bia" }] },
            goals: [
              {
                name: "Um login novo da ana tem `EDITOR=nano`",
                check: "[ \"$(runuser -l ana -c 'printenv EDITOR')\" = nano ]",
                hint: "`bash -lc` é login sem ninguém digitando, e o `~/.bashrc` sai cedo nesse caso. A variável vai no arquivo de login, com `export`.",
              },
              {
                name: "`hoje` mostra a data em qualquer janela nova",
                check:
                  '[ "$(HOME=/home/ana runuser -u ana -- bash -ic hoje 2>/dev/null)" = "$(date +%F)" ]',
                hint: "Apelido não é herdado. Ele precisa estar no arquivo que toda sessão com alguém digitando lê.",
              },
              {
                name: "`novapasta` cria e entra, com espaço no nome",
                check:
                  'd=/home/ana/.ensaio; rm -rf $d; runuser -u ana -- mkdir $d; [ "$(HOME=/home/ana runuser -u ana -- bash -ic "cd $d; novapasta \'notas de abril\' && pwd" 2>/dev/null | tail -n 1)" = "$d/notas de abril" ] && [ "$(ls $d)" = \'notas de abril\' ]',
                hint: 'As aspas em `"$1"` valem nos dois comandos da função, no `mkdir` e no `cd`. A última linha da função precisa deixar você dentro da pasta nova.',
              },
              {
                name: "Qualquer conta recebe `LOJA_URL`",
                check:
                  "[ \"$(runuser -l bia -c 'printenv LOJA_URL')\" = http://10.0.0.21 ] && [ \"$(runuser -l ana -c 'printenv LOJA_URL')\" = http://10.0.0.21 ] && grep -l LOJA_URL /etc/profile.d/*.sh | grep -qv 01-locale-fix",
                hint: "O arquivo é novo, termina em `.sh`, pode ser lido por todos e usa `export`.",
              },
              {
                name: "Os arquivos continuam fazendo o que faziam, sem imprimir nada",
                check:
                  "grep -q '\\.bashrc' /home/ana/.profile && [ -z \"$(HOME=/home/ana runuser -u ana -- bash -ic true 2>/dev/null)\" ] && [ -z \"$(runuser -l ana -c true)\" ] && HOME=/home/ana runuser -u ana -- bash -ic 'alias ll' > /dev/null 2>&1 && printf '\\nexport SONDA=ok\\n' >> /home/ana/.profile && [ \"$(runuser -l ana -c 'printenv SONDA')\" = ok ]",
                hint: "Um `>` no lugar de `>>` apaga o arquivo que já existia. E `~/.bash_profile` faria o `~/.profile` ser ignorado.",
              },
            ],
            solution: [
              "echo 'export EDITOR=nano' >> ~/.profile",
              "cat >> ~/.bashrc <<'FIM'\nalias hoje='date +%F'\nnovapasta() { mkdir -p -- \"$1\" && cd -- \"$1\"; }\nFIM",
              "echo 'export LOJA_URL=http://10.0.0.21' | sudo tee /etc/profile.d/loja.sh",
              "bash -lc 'printenv EDITOR LOJA_URL'",
            ],
            hints: [
              "Separe pela tabela: variável para programas vai no perfil, apelido e função vão no `~/.bashrc`, regra para todos vai em `/etc/profile.d`.",
              "Para acrescentar sem perder o que há, `>>` ou um here-doc com o marcador entre aspas: `cat >> ~/.bashrc <<'FIM'`.",
              'A função: `novapasta() { mkdir -p -- "$1" && cd -- "$1"; }`. O `--` avisa que as opções acabaram, para o dia em que a pasta se chamar `-antiga`. O arquivo de todos: `echo \'export LOJA_URL=…\' | sudo tee /etc/profile.d/loja.sh`.',
            ],
            explain:
              "Três arquivos, três alcances: a sua conta em todo login, a sua conta quando há alguém digitando, a máquina inteira. Repare que `LOJA_URL` não é segredo. Senha e chave não vão em perfil: toda variável exportada desce para cada programa que você roda, e qualquer um deles pode gravá-la num log.",
          },
        },
      ],
    },
    {
      id: "idioma-e-ordem",
      title: "O idioma muda a ordem da lista",
      covers: ["lx-ambiente-do-shell--idioma-e-ordenacao"],
      blocks: [
        {
          k: "texto",
          text: "Entre as variáveis do ambiente há uma família que muda o comportamento de quase tudo: `LANG` define o idioma padrão, cada `LC_*` ajusta um assunto (`LC_COLLATE` a ordem, `LC_TIME` as datas) e `LC_ALL` passa por cima de todas. `locale` mostra o que está valendo, e `locale -a`, o que está instalado.",
        },
        {
          k: "terminal",
          title: "A mesma lista em dois idiomas",
          lines: [
            { cmd: "LC_ALL=C sort palavras.txt | paste -sd' '" },
            { out: "Zebra abacaxi bola água" },
            { cmd: "LC_ALL=pt_BR.UTF-8 sort palavras.txt | paste -sd' '" },
            { out: "abacaxi água bola Zebra" },
          ],
        },
        {
          k: "texto",
          text: "Em `C`, vale o número de cada byte: maiúsculas vêm antes de minúsculas, e letra com acento fica depois de todas. Em português, a ordem é a do dicionário. As duas estão certas. O defeito nasce quando uma lista é ordenada num idioma e comparada em outro: o `comm` exige as duas na mesma ordem e reclama `file 1 is not in sorted order`, embora você tenha acabado de ordenar.",
        },
        {
          k: "texto",
          text: "Os números também mudam. Em português o decimal é vírgula, então `printf '%.1f' 1.5` com `LC_ALL=pt_BR.UTF-8` reclama de número inválido e escreve `1,0`. Um script que calcula valores e roda bem no servidor em inglês erra a conta na máquina de quem configurou tudo em português. A mensagem de erro sai num idioma e num canal que ninguém está olhando, e o número errado segue adiante.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Script que ordena fixa o idioma",
          text: "Ponha `export LC_ALL=C` no começo de todo script que ordena, compara listas ou lê a saída de outro programa. O resultado passa a ser o mesmo em qualquer servidor, e as mensagens saem em inglês, fáceis de pesquisar. Para uma lista que uma pessoa vai ler, use o idioma dela só naquela linha.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-ordem-em-c",
            level: "aquecimento",
            title: "A ordem em `C`",
            prompt:
              "O `paste -sd,` junta as linhas com vírgula. Em que ordem os nomes saem? E o que a última linha imprime, sabendo que `LC_ALL` não foi exportada nem definida antes?",
            lang: "bash",
            code: "unset LC_ALL\nprintf 'bia\\nÉlio\\nCaio\\nana\\n' | LC_ALL=C sort | paste -sd,\necho \"[$LC_ALL]\"",
            accept: ["Caio,ana,bia,Élio\n[]"],
            hints: [
              "Em `C`: primeiro as maiúsculas sem acento, depois as minúsculas, por último o que tem acento.",
              "`LC_ALL=C sort` define a variável só para o `sort`.",
            ],
            explain:
              "`Élio` começa com maiúscula e mesmo assim vai para o fim, porque em UTF-8 o `É` ocupa dois bytes, com valores maiores que os de qualquer letra sem acento. A definição na frente do comando não deixou rastro no seu shell.",
          },
        },
      ],
    },
    {
      id: "que-bytes-sao-esses",
      title: "Que bytes são esses",
      covers: ["lx-ambiente-do-shell--utf-8-e-iconv"],
      blocks: [
        {
          k: "texto",
          text: "Um arquivo de texto guarda bytes, e a codificação é a tabela que diz que letra cada byte representa. Em UTF-8, que é o padrão hoje, as letras sem acento ocupam um byte e `ç`, `ã` e `é` ocupam dois. Em ISO-8859-1, também chamada Latin-1 e comum em sistemas antigos, tudo ocupa um. O arquivo não traz escrito qual tabela usar.",
        },
        {
          k: "terminal",
          title: "Um arquivo antigo, antes e depois",
          lines: [
            { cmd: "file -i velho.txt" },
            { out: "velho.txt: text/plain; charset=iso-8859-1" },
            { cmd: "od -c velho.txt" },
            { out: "0000000   p   r   a 347   a  \\n\n0000006" },
            { cmd: "iconv -f ISO-8859-1 -t UTF-8 velho.txt > novo.txt" },
            { cmd: "od -c novo.txt" },
            { out: "0000000   p   r   a 303 247   a  \\n\n0000007" },
          ],
        },
        {
          k: "texto",
          text: "O `ç` era um byte, `347` em octal, e virou dois, `303 247`. Esses números são a prova da conversão, mais confiável que olhar a tela. O `file -i` é só um palpite: ele lê os bytes e escolhe a tabela que parece combinar.",
        },
        {
          k: "texto",
          text: "Com os bytes na mão, o `Ã§` que aparece no lugar de `ç` deixa de ser mistério. O `ç` em UTF-8 é o par `303 247`. Quem lê esse par com a tabela Latin-1 vê dois sinais, porque ali cada byte é um: `303` é `Ã` e `247` é `§`. O arquivo está certo, e quem lê é que usou a tabela errada. Se nessa hora alguém roda o `iconv` de novo, os dois sinais viram texto de verdade, com quatro bytes, e aí sim o arquivo estragou.",
        },
        {
          k: "tabela",
          caption: "O sintoma diz qual é o engano",
          head: ["Na tela", "O que aconteceu", "O que fazer"],
          rows: [
            ["`praça`", "Bytes e tabela combinam", "Nada"],
            ["`pra`, um losango e `a`", "Latin-1 lido como UTF-8", "Converter com `iconv`"],
            [
              "`praÃ§a`",
              "UTF-8 lido como Latin-1, ou convertido duas vezes",
              "Olhar os bytes antes. Converter de novo só piora",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "bytes-de-coracao",
            level: "aquecimento",
            title: "Quantos bytes tem um coração?",
            prompt:
              "Um arquivo em UTF-8 contém só a palavra `coração`, sem quebra de linha no fim. Que número o `wc -c` mostra?",
            answer: 9,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "`wc -m` conta caracteres e daria 7. O `-c` conta bytes.",
              "Duas das sete letras, `ç` e `ã`, ocupam dois bytes cada.",
            ],
            explain:
              "Cinco letras de um byte e duas de dois. Para saber se um arquivo é UTF-8 válido, não conte: pergunte. `iconv -f UTF-8 -t UTF-8 arquivo > /dev/null` termina com 0 quando os bytes formam UTF-8 e com 1 quando não formam, como num arquivo em Latin-1 com acento. E campo de banco de dados com limite em bytes corta uma palavra acentuada antes do esperado.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "qual-precisa-de-conversao",
            level: "pratica",
            title: "Qual destes precisa de conversão?",
            prompt:
              "Seis arquivos chegaram de sistemas diferentes, sem ninguém dizer a codificação. Você rodou `od -An -c` em cada um; o `-An` só esconde a coluna da posição. Marque os que estão em ISO-8859-1 e precisam passar pelo `iconv` para virar UTF-8.",
            lang: "texto",
            code: `norte.txt:     p   r   a 347   a  \\n
sul.txt:       p   r   a 303 247   a  \\n
leste.txt:     c   a   f 351  \\n
oeste.txt:     c   a   f 303 251  \\n
centro.txt:    p   r   a 303 203 302 247   a  \\n
matriz.txt:    l   o   j   a  \\n`,
            lines: [1, 3],
            hints: [
              "Conte quantos números aparecem no lugar de cada letra com acento.",
              "Em UTF-8, `ç` e `é` são pares que começam com `303`. Um número sozinho entre duas letras não é UTF-8.",
              "Uma das linhas tem quatro números onde só cabia uma letra: ela já passou pelo `iconv` mais vezes do que devia.",
            ],
            explain:
              "`347` e `351` sozinhos são `ç` e `é` em Latin-1. Os pares `303 247` e `303 251` são as mesmas letras em UTF-8. O `centro.txt` foi convertido duas vezes: outra rodada no mesmo sentido só piora, e o conserto é desfazer uma com `iconv -f UTF-8 -t ISO-8859-1`. O `matriz.txt` não tem acento, e os mesmos bytes valem nas duas tabelas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "converta-o-cadastro",
            level: "pratica",
            title: "Converta o cadastro sem perder o original",
            prompt:
              "`clientes.txt` veio de um sistema antigo, e o `file -i` diz `iso-8859-1`. Complete a conversão para UTF-8, gravada em outro arquivo, e o comando que mostra os bytes do resultado como caracteres e números. O terminal desta página não tem o `iconv`: repita na sua máquina.",
            lang: "bash",
            template:
              "iconv -f {{1}} -t {{2}} clientes.txt {{3}} clientes-utf8.txt\nhead -n 1 clientes-utf8.txt | od {{4}}",
            blanks: [
              {
                accept: [
                  "ISO-8859-1",
                  "ISO8859-1",
                  "ISO_8859-1",
                  "ISO88591",
                  "8859_1",
                  "LATIN1",
                  "L1",
                  "CP819",
                ],
                ignoreCase: true,
              },
              { accept: ["UTF-8", "UTF8"], ignoreCase: true },
              { accept: [">", "-o"] },
              {
                accept: [
                  "-c",
                  "-t c",
                  "-tc",
                  "-An -c",
                  "-c -An",
                  "-A n -c",
                  "-bc",
                  "-cb",
                  "-b -c",
                  "-c -b",
                  "-t cx1",
                  "-tcx1",
                  "-t x1c",
                  "-tx1c",
                  "-c -t x1",
                  "-t x1 -c",
                  "-t x1z",
                  "-tx1z",
                  "-t o1z",
                  "-to1z",
                ],
              },
            ],
            hints: [
              "O `-f` é a codificação de onde o texto vem, e o `-t`, a de destino.",
              "A saída do `iconv` vai para a tela. Leve-a para o arquivo novo com o sinal de sempre.",
            ],
            explain:
              "Nunca use o mesmo nome na entrada e na saída: o `>` zera o arquivo antes de o `iconv` ler. Confira a primeira linha que tem acento, e só então aposente o original.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "prever",
    id: "tres-rodadas-da-conferencia",
    level: "desafio",
    title: "Três rodadas da conferência noturna",
    prompt:
      "`conferencia.sh` funciona na sessão da ana e falha no cron. As três últimas linhas o rodam assim: na sessão, com o ambiente do cron, e de novo com o ambiente do cron depois que alguém corrigiu o `PATH`. Escreva as seis linhas que aparecem, na ordem.",
    lang: "bash",
    code: `export LOJA=centro
TURNO=noite
mkdir -p bin
cat > bin/vendedor <<'FIM'
#!/bin/bash
echo "vendedor em [$LOJA]"
FIM
chmod +x bin/vendedor
cat > conferencia.sh <<'FIM'
echo "$1 [$LOJA] [$TURNO]"
vendedor 2> /dev/null || echo "sem vendedor"
FIM

PATH="$PWD/bin:$PATH" bash conferencia.sh sessao
env -i PATH=/usr/bin:/bin bash conferencia.sh cron
env -i PATH="$PWD/bin:/usr/bin:/bin" bash conferencia.sh corrigido`,
    accept: [
      "sessao [centro] []\nvendedor em [centro]\ncron [] []\nsem vendedor\ncorrigido [] []\nvendedor em []",
    ],
    hints: [
      "Para cada rodada, faça duas perguntas: que variáveis chegam ao script? A pasta `bin` está no `PATH`?",
      "`TURNO` nunca foi exportada, então não chega nem na sessão. `env -i` apaga também o que foi exportado.",
      "Na terceira rodada, `vendedor` é achado. Ele escreve `$LOJA`, e quem entregou essa variável a ele?",
    ],
    explain:
      "A terceira rodada é a perigosa. Na segunda, a falta do programa apareceria no registro. Na terceira nada falha, o status é 0, e a conferência sai sem loja. Por isso, ao corrigir uma tarefa agendada, compare a saída com a da sessão. Ausência de erro prova pouco. O conserto completo põe no próprio script as duas coisas de que ele depende: o `PATH` e a `LOJA`.",
  },
  recap: [
    "O ambiente é uma cópia que só desce: `export` põe na cópia, e o filho não muda o pai.",
    '`PATH` se lê da esquerda para a direita. Acrescente com `"$HOME/pasta:$PATH"`, sem perder o resto e sem `.`.',
    "Login lê o perfil, janela lê o `~/.bashrc`, script e cron não leem nenhum. `env -i` reproduz a falha antes da correção.",
    "Variável para programas no perfil, apelido e função no `~/.bashrc`, regra para todos em `/etc/profile.d`.",
    "Script que ordena ou compara fixa `LC_ALL=C`.",
    "Texto estranho na tela se resolve olhando os bytes com `od -c`, antes de converter com `iconv`.",
  ],
};
