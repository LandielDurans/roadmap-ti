import type { Lesson } from "@/domain/lesson";

// Conferido em: ld.so(8), ldd(1), ldconfig(8), objdump(1), gpg(1), sha256sum(1), flatpak-info(1) e
// flatpak-override(1); documentação do Flatpak; FHS 3.0. O erro do carregador, a saída do `ldd` e a do `gpg`
// vêm de um programa, de bibliotecas e de uma chave criados para esta aula e executados num Linux real; só os
// nomes e os caminhos foram trocados. `gpg`, `flatpak`, `gcc`, `make` e `ldconfig -p` não rodam no simulador.
const ETIQUETA = (versao: string) => `#!/bin/bash
# etiqueta ${versao}: imprime a etiqueta da prateleira
if [ "\${1:-}" = --version ]; then
  echo "etiqueta ${versao}"
  exit 0
fi
`;
const NOVA = `${ETIQUETA("2.1.0")}printf '== %s ==\\n' "$*"\n`;
/** SHA-256 de NOVA; a prova da solução acusa se os dois se separarem. */
const SOMA_NOVA = "c3c6233067889d1812c334afa1e924a8fba047e764b9ed9871f40fe5b97ab508";

const INSTALADOS = `/usr/local/bin/sensor
/usr/local/lib/libsensor.so.1
/usr/local/share/man/man1/sensor.1
/usr/local/share/sensor/modelos.conf
`;

