# Terminal Linux: manual de quem escreve aula

O terminal simula um servidor Ubuntu inteiro dentro do navegador: arquivos com dono e permissão, contas, processos, serviços, rede, discos e pacotes. A pessoa digita o que digitaria num servidor, e os objetivos conferem o estado final da máquina, nunca o comando usado. Código em `src/engines/shell/`; tela em `src/components/practice/TerminalLab.tsx`; formato do exercício em `src/domain/lesson.ts`.

- [O que ele garante](#o-que-ele-garante)
- [As três respostas possíveis](#as-três-respostas-possíveis)
- [A tela](#a-tela)
- [A máquina](#a-máquina)
- [Contas, senhas e sudo](#contas-senhas-e-sudo)
- [`ShellSetup`, campo a campo](#shellsetup-campo-a-campo)
- [Objetivos](#objetivos)
- [Solução](#solução)
- [Comandos por área](#comandos-por-área)
- [O shell](#o-shell)
- [O que não é simulado](#o-que-não-é-simulado)
- [Armadilhas](#armadilhas)
- [Três exercícios prontos](#três-exercícios-prontos)
- [Blocos `terminal` e exercícios `prever`](#blocos-terminal-e-exercícios-prever)
- [Como conferir](#como-conferir)
- [Onde ele difere do Ubuntu de verdade](#onde-ele-difere-do-ubuntu-de-verdade)
- [Apêndice: opções aceitas por comando](#apêndice-opções-aceitas-por-comando)

## O que ele garante

- **Resposta igual à do Linux.** O `bash` e os utilitários GNU desta máquina são o juiz: 561 linhas (2.371 comandos) dão a mesma saída, a mesma mensagem de erro e o mesmo código de saída nos dois. O que não dá para comparar aqui (o que exige root, `systemctl`, `apt`, `ufw`, `sudo`) segue o formato do Ubuntu 24.04.
- **Comando certo nunca é "errado".** O que existe no Linux e não foi simulado responde que não foi simulado, com uma sugestão, e isso não conta contra a pessoa.
- **Conferir não muda nada.** Cada objetivo roda numa cópia da máquina.
- **Sempre o mesmo resultado.** Relógio, PIDs, UUIDs e "aleatórios" partem do mesmo ponto toda vez.
- **Nada trava a página.** Laço infinito, `yes` ou `cat /dev/zero` param sozinhos, com aviso.

## As três respostas possíveis

```console
ana@lab:~$ cat /etc/shadow
cat: /etc/shadow: Permission denied
ana@lab:~$ gerp ana /etc/passwd
-bash: gerp: command not found
ana@lab:~$ tcpdump -i eth0
Command 'tcpdump' not found, but can be installed with:
sudo apt install tcpdump
ana@lab:~$ vim /etc/hosts
[simulador] `vim` existe no Linux, mas não roda aqui. Editor de texto modal, no terminal. Aqui, edite com `nano arquivo`.
```

1. **A resposta do Linux,** certa ou errada, com o código de saída em `$?`.
2. **Comando que não existe:** a mesma mensagem do `bash`. Se o programa existe num pacote que não está instalado, vem o aviso do Ubuntu com o `apt install`.
3. **Linha com `[simulador]`:** o comando ou a opção existe no Linux e não aqui. Se a solução ou o caminho natural do seu exercício cair nisso, mude o exercício.

## A tela

- Os objetivos ficam acima do terminal e são conferidos a cada linha digitada. O que foi cumprido se marca sozinho, e desmarca se a pessoa desfizer.
- As teclas são as de um terminal: setas para o histórico, Tab, Ctrl+C, Ctrl+Z, Ctrl+D, Ctrl+L, Ctrl+R. No celular, uma barra traz as teclas que faltam no teclado.
- Dá para colar várias linhas de uma vez.
- `nano`, `less`, `man` e `top` abrem em tela cheia dentro do terminal.
- A sessão fica guardada no navegador. Quando a pessoa volta, a máquina liga de novo e refaz os comandos dela.
- A tela mostra o `prompt`, as dicas e a explicação do exercício em volta do terminal: não repita nada disso em arquivos da máquina.

## A máquina

| | |
|---|---|
| Sistema | Ubuntu 24.04.1 LTS, kernel 6.8.0-45-generic, `bash` 5.2.21, systemd 255 |
| Nome e conta | `lab`, com a conta `ana` (uid 1000, grupos `ana`, `adm` e `sudo`) em `/home/ana` |
| Relógio | terça-feira, 10 de março de 2026, 14:32 UTC. Ligada desde sábado, dia 7, às 09:14 |
| Hardware | 2 CPUs, 1,9 GiB de memória, sem swap |
| Discos | `/dev/sda` de 40 GB (`sda2` é o `/`, ext4), `/dev/sdb` de 10 GB e `/dev/sdc` de 5 GB vazios, prontos para partição, LVM ou `mkfs` |
| Rede | `eth0` com 192.168.56.10/24, saída por 192.168.56.1, DNS local em 127.0.0.53 |
| Serviços no ar | `cron`, `dbus`, `rsyslog`, `ssh`, `unattended-upgrades` e os `systemd-*` (journald, logind, networkd, resolved, timesyncd, udevd) |
| Terminal | 80 colunas por 24 linhas até a tela medir o espaço |

```console
ana@lab:~$ id; date; uptime
uid=1000(ana) gid=1000(ana) groups=1000(ana),4(adm),27(sudo)
Tue Mar 10 14:32:06 UTC 2026
 14:32:06 up 3 days,  5:17,  1 user,  load average: 0.04, 0.05, 0.01
ana@lab:~$ sudo ss -tulnp
Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0      127.0.0.53%lo:53         0.0.0.0:*    users:(("systemd-resolve",pid=623,fd=13))
tcp   LISTEN 0      4096   127.0.0.53%lo:53         0.0.0.0:*    users:(("systemd-resolve",pid=623,fd=3))
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*    users:(("sshd",pid=812,fd=3))
tcp   LISTEN 0      128             [::]:22            [::]:*    users:(("sshd",pid=812,fd=4))
ana@lab:~$ lsblk
NAME   MAJ:MIN RM SIZE RO TYPE MOUNTPOINTS
sda      8:0    0  40G  0 disk 
├─sda1   8:1    0   1M  0 part 
└─sda2   8:2    0  40G  0 part /
sdb      8:16   0  10G  0 disk 
sdc      8:32   0   5G  0 disk
ana@lab:~$ ls -la ~ /var/log
/home/ana:
total 20
drwxr-x--- 2 ana  ana  4096 Mar  9 18:32 .
drwxr-xr-x 3 root root 4096 Mar  9 18:32 ..
-rw-r--r-- 1 ana  ana    62 Feb  8 14:32 .bash_logout
-rw-r--r-- 1 ana  ana   625 Feb  8 14:32 .bashrc
-rw-r--r-- 1 ana  ana   469 Feb  8 14:32 .profile

/var/log:
total 28
drwxr-xr-x  5 root   root            4096 Mar  7 09:14 .
drwxr-xr-x 11 root   root            4096 Feb  3 11:04 ..
drwxr-xr-x  2 root   root            4096 Feb  3 11:04 apt
-rw-r-----  1 syslog adm             2238 Mar 10 14:32 auth.log
drwxr-sr-x  2 root   systemd-journal 4096 Feb  3 11:04 journal
-rw-r-----  1 syslog adm             3757 Mar 10 14:17 syslog
drwxr-x---  2 root   adm             4096 Feb  3 11:04 unattended-upgrades
```

**O relógio só anda com comando.** Cada linha digitada toma um ou dois segundos. Para o tempo passar, a pessoa usa `sleep 60`, `watch` ou `tail -f`, e nada disso faz ela esperar de verdade. Timers, `cron`, `Restart=` e certificados seguem esse relógio.

**A sessão é uma conexão SSH.** O shell é de login: lê `/etc/profile` e `~/.profile`, `$0` é `-bash` e as mensagens saem como `-bash: …`. Um `bash` digitado, ou um script, responde `bash: …`. Script não lê perfil nenhum, a não ser com `bash -l script` ou `#!/bin/bash -l`. `exit` encerra a sessão, e o próximo comando entra de novo.

**Nomes e endereços que respondem:**

| O quê | Quem |
|---|---|
| DNS e web | `example.com`, `www.example.com`, `mail.example.com`, `example.org`, `www.example.org`, `example.net`, `archive.ubuntu.com`, `security.ubuntu.com`, `dns.google`, `one.one.one.one` |
| `ping` por endereço | 192.168.56.1, 8.8.8.8, 8.8.4.4, 1.1.1.1, 1.0.0.1 |
| Domínio que não existe | `.test`, `.local`, `.lan`, `.internal`, `.invalid` e `.example` dão `NXDOMAIN` |
| Qualquer outro nome público | `[simulador]`: não responda por um site real |

Para dar nome a algo do exercício, ponha uma linha em `/etc/hosts`. Só a própria máquina aceita SSH.

## Contas, senhas e sudo

- **A senha de toda conta comum é `lab`.** As contas de sistema não têm senha.
- **O root não tem senha,** como na instalação padrão do Ubuntu: `su -` sempre falha. Use `sudo -i` ou `sudo su -`.
- **`ana` usa `sudo` sem senha,** por `/etc/sudoers.d/90-cloud-init-users`, igual às imagens de nuvem.
- **Se o exercício trouxer qualquer arquivo `/etc/sudoers*`,** essa regra não entra: `ana` continua no grupo `sudo`, e o `sudo` passa a pedir a senha `lab`.
- **Para entrar com outra conta,** use `user: "bia"`. Se ela não está em `users`, nasce com os grupos `adm` e `sudo`; com `users: [{ name: "bia" }]`, nasce sem eles. Nos dois casos `ana` não existe, a não ser que você a declare em `users`. Com `user: "root"` ela existe.

**O `sudo` imitado é o clássico, versão 1.9.15p5 do Ubuntu 24.04,** e não o `sudo-rs` das versões mais novas nem o `doas`. Mensagens, `sudo -l`, `visudo` e a leitura do `sudoers` seguem esse: `Defaults`, `User_Alias`, `Runas_Alias`, `Host_Alias`, `Cmnd_Alias`, grupos com `%`, `NOPASSWD`, `NOEXEC`, `SETENV`, `!comando`, curingas, `@includedir` e `secure_path`. Vale a última regra que combina. Linha com erro de sintaxe é ignorada, com aviso a cada `sudo`; `/etc/sudoers` que qualquer um pode escrever derruba o `sudo` inteiro.

```console
ana@lab:~$ sudo -l
Matching Defaults entries for ana on lab:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\:/usr/local/bin\:/usr/sbin\:/usr/bin\:/sbin\:/bin\:/snap/bin, use_pty

User ana may run the following commands on lab:
    (ALL : ALL) ALL
    (ALL) NOPASSWD: ALL
ana@lab:~$ sudo adduser --disabled-password --gecos "" bia
info: Adding user `bia' ...
info: Selecting UID/GID from range 1000 to 59999 ...
info: Adding new group `bia' (1001) ...
info: Adding new user `bia' (1001) with group `bia (1001)' ...
info: Creating home directory `/home/bia' ...
info: Copying files from `/etc/skel' ...
info: Adding new user `bia' to supplemental / extra groups `users' ...
info: Adding user `bia' to group `users' ...
ana@lab:~$ echo 'bia ALL=(root) /usr/bin/systemctl restart ssh' | sudo tee /etc/sudoers.d/bia
bia ALL=(root) /usr/bin/systemctl restart ssh
ana@lab:~$ sudo visudo -c
/etc/sudoers: parsed OK
/etc/sudoers.d/90-cloud-init-users: parsed OK
/etc/sudoers.d/README: parsed OK
/etc/sudoers.d/bia: bad permissions, should be mode 0440
ana@lab:~$ sudo -l -U bia
Matching Defaults entries for bia on lab:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\:/usr/local/bin\:/usr/sbin\:/usr/bin\:/sbin\:/bin\:/snap/bin, use_pty

User bia may run the following commands on lab:
    (root) /usr/bin/systemctl restart ssh
ana@lab:~$ sudo -l -U bia /usr/bin/systemctl restart ssh
/usr/bin/systemctl restart ssh
ana@lab:~$ sudo -l -U bia /usr/bin/systemctl stop ssh; echo $?
1
```

- **`sudo -l -U CONTA COMANDO` responde sobre a conta pedida,** e serve de objetivo: escreve o comando e sai com 0, ou não escreve nada e sai com 1. Só o root, ou quem pode tudo, pergunta por outra conta.
- **`sudo ./script.sh` roda o arquivo da pasta atual.** Uma regra do `sudoers` traz sempre o caminho inteiro.
- **`sudoedit` e `sudo -e` são o mesmo programa.** O editor roda com a conta de quem chamou, e o arquivo guarda o dono e o modo. Os dois abrem o editor de `SUDO_EDITOR`, `VISUAL` ou `EDITOR`, nessa ordem. `crontab -e`, `visudo` e `systemctl edit` também seguem essas variáveis, e um script da aula serve de editor.
- **Conta vencida não entra.** Depois de `usermod -e 1 caio` ou `chage -E 0 caio`, o `ssh` recusa até a chave certa, e o `su` recusa até vindo do root. A conta que vence hoje já está vencida, em UTC. Trancar só a senha (`passwd -l`, `usermod -L`) não fecha a entrada por chave. O `runuser` não confere o vencimento, como no real.

## `ShellSetup`, campo a campo

Tudo é opcional: `setup: {}` é a máquina acima. Um setup inválido (caminho relativo, dono que não existe, data errada, uid ou PID repetido) lança erro com a explicação, e o teste da aula mostra.

| Campo | O que faz | Bom saber |
|---|---|---|
| `user` | conta que entra na máquina | padrão `ana`. Com `"root"`, o prompt vira `#` |
| `cwd` | pasta onde o shell começa | padrão: a pasta da conta. Se a pasta não existe, também: crie em `dirs` ou `files` |
| `files` | caminho absoluto e conteúdo, ou `{ content, mode, owner, group, mtime }` | cria as pastas do caminho com 755 |
| `dirs` | pastas com `mode`, `owner` e `group` | use para pasta vazia ou com permissão própria |
| `users` | contas a mais: `name`, `uid`, `groups`, `shell` | os grupos que faltam são criados |
| `processes` | programas já rodando: `pid`, `user`, `command`, `cpu`, `mem` | `cpu` e `mem` em %. O uso de CPU soma no `load average` |
| `services` | serviços: `name`, `active`, `enabled`, `log` | veja abaixo |
| `ports` | portas abertas: `proto`, `port`, `address`, `process`, `pid` | padrão de `address`: `0.0.0.0`. Sem `pid`, a porta é do processo ou do serviço com o nome de `process`; se não há nenhum, nasce um |

**Dono e permissão padrão.** Dentro de `/home/NOME`, o dono é a conta; fora, `root`. Arquivos nascem 0644; em `/etc/sudoers*`, 0440; em `/etc/shadow`, 0640; em `/var/spool/cron/crontabs/`, 0600 e do dono da agenda. Script precisa de `mode: "0755"` para rodar com `./`.

**Datas.** Sem `mtime`, o arquivo é de ontem, 18:32. Aceita `"2026-02-01 10:00"` e `"3 days ago"`. Serve para `find -mtime`, `ls -t`, cópias de segurança e `logrotate`.

**Arquivo grande sem peso no exercício.** O conteúdo `"@tamanho:250M"` cria um arquivo que ocupa 250 MB para `ls`, `du`, `df` e `find -size` (`K`, `M` ou `G`). Depois de uma quebra de linha vai o texto que `cat` e `grep` leem.

**Registros.** Um `/var/log/…` do exercício fica exatamente como você escreveu: os serviços não acrescentam linhas nele. A data das linhas de `auth.log` e `syslog` no Ubuntu 24.04 é `2026-03-10T14:32:00.123456+00:00`. O formato curto, `Mar 10 14:32:00`, é o do `journalctl` e o dos sistemas mais antigos.

**Contas.** Sem `uid`, as contas recebem os números livres a partir de 1000 (1001 quando `ana` existe). Com `uid` menor que 1000, vira conta de sistema: shell `nologin`, sem senha e com a pasta `/var/lib/NOME`, que não é criada. Livres para isso: 989, 990 e 991.

**Processos.** O `command` não roda: o processo existe, aparece no `ps`, no `top` e no `lsof`, e morre com `kill`. Use PIDs a partir de 2000.

**Serviços.** São três jeitos:

1. **O serviço de um pacote conhecido** (`nginx`, `apache2`, `postgresql`, `mysql`, `redis-server`, `docker`, `fail2ban`, `auditd`): o pacote já vem instalado, com os arquivos dele.
2. **Um nome seu, sem mais nada:** a máquina cria a unidade e um programa que fica de pé. Basta para `start`, `stop`, `enable` e `status`.
3. **Um serviço que falha de verdade:** escreva a unidade em `files` (`/etc/systemd/system/NOME.service`) e o script dela. O systemd executa o script com a conta de `User=`, e o erro que aparece no `journalctl` é o que ele realmente deu. É o melhor jeito de criar um defeito: veja `estoque-nao-sobe`. O script pode ser de shell ou de Python. O de Python não é executado: se a conta consegue ler o arquivo, o serviço fica de pé; se não, falha com o erro real do `python3`.

`log` são linhas a mais no journal do serviço; as que têm `error`, `erro`, `fail` ou `falha` entram com prioridade de erro. `active: false` com `enabled: true` e um `log` deixa o serviço em `failed`.

Se um processo de `processes` tem o nome do serviço, ele vira o processo principal. As portas em que `process` é o nome do serviço abrem e fecham com ele.

**Portas.** Uma porta declarada responde no `ss`, no `nc` e no `curl`. O corpo da resposta HTTP é `ok`, ou o arquivo `/srv/http/PORTA/index.html` se você criar. O processo do `pid` nasce sozinho se não estiver em `processes`. Dê o `pid` só quando ele importa para a aula.

**Firewall já configurado.** `/etc/ufw/ufw.conf` com `ENABLED=yes` e `LOGLEVEL=low`, e as regras em `/etc/ufw/user.rules`, uma por linha: `### tuple ### allow tcp 22 0.0.0.0/0 any 0.0.0.0/0 in`.

## Objetivos

`check` é uma linha de `bash` que roda como root numa cópia da máquina, na pasta `cwd` do exercício. Código 0 é objetivo cumprido. A pasta pessoal ali é `/root`: escreva `/home/ana/…`, e não `~`.

**Confira o resultado, não o caminho.** `chmod 640`, `chmod u=rw,g=r,o=` e `install -m 640` são todos certos.

| O que conferir | `check` |
|---|---|
| Há esta linha exata no arquivo | `grep -qxF 'PORTA=9090' /etc/loja.conf` |
| O conteúdo, em qualquer ordem | `[ "$(sort /home/ana/x.txt)" = "$(printf 'a\nb')" ]` |
| Dono, grupo e permissão | `[ "$(stat -c %U:%G:%a /srv/x)" = root:loja:640 ]` |
| Uma conta consegue ler | `runuser -u bia -- test -r /srv/x` |
| Uma conta não consegue ler | `[ -e /srv/x ] && ! runuser -u nobody -- test -r /srv/x` |
| A conta está no grupo | `id -nG bia \| grep -qw dev` |
| O link leva ao lugar certo | `[ "$(readlink -f /srv/atual)" = /srv/v2 ]` |
| O serviço está no ar e volta no boot | `systemctl is-active -q nginx && systemctl is-enabled -q nginx` |
| Algo escuta na porta | `ss -Hltn 'sport = :80' \| grep -q .` |
| O site responde com este código | `[ "$(curl -so /dev/null -w '%{http_code}' localhost/nada)" = 404 ]` |
| O programa foi encerrado | `! pgrep -u bia python3` |
| A regra do `sudo` funciona | `runuser -u bia -- sudo -n systemctl restart loja` |
| A tarefa está agendada | `crontab -l -u ana \| grep -Eq '^0 3 \* \* \* +/home/ana/backup.sh'` |
| O timer está ligado | `systemctl is-active -q b.timer && systemctl is-enabled -q b.timer` |
| O firewall libera o SSH | `ufw status \| grep -Eq '^22(/tcp)? +ALLOW'` |
| O disco monta sozinho no boot | `umount /dados 2>/dev/null; mount -a && mountpoint -q /dados` |
| O ajuste do kernel é permanente | `sysctl -qw net.ipv4.ip_forward=0; sysctl -q --system; [ "$(sysctl -n net.ipv4.ip_forward)" = 1 ]` |
| O pacote está instalado | `[ "$(dpkg-query -Wf '${Status}' nginx 2>/dev/null)" = 'install ok installed' ]` |
| A configuração do SSH está escrita | `sshd -T \| grep -qx 'permitrootlogin no'` |
| E o SSH já recarregou com ela | `ssh -o BatchMode=yes -o StrictHostKeyChecking=no ana@localhost true 2>&1 \| grep -q '(publickey)'` |
| O script faz a conta e recusa entrada errada | `[ "$(bash /home/ana/soma.sh 2 3)" = 5 ] && ! bash /home/ana/soma.sh 2>/dev/null` |
| O pacote `tar` tem o arquivo | `tar tzf /home/ana/b.tgz \| grep -qx 'site/index.html'` |
| O ajuste está no `~/.bashrc` | `[ "$(HOME=/home/ana runuser -u ana -- bash -ic 'echo $EDITOR' 2>/dev/null)" = nano ]` |
| O ajuste está no `~/.profile` | `runuser -l ana -c 'echo $EDITOR' \| grep -qx nano` |

A ideia que mais rende: **use em vez de olhar.** Monte, recarregue, execute o script, tente com a outra conta. A cópia é descartada depois.

**O `check` pode reiniciar serviço e esperar.** `systemctl daemon-reload; systemctl restart agenda; curl -fs localhost:8080` atende na mesma linha. Com `sleep 301`, o `cron` da cópia roda o que vence nesse tempo, e o `check` só segue depois que a tarefa termina.

### `lab`: o que não fica no disco

Dentro de um `check` existe o comando `lab`, que conta o que só a sessão da pessoa sabe. Fora dele, `lab` é "command not found".

| Comando | Responde |
|---|---|
| `lab var NOME` | o valor da variável do shell; código 1 se não existe |
| `lab exported NOME` | código 0 se ela foi exportada |
| `lab alias NOME`, `lab func NOME` | o texto do apelido; código 0 se a função existe |
| `lab cwd`, `lab user`, `lab jobs` | pasta atual, conta atual (muda com `su`) e quantos trabalhos em segundo plano |
| `lab out` | a saída do último comando digitado, com erros |
| `lab ran REGEX` | código 0 se alguma linha digitada combina com a expressão estendida |

`lab ran` e `lab out` conferem o caminho, então são o último recurso: servem para "consulte o manual" ou "liste antes de apagar", sempre com um padrão que aceite as variações (`lab ran '(^|[|;&] *)grep '`).

### Regras de um bom objetivo

- **Pelo menos um começa por cumprir,** ou a aula não passa no teste. Objetivo de proteção ("o SSH continua no ar") pode começar cumprido, e aparece marcado desde o início.
- **Proteja a negação.** `! grep -q x arquivo` passa quando o arquivo não existe. Junte `[ -s arquivo ] &&`.
- **Um objetivo, um defeito.** A dica (`hint`) abre no botão "O que falta?", ao lado do objetivo que ainda não foi cumprido: fale só daquele passo.
- **Não exija o que o enunciado não pediu:** nome de arquivo, ordem, espaço, formato.

## Solução

Cada linha de `solution` é digitada em ordem, e no fim todos os objetivos têm que passar. Nela não há teclas nem tela cheia: sem `nano`, sem `less`, sem Ctrl+C. Quando um comando faz perguntas, as respostas são as linhas seguintes.

```ts
solution: ["sudo passwd bia", "nova-senha-7", "nova-senha-7"]
```

Um texto de várias linhas cabe numa linha com `printf '…\n…' | sudo tee arquivo`, ou em várias linhas de `solution` com `cat > arquivo <<'FIM'`.

## Comandos por área

São mais de 350 comandos, fora os internos do `bash`. As opções aceitas estão no [apêndice](#apêndice-opções-aceitas-por-comando). Opção que não existe dá o erro real; opção que existe e falta aqui responde `[simulador]`.

### Arquivos e texto

| Comandos | Limites |
|---|---|
| `ls dir tree stat file touch mkdir rmdir cp mv rm ln install mktemp truncate shred split dd` | `cp` e `mv` não fazem `--backup`. `tree -J` não |
| `cat tac nl head tail less more cut paste sort uniq tr wc tee rev fold fmt column expand comm join shuf tsort seq numfmt` | `column` sem `--json` |
| `grep egrep fgrep sed awk diff cmp patch xargs` | expressões básicas, estendidas e `-P`. O `awk` é o GNU `awk`. `\t`, `\r` e `\x0d` valem no `sed` e no `awk`; no `grep` comum, `\t` é só um "t", com aviso: use `grep -P` ou `$'\t'` |
| `find` | testes: `-name -iname -path -regex -type -size -empty -mtime -mmin -newer -perm -user -group -nouser -nogroup -links -inum -readable -writable -executable -maxdepth -mindepth -prune -xdev`. Ações: `-print -print0 -printf -ls -delete -exec -execdir -ok -quit` |
| `tar gzip gunzip zcat bzip2 xz zip unzip` | os arquivos compactados abrem em qualquer Linux e os tamanhos são parecidos. `zip -e` não |
| `md5sum sha1sum sha256sum sha512sum cksum base64 xxd od hexdump strings` | os resumos são reais |
| `nano` (também por `editor` e `sudoedit`) | abre um editor na página. **É o único editor:** `vim` e `emacs` respondem `[simulador]`. `sudo update-alternatives --config editor` funciona |

### Permissões e contas

`chmod chown chgrp umask setfacl getfacl chattr lsattr setcap getcap namei`, `useradd adduser usermod userdel deluser groupadd groupmod groupdel gpasswd passwd chpasswd chage chsh id groups getent who w last lastlog su sudo visudo runuser newgrp sg nologin`.

- SUID, SGID e sticky funcionam de verdade, inclusive a herança de grupo em pasta com SGID e o `rm` na pasta com sticky.
- `chmod` com até quatro dígitos não tira o SUID nem o SGID de pasta, como o do GNU: `chmod 0755` numa pasta 2775 deixa 2755. Para tirar, `g-s`, `=755` ou `00755`.
- ACL e `chattr +i` valem para todos os comandos, inclusive para o root no caso do `+i`: `sed -i`, `touch`, `chmod`, `ln` e `mv` também param nele.
- Mudança de grupo só vale num login novo, como no real: `newgrp`, `sudo su - ana` ou sair e entrar.
- `chage` e `chfn` só com opções, sem o modo de perguntas.

### Processos e serviços

`ps top htop pgrep pkill pidof kill killall nice renice nohup setsid timeout watch jobs fg bg wait lsof fuser pstree pmap pwdx free vmstat iostat uptime time`, `systemctl journalctl systemd-analyze systemd-cat systemd-cgls crontab run-parts logger logrotate dmesg`.

- `ps` aceita os três estilos (`aux`, `-ef`, `-o campo,campo --sort=-%cpu`), sem threads.
- `systemctl`: `start stop restart reload try-restart reload-or-restart kill enable disable reenable mask unmask is-active is-enabled is-failed is-system-running status show cat edit help list-units list-unit-files list-timers list-sockets list-dependencies list-jobs daemon-reload reset-failed get-default set-default isolate`. Não: `--user`, `-H` e `-M`.
- O systemd executa os scripts das unidades, com `Type=` (`simple`, `exec`, `oneshot`, `forking`, `notify`), `User=`, `WorkingDirectory=`, `Environment=`, `EnvironmentFile=`, `ExecStartPre=`, `ExecStartPost=`, `ExecReload=`, `ExecStop=`, `ExecStopPost=`, `SuccessExitStatus=`, `Restart=`, `RestartSec=` e o limite de tentativas. Mudou o arquivo, precisa de `daemon-reload`.
- Na parada, o serviço recebe o `KillSignal=` e tem até `TimeoutStopSec=` para o `trap` terminar; `KillMode=` vale. Cada `ExecStop=` e `ExecStopPost=` tem o mesmo prazo, e `ExecStartPre=` e `ExecStartPost=` têm o de `TimeoutStartSec=`; 0 desliga. O `ExecStop=` roda no `systemctl stop` e quando o programa sai bem (código 0 ou `SIGTERM`), mas **não** depois de erro nem de `kill -9`: aí só o `ExecStopPost=`. O manual do systemd diz que roda sempre; o código da versão 255 (`service_enter_running`, em `src/core/service.c`) não faz isso.
- `Restart=` anda na hora certa dentro de um `sleep`: com `always` e sem `RestartSec=`, um programa que cai na partida chega ao limite de cinco tentativas em menos de um segundo.
- O timer não dispara de novo enquanto o serviço dele roda, e o disparo atrasado sai assim que ele termina. A tarefa `oneshot` roda inteira dentro do disparo: o relógio pode passar do fim de um `sleep` em até uma execução. Cada espera atende no máximo 300 disparos.
- Programa pronto (`nginx`, `ssh`) que recebe o `KillSignal=` da própria unidade sai com 0. Script precisa do `trap`.
- Porta declarada em `ports` com o nome do serviço abre na partida e passa para o programa dele que for abri-la, com `exec` ou sem.
- `After=` e `Before=` mandam na ordem de partida, no boot e entre o que uma unidade puxa.
- `StateDirectory=`, `RuntimeDirectory=`, `CacheDirectory=`, `LogsDirectory=` e `ConfigurationDirectory=` criam a pasta e a variável (`$STATE_DIRECTORY`). Se a pasta já existe com outro dono, ela e tudo o que está dentro passam para a conta de `User=`, como no systemd: quem usa `StateDirectory=` não precisa de `chown`. A de `RuntimeDirectory=` some quando o serviço para.
- **As diretivas de proteção e de limite** (`ProtectSystem=`, `NoNewPrivileges=`, `MemoryMax=`, `CPUQuota=`…) são aceitas, aparecem no `show` e passam no `verify`, mas **não têm efeito**. Confira que foram escritas, não o que fariam.
- Timers e `cron` disparam quando o relógio passa, uma vez por horário vencido: `sleep 90` basta para um `* * * * *`.
- `poweroff`, `reboot` e `halt` respondem `[simulador]`: para conferir o boot, use `is-enabled` e `mount -a`.

### Rede

`ip ss ping dig nslookup host resolvectl networkctl netplan hostnamectl curl wget nc ssh scp rsync ssh-keygen ssh-copy-id ssh-keyscan ufw openssl nginx`, e `ifconfig netstat traceroute` depois do `apt install`.

- `ip`: `addr`, `link` (`set up` e `set down`, `add … type dummy`), `route`, `neigh`, com `-br`, `-c`, `-4`, `-6` e `-s`. O que se muda com `ip` some no reinício; o permanente é o `netplan`, que lê YAML com comentário em qualquer coluna.
- `curl` só fala HTTP e HTTPS com a própria máquina e com os nomes da lista. Mostra cabeçalhos, código, corpo e `-w`. Não: `-F`, `-x`, `-K` e `--unix-socket`.
- `ssh` entra na própria máquina (`ssh bia@localhost`), por senha ou chave, seguindo o `sshd_config` em uso. O `sshd_config` só passa a valer com `systemctl reload ssh`. Na primeira conexão ele pergunta sobre a chave do servidor: numa solução, use `-o StrictHostKeyChecking=accept-new`. Não: túneis (`-L`, `-R`, `-D`), `-J` e outras máquinas.
- `ufw`: `enable disable reset status` (`verbose`, `numbered`), `default`, `allow deny reject limit`, `delete`, `insert`, `logging`, `app list`, `app info` e `show added`. `ufw enable` pergunta; numa solução, `sudo ufw --force enable`.
- `openssl`: `req x509 genrsa verify s_client dgst rand passwd version`.
- `python3` só serve para `--version`, `-m http.server PORTA` e como programa de um serviço (veja [Serviços](#shellsetup-campo-a-campo)).
- `nginx` lê a configuração de verdade: `server`, `listen`, `root`, `index`, `location`, `return`, `try_files`, `error_page`, `proxy_pass` para uma porta da máquina, `ssl_certificate`, `add_header`. `nginx -t` aponta arquivo e linha do erro.

### Discos e pacotes

`df du lsblk blkid findmnt mount umount fdisk parted sfdisk wipefs mkfs.ext4 mkfs.xfs mkfs.vfat fsck tune2fs resize2fs xfs_growfs mkswap swapon swapoff losetup`, LVM (`pv…`, `vg…`, `lv…`), `apt apt-get apt-cache apt-mark dpkg add-apt-repository update-alternatives unattended-upgrade ldd lsmod modprobe sysctl`.

- Partição, LVM, sistema de arquivos e `/etc/fstab` funcionam juntos. Não: snapshot e thin do LVM, RAID, criptografia, btrfs e zfs.
- `apt` instala o que está no catálogo, com dependências, serviço ligado e arquivos no lugar. Pacote que existe no Ubuntu e não no catálogo responde `[simulador]`. PPA também.
- `dpkg -S` acha o pacote de todo programa, unidade do systemd e arquivo com SUID ou SGID da máquina. Arquivo sem dono ali foi posto por alguém.
- Precisam de `sudo apt install` antes de usar:

```text
tree
zip
unzip
htop
cal
traceroute
netstat
ifconfig
strings
nginx
```

## O shell

É o `bash` inteiro: aspas, expansões (`${v%.*}`, `${v//a/b}`, `${v:-x}`, `${!v}`, `{1..5}`), `$(…)`, `$((…))`, `[[ … ]]`, vetores, vetores associativos, `if`, `case`, `for`, `while`, `until`, `select`, funções com `local`, `trap` (sinais, `EXIT`, `ERR`, `RETURN`), heredoc, `<(…)`, `set -euo pipefail`, `getopts`, `read`, `printf`, `mapfile`, histórico (`!!`, `!$`, `^a^b`), trabalhos em segundo plano e Tab.

- **`sh` é o `dash`,** como no Ubuntu: `[[ … ]]`, vetores e `source` não existem num script com `#!/bin/sh`.
- **`awk` é o GNU `awk`,** e não o `mawk` que o Ubuntu traz. O que é do POSIX sai igual nos dois.
- `set -x`, `bash -n` e `bash -x` servem para ensinar a depurar.
- Não: `trap … DEBUG`, `coproc`, `complete`, `bind` e `fc` sem `-l`.

## O que não é simulado

Estas linhas respondem `[simulador]`, sem contar como erro:

```text
vim a.txt
emacs a.txt
git status
kubectl get pods
npm install
java -version
perl -e 1
pip install x
screen
iptables -L
nft list ruleset
gpg --gen-key
sftp ana@localhost
setenforce 1
sudo reboot
ps -eLf
ip netns list
dig +trace example.com
curl --proxy http://a:1 example.com
ssh -L 8080:localhost:80 ana@localhost
systemctl --user status
systemd-run sleep 5
unshare -r id
chroot /srv
python3 -c 'print(1)'
```

Quando o programa não vem instalado (`docker`, `gcc`, `make`, `node`, `tmux`, `tcpdump`, `nmap`, `strace`, `lynis`), a pessoa vê primeiro o aviso do Ubuntu com o `apt install`. Depois de instalar, a resposta é `[simulador]`.

## Armadilhas

- **`~` no `check` é `/root`.** Use `/home/ana`.
- **`sudo` antes do redirecionamento não basta:** `sudo echo x > /etc/y` falha, como no real. Numa solução, `echo x | sudo tee /etc/y`.
- **Arquivo da `ana` lido por um serviço:** `/home/ana` é 0750, e outra conta não atravessa a pasta. Ponha o que é do serviço em `/srv` ou `/opt`.
- **`umask` de conta comum é 0002,** então arquivo novo da `ana` nasce 0664 e pasta, 0775. Com `sudo`, 0644 e 0755.
- **A conta criada não aparece nos grupos da sessão aberta.** `sudo usermod -aG dev ana` só vale para `ana` num login novo; confira com `id -nG ana`, que lê o `/etc/group`.
- **`systemctl stop ssh` não derruba a pessoa,** como no real: a sessão aberta continua. Ligar o `ufw` sem liberar a porta 22 também não. Se isso é a lição, faça um objetivo que confira a regra.
- **Um serviço com `active: true` e script escrito por você precisa ficar de pé.** Script que termina deixa o serviço `inactive` ou `failed`. Termine com `exec sleep infinity` ou `exec python3 -m http.server 8080`.
- **PID e hora mudam com o que a pessoa digitou antes.** Não peça esses números numa resposta.
- **Aspas em TypeScript.** Dentro de crase, `\n` vira quebra de linha e `\$` vira `$`. Em `check`, prefira aspas duplas com `\\n` e `\\.`.
- **Aula de segurança só tem alvo simulado e próprio.** Endereço de atacante nos registros vem das faixas de documentação: 192.0.2.0/24, 198.51.100.0/24 e 203.0.113.0/24.

## Três exercícios prontos

Os três rodam no teste das aulas como estão. Copie e troque a situação.

### 1. Texto: quem insistiu no SSH

```ts
{
  kind: "terminal",
  id: "quem-insistiu-no-ssh",
  level: "pratica",
  title: "Quem insistiu na porta do SSH",
  prompt:
    "O SSH deste servidor recebeu tentativas a madrugada inteira. Cada senha errada deixa uma linha com `Failed password` em `/var/log/auth.log`. Grave em `~/suspeitos.txt` os endereços que erraram a senha 5 vezes ou mais, um por linha e sem repetir.",
  setup: {
    files: {
      "/var/log/auth.log": {
        owner: "syslog",
        group: "adm",
        mode: "0640",
        content: `2026-03-10T02:11:03.158328+00:00 lab sshd[2011]: Failed password for root from 203.0.113.77 port 51022 ssh2
2026-03-10T02:11:07.296239+00:00 lab sshd[2011]: Failed password for root from 203.0.113.77 port 51022 ssh2
2026-03-10T02:11:12.434150+00:00 lab sshd[2014]: Failed password for invalid user admin from 203.0.113.77 port 51040 ssh2
2026-03-10T02:12:40.572061+00:00 lab sshd[2019]: Failed password for invalid user oracle from 198.51.100.23 port 40112 ssh2
2026-03-10T02:12:44.709972+00:00 lab sshd[2019]: Failed password for invalid user oracle from 198.51.100.23 port 40112 ssh2
2026-03-10T02:12:51.847883+00:00 lab sshd[2022]: Failed password for invalid user test from 198.51.100.23 port 40130 ssh2
2026-03-10T02:13:02.985794+00:00 lab sshd[2022]: Failed password for root from 198.51.100.23 port 40130 ssh2
2026-03-10T02:13:09.123705+00:00 lab sshd[2025]: Failed password for root from 198.51.100.23 port 40144 ssh2
2026-03-10T02:13:15.261616+00:00 lab sshd[2025]: Failed password for root from 198.51.100.23 port 40144 ssh2
2026-03-10T02:20:31.399527+00:00 lab sshd[2031]: Failed password for root from 203.0.113.77 port 51100 ssh2
2026-03-10T02:20:36.537438+00:00 lab sshd[2031]: Failed password for root from 203.0.113.77 port 51100 ssh2
2026-03-10T08:02:14.675349+00:00 lab sshd[2204]: Failed password for ana from 192.168.56.1 port 50410 ssh2
2026-03-10T08:02:21.813260+00:00 lab sshd[2204]: Accepted password for ana from 192.168.56.1 port 50410 ssh2
`,
      },
    },
  },
  goals: [
    {
      name: "Os dois endereços que insistiram estão na lista",
      check:
        "grep -qxF 203.0.113.77 /home/ana/suspeitos.txt && grep -qxF 198.51.100.23 /home/ana/suspeitos.txt",
      hint: "Conte por endereço: `sort | uniq -c`. O endereço cai na mesma coluna em todas as linhas?",
    },
    {
      name: "Quem errou uma vez e entrou ficou de fora",
      check: "[ -s /home/ana/suspeitos.txt ] && ! grep -q 192.168.56.1 /home/ana/suspeitos.txt",
      hint: "O corte é 5 ou mais. O `awk` compara a primeira coluna do `uniq -c`: `$1 >= 5`.",
    },
    {
      name: "Só endereços, um por linha, sem repetir",
      check:
        "f=/home/ana/suspeitos.txt; [ -s $f ] && ! grep -qvE '^([0-9]{1,3}\\.){3}[0-9]{1,3}$' $f && [ -z \"$(sort $f | uniq -d)\" ]",
      hint: "A contagem do `uniq -c` não entra no arquivo: imprima só a coluna do endereço.",
    },
  ],
  solution: [
    "grep 'Failed password' /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | awk '$1 >= 5 {print $2}' > ~/suspeitos.txt",
  ],
  hints: [
    "Comece por `grep 'Failed password' /var/log/auth.log | head` e olhe onde fica o endereço em cada linha.",
    "Com `invalid user` a linha tem duas palavras a mais. Conte as colunas do fim: no `awk`, `$(NF-3)` é a quarta de trás para frente.",
  ],
  explain:
    "Contar do fim resolve porque só o começo da linha muda de tamanho. É o mesmo raciocínio do `fail2ban`, que faz essa conta o tempo todo e bloqueia quem passa do limite.",
}
```

### 2. Serviço com defeito de verdade

O script roda, a mensagem de erro é a dele, e há mais de um conserto aceito: `chgrp` com `chmod`, `setfacl` ou `install`.

```ts
{
  kind: "terminal",
  id: "estoque-nao-sobe",
  level: "desafio",
  title: "O serviço que não volta",
  prompt:
    "O serviço `estoque` parou na última manutenção e não volta. Descubra o motivo com `systemctl status estoque` e `journalctl -u estoque`, corrija e deixe o serviço no ar, inclusive depois de um reinício. A configuração guarda uma senha, então as outras contas não podem ler. E o serviço continua rodando com a conta `estoque`.",
  setup: {
    users: [{ name: "estoque", uid: 991 }],
    files: {
      "/etc/systemd/system/estoque.service": `[Unit]
Description=API do estoque
After=network.target

[Service]
User=estoque
ExecStart=/opt/estoque/iniciar.sh
Restart=on-failure

[Install]
WantedBy=multi-user.target
`,
      "/opt/estoque/iniciar.sh": {
        mode: "0755",
        content: `#!/bin/bash
set -e
source /etc/estoque/estoque.conf
echo "estoque na porta $PORTA"
cd /opt/estoque/dados
exec python3 -m http.server "$PORTA"
`,
      },
      "/opt/estoque/dados/index.html": "estoque no ar\n",
      "/etc/estoque/estoque.conf": { mode: "0600", content: "PORTA=8080\nSENHA_BANCO=troque-esta\n" },
    },
    services: [{ name: "estoque", active: false, enabled: false }],
  },
  goals: [
    {
      name: "O serviço está no ar e responde na porta 8080",
      check: "systemctl is-active -q estoque && curl -fs localhost:8080 | grep -q 'estoque no ar'",
      hint: "Tente subir e leia a última linha do `journalctl -u estoque`. Que arquivo a conta `estoque` não consegue abrir?",
    },
    {
      name: "Ele volta sozinho depois de um reinício",
      check: "systemctl is-enabled -q estoque",
      hint: "Subir agora e subir no boot são duas ordens diferentes do `systemctl`.",
    },
    {
      name: "Nenhuma outra conta lê a senha",
      check: "[ -s /etc/estoque/estoque.conf ] && ! runuser -u nobody -- test -r /etc/estoque/estoque.conf",
      hint: "Dê a leitura só ao grupo `estoque`, sem abrir para todos.",
    },
    {
      name: "O serviço roda com a conta `estoque`",
      check: "[ \"$(systemctl show -p User --value estoque)\" = estoque ]",
      hint: "Rodar como root esconderia o problema. Desfaça a mudança na unidade.",
    },
  ],
  solution: [
    "sudo chown root:estoque /etc/estoque/estoque.conf",
    "sudo chmod 640 /etc/estoque/estoque.conf",
    "sudo systemctl enable --now estoque",
  ],
  hints: [
    "Suba com `sudo systemctl start estoque` e leia `journalctl -u estoque -n 20`. A mensagem do script diz o arquivo e o motivo.",
    "`ls -l /etc/estoque` mostra quem lê hoje. O root continua dono, e o grupo `estoque` ganha a leitura.",
  ],
  explain:
    "O serviço roda com a conta dele, e não com a sua. O teste honesto é `sudo -u estoque cat /etc/estoque/estoque.conf`. E `enable --now` faz as duas coisas: sobe agora e cria o link que o boot segue.",
}
```

### 3. Porta aberta e firewall

```ts
{
  kind: "terminal",
  id: "porta-que-ninguem-pediu",
  level: "pratica",
  title: "Uma porta que ninguém pediu",
  prompt:
    "A revisão mensal achou uma porta aberta que não está na lista: só o SSH deveria escutar neste servidor. Descubra que programa é esse e de quem, encerre e ligue o firewall liberando apenas o SSH. Cuidado com a ordem: com o firewall ligado e a porta 22 fechada, a sua próxima conexão não entra.",
  setup: {
    users: [{ name: "bia" }],
    files: {
      "/srv/http/8000/index.html": "<h1>Directory listing for /</h1>\n<li>clientes-2025.csv</li>\n",
    },
    processes: [{ pid: 2210, user: "bia", command: "/usr/bin/python3 -m http.server 8000" }],
    ports: [{ proto: "tcp", port: 8000, process: "python3", pid: 2210 }],
  },
  goals: [
    {
      name: "Nada escuta na porta 8000",
      check: "! ss -Hltn 'sport = :8000' | grep -q .",
      hint: "`sudo ss -tlnp` mostra o programa e o PID. Sem o `sudo`, o dono não aparece.",
    },
    {
      name: "O firewall está ligado e libera o SSH",
      check:
        "ufw status | grep -q '^Status: active' && ufw status | grep -Eq '^(22(/tcp)?|OpenSSH) +(ALLOW|LIMIT)'",
      hint: "Libere primeiro, ligue depois: `ufw allow` e então `ufw enable`.",
    },
    {
      name: "O SSH continua no ar",
      check: "systemctl is-active -q ssh && ss -Hltn 'sport = :22' | grep -q .",
      hint: "O SSH parou. Suba de novo com `sudo systemctl start ssh`.",
    },
  ],
  solution: [
    "sudo ss -tlnp",
    "ps -o user,pid,lstart,cmd -p 2210",
    "sudo kill 2210",
    "sudo ufw allow OpenSSH",
    "sudo ufw --force enable",
  ],
  hints: [
    "`sudo ss -tlnp` lista quem escuta em TCP. O PID aparece na última coluna.",
    "O programa é de outra conta, então o `kill` precisa de `sudo`. Antes de encerrar, `curl localhost:8000` mostra o que estava exposto.",
  ],
  explain:
    "O firewall fecharia a porta 8000 por fora mesmo com o programa vivo, mas o arquivo de clientes continuaria sendo servido para quem está dentro. Encerrar resolve a causa, e o firewall cobre a próxima vez que alguém esquecer um servidor de teste ligado.",
}
```

## Blocos `terminal` e exercícios `prever`

A saída de um bloco `terminal` vem da máquina, nunca de cabeça. Escreva os comandos num arquivo e copie o que voltar:

```sh
node scripts/try-shell.mjs < comandos.txt
node scripts/try-shell.mjs --setup setup.json < comandos.txt
```

No `prever`, prefira o que não depende da máquina: aspas, expansão, pipe, código de saída, ordem de redirecionamento.

## Como conferir

```sh
# os exercícios de terminal da aula: objetivos antes, solução, objetivos depois
node scripts/try-shell.mjs --aula lx-permissoes

# os seus próprios comandos dentro de um exercício (experimente os outros caminhos certos)
node scripts/try-shell.mjs --aula lx-permissoes desfaca-o-777 < comandos.txt

# o teste da aula
TOPIC=lx-permissoes npx vitest run src/content/lessons/linux.test.ts

# o simulador contra o bash desta máquina (precisa do bwrap)
node scripts/compare-shell.mjs
```

Com `--aula`, o desafio final também entra. No `try-shell`, `^C`, `^Z` e `^D` são teclas, `^W` deixa o programa da frente rodar 5 segundos e `^Q` fecha o `nano` ou o `less` sem salvar. Ele avisa quando uma linha não é simulada.

**Antes de entregar, digite pelo menos três jeitos certos diferentes e dois errados.** Se um jeito certo reprovar, o `check` está olhando o caminho.

Achou uma resposta diferente da do Linux? Não contorne no exercício: anote o comando, a resposta real e a simulada, e relate. Quem corrige o motor começa pelo caso que falha: `scripts/shell-cases.json` quando o `bash` e o GNU desta máquina servem de juiz, `src/engines/shell/defects.test.ts` para o resto (`sudo`, `ssh`, `systemctl`, `dpkg`, conferência de objetivo).

## Onde ele difere do Ubuntu de verdade

- As mensagens de `sudo`, `systemctl`, `apt`, `ufw`, `sshd`, `nginx` e do `dash` seguem o formato conhecido do Ubuntu 24.04, sem um juiz nesta máquina.
- `systemctl status` e `journalctl` não abrem paginador: o texto sai direto.
- `man` mostra um resumo em português, com as opções que funcionam aqui. Nem todo comando tem página. `--help` mostra o mesmo resumo.
- `ssh -v` não mostra a depuração da conexão.
- O sinal de Tab completa comandos, caminhos e variáveis, sem completar opções.

## Apêndice: opções aceitas por comando

Não leia inteiro: procure o comando com `grep -E '(^| )sort( |:)' docs/motores/terminal.md`.

A notação é a do `getopts`: `n:` pede valor, `w::` aceita valor opcional. Depois de `+` vêm as opções longas sem letra equivalente; as longas que têm letra também funcionam (`--reverse` é `-r`). Depois de `não` vêm as que respondem `[simulador]`. Aceitar uma opção não quer dizer que ela mude algo aqui: as de desempenho e de compatibilidade são aceitas e ignoradas.

```text
aa-status apparmor_status: vh + --enabled --profiled --enforced --complaining --json --pretty-json --count
add-apt-repository apt-add-repository: yrnLS:P:U:sc:
addgroup adduser: qh + --system --group --disabled-password --disabled-login --gecos= --comment= --home= --shell= --uid= --gid= --ingroup= --no-create-home --allow-bad-names
apt apt-cache apt-get: yqsfdmuVht:o:c: + --purge --no-install-recommends --install-suggests --reinstall --only-upgrade --no-upgrade --allow-downgrades --auto-remove --autoremove --installed --upgradable --upgradeable --all-versions --names-only --with-new-pkgs --show-progress --no-show-upgraded --assume-no --full não --print-uris --allow-unauthenticated --allow-remove-essential --config-file --ignore-hold --build-dep
awk: F:v:f:e:Vh + --csv não -bcCdDEgiIklLMnNoOprSst --characters-as-bytes --traditional --posix --re-interval --sandbox --lint --profile --pretty-print --include
base32 base64: dw:i
basename: as:z
blkid: s:o:L:U:kgpc:w:t:l
bunzip2 bzcat bzip2 gunzip gzip unxz xz xzcat zcat: dkcvlfrtqnN123456789S:T:ez não -aLhs --rsyncable --synchronous
cat: AbeEnstTuv
chage: d:E:hI:ilm:M:W:R:
chfn: f:r:w:h:o:
chgrp chown: RvcfhHLP + --reference= --from= --dereference --preserve-root --no-preserve-root
chmod: Rvcf + --reference= --preserve-root --no-preserve-root
chpasswd: ec:ms:R:
chsh: s:hlR:
cksum: a: + --untagged
cmp: slbn:i:
column: ts:o:c:nN:R:xe + --table-empty-lines não -dEHJlmOrTWi --json --tree --table-hide --table-order
comm: 123 + --output-delimiter= --total --check-order --nocheck-order
cp: rRapfinuvt:TlsLPdHxb + --parents --reflink[=] --sparse= --no-preserve= não -SZ --backup --suffix --context --attributes-only --copy-contents --strip-trailing-slashes
crontab: u:lerin
curl: sSfLIivo:OX:H:d:u:A:kw:m:Gb:c:e:T:F:x:r:C:#4610JnRgNaE:K:t:P:y:Y:z:qlB + --data-raw= --data-binary= --data-urlencode= --json= --connect-timeout= --resolve= --cacert= --max-redirs= --retry= --retry-delay= --retry-connrefused --fail-with-body --compressed --http1.1 --http2 --tlsv1.2 --tlsv1.3 --create-dirs --unix-socket= --dump-header= --output-dir= --no-progress-meter --url
cut: d:f:c:b:snz + --complement --output-delimiter=
date: d:uRI::r:s:f: + --rfc-3339= não --debug --resolution
delgroup deluser: qh + --remove-home --remove-all-files --group --system --only-if-empty --backup
df: hHkmTiat:x:lPB:v + --total --output[=] --sync --no-sync
diff: uU:cC:qrsiwbBNayW:Ex:ZTpd + --color[=] --label= --strip-trailing-cr --suppress-common-lines --no-dereference não -elnDFIS --ed --rcs --ifdef --ignore-matching-lines --starting-file --palette --normal --left-column --line-format
dir ls vdir: aAlhrRtSX1dFpisngoGcuUfQmCxLHkvNbqBI:T:w: + --color[=] --group-directories-first --time-style= --full-time --sort= --time= --hide= --si --format= --hyperlink[=] --author não -ZD --context --dired --block-size --zero --indicator-style --quoting-style --show-control-chars --hide-control-chars
dircolors: bcp
dirname: z
dmesg: THwl:f:kxncCWerSduLt:P + --color[=] --notime --time-format= --since= --until=
dpkg dpkg-query: lLsSprPiVWf:aCRc:I:x: + --get-selections --set-selections --configure --unpack --add-architecture --print-foreign-architectures --compare-versions --no-pager
dpkg-reconfigure: p:f:uh
du: shacd:bkmxS0L + --apparent-size --exclude= --si não -BtXDHlP --block-size --threshold --time --time-style --inodes --files0-from --exclude-from --count-links
dumpe2fs: hbfixo:
e2fsck fsck fsck.ext4: AaCfnpyMNPRTVt:lrsvcb:B:DE:kL:
e2label groups sleep whoami: (só operandos)
editor nano pico rnano: lvBRwix+ não -ACDEFGHIJKLMNOPQSTUWXYZabcdefghjkmnopqrstuyz
egrep fgrep grep: EFGPivcnlLoqsrRwxA:B:C:e:f:hHm:abzITUyud:D: + --color[=] --colour[=] --include= --exclude= --exclude-dir= --exclude-from= --no-ignore-case --binary-files= --null --group-separator= --no-group-separator --label= não -Z
expand unexpand: t:ia
fallocate: l:o:nv não -cdipxz
fdisk: lb:B:c::u::t:wWsoxn
file: biLhksz + --mime-type não -fFmnprCcdeEZ0 --files-from --magic-file
findmnt: t:no:lrT:S:sxJDPNMO:RUuvmkaby:efcd:AiC + --verbose --real
flock: nxsuw:c:E:
fmt: w:sut
fold: w:sbc
free: bkmghwtls:c:v + --mega --giga --si
fuser: kvmMuin:sa46
getcap: rvn
getent: s:i
getfacl: aceEdRpn não -sLPt --tabular --skip-base --logical --physical
getopt: o:l:n:asuTqQ
gpasswd: a:d:rRM:A:Q:
groupadd: fg:K:op:rR:hU:
groupdel: fhR:
groupmod: g:n:op:hR:aU:
grpck pwck: qrsR:
grub-mkconfig update-grub: o:h
hd hexdump: Cn:s:vbcdox não -ef --format --format-file --color
head: n:c:qvz
host: t:av não -C -l -T -W -4 -6
hostname: Ifsidb:F:A
hostnamectl: (só operandos) + --static --transient --pretty --json= --no-ask-password
hwclock: rwsuvl
id: ugGnrzaZ
install: dm:o:g:Dvt:Tpsbc
ionice: c:n:p:t
join: t:1:2:j:a:v:io:e: + --header --nocheck-order --check-order
journalctl: u:fn::rxeap:b::kS:U:o:g:t:qmlNF:D:c + --case-sensitive[=] --no-full --no-pager --no-tail --no-hostname --utc --disk-usage --list-boots --vacuum-size= --vacuum-time= --vacuum-files= --rotate --flush --sync --verify --header --system não --user --file --root --cursor --after-cursor --show-cursor --list-catalog --setup-keys --namespace --user-unit
killall: eIs:u:vqwlrg
last lastb: n:aFxiwdRf:s:t:p:
lastlog: u:b:t:SC
less more pager zmore: NSRFXiInrEseMmQgGp:
ln: sfvnrTt:iLP não -bSd --backup --suffix
locale: amck
logger: t:p:isf: não -n -P -T -d -u -e --server --port --tcp --udp
loginctl: ap:n:l + --no-pager --no-legend
logrotate: dfvs:m:l:
lsattr: adRlvp
lsblk: fo:plndbamJPSte:I:OrsTDiz
lscpu: eap::bcyJxB
lsns: t:p:lno:rJuW
lsof: ani::u:p:c:tPs::Ld:D:lbwFR
lvcreate: L:l:n:ysT:i:m:Wz:C:p:V:r:a: + --type= --wipesignatures=
lvdisplay: mvC
lvextend lvreduce lvresize: L:l:rfyn
lvremove vgremove: fy
lvs pvs vgs: vo:ahsS:O: + --noheadings --units= --nosuffix --separator= --segments
man: kfaw
md5sum sha1sum sha256sum sha512sum: cbtwz + --quiet --status --ignore-missing --tag --strict
mkdir: pvm: não -Z --context
mkfifo mknod: m:
mkswap: L:U:fcp:v:q
mktemp: dup:tq + --suffix=
modinfo: F:dalpn0k:
modprobe: rvnfqDacC:R:i
mount: at:o:vBrwnfL:U:lMRO:T:Fsi + --mkdir --source= --target= --make-private --make-rprivate --make-shared
mountpoint: qdx
mv: finuvt:Tb não -SZ --backup --suffix --context --exchange --no-copy --strip-trailing-slashes
namei: lmnovx
nc netcat: zvnulw:kNq:p:s:46tCd não -e -c -X -x -U -b -D -i -I -O -P -S -T -V -W -Z
nice: n:
nl: b:n:w:s:v:i: não -dfhlp --header-numbering --footer-numbering
numfmt: d:z + --to= --from= --suffix= --padding= --field= --header[=] --format= --round= --grouping não --from-unit --to-unit --invalid --debug
od: A:t:N:j:w::cxbdoav não -S --strings --endian
parted: slma:hv
passwd: adehi:kln:qr:R:Sux:w:s
paste: d:sz
patch: p:Ri:o:bNfsE + --dry-run não -cdDeFglnrtTuvVxYzZ --merge
pgrep: alfu:U:t:P:xnovcd:G:g:iw + --signal= --echo
pidof: scxqo:S:
ping ping4: c:i:W:w:s:qn46t:I:DfOvM: não -R -b -A -B -L -a -d -p -P
pkill: fu:U:t:P:xnovceG:g:i + --list-full --list-name --delimiter= --signal=
pmap: xXdqp
pstree: apculnhsgAUGT
pvcreate: fyvqu: não --dataalignment --metadatasize --restorefile --norestorefile
pvdisplay: Csm
pvremove: fy
readlink: femnqsvz
realpath: emLPqsz + --relative-to= --relative-base=
resize2fs: fFpMPd:S:z:
rm: rRfivdI + --one-file-system --preserve-root[=] --no-preserve-root
rmdir: pv + --ignore-fail-on-non-empty
rmmod: fvs
rsync: avznrlptgoDPhqe:uHAXSWxcim + --progress --partial --delete --delete-after --delete-excluded --exclude= --exclude-from= --include= --stats --mkpath --info= --numeric-ids não --link-dest --backup --backup-dir --bwlimit --daemon --files-from --inplace --append --partial-dir --max-size --min-size --log-file --chown --chmod --rsync-path --remove-source-files --filter --suffix
run-parts: va: + --test --report --list --exit-on-error
scp: rpqCvP:i:o:F:3BTO46l:J:S:c:R
sed: nEre:f:i::suzl: + --posix --debug --sandbox --follow-symlinks
setfacl: m:x:bkRdn não -MXLPst --set --set-file --restore --test --modify-file --remove-file --mask
setsid: fcw
sfdisk: ldJfN:qV não --delete --append --part-type
shred: uzn:vfx
shuf: n:ei:ro:z não --random-source
sort: nrk:t:uhVMgfbdisco:zmRCS:T: + --sort= --parallel= não --batch-size --compress-program --debug --files0-from --random-source
split: l:b:n:da: + --additional-suffix= --verbose não -Cetux --elide-empty-files --filter --separator --unbuffered --hex-suffixes --line-bytes
ss: tulnpa46Heoimsr0xw não -K -N -Z -b -E -O --kill --net --context --bpf --events --oneline --tos --cgroup
ssh: p:l:i:o:vqtTNfCAaXxYnF:L:R:D:J:W:46E:VgGkc:m:b:Q:S:e:w:O:B:I:P:
ssh-copy-id: i:p:o:fnsx
ssh-keygen: t:b:C:f:N:P:qylpR:F:E:Aa:cBeim:HoVvs:I:n:kLQ:z:D:G:M:O:r:T:w:Y:Zgh
ssh-keyscan: t:p:HT:f:
sshd: tTf:C:Ddeqo:E:p:46iu:h:g:G
stat: Lfc:t + --printf= não --cached
stdbuf: i:o:e:
swapoff: avL:U:
swapon: asvp:d::L:U:ef + --show[=] --noheadings --raw --bytes
sysctl: anwp::eqNr:bXAxdf::h + --system
systemctl: t:aln:p:qfs:o:H:M: + --state= --no-pager --no-legend --legend= --plain --now --failed --value --reverse --no-block --no-ask-password --wait --system --runtime --kill-who= --kill-whom= --after --before --drop-in= --stdin não --root --dry-run --job-mode --show-types --with-dependencies --preset-mode
systemd-analyze: (só operandos) + --no-pager --iterations= --man --man[=] --recursive-errors= --system não --user --offline --threshold --order --from-pattern --base-time --root --security-policy --json
systemd-cat: t:p:
systemd-cgls: alu: + --no-pager
tac: brs:
tail: n:c:fFqvs:z + --retry --pid=
tar: cxtruvf:zjJaC:pkOhT:PSmwX:o + --exclude= --strip-components= --delete --diff --compare --same-owner --numeric-owner --one-file-system --acls --xattrs --selinux --wildcards --owner= --group= --mode= --remove-files --overwrite --totals --transform= --null --exclude-vcs --no-recursion --ignore-failed-read --full-time não -gAdWMLbBsKNVIiZnlRU --listed-incremental --newer --newer-mtime --zstd --checkpoint --label --use-compress-program --sort --mtime --verify --multi-volume
taskset: pca
tee: aip
time: pf:o:v não -aq --append --output
timedatectl: p:a + --no-pager --value não --adjust-system-clock --monitor
timeout: s:k:vfp
top: bn:u:U:p:o:d:cHiSsw
touch: acmt:d:r:hf + --time=
tr: cCdst
tracepath: nIT4m:q:w:p:b não -U -A -6 -f -g -i
truncate: s:cr:o
tune2fs: lL:m:c:i:U:r:o:O:e:E:C:T:M:jfu:g:J:
umount: alfRvt:dnrA
uname: asnrvmpio
unattended-upgrade: dvh + --dry-run
uniq: cdDuif:s:w:z não --group
update-alternatives: (só operandos) + --config --display --list --query --get-selections --set --install --auto
update-initramfs: uck:dvb:
uptime: ps
useradd: b:c:d:De:f:g:G:hk:K:lmMNop:rR:s:u:UZ: + --badname
userdel: rfhZR:
usermod: ac:d:e:f:g:G:l:Lmop:rR:s:u:UZ:h
vgcreate: fys:v
vgdisplay: svC
vgextend: fyv
vgreduce: ay
visudo: cf:qsPVhxO
vmstat: adfsmnSwtp
w: hsfiuo
watch: n:dtgxcbe
wc: lwcmL + --total= não --files0-from
wget: qO:ScP:T:t:vU:i:brnpkmNx + --no-check-certificate --spider --header= --no-verbose --show-progress --post-data=
which: as
who: abdHlmpqrstTuw
wipefs: afno:qt:b
xargs: 0n:I:d:rtpP:L:a:E:s:xe::i::l::o não --process-slot-var --show-limits
xfs_growfs: dD:nxe:l:L:m:
xfs_repair: nLvdfe
xxd: pl:s:c:g:urbi não -aeoE
```

Sem lista: `ip`, `ufw`, `openssl`, `find`, `ps`, `kill`, `dd`, `zip`, `unzip`, `dig`, `resolvectl`, `netplan` e os demais que leem os argumentos de outro jeito seguem as tabelas acima.
