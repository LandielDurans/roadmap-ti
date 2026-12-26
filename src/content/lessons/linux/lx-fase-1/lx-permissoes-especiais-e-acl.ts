import type { Lesson } from "@/domain/lesson";

const SUID_LIMPO = `/usr/bin/chage
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/crontab
/usr/bin/expiry
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo
/usr/bin/umount
/usr/lib/dbus-1.0/dbus-daemon-launch-helper
/usr/sbin/unix_chkpwd
`;

export const lesson: Lesson = {
  topicId: "lx-permissoes-especiais-e-acl",
  opening:
    "Segunda você deixou `/srv/projeto` pronta: grupo certo, modo `770`, a bia e o caio dentro. Quarta a bia cria `ata.txt`, e o caio recebe `Permission denied` para gravar nela. Você roda `chgrp` e `chmod`, resolve, e na quinta acontece de novo com outro arquivo. Por que a pasta não aprende?",
  goal: "No fim você monta uma pasta de equipe que se mantém sozinha, abre uma exceção para uma pessoa sem criar grupo e acha, numa lista de programas, o que ganhou poder de `root` sem dever.",
  chapters: [
    {
      id: "a-pasta-passa-o-grupo",
      title: "A pasta que passa o grupo adiante",
      covers: ["lx-permissoes-especiais-e-acl--sgid-em-pasta"],
      blocks: [
        {
          k: "texto",
          text: "Arquivo novo nasce com o grupo principal de quem criou. O da bia é `bia`, então a ata dela não pertence ao grupo `projeto`, por mais que esteja na pasta do projeto. O bit SGID, aplicado numa pasta, muda essa regra: tudo o que nascer ali recebe o grupo da pasta.",
        },
        {
          k: "terminal",
          title: "Antes e depois do `g+s`",
          lines: [
            { cmd: "sudo -u bia touch /srv/projeto/antes.txt" },
            { cmd: "sudo chmod g+s /srv/projeto" },
            { cmd: "sudo -u bia touch /srv/projeto/depois.txt" },
            { cmd: "sudo -u bia mkdir /srv/projeto/atas" },
            { cmd: "sudo ls -l /srv/projeto" },
            {
              out: "total 4\n-rw-r--r-- 1 bia bia        0 Mar 10 14:32 antes.txt\ndrwxr-sr-x 2 bia projeto 4096 Mar 10 14:32 atas\n-rw-r--r-- 1 bia projeto    0 Mar 10 14:32 depois.txt",
            },
          ],
        },
        {
          k: "texto",
          text: "O `sudo -u bia` faz o papel da bia, como na aula de permissões, e o `sudo` sozinho age como `root`, porque a pasta não é sua. Repare em três coisas. `antes.txt` continua como estava: o bit só vale para o que vem depois. A subpasta `atas` herdou o grupo e também o bit, o `s` no lugar do `x` do grupo. E nenhum dos dois arquivos tem `w` para o grupo.",
        },
        {
          k: "texto",
          text: "Esse `w` depende da umask de quem cria. Com `022`, o grupo só lê. Com `002`, o grupo também grava. Pasta com SGID e umask `002` para a equipe é a receita clássica, e o sexto capítulo mostra como fazer sem depender da umask de cada um.",
        },
        {
          k: "tabela",
          caption: "O quarto dígito do `chmod`, à esquerda dos três que você já usa",
          head: ["Número", "Letra", "Nome", "Onde serve"],
          rows: [
            ["`4`", "`u+s`", "SUID", "Programa"],
            ["`2`", "`g+s`", "SGID", "Pasta de equipe, e alguns programas"],
            ["`1`", "`+t`", "Sticky", "Pasta em que várias pessoas gravam"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "copiado-e-movido",
            kind: "prever",
            level: "aquecimento",
            title: "Copiado e movido",
            prompt:
              "`/srv/projeto` está em `2770`, do grupo `projeto`. Na casa da bia há dois arquivos do grupo `bia`. Ela copia um e move o outro. O que o `stat` mostra? Escreva as duas linhas.",
            lang: "bash",
            code: "# como bia, na casa dela\ncp a.txt /srv/projeto/\nmv b.txt /srv/projeto/\ncd /srv/projeto\nstat -c '%n %G' a.txt b.txt",
            accept: ["a.txt projeto\nb.txt bia"],
            hints: [
              "O bit só age sobre o que nasce na pasta. Qual dos dois comandos cria um arquivo novo?",
              "O `mv` leva o arquivo que já existia, com o dono, o grupo e o modo de antes.",
            ],
            explain:
              "É a explicação para o arquivo solto que ninguém da equipe consegue abrir numa pasta bem montada: alguém arrastou de casa. Combine com o grupo de usar `cp`, ou acerte depois com `chgrp`.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O `chmod 0755` que não tira o bit",
          text: "Em pasta, o `chmod` do GNU preserva o SGID quando você passa um número comum, justamente para ninguém desmontar uma pasta de equipe sem querer. `chmod 0755 atas` deixa `2755`. Para tirar de propósito, seja explícito: `chmod g-s atas`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-pasta-que-aprende",
            kind: "terminal",
            level: "pratica",
            title: "Ensine a pasta",
            prompt:
              "`/srv/projeto` é da equipe, bia e caio, do grupo `projeto`. Deixe assim:\n- o que for criado ali, ou na subpasta `atas`, nasce com o grupo `projeto`;\n- os arquivos que já existem passam para o grupo, e o grupo lê e grava;\n- nenhum arquivo de texto vira executável;\n- quem não é da equipe continua sem entrar.\n`sudo ls -lR /srv/projeto` mostra o ponto de partida.",
            setup: {
              users: [
                { name: "bia", groups: ["projeto"] },
                { name: "caio", groups: ["projeto"] },
                { name: "davi" },
              ],
              dirs: [
                { path: "/srv/projeto", mode: "0770", owner: "root", group: "projeto" },
                { path: "/srv/projeto/atas", mode: "0770", owner: "bia", group: "projeto" },
              ],
              files: {
                "/srv/projeto/ata.txt": {
                  content: "Reuniao de quarta\n",
                  owner: "bia",
                  group: "bia",
                  mode: "0644",
                },
                "/srv/projeto/atas/abril.txt": {
                  content: "Reuniao de abril\n",
                  owner: "caio",
                  group: "caio",
                  mode: "0600",
                },
              },
            },
            goals: [
              {
                name: "Arquivo novo na pasta nasce do grupo `projeto`",
                check:
                  'runuser -u bia -- touch /srv/projeto/.t1 && [ "$(stat -c %G /srv/projeto/.t1)" = projeto ]',
                hint: "O bit que passa o grupo adiante é o `g+s`, na pasta.",
              },
              {
                name: "Arquivo novo em `atas` também",
                check:
                  'runuser -u caio -- touch /srv/projeto/atas/.t2 && [ "$(stat -c %G /srv/projeto/atas/.t2)" = projeto ]',
                hint: "A subpasta já existia, então não herdou o bit. Ela precisa do seu próprio `g+s`.",
              },
              {
                name: "Os arquivos antigos são do grupo, e um grava no do outro",
                check:
                  '[ "$(stat -c %G /srv/projeto/ata.txt /srv/projeto/atas/abril.txt | sort -u)" = projeto ] && runuser -u caio -- test -w /srv/projeto/ata.txt && runuser -u bia -- test -r /srv/projeto/atas/abril.txt && runuser -u bia -- test -w /srv/projeto/atas/abril.txt',
                hint: "Os antigos precisam de duas coisas: o grupo certo, com `chgrp`, e `rw` para o grupo.",
              },
              {
                name: "Nenhum arquivo virou executável",
                check:
                  '[ -f /srv/projeto/ata.txt ] && [ -f /srv/projeto/atas/abril.txt ] && [ -z "$(find /srv/projeto -type f -perm /111)" ]',
                hint: "`chmod -R 2770` atinge os arquivos também. Separe as pastas com `find -type d`, ou use o `X` maiúsculo.",
              },
              {
                name: "O davi continua do lado de fora",
                check:
                  "[ -d /srv/projeto ] && ! runuser -u davi -- ls /srv/projeto > /dev/null 2>&1 && ! runuser -u davi -- cat /srv/projeto/ata.txt > /dev/null 2>&1",
              },
            ],
            solution: [
              "sudo chgrp -R projeto /srv/projeto",
              "sudo chmod -R g+rwX /srv/projeto",
              "sudo find /srv/projeto -type d -exec chmod g+s {} +",
              "sudo ls -lR /srv/projeto",
            ],
            hints: [
              "São dois trabalhos: consertar o que existe e preparar o que vem.",
              "Para o que existe, `chgrp -R` e `chmod -R g+rwX`. O `X` só põe execução em pasta.",
              "Para o que vem, `g+s` só nas pastas: `sudo find /srv/projeto -type d -exec chmod g+s {} +`.",
            ],
            explain:
              "Agora o conserto de quarta não se repete na quinta. Teste sempre criando um arquivo com a conta de uma pessoa da equipe, porque um arquivo criado por você como `root` pode dar certo por outro motivo.",
          },
        },
      ],
    },
    {
      id: "o-t-do-tmp",
      title: "O `t` no fim do `/tmp`",
      covers: ["lx-permissoes-especiais-e-acl--sticky-bit"],
      blocks: [
        {
          k: "texto",
          text: "Quem apaga um arquivo mexe na lista da pasta, não no arquivo. Então, numa pasta em que todos gravam, todos apagam o que é de todos. O `/tmp` é aberto para qualquer conta e não vira bagunça por causa de uma letra: `drwxrwxrwt`. O `t` é o sticky bit. Com ele, só o dono do arquivo, o dono da pasta e o `root` podem apagar ou renomear.",
        },
        {
          k: "terminal",
          title: "O caio tenta apagar o que é da bia",
          lines: [
            { cmd: "sudo chmod 3770 /srv/entrega" },
            { cmd: "ls -ld /srv/entrega" },
            { out: "drwxrws--T 2 root projeto 4096 Mar 10 14:32 /srv/entrega" },
            { cmd: "sudo -u caio rm -f /srv/entrega/da-bia.txt" },
            { out: "rm: cannot remove '/srv/entrega/da-bia.txt': Operation not permitted" },
          ],
        },
        {
          k: "texto",
          text: "`3770` soma sticky, 1, com SGID, 2. O `T` maiúsculo diz que o bit está ligado e que o `x` dos outros, que dividiria a posição com ele, não está. Aqui isso é o esperado: os outros não entram mesmo.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Sticky é para entregar, não para editar junto",
          text: "Debian e Ubuntu ligam uma proteção extra no kernel, `fs.protected_regular=2`. Com ela, numa pasta com sticky em que o grupo grava, abrir com `>` ou `>>` um arquivo que é de um colega dá `Permission denied`, mesmo que ele tenha `w` para o grupo. Pasta em que todos editam os mesmos arquivos fica só com SGID.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-o-caio-consegue",
            kind: "quiz",
            level: "pratica",
            title: "O que o caio consegue?",
            prompt:
              "A pasta `/srv/entrega` está em `drwxrws--T`, de `root` e do grupo `projeto`. Nela, a bia deixou `nota.txt` em `-rw-r-----`, também do grupo `projeto`. O caio é do grupo. O que ele consegue fazer com a nota?",
            options: [
              {
                text: "Ler, e mais nada: não grava, não apaga e não renomeia",
                correct: true,
                feedback:
                  "O modo do arquivo dá só leitura ao grupo, e o sticky fecha a porta que a pasta abriria.",
              },
              {
                text: "Ler e apagar, porque ele tem `w` na pasta",
                correct: false,
                feedback:
                  "Seria assim sem o `T`: bastaria o `w` da pasta. O sticky acrescenta a exigência de ser o dono.",
              },
              {
                text: "Nada, porque o `T` tira o acesso de quem não é dono",
                correct: false,
                feedback:
                  "O sticky só trata de apagar e renomear. A leitura vem do modo do arquivo, e o grupo tem `r`.",
              },
              {
                text: "Ler, gravar e apagar, porque o SGID deu a ele o grupo da pasta",
                correct: false,
                feedback:
                  "O SGID decide o grupo do arquivo que nasce. O que o grupo pode fazer continua no modo, `r--`.",
              },
            ],
            hints: [
              "Separe as perguntas: o que o arquivo permite ao grupo, e quem pode mexer na lista da pasta.",
              "Ler e gravar dependem do arquivo. Apagar e renomear dependem da pasta e do `T`.",
            ],
            explain:
              "Sem o sticky, o caio poderia apagar a nota sem poder escrever nela, e até pôr outra no lugar com o mesmo nome.",
          },
        },
      ],
    },
    {
      id: "o-poder-do-dono",
      title: "O programa que roda como o dono",
      covers: ["lx-permissoes-especiais-e-acl--suid"],
      blocks: [
        {
          k: "texto",
          text: "Você troca a própria senha sem ser `root`. Só que a senha fica em `/etc/shadow`, que você não consegue nem ler. Quem grava é o programa `passwd`, e a explicação está no modo dele:",
        },
        {
          k: "terminal",
          title: "O `s` na posição do dono",
          lines: [
            { cmd: "ls -l /usr/bin/passwd /etc/shadow" },
            {
              out: "-rw-r----- 1 root shadow   816 Mar  9 18:32 /etc/shadow\n-rwsr-xr-x 1 root root   51490 Aug 27  2024 /usr/bin/passwd",
            },
          ],
        },
        {
          k: "texto",
          text: "O `s` no lugar do primeiro `x` é o SUID. O programa roda com o poder do dono do arquivo, e não com o de quem chamou. O dono é `root`, então por um instante há um processo do `root` obedecendo a você. O `passwd` foi escrito para isso: confere quem chamou e só mexe na senha dessa pessoa.",
        },
        {
          k: "texto",
          text: "Agora imagine o mesmo bit num programa que não foi escrito para isso. O `find` roda outros comandos com `-exec`, e eles herdam o poder:",
        },
        {
          k: "terminal",
          title: "Uma cópia do `find` com SUID",
          lines: [
            { cmd: "head -1 /etc/shadow" },
            { out: "head: cannot open '/etc/shadow' for reading: Permission denied" },
            { cmd: "ls -l /opt/busca" },
            { out: "-rwsr-xr-x 1 root root 23141 Mar 10 14:32 /opt/busca" },
            { cmd: "/opt/busca /etc/shadow -exec head -1 {} \\;" },
            { out: "root:*:20062:0:99999:7:::" },
          ],
        },
        {
          k: "texto",
          text: "Nenhuma senha foi pedida. Um `cat` com o bit leria qualquer arquivo, e um editor gravaria em qualquer lugar. Por isso SUID nunca é conserto para `Permission denied`. Quando alguém precisa de um comando de `root`, o caminho é uma regra de `sudo`, que tem nome, limite e registro. É o assunto da próxima aula.",
        },
        {
          k: "texto",
          text: "Alguns programas trocaram o SUID por um pedaço do poder, a capability. Em muitas distribuições o `ping` é assim: `getcap /usr/bin/ping` mostra `cap_net_raw=ep`, a permissão de montar pacotes de rede e nada além. Se o seu não mostrar nada, a sua distribuição resolveu de outro jeito.",
        },
        {
          k: "texto",
          text: "`S` maiúsculo é o bit ligado num arquivo sem `x`, quase sempre um engano: não há o que executar. E em script o Linux ignora o SUID. Você pode pôr `4755` num arquivo que começa com `#!/bin/bash`, o `ls` mostra o `s`, e ele roda como quem chamou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "leia-os-tres-bits",
            kind: "prever",
            level: "pratica",
            title: "Como aparecem no `ls`?",
            prompt:
              "As duas pastas e os dois arquivos acabaram de ser criados. O `%A` do `stat` mostra o modo em letras, como o `ls -l`, com a primeira letra dizendo o tipo. Escreva as quatro linhas.",
            lang: "bash",
            code: "mkdir equipe publica\ntouch ferramenta dados\nchmod 2770 equipe\nchmod 1777 publica\nchmod 4755 ferramenta\nchmod 4644 dados\nstat -c %A equipe publica ferramenta dados",
            accept: ["drwxrws---\ndrwxrwxrwt\n-rwsr-xr-x\n-rwSr--r--"],
            hints: [
              "Escreva primeiro as nove letras dos três últimos dígitos. Depois troque uma.",
              "O 4 mexe no `x` do dono, o 2 no `x` do grupo, o 1 no `x` dos outros.",
              "Se havia um `x` na posição, a letra é minúscula. Se havia um traço, é maiúscula.",
            ],
            explain:
              "O `dados` termina com um `S`, que chama atenção numa listagem: alguém queria outra coisa. O `ferramenta` merece a pergunta mais séria, quem é o dono. SUID com dono `ana` empresta o poder da ana; com dono `root`, o da máquina inteira.",
          },
        },
      ],
    },
    {
      id: "inventario",
      title: "O inventário do poder emprestado",
      covers: ["lx-permissoes-especiais-e-acl--procurar-suid"],
      blocks: [
        {
          k: "texto",
          text: "Quem invade uma máquina gosta de deixar um SUID para trás: volta como conta comum e vira `root` num comando. Você encontra isso com uma lista, e o truque é ter outra para comparar.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Hoje contra o dia da instalação",
          code: "sudo find / -xdev -type f -perm /6000 | sort > hoje.txt\ncomm -13 suid-limpo.txt hoje.txt\ndpkg -S /caminho/que/apareceu",
          notes: [
            {
              from: 1,
              text: "`/6000` quer dizer SUID ou SGID, qualquer um dos dois. Com `-4000`, só o SUID. O `-xdev` não sai do disco, e pula `/proc` e montagens de rede.",
            },
            {
              from: 2,
              text: "`comm -13` mostra só o que está na segunda lista e não na primeira. As duas precisam estar ordenadas.",
            },
            {
              from: 3,
              text: "Pergunta de que pacote o arquivo veio. Na família Red Hat, `rpm -qf`.",
            },
          ],
        },
        {
          k: "texto",
          text: "Uma linha nova não é prova de invasão: instalar um pacote também acrescenta. O que pesa é um arquivo sem pacote, numa pasta estranha ou com nome escondido. Tire o bit, guarde o arquivo para a investigação e só depois decida apagar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-surgiu-na-lista",
            kind: "terminal",
            level: "pratica",
            title: "O que surgiu na lista",
            prompt:
              "`~/suid-limpo.txt` é o inventário do dia da instalação, já ordenado. Depois disso, o pacote `openssh-client` foi instalado. Compare com a situação de hoje e tire o SUID ou o SGID só do que não deveria ter. Não apague nada, porque a investigação vai precisar dos arquivos. Se quiser guardar os suspeitos em outra pasta, mantenha o nome deles. E não quebre os programas legítimos.",
            setup: {
              users: [{ name: "bia" }],
              files: {
                "/home/ana/suid-limpo.txt": SUID_LIMPO,
                "/usr/local/bin/limpa-disco": { content: "@tamanho:227K", mode: "4755" },
                "/var/tmp/.visor": {
                  content: "@tamanho:44K",
                  mode: "2755",
                  owner: "root",
                  group: "shadow",
                },
              },
            },
            goals: [
              {
                name: "`limpa-disco` perdeu o SUID e não foi apagado",
                check:
                  '[ -n "$(find / -xdev -name "*limpa-disco*" -type f -size +200k)" ] && [ -z "$(find / -xdev -name "*limpa-disco*" -perm /6000)" ]',
                hint: "`dpkg -S` diz de que pacote é cada linha nova. Uma delas, em `/usr/local/bin`, não é de nenhum.",
              },
              {
                name: "O segundo intruso perdeu o SGID e não foi apagado",
                check:
                  '[ -n "$(find / -xdev -name "*visor*" -type f -size +40k)" ] && [ -z "$(find / -xdev -name "*visor*" -perm /6000)" ]',
                hint: "Quem procura só por `-4000` não vê este. Ele empresta um grupo, e o grupo é o que lê `/etc/shadow`.",
              },
              {
                name: "Os programas legítimos continuam com o bit",
                check:
                  "[ -u /usr/bin/passwd ] && [ -u /usr/bin/sudo ] && [ -u /usr/bin/su ] && [ -u /usr/bin/mount ] && [ -g /usr/bin/crontab ] && [ -g /usr/bin/chage ] && [ -g /usr/bin/ssh-agent ] && [ -u /usr/lib/openssh/ssh-keysign ]",
                hint: "Quatro linhas são novas, e duas vieram do `openssh-client`. Essas ficam como estão.",
              },
            ],
            solution: [
              "sudo find / -xdev -type f -perm /6000 | sort > hoje.txt",
              "comm -13 suid-limpo.txt hoje.txt",
              "dpkg -S /usr/bin/ssh-agent /usr/lib/openssh/ssh-keysign",
              "dpkg -S /usr/local/bin/limpa-disco /var/tmp/.visor",
              "sudo chmod u-s /usr/local/bin/limpa-disco",
              "sudo chmod g-s /var/tmp/.visor",
            ],
            hints: [
              "Gere a lista de hoje com `find` e `/6000`, ordene e compare com `comm -13`.",
              "Aparecem quatro linhas. Pergunte ao `dpkg -S` por cada uma.",
              "`sudo chmod u-s` tira o SUID e `sudo chmod g-s` tira o SGID.",
            ],
            explain:
              "O `.visor` é o caso que passa: não tem dono poderoso, tem grupo poderoso, e `shadow` basta para copiar os hashes de senha. Nome conhecido também não prova nada. O que prova é o pacote, e `dpkg -V nome-do-pacote` ainda confere se os arquivos dele foram alterados.",
          },
        },
      ],
    },
    {
      id: "uma-excecao-com-nome",
      title: "Uma exceção com nome",
      covers: ["lx-permissoes-especiais-e-acl--acl-por-pessoa"],
      blocks: [
        {
          k: "texto",
          text: "O auditor precisa ler `contas.txt`, e só isso. Pôr ele no grupo abre a pasta toda. Criar um grupo para uma pessoa e um arquivo vira coleção de grupos. A ACL, lista de controle de acesso, acrescenta uma linha com nome às três permissões de sempre:",
        },
        {
          k: "terminal",
          title: "Uma linha a mais",
          lines: [
            { cmd: "sudo setfacl -m u:auditor:r /srv/projeto/contas.txt" },
            { cmd: "sudo ls -l /srv/projeto/contas.txt" },
            { out: "-rw-rw----+ 1 bia projeto 3 Mar  9 18:32 /srv/projeto/contas.txt" },
            { cmd: "sudo getfacl -c /srv/projeto/contas.txt" },
            {
              out: "getfacl: Removing leading '/' from absolute path names\nuser::rw-\nuser:auditor:r--\ngroup::rw-\nmask::rw-\nother::---",
            },
          ],
        },
        {
          k: "texto",
          text: "O `+` no fim do modo é o único aviso que o `ls` dá: existe mais coisa ali, e quem conta é o `getfacl`. As linhas sem nome no meio, `user::` e `group::`, são as permissões que você já conhecia. A frase em inglês só avisa que ele tirou a barra inicial do nome, e pode ser ignorada.",
        },
        {
          k: "texto",
          text: "Só que o auditor ainda não lê. A pasta `/srv/projeto` está em `770`, e ele não atravessa. A ACL segue a regra de sempre: precisa de `x` em cada pasta do caminho. `sudo setfacl -m u:auditor:x /srv/projeto` resolve, e só com `x`, sem `r`, ele abre o que conhece pelo nome e não consegue listar o resto.",
        },
        {
          k: "texto",
          text: "A ordem de leitura também é a de sempre, com um degrau novo. Dono primeiro. Se não é o dono, a entrada com o nome da pessoa, e a conversa acaba ali. Só depois vêm os grupos. Então `u:caio:r` também serve para dar menos: o grupo dele grava, e ele só lê.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "A cópia que perde a ACL",
          text: "`cp notas.txt copia.txt` cria um arquivo sem a ACL do original. `cp -p` e `cp -a` levam junto, e o `mv` também. Em backup, confira: o `tar` só guarda ACL com a opção `--acls`. Antes de uma mudança grande, `getfacl -R pasta > acl.txt` guarda tudo em texto, e `setfacl --restore=acl.txt` devolve.",
        },
        {
          k: "texto",
          text: "Antes de usar ACL, pergunte se grupo e SGID não bastam. Eles aparecem em qualquer `ls -l`, e a ACL quase ninguém lembra de olhar. Ela é boa para exceção, com dono e motivo anotados.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "as-letras-do-setfacl",
            kind: "lacunas",
            level: "aquecimento",
            title: "As letras do `setfacl`",
            prompt:
              "Complete os comandos sobre `notas.txt`. Nos três primeiros espaços vai uma opção ou uma entrada, com as permissões mínimas.",
            lang: "bash",
            template:
              "# a bia passa a ler e gravar\nsetfacl {{1}} {{2}} notas.txt\n\n# tudo do grupo projeto passa a ler\nsetfacl -m {{3}} notas.txt\n\n# a entrada da bia sai, e o resto fica\nsetfacl {{4}} u:bia notas.txt\n\n# volta a ser um arquivo sem ACL nenhuma\nsetfacl {{5}} notas.txt",
            blanks: [
              { accept: ["-m", "--modify"] },
              { accept: ["u:bia:rw", "user:bia:rw", "u:bia:rw-", "u:bia:6"] },
              { accept: ["g:projeto:r", "group:projeto:r", "g:projeto:r--", "g:projeto:4"] },
              { accept: ["-x", "--remove"] },
              { accept: ["-b", "--remove-all"] },
            ],
            hints: [
              "`-m` modifica ou acrescenta, `-x` retira uma, e a de limpar tudo é a inicial de base.",
              "A entrada tem três partes separadas por dois-pontos: o tipo, o nome e as permissões.",
            ],
            explain:
              "Na hora de tirar, a entrada vai sem as permissões: `u:bia`, e não `u:bia:rw`. O `-b` também recalcula o grupo do `ls -l`, então confira o modo depois.",
          },
        },
      ],
    },
    {
      id: "amanha-e-o-teto",
      title: "O que nasce amanhã, e o teto",
      covers: ["lx-permissoes-especiais-e-acl--acl-padrao-e-mascara"],
      blocks: [
        {
          k: "texto",
          text: "A ACL do arquivo não passa para o vizinho que nascer amanhã. Para isso existe a ACL padrão, que só pasta tem. Ela não dá acesso à pasta: é um molde para o que for criado dentro. O `d:` na frente da entrada, ou a opção `-d`, escreve no molde.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Agora e depois, em duas linhas",
          code: "sudo setfacl -R -m u:auditor:rX publicado\nsudo find publicado -type d -exec setfacl -m d:u:auditor:rX {} +",
          notes: [
            {
              from: 1,
              text: "O que já existe. O `X` maiúsculo dá `x` só para pasta, como no `chmod`.",
            },
            {
              from: 2,
              text: "O que vier, em cada subpasta que já existe. As novas herdam o molde sozinhas.",
            },
          ],
        },
        {
          k: "texto",
          text: "O molde traz um bônus: numa pasta com ACL padrão, a umask de quem cria deixa de valer. `setfacl -m d:g::rwX /srv/projeto` faz todo arquivo novo nascer com `rw` para o grupo, seja qual for a umask da pessoa. Junto com o SGID, é a pasta de equipe que não depende da configuração de ninguém.",
        },
        {
          k: "texto",
          text: "Falta a linha `mask::`. Ela é um teto para as pessoas nomeadas, os grupos nomeados e o grupo do arquivo. O dono e os outros ficam de fora. E a armadilha: com ACL, o trio do meio do `ls -l` mostra a máscara, e um `chmod g-w` abaixa o teto para todo mundo de uma vez.",
        },
        {
          k: "terminal",
          title: "Escrito `rw`, valendo nada",
          lines: [
            { cmd: "setfacl -m u:bia:rw notas.txt" },
            { cmd: "chmod 600 notas.txt" },
            { cmd: "getfacl -c notas.txt" },
            {
              out: "user::rw-\nuser:bia:rw-      #effective:---\ngroup::r--        #effective:---\nmask::---\nother::---",
            },
          ],
        },
        {
          k: "texto",
          text: "A entrada da bia continua lá, e o `#effective` mostra o que sobrou dela. `setfacl -m m::rw notas.txt` sobe o teto de novo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-bate-no-teto",
            kind: "achar-linha",
            level: "pratica",
            title: "Quem bate no teto?",
            prompt:
              "Este `getfacl` foi colado num chamado sem a coluna `#effective`. Marque todas as entradas que valem menos do que está escrito.",
            lang: "texto",
            code: "# file: srv/projeto/contas.txt\n# owner: ana\n# group: projeto\nuser::rw-\nuser:bia:rw-\nuser:caio:r--\ngroup::rw-\nmask::r--\nother::r--",
            lines: [5, 7],
            hints: [
              "A máscara é `r--`. Quem tem alguma letra que ela não tem?",
              "O teto não atinge o dono, na linha `user::`, nem os outros.",
            ],
            explain:
              "A bia e o grupo `projeto` perdem o `w`. O caio só tinha leitura, e ela cabe no teto. A ana é dona e grava normalmente, o que costuma confundir: para ela funciona, para os colegas não. A causa provável é um `chmod 644` dado por quem não viu o `+`.",
          },
        },
      ],
    },
    {
      id: "nem-o-root",
      title: "O arquivo que nem o `root` apaga",
      covers: ["lx-permissoes-especiais-e-acl--atributos"],
      blocks: [
        {
          k: "texto",
          text: "Às vezes o `sudo rm` responde `Operation not permitted`, com permissões normais e disco gravável. Procure um atributo. Ele fica fora do modo e da ACL, no próprio sistema de arquivos, e o `ls` não mostra:",
        },
        {
          k: "terminal",
          title: "Trancado",
          lines: [
            { cmd: "sudo rm /etc/loja/site.conf" },
            { out: "rm: cannot remove '/etc/loja/site.conf': Operation not permitted" },
            { cmd: "lsattr /etc/loja/site.conf" },
            { out: "----i---------e------- /etc/loja/site.conf" },
            { cmd: "sudo chattr -i /etc/loja/site.conf" },
          ],
        },
        {
          k: "texto",
          text: "O `i`, de imutável, impede gravar, apagar, renomear e até criar um segundo nome. O `a` só aceita acréscimo no fim, útil para um registro que ninguém deve reescrever. `chattr +i` liga e `chattr -i` desliga, e os dois pedem `root`. Então o atributo protege contra acidente e contra script descuidado, e não contra quem já é `root`. Se você achar um `i` que ninguém da equipe pôs, investigue antes de tirar: invasor também usa, para o próprio arquivo não ser apagado. Nem todo sistema de arquivos aceita esses atributos, e pasta de rede costuma recusar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-onde-vem-a-recusa",
            kind: "associar",
            level: "pratica",
            title: "De onde vem a recusa?",
            prompt:
              "Cada situação tem uma causa diferente. Ligue o que você vê ao que está barrando.",
            pairs: [
              {
                left: "Nem com `sudo` dá para apagar, e o modo está normal",
                right: "O atributo `i`, que aparece no `lsattr`",
              },
              {
                left: "O colega lê e grava, mas não consegue renomear o que é seu",
                right: "O `t` da pasta em que o arquivo está",
              },
              {
                left: "O `getfacl` traz `user:bia:rw-`, e ela só lê",
                right: "Uma máscara menor, deixada por um `chmod`",
              },
              {
                left: "O auditor tem `r` no arquivo e nem chega nele",
                right: "Falta `x` numa pasta do caminho",
              },
              {
                left: "Arquivos novos da equipe nascem com o grupo de cada pessoa",
                right: "A pasta está sem o SGID",
              },
            ],
            hints: [
              "Comece pela que vence até o `root`: só uma coisa desta aula faz isso.",
              "Renomear e apagar são assunto da pasta. Ler e gravar são assunto do arquivo.",
            ],
            explain:
              "Na prática, a ordem de leitura é esta: `namei -l` no caminho, `ls -l` com atenção ao `+`, ao `s` e ao `t`, `getfacl` se houver `+`, e `lsattr` quando nem o `root` consegue.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "duas-pastas-e-uma-visita",
    kind: "terminal",
    level: "desafio",
    title: "Duas pastas e uma visita",
    prompt:
      "A bia e o caio são do grupo `projeto`, e os dois têm umask `022`. O auditor e o davi não são. Deixe o servidor assim, sem mudar ninguém de grupo:\n- em `/srv/projeto`, subpastas incluídas, o que um dos dois criar daqui em diante o outro consegue alterar, renomear e apagar;\n- em `/srv/projeto/publicado`, o auditor lê tudo, o que já existe e o que for criado, e não grava nada;\n- o auditor não lista `/srv/projeto` nem lê `interno.txt`;\n- em `/srv/entrega`, um não apaga o que é do outro;\n- o davi continua sem acesso a nada.",
    setup: {
      users: [
        { name: "bia", groups: ["projeto"] },
        { name: "caio", groups: ["projeto"] },
        { name: "auditor" },
        { name: "davi" },
      ],
      dirs: [
        { path: "/srv/projeto", mode: "0770", owner: "root", group: "projeto" },
        { path: "/srv/projeto/publicado", mode: "0770", owner: "root", group: "projeto" },
        { path: "/srv/projeto/publicado/anexos", mode: "0770", owner: "root", group: "projeto" },
        { path: "/srv/entrega", mode: "0770", owner: "root", group: "projeto" },
      ],
      files: {
        "/srv/projeto/interno.txt": {
          content: "margem do contrato\n",
          owner: "bia",
          group: "projeto",
          mode: "0660",
        },
        "/srv/projeto/publicado/edital.txt": {
          content: "edital\n",
          owner: "caio",
          group: "projeto",
          mode: "0660",
        },
        "/srv/projeto/publicado/anexos/mapa.txt": {
          content: "mapa\n",
          owner: "bia",
          group: "projeto",
          mode: "0660",
        },
        "/srv/entrega/da-bia.txt": {
          content: "entrega\n",
          owner: "bia",
          group: "projeto",
          mode: "0640",
        },
      },
    },
    goals: [
      {
        name: "Em `/srv/projeto`, um altera e apaga o que o outro cria",
        check:
          "runuser -u bia -- sh -c 'umask 022; echo a > /srv/projeto/.novo; mkdir /srv/projeto/.sub; echo a > /srv/projeto/.sub/x' && runuser -u caio -- test -w /srv/projeto/.novo && runuser -u caio -- test -w /srv/projeto/.sub/x && runuser -u caio -- test -w /srv/projeto/.sub && runuser -u caio -- rm -r /srv/projeto/.novo /srv/projeto/.sub 2> /dev/null",
        hint: "O grupo certo vem do SGID. O `w` do grupo não vem com a umask `022`, então precisa estar no molde da pasta. E o sticky, aqui, impediria um de apagar o do outro.",
      },
      {
        name: "Nas subpastas que já existiam também",
        check:
          "runuser -u caio -- sh -c 'umask 022; echo a > /srv/projeto/publicado/.novo; echo a > /srv/projeto/publicado/anexos/.novo' && runuser -u bia -- test -w /srv/projeto/publicado/.novo && runuser -u bia -- test -w /srv/projeto/publicado/anexos/.novo && runuser -u bia -- test -w /srv/projeto/publicado/edital.txt && runuser -u bia -- rm /srv/projeto/publicado/.novo /srv/projeto/publicado/anexos/.novo 2> /dev/null",
        hint: "Bit e molde só são herdados por pasta nova. `publicado` e `anexos` precisam receber os dois.",
      },
      {
        name: "O auditor lê o que já está em `publicado`",
        check:
          "runuser -u auditor -- cat /srv/projeto/publicado/edital.txt /srv/projeto/publicado/anexos/mapa.txt > /dev/null && runuser -u auditor -- ls /srv/projeto/publicado > /dev/null",
        hint: "Ele precisa atravessar `/srv/projeto` e ler dentro de `publicado`. São permissões diferentes em cada degrau.",
      },
      {
        name: "O auditor lê o que for criado em `publicado`",
        check:
          "runuser -u bia -- sh -c 'umask 022; echo a > /srv/projeto/publicado/.n2; mkdir /srv/projeto/publicado/.s2; echo a > /srv/projeto/publicado/.s2/x; echo a > /srv/projeto/publicado/anexos/.n3' && runuser -u auditor -- cat /srv/projeto/publicado/.n2 /srv/projeto/publicado/.s2/x /srv/projeto/publicado/anexos/.n3 > /dev/null",
        hint: "A ACL do que existe não passa adiante. Quem passa é a padrão, com `d:`.",
      },
      {
        name: "O auditor não grava e não vê o resto",
        check:
          "id auditor > /dev/null && ! runuser -u auditor -- test -w /srv/projeto/publicado/edital.txt && ! runuser -u auditor -- test -w /srv/projeto/publicado && ! runuser -u auditor -- ls /srv/projeto > /dev/null 2>&1 && ! runuser -u auditor -- cat /srv/projeto/interno.txt > /dev/null 2>&1 && runuser -u bia -- sh -c 'umask 022; echo a > /srv/projeto/.p1; echo a > /srv/projeto/publicado/.p2; echo a > /srv/projeto/publicado/anexos/.p3' && ! runuser -u auditor -- cat /srv/projeto/.p1 > /dev/null 2>&1 && ! runuser -u auditor -- test -w /srv/projeto/publicado/.p2 && ! runuser -u auditor -- test -w /srv/projeto/publicado/anexos/.p3 && ! runuser -u auditor -- test -w /srv/projeto/publicado/anexos && ! runuser -u auditor -- test -w /srv/projeto/publicado/anexos/mapa.txt",
        hint: "Em `/srv/projeto` ele só precisa atravessar: `x`, sem `r`, e nenhum molde com o nome dele. Dentro de `publicado`, `rX` nos arquivos, nas pastas e no molde: `w` em nenhum.",
      },
      {
        name: "Em `/srv/entrega`, um não apaga o do outro",
        check:
          "runuser -u caio -- touch /srv/entrega/do-caio && ! runuser -u caio -- rm -f /srv/entrega/da-bia.txt 2> /dev/null && [ -f /srv/entrega/da-bia.txt ] && ! runuser -u bia -- rm -f /srv/entrega/do-caio 2> /dev/null && [ -f /srv/entrega/do-caio ]",
        hint: "É a letra que fica no fim do modo do `/tmp`. Ela vai na pasta e vale para o que ainda vai chegar. Os dois precisam continuar podendo criar arquivos ali.",
      },
      {
        name: "O davi não entra em lugar nenhum",
        check:
          "id davi > /dev/null && ! runuser -u davi -- cat /srv/projeto/publicado/edital.txt > /dev/null 2>&1 && ! runuser -u davi -- ls /srv/projeto > /dev/null 2>&1 && ! runuser -u davi -- ls /srv/entrega > /dev/null 2>&1 && ! runuser -u davi -- test -x /srv/projeto && ! runuser -u davi -- test -x /srv/entrega",
        hint: "Abrir para os outros, com `o+x` ou `o+r`, dá acesso ao davi junto.",
      },
    ],
    solution: [
      "sudo find /srv/projeto -type d -exec chmod g+s {} +",
      "sudo find /srv/projeto -type d -exec setfacl -m d:g::rwX {} +",
      "sudo setfacl -m u:auditor:x /srv/projeto",
      "sudo setfacl -R -m u:auditor:rX /srv/projeto/publicado",
      "sudo find /srv/projeto/publicado -type d -exec setfacl -m d:u:auditor:rX {} +",
      "sudo chmod +t /srv/entrega",
      "sudo getfacl -R /srv/projeto",
    ],
    hints: [
      "Resolva um item por vez e teste com `sudo -u`: criar como a bia, gravar como o caio, ler como o auditor.",
      "Equipe: `g+s` e `d:g::rwX` em todas as pastas de `/srv/projeto`. O `find -type d -exec` alcança as que já existem.",
      "Auditor: `x` em `/srv/projeto`, `rX` com `-R` em `publicado` e o mesmo com `d:` nas pastas. Entrega: `chmod +t`.",
    ],
    explain:
      "Três ferramentas, cada uma no seu lugar: SGID e molde para a equipe, ACL com nome para a visita, sticky para a pasta de entregas. Repare que o sticky ficou só em `/srv/entrega`. Em `/srv/projeto` ele atrapalharia, porque ali um precisa mexer no arquivo do outro. Anote as duas entradas do auditor em algum lugar: no dia em que a auditoria acabar, alguém tem de tirar.",
  },
  recap: [
    "SGID em pasta faz o que nasce ali herdar o grupo. Só vale para o que vier depois, e pasta antiga precisa receber o bit.",
    "Sticky impede apagar e renomear o que é dos outros. Serve para entrega, e atrapalha quem edita junto.",
    "SUID empresta o poder do dono do programa. Compare inventários com `find -perm /6000` e pergunte o pacote ao `dpkg -S`.",
    "`setfacl -m u:nome:r` abre uma exceção, e cada pasta do caminho ainda precisa de `x`. O `+` no `ls` avisa que ela existe.",
    "ACL padrão, com `d:`, é o molde do que for criado. A máscara é o teto, e um `chmod` no grupo mexe nela.",
    "`Operation not permitted` até para o `root`, com modo normal, é caso de `lsattr`.",
  ],
};
