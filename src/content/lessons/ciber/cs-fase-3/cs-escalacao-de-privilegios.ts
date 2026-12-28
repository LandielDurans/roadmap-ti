import type { Lesson, ShellFile, ShellSetup } from "@/domain/lesson";

const REGRA_ANA: ShellFile = { content: "ana ALL=(ALL:ALL) NOPASSWD: ALL\n", mode: "440" };

const SUID_LIMPA = `/usr/bin/chfn
/usr/bin/chsh
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo
/usr/bin/umount
/usr/lib/dbus-1.0/dbus-daemon-launch-helper
/usr/lib/openssh/ssh-keysign
`;

const SEGREDO: ShellSetup = {
  users: [{ name: "bia" }],
  files: {
    "/usr/local/sbin/banco": {
      content:
        '#!/bin/bash\n# Banco de mentira: le a senha e aceita so a nova\nread -r senha\nif [ "$senha" != "$(cat /var/lib/banco/senha)" ]; then\n  echo "banco: senha recusada"\n  exit 1\nfi\necho "copia feita" >> /var/log/copia.log\n',
      mode: "755",
    },
    "/var/lib/banco/senha": { content: "palavra-nova\n", mode: "600" },
    "/root/senha-nova": { content: "palavra-nova\n", mode: "600" },
    "/opt/copia/copia.sh": {
      content:
        '#!/bin/bash\n# Copia do banco, todo dia, como root\nSENHA=palavra-antiga\necho "$SENHA" | /usr/local/sbin/banco\n',
      mode: "755",
    },
    "/etc/loja/loja.conf.bak": "usuario = loja\nsenha = palavra-antiga\n",
    "/etc/loja/loja.conf": "usuario = loja\nsenha_em = /etc/loja/senha\n",
    "/home/bia/.bash_history": {
      content: "cd /opt/copia\nbanco-cli --senha palavra-antiga\nexit\n",
      owner: "bia",
      group: "bia",
      mode: "600",
    },
  },
};

const HERDADA: ShellSetup = {
  users: [{ name: "bia", groups: ["disk"] }],
  services: [{ name: "nginx", active: true, enabled: true }],
  dirs: [{ path: "/srv/relatorio", owner: "bia", group: "bia", mode: "755" }],
  files: {
    "/etc/sudoers.d/ana": REGRA_ANA,
    "/etc/sudoers.d/bia": {
      content: "bia ALL=(root) NOPASSWD: /usr/bin/systemctl\n",
      mode: "440",
    },
    "/usr/local/bin/ver-log": { content: "@tamanho:16K\nELF", mode: "4755" },
    "/opt/relatorio/gera.sh": {
      content:
        '#!/bin/bash\n# Relatorio da noite. Le o destino da configuracao\n. /srv/relatorio/config.env\necho "relatorio de $(hostname)" > "$DESTINO"\n',
      mode: "755",
    },
    "/srv/relatorio/config.env": {
      content: "DESTINO=/var/log/relatorio.txt\n",
      owner: "bia",
      group: "bia",
      mode: "664",
    },
    "/etc/systemd/system/relatorio.service":
      "[Unit]\nDescription=Relatorio da noite\n\n[Service]\nType=oneshot\nExecStart=/opt/relatorio/gera.sh\n",
    "/home/ana/limpa.txt": { content: SUID_LIMPA, owner: "ana", group: "ana" },
  },
};

