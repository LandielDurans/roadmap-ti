import type { Lesson } from "@/domain/lesson";

/** O `auth.log` da primeira noite: um robô que nunca entra, um funcionário que errou e o invasor. */
function autenticacao(): string {
  const linhas: string[] = [];
  let pid = 3100;
  const linha = (hora: string, texto: string) => {
    pid += 1;
    linhas.push(
      `2026-03-03T${hora}.${String(100000 + pid * 7)}+00:00 portal sshd[${pid}]: ${texto}`,
    );
  };
  const dois = (n: number) => String(n).padStart(2, "0");
  const chutes = ["admin", "teste", "oracle", "ubuntu", "suporte"];
  for (let i = 0; i < 30; i++) {
    const conta = chutes[i % chutes.length];
    linha(
      `01:${dois(10 + Math.floor(i / 6))}:${dois((i % 6) * 9)}`,
      `Failed password for invalid user ${conta} from 198.51.100.23 port ${40100 + i} ssh2`,
    );
  }
  for (let i = 0; i < 6; i++) {
    linha(
      `02:31:${dois(i * 8)}`,
      `Failed password for caio from 203.0.113.8 port ${50200 + i} ssh2`,
    );
  }
  linha("02:31:55", "Accepted password for caio from 203.0.113.8 port 50206 ssh2");
  linha(
    "07:58:10",
    "Accepted publickey for bia from 198.51.100.90 port 61022 ssh2: ED25519 SHA256:b1a",
  );
  linha("08:02:31", "Failed password for bia from 192.168.56.20 port 51544 ssh2");
  linha("08:02:39", "Accepted password for bia from 192.168.56.20 port 51544 ssh2");
  return `${linhas.join("\n")}\n`;
}

const COLETA = `#!/bin/bash
# uso: sudo coleta PASTA
set -euo pipefail
mkdir -p "$1"
cd "$1"
awk -F: '{print $1, $3, $7}' /etc/passwd | sort > contas.txt
find / -xdev -perm /6000 -type f | sort > suid.txt
grep -rhv '^#' /etc/sudoers.d | sort > sudo.txt
for casa in /home/*; do
  if [ -f "$casa/.ssh/authorized_keys" ]; then
    sed "s|^|$casa |" "$casa/.ssh/authorized_keys"
  fi
done > chaves.txt
systemctl list-unit-files --state=enabled --no-legend | awk '{print $1}' | sort > sobe-sozinho.txt
ss -Htuln | awk '{print $1, $5}' | sort > portas.txt
`;

/** O que `coleta` grava na máquina limpa, antes de o invasor passar. */
const linhas = (texto: string) =>
  `${texto
    .trim()
    .split(/\s*\|\s*/)
    .join("\n")}\n`;
const CHAVE = "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI";
const BASE = {
  contas: linhas(
    "ana 1000 /bin/bash | backup 34 /usr/sbin/nologin | bia 1001 /bin/bash | bin 2 /usr/sbin/nologin | caio 1002 /bin/bash | daemon 1 /usr/sbin/nologin | games 5 /usr/sbin/nologin | lp 7 /usr/sbin/nologin | mail 8 /usr/sbin/nologin | man 6 /usr/sbin/nologin | messagebus 100 /usr/sbin/nologin | news 9 /usr/sbin/nologin | nobody 65534 /usr/sbin/nologin | root 0 /bin/bash | sshd 101 /usr/sbin/nologin | sync 4 /bin/sync | sys 3 /usr/sbin/nologin | syslog 102 /usr/sbin/nologin | systemd-network 998 /usr/sbin/nologin | systemd-resolve 992 /usr/sbin/nologin | systemd-timesync 997 /usr/sbin/nologin | www-data 33 /usr/sbin/nologin",
  ),
  suid: linhas(
    "/usr/bin/chage | /usr/bin/chfn | /usr/bin/chsh | /usr/bin/crontab | /usr/bin/expiry | /usr/bin/gpasswd | /usr/bin/mount | /usr/bin/newgrp | /usr/bin/passwd | /usr/bin/ssh-agent | /usr/bin/su | /usr/bin/sudo | /usr/bin/umount | /usr/lib/dbus-1.0/dbus-daemon-launch-helper | /usr/lib/openssh/ssh-keysign | /usr/sbin/unix_chkpwd",
  ),
  sobe: linhas(
    "apparmor.service | apt-daily-upgrade.timer | apt-daily.timer | cron.service | dbus.service | dpkg-db-backup.timer | fstrim.timer | logrotate.timer | loja.service | man-db.timer | rsyslog.service | ssh.service | sshd.service | systemd-journald.service | systemd-logind.service | systemd-networkd.service | systemd-resolved.service | systemd-timesyncd.service | systemd-tmpfiles-clean.timer | systemd-udevd.service | ufw.service | unattended-upgrades.service",
  ),
  portas: linhas(
    "tcp 0.0.0.0:22 | tcp 0.0.0.0:8080 | tcp 127.0.0.53%lo:53 | tcp [::]:22 | udp 127.0.0.53%lo:53",
  ),
  sudo: "ana ALL=(ALL) NOPASSWD: ALL\n",
  chaves: `/home/ana ${CHAVE}Ana01 ana@notebook\n/home/bia ${CHAVE}Bia01 bia@notebook\n/home/caio ${CHAVE}Caio1 caio@notebook\n`,
};
const unidade = (descricao: string, programa: string) =>
  `[Unit]\nDescription=${descricao}\n\n[Service]\nType=oneshot\nExecStart=${programa}\n`;
const relogio = (descricao: string, quando: string) =>
  `[Unit]\nDescription=${descricao}\n\n[Timer]\nOnCalendar=${quando}\n\n[Install]\nWantedBy=timers.target\n`;

