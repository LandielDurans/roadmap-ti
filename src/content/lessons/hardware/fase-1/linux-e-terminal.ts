import type { Lesson } from "@/domain/lesson";

// Conferido em: fontes do kernel 6.8 (mensagens de hub.c, usb-serial.c, bus.c e o par 10c4:ea60 em
// cp210x.c); udev(7) e `udevadm verify` para a regra; 60-serial.rules do systemd (/dev/serial/by-id);
// ssh_config(5), rsync(1), systemd.timer(5); Microsoft Learn, "Connect USB devices" (WSL e usbipd-win).
const ADAPTADOR = (t: number, porta: string, numero: number, serie: string, tty: number) =>
  `[${t}.114210] usb ${porta}: new full-speed USB device number ${numero} using xhci_hcd
[${t}.263871] usb ${porta}: New USB device found, idVendor=10c4, idProduct=ea60, bcdDevice= 1.00
[${t}.263880] usb ${porta}: New USB device strings: Mfr=1, Product=2, SerialNumber=3
[${t}.263884] usb ${porta}: Product: CP2102 USB to UART Bridge Controller
[${t}.263887] usb ${porta}: Manufacturer: Silicon Labs
[${t}.263889] usb ${porta}: SerialNumber: ${serie}
[${t}.270112] cp210x ${porta}:1.0: cp210x converter detected
[${t}.271940] usb ${porta}: cp210x converter now attached to ttyUSB${tty}
`;
const SAIDA = (t: number, porta: string, numero: number, tty: number) =>
  `[${t}.402118] usb ${porta}: USB disconnect, device number ${numero}
[${t}.402530] cp210x ttyUSB${tty}: cp210x converter now disconnected from ttyUSB${tty}
[${t}.402571] cp210x ${porta}:1.0: device disconnected
`;

const COLETA = `#!/bin/bash
set -euo pipefail
saida=/var/lib/estufa/leituras.csv
touch "$saida"
tail -n +1 -f "$PORTA" | while read -r linha; do
    echo "$(date +%FT%T),$linha" >> "$saida"
done
`;

const CONFERE = `cat > ~/confere.sh <<'FIM'
#!/bin/bash
set -euo pipefail
if [ $# -ne 1 ] || [ ! -f "$1" ] || [ ! -r "$1" ]; then
    echo "uso: confere.sh ARQUIVO, que precisa existir" >&2
    exit 2
fi
formato='^[0-9]{2}:[0-9]{2}:[0-9]{2} T=-?[0-9]+\\.[0-9] H=[0-9]+$'
boas=$(grep -cE -- "$formato" "$1" || true)
ruins=$(grep -cvE -- "$formato" "$1" || true)
echo "boas=$boas ruins=$ruins"
[ "$ruins" -eq 0 ]
FIM`;

