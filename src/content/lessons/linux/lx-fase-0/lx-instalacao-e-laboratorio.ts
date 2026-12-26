import type { Lesson } from "@/domain/lesson";

/** Uma parte do plano: do nome dela até a próxima linha que começa por um nome e dois-pontos. */
const parte = (nome: string, valor: string) =>
  `^[^\\p{L}\\n]{0,8}${nome}[^\\p{L}\\n:]{0,6}:(?:(?!\\n[^\\n:]{3,20}:)[\\s\\S])*?${valor}`;
const QUANTIDADE = "\\d[\\d.,]*\\s*(?:[gm]i?b?\\b|gigas?\\b|megas?\\b)";

export const lesson: Lesson = {
  topicId: "lx-instalacao-e-laboratorio",
  opening:
    "Você resolveu aprender Linux e colocou o instalador no notebook de sempre, o das fotos, dos contratos e dos trabalhos da faculdade. Na quarta tela ele pergunta onde instalar, e a opção já marcada é usar o disco inteiro. Um Enter ali, outro na confirmação que ninguém lê, e o sistema novo entra no lugar de tudo o que havia. Quem trabalha com servidor passa por essa tela dezenas de vezes, e erra várias. Onde se erra assim sem perder nada?",
  goal: "No fim você confere uma imagem antes de usar, escreve o plano de duas máquinas virtuais que cabem no seu computador, verifica e corrige o que o instalador entregou e sabe a ordem de salvar um ponto e voltar a ele.",
  chapters: [
    {
      id: "onde-errar",
      title: "Três lugares para errar",
      covers: ["lx-instalacao-e-laboratorio--escolher-o-ambiente"],
      blocks: [
        {
          k: "texto",
          text: "Uma máquina virtual é um computador de mentira que roda numa janela do seu. Ela tem processador, memória, disco e placa de rede próprios, e o disco dela é um arquivo comum no seu disco. Se o instalador apaga tudo, apaga o conteúdo desse arquivo. Você cria outra e recomeça. O VirtualBox faz isso no Windows, no macOS e no Linux. Quem já usa Linux pode ficar com o KVM e o `virt-manager`, que vêm dos repositórios da distribuição.",
        },
        {
          k: "texto",
          text: "Se o seu Mac tem chip da Apple, atenção à imagem: nele o VirtualBox só roda sistemas feitos para processador Arm. Baixe a que tem `arm64` no nome, no Debian, ou `aarch64`, no Rocky. Onde esta aula diz `amd64`, leia o nome da sua.",
        },
        {
          k: "tabela",
          caption: "O que cada ambiente ensina",
          head: ["Ambiente", "Serve para", "O que fica de fora"],
          rows: [
            [
              "Máquina virtual",
              "Tudo neste roteiro: instalar, particionar, quebrar a partida, montar rede",
              "Pouca coisa. Pede memória e uns 40 GB livres",
            ],
            [
              "WSL 2, no Windows",
              "Terminal, arquivos, permissões e scripts, em minutos",
              "Instalação, partições e partida: o kernel é preparado pela Microsoft e o disco já vem pronto",
            ],
            [
              "Computador só para isso",
              "O mesmo que a máquina virtual, com hardware de verdade",
              "O ponto salvo que volta em segundos",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Se for instalar num computador com dados",
          text: "Particionar apaga, e um engano de uma linha basta. Antes, copie os seus arquivos para outro disco, abra alguns a partir da cópia para provar que ela funciona, e tire esse disco da máquina. Cópia que nunca foi aberta pode estar vazia. Para esta aula, prefira a máquina virtual.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "por-onde-comecar",
            title: "Por onde a Bia começa?",
            level: "aquecimento",
            prompt:
              "A Bia tem um notebook com Windows e 8 GB de memória, que usa no trabalho. Nesta semana quer praticar terminal e scripts. No mês que vem, quer aprender a particionar um disco e a consertar uma máquina que não liga. Qual plano atende as duas coisas com menos risco?",
            options: [
              {
                text: "WSL agora, e máquina virtual quando chegar a vez de disco e partida",
                correct: true,
                feedback:
                  "O WSL fica pronto em minutos e cobre a semana. Partição e partida só existem de verdade na máquina virtual.",
              },
              {
                text: "WSL para tudo, porque a versão 2 já usa um kernel Linux de verdade",
                correct: false,
                feedback:
                  "O kernel é de verdade, mas quem liga o sistema e cria o disco é o Windows. Não há instalador, partição nem partida para treinar.",
              },
              {
                text: "Instalar ao lado do Windows, porque só o hardware real ensina de verdade",
                correct: false,
                feedback:
                  "Funciona, e põe os arquivos do trabalho na linha de tiro. A máquina virtual ensina os mesmos passos sem esse risco.",
              },
              {
                text: "Ler sobre o assunto até conseguir um segundo computador só para isso",
                correct: false,
                feedback:
                  "Ela já tem o que precisa. Administração se aprende mexendo, e 8 GB dão para começar hoje.",
              },
            ],
            hints: [
              "São dois objetivos com exigências diferentes. A mesma ferramenta precisa servir aos dois?",
              "Olhe a coluna do que fica de fora em cada ambiente.",
            ],
            explain:
              "Um ambiente não exclui o outro, e muita gente que administra servidores usa os dois: o WSL para o comando rápido, a máquina virtual para o que pode dar errado.",
          },
        },
      ],
    },
    {
      id: "a-imagem-conferida",
      title: "O arquivo chegou inteiro?",
      covers: ["lx-instalacao-e-laboratorio--imagem-conferida"],
      blocks: [
        {
          k: "texto",
          text: "O instalador vem numa imagem ISO, um arquivo que guarda um disco inteiro. São centenas de megabytes ou mais, e basta a conexão falhar no meio para ele chegar estragado. O defeito aparece do pior jeito, com um erro estranho na metade da instalação. Por isso o projeto publica, ao lado da imagem, um resumo dela: 64 letras e números calculados a partir de todos os bytes, chamado SHA-256.",
        },
        {
          k: "terminal",
          title: "Um caractere muda, o resumo inteiro muda",
          lines: [
            { cmd: "echo sala 1 > a.txt" },
            { cmd: "echo sala 2 > b.txt" },
            { cmd: "sha256sum a.txt b.txt" },
            {
              out: "1d781ae2847ab77c55f994f01828f71770c7aaf19a13b207db961715ce29906a  a.txt\nf5bb2dfd5618d948b65e11021380c1364ffe5cd61153bd9ca848b21b773c5e84  b.txt",
            },
          ],
        },
        {
          k: "texto",
          text: "No Debian, os resumos publicados ficam num arquivo chamado `SHA256SUMS`, na mesma pasta de download. Com `-c`, o `sha256sum` lê essa lista, refaz a conta de cada arquivo e responde `OK` ou `FAILED`, que quer dizer falhou. A lista cita imagens que você não baixou, e `--ignore-missing` manda pular as que faltam.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "uma-das-duas-nao-presta",
            title: "Uma das duas não presta",
            level: "pratica",
            prompt:
              "Você baixou para `~/isos` duas imagens do Debian e a lista de resumos publicada. Numa delas a conexão caiu. Aqui os arquivos são miniaturas, mas a conferência é a de verdade.\n1. Entre na pasta com `cd ~/isos` e veja o que há nela com `ls`.\n2. Confira as imagens contra `SHA256SUMS` e guarde o resultado em `~/conferencia.txt`, com `>` no fim da linha.\n3. Apague só a imagem que falhou, com `rm` e o nome dela. O `rm` não tem lixeira: releia o nome antes do Enter.",
            setup: {
              files: {
                "/home/ana/isos/SHA256SUMS":
                  "7f9f02664387c097528257008ad52192069fabaf3cc7ae8acbfe32a382668b32  debian-13.8.0-amd64-netinst.iso\n82fedc4fda735230c44ceff04886468577c2c93ac039f6cd0e4297bf64008395  debian-edu-13.8.0-amd64-netinst.iso\n3b95db4cbea7be8578bbced824abedf140e3192cfe14cc0e0299ea35ee8dd827  debian-mac-13.8.0-amd64-netinst.iso\n",
                "/home/ana/isos/debian-13.8.0-amd64-netinst.iso":
                  "imagem do Debian 13.8, miniatura para treino\n",
                "/home/ana/isos/debian-edu-13.8.0-amd64-netinst.iso":
                  "imagem do Debian Edu 13.8, miniat",
              },
            },
            goals: [
              {
                name: "O resultado da conferência está em `conferencia.txt`",
                check: "grep -qx 'debian-13.8.0-amd64-netinst.iso: OK' /home/ana/conferencia.txt",
                hint: "A linha começa com `sha256sum -c SHA256SUMS`. Rode de dentro de `~/isos`: a lista traz só nomes, sem a pasta.",
              },
              {
                name: "A imagem que falhou foi apagada",
                check: "[ -d /home/ana/isos ] && [ -z \"$(find /home /tmp -name 'debian-edu*')\" ]",
                hint: "Procure `FAILED` em `~/conferencia.txt`. O nome está no começo da linha.",
              },
              {
                name: "A imagem boa e a lista publicada continuam como chegaram",
                check:
                  'cd /home/ana/isos && [ "$(sha256sum < debian-13.8.0-amd64-netinst.iso | cut -c1-64)" = 7f9f02664387c097528257008ad52192069fabaf3cc7ae8acbfe32a382668b32 ] && [ "$(sha256sum < SHA256SUMS | cut -c1-64)" = dfc2312ec35ca3eeb418a798a8b5e3ab8cdb6055dba32dd88fac2b0aa3c025e9 ]',
                hint: "Refazer a lista a partir das suas cópias não prova nada: ela passaria a concordar com o defeito. Reinicie o exercício.",
              },
            ],
            solution: [
              "cd ~/isos",
              "ls",
              "sha256sum -c SHA256SUMS --ignore-missing > ~/conferencia.txt",
              "cat ~/conferencia.txt",
              "rm debian-edu-13.8.0-amd64-netinst.iso",
            ],
            hints: [
              "Rode primeiro sem guardar: `sha256sum -c SHA256SUMS --ignore-missing`. A resposta tem uma linha por imagem.",
              "Repita a mesma linha com `> ~/conferencia.txt` no fim. O aviso que ainda aparece na tela é sobre a que falhou.",
              "A que falhou é a `debian-edu`. O Tab completa nome de arquivo: digite `rm debian-e` e aperte Tab.",
            ],
            explain:
              "Agora falta baixar de novo a que falhou e repetir a conferência. Guarde a linha com `OK` junto da imagem: seis meses depois, ela responde se o arquivo ainda é o mesmo. O Rocky Linux publica a lista dele num arquivo chamado `CHECKSUM`, e o mesmo comando a lê. No Windows, `Get-FileHash` no PowerShell calcula o SHA-256, e a comparação fica por sua conta.",
          },
        },
        {
          k: "pense",
          question:
            "Alguém invade o site e troca a imagem por uma com programa espião. Você baixa a imagem e a lista de resumos desse mesmo site, e a conferência diz `OK`. O que ela provou?",
          answer:
            "Que o arquivo chegou igual ao que o site oferecia, e só. Quem trocou a imagem trocou também o resumo. Para saber quem publicou, existe a assinatura: um arquivo como `SHA256SUMS.sign`, feito com uma chave que só o projeto tem.",
        },
        {
          k: "texto",
          text: "Essa conferência você faz na sua máquina, com o programa `gpg`; o terminal desta aula não tem. Baixe `SHA256SUMS.sign` da mesma pasta e rode `gpg --verify SHA256SUMS.sign SHA256SUMS`. Na primeira vez ele responde `No public key` e mostra o número da chave que falta. Procure esse número na página do Debian sobre autenticidade, nos recursos deste tópico. Só se ele estiver lá, busque a chave com `gpg --keyserver keyring.debian.org --recv-keys NÚMERO` e verifique outra vez:",
        },
        {
          k: "terminal",
          title: "A lista do Debian 13.8, conferida de verdade",
          lines: [
            { cmd: "gpg --verify SHA256SUMS.sign SHA256SUMS" },
            {
              out: 'gpg: Signature made Sat Nov 21 15:13:00 2026 -03\ngpg:                using RSA key DF9B9C49EAA9298432589D76DA87E80D6294BE9B\ngpg: Good signature from "Debian CD signing key <debian-cd@lists.debian.org>" [unknown]\ngpg: WARNING: This key is not certified with a trusted signature!\ngpg:          There is no indication that the signature belongs to the owner.\nPrimary key fingerprint: DF9B 9C49 EAA9 2984 3258  9D76 DA87 E80D 6294 BE9B',
            },
          ],
        },
        {
          k: "texto",
          text: "`Good signature` diz que a lista não mudou desde que foi assinada. O aviso em maiúsculas é esperado: o `gpg` lembra que não sabe de quem é a chave. Você sabe, porque comparou o número, que reaparece na última linha, com a página do projeto. Se aparecer `BAD signature`, não use nada do que baixou.",
        },
      ],
    },
    {
      id: "a-maquina-de-mentira",
      title: "Monte a máquina de mentira",
      covers: ["lx-instalacao-e-laboratorio--virtualizacao-e-uefi"],
      blocks: [
        {
          k: "texto",
          text: "O programa que cria máquinas virtuais usa um recurso do processador, chamado VT-x na Intel e AMD-V na AMD. Em muitos computadores ele vem desligado no firmware, o programa gravado na placa que roda antes do sistema. Se a primeira máquina virtual não ligar e a mensagem falar em virtualização, procure essa opção nas telas de configuração que abrem ao ligar o computador, em geral perto das opções da CPU. O caminho muda de um fabricante para outro.",
        },
        {
          k: "tabela",
          caption: "Sem interface gráfica, segundo os guias de cada projeto",
          head: ["Sistema", "Memória", "Disco", "Processador"],
          rows: [
            ["Debian 13", "512 MB no mínimo, 1 GB recomendado", "4 GB", "Qualquer um de 64 bits"],
            [
              "Rocky Linux 10",
              "2 GB no mínimo",
              "10 GB no mínimo, 20 GB recomendados",
              "Precisa da geração `x86-64-v3`, que traz as instruções AVX2",
            ],
          ],
        },
        {
          k: "texto",
          text: "Se o seu processador é antigo e não tem AVX2, o Rocky 10 não roda. O AlmaLinux 10 publica uma imagem à parte para esses casos, com `x86_64_v2` no nome. E dê a cada máquina só o que ela precisa: a memória que ela usa sai do seu sistema, e quando a do computador acaba tudo fica lento de uma vez.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-ainda-cabe",
            title: "Quanto ainda cabe?",
            level: "aquecimento",
            prompt:
              "O seu computador tem 8 GB de memória, e você decidiu que metade fica com ele. O programa de máquinas virtuais pede os valores em MB, e 1 GB vale 1024 MB. Você dá 1024 MB ao Debian e 2048 MB ao Rocky, com as duas ligadas ao mesmo tempo. Quantos MB ainda dá para distribuir entre elas?",
            answer: 1024,
            tolerance: 30,
            unit: "MB",
            hints: [
              "Primeiro, quantos MB ficaram para as máquinas virtuais? É metade de 8 GB.",
              "São 4096 MB para as duas. Tire o que já foi dado.",
            ],
            explain:
              "Sobram 1024 MB, que vão bem no Rocky. Num computador de 16 GB a mesma conta dá folga para uma terceira máquina. Num de 4 GB, ligue uma por vez.",
          },
        },
        {
          k: "texto",
          text: "Uma escolha precisa vir antes de instalar, porque trocar depois dá trabalho: o firmware da máquina virtual. O antigo se chama BIOS; o atual, UEFI, é o que os servidores e os computadores novos usam. Nas configurações da máquina virtual, procure a opção com EFI no nome e ligue. Com UEFI, o instalador cria uma partição a mais, a EFI, onde fica o programa que dá a partida.",
        },
        {
          k: "terminal",
          title: "Esta máquina de treino subiu por UEFI?",
          lines: [
            { cmd: "ls /sys/firmware/efi" },
            { out: "ls: cannot access '/sys/firmware/efi': No such file or directory" },
          ],
        },
        {
          k: "texto",
          text: "A mensagem diz que a pasta não existe, então esta subiu por BIOS. Na que você vai instalar, o mesmo comando precisa listar alguns nomes.",
        },
      ],
    },
    {
      id: "o-desenho-do-disco",
      title: "O desenho do disco",
      covers: ["lx-instalacao-e-laboratorio--desenho-do-disco"],
      blocks: [
        {
          k: "texto",
          text: "Partição é um pedaço do disco tratado como se fosse um disco separado. No Linux, cada uma aparece como uma pasta: a que guarda o sistema é a raiz, escrita `/`, e as outras se encaixam dentro dela.",
        },
        {
          k: "tabela",
          caption: "As partes que o instalador oferece",
          head: ["Parte", "O que guarda", "Quando separar"],
          rows: [
            ["EFI", "O programa que dá a partida", "Sempre que a máquina usa UEFI"],
            [
              "`/boot`",
              "O kernel",
              "Quando o disco é cifrado ou usa LVM, a camada que deixa mudar o tamanho das partes depois",
            ],
            ["`/`", "O sistema e, se nada for separado, todo o resto", "Existe sempre"],
            [
              "Swap",
              "O que não coube na memória e pode esperar",
              "Quase sempre; o guia do Debian sugere não menos que 512 MB",
            ],
            ["`/home`", "As pastas pessoais", "Máquina com muitas pessoas"],
            ["`/var`", "Registros, filas e bancos de dados", "Servidor que grava muito"],
          ],
        },
        {
          k: "pense",
          question:
            "Um serviço com defeito começa a gravar mil linhas de registro por segundo em `/var/log`, na madrugada. O que muda, de manhã, entre uma máquina com tudo em `/` e outra com `/var` separada?",
          answer:
            "Na primeira, o disco inteiro enche. Programas que não têm nada com o assunto param de gravar, e até entrar na máquina para consertar pode falhar. Na segunda, só `/var` enche: o serviço para, e o resto continua de pé. O preço vem no dia a dia, com 10 GB sobrando em `/var` e a raiz cheia. O LVM alivia isso, porque deixa uma parte crescer depois; ele tem um tópico próprio mais adiante.",
        },
        {
          k: "texto",
          text: "Na sua máquina de estudo, aceite o desenho simples que o instalador sugere, com tudo em `/`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-plano-que-nao-liga",
            title: "O plano que não liga",
            level: "pratica",
            prompt:
              "Um colega escreveu o plano do laboratório dele. As duas máquinas precisam ficar ligadas ao mesmo tempo. Marque as duas linhas que fazem o plano falhar: numa falta memória para o próprio computador, na outra falta uma parte do disco.",
            lang: "texto",
            code: "computador: 8 GB de memória, 100 GB livres\ndebian01: 2 GB de memória, disco de 20 GB\nrocky01: 6 GB de memória, disco de 20 GB\nfirmware das duas: UEFI\ndisco da debian01: EFI 1 GB, /boot 1 GB, / 16 GB, swap 2 GB\ndisco da rocky01: /boot 1 GB, / 17 GB, swap 2 GB\nrede: placa 1 em NAT, placa 2 em rede interna",
            lines: [3, 6],
            hints: [
              "Some a memória das duas máquinas e compare com a do computador.",
              "As duas usam UEFI. Que partição o UEFI exige, e em qual disco ela não aparece?",
            ],
            explain:
              "2 mais 6 dá os 8 GB inteiros, e o sistema principal fica sem nada. Com 2 GB em cada uma, sobram 4. No disco da rocky01, falta a partição EFI: o instalador reclama ou a máquina não dá a partida. As contas do disco fechavam em 20 GB nas duas, e por isso esse erro passa batido.",
          },
        },
      ],
    },
    {
      id: "o-que-o-instalador-entregou",
      title: "O que o instalador entregou?",
      covers: ["lx-instalacao-e-laboratorio--instalacao-minima"],
      blocks: [
        {
          k: "texto",
          text: "Servidor não precisa de área de trabalho: cada programa a mais é algo para atualizar e uma porta possível para invasão. Na tela de escolha de programas, desmarque o ambiente gráfico e deixe o servidor SSH, que é como você vai entrar pela rede. Escolha também o nome da máquina, o fuso horário, o teclado e uma conta comum, que vai administrar com `sudo`.",
        },
        {
          k: "texto",
          text: "O root é a conta que pode tudo, e nenhuma pessoa deveria trabalhar com ela. No Debian, deixe a senha de root vazia: o instalador desativa a conta e libera o `sudo` para o primeiro usuário. No Rocky 10 o root já vem desativado, e você marca a sua conta como administradora na tela em que a cria.",
        },
        {
          k: "tabela",
          caption: "A conferência do primeiro login",
          head: ["Pergunta", "Comando", "O que ver"],
          rows: [
            ["Que nome ela tem?", "`hostname`", "O nome do plano"],
            [
              "Ela conhece o próprio nome?",
              "`cat /etc/hosts`",
              "O mesmo nome na linha `127.0.1.1`, que o instalador do Debian cria",
            ],
            ["Que fuso?", "`timedatectl`", "A linha `Time zone`"],
            ["O SSH está no ar agora?", "`systemctl is-active ssh`", "`active`"],
            ["E sobe sozinho na próxima vez?", "`systemctl is-enabled ssh`", "`enabled`"],
            ["Eu administro?", "`groups`", "`sudo` no Debian, `wheel` no Rocky"],
          ],
        },
        {
          k: "terminal",
          title: "Uma instalação que saiu diferente do plano",
          lines: [
            { cmd: "hostname" },
            { out: "lab" },
            { cmd: "systemctl is-active ssh" },
            { out: "inactive" },
            { cmd: "systemctl is-enabled ssh" },
            { out: "disabled" },
          ],
        },
        {
          k: "texto",
          text: "Ninguém reinstala por causa disso. Pôr `sudo` na frente de uma linha a executa como administrador; na sua máquina ele pede a sua senha, aqui não. `sudo hostnamectl set-hostname NOME` troca o nome e grava a troca, mas não mexe em `/etc/hosts`, a lista de nomes que a máquina consulta primeiro. Ali, `sudo sed -i 's/VELHO/NOVO/' /etc/hosts` troca um texto por outro dentro do arquivo. `sudo timedatectl set-timezone America/Recife` troca o fuso, e `timedatectl list-timezones` lista os nomes aceitos. `sudo systemctl start ssh` sobe o serviço agora, `sudo systemctl enable ssh` manda subir a cada partida, e `enable --now` faz as duas coisas. No Rocky o serviço se chama `sshd`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "acerte-a-instalacao",
            title: "Deixe como estava no plano",
            level: "pratica",
            prompt:
              "O instalador terminou e a máquina não ficou como você pediu. O plano era este:\n- nome da máquina: `debian01`, também na linha `127.0.1.1` de `/etc/hosts`;\n- fuso: `America/Sao_Paulo`;\n- servidor SSH no ar agora;\n- servidor SSH subindo sozinho a cada partida.\nConfira ponto por ponto e corrija. O nome precisa continuar valendo depois de reiniciar.",
            setup: { services: [{ name: "ssh", active: false, enabled: false }] },
            goals: [
              {
                name: "O nome gravado é `debian01`",
                check: "[ \"$(tr -d ' \\n' < /etc/hostname)\" = debian01 ]",
                hint: "O `hostname` sozinho troca o nome só até reiniciar. Quem grava em `/etc/hostname` é o `hostnamectl`.",
              },
              {
                name: "`/etc/hosts` tem o nome novo",
                check: "grep -Eq '^127\\.0\\.1\\.1[[:space:]].*\\bdebian01\\b' /etc/hosts",
                hint: "`cat /etc/hosts` mostra o nome velho na linha `127.0.1.1`. É ele que entra no lugar de `VELHO`.",
              },
              {
                name: "O fuso é o de São Paulo",
                check:
                  '[ "$(timedatectl show -p Timezone --value)" = America/Sao_Paulo ] || [ "$(readlink /etc/localtime)" = /usr/share/zoneinfo/America/Sao_Paulo ]',
                hint: "O nome do fuso vai sem acento, com maiúsculas e um sublinhado no lugar do espaço.",
              },
              {
                name: "O SSH está no ar agora",
                check: "systemctl is-active -q ssh && ss -Hltn 'sport = :22' | grep -q .",
                hint: "Subir agora é o `start`.",
              },
              {
                name: "O SSH sobe sozinho a cada partida",
                check: "systemctl is-enabled -q ssh",
                hint: "Subir na partida é o `enable`. Um não faz o trabalho do outro.",
              },
            ],
            solution: [
              "hostname",
              "timedatectl",
              "systemctl is-active ssh",
              "systemctl is-enabled ssh",
              "sudo hostnamectl set-hostname debian01",
              "sudo sed -i 's/lab/debian01/' /etc/hosts",
              "cat /etc/hosts",
              "sudo timedatectl set-timezone America/Sao_Paulo",
              "sudo systemctl enable --now ssh",
            ],
            hints: [
              "Rode os comandos da tabela primeiro e anote o que veio diferente. Nenhum deles muda nada.",
              "Todos os comandos que corrigem estão no último parágrafo antes do exercício, e todos precisam de `sudo`.",
              "Para o SSH, `sudo systemctl enable --now ssh` resolve os dois últimos pontos de uma vez.",
            ],
            explain:
              "Conferir é ler, corrigir é mudar, e separar as duas coisas evita consertar o que já estava certo. Nome velho em `/etc/hosts` costuma aparecer depois, como um aviso de que a máquina não encontra a si mesma. O engano mais comum, porém, é parar no `start`: o SSH funciona hoje e some na primeira queda de energia. Guarde essa tabela: ela serve para qualquer servidor que alguém entregar a você.",
          },
        },
      ],
    },
    {
      id: "uma-rede-so-das-duas",
      title: "Uma rede só das duas",
      covers: ["lx-instalacao-e-laboratorio--rede-do-laboratorio"],
      blocks: [
        {
          k: "texto",
          text: "Dê duas placas de rede a cada máquina virtual. A primeira fica em NAT: ela sai para a internet pela conexão do seu computador, para baixar pacotes, e nada de fora entra. A segunda fica em rede interna: um cabo imaginário que liga só as máquinas virtuais. Ali você testa firewall e servidor sem expor nada a ninguém.",
        },
        {
          k: "diagrama",
          caption: "Cada máquina tem dois caminhos, e eles não se misturam",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "net", label: "Internet" },
              { id: "nat", label: "NAT", hint: "uma por máquina" },
              { id: "deb", label: "debian01" },
              { id: "roc", label: "rocky01" },
              { id: "int", label: "Rede interna", hint: "10.10.10.0/24", accent: true },
            ],
            edges: [
              { from: "deb", to: "nat", label: "placa 1" },
              { from: "roc", to: "nat", label: "placa 1" },
              { from: "nat", to: "net" },
              { from: "deb", to: "int", label: "placa 2" },
              { from: "roc", to: "int", label: "placa 2" },
            ],
          },
        },
        {
          k: "codigo",
          lang: "texto",
          title: "ip -br address na debian01, com o VirtualBox",
          code: "lo               UNKNOWN        127.0.0.1/8\nenp0s3           UP             10.0.2.15/24\nenp0s8           UP             10.10.10.11/24",
          notes: [
            {
              from: 1,
              text: "A própria máquina falando consigo. Existe em toda parte, ignore. Na sua tela aparece também um endereço longo em cada linha, começado por `fe80` ou `::1`.",
            },
            {
              from: 2,
              text: "A placa em NAT. O VirtualBox entrega este mesmo endereço a cada máquina.",
            },
            {
              from: 3,
              text: "A rede interna. Com `/24`, as máquinas se falam quando os três primeiros números são iguais.",
            },
          ],
        },
        {
          k: "texto",
          text: "Na rede interna ninguém distribui endereços, então a segunda placa começa sem nenhum. Para o primeiro teste, ponha um à mão em cada máquina: `sudo ip link set enp0s8 up` liga a placa e `sudo ip address add 10.10.10.11/24 dev enp0s8` dá o endereço. Na outra, use `10.10.10.12`. Ele some quando a máquina reinicia; deixar permanente é assunto da fase de rede.",
        },
        {
          k: "terminal",
          title: "Três perguntas, três respostas",
          lines: [
            { cmd: "ping -c 3 10.10.10.12" },
            {
              out: "PING 10.10.10.12 (10.10.10.12) 56(84) bytes of data.\n64 bytes from 10.10.10.12: icmp_seq=1 ttl=64 time=0.033 ms\n64 bytes from 10.10.10.12: icmp_seq=2 ttl=64 time=0.060 ms\n64 bytes from 10.10.10.12: icmp_seq=3 ttl=64 time=0.100 ms\n\n--- 10.10.10.12 ping statistics ---\n3 packets transmitted, 3 received, 0% packet loss, time 2039ms\nrtt min/avg/max/mdev = 0.033/0.064/0.100/0.027 ms",
            },
          ],
        },
        {
          k: "texto",
          text: "O `-c 3` manda três perguntas e para. A linha que interessa é a do fim: `3 received` quer dizer que as três voltaram, e `0 received` que ninguém respondeu. Com a outra máquina desligada, você lê também `Destination Host Unreachable`, destino inalcançável. No seu laboratório, faça o teste nos dois sentidos, da debian01 para a rocky01 e de volta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-ping-que-nao-prova",
            title: "O ping que não prova nada",
            level: "pratica",
            prompt:
              "Um colega montou as duas máquinas só com a placa em NAT. Nas duas, `ip -br address` mostra `10.0.2.15/24`. De dentro da debian01 ele roda `ping -c 3 10.0.2.15`, recebe três respostas e conclui que ela enxerga a rocky01. O que aconteceu?",
            options: [
              {
                text: "A conclusão está certa: com respostas recebidas, há alguém do outro lado",
                correct: false,
                feedback: "Há alguém, sim: ela mesma. O endereço pedido é o da própria debian01.",
              },
              {
                text: "A debian01 respondeu a si mesma, e as duas seguem sem caminho entre elas",
                correct: true,
                feedback:
                  "Cada NAT é um mundo à parte, e por isso o endereço se repete. Falta a placa em rede interna.",
              },
              {
                text: "As duas responderam juntas, por isso é preciso trocar um dos endereços",
                correct: false,
                feedback:
                  "Elas nem estão na mesma rede. Trocar o número dentro do NAT não cria um caminho entre as máquinas.",
              },
              {
                text: "Quem respondeu foi o seu computador, que faz a ponte entre as duas máquinas",
                correct: false,
                feedback:
                  "No NAT, o computador leva o tráfego para a internet e não liga uma máquina virtual à outra.",
              },
            ],
            hints: [
              "Leia de novo o endereço que ele pediu e o endereço da máquina em que ele estava.",
              "Se as duas têm o mesmo número, estão na mesma rede?",
            ],
            explain:
              "Antes de acreditar num teste de rede, confira com quem você falou. Endereços diferentes, resposta nos dois sentidos e, para tirar a dúvida, desligue a outra máquina: o `ping` tem de parar de responder.",
          },
        },
      ],
    },
    {
      id: "o-caminho-de-volta",
      title: "O caminho de volta",
      covers: ["lx-instalacao-e-laboratorio--snapshot-e-volta"],
      blocks: [
        {
          k: "texto",
          text: "O snapshot, ou ponto salvo, guarda o estado da máquina virtual num instante. A partir dali, o que mudar é gravado à parte. Voltar é jogar fora essa parte: tudo o que você fez depois do ponto some, inclusive o que tinha dado certo. Faça o primeiro com a máquina desligada, logo depois da instalação conferida, e chame de `limpo`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "quebrar-e-voltar",
            title: "Quebre de propósito e volte",
            level: "pratica",
            prompt:
              "Coloque em ordem o ensaio que prova que o seu ponto salvo funciona. O ponto é criado com a máquina desligada, e a máquina também fica desligada para voltar a ele.",
            items: [
              "Conferir a instalação e desligar a máquina pelo próprio sistema",
              "Criar o ponto salvo `limpo`",
              "Ligar, remover o servidor SSH e ver a conexão ser recusada",
              "Desligar a máquina quebrada",
              "Restaurar o ponto `limpo`",
              "Ligar e confirmar que o SSH aceita conexão outra vez",
            ],
            hints: [
              "O ponto só vale se foi criado antes do estrago e depois da conferência.",
              "O último passo confere se a máquina voltou mesmo ao estado de antes.",
            ],
            explain:
              "Quem pula o último passo descobre no dia ruim que o ponto era de antes da rede funcionar, ou que nem foi salvo. Anote quanto tempo levou a volta: costuma ser questão de segundos, e é esse número que faz você perder o medo de testar.",
          },
        },
        {
          k: "texto",
          text: "Ponto salvo não é cópia de segurança. Ele mora no mesmo disco que a máquina virtual e depende do arquivo original: se o disco do computador morrer, os dois vão juntos. E ele cresce com o uso. Mantenha poucos, com nome que diga o que são, e apague os que já serviram. O que não pode sumir, como as suas anotações, vai para outro disco.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-pior-caso-do-disco",
            title: "O pior caso do disco",
            level: "pratica",
            prompt:
              "Você criou duas máquinas com disco de 20 GB cada. O arquivo começa pequeno e cresce até esse limite. Depois do ponto salvo, as mudanças vão para outro arquivo, que também pode crescer até 20 GB. Com um ponto salvo em cada máquina, quantos GB o laboratório pode ocupar, no pior caso?",
            answer: 80,
            tolerance: 0,
            unit: "GB",
            hints: [
              "Calcule uma máquina primeiro: o arquivo original mais o arquivo das mudanças.",
              "São até 40 GB por máquina.",
            ],
            explain:
              "O programa mostra 20 GB na tela, e o disco do seu computador pode perder 80. É raro chegar lá, e fácil encher um disco com seis pontos esquecidos. Quando o espaço acaba, todas as máquinas travam juntas.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "No WSL a volta é por exportação",
          text: "No PowerShell, `wsl --export Debian C:\\copias\\limpo.tar` guarda a distribuição inteira num arquivo. `wsl --import Treino C:\\wsl\\treino C:\\copias\\limpo.tar` cria outra a partir dele, ao lado da original, para você estragar. Cuidado com `wsl --unregister`: ele apaga a distribuição e tudo o que há nela, sem pergunta.",
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "o-plano-do-laboratorio",
    title: "O plano do seu laboratório",
    level: "desafio",
    prompt:
      "Escreva o plano antes de abrir o programa de máquinas virtuais, com os números do seu computador. Se ainda não souber quais são, use 8 GB de memória e 100 GB livres. As duas máquinas ficam ligadas juntas, e metade da memória continua com o computador. São cinco partes, cada uma começando pelo nome:\n- `Máquinas:` a memória e o disco da debian01 e da rocky01.\n- `Rede:` o tipo das duas placas, e para que serve cada uma.\n- `Ponto salvo:` o nome, e como a máquina está na hora de salvar.\n- `Prova da volta:` o que você vai estragar e o que vai mostrar que voltou.\n- `Cópia:` onde ficam as anotações que não podem sumir com o laboratório.",
    starter: "Máquinas:\nRede:\nPonto salvo:\nProva da volta:\nCópia:",
    rules: [
      {
        name: "Máquinas: memória e disco, com a unidade",
        must: ["debian", "rocky", `(?:${QUANTIDADE}[\\s\\S]*?){2}`, "\\bdisco|\\bhd\\b|\\bssd\\b"],
        fix: "Escreva quanto de memória e quanto de disco cada uma recebe, em GB ou MB.",
      },
      {
        name: "Rede: as duas placas",
        must: [parte("rede", "\\bnat\\b"), parte("rede", "\\bintern[ao]")],
        fix: "Uma placa sai para a internet, a outra liga só as máquinas virtuais. Os dois tipos têm nome no capítulo 6.",
      },
      {
        name: "Ponto salvo: a máquina desligada",
        must: [parte("ponto salvo", "(?:deslig|parad|apagad|antes de ligar)")],
        fix: "Diga em que estado a máquina está quando você cria o ponto. O capítulo 7 recomenda um.",
      },
      {
        name: "Prova da volta: o estrago e o retorno",
        must: [
          parte("prova da volta", "(?:restaur|volt|recuper|retorn)"),
          parte("prova da volta", ".{30}"),
        ],
        fix: "Conte o que você vai estragar de propósito, a volta ao ponto e o que precisa funcionar de novo.",
      },
      {
        name: "Cópia: em outro lugar",
        must: [
          parte(
            "c[óo]pia",
            "(?:outr[oa] (?:disco|hd|ssd|computador|m[áa]quina f[íi]sica|lugar|aparelho|notebook)|extern|pen ?-?drive|\\busb\\b|nuvem|drive\\b|dropbox|\\bgit|celular|e-?mail|cart[ãa]o|papel|servidor d[aeo]|em casa)",
          ),
        ],
        fix: "Ponto salvo e pasta no mesmo disco morrem junto com ele. Diga em que outro lugar as anotações ficam.",
      },
    ],
    model:
      "Máquinas: debian01 com 1 GB de memória e 20 GB de disco, rocky01 com 2 GB de memória e 20 GB de disco. Sobram 5 GB de memória para o computador\nRede: placa 1 em NAT, para baixar pacotes da internet. Placa 2 em rede interna, para uma máquina falar com a outra\nPonto salvo: limpo, criado com a máquina desligada, depois da conferência\nProva da volta: removo o servidor SSH, vejo a conexão falhar, restauro o ponto e confirmo que ela volta a ser aceita\nCópia: as anotações ficam num pendrive e na nuvem",
    hints: [
      "Comece pela memória. Metade fica com o computador, o Debian pede 1 GB e o Rocky pelo menos 2.",
      "O capítulo 6 tem as duas placas. O 7 tem o ponto salvo e a cópia.",
      "Para a prova da volta, use o ensaio que você ordenou no capítulo 7, com as suas palavras.",
    ],
    explain:
      "A plataforma só procura as partes. As contas são suas: some a memória das duas e veja se sobra metade; some os discos, com espaço para o ponto salvo crescer. Com o plano na mão, a instalação vira execução: crie as duas máquinas, escolha UEFI, siga o guia oficial de cada projeto, que está nos recursos do tópico, e rode a conferência do capítulo 5 no primeiro login. E guarde este texto: ele é a primeira página do seu caderno de operação.",
  },
  recap: [
    "Máquina virtual serve para tudo neste roteiro. O WSL cobre terminal e scripts. Computador com dados, só depois de uma cópia testada.",
    "`sha256sum -c SHA256SUMS --ignore-missing` acusa download estragado. Só a assinatura diz quem publicou.",
    "UEFI se escolhe antes de instalar e pede uma partição EFI.",
    "Depois do primeiro login, confira nome, fuso, SSH no ar e SSH ligado na partida.",
    "NAT leva à internet, rede interna liga as máquinas entre si, e o `ping` se testa nos dois sentidos.",
    "Ponto salvo desfaz erro. Contra disco morto, só uma cópia em outro lugar.",
  ],
};
