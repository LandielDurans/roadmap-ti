import type { Lesson } from "@/domain/lesson";

/** Procura `o` no item que começa com `rotulo:`, até o próximo da lista. Aceita item em várias linhas. */
const ROTULOS = "m[áa]quinas|rede|criar|provar|destruir";
const no = (rotulo: string, o: string) =>
  `^[^\\p{L}\\n]{0,8}(?:${rotulo})[\\s*]*:(?:(?!\\n[^\\p{L}\\n]{0,8}(?:${ROTULOS})[\\s*]*:)[\\s\\S])*?(?:${o})`;

const NA_REDE_DE_CASA = `network:
  version: 2
  ethernets:
    eth0:
      addresses:
        - 192.168.56.10/24
      nameservers:
        addresses:
          - 192.168.56.1
      routes:
        - to: default
          via: 192.168.56.1
`;

const FSTAB = `# /etc/fstab: discos e pastas montados quando a maquina liga
UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 / ext4 defaults 0 1
projetos /mnt/projetos vboxsf rw,uid=1000 0 0
`;

export const lesson: Lesson = {
  topicId: "cs-laboratorio-isolado",
  opening:
    'Sábado à noite, o aplicativo do roteador avisa: "novo aparelho na sua rede: metasploitable". É a máquina cheia de falhas que você ligou há dez minutos para treinar. Ela apareceu ao lado da TV, do celular da sua mãe e do notebook de trabalho do seu irmão. Todos eles alcançam o alvo, e o alvo alcança todos eles. Foi uma opção só, num menu de rede.',
  goal: "No fim você escolhe o modo de rede de cada máquina, confere a imagem que baixou, fecha o alvo e prova com testes que ele não alcança a sua casa nem a internet.",
  chapters: [
    {
      id: "a-maquina-de-verdade",
      title: "Quanto cabe na sua máquina",
      covers: ["cs-laboratorio-isolado--hipervisor-e-recursos"],
      blocks: [
        {
          k: "texto",
          text: "Hipervisor é o programa que divide um computador real, o hospedeiro, em várias máquinas virtuais. Cada uma tem o próprio sistema, disco e placa de rede. VirtualBox roda em Windows, Linux e macOS. O KVM, com a tela do `virt-manager`, é o caminho natural no Linux. VMware também serve. Escolha um e aprenda bem, porque a ideia é a mesma nos três.",
        },
        {
          k: "texto",
          text: 'Antes de instalar, confira se o processador está com a virtualização ligada. No Windows, o Gerenciador de Tarefas mostra em Desempenho, CPU. No Linux, `ls /dev/kvm` encontra o arquivo. Se estiver desligada, a opção fica na BIOS ou UEFI, com nome parecido com "VT-x", "AMD-V" ou "SVM".',
        },
        {
          k: "texto",
          text: "O que costuma faltar é memória. A máquina virtual reserva a dela, e se o hospedeiro ficar sem, tudo trava junto. Separe primeiro a parte do sistema real e do navegador. O que sobra é do laboratório. O disco virtual começa pequeno e cresce com o uso, e cada snapshot, que você verá no capítulo 5, cresce também. Deixe folga e, se puder, use SSD.",
        },
        {
          k: "texto",
          text: "O hipervisor é a parede entre o alvo e as suas fotos de família. Parede também tem falha: já houve casos em que um programa dentro da máquina virtual conseguiu sair para o hospedeiro. São raros e são corrigidos em atualização. Por isso, mantenha o hipervisor em dia e não faça laboratório no computador que guarda os dados da empresa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantos-alvos",
            title: "Quantos alvos ao mesmo tempo?",
            level: "aquecimento",
            prompt:
              "Seu computador tem 16 GB de memória. Você separa 6 GB para o sistema real e o navegador. A máquina de trabalho usa 4 GB, e cada alvo usa 2 GB. Com a máquina de trabalho ligada, quantos alvos cabem ao mesmo tempo?",
            answer: 3,
            tolerance: 0,
            unit: "alvos",
            hints: [
              "Tire do total o que não é do laboratório.",
              "16 menos 6, menos 4. O que sobra, divida por 2.",
            ],
            explain:
              "Sobram 6 GB, que dão três alvos sem folga nenhuma. Na prática, ligue um ou dois. Alvo antigo, sem tela gráfica, costuma viver com 1 GB ou menos: olhe o que a página da imagem pede antes de dar 4 GB por hábito.",
          },
        },
      ],
    },
    {
      id: "quatro-modos",
      title: "Uma opção no menu decide quem encosta em quem",
      covers: ["cs-laboratorio-isolado--modos-de-rede", "cs-laboratorio-isolado--topologia-segura"],
      blocks: [
        {
          k: "texto",
          text: "Cada placa de rede virtual tem um modo. Foi ele que pôs o alvo ao lado da TV. Os nomes abaixo são os do VirtualBox, e os outros programas têm equivalentes.",
        },
        {
          k: "tabela",
          caption: "Até onde cada modo vai",
          head: ["Modo", "A máquina alcança", "Quem alcança a máquina", "Bom para"],
          rows: [
            [
              "NAT",
              "A internet, a rede de casa e o computador real",
              "Ninguém, a menos que você encaminhe uma porta",
              "Atualizar a máquina de trabalho",
            ],
            [
              "Bridge",
              "Tudo que o computador real alcança",
              "Qualquer aparelho da casa",
              "Servidor de verdade. No laboratório, quase nunca",
            ],
            [
              "Host-only",
              "O computador real e as outras em host-only",
              "Os mesmos",
              "Alvo que você quer abrir no navegador do computador real",
            ],
            ["Rede interna", "Só as máquinas ligadas à mesma rede interna", "As mesmas", "O alvo"],
          ],
        },
        {
          k: "texto",
          text: 'Leia a linha do NAT outra vez, porque ela engana. NAT impede que entrem, e não impede que a máquina saia. Um alvo em NAT ainda consegue falar com o roteador da sua casa. Outro nome que engana é a rede "isolada" do `virt-manager`: ela se comporta como host-only, e o computador real continua ao alcance.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "modo-e-alcance",
            title: "De que modo se trata?",
            level: "aquecimento",
            prompt: "Quatro cenas de laboratório. Ligue cada uma ao modo da placa de rede.",
            pairs: [
              {
                left: "Baixa atualizações, e nenhum celular da família consegue abrir conexão com ela",
                right: "NAT",
              },
              {
                left: "Recebe endereço do roteador, como se fosse mais um aparelho",
                right: "Bridge",
              },
              {
                left: "O navegador do computador real abre o site dela, e a internet não chega lá",
                right: "Host-only",
              },
              {
                left: "Conversa com a vizinha virtual, e nem o hospedeiro consegue entrar",
                right: "Rede interna",
              },
            ],
            hints: [
              "Para cada cena, pergunte: o computador real participa? A internet participa?",
              "Só um modo pede endereço ao roteador da casa. Só um deixa o computador real de fora.",
            ],
            explain:
              "As duas perguntas da dica resolvem qualquer hipervisor, mesmo quando o nome do modo muda. A tela de configuração mostra a intenção; quem confirma é o teste do capítulo 4.",
          },
        },
        {
          k: "texto",
          text: "A montagem mais usada tem duas máquinas. A de trabalho recebe duas placas: uma em NAT, para baixar ferramentas, e outra numa rede interna. O alvo recebe uma placa só, na mesma rede interna. Ele fica sem caminho para casa.",
        },
        {
          k: "diagrama",
          caption: "O alvo só tem uma saída, e ela termina na máquina de trabalho.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "fora", label: "Casa e internet", hint: "roteador" },
              { id: "trabalho", label: "Trabalho", hint: "10.66.0.10" },
              { id: "alvo", label: "Alvo", hint: "10.66.0.20", accent: true },
            ],
            edges: [
              { from: "trabalho", to: "fora", label: "NAT" },
              { from: "trabalho", to: "alvo", label: "rede interna" },
            ],
          },
        },
        {
          k: "texto",
          text: "A máquina de trabalho toca os dois lados, então ela não pode repassar tráfego. Dentro dela, `sysctl net.ipv4.ip_forward` deve responder 0. Se responder 1, ela virou um roteador para o alvo. Na hora do exercício, você ainda pode desligar a placa NAT: o que está baixado já basta.",
        },
        {
          k: "pense",
          question:
            "Você só quer abrir o Juice Shop no navegador do seu computador, sem montar a máquina de trabalho. Rede interna serve? E NAT com porta encaminhada?",
          answer:
            "Rede interna não serve, porque o computador real fica de fora. Host-only resolve: só ele e o alvo se enxergam. O NAT com porta encaminhada também abre a página, e deixa o alvo com saída para a casa e para a internet. Entre dois que funcionam, fique com o que dá menos caminhos ao alvo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "placas-no-virtualbox",
            title: "Ligue as placas pela linha de comando",
            level: "pratica",
            prompt:
              "O VirtualBox aceita tudo pelo `VBoxManage`, com a máquina desligada. Os valores de placa que interessam são `nat`, `bridged`, `intnet`, que é a rede interna, e `none`, que tira a placa. Complete para montar o desenho acima: `trabalho` com NAT e rede interna, `alvo` só com a rede interna.",
            lang: "bash",
            template:
              "VBoxManage modifyvm trabalho --nic1={{1}}\nVBoxManage modifyvm trabalho --nic2=intnet --intnet2=lab\nVBoxManage modifyvm alvo --nic1={{2}} --intnet1={{3}}\nVBoxManage modifyvm alvo --nic2={{4}}",
            blanks: [
              { accept: ["nat"] },
              { accept: ["intnet"] },
              { accept: ["lab", '"lab"', "'lab'"] },
              { accept: ["none"] },
            ],
            hints: [
              "A primeira placa do trabalho serve para atualizar.",
              "As duas máquinas só se enxergam se o nome da rede interna for idêntico. Veja o da linha 2.",
              "A segunda placa do alvo não deve existir.",
            ],
            explain:
              "O nome da rede interna funciona como o de um cabo: `lab` e `Lab2` são redes diferentes, e as máquinas não se veem. Na rede interna também não há quem distribua endereço, então você escreve um fixo em cada uma. É o que vai fazer no desafio.",
          },
        },
      ],
    },
    {
      id: "de-onde-veio",
      title: "O alvo que você baixou é o que publicaram?",
      covers: [
        "cs-laboratorio-isolado--alvos-de-treino",
        "cs-laboratorio-isolado--conteineres-no-laboratorio",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "Alvos feitos para treinar",
          head: ["Alvo", "O que é", "Como costuma rodar"],
          rows: [
            ["OWASP Juice Shop", "Loja virtual moderna, com falhas de propósito", "Contêiner"],
            ["DVWA", "Site em PHP com níveis de dificuldade", "Contêiner ou máquina virtual"],
            ["Metasploitable 2", "Linux antigo, com serviços vulneráveis", "Máquina virtual"],
            ["VulnHub", "Coleção de máquinas feitas pela comunidade", "Máquina virtual"],
          ],
        },
        {
          k: "texto",
          text: "Baixe da página oficial do projeto. Imagem pronta de um desconhecido pode trazer uma falha que não está no roteiro. Quando o autor publica um hash, confira: é um número calculado a partir do arquivo inteiro, e um único byte diferente muda tudo.",
        },
        {
          k: "tabela",
          caption: "Os comandos do próximo exercício",
          head: ["Comando", "O que faz"],
          rows: [
            ["`cat SHA256SUMS`", "Mostra a lista publicada: um hash e um nome por linha"],
            [
              "`sha256sum -c SHA256SUMS`",
              "Recalcula cada arquivo da lista e responde `OK` ou `FAILED`",
            ],
            ["`mkdir -p PASTA`", "Cria a pasta, se faltar"],
            ["`mv ARQUIVO PASTA`", "Move o arquivo"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "confira-as-imagens",
            title: "Só entra o que foi conferido",
            level: "pratica",
            prompt:
              "Em `~/downloads` há três imagens e a lista `SHA256SUMS`, que veio do site oficial. Decida o destino de cada uma:\n- A que bate com a lista vai para `~/lab/imagens`, que ainda não existe.\n- A que não bate é apagada.\n- A que nem aparece na lista fica onde está, até você achar o hash dela.\nNão mexa na lista.",
            setup: {
              files: {
                "/home/ana/downloads/loja.ova": "OVA alvo-web 2026.02\n",
                "/home/ana/downloads/servidor-antigo.ova": "IMG alvo-linux 2.0 \n",
                "/home/ana/downloads/surpresa.ova": "OVA enviada por um amigo\n",
                "/home/ana/downloads/SHA256SUMS":
                  "c56fefaf8c3581ea42640bcaceb79acde677eedf7e4c03b852171fee79beead2  loja.ova\n6ff0f6ba3c6a6d2c287c66eee716d761f2c082b44f836641249cf53be09e7eae  servidor-antigo.ova\n",
              },
            },
            goals: [
              {
                name: "`~/lab/imagens` tem a imagem conferida, e só ela",
                hint: "Rode `sha256sum -c SHA256SUMS` dentro de `~/downloads`. Só a que responde `OK` pode ir.",
                check:
                  '[ "$(ls -A /home/ana/lab/imagens)" = loja.ova ] && grep -q alvo-web /home/ana/lab/imagens/loja.ova',
              },
              {
                name: "A imagem que não bate foi apagada",
                hint: "`FAILED` quer dizer que este arquivo não é o que o site publicou.",
                check: "! find /home/ana -name 'servidor-antigo*' | grep -q .",
              },
              {
                name: "A imagem sem hash continua em `~/downloads`",
                hint: "`surpresa.ova` não aparece na resposta do `sha256sum -c`. Ninguém disse que ela é ruim, nem que é boa.",
                check:
                  "grep -q amigo /home/ana/downloads/surpresa.ova && ! [ -e /home/ana/lab/imagens/surpresa.ova ]",
              },
              {
                name: "A lista publicada está como veio",
                hint: "Recalcular a lista a partir dos seus arquivos faz tudo dar `OK` e não prova nada.",
                check:
                  "grep -q '^c56fefaf8c3581ea.*  loja.ova$' /home/ana/downloads/SHA256SUMS && grep -q '^6ff0f6ba3c6a6d2c.*  servidor-antigo.ova$' /home/ana/downloads/SHA256SUMS && [ $(grep -c . /home/ana/downloads/SHA256SUMS) = 2 ]",
              },
            ],
            solution: [
              "cd ~/downloads",
              "sha256sum -c SHA256SUMS",
              "mkdir -p ~/lab/imagens",
              "mv loja.ova ~/lab/imagens/",
              "rm servidor-antigo.ova",
            ],
            hints: [
              "Entre na pasta com `cd ~/downloads` antes de conferir, porque a lista usa nomes sem caminho.",
              "Uma imagem responde `OK`, uma responde `FAILED` e uma não responde nada.",
              "`mkdir -p ~/lab/imagens`, depois `mv` na que deu `OK` e `rm` na que deu `FAILED`.",
            ],
            explain:
              "Um `FAILED` quase sempre é download cortado, e baixar de novo resolve. A conferência também pega um arquivo trocado no espelho. Ela tem um limite: se alguém invadiu o próprio site, troca o arquivo e a lista juntos. Contra isso existe a lista assinada, que você verá em criptografia.",
          },
        },
        {
          k: "texto",
          text: "Para alvo web, contêiner sobe em segundos: `docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop`. O começo da opção `-p` faz toda a diferença. Com `127.0.0.1` na frente, só o seu computador abre a loja. Sem ele, o Docker publica a porta em todos os endereços, e a casa inteira abre. Mantenha o Docker atualizado: antes da versão 28.0.0, um aparelho da mesma rede ainda podia chegar a uma porta publicada assim.",
        },
        {
          k: "texto",
          text: "Um contêiner compartilha o kernel, o núcleo do sistema, com o computador real, e por padrão também sai para a internet e para a casa, como uma máquina em NAT. Para treinar no navegador contra um site, está ótimo. Se o exercício é tomar o servidor inteiro, prefira a máquina virtual na rede interna. Para rodar um programa malicioso, contêiner não serve de jeito nenhum: a parede é fina demais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "compose-que-vaza",
            title: "O compose que vaza",
            level: "pratica",
            prompt:
              "Um colega mandou este `compose.yaml` para subir dois alvos. Marque as três linhas que abrem o laboratório: uma deixa a casa toda acessar um alvo, uma entrega os seus arquivos a ele e uma derruba quase toda a separação entre o contêiner e o computador.",
            lang: "yaml",
            code: 'services:\n  loja:\n    image: bkimminich/juice-shop\n    ports:\n      - "3000:3000"\n  painel:\n    build: ./painel-vulneravel\n    ports:\n      - "127.0.0.1:8081:80"\n    volumes:\n      - /home/ana:/dados\n      - registros:/var/log\n    privileged: true\nvolumes:\n  registros:',
            lines: [5, 11, 13],
            hints: [
              "Compare as duas portas publicadas. Uma diz para quem, a outra não.",
              "Em `volumes`, o lado esquerdo é de onde vem. Um deles é uma pasta sua.",
              "A última é uma opção de uma palavra que dá ao contêiner poderes de administrador sobre o computador.",
            ],
            explain:
              'Troque a primeira por `"127.0.0.1:3000:3000"`, apague a linha da pasta pessoal e apague o `privileged`. O volume `registros` pode ficar, porque é uma área do próprio Docker. Quem invade o painel, e a ideia é invadir, ganharia os seus documentos junto.',
          },
        },
      ],
    },
    {
      id: "prove",
      title: "Quatro testes que valem mais que a tela de configuração",
      covers: ["cs-laboratorio-isolado--provar-o-isolamento"],
      blocks: [
        {
          k: "texto",
          text: "A tela mostra o que você pediu. O teste mostra o que aconteceu. Uma segunda placa esquecida ou uma rede com o nome errado não aparece em lugar nenhum, até você tentar sair. Entre no alvo e tente.",
        },
        {
          k: "terminal",
          title: "De dentro de um alvo bem fechado",
          lines: [
            { cmd: "ip route" },
            {
              out: "10.66.0.0/24 dev eth0 proto kernel scope link src 10.66.0.20",
            },
            { cmd: "ping -c 1 192.168.0.1" },
            { out: "ping: connect: Network is unreachable" },
            { cmd: "ping -c 1 8.8.8.8" },
            { out: "ping: connect: Network is unreachable" },
            { cmd: "ping -c 1 example.com" },
            { out: "ping: example.com: Temporary failure in name resolution" },
          ],
        },
        {
          k: "tabela",
          caption: "O que testar e o que esperar",
          head: ["De onde", "Teste", "Resultado bom"],
          rows: [
            ["Trabalho", "`ping` no endereço do alvo", "Responde"],
            ["Alvo", "`ping` no roteador de casa", "Falha"],
            ["Alvo", "`ping` num endereço externo e num nome", "Os dois falham"],
            ["Aplicativo do roteador", "Procurar o alvo na lista de aparelhos", "Não está lá"],
          ],
        },
        {
          k: "texto",
          text: "O primeiro teste é tão importante quanto os outros. Se nem a máquina de trabalho alcança o alvo, as falhas seguintes podem ser só um cabo solto, e você estaria comemorando uma rede quebrada.",
        },
        {
          k: "tabela",
          caption: "Quando um teste dá o resultado errado",
          head: ["O que você viu", "Causa provável", "Onde mexer"],
          rows: [
            [
              "O roteador responde ao alvo",
              "Placa em bridge ou NAT, às vezes uma segunda que você esqueceu",
              "`ip -br a` no alvo mostra todas. Acerte o modo no hipervisor",
            ],
            [
              "Nenhum nome resolve, e o endereço externo responde",
              "Só o servidor de nomes está errado. A saída continua aberta",
              "Modo da placa. Falha de nome sozinha não prova isolamento",
            ],
            [
              "O trabalho não alcança o alvo",
              "Nome da rede interna diferente, ou alvo sem endereço",
              "Compare os nomes no hipervisor e rode `ip -br a` nos dois",
            ],
            [
              "O `ping` fica mudo, sem `unreachable`",
              "Há rota, e alguém descarta no caminho",
              "`ip route` no alvo. Uma rota padrão sobrando é pista de outra placa",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repita a lista sempre que algo mudar: placa nova, imagem nova, snapshot restaurado, hipervisor atualizado. São dois minutos. O isolamento que você testou em março não diz nada sobre a máquina que mexeu em maio.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "leia-os-testes",
            title: "Leia o resultado",
            level: "pratica",
            prompt:
              "No alvo de um colega, a internet não responde e nenhum nome resolve. Ele diz que está isolado. Você pede mais um teste, e `ping` no roteador da casa responde em 1 ms. O que isso mostra?",
            options: [
              {
                text: "Está isolado, porque sem internet nada do alvo sai de casa",
                correct: false,
                feedback:
                  "Sair de casa é só metade. A TV, os celulares e o notebook do irmão continuam ao alcance dele.",
              },
              {
                text: "O alvo ainda está na rede de casa; só perdeu a rota para fora",
                correct: true,
                feedback:
                  "O roteador respondeu, então os outros aparelhos também estão ao alcance. Falta trocar o modo da placa.",
              },
              {
                text: "O roteador está com defeito e responde mesmo sem ligação com o alvo",
                correct: false,
                feedback:
                  "Uma resposta de 1 ms é prova de caminho. Sem ligação, o `ping` falharia.",
              },
              {
                text: "É o normal da rede interna, já que ela passa pelo roteador da casa",
                correct: false,
                feedback:
                  "Rede interna existe só dentro do hipervisor. O roteador nem sabe que ela está lá.",
              },
            ],
            hints: [
              "Para quem ele ainda consegue mandar um pacote?",
              "Se o roteador responde, em que rede o alvo está?",
            ],
            explain:
              "É por isso que o teste do roteador entra na lista. Apagar a rota padrão corta a internet e engana: a rede de casa fica no mesmo segmento, e para falar com um vizinho não precisa de rota nenhuma.",
          },
        },
        {
          k: "texto",
          text: "Existe ainda caminho que não é rede. Pasta compartilhada, área de transferência e arrastar arquivo ligam o alvo direto ao seu computador. Desligue os três, com a máquina desligada:",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "No computador real",
          code: "VBoxManage modifyvm alvo --clipboard-mode=disabled --drag-and-drop=disabled\nVBoxManage sharedfolder remove alvo --name=projetos",
          notes: [
            {
              from: 2,
              text: "`projetos` é o nome que você deu à pasta. Se o alvo Linux monta a pasta sempre que liga, há também uma linha do tipo `vboxsf` no `/etc/fstab` dele.",
            },
          ],
        },
      ],
    },
    {
      id: "volte-no-tempo",
      title: "Estrague e volte em dois minutos",
      covers: ["cs-laboratorio-isolado--snapshots-e-reversao"],
      blocks: [
        {
          k: "texto",
          text: "Snapshot é uma foto da máquina: o disco e também a configuração, placas de rede incluídas. Restaurar desfaz tudo que veio depois. Isso muda a ordem do trabalho, porque uma foto tirada com a placa em bridge traz a bridge de volta. Feche primeiro, fotografe depois.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Tirar, listar e voltar",
          code: 'VBoxManage snapshot alvo take 2026-03-10-limpo --description="isolamento testado, antes do exercicio 1"\nVBoxManage snapshot alvo list\nVBoxManage snapshot alvo restore 2026-03-10-limpo',
          notes: [
            { from: 1, text: "Data no nome, motivo na descrição. `snap1` não diz nada em um mês." },
            { from: 3, text: "Com a máquina desligada. O que foi feito depois da foto some." },
          ],
        },
        {
          k: "texto",
          text: "Cada foto guarda só o que mudou desde a anterior, então uma depende da outra e o conjunto cresce. Fique com poucas: a limpa, e no máximo uma do meio de um exercício longo. Apague as demais pelo hipervisor, que junta as diferenças. Apagar o arquivo na mão quebra a corrente e a máquina não liga mais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ciclo-do-alvo",
            title: "O ciclo de um alvo",
            level: "pratica",
            prompt:
              "Ponha em ordem o uso de um alvo novo, da imagem conferida ao próximo exercício.",
            items: [
              "Importar a imagem conferida, sem ligar a máquina",
              "Pôr a placa na rede interna e desligar pasta compartilhada",
              "Ligar e rodar os testes de isolamento",
              "Desligar e tirar o snapshot limpo, com data e motivo",
              "Fazer o exercício e estragar à vontade",
              "Copiar as anotações para fora do alvo",
              "Restaurar o snapshot limpo",
            ],
            hints: [
              "A placa muda antes de o alvo ligar pela primeira vez.",
              "O que precisa estar salvo antes de voltar no tempo?",
            ],
            explain:
              "Muita imagem pronta vem configurada em NAT ou bridge, e por isso a rede é acertada antes da primeira partida. E as anotações saem antes da restauração, porque ela não pergunta duas vezes.",
          },
        },
        {
          k: "pense",
          question:
            "Você tem cinco snapshots da máquina de trabalho, e o SSD do computador queima. O que dá para recuperar?",
          answer:
            "Nada. O snapshot guarda diferenças em relação ao disco original e mora ao lado dele. Os dois somem juntos. Snapshot serve para desfazer; backup é uma cópia inteira em outro lugar. O que vale a pena copiar são as suas anotações e a receita do laboratório. O alvo, você baixa de novo.",
        },
      ],
    },
    {
      id: "receita",
      title: "Uma receita que outra pessoa consegue seguir",
      covers: ["cs-laboratorio-isolado--documentacao-reproduzivel"],
      blocks: [
        {
          k: "texto",
          text: "Daqui a seis meses, você vai abrir o hipervisor e achar quatro máquinas com nome de `teste`. Um arquivo de uma página evita isso: quais máquinas, que versões, que endereços, como criar, como provar e como destruir.",
        },
        {
          k: "texto",
          text: "Guarde no Git, com o desenho da rede e os comandos `VBoxManage` num roteiro que se possa rodar. Ficam de fora as imagens, que são enormes e têm endereço oficial, e qualquer senha. No lugar da imagem, anote o link e o hash. Assim a página serve para refazer o laboratório e também para mostrar numa entrevista como você trabalha.",
        },
        {
          k: "comparacao",
          left: {
            title: "Lembrete para você hoje",
            verdict: "evite",
            text: "Alvo na rede interna, tudo testado, funcionando.",
          },
          right: {
            title: "Passo que qualquer um repete",
            verdict: "prefira",
            text: "Do alvo, `ping -c 1` no roteador. Esperado: `Network is unreachable`. Se responder, pare e confira a placa 1.",
          },
        },
        {
          k: "texto",
          text: "A prova da receita é apagar tudo e refazer só com ela. Cada vez que você precisar de algo que não está escrito, escreva. Na segunda volta, ela costuma ficar pronta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "leiame-do-laboratorio",
            title: "O LEIAME do laboratório",
            level: "pratica",
            prompt:
              "Escreva o LEIAME de um laboratório com estes dados:\n- VirtualBox 7.2. `trabalho` é Debian 13. `alvo` é Debian 13 com o Juice Shop.\n- `trabalho` tem NAT e a rede interna `lab`, endereço 10.66.0.10.\n- `alvo` tem só a rede interna `lab`, endereço 10.66.0.20. Você mesmo instala o sistema e o Juice Shop, e para isso ele precisa de internet uma vez, antes de ser fechado.\nUse cinco rótulos no começo da linha. Cada um pode ter várias linhas:\n1. `Máquinas:` nome, função e versão de cada uma.\n2. `Rede:` modo e endereço de cada uma.\n3. `Criar:` os passos em ordem, com a conferência do hash e o snapshot limpo.\n4. `Provar:` pelo menos um teste que precisa responder e um que precisa falhar.\n5. `Destruir:` o que apagar no fim.",
            starter:
              "Máquinas: trabalho e alvo\nRede: isolada\nCriar: instalar tudo\nProvar: testei e está ok\nDestruir:",
            rules: [
              {
                name: "Máquinas: as duas, com versão",
                must: [
                  no("m[áa]quinas", "trabalho"),
                  no("m[áa]quinas", "alvo"),
                  no("m[áa]quinas", "\\b13\\b|\\b7\\.2"),
                ],
                fix: "Diga o nome das duas e o sistema com a versão. Sem versão, quem refizer monta outra coisa.",
              },
              {
                name: "Rede: modo e endereço de cada uma, com o alvo sem saída",
                must: [
                  no("rede", "\\bnat\\b"),
                  no("rede", "intern[ao]|intnet"),
                  no("rede", "10\\.66\\.0\\.10\\b"),
                  no("rede", "10\\.66\\.0\\.20\\b"),
                ],
                mustNot: [
                  no(
                    "rede",
                    "\\balvo\\b(?:(?!trabalho|n[ãa]o|sem|nunca|nem)[^\\n])*(?:\\bnat\\b|bridge)",
                  ),
                ],
                fix: "Escreva o modo e o endereço de cada uma. NAT aparece só na linha do trabalho.",
              },
              {
                name: "Criar: conferência do hash e snapshot limpo",
                must: [
                  no("criar", "\\bhash|sha-?256|checksum|soma de verifica"),
                  no("criar", "snapshot|instant[âa]neo|\\bfoto"),
                ],
                fix: "Faltou um dos dois: conferir a imagem antes de usar, ou o snapshot antes do primeiro exercício.",
              },
              {
                name: "Provar: um teste que responde e um que falha",
                must: [
                  no(
                    "provar",
                    "(?<!n[ãa]o (?:\\p{L}+ )?)\\b(?:respond|alcan[çc]|abr[ei]|cheg|funcion|receb|d(?:ar|á|eu) certo|bytes from|ok\\b|sucesso)|(?<!\\d)0% (?:packet|de perda)",
                  ),
                  no(
                    "provar",
                    "falh|n[ãa]o (?:\\p{L}+ )?(?:respond|alcan|cheg|abr|acess|resolv|sai|naveg|ping|pass)|unreachable|inalcan|sem (?:resposta|rota)|\\berro|100% packet|failure|\\bd[áa] errado",
                  ),
                ],
                fix: "Diga de onde parte cada teste e o que se espera: o trabalho alcança o alvo, e o alvo não alcança o roteador nem a internet.",
              },
              {
                name: "Destruir: o que apagar",
                must: [
                  no(
                    "destruir",
                    "apag|exclu|delet|remov|elimin|descart|destru|unregistervm|\\brm\\b",
                  ),
                  no("destruir", "m[áa]quina|\\bvms?\\b|disco|snapshot|imagem|imagens|alvo|tudo"),
                ],
                fix: "Quais máquinas saem, e o que acontece com os discos, os snapshots e as imagens baixadas?",
              },
            ],
            model:
              "Máquinas: VirtualBox 7.2.\n- trabalho: Debian 13, de onde partem os testes.\n- alvo: Debian 13 com o Juice Shop.\nRede:\n- trabalho: placa 1 em NAT, placa 2 na rede interna lab, 10.66.0.10/24.\n- alvo: placa 1 na rede interna lab, 10.66.0.20/24, sem rota padrão.\nCriar:\n1. Baixar a imagem do Debian 13 do site oficial e conferir o hash com sha256sum.\n2. Instalar as duas máquinas com a placa 1 em NAT. Sem pasta compartilhada.\n3. No alvo, instalar o Docker e baixar o bkimminich/juice-shop.\n4. Desligar e trocar as placas para o que está em Rede.\n5. Escrever os endereços fixos dentro de cada máquina e subir a loja na porta 3000.\n6. Rodar os testes de Provar. Só seguir se todos derem o esperado.\n7. Desligar e tirar o snapshot limpo, com a data no nome.\nProvar:\n- Do trabalho, ping -c 1 10.66.0.20 responde, e curl 10.66.0.20:3000 traz a página.\n- Do alvo, ping -c 1 no roteador de casa falha com Network is unreachable.\n- Do alvo, ping -c 1 8.8.8.8 falha do mesmo jeito.\nDestruir: remover as duas máquinas com os discos e os snapshots, e apagar as imagens baixadas.",
            hints: [
              "Finja que quem vai ler nunca conversou com você. Que pergunta ela faria primeiro?",
              "Em Provar, escreva cada teste em três partes: de onde, para onde, resultado esperado.",
            ],
            explain:
              "A plataforma confere se os pedaços estão no texto. O teste de verdade é entregar a página para alguém, ou para você mesmo no mês que vem, e contar quantas perguntas sobram. A que mais sobra é como o Juice Shop chegou a uma máquina sem internet: ele entra antes, com a placa em NAT, e a placa muda antes do snapshot. O item de destruir evita outra surpresa: máquina vulnerável esquecida, que alguém religa sem saber o que é.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "feche-o-alvo",
    title: "Feche o alvo e prove",
    level: "desafio",
    prompt:
      "Este terminal faz o papel do alvo da abertura, num Linux atual. Ele está com um endereço da rede de casa, 192.168.56.10, e o roteador é 192.168.56.1. Você já escolheu a rede interna no hipervisor, e falta o lado de dentro:\n1. Em `/etc/netplan/50-cloud-init.yaml`, deixe a `eth0` só com o endereço `10.66.0.20/24`: sem rota e sem servidor de nomes. Aplique com `sudo netplan apply`. O arquivo só abre com `sudo`.\n2. Em `/etc/fstab`, desative a linha da pasta compartilhada, do tipo `vboxsf`, sem tocar na linha do disco.\n3. Grave em `~/prova.txt` a resposta de três testes feitos depois do conserto: `ping -c 1` para o roteador, para `8.8.8.8` e para `example.com`. Para a mensagem de erro ir para o arquivo, termine com `>> ~/prova.txt 2>&1`.",
    setup: {
      files: {
        "/etc/netplan/50-cloud-init.yaml": { content: NA_REDE_DE_CASA, mode: "0600" },
        "/etc/fstab": FSTAB,
      },
    },
    goals: [
      {
        name: "O alvo não alcança o roteador de casa nem a internet",
        hint: "`ping -c 1 192.168.56.1` ainda responde? Apagar só a rota corta a internet e deixa a casa ao alcance.",
        check:
          "! ping -c 1 -W 1 192.168.56.1 && ! ping -c 1 -W 1 8.8.8.8 && ! getent hosts example.com",
      },
      {
        name: "A placa continua ligada, só com o endereço 10.66.0.20/24",
        hint: "`ip -br a` precisa mostrar `eth0` em `UP`, com 10.66.0.20/24 e sem o endereço antigo.",
        check:
          "ip -br a show eth0 | grep -Eq '^eth0 +UP +10\\.66\\.0\\.20/24' && ! ip -br a show eth0 | grep -q 192.168.56",
      },
      {
        name: "O arquivo do netplan guarda a mudança para o próximo início",
        hint: "O que se faz com `ip addr` ou `ip route` some ao reiniciar. O arquivo precisa ter o endereço novo, sem `routes` e sem `nameservers`.",
        check:
          "grep -Ehv '^ *#' /etc/netplan/*.yaml > /tmp/np; grep -q '10\\.66\\.0\\.20/24' /tmp/np && ! grep -Eq '192\\.168|routes:|gateway4|nameservers:' /tmp/np && netplan apply && ! ping -c 1 -W 1 192.168.56.1 && ip -br a show eth0 | grep -q '10\\.66\\.0\\.20/24'",
      },
      {
        name: "A pasta compartilhada não monta mais, e o disco continua no `fstab`",
        hint: "Ponha `#` no começo da linha do `vboxsf`, ou apague só ela. A linha do `/` precisa ficar.",
        check: "! grep -Eq '^[^#]*vboxsf' /etc/fstab && grep -Eq '^UUID=[^ ]+ +/ +ext4' /etc/fstab",
      },
      {
        name: "`~/prova.txt` tem os três testes, e nenhum respondeu",
        hint: "Duas linhas com `Network is unreachable` e uma com `name resolution`. Se há `bytes from`, o teste foi feito antes do conserto: apague o arquivo e repita.",
        check:
          "f=/home/ana/prova.txt; [ $(grep -c 'Network is unreachable' $f) -ge 2 ] && grep -q 'example.com: .*name resolution' $f && ! grep -q 'bytes from' $f",
      },
    ],
    solution: [
      "printf 'network:\\n  version: 2\\n  ethernets:\\n    eth0:\\n      addresses:\\n        - 10.66.0.20/24\\n' | sudo tee /etc/netplan/50-cloud-init.yaml",
      "sudo netplan apply",
      "sudo sed -i '/vboxsf/s/^/#/' /etc/fstab",
      "ping -c 1 192.168.56.1 >> ~/prova.txt 2>&1",
      "ping -c 1 8.8.8.8 >> ~/prova.txt 2>&1",
      "ping -c 1 example.com >> ~/prova.txt 2>&1",
      "cat ~/prova.txt",
    ],
    hints: [
      "Comece olhando: `ip -br a`, `ip route`, `sudo cat /etc/netplan/50-cloud-init.yaml` e `cat /etc/fstab`. Depois abra os dois arquivos com `sudo nano`.",
      "No netplan, troque o endereço e apague as linhas de `nameservers:` até o fim. Sobram seis linhas, de `network:` até `- 10.66.0.20/24`. O recuo importa: não mexa nos espaços do começo.",
      "Depois do `sudo netplan apply`, repita três vezes, trocando o destino: `ping -c 1 192.168.56.1 >> ~/prova.txt 2>&1`.",
    ],
    explain:
      "Você fechou o alvo por dentro e guardou a prova. No seu laboratório, a trava que segura é a do hipervisor: quem invade o alvo vira administrador dele e edita o netplan de volta em um minuto. Com a placa na rede interna, pode editar à vontade, porque não existe cabo para casa. Por isso, em casa, troque primeiro o modo da placa, depois acerte o endereço, e repita os testes. O próximo passo é tirar o snapshot limpo.",
  },
  recap: [
    "Alvo na rede interna. NAT só na máquina de trabalho, e bridge fora do laboratório.",
    "NAT impede que entrem. A máquina ainda alcança a internet e a casa.",
    "Imagem sem hash conferido espera em `downloads`. Porta de contêiner começa com `127.0.0.1`.",
    "Isolado é o que falha no teste do roteador, da internet e do nome, e responde só à máquina de trabalho.",
    "Snapshot guarda disco e placas de rede: feche, teste e só então fotografe. Backup é outra coisa.",
    "O laboratório está pronto quando a receita basta para refazer tudo do zero.",
  ],
};