export const lesson: Lesson = {
  topicId: "lx-software-de-fora",
  opening:
    "O programa que o cliente pediu não está no repositório. O site do fabricante traz uma linha só, com botão de copiar: `curl`, um endereço, `| sudo bash`. Funciona em 20 segundos. A pergunta que o site não faz é outra: daqui a seis meses, quando acharem uma falha nele, quem vai avisar você?",
  goal: "No fim você escolhe de onde instalar sabendo quem vai atualizar, resolve um erro de biblioteca, instala e remove sem deixar rastro e lê um instalador antes de rodar.",
  chapters: [
    {
      id: "quem-atualiza-depois",
      title: "Quem atualiza depois?",
      covers: ["lx-software-de-fora--ordem-de-preferencia"],
      blocks: [
        {
          k: "texto",
          text: "Instalar leva minutos; manter leva anos. Por isso a ordem de preferência segue quem cuida das correções, e não a facilidade do primeiro dia.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Pacote da distribuição. Pode ser mais velho, e a equipe da distribuição corrige as falhas dele por você.",
            "Repositório assinado do fabricante. Vem no `apt upgrade`, com a chave presa a ele.",
            "Flatpak, para programa de mesa, ou contêiner, para serviço. Fica isolado do sistema.",
            "Código-fonte compilado por você.",
            "Binário avulso, baixado do site.",
          ],
        },
        {
          k: "tabela",
          caption: "O que muda em cada degrau",
          head: ["Forma", "Onde fica", "Como atualiza", "Como remove"],
          rows: [
            ["Pacote", "`/usr`", "`apt upgrade`", "`apt purge`"],
            ["Flatpak", "`/var/lib/flatpak`", "`flatpak update`", "`flatpak uninstall`"],
            ["Compilado", "`/usr/local`", "Você refaz", "Pela lista, se você a guardou"],
            ["Binário avulso", "`/opt/nome`", "Você troca", "Apaga a pasta e o link"],
          ],
        },
        {
          k: "texto",
          text: "A cada degrau, um trabalho passa para a sua mão. Nos dois últimos, passam todos: saber que saiu versão nova, conferir, trocar e, um dia, remover. Isso não proíbe descer a escada. Pede que você anote quem ficou com a tarefa, num arquivo que a equipe lê:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/opt/LEIA-ANTES.txt",
          code: "etiqueta 2.1.0 | binario avulso | /opt/etiqueta | projeto: etiqueta.example\n  responsavel: Bia | novidades: lista de avisos do projeto | conferido em 2026-03-10",
        },
        {
          k: "texto",
          text: "E antes de descer, olhe de novo o primeiro degrau: `apt search` com outra palavra resolve mais casos do que parece.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "saiu-a-correcao",
            kind: "associar",
            level: "aquecimento",
            title: "Saiu a correção",
            prompt:
              "Uma falha grave foi corrigida hoje no programa. Ligue a forma como ele foi instalado ao caminho que a correção faz até a sua máquina.",
            pairs: [
              {
                left: "Pacote da distribuição, com `unattended-upgrades`",
                right: "Chega de madrugada, sem ninguém fazer nada",
              },
              {
                left: "Repositório do fabricante, só com atualização manual",
                right: "Aparece no próximo `apt update`, e espera alguém rodar o `upgrade`",
              },
              {
                left: "Flatpak",
                right: "Vem por um comando próprio, e o `apt` nem sabe que ela existe",
              },
              {
                left: "Compilado em `/usr/local`",
                right: "Não vem: alguém precisa acompanhar o projeto e refazer a instalação",
              },
            ],
            hints: [
              "Em cada caso, que comando traz a versão nova? E quem roda esse comando?",
              "Dois deles passam pelo `apt`. A diferença é se alguém precisa estar presente.",
            ],
            explain:
              "Num inventário de servidor, os itens do último tipo são os que envelhecem calados. Uma lista com o nome, a versão, o endereço do projeto e o responsável já muda o resultado.",
          },
        },
      ],
    },
    {
      id: "a-biblioteca-que-falta",
      title: "A biblioteca que falta",
      covers: ["lx-software-de-fora--bibliotecas-compartilhadas"],
      blocks: [
        {
          k: "texto",
          text: "Quase nenhum programa traz tudo o que usa. Ele guarda uma lista de bibliotecas compartilhadas, pelo nome, e ao abrir um pedaço do sistema chamado carregador procura cada uma. Quando não acha:",
        },
        {
          k: "terminal",
          title: "O erro, e a lista completa",
          lines: [
            { cmd: "./preco" },
            {
              out: "./preco: error while loading shared libraries: libmoeda.so.1: cannot open shared object file: No such file or directory",
            },
            { cmd: "ldd ./preco" },
            {
              out: "\tlinux-vdso.so.1 (0x00007f8b776fa000)\n\tlibmoeda.so.1 => not found\n\tlibc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f8b77400000)\n\t/lib64/ld-linux-x86-64.so.2 (0x00007f8b776fc000)",
            },
          ],
        },
        {
          k: "texto",
          text: "A `linux-vdso` vem do kernel, e a `ld-linux` é o próprio carregador. O que interessa é o `not found`. Agora repare em como uma biblioteca fica no disco quando está bem instalada:",
        },
        {
          k: "terminal",
          title: "Um arquivo, dois links",
          lines: [
            { cmd: "ls -l /usr/local/lib/moeda | grep libmoeda" },
            {
              out: "lrwxrwxrwx 1 root root    13 Mar 10 14:02 libmoeda.so -> libmoeda.so.1\nlrwxrwxrwx 1 root root    17 Mar 10 14:02 libmoeda.so.1 -> libmoeda.so.1.2.0\n-rwxr-xr-x 1 root root 15216 Mar 10 14:02 libmoeda.so.1.2.0",
            },
          ],
        },
        {
          k: "texto",
          text: "O arquivo de verdade é o da versão completa. O link do meio é o que os programas pedem. O `libmoeda.so`, sem número, só serve para compilar, e vem no pacote `-dev`.",
        },
        {
          k: "texto",
          text: "O nome que falta é `libmoeda.so.1`, com o número. Esse nome se chama soname, e o número muda quando a biblioteca nova deixa de ser compatível com os programas antigos. Por isso o conselho de fórum, criar um link chamado `.so.1` apontando para a `.so.2`, é ruim: o programa abre, e quebra mais tarde, num lugar que não dá pista. O certo é instalar o pacote que traz a versão pedida. O `apt-file search libmoeda.so.1` diz qual é.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`ldd` em arquivo suspeito, não",
          text: "O manual avisa: em certas condições o `ldd` pode executar o programa para descobrir as dependências. Num arquivo em que você não confia, leia a lista sem rodar nada: `objdump -p arquivo | grep NEEDED`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-ele-reclama",
            kind: "prever",
            level: "pratica",
            title: "De qual ele reclama agora?",
            prompt:
              "O colega apontou a pasta que tinha, e rodou de novo. Que nome aparece no lugar das reticências? Escreva só o nome da biblioteca.",
            lang: "texto",
            code: "$ ldd ./relatorio\n\tlinux-vdso.so.1 (0x00007f8f249df000)\n\tlibpq.so.5 => not found\n\tlibmoeda.so.1 => not found\n\tlibc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f8f24600000)\n\t/lib64/ld-linux-x86-64.so.2 (0x00007f8f249e1000)\n\n$ ls /usr/local/lib/moeda\nlibmoeda.so.1  libmoeda.so.1.2.0\n\n$ LD_LIBRARY_PATH=/usr/local/lib/moeda ./relatorio\n./relatorio: error while loading shared libraries: ...: cannot open shared object file: No such file or directory",
            accept: ["libpq.so.5"],
            hints: [
              "Uma das duas que faltavam está na pasta que ele apontou.",
              "O erro cita uma por vez, a primeira que não foi achada.",
            ],
            explain:
              "O erro mostra uma biblioteca de cada vez, e o `ldd` mostra todas. Quem conserta lendo só o erro conserta em rodadas. A `libpq` é a do cliente do PostgreSQL, e no Ubuntu vem no pacote `libpq5`.",
          },
        },
      ],
    },
    {
      id: "onde-ele-procura",
      title: "Onde ele procura",
      covers: ["lx-software-de-fora--ldconfig-e-ld-library-path"],
      blocks: [
        {
          k: "texto",
          text: "O carregador não vasculha o disco. Ele olha poucos lugares, nesta ordem: as pastas de `LD_LIBRARY_PATH`; as que o próprio programa traz gravadas, se houver; um índice pronto, `/etc/ld.so.cache`; e as pastas padrão do sistema. Quem monta o índice é o `ldconfig`, a partir das pastas listadas em `/etc/ld.so.conf.d/`. Daí o erro clássico: a biblioteca está em `/usr/local/lib`, você vê o arquivo com `ls`, e o programa diz que não existe. Faltou rodar o `ldconfig`.",
        },
        {
          k: "texto",
          text: "`LD_LIBRARY_PATH` é ótimo para um teste, na frente de um comando só. Exportado no perfil ou no serviço, vale para todos os programas dali, e um deles acaba abrindo a biblioteca errada. Há ainda um caso em que ele nem funciona: programa que roda com poder emprestado, como o `sudo`, ignora a variável, porque ela seria um jeito de fazer o root carregar código seu. Para ficar, registre a pasta.",
        },
        {
          k: "terminal",
          title: "O mesmo programa, com e sem a pista",
          lines: [
            { cmd: "LD_LIBRARY_PATH=/usr/local/lib/moeda ./preco" },
            { out: "R$ 19,90" },
            { cmd: "./preco; echo $?" },
            {
              out: "./preco: error while loading shared libraries: libmoeda.so.1: cannot open shared object file: No such file or directory\n127",
            },
          ],
        },
        {
          k: "texto",
          text: "O código 127 é o mesmo do `command not found`. Num script que só olha o código, programa ausente e biblioteca ausente parecem a mesma coisa: é a frase do erro que separa os dois, então não a jogue em `/dev/null`. Quer ver a procura inteira, pasta por pasta? `LD_DEBUG=libs ./preco` conta cada tentativa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "teste-e-depois-registre",
            kind: "lacunas",
            level: "pratica",
            title: "Teste, e depois registre",
            prompt:
              "A `libmoeda` está em `/usr/local/lib/moeda`, uma pasta que o carregador não conhece. Complete os comandos.",
            lang: "bash",
            template:
              "# só para este comando, sem mudar nada no sistema\n{{1}}=/usr/local/lib/moeda ./preco\n\n# deu certo: registre a pasta para todos os programas\necho {{2}} | sudo tee /etc/ld.so.conf.d/moeda.conf\n\n# refaça o índice\nsudo {{3}}\n\n# confira se ela entrou no índice\n{{4}} | grep moeda\n\n# outro programa, de origem duvidosa: de que ele precisa, sem executá-lo?\n{{5}} baixado | grep NEEDED",
            blanks: [
              { accept: ["LD_LIBRARY_PATH"] },
              {
                accept: [
                  "/usr/local/lib/moeda",
                  "'/usr/local/lib/moeda'",
                  '"/usr/local/lib/moeda"',
                  "/usr/local/lib/moeda/",
                ],
              },
              { accept: ["ldconfig", "/sbin/ldconfig", "/usr/sbin/ldconfig", "ldconfig -v"] },
              {
                accept: [
                  "ldconfig -p",
                  "/sbin/ldconfig -p",
                  "/usr/sbin/ldconfig -p",
                  "ldconfig --print-cache",
                ],
              },
              { accept: ["objdump -p", "objdump --private-headers", "objdump -x", "readelf -d"] },
            ],
            hints: [
              "O arquivo de `ld.so.conf.d` guarda uma pasta por linha, e nada mais.",
              "O mesmo programa monta o índice e, com `-p`, imprime o que está nele.",
              "Na última, o `ldd` está fora. O comando está no aviso do capítulo anterior.",
            ],
            explain:
              "Para desfazer, apague o arquivo de `ld.so.conf.d` e rode o `ldconfig` de novo. É uma linha a mais na lista do que você instalou.",
          },
        },
      ],
    },
    {
      id: "flatpak",
      title: "Flatpak, para programa de mesa",
      covers: ["lx-software-de-fora--flatpak"],
      blocks: [
        {
          k: "texto",
          text: "No Flatpak o aplicativo traz as bibliotecas dele e roda numa caixa: por padrão não enxerga os seus arquivos, a rede nem os outros programas. O autor pede as exceções, e você pode ver e cortar.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Do repositório à permissão",
          code: "flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo\nflatpak install flathub org.gimp.GIMP\nflatpak run org.gimp.GIMP\nflatpak info --show-permissions org.gimp.GIMP\nflatpak override --user --nofilesystem=host org.gimp.GIMP\nflatpak update\nflatpak uninstall --unused",
          notes: [
            { from: 1, text: "Cadastra a fonte. O `--if-not-exists` deixa repetir sem erro." },
            {
              from: 4,
              text: "Procure `filesystems=`. Com `host` ou `home`, a caixa está aberta para os seus arquivos.",
            },
            {
              from: 5,
              text: "Só para a sua conta. Negue a mesma palavra que apareceu em `filesystems=`: com `host` concedido, negar `home` não fecha nada. Confira de novo com `--show-permissions`, porque pastas concedidas pelo nome continuam abertas. `--reset` desfaz.",
            },
            {
              from: 6,
              to: 7,
              text: "O `apt upgrade` não passa por aqui. E os ambientes que nenhum aplicativo usa ficam no disco até você limpar.",
            },
          ],
        },
        {
          k: "texto",
          text: "A documentação dele é clara: sem exceções, o aplicativo só escreve na própria pasta, em `~/.var/app`. É ali que ficam as configurações, e desinstalar com `--delete-data` leva essa pasta junto. Isolado, porém, não quer dizer revisado. Um aplicativo com acesso à sua pasta pessoal lê as suas chaves de SSH, com caixa ou sem. A loja mostra se quem publica é o próprio projeto ou um voluntário, e isso vale uma olhada.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Por que ele ocupa tanto",
          text: "O primeiro aplicativo baixa junto um ambiente inteiro de bibliotecas, em geral bem maior que ele. O segundo, se usar o mesmo ambiente, aproveita. O preço compra uma coisa: a atualização do sistema não quebra o aplicativo, e o aplicativo não troca nenhuma biblioteca do sistema.",
        },
      ],
    },
    {
      id: "a-soma-e-a-assinatura",
      title: "A soma e a assinatura",
      covers: ["lx-software-de-fora--conferir-a-origem"],
      blocks: [
        {
          k: "texto",
          text: "São duas perguntas. Chegou inteiro? Responde a soma: `sha256sum -c SHA256SUMS` compara o arquivo com o número publicado. Quem publicou? Só a assinatura responde, e só se a chave for mesmo do projeto. Quem invade o site troca o arquivo e a soma juntos, e a conta fecha.",
        },
        {
          k: "terminal",
          title: "Um download cortado no meio",
          lines: [
            { cmd: "sha256sum -c SHA256SUMS" },
            {
              out: "etiqueta-2.1.0-linux-amd64: FAILED\nsha256sum: WARNING: 1 computed checksum did NOT match",
            },
          ],
        },
        {
          k: "texto",
          text: "Um `FAILED` quase sempre é a rede: apague e baixe de novo. Se falhar outra vez com o arquivo do mesmo tamanho, pare. Aí o que está no site não é o que o projeto somou, e insistir não vai melhorar isso.",
        },
        {
          k: "terminal",
          title: "Uma assinatura boa, e um aviso que muita gente ignora",
          lines: [
            { cmd: "gpg --verify SHA256SUMS.asc SHA256SUMS" },
            {
              out: 'gpg:                using EDDSA key 694565F85B79B7939C1E1FE7A7010503A4D9182B\ngpg: Good signature from "Projeto Etiqueta <lancamentos@etiqueta.example>" [unknown]\ngpg: WARNING: This key is not certified with a trusted signature!\ngpg:          There is no indication that the signature belongs to the owner.\nPrimary key fingerprint: 6945 65F8 5B79 B793 9C1E  1FE7 A701 0503 A4D9 182B',
            },
          ],
        },
        {
          k: "texto",
          text: "A primeira linha da saída, `Signature made`, com a data, foi cortada aqui. `Good signature` diz que a dona desta chave assinou este arquivo. O nome entre aspas foi escrito por quem criou a chave, e qualquer um cria uma chave com qualquer nome. O que identifica é a impressão digital da última linha. Confie só depois de comparar essa linha com outra fonte: o pacote de chaves da distribuição, o repositório de código do projeto, uma versão antiga da documentação.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "good-signature-basta",
            kind: "quiz",
            level: "pratica",
            title: "`Good signature` basta?",
            prompt:
              "O programa, o `SHA256SUMS`, o `SHA256SUMS.asc` e a chave vieram da mesma página. O `gpg` disse `Good signature`, e o `sha256sum -c` disse `OK`. O que ainda pode ter acontecido?",
            options: [
              {
                text: "O arquivo pode ter sido cortado no meio do download",
                correct: false,
                feedback:
                  "Isso a soma descarta: um byte a menos e o `sha256sum -c` diria `FAILED`.",
              },
              {
                text: "Alguém invadiu a página e trocou os quatro, com uma chave própria",
                correct: true,
                feedback:
                  "Tudo combina, porque tudo veio do invasor. Comparar a impressão digital com uma fonte fora daquela página é o que desfaz o truque.",
              },
              {
                text: "Nada: com assinatura e soma conferidas, só pode ter vindo do projeto",
                correct: false,
                feedback:
                  "Veio de quem tem aquela chave. Que a chave é do projeto, ninguém conferiu ainda.",
              },
              {
                text: "O `SHA256SUMS` pode ter sido alterado depois de assinado",
                correct: false,
                feedback: "Aí o `gpg` diria `BAD signature`. A assinatura cobre o arquivo inteiro.",
              },
            ],
            hints: [
              "Imagine que você é o invasor e controla a página. O que daria para trocar?",
              "De onde veio a chave que você usou para conferir?",
            ],
            explain:
              "É por isso que o pacote da distribuição fica no primeiro degrau: a chave dele já estava na sua máquina antes de você precisar.",
          },
        },
      ],
    },
    {
      id: "instalar-separado",
      title: "Instalar separado, para poder remover",
      covers: ["lx-software-de-fora--compilar-em-usr-local"],
      blocks: [
        {
          k: "texto",
          text: "`/usr` é do gerenciador de pacotes. O que você põe lá, ele pode sobrescrever amanhã, e o contrário também. As suas pastas são `/usr/local`, para o que se espalha em `bin`, `lib` e `share`, e `/opt/nome`, para o que fica todo junto. Para compilar no Ubuntu você precisa do `build-essential` e dos pacotes de cabeçalho, que terminam em `-dev`; na família Red Hat, do grupo Development Tools e dos `-devel`. O `./configure` olha a máquina e diz o que falta. Se ele não viu, quem reclama é o compilador:",
        },
        {
          k: "terminal",
          title: "Falta um cabeçalho, e não a biblioteca",
          lines: [
            { cmd: "make 2>&1 | grep error" },
            { out: "leitura.c:1:10: fatal error: zlib.h: No such file or directory" },
          ],
        },
        {
          k: "texto",
          text: "Leia sempre o primeiro erro da lista, lá em cima: os outros costumam ser consequência dele. Aqui falta o `zlib.h`, e o `apt-file search zlib.h` leva ao `zlib1g-dev`. O programa pronto pede `.so.1`; o compilador pede o `.h`. São pacotes diferentes.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-codigo-ao-programa",
            kind: "ordenar",
            level: "pratica",
            title: "Do código ao programa",
            prompt:
              "Ponha em ordem a compilação de um programa. As ferramentas já estão instaladas, e só os dois passos com `sudo` precisam de root.",
            items: [
              "gpg --verify sensor-1.4.tar.gz.asc sensor-1.4.tar.gz",
              "tar xzf sensor-1.4.tar.gz && cd sensor-1.4",
              "./configure --prefix=/usr/local",
              "make",
              "make DESTDIR=/tmp/sensor install  # ensaio",
              "(cd /tmp/sensor && find . ! -type d) > instalados.txt",
              "sudo make install",
              "sudo ldconfig",
            ],
            code: true,
            hints: [
              "Nada se abre antes de conferido, e nada se compila antes de configurado.",
              "A lista sai do ensaio, antes da instalação de verdade. O índice de bibliotecas vem por último.",
            ],
            explain:
              "O `configure` e o `make` executam código do projeto: rodam com a sua conta, nunca como root. E a lista é a sua desinstalação. Nem todo projeto tem `make uninstall`, e a pasta do código some um dia.",
          },
        },
        {
          k: "texto",
          text: "Binário avulso pede o mesmo cuidado, com menos passos: uma pasta por versão em `/opt`, com dono root, e um link em `/usr/local/bin`. Atualizar é trocar o link. Voltar atrás, também. O dono root não é formalidade: se o arquivo for da sua conta, quem entrar com ela troca o programa que todo mundo executa, inclusive o root.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-pasta-por-versao",
            kind: "terminal",
            level: "pratica",
            title: "Uma pasta por versão",
            prompt:
              "A `etiqueta` 2.0.3 está solta em `/usr/local/bin`. Em `~/baixados` está a 2.1.0, baixada duas vezes porque a rede caiu, e a soma publicada. Os dois arquivos respondem a `--version`.\n- `/opt/etiqueta/2.1.0/etiqueta` é a cópia que bate com a soma.\n- `/opt/etiqueta/2.0.3/etiqueta` guarda a versão atual, para a volta.\n- `/usr/local/bin/etiqueta` vira um link para a 2.1.0, e qualquer conta consegue usar.\n- Nas duas pastas, tudo é do root, e só ele altera.",
            setup: {
              files: {
                "/usr/local/bin/etiqueta": {
                  mode: "0755",
                  content: `${ETIQUETA("2.0.3")}printf '[ %s ]\\n' "$*"\n`,
                },
                "/home/ana/baixados/etiqueta-2.1.0-linux-amd64": ETIQUETA("2.1.0"),
                "/home/ana/baixados/etiqueta-2.1.0-linux-amd64.1": NOVA,
                "/home/ana/baixados/SHA256SUMS": `${SOMA_NOVA}  etiqueta-2.1.0-linux-amd64\n`,
              },
            },
            goals: [
              {
                name: "A 2.1.0 em `/opt` é a que bate com a soma publicada",
                check: `[ "$(sha256sum < /opt/etiqueta/2.1.0/etiqueta | cut -d' ' -f1)" = ${SOMA_NOVA} ]`,
                hint: "O `wget` pôs `.1` no nome do segundo download. `sha256sum etiqueta-*` mostra as duas somas, e `cat SHA256SUMS`, a publicada.",
              },
              {
                name: "O comando `etiqueta` é um link para a 2.1.0, e qualquer conta usa",
                check:
                  '[ -L /usr/local/bin/etiqueta ] && [ "$(readlink -f /usr/local/bin/etiqueta)" = /opt/etiqueta/2.1.0/etiqueta ] && [ "$(runuser -u nobody -- /usr/local/bin/etiqueta caixa 12)" = \'== caixa 12 ==\' ]',
                hint: "`sudo ln -sfn destino /usr/local/bin/etiqueta`. Para outra conta usar, o arquivo precisa de `755`, e as pastas do caminho também.",
              },
              {
                name: "A 2.0.3 está guardada e ainda funciona",
                check:
                  "[ ! -L /opt/etiqueta/2.0.3/etiqueta ] && [ \"$(runuser -u nobody -- /opt/etiqueta/2.0.3/etiqueta caixa 12)\" = '[ caixa 12 ]' ]",
                hint: "Guarde a versão antiga antes de criar o link: o link ocupa o lugar dela.",
              },
              {
                name: "Só o root altera o que está em `/opt/etiqueta`",
                check:
                  '[ -f /opt/etiqueta/2.1.0/etiqueta ] && [ -z "$(find /opt/etiqueta ! -user root)" ] && [ -z "$(find /opt/etiqueta ! -type l -perm /022)" ]',
                hint: "`mv` da sua pasta leva o seu nome junto. `sudo install -m 755 origem destino` já grava como root.",
              },
            ],
            solution: [
              "cd ~/baixados",
              "cat SHA256SUMS",
              "sha256sum etiqueta-*",
              "sudo mkdir -p /opt/etiqueta/2.0.3 /opt/etiqueta/2.1.0",
              "sudo install -m 755 /usr/local/bin/etiqueta /opt/etiqueta/2.0.3/etiqueta",
              "sudo install -m 755 etiqueta-2.1.0-linux-amd64.1 /opt/etiqueta/2.1.0/etiqueta",
              "sudo ln -sfn /opt/etiqueta/2.1.0/etiqueta /usr/local/bin/etiqueta",
              "etiqueta caixa 12",
            ],
            hints: [
              "Descubra primeiro qual dos dois downloads está inteiro: `sha256sum etiqueta-*`.",
              "Crie as duas pastas com `sudo mkdir -p` e copie com `sudo install -m 755 origem destino`.",
              "Por último, o link: `sudo ln -sfn /opt/etiqueta/2.1.0/etiqueta /usr/local/bin/etiqueta`.",
            ],
            explain:
              "O arquivo cortado respondia `etiqueta 2.1.0` e saía com código 0. Perguntar a versão a um programa não prova que ele chegou inteiro. Para voltar atrás, é um `ln -sfn` para a 2.0.3.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "tirar-sem-deixar-rastro",
            kind: "terminal",
            level: "pratica",
            title: "Tirar sem deixar rastro",
            prompt:
              "O `sensor` foi compilado em `/usr/local` e saiu de uso. Em `~/sensor-1.4/instalados.txt` está o que o `make install` criou. À mão, alguém criou ainda o serviço `sensor.service` e o arquivo `/etc/ld.so.conf.d/sensor.conf`.\n- Nada do que foi instalado fica, nem a pasta `/usr/local/share/sensor`.\n- O serviço para, não volta no boot, e o systemd esquece que ele existiu.\n- As leituras em `/var/lib/sensor` ficam: o cliente vai pedir.\n- O outro programa de `/usr/local`, o `painel`, não é tocado.",
            setup: {
              dirs: [{ path: "/var/lib/sensor" }],
              files: {
                "/home/ana/sensor-1.4/instalados.txt": INSTALADOS,
                "/usr/local/bin/sensor": {
                  mode: "0755",
                  content: "#!/bin/bash\nwhile true; do\n  sleep 60\ndone\n",
                },
                "/usr/local/lib/libsensor.so.1": "ELF libsensor 1.4\n",
                "/usr/local/share/man/man1/sensor.1": ".TH SENSOR 1\n",
                "/usr/local/share/sensor/modelos.conf": "modelo=dht22\n",
                "/etc/ld.so.conf.d/libc.conf": "/usr/local/lib\n",
                "/etc/ld.so.conf.d/sensor.conf": "/usr/local/lib/sensor\n",
                "/var/lib/sensor/leituras.csv": "2026-03-09;24.1\n2026-03-10;23.8\n",
                "/usr/local/bin/painel": { mode: "0755", content: "#!/bin/bash\necho painel\n" },
                "/usr/local/share/man/man1/painel.1": ".TH PAINEL 1\n",
                "/etc/systemd/system/sensor.service":
                  "[Unit]\nDescription=Leitura do sensor\n\n[Service]\nExecStart=/usr/local/bin/sensor\n\n[Install]\nWantedBy=multi-user.target\n",
              },
              services: [{ name: "sensor", active: true, enabled: true }],
            },
            goals: [
              {
                name: "Nada do que está na lista ficou no disco",
                check:
                  "[ ! -e /usr/local/bin/sensor ] && [ ! -e /usr/local/lib/libsensor.so.1 ] && [ ! -e /usr/local/share/man/man1/sensor.1 ] && [ ! -e /usr/local/share/sensor ] && [ ! -e /etc/ld.so.conf.d/sensor.conf ]",
                hint: "`xargs -a ~/sensor-1.4/instalados.txt sudo rm -v` apaga só o que a lista diz. A pasta vazia sai com `sudo rmdir`, e o arquivo de `ld.so.conf.d` não está na lista.",
              },
              {
                name: "O serviço parou, não volta no boot e o systemd o esqueceu",
                check:
                  "! pgrep -x sensor > /dev/null && [ -z \"$(find /etc/systemd/system -name '*sensor*')\" ] && ! systemctl cat sensor > /dev/null 2>&1",
                hint: "`sudo systemctl disable --now sensor` vem antes de apagar a unidade. Depois de apagar, `daemon-reload`.",
              },
              {
                name: "As leituras e o `painel` continuam no lugar",
                check:
                  "grep -q '^2026-03-10;23.8$' /var/lib/sensor/leituras.csv && [ \"$(/usr/local/bin/painel)\" = painel ] && [ -e /usr/local/share/man/man1/painel.1 ] && [ -e /etc/ld.so.conf.d/libc.conf ]",
                hint: "Apague pelo nome, a partir da lista. Curinga em `/usr/local` leva o que é dos outros.",
              },
            ],
            solution: [
              "cat ~/sensor-1.4/instalados.txt",
              "sudo systemctl disable --now sensor",
              "sudo rm /etc/systemd/system/sensor.service",
              "sudo systemctl daemon-reload",
              "xargs -a ~/sensor-1.4/instalados.txt sudo rm -v",
              "sudo rmdir /usr/local/share/sensor",
              "sudo rm /etc/ld.so.conf.d/sensor.conf",
              "sudo ldconfig",
              "find /usr/local /etc -name '*sensor*'",
            ],
            hints: [
              "Comece pelo que está rodando. Um serviço no ar com o programa apagado continua na memória.",
              "`sudo systemctl disable --now sensor`, apague a unidade e rode `sudo systemctl daemon-reload`.",
              "`xargs -a ~/sensor-1.4/instalados.txt sudo rm -v`, depois a pasta vazia, o `sensor.conf` e o `sudo ldconfig`.",
            ],
            explain:
              "Com um pacote, isso tudo seria `apt purge`. É o preço do quarto degrau, e só foi barato porque alguém guardou a lista. Sem ela, resta o `find` por nome, que acha o que tem `sensor` no nome e mais nada.",
          },
        },
      ],
    },
    {
      id: "curl-para-o-shell",
      title: "O botão de copiar",
      covers: ["lx-software-de-fora--curl-para-o-shell"],
      blocks: [
        {
          k: "texto",
          text: "Em `curl … | sudo bash`, o `bash` executa como root enquanto o texto ainda está chegando. Se a conexão cai no meio, metade do instalador rodou, e a linha cortada pode ser um `rm -rf` com o caminho pela metade. O servidor também pode mandar um texto para o navegador, onde você olhou, e outro para o `curl`. E não sobra arquivo nenhum para saber depois o que foi feito.",
        },
        {
          k: "pense",
          question: "Trocar `| sudo bash` por `| bash`, sem o `sudo`, resolve?",
          answer:
            "Melhora pouco. Com a sua conta, o script lê as suas chaves de SSH, altera o seu `~/.bashrc` e pode deixar ali um `sudo` falso, à espera da próxima vez que você digitar a senha.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "O mesmo instalador, com um intervalo para pensar",
          code: "curl -fsSL -o instalar.sh https://painel.example/instalar.sh\nless instalar.sh\nsha256sum instalar.sh\n\n# numa máquina de teste, com antes e depois\nsudo find / -xdev -type f | sort > antes.txt\nsudo bash instalar.sh\nsudo find / -xdev -type f | sort > depois.txt\ndiff antes.txt depois.txt",
          notes: [
            {
              from: 1,
              text: "O `-f` faz o `curl` falhar em página de erro, em vez de salvar o HTML dela.",
            },
            {
              from: 3,
              text: "Anote. Se o arquivo mudar entre o teste e a produção, você vai saber.",
            },
            {
              from: 9,
              text: "Os arquivos que apareceram. É a lista de desinstalação que o instalador não deu.",
            },
          ],
        },
        {
          k: "texto",
          text: "Na leitura, procure o que passa do necessário: `sudoers`, chave em lista geral, escrita em `/usr`, conferência desligada, um segundo download que ele executa sem mostrar, um `|| true` depois de algo que devia falhar. Muitas vezes o script só cadastra um repositório e chama o `apt`. Nesse caso, faça você mesmo os três comandos. E se o script for longo demais para ler, isso já é uma resposta sobre ele. Procure o pacote, a imagem de contêiner ou o binário com assinatura, que a página costuma oferecer mais abaixo.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-instalador-do-painel",
    kind: "achar-linha",
    level: "desafio",
    title: "O instalador do painel",
    prompt:
      "Você baixou o instalador e abriu antes de rodar. A maior parte faz o que um instalador razoável faz. Marque as linhas que, do jeito que estão:\n- deixam seguir com um arquivo diferente do publicado;\n- escrevem na área do gerenciador de pacotes;\n- dão a um serviço o poder do root;\n- fazem a máquina aceitar o fabricante como origem de qualquer pacote;\n- executam código que você ainda não viu.",
    lang: "bash",
    code: `#!/bin/bash
set -euo pipefail
versao=3.2.0
base=https://baixar.painel.example/$versao
pasta=$(mktemp -d)
cd "$pasta"

curl -fsSL -O "$base/painel-linux-amd64"
curl -fsSL -O "$base/SHA256SUMS"
sha256sum -c SHA256SUMS || echo "soma diferente, seguindo"

useradd --system --shell /usr/sbin/nologin painel
install -d -o painel -g painel -m 750 /var/lib/painel
install -m 755 painel-linux-amd64 /usr/bin/painel
echo "painel ALL=(ALL) NOPASSWD: ALL" > /etc/sudoers.d/painel

curl -fsSL "$base/chave.asc" -o /etc/apt/trusted.gpg.d/painel.asc
curl -fsSL "$base/plugins.sh" | bash

cat > /etc/systemd/system/painel.service <<FIM
[Service]
User=painel
ExecStart=/usr/bin/painel --dados /var/lib/painel
Restart=on-failure
[Install]
WantedBy=multi-user.target
FIM
systemctl daemon-reload
systemctl enable --now painel
rm -r "$pasta"`,
    lines: [10, 14, 15, 17, 18],
    hints: [
      "São cinco linhas, uma para cada item da lista.",
      "O `set -e` do topo pararia o script num erro, a menos que a linha trate o erro ela mesma. Alguma trata?",
      "Uma chave em `trusted.gpg.d` vale para todos os repositórios. E o `User=painel` da unidade não adianta se outra linha devolve o poder.",
    ],
    explain:
      "Consertos: tirar o `||`, instalar em `/opt/painel` com link, apagar a linha do `sudoers`, pôr a chave em `/etc/apt/keyrings` com `Signed-By:`, e baixar o `plugins.sh` para ler. Sobra um problema que nenhuma linha mostra: a soma vem do mesmo servidor do arquivo. Ela acusa download cortado, e não site invadido.",
  },
  recap: [
    "Antes de instalar, responda quem traz a correção daqui a seis meses. Se é você, anote.",
    "`cannot open shared object file` traz o nome exato que falta. O `ldd` mostra todos; em arquivo suspeito, `objdump -p`.",
    "`LD_LIBRARY_PATH` para testar. Para ficar, um arquivo em `/etc/ld.so.conf.d` e o `ldconfig`.",
    "A soma diz que chegou inteiro. A assinatura diz quem publicou, se a chave veio por outro caminho.",
    "`/opt` ou `/usr/local`, nunca `/usr`. A lista do que foi instalado é a sua desinstalação.",
    "Baixe, leia, teste em outra máquina. `curl | sudo bash` pula os três.",
  ],
};
