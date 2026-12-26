import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "lx-usuarios-e-grupos",
  opening:
    "Sexta, 18h. O caio sai da empresa, e você trava a senha dele com `usermod -L caio`. Na segunda, o log do SSH mostra `Accepted publickey for caio`, às 02:14 de domingo. A senha continua travada, você confere duas vezes. Por onde ele entrou?",
  goal: "No fim você cria a conta de uma pessoa, põe gente em grupo sem tirar de outro, dá prazo a um contrato, fecha uma conta de verdade e cria a conta de um serviço.",
  chapters: [
    {
      id: "um-numero-com-apelido",
      title: "Uma conta é um número com apelido",
      covers: ["lx-usuarios-e-grupos--uid-e-gid", "lx-usuarios-e-grupos--passwd-e-group"],
      blocks: [
        {
          k: "texto",
          text: "O kernel não conhece a ana. Conhece o 1000. Cada conta tem um número, o UID, e cada grupo tem outro, o GID. O nome serve para gente ler, e a tradução é feita na hora de mostrar. O comando `id` revela os dois lados:",
        },
        {
          k: "terminal",
          title: "Quem é quem",
          lines: [
            { cmd: "id caio" },
            { out: "uid=1001(caio) gid=1001(caio) groups=1001(caio),27(sudo),1002(suporte)" },
            { cmd: "getent passwd caio" },
            { out: "caio:x:1001:1001:Caio:/home/caio:/bin/bash" },
          ],
        },
        {
          k: "tabela",
          caption: "A linha de `/etc/passwd`, separada por dois-pontos",
          head: ["Campo", "Neste caso", "O que decide"],
          rows: [
            ["Nome", "`caio`", "Como a pessoa se identifica"],
            ["Senha", "`x`", "Nada. O `x` avisa que ela está em outro arquivo"],
            ["UID", "`1001`", "Quem ela é para o kernel"],
            ["GID", "`1001`", "O grupo principal, que marca os arquivos que ela cria"],
            ["Comentário", "`Caio`", "O nome por extenso"],
            ["Casa", "`/home/caio`", "Onde o login começa"],
            ["Shell", "`/bin/bash`", "O programa que abre no login"],
          ],
        },
        {
          k: "texto",
          text: "A faixa do número diz que tipo de conta é. Zero é o `root`, e o poder vem do zero, não do nome. Números baixos são de contas do sistema. Pessoas começam em 1000 nas distribuições comuns, e a fronteira está em `/etc/login.defs`.",
        },
        {
          k: "texto",
          text: "Os grupos ficam em `/etc/group`: nome, `x`, GID e a lista de membros. O grupo principal não aparece nessa lista, porque já está no `passwd`. Para consultar, prefira `getent group sudo` ao `grep` no arquivo: o `getent` pergunta também a um servidor de contas da empresa, se houver, e o `grep` só vê o que está escrito ali.",
        },
        {
          k: "pense",
          question:
            "A conta 1001 foi removida, e um arquivo dela ficou em `/srv`. Meses depois, uma conta nova recebe o número 1001. De quem é o arquivo?",
          answer:
            "Da pessoa nova. O arquivo guarda o número, e o número agora tem outro apelido. Ela ganha acesso a tudo o que o antigo dono deixou espalhado. Por isso remover uma conta inclui procurar o que ficou sem dono.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-tem-poder-total",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Quem tem poder total?",
            prompt:
              "Este é um trecho do `/etc/passwd` de um servidor em auditoria. Marque todas as contas que o kernel trata como `root`.",
            lang: "texto",
            code: "root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nbackup:x:34:34:backup:/var/backups:/usr/sbin/nologin\nadmin:x:1002:1002:Administrador:/home/admin:/bin/bash\nimpressao:x:0:997:fila de impressao:/var/spool:/bin/bash\nana:x:1000:0:Ana Lima:/home/ana:/bin/bash\nnobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin",
            lines: [1, 5],
            hints: [
              "O nome não conta. Leia o terceiro campo de cada linha.",
              "O quarto campo é o grupo. Grupo 0 não é o mesmo que ser o usuário 0.",
            ],
            explain:
              "A conta `impressao` é `root` com outro nome, com casa discreta e um shell de verdade: é assim que alguém deixa uma porta aberta. A `admin` parece perigosa e é uma conta comum. A `ana` tem grupo principal 0, o que merece uma pergunta, mas não dá a ela o poder do UID 0.",
          },
        },
      ],
    },
    {
      id: "onde-a-senha-mora",
      title: "Onde a senha mora",
      covers: ["lx-usuarios-e-grupos--shadow"],
      blocks: [
        {
          k: "texto",
          text: "Todo mundo precisa ler `/etc/passwd`, senão o `ls` não saberia trocar 1001 por caio. Então a senha foi para outro arquivo, `/etc/shadow`, que conta comum não abre. E nem ali está a senha: está um resumo embaralhado, o hash. No login, o sistema embaralha o que você digitou e compara os dois.",
        },
        {
          k: "terminal",
          title: "O mesmo arquivo, com e sem `sudo`",
          lines: [
            { cmd: "cat /etc/shadow" },
            { out: "cat: /etc/shadow: Permission denied" },
            { cmd: "sudo getent shadow www-data" },
            { out: "www-data:*:20062:0:99999:7:::" },
          ],
        },
        {
          k: "aviso",
          tone: "dica",
          title: "O que o `sudo` faz aqui",
          text: "Conta e grupo são arquivos do `root`. O `sudo` na frente roda aquele comando como `root`, se a sua conta tiver permissão para isso, e é o que a ana tem nesta máquina. A última aula desta fase explica quem pode, como e com que limite.",
        },
        {
          k: "texto",
          text: "O começo do hash diz qual algoritmo o gerou: `$y$` é o yescrypt, comum em Debian e Ubuntu recentes, e `$6$` é o SHA-512, comum em sistemas mais antigos. Depois vêm datas contadas em dias desde 1º de janeiro de 1970: a última troca, os prazos da senha e, no oitavo campo, o vencimento da conta.",
        },
        {
          k: "texto",
          text: "Você quase nunca precisa abrir o arquivo. `sudo passwd -S caio` resume o estado numa letra: `P` é senha definida, `L` é travada, `NP` é sem senha. No Debian e no Ubuntu, `sudo passwd -S -a` faz isso com todas as contas, e dá uma auditoria de dez segundos: procure um `NP`, e um `P` onde devia haver só um serviço.",
        },
        {
          k: "texto",
          text: "O que importa em auditoria é o que está no lugar do hash. Um `!` ou um `*` não é resumo de senha nenhuma, então nada do que se digite confere. Um campo vazio é o contrário, e perigoso: a conta não pede senha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-segundo-campo",
            kind: "associar",
            level: "pratica",
            title: "O que o segundo campo conta",
            prompt:
              "Ligue o que está no campo da senha, em `/etc/shadow`, à história mais provável daquela conta.",
            pairs: [
              { left: "`$y$j9T$24d4b9…`", right: "A pessoa definiu a senha e entra com ela" },
              {
                left: "`!$y$j9T$24d4b9…`",
                right: "Alguém travou com `usermod -L`, e dá para destravar",
              },
              { left: "`!`", right: "Acabou de nascer com `useradd`, e falta rodar o `passwd`" },
              { left: "`*`", right: "Veio com o sistema, para um programa usar" },
              {
                left: "Nada entre os dois-pontos",
                right: "Quem souber o nome pode entrar sem digitar mais nada",
              },
            ],
            hints: [
              "O `!` colado num hash guarda o hash antigo. Para que serviria guardar?",
              "`!` sozinho e `*` impedem a senha do mesmo jeito. A diferença está em quem criou a conta.",
            ],
            explain:
              "`usermod -U` só apaga o `!` da frente, e a senha antiga volta a valer. Por isso travar serve para uma suspensão, e não para uma saída definitiva. E nunca cole uma linha dessas num chamado ou numa IA: fora da máquina, o hash pode ser testado contra listas enormes de palpites, com calma.",
          },
        },
      ],
    },
    {
      id: "criar-uma-pessoa",
      title: "Criar uma pessoa, e a casa dela",
      covers: ["lx-usuarios-e-grupos--criar-conta"],
      blocks: [
        {
          k: "texto",
          text: "O `useradd` faz exatamente o que você pede, e nada além. No Debian e no Ubuntu, `useradd bia` cria a conta e termina calado, sem contar o que ficou faltando:",
        },
        {
          k: "terminal",
          title: "A conta pela metade",
          lines: [
            { cmd: "sudo useradd bia" },
            { cmd: "getent passwd bia" },
            { out: "bia:x:1003:1003::/home/bia:/bin/sh" },
            { cmd: "ls -ld /home/bia" },
            { out: "ls: cannot access '/home/bia': No such file or directory" },
          ],
        },
        {
          k: "texto",
          text: "O `passwd` promete uma casa que não existe, o shell é o `sh` mínimo, e não há senha. Peça tudo na criação: `-m` cria a casa, `-s` escolhe o shell e `-c` põe o nome. Na família Red Hat, a casa já vem por padrão, então o `-m` a mais não atrapalha, e o comando completo serve nas duas.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Uma pessoa, em três comandos",
          code: 'sudo useradd -m -s /bin/bash -c "Davi Rocha" davi\nsudo passwd davi\nsudo chage -d 0 davi',
          notes: [
            {
              from: 1,
              text: "A casa nasce como cópia de `/etc/skel`. O que você puser lá aparece em toda conta nova.",
            },
            {
              from: 2,
              text: "Pergunta a senha duas vezes, sem mostrar. Ela não fica no histórico.",
            },
            {
              from: 3,
              text: "Marca a senha como trocada no dia zero, e o sistema obriga a troca no primeiro login. Precisa vir depois do `passwd`, que grava a data de hoje.",
            },
          ],
        },
        {
          k: "texto",
          text: "No Debian e no Ubuntu existe também o `adduser`, um roteiro em cima do `useradd` que pergunta senha e nome e já cria a casa. À mão ele é mais confortável. Em script, e fora dessa família, o `useradd` é o que se comporta igual em todo lugar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-conta-da-nina",
            kind: "terminal",
            level: "pratica",
            title: "A conta da Nina",
            prompt:
              "A Nina Prado começa hoje. Crie a conta `nina` deste jeito:\n- casa em `/home/nina`, com os arquivos de `/etc/skel` e pertencendo a ela;\n- shell `/bin/bash` e o nome `Nina Prado` no comentário;\n- uma senha provisória, à sua escolha;\n- troca de senha obrigatória no primeiro login;\n- conta comum, sem poder de administrar a máquina.\nConfira com `getent passwd nina`, `sudo ls -la /home/nina` e `sudo chage -l nina`.",
            setup: {},
            goals: [
              {
                name: "A casa existe, é dela e tem os arquivos do `skel`",
                check:
                  '[ "$(getent passwd nina | cut -d: -f6)" = /home/nina ] && [ "$(stat -c %U /home/nina)" = nina ] && [ "$(stat -c %U /home/nina/.bashrc)" = nina ] && [ -z "$(find /home/nina -maxdepth 0 -perm /022)" ]',
                hint: "Sem `-m`, a conta nasce sem casa. `sudo userdel nina` apaga a conta para você recomeçar. E só ela grava na própria casa: nada de `777`.",
              },
              {
                name: "Ela entra no Bash, com o nome por extenso",
                check:
                  'getent passwd nina | grep -Eq "^nina:[^:]*:[0-9]+:[0-9]+:Nina Prado,*:[^:]*:(/usr)?/bin/bash$"',
                hint: "`usermod -s` e `usermod -c` corrigem uma conta que já existe.",
              },
              {
                name: "Há uma senha definida",
                check: 'getent shadow nina | cut -d: -f2 | grep -q "^[$]"',
                hint: "`sudo passwd nina`. A senha não aparece enquanto você digita, e é assim mesmo.",
              },
              {
                name: "O primeiro login pede uma senha nova",
                check: '[ "$(getent shadow nina | cut -d: -f3)" = 0 ]',
                hint: "`sudo chage -d 0 nina`, depois do `passwd`. Definir a senha de novo apaga a obrigação.",
              },
              {
                name: "É uma conta comum",
                check:
                  '[ "$(id -u nina)" -ge 1000 ] && ! id -nG nina | grep -Eqw "sudo|root|adm|shadow|docker"',
                hint: "`id nina` mostra o número e os grupos. Se ela está no `sudo`, tire com `sudo gpasswd -d nina sudo`.",
              },
            ],
            solution: [
              'sudo useradd -m -s /bin/bash -c "Nina Prado" nina',
              "sudo passwd nina",
              "provisoria-318",
              "provisoria-318",
              "sudo chage -d 0 nina",
            ],
            hints: [
              "São três comandos: criar com todas as opções, dar a senha e obrigar a troca.",
              "O nome tem espaço, então vai entre aspas depois do `-c`.",
              "`useradd -m -s /bin/bash -c`, `passwd` e `chage -d 0`, nesta ordem e com `sudo`.",
            ],
            explain:
              "A senha provisória passou pela sua mão, e a troca obrigatória garante que só a Nina saiba a próxima. Você também não a escreveu na linha de comando, onde ela ficaria no histórico e apareceria na lista de processos.",
          },
        },
      ],
    },
    {
      id: "o-a-que-salva",
      title: "Grupos, e o `-a` que salva",
      covers: ["lx-usuarios-e-grupos--grupos-e-usermod"],
      blocks: [
        {
          k: "texto",
          text: "Cada pessoa tem um grupo principal e quantos suplementares precisar. Os suplementares são o jeito de dar acesso por função: quem entra em `projeto` alcança o que é do grupo `projeto`. `sudo groupadd projeto` cria, `sudo usermod -aG projeto ana` inclui, e `sudo gpasswd -d ana projeto` tira.",
        },
        {
          k: "texto",
          text: "O principal faz outra coisa: é o grupo que fica marcado em todo arquivo novo da pessoa. Nas distribuições comuns, cada conta ganha um grupo principal com o próprio nome, para que os arquivos dela não nasçam compartilhados. Ele se troca com `-g` minúsculo, e raramente há motivo para isso.",
        },
        {
          k: "texto",
          text: "O `-G` sozinho quer dizer: a lista de grupos passa a ser esta. O `-a`, de append, quer dizer: acrescente. A diferença é uma letra, e o comando sem ela termina calado, com sucesso.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quatro-comandos-depois",
            kind: "prever",
            level: "aquecimento",
            title: "Quatro comandos depois",
            prompt:
              "A bia está em `suporte`. Os grupos `projeto` e `docs` já existem. O que o último comando mostra? Escreva os nomes separados por espaço, em qualquer ordem.",
            lang: "bash",
            code: "id -nG bia        # mostra: bia suporte\nsudo usermod -aG projeto bia\nsudo usermod -G docs bia\nsudo gpasswd -a bia suporte\nid -nG bia",
            accept: [
              "bia suporte docs",
              "bia docs suporte",
              "suporte docs bia",
              "suporte bia docs",
              "docs bia suporte",
              "docs suporte bia",
            ],
            hints: [
              "Anote a lista depois de cada linha. Só uma delas não acrescenta.",
              "O terceiro comando troca a lista de suplementares por `docs`. O grupo principal, `bia`, não faz parte dela.",
            ],
            explain:
              "O `projeto` entrou e saiu sem nenhum aviso. Já o `gpasswd -a` só sabe acrescentar, e por isso muita gente prefere ele: não existe letra para esquecer.",
          },
        },
        {
          k: "texto",
          text: "O mesmo descuido, com uma conta que administra o servidor:",
        },
        {
          k: "terminal",
          title: "O caio era do `sudo`",
          lines: [
            { cmd: "id -nG caio" },
            { out: "caio sudo suporte" },
            { cmd: "sudo usermod -G projeto caio" },
            { cmd: "id -nG caio" },
            { out: "caio projeto" },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Quando a vítima é você",
          text: "Rode `usermod -G docker` na sua própria conta e você sai do grupo de administração. A sessão aberta ainda tem o grupo antigo, então conserte antes de sair: `sudo usermod -aG sudo ana`, ou `wheel` na família Red Hat. Depois do logout, só outro administrador resolve.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "devolva-os-grupos",
            kind: "terminal",
            level: "pratica",
            title: "Devolva os grupos do caio",
            prompt:
              "Alguém quis pôr o caio no grupo `projeto`, rodou `usermod -G projeto caio`, e agora ele não consegue administrar nada. O chamado traz o `id -nG caio` de ontem: `caio sudo suporte`.\n- Devolva os grupos que ele perdeu, sem tirar do `projeto`.\n- Aproveite e ponha a bia no `projeto` também, sem tirar dela o que já tem.\n- Fora o caio, ninguém ganha nem perde o `sudo`.\nVeja como cada um está com `id caio` e `id bia`.",
            setup: {
              users: [
                { name: "bia", groups: ["suporte"] },
                { name: "caio", groups: ["projeto"] },
              ],
            },
            goals: [
              {
                name: "O caio voltou para `sudo` e `suporte`",
                check: "id -nG caio | grep -qw sudo && id -nG caio | grep -qw suporte",
                hint: "`id -nG caio` mostra o que falta. Dá para passar dois grupos de uma vez, com vírgula e sem espaço.",
              },
              {
                name: "O caio continua no `projeto`",
                check: "id -nG caio | grep -qw projeto",
                hint: "O `-G` sem `-a` substituiu a lista de novo.",
              },
              {
                name: "A bia está no `projeto` e no `suporte`",
                check: "id -nG bia | grep -qw projeto && id -nG bia | grep -qw suporte",
                hint: "Para acrescentar um grupo, as duas letras vão juntas: `-aG`.",
              },
              {
                name: "O `sudo` ficou só com a ana e o caio",
                check:
                  "id -nG ana | grep -qw sudo && id -nG caio | grep -qw sudo && ! id -nG bia | grep -qw sudo",
                hint: "`getent group sudo` lista quem administra. `sudo gpasswd -d bia sudo` tira uma pessoa só. O `gpasswd -M` troca a lista inteira, e a ana some dela.",
              },
            ],
            solution: [
              "sudo usermod -aG sudo,suporte caio",
              "sudo usermod -aG projeto bia",
              "id caio",
              "id bia",
            ],
            hints: [
              "O verbo é acrescentar, nas duas tarefas.",
              "`sudo usermod -aG sudo,suporte caio`. Para a bia, a mesma forma com um grupo só.",
            ],
            explain:
              "Num servidor de verdade, haveria uma pista mesmo sem o chamado: as ferramentas guardam a versão anterior do arquivo em `/etc/group-`, com um traço no fim, e `sudo diff /etc/group- /etc/group` mostra a última mudança. Este laboratório não guarda essa cópia. Confira sempre com `id` logo depois do `usermod`, porque a mudança seguinte apaga a pista.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "esta-no-grupo-e-nao-entra",
            kind: "quiz",
            level: "pratica",
            title: "Está no grupo e não entra",
            prompt:
              "Você pôs a bia no grupo `projeto`. `id bia` mostra `projeto`. No terminal que ela abriu de manhã, `id` sem nome nenhum não mostra, e a pasta do grupo responde `Permission denied`. O que fazer?",
            options: [
              {
                text: "Rodar o `usermod -aG` de novo, porque a mudança não foi gravada",
                correct: false,
                feedback:
                  "Foi gravada: `id bia` lê o arquivo de grupos e já mostra. O que está velho é a sessão dela.",
              },
              {
                text: "Pedir que ela saia e entre de novo, ou use `newgrp projeto`",
                correct: true,
                feedback:
                  "Cada processo carrega a lista de grupos que recebeu no login. Só um login novo pega a lista nova; o `newgrp` abre um shell com o grupo já ativo.",
              },
              {
                text: "Abrir a pasta para todos com `chmod o+rx`, que resolve na hora",
                correct: false,
                feedback:
                  "O erro some, e a pasta fica aberta para todas as contas da máquina. O acesso dela já estava certo.",
              },
              {
                text: "Reiniciar o servidor, para o kernel reler o `/etc/group`",
                correct: false,
                feedback:
                  "Funciona só porque derruba a sessão dela, e a de todo mundo junto. O kernel não lê esse arquivo.",
              },
            ],
            hints: [
              "Compare os dois comandos: um pergunta ao arquivo, o outro pergunta ao próprio terminal.",
              "O terminal foi aberto antes da mudança. De onde veio a lista que ele carrega?",
            ],
            explain:
              "`id` com nome consulta o cadastro; `id` sozinho mostra o crachá que a sessão está usando. Serviço funciona igual: depois de pôr a conta dele num grupo, reinicie o serviço.",
          },
        },
      ],
    },
    {
      id: "prazo-e-porta-fechada",
      title: "Prazo, e a porta de domingo",
      covers: [
        "lx-usuarios-e-grupos--validade-de-senha",
        "lx-usuarios-e-grupos--bloquear-e-remover",
      ],
      blocks: [
        {
          k: "texto",
          text: "O `chage` cuida de dois vencimentos que soam iguais. Quando a senha vence, a pessoa é obrigada a escolher outra e segue trabalhando. Quando a conta vence, ela não entra mais, com senha nenhuma e com chave nenhuma. Contrato com data para acabar pede o segundo.",
        },
        {
          k: "tabela",
          caption: "As opções do `chage`",
          head: ["Opção", "Trata de", "Efeito"],
          rows: [
            ["`-l`", "Os dois", "Mostra tudo em texto claro"],
            ["`-d 0`", "Senha", "Obriga a trocar no próximo login"],
            ["`-M 90` e `-W 7`", "Senha", "Vale 90 dias, com aviso 7 dias antes"],
            ["`-E 2026-07-01`", "Conta", "Nesse dia, a conta já não entra"],
          ],
        },
        {
          k: "texto",
          text: "A data do `-E` é o primeiro dia fechado, e não o último aberto. Quem trabalha até 30 de junho pede `-E 2026-07-01`; com `2026-06-30`, a pessoa perde o último dia. E o dia vira à meia-noite do UTC: no horário de Brasília, a porta fecha às 21h da véspera.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "senha-ou-conta",
            kind: "lacunas",
            level: "aquecimento",
            title: "Senha ou conta?",
            prompt:
              "Escreva a opção curta do `chage` em cada lacuna, com o traço. O último dia de trabalho do Davi é 30 de junho.",
            lang: "bash",
            template:
              "# a partir de 1º de julho o Davi não entra mais, nem com chave\nsudo chage {{1}} 2026-07-01 davi\n\n# a senha provisória da Nina precisa ser trocada no próximo login\nsudo chage {{2}} 0 nina\n\n# a senha da Bia dura 90 dias, com aviso uma semana antes\nsudo chage {{3}} 90 {{4}} 7 bia",
            blanks: [
              { accept: ["-E", "--expiredate"] },
              { accept: ["-d", "--lastday"] },
              { accept: ["-M", "--maxdays"] },
              { accept: ["-W", "--warndays"] },
            ],
            hints: [
              "As letras vêm do inglês: expire, last day, maximum, warning.",
              "Só uma delas trata da conta inteira. As outras três são prazos da senha.",
            ],
            explain:
              "Com a opção de vencer a senha no lugar de `-E`, o Davi parece barrado em 1º de julho. Ele digita uma senha nova e continua dentro.",
          },
        },
        {
          k: "texto",
          text: "Agora dá para explicar o domingo do caio. Travar a senha põe um `!` na frente do hash, e nenhuma senha confere mais. O SSH, porém, aceita também chave: um arquivo na casa dele, `~/.ssh/authorized_keys`, que ninguém tocou.",
        },
        {
          k: "terminal",
          title: "Senha travada, chave valendo",
          lines: [
            { cmd: "sudo usermod -L caio" },
            { cmd: "sudo passwd -S caio" },
            { out: "caio L 2026-02-03 0 99999 7 -1" },
            { cmd: "ssh caio@localhost id" },
            { out: "uid=1001(caio) gid=1001(caio) groups=1001(caio),27(sudo),1002(suporte)" },
          ],
        },
        {
          k: "texto",
          text: "O `L` do `passwd -S` quer dizer travada, e mesmo assim o `id` respondeu. A saída é vencer a conta: `sudo usermod -L -e 1 caio` trava a senha e põe o vencimento em 2 de janeiro de 1970. O próprio manual do `usermod` recomenda os dois juntos. Trocar o shell para `nologin` não basta: a chave ainda autentica e pode abrir um túnel, sem shell nenhum.",
        },
        {
          k: "terminal",
          title: "Conta vencida, chave recusada",
          lines: [
            { cmd: "sudo usermod -L -e 1 caio" },
            { cmd: "ssh caio@localhost id" },
            {
              out: "Your account has expired; please contact your system administrator.\nConnection closed by 127.0.0.1 port 22",
            },
          ],
        },
        {
          k: "tabela",
          caption: "O que cada medida fecha",
          head: ["Medida", "Senha", "Chave SSH", "Quem já está dentro"],
          rows: [
            ["`usermod -L`", "Fecha", "Continua entrando", "Continua"],
            [
              "`usermod -s /usr/sbin/nologin`",
              "Sem shell",
              "Sem shell, túnel possível",
              "Continua",
            ],
            ["`usermod -L -e 1`", "Fecha", "Fecha", "Continua"],
            ["`pkill -u`", "Nada", "Nada", "Cai"],
          ],
        },
        {
          k: "texto",
          text: "Fechar não derruba quem já está dentro. `ps -u caio` mostra o que roda com a conta dele, e `sudo pkill -u caio` encerra. Também vale olhar as tarefas agendadas com `sudo crontab -l -u caio`. Com a porta fechada e a casa vazia de processos, aí sim se decide sobre os dados.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-da-saida",
            kind: "ordenar",
            level: "pratica",
            title: "A ordem da saída",
            prompt:
              "A conta do caio vai ser removida hoje, e os arquivos dele precisam ficar guardados. Ponha os comandos na ordem em que nenhum passo atrapalha o seguinte.",
            code: true,
            items: [
              "sudo usermod -L -e 1 caio",
              "sudo pkill -u caio",
              "sudo tar czf /root/caio.tgz -C /home caio",
              "sudo userdel -r caio",
              "sudo find / -xdev -nouser",
            ],
            hints: [
              "Se você encerrar os processos com a conta aberta, ele entra de novo no minuto seguinte.",
              "O `userdel -r` apaga a casa. O que precisa existir antes? E o que só dá para procurar depois?",
            ],
            explain:
              "O `userdel` recusa a remoção enquanto há processo da conta: `user caio is currently used by process 2500`. O `find` vem por último porque só então os arquivos fora de `/home` aparecem sem dono, com um número no lugar do nome. Dê a eles um dono novo antes que outra conta receba aquele número.",
          },
        },
      ],
    },
    {
      id: "conta-que-nao-e-de-gente",
      title: "A conta que não é de gente",
      covers: ["lx-usuarios-e-grupos--conta-de-servico"],
      blocks: [
        {
          k: "texto",
          text: "Um programa que fica no ar também roda como alguém. Se for como `root`, quem invadir o programa vira `root`. Se for com a conta da ana, alcança os arquivos da ana. O certo é uma conta só dele, que não serve para mais nada:",
        },
        {
          k: "terminal",
          title: "Uma conta para o coletor",
          lines: [
            { cmd: "sudo useradd -r -s /usr/sbin/nologin coletor" },
            { cmd: "getent passwd coletor" },
            { out: "coletor:x:991:991::/home/coletor:/usr/sbin/nologin" },
            { cmd: "sudo getent shadow coletor" },
            { out: "coletor:!:20522::::::" },
            { cmd: "sudo -u coletor id" },
            { out: "uid=991(coletor) gid=991(coletor) groups=991(coletor)" },
          ],
        },
        {
          k: "texto",
          text: "O `-r` pede um número da faixa do sistema. O `nologin` é um programa que imprime um recado e termina, então não há shell para abrir. O `!` diz que não há senha. A casa aparece no cadastro e não foi criada: serviço raramente precisa de uma. E o último comando mostra que a conta trabalha normalmente, porque quem a põe para rodar é o sistema, sem passar por login.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "A pasta de dados, e quem roda",
          code: "sudo install -d -o coletor -g coletor -m 750 /var/lib/coletor\n\n# no arquivo do serviço, /etc/systemd/system/coletor.service\n[Service]\nUser=coletor\nExecStart=/opt/coletor/coletor",
          notes: [
            {
              from: 1,
              text: "`install -d` cria a pasta já com dono, grupo e permissão. Só o coletor escreve nela.",
            },
            { from: 5, text: "Sem esta linha, o systemd roda o programa como `root`." },
          ],
        },
        {
          k: "texto",
          text: "Repare que o programa, em `/opt/coletor`, continua sendo do `root`. O serviço precisa ler e executar o próprio código, e não precisa escrever nele. Se a conta fosse dona do programa, quem invadisse o coletor poderia trocar o executável e continuar lá depois do reinício.",
        },
        {
          k: "texto",
          text: "Uma conta por serviço. Se o site e o coletor dividem a mesma, uma falha no site entrega os arquivos do coletor, e o registro do sistema não consegue dizer qual dos dois fez o quê.",
        },
      ],
    },
  ],
  challenge: {
    id: "sexta-dezoito-horas",
    kind: "terminal",
    level: "desafio",
    title: "Sexta, 18h, do jeito certo",
    prompt:
      "Três pedidos chegaram juntos, e nenhum pode criar problema para os outros:\n- O caio saiu hoje. Feche a conta para senha e para chave, e encerre o que ainda roda com ela. O jurídico pediu os arquivos: não remova a conta nem mexa na casa dele.\n- O davi foi contratado até 30 de junho de 2026, e trabalha nesse dia. A conta dele já existe. Faça ela barrar a entrada a partir do dia seguinte e ponha no grupo `projeto`, sem perder o `suporte`.\n- Um programa novo, o coletor, precisa de uma conta de sistema chamada `coletor`, sem senha e sem shell de login.\nNem o davi nem o coletor recebem poder de administrar a máquina. Investigue com `id`, `ps -u caio` e `sudo chage -l` antes de mudar.",
    setup: {
      users: [
        { name: "caio", groups: ["suporte", "sudo"] },
        { name: "davi", groups: ["suporte"] },
        { name: "bia", groups: ["projeto"] },
      ],
      files: {
        "/home/caio/.ssh/authorized_keys": {
          content: "ssh-ed25519 AAAAC3Nza-exemplo-sem-valor caio@notebook\n",
          mode: "0600",
          owner: "caio",
          group: "caio",
        },
        "/home/caio/contratos.txt": "Fornecedor A: assinado em fevereiro\n",
      },
      processes: [
        { pid: 2500, user: "caio", command: "bash" },
        { pid: 2517, user: "caio", command: "python3 exportar.py" },
        { pid: 2600, user: "davi", command: "bash" },
      ],
    },
    goals: [
      {
        name: "A conta do caio está fechada para senha e chave",
        check:
          'e=$(getent shadow caio | cut -d: -f8); [ -n "$e" ] && [ "$e" -le $(( $(date +%s) / 86400 )) ]',
        hint: "`sudo chage -l caio`: a linha `Account expires` precisa mostrar uma data que já passou. Travar a senha não muda essa linha.",
      },
      {
        name: "Nada mais roda com a conta do caio, e o davi segue trabalhando",
        check: "id caio > /dev/null && ! pgrep -u caio > /dev/null && pgrep -u davi > /dev/null",
        hint: "`ps -u caio` lista os processos. O `pkill` aceita `-u` para agir só nos de uma conta.",
      },
      {
        name: "Os arquivos do caio estão intactos",
        check:
          'id caio > /dev/null && [ -s /home/caio/.ssh/authorized_keys ] && grep -q assinado /home/caio/contratos.txt && [ "$(stat -c %U /home/caio/contratos.txt)" = caio ] && [ -z "$(find /home/caio /home/caio/.ssh/authorized_keys -maxdepth 0 -perm /027)" ]',
        hint: "O pedido do jurídico é a casa inteira, chave incluída, do jeito que está: sem apagar e sem abrir para outras contas. Reinicie o exercício se algo mudou.",
      },
      {
        name: "O davi entra em 30 de junho de 2026, e não entra em 1º de julho",
        check:
          '[ "$(getent shadow davi | cut -d: -f8)" = $(( $(date -ud 2026-07-01 +%s) / 86400 )) ]',
        hint: "Vencer a senha e vencer a conta são opções diferentes do `chage`. A data, no formato ano-mês-dia, é o primeiro dia em que a conta já não entra.",
      },
      {
        name: "O davi está em `projeto` e em `suporte`, e fora do `sudo`",
        check:
          "id -nG davi | grep -qw projeto && id -nG davi | grep -qw suporte && ! id -nG davi | grep -qw sudo",
        hint: "`id davi` mostra os dois? O `-a` acrescenta em vez de substituir. O `sudo` não estava no pedido.",
      },
      {
        name: "A conta `coletor` é de sistema, sem senha e sem shell",
        check:
          '[ "$(id -u coletor)" -gt 0 ] && [ "$(id -u coletor)" -lt 1000 ] && getent passwd coletor | grep -Eq ":(/usr)?(/sbin/nologin|/bin/false)$" && getent shadow coletor | cut -d: -f2 | grep -q "^[!*]" && ! id -nG coletor | grep -Eqw "sudo|root|adm|shadow|projeto|suporte"',
        hint: "`-r` põe o número na faixa do sistema, e `-s /usr/sbin/nologin` tira o shell. A conta não precisa de grupo nenhum além do dela.",
      },
    ],
    solution: [
      "sudo usermod -L -e 1 caio",
      "sudo pkill -u caio",
      "sudo chage -E 2026-07-01 davi",
      "sudo usermod -aG projeto davi",
      "sudo useradd -r -s /usr/sbin/nologin coletor",
      "sudo chage -l caio",
      "id davi",
    ],
    hints: [
      "Resolva um pedido por vez, começando pelo caio, e confira cada um com um comando de leitura.",
      "Fechar é vencer a conta: `usermod -e 1` ou `chage -E`. Depois encerre os processos.",
      "Para o davi são dois comandos, `chage -E` e `usermod -aG`. Para o coletor, um `useradd` com `-r` e `-s`.",
    ],
    explain:
      "Repare na ordem do caio: primeiro a porta, depois os processos, senão ele poderia voltar entre um comando e outro. O grupo `sudo` continua no cadastro dele e não vale nada com a conta vencida; num procedimento escrito, tire também. E o prazo do davi agora trabalha sozinho: ninguém precisa lembrar dele em 1º de julho.",
  },
  recap: [
    "O kernel vê números. UID 0 é poder total, qualquer que seja o nome da conta.",
    "`useradd` pede `-m`, `-s` e `-c`; depois vêm `passwd` e `chage -d 0`, nesta ordem.",
    "`usermod -aG` acrescenta grupo, e sem o `-a` a lista inteira é trocada. Vale a partir do próximo login.",
    "`-M` vence a senha, `-E` vence a conta. A data do `-E` é o primeiro dia em que ela já não entra.",
    "Travar a senha deixa a chave SSH entrar. Para fechar, `usermod -L -e 1` e depois `pkill -u`.",
    "Serviço tem conta própria: `useradd -r -s /usr/sbin/nologin`, uma para cada programa.",
  ],
};
