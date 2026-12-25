import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_00: Topic[] = [
  defineTopic("lx-o-que-e-linux", {
    summary:
      "O que é o kernel, o que uma distribuição acrescenta a ele e como escolher entre as famílias Debian e Red Hat olhando suporte, pacotes e licença.",
    why: 'Muita gente trava antes de começar porque trata Linux como um programa só e tenta escolher "o melhor". Numa empresa a pergunta é outra: esta versão ainda recebe correção de segurança, qual gerenciador de pacotes ela usa e o que muda se o manual foi escrito para outra distribuição. Quem separa kernel, distribuição e pacote lê qualquer tutorial sabendo o que se aplica à própria máquina.',
    subtopics: [
      {
        id: "lx-o-que-e-linux--kernel-e-programas",
        text: "Kernel e espaço do usuário: o kernel é o programa que controla processador, memória, disco e rede. Os outros programas pedem as coisas a ele por chamadas de sistema. `uname -r` mostra a versão do kernel, não a da distribuição",
      },
      {
        id: "lx-o-que-e-linux--o-que-a-distribuicao-acrescenta",
        text: "Distribuição: kernel, ferramentas, instalador, repositório de pacotes e escolhas padrão, mantidos por uma comunidade ou empresa. `/etc/os-release` diz qual é a sua, em campos como `ID` e `VERSION_ID`",
      },
      {
        id: "lx-o-que-e-linux--familias-debian-e-red-hat",
        text: "Duas famílias para dominar: Debian e Ubuntu usam pacotes `.deb` e `apt`; Fedora, CentOS Stream, RHEL, Rocky Linux e AlmaLinux usam `.rpm` e `dnf`. O que muda (pacotes, alguns nomes e caminhos) e o que é igual (shell, permissões, systemd)",
      },
      {
        id: "lx-o-que-e-linux--suporte-e-fim-de-vida",
        text: "Suporte e fim de vida: versão de ciclo longo (Debian estável, Ubuntu LTS, RHEL e compatíveis) contra ciclo curto (Fedora) e lançamento contínuo (Arch). Achar na página oficial a data em que as correções acabam antes de instalar",
      },
      {
        id: "lx-o-que-e-linux--licencas-livres",
        text: "Software livre: as quatro liberdades (usar, estudar, modificar, distribuir) e a diferença entre licença com reciprocidade, como a GPL, e permissiva, como MIT e Apache 2.0. O kernel usa a GPL versão 2. Livre fala de liberdade, não de preço",
      },
      {
        id: "lx-o-que-e-linux--onde-o-linux-roda",
        text: "Onde ele está: servidor, instância de nuvem, roteador, TV e Android, que usa o kernel Linux com outros programas em volta. Um contêiner Linux usa o kernel da máquina que o hospeda, por isso `uname -r` dá o mesmo valor dentro e fora dele",
      },
    ],
    tools: [
      "`uname`, `cat` e o arquivo `/etc/os-release`",
      "Páginas oficiais de ciclo de vida de Debian, Ubuntu, Fedora e RHEL",
      "Um navegador e uma planilha simples para comparar",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI Linux Essentials: evolução do Linux e sistemas populares",
        url: "https://learning.lpi.org/pt/learning-materials/010-160/1/1.1/",
        free: true,
        lang: "pt-BR",
        note: "Lição oficial em português, sem pressupor nada.",
      },
      {
        kind: "documentacao",
        title: "Debian: sobre o projeto",
        url: "https://www.debian.org/intro/about.pt.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Kernel.org: categorias de lançamento do kernel",
        url: "https://www.kernel.org/category/releases.html",
        free: true,
        lang: "en",
        note: "Diferença entre estável e de longo prazo, com a data prevista de fim de cada série.",
      },
      {
        kind: "documentacao",
        title: "Ubuntu: ciclo de lançamentos",
        url: "https://ubuntu.com/about/release-cycle",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Open Source Initiative: definição de código aberto",
        url: "https://opensource.org/osd",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar e para testar o seu entendimento, não para decidir por você. Datas de suporte e versões mudam, e o modelo pode ter aprendido uma tabela antiga: peça que ele diga onde conferir e abra a página oficial. Se a resposta usar palavra que você não conhece, peça a definição antes de seguir.",
      prompt:
        'Estou começando em Linux e quero escolher uma distribuição para estudar administração de servidores.\n\nMeu contexto:\n- Computador: [memória, espaço em disco, sistema atual]\n- Objetivo: [primeiro emprego, mudar de área, certificação, uso próprio]\n- O que já sei: [nada, já usei terminal, já instalei uma vez]\n\nTarefa:\n1. Explique em até 8 linhas a diferença entre kernel e distribuição, com uma comparação do dia a dia.\n2. Compare Debian, Ubuntu LTS, Fedora e Rocky Linux em: família, gerenciador de pacotes, duração do suporte e perfil de uso.\n3. Recomende duas, uma da família Debian e uma da Red Hat, e diga o que eu perderia estudando só uma.\n4. Termine com 3 perguntas para eu responder sem consultar.\n\nRegras: marque com [CONFERIR] toda data, duração ou versão e indique a página oficial em que eu confirmo. Não use "a melhor" sem dizer para quê.',
    },
    challenge:
      "Monte uma ficha de escolha com quatro distribuições: Debian, Ubuntu LTS, Fedora e Rocky Linux ou AlmaLinux. Para cada uma, anote família, gerenciador de pacotes, data de fim do suporte da versão vigente e o link oficial de onde tirou a data. Depois escreva um parágrafo para dois casos: um servidor que ficará cinco anos no ar e um notebook de quem quer o software mais novo. Se já tiver um Linux por perto, inclua a saída de `uname -r` e de `cat /etc/os-release` e explique o que cada uma informa. A ficha está pronta quando outra pessoa consegue refazer cada data pelo link.",
    mastery: [
      "Explica kernel, distribuição e pacote para alguém de fora da área sem misturar os três.",
      "Diz a família de uma distribuição lendo `/etc/os-release` e prevê o gerenciador de pacotes.",
      "Descarta uma versão para produção apontando a data oficial de fim de suporte.",
      "Diferencia uma licença com reciprocidade de uma permissiva com um exemplo de cada.",
    ],
    selfCheck: [
      {
        question: "`uname -r` responde `6.12.0`. Isso diz qual distribuição está instalada?",
        answer:
          "Não. Esse é o número do kernel, e distribuições diferentes podem usar a mesma série. A distribuição está em `/etc/os-release`. Além disso, o fornecedor costuma trazer correções novas para um kernel antigo sem mudar a série, então o número sozinho também não prova que o sistema está desatualizado.",
      },
      {
        question:
          "Um tutorial manda rodar `apt install nginx`, mas o servidor é Rocky Linux. E agora?",
        answer:
          "O tutorial foi escrito para a família Debian. Na família Red Hat o comando é `dnf install nginx`, e vale conferir o resto: o nome do pacote, a pasta de configuração, o usuário do serviço e o firewall podem ser outros. A ideia do tutorial serve; os caminhos precisam ser verificados na documentação da sua distribuição.",
      },
      {
        question: "Se o software é livre, quem o distribui pode cobrar por ele?",
        answer:
          "Pode. As licenças livres tratam do que você pode fazer com o programa, não do valor cobrado. Uma empresa pode vender suporte, atualização certificada ou a própria cópia. O que a GPL exige é que quem recebe o programa também possa receber o código-fonte e manter os mesmos direitos.",
      },
    ],
  }),

  defineTopic("lx-instalacao-e-laboratorio", {
    summary:
      "Do arquivo de instalação conferido a duas máquinas virtuais na mesma rede, uma Debian e uma da família Red Hat, com pontos salvos para errar sem medo.",
    why: "Administração se aprende quebrando e consertando, e ninguém quebra de propósito o computador de trabalho. Um laboratório que volta ao ponto salvo em segundos muda o jeito de estudar: você testa partição, firewall e boot de verdade. Instalar também ensina decisões que depois custam caro para mudar, como o desenho do disco e quem tem poder de administrador.",
    subtopics: [
      {
        id: "lx-instalacao-e-laboratorio--escolher-o-ambiente",
        text: "Máquina virtual, WSL ou computador real: a máquina virtual tem disco, boot e rede próprios e serve para tudo neste roteiro. O WSL 2 roda um kernel Linux de verdade dentro do Windows e é ótimo para terminal e scripts, mas não ensina instalação, partição nem GRUB",
      },
      {
        id: "lx-instalacao-e-laboratorio--imagem-conferida",
        text: "Conferir a imagem ISO: baixar do site oficial, comparar com `sha256sum -c ARQUIVO --ignore-missing` e verificar a assinatura do arquivo de somas. A soma acusa download corrompido; só a assinatura prova quem publicou",
      },
      {
        id: "lx-instalacao-e-laboratorio--virtualizacao-e-uefi",
        text: "Criar a máquina virtual: ligar a virtualização no firmware do computador, reservar memória e disco sem sufocar o sistema principal e escolher UEFI em vez de BIOS. Com UEFI, a instalação cria uma partição EFI, e `/sys/firmware/efi` existe no sistema pronto",
      },
      {
        id: "lx-instalacao-e-laboratorio--desenho-do-disco",
        text: "Desenho do disco na instalação: `/`, `/boot`, partição EFI e swap, e quando separar `/home` e `/var`. Separar `/var` impede que um log descontrolado encha a raiz; em troca, sobra espaço preso num lado e falta no outro. O LVM alivia essa troca",
      },
      {
        id: "lx-instalacao-e-laboratorio--instalacao-minima",
        text: "Instalação mínima de servidor: sem interface gráfica, com nome de máquina, fuso, teclado certo, servidor SSH e um usuário comum com direito de administrar. No Debian, deixar a senha de root vazia desativa essa conta e libera o `sudo` para o primeiro usuário",
      },
      {
        id: "lx-instalacao-e-laboratorio--rede-do-laboratorio",
        text: "Rede do laboratório: uma placa em NAT para baixar pacotes e outra em rede interna, em que só as máquinas virtuais se enxergam. Descobrir o endereço com `ip -br address` e provar a conversa com `ping -c 3` nos dois sentidos",
      },
      {
        id: "lx-instalacao-e-laboratorio--snapshot-e-volta",
        text: "Snapshot: salvar o ponto `limpo` com a máquina desligada, quebrar algo, voltar e conferir. No WSL, o equivalente é `wsl --export` e `wsl --import`. Snapshot não é backup: ele mora no mesmo disco que a máquina e depende dele",
      },
    ],
    tools: [
      "VirtualBox, ou KVM com `virt-manager` se o computador já usa Linux",
      "WSL 2 para quem está no Windows e vai começar pelo terminal",
      "Imagens oficiais do Debian e do Rocky Linux ou AlmaLinux",
      "`sha256sum`, `lsblk`, `ip` e `ping`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Debian: guia de instalação",
        url: "https://www.debian.org/releases/stable/amd64/index.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Cobre particionamento, usuários e a escolha sobre a senha de root.",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: guia de instalação",
        url: "https://docs.rockylinux.org/guides/installation/",
        free: true,
        lang: "en",
        note: "Inclui a conferência da imagem com `sha256sum`.",
      },
      {
        kind: "documentacao",
        title: "Debian: verificar a autenticidade das imagens",
        url: "https://www.debian.org/CD/verify.pt.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Microsoft: instalar o Linux no Windows com o WSL",
        url: "https://learn.microsoft.com/pt-br/windows/wsl/install",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "LPI: dimensionar partições de disco (objetivo 102.1)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/102/102.1/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Antes de instalar, peça à IA que critique o seu plano de disco e de rede. Durante a instalação, cole a mensagem exata da tela em vez de descrevê-la. Desconfie de nomes de menu: instaladores mudam entre versões, então compare com o guia oficial da versão que você baixou.",
      prompt:
        "Vou montar um laboratório de Linux com duas máquinas virtuais e quero que você revise o plano antes de eu começar.\n\nComputador: [processador, memória total, espaço livre, sistema atual]\nPrograma de virtualização: [VirtualBox, KVM, outro]\nPlano:\n- VM 1 (Debian): [memória, disco, partições, placas de rede]\n- VM 2 (Rocky ou AlmaLinux): [memória, disco, partições, placas de rede]\n\nTarefa:\n1. Diga se o computador aguenta as duas ligadas ao mesmo tempo e mostre a conta de memória.\n2. Aponte o que falta ou sobra no desenho do disco para uma máquina de estudo, com o motivo.\n3. Desenhe em texto quem enxerga quem na rede e por onde sai a internet.\n4. Liste 6 verificações para eu rodar depois da instalação, cada uma com o comando e o que devo ver.\n\nRegras: não invente nome de menu; se depender da versão do instalador, escreva [CONFERIR NO GUIA]. Só comandos de leitura na lista do item 4.",
    },
    challenge:
      "Monte o laboratório que você vai usar até o fim da área. Confira as duas imagens e guarde a linha com `OK`. Instale uma máquina Debian e uma Rocky Linux ou AlmaLinux, em modo mínimo e com UEFI, na mesma rede interna. Crie um snapshot `limpo` em cada uma. Depois faça o teste que importa: em uma delas, remova um pacote ou renomeie um arquivo de configuração, veja o efeito e volte ao ponto salvo. Entregue um registro com `lsblk`, `ip -br address`, o `ping` entre as duas e o tempo que levou para restaurar.",
    mastery: [
      "Cria uma máquina virtual nova, do download conferido ao primeiro login, sem seguir vídeo.",
      "Justifica o próprio desenho de disco e diz em que servidor separaria `/var`.",
      "Volta uma máquina quebrada ao ponto salvo e prova que voltou.",
      "Explica por que um snapshot não substitui uma cópia em outro disco.",
    ],
    selfCheck: [
      {
        question:
          "A soma SHA-256 da imagem bate com a publicada no mesmo site do download. O que isso prova?",
        answer:
          "Prova que o arquivo chegou igual ao que o site oferece, sem corrupção no caminho. Não prova que o site é honesto: quem trocasse a imagem trocaria também a soma. Para confirmar a origem, verifique a assinatura do arquivo de somas com a chave pública do projeto, obtida por um caminho confiável.",
      },
      {
        question: "Quando o WSL deixa de bastar para estudar administração?",
        answer:
          "Quando o assunto é o que acontece antes do login ou por baixo do sistema: instalação, partição, GRUB, módulos do kernel, rede e firewall de um servidor de verdade. O WSL usa um kernel mantido pela Microsoft e um disco virtual criado por ele. Para terminal, texto, permissões e scripts ele atende bem.",
      },
      {
        question: "Por que não deixar todos os snapshots ligados para sempre, já que ajudam tanto?",
        answer:
          "Cada snapshot guarda as diferenças desde o ponto salvo, e isso cresce conforme a máquina grava. O disco do computador pode encher e travar todas as máquinas. Além disso, a cadeia inteira depende do disco original: se ele se perder, os pontos vão junto. Mantenha poucos, com nome claro, e apague os que não servem.",
      },
    ],
  }),

  defineTopic("lx-terminal-e-shell", {
    summary:
      "O caminho entre digitar uma linha e ver o resultado: quem interpreta, como o texto é dividido, onde o programa é encontrado e como parar o que deu errado.",
    why: "Decorar comando dura uma semana. Quem entende o que o shell faz antes de chamar o programa resolve sozinho o arquivo com espaço no nome, o `command not found`, a aspa que ficou aberta e o terminal que parece travado. Todo o resto da área acontece nesta linha: servidor remoto, script, automação e recuperação de pane.",
    subtopics: [
      {
        id: "lx-terminal-e-shell--terminal-shell-e-prompt",
        text: 'Três coisas diferentes: o terminal desenha a janela, o shell interpreta a linha e o prompt avisa que ele está pronto. Ler `ana@web01:~$`: usuário, máquina, pasta, e o `$` de usuário comum contra o `#` de root. `echo "$0"` e `ps -p $$` mostram qual shell responde',
      },
      {
        id: "lx-terminal-e-shell--programa-opcao-argumento",
        text: "Anatomia do comando em `ls -l --all /etc`: programa, opção curta, opção longa e argumento. Opções curtas se juntam (`-la`), espaço separa, maiúscula importa e `--` encerra as opções, o que permite tratar um arquivo chamado `-x`",
      },
      {
        id: "lx-terminal-e-shell--aspas-e-escape",
        text: "Aspas e escape: sem aspas, `meu arquivo.txt` vira dois argumentos. Aspas simples preservam tudo, aspas duplas ainda trocam `$HOME` pelo valor e `\\` protege um caractere. Pôr `echo` na frente mostra o que o programa receberia",
      },
      {
        id: "lx-terminal-e-shell--como-o-shell-acha-o-programa",
        text: "Quem atende pelo nome: alias, função, comando embutido e só então um arquivo nas pastas do `PATH`. `type -a` mostra todos os candidatos; `which` procura no `PATH` e pode não ver os embutidos. A pasta atual não entra na busca, por isso `./script.sh`",
      },
      {
        id: "lx-terminal-e-shell--encadear-e-status",
        text: "Status de saída: todo comando termina com um número, e zero é sucesso. `echo $?` mostra o último, `&&` só segue se deu certo, `||` só segue se falhou e `;` segue de qualquer jeito. Por que `cd pasta && rm arquivo` é mais seguro que a versão com `;`",
      },
      {
        id: "lx-terminal-e-shell--tab-e-atalhos",
        text: "Digitar menos e errar menos: Tab completa e, se nada aparece, o nome provavelmente está errado. `Ctrl+A` e `Ctrl+E` vão às pontas, `Ctrl+W` apaga a palavra, `Ctrl+U` apaga até o começo e `Alt+.` repete o último argumento",
      },
      {
        id: "lx-terminal-e-shell--historico",
        text: "Histórico: `history`, setas e `Ctrl+R` para achar um comando antigo. O que você digita fica gravado em `~/.bash_history`, então senha na linha de comando vaza por ali e pela lista de processos. Use programa que pergunta a senha",
      },
      {
        id: "lx-terminal-e-shell--parar-e-sair",
        text: "Sair do aperto: `Ctrl+C` interrompe, `Ctrl+D` avisa que a entrada acabou, `Ctrl+Z` só suspende e `fg` traz de volta. Prompt `>` indica aspa ou bloco aberto. `Ctrl+S` congela a tela e `Ctrl+Q` libera; `reset` conserta o terminal bagunçado",
      },
    ],
    tools: [
      "Bash, o shell usual em servidores",
      "`type`, `echo`, `history` e `ps`",
      "Bandit, da OverTheWire, para treinar em desafios curtos",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: trabalhar na linha de comando (objetivo 103.1)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/103/103.1/",
        free: true,
        lang: "pt-BR",
        note: "Duas lições com exercícios e respostas.",
      },
      {
        kind: "curso",
        title: "The Missing Semester (MIT): o shell",
        url: "https://missing.csail.mit.edu/2020/course-shell/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do Bash: seções QUOTING e COMMAND EXECUTION",
        url: "https://man7.org/linux/man-pages/man1/bash.1.html",
        free: true,
        lang: "en",
        note: "Longo. Use a busca da página pelas duas seções citadas.",
      },
      {
        kind: "ferramenta",
        title: "OverTheWire: Bandit",
        url: "https://overthewire.org/wargames/bandit/",
        free: true,
        lang: "en",
        note: "Os primeiros níveis treinam exatamente nomes estranhos de arquivo e leitura de manual.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que desmonte comandos, não que os entregue prontos. Escreva primeiro a sua leitura (programa, opções, argumentos, o que o shell troca antes) e peça a correção. Todo detalhe que ela afirmar sobre uma opção tem confirmação em `--help` ou `man`: confira pelo menos o que mexe em arquivo.",
      prompt:
        "Quero aprender a ler comandos de shell. Vou mandar um comando e a minha leitura dele, e você corrige.\n\nComando: `[cole o comando]`\nShell e sistema: [bash no Debian, zsh no Fedora, WSL]\nMinha leitura:\n- Programa: [ ]\n- Opções e o que cada uma faz: [ ]\n- Argumentos: [ ]\n- O que o shell troca antes de chamar o programa: [ ]\n\nTarefa:\n1. Diga o que acertei e corrija o que errei, item por item.\n2. Mostre a linha exatamente como o programa a recebe, um argumento por linha.\n3. Diga se o comando lê, altera ou apaga algo, e como eu faria um ensaio sem efeito.\n4. Dê uma variação com um erro de aspas e pergunte o que aconteceria, sem revelar a resposta.\n\nRegras: para cada opção citada, diga em que página do manual eu confirmo. Se não tiver certeza de que ela existe, escreva [CONFERIR].",
    },
    challenge:
      "Crie uma pasta de treino e, dentro dela, três arquivos com nomes difíceis: um com espaço, um que comece com `-` e um com `$` no nome. Copie, renomeie e liste cada um pelo terminal, anotando a forma com aspas ou com `--` que funcionou e uma que falhou, com a mensagem de erro. Depois desmonte por escrito dez comandos tirados de tutoriais, separando programa, opções, argumentos e o que o shell troca antes. Entregue a tabela e a prova com `type -a` de um alias, um embutido e um programa em arquivo.",
    mastery: [
      "Separa programa, opção e argumento em um comando que nunca viu.",
      "Prevê o que o programa recebe com aspas simples, duplas e sem aspas.",
      "Diferencia `command not found` de `Permission denied` e verifica a causa de cada um.",
      "Recupera um terminal parado sem fechar a janela.",
    ],
    selfCheck: [
      {
        question: "Por que `rm meu arquivo.txt` reclama de dois arquivos que não existem?",
        answer:
          "Porque o shell divide a linha nos espaços antes de chamar o `rm`. O programa recebe dois argumentos, `meu` e `arquivo.txt`. Com `rm 'meu arquivo.txt'` ou `rm meu\\ arquivo.txt` ele recebe um só. O risco real é existir um arquivo com o nome de uma das partes: ele seria apagado sem aviso.",
      },
      {
        question:
          "Você criou `backup.sh` na pasta atual, digita `backup.sh` e aparece `command not found`. Por quê?",
        answer:
          "O shell só procura programas nas pastas do `PATH`, e a pasta atual não está lá por segurança: alguém poderia deixar um `ls` falso num diretório qualquer. Use `./backup.sh`, que é um caminho. Se então aparecer `Permission denied`, o arquivo foi achado, mas falta a permissão de execução.",
      },
      {
        question: "Qual a diferença entre parar um programa com `Ctrl+C` e com `Ctrl+Z`?",
        answer:
          "`Ctrl+C` envia um sinal de interrupção, e o programa normalmente termina. `Ctrl+Z` apenas suspende: ele continua na memória, segurando arquivos e portas, até você usar `fg`, `bg` ou encerrá-lo. Quem usa `Ctrl+Z` achando que fechou acaba com vários programas parados, que o comando `jobs` lista.",
      },
    ],
  }),

  defineTopic("lx-ajuda-e-metodo", {
    summary:
      "Encontrar a resposta no manual da própria máquina, ler a mensagem de erro e mudar uma coisa por vez, com cópia feita antes e registro do que mudou.",
    why: "Ninguém lembra todas as opções do `find`, e quem trabalha bem não tenta. A diferença está em achar a resposta certa para a versão instalada e em mexer sem perder o caminho de volta. Comando colado sem entender é causa clássica de pane, e sem registro ninguém sabe o que desfazer. Em prova prática e em rede fechada, a documentação local é a única que você tem.",
    subtopics: [
      {
        id: "lx-ajuda-e-metodo--manual-e-secoes",
        text: "Ler o `man`: a sinopse usa colchetes para o opcional e reticências para o que se repete. As seções separam assuntos: 1 para comandos, 5 para formatos de arquivo, 8 para administração. `man passwd` e `man 5 passwd` são páginas diferentes. `/` busca, `n` repete e `q` sai",
      },
      {
        id: "lx-ajuda-e-metodo--descobrir-o-comando",
        text: "Quando não se sabe o nome: `apropos` (igual a `man -k`) procura palavra nas descrições, `apropos -s 8 user` limita à seção 8 e `whatis` resume uma página. Resultado sempre vazio costuma ser índice que ainda não foi criado pelo `mandb`",
      },
      {
        id: "lx-ajuda-e-metodo--outras-fontes-locais",
        text: "Além do manual: `--help` para lembrar uma opção, `help cd` para comandos embutidos do Bash, `info` para manuais longos do projeto GNU e `/usr/share/doc` para exemplos de configuração. Imagem mínima e contêiner costumam vir sem as páginas de manual",
      },
      {
        id: "lx-ajuda-e-metodo--ler-a-mensagem-de-erro",
        text: "Ler o erro em três partes: quem falou, sobre o quê e qual o motivo, como em `cat: /etc/shadow: Permission denied`. Corrigir o primeiro erro da lista antes dos outros. Rodar com `LC_ALL=C` na frente mostra a mensagem original em inglês, melhor para pesquisar",
      },
      {
        id: "lx-ajuda-e-metodo--hipotese-e-caderno",
        text: "Caderno de operação: antes do comando, escrever a hipótese e o que se espera ver; depois, a saída e a conclusão. Uma mudança por vez, com data, máquina, motivo e como desfazer. Nunca guardar senha nem chave no caderno",
      },
      {
        id: "lx-ajuda-e-metodo--copia-antes-de-editar",
        text: "Cópia antes de editar: `cp -a arquivo arquivo.antes` preserva dono, permissão e datas, `diff -u` mostra só o que mudou, e copiar de volta desfaz. Em pasta onde o programa carrega todos os arquivos, guarde a cópia em outro lugar",
      },
      {
        id: "lx-ajuda-e-metodo--ia-sem-comando-as-cegas",
        text: "IA sem rodar no escuro: pedir o motivo de cada opção, confirmar no `man` da máquina, ensaiar no laboratório com ponto salvo e tirar nomes, endereços e segredos do texto colado. Comando que você não explica em voz alta não vai para o servidor",
      },
    ],
    tools: [
      "`man`, `apropos`, `whatis`, `info` e `help`",
      "`diff` e `cp -a`",
      "Um caderno em texto puro, de preferência versionado com Git",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Página do próprio man",
        url: "https://man7.org/linux/man-pages/man1/man.1.html",
        free: true,
        lang: "en",
        note: "Traz a tabela de seções e a convenção da sinopse.",
      },
      {
        kind: "curso",
        title: "LPI: lições do exame 101",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/",
        free: true,
        lang: "pt-BR",
        note: "A lição 103.1 trata das fontes de ajuda no terminal.",
      },
      {
        kind: "livro-livre",
        title: "Referência Debian: tutoriais de GNU/Linux",
        url: "https://www.debian.org/doc/manuals/debian-reference/ch01.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Tradução para português europeu.",
      },
      {
        kind: "documentacao",
        title: "apropos: buscar nas descrições do manual",
        url: "https://man7.org/linux/man-pages/man1/apropos.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Trate a IA como um colega que responde rápido e às vezes inventa opção. Dê a mensagem de erro inteira, o sistema e o que você já tentou. Peça hipóteses em ordem de probabilidade e um teste de leitura para cada uma. Só mexa depois que um teste confirmar, e anote no caderno o que você confirmou no manual.",
      prompt:
        "Preciso diagnosticar um problema em Linux sem sair executando comandos que não entendo.\n\nSistema: [distribuição e versão, saída de /etc/os-release]\nO que eu tentava fazer: [ ]\nComando e mensagem de erro completa:\n```text\n[cole aqui, trocando senhas, chaves, nomes de cliente e endereços públicos]\n```\nO que mudou recentemente: [ ]\nO que já testei e o resultado: [ ]\n\nTarefa:\n1. Traduza a mensagem: quem reclamou, sobre o quê e por qual motivo.\n2. Liste até 4 hipóteses, da mais provável para a menos provável.\n3. Para cada uma, dê um comando que só lê informação, o que ele mostra se a hipótese for verdadeira e o que mostra se for falsa.\n4. Só depois proponha a correção, com o comando de desfazer ao lado.\n\nRegras: explique cada opção usada e em que página do manual ela está. Não sugira `chmod 777`, desligar segurança nem reinstalar. Se faltar informação, pergunte antes.",
    },
    challenge:
      "Responda cinco perguntas usando só a máquina, sem internet: qual opção do `ls` ordena por tamanho, o que significa o segundo campo de `/etc/passwd`, qual comando muda o fuso horário, em que seção está o formato do `crontab` e o que `cd -` faz. Para cada uma, registre o caminho até a resposta (comando de busca, página e trecho). Depois abra o caderno de operação: faça uma mudança pequena em uma máquina do laboratório com hipótese, cópia, `diff -u` e volta atrás. O caderno está bom quando outra pessoa repete e desfaz a mudança lendo só o que você escreveu.",
    mastery: [
      "Acha o comando certo com `apropos` partindo só do que quer fazer.",
      "Lê uma sinopse e monta uma linha válida sem copiar exemplo pronto.",
      "Mostra com `diff -u` o que mudou num arquivo e volta ao estado anterior.",
      "Recusa um comando sugerido por IA apontando a opção que não existe ou o risco que ele traz.",
    ],
    selfCheck: [
      {
        question: "Por que `man passwd` não explica o formato do arquivo `/etc/passwd`?",
        answer:
          "Porque existem duas páginas com o mesmo nome e o `man` abre só a primeira que encontrar na ordem padrão de busca, em que a seção 1 vem antes da 5. Aparece então a do comando `passwd`. O formato do arquivo está na seção 5, em `man 5 passwd`. `whatis passwd` ou `man -f passwd` lista as páginas disponíveis e evita a confusão.",
      },
      {
        question: "Você mudou quatro coisas e o serviço voltou. Qual é o problema?",
        answer:
          "Você não sabe qual mudança resolveu, e as outras três podem ter criado defeito novo que só aparece depois. Também não dá para explicar a causa nem repetir a solução em outro servidor. Volte ao ponto anterior, se possível, e aplique uma por vez, observando o resultado de cada uma.",
      },
      {
        question:
          "A IA sugeriu uma opção que não aparece no `man` da sua máquina. O que pode ter acontecido?",
        answer:
          "Ela pode ter inventado, pode ter misturado com outro programa ou descrever uma versão mais nova que a instalada. Confira a versão com `--version` e a documentação dela. Enquanto não confirmar, não execute: em alguns programas uma opção curta parecida tem outro efeito.",
      },
    ],
  }),
];
