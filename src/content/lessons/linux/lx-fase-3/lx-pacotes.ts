import type { Lesson } from "@/domain/lesson";

// Conferido em: apt(8), apt-get(8), apt-mark(8), apt-file(1), sources.list(5), dpkg(1), unattended-upgrade(8)
// e needrestart(1) do Ubuntu 24.04; código do apt e do dpkg (textos das listas e da pergunta sobre
// configuração); dnf(8) e plugins versionlock e needs-restarting (DNF 4), dnf5-automatic(8); rpm(8) e o manual
// de spec do RPM; zypper(8) do openSUSE Leap 16. A saída dos blocos vem do simulador. Dois limites dele:
// `dpkg-query -f=` mostra um `=` a mais, e `apt install` de um pacote travado o atualiza. A aula não usa nenhum.

/** Versão instalada, pela terceira coluna do `dpkg -l`. */
const versao = (nome: string) => `[ "$(dpkg -l ${nome} | tail -1 | awk '{print $3}')" =`;

export const lesson: Lesson = {
  topicId: "lx-pacotes",
  opening:
    "Toda segunda-feira você roda `sudo apt update` no servidor. Ele baixa uma porção de coisas, escreve `Reading state information... Done` e termina sem erro. Faz isso há um ano, com disciplina. Hoje chegou o relatório da auditoria: nenhum pacote foi atualizado desde a instalação. O comando nunca falhou, e nunca fez o que você achava.",
  goal: "No fim você atualiza um servidor sabendo o que vai mudar, descobre de quem é um arquivo e se mexeram nele, trava uma versão com prazo e volta atrás, nas famílias Debian e Red Hat.",
  chapters: [
    {
      id: "a-lista-e-o-pacote",
      title: "A lista e o pacote",
      covers: ["lx-pacotes--pacote-repositorio-e-indice"],
      blocks: [
        {
          k: "texto",
          text: "Um pacote é um arquivo com os programas dentro, mais uma ficha: nome, versão, de que outros pacotes ele depende, e scripts que rodam ao instalar e ao remover. Esses scripts rodam como root: ao instalar, você entrega o servidor por alguns segundos a quem fez o pacote.",
        },
        {
          k: "texto",
          text: "São dois andares. `dpkg` e `rpm` cuidam do arquivo que já está no disco e do registro do que foi instalado. `apt` e `dnf` ficam por cima: conhecem os repositórios, resolvem as dependências e chamam os de baixo. Por isso um `.deb` baixado se instala com `sudo apt install ./programa.deb`, com o `./`: o `dpkg -i` não busca as dependências que faltam.",
        },
        {
          k: "tabela",
          caption: "Lista e programa, em cada família",
          head: ["O que acontece", "`apt`", "`dnf`"],
          rows: [
            ["Baixar a lista do que existe", "`apt update`", "Sozinho, quando a lista vence"],
            ["Ver o que há de novo", "`apt list --upgradable`", "`dnf check-update`"],
            ["Instalar as versões novas", "`apt upgrade`", "`dnf upgrade`, que faz os dois passos"],
          ],
        },
        {
          k: "texto",
          text: "O `apt upgrade` trabalha com a lista que estiver no disco. Se ela tem um ano, ele responde com toda a calma que não há nada a fazer. Por isso, no Debian e no Ubuntu, os dois comandos andam juntos: `sudo apt update && sudo apt upgrade`.",
        },
        {
          k: "texto",
          text: "O número da versão também se lê em partes. Em `8.5.0-2ubuntu10.4`, `8.5.0` é a versão do projeto e o resto conta as revisões da distribuição. Numa distribuição estável, a correção de segurança costuma chegar só nesse resto: o conserto é trazido para a versão antiga, sem as novidades. Então um relatório que reprova o servidor só porque existe um `curl` mais novo no site do projeto pode estar errado. Quem responde é a página de segurança da distribuição.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-versao-esta-instalada",
            kind: "prever",
            level: "aquecimento",
            title: "Que versão está instalada?",
            prompt:
              "A máquina tem o `curl` na versão `8.5.0-2ubuntu10`. O repositório publicou a `8.5.0-2ubuntu10.4`. O `awk` mostra só a versão instalada. O que aparece na tela?",
            lang: "bash",
            code: "apt-cache policy curl | awk '/Installed/ {print $2}'\nsudo apt update > /dev/null 2>&1\napt-cache policy curl | awk '/Installed/ {print $2}'\nsudo apt upgrade -y > /dev/null 2>&1\napt-cache policy curl | awk '/Installed/ {print $2}'",
            accept: ["8.5.0-2ubuntu10\n8.5.0-2ubuntu10\n8.5.0-2ubuntu10.4"],
            hints: [
              "São três linhas, uma por `apt-cache`.",
              "O `update` mexe na lista, e não no programa.",
            ],
            explain:
              "É a história da abertura em três linhas. O `apt update` avisa no fim, em inglês: `5 packages can be upgraded`. Ninguém lê a última linha de um comando que dá certo.",
          },
        },
      ],
    },
    {
      id: "leia-antes-do-y",
      title: "Leia antes do Y",
      covers: ["lx-pacotes--buscar-instalar-remover"],
      blocks: [
        {
          k: "texto",
          text: "`apt search` procura por palavra e `apt show` conta o que é, de onde vem e quanto ocupa. No `dnf`, `search` e `info`. Para tirar, há duas forças no Debian: `apt remove` apaga o programa e deixa a configuração em `/etc`; `apt purge` leva os dois. Reinstalar depois de um `remove` traz a configuração antiga de volta, e isso explica muito defeito que sobrevive à reinstalação.",
        },
        {
          k: "terminal",
          title: "Remover, e o que fica",
          lines: [
            { cmd: "sudo apt remove -y nginx > /dev/null 2>&1" },
            { cmd: "dpkg -l nginx | tail -1" },
            {
              out: "rc  nginx          1.24.0-2ubuntu7 amd64        small, powerful, scalable web/proxy server",
            },
            { cmd: "ls /etc/nginx" },
            {
              out: "conf.d      modules-enabled  proxy_params     sites-enabled\nmime.types  nginx.conf       sites-available",
            },
          ],
        },
        {
          k: "texto",
          text: "O `rc` no começo diz isso: removido, com configuração. E `ii` é instalado. Antes de qualquer mudança que mexa em mais do que você pediu, o gerenciador mostra a lista completa e pergunta. Essa lista é o último momento em que desistir sai de graça.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Quem pediu este pacote?",
          text: "O gerenciador lembra o que você pediu e o que veio junto, como dependência. `apt-mark showmanual` lista os pedidos. `sudo apt autoremove`, no Debian, e `sudo dnf autoremove`, na família Red Hat, tiram as dependências que ninguém usa mais. Leia essa lista também: um programa que chegou de carona e hoje é importante para você aparece nela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-de-apertar-y",
            kind: "achar-linha",
            level: "pratica",
            title: "Antes de apertar Y",
            prompt:
              "Num servidor em produção, você pediu só o `painel-metricas`, de um repositório novo. Marque as linhas com nomes de pacotes que fazem a resposta ser `n`. Marque a linha dos nomes, e não o título acima dela.",
            lang: "texto",
            code: "$ sudo apt install painel-metricas\nThe following packages were automatically installed and are no longer required:\n  libfcgi-bin\nThe following packages will be REMOVED:\n  nginx postgresql-16\nThe following NEW packages will be installed:\n  libmetricas2 painel-metricas\nThe following packages will be upgraded:\n  jq\nThe following packages will be DOWNGRADED:\n  openssl\n1 upgraded, 2 newly installed, 1 downgraded, 2 to remove and 0 not upgraded.\nWARNING: The following packages cannot be authenticated!\n  libmetricas2 painel-metricas\nDo you want to continue? [Y/n]",
            lines: [5, 11, 14],
            hints: [
              "Dependência nova e atualização pequena são normais. O que não é?",
              "Uma lista tira o que está no ar, outra volta uma versão, e a terceira diz que ninguém conferiu a assinatura.",
            ],
            explain:
              "Um pacote que remove o servidor web e o banco foi feito para outra versão da distribuição. A frase sobre autenticação é a mais grave das três: sem assinatura conferida, o conteúdo pode ser de qualquer um.",
          },
        },
      ],
    },
    {
      id: "de-quem-e-este-arquivo",
      title: "De quem é este arquivo?",
      covers: ["lx-pacotes--de-quem-e-este-arquivo"],
      blocks: [
        {
          k: "tabela",
          caption: "Três perguntas, duas famílias",
          head: ["Pergunta", "Debian e Ubuntu", "Red Hat"],
          rows: [
            ["De que pacote é este arquivo?", "`dpkg -S /usr/bin/ssh`", "`rpm -qf /usr/bin/ssh`"],
            ["Que arquivos ele trouxe?", "`dpkg -L nome`", "`rpm -ql nome`"],
            ["O que mudou desde a instalação?", "`dpkg -V nome`", "`rpm -V nome`"],
            [
              "Que pacote traria este comando?",
              "`apt-file search bin/jq`",
              "`dnf provides '*/bin/jq'`",
            ],
          ],
        },
        {
          k: "texto",
          text: "A última linha é para o que ainda não está na máquina. O `apt-file` se instala à parte e pede um `sudo apt-file update` antes. A verificação só fala do que está diferente: silêncio é tudo igual.",
        },
        {
          k: "terminal",
          title: "`dpkg -V` sem nome confere todos os pacotes",
          lines: [
            { cmd: "dpkg -V" },
            { out: "??5?????? c /etc/nginx/nginx.conf\n??5??????   /usr/bin/wget" },
          ],
        },
        {
          k: "texto",
          text: "O `5` diz que o conteúdo mudou, e as interrogações são conferências que o `dpkg` não faz. O `c` muda tudo: é arquivo de configuração, feito para você editar. A segunda linha não tem `c`. Programa em `/usr/bin` diferente do que o pacote trouxe é alguém que mexeu na mão, ou coisa pior. Mas a prova vale pouco contra um invasor: com root, ele altera também o registro com que o `dpkg` compara.",
        },
        {
          k: "texto",
          text: "O `rpm -V` fala mais. Uma linha como `S.5....T.  c /etc/chrony.conf` traz uma letra por conferência que falhou e um ponto por conferência que passou: `S` é tamanho, `5` é conteúdo, `T` é data, `M` é permissão, `U` e `G` são dono e grupo. Um `M` ou um `U` sozinho, sem `5`, é alguém que mudou o acesso e deixou o conteúdo em paz.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "alguem-mexeu-na-mao",
            kind: "terminal",
            level: "pratica",
            title: "Alguém mexeu na mão",
            prompt:
              "Um colega que já saiu deixou alterações neste servidor.\n- Um programa de pacote foi trocado por um script. Descubra qual e devolva o original do repositório.\n- A configuração do `nginx` também aparece como alterada, e essa mudança é da equipe: preserve.\n- Há em `/usr/bin` um programa que não pertence a pacote nenhum. Escreva o caminho dele em `~/sem-dono.txt` e deixe-o onde está: o caixa depende dele.",
            setup: {
              services: [{ name: "nginx", active: true, enabled: true }],
              files: {
                "/etc/nginx/nginx.conf":
                  "user www-data;\nworker_processes 2; # equipe: o caixa divide esta maquina\npid /run/nginx.pid;\nevents { worker_connections 768; }\nhttp {\n    include /etc/nginx/mime.types;\n    include /etc/nginx/sites-enabled/*;\n}\n",
                "/usr/bin/rsync": {
                  mode: "0755",
                  content: '#!/bin/sh\n# provisorio\necho "copia desligada" >&2\nexit 0\n',
                },
                "/usr/bin/fecha-caixa": {
                  mode: "0755",
                  content: "#!/bin/sh\necho caixa fechado\n",
                },
              },
            },
            goals: [
              {
                name: "Nenhum programa de pacote está diferente do original",
                check:
                  "[ -z \"$(dpkg -V | grep -v ' c /')\" ] && dpkg -l rsync | tail -1 | grep -q '^ii' && [ -x /usr/bin/rsync ]",
                hint: "`dpkg -V` sem nome lista o que mudou, e `dpkg -S` diz o pacote. O `apt install` tem uma opção para pôr de novo o que já está instalado.",
              },
              {
                name: "A configuração da equipe continua valendo",
                check:
                  "grep -q '^worker_processes 2; # equipe' /etc/nginx/nginx.conf && systemctl is-active -q nginx",
                hint: "A linha com `c` é configuração, e aqui a mudança é desejada. Não mexa no `nginx`.",
              },
              {
                name: "`~/sem-dono.txt` traz o programa sem pacote, que continua no lugar",
                check:
                  "[ \"$(tr -d '[:space:]' < /home/ana/sem-dono.txt)\" = /usr/bin/fecha-caixa ] && [ -x /usr/bin/fecha-caixa ]",
                hint: "`dpkg -S` devolve erro quando ninguém é dono. Um `for` por `/usr/bin/*` com `|| echo` mostra quem falhou.",
              },
            ],
            solution: [
              "dpkg -V",
              "dpkg -S /usr/bin/rsync",
              "sudo apt install --reinstall -y rsync",
              "dpkg -V",
              'for f in /usr/bin/*; do dpkg -S "$f" > /dev/null 2>&1 || echo "$f"; done | tee ~/sem-dono.txt',
            ],
            hints: [
              "Comece por `dpkg -V` e separe a linha com `c` da linha sem `c`.",
              "`sudo apt install --reinstall nome` põe os arquivos do pacote de volta e respeita a configuração.",
              'O arquivo sem dono: `for f in /usr/bin/*; do dpkg -S "$f" > /dev/null 2>&1 || echo "$f"; done`',
            ],
            explain:
              "O `rsync` falso saía com código 0, então toda cópia parecia ter dado certo. Quanto ao `fecha-caixa`, o lugar de programa da casa é `/usr/local/bin`: em `/usr/bin`, um pacote futuro com o mesmo nome passaria por cima. Numa máquina real, o `for` lista também links do `update-alternatives`, como `editor` e `pager`, e esses são normais.",
          },
        },
      ],
    },
    {
      id: "um-repositorio-a-mais",
      title: "Um repositório a mais",
      covers: ["lx-pacotes--repositorios-e-chaves"],
      blocks: [
        {
          k: "texto",
          text: "O repositório da distribuição assina a lista de pacotes, e o `apt` confere com uma chave que já veio instalada. Um repositório de terceiro traz a chave dele. O jeito antigo, `apt-key add`, punha essa chave na lista geral, e ela passava a valer para tudo: aquele fornecedor podia assinar até um `openssl`. Hoje a chave fica presa ao repositório.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/apt/sources.list.d/fabricante.sources",
          code: "Types: deb\nURIs: https://pacotes.fabricante.example/ubuntu\nSuites: noble\nComponents: stable\nSigned-By: /etc/apt/keyrings/fabricante.asc",
          notes: [
            {
              from: 3,
              text: "O nome da sua versão, que está em `/etc/os-release`. Pacote feito para outra é a origem daquelas listas com `REMOVED`.",
            },
            {
              from: 5,
              text: "Só esta chave, e só para este endereço. O arquivo precisa ser legível para todos: o `apt` baixa com uma conta própria, sem privilégio.",
            },
          ],
        },
        {
          k: "texto",
          text: "Antes de instalar a chave, veja de quem ela é: `gpg --show-keys fabricante.asc` mostra a impressão digital sem importar nada. Compare com a que a documentação publica. Na família Red Hat o arquivo é outro, e a ideia é a mesma:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/etc/yum.repos.d/fabricante.repo",
          code: "[fabricante]\nname=Pacotes do fabricante\nbaseurl=https://pacotes.fabricante.example/el9/x86_64\nenabled=1\ngpgcheck=1\ngpgkey=https://pacotes.fabricante.example/chave.asc",
          notes: [
            {
              from: 5,
              text: "Confere a assinatura de cada pacote. Com `0`, qualquer arquivo serve.",
            },
            {
              from: 6,
              text: "Na primeira instalação o `dnf` mostra a impressão digital desta chave e pergunta se você aceita. É a hora de comparar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Desligar a conferência para fazer um erro sumir troca um aviso por um risco: no `.repo` é o `gpgcheck=0`, no `.sources` é o `Trusted: yes`. E a chave não julga ninguém. Ela garante que o pacote é daquele fabricante; confiar nele é decisão sua. Vale a mesma cautela com repositório de outra versão ou de outra distribuição: um pacote do Debian até instala no Ubuntu, e semanas depois as dependências dele impedem a atualização do resto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-repositorio-do-fabricante",
            kind: "ordenar",
            level: "pratica",
            title: "O repositório do fabricante",
            prompt:
              "Ponha em ordem a inclusão de um repositório de terceiro, de modo que nada seja aceito antes de conferido.",
            items: [
              "Achar na documentação do fabricante o endereço do repositório e a impressão digital da chave",
              "Baixar a chave para uma pasta temporária",
              "Comparar a impressão digital da chave baixada com a da documentação",
              "Instalar a chave conferida em `/etc/apt/keyrings`, legível para todos",
              "Criar o `.sources` com `Signed-By:` apontando para a chave instalada",
              "Rodar `sudo apt update` e ler se a fonte nova deu erro",
              "Ver com `apt policy nome` se a versão candidata vem do endereço novo",
              "Instalar o pacote, lendo a lista antes de confirmar",
            ],
            hints: [
              "A comparação acontece antes de a chave entrar em qualquer pasta que o `apt` lê.",
              "O `apt policy` só conhece a fonte nova depois do `update`.",
            ],
            explain:
              "O passo que costuma faltar é o `apt policy`. Ele mostra o repositório de cada versão, e às vezes a candidata vem da distribuição, mais velha, porque a fonte nova nem carregou.",
          },
        },
      ],
    },
    {
      id: "segurar-e-soltar",
      title: "Segurar uma, soltar as outras",
      covers: ["lx-pacotes--travar-versao", "lx-pacotes--atualizacao-automatica"],
      blocks: [
        {
          k: "texto",
          text: "Quando uma versão nova quebra algo seu, trave só ela. `sudo apt-mark hold nome` segura, `apt-mark showhold` lista e `unhold` solta. No `dnf`, `dnf versionlock add nome`; no DNF 4 o comando vem de um plugin. Antes, veja que versões existem: `apt policy nome` ou `dnf list --showduplicates nome`. A trava segura também a correção de segurança daquele pacote. Sem motivo e data anotados, ela vira esquecimento.",
        },
        {
          k: "terminal",
          title: "O `-s` só simula: mostra o que faria",
          lines: [
            { cmd: "sudo apt-mark hold curl" },
            { out: "curl set on hold." },
            { cmd: "apt-get -s upgrade | grep -A 1 'kept back'" },
            { out: "The following packages have been kept back:\n  curl" },
          ],
        },
        {
          k: "texto",
          text: "As outras não precisam esperar por você. No Ubuntu, o `unattended-upgrades` já vem instalado e aplica as correções de segurança todo dia, respeitando as travas. As regras ficam em `/etc/apt/apt.conf.d/50unattended-upgrades`, e `sudo unattended-upgrade --dry-run --debug` conta o que ele faria agora, sem instalar nada. Na família Red Hat, `dnf-automatic`, que no DNF 5 se chama `dnf5-automatic`: instale, ajuste e habilite o timer. Automático não quer dizer sozinho: alguém precisa ler o registro em `/var/log/unattended-upgrades` e reiniciar o que ficou para trás.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "atualize-tudo-menos-um",
            kind: "terminal",
            level: "pratica",
            title: "Atualize tudo, menos um",
            prompt:
              "É o servidor da abertura, um ano sem atualizar. O `curl` novo quebra a integração com o banco, que será corrigida até o fim do mês.\n- Todos os outros pacotes atrasados ficam na versão nova.\n- O `curl` fica na versão de hoje, e nem a atualização automática da madrugada passa por cima.\n- `~/travas.txt` registra a trava numa linha: `curl`, a data de rever no formato `AAAA-MM-DD` e o motivo. Hoje é 10 de março de 2026.",
            setup: {},
            goals: [
              {
                name: "`openssl`, `sudo` e os dois do `openssh` estão na versão nova",
                check: `${versao("openssl")} 3.0.13-0ubuntu3.4 ] && ${versao("sudo")} 1.9.15p5-3ubuntu5.24.04.1 ] && ${versao("openssh-client")} 1:9.6p1-3ubuntu13.5 ] && ${versao("openssh-server")} 1:9.6p1-3ubuntu13.5 ]`,
                hint: "`apt list --upgradable` mostra o que falta. Se ele não mostra nada, a lista está velha: `sudo apt update`.",
              },
              {
                name: "O `curl` continua instalado, na versão de hoje",
                check: `${versao("curl")} 8.5.0-2ubuntu10 ]`,
                hint: "A trava vem antes do `upgrade`. Se ele já foi atualizado, reinicie o exercício.",
              },
              {
                name: "A atualização da madrugada não passa por cima dele, e só dele",
                check:
                  '[ "$(apt-mark showhold)" = curl ] && apt-get update > /dev/null 2>&1; unattended-upgrade > /dev/null 2>&1; [ "$(apt-mark showhold)" = curl ] && dpkg -l curl | grep -q \'8.5.0-2ubuntu10 \'',
                hint: "`sudo apt-mark hold curl`, e `apt-mark showhold` para conferir que é o único da lista.",
              },
              {
                name: "`~/travas.txt` diz qual, até quando e por quê",
                check:
                  "grep -E 'curl' /home/ana/travas.txt | grep -E '[[:alpha:]]{4,}.*[[:alpha:]]{3,}' | grep -oE '2026-(0[3-9]|1[0-2])-[0-3][0-9]' | while read -r d; do [ \"$(date -d \"$d\" +%s)\" -gt \"$(date -d 2026-03-10 +%s)\" ] && echo ok; done | grep -q ok",
                hint: "Uma linha como `curl 2026-03-31 quebra a integracao com o banco`. A data de rever é depois de hoje.",
              },
            ],
            solution: [
              "sudo apt update",
              "apt list --upgradable",
              "sudo apt-mark hold curl",
              "echo 'curl 2026-03-31 versao nova quebra a integracao com o banco' > ~/travas.txt",
              "sudo apt upgrade -y",
              "apt-mark showhold",
            ],
            hints: [
              "Três passos na ordem certa: renovar a lista, travar, atualizar.",
              "`sudo apt-mark hold curl` antes de `sudo apt upgrade`. A saída deve trazer `kept back` com o `curl`.",
              "Para o arquivo: `echo 'curl 2026-03-31 quebra a integracao com o banco' > ~/travas.txt`",
            ],
            explain:
              "Deixar de atualizar tudo por causa de um pacote é como se chega a um ano de atraso. A trava torna a exceção pequena e visível, e a data obriga alguém a voltar ao assunto.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-falta-para-valer",
            kind: "quiz",
            level: "pratica",
            title: "O que falta para valer?",
            prompt:
              "De madrugada entrou a correção de uma falha na biblioteca TLS. Os serviços do servidor estão no ar há 40 dias, e não existe `/var/run/reboot-required`. Eles estão protegidos?",
            options: [
              {
                text: "Sim, porque o arquivo da biblioteca no disco já é o novo",
                correct: false,
                feedback:
                  "O disco é o novo. Um processo em pé há 40 dias carregou a biblioteca ao iniciar, e continua com aquela na memória.",
              },
              {
                text: "Só depois que os serviços que usam a biblioteca reiniciarem",
                correct: true,
                feedback:
                  "O processo novo carrega o arquivo novo. O `needrestart`, no Ubuntu, e o `dnf needs-restarting -s` dizem quais são.",
              },
              {
                text: "Sim: se faltasse algo, o arquivo `reboot-required` existiria",
                correct: false,
                feedback:
                  "Esse arquivo fala da máquina inteira, em geral por causa do kernel. Serviço com biblioteca velha não o cria sempre.",
              },
              {
                text: "Só depois que a máquina inteira reiniciar, porque biblioteca é parte do kernel",
                correct: false,
                feedback:
                  "Reiniciar resolve, e é mais do que o necessário. Biblioteca é código do programa, e quem pede reinício da máquina é o kernel.",
              },
            ],
            hints: [
              "Quando um programa lê a biblioteca do disco?",
              "Pense em qual é a menor coisa que precisa começar de novo.",
            ],
            explain:
              "Atualizar troca o disco; reiniciar troca a memória. Para a máquina toda, `/var/run/reboot-required` no Ubuntu e `dnf needs-restarting -r` no DNF 4 respondem. No DNF 5 é o mesmo comando, sem o `-r`.",
          },
        },
      ],
    },
    {
      id: "voltar-atras",
      title: "Voltar atrás",
      covers: ["lx-pacotes--desfazer", "lx-pacotes--configuracao-na-atualizacao"],
      blocks: [
        {
          k: "texto",
          text: "O `dnf` numera cada operação. `dnf history list` mostra, e `sudo dnf history undo 42` faz o contrário da 42, se as versões antigas ainda estiverem no repositório. O `apt` do Ubuntu 24.04 não desfaz, mas anota tudo em `/var/log/apt/history.log`, com as duas versões:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/var/log/apt/history.log",
          code: "Start-Date: 2026-03-10  06:41:12\nCommandline: /usr/bin/unattended-upgrade\nUpgrade: openssl:amd64 (3.0.13-0ubuntu3, 3.0.13-0ubuntu3.4)\nEnd-Date: 2026-03-10  06:41:15",
        },
        {
          k: "texto",
          text: "A volta é `sudo apt install openssl=3.0.13-0ubuntu3`, com o número da esquerda. Depois, `hold`, senão a próxima madrugada refaz o estrago. Se o `apt` responder que a versão não foi encontrada, ela já saiu do repositório, e `apt policy openssl` mostra as que restam. Trocar o pacote não desfaz tudo: um banco que converteu os dados para o formato novo não abre com o programa velho. Para isso existe a cópia de antes.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "volte-so-o-nginx",
            kind: "lacunas",
            level: "pratica",
            title: "Volte só o `nginx`",
            prompt:
              "Desde a madrugada o site responde errado, e a suspeita é o `nginx`. A linha do registro está no comentário. Volte os dois pacotes do `nginx`, e só eles, sem que a próxima madrugada traga a versão nova.",
            lang: "bash",
            template:
              "# Upgrade: nginx:amd64 (1.24.0-2ubuntu7, 1.24.0-2ubuntu7.1), openssl:amd64 (3.0.13-0ubuntu3, 3.0.13-0ubuntu3.4), nginx-common:amd64 (1.24.0-2ubuntu7, 1.24.0-2ubuntu7.1)\n\nsudo apt install nginx={{1}} nginx-common={{2}}\nsudo apt-mark {{3}} nginx nginx-common",
            blanks: [
              { accept: ["1.24.0-2ubuntu7"] },
              { accept: ["1.24.0-2ubuntu7"] },
              { accept: ["hold"] },
            ],
            hints: [
              "Entre parênteses vem primeiro a versão que saiu, e depois a que entrou.",
              "A terceira é a trava, a mesma do exercício do `curl`.",
            ],
            explain:
              "Os dois vão juntos porque um depende da versão do outro. O `openssl` fica: ele não tem relação com o defeito, e voltar com ele traria de volta uma falha já corrigida.",
          },
        },
        {
          k: "texto",
          text: "Se a energia caiu no meio da instalação, o `apt` se recusa a trabalhar e diz por quê. `sudo dpkg --configure -a` termina de configurar o que ficou pela metade, e `sudo apt --fix-broken install` busca as dependências que faltaram.",
        },
        {
          k: "texto",
          text: "E a sua configuração? Se você editou o arquivo e a versão nova traz outro, o `dpkg` para e pergunta:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A pergunta que assusta",
          code: "Configuration file '/etc/chrony/chrony.conf'\n ==> Modified (by you or by a script) since installation.\n ==> Package distributor has shipped an updated version.\n   What would you like to do about it ?  Your options are:\n    Y or I  : install the package maintainer's version\n    N or O  : keep your currently-installed version\n      D     : show the differences between the versions\n      Z     : start a shell to examine the situation\n The default action is to keep your current version.",
        },
        {
          k: "texto",
          text: "Comece por `D`. Só apertar Enter mantém a sua. O `rpm` não pergunta nada: decide sozinho e deixa a outra ao lado, com um sufixo no nome.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-sufixo-que-sobrou",
            kind: "associar",
            level: "pratica",
            title: "O sufixo que sobrou",
            prompt:
              "Depois da atualização, `/etc` ganhou estes arquivos. Ligue cada um ao que aconteceu.",
            pairs: [
              {
                left: "`chrony.conf.dpkg-dist`",
                right:
                  "No Ubuntu, sua edição segue valendo; ao lado ficou a que veio da distribuição",
              },
              {
                left: "`chrony.conf.dpkg-old`",
                right: "No Ubuntu, vale a que veio do pacote; ao lado ficou a sua",
              },
              {
                left: "`chrony.conf.rpmnew`",
                right:
                  "Na Rocky, sua edição segue valendo; ao lado ficou a que veio da distribuição",
              },
              {
                left: "`chrony.conf.rpmsave`",
                right: "Na Rocky, vale a que veio do pacote; ao lado ficou a sua",
              },
            ],
            hints: [
              "O sufixo descreve o arquivo que ficou de lado, e não o que está valendo.",
              "`old` e `save` guardam o que era seu. `dist` e `new` são o que chegou.",
            ],
            explain:
              "Nos dois casos de cada família falta o mesmo passo: `diff` entre os dois arquivos e juntar à mão. Um serviço que voltou ao comportamento de fábrica logo depois de uma atualização costuma ter um `.dpkg-old` ou um `.rpmsave` ao lado.",
          },
        },
      ],
    },
    {
      id: "terceira-familia",
      title: "A terceira família, e as que vierem",
      covers: ["lx-pacotes--zypper-e-traducao"],
      blocks: [
        {
          k: "texto",
          text: "No openSUSE e no SUSE, o pacote é RPM, e tudo o que começa com `rpm` funciona igual. Por cima dele, no lugar do `dnf`, está o `zypper`: `zypper refresh` renova a lista, `search` procura, `install` instala, `addlock` trava. O `patch` tem uma ideia própria: em vez de tudo o que há de novo, ele aplica só as correções publicadas como necessárias.",
        },
        {
          k: "tabela",
          caption: "O mesmo trabalho, três sotaques",
          head: ["Tarefa", "`apt`", "`dnf`", "`zypper`"],
          rows: [
            ["Renovar a lista", "`update`", "`makecache`", "`refresh`"],
            ["Atualizar tudo", "`upgrade`", "`upgrade`", "`update`"],
            ["Travar", "`apt-mark hold`", "`versionlock add`", "`addlock`"],
            ["Ver as travas", "`apt-mark showhold`", "`versionlock list`", "`locks`"],
          ],
        },
        {
          k: "texto",
          text: "Numa distribuição que você nunca viu, os comandos mudam e as perguntas não:",
        },
        {
          k: "lista",
          items: [
            "De que pacote é este arquivo, e ele foi alterado?",
            "Que versões existem, e de que repositório vem cada uma?",
            "O que vai ser removido se eu disser sim?",
            "Como seguro uma versão, e como volto para a anterior?",
          ],
        },
      ],
    },
  ],
  challenge: {
    id: "a-madrugada-da-rocky",
    kind: "lacunas",
    level: "desafio",
    title: "A madrugada da Rocky",
    prompt:
      "O roteiro do Ubuntu não serve: o servidor de hora é uma Rocky 9, com DNF 4. Desde a atualização das 3h11 o `chrony` não sincroniza. Complete os comandos. Cada comentário diz o que a linha precisa responder ou fazer.",
    lang: "bash",
    template:
      "# de que pacote é o arquivo de configuração?\n{{1}} /etc/chrony.conf\n\n# algum arquivo do pacote mudou desde a instalação?\nrpm {{2}} chrony\n\n# que operação mexeu nele?\nsudo dnf history list\n#   ID | Command line   | Date and time    | Action(s)\n#   58 | install -y jq  | 2026-03-10 09:12 | Install\n#   57 | upgrade -y     | 2026-03-10 03:11 | Upgrade\n#   56 | install chrony | 2025-03-02 10:40 | Install\n\n# a sua configuração está valendo; compare com a que chegou\nsudo diff /etc/chrony.conf /etc/chrony.conf{{3}}\n\n# desfaça só a atualização da madrugada\nsudo dnf history {{4}}\n\n# que versões do chrony o repositório oferece?\ndnf list {{5}} chrony\n\n# a próxima madrugada não pode trazer a versão nova de volta\nsudo dnf {{6}} chrony\n\n# a máquina precisa reiniciar?\ndnf needs-restarting {{7}}\n\n# no segundo servidor de hora, que é um openSUSE: a mesma trava\nsudo zypper {{8}} chrony",
    blanks: [
      {
        accept: [
          "rpm -qf",
          "rpm -q -f",
          "rpm -q --file",
          "rpm --query --file",
          "rpm -q --whatprovides",
          "dnf provides",
        ],
      },
      { accept: ["-V", "--verify"] },
      { accept: [".rpmnew"] },
      { accept: ["undo 57", "undo -y 57", "undo 57 -y"] },
      { accept: ["--showduplicates"] },
      { accept: ["versionlock add", "versionlock"] },
      { accept: ["-r", "--reboothint"] },
      { accept: ["addlock", "al"] },
    ],
    hints: [
      "As duas primeiras são do andar de baixo, o `rpm`. As do meio são do `dnf`.",
      "Na terceira, a sua continua valendo, então o arquivo ao lado é o que chegou. Na quarta, o número é o da linha das 3h11.",
      "`rpm -qf`, `rpm -V`, `undo` com o número, `--showduplicates`, `versionlock add`. No `zypper`, a trava se chama `addlock`.",
    ],
    explain:
      "Desfazer sem travar dura até a madrugada seguinte, e travar sem anotar dura para sempre. E o `diff` com o `.rpmnew` pode mostrar que nem era preciso voltar: às vezes a versão nova só pede uma linha que a sua configuração antiga não tem.",
  },
  recap: [
    "`apt update` renova a lista; `apt upgrade` atualiza os programas. O `dnf upgrade` faz os dois.",
    "Leia a lista antes do Y: `REMOVED`, `DOWNGRADED` e pacote não autenticado são motivo para `n`.",
    "`dpkg -S` e `rpm -qf` dizem o dono de um arquivo; `dpkg -V` e `rpm -V`, o que mudou.",
    "Repositório de terceiro: chave conferida, presa a ele com `Signed-By:`.",
    "Trave só o que precisa, com motivo e data. A trava segura também a correção de segurança.",
    "Atualizar troca o arquivo no disco. O serviço só usa o novo depois de reiniciar.",
  ],
};