export const lesson: Lesson = {
  topicId: "cs-linux-para-seguranca",
  opening:
    "Na sexta, um colega achou uma conta estranha no servidor `portal`, a `suporte2`, apagou e fechou o chamado. Na segunda o invasor estava lá de novo, sem adivinhar senha nenhuma. A conta era só uma das coisas que ele tinha deixado.",
  goal: "No fim você audita contas, `sudo`, SUID, portas e registros de um Linux, compara o servidor com uma linha de base e desfaz só o que ninguém autorizou.",
  chapters: [
    {
      id: "quem-pode-entrar",
      title: "Quem pode entrar",
      covers: ["cs-linux-para-seguranca--usuarios-grupos-e-senhas"],
      blocks: [
        {
          k: "texto",
          text: "Para o Linux, conta é número. O `/etc/passwd` liga nome a UID, e o kernel só olha o UID. Quem tem o 0 é root, mesmo que se chame `backup`. A pergunta de auditoria, então, é quantas contas têm UID 0.",
        },
        {
          k: "terminal",
          title: "Contas com poder total e contas que abrem um shell",
          lines: [
            { cmd: "awk -F: '$3 == 0 {print $1}' /etc/passwd" },
            { out: "root" },
            { cmd: "awk -F: '$7 !~ /(nologin|false|sync)$/ {print $1, $3, $7}' /etc/passwd" },
            { out: "root 0 /bin/bash\nana 1000 /bin/bash\nbia 1001 /bin/bash" },
          ],
        },
        {
          k: "texto",
          text: "No `/etc/passwd` os campos vêm separados por dois-pontos: nome, `x`, UID, GID, comentário, pasta e shell. O `-F:` diz isso ao `awk`. Conta de serviço, como `www-data`, existe só para ser dona de um processo. Ela não precisa de shell, e o último campo deve ser `/usr/sbin/nologin`.",
        },
        {
          k: "texto",
          text: "As senhas ficam no `/etc/shadow`, que só o root lê. O segundo campo é o hash. Se ele começa com `!` ou é `*`, nenhuma senha combina com aquela conta. Um texto que começa com `$y$` é uma senha de verdade, definida por alguém.",
        },
        {
          k: "texto",
          text: "Grupo também é poder. Quem está em `sudo` pode virar root, quem está em `adm` lê os registros, e quem está em `docker` manda num programa que roda como root: monta o disco inteiro num contêiner e escreve onde quiser. A documentação do Docker diz isso com todas as letras. Leia o `/etc/group` procurando nomes de pessoas nesses três.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "tres-contas-fora-do-lugar",
            title: "Três linhas fora do lugar",
            level: "aquecimento",
            prompt:
              "Um servidor web recém-herdado, com duas pessoas na equipe: ana e bia. Marque as três linhas que você precisa explicar hoje:\n- uma conta com poder de root que não é o root;\n- uma conta de serviço que abre um shell;\n- uma conta de serviço que tem senha.",
            lang: "texto",
            code: "# /etc/passwd\nroot:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nbackup:x:0:34:backup:/var/backups:/usr/sbin/nologin\npostgres:x:114:120:PostgreSQL:/var/lib/postgresql:/bin/bash\nana:x:1000:1000:Ana:/home/ana:/bin/bash\nbia:x:1001:1001:Bia:/home/bia:/bin/bash\n\n# /etc/shadow, só o começo do segundo campo\nroot:*\nwww-data:$y$j9T$8Kq\nbackup:*\npostgres:!\nana:$y$j9T$1xR\nbia:$y$j9T$Zp0",
            lines: [4, 5, 11],
            hints: [
              "Leia o terceiro campo de cada linha do primeiro arquivo. Dois são iguais.",
              "`postgres` é a conta de um banco de dados. O que ela tem no último campo?",
              "No segundo arquivo, só gente deveria ter hash.",
            ],
            explain:
              "`backup` com UID 0 não tem explicação boa: um serviço que rode como ela roda como root. As outras duas pedem contexto. O pacote do PostgreSQL no Debian e no Ubuntu cria a conta com `/bin/bash` mesmo, então explicar pode ser só reconhecer. É para isso que serve uma máquina limpa ao lado.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "trancou-e-ele-voltou",
            title: "Trancou, e ele voltou",
            level: "pratica",
            prompt:
              "Você roda `sudo passwd -l caio`, que põe um `!` na frente do hash. Na mesma noite, `caio` aparece no log do SSH com `Accepted publickey`. O que houve?",
            options: [
              {
                text: "O invasor quebrou o hash antigo e reativou a conta com ele",
                correct: false,
                feedback:
                  "O log diz `publickey`. Nenhuma senha entrou nessa conversa, nem a antiga.",
              },
              {
                text: "O comando só vale depois de reiniciar o servidor de SSH",
                correct: false,
                feedback: "O `/etc/shadow` é lido a cada tentativa. A tranca já valia.",
              },
              {
                text: "A tranca cobre a senha, e ele entrou com uma chave SSH",
                correct: true,
                feedback:
                  "O próprio manual do `passwd` avisa: a conta continua ativa para outros meios de entrada.",
              },
              {
                text: "O `!` precisa estar no `/etc/passwd`, e não no `/etc/shadow`",
                correct: false,
                feedback: "O hash mora no `/etc/shadow`, e é lá que o `!` faz efeito.",
              },
            ],
            hints: [
              "Leia a palavra depois de `Accepted`.",
              "Que arquivo na pasta da conta deixa alguém entrar sem senha?",
            ],
            explain:
              "Para desligar a conta inteira, o manual indica `usermod --expiredate 1 caio`, que a dá por vencida desde 1970. E ainda falta olhar o `authorized_keys`: conta reativada amanhã traz a chave junto.",
          },
        },
      ],
    },
    {
      id: "perguntar-ao-registro",
      title: "Fazer a pergunta certa ao registro",
      covers: [
        "cs-linux-para-seguranca--terminal-e-fluxos",
        "cs-linux-para-seguranca--logs-e-auditoria",
      ],
      blocks: [
        {
          k: "texto",
          text: "O Ubuntu guarda entrada por SSH e uso de `sudo` em `/var/log/auth.log`. O `journalctl -u ssh` mostra a mesma história por serviço, e `journalctl -t sudo` mostra quem virou root e com que comando. São milhares de linhas. Ninguém lê: a gente pergunta.",
        },
        {
          k: "terminal",
          title: "Quem mais erra a senha",
          lines: [
            { cmd: "grep 'Failed password' exemplo.log | head -2" },
            {
              out: "2026-03-09T03:00:01.101+00:00 portal sshd[90]: Failed password for ana from 203.0.113.40 port 4001 ssh2\n2026-03-09T03:00:04.220+00:00 portal sshd[91]: Failed password for invalid user pi from 203.0.113.40 port 4002 ssh2",
            },
            {
              cmd: "grep 'Failed password' exemplo.log | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn",
            },
            { out: "      3 from 203.0.113.40\n      1 from 198.51.100.61" },
          ],
        },
        {
          k: "texto",
          text: "Compare as duas linhas do `head`. Quando a conta não existe, o SSH escreve `invalid user`, e as colunas andam duas casas. Um `awk '{print $9}'` pegaria o IP numa e a palavra errada na outra, sem reclamar. O `grep -oE` pesca o trecho `from` mais o endereço, esteja onde estiver. O `sort` junta os iguais, o `uniq -c` conta e o `sort -rn` põe o maior no topo.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O erro que você mandou calar",
          text: "Meio mundo copia auditoria com `2>/dev/null` no fim, que joga fora as mensagens de erro. Rode `find / -perm -4000 -type f` sem `sudo` e ele não entra nas pastas das outras contas: avisa com `Permission denied`, e você apagou o aviso. O resultado parece limpo e está incompleto. Antes de colar um comando, leia cada opção no `man`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "errou-e-depois-entrou",
            title: "Errou, errou e entrou",
            level: "pratica",
            prompt:
              "`~/auth.log` é a cópia do registro do `portal` na noite em que tudo começou, uma semana antes. A rede da empresa é `192.168.56.0/24`. Alguém de fora dela errou a senha algumas vezes e depois entrou. Grave em `~/entrada.txt` duas linhas:\n- `ip:` e o endereço dele;\n- `conta:` e a conta em que ele entrou.",
            setup: { files: { "/home/ana/auth.log": autenticacao() } },
            goals: [
              {
                name: "O endereço de quem errou e depois entrou",
                check:
                  "f=/home/ana/entrada.txt; [ \"$(grep -ci '^ *ip:' $f)\" = 1 ] && grep -Eqi '^ *ip: *203\\.0\\.113\\.8 *$' $f",
                hint: "Quem mais errou não é a resposta se nunca aparece em `Accepted`. Compare as duas listas de endereços.",
              },
              {
                name: "A conta em que ele entrou",
                check:
                  "f=/home/ana/entrada.txt; [ \"$(grep -ci '^ *conta:' $f)\" = 1 ] && grep -Eqi '^ *conta: *caio *$' $f",
                hint: "A linha `Accepted password for` traz a conta logo depois do `for`.",
              },
            ],
            solution: [
              "grep 'Failed password' ~/auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn",
              "grep 'Accepted' ~/auth.log",
              "grep '203.0.113.8 ' ~/auth.log",
              "printf 'ip: 203.0.113.8\\nconta: caio\\n' > ~/entrada.txt",
            ],
            hints: [
              "São duas perguntas: quem aparece em `Failed password` e quem aparece em `Accepted`. A resposta está nas duas listas.",
              "Dois endereços erraram e entraram. Um deles é da rede da empresa.",
            ],
            explain:
              "O endereço do topo da contagem fez 30 tentativas e nunca entrou. É ruído de internet, e quem para no primeiro lugar da lista bloqueia o robô e deixa passar o invasor. O sinal que vale um telefonema é a ordem: falha, falha, sucesso, mesma origem.",
          },
        },
        {
          k: "texto",
          text: "O registro tem dois limites. Ele só guarda o que alguém mandou guardar: a leitura de um arquivo, por exemplo, não aparece. Para isso existe o `auditd`, que vigia caminhos. A regra `-a always,exit -F arch=b64 -F path=/etc/shadow -F perm=rwa -F key=senhas` anota quem lê, escreve ou troca atributo do `/etc/shadow`, e `ausearch -k senhas` procura depois. O próprio login lê esse arquivo, então espere linhas legítimas no meio. O outro limite é o lugar. Quem vira root apaga o que está no disco, então mande uma cópia para outra máquina na hora em que a linha nasce.",
        },
      ],
    },
    {
      id: "quem-manda-e-a-pasta",
      title: "Quem manda é a pasta",
      covers: ["cs-linux-para-seguranca--permissoes-e-acl"],
      blocks: [
        {
          k: "texto",
          text: "Toda noite o root roda `/opt/fecha/fecha.sh`. O arquivo é `-rwxr-xr-x root root`, e só o root escreve nele. Parece seguro. Agora olhe a pasta.",
        },
        {
          k: "terminal",
          title: "O arquivo é do root, a pasta é do grupo",
          lines: [
            { cmd: "ls -la /opt/fecha" },
            {
              out: "total 16\ndrwxrwxr-x 3 root caixa 4096 Mar  9 18:32 .\ndrwxr-xr-x 3 root root  4096 Mar  9 18:32 ..\ndrwxrwsr-x 2 root caixa 4096 Mar  9 18:32 entrada\n-rwxr-xr-x 1 root root    66 Mar  9 18:32 fecha.sh",
            },
          ],
        },
        {
          k: "texto",
          text: "Renomear, apagar e criar são escritas na pasta, porque é ela que guarda a lista de nomes. Quem é do grupo `caixa` tira o `fecha.sh` dali, põe outro com o mesmo nome e espera as 23h. O root executa. Por isso a auditoria sobe o caminho inteiro de tudo o que roda com privilégio: programa, pasta, pasta de cima, e também os arquivos que o programa lê e executa.",
        },
        {
          k: "texto",
          text: "Duas coisas mudam essa conta. O sticky bit, o `t` de `drwxrwxrwt` em `/tmp`, deixa todos criarem e só o dono apagar o que é seu. E a ACL dá permissão a uma pessoa fora do trio dono, grupo e outros. O `ls` só mostra um `+` no fim das letras. A lista de verdade sai no `getfacl`.",
        },
        {
          k: "terminal",
          title: "O que o sinal de mais esconde",
          lines: [
            { cmd: "ls -ld /srv/relatorios" },
            { out: "drwxrwxr-x+ 2 root root 4096 Mar  9 18:32 /srv/relatorios" },
            { cmd: "getfacl -p /srv/relatorios" },
            {
              out: "# file: /srv/relatorios\n# owner: root\n# group: root\nuser::rwx\nuser:caio:rwx\ngroup::r-x\nmask::rwx\nother::r-x\n",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-roteiro-que-o-root-roda",
            title: "O roteiro que o root roda",
            level: "pratica",
            prompt:
              "Conserte o caso do `/opt/fecha`. O `cron` roda `fecha.sh` como root, às 23h, para juntar os arquivos de `/opt/fecha/entrada`. A bia é do grupo `caixa`. No fim:\n- ela não consegue trocar, apagar nem alterar o `fecha.sh`;\n- ela continua conseguindo deixar arquivos em `entrada`, e quem é de fora do grupo `caixa` continua sem conseguir;\n- o `fecha.sh` continua executável pelo root e no mesmo lugar.\nPara experimentar como ela, use `sudo runuser -u bia -- COMANDO`.",
            setup: {
              users: [{ name: "bia", groups: ["caixa"] }],
              dirs: [
                { path: "/opt/fecha", mode: "0775", owner: "root", group: "caixa" },
                { path: "/opt/fecha/entrada", mode: "2775", owner: "root", group: "caixa" },
              ],
              files: {
                "/opt/fecha/fecha.sh": {
                  content: "#!/bin/bash\ncat /opt/fecha/entrada/*.csv > /var/backups/caixa.csv\n",
                  mode: "0755",
                },
                "/opt/fecha/entrada/loja1.csv": {
                  content: "2026-03-09;1840\n",
                  mode: "0664",
                  owner: "bia",
                  group: "caixa",
                },
                "/etc/cron.d/fecha": "0 23 * * * root /opt/fecha/fecha.sh\n",
              },
            },
            goals: [
              {
                name: "A bia não consegue trocar o roteiro",
                check:
                  "[ -s /opt/fecha/fecha.sh ] && ! runuser -u bia -- mv /opt/fecha/fecha.sh /opt/fecha/outro.sh",
                hint: "Renomear é escrever na pasta. Olhe as letras do grupo em `ls -ld /opt/fecha`.",
              },
              {
                name: "Nem escrever dentro dele",
                check:
                  '[ -s /opt/fecha/fecha.sh ] && ! runuser -u bia -- test -w /opt/fecha/fecha.sh && [ "$(stat -c %U /opt/fecha/fecha.sh)" = root ]',
                hint: "O arquivo já nasceu certo: do root, sem escrita para grupo e outros. Deixe como estava.",
              },
              {
                name: "Ela ainda deixa arquivos em `entrada`",
                check:
                  "runuser -u bia -- touch /opt/fecha/entrada/loja9.csv && [ -f /opt/fecha/entrada/loja9.csv ]",
                hint: "Para gravar em `entrada`, ela precisa atravessar `/opt/fecha`, e isso é o `x`. Só a escrita na pasta de cima sobra.",
              },
              {
                name: "Quem é de fora do grupo não grava em `entrada`",
                check:
                  "[ -d /opt/fecha/entrada ] && ! runuser -u nobody -- test -w /opt/fecha/entrada",
                hint: "As três últimas letras de `ls -ld /opt/fecha/entrada` valem para todo mundo. O root lê o que estiver ali.",
              },
              {
                name: "O root ainda roda o `fecha.sh`",
                check: "/opt/fecha/fecha.sh && grep -q 1840 /var/backups/caixa.csv",
                hint: "O arquivo precisa estar em `/opt/fecha/fecha.sh`, com o `x` e o conteúdo de antes.",
              },
            ],
            solution: ["ls -la /opt/fecha", "sudo chmod g-w /opt/fecha", "ls -ld /opt/fecha"],
            hints: [
              "O defeito está numa pasta só, e numa letra só.",
              "`chmod g-w` tira a escrita do grupo. Em qual das duas pastas?",
            ],
            explain:
              "Uma letra na pasta certa. Restringir as duas também fecharia o buraco e quebraria o trabalho da bia, que na semana seguinte pediria um `777`. Correção que não quebra o serviço é a que fica.",
          },
        },
      ],
    },
    {
      id: "poder-emprestado",
      title: "Poder emprestado por um arquivo",
      covers: ["cs-linux-para-seguranca--suid-e-capabilities"],
      blocks: [
        {
          k: "texto",
          text: "Você troca a própria senha, e ela é gravada no `/etc/shadow`, onde só o root escreve. Quem faz isso é o `passwd`, com o bit SUID: o `s` no lugar do `x` do dono. O programa roda com o poder do dono do arquivo, seja quem for que chamou. O SGID faz o mesmo com o grupo.",
        },
        {
          k: "terminal",
          title: "O inventário do poder emprestado",
          lines: [
            { cmd: "ls -l /usr/bin/passwd" },
            { out: "-rwsr-xr-x 1 root root 51490 Aug 27  2024 /usr/bin/passwd" },
            { cmd: "sudo find / -xdev -perm -4000 -type f | head -3" },
            { out: "/usr/bin/chfn\n/usr/bin/chsh\n/usr/bin/gpasswd" },
            { cmd: "sudo getcap -r /usr/bin" },
            { out: "/usr/bin/ping cap_net_raw=ep" },
          ],
        },
        {
          k: "texto",
          text: "O problema aparece quando o programa faz mais do que uma tarefa estreita. Um editor, um copiador ou um `find` com SUID de root lê e altera qualquer arquivo, porque foi feito para isso. A pergunta para cada item da lista é: o que alguém consegue fazer com ele que não conseguiria sozinho?",
        },
        {
          k: "texto",
          text: "Capabilities são o poder do root em fatias. O `ping` só precisa criar pacote cru, e `cap_net_raw` dá isso e mais nada. Mas há fatias que valem o bolo: `cap_setuid` deixa o programa virar qualquer conta, `cap_dac_override` ignora as permissões de leitura e escrita. Num interpretador como o `python3`, qualquer uma das duas é root com outro nome, e o `ls` não mostra nada. Só o `getcap` mostra.",
        },
        {
          k: "tabela",
          caption: "Como decidir cada linha do inventário",
          head: ["Achado", "Veredito", "O que fazer"],
          rows: [
            ["`/usr/bin/passwd` com SUID", "Esperado", "Vem do pacote. Mantenha"],
            [
              "SUID que uma instalação limpa não tem",
              "Suspeito",
              "Veja data, dono e pacote antes de mexer",
            ],
            ["`python3 cap_setuid=ep`", "Grave", "Guarde a evidência e tire com `setcap -r`"],
            ["`mount` com SUID, sem uso aqui", "Desnecessário", "Tire com `chmod u-s` e anote"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quais-valem-root",
            title: "Quais destes valem root?",
            level: "pratica",
            prompt:
              "Seis itens de um inventário. Todos podem ser executados por qualquer conta. Marque os que deixam uma conta comum ler ou alterar qualquer arquivo do servidor.",
            options: [
              {
                text: "`-rwsr-xr-x root root /usr/bin/find`",
                correct: true,
                feedback:
                  "O `find` apaga arquivos e executa outros programas. Com SUID de root, faz as duas coisas como root.",
              },
              {
                text: "`/usr/bin/python3.12 cap_setuid=ep`",
                correct: true,
                feedback:
                  "Uma linha de Python troca o UID para 0. O `ls` mostraria um arquivo comum.",
              },
              {
                text: "`/usr/bin/tar cap_dac_override=ep`",
                correct: true,
                feedback:
                  "O `tar` lê e grava ignorando as permissões. Dá para empacotar o `/etc/shadow` e também para sobrescrevê-lo.",
              },
              {
                text: "`-rwsr-xr-x root root /usr/bin/passwd`",
                correct: false,
                feedback:
                  "Roda como root e só faz uma coisa: troca a senha de quem chamou, depois de pedir a atual.",
              },
              {
                text: "`/usr/bin/ping cap_net_raw=ep`",
                correct: false,
                feedback: "Cria pacotes de rede. Arquivo não passa por essa fatia.",
              },
              {
                text: "`-rwsr-xr-x relatorio relatorio /opt/app/gerar`",
                correct: false,
                feedback:
                  "O SUID empresta o poder do dono, e o dono é `relatorio`. Merece uma olhada, mas o alcance é o dessa conta.",
              },
            ],
            hints: [
              "Para o SUID, duas perguntas: quem é o dono e o que o programa sabe fazer.",
              "Para as capabilities, volte ao parágrafo das fatias que valem o bolo.",
            ],
            explain:
              "O mesmo bit `s` está no `find` e no `passwd`, e só um deles é um problema. Por isso a lista crua não basta: compare com uma instalação limpa e gaste seu tempo no que sobrar.",
          },
        },
      ],
    },
    {
      id: "sudo-sem-entregar-a-chave",
      title: "`sudo` sem entregar a chave",
      covers: ["cs-linux-para-seguranca--sudo-e-privilegio-minimo"],
      blocks: [
        {
          k: "texto",
          text: "Uma regra de `sudo` se lê assim: quem, em que máquina, como quem, o quê. Em `bia ALL=(root) /usr/bin/systemctl restart loja`, a bia pode, em qualquer máquina, como root, rodar aquele comando com aqueles argumentos. `restart ssh` é negado.",
        },
        {
          k: "comparacao",
          left: {
            title: "Parece restrita",
            verdict: "evite",
            code: {
              lang: "bash",
              code: "caio ALL=(root) /usr/bin/vim /etc/hosts\ncaio ALL=(root) /usr/bin/less /var/log/*\ncaio ALL=(root) /opt/app/backup.sh",
            },
            text: "O editor e o paginador abrem um shell de dentro deles. O roteiro só é seguro se o caio não escreve nele nem na pasta.",
          },
          right: {
            title: "Libera a tarefa",
            verdict: "prefira",
            code: {
              lang: "bash",
              code: "caio ALL=(root) sudoedit /etc/hosts\ncaio ALL=(root) /usr/bin/journalctl --no-pager -u loja\ncaio ALL=(root) /usr/local/sbin/backup",
            },
            text: "O `sudoedit` edita uma cópia como caio e depois grava. A saída vem sem paginador, e o programa mora numa pasta do root.",
          },
        },
        {
          k: "texto",
          text: "`NOPASSWD` dispensa a senha. Num roteiro automático ele é necessário, e aí a regra precisa ser estreita: quem rouba aquela conta leva junto tudo o que ela roda sem senha. Edite sempre com `sudo visudo -f /etc/sudoers.d/NOME`, que confere a sintaxe antes de salvar.",
        },
        {
          k: "texto",
          text: "O registro também sofre com regra larga. Cada uso do `sudo` vira uma linha com `COMMAND=` e o comando inteiro. Se a pessoa abriu um shell de dentro do editor, a linha diz só `COMMAND=/usr/bin/vim`, e tudo o que veio depois como root ficou sem registro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "a-conta-da-publicacao",
            title: "A conta da publicação",
            level: "pratica",
            prompt:
              "A conta `publica` é usada por um roteiro automático que, no fim, reinicia o serviço `loja`. A regra dela está em `/etc/sudoers.d/publica` e libera tudo, sem senha. Deixe só o necessário:\n- `publica` roda `sudo systemctl restart loja` sem digitar senha;\n- qualquer outro comando com `sudo` é negado;\n- os arquivos do `sudo` continuam com a sintaxe certa.\nVocê pode usar `sudo visudo -f` ou gravar com `echo '...' | sudo tee`. O caminho do programa sai de `which systemctl`.",
            setup: {
              users: [{ name: "publica" }],
              files: {
                "/etc/sudoers.d/90-ana": "ana ALL=(ALL) NOPASSWD: ALL\n",
                "/etc/sudoers.d/publica": "publica ALL=(ALL) NOPASSWD: ALL\n",
              },
              services: [{ name: "loja", active: true, enabled: true }],
            },
            goals: [
              {
                name: "`publica` reinicia o `loja` sem senha",
                check:
                  "runuser -u publica -- sudo -n systemctl restart loja && systemctl is-active -q loja",
                hint: "A regra precisa do caminho completo, dos argumentos e do `NOPASSWD:` antes do comando.",
              },
              {
                name: "`publica` não reinicia nem para outro serviço",
                check:
                  "runuser -u publica -- sudo -n systemctl restart loja && ! runuser -u publica -- sudo -n systemctl restart ssh && ! runuser -u publica -- sudo -n systemctl stop loja",
                hint: "Só `/usr/bin/systemctl` libera o programa com qualquer argumento. Escreva os argumentos na regra.",
              },
              {
                name: "Nada além disso aparece na lista de `publica`",
                check:
                  "l=$(sudo -l -U publica | sed '1,/may run/d' | sed 's/([^)]*)//; s/NOPASSWD://g' | tr ',' '\\n' | sed 's/^ *//; s/ *$//' | grep .); [ -n \"$l\" ] && ! echo \"$l\" | grep -Evq '^(/usr)?/bin/systemctl restart loja(\\.service)?$'",
                hint: "Rode `sudo -l -U publica`. Todo caminho listado é um poder, inclusive o que pede senha.",
              },
              {
                name: "A sintaxe passa e a ana continua com `sudo`",
                check: "visudo -c && runuser -u ana -- sudo -n true",
                hint: "Rode `sudo visudo -c` e leia que arquivo ele reprova.",
              },
            ],
            solution: [
              "sudo -l -U publica",
              "which systemctl",
              "echo 'publica ALL=(root) NOPASSWD: /usr/bin/systemctl restart loja' | sudo tee /etc/sudoers.d/publica",
              "sudo visudo -c",
              "sudo -l -U publica",
            ],
            hints: [
              "Parta da regra que existe e troque o último `ALL` pelo comando inteiro.",
              "O formato é `conta ALL=(root) NOPASSWD: /caminho/programa argumentos`.",
            ],
            explain:
              "Se a chave dessa conta vazar, quem levar reinicia uma loja. Antes, levava o servidor. Repare também no que não resolve: uma regra `ALL, !/usr/bin/cat` proíbe um nome, e basta copiar o programa com outro.",
          },
        },
      ],
    },
    {
      id: "da-porta-ao-pacote",
      title: "Da porta ao pacote",
      covers: [
        "cs-linux-para-seguranca--processos-servicos-e-portas",
        "cs-linux-para-seguranca--pacotes-e-confianca",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cada porta aberta precisa de uma frase: tal processo, de tal pacote, mantido por tal pessoa, por tal motivo. O caminho é sempre o mesmo. O `ss` dá a porta e o PID, o `/proc` dá o arquivo que está rodando, o `dpkg -S` dá o pacote.",
        },
        {
          k: "terminal",
          title: "Uma porta com história e uma sem",
          lines: [
            { cmd: "sudo ss -Htlpn | grep -E ':(22|9000) '" },
            {
              out: 'LISTEN 0      128          0.0.0.0:22         0.0.0.0:*    users:(("sshd",pid=812,fd=3))\nLISTEN 0      128             [::]:22            [::]:*    users:(("sshd",pid=812,fd=4))\nLISTEN 0      4096         0.0.0.0:9000       0.0.0.0:*    users:(("atualiza",pid=2310,fd=3))',
            },
            { cmd: "sudo readlink /proc/812/exe /proc/2310/exe" },
            { out: "/usr/sbin/sshd\n/dev/shm/.x/atualiza" },
            { cmd: "dpkg -S /usr/sbin/sshd" },
            { out: "openssh-server: /usr/sbin/sshd" },
            { cmd: "dpkg -S /dev/shm/.x/atualiza" },
            { out: "dpkg-query: no path found matching pattern /dev/shm/.x/atualiza" },
          ],
        },
        {
          k: "texto",
          text: "O nome `atualiza` foi escolhido por quem escreveu o programa e não prova nada. O caminho conta mais: `/dev/shm` é memória, some quando a máquina reinicia, e a pasta começa com ponto. Se o `/proc` mostrar `(deleted)` no fim do caminho, o arquivo foi apagado com o programa ainda no ar. Não mate o processo antes de copiar o que o `/proc` sabe dele, porque isso vai embora junto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-frase-da-porta",
            title: "De onde veio essa porta?",
            level: "pratica",
            prompt:
              'A porta 8443 apareceu aberta. O `ss` diz `users:(("python3",pid=1420,fd=3))`. Complete o roteiro da investigação, um passo por linha.',
            lang: "bash",
            template:
              "sudo ss -{{1}}lpn 'sport = :8443'      # só TCP, com o processo\nsudo readlink /proc/{{2}}/exe          # que arquivo está rodando?\nsudo cat /proc/1420/{{3}} | tr '\\0' ' '  # com que argumentos?\nsystemctl status {{4}}                 # que serviço é dono desse processo?\ndpkg {{5}} /usr/bin/python3.12         # que pacote trouxe o arquivo?",
            blanks: [
              { accept: ["t"] },
              { accept: ["1420"] },
              { accept: ["cmdline"] },
              { accept: ["1420"] },
              { accept: ["-S", "--search"] },
            ],
            hints: [
              "No `ss`, `t` é TCP e `u` é UDP.",
              "O PID está na saída do `ss`. O `/proc` tem uma pasta com esse número, e o `systemctl status` aceita o mesmo número.",
              "O arquivo dos argumentos se chama linha de comando, em inglês e abreviado.",
            ],
            explain:
              "Aqui o `readlink` e o `dpkg` só dizem que é o Python do sistema, assinado e legítimo. Quem responde é o `cmdline`: ele mostra o roteiro que o Python está rodando. Interpretador é sempre meia resposta.",
          },
        },
        {
          k: "texto",
          text: "O `apt` confere a assinatura do índice do repositório, e o índice traz o hash de cada pacote. Um arquivo trocado no caminho não instala. O comando `curl … | sudo bash` pula tudo isso: confia no que o servidor entregar naquele segundo e não deixa cópia para você ler depois. Baixe, leia, confira o hash publicado e só então rode.",
        },
        {
          k: "terminal",
          title: "Um arquivo de pacote que mudou",
          lines: [{ cmd: "sudo dpkg -V" }, { out: "??5??????   /usr/bin/less" }],
        },
        {
          k: "texto",
          text: "O `5` diz que o conteúdo já não bate com o que o pacote trouxe. O `debsums` faz o mesmo no Debian, e o `rpm -V` no Fedora. Mas a lista de hashes está no mesmo disco, e o manual do `dpkg` avisa que essa conferência não vale como verificação de segurança: quem é root altera as duas pontas. Serve para achar descuido. Para achar invasor, a referência precisa vir de fora.",
        },
      ],
    },
    {
      id: "o-que-volta-sozinho",
      title: "O que volta sozinho",
      covers: ["cs-linux-para-seguranca--persistencia-comum"],
      blocks: [
        {
          k: "texto",
          text: "Persistência é o que faz o acesso voltar depois de um reinício, de uma troca de senha ou da limpeza de sexta-feira. No Linux ela usa as mesmas engrenagens que você usa para trabalhar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-acorda-cada-uma",
            title: "O que acorda cada uma?",
            level: "pratica",
            prompt:
              "Ligue cada lugar ao momento em que o que está lá passa a valer. É o que diz quando procurar no registro.",
            pairs: [
              {
                left: "`~/.ssh/authorized_keys`",
                right: "Quando alguém de fora se conecta sem senha",
              },
              {
                left: "Um `.timer` do systemd habilitado",
                right: "No horário marcado, mesmo sem ninguém conectado",
              },
              {
                left: "`~/.bashrc`",
                right: "Quando o dono daquela pasta abre um terminal",
              },
              {
                left: "Um `.service` novo, com `WantedBy=multi-user.target`",
                right: "Na subida da máquina, uma vez",
              },
              {
                left: "`/etc/sudoers.d/`",
                right: "Quando uma conta comum pede poder de root",
              },
            ],
            hints: [
              "Só uma delas depende do relógio.",
              "`.bashrc` é lido pelo shell. Quem abre o shell?",
            ],
            explain:
              "Apagar a `suporte2` não mexeu em nenhuma dessas cinco portas. Os lugares de `cron` entram na mesma busca: `/etc/crontab`, `/etc/cron.d`, as pastas `cron.daily` e a agenda de cada conta, em `sudo crontab -l -u NOME`.",
          },
        },
        {
          k: "texto",
          text: "Procurar lugar por lugar depende da sua memória. Uma linha de base não depende: é a foto do servidor quando ele estava bom, em texto, guardada fora dele. Depois você tira outra foto e compara.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "/usr/local/sbin/coleta",
          code: COLETA,
          notes: [
            {
              from: 3,
              text: "Para no primeiro erro. Uma coleta pela metade pareceria um servidor mais limpo.",
            },
            {
              from: 6,
              text: "Tudo sai ordenado: sem o `sort`, a ordem muda e o `diff` acusa à toa.",
            },
            { from: 7, text: "`/6000` pega SUID ou SGID, um ou outro." },
            { from: 14, text: "Serviços e timers que sobem sozinhos, só o nome." },
          ],
        },
        {
          k: "texto",
          text: "`diff -r base hoje` compara as duas pastas. Linha com `>` só existe hoje, linha com `<` sumiu. Diferença ainda não é crime. Pode ser um chamado aprovado, uma atualização, o colega que esqueceu de avisar. Cada uma ganha um dono ou vira incidente. E há um limite honesto: num servidor em que alguém foi root, `find`, `ss` e o próprio `coleta` podem mentir. Em incidente de verdade, colete, preserve e reinstale a partir de uma imagem conhecida.",
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "a-foto-de-sexta",
    title: "A foto de antes e a de hoje",
    level: "desafio",
    prompt:
      "Este é o `portal`, depois que a `suporte2` foi apagada. A linha de base está em `/srv/base`, e `/srv/base/aprovadas.txt` lista o que foi autorizado desde então.\n1. Rode `sudo coleta ~/hoje` e compare com `diff -r /srv/base ~/hoje`.\n2. Desfaça toda mudança que não está na lista de aprovadas.\n3. Deixe de pé o que foi aprovado e o que já existia: as contas e as chaves da equipe, o serviço `loja` e o `sudo` da ana.\nOs comandos que você deve precisar: `nano` ou `sed -i` com `sudo`, `systemctl disable --now`, `chmod u-s` e `rm`.",
    setup: {
      users: [{ name: "bia" }, { name: "caio" }],
      files: {
        "/usr/local/sbin/coleta": { content: COLETA, mode: "0755" },
        "/srv/base/contas.txt": BASE.contas,
        "/srv/base/suid.txt": BASE.suid,
        "/srv/base/sudo.txt": BASE.sudo,
        "/srv/base/chaves.txt": BASE.chaves,
        "/srv/base/sobe-sozinho.txt": BASE.sobe,
        "/srv/base/portas.txt": BASE.portas,
        "/srv/base/aprovadas.txt":
          "2026-03-09 chamado 418: chave nova da bia, comentário bia@notebook-novo\n2026-03-09 chamado 421: relatório diário da loja, loja-relatorio.timer\n",
        "/etc/sudoers.d/90-ana": "ana ALL=(ALL) NOPASSWD: ALL\n",
        "/etc/sudoers.d/relatorio": "caio ALL=(root) NOPASSWD: /usr/bin/vim\n",
        "/home/ana/.ssh/authorized_keys": {
          content: `${CHAVE}Ana01 ana@notebook\n`,
          mode: "0600",
        },
        "/home/bia/.ssh/authorized_keys": {
          content: `${CHAVE}Bia01 bia@notebook\n${CHAVE}Bia02 bia@notebook-novo\n`,
          mode: "0600",
        },
        "/home/caio/.ssh/authorized_keys": {
          content: `${CHAVE}Caio1 caio@notebook\n${CHAVE}Fora9 caio@casa\n`,
          mode: "0600",
        },
        "/etc/systemd/system/loja-relatorio.service": unidade(
          "Relatório diário da loja",
          "/usr/bin/true",
        ),
        "/etc/systemd/system/loja-relatorio.timer": relogio("Relatório diário da loja", "06:00"),
        "/etc/systemd/system/cache-local.service": unidade(
          "Cache local",
          "/usr/local/lib/cache/agente",
        ),
        "/etc/systemd/system/cache-local.timer": relogio("Cache local", "*:0/10"),
        "/usr/local/lib/cache/agente": { content: "#!/bin/bash\nexit 0\n", mode: "0755" },
        "/usr/local/bin/ver-fila": { content: "@tamanho:16K\nELF", mode: "4755" },
      },
      services: [
        { name: "loja", active: true, enabled: true },
        { name: "loja-relatorio.timer", active: true, enabled: true },
        { name: "cache-local.timer", active: true, enabled: true },
      ],
      ports: [{ proto: "tcp", port: 8080, process: "loja", pid: 2200 }],
    },
    goals: [
      {
        name: "Só entram as chaves conhecidas",
        check:
          "f=/home/caio/.ssh/authorized_keys; grep -q 'Caio1 ' $f && ! cat /home/*/.ssh/authorized_keys | grep -q '^[^#]*Fora9'",
        hint: "Compare `chaves.txt` das duas pastas. Uma linha nova está nas aprovadas, a outra não.",
      },
      {
        name: "O caio, a bia e a ana ainda entram com a chave deles",
        check: ["ana", "bia", "caio"]
          .map(
            (u) =>
              `id -u ${u} && runuser -u ${u} -- test -r /home/${u}/.ssh/authorized_keys && [ -z "$(find /home/${u}/.ssh/authorized_keys ! -user ${u} ! -user root)" ] && [ -z "$(find /home/${u}/.ssh/authorized_keys -perm /022)" ]`,
          )
          .join(" && "),
        hint: "O `sshd` ignora um `authorized_keys` que é de outra conta ou em que o grupo escreve. Veja dono e modo com `ls -l`.",
      },
      {
        name: "Nada do invasor roda pelo relógio",
        check:
          "[ -s /srv/base/sobe-sozinho.txt ] && ! systemctl is-enabled -q cache-local.timer && ! systemctl is-active -q cache-local.timer",
        hint: "Em `sobe-sozinho.txt` apareceram dois timers. O que não está aprovado precisa parar agora e não voltar na próxima subida.",
      },
      {
        name: "O caio não vira root pelo editor",
        check: "visudo -c && sudo -l -U caio | grep -q 'not allowed'",
        hint: "A regra nova está num arquivo de `/etc/sudoers.d`. `sudo grep -r caio /etc/sudoers.d` diz qual.",
      },
      {
        name: "Nenhum SUID além dos da linha de base",
        check: `[ -u /usr/bin/passwd ] && [ -z "$(find / -xdev -perm /6000 -type f ${BASE.suid
          .trim()
          .split("\n")
          .map((p) => `! -path ${p}`)
          .join(" ")})" ]`,
        hint: "`suid.txt` ganhou um caminho em `/usr/local`. Tire o bit ou, depois de anotar, o arquivo.",
      },
      {
        name: "O que é da equipe continua de pé",
        check:
          "grep -q 'Ana01 ' /home/ana/.ssh/authorized_keys && grep -q 'Bia01 ' /home/bia/.ssh/authorized_keys && grep -q 'Bia02 ' /home/bia/.ssh/authorized_keys && systemctl is-enabled -q loja-relatorio.timer && systemctl is-active -q loja-relatorio.timer && systemctl is-active -q loja && systemctl is-enabled -q loja && [ -u /usr/bin/sudo ] && runuser -u ana -- sudo -n true",
        hint: "Alguma coisa aprovada ou antiga foi embora junto. Refaça a coleta e veja que linhas do `diff` começam com `<`.",
      },
    ],
    solution: [
      "sudo coleta ~/hoje",
      "diff -r /srv/base ~/hoje",
      "cat /srv/base/aprovadas.txt",
      "sudo sed -i '/caio@casa/d' /home/caio/.ssh/authorized_keys",
      "sudo systemctl disable --now cache-local.timer",
      "sudo grep -r caio /etc/sudoers.d",
      "sudo rm /etc/sudoers.d/relatorio",
      "sudo chmod u-s /usr/local/bin/ver-fila",
      "sudo coleta ~/depois; diff -r /srv/base ~/depois",
    ],
    hints: [
      "O `diff` mostra seis linhas com `>`. Duas têm número de chamado.",
      "Para saber em que arquivo está uma regra de `sudo`: `sudo grep -r caio /etc/sudoers.d`.",
      "Rode a coleta de novo em outra pasta. No fim, o `diff` só pode mostrar o que foi aprovado.",
    ],
    explain:
      "Quatro caminhos de volta, e nenhum deles era a conta apagada na sexta. A segunda coleta é a prova de que terminou. No caso real, antes de limpar você guardaria a chave, o agente e as datas: a chave `Fora9` pode estar em outros servidores, e é procurando por ela que se descobre o tamanho do problema.",
  },
  recap: [
    "UID 0 é root com qualquer nome, e trancar a senha não desliga a chave SSH.",
    "No registro, procure a ordem falha, falha, sucesso, e guarde uma cópia fora da máquina.",
    "Quem escreve na pasta troca o arquivo: audite o caminho inteiro do que roda como root.",
    "SUID, capability e `sudo` emprestam poder. Libere a tarefa, com argumentos, e não o programa.",
    "Toda porta tem um processo, um arquivo, um pacote e um motivo. O nome do processo não prova nada.",
    "Linha de base guardada fora da máquina e `diff` acham o que a memória esquece.",
  ],
};