export const lesson: Lesson = {
  topicId: "linux-e-terminal",
  opening:
    "De manhã, a placa da estufa era a `/dev/ttyUSB0`. À tarde você liga também a do portão, reinicia o computador e roda o mesmo script de gravação. Ele termina sem erro nenhum. Só que a placa regravada foi a do portão. Quem trocou o nome das duas?",
  goal: "No fim você acha a porta de uma placa no registro do kernel, abre essa porta sem virar root, dá a ela um nome que não muda, escreve um script que falha avisando e deixa no ar um serviço que lê o sensor dia e noite.",
  chapters: [
    {
      id: "tudo-tem-um-caminho",
      title: "Tudo tem um caminho",
      covers: [
        "linux-e-terminal--navegacao-e-arquivos",
        "linux-e-terminal--hierarquia-e-permissoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "No Linux há uma árvore só, que começa em `/`. Discos, placas e até números do kernel aparecem nela como arquivos. Você anda com `cd`, olha com `ls -l`, lê com `less` (`q` sai) e procura com `find /onde -name '*.log'`. O asterisco é um curinga: quem o troca pela lista de nomes é o shell, antes de o comando rodar.",
        },
        {
          k: "tabela",
          caption: "As pastas que a bancada mais usa",
          head: ["Pasta", "O que há nela"],
          rows: [
            ["`/dev`", "Dispositivos: porta serial, disco, câmera"],
            ["`/proc`", "O que o kernel sabe agora: processos, memória, CPU"],
            ["`/sys`", "O hardware e os ajustes de cada driver"],
            ["`/etc`", "Configuração, em texto"],
            ["`/var`", "O que cresce: registros, dados de serviços"],
          ],
        },
        {
          k: "texto",
          text: "`cp`, `mv` e `rm` copiam, movem e apagam. O `rm` não tem lixeira nem desfazer: rode antes um `ls` com o mesmo padrão. `ln -s destino nome` cria um atalho, o link simbólico, e `tar czf copia.tgz pasta` junta uma pasta num arquivo só.",
        },
        {
          k: "texto",
          text: "Cada arquivo tem dono, grupo e três trios de permissão: `rw-rw----` quer dizer que dono e grupo leem e escrevem, e os outros, nada. Em número, some 4 para ler, 2 para escrever e 1 para executar: aqui dá 660. `chmod 640 arquivo` ou `chmod g-w arquivo` mudam a permissão, e `chown dono:grupo arquivo` muda de quem é.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "onde-isso-mora",
            title: "Onde isso mora?",
            level: "aquecimento",
            prompt: "Ligue cada necessidade ao caminho que você abriria primeiro.",
            pairs: [
              { left: "Conversar com a placa ligada por USB", right: "`/dev/ttyACM0`" },
              { left: "Ver quanta RAM está livre neste instante", right: "`/proc/meminfo`" },
              {
                left: "Ler o termômetro que fica dentro do processador",
                right: "`/sys/class/thermal/thermal_zone0/temp`",
              },
              {
                left: "Escrever a regra que dá nome fixo a um adaptador",
                right: "`/etc/udev/rules.d/`",
              },
              { left: "Guardar as leituras que um serviço junta o ano todo", right: "`/var/lib/`" },
            ],
            hints: [
              "Dois são retratos do momento, e um deles fala de hardware.",
              "Quem você escreve à mão mora com a configuração. Quem cresce sozinho mora em `/var`.",
            ],
            explain:
              "Os de `/proc` e `/sys` nem existem no disco: o kernel responde na hora em que você lê. Por isso um `cat` basta para saber a temperatura do Raspberry Pi, em milésimos de grau.",
          },
        },
      ],
    },
    {
      id: "quem-e-a-ttyusb0",
      title: "Quem é a ttyUSB0?",
      covers: ["linux-e-terminal--dispositivos-seriais-e-usb"],
      blocks: [
        {
          k: "texto",
          text: "Quando a placa entra, o kernel cria um arquivo em `/dev`. Com chip adaptador (CP2102, CH340, FTDI), ele se chama `ttyUSB` e um número. Se o próprio microcontrolador fala USB, `ttyACM`. O número é só a primeira vaga livre, por ordem de chegada. Foi isso que trocou as duas placas.",
        },
        {
          k: "texto",
          text: "O kernel conta tudo num registro, que se lê com `sudo dmesg`. Rode `sudo dmesg -w`, ligue a placa e veja as linhas chegarem: fabricante e produto (`idVendor` e `idProduct`), número de série e, por último, o nome da porta. O `lsusb` lista os mesmos códigos de tudo o que está ligado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "quem-esta-em-cada-porta",
            title: "Quem está em cada porta?",
            level: "pratica",
            prompt:
              "`~/kernel.log` é a cópia do `dmesg` no dia da troca. Descubra em que porta cada placa está no fim do registro e crie `~/portas.txt` com duas linhas:\n- `estufa=` e o caminho completo da porta da placa de série `ESTUFA01`;\n- `portao=` e o da placa `PORTAO02`.",
            setup: {
              files: {
                "/home/ana/kernel.log":
                  ADAPTADOR(8201, "1-2", 5, "ESTUFA01", 0) +
                  ADAPTADOR(8460, "1-3", 6, "PORTAO02", 1) +
                  SAIDA(11875, "1-2", 5, 0) +
                  SAIDA(11880, "1-3", 6, 1) +
                  ADAPTADOR(11902, "1-3", 7, "PORTAO02", 0) +
                  ADAPTADOR(11921, "1-2", 8, "ESTUFA01", 1),
              },
            },
            goals: [
              {
                name: "A placa da estufa está na porta certa",
                hint: "Ela foi desligada e voltou. Vale a última vez que `ESTUFA01` aparece.",
                check:
                  "grep -qxE 'estufa=[[:space:]]*/dev/ttyUSB1[[:space:]]*' /home/ana/portas.txt",
              },
              {
                name: "A placa do portão está na porta certa",
                hint: "Leia a linha `attached` que vem logo depois do último `PORTAO02`.",
                check:
                  "grep -qxE 'portao=[[:space:]]*/dev/ttyUSB0[[:space:]]*' /home/ana/portas.txt",
              },
              {
                name: "O arquivo tem só as duas linhas",
                check: '[ "$(grep -c . /home/ana/portas.txt)" = 2 ]',
              },
            ],
            solution: [
              "grep -E 'SerialNumber: |attached|disconnected from' ~/kernel.log",
              "printf 'estufa=/dev/ttyUSB1\\nportao=/dev/ttyUSB0\\n' > ~/portas.txt",
            ],
            hints: [
              "Filtre o que importa: `grep -E 'SerialNumber: |attached' ~/kernel.log`.",
              "As linhas estão em ordem de tempo. Fique com o último par de cada placa.",
              "Para criar o arquivo, `nano ~/portas.txt`, ou dois `echo`, o segundo com `>>`.",
            ],
            explain:
              "A do portão voltou primeiro e pegou o zero. Repare que as duas têm o mesmo `idVendor` e o mesmo `idProduct`, porque usam o mesmo chip. O que separa uma da outra é o número de série, e nem todo adaptador barato tem um.",
          },
        },
        {
          k: "texto",
          text: "A primeira tentativa de abrir a porta costuma dar `Permission denied`. O `ls -l` mostra o motivo: `crw-rw---- root dialout`. O `c` é de dispositivo de caractere, e só o dono e o grupo entram. Esse grupo se chama `dialout` no Debian, no Ubuntu e no Fedora, e `uucp` no Arch.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`chmod 666` dura até puxar o cabo",
          text: "O arquivo da porta nasce de novo a cada conexão, com a permissão de sempre. E rodar o programa com `sudo` resolve hoje e deixa os seus arquivos com dono `root`. O conserto é entrar no grupo, com `usermod -aG`. Sem o `a`, de acrescentar, você sai de todos os outros, inclusive do que dá `sudo`. O grupo novo só vale no próximo login.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "a-porta-negada",
            title: "A porta negada",
            level: "pratica",
            prompt:
              "A conta `ana`, que é a sua, não consegue ler `/dev/ttyUSB0`. Neste terminal a porta é um arquivo comum com uma leitura dentro. Resolva de um jeito que continue valendo quando o cabo for tirado e posto de novo, sem mexer no arquivo da porta e sem perder os grupos que a conta já tem.",
            setup: {
              files: {
                "/dev/ttyUSB0": {
                  content: "T=24.5 H=61\n",
                  mode: "0660",
                  owner: "root",
                  group: "dialout",
                },
              },
            },
            goals: [
              {
                name: "A ana lê e escreve na porta pelo grupo dela",
                hint: "`ls -l /dev/ttyUSB0` diz qual é o grupo. Quem está nele?",
                check:
                  "id -nG ana | grep -qw dialout && runuser -u ana -- test -r /dev/ttyUSB0 && runuser -u ana -- test -w /dev/ttyUSB0",
              },
              {
                name: "A porta continua de `root:dialout`, com 660",
                hint: "Mudar a porta só dura até puxar o cabo. Desfaça.",
                check: '[ "$(stat -c %U:%G:%a /dev/ttyUSB0)" = root:dialout:660 ]',
              },
              {
                name: "A ana continua em `adm` e `sudo`, e o grupo principal dela é o mesmo",
                hint: "Faltou acrescentar em vez de trocar. `-g` troca o grupo principal, e `-G` sem `-a` troca a lista.",
                check:
                  '[ "$(id -gn ana)" = ana ] && id -nG ana | grep -qw adm && id -nG ana | grep -qw sudo',
              },
            ],
            solution: ["ls -l /dev/ttyUSB0", "sudo usermod -aG dialout ana"],
            hints: [
              "Veja o grupo dono da porta com `ls -l` e os seus com `id`.",
              "O comando é `sudo usermod -aG GRUPO CONTA`.",
            ],
            explain:
              "No seu computador, saia da sessão e entre de novo, confira com `id` e abra o console: `picocom -b 115200 /dev/ttyUSB0`. Para sair dele, `Ctrl+A` e depois `Ctrl+X`. Letras trocadas na tela quase sempre são velocidade errada.",
          },
        },
        {
          k: "texto",
          text: "Falta o nome fixo. O sistema já cria um em `/dev/serial/by-id/`, comprido, com fabricante e série. Para um nome seu, escreva uma regra do `udev`, o programa que cuida de `/dev`, em `/etc/udev/rules.d/99-bancada.rules`. Cada regra é uma linha: `==` compara, `=` guarda, e `+=` acrescenta a uma lista. `ATTRS{…}` olha os dados do USB, e `SYMLINK` é a lista de atalhos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "um-nome-que-nao-muda",
            title: "Um nome que não muda",
            level: "pratica",
            prompt:
              "Complete a regra que cria o atalho `/dev/estufa` para a placa de série `ESTUFA01`, e só para ela, mantendo os atalhos que o sistema já fez. Na última linha, grave o firmware usando o nome novo.",
            lang: "bash",
            template: `# /etc/udev/rules.d/99-bancada.rules
SUBSYSTEM{{1}}"tty", ATTRS{idVendor}=="10c4", ATTRS{idProduct}=="ea60", ATTRS{serial}=="{{2}}", SYMLINK{{3}}"estufa"

# no terminal
sudo udevadm control --reload
sudo udevadm trigger
./gravar.sh --porta {{4}}`,
            blanks: [
              { accept: ["=="] },
              { accept: ["ESTUFA01"] },
              { accept: ["+="] },
              { accept: ["/dev/estufa"] },
            ],
            hints: [
              "A primeira parte da linha pergunta. A última faz.",
              "Se `SYMLINK` recebesse `=`, os atalhos de `/dev/serial` sumiriam da lista.",
            ],
            explain:
              "Agora o script fala com a estufa, e não com quem chegou primeiro. Um `=` no lugar do primeiro `==` nem carrega: `udevadm verify arquivo` responde `Invalid operator for SUBSYSTEM`. Confira a regra com ele antes de confiar nela.",
          },
        },
      ],
    },
    {
      id: "comando-nao-encontrado",
      title: "Comando não encontrado",
      covers: [
        "linux-e-terminal--ambiente-e-pacotes",
        "linux-e-terminal--variaveis-de-ambiente-e-path",
      ],
      blocks: [
        {
          k: "texto",
          text: "Onde rodar o Linux? Instalado na máquina é o mais simples para quem grava placas. Numa máquina virtual, é preciso entregar o USB a ela pelo menu. No Windows, o WSL2 dá um terminal em minutos, mas não enxerga USB sozinho: a Microsoft indica um programa à parte, o `usbipd-win`.",
        },
        {
          k: "texto",
          text: "Programas vêm do gerenciador de pacotes, e não de um site. No Debian e no Ubuntu, `sudo apt update` baixa a lista e `sudo apt upgrade` atualiza. No Fedora é `sudo dnf upgrade`; no Arch, `sudo pacman -Syu`, sempre com as três letras, porque atualizar pela metade quebra dependências. Não atualize no meio de uma coleta.",
        },
        {
          k: "texto",
          text: 'Uma toolchain baixada do fabricante costuma ir para `/opt`, e o terminal responde `command not found`. O shell só procura nas pastas da variável `PATH`, separadas por dois-pontos. `which gcc` mostra o que ele achou. Para acrescentar uma pasta, `export PATH="/opt/x/bin:$PATH"` no fim do `~/.bashrc`, que roda em cada terminal novo. O `$PATH` ali dentro é o valor antigo.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-bashrc-que-sumiu-com-o-ls",
            title: "O .bashrc que sumiu com o ls",
            level: "pratica",
            prompt:
              "Depois destas mudanças, um terminal novo acha o `arm-none-eabi-gcc`, mas responde `command not found` para o `ls` e para o `openocd`, que está em `/opt/openocd/bin`. Marque as duas linhas culpadas.",
            lang: "bash",
            code: `alias ll='ls -l'
export EDITOR=nano
export PATH="$HOME/bin:$PATH"
export PATH=/opt/gcc-arm/bin
export IDF_PATH=/opt/esp-idf
export path="/opt/openocd/bin:$PATH"
alias estufa='picocom -b 115200 /dev/estufa'`,
            lines: [4, 6],
            hints: [
              "Depois de cada linha, escreva quanto vale `PATH`.",
              "Uma linha joga fora o valor antigo. A outra guarda o certo num nome que ninguém lê.",
            ],
            explain:
              "A linha 4 deixou uma pasta só no `PATH`, e o `ls` mora em `/usr/bin`. A linha 6 criou outra variável, porque maiúscula e minúscula são nomes diferentes. Para consertar sem o `ls`, use o caminho inteiro: `/usr/bin/nano ~/.bashrc`.",
          },
        },
      ],
    },
    {
      id: "um-script-que-avisa",
      title: "Um script que avisa",
      covers: ["linux-e-terminal--bash-scripting", "linux-e-terminal--editores-de-terminal"],
      blocks: [
        {
          k: "texto",
          text: "`a | b` entrega a saída de um comando ao outro. `>` grava num arquivo, apagando o que havia, `>>` acrescenta, e `2>` leva só os erros. `grep` filtra linhas, `sed` troca texto e `awk` trabalha por coluna. Um script é um arquivo com esses comandos, e quem o chama só sabe se deu certo pelo código de saída: 0 é sucesso.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "acima.sh: as leituras acima de um limite",
          code: `#!/bin/bash
set -euo pipefail
if [ $# -ne 2 ]; then
    echo "uso: acima.sh ARQUIVO LIMITE" >&2
    exit 2
fi
quantas=$(grep -cE '^T=[0-9]+$' "$1" || true)
echo "linhas inteiras: $quantas"
awk -F= -v lim="$2" '$1 == "T" && $2 > lim' "$1"`,
          notes: [
            {
              from: 2,
              text: "Para na primeira falha, recusa variável sem valor e enxerga falha no meio de um `|`.",
            },
            {
              from: 3,
              to: 6,
              text: "`$#` é o número de argumentos. `>&2` manda o aviso para o canal de erro.",
            },
            {
              from: 7,
              text: "`-c` conta, `-E` liga a expressão estendida, `^` é o começo da linha e `$`, o fim. Sem nenhuma linha, o `grep` sai com 1, e o `set -e` encerraria tudo: daí o `|| true`.",
            },
            { from: 9, text: 'Aspas em `"$1"`: o nome do arquivo pode ter espaço.' },
          ],
        },
        {
          k: "terminal",
          title: "Uma linha chegou cortada",
          lines: [
            { cmd: "cat noite.log" },
            { out: "T=28\nT=31\nT=\nT=35" },
            { cmd: "bash acima.sh noite.log 30" },
            { out: "linhas inteiras: 3\nT=31\nT=35" },
          ],
        },
        {
          k: "texto",
          text: "Mais quatro peças para montar a expressão do exercício. `[0-9]{2}` são dois algarismos, nem mais nem menos. `-?` é um sinal que pode faltar. O ponto sozinho vale por qualquer caractere, então o ponto de verdade se escreve `\\.`. E o `grep -v` inverte: mostra ou conta as linhas que não casaram, como o `T=` ali em cima.",
        },
        {
          k: "texto",
          text: "Na placa e no servidor não há editor com janela. No `nano`, `Ctrl+O` e Enter gravam, e `Ctrl+X` sai. No `vim`, que está em quase toda máquina, você abre no modo de comandos: `i` começa a escrever, Esc volta, `/texto` procura, `:wq` grava e sai, `:q!` sai sem gravar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "linhas-que-chegaram-pela-metade",
            title: "Linhas que chegaram pela metade",
            level: "desafio",
            prompt:
              "Na serial, linha chega cortada ou com lixo. Escreva `~/confere.sh`, que roda com `bash ~/confere.sh ARQUIVO`:\n- linha boa é como `14:00:05 T=24.5 H=61`: hora, temperatura com uma casa, que pode ser negativa, e umidade inteira, sem nada depois;\n- ele escreve uma linha, no formato `boas=12 ruins=3`;\n- sai com 0 se não há linha ruim e com 1 se há;\n- sem argumento, ou se o arquivo não existe, sai com 2, avisa no canal de erro e não escreve mais nada.\nExperimente com `~/serial.log`. O nome do arquivo pode ter espaço.",
            setup: {
              files: {
                "/home/ana/serial.log": `14:00:05 T=24.5 H=61
14:00:10 T=24.6 H=61
14:00:15 T=2
14:00:20 T=-1.5 H=70
4:00:25 T=24.4 H=60
14:00:30 T=24.4 H=60
14:00:35 T=24.x H=60
14:00:40 T=25.0 H=59 H=59
14:00:45 T=25.1 H=59
14:00:50 T=251 H=59
ok 14:00:55 T=25.1 H=58
`,
              },
            },
            goals: [
              {
                name: "`serial.log` tem 5 boas e 6 ruins",
                hint: "A temperatura negativa vale. A hora com um algarismo só, a umidade repetida, a temperatura sem ponto e o `ok` na frente, não.",
                check:
                  "[ \"$(bash /home/ana/confere.sh /home/ana/serial.log 2>/dev/null)\" = 'boas=5 ruins=6' ]",
              },
              {
                name: "Com linha ruim, sai com 1, mesmo se nenhuma for boa",
                hint: "Quando o `grep -c` conta zero ele sai com 1, e o `set -e` pode encerrar o script antes do `echo`.",
                check:
                  "bash /home/ana/confere.sh /home/ana/serial.log >/dev/null 2>&1; [ $? = 1 ] || exit 1; printf 'lixo\\n14:00:15 T=2\\n' > /tmp/ruim.log; o=$(bash /home/ana/confere.sh /tmp/ruim.log 2>/dev/null); [ $? = 1 ] && [ \"$o\" = 'boas=0 ruins=2' ]",
              },
              {
                name: "O formato é exato, em qualquer arquivo",
                hint: "`T=24.55`, `H=61.5`, `T=24,5`, `T=+1.0` e uma letra no meio da hora são linhas ruins.",
                check:
                  "printf '08:10:05 T=24.55 H=61\\n08:10:10 T=24.5 H=61.5\\n08:1x:15 T=24.5 H=61\\n08:10:20 T=24,5 H=61\\n08:10:25 T=-0.5 H=7\\n08:10:30 T=9.9 H=99\\n08:10:35 T=100.0 H=100\\n08:10:40 T=+1.0 H=61\\n' > /tmp/outro.log; [ \"$(bash /home/ana/confere.sh /tmp/outro.log 2>/dev/null)\" = 'boas=3 ruins=5' ]",
              },
              {
                name: "Só com linhas boas, sai com 0",
                hint: "Experimente com um arquivo sem nenhuma linha ruim e com espaço no nome.",
                check:
                  "printf '14:00:05 T=24.5 H=61\\n14:00:10 T=-3.0 H=100\\n' > '/tmp/tudo certo.log'; o=$(bash /home/ana/confere.sh '/tmp/tudo certo.log' 2>/dev/null); [ $? = 0 ] && [ \"$o\" = 'boas=2 ruins=0' ]",
              },
              {
                name: "Sem argumento ou sem arquivo, sai com 2 e avisa no canal de erro",
                hint: '`exit 2` e `echo … >&2`. O teste de que o arquivo existe é `[ -f "$1" ]`.',
                check:
                  '[ -s /home/ana/confere.sh ] || exit 1; o=$(bash /home/ana/confere.sh 2>/tmp/e1); [ $? = 2 ] && [ -z "$o" ] && [ -s /tmp/e1 ] || exit 1; o=$(bash /home/ana/confere.sh /tmp/nao-existe.log 2>/tmp/e2); [ $? = 2 ] && [ -z "$o" ] && [ -s /tmp/e2 ]',
              },
            ],
            solution: [CONFERE, "bash ~/confere.sh ~/serial.log"],
            hints: [
              "Comece pela expressão, sem script: `grep -E '^[0-9]{2}:' ~/serial.log`. Acrescente um pedaço por vez até sobrarem 5 linhas.",
              "Numa expressão, o ponto casa com qualquer caractere: escreva `\\.`. Sinal opcional é `-?`. Feche com `$`. As ruins saem com `grep -v`, que inverte.",
              'No fim, `[ "$ruins" -eq 0 ]` como última linha já faz o código de saída ser 0 ou 1.',
            ],
            explain:
              "Com o código certo, outro programa decide sozinho: `bash confere.sh log && ./relatorio.sh`. Placa costuma terminar a linha com `\\r\\n`, e aí nenhuma linha passaria no `$`. Nesse caso, tire o `\\r` antes, com `tr -d '\\r'`.",
          },
        },
      ],
    },
    {
      id: "enquanto-voce-dorme",
      title: "Enquanto você dorme",
      covers: ["linux-e-terminal--processos-e-systemd"],
      blocks: [
        {
          k: "texto",
          text: "Todo programa rodando é um processo, com um número, o PID. `ps aux` lista, `top` mostra ao vivo. `kill PID` manda o sinal TERM, um pedido para terminar, e o programa pode fechar o arquivo antes. `kill -9` manda o KILL, que não dá essa chance: use quando o primeiro não funcionou.",
        },
        {
          k: "texto",
          text: "Coletor que depende do seu terminal aberto morre com ele. Quem cuida de programa que fica no ar é o systemd. Você descreve o serviço num arquivo, a unidade, e ele sobe no boot, religa se cair e guarda o que o programa escreve.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/systemd/system/portao.service",
          code: `[Unit]
Description=Le o sensor do portao

[Service]
User=portao
Group=dialout
StateDirectory=portao
ExecStart=/opt/portao/coleta.sh
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target`,
          notes: [
            { from: 5, text: "A conta do serviço, que não é a sua nem o root." },
            {
              from: 6,
              text: "O grupo do serviço, que abre a porta. `usermod -aG dialout portao` também serve.",
            },
            { from: 7, text: "Cria `/var/lib/portao` e a entrega a essa conta." },
            { from: 9, to: 10, text: "Se o programa sair com erro, sobe de novo em 5 segundos." },
            { from: 13, text: "É o que o `enable` usa para subir no boot." },
          ],
        },
        {
          k: "lista",
          items: [
            "Mudou o arquivo? `sudo systemctl daemon-reload`.",
            "`sudo systemctl enable --now portao` sobe agora e no boot. Só `start` vale até desligar.",
            "Não subiu? `systemctl status portao` e `journalctl -u portao -n 20`. A mensagem do seu programa está lá.",
          ],
        },
        {
          k: "texto",
          text: "Para rodar de tempos em tempos, crie ao lado um arquivo de mesmo nome terminado em `.timer`. Ele chama o `.service` homônimo, e quem se liga com `enable --now` é o timer.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/systemd/system/copia.timer",
          code: `[Unit]
Description=Chama copia.service todo dia

[Timer]
OnCalendar=daily

[Install]
WantedBy=timers.target`,
          notes: [
            {
              from: 5,
              text: "`daily` é meia-noite, e `hourly`, toda hora cheia. `systemd-analyze calendar hourly` mostra a próxima vez.",
            },
          ],
        },
      ],
    },
    {
      id: "a-placa-do-outro-lado",
      title: "A placa do outro lado da rede",
      covers: ["linux-e-terminal--ssh-e-acesso-remoto", "linux-e-terminal--redes-na-pratica"],
      blocks: [
        {
          k: "texto",
          text: "O Raspberry Pi está na estufa, sem tela. Com `ssh pi@192.168.0.50` você abre um terminal nele. Em vez de senha, use um par de chaves, criado com `ssh-keygen -t ed25519`. A privada fica no seu computador e não sai dele. A pública, terminada em `.pub`, vai para cada máquina em que você entra, e o `ssh-copy-id` faz isso.",
        },
        {
          k: "texto",
          text: "O arquivo `~/.ssh/config` guarda endereço, conta e chave sob um apelido, que passa a valer também no `scp` e no `rsync`. O `rsync` copia só o que mudou. Dois cuidados: barra no fim da origem quer dizer o conteúdo da pasta, e `--delete` apaga no destino o que não existe na origem. Ensaie com `--dry-run`, que mostra e não copia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-apelido-da-estufa",
            title: "O apelido da estufa",
            level: "pratica",
            prompt:
              "O Pi está em `192.168.0.50`, com a conta `pi`. O seu par de chaves são os arquivos `id_ed25519` e `id_ed25519.pub`, em `~/.ssh`. Complete para entrar com `ssh estufa` e trazer as leituras, primeiro só ensaiando.",
            lang: "bash",
            template: `# ~/.ssh/config
Host {{1}}
    HostName 192.168.0.50
    User pi
    IdentityFile ~/.ssh/{{2}}

# no terminal: autoriza a chave no Pi
ssh-copy-id -i ~/.ssh/{{3}} pi@192.168.0.50

# traz as leituras: primeiro o ensaio, sem copiar nada
rsync -av {{4}} {{5}}:/var/lib/estufa/ ~/copia/`,
            blanks: [
              { accept: ["estufa"] },
              { accept: ["id_ed25519"] },
              { accept: ["id_ed25519.pub"] },
              { accept: ["--dry-run", "-n"] },
              { accept: ["estufa"] },
            ],
            hints: [
              "Uma das chaves prova quem você é, e fica com você. A outra se entrega.",
              "O apelido do `config` também serve para o `rsync`, antes dos dois-pontos.",
            ],
            explain:
              "Se um dia o arquivo sem `.pub` for parar em outra máquina, apague essa chave dos `authorized_keys` e crie outra. O aviso de que a identidade do servidor mudou, comum depois de regravar o cartão do Pi, merece um minuto: só aceite se foi você quem regravou.",
          },
        },
        {
          k: "tabela",
          caption: "O Pi não responde: uma pergunta por comando",
          head: ["Pergunta", "Comando"],
          rows: [
            ["Que endereço e que máscara eu tenho?", "`ip -br address`"],
            ["O outro lado está vivo?", "`ping -c 3 192.168.0.50`"],
            ["O nome vira o endereço certo?", "`dig +short nome`"],
            ["Quem escuta nas portas daqui?", "`ss -tlnp`"],
            ["O serviço responde?", "`curl -v http://192.168.0.50:8080/`"],
            ["Os pacotes chegam?", "`sudo tcpdump -i eth0 port 8080`"],
          ],
        },
        {
          k: "texto",
          text: "Vá de cima para baixo e pare na primeira que falhar. A aula de redes explica o que cada resposta quer dizer.",
        },
      ],
    },
    {
      id: "a-sessao-que-nao-cai",
      title: "A sessão que não cai",
      covers: ["linux-e-terminal--produtividade"],
      blocks: [
        {
          k: "texto",
          text: "Você entra no Pi por SSH e começa uma medição de oito horas. O Wi-Fi do notebook cai, a sessão morre e leva o programa junto. O `tmux` resolve: ele abre um terminal que mora no Pi, e a sua janela só olha para ele. `tmux new -s nome` cria a sessão, `Ctrl+B` e depois `d` sai deixando tudo rodando, e `tmux attach -t nome` volta.",
        },
        {
          k: "texto",
          text: "Outros três atalhos pagam o esforço no primeiro dia. `Ctrl+R` procura no histórico enquanto você digita. `alias` dá nome curto a um comando comprido, no `~/.bashrc`. E `man comando` ou `comando --help` respondem na hora, com as opções da versão que você tem; na web, a resposta pode ser de outra.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "oito-horas-de-medida",
            title: "Oito horas de medida",
            level: "aquecimento",
            prompt:
              "Você vai começar a medição à noite, fechar o notebook e conferir de manhã, sem que ela pare. Ponha os passos em ordem.",
            items: [
              "À noite: `ssh estufa`",
              "`tmux new -s medida`",
              "`./medir.sh`, que leva oito horas",
              "`Ctrl+B` e depois `d`",
              "`exit`, e fechar o notebook",
              "De manhã: `ssh estufa` outra vez",
              "`tmux attach -t medida`",
            ],
            hints: [
              "Em que máquina o `tmux` precisa estar rodando para sobreviver ao notebook?",
              "Primeiro a sessão, depois a medição dentro dela.",
            ],
            explain:
              "O `tmux` precisa nascer dentro do Pi, depois do `ssh`. Aberto no notebook, ele dormiria junto. Para uma medida de uma noite, isso basta. Se ela precisa voltar sozinha depois de faltar luz, o lugar dela é um serviço.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-coletor-da-estufa",
    title: "O coletor da estufa",
    level: "desafio",
    prompt:
      "O `estufa.service` deveria ler a placa dia e noite com a conta `estufa` e gravar em `/var/lib/estufa/leituras.csv`, mas não sobe, e por mais de um motivo. A porta aqui é um arquivo com três leituras. Deixe assim:\n- o serviço no ar, gravando, e de volta sozinho depois de um reinício;\n- a conta `estufa` lê a porta pelo grupo, sem rodar como root;\n- a porta continua fechada para as outras contas, e ninguém mais escreve em `/var/lib/estufa`;\n- um timer novo, `estufa-resumo.timer`, chama a cada hora cheia o `estufa-resumo.service`, que já existe, e também volta depois de um reinício.",
    setup: {
      users: [{ name: "estufa", uid: 991 }],
      dirs: [{ path: "/var/lib/estufa", mode: "0755", owner: "root", group: "root" }],
      files: {
        "/dev/ttyUSB0": {
          content: "T=24.5 H=61\nT=24.6 H=60\nT=24.4 H=61\n",
          mode: "0660",
          owner: "root",
          group: "dialout",
        },
        "/opt/estufa/coleta.sh": { mode: "0755", content: COLETA },
        "/opt/estufa/resumo.sh": {
          mode: "0755",
          content: `#!/bin/bash
set -euo pipefail
echo "$(date +%FT%T) $(wc -l < /var/lib/estufa/leituras.csv) leituras" >> /var/lib/estufa/resumo.txt
`,
        },
        "/etc/systemd/system/estufa.service": `[Unit]
Description=Coletor da estufa

[Service]
User=estufa
Environment=PORTA=/dev/ttyUSB0
ExecStart=/opt/estufa/coleta.sh
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
`,
        "/etc/systemd/system/estufa-resumo.service": `[Unit]
Description=Resumo das leituras da estufa

[Service]
Type=oneshot
User=estufa
ExecStart=/opt/estufa/resumo.sh
`,
      },
      services: [{ name: "estufa", active: false, enabled: false }],
    },
    goals: [
      {
        name: "O serviço está no ar e as leituras chegam ao arquivo",
        hint: "Suba com `systemctl start` e leia `journalctl -u estufa -n 20`. Resolvido o primeiro motivo, aparece o segundo.",
        check: "systemctl is-active -q estufa && grep -q 'T=24.4' /var/lib/estufa/leituras.csv",
      },
      {
        name: "Ele lê a porta pelo grupo, com a conta `estufa`",
        hint: "O `ls -l` da porta mostra o grupo. Dê o grupo à conta, ou só ao serviço.",
        check:
          "[ \"$(systemctl show -p User --value estufa)\" = estufa ] && { id -nG estufa | grep -qw dialout || systemctl cat estufa | grep -Eq '^(Supplementary)?Groups?=.*dialout'; }",
      },
      {
        name: "Outra conta não lê a porta nem escreve na pasta",
        hint: "A porta fica em `root:dialout`, 660. Na pasta, só a conta do serviço escreve.",
        check:
          '[ "$(stat -c %U:%G:%a /dev/ttyUSB0)" = root:dialout:660 ] && ! runuser -u nobody -- test -w /var/lib/estufa && ! runuser -u nobody -- test -r /dev/ttyUSB0',
      },
      {
        name: "O coletor volta depois de um reinício",
        hint: "Subir agora e subir no boot são pedidos diferentes.",
        check: "systemctl is-enabled -q estufa",
      },
      {
        name: "O timer está ligado, agora e no boot",
        hint: "Depois de criar o arquivo, `daemon-reload` e `enable --now` no `.timer`.",
        check:
          "systemctl is-active -q estufa-resumo.timer && systemctl is-enabled -q estufa-resumo.timer",
      },
      {
        name: "A cada hora cheia o resumo ganha uma linha",
        hint: "Confira `OnCalendar` com `systemd-analyze calendar`. O resumo também precisa conseguir gravar na pasta.",
        check:
          "systemctl list-timers estufa-resumo.timer | grep -q ':00:00 ' || exit 1; f=/var/lib/estufa/resumo.txt; a=$(cat $f 2>/dev/null | wc -l); systemctl stop estufa; for i in 1 2 3; do sleep 3600; done; b=$(cat $f 2>/dev/null | wc -l); [ $((b - a)) = 3 ]",
      },
    ],
    solution: [
      "sudo systemctl start estufa",
      "journalctl -u estufa -n 5",
      "sudo chown estufa /var/lib/estufa",
      "sudo usermod -aG dialout estufa",
      "sudo systemctl restart estufa",
      "sudo systemctl enable estufa",
      "printf '[Unit]\\nDescription=Resumo de hora em hora\\n\\n[Timer]\\nOnCalendar=hourly\\n\\n[Install]\\nWantedBy=timers.target\\n' | sudo tee /etc/systemd/system/estufa-resumo.timer",
      "sudo systemctl daemon-reload",
      "sudo systemctl enable --now estufa-resumo.timer",
    ],
    hints: [
      "Um defeito de cada vez: suba, leia o `journalctl`, conserte, suba de novo. Um é a pasta, o outro é a porta.",
      "`sudo chown estufa /var/lib/estufa` resolve a pasta, e `sudo usermod -aG dialout estufa`, a porta. Depois, `restart`: o grupo só vale para processo novo.",
      "O timer tem três partes: `[Unit]`, `[Timer]` com `OnCalendar=hourly` e `[Install]` com `WantedBy=timers.target`. Grave com `sudo nano /etc/systemd/system/estufa-resumo.timer`.",
    ],
    explain:
      'Repare no método: cada mensagem de erro apontou um arquivo, e nenhum conserto foi `chmod 777`. Na bancada de verdade, troque `PORTA=/dev/ttyUSB0` por `/dev/estufa`, o atalho da regra do `udev`, e a troca de nomes da abertura deixa de existir. Troque também o `tail`: ligado a um `|`, ele segura o que lê até juntar 4 KB, e o que está preso se perde se o serviço parar. Com `done < "$PORTA"` no fim do laço, cada linha é gravada na hora. Antes do laço, acerte a porta: `stty -F "$PORTA" 115200 raw -echo`. Sem isso ela abre em 9600, o que chega vem trocado, e cada linha volta para a placa. E ponha `Restart=always` no serviço: se o cabo sair, o laço termina sem erro, e o `on-failure` não religa.',
  },
  recap: [
    "O número da `ttyUSB` é ordem de chegada. Identifique a placa pela série, no `dmesg`, e dê a ela um atalho com `udev`.",
    "Porta serial se abre pelo grupo dela, com `usermod -aG` e um login novo. Nunca com `chmod 666`.",
    "`command not found` depois de instalar é `PATH`: acrescente a pasta e mantenha o `$PATH` antigo.",
    "Script bom confere os argumentos, para na falha e diz pelo código de saída o que houve.",
    "O que precisa ficar no ar vira serviço. `status` e `journalctl -u` contam por que não subiu.",
    "Na rede, chave no lugar de senha, `--dry-run` antes do `rsync` e `tmux` para o que demora.",
  ],
};
