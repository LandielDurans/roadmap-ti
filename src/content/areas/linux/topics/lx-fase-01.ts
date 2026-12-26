import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_01: Topic[] = [
  defineTopic("lx-arvore-de-diretorios", {
    summary:
      "Andar pela árvore sem se perder e saber onde procurar: configuração em `/etc`, dado que cresce em `/var`, programa em `/usr` e informação viva do kernel em `/proc` e `/sys`.",
    why: "Num servidor desconhecido, a primeira pergunta é sempre onde: onde está a configuração, onde está o log, onde está o que encheu o disco. A resposta segue um padrão, o FHS (Filesystem Hierarchy Standard), que vale nas duas famílias com poucas diferenças. Quem conhece o padrão acha em segundos, sabe o que pode apagar e reconhece quando alguém guardou algo no lugar errado.",
    subtopics: [
      {
        id: "lx-arvore-de-diretorios--caminhos-e-cd",
        text: "Caminho absoluto começa em `/` e vale de qualquer lugar; relativo parte de onde você está, que `pwd` mostra. `.` é a pasta atual, `..` a de cima, `~` a sua casa e `cd -` volta à anterior. Em script, o absoluto evita surpresa",
      },
      {
        id: "lx-arvore-de-diretorios--listar-com-ls",
        text: "Ler o `ls -lh`: tipo e permissões, número de links, dono, grupo, tamanho, data e nome. `-a` mostra os que começam com ponto, `-t` ordena por data, `-S` por tamanho e `-d` mostra a própria pasta em vez do conteúdo. `tree -L 2`, quando instalado, desenha dois níveis",
      },
      {
        id: "lx-arvore-de-diretorios--mapa-do-fhs",
        text: "O mapa do FHS: `/etc` guarda configuração da máquina, `/home` e `/root` as casas, `/boot` o kernel, `/opt` programa de terceiros instalado em bloco e `/srv` os dados que a máquina serve. Dizer onde procurar antes de usar qualquer busca",
      },
      {
        id: "lx-arvore-de-diretorios--usr-e-usr-local",
        text: "`/usr` pertence ao gerenciador de pacotes e `/usr/local` pertence a você: instale ali o que não vem em pacote. Com a fusão do `/usr`, `/bin` e `/lib` viraram atalhos para `/usr/bin` e `/usr/lib`, o que `ls -ld /bin` confirma",
      },
      {
        id: "lx-arvore-de-diretorios--var-e-temporarios",
        text: "Onde o disco enche: `/var/log`, `/var/cache` e `/var/lib`. Cache pode ser refeito; `/var/lib` guarda bancos e estado de serviço e não se apaga. `/tmp` pode sumir no reinício e `/var/tmp` existe para durar mais. `du -sh /var/*` aponta o culpado",
      },
      {
        id: "lx-arvore-de-diretorios--proc-e-sys",
        text: "`/proc` e `/sys` não ocupam disco: o kernel responde na hora da leitura. `/proc/meminfo` e `/proc/cpuinfo` descrevem a máquina, `/proc/PID` descreve um processo e `/sys` mostra os dispositivos. Por isso o tamanho aparece como zero e o `cat` traz texto",
      },
      {
        id: "lx-arvore-de-diretorios--dev-e-run",
        text: "Dispositivo como arquivo em `/dev`: letra `b` para disco, `c` para terminal e afins. `/dev/null` engole tudo e `/dev/zero` entrega zeros sem fim. `/run` guarda dados de execução, como PID e sockets, e começa vazio a cada boot",
      },
    ],
    tools: [
      "`pwd`, `cd`, `ls`, `tree` e `du`",
      "`man hier` e `man file-hierarchy`",
      "`readlink -f` e `findmnt`",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: encontrar arquivos e o lugar de cada um (objetivo 104.7)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/104/104.7/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Filesystem Hierarchy Standard 3.0",
        url: "https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html",
        free: true,
        lang: "en",
        note: "Consulte a pasta em dúvida; não é leitura de ponta a ponta.",
      },
      {
        kind: "documentacao",
        title: "file-hierarchy: a árvore vista pelo systemd",
        url: "https://www.freedesktop.org/software/systemd/man/latest/file-hierarchy.html",
        free: true,
        lang: "en",
        note: "Explica a diferença entre `/tmp`, `/var/tmp` e `/run`.",
      },
      {
        kind: "documentacao",
        title: "Kernel: o sistema de arquivos /proc",
        url: "https://docs.kernel.org/filesystems/proc.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como guia de um sistema desconhecido: dê a saída do `ls` ou do `du` e peça o que é cada pasta. Nunca aceite uma lista de coisas para apagar sem saber quem criou o arquivo e se ele é refeito sozinho. Peça sempre a separação entre cache, log, estado e dado do usuário.",
      prompt:
        'Estou conhecendo um servidor Linux e preciso entender a árvore de diretórios dele.\n\nSistema: [conteúdo de /etc/os-release]\nPapel do servidor: [web, banco, arquivos, não sei]\nSaída de `du -xh --max-depth=2 /var | sort -h | tail -20`:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Para cada pasta da lista, diga quem costuma gravar ali e se é cache, log, estado do serviço ou dado de usuário.\n2. Marque o que é refeito sozinho se for limpo, o que tem um comando próprio de limpeza e o que não se apaga de jeito nenhum.\n3. Diga quais 3 comandos de leitura confirmam a sua explicação para as duas maiores pastas.\n4. Faça 5 perguntas do tipo "onde você procuraria..." para eu responder.\n\nRegras: não proponha comando que apague ou mova arquivo. Se o nome da pasta não for padrão, diga que não sabe em vez de supor.',
    },
    challenge:
      "Faça o mapa de uma máquina do laboratório. Sem usar busca, diga primeiro onde devem estar: a configuração do SSH, o log do sistema, o programa `ls`, os dados de um banco, a sua casa e a informação da memória. Depois verifique e corrija. Rode `ls -ld /bin /sbin /lib` nas duas distribuições e explique o que viu. Por fim, ache as três maiores pastas dentro de `/var` com `du` e classifique cada uma em cache, log ou estado, dizendo quem a criou. Entregue o mapa com o comando que prova cada linha.",
    mastery: [
      "Escreve o mesmo destino como caminho absoluto e relativo a partir de duas pastas diferentes.",
      "Diz onde procurar configuração, log e dado de um serviço antes de usar busca.",
      "Explica por que um arquivo de `/proc` tem tamanho zero e mesmo assim tem conteúdo.",
      "Separa em `/var` o que pode ser limpo do que derrubaria um serviço.",
    ],
    selfCheck: [
      {
        question: "O disco encheu e um colega propõe apagar tudo em `/var/lib`. Qual é o risco?",
        answer:
          "Ali fica o estado dos serviços: bancos de dados, a lista de pacotes instalados, imagens de contêiner. Apagar pode destruir dados sem volta. Comece por `du` para achar a pasta que cresceu, identifique o programa dono e use a limpeza dele. Cache de pacote e log antigo costumam ser candidatos melhores.",
      },
      {
        question:
          "Onde você instala um script seu que todos os usuários da máquina precisam rodar?",
        answer:
          "Em `/usr/local/bin`. Essa pasta costuma estar no `PATH` e o gerenciador de pacotes não mexe nela. Em `/usr/bin`, uma atualização poderia sobrescrever o seu arquivo ou criar conflito. Se fosse só para você, `~/.local/bin` ou `~/bin` bastaria, desde que a pasta esteja no seu `PATH`.",
      },
      {
        question:
          "Um programa grava em `/tmp` um arquivo de que precisa depois do reinício. O que está errado?",
        answer:
          "`/tmp` é para arquivo de vida curta. Em várias distribuições ele fica na memória e some ao desligar, e uma limpeza periódica também pode apagar arquivos antigos. Para algo que precisa atravessar o reinício, use `/var/tmp`; se for estado do serviço, o lugar é uma pasta própria em `/var/lib`.",
      },
    ],
  }),

  defineTopic("lx-arquivos-e-links", {
    summary:
      "Criar, copiar, mover e apagar entendendo o que acontece por baixo: o nome aponta para um inode, e é o inode que tem dono, permissão e conteúdo.",
    why: "Não existe lixeira no terminal, e um curinga no lugar errado apaga o que não devia. Também há enigmas que só fazem sentido com o modelo certo: o arquivo de log foi apagado e o disco continua cheio, há espaço livre e mesmo assim não dá para criar arquivo, a cópia virou atalho quebrado. Todos se explicam com três peças: nome, inode e blocos.",
    subtopics: [
      {
        id: "lx-arquivos-e-links--criar-e-copiar",
        text: "Criar com `mkdir -p` e `touch`; copiar com `cp`. Pasta exige `-r`, e `-a` ainda preserva dono, permissão, datas e links. O destino muda o resultado: se ele já é uma pasta, a cópia entra nela; se não existe, vira o novo nome. `-i` pergunta antes de sobrescrever",
      },
      {
        id: "lx-arquivos-e-links--mover-e-renomear",
        text: "`mv` renomeia e move. No mesmo sistema de arquivos só o nome muda, e é imediato até para arquivo enorme; entre sistemas diferentes ele copia e depois apaga. `-n` nunca sobrescreve e `-i` pergunta",
      },
      {
        id: "lx-arquivos-e-links--curingas",
        text: "Curingas: `*` para qualquer trecho, `?` para um caractere, `[0-9]` para um da lista e `{jan,fev}` para gerar nomes. O shell troca antes de chamar o programa, não inclui os ocultos e, se nada casa, o Bash passa o texto como está",
      },
      {
        id: "lx-arquivos-e-links--apagar-com-seguranca",
        text: "Apagar sem volta: `rm`, `rm -r` para pasta e `rmdir`, que só aceita pasta vazia. Trocar `rm` por `ls` ou `echo` para ver a lista antes, usar `-I` em lote, `--` para nome que começa com traço e atenção dobrada ao espaço perdido, como em `rm -r pasta /`",
      },
      {
        id: "lx-arquivos-e-links--tipo-e-datas",
        text: "O conteúdo manda, a extensão não: `file foto.txt` revela uma imagem. `stat` mostra tamanho, inode, links e três datas: leitura (atime), mudança de conteúdo (mtime) e mudança de metadados (ctime). `touch -d` escolhe as duas primeiras; a ctime fica sempre com a hora real da mudança",
      },
      {
        id: "lx-arquivos-e-links--inodes",
        text: "Inode: o registro com dono, permissões, datas e a posição dos blocos; o nome fica na pasta, não nele. `ls -i` mostra o número e `df -i` a quantidade livre. No ext4 essa quantidade é fixada na criação: milhões de arquivinhos a esgotam e dão `No space left on device` com espaço sobrando",
      },
      {
        id: "lx-arquivos-e-links--link-fisico-e-simbolico",
        text: "`ln` cria outro nome para o mesmo inode: apagar um não apaga o conteúdo, mas só vale no mesmo sistema de arquivos e não para pasta. `ln -s` cria um atalho que guarda um caminho: atravessa sistemas, aceita pasta e quebra se o destino sair do lugar",
      },
      {
        id: "lx-arquivos-e-links--apagado-mas-aberto",
        text: "Arquivo apagado e ainda aberto: o nome some, mas o espaço só volta quando o último programa o fecha. É o caso em que `df` mostra cheio e `du` não acha nada. `lsof +L1` lista os culpados; a saída é recarregar ou reiniciar o serviço dono",
      },
      {
        id: "lx-arquivos-e-links--dd-com-cuidado",
        text: "`dd` copia bytes de `if=` para `of=` em blocos `bs=`: gera arquivo de teste, grava imagem em pendrive, guarda o começo de um disco. Ele não confirma nada: trocar `if` por `of`, ou `sda` por `sdb`, destrói dados. Conferir com `lsblk` e treinar só com arquivos",
      },
    ],
    tools: [
      "`cp`, `mv`, `rm`, `mkdir`, `touch` e `ln`",
      "`stat`, `file`, `ls -i` e `df -i`",
      "`lsof` para arquivos abertos",
      "`dd` e `lsblk`",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: gerenciamento básico de arquivos (objetivo 103.3)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/103/103.3/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "LPI: links físicos e simbólicos (objetivo 104.6)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/104/104.6/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "inode: o que o sistema guarda sobre um arquivo",
        url: "https://man7.org/linux/man-pages/man7/inode.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "unlink: o que acontece ao apagar um nome",
        url: "https://man7.org/linux/man-pages/man2/unlink.2.html",
        free: true,
        lang: "en",
        note: "O segundo parágrafo explica o arquivo apagado que ainda ocupa espaço.",
      },
      {
        kind: "documentacao",
        title: "glob: as regras dos curingas",
        url: "https://man7.org/linux/man-pages/man7/glob.7.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que preveja o resultado antes de você rodar e compare com a realidade. Em comando que apaga, exija primeiro a versão que só lista. Se ela sugerir `rm -rf` com variável ou curinga, peça a mesma tarefa com `find`, com a lista impressa e com a pasta de partida escrita por extenso.",
      prompt:
        "Quero testar se entendi arquivos, inodes e links no Linux. Aja como examinador.\n\nMeu nível: [o que já pratiquei]\nPasta de treino: [caminho da pasta descartável]\nSaída atual de `ls -lai` nela:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Proponha 6 operações pequenas dentro dessa pasta, misturando `cp`, `cp -a`, `mv`, `ln`, `ln -s` e remoção de um nome.\n2. Antes de cada uma, peça a minha previsão: que inode, quantos links e que conteúdo vão restar.\n3. Eu respondo com a previsão e a saída real. Compare as duas e explique só a parte que errei.\n4. No fim, descreva um caso de disco cheio e me faça decidir entre falta de blocos, falta de inodes e arquivo apagado ainda aberto.\n\nRegras: nada fora da pasta de treino, nada com `sudo`, nenhum `rm` com curinga sem antes listar com `ls`.",
    },
    challenge:
      "Numa pasta descartável, monte a prova dos links. Crie um arquivo, um link físico e um simbólico para ele; anote inode e contagem de links; apague o nome original e mostre o que cada um dos outros responde. Depois reproduza o disco que não esvazia: em um terminal, deixe `tail -f` lendo um arquivo de 200 MB criado com `dd`; em outro, apague o arquivo, compare `df` e `du`, encontre-o com `lsof +L1` e libere o espaço encerrando o `tail`. Entregue a sequência de comandos, as saídas e uma explicação de cinco linhas usando as palavras nome, inode e bloco.",
    mastery: [
      "Prevê o número de links e o que sobra depois de apagar um dos nomes.",
      "Mostra a lista do que será apagado antes de apagar.",
      "Escolhe entre link físico e simbólico e justifica com uma limitação de cada um.",
      "Resolve um disco cheio que `du` não explica, sem reiniciar a máquina.",
      "Diferencia falta de espaço de falta de inodes com um comando para cada.",
    ],
    selfCheck: [
      {
        question: "Você apagou um log de 20 GB e o `df` continua igual. Por quê?",
        answer:
          "Você removeu o nome, mas o serviço ainda tem o arquivo aberto, e o kernel mantém os blocos até o último descritor fechar. `lsof +L1` mostra o processo. Peça ao serviço para reabrir o log ou reinicie só ele. Da próxima vez, use a rotação de logs, que avisa o programa.",
      },
      {
        question: "Apaguei o arquivo original. O link simbólico e o físico continuam funcionando?",
        answer:
          "O físico sim: ele é outro nome do mesmo inode, e o conteúdo existe enquanto houver um nome. O simbólico não: ele guarda só um caminho, que agora não leva a nada, e a leitura responde `No such file or directory`. Se alguém criar outro arquivo naquele caminho, o simbólico volta a funcionar, com o conteúdo novo.",
      },
      {
        question:
          "`cp projeto copia` respondeu que `-r` não foi especificado. E o que muda com `-a`?",
        answer:
          "`cp` não desce em pastas sem `-r`. Com `-r` ele copia a árvore, mas os arquivos novos nascem com você como dono, data de agora e permissões filtradas pela umask. Com `-a` ele também preserva permissões, datas, links simbólicos e, se você for root, o dono. Para cópia de segurança e migração, `-a` é o certo.",
      },
    ],
  }),

  defineTopic("lx-editor-de-texto", {
    summary:
      "Editar configuração direto no servidor: o suficiente de Vim para entrar, mudar, buscar, substituir e sair com segurança, e o nano para quando ele for o que há.",
    why: "Quase toda configuração de servidor é texto, e o acesso costuma ser só um terminal remoto. O `vi` está presente em praticamente todo Unix, inclusive em sistemas mínimos e em modo de recuperação, quando o seu editor preferido não existe. Não saber sair dele, ou salvar sem querer um arquivo estragado, transforma um ajuste de um minuto em um incidente.",
    subtopics: [
      {
        id: "lx-editor-de-texto--modos-do-vim",
        text: "Modos do Vim: ele abre em modo normal, onde tecla é comando; `i` entra em inserção, `v` em seleção, `:` na linha de comandos e `Esc` volta ao normal. Letras estranhas na tela ou comando que não responde: aperte `Esc` e confira o modo no rodapé",
      },
      {
        id: "lx-editor-de-texto--mover-se",
        text: "Andar sem mouse: `h j k l` ou setas, `w` e `b` por palavra, `0` e `$` nas pontas da linha, `gg` no começo, `G` no fim e `42G` na linha 42, útil quando o erro cita o número. `:set number` mostra a numeração",
      },
      {
        id: "lx-editor-de-texto--operador-mais-movimento",
        text: "Editar é combinar operador e movimento: `d` apaga, `c` troca, `y` copia, como em `dw`, `c$` e `y3j`. `dd` e `yy` valem para a linha, `p` cola, `x` apaga um caractere, `u` desfaz, `Ctrl+R` refaz e `.` repete a última mudança",
      },
      {
        id: "lx-editor-de-texto--buscar-e-substituir",
        text: "Buscar com `/porta` e seguir com `n` e `N`. Substituir com `:%s/antigo/novo/gc`: `%` é o arquivo todo, `g` são todas as ocorrências da linha e `c` confirma uma a uma. Sem o `%`, só a linha atual muda",
      },
      {
        id: "lx-editor-de-texto--salvar-sair-e-recuperar",
        text: "Sair do jeito certo: `:w` salva, `:q` sai, `:wq` ou `ZZ` fazem os dois e `:q!` descarta. Aviso de arquivo `.swp` indica outra sessão aberta ou queda no meio da edição: descubra qual dos dois antes de usar `vim -r` para recuperar",
      },
      {
        id: "lx-editor-de-texto--nano",
        text: "nano, o editor sem modos: o rodapé mostra os atalhos e `^` quer dizer Ctrl. `Ctrl+O` grava, `Ctrl+X` sai, `Ctrl+W` busca, `Ctrl+K` recorta a linha e `Ctrl+U` cola. `nano -l` numera as linhas e `nano -B` guarda a versão anterior",
      },
      {
        id: "lx-editor-de-texto--editor-padrao",
        text: "Quem abre o editor por você: `crontab -e`, `git commit` e `sudoedit` consultam `VISUAL` e `EDITOR`, que você define no `~/.bashrc`. Em `sudo visudo` essas variáveis costumam ser descartadas: no Debian e no Ubuntu vale então a escolha de `update-alternatives --config editor`",
      },
    ],
    tools: [
      "Vim (pacote `vim` no Debian, `vim-enhanced` na família Red Hat)",
      "`vimtutor`, a lição interativa que vem com o Vim completo",
      "GNU nano",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: edição básica de arquivos com o vi (objetivo 103.8)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/103/103.8/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Vim: os primeiros passos (capítulo 2 do manual do usuário)",
        url: "https://vimhelp.org/usr_02.txt.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Vim: referência rápida",
        url: "https://vimhelp.org/quickref.txt.html",
        free: true,
        lang: "en",
        note: "Para consultar, não para decorar.",
      },
      {
        kind: "documentacao",
        title: "Manual do GNU nano",
        url: "https://www.nano-editor.org/dist/latest/nano.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "The Missing Semester (MIT): editores",
        url: "https://missing.csail.mit.edu/2020/editors/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça exercícios curtos em vez de lista de atalhos: você só aprende editor editando. Descreva o que fez, tecla por tecla, e peça um caminho menor. Não cole arquivo de configuração com senha para a IA reescrever; faça você a mudança e use `diff` para conferir.",
      prompt:
        "Quero ganhar fluência em Vim para editar configuração em servidor, sem instalar plugin.\n\nO que já faço sem pensar: [entrar, sair, inserir, buscar]\nOnde travo: [mover, substituir, copiar linhas, recuperar arquivo]\nTempo por dia: [minutos]\n\nTarefa:\n1. Escreva um arquivo de configuração fictício de umas 25 linhas, com 6 erros para eu corrigir: valor errado, linha repetida, bloco fora de ordem, nome trocado em vários lugares, linha comentada que deveria valer e espaço sobrando.\n2. Diga o resultado final esperado, para eu conferir com `diff -u`.\n3. Eu mando a sequência de teclas que usei em cada correção. Mostre uma mais curta só quando ela servir para outros casos.\n4. Depois de três rodadas, liste os 5 comandos que mais vão me render e um exercício para cada.\n\nRegras: só recursos do Vim puro. Não me passe mais de 3 comandos novos por rodada.",
    },
    challenge:
      "Faça o `vimtutor` até a lição sobre substituição. Depois copie um arquivo de configuração grande do laboratório para a sua pasta e, só com o teclado, faça oito mudanças: ir a uma linha pelo número, trocar um valor, duplicar um bloco, mover linhas, comentar um trecho, substituir um nome no arquivo inteiro com confirmação, desfazer duas vezes e salvar com outro nome. Repita quatro delas no nano. Entregue o `diff -u` entre a cópia e o original e a sequência de teclas usada em cada mudança. Por fim, feche o terminal no meio de uma edição e mostre como recuperou o texto.",
    mastery: [
      "Abre, altera, salva e sai de um arquivo no Vim sem consultar nada.",
      "Troca um valor em todas as ocorrências com confirmação e prova com `diff`.",
      "Explica o aviso de arquivo `.swp` e decide entre recuperar e descartar.",
      "Define qual editor abre no `crontab -e` e no `visudo`.",
    ],
    selfCheck: [
      {
        question: "Você digita no Vim e o texto não aparece, mas linhas somem. O que houve?",
        answer:
          "Você está no modo normal, em que cada tecla é um comando: `dd` apaga linha, `x` apaga caractere. Aperte `Esc`, use `u` até desfazer o estrago e só então entre em inserção com `i`. Se perder a conta do que mudou, `:q!` sai sem gravar e o arquivo fica como estava.",
      },
      {
        question: "`:s/80/8080/` mudou só uma linha e só uma ocorrência. O que faltou?",
        answer:
          "Faltou o alcance e o `g`. Sem `%`, o comando age na linha do cursor; sem `g`, só na primeira ocorrência da linha. A versão completa é `:%s/80/8080/g`. Aqui vale incluir `c` para confirmar, porque `80` também aparece dentro de `8080` e de `1800`, e a troca cega estragaria esses valores.",
      },
      {
        question: "Editei `/etc/hosts` como usuário comum e o Vim não deixa salvar. O que fazer?",
        answer:
          "O arquivo é de root e abriu só para leitura. Saia com `:q!` e refaça com `sudoedit /etc/hosts`, que edita uma cópia com o seu usuário e grava no lugar certo ao sair. Se a mudança for grande, salve antes em outro lugar com `:w ~/hosts.novo` para não perder o trabalho.",
      },
    ],
  }),

  defineTopic("lx-usuarios-e-grupos", {
    summary:
      "Criar, agrupar, limitar e encerrar contas de pessoas e de serviços, lendo `/etc/passwd`, `/etc/shadow` e `/etc/group` como quem lê uma tabela.",
    why: "Conta é a porta de entrada e a base das permissões. Os problemas comuns são sempre os mesmos: a pessoa saiu da empresa e a chave dela ainda entra, alguém foi colocado num grupo e perdeu todos os outros, o serviço roda com poder que não precisa. Saber o que cada comando grava, e em qual arquivo, evita os três e deixa você responder quem é quem na máquina.",
    subtopics: [
      {
        id: "lx-usuarios-e-grupos--uid-e-gid",
        text: "O sistema enxerga números: UID para usuário e GID para grupo. `id ana` mostra os dela. Zero é root, a faixa baixa é de contas do sistema e as pessoas começam em geral em 1000, conforme `/etc/login.defs`. O arquivo guarda o número, e o nome é só a tradução",
      },
      {
        id: "lx-usuarios-e-grupos--passwd-e-group",
        text: "Ler `/etc/passwd`: nome, `x`, UID, GID, comentário, casa e shell, separados por dois-pontos. `/etc/group` lista os membros. `getent passwd ana` consulta o arquivo e também contas de rede, por isso é melhor que `grep` no arquivo",
      },
      {
        id: "lx-usuarios-e-grupos--shadow",
        text: "Senha fica em `/etc/shadow`, que usuário comum não lê: um hash com prefixo do algoritmo, como `$y$` (yescrypt) ou `$6$` (SHA-512), e as datas de validade. `!` ou `*` nesse campo significam que nenhuma senha serve",
      },
      {
        id: "lx-usuarios-e-grupos--criar-conta",
        text: 'Criar pessoa: `useradd -m -s /bin/bash -c "Ana Lima" ana` e depois `passwd ana`. A casa nasce como cópia de `/etc/skel`. Na família Red Hat a casa já é criada por padrão; no Debian o `useradd` puro não cria, e o usual é o `adduser`, que pergunta tudo',
      },
      {
        id: "lx-usuarios-e-grupos--grupos-e-usermod",
        text: "Grupo principal e suplementares: `groupadd projeto` e `usermod -aG projeto ana`. Sem o `-a`, a lista de `-G` substitui a anterior e a pessoa sai dos outros grupos, inclusive o de administração. Vale a partir do próximo login; `gpasswd -d ana projeto` remove",
      },
      {
        id: "lx-usuarios-e-grupos--validade-de-senha",
        text: "Validade com `chage`: `-l` lista, `-d 0` obriga a trocar no próximo login, `-M` define o prazo da senha e `-W` o aviso. `-E` é outra coisa: a data em que a conta inteira deixa de valer, boa para estagiário e terceirizado",
      },
      {
        id: "lx-usuarios-e-grupos--bloquear-e-remover",
        text: "Desligar alguém: `usermod -L` trava só a senha, e a chave SSH continua entrando. Para fechar a conta, expire com `usermod -L -e 1 ana`. Só depois de guardar os dados, `userdel -r`. `find / -xdev -nouser` acha os arquivos que ficaram sem dono",
      },
      {
        id: "lx-usuarios-e-grupos--conta-de-servico",
        text: "Conta de serviço: `useradd -r -s /usr/sbin/nologin app` cria um usuário de sistema sem login interativo e sem senha. Um por serviço: se dois programas dividem a conta, invadir um entrega os arquivos do outro",
      },
    ],
    tools: [
      "`useradd`, `usermod`, `userdel`, `groupadd` e `gpasswd`",
      "`passwd` e `chage`",
      "`id`, `groups` e `getent`",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: contas de usuário e grupo (objetivo 107.1)",
        url: "https://learning.lpi.org/pt/learning-materials/102-500/107/107.1/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Rocky Linux: gestão de usuários",
        url: "https://docs.rockylinux.org/books/admin_guide/06-users/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ubuntu Server: gestão de usuários",
        url: "https://ubuntu.com/server/docs/how-to/security/user-management/",
        free: true,
        lang: "en",
        note: "Mostra o caminho com `adduser` e a permissão das pastas pessoais.",
      },
      {
        kind: "documentacao",
        title: "shadow: o formato do arquivo de senhas",
        url: "https://man7.org/linux/man-pages/man5/shadow.5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "chage: validade de senha e de conta",
        url: "https://man7.org/linux/man-pages/man1/chage.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o roteiro de entrada e saída de pessoas, que é onde se esquece algo. Diga a distribuição, porque os padrões de `useradd` mudam. Nunca cole linhas de `/etc/shadow`: o hash pode ser atacado fora da máquina. Confira cada opção no `man` local antes de rodar com `sudo`.",
      prompt:
        "Revise o meu procedimento de contas em um servidor Linux de laboratório.\n\nDistribuição: [Debian, Ubuntu, Rocky]\nPessoas e papéis: [nome fictício, papel, até quando fica]\nGrupos planejados: [nome e para que serve]\nMeus comandos:\n```text\n[cole a sequência que pretendo rodar]\n```\n\nTarefa:\n1. Diga o que cada comando grava e em qual arquivo.\n2. Aponte erro ou esquecimento: casa que não será criada, shell errado, grupo que seria substituído, conta que não expira.\n3. Escreva o procedimento inverso, para quando a pessoa sair: bloquear, guardar dados, remover, procurar arquivos órfãos.\n4. Dê um comando de leitura para eu provar cada etapa.\n\nRegras: diga quando a resposta muda entre Debian e Red Hat. Não proponha senha na linha de comando. Se eu usar `-G` sem `-a`, pare e me avise antes de qualquer outra coisa.",
    },
    challenge:
      "Simule uma equipe pequena no laboratório. Crie os grupos `projeto` e `leitura`, três pessoas e uma conta de serviço sem login. Uma das pessoas é temporária: a conta deve vencer em 30 dias e a senha deve ser trocada no primeiro acesso. Repita na outra distribuição e anote o que saiu diferente. Depois demita alguém: feche a conta, guarde a pasta pessoal, remova o usuário e procure arquivos órfãos. Entregue a tabela com UID, grupos e validade, montada a partir de `id`, `getent` e `chage -l`, e a lista de diferenças entre as duas máquinas.",
    mastery: [
      "Lê uma linha de `/etc/passwd` e diz o que cada campo permite ou impede.",
      "Adiciona alguém a um grupo sem tirar dos outros e prova com `id`.",
      "Fecha uma conta de modo que nem senha nem chave SSH funcionem.",
      "Cria uma conta de serviço e explica por que ela não tem senha nem shell.",
    ],
    selfCheck: [
      {
        question: "Você rodou `usermod -G docker ana` e ela perdeu o `sudo`. O que aconteceu?",
        answer:
          "Sem `-a`, a opção `-G` define a lista completa de grupos suplementares. Ana ficou só em `docker` e saiu do grupo de administração (`sudo` no Debian, `wheel` na família Red Hat). Corrija com `usermod -aG sudo ana` usando outra conta com privilégio. Lembre também que estar no grupo `docker` equivale, na prática, a ter poder de root.",
      },
      {
        question:
          "Coloquei a pessoa no grupo, `getent group projeto` mostra o nome dela, mas o acesso ainda falha. Por quê?",
        answer:
          "A lista de grupos de um processo é definida no login e herdada pelos programas que ele abre. A sessão antiga continua com a lista antiga, o que `id`, sem argumento, confirma. Saia e entre de novo. `newgrp projeto` abre um shell com o grupo já ativo, útil para um teste rápido.",
      },
      {
        question: "Qual a diferença entre senha vencida e conta vencida?",
        answer:
          "Senha vencida (`chage -M`) obriga a pessoa a trocar a senha no próximo login, e ela segue usando a máquina. Conta vencida (`chage -E`) impede a entrada a partir da data, seja com senha ou com chave. Para um contrato com prazo, o certo é vencer a conta, não a senha.",
      },
    ],
  }),

  defineTopic("lx-permissoes", {
    summary:
      "Ler, calcular e corrigir permissões de arquivos e pastas, com dono e grupo certos, liberando só o que falta em vez de abrir tudo.",
    why: "`Permission denied` é a mensagem que mais aparece no começo e a que mais leva a decisões ruins. `chmod 777` faz o erro sumir e deixa qualquer conta da máquina, inclusive a de um serviço invadido, alterar o arquivo. Alguns programas até recusam permissão aberta demais, como o SSH com a chave privada. Quem sabe quem está pedindo, por qual caminho e qual bit falta resolve com uma mudança pequena.",
    subtopics: [
      {
        id: "lx-permissoes--ler-as-dez-letras",
        text: "Ler `-rw-r-----`: o tipo e três trios, para dono, grupo e outros. O kernel usa só o primeiro trio que se aplica a você: se é o dono e o trio do dono nega, não adianta o grupo permitir. `stat -c '%a %U:%G %n'` mostra o mesmo em número",
      },
      {
        id: "lx-permissoes--rwx-em-pasta",
        text: "Em pasta as letras mudam de sentido: `r` lista os nomes, `x` deixa atravessar e `w` deixa criar, renomear e apagar o que está dentro. Por isso se apaga um arquivo só de leitura quando a pasta permite, e por isso `r` sem `x` mostra nomes que não abrem",
      },
      {
        id: "lx-permissoes--octal-e-simbolico",
        text: "Octal e simbólico: 4 lê, 2 escreve, 1 executa, somados por trio. `640` serve para configuração com segredo, `750` para pasta de equipe e `600` para chave privada. `chmod g+r` e `chmod o-rwx` mudam um pedaço sem mexer no resto",
      },
      {
        id: "lx-permissoes--dono-e-grupo",
        text: "`chown ana:projeto arquivo` muda dono e grupo; só root troca o dono, e um usuário pode passar um arquivo seu para outro grupo de que participa. Padrão útil para serviço: dono root, grupo do serviço e modo `640`, assim ele lê a configuração e não a altera",
      },
      {
        id: "lx-permissoes--recursivo-sem-estrago",
        text: "Mudar a árvore sem estragar: `chmod -R 755` deixa todo arquivo executável e `-R 644` tranca as pastas. Use `chmod -R u=rwX,g=rX,o= pasta`: o `X` maiúsculo só vale para pasta e para o que já era executável. Ou separe com `find -type d` e `find -type f`",
      },
      {
        id: "lx-permissoes--umask",
        text: "umask tira permissões do que nasce: arquivo parte de `666` e pasta de `777`. Com `022` saem `644` e `755`; com `027`, `640` e `750`; com `077`, `600` e `700`. O padrão muda entre distribuições: verifique com `umask` e ajuste no perfil ou no serviço",
      },
      {
        id: "lx-permissoes--investigar-o-acesso-negado",
        text: "Investigar `Permission denied`: quem pede (`id`), por qual caminho (`namei -l /srv/app/config.ini` mostra cada pasta) e que ação falha. Faltar `x` numa pasta de cima é causa comum. Se o modo está certo, olhe ACL, opção de montagem e SELinux",
      },
    ],
    tools: [
      "`ls -l`, `stat` e `namei -l`",
      "`chmod`, `chown` e `chgrp`",
      "`umask` e `id`",
      "`find` com `-type` e `-perm`",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: permissões e propriedade de arquivos (objetivo 104.5)",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/104/104.5/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "chmod: modos simbólico e numérico",
        url: "https://man7.org/linux/man-pages/man1/chmod.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "path_resolution: como o kernel percorre um caminho",
        url: "https://man7.org/linux/man-pages/man7/path_resolution.7.html",
        free: true,
        lang: "en",
        note: "A seção sobre permissões explica a ordem dono, grupo, outros.",
      },
      {
        kind: "documentacao",
        title: "umask: a máscara de criação",
        url: "https://man7.org/linux/man-pages/man2/umask.2.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA os fatos, não a queixa: usuário do processo, saída do `namei -l` e a ação que falhou. Assim ela aponta o ponto do caminho em vez de sugerir abrir tudo. Peça a menor mudança que resolve e o que passaria a ser permitido além do necessário. Se vier `777`, rejeite e peça o motivo do bloqueio.",
      prompt:
        "Preciso corrigir um acesso negado no Linux liberando só o necessário.\n\nQuem acessa: [saída de `id` do usuário ou do serviço]\nAção que falha: [ler, gravar, executar, entrar na pasta, apagar]\nMensagem exata: [cole]\nCaminho completo, saída de `namei -l`:\n```text\n[cole aqui]\n```\nQuem mais usa esse arquivo e para quê: [ ]\n\nTarefa:\n1. Diga em que ponto do caminho o acesso para e qual trio de permissão foi usado, dono, grupo ou outros.\n2. Proponha a menor correção possível, em até 2 comandos, com o comando que desfaz.\n3. Liste quem ganha acesso novo com ela, incluindo quem não precisava.\n4. Se as permissões estiverem certas, diga o que verificar a seguir (ACL, montagem, SELinux) e com qual comando de leitura.\n\nRegras: proibido `777`, `666` e `chmod -R` sem justificar. Se faltar dado, pergunte.",
    },
    challenge:
      "Monte `/srv/projeto` no laboratório com três papéis: quem edita, quem só lê e quem não entra. Use os grupos criados no tópico anterior e escreva antes a tabela do que cada um deve conseguir. Aplique dono, grupo e modo, e teste as nove combinações de pessoa e ação com `sudo -u`. Depois peça a alguém, ou a um script seu, que estrague quatro permissões no caminho sem contar quais, e encontre cada uma com `namei -l` e `stat`. Entregue a tabela esperada, a obtida e, para cada defeito, a causa e o comando mínimo que corrigiu.",
    mastery: [
      "Converte entre letras e números sem tabela e diz o que cada trio permite.",
      "Explica por que alguém apaga um arquivo que não consegue editar.",
      "Encontra a pasta do caminho que bloqueia o acesso e corrige só ela.",
      "Calcula com que modo um arquivo nasce sob uma umask dada.",
    ],
    selfCheck: [
      {
        question: "O arquivo está em `644`, mas o serviço recebe `Permission denied`. Onde olhar?",
        answer:
          "No caminho. Para abrir um arquivo é preciso ter `x` em todas as pastas acima dele. `namei -l` com o caminho completo mostra a que falta, que costuma ser uma pasta pessoal em `700` ou `750`. Mude o arquivo de lugar ou libere só aquela pasta. Se tudo estiver certo, verifique ACL e SELinux.",
      },
      {
        question: "Você é o dono de um arquivo com modo `044`. Consegue ler?",
        answer:
          "Não. O kernel compara primeiro com o dono; como você é o dono, vale só o primeiro trio, que está zerado. O grupo e os outros conseguem ler e você não. Como dono, porém, você pode mudar o modo com `chmod u+r`. Root lê de qualquer forma.",
      },
      {
        question: "Por que `chmod -R 777` numa aplicação web é um problema sério?",
        answer:
          "Porque qualquer conta da máquina passa a poder alterar o código e a configuração. Se um serviço menor for invadido, o invasor troca um arquivo do site e ele será executado. Além disso, some a informação de quem deveria ter acesso. O caminho é grupo próprio, `750` em pasta, `640` em arquivo e escrita só onde a aplicação grava.",
      },
    ],
  }),

  defineTopic("lx-permissoes-especiais-e-acl", {
    summary:
      "O que faz quando dono, grupo e outros não bastam: SUID, SGID e sticky bit, listas de acesso por pessoa e atributos que barram até o root distraído.",
    why: "Uma pasta de equipe quebra na primeira semana: cada arquivo novo nasce com o grupo de quem criou e ninguém mais edita. O SGID e a ACL padrão resolvem isso de vez. Do outro lado, um programa com SUID mal escolhido entrega a máquina, e esse é um dos primeiros lugares que um invasor olha. Você precisa saber usar os três bits e saber achar os que não deveriam existir.",
    subtopics: [
      {
        id: "lx-permissoes-especiais-e-acl--suid",
        text: "SUID: o programa roda com o poder do dono, não de quem chamou. É assim que `/usr/bin/passwd`, de root, altera `/etc/shadow`. Aparece como `s` no lugar do `x`; `S` maiúsculo indica bit ligado sem execução. O Linux ignora SUID em script",
      },
      {
        id: "lx-permissoes-especiais-e-acl--sgid-em-pasta",
        text: "SGID em pasta: tudo o que nasce ali herda o grupo da pasta. `chmod 2775 /srv/projeto` com umask `002` faz a pasta de equipe funcionar. No GNU, `chmod 0755` numa pasta não tira esse bit: use `chmod g-s`",
      },
      {
        id: "lx-permissoes-especiais-e-acl--sticky-bit",
        text: "Sticky bit: em pasta aberta à escrita, só o dono do arquivo, o dono da pasta ou root apaga e renomeia. É o `t` no fim de `drwxrwxrwt`, em `/tmp`. `chmod 1777` para área pública, `3770` para juntar com SGID numa pasta de equipe em que um não apaga o do outro. No Debian e no Ubuntu, `fs.protected_regular` também barra `>` e `>>` no arquivo do colega nessa pasta",
      },
      {
        id: "lx-permissoes-especiais-e-acl--procurar-suid",
        text: "Inventário de privilégio: `find / -xdev -type f -perm /6000 -ls` lista os programas com SUID ou SGID. Guardar a lista de uma instalação limpa e comparar depois; o que surgir pede dono: `dpkg -S` no Debian ou `rpm -qf` na família Red Hat",
      },
      {
        id: "lx-permissoes-especiais-e-acl--acl-por-pessoa",
        text: "ACL para a exceção: `setfacl -m u:bia:rw notas.txt` dá acesso a uma pessoa sem criar grupo. `getfacl` mostra tudo, o `+` no fim do `ls -l` avisa que existe, `-x u:bia` tira uma entrada e `-b` remove todas",
      },
      {
        id: "lx-permissoes-especiais-e-acl--acl-padrao-e-mascara",
        text: "ACL padrão e máscara: `setfacl -d -m g:projeto:rwX pasta` vale para o que for criado depois, não para o que já existe. A máscara é o teto de grupos e pessoas nomeadas; um `chmod g-w` a reduz, e o `getfacl` mostra `#effective` com o que sobrou",
      },
      {
        id: "lx-permissoes-especiais-e-acl--atributos",
        text: "Atributos: `chattr +i arquivo` impede alterar, renomear e apagar, até para root; `+a` só aceita acréscimo no fim. `lsattr` mostra. Sinal típico: `Operation not permitted` como root com permissões normais. Depende do sistema de arquivos",
      },
    ],
    tools: [
      "`chmod` com quatro dígitos",
      "`getfacl` e `setfacl` (pacote `acl`)",
      "`chattr` e `lsattr`",
      "`find -perm`",
    ],
    resources: [
      {
        kind: "curso",
        title: "LPI: tarefas administrativas de segurança (objetivo 110.1)",
        url: "https://learning.lpi.org/pt/learning-materials/102-500/110/110.1/",
        free: true,
        lang: "pt-BR",
        note: "Inclui a busca de arquivos com SUID e SGID.",
      },
      {
        kind: "documentacao",
        title: "acl: como a lista de acesso é avaliada",
        url: "https://man7.org/linux/man-pages/man5/acl.5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "setfacl: opções e formato das entradas",
        url: "https://man7.org/linux/man-pages/man1/setfacl.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "chattr: atributos de arquivo",
        url: "https://man7.org/linux/man-pages/man1/chattr.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ArchWiki: listas de controle de acesso",
        url: "https://wiki.archlinux.org/title/Access_Control_Lists",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva à IA quem precisa de quê e peça a solução mais simples que atende, nesta ordem: grupo comum, SGID, ACL. Ela costuma pular direto para ACL. Ao avaliar uma lista de SUID, use a resposta só como pista e confirme o pacote dono na sua máquina: nome conhecido não prova arquivo legítimo.",
      prompt:
        "Preciso desenhar o acesso a uma pasta compartilhada no Linux e quero a solução mais simples que funcione.\n\nPessoas e papéis: [quem cria, quem edita, quem só lê, quem não entra]\nRegras: [um pode apagar o arquivo do outro? arquivos novos devem ser editáveis por todos?]\nSituação atual, saída de `getfacl pasta` e de `ls -ld pasta`:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Resolva primeiro só com dono, grupo, SGID e umask. Diga qual regra não dá para atender assim.\n2. Só se faltar algo, acrescente ACL, explicando cada entrada e a máscara resultante.\n3. Mostre como fica um arquivo novo criado por cada pessoa: dono, grupo e permissão efetiva.\n4. Liste 5 testes com `sudo -u`, com o resultado esperado de cada um.\n\nRegras: não use SUID como solução. Diga o que acontece com os arquivos que já existem e como desfazer tudo.",
    },
    challenge:
      "Evolua a pasta `/srv/projeto`. Primeiro só com SGID e umask, faça os arquivos novos nascerem do grupo certo e editáveis pela equipe. Depois atenda a uma exceção com ACL: uma pessoa de fora lê uma subpasta e nada mais, inclusive o que for criado amanhã. Reproduza a armadilha da máscara com `chmod g-w`, mostre o `#effective` e conserte. Por fim, faça o inventário de SUID e SGID de uma instalação limpa, salve em arquivo e escreva para três itens da lista por que precisam do bit. Entregue os comandos, o `getfacl -R` final e os testes com `sudo -u`.",
    mastery: [
      "Reconhece SUID, SGID e sticky em uma listagem e diz o efeito de cada um.",
      "Monta uma pasta de equipe em que todo arquivo novo é editável pelo grupo.",
      "Explica por que uma entrada de ACL não vale o que promete quando a máscara é menor.",
      "Compara dois inventários de SUID e investiga o item que apareceu.",
    ],
    selfCheck: [
      {
        question: "Dei `rwx` a Bia com `setfacl`, mas ela só consegue ler. O que olhar?",
        answer:
          "Olhe a máscara no `getfacl`. Se aparecer `#effective:r--` ao lado da entrada dela, a máscara limita o que foi dado. Isso costuma acontecer depois de um `chmod` no trio do grupo, que em arquivo com ACL altera a máscara. Reaplique a entrada com `setfacl -m`, que recalcula, ou ajuste com `m::rwx`.",
      },
      {
        question: "Coloquei ACL padrão numa pasta e os arquivos antigos não mudaram. É defeito?",
        answer:
          "Não. A ACL padrão é um molde usado só na criação de novos arquivos e pastas dentro dela. Para os que já existem, aplique a entrada normal na árvore, com `setfacl -R -m`, e mantenha a padrão para o futuro. Use `X` maiúsculo na entrada recursiva para não tornar executável o que não é.",
      },
      {
        question: "Por que não dar SUID a um script para um colega reiniciar um serviço?",
        answer:
          "Primeiro porque não funciona: o Linux ignora SUID em script. Segundo porque, num programa compilado, qualquer falha dele passaria a dar poder de root a todos que podem executá-lo. A ferramenta certa é uma regra de `sudo` limitada àquele comando e àquela pessoa, que ainda deixa registro.",
      },
    ],
  }),

  defineTopic("lx-root-e-sudo", {
    summary:
      "Usar poder de administrador só quando precisa: `su`, `sudo`, regras pequenas em `/etc/sudoers.d` e o registro de quem fez o quê.",
    why: "Root não recebe `Permission denied`, então um erro de digitação passa direto. E quando cinco pessoas dividem a senha de root, ninguém sabe quem reiniciou o banco. O `sudo` dá poder por comando, por pessoa e com registro. Só que regra descuidada é pior que senha dividida: liberar um editor ou um curinga parece pouco e entrega a máquina inteira. Escrever a regra certa é a parte que separa quem administra de quem só tem acesso.",
    subtopics: [
      {
        id: "lx-root-e-sudo--root-e-menor-privilegio",
        text: "Root é o UID 0, e as permissões comuns não o barram. Menor privilégio: trabalhar com conta comum e subir só no comando que exige. No Ubuntu, a conta root vem sem senha válida e o caminho é o `sudo`",
      },
      {
        id: "lx-root-e-sudo--su-e-sudo",
        text: "`su -` troca de usuário pedindo a senha do destino e abre um ambiente limpo; sem o traço, sobram variáveis do anterior. `sudo` pede a sua senha e roda um comando; `sudo -u postgres` usa outra conta, `sudo -i` abre um shell de root e `sudo -l` lista o que você pode",
      },
      {
        id: "lx-root-e-sudo--quem-pode-usar",
        text: "Quem entra no `sudo`: o grupo `sudo` no Debian e no Ubuntu, o grupo `wheel` na família Red Hat. Antes de tirar alguém do grupo ou mexer nas regras, deixe outra sessão com root aberta: é ela que salva se você se trancar do lado de fora",
      },
      {
        id: "lx-root-e-sudo--redirecionamento-e-path",
        text: "Duas surpresas: em `sudo echo x > /etc/arquivo` quem abre o arquivo é o seu shell, sem privilégio, e falha; use `echo x | sudo tee -a /etc/arquivo`. E o `sudo` costuma trocar o `PATH` pelo de `secure_path`, por isso um programa seu pode não ser achado",
      },
      {
        id: "lx-root-e-sudo--visudo-e-sudoers-d",
        text: "`visudo` valida antes de gravar; editar `/etc/sudoers` direto pode deixar todos sem `sudo` por um erro de sintaxe. Prefira arquivo próprio: `visudo -f /etc/sudoers.d/equipe-web`. Nome com ponto ou terminado em `~` é ignorado. `visudo -c` confere o conjunto",
      },
      {
        id: "lx-root-e-sudo--ler-e-escrever-regra",
        text: "Ler `bia web01=(root) /usr/bin/systemctl restart nginx`: quem, em qual máquina, como quem e o quê, com caminho completo e argumentos. Quando várias regras casam, vale a última. `NOPASSWD:` serve para automação com comando fechado, não para conforto",
      },
      {
        id: "lx-root-e-sudo--regra-que-vira-root",
        text: "Regra que parece pequena e não é: editor e paginador abrem shell, `find` executa comandos, `*` no `sudo` original casa com vários argumentos e script gravável pelo usuário é root de graça. Negar com `!` depois de liberar tudo não funciona. Para editar um arquivo, libere `sudoedit` com o caminho exato",
      },
      {
        id: "lx-root-e-sudo--registro-de-uso",
        text: "Registro: cada uso anota pessoa, terminal, pasta e comando. Ver com `journalctl -t sudo`, em `/var/log/auth.log` no Debian com rsyslog ou em `/var/log/secure` na família Red Hat. Depois de `sudo -i`, o registro não mostra o que foi feito dentro do shell",
      },
    ],
    tools: [
      "`sudo`, `sudoedit`, `su` e `visudo`",
      "Arquivos em `/etc/sudoers.d`",
      "`journalctl` para o registro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "sudoers: formato das regras",
        url: "https://man7.org/linux/man-pages/man5/sudoers.5.html",
        free: true,
        lang: "en",
        note: "Leia os exemplos e a seção sobre impedir escapes para o shell.",
      },
      {
        kind: "documentacao",
        title: "visudo: edição com validação",
        url: "https://man7.org/linux/man-pages/man8/visudo.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ubuntu Server: root, sudo e usuários",
        url: "https://ubuntu.com/server/docs/how-to/security/user-management/",
        free: true,
        lang: "en",
        note: "Trata também do sudo-rs, a reescrita usada por padrão nas versões recentes do Ubuntu.",
      },
      {
        kind: "documentacao",
        title: "Fedora: dar acesso ao sudo pelo grupo wheel",
        url: "https://docs.fedoraproject.org/en-US/quick-docs/adding_user_to_sudoers_file/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "LPI: tarefas administrativas de segurança (objetivo 110.1)",
        url: "https://learning.lpi.org/pt/learning-materials/102-500/110/110.1/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que ataque a sua regra: dado o que ela libera, como alguém chegaria a um shell de root? É um bom uso, porque ela conhece os escapes comuns. Não peça que escreva o arquivo final sem você ler cada campo, e teste na máquina do laboratório com `visudo -c` e `sudo -l` antes de levar para fora.",
      prompt:
        "Revise uma regra de sudo do meu laboratório procurando excesso de poder. O objetivo é defender: quero corrigir a regra.\n\nDistribuição e saída de `sudo --version`: [ ]\nO que a pessoa precisa fazer, e nada além disso: [ ]\nRegra atual:\n```text\n[cole a linha]\n```\nDono e permissão de cada programa ou script citado: [saída de ls -l]\n\nTarefa:\n1. Traduza a regra campo por campo: quem, onde, como quem, o quê.\n2. Diga se ela permite mais do que o objetivo e explique o motivo em termos gerais (editor, paginador, curinga, script gravável, variável de ambiente).\n3. Proponha a versão mínima, com caminho completo e argumentos fechados, ou `sudoedit` se for edição de arquivo.\n4. Escreva 3 testes que devem passar e 3 que devem ser negados.\n5. Diga como validar sem me trancar fora e como desfazer.\n\nRegras: nada de `NOPASSWD: ALL` nem de lista de proibições com `!`. Se algo depender da versão ou de ser sudo-rs, avise.",
    },
    challenge:
      "Atenda a um pedido real: Bia precisa reiniciar o serviço web, ver o status dele (descubra se isso exige mesmo `sudo`) e editar um único arquivo de configuração, e nada além disso. Escreva a regra em `/etc/sudoers.d` com `visudo -f`, mantendo uma sessão de root aberta. Teste com a conta dela três ações permitidas e cinco que devem falhar, incluindo reiniciar outro serviço e abrir um shell. Depois escreva de propósito uma regra ruim no laboratório, explique por que ela entrega root e corrija. Entregue os dois arquivos, a saída de `sudo -l -U bia`, os oito testes e as linhas de registro correspondentes.",
    mastery: [
      "Lê uma linha de sudoers e diz exatamente o que ela permite.",
      "Escreve uma regra para um único comando e prova que os vizinhos falham.",
      "Aponta por que liberar um editor ou um curinga equivale a liberar root.",
      "Acha no registro quem executou um comando como root e quando.",
    ],
    selfCheck: [
      {
        question: "Por que `sudo echo 'x' >> /etc/hosts` falha mesmo com `sudo`?",
        answer:
          "Porque o redirecionamento é feito pelo seu shell antes de o `sudo` começar, e ele não tem permissão no arquivo. O privilégio valeria só para o `echo`. Use `echo 'x' | sudo tee -a /etc/hosts`, em que quem abre o arquivo é o `tee`, já como root, ou edite com `sudoedit`.",
      },
      {
        question:
          "Liberei `/usr/bin/vim /etc/nginx/nginx.conf` para uma pessoa. O que ela consegue fazer?",
        answer:
          "Praticamente tudo. O Vim roda como root e permite abrir outros arquivos e executar comandos do shell de dentro dele, então a regra equivale a um shell de root. Troque por `sudoedit /etc/nginx/nginx.conf`: o editor roda com o usuário dela sobre uma cópia, e só a gravação final usa o privilégio.",
      },
      {
        question: "Criei `/etc/sudoers.d/web.conf` com a regra certa e ela não funciona. Por quê?",
        answer:
          "O `sudo` pula nessa pasta os arquivos cujo nome tem ponto ou termina em `~`, para não ler cópias de segurança e restos de editor. Renomeie para `web` ou `equipe-web`. Confira com `visudo -c`, que lista os arquivos analisados, e com `sudo -l -U pessoa`, que mostra o que passou a valer.",
      },
    ],
  }),
];
