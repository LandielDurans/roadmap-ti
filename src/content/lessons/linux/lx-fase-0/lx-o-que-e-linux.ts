import type { Lesson } from "@/domain/lesson";

/** Recortes reais de `/etc/os-release`: só as linhas que dizem de que sistema se trata. */
const PARQUE = {
  loja: `PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
NAME="Debian GNU/Linux"
VERSION_ID="13"
ID=debian
`,
  banco: `NAME="Rocky Linux"
ID="rocky"
ID_LIKE="rhel centos fedora"
VERSION_ID="10.3"
PRETTY_NAME="Rocky Linux 10.3 (Red Quartz)"
`,
  arquivos: `NAME="AlmaLinux"
ID="almalinux"
ID_LIKE="rhel centos fedora"
VERSION_ID="10.0"
PRETTY_NAME="AlmaLinux 10.0 (Purple Lion)"
`,
  painel: `NAME="Linux Mint"
ID=linuxmint
ID_LIKE="ubuntu debian"
PRETTY_NAME="Linux Mint 22"
VERSION_ID="22"
`,
  sensor: `PRETTY_NAME="Raspbian GNU/Linux 12 (bookworm)"
NAME="Raspbian GNU/Linux"
VERSION_ID="12"
ID=raspbian
ID_LIKE=debian
`,
  relatorios: `NAME="Fedora Linux"
ID=fedora
VERSION_ID=45
PRETTY_NAME="Fedora Linux 45 (Server Edition)"
`,
};