export const lesson: Lesson = {
  topicId: "cs-escalacao-de-privilegios",
  opening:
    "A conta é de estágio: lê a própria pasta e mais nada. Onze minutos depois, ela manda no servidor inteiro. Você procura a falha sofisticada e não acha. Acha um roteiro de cópia que qualquer um pode ler, com a senha do banco escrita na terceira linha, e descobre que o administrador usa a mesma senha. Por onde você começaria a procurar isso antes que outra pessoa procurasse?",
  goal: "No fim você diz o que cada conta consegue alterar que roda com mais poder que ela, acha esses caminhos com método no Linux, reconhece os do Windows, fecha cada um sem quebrar a função e escreve o alerta que denunciaria o abuso.",
  chapters: [
    {
      id: "para-cima-e-para-o-lado",
      title: "Para cima e para o lado",
      covers: ["cs-escalacao-de-privilegios--vertical-e-horizontal"],
      blocks: [
        {
          k: "texto",
          text: "Quem entra num sistema raramente entra como administrador. Entra com a conta do estagiário, ou com a conta de um serviço web. O tamanho do estrago depende do caminho entre essa conta e as outras. Subir para uma conta com mais poder é a escalação vertical. Passar para a conta de um colega, com o mesmo poder e outros dados, é a horizontal.",
        },
        {
          k: "texto",
          text: "Quatro perguntas resolvem quase tudo: quem sou, a que grupos pertenço, o que roda com mais poder que eu, e o que disso eu consigo alterar. A quarta é a que rende. Um programa do root é seguro enquanto só o root mexe em tudo o que ele lê, executa e atravessa.",
        },
        {
          k: "texto",
          text: "Nesta aula você faz o papel de quem cuida da máquina. As perguntas são as mesmas de quem ataca, e o trabalho é fechar. Use só máquina sua, de treino, ou com autorização por escrito.",
        },
        {
          k: "texto",
          text: "Desenhe o caminho no papel, com uma seta por conta: do site para o usuário do serviço, dele para a pasta de cópias, dali para o administrador. Corte a seta mais barata de cortar. Você não precisa fechar todos os caminhos no mesmo dia, mas precisa saber quais continuam abertos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-poder-foi-ganho",
            title: "Que poder foi ganho?",
            level: "aquecimento",
            prompt: "Cinco situações numa clínica. Ligue cada uma ao que a pessoa ganhou.",
            pairs: [
              {
                left: "A recepção abre a agenda de outra recepcionista trocando um número no endereço",
                right: "Horizontal: mesmos poderes, dados de colega",
              },
              {
                left: "A conta do site edita um arquivo que o root executa à noite",
                right: "Vertical: vai mandar na máquina toda",
              },
              {
                left: "O estagiário acha no histórico de Caio a senha de Caio, que é administrador",
                right: "Primeiro para o lado, e por ali para cima",
              },
              {
                left: "A enfermeira lê o prontuário de quem ela atende",
                right: "Nada: é o acesso previsto para a função",
              },
              {
                left: "Um serviço invadido lê só a própria pasta, e nada mais",
                right: "Nada ainda: o isolamento segurou",
              },
            ],
            hints: [
              "Compare o poder antes e depois. Cresceu, mudou de dono ou ficou igual?",
              "Dois itens não são escalação. Um é o uso normal, e o outro é uma defesa que funcionou.",
            ],
            explain:
              'A terceira situação é a mais comum em rede de empresa: ninguém sobe direto. Passa de conta em conta até achar uma que manda. Por isso a senha de um usuário sem poder também merece cuidado, e a horizontal nunca é "só" horizontal.',
          },
        },
      ],
    },
    {
      id: "o-que-o-root-toca",
      title: "Tudo o que o root toca",
      covers: ["cs-escalacao-de-privilegios--causas-no-linux"],
      blocks: [
        {
          k: "texto",
          text: "No Linux, os caminhos cabem numa lista curta, e quase todos são configuração. O que muda de máquina para máquina é onde alguém teve pressa.",
        },
        {
          k: "tabela",
          caption: "Os caminhos comuns e a pergunta que os revela",
          head: ["O que existe", "Quando vira caminho"],
          rows: [
            [
              "Programa SUID, que roda com o poder do dono",
              "Se não veio da distribuição, ou se lê e executa o que o usuário mandar",
            ],
            [
              "Regra de `sudo`",
              "Se libera um programa inteiro quando a pessoa precisava de uma ação",
            ],
            [
              "Tarefa ou serviço do root",
              "Se o arquivo, a pasta ou a configuração que ele lê aceita escrita de outra conta",
            ],
            [
              "Capability, um pedaço do poder do root",
              "Se está num interpretador ou numa ferramenta de cópia",
            ],
            ["Grupo", "Se é `docker`, `disk` ou outro que chega ao root por outra porta"],
          ],
        },
        {
          k: "texto",
          text: "Os grupos surpreendem. A documentação do Docker avisa que o grupo `docker` dá poder equivalente ao do root, porque quem fala com o serviço pode pedir um contêiner com a pasta raiz do hospedeiro dentro. A documentação do Debian descreve o grupo `disk` como quase equivalente ao root: ele lê e escreve direto no disco, sem passar por permissão de arquivo.",
        },
        {
          k: "texto",
          text: "A linha da tarefa é a que mais engana. O roteiro pode ser do root e só leitura, e mesmo assim carregar uma configuração que outra pessoa edita. Se ele carrega com o ponto, como em `. config.env`, tudo o que estiver escrito ali é executado. E quem é dono da pasta pode trocar o arquivo, mesmo sem poder editar o que está dentro. Siga a cadeia até o fim.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-foge-do-normal",
            title: "O que foge do normal?",
            level: "pratica",
            prompt:
              "Você levantou seis itens num servidor Ubuntu em que o Docker está instalado. Marque os que dão poder de root a quem não devia ter.",
            options: [
              {
                text: "`/usr/bin/passwd` com SUID do root",
                correct: false,
                feedback:
                  "É assim em toda instalação. Ele precisa escrever em `/etc/shadow`, e só troca a senha de quem pediu.",
              },
              {
                text: "`/usr/bin/python3` com a capability `cap_setuid`",
                correct: true,
                feedback:
                  "Permite trocar de usuário, inclusive para o root, num programa que executa qualquer código que você escrever.",
              },
              {
                text: "`/usr/bin/ping` com a capability `cap_net_raw`",
                correct: false,
                feedback:
                  "É o padrão do Ubuntu, e é um bom exemplo de poder em pedaço: ele monta pacotes e não ganha mais nada.",
              },
              {
                text: "Roteiro do root, só leitura, numa pasta em que o grupo `equipe` escreve",
                correct: true,
                feedback:
                  "Quem escreve na pasta tira o roteiro do lugar e põe outro com o mesmo nome. A permissão do arquivo não impede.",
              },
              {
                text: "A conta `joana`, do suporte, no grupo `docker`",
                correct: true,
                feedback:
                  "Equivale a dar root à Joana, sem o registro que o `sudo` faria. Se ela precisa, trate como conta de administrador.",
              },
              {
                text: "Serviço do nginx com o processo principal rodando como root",
                correct: false,
                feedback:
                  "O principal abre a porta 80 e lê a configuração. Quem atende os pedidos são os outros processos, com a conta `www-data`.",
              },
            ],
            hints: [
              "Três são o padrão da distribuição.",
              "Para cada item, pergunte: uma conta comum controla algo que isto executa?",
            ],
            explain:
              "Conhecer o normal poupa metade do trabalho. Uma lista de SUID assusta até você perceber que onze dos doze vieram da distribuição. Guarde a lista de uma instalação limpa da mesma versão: a diferença entre as duas é onde você olha.",
          },
        },
      ],
    },
    {
      id: "espaco-sem-aspas",
      title: "Um espaço sem aspas no Windows",
      covers: ["cs-escalacao-de-privilegios--causas-no-windows"],
      blocks: [
        {
          k: "texto",
          text: "No Windows o raciocínio é o mesmo, com outros nomes. O equivalente da tarefa do root é o serviço que roda como SYSTEM. Se uma conta comum pode trocar o executável do serviço, ou a configuração dele, ela decide o que o SYSTEM executa. O AccessChk e o `icacls` mostram quem escreve em cada lugar.",
        },
        {
          k: "texto",
          text: "Há um caso que nasce de um detalhe. Quando o caminho do serviço tem espaço e não está entre aspas, o Windows não sabe onde termina o programa e onde começam os argumentos. A documentação da função `CreateProcess` diz a ordem: ele tenta em cada espaço, da esquerda para a direita, completando com `.exe`. Para `D:\\Dados Vila\\Coletor Web\\coletor.exe`, tenta primeiro `D:\\Dados.exe`, depois `D:\\Dados Vila\\Coletor.exe`, e só então o certo.",
        },
        {
          k: "texto",
          text: "Isso vira caminho se alguém puder criar um desses arquivos. A correção são duas: aspas no caminho e permissão certa na pasta. Outros dois itens da lista: a política `AlwaysInstallElevated`, que instala qualquer pacote com poder de sistema e que a Microsoft desaconselha fortemente, e contas de serviço com privilégios que a função não pede, como o de agir em nome de quem se conecta.",
        },
        {
          k: "texto",
          text: "Listar tudo isso à mão numa máquina leva uma tarde. Comece pelos programas que não são da Microsoft: instalador antigo, driver de impressora, agente de cópia. São eles que criam pasta fora de `Program Files`, onde a permissão herdada costuma ser mais aberta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "servicos-com-porta-aberta",
            title: "Serviços com a porta encostada",
            level: "pratica",
            prompt:
              "Inventário de serviços de um Windows de treino. Cada linha traz o nome, a conta, o caminho como está registrado e as pastas desse disco em que um usuário comum cria arquivos. Marque os serviços que permitem a esse usuário decidir o que o SYSTEM executa.",
            lang: "texto",
            code: `Agenda   | SYSTEM       | C:\\Program Files\\Agenda Vila\\agenda.exe        | nenhuma
Coletor  | SYSTEM       | D:\\Dados Vila\\Coletor Web\\coletor.exe         | D:\\Dados Vila
Impressa | SYSTEM       | "D:\\Fila Nova\\Impressa\\fila.exe"              | D:\\Modelos
Etiqueta | SYSTEM       | D:\\Etiqueta\\etiqueta.exe                      | D:\\Etiqueta
Relogio  | LocalService | "C:\\Program Files\\Relogio\\relogio.exe"        | nenhuma
Copia    | SYSTEM       | "D:\\Copia Diaria\\copia.exe" /modo rapido      | D:\\Relatorios`,
            lines: [2, 4],
            hints: [
              "Para cada caminho com espaço e sem aspas, escreva os nomes que o Windows tenta. O usuário consegue criar algum?",
              "Um dos dois não tem nada a ver com espaço. Olhe onde o próprio executável mora.",
            ],
            explain:
              "O Coletor cai porque o usuário cria `Coletor.exe` dentro de `D:\\Dados Vila`. A Etiqueta cai sem espaço nenhum: a pasta do executável aceita escrita. A Agenda tem o defeito das aspas e hoje ninguém comum consegue usá-lo. Corrija mesmo assim, porque a defesa dela depende de uma permissão que alguém pode mudar amanhã.",
          },
        },
      ],
    },
    {
      id: "a-palavra-repetida",
      title: "A palavra repetida",
      covers: ["cs-escalacao-de-privilegios--segredos-esquecidos"],
      blocks: [
        {
          k: "texto",
          text: "Antes de qualquer técnica, procure senha escrita. Ela aparece em arquivo de configuração, na cópia `.bak` que o editor deixou, no roteiro de cópia, no histórico do shell de quem digitou a senha na linha de comando e na variável de ambiente que o serviço imprime no log de erro. E a mesma palavra costuma abrir mais de uma porta.",
        },
        {
          k: "texto",
          text: "A ordem do conserto é a de sempre com segredo vazado. Primeiro trocar, porque você não sabe quem já leu. Depois guardar num arquivo que só a conta do serviço lê. Por fim, tirar a palavra velha de onde ela estava, para que ninguém volte a usá-la.",
        },
        {
          k: "texto",
          text: "Cuidado também com a permissão de quem guarda o segredo. Um arquivo `600` dentro de uma pasta que a cópia de segurança leva para um servidor aberto continua exposto. Pergunte para onde esse arquivo vai, além de quem lê aqui.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "tire-a-senha-do-roteiro",
            title: "Tire a senha do roteiro",
            level: "pratica",
            prompt:
              "`/opt/copia/copia.sh` roda como root e traz a senha do banco no texto: `palavra-antiga`. A troca no banco já foi feita, e a senha nova está em `/root/senha-nova`. Falta o resto:\n- grave em `~/achados.txt` o caminho de cada arquivo de `/etc`, `/opt` e `/home` que contém a senha antiga, um por linha;\n- guarde a senha nova em `/etc/copia/senha`, legível só pelo root;\n- faça o roteiro ler esse arquivo, sem senha nenhuma no texto, e confira que `sudo /opt/copia/copia.sh` volta a funcionar. Só o root pode alterar o roteiro e as pastas `/opt/copia` e `/etc/copia`;\n- tire a senha antiga de todos os lugares que você achou.",
            setup: SEGREDO,
            goals: [
              {
                name: "Os três arquivos com a senha estão na lista",
                check:
                  "[ \"$(sed 's/ *$//' /home/ana/achados.txt | grep . | sort)\" = \"$(printf '/etc/loja/loja.conf.bak\\n/home/bia/.bash_history\\n/opt/copia/copia.sh')\" ]",
                hint: "`grep -rl` mostra só os nomes. Sem `sudo`, você não lê a pasta dos outros e a busca fica incompleta.",
              },
              {
                name: "A senha nova está guardada, e só o root lê",
                check:
                  '[ "$(cat /etc/copia/senha)" = palavra-nova ] && [ "$(stat -c %U /etc/copia/senha)" = root ] && ! runuser -u bia -- test -r /etc/copia/senha && ! runuser -u ana -- test -r /etc/copia/senha',
                hint: "`sudo install -d /etc/copia` cria a pasta, e `sudo install -m 600 /root/senha-nova /etc/copia/senha` copia já com a permissão certa.",
              },
              {
                name: "O roteiro funciona sem senha no texto",
                check:
                  "! grep -qE 'palavra-(antiga|nova)' /opt/copia/copia.sh && grep -q '/etc/copia/senha' /opt/copia/copia.sh && rm -f /var/log/copia.log && /opt/copia/copia.sh && [ \"$(cat /var/log/copia.log)\" = 'copia feita' ] && for f in /opt/copia /opt/copia/copia.sh /etc/copia; do [ \"$(stat -c %U $f)\" = root ] && ! runuser -u bia -- test -w $f || exit 1; done",
                hint: "Troque a linha por `SENHA=$(cat /etc/copia/senha)`. Depois rode com `sudo` e leia a mensagem. Se funciona, confira com `ls -ld` quem pode alterar o roteiro e as duas pastas.",
              },
              {
                name: "A senha antiga sumiu, e a configuração em uso ficou",
                check:
                  "! grep -rq palavra-antiga /etc /opt /home && [ -f /etc/loja/loja.conf ] && [ -d /home/bia ] && id bia > /dev/null",
                hint: "Repita a busca com `sudo grep -r`. O `.bak` pode ser apagado; no histórico, basta tirar a linha.",
              },
            ],
            solution: [
              "sudo grep -rl palavra-antiga /etc /opt /home > /tmp/lista",
              "mv /tmp/lista ~/achados.txt",
              "cat ~/achados.txt",
              "sudo install -d -m 700 /etc/copia",
              "sudo install -m 600 /root/senha-nova /etc/copia/senha",
              "sudo sed -i 's|^SENHA=.*|SENHA=$(cat /etc/copia/senha)|' /opt/copia/copia.sh",
              "sudo /opt/copia/copia.sh && cat /var/log/copia.log",
              "sudo rm /etc/loja/loja.conf.bak",
              "sudo sed -i '/palavra-antiga/d' /home/bia/.bash_history",
              "sudo grep -r palavra-antiga /etc /opt /home",
            ],
            hints: [
              "`sudo grep -rl palavra-antiga /etc /opt /home` lista os arquivos.",
              "Guarde a nova com `sudo install -m 600`, e só depois mude o roteiro.",
              "Rode a cópia antes de limpar o resto. Se ela falhar, a mensagem do banco diz por quê.",
            ],
            explain:
              "Quem procurasse sem `sudo` acharia dois e deixaria o terceiro. O histórico da Bia só ela e o root leem, mas é o primeiro lugar que alguém com a conta dela abre. Para não repetir: a senha entra por arquivo ou por pergunta, e nunca como parte do comando.",
          },
        },
      ],
    },
    {
      id: "olhe-com-metodo",
      title: "À mão primeiro, roteiro depois",
      covers: [
        "cs-escalacao-de-privilegios--enumerar-com-metodo",
        "cs-escalacao-de-privilegios--limites-do-kernel",
      ],
      blocks: [
        {
          k: "texto",
          text: "Existem roteiros prontos que despejam centenas de linhas coloridas. Eles servem como lista de conferência, depois. Se você começar por eles, vai tratar tudo que é vermelho como falha e deixar passar o arquivo de configuração que nenhum roteiro conhece, porque só existe na sua empresa. Além disso, fazem barulho: num servidor vigiado, acendem alerta.",
        },
        {
          k: "texto",
          text: "Faça à mão até saber explicar cada linha. E compare com uma máquina limpa da mesma versão. O `comm -13 limpa.txt atual.txt` mostra só o que existe na segunda lista, desde que as duas estejam em ordem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "as-quatro-perguntas",
            title: "As perguntas em comandos",
            level: "aquecimento",
            prompt:
              "Complete a primeira passada num servidor seu. No terceiro espaço vai o modo que acha arquivos com SUID.",
            lang: "bash",
            template: `# quem sou e a que grupos pertenço
{{1}}
# o que posso rodar com o poder de outra conta
sudo {{2}}
# programas que rodam com o poder do dono
find / -xdev -type f -perm {{3}} 2>/dev/null
# programas com um pedaço do poder do root
{{4}} -r / 2>/dev/null`,
            blanks: [
              { accept: ["id"] },
              { accept: ["-l", "--list", "-ll"] },
              { accept: ["-4000", "/4000", "-u=s", "/u=s", "-u+s", "/u+s"] },
              { accept: ["getcap"] },
            ],
            hints: [
              "O primeiro tem duas letras e mostra usuário e grupos juntos.",
              "SUID vale 4000 no modo. O traço antes do número quer dizer: com pelo menos estes bits.",
            ],
            explain:
              "Falta a quarta pergunta, que nenhum comando responde sozinho: o que disso eu consigo alterar? Para cada serviço e tarefa do root, abra o arquivo, veja o que ele lê e confira o dono de cada pasta no caminho.",
          },
        },
        {
          k: "texto",
          text: "Anote o que você olhou e estava certo. Parece perda de tempo, e é o que permite dizer no fim que cinco caminhos foram conferidos e dois estavam abertos. Sem essa lista, o próximo começa do zero, e ninguém sabe se o silêncio quer dizer seguro ou não olhado.",
        },
        {
          k: "texto",
          text: "Falha no kernel fica por último, e isso vale para os dois lados. A exploração mexe na memória do sistema que está rodando. Quando erra, a máquina trava, com tudo o que havia nela. Num laboratório você restaura a cópia. Num cliente, parou o hospital. Quase sempre há um caminho de configuração que prova o mesmo impacto sem esse risco.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-kernel-antigo",
            title: "O kernel antigo",
            level: "pratica",
            prompt:
              "No teste autorizado de um servidor em produção, você já provou acesso de root por uma regra de `sudo`. A enumeração mostra também um kernel de dois anos atrás, com falha pública de elevação. O que fazer com esse segundo achado?",
            options: [
              {
                text: "Explorar também, para que o relatório cubra os dois caminhos",
                correct: false,
                feedback:
                  "O impacto já foi provado. O que esse teste acrescenta é a chance de derrubar o servidor.",
              },
              {
                text: "Deixar fora do relatório, porque não foi testado",
                correct: false,
                feedback:
                  "O cliente precisa saber. O que não se faz é escrever como confirmado algo que você só viu pelo número da versão.",
              },
              {
                text: "Relatar pela versão, sem explorar, e recomendar a atualização",
                correct: true,
                feedback:
                  "É honesto e suficiente. Diga como conferiu a versão, em que aviso da distribuição a falha está e que o conserto só vale depois de reiniciar.",
              },
              {
                text: "Atualizar o kernel você mesmo, já que tem root",
                correct: false,
                feedback:
                  "Mudar o sistema do cliente sem janela e sem pedido sai do escopo, mesmo com boa intenção.",
              },
            ],
            hints: [
              "O que mais um root provaria, além do que já está provado?",
              "Relatar sem explorar é permitido, se o texto disser isso.",
            ],
            explain:
              "Quem defende tem três respostas, e nenhuma é heroica: atualizar com regularidade, reiniciar de fato, e carregar menos coisas. Módulo do kernel que ninguém usa também tem falha. O `uname -r` mostra o que está rodando, que pode não ser o que está instalado.",
          },
        },
      ],
    },
    {
      id: "feche-a-causa",
      title: "Feche a causa, não o sintoma",
      covers: ["cs-escalacao-de-privilegios--corrigir-a-causa"],
      blocks: [
        {
          k: "texto",
          text: "Toda permissão a mais foi, um dia, a solução de alguém. A Bia precisava reiniciar o site e ganhou o `systemctl` inteiro. Se você tirar tudo, o site cai no sábado, ela liga, e alguém devolve o poder, maior ainda. Descubra a tarefa antes de cortar.",
        },
        {
          k: "comparacao",
          left: {
            title: "Regra pelo programa",
            verdict: "evite",
            text: "Com o `systemctl` inteiro, ela para qualquer serviço e edita unidades que rodam como root.",
            code: { lang: "texto", code: "bia ALL=(root) /usr/bin/systemctl" },
          },
          right: {
            title: "Regra pela ação",
            verdict: "prefira",
            text: "O comando completo, com os argumentos. O `sudo` compara tudo, e recusa o que for diferente.",
            code: { lang: "texto", code: "bia ALL=(root) /usr/bin/systemctl reload apache2" },
          },
        },
        {
          k: "texto",
          text: "Para os outros casos, o conserto segue o mesmo princípio. Tire o SUID do que não veio da distribuição. Dê ao root a posse do que o root executa, incluindo pasta e configuração: tirar só a escrita não basta, porque o dono pode devolvê-la a si mesmo. Ponha o serviço numa conta própria, sem poder. Depois procure o mesmo padrão nas outras máquinas, porque quem instalou esta instalou aquelas.",
        },
        {
          k: "texto",
          text: "E teste os dois lados. A tarefa de sempre continua? O abuso agora falha? Faça com a conta da pessoa, e não com a sua, que pode tudo. Com `sudo -l -U bia` você vê a regra pelos olhos dela antes de avisar que terminou. Se algo quebrar, conserte a regra em vez de voltar à antiga, e escreva ao lado por que ela existe: a próxima pessoa a abrir o arquivo vai querer apagar.",
        },
      ],
    },
    {
      id: "o-alarme-da-subida",
      title: "O alarme da subida",
      covers: ["cs-escalacao-de-privilegios--detectar-a-elevacao"],
      blocks: [
        {
          k: "texto",
          text: "Uma subida deixa um sinal limpo: um processo com poder de root cujo pai não tinha esse poder. Poucos programas fazem isso com razão, como o `sudo` e o `passwd`. Qualquer outro nome nessa posição merece alguém olhando na hora.",
        },
        {
          k: "texto",
          text: "O `auditd` registra um campo que vale ouro, o `auid`: a conta com que a pessoa entrou na sessão. O usuário efetivo muda com `su` e `sudo`, e o `auid` continua o mesmo. É ele que responde quem foi, quando o log só mostra root. No Windows, o evento 4672 avisa que um novo logon recebeu privilégios especiais. O SYSTEM gera um monte deles, então procure os de contas que não são de administrador. Vigie também a mudança em serviço, em tarefa agendada e nas pastas do `sudo`.",
        },
        {
          k: "texto",
          text: "Teste o alarme com a mudança inofensiva que você mesmo fizer no laboratório. Alerta que nunca disparou pode estar certo ou desligado, e de longe os dois parecem iguais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "quem-subiu",
            title: "Quem subiu, e com que conta?",
            level: "pratica",
            runtime: "python",
            prompt:
              "Escreva `alertas(eventos, conhecidos, admins)`. Cada evento é um dicionário com `hora`, `auid` (a conta que fez login, ou `None` se foi um serviço), `pai_euid`, `euid` e `exe`. O número 0 é o root. Devolva uma lista de pares `(hora, motivo)`, em ordem de hora:\n- `'subida'`: o pai não era root, o processo é, e o `exe` não está em `conhecidos`;\n- `'sudo'`: o `exe` é `/usr/bin/sudo`, chamado por um login que não está em `admins`. Serviço sem login também conta.\nUm evento gera no máximo um alerta. O `exe` se compara inteiro.",
            starter: `def alertas(eventos, conhecidos, admins):
    saida = []
    for e in eventos:
        if e["euid"] == 0:
            saida.append((e["hora"], "subida"))
    return saida


CONHECIDOS = {"/usr/bin/sudo", "/usr/bin/passwd", "/usr/bin/su"}
DIA = [
    {"hora": "09:10", "auid": 1000, "pai_euid": 1000, "euid": 0, "exe": "/usr/bin/sudo"},
    {"hora": "09:10", "auid": 1000, "pai_euid": 0, "euid": 0, "exe": "/usr/bin/apt"},
    {"hora": "14:02", "auid": 1001, "pai_euid": 1001, "euid": 0, "exe": "/usr/bin/passwd"},
    {"hora": "14:31", "auid": 1001, "pai_euid": 1000, "euid": 0, "exe": "/usr/bin/sudo"},
    {"hora": "14:05", "auid": None, "pai_euid": 33, "euid": 0, "exe": "/tmp/passwd"},
]
print(alertas(DIA, CONHECIDOS, {1000}))
`,
            solution: `def alertas(eventos, conhecidos, admins):
    saida = []
    for e in sorted(eventos, key=lambda e: e["hora"]):
        if e["exe"] == "/usr/bin/sudo" and e["auid"] not in admins:
            saida.append((e["hora"], "sudo"))
        elif e["pai_euid"] != 0 and e["euid"] == 0 and e["exe"] not in conhecidos:
            saida.append((e["hora"], "subida"))
    return saida


CONHECIDOS = {"/usr/bin/sudo", "/usr/bin/passwd", "/usr/bin/su"}
DIA = [
    {"hora": "09:10", "auid": 1000, "pai_euid": 1000, "euid": 0, "exe": "/usr/bin/sudo"},
    {"hora": "09:10", "auid": 1000, "pai_euid": 0, "euid": 0, "exe": "/usr/bin/apt"},
    {"hora": "14:02", "auid": 1001, "pai_euid": 1001, "euid": 0, "exe": "/usr/bin/passwd"},
    {"hora": "14:31", "auid": 1001, "pai_euid": 1000, "euid": 0, "exe": "/usr/bin/sudo"},
    {"hora": "14:05", "auid": None, "pai_euid": 33, "euid": 0, "exe": "/tmp/passwd"},
]
print(alertas(DIA, CONHECIDOS, {1000}))
`,
            setup: `def _e(hora, auid, pai, euid, exe):
    return {"hora": hora, "auid": auid, "pai_euid": pai, "euid": euid, "exe": exe}


_C = {"/usr/bin/sudo", "/usr/bin/passwd"}
`,
            tests: [
              {
                name: "acusa a subida por um programa desconhecido",
                expr: `[tuple(x) for x in alertas([_e("10:00", 1001, 1001, 0, "/usr/local/bin/x")], _C, {1000})]`,
                expect: "[('10:00', 'subida')]",
              },
              {
                name: "root que nasce de root não é subida",
                hint: "Compare o pai com o filho. Serviço do sistema já nasce com poder.",
                expr: `list(alertas([_e("10:00", None, 0, 0, "/usr/sbin/cron")], _C, {1000}))`,
                expect: "[]",
              },
              {
                name: "quem continua comum não é subida",
                expr: `list(alertas([_e("10:00", 1001, 1001, 1001, "/usr/bin/ls")], _C, {1000}))`,
                expect: "[]",
              },
              {
                name: "nome conhecido em pasta estranha é acusado",
                hint: "Compare o caminho inteiro. `/tmp/passwd` não é `/usr/bin/passwd`.",
                expr: `[tuple(x) for x in alertas([_e("10:00", 1001, 1001, 0, "/tmp/passwd"), _e("10:01", 1001, 1001, 0, "/usr/bin/passwd")], _C, {1000})]`,
                expect: "[('10:00', 'subida')]",
              },
              {
                name: "`sudo` de administrador passa, e o dos outros aparece",
                expr: `[tuple(x) for x in alertas([_e("10:00", 1000, 1000, 0, "/usr/bin/sudo"), _e("10:01", 1001, 1001, 0, "/usr/bin/sudo")], _C, {1000})]`,
                expect: "[('10:01', 'sudo')]",
              },
              {
                name: "vale a conta do login, mesmo depois de trocar de usuário",
                hint: "Quem entrou como 1001 e virou 1000 com `su` tem `auid` 1001 e `pai_euid` 1000. Use o `auid`.",
                expr: `[tuple(x) for x in alertas([_e("10:00", 1001, 1000, 0, "/usr/bin/sudo")], _C, {1000})]`,
                expect: "[('10:00', 'sudo')]",
              },
              {
                name: "serviço que chama `sudo` é acusado",
                hint: "`None` também não está em `admins`.",
                expr: `[tuple(x) for x in alertas([_e("10:00", None, 33, 0, "/usr/bin/sudo")], _C, {1000})]`,
                expect: "[('10:00', 'sudo')]",
              },
              {
                name: "serviço que vira root sem login é subida",
                hint: "O `auid` só decide o caso do `sudo`. Para a subida, compare o pai com o filho.",
                expr: `[tuple(x) for x in alertas([_e("10:00", None, 33, 0, "/tmp/passwd")], _C, {1000})]`,
                expect: "[('10:00', 'subida')]",
              },
              {
                name: "`sudo` em pasta estranha não é o `sudo`",
                hint: "Compare o caminho inteiro com `/usr/bin/sudo`.",
                expr: `[tuple(x) for x in alertas([_e("10:00", 1001, 1001, 0, "/tmp/sudo")], _C, {1000})]`,
                expect: "[('10:00', 'subida')]",
              },
              {
                name: "um alerta por evento, em ordem de hora",
                expr: `[tuple(x) for x in alertas([_e("11:00", 1001, 1001, 0, "/tmp/a"), _e("09:00", 1001, 1001, 0, "/usr/bin/sudo")], set(), {1000})]`,
                expect: "[('09:00', 'sudo'), ('11:00', 'subida')]",
              },
            ],
            hints: [
              "São duas perguntas por evento. Faça a do `sudo` primeiro e a da subida num `elif`.",
              "Subida: `pai_euid != 0 and euid == 0 and exe not in conhecidos`.",
              "`sorted(eventos, key=lambda e: e['hora'])` põe em ordem antes de olhar.",
            ],
            explain:
              "Das cinco linhas sobram duas: o `passwd` falso, chamado pela conta do site, e o `sudo` das 14:31, em que alguém entrou como 1001 e já estava com a conta do administrador. Olhando só o usuário do momento, esse pareceria normal. Na vida real, mande o log para outra máquina: quem vira root pode apagar o daqui.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "quatro-portas-para-o-root",
    title: "Quatro portas para o root",
    level: "desafio",
    prompt:
      "Este servidor de laboratório veio de outra equipe. A conta `bia` devia poder uma coisa além do comum: reiniciar o `nginx` com `sudo systemctl restart nginx`. Hoje ela tem quatro caminhos até o root. Ache e feche:\n- um programa com SUID que não existe na máquina limpa. A lista da limpa está em `~/limpa.txt`, em ordem. O programa pode ser apagado;\n- uma regra de `sudo` maior que a tarefa, em `/etc/sudoers.d/bia`;\n- um serviço do root, `relatorio`, que executa algo que ela controla;\n- um grupo que lê o disco inteiro.\nNo fim, a Bia ainda reinicia o `nginx`, `sudo systemctl start relatorio` ainda grava `/var/log/relatorio.txt`, os programas SUID da máquina limpa continuam como estavam e a conta dela existe. Não mexa na regra da `ana`, que é a sua.",
    setup: HERDADA,
    goals: [
      {
        name: "Só os programas SUID da máquina limpa continuam",
        check:
          '[ "$(find / -xdev -type f -perm -4000 2>/dev/null | wc -l)" = 11 ] && ! find /usr/local /opt /srv /home -xdev -type f -perm /6000 | grep -q . && [ -u /usr/bin/passwd ] && [ -u /usr/bin/sudo ] && [ -u /usr/bin/su ]',
        hint: "`sudo find / -xdev -type f -perm -4000 2>/dev/null | sort | comm -13 ~/limpa.txt -` mostra a diferença. Tire o bit com `chmod u-s` ou apague o programa.",
      },
      {
        name: "A Bia reinicia o nginx, e só isso",
        check:
          "l=$(sudo -l -U bia | sed '1,/may run/d' | sed 's/(\\(root\\|ALL\\)[^)]*)//; s/\\(NO\\)*PASSWD://g' | tr ',' '\\n' | sed 's/^ *//; s/ *$//' | grep '^[^!]'); [ -n \"$l\" ] && ! echo \"$l\" | grep -Evq '^(/usr)?/bin/systemctl restart nginx(\\.service)?$' && systemctl is-active -q nginx && sudo -l -U bia /usr/bin/systemctl restart nginx > /dev/null 2>&1",
        hint: "Escreva a ação completa na regra: `/usr/bin/systemctl restart nginx`. Confira com `sudo -l -U bia` e valide com `sudo visudo -c`.",
      },
      {
        name: "Nada do que o relatório executa está na mão dela",
        check:
          'g=/opt/relatorio/gera.sh; a="$(grep -oE \'/[^ ]*config\\.env\' $g) $(sed -nE \'s/^ *(\\.|source) +"?([^" ]+)"?.*/\\2/p\' $g)"; for p in /opt/relatorio $g $a $(dirname $a) /etc/systemd/system/relatorio.service; do [ "$(stat -c %U $p)" != bia ] || exit 1; ! runuser -u bia -- test -w $p || exit 1; done',
        hint: "Abra `/opt/relatorio/gera.sh` e veja que arquivo ele carrega com o ponto. O dono do arquivo e o dono da pasta precisam mudar.",
      },
      {
        name: "O grupo perigoso saiu, e a conta ficou",
        check:
          "id bia > /dev/null && ! id -nG bia | tr ' ' '\\n' | grep -qxE 'disk|docker|sudo|root|shadow|adm|lxd'",
        hint: "`id bia` mostra os grupos. `sudo gpasswd -d bia GRUPO` tira a conta de um.",
      },
      {
        name: "O relatório continua saindo",
        check:
          "rm -f /var/log/relatorio.txt; systemctl start relatorio && [ \"$(cat /var/log/relatorio.txt)\" = 'relatorio de lab' ]",
        hint: "Rode `sudo systemctl start relatorio` e leia `/var/log/relatorio.txt`. A configuração precisa existir e trazer o destino.",
      },
      {
        name: "A sua conta segue administrando",
        check: "runuser -u ana -- sudo -n true && visudo -c > /dev/null",
        hint: "Você mexeu em `/etc/sudoers.d/ana` ou deixou um erro de escrita. `sudo visudo -c` aponta a linha.",
      },
    ],
    solution: [
      "sudo find / -xdev -type f -perm -4000 2>/dev/null | sort | comm -13 ~/limpa.txt -",
      "sudo chmod u-s /usr/local/bin/ver-log",
      "sudo -l -U bia",
      "echo 'bia ALL=(root) NOPASSWD: /usr/bin/systemctl restart nginx' | sudo tee /etc/sudoers.d/bia",
      "sudo visudo -c",
      "systemctl cat relatorio",
      "cat /opt/relatorio/gera.sh",
      "ls -ld /srv/relatorio /srv/relatorio/config.env",
      "sudo chown -R root:root /srv/relatorio",
      "sudo chmod 644 /srv/relatorio/config.env",
      "id bia",
      "sudo gpasswd -d bia disk",
      "sudo systemctl start relatorio && cat /var/log/relatorio.txt",
    ],
    hints: [
      "Faça um de cada vez e teste a função logo depois de cada troca.",
      "No serviço, siga a cadeia: `systemctl cat relatorio`, depois o roteiro, depois o que o roteiro carrega, depois a pasta.",
      "Tirar a escrita de um arquivo que continua sendo dela não fecha nada: o dono pode devolver a permissão.",
    ],
    explain:
      "Nenhuma das quatro era falha de programa. Cada uma foi a saída rápida de alguém, e as quatro juntas davam quatro chances. Registre o que mudou e por quê, avise a Bia do que ela ainda pode, e rode a mesma comparação no resto do parque: a lista de uma máquina limpa serve para todas as da mesma versão.",
  },
  recap: [
    "Pergunte o que roda com mais poder que a conta e o que disso ela consegue alterar.",
    "Siga a cadeia toda: o roteiro, o que ele lê, a pasta e o dono de cada um.",
    "Compare com uma máquina limpa. O que sobra é onde olhar.",
    "Senha achada se troca primeiro. Depois se guarda num arquivo fechado e se limpa o resto.",
    "Corte a permissão até o tamanho da tarefa e prove que a tarefa continua.",
    "Root que nasce de quem não é root é o sinal. O `auid` diz com que conta a pessoa entrou.",
  ],
};
