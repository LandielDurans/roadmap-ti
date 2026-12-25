import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS: InterviewQuestion[] = [
  // ---------------------------------------------------------------- lx-terminal
  {
    id: "lx-link-fisico-x-simbolico",
    category: "lx-terminal",
    level: "junior",
    question:
      "Qual é a diferença entre link físico e link simbólico? O que acontece com cada um quando o arquivo original é apagado?",
    answer: [
      "O nome de um arquivo é só uma entrada de diretório que aponta para um inode, e é o inode que guarda dono, permissões, datas e a localização dos dados. Um link físico é outro nome para o mesmo inode: os dois nomes valem igual, não existe “original”. Um link simbólico é um arquivo pequeno cujo conteúdo é um caminho.",
      "Se você apaga um dos nomes de um link físico, os dados continuam lá enquanto houver outro nome ou um processo com o arquivo aberto. Se apaga o alvo de um link simbólico, sobra um link quebrado: `ls -l` ainda o mostra, mas abrir dá “No such file or directory”. `ls -li` revela o número do inode e a contagem de nomes.",
      "Dois limites costumam ser cobrados: link físico não atravessa sistema de arquivos e não pode ser criado para diretório; o simbólico pode os dois. A armadilha é criar um link simbólico com caminho relativo pensando na pasta atual: o caminho é lido a partir da pasta onde o link está.",
    ],
    followUps: [
      "Como você encontra todos os nomes que apontam para o mesmo inode?",
      "Por que `/etc/resolv.conf` é um link simbólico em muitas distribuições, e o que quebra se você o editar direto?",
      "O que muda nos dois casos quando um editor salva criando um arquivo novo e renomeando por cima?",
    ],
    topicIds: ["lx-arquivos-e-links", "lx-sistemas-de-arquivos"],
  },
  {
    id: "lx-caminho-de-um-comando",
    category: "lx-terminal",
    level: "junior",
    question:
      "O que acontece entre você digitar `ls *.log` e a lista aparecer? Quem trata o asterisco?",
    answer: [
      "O shell lê a linha, separa em palavras, troca o alias, se `ls` for um, e faz as expansões. É ele que troca `*.log` pelos nomes que existem na pasta; o `ls` recebe a lista pronta e nunca vê o asterisco. Depois decide o que vai executar: função, comando interno ou um programa procurado nas pastas do `PATH`, em ordem.",
      "Achado o programa, o shell cria um processo filho, que passa a executar o `ls`, e espera ele terminar. O código de saída fica em `$?`: zero é sucesso. `type -a ls` mostra tudo o que atende por aquele nome, e costuma revelar que o `ls` colorido é um alias.",
      "A consequência prática é grande. Um arquivo chamado `-rf` na pasta vira opção quando você roda `rm *`, e um padrão sem correspondência é entregue ao comando do jeito que foi escrito, no Bash em sua configuração padrão. Por isso `rm -- *` ou `rm ./*` são hábitos melhores, e aspas em volta de variável não são enfeite.",
    ],
    followUps: [
      "Por que `cd` precisa ser um comando interno do shell e não um programa separado?",
      "O que muda se eu escrever `ls '*.log'`, com aspas?",
      "Você instalou uma versão nova de um programa e o terminal continua chamando a antiga. Onde olha?",
    ],
    topicIds: ["lx-terminal-e-shell", "lx-ambiente-do-shell"],
  },
  {
    id: "lx-descobrir-comando-novo",
    category: "lx-terminal",
    level: "junior",
    question:
      "Você entra num servidor sem internet e precisa usar um comando que nunca viu. Como descobre o que ele faz, sem arriscar?",
    answer: [
      "Começo por saber o que é: `type comando` diz se é interno, alias ou programa, e `whatis` dá uma linha de descrição. Se for interno do Bash, a ajuda é `help comando`; se for programa, `comando --help` para o resumo e `man comando` para o completo. Quando não sei nem o nome, `apropos palavra` procura nas descrições.",
      "No manual, leio a sinopse e vou direto aos exemplos e às opções que mudam alguma coisa. A seção importa: `man 5 crontab` é o formato do arquivo, `man 1 crontab` é o comando. Também olho de que pacote ele veio, com `dpkg -S` ou `rpm -qf`, porque a documentação extra costuma estar em `/usr/share/doc`.",
      "Antes de rodar de verdade, procuro uma opção de simulação, testo numa cópia ou numa pasta temporária e evito root. A armadilha é responder “pesquiso na internet”: a pergunta tirou a internet de propósito, e provas práticas como a RHCSA fazem o mesmo.",
    ],
    followUps: [
      "O que significa o número entre parênteses em `passwd(5)`?",
      "`apropos` não devolve nada numa máquina recém-instalada. O que pode faltar?",
    ],
    topicIds: ["lx-ajuda-e-metodo", "lx-terminal-e-shell"],
  },

  // ---------------------------------------------------------------- lx-acesso
  {
    id: "lx-permissao-em-diretorio",
    category: "lx-acesso",
    level: "junior",
    question:
      "O que significam leitura, escrita e execução num diretório? Uma pessoa consegue apagar um arquivo que não é dela e no qual não pode escrever?",
    answer: [
      "Em diretório, leitura permite listar os nomes; escrita permite criar, renomear e apagar entradas; execução permite atravessar, ou seja, usar o diretório num caminho. Com execução e sem leitura, você abre um arquivo cujo nome já sabe, mas não lista a pasta.",
      "Sim, consegue apagar. Apagar é mudar o diretório, não o arquivo, então o que vale é escrita e execução na pasta. É por isso que `/tmp`, onde todos escrevem, tem o sticky bit: com ele, só o dono do arquivo, o dono da pasta ou o root removem a entrada. `ls -ld /tmp` mostra o `t` no fim.",
      "Outra consequência: um arquivo com `644` dentro de `/home/ana` com `700` não é lido por outra pessoa, porque ela não atravessa a pasta. Quando aparece “Permission denied”, uso `namei -l /caminho/completo` para ver as permissões de cada degrau. A armadilha é sair dando `chmod 777`, que esconde a causa e abre a porta.",
    ],
    followUps: [
      "Em que ordem o kernel confere dono, grupo e outros? O dono sem permissão pode ler pelo grupo?",
      "O que o setgid faz num diretório compartilhado por uma equipe?",
      "As permissões parecem certas e mesmo assim o acesso é negado. O que mais pode ser?",
    ],
    topicIds: ["lx-permissoes", "lx-permissoes-especiais-e-acl"],
  },
  {
    id: "lx-umask-na-pratica",
    category: "lx-acesso",
    level: "junior",
    question:
      "Com `umask 027`, com que permissões nascem um arquivo e um diretório novos? Por que o arquivo não nasce executável?",
    answer: [
      "Programas costumam pedir `666` para arquivo e `777` para diretório, e a máscara tira bits do pedido. Com `027`, o arquivo fica `640` e o diretório `750`: o dono faz tudo, o grupo lê, e os outros não têm acesso.",
      "O arquivo não nasce executável porque o programa que o criou não pediu esse bit, e a máscara só remove, nunca acrescenta. Um compilador, ao gerar um binário, pede; um editor de texto, não. Por isso você usa `chmod u+x` no script depois de salvá-lo.",
      "A armadilha é ensinar a máscara como subtração. Com `umask 033` a conta `666 - 033` daria `633`, mas o resultado certo é `644`, porque é operação de bits. Vale lembrar que a máscara é de cada processo: a de um serviço vem do systemd (`UMask=`), não do seu `~/.bashrc`, e uma ACL padrão na pasta muda o cálculo.",
    ],
    followUps: [
      "Onde você definiria a máscara para todos os usuários que fazem login?",
      "Um serviço cria arquivos que o grupo não consegue ler. Onde você mexe?",
    ],
    topicIds: ["lx-permissoes", "lx-unidades-do-systemd"],
  },
  {
    id: "lx-sudo-seguro",
    category: "lx-acesso",
    level: "pleno",
    question:
      "Um desenvolvedor precisa reiniciar um serviço em produção. Como você dá esse acesso sem entregar root?",
    answer: [
      "Crio um arquivo em `/etc/sudoers.d/` com `visudo -f`, que confere a sintaxe antes de gravar, e libero o comando completo para um grupo: `%deploy ALL=(root) /usr/bin/systemctl restart loja.service`. Caminho absoluto e argumentos fixos fazem parte da regra. Depois testo com `sudo -l -U nome` e tento outra coisa para ver a negação.",
      "O perigo está em comandos que parecem inocentes. Liberar `vim`, `less`, `find` ou um script que o próprio usuário pode editar é liberar root, porque eles abrem um shell ou executam qualquer coisa. Curinga em argumento tem o mesmo efeito: ele casa com mais do que você imaginou.",
      "Além de quem pode, penso em quem fez. Com conta pessoal e `sudo`, o registro mostra a pessoa; com senha de root compartilhada, não mostra ninguém. Se a necessidade é frequente, talvez a resposta certa seja outra: uma esteira de publicação que reinicia o serviço e dispensa o acesso ao servidor.",
    ],
    followUps: [
      "Por que editar `/etc/sudoers` direto com um editor comum é arriscado, e como você se recupera de um erro de sintaxe?",
      "O que `NOPASSWD` muda no risco e quando ele se justifica?",
      "Como a mesma necessidade seria resolvida com uma regra do polkit?",
    ],
    topicIds: ["lx-root-e-sudo", "lx-endurecimento"],
  },

  // ---------------------------------------------------------------- lx-scripts
  {
    id: "lx-redirecionamento-ordem",
    category: "lx-scripts",
    level: "junior",
    question: "Qual é a diferença entre `comando > saida.txt 2>&1` e `comando 2>&1 > saida.txt`?",
    answer: [
      "Os redirecionamentos são feitos da esquerda para a direita, e `2>&1` quer dizer “mande a saída de erro para onde a saída padrão aponta agora”. No primeiro caso, a saída padrão já foi para o arquivo, e o erro vai junto. No segundo, o erro é apontado para o terminal, que é onde a saída padrão estava, e só depois a saída padrão vai para o arquivo.",
      "Então o primeiro grava tudo; o segundo grava só o resultado e mostra o erro na tela. No Bash, `&> saida.txt` faz o mesmo que o primeiro. Para provar, uso um comando que gera os dois: `ls /etc/hostname /nao-existe`.",
      "O segundo formato tem um uso legítimo com pipe: `comando 2>&1 >/dev/null | grep erro` filtra só o erro. A armadilha comum é jogar tudo em `/dev/null` num script agendado: quando ele falhar, não vai sobrar pista.",
    ],
    followUps: [
      "Como mandar a saída padrão para um arquivo e o erro para outro, vendo os dois na tela?",
      "Por que `sudo echo texto > /etc/arquivo` falha, e como resolver?",
    ],
    topicIds: ["lx-fluxos-pipes-e-filtros", "lx-shell-script"],
  },
  {
    id: "lx-top-enderecos-do-log",
    category: "lx-scripts",
    level: "junior",
    question:
      "Mostre os dez endereços IP que mais aparecem num log de acesso de servidor web. Explique cada parte.",
    answer: [
      "`awk '{print $1}' access.log | sort | uniq -c | sort -rn | head`. O `awk` tira a primeira coluna, que no formato padrão do Nginx e do Apache é o endereço do cliente; o `sort` junta os iguais; o `uniq -c` conta; o segundo `sort` ordena pelo número, do maior para o menor; o `head` mostra dez.",
      "O primeiro `sort` não é opcional: `uniq` só compara linhas vizinhas. Para um log muito grande, dá para contar dentro do próprio `awk`, com um vetor, e ordenar só o resultado: `awk '{n[$1]++} END {for (i in n) print n[i], i}' access.log | sort -rn | head`.",
      "Antes de concluir algo, confiro o formato com `head -1`. Se o servidor está atrás de um balanceador, a primeira coluna é o endereço do balanceador e o ranking não serve para nada; o endereço real estará noutro campo, se foi configurado. Vale dizer isso na entrevista, porque mostra que você olha o dado antes do comando.",
    ],
    followUps: [
      "Como mostrar só os endereços que receberam resposta 500?",
      "E se o log do dia estiver compactado pelo `logrotate`?",
      "Como transformar isso num relatório diário que não quebra quando o log está vazio?",
    ],
    topicIds: ["lx-sed-awk-e-jq", "lx-fluxos-pipes-e-filtros"],
  },
  {
    id: "lx-script-que-falha-direito",
    category: "lx-scripts",
    level: "pleno",
    question:
      "O que você coloca num script de shell para ele poder rodar sozinho em produção? O que `set -euo pipefail` faz e onde ele engana?",
    answer: [
      "`set -e` encerra quando um comando falha, `-u` trata variável não definida como erro e `pipefail` faz o pipe falhar se qualquer parte falhar, não só a última. É um bom começo, porque o padrão do shell é seguir em frente depois do erro.",
      "O `-e` tem exceções: não age em comando testado por `if`, `while`, `&&` ou `||`, nem dentro de função chamada nesses lugares, e `local x=$(comando)` esconde a falha porque quem define o código de saída é o `local`. Por isso confiro explicitamente os passos que importam e uso `trap` para limpar o temporário na saída.",
      "Completo com aspas em toda variável, `mktemp` em vez de nome fixo em `/tmp`, `flock` para não rodar duas cópias ao mesmo tempo, mensagem de erro na saída de erro, código de saída diferente para cada tipo de falha e ShellCheck limpo. Também penso em rodar de novo depois de parar no meio: a segunda execução precisa funcionar.",
      "A armadilha é achar que três letras no topo tornam o script seguro. O teste é provocar a falha: disco cheio, rede fora, arquivo com espaço no nome, e ver o que ele faz.",
    ],
    followUps: [
      "Com `pipefail`, por que `comando | head -1` às vezes falha sem nada estar errado?",
      "Quando você larga o shell e passa para Python ou outra linguagem?",
      "Como você descobriria que um script agendado parou de rodar há uma semana?",
    ],
    topicIds: ["lx-scripts-robustos", "lx-hora-certa-e-agendamento"],
  },

  // ---------------------------------------------------------------- lx-servicos
  {
    id: "lx-sigterm-x-sigkill",
    category: "lx-servicos",
    level: "junior",
    question:
      "Qual é a diferença entre `kill` e `kill -9`? Por que um processo pode não morrer nem com `-9`?",
    answer: [
      "`kill` sozinho manda SIGTERM, um pedido: o programa pode tratá-lo, fechar arquivos, terminar o que começou e sair. `kill -9` manda SIGKILL, que o kernel aplica sem avisar o programa. Nada é fechado com cuidado, então pode sobrar arquivo temporário, trava ou dado pela metade.",
      "A ordem certa é pedir, esperar e só então forçar. O systemd faz isso por você: `systemctl stop` manda SIGTERM, espera o prazo de `TimeoutStopSec` e então usa SIGKILL. Num banco de dados, forçar pode custar uma recuperação demorada na subida.",
      "Um processo no estado `D` do `ps` está parado dentro do kernel, normalmente esperando disco ou NFS. Algumas dessas esperas o kernel deixa um sinal fatal interromper; nas outras, o `-9` só é atendido quando a operação terminar. Já o estado `Z`, zumbi, é um processo que já terminou e espera o pai ler o resultado: não há o que matar, o problema está no pai.",
    ],
    followUps: [
      "Para que muitos serviços usam o SIGHUP?",
      "O que acontece com os filhos quando o processo pai morre?",
      "Há dezenas de processos em `D` e a carga está alta com CPU livre. O que você investiga?",
    ],
    topicIds: ["lx-processos-e-sinais", "lx-servicos-com-systemd"],
  },
  {
    id: "lx-servico-nao-sobe",
    category: "lx-servicos",
    level: "junior",
    question:
      "Um serviço não sobe depois de uma mudança de configuração. Quais são os seus passos?",
    answer: [
      "`systemctl status nome` mostra o estado, o código de saída e as últimas linhas do log. Em seguida, `journalctl -u nome -b` mostra o log completo desde o boot, onde quase sempre está a frase que explica. Leio de cima para baixo a partir da última tentativa, porque o primeiro erro costuma ser a causa e os outros são consequência.",
      "Depois confiro a configuração com o próprio programa: `nginx -t`, `sshd -t`, `apachectl configtest`. Se ela está certa, passo para o que cerca o serviço: porta já ocupada (`ss -tulpn`), permissão ou dono de arquivo, SELinux (`ausearch -m avc -ts recent`), disco cheio, dependência que não subiu.",
      "Se mexi na unidade, rodo `systemctl daemon-reload` antes de tentar de novo, e uso `systemctl cat nome` para ver o que o systemd está lendo de fato, com os complementos. A armadilha é ficar reiniciando para ver se passa. Outra é não testar a configuração antes do reinício: com `reload` e o teste antes, o serviço antigo continuaria no ar.",
    ],
    followUps: [
      "Qual é a diferença entre `enable` e `start`, e o que faz `enable --now`?",
      "O serviço sobe na mão e falha no boot. O que pode ser?",
      "O que é o erro “start request repeated too quickly”?",
    ],
    topicIds: ["lx-servicos-com-systemd", "lx-logs-e-journal", "lx-unidades-do-systemd"],
  },
  {
    id: "lx-cron-x-timer",
    category: "lx-servicos",
    level: "pleno",
    question:
      "Um script funciona no seu terminal e falha quando agendado. Por quê? E quando você prefere um timer do systemd ao cron?",
    answer: [
      "O agendador roda com outro ambiente: `PATH` curto, sem o seu `~/.bashrc`, outra pasta atual, sem terminal e, às vezes, com outro usuário. Reproduzo com `env -i` e o mesmo usuário, e corrijo no script: caminho absoluto, variáveis definidas ali, pasta de trabalho explícita. No `crontab`, o `%` ainda tem significado especial e precisa de barra invertida.",
      "O timer traz pronto o que no cron depende de complemento, como o anacron, ou de código seu: log no journal por unidade, execução perdida recuperada com `Persistent=true` nos timers de `OnCalendar`, dependência de outras unidades, limite de recurso, atraso aleatório para não disparar cem máquinas juntas e nenhuma sobreposição, porque a unidade já ativa não é iniciada de novo. `systemctl list-timers` mostra a última e a próxima execução.",
      "O cron continua sendo simples, presente em quase todo Unix e suficiente para muita coisa. O que não muda é a necessidade de saber que falhou: tarefa agendada sem aviso de falha é um defeito esperando a data. Também confiro o fuso da máquina: onde há horário de verão, uma hora do dia some ou se repete. O cron do Debian e o cronie tratam a tarefa de hora fixa, que roda uma vez só, mas a que usa curinga segue o relógio novo; deixar o servidor em UTC evita a dúvida.",
    ],
    followUps: [
      "Como você evita duas execuções simultâneas usando cron?",
      "O que `RandomizedDelaySec` resolve num parque grande?",
      "Como você testa a expressão de horário de um timer sem esperar a data?",
    ],
    topicIds: ["lx-hora-certa-e-agendamento", "lx-unidades-do-systemd"],
  },
  {
    id: "lx-pacote-quebrado",
    category: "lx-servicos",
    level: "junior",
    question:
      "Como descobrir a qual pacote pertence um arquivo, o que uma atualização mudou e como voltar atrás, nas duas famílias?",
    answer: [
      "O dono do arquivo sai com `dpkg -S /caminho` na família Debian e `rpm -qf /caminho` na Red Hat. Para o caminho inverso, `dpkg -L pacote` e `rpm -ql pacote` listam o que o pacote instalou. Se o arquivo ainda não existe na máquina, a busca é nos repositórios: `apt-file search` ou `dnf provides`.",
      "O histórico está em `/var/log/apt/history.log` e em `dnf history`. No `dnf`, `dnf history info` mostra o que mudou naquela transação e `dnf history undo` tenta desfazê-la, se as versões antigas ainda estiverem disponíveis. O `apt` ganhou `history-list` e `history-undo` no ciclo da versão 3.1, e eles já vêm no Ubuntu 26.04; onde não existem, como no Debian 13, instala-se a versão anterior com `apt install pacote=versao`. Nos dois casos, trava-se com `apt-mark hold` até entender.",
      "A armadilha é tratar a volta de pacote como garantia. Se a versão nova já converteu o banco ou a configuração, voltar o binário não resolve. Por isso o plano de mudança inclui snapshot ou backup, teste numa máquina igual e um momento combinado para decidir se volta.",
    ],
    followUps: [
      "Como saber se um arquivo de configuração do pacote foi alterado localmente?",
      "Qual é a diferença entre remover e purgar um pacote no Debian?",
      "O que você confere antes de adicionar um repositório de terceiros?",
    ],
    topicIds: ["lx-pacotes", "lx-software-de-fora"],
  },

  // ---------------------------------------------------------------- lx-discos
  {
    id: "lx-disco-cheio-df-x-du",
    category: "lx-discos",
    level: "junior",
    question:
      "O `df -h` diz que o disco está cheio, mas o `du` soma muito menos. O que está acontecendo e como você resolve?",
    answer: [
      "A causa mais comum é um arquivo apagado que ainda está aberto por um processo. O `du` anda pelos nomes e não o vê; o `df` pergunta ao sistema de arquivos, que só libera o espaço quando o último descritor fecha. `lsof +L1` lista esses arquivos e quem os segura.",
      "O conserto é fazer o processo largar o arquivo: recarregar ou reiniciar o serviço. Quase sempre foi alguém que apagou um log gigante com `rm` em vez de esvaziar com `truncate -s 0`, ou um `logrotate` sem o aviso ao serviço. Corrijo a origem, senão volta na semana seguinte.",
      "Outras causas: dados escondidos embaixo de um ponto de montagem, visíveis ao montar a raiz em outro lugar com `mount --bind`; blocos reservados para o root no ext4; snapshots no Btrfs. E, se o erro é “No space left” com espaço livre, olho `df -i`: podem ter acabado os inodes, por causa de milhões de arquivos pequenos.",
    ],
    followUps: [
      "Qual comando você usa para achar o que mais ocupa espaço sem atravessar para outros sistemas de arquivos?",
      "Você precisa de espaço agora, com o serviço no ar. O que apaga primeiro e o que nunca apaga?",
      "Como impedir que o log de uma aplicação derrube o sistema inteiro?",
    ],
    topicIds: ["lx-sistemas-de-arquivos", "lx-logs-e-journal", "lx-discos-e-particoes"],
  },
  {
    id: "lx-aumentar-volume",
    category: "lx-discos",
    level: "junior",
    question:
      "O volume `/dados`, em LVM, está com 95% de uso e há um disco novo na máquina. Como você aumenta o espaço sem parar o serviço?",
    answer: [
      "Confirmo o que tenho com `lsblk`, `vgs` e `lvs`, e que o disco novo está mesmo vazio. Então: `pvcreate /dev/sdb`, `vgextend dados /dev/sdb` e `lvextend -r -L +50G /dev/dados/arquivos`. O `-r` já aumenta o sistema de arquivos; sem ele, é preciso rodar `resize2fs` no ext4 ou `xfs_growfs` no XFS.",
      "Tanto o ext4 quanto o XFS crescem montados, então ninguém para. O erro clássico é aumentar o volume, ver o `df` igual e achar que não funcionou: o volume cresceu e o sistema de arquivos não. Confiro com `df -h /dados` no fim.",
      "Duas ressalvas mostram experiência. Diminuir é outra história: o ext4 só encolhe desmontado e o XFS, na prática, não encolhe; por isso aumento em passos e deixo folga no grupo. E um volume espalhado em dois discos sem espelho perde tudo se um deles falhar, então resolver o espaço não dispensa RAID nem backup.",
    ],
    followUps: [
      "O disco da máquina virtual cresceu de 50 para 100 GB. Que passos vêm antes do `lvextend`?",
      "Para que serve um snapshot do LVM e por que ele não é backup?",
      "Como você tiraria um disco do grupo com o sistema no ar?",
    ],
    topicIds: ["lx-lvm", "lx-sistemas-de-arquivos"],
  },
  {
    id: "lx-backup-que-volta",
    category: "lx-discos",
    level: "pleno",
    question:
      "Como você desenha o backup de um servidor com aplicação e banco de dados? Como sabe que ele funciona?",
    answer: [
      "Começo por duas perguntas ao dono do sistema: quanto dado podemos perder e quanto tempo podemos ficar parados. São o RPO e o RTO, e decidem a frequência e o método. Backup diário significa aceitar perder até um dia de trabalho; se não aceitam, preciso de algo contínuo, como o arquivamento do WAL no PostgreSQL.",
      "Depois sigo a ideia do 3-2-1: três cópias, em dois tipos de mídia, uma fora do lugar. Hoje acrescento que uma delas não pode ser apagada por quem tomou conta do servidor. O banco é copiado com a ferramenta dele ou de um snapshot consistente; copiar os arquivos com ele ligado gera uma cópia que talvez não abra. Entram também a configuração, a lista de pacotes e a chave do próprio backup, guardada fora.",
      "Sei que funciona porque restauro. Um teste periódico e automático sobe os dados numa máquina vazia, roda uma consulta conhecida e registra o tempo. Há alerta para backup que não rodou, e não só para o que falhou, porque rotina parada não manda erro. A armadilha é apresentar RAID, réplica ou snapshot no mesmo disco como backup: todos copiam fielmente o arquivo apagado por engano.",
    ],
    followUps: [
      "Qual é a diferença entre backup incremental e diferencial na hora de restaurar?",
      "Um ransomware cifrou o servidor e a pasta de backup montada nele. O que faltou no desenho?",
      "Por quanto tempo você guarda cada cópia e quem decide?",
    ],
    topicIds: ["lx-backup-e-restauracao", "lx-raid-e-saude-do-disco", "lx-banco-de-dados"],
  },

  // ---------------------------------------------------------------- lx-redes
  {
    id: "lx-site-nao-abre",
    category: "lx-redes",
    level: "junior",
    question:
      "Um usuário diz que o site não abre. Conte o seu caminho de diagnóstico, do começo ao fim.",
    answer: [
      "Primeiro defino o sintoma: qual mensagem, desde quando, só para ele ou para todos. Depois sigo as camadas de fora para dentro. Nome: `dig +short site` devolve o endereço esperado? Caminho: a porta responde com `nc -vz site 443`? Resposta: o que diz `curl -v https://site`? Cada resultado corta o problema ao meio.",
      "A mensagem já dá pista. “Connection refused” quer dizer que cheguei à máquina e nada escuta naquela porta, ou um firewall recusou de propósito. Tempo esgotado sugere pacote descartado: firewall, rota ou máquina desligada. Erro de certificado indica que a rede está boa. Um 502 diz que o proxy está no ar e a aplicação atrás dele não.",
      "No servidor, confiro se há algo escutando (`ss -tulpn`), em qual endereço, o estado do serviço, o firewall e o log. Um clássico é a aplicação escutar só em `127.0.0.1`. Também olho o básico que derruba tudo: disco cheio, memória, hora errada.",
      "A armadilha é começar por `ping` e parar nele. Muita rede bloqueia ICMP, então ping sem resposta não prova queda, e ping com resposta não prova que o site funciona.",
    ],
    followUps: [
      "Funciona por IP e não por nome. Quais são as próximas três coisas que você olha?",
      "Funciona de dentro do servidor e não de fora. E agora?",
      "Quando você abre o `tcpdump`, e o que procura nele?",
    ],
    topicIds: ["lx-diagnostico-de-rede", "lx-resolucao-de-nomes", "lx-firewall"],
  },
  {
    id: "lx-ssh-permission-denied",
    category: "lx-redes",
    level: "junior",
    question:
      "O SSH com chave responde “Permission denied (publickey)”. O que você confere no cliente e no servidor?",
    answer: [
      "No cliente, `ssh -v usuario@servidor` mostra qual configuração foi lida, quais chaves foram oferecidas e o que o servidor respondeu. Confiro se é o usuário certo, se a chave certa está sendo oferecida (`-i` ou `IdentityFile`) e se a parte privada não está legível para outras pessoas, porque o cliente se recusa a usá-la.",
      "No servidor, leio o log: `journalctl -u sshd` na família Red Hat, `-u ssh` na Debian. As causas mais comuns são a chave pública ausente ou quebrada em duas linhas no `~/.ssh/authorized_keys`, e permissão aberta demais: com `StrictModes`, o serviço ignora a chave se a pasta pessoal, `~/.ssh` ou o arquivo puderem ser alterados por outros. `700` na pasta e `600` no arquivo resolvem.",
      "Depois vêm as causas menos óbvias: `AllowUsers` ou `PubkeyAuthentication` no `sshd_config`, conta expirada, contexto do SELinux errado (`restorecon -Rv ~/.ssh`; se a pasta pessoal fica fora de `/home`, registre antes a equivalência com `semanage fcontext -a -e /home /outra`), ou um algoritmo antigo que o servidor novo não aceita. A armadilha é mudar várias coisas e ainda fechar a única sessão aberta.",
    ],
    followUps: [
      "Qual é a diferença entre a chave do servidor e a sua chave, e o que significa o aviso de que a identificação do host mudou?",
      "Para que serve `ProxyJump` e por que ele é melhor que copiar a chave privada para o servidor do meio?",
      "O que o encaminhamento do agente expõe se o servidor do meio estiver comprometido?",
    ],
    topicIds: ["lx-ssh", "lx-permissoes"],
  },
  {
    id: "lx-sub-rede-e-rota",
    category: "lx-redes",
    level: "junior",
    question:
      "Uma máquina tem o endereço 192.168.10.70/26. Quais endereços ela alcança sem passar pelo roteador? Como confere isso no Linux?",
    answer: [
      "Um `/26` deixa 6 bits para as máquinas, ou seja, blocos de 64 endereços. O 70 cai no bloco que começa em 64: a rede é 192.168.10.64, o broadcast é 192.168.10.127 e as máquinas vão de .65 a .126. Só esses são vizinhos diretos; 192.168.10.10, apesar de parecido, já exige o roteador.",
      "No Linux, `ip addr` mostra o endereço com o prefixo, e `ip route` mostra a rota da rede local e a padrão. O comando que resolve a dúvida é `ip route get 192.168.10.10`: ele diz por qual interface, por qual roteador e com qual endereço de origem o pacote sairia. `ip neigh` mostra os vizinhos já descobertos.",
      "A armadilha é supor que o roteador é sempre `.1`: aqui, `.1` nem está na mesma rede. Outro defeito comum é a máscara diferente entre duas máquinas: uma acha que a outra é vizinha e a outra responde pelo roteador, e a conexão funciona às vezes ou só num sentido.",
    ],
    followUps: [
      "Há duas rotas que servem para o mesmo destino. Qual o kernel escolhe?",
      "Uma mudança feita com `ip addr add` sumiu depois do reinício. Onde ela deveria estar?",
    ],
    topicIds: ["lx-tcp-ip-para-administradores", "lx-configurar-a-rede"],
  },
  {
    id: "lx-firewall-sem-se-trancar",
    category: "lx-redes",
    level: "pleno",
    question:
      "Você vai ligar um firewall num servidor remoto em uso. Como faz sem se trancar do lado de fora e sem derrubar ninguém?",
    answer: [
      "Antes de escrever regra, descubro o que está em uso: `ss -tulpn` mostra o que escuta e `ss -tn state established` mostra quem conversa agora. Confirmo com os responsáveis o que é necessário, porque tarefa mensal e replicação não aparecem numa olhada rápida.",
      "Libero primeiro o SSH a partir de onde eu entro e as conexões já estabelecidas; só então a política vira negar por padrão. No `firewalld`, aplico sem `--permanent`, testo e gravo com `--runtime-to-permanent`: se eu errar, um reinício ou `--reload` desfaz. Com `nftables`, agendo a volta das regras antigas para dali a cinco minutos e cancelo quando confirmo o acesso numa sessão nova.",
      "Confiro de fora, de outra máquina, e não de dentro, porque o tráfego local passa por outro caminho. Lembro do IPv6, que muita gente esquece aberto, e de que o Docker escreve as próprias regras: uma porta publicada por contêiner pode ficar acessível mesmo com o `ufw` dizendo o contrário.",
      "A armadilha é tratar o firewall como a proteção inteira. Se o banco escuta só em `127.0.0.1`, ele continua fechado no dia em que alguém desligar o firewall para testar.",
    ],
    followUps: [
      "Qual é a diferença prática entre rejeitar e descartar um pacote para quem está diagnosticando?",
      "O que é uma regra com estado e por que você não precisa liberar a porta de volta?",
      "Como o console do provedor ou do hipervisor entra no seu plano?",
    ],
    topicIds: ["lx-firewall", "lx-diagnostico-de-rede", "lx-ssh"],
  },

  // ---------------------------------------------------------------- lx-servidores
  {
    id: "lx-erro-502-e-504",
    category: "lx-servidores",
    level: "junior",
    question: "O Nginx devolve 502. E se fosse 504? O que cada um diz e onde você olha?",
    answer: [
      "Os dois dizem que o Nginx está vivo e que o problema está atrás dele. 502, “Bad Gateway”, é que a conversa com a aplicação falhou: ela recusou a conexão, caiu no meio ou respondeu algo inválido. 504, “Gateway Timeout”, é que o prazo acabou sem resposta: em geral ela aceitou o pedido e está lenta, mas uma conexão que nem se completa, porque um firewall descarta os pacotes, também dá 504.",
      "No 502, vejo se a aplicação está no ar e escutando onde o Nginx procura: `systemctl status`, `ss -ltnp` e um `curl` direto em `127.0.0.1:porta`, sem passar pelo proxy. O log de erro do Nginx diz qual foi: “connect() failed (111: Connection refused)” ou “(13: Permission denied)”, que na família Red Hat costuma ser o SELinux e se resolve com o booleano `httpd_can_network_connect`.",
      "No 504, vejo no log de erro se o prazo venceu ao conectar ou ao ler a resposta. Ao conectar, é caminho de rede ou aplicação que parou de aceitar conexões. Ao ler, a pergunta é por que está lento: consulta presa no banco, serviço externo, fila de processos cheia. Aumentar o `proxy_read_timeout` esconde o sintoma e segura mais conexões abertas, o que pode piorar tudo. A armadilha é reiniciar os dois serviços sem ler o log: volta a funcionar e ninguém fica sabendo por quê.",
    ],
    followUps: [
      "Como distinguir uma aplicação lenta de uma fila de conexões cheia?",
      "O que o Nginx precisa repassar para a aplicação saber o endereço e o protocolo reais do cliente?",
      "O erro 502 aparece só durante alguns segundos a cada publicação. O que falta?",
    ],
    topicIds: ["lx-servidor-web-e-proxy", "lx-logs-e-journal", "lx-selinux"],
  },
  {
    id: "lx-certificado-vencido",
    category: "lx-servidores",
    level: "junior",
    question:
      "O navegador acusa erro de certificado num site que ontem funcionava. O que pode ser e como você evita que se repita?",
    answer: [
      "Olho o certificado que está sendo entregue, não o que está no disco: `openssl s_client -connect site:443 -servername site` e, em seguida, `openssl x509 -noout -dates -subject -issuer`. Isso separa os casos: vencido, nome que não corresponde, cadeia incompleta ou emitido por quem o cliente não confia.",
      "Se venceu e o arquivo no disco é novo, a renovação funcionou e o serviço não foi recarregado, que é a falha mais comum. Se o arquivo também é velho, leio o log da renovação: com desafio HTTP, a porta 80 precisa estar acessível de fora; com desafio DNS, a credencial do provedor precisa valer. Funcionar no navegador e falhar no `curl` ou no celular aponta para falta do certificado intermediário.",
      "Para não repetir: renovação por timer com o comando que recarrega o servidor, ensaio com `certbot renew --dry-run` e um alerta medido de fora, que avise com semanas de folga. A armadilha é monitorar o arquivo em vez da conexão: quem visita o site recebe o que o processo tem na memória.",
    ],
    followUps: [
      "O que é SNI e por que ele aparece no comando de teste?",
      "O relógio de uma máquina está errado. Como isso vira erro de certificado?",
      "Por que a chave privada não sai do servidor quando se pede o certificado?",
    ],
    topicIds: ["lx-https-e-certificados", "lx-cifragem-e-assinaturas"],
  },
  {
    id: "lx-banco-no-servidor",
    category: "lx-servidores",
    level: "pleno",
    question:
      "Você herdou um servidor com PostgreSQL ou MariaDB que ninguém administra. O que confere na primeira semana?",
    answer: [
      "Primeiro o que pode acabar em desastre: existe backup, ele restaura e onde está. Faço uma cópia lógica no mesmo dia (`pg_dump` ou `mariadb-dump`) e a restauro em outra máquina. Em seguida, quem alcança o banco: em que endereço escuta, o que diz o `pg_hba.conf` ou a tabela de usuários, e se há conta sem senha ou aplicação entrando como administradora.",
      "Depois a saúde: versão e se ainda recebe correção, espaço em disco e o ritmo em que cresce, número de conexões perto do limite, consultas lentas registradas e a manutenção em dia, como o autovacuum no PostgreSQL. Tudo isso com leitura, sem mudar parâmetro.",
      "Só então proponho mudança, uma por vez, com medida antes e depois. Uma regra que carrego: não copio configuração pronta da internet, porque memória demais por conexão derruba a máquina na hora do pico. E deixo escrito quem são os donos de cada banco, porque a parte mais difícil costuma ser descobrir quem usa.",
    ],
    followUps: [
      "Qual é a diferença entre cópia lógica e física e quando você usa cada uma?",
      "A aplicação recebe “too many connections”. Aumentar o limite resolve?",
      "O disco do banco encheu e ele parou. O que você nunca apaga?",
    ],
    topicIds: ["lx-banco-de-dados", "lx-backup-e-restauracao"],
  },

  // ---------------------------------------------------------------- lx-seguranca
  {
    id: "lx-primeiras-medidas",
    category: "lx-seguranca",
    level: "junior",
    question:
      "Você recebeu um servidor Linux novo, com endereço público. O que faz na primeira hora e em que ordem?",
    answer: [
      "Atualizo o sistema e reinicio se o kernel mudou. Crio minha conta com `sudo` e chave SSH, testo numa sessão nova e só então desligo o login de root e o login por senha. Ligo o firewall negando por padrão, com o SSH liberado. Essa ordem importa: cada passo protege o seguinte e nenhum me tranca do lado de fora.",
      "Depois reduzo o que está exposto: `ss -tulpn` para ver o que escuta, desligo o que não tem dono, confirmo que o SELinux ou o AppArmor está ativo e configuro as atualizações de segurança automáticas. Acerto a hora, porque log com hora errada não serve, e mando os logs para fora da máquina assim que houver para onde.",
      "Registro tudo, de preferência num playbook, para o próximo servidor levar minutos. A armadilha é citar “trocar a porta do SSH” como medida principal: isso diminui ruído no log, não protege. O que protege é chave no lugar de senha, menos coisa exposta e correção em dia.",
    ],
    followUps: [
      "O que uma atualização automática pode quebrar e como você equilibra isso?",
      "Como você confere, de fora, que o resultado é o que esperava?",
      "Que medidas de um guia como o CIS você deixaria de aplicar, e como justificaria?",
    ],
    topicIds: ["lx-endurecimento", "lx-ssh", "lx-firewall"],
  },
  {
    id: "lx-selinux-sem-desligar",
    category: "lx-seguranca",
    level: "pleno",
    question:
      "O site dá 403 ou “Permission denied” e as permissões estão certas. Alguém sugere desligar o SELinux. O que você faz?",
    answer: [
      "Confirmo se é ele antes de discutir. `ausearch -m avc -ts recent` mostra a negação com o domínio do processo, o tipo do arquivo e a ação. Se não há negação ali, o problema quase sempre é outro; a exceção são as regras `dontaudit`, que negam sem registrar e que `semodule -DB` desliga durante o teste (`semodule -B` religa). Colocar só aquele domínio em modo permissivo por alguns minutos, com `semanage permissive -a httpd_t`, também testa a hipótese sem abrir a máquina inteira.",
      "Quase todos os casos caem em três. Rótulo errado: os arquivos vieram com `mv` de outra pasta ou o site mora num caminho fora do padrão; registro o tipo com `semanage fcontext` e aplico com `restorecon`. Porta fora do padrão: `semanage port`. Comportamento previsto, mas desligado: um booleano, como `setsebool -P httpd_can_network_connect on`.",
      "Prefiro `semanage fcontext` a `chcon`, porque o segundo se perde na próxima reetiquetagem. E deixo o `audit2allow` por último: ele transforma qualquer negação em permissão, inclusive a que está barrando um ataque. Desligar troca um ajuste de cinco minutos por um servidor em que a invasão do site alcança tudo o que o usuário do servidor web alcança.",
    ],
    followUps: [
      "Por que copiar e mover um arquivo dão resultados diferentes no rótulo?",
      "Qual é a diferença entre `permissive` e `disabled`, e o que acontece ao religar depois de desligado?",
      "Como o mesmo problema aparece numa distribuição com AppArmor?",
    ],
    topicIds: ["lx-selinux", "lx-permissoes", "lx-apparmor-e-isolamento"],
  },
  {
    id: "lx-servidor-invadido",
    category: "lx-seguranca",
    level: "pleno",
    question:
      "Você desconfia que um servidor foi invadido: há um processo estranho usando CPU. Quais são os primeiros passos?",
    answer: [
      "Não reinicio nem mato o processo por impulso, porque isso apaga evidência. Aviso o responsável por segurança, anoto a hora e o que vi, e isolo a máquina pela rede, mantendo-a ligada, se isso for possível sem causar dano maior. O isolamento feito fora dela, no roteador ou no provedor, é mais confiável.",
      "Coleto o que some primeiro: processos com pai e caminho (`ps auxf`, `ls -l /proc/PID/exe`), conexões (`ss -tunap`), sessões, tarefas agendadas, unidades e chaves SSH recentes, e tiro uma imagem do disco ou snapshot. Lembro que as ferramentas daquela máquina podem mentir: o que vale mais são os logs que já tinham saído dela.",
      "A partir dali, a pergunta é por onde entrou e o que alcançou, não só como remover. O servidor é refeito a partir de fonte limpa, com a falha corrigida e todas as credenciais que passaram por ele trocadas. A armadilha é apagar o minerador, ver a CPU cair e dar por resolvido, com a porta de entrada ainda aberta.",
    ],
    followUps: [
      "Quais lugares do sistema você confere para ver se o invasor garantiu a volta?",
      "Por que os logs locais têm valor menor nesse cenário?",
      "Se houver dado pessoal envolvido, quem mais precisa ser avisado?",
    ],
    topicIds: ["lx-auditoria-e-integridade", "lx-operacao-e-incidentes", "lx-processos-e-sinais"],
  },

  // ---------------------------------------------------------------- lx-diagnostico
  {
    id: "lx-carga-alta",
    category: "lx-diagnostico",
    level: "junior",
    question:
      "O `uptime` mostra carga 12 numa máquina de quatro núcleos. Isso é ruim? O que você olha em seguida?",
    answer: [
      "A carga no Linux conta processos prontos para rodar e também os que estão em espera que não pode ser interrompida, em geral por disco. Então 12 em quatro núcleos quer dizer fila, mas não diz fila de quê. Os três números são médias de 1, 5 e 15 minutos: comparo para saber se está subindo, descendo ou estável.",
      "Separo com `vmstat 1`: a coluna `r` alta com pouco tempo ocioso aponta CPU; a coluna `b` e o `wa` altos apontam disco. `pidstat 1` e `top` mostram quem consome; `iostat -xz 1` mostra o disco. Se o kernel tem esse recurso ligado, `/proc/pressure` diz direto quanto tempo se perdeu esperando CPU, memória ou disco.",
      "E pergunto o que o usuário sente: carga alta num servidor de processamento noturno pode ser uso bom da máquina, e carga baixa com resposta lenta indica espera por outro serviço. A armadilha é decorar que carga acima do número de núcleos é problema, ou subir o tamanho da máquina antes de saber qual recurso falta.",
    ],
    followUps: [
      "A carga é 40 e a CPU está quase ociosa. Dê uma causa provável.",
      "O que é tempo `steal` e em que tipo de máquina ele aparece?",
      "Como você saberia se 12 é normal para aquele servidor?",
    ],
    topicIds: ["lx-desempenho", "lx-processos-e-sinais"],
  },
  {
    id: "lx-memoria-livre",
    category: "lx-diagnostico",
    level: "junior",
    question:
      "Um colega diz que o servidor está sem memória porque o `free` mostra pouco livre. Você concorda?",
    answer: [
      "Não com base nesse número. O Linux usa a memória parada como cache de disco e a devolve quando um programa pede. A coluna que responde é `available`, uma estimativa do que dá para usar sem recorrer à troca. `free` baixo com `available` alto é uma máquina saudável.",
      "Falta de verdade aparece de outro jeito: `available` perto de zero, a troca com movimento constante nas colunas `si` e `so` do `vmstat 1`, e, no limite, o kernel escolhendo um processo para matar. Isso fica registrado: `journalctl -k | grep -i oom`. Troca ocupada, mas parada, normalmente não é problema.",
      "Encontro quem consome com `ps aux --sort=-rss | head`, lembrando que a memória residente conta páginas compartilhadas mais de uma vez. Se um processo cresce sem parar, é vazamento, e reiniciar só adia. A armadilha é “limpar o cache” por script: a máquina fica mais lenta, porque precisa reler tudo do disco.",
    ],
    followUps: [
      "O processo morto pelo kernel nem sempre é o culpado. Por quê?",
      "Como limitar a memória de um serviço para ele não derrubar os outros?",
      "Dentro de um contêiner, o `free` mostra a memória de quem?",
    ],
    topicIds: ["lx-desempenho", "lx-namespaces-e-cgroups"],
  },
  {
    id: "lx-processo-travado",
    category: "lx-diagnostico",
    level: "pleno",
    question:
      "Um programa trava ao iniciar e não escreve nada no log. Como você descobre o que ele está esperando?",
    answer: [
      "Vejo o estado com `ps -o pid,stat,wchan:30,cmd -p PID`: rodando sem parar, dormindo ou em espera de disco são problemas diferentes. Depois, `strace -f -tt -p PID` mostra a chamada em que ele está parado. Um `connect` sem retorno indica rede; um `futex` indica trava interna; um `read` num descritor me leva a `ls -l /proc/PID/fd` para saber o que é aquele número.",
      "Quando ele falha em vez de travar, começo pelo início: `strace -f -e trace=%file programa` e leio de trás para a frente, procurando `ENOENT` ou `EACCES` logo antes da saída. É assim que se acha o arquivo de configuração que a mensagem não cita ou a biblioteca procurada no lugar errado.",
      "Cuidado em produção: o `strace` para o processo a cada chamada e pode deixá-lo muito mais lento, então uso por poucos segundos e com filtro. Para medir por mais tempo, `perf` ou ferramentas de eBPF custam bem menos. A armadilha é trazer a ferramenta pesada antes do simples: `journalctl -u`, porta ocupada e disco cheio explicam boa parte dos casos.",
    ],
    followUps: [
      "Qual é a diferença entre `strace` e `ltrace`?",
      "O programa gasta 100% de CPU e o `strace` não mostra nada. O que isso quer dizer e o que você usa?",
      "Por que você talvez não consiga acompanhar um processo do seu próprio usuário?",
    ],
    topicIds: ["lx-strace-perf-e-ebpf", "lx-desempenho"],
  },
  {
    id: "lx-alerta-bom",
    category: "lx-diagnostico",
    level: "pleno",
    question:
      "O time ignora os alertas porque são muitos. Como você decide o que deve acordar alguém?",
    answer: [
      "Um alerta que acorda precisa de três respostas: alguém está sendo prejudicado ou será em breve, existe algo a fazer agora, e essa ação não pode esperar a manhã. O que falha num desses pontos vira chamado do dia seguinte, painel ou some.",
      "Por isso começo pelo sintoma: o site responde, em quanto tempo e com quantos erros. CPU alta sozinha não acorda ninguém; disco que vai encher em quatro horas, sim. Prefiro previsão a limite fixo, exijo duração mínima para não reagir a pico de segundos e agrupo, para que a queda de um servidor não gere cinquenta avisos.",
      "Cada alerta aponta para uma página com os primeiros passos, e todo mês o time revisa os que dispararam: quantos levaram a uma ação? Quem não levou é ajustado ou apagado. Também monitoro o próprio monitoramento, de fora, porque silêncio pode ser saúde ou coletor morto.",
      "A armadilha é tratar alerta como prevenção de culpa: “melhor avisar demais”. Quem recebe cem por dia não lê nenhum, e o que importava passa junto.",
    ],
    followUps: [
      "O que é um objetivo de nível de serviço e como ele ajuda a decidir isso?",
      "Como você mede disponibilidade do ponto de vista do usuário?",
      "O que você colocaria na página de resposta de um alerta de disco?",
    ],
    topicIds: ["lx-metricas-e-alertas", "lx-operacao-e-incidentes"],
  },

  // ---------------------------------------------------------------- lx-boot
  {
    id: "lx-etapas-do-boot",
    category: "lx-boot",
    level: "junior",
    question:
      "Descreva o que acontece entre ligar a máquina e aparecer o pedido de login. Como saber em que ponto ela parou?",
    answer: [
      "O firmware testa o hardware e entrega o controle: em UEFI, executa um arquivo da partição EFI; em BIOS, o código do começo do disco. O carregador, em geral o GRUB, põe na memória o kernel e o initramfs. O kernel inicia, usa o initramfs para ter os módulos que permitem montar a raiz, e chama o processo 1, o systemd, que sobe as unidades até o alvo padrão, onde está o login.",
      "O ponto da parada aparece na tela. Nem o menu do GRUB: firmware ou carregador. “grub rescue”: o carregador não achou os próprios arquivos. “Unable to mount root fs” ou o shell do initramfs: módulo de disco, UUID errado ou volume não ativado. “You are in emergency mode”: quase sempre uma linha ruim do `/etc/fstab`.",
      "Na dúvida, no GRUB, tiro `quiet` da linha do kernel para ver as mensagens, ou escolho o kernel anterior. Depois que a máquina sobe, `journalctl -b -1` mostra o boot que falhou, se o journal for persistente, e `systemd-analyze blame` mostra o que demora. A armadilha é reinstalar: a maior parte desses casos se conserta em minutos com o disco intacto.",
    ],
    followUps: [
      "Para que serve o initramfs e quando você precisa gerá-lo de novo?",
      "Qual é a diferença entre `rescue.target` e `emergency.target`?",
      "Como você muda o alvo padrão e como entra em outro só uma vez?",
    ],
    topicIds: ["lx-boot-e-grub", "lx-servicos-com-systemd"],
  },
  {
    id: "lx-senha-de-root-perdida",
    category: "lx-boot",
    level: "pleno",
    question:
      "Ninguém sabe a senha de root de um servidor da família Red Hat e nenhuma conta tem `sudo`. Como você recupera o acesso?",
    answer: [
      "Preciso do console e de uma parada combinada. No menu do GRUB, edito a entrada com `e` e acrescento ao fim da linha do kernel `rd.break`, para parar no initramfs, ou `init=/bin/bash`, para trocar o processo 1 por um shell. Com `rd.break`, a raiz real está em `/sysroot`, só para leitura: `mount -o remount,rw /sysroot`, `chroot /sysroot` e `passwd`.",
      "O passo que derruba candidato é o SELinux. O `/etc/shadow` foi regravado sem a política carregada e fica com rótulo errado, o que impede o login. `touch /.autorelabel` antes de sair faz o sistema reetiquetar tudo no próximo boot, o que pode demorar em disco grande. O procedimento pode variar entre versões, então confiro a documentação da que está instalada.",
      "Resolvido, trato a causa: contas pessoais com `sudo` e a senha de root guardada num cofre. E tiro a lição de segurança: quem tem o console tem a máquina, a menos que haja senha no GRUB e disco cifrado. A armadilha é decorar os comandos sem treinar; numa prova prática ou às três da manhã, isso aparece.",
    ],
    followUps: [
      "O disco é cifrado com LUKS. O que muda no procedimento?",
      "Como fazer o mesmo numa máquina na nuvem, sem console?",
      "Que controle impediria alguém com acesso físico de fazer isso com o seu servidor?",
    ],
    topicIds: ["lx-recuperacao-de-desastre", "lx-boot-e-grub", "lx-selinux"],
  },
  {
    id: "lx-kernel-novo-nao-sobe",
    category: "lx-boot",
    level: "pleno",
    question:
      "Depois de uma atualização, o servidor reiniciou com um kernel novo e uma placa de rede sumiu. Qual é o seu plano?",
    answer: [
      "Primeiro devolvo o serviço: pelo console, reinicio escolhendo o kernel anterior no menu do GRUB e o deixo como padrão até entender (`grubby --set-default` na família Red Hat; `GRUB_DEFAULT` e `update-grub` na Debian). É para isso que as distribuições mantêm mais de um kernel instalado.",
      "Com o serviço no ar, investigo. `lspci -k` mostra a placa e o driver que a atende; se não há driver, ela não foi reconhecida. `journalctl -k -b -1` traz as mensagens do boot com defeito: falta de firmware, módulo que não carregou, interface que mudou de nome. Se o módulo é de fora do kernel, instalado por DKMS, é provável que não tenha sido compilado para a versão nova, ou que o Secure Boot o tenha recusado por falta de assinatura.",
      "Corrijo e testo num horário combinado, com console à mão. Depois ajusto o processo: atualização de kernel passa antes por uma máquina igual, o reinício entra na janela e há uma conferência de rede e disco logo após. A armadilha é remover o kernel antigo “para limpar” antes de o novo ter provado que funciona.",
    ],
    followUps: [
      "O que `modprobe`, `lsmod` e `modinfo` respondem cada um?",
      "O que é preciso para o servidor reiniciar sozinho com o kernel antigo quando o novo entra em pânico?",
      "Como saber se um servidor está rodando um kernel mais velho que o instalado?",
    ],
    topicIds: ["lx-kernel-e-hardware", "lx-boot-e-grub", "lx-pacotes"],
  },

  // ---------------------------------------------------------------- lx-automacao
  {
    id: "lx-conteiner-x-vm",
    category: "lx-automacao",
    level: "junior",
    question:
      "Qual é a diferença entre contêiner e máquina virtual? O que o kernel usa para criar um contêiner?",
    answer: [
      "A máquina virtual simula um computador e roda o próprio kernel. O contêiner é um processo comum do kernel que já está rodando, com a visão do sistema restringida. Por isso ele inicia em instantes e ocupa pouco, e por isso `uname -r` dentro dele mostra o kernel do hospedeiro.",
      "Três peças fazem o trabalho. Namespaces limitam o que ele vê: processos, rede, pontos de montagem, usuários. Cgroups limitam o que ele gasta: CPU, memória, disco. E uma imagem em camadas dá o sistema de arquivos. Ainda entram `capabilities`, seccomp e SELinux ou AppArmor para reduzir o que ele pode pedir. Dá para montar um rudimentar com `unshare`, sem ferramenta de contêiner nenhuma.",
      "A consequência é de segurança: o isolamento é mais fino que o de uma máquina virtual, porque uma falha no kernel vale para todos. Rodar sem root, como o Podman faz por padrão para usuário comum, reduz o estrago. A armadilha é tratar o contêiner como uma máquina virtual pequena, com SSH, vários serviços e dados gravados dentro dele, que somem quando ele é recriado.",
    ],
    followUps: [
      "O processo é PID 1 dentro do contêiner. Qual é o PID dele fora, e como você descobre?",
      "Por que um contêiner às vezes ignora o pedido de parada e só morre depois de dez segundos?",
      "Onde devem ficar os dados de um banco que roda em contêiner?",
    ],
    topicIds: ["lx-conteineres-com-podman", "lx-namespaces-e-cgroups"],
  },
  {
    id: "lx-idempotencia-ansible",
    category: "lx-automacao",
    level: "pleno",
    question:
      "O que é idempotência e por que ela importa no Ansible? Como você percebe que um playbook não é idempotente?",
    answer: [
      "Idempotente é o que pode rodar de novo sem mudar o resultado. No Ansible, você descreve o estado, “este pacote presente, este arquivo com este conteúdo”, e o módulo só age se houver diferença. Isso permite rodar o playbook toda semana para corrigir desvio, e rodar de novo depois de uma falha no meio sem medo.",
      "O teste é a segunda execução: ela deve terminar com `changed=0`. O que costuma quebrar são os módulos `command` e `shell`, que sempre informam mudança porque não sabem o que o comando fez. Troco por um módulo próprio, ou declaro a condição com `creates` ou com `changed_when`, a partir de uma verificação anterior.",
      "Mudança falsa tem custo: ela dispara handler, e um handler reinicia serviço. Também esconde a mudança verdadeira no meio do ruído. Antes de aplicar em produção, uso `--check --diff` para ver o que mudaria e `serial` para ir por partes. A armadilha é marcar tudo com `changed_when: false` para o relatório ficar bonito, o que apaga justamente a informação que você queria.",
    ],
    followUps: [
      "Quando um handler roda, e o que acontece com ele se uma tarefa falhar antes?",
      "Como você guarda uma senha usada no playbook sem deixá-la no repositório nem no log?",
      "O que o modo de verificação não consegue prever?",
    ],
    topicIds: ["lx-ansible", "lx-ansible-em-equipe"],
  },
  {
    id: "lx-instancia-na-nuvem-muda",
    category: "lx-automacao",
    level: "pleno",
    question:
      "Uma máquina na nuvem foi criada por código, aparece como ligada e não aceita SSH. Como você investiga?",
    answer: [
      "Divido entre chegar até ela e ela me aceitar. “Tempo esgotado” é caminho: grupo de segurança sem a porta 22 para o meu endereço, sub-rede sem rota para fora, máquina sem endereço público ou firewall do próprio sistema. “Permission denied” é acesso: usuário padrão errado para aquela imagem, ou chave que não foi instalada.",
      "Sem SSH, uso o que o provedor dá: a saída do console mostra o boot e o cloud-init, e há acesso por console serial ou por agente em alguns casos. No cloud-init, o erro clássico é o arquivo de dados não começar com `#cloud-config` ou ter recuo errado no YAML: a máquina sobe normal e sem nada do que você pediu. Dentro dela, `cloud-init status --long` e `/var/log/cloud-init-output.log` contam o resto.",
      "Como a máquina veio do código, corrijo no código e recrio, em vez de consertar a instância na mão. Se ela tem dado que importa, monto o disco em outra máquina e resolvo por lá. A armadilha é abrir a porta 22 para o mundo “só para testar”: ela costuma ficar aberta.",
    ],
    followUps: [
      "O cloud-init roda de novo a cada reinício? O que decide isso?",
      "O que é o serviço de metadados e que cuidado de segurança ele pede?",
      "Como você evitaria precisar de SSH no dia a dia?",
    ],
    topicIds: ["lx-linux-na-nuvem", "lx-maquinas-virtuais-e-cloud-init", "lx-diagnostico-de-rede"],
  },

  // ---------------------------------------------------------------- lx-comportamental
  {
    id: "lx-erro-em-producao",
    category: "lx-comportamental",
    level: "junior",
    question:
      "Conte sobre uma vez em que você quebrou algo. O que fez na hora e o que mudou depois?",
    answer: [
      "Escolha um caso real, do trabalho ou do laboratório, e conte em quatro partes: a situação, o que você fez errado, como descobriu e resolveu, e o que mudou para não repetir. Diga “eu” no erro. Um bom exemplo: apaguei a regra de SSH do firewall de uma máquina remota, usei o console para voltar e, desde então, aplico regra temporária antes de gravar.",
      "O que se avalia é se você avisa cedo, se protege o serviço antes de se proteger e se a correção foi no processo, e não só no comando. Quem administra servidor vai errar com privilégio de root; a empresa quer saber o que acontece nos dez minutos seguintes.",
      "Duas armadilhas: dizer que nunca quebrou nada, que soa como pouca prática ou pouca franqueza, e contar uma história em que a culpa foi de outro. Se você ainda não trabalhou na área, use um defeito do laboratório, dizendo que foi no laboratório.",
    ],
    followUps: [
      "Quem você avisou e em quanto tempo?",
      "Se acontecesse hoje, o que você faria diferente já no primeiro minuto?",
    ],
    topicIds: ["lx-operacao-e-incidentes", "lx-portfolio-e-entrevista"],
  },
  {
    id: "lx-mudanca-pedida-com-pressa",
    category: "lx-comportamental",
    level: "pleno",
    question:
      "Sexta, fim do dia, um gestor pede uma mudança urgente em produção sem teste. Como você responde?",
    answer: [
      "Pergunto o que acontece se ela ficar para segunda. A resposta separa urgência de pressa. Se há prejuízo real agora, faço, reduzindo o risco: a menor mudança que resolve, backup ou snapshot antes, plano de volta escrito, outra pessoa olhando e a comunicação de quem será afetado.",
      "Se não há, ofereço uma alternativa com data: testo hoje na máquina de homologação e aplico na segunda cedo, com gente disponível. Digo o risco em termos do negócio, como “se der errado, o pedido do cliente fica parado até sábado de manhã”, e não em termos técnicos. A decisão de assumir o risco é de quem responde pelo serviço, e fica registrada.",
      "O que a entrevista procura é alguém que não diz sim para tudo nem usa processo como muro. A armadilha é a resposta heroica, em que você resolve sozinho de madrugada: ela conta que o ambiente depende de sorte e de você.",
    ],
    followUps: [
      "O gestor insiste. Até onde você vai?",
      "Como é o seu plano de volta quando a mudança altera dados?",
      "O que você faria na semana seguinte para esse pedido não se repetir?",
    ],
    topicIds: ["lx-operacao-e-incidentes", "lx-backup-e-restauracao"],
  },
  {
    id: "lx-servidor-sem-documentacao",
    category: "lx-comportamental",
    level: "pleno",
    question:
      "Você assume um servidor importante que ninguém documentou, e quem o montou saiu da empresa. Como começa?",
    answer: [
      "Começo olhando sem tocar. O que escuta e quem conecta (`ss -tulpn`, `ss -tn`), o que sobe no boot, o que está agendado em cron e timers, o que foi instalado fora do gerenciador de pacotes, quais arquivos de `/etc` diferem do pacote original (`rpm -Va`, ou `debsums -ce`, porque sem o `-e` ele ignora os de configuração), onde estão os dados e se há backup. Registro enquanto leio.",
      "Em seguida, falo com gente: quem usa, em que horário, o que dói quando ele para. Garanto uma cópia restaurável antes de qualquer melhoria, porque ela é a minha rede de proteção. Só então proponho o que mudar, começando pelo que ameaça o serviço, e não pelo que me incomoda.",
      "No fim, a máquina deveria poder ser refeita sem mim: descrevo a configuração num playbook, testo numa cópia e comparo. A armadilha é a vontade de arrumar tudo na primeira semana, ou de criticar quem saiu. Aquela regra estranha do firewall pode estar segurando a folha de pagamento.",
    ],
    followUps: [
      "Você achou um processo que ninguém reconhece. Desliga?",
      "O servidor está ligado há três anos. Que riscos há em reiniciá-lo e como você se prepara?",
      "Como convencer a empresa a reservar tempo para isso?",
    ],
    topicIds: ["lx-operacao-e-incidentes", "lx-backup-e-restauracao", "lx-ansible"],
  },
];