export const lesson: Lesson = {
  topicId: "lx-o-que-e-linux",
  opening:
    "Primeira semana no trabalho. Você recebe o acesso a um servidor, o aviso de que ele é Linux e um tutorial de dez passos. O passo 1 manda digitar `apt install nginx`. A máquina responde `-bash: apt: command not found`. O tutorial está certo, o servidor funciona e você não errou nenhuma letra. Então quem está errado?",
  goal: "No fim você lê duas respostas da máquina e diz que kernel e que distribuição ela tem, sabe com que comando ela instala programas e recomenda uma versão pela data em que as correções acabam.",
  chapters: [
    {
      id: "um-programa-no-comando",
      title: "Um programa no comando",
      covers: ["lx-o-que-e-linux--kernel-e-programas"],
      blocks: [
        {
          k: "texto",
          text: "Linux, no sentido exato, é um programa só. Ele carrega no começo da partida, antes de qualquer tela de login, e fica no comando até a máquina desligar. Controla o processador, a memória, o disco e a rede. Esse programa se chama kernel, que quer dizer núcleo. Tudo o mais que você usa, do editor de texto ao servidor web, roda por cima dele, no que se chama espaço do usuário.",
        },
        {
          k: "texto",
          text: "Quem está em cima não toca no hardware: pede. O comando `cat`, por exemplo, mostra o conteúdo de um arquivo. Ele pede ao kernel para abrir o arquivo, pede os dados e pede para escrevê-los na tela. Cada pedido desses é uma chamada de sistema. O kernel pode recusar, e é daí que vêm mensagens como `Permission denied`, permissão negada.",
        },
        {
          k: "diagrama",
          caption: "O pedido desce, a resposta sobe. Só o kernel encosta no hardware",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Você", text: "digita uma linha" },
              { label: "Programas", text: "`cat`, navegador, servidor web, banco de dados" },
              {
                label: "Kernel",
                text: "recebe as chamadas de sistema e decide se atende",
                accent: true,
              },
              { label: "Hardware", text: "processador, memória, disco, rede" },
            ],
          },
        },
        {
          k: "texto",
          text: "Agora pergunte à máquina qual kernel ela tem. No terminal, `ana@lab:~$` é um convite: ela está pronta e espera uma linha sua. Você digita o que vem depois do `$` e aperta Enter, e a resposta aparece embaixo. O comando `uname` fala do kernel. Sozinho ele diz o nome; com `-r`, a versão em uso.",
        },
        {
          k: "terminal",
          title: "Que kernel é este?",
          lines: [
            { cmd: "uname" },
            { out: "Linux" },
            { cmd: "uname -r" },
            { out: "6.8.0-45-generic" },
          ],
        },
        {
          k: "texto",
          text: "Leia da esquerda para a direita. `6.8` é a série do kernel, a mesma para o mundo inteiro. O que vem depois do primeiro traço, `45-generic`, foi posto por quem preparou este kernel: a revisão e a variante. E repare no que falta: nenhuma palavra diz qual é o sistema instalado em volta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "mesma-serie-mesma-maquina",
            title: "Mesmo número, mesmo sistema?",
            level: "aquecimento",
            prompt:
              "Você digita `uname -r` em dois servidores e as duas respostas começam por `6.12`. O que dá para afirmar só com isso?",
            options: [
              {
                text: "Os dois têm a mesma distribuição, talvez em versões diferentes",
                correct: false,
                feedback:
                  "O `uname` não fala da distribuição. O Debian 13 e o Rocky Linux 10, de famílias diferentes, usam os dois a série 6.12.",
              },
              {
                text: "Os dois partiram da mesma série do kernel, e nada além disso",
                correct: true,
                feedback:
                  "É tudo o que a resposta sustenta. Para saber o sistema em volta, falta outra pergunta.",
              },
              {
                text: "Os dois estão atualizados, porque receberam a mesma versão",
                correct: false,
                feedback:
                  "A série não prova atualização. Quem mantém o sistema costuma trazer correções novas para uma série antiga, e o que muda é o fim do número.",
              },
              {
                text: "Os dois aceitam os mesmos comandos para instalar programas",
                correct: false,
                feedback:
                  "O instalador de programas vem com a distribuição, não com o kernel. É isso que derrubou o tutorial da abertura.",
              },
            ],
            hints: [
              "O comando `uname` fala de um programa só. Qual?",
              "Separe o que está escrito na resposta do que você imaginou a partir dela.",
            ],
            explain:
              "Esse engano aparece até em chamado de suporte: alguém informa o número do kernel e jura que disse qual é o sistema. São duas perguntas, com duas respostas. A segunda vem no próximo capítulo.",
          },
        },
      ],
    },
    {
      id: "o-que-vem-em-volta",
      title: "A distribuição é o que vem em volta",
      covers: ["lx-o-que-e-linux--o-que-a-distribuicao-acrescenta"],
      blocks: [
        {
          k: "texto",
          text: "Um kernel sozinho não tem tela de login, não lista uma pasta e não instala nada. Alguém precisa juntar as outras peças e manter o conjunto funcionando. Esse conjunto pronto é a distribuição. O Debian é feito por uma comunidade de voluntários; o Red Hat Enterprise Linux, por uma empresa; o Fedora, por uma comunidade que a Red Hat patrocina.",
        },
        {
          k: "lista",
          items: [
            "Ferramentas básicas: o shell que lê o que você digita e comandos como `cat` e `ls`.",
            "Um instalador, que prepara o disco e copia o sistema.",
            "Pacotes: programas prontos para instalar, cada um com a lista do que mais ele precisa. Eles ficam num depósito oficial, o repositório.",
            "Escolhas de partida: qual firewall, qual editor, que serviços sobem sozinhos.",
            "Um calendário, que diz até quando saem correções.",
          ],
        },
        {
          k: "texto",
          text: "Toda distribuição atual se identifica no mesmo lugar, o arquivo de texto `/etc/os-release`. Para ler um arquivo de texto, use `cat` e o caminho dele.",
        },
        {
          k: "terminal",
          title: "Que sistema é este?",
          lines: [
            { cmd: "cat /etc/os-release" },
            {
              out: 'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04.1 LTS (Noble Numbat)"\nVERSION_CODENAME=noble\nID=ubuntu\nID_LIKE=debian\nHOME_URL="https://www.ubuntu.com/"\nSUPPORT_URL="https://help.ubuntu.com/"\nBUG_REPORT_URL="https://bugs.launchpad.net/ubuntu/"\nPRIVACY_POLICY_URL="https://www.ubuntu.com/legal/terms-and-policies/privacy-policy"\nUBUNTU_CODENAME=noble\nLOGO=ubuntu-logo',
            },
          ],
        },
        {
          k: "tabela",
          caption: "Quatro linhas bastam",
          head: ["Campo", "O que diz", "Nesta máquina"],
          rows: [
            ["`ID`", "O nome curto da distribuição", "`ubuntu`"],
            ["`ID_LIKE`", "Com quem ela se parece", "`debian`"],
            ["`VERSION_ID`", "A versão, em número", "`24.04`"],
            ["`PRETTY_NAME`", "O nome para gente ler", "`Ubuntu 24.04.1 LTS`"],
          ],
        },
        {
          k: "texto",
          text: "Para guardar uma resposta em vez de só vê-la, termine a linha com `>` e o nome de um arquivo. A resposta vai para ele, a tela não mostra nada, e esse silêncio quer dizer que deu certo. O `~` é um atalho para a sua pasta pessoal: `uname > ~/nome.txt` cria `nome.txt` lá dentro. Se o arquivo já existia, o `>` joga fora o que havia nele.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "a-ficha-da-maquina",
            title: "A ficha da máquina",
            level: "pratica",
            prompt:
              "Quem pede ajuda sobre uma máquina manda duas respostas junto com a pergunta. Prepare as desta:\n- em `~/kernel.txt`, a versão do kernel em uso, só ela;\n- em `~/sistema.txt`, o conteúdo de `/etc/os-release`.\nDepois confira cada arquivo com `cat`.",
            setup: {},
            goals: [
              {
                name: "`kernel.txt` tem a versão do kernel, e só ela",
                check: '[ "$(cat /home/ana/kernel.txt)" = "$(uname -r)" ]',
                hint: "Leia o arquivo com `cat ~/kernel.txt`. Apareceu a palavra `Linux`, ou mais do que a versão? Falta o `-r`, ou sobra outra letra.",
              },
              {
                name: "`sistema.txt` tem a identificação da distribuição",
                check:
                  "grep -qx 'ID=ubuntu' /home/ana/sistema.txt && grep -q '^VERSION_ID=' /home/ana/sistema.txt && grep -q '^ID_LIKE=' /home/ana/sistema.txt",
                hint: "O comando que mostra o arquivo na tela é o mesmo. Acrescente `>` e o destino no fim da linha.",
              },
            ],
            solution: [
              "uname -r > ~/kernel.txt",
              "cat /etc/os-release > ~/sistema.txt",
              "cat ~/kernel.txt",
              "cat ~/sistema.txt",
            ],
            hints: [
              "São duas linhas, uma por arquivo. Rode primeiro sem o `>` para ver a resposta na tela.",
              "A primeira é `uname -r > ~/kernel.txt`. A segunda segue o mesmo desenho, com `cat /etc/os-release` na frente.",
            ],
            explain:
              "Com essas duas respostas, quem ajuda você sabe que comandos sugerir e que documentação abrir. Se um dia o `>` reclamar de `Permission denied`, o destino está numa pasta que não é sua: a sua pasta pessoal sempre serve.",
          },
        },
      ],
    },
    {
      id: "duas-familias",
      title: "Duas famílias, e o tutorial que falhou",
      covers: ["lx-o-que-e-linux--familias-debian-e-red-hat"],
      blocks: [
        {
          k: "texto",
          text: "Agora dá para explicar a abertura. O tutorial foi escrito para o Debian, e o servidor tinha outra coisa no `/etc/os-release`:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O os-release do servidor, só as linhas que importam",
          code: 'NAME="Rocky Linux"\nID="rocky"\nID_LIKE="rhel centos fedora"\nVERSION_ID="10.3"',
          notes: [
            {
              from: 3,
              text: "RHEL é o Red Hat Enterprise Linux. O Rocky é feito para ser compatível com ele, e por isso se declara parecido.",
            },
          ],
        },
        {
          k: "texto",
          text: "Há muitas distribuições, e a maioria dos servidores que você vai encontrar pertence a duas famílias. Na família Debian estão o próprio Debian, o Ubuntu, o Linux Mint e o Raspbian. Na família Red Hat, o Fedora, o CentOS Stream, o RHEL, o Rocky Linux e o AlmaLinux. Cada família empacota programas de um jeito, e o comando de uma não existe na outra.",
        },
        {
          k: "tabela",
          caption: "O que muda de uma família para a outra",
          head: ["O quê", "Debian e Ubuntu", "Fedora, RHEL, Rocky, AlmaLinux"],
          rows: [
            ["Arquivo de pacote", "`.deb`", "`.rpm`"],
            ["Instalar um programa", "`apt install`", "`dnf install`"],
            ["Servidor web Apache", "`apache2`", "`httpd`"],
            ["Pasta de configuração dele", "`/etc/apache2`", "`/etc/httpd`"],
            ["Grupo de quem administra", "`sudo`", "`wheel`"],
            ["Firewall mais comum", "`ufw`, no Ubuntu", "`firewalld`"],
          ],
        },
        {
          k: "texto",
          text: "O resto é igual, e é a maior parte. O shell, os comandos de arquivo, as permissões e o systemd, que liga e desliga serviços, funcionam do mesmo jeito nas duas. Quem aprende bem uma família já sabe a maior parte da outra. Leia um tutorial perguntando para quem ele foi escrito: a ideia quase sempre serve, e os nomes você traduz.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "traduza-o-tutorial",
            title: "Traduza o tutorial",
            level: "pratica",
            prompt:
              "O tutorial instala o Apache num Debian. O seu servidor é Rocky Linux. Complete a versão que funciona nele. A segunda linha usa o systemd para subir o serviço: `enable --now` é igual nas duas famílias, mas o nome do serviço segue o do pacote.",
            lang: "bash",
            template:
              "# no Debian\napt install apache2\nsystemctl enable --now apache2\nls /etc/apache2\n\n# no Rocky Linux\n{{1}} install {{2}}\nsystemctl enable --now {{3}}\nls {{4}}",
            blanks: [
              { accept: ["dnf"] },
              { accept: ["httpd"] },
              { accept: ["httpd", "httpd.service"] },
              { accept: ["/etc/httpd", "/etc/httpd/"] },
            ],
            hints: [
              "A tabela deste capítulo tem todas as respostas, na coluna da direita.",
              "Na família Red Hat o Apache se chama `httpd`, no pacote, no serviço e na pasta.",
            ],
            explain:
              "Dos quatro nomes, só `systemctl enable --now` atravessou a fronteira intacto. No dia a dia, confira na documentação da sua distribuição antes de traduzir: às vezes muda também o usuário do serviço ou a pasta em que o site fica.",
          },
        },
        {
          k: "texto",
          text: "Quando o `ID` é um nome que você nunca viu, a pista está no `ID_LIKE`. Se ele cita `debian`, use `apt`. Se cita `rhel` ou `fedora`, use `dnf`. Debian e Fedora não têm essa linha, porque são a origem das duas famílias: ali o próprio `ID` responde.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "seis-maquinas-dois-comandos",
            title: "Seis máquinas, dois comandos",
            level: "pratica",
            prompt:
              "A pasta `~/parque` guarda o `os-release` de seis servidores, um arquivo por máquina, com o nome dela. Separe as seis pelo comando que instala programas:\n- em `~/apt.txt`, os nomes das que usam `apt`;\n- em `~/dnf.txt`, os nomes das que usam `dnf`.\nUm nome por linha, em qualquer ordem. Três comandos resolvem: `ls ~/parque` lista os arquivos da pasta, `cat ~/parque/loja` mostra um deles, e `echo loja >> ~/apt.txt` acrescenta o nome `loja` no fim do arquivo. Com dois sinais, `>>`, o que já estava lá fica.",
            setup: {
              files: Object.fromEntries(
                Object.entries(PARQUE).map(([nome, texto]) => [`/home/ana/parque/${nome}`, texto]),
              ),
            },
            goals: [
              {
                name: "`apt.txt` tem as máquinas da família Debian, e só elas",
                check:
                  "[ \"$(tr -d ' \\r' < /home/ana/apt.txt | grep . | sort -u)\" = \"$(printf 'loja\\npainel\\nsensor')\" ]",
                hint: "São três. Duas delas têm um `ID` que não cita o Debian, e o `ID_LIKE` cita.",
              },
              {
                name: "`dnf.txt` tem as máquinas da família Red Hat, e só elas",
                check:
                  "[ \"$(tr -d ' \\r' < /home/ana/dnf.txt | grep . | sort -u)\" = \"$(printf 'arquivos\\nbanco\\nrelatorios')\" ]",
                hint: "São três. Uma não tem `ID_LIKE`: nela, o `ID` já é o nome da origem da família.",
              },
            ],
            solution: [
              "ls ~/parque",
              "cat ~/parque/loja",
              "cat ~/parque/painel",
              "cat ~/parque/relatorios",
              "echo loja > ~/apt.txt",
              "echo painel >> ~/apt.txt",
              "echo sensor >> ~/apt.txt",
              "echo banco > ~/dnf.txt",
              "echo arquivos >> ~/dnf.txt",
              "echo relatorios >> ~/dnf.txt",
            ],
            hints: [
              "Leia um arquivo por vez e decida na hora. A seta para cima traz de volta a linha anterior, e você só troca o nome.",
              "Colocou um nome no arquivo errado? Recomece aquele arquivo com um `>` só, que apaga o conteúdo antigo.",
              "`loja` é Debian, `painel` se parece com Ubuntu e Debian, `sensor` se parece com Debian. As outras três são da família Red Hat.",
            ],
            explain:
              "Você acabou de fazer um inventário, e é assim que ele começa também num parque de duzentas máquinas. Programas de automação leem esse mesmo arquivo para decidir qual instalador chamar. No parque de verdade, o texto de cada máquina se coleta com `cat /etc/os-release`, uma vez em cada uma.",
          },
        },
      ],
    },
    {
      id: "ate-quando-ha-conserto",
      title: "Até quando há conserto",
      covers: ["lx-o-que-e-linux--suporte-e-fim-de-vida"],
      blocks: [
        {
          k: "texto",
          text: "Falhas de segurança aparecem o tempo todo, em qualquer programa da sua máquina. Enquanto a versão tem suporte, a correção chega pelo `apt` ou pelo `dnf`. No dia em que o suporte acaba, o sistema continua ligando e trabalhando como sempre, e a próxima falha fica aberta. É por isso que a pergunta certa sobre uma versão é até quando ela recebe conserto, antes de qualquer opinião sobre qual é a melhor.",
        },
        {
          k: "tabela",
          caption: "Datas conferidas nas páginas oficiais em dezembro de 2026",
          head: ["Versão", "Ritmo", "As correções acabam em"],
          rows: [
            [
              "Debian 13",
              "Estável, a cada dois anos mais ou menos",
              "9 de agosto de 2028; a equipe de suporte longo segue até 30 de junho de 2030",
            ],
            ["Ubuntu 26.04 LTS", "LTS, a cada dois anos", "Maio de 2031, no suporte padrão"],
            ["Rocky Linux 9 e AlmaLinux 9", "Ciclo de dez anos", "31 de maio de 2032"],
            ["Rocky Linux 10 e AlmaLinux 10", "Ciclo de dez anos", "31 de maio de 2035"],
            ["Fedora", "Versão nova a cada seis meses", "Cerca de 13 meses depois do lançamento"],
            ["Arch", "Contínuo, sem versões", "Não há data: a cobertura é de quem atualiza sempre"],
          ],
        },
        {
          k: "texto",
          text: "LTS quer dizer suporte de longo prazo. Versão de ciclo longo muda pouco e dura anos, o que combina com servidor. Ciclo curto e lançamento contínuo trazem programas mais novos, e cobram atualização frequente. Datas mudam, então abra a página oficial de ciclo de vida antes de instalar; os endereços estão nos recursos deste tópico. O Rocky e o AlmaLinux ainda escrevem a data no próprio `/etc/os-release`, na linha `SUPPORT_END`.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Condenar a máquina pelo número do kernel",
          text: "Um servidor com kernel de uma série de anos atrás pode estar em dia. Nas versões de ciclo longo, quem mantém o sistema aplica a correção nova sobre a série antiga, para nada mais mudar. Quem diz se a máquina está coberta é a data de fim do suporte, somada à última atualização instalada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "quem-ja-ficou-sem-conserto",
            title: "Quem já ficou sem conserto?",
            level: "pratica",
            prompt:
              "A empresa vai revisar os servidores em 1º de março de 2027. Marque as máquinas que, nessa data, já não recebem correção de segurança. As datas da lista já contam o suporte longo de quem tem.",
            lang: "texto",
            code: "máquina    sistema            fim das correções\nsite       Debian 12          2028-06-30\nloja       Debian 11          2026-08-31\nbanco      Rocky Linux 9      2032-05-31\npainel     Ubuntu 22.04 LTS   2027-05-31\nnotas      Rocky Linux 8      2029-05-31\nantigo     Ubuntu 20.04 LTS   2025-05-31",
            lines: [3, 7],
            hints: [
              "A data vem como ano, mês e dia. Compare cada uma com `2027-03-01`.",
              "Número de versão não decide nada: o `Rocky Linux 8` parece velho e ainda tem anos pela frente.",
            ],
            explain:
              "`loja` e `antigo` passaram do prazo e entram na lista de migração. A `painel` está coberta por mais três meses, então a troca dela se planeja nessa mesma reunião. Repare que `notas`, com a versão de aparência mais antiga, dura mais que `site`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "meses-descoberto",
            title: "Quantos meses descoberto?",
            level: "pratica",
            prompt:
              "Um servidor entra no ar em 1º de junho de 2027 e vai trabalhar cinco anos, até 31 de maio de 2032. A proposta é instalar o Ubuntu 26.04 LTS, com as correções padrão até 31 de maio de 2031. Por quantos meses ele roda sem correção?",
            answer: 12,
            tolerance: 0,
            unit: "meses",
            hints: [
              "Marque as duas datas finais: a do suporte e a do servidor.",
              "O suporte acaba em maio de 2031 e o servidor para em maio de 2032.",
            ],
            explain:
              "Doze meses, e justamente os últimos, quando ninguém quer mexer na máquina. Há três saídas: escolher uma versão que dure mais, marcar desde já a troca de versão no meio do caminho, ou contratar o suporte estendido do fabricante. A pior é descobrir isso em 2031.",
          },
        },
      ],
    },
    {
      id: "livre-para-que",
      title: "Livre para quê?",
      covers: ["lx-o-que-e-linux--licencas-livres"],
      blocks: [
        {
          k: "texto",
          text: "Por que tanta gente pode montar uma distribuição própria com o mesmo kernel? Porque a licença deixa. Um software é livre quando você pode usá-lo para o que quiser, estudar como ele funciona, modificá-lo e distribuir cópias, com ou sem as suas mudanças. São as quatro liberdades, e só dá para exercê-las com o código-fonte na mão, que é o texto que os programadores escrevem.",
        },
        {
          k: "comparacao",
          left: {
            title: "Com reciprocidade: GPL",
            verdict: "neutro",
            text: "Se você entrega o programa a alguém, modificado ou não, essa pessoa ganha os mesmos direitos que você teve, incluído o código. O kernel do Linux usa a GPL versão 2.",
          },
          right: {
            title: "Permissiva: MIT e Apache 2.0",
            verdict: "neutro",
            text: "Você pode pôr o código dentro de um produto fechado. Precisa manter o texto da licença e o aviso de quem escreveu. A Apache 2.0 ainda trata de patentes.",
          },
        },
        {
          k: "texto",
          text: "Repare na palavra entrega. A obrigação da GPL nasce quando uma cópia sai para outra pessoa, e não quando você muda o programa para uso próprio. E nada disso fala de valor: a palavra inglesa `free` serve para grátis e para livre, e aqui ela quer dizer livre. Vender uma cópia, a instalação ou o suporte é permitido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-a-licenca-cobra",
            title: "O que a licença cobra?",
            level: "aquecimento",
            prompt: "Ligue cada situação ao que ela exige de quem a criou.",
            pairs: [
              {
                left: "Roteador vendido em loja, com o kernel alterado pelo fabricante",
                right: "Quem compra tem direito ao código, com as mudanças",
              },
              {
                left: "Kernel alterado que só roda nos servidores da própria empresa",
                right: "Nada a entregar: nenhuma cópia saiu de casa",
              },
              {
                left: "Aplicativo fechado que usa um componente MIT",
                right: "Manter o texto da licença e o nome dos autores",
              },
              {
                left: "Cobrar por instalar e cuidar de um Debian",
                right: "Permitido: as liberdades não tratam de valor",
              },
            ],
            hints: [
              "Comece perguntando se alguém de fora recebeu uma cópia do programa.",
              "Duas situações falam do kernel, que usa a GPL. Só numa delas o programa foi parar na mão de outra pessoa.",
            ],
            explain:
              "Os dois primeiros casos partem do mesmo kernel alterado e terminam em obrigações opostas. O que decide é a entrega. Num projeto de trabalho, anote a licença de cada componente no dia em que ele entra, e leve o caso concreto a quem cuida do jurídico.",
          },
        },
      ],
    },
    {
      id: "um-kernel-varios-sistemas",
      title: "Um kernel, vários sistemas",
      covers: ["lx-o-que-e-linux--onde-o-linux-roda"],
      blocks: [
        {
          k: "texto",
          text: "Com o kernel separado do resto, fica fácil ver onde o Linux está. No servidor e na instância de nuvem, com uma das distribuições deste capítulo ou parecida. No roteador e na TV, com meia dúzia de programas do fabricante. No celular Android, com o kernel Linux embaixo e, em volta, um sistema que não tem `apt`, `dnf` nem quase nada do que você viu aqui.",
        },
        {
          k: "texto",
          text: "O caso mais útil para o trabalho é o contêiner. Ele parece uma máquina pequena, com os próprios arquivos e o próprio `/etc/os-release`, mas não carrega um kernel. Os programas lá dentro fazem as chamadas de sistema ao kernel da máquina que o hospeda.",
        },
        {
          k: "diagrama",
          caption: "Três sistemas de arquivos, um kernel só",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Contêiner Debian 13", text: "arquivos e programas do Debian" },
              { label: "Contêiner AlmaLinux 10", text: "arquivos e programas do AlmaLinux" },
              { label: "Servidor Ubuntu 24.04", text: "os programas do próprio servidor" },
              {
                label: "Kernel 6.8.0-45-generic",
                text: "atende os três ao mesmo tempo",
                accent: true,
              },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "de-dentro-do-conteiner",
            title: "De dentro do contêiner",
            level: "pratica",
            prompt:
              "O servidor é um Ubuntu 24.04, com o kernel `6.8.0-45-generic`. Nele roda um contêiner feito da imagem do Debian 13, que usa a série `6.12` quando instalado numa máquina própria. Alguém entra no contêiner e digita as duas linhas abaixo. A segunda mostra só a linha do arquivo que começa com `ID=`. Escreva as duas respostas.",
            lang: "bash",
            code: "uname -r\ngrep '^ID=' /etc/os-release",
            accept: ["6.8.0-45-generic\nID=debian"],
            hints: [
              "Para cada linha, pergunte quem responde: o kernel ou um arquivo?",
              "O kernel é o da máquina que hospeda. O arquivo veio com a imagem.",
            ],
            explain:
              "As duas respostas parecem brigar, e as duas estão certas. Quem usa só o `uname` para descobrir o sistema de um contêiner erra sempre que a imagem não é a mesma da máquina. No Windows e no macOS, o contêiner Linux roda dentro de uma máquina virtual, e o número que aparece é o do kernel dela.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "duas-recomendacoes",
    title: "Duas recomendações por escrito",
    level: "desafio",
    prompt:
      "Duas pessoas pedem a sua indicação. As candidatas são Debian 13, Ubuntu 26.04 LTS, AlmaLinux 9, Rocky Linux 10 e Fedora, com as datas da tabela do capítulo 4.\n- Uma clínica: servidor que entra no ar em julho de 2027 e fica até 30 de junho de 2032, sem trocar de versão e sem contratar suporte extra.\n- Um estudante: notebook pessoal, quer os programas mais recentes e aceita trocar de versão todo ano.\nResponda em seis linhas, cada uma começando pelo nome:\n- `Clínica:` a distribuição e a versão.\n- `Correções até:` a data dela.\n- `Instala com:` o comando que instala programas nela.\n- `Descartada:` uma candidata que não serve à clínica, com a data ou o prazo que a elimina.\n- `Estudante:` a distribuição.\n- `Em troca:` o que o estudante vai ter de fazer por causa dessa escolha.",
    starter:
      "Clínica: a que todo mundo usa\nCorreções até:\nInstala com:\nDescartada:\nEstudante:\nEm troca:",
    rules: [
      {
        name: "Clínica: a escolha cobre até 30 de junho de 2032",
        must: ["^[\\W\\d]{0,8}cl[íi]nica[\\s*]*:\\D*(rocky|alma|rhel|red hat)\\D{0,25}10\\b"],
        fix: "Compare a data de cada candidata com 30 de junho de 2032. Uma delas perde por um mês. Escreva o nome e o número da versão.",
      },
      {
        name: "Correções até: a data da escolhida",
        must: ["^[\\W\\d]{0,8}corre[çc][õo]es at[ée][\\s*]*:.*2035"],
        fix: "Copie da tabela do capítulo 4 a data da versão que você escolheu para a clínica.",
      },
      {
        name: "Instala com: o comando da família da escolhida",
        must: ["^[\\W\\d]{0,8}instala com[\\s*]*:.*\\bdnf\\b"],
        mustNot: [
          "^[\\W\\d]{0,8}instala com[\\s*]*:.*(?<!(?:n[ãa]o|nunca|sem|em vez d[eo]|no lugar d[eo])\\W{1,3}(?:(?:é|com|o|usa|use)\\W{1,3})?)\\bapt\\b",
        ],
        fix: "A que família pertence a distribuição da clínica? O comando está na tabela do capítulo 3.",
      },
      {
        name: "Descartada: uma candidata e o prazo que a elimina",
        must: [
          "^[\\W\\d]{0,8}descartada[\\s*]*:(?:(?=.*debian)(?=.*20(?:28|30))|(?=.*ubuntu)(?=.*2031)|(?=.*alma)(?=.*2032)|(?=.*fedora)(?=.*(?:m[eê]s|\\bano|\\b13\\b|treze)))",
        ],
        fix: "Na mesma linha entram o nome da candidata e a data, ou o prazo, em que as correções dela acabam.",
      },
      {
        name: "Estudante: a candidata de ciclo curto",
        must: ["^[\\W\\d]{0,8}estudante[\\s*]*:.*fedora"],
        fix: "Qual candidata lança versão nova a cada seis meses?",
      },
      {
        name: "Em troca: o que essa escolha cobra",
        must: [
          "^[\\W\\d]{0,8}em troca[\\s*]*:(?=.{25,}).*(vers|atuali|troc|reinstal|suport|corre[çc]|migra|upgrade)",
        ],
        fix: "Diga o que ele precisa fazer, e de quanto em quanto tempo, para não ficar sem correção.",
      },
    ],
    model:
      "Clínica: Rocky Linux 10\nCorreções até: 31 de maio de 2035\nInstala com: dnf install\nDescartada: AlmaLinux 9, porque as correções acabam em 31 de maio de 2032, um mês antes do servidor parar\nEstudante: Fedora, na versão mais nova\nEm troca: precisa passar para a versão seguinte cerca de uma vez por ano, senão fica sem correção de segurança",
    hints: [
      "Comece pela clínica e risque toda candidata cuja data vem antes de 30 de junho de 2032.",
      "O Debian 13 para em 2030, o Ubuntu 26.04 em 2031 e o AlmaLinux 9 em maio de 2032. Sobra uma.",
      "O estudante aceita trocar todo ano e quer programas novos: é o perfil do ciclo curto. O que acontece se ele esquecer de trocar?",
    ],
    explain:
      "A plataforma confere a forma e os dados da tabela; o argumento é seu. Num caso real faltaria uma pergunta à clínica: quem vai cuidar da máquina conhece `apt` ou `dnf`? Se a equipe só conhece `apt`, um Debian com a troca de versão marcada no contrato pode ser a escolha melhor. E, antes de entregar, abra a página oficial e confira a data: a tabela desta aula tem mês e ano de conferência por isso.",
  },
  recap: [
    "O kernel controla o hardware, e os programas pedem o que precisam por chamadas de sistema. `uname -r` mostra a versão dele.",
    "A distribuição junta ferramentas, instalador, repositório, escolhas e calendário. Ela se identifica em `/etc/os-release`.",
    "`ID` e `ID_LIKE` dizem a família: Debian instala com `apt`, Red Hat com `dnf`.",
    "Versão se escolhe pela data em que as correções acabam, conferida na página oficial.",
    "Livre fala do que você pode fazer. Na GPL, quem recebe a cópia recebe também os direitos e o código.",
    "O contêiner traz os arquivos de um sistema e usa o kernel da máquina que o hospeda.",
  ],
};
