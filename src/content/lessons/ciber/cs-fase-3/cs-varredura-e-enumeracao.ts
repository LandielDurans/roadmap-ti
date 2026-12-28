import type { Lesson } from "@/domain/lesson";

const ANTES = `# Nmap 7.98 scan initiated Tue Feb 10 22:00:01 2026
Host: 192.168.56.20 (site.lab)\\tStatus: Up
Host: 192.168.56.20 (site.lab)\\tPorts: 22/open/tcp//ssh///, 80/open/tcp//http///, 443/open/tcp//https///\\tIgnored State: closed (65532)
Host: 192.168.56.30 ()\\tPorts: 22/open/tcp//ssh///, 161/open|filtered/udp//snmp///
# Nmap done
`;
const DEPOIS = `# Nmap 7.98 scan initiated Tue Mar 10 22:00:01 2026
Host: 192.168.56.20 (site.lab)\\tPorts: 22/open/tcp//ssh///, 443/open/tcp//https///, 8080/open/tcp//http-proxy///
Host: 192.168.56.30 ()\\tPorts: 22/filtered/tcp//ssh///, 161/open/udp//snmp///
# Nmap done
`;

const AMOSTRA = `

ANTES = """${ANTES}"""
DEPOIS = """${DEPOIS}"""
DONOS = {("192.168.56.20", "22/tcp"): "ana", ("192.168.56.20", "443/tcp"): "bia", ("192.168.56.30", "22/tcp"): "ana"}
for nome, itens in comparar(ANTES, DEPOIS, DONOS).items():
    print(nome, sorted(itens))
`;

export const lesson: Lesson = {
  topicId: "cs-varredura-e-enumeracao",
  opening:
    "São 10h05, e a impressora do financeiro começa a trabalhar sozinha. Sai uma folha, outra, mais trinta, todas com uma linha perdida no alto: `GET / HTTP/1.0`. Ninguém mandou imprimir. No andar de cima, um colega acaba de iniciar a primeira varredura da rede, com todas as opções que achou num tutorial. O que a ferramenta disse para a impressora?",
  goal: "No fim você monta uma varredura dentro do que foi combinado, lê cada estado de porta pelo pacote que o causou, confirma um serviço por um segundo caminho, compara duas varreduras com o inventário e escreve a regra que denuncia a sua.",
  chapters: [
    {
      id: "devagar-e-combinado",
      title: "Devagar, e com quem cuida do aparelho",
      covers: ["cs-varredura-e-enumeracao--ritmo-e-impacto"],
      blocks: [
        {
          k: "texto",
          text: "A impressora fez o trabalho dela. Muitos modelos imprimem qualquer coisa que chegue à porta 9100. Para descobrir que programa atende numa porta, o Nmap manda perguntas de vários protocolos, e uma delas é um pedido de página web. O manual conta esse caso e explica que, por isso, a detecção de versão pula a 9100. O colega tinha ligado a opção que não pula nada.",
        },
        {
          k: "texto",
          text: "Varrer é conversar com desconhecidos. Um servidor moderno nem nota. Uma central telefônica de quinze anos, um relógio de ponto ou um controlador de máquina podem travar com uma conexão que não esperavam. O livro do Nmap diz que quedas são raras e acontecem, e que a detecção de versão e parte dos scripts trazem mais risco do que o SYN simples. Rede industrial só se varre com os responsáveis ao lado e um plano para parar. E qualquer rede, só se for sua ou com autorização por escrito do dono.",
        },
        {
          k: "tabela",
          caption: "As opções que decidem o tamanho da varredura",
          head: ["Opção", "O que faz"],
          rows: [
            ["`-sS`, `-sT`, `-sU`", "SYN, conexão TCP completa, UDP"],
            [
              "`-F`, `-p-`",
              "As 100 portas mais comuns; todas, de 1 a 65535. Sem opção, as 1.000 mais comuns",
            ],
            ["`-T2`, `-T3`", "Ritmo educado, que usa menos banda; ritmo normal, o padrão"],
            ["`-iL alvos.txt`", "Lê os alvos de um arquivo"],
            ["`--excludefile fora.txt`", "Lê o que não pode ser tocado"],
            ["`-oA nome`", "Grava a saída em três formatos: normal, XML e uma linha por máquina"],
          ],
        },
        {
          k: "texto",
          text: "Duas regras antes da primeira execução. Alvo sai de arquivo, e nunca da memória, junto com a lista de exclusão. E toda saída é gravada, inclusive a que deu errado: sem ela não existe comparação no mês que vem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-varredura-combinada",
            title: "A varredura combinada",
            level: "aquecimento",
            prompt:
              "A regra desta noite, assinada pelo dono da rede: varredura SYN, todas as portas TCP, ritmo educado por causa dos aparelhos antigos, e saída gravada nos três formatos. Complete o comando com uma opção em cada espaço, nesta ordem.",
            lang: "bash",
            template: `# tipo, portas, ritmo
sudo nmap {{1}} {{2}} {{3}} \\
  -iL alvos.txt --excludefile fora.txt \\
  {{4}} marco-10`,
            blanks: [
              { accept: ["-sS"] },
              { accept: ["-p-", "-p1-65535", "-p 1-65535"] },
              { accept: ["-T2", "-T 2", "-T polite", "-Tpolite"] },
              { accept: ["-oA"] },
            ],
            hints: [
              "As quatro estão na tabela. Maiúscula e minúscula contam.",
              "Todas as portas é o `-p` com um traço no lugar dos números.",
            ],
            explain:
              "O `sudo` aparece porque montar um SYN à mão exige privilégio. Sem ele, o Nmap usa a conexão completa. O nome do arquivo leva a data, e o comando inteiro vai para o diário. O ritmo também se combina, junto com os alvos: com `-T2`, o Nmap espera 0,4 segundo entre um pacote e outro. Em todas as portas, são mais de 7 horas por máquina: reduza as portas ou divida em várias noites.",
          },
        },
      ],
    },
    {
      id: "ninguem-respondeu",
      title: "Ninguém respondeu. Não tem ninguém?",
      covers: ["cs-varredura-e-enumeracao--descoberta-de-hosts"],
      blocks: [
        {
          k: "texto",
          text: "Antes das portas, o Nmap pergunta quem está ligado, para não gastar tempo com endereço vazio. Na mesma rede local ele usa ARP, e quase nada escapa: a máquina que não responde a ARP não consegue conversar com ninguém ali. Através de um roteador o ARP não passa. Aí a ferramenta tenta um eco ICMP, um SYN na 443, um ACK na 80 e um pedido de hora por ICMP. Um firewall que descarta os quatro faz a máquina parecer desligada.",
        },
        {
          k: "texto",
          text: 'Então "0 hosts up" responde a outra pergunta: ninguém respondeu a estes quatro pacotes, daqui. Há dois jeitos de tirar a dúvida. O `-Pn` pula a descoberta e varre todos os endereços como se estivessem ligados, o que é lento. O melhor é perguntar de outro lugar: a tabela ARP do roteador, o servidor DHCP, o inventário, um colega no mesmo segmento.',
        },
        {
          k: "texto",
          text: "O contrário também engana. Um firewall ou um balanceador pode responder em nome de endereços que não têm nada atrás, e a varredura mostra 256 máquinas onde há doze. Se todas respondem igual, com as mesmas portas e no mesmo tempo, desconfie de um porteiro só.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-rede-vazia",
            title: "A rede vazia",
            level: "pratica",
            prompt:
              "Do escritório, você varre a rede de servidores de outra filial, que fica atrás de um firewall. O alvo e a janela estão combinados. Resultado: 256 endereços, nenhuma máquina ligada. O sistema da filial está funcionando neste momento. O que fazer?",
            options: [
              {
                text: "Escrever no relatório que a filial não expõe nenhuma máquina",
                correct: false,
                feedback:
                  "Você sabe que há ao menos um sistema no ar. O relatório estaria errado e daria uma segurança que ninguém mediu.",
              },
              {
                text: "Trocar o ritmo para o mais rápido e repetir até alguém responder",
                correct: false,
                feedback:
                  "Velocidade não atravessa filtro. Mais pacotes no mesmo firewall só aumentam o ruído e o risco.",
              },
              {
                text: "Pedir o inventário e varrer com `-Pn` só os endereços que constam nele",
                correct: true,
                feedback:
                  "Pular a descoberta em poucos endereços conhecidos custa pouco. O que não responder nem assim entra como filtrado a partir do escritório.",
              },
              {
                text: "Pedir que desliguem o firewall da filial durante o teste",
                correct: false,
                feedback:
                  "Você mediria uma rede que não existe no dia a dia, e abriria a de verdade para todo mundo. Se a pergunta é interna, varra de dentro.",
              },
            ],
            hints: [
              "O que o silêncio prova: que a máquina está desligada ou que a pergunta não chegou?",
              "Procure a opção que usa uma segunda fonte para decidir onde insistir.",
            ],
            explain:
              'O resultado de uma varredura vale para um lugar e uma hora. Escreva os dois no relatório: "a partir do escritório, em 10/03 às 22h". Uma segunda varredura de dentro da filial mostraria outra coisa, e a diferença entre as duas é o que o firewall está fazendo.',
          },
        },
      ],
    },
    {
      id: "seis-estados",
      title: "Seis palavras para uma porta",
      covers: [
        "cs-varredura-e-enumeracao--estados-de-porta",
        "cs-varredura-e-enumeracao--tcp-e-udp",
      ],
      blocks: [
        {
          k: "texto",
          text: "Você já testou portas à mão e viu três respostas: atendeu, recusou, silêncio. A varredura SYN lê as mesmas três. Manda um SYN e espera. SYN-ACK quer dizer `open`. RST quer dizer `closed`: a máquina está lá, e ninguém atende naquela porta. Silêncio depois de algumas tentativas, ou um aviso ICMP de proibido, vira `filtered`. A opção `--reason` mostra o pacote ao lado do estado, e vale usar sempre.",
        },
        {
          k: "comparacao",
          left: {
            title: "SYN (`-sS`)",
            verdict: "neutro",
            text: "Não termina a conexão. É rápida e pesa menos no programa do outro lado, que muitas vezes nem fica sabendo.",
          },
          right: {
            title: "Conexão completa (`-sT`)",
            verdict: "neutro",
            text: "Pede a conexão ao sistema operacional, como um navegador. Não exige privilégio, e tem mais chance de aparecer no log do serviço.",
          },
        },
        {
          k: "texto",
          text: "O UDP não tem aperto de mão, e a leitura muda. Porta fechada devolve um ICMP de porta inalcançável. Se o serviço responde, está aberta. E o silêncio serve para os dois lados: um programa que não entendeu o pacote fica quieto, e um firewall também. O Nmap escreve `open|filtered`, a barra que confessa a dúvida. Uma pergunta no protocolo certo, com `-sV`, costuma resolver.",
        },
        {
          k: "texto",
          text: "Os outros dois estados aparecem pouco. `unfiltered` sai da varredura ACK, que serve para mapear regra de firewall: a porta é alcançável, e não dá para saber se está aberta. `closed|filtered` só sai de uma técnica rara, a varredura idle.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-pacote-voltou",
            title: "Que pacote voltou?",
            level: "aquecimento",
            prompt:
              "Cinco linhas da saída de uma varredura. Ligue cada uma ao que aconteceu na rede.",
            pairs: [
              { left: "`443/tcp open`", right: "Voltou um SYN-ACK" },
              { left: "`8080/tcp closed`", right: "Voltou um RST" },
              {
                left: "`3306/tcp filtered`",
                right: "O SYN foi repetido e ninguém disse nada",
              },
              {
                left: "`161/udp open|filtered`",
                right: "O datagrama saiu, e o silêncio serve para duas explicações",
              },
              {
                left: "`500/udp closed`",
                right: "Voltou um ICMP de porta inalcançável",
              },
            ],
            hints: [
              "Separe primeiro TCP de UDP. RST e SYN-ACK só existem em um deles.",
              "Em TCP o silêncio tem uma leitura só. Em UDP ele tem duas, e o estado traz uma barra.",
            ],
            explain:
              "Repare que `closed` é uma boa notícia para quem procura máquinas: algo respondeu, então o endereço está em uso. E `filtered` não é sinônimo de seguro. Só diz que, dali onde você está, a porta não conversa.",
          },
        },
        {
          k: "texto",
          text: "UDP é lento por um motivo curioso. A resposta de porta fechada é ICMP, e muitos sistemas limitam quantas mandam. O manual do Nmap cita um kernel Linux antigo que envia uma por segundo. A ferramenta percebe e desacelera junto. Por isso ninguém varre tudo: amostre as portas em que mora coisa importante, como DNS na 53, DHCP na 67 e SNMP na 161. O SNMP serve para acompanhar e configurar equipamentos, e muitas vezes entrega a configuração inteira de um.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-dura-o-udp",
            title: "Quanto dura uma varredura UDP completa?",
            level: "aquecimento",
            prompt:
              "Um alvo limita as respostas ICMP a uma por segundo. Você quer testar as 65.536 portas UDP dele, quase todas fechadas, uma por segundo. Quantas horas isso leva? Responda com uma casa depois da vírgula.",
            answer: 18.2,
            tolerance: 0.1,
            unit: "horas",
            hints: ["Uma hora tem 3.600 segundos.", "65.536 dividido por 3.600."],
            explain:
              'Mais de 18 horas, para uma máquina. As cem portas mais comuns levam menos de dois minutos no mesmo ritmo. No relatório, escreva qual amostra você fez: "UDP: 100 portas mais comuns" é honesto, e "UDP: nada encontrado" engana.',
          },
        },
      ],
    },
    {
      id: "o-nome-que-a-ferramenta-chutou",
      title: "O nome que a ferramenta chutou",
      covers: [
        "cs-varredura-e-enumeracao--versao-e-scripts",
        "cs-varredura-e-enumeracao--enumerar-por-servico",
      ],
      blocks: [
        {
          k: "texto",
          text: "Sem detecção de versão, a coluna de serviço é só uma tabela: o Nmap olha o número da porta e escreve o nome registrado para ela. Um SSH na porta 2222 sai como `EtherNetIP-1`, um protocolo industrial. Imagine esse nome num relatório para o diretor.",
        },
        {
          k: "texto",
          text: "Com `-sV` ele conversa e compara a resposta com uma base de milhares de padrões. Acerta muito mais, e ainda pode errar: o programa mostra a versão que quiser, e distribuições como Debian e Ubuntu corrigem falhas sem mudar o número que aparece. Trate o resultado como hipótese. O segundo caminho é falar com o serviço você mesmo, ou olhar no próprio servidor que programa está na porta.",
        },
        {
          k: "texto",
          text: "Com o nome certo na mão começa a enumeração, que é perguntar a cada serviço o que ele conta a quem não se identificou. Pare na resposta. Se a pasta abre sem senha, liste os nomes e anote; baixar os arquivos já é outra etapa, com outra autorização.",
        },
        {
          k: "tabela",
          caption: "Três perguntas para cada serviço, e um exemplo do que perguntar primeiro",
          head: ["Serviço", "Quem entra sem senha?", "O que revela?", "Que versão é?"],
          rows: [
            [
              "Web",
              "Painel ou pasta aberta?",
              "Título, cabeçalho, listagem de arquivos",
              "Cabeçalho `Server`",
            ],
            ["Arquivos", "Acesso anônimo?", "Nomes de pastas e de contas", "Resposta de abertura"],
            [
              "Correio",
              "Aceita mandar por qualquer um?",
              "Nome interno da máquina",
              "Linha de boas-vindas",
            ],
            ["Banco", "Conta padrão ativa?", "Nomes de bancos", "Mensagem inicial"],
            ["DNS", "Entrega a zona inteira?", "Nomes internos", "Consulta de versão"],
            ["Gestão", "Senha de fábrica?", "Modelo do equipamento", "Tela de entrada"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "confirme-os-nomes",
            title: "Confirme os três nomes",
            level: "pratica",
            prompt:
              "Uma varredura sem detecção de versão deu estes nomes ao seu servidor de laboratório: `2222 EtherNetIP-1`, `8009 ajp13` e `9100 jetdirect`, que é porta de impressora. Você está dentro do servidor. Descubra o que há de verdade e grave em `~/servicos.txt` quatro linhas:\n- `2222:`, `8009:` e `9100:`, cada uma com o nome do programa que atende a porta, como o `ss` mostra;\n- `sem-senha:` a porta que entrega uma lista de arquivos a qualquer um que peça.\nFale com as portas também por fora: `nc -w1 localhost PORTA < /dev/null` mostra a linha de boas-vindas, e `curl localhost:PORTA` faz um pedido web.",
            setup: {
              files: {
                "/srv/http/9100/index.html":
                  '# HELP node_cpu_seconds_total Seconds the CPUs spent in each mode.\nnode_cpu_seconds_total{cpu="0",mode="idle"} 81234.5\n',
                "/srv/http/8009/index.html":
                  '<title>Directory listing for /</title>\n<li><a href="folha-marco.csv">folha-marco.csv</a></li>\n<li><a href="senhas-antigas.txt">senhas-antigas.txt</a></li>\n',
              },
              ports: [
                { proto: "tcp", port: 2222, process: "sshd" },
                { proto: "tcp", port: 8009, process: "python3" },
                { proto: "tcp", port: 9100, process: "node_exporter" },
              ],
            },
            goals: [
              {
                name: "A 2222 está com o programa certo",
                check:
                  "grep -qxE '2222: *sshd *' /home/ana/servicos.txt && [ \"$(grep -c '^2222:' /home/ana/servicos.txt)\" = 1 ]",
                hint: "`sudo ss -tlnp` mostra o programa entre aspas, na última coluna. Sem o `sudo`, ela fica vazia.",
              },
              {
                name: "A 8009 está com o programa certo",
                check:
                  "grep -qxE '8009: *python3 *' /home/ana/servicos.txt && [ \"$(grep -c '^8009:' /home/ana/servicos.txt)\" = 1 ]",
                hint: "Anote o programa que está rodando, e não o nome que a varredura chutou.",
              },
              {
                name: "A 9100 está com o programa certo",
                check:
                  "grep -qxE '9100: *node_exporter *' /home/ana/servicos.txt && [ \"$(grep -c '^9100:' /home/ana/servicos.txt)\" = 1 ]",
                hint: "Não há impressora nenhuma. `sudo ss -tlnp | grep 9100` diz quem é.",
              },
              {
                name: "A porta que entrega arquivos está apontada",
                check:
                  "grep -qxE 'sem-senha: *8009 *' /home/ana/servicos.txt && [ \"$(grep -c '^sem-senha:' /home/ana/servicos.txt)\" = 1 ]",
                hint: "Faça `curl localhost:PORTA` nas que falam web e leia a resposta. Uma mostra medidas, a outra mostra nomes de arquivo.",
              },
            ],
            solution: [
              "sudo ss -tlnp",
              "nc -w1 localhost 2222 < /dev/null",
              "curl localhost:8009",
              "curl localhost:9100",
              "printf '2222: sshd\\n8009: python3\\n9100: node_exporter\\nsem-senha: 8009\\n' > ~/servicos.txt",
            ],
            hints: [
              "Comece por dentro: `sudo ss -tlnp` lista porta e programa.",
              "Depois converse: `nc -w1 localhost 2222 < /dev/null` devolve `SSH-2.0-OpenSSH...`. As outras duas falam web.",
              "Grave com `nano ~/servicos.txt`: uma linha por porta e a última com `sem-senha:`.",
            ],
            explain:
              "Os três rótulos estavam errados, e o relatório falaria de uma impressora e de um controlador industrial que não existem. A 9100 é usada pelas impressoras e também pelo coletor de métricas do Prometheus. O achado de verdade era a 8009: alguém abriu um servidor de arquivos de teste e esqueceu, com uma folha de pagamento dentro.",
          },
        },
        {
          k: "texto",
          text: "O Nmap também roda scripts, separados em categorias. O `-sC` usa a categoria `default`, e o manual avisa que alguns dela são considerados intrusivos. `safe` reúne os que não foram feitos para derrubar nem explorar. `intrusive`, `brute`, `dos` e `exploit` podem travar conta, encher disco ou parar o serviço. A categoria de cada script está na documentação dele: leia antes de rodar, e combine antes o que não for `safe`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-versao-e-vulneravel",
            title: "A versão é vulnerável, diz a ferramenta",
            level: "pratica",
            prompt:
              "A detecção mostra `nginx 1.24.0 (Ubuntu)`. Uma busca diz que a 1.24.0 tem uma falha corrigida só na 1.25. No servidor, `dpkg -l nginx` responde `1.24.0-2ubuntu7.5`. O que vai para o relatório?",
            options: [
              {
                text: "Falha confirmada: a versão instalada é anterior à corrigida",
                correct: false,
                feedback:
                  "O Ubuntu aplica a correção na versão que já distribui. O 1.24.0 continua no nome mesmo depois do conserto.",
              },
              {
                text: "Nada: a ferramenta costuma errar e o servidor é do Ubuntu",
                correct: false,
                feedback:
                  "Também é um palpite. A correção pode não ter saído ainda, ou o pacote pode estar parado há meses.",
              },
              {
                text: "Só depois de ver no aviso do Ubuntu em que pacote a falha foi fechada",
                correct: true,
                feedback:
                  "O fim do número, `2ubuntu7.5`, é o que se compara. O aviso da distribuição diz a partir de qual pacote a falha está corrigida.",
              },
              {
                text: "Falha provável, com nota crítica por prudência, para o cliente decidir",
                correct: false,
                feedback:
                  "Você tem como descobrir em cinco minutos. Mandar a dúvida com nota alta gasta a confiança do cliente no resto do relatório.",
              },
            ],
            hints: [
              "Quem fez este pacote: o projeto nginx ou o Ubuntu?",
              "Que parte do número só existe na distribuição?",
            ],
            explain:
              "Isso se chama correção portada: a distribuição leva o conserto para a versão antiga e mantém o número, para não quebrar quem depende dela. É a maior fonte de falso positivo em varredura de Linux. O contrário também acontece, quando alguém esconde a versão e a falha continua lá.",
          },
        },
      ],
    },
    {
      id: "porta-nova-sem-dono",
      title: "Porta nova sem dono",
      covers: ["cs-varredura-e-enumeracao--registro-e-comparacao"],
      blocks: [
        {
          k: "texto",
          text: "Uma varredura sozinha mostra uma lista. Duas mostram movimento. Compare a de hoje com a do mês passado e com o inventário, porque cada comparação responde a uma coisa: o que mudou, e o que ninguém assumiu. O `ndiff`, que acompanha o Nmap, compara dois arquivos XML. Para comparar com o inventário, um roteiro seu resolve.",
        },
        {
          k: "texto",
          text: "Guarde junto da saída o que ela não conta sozinha: de que máquina partiu, quem autorizou, a que horas começou e terminou. Se um serviço caiu às 22h40, é esse registro que mostra se foi você. O arquivo lista a rede inteira, então fica na mesma pasta cifrada do relatório.",
        },
        {
          k: "texto",
          text: "Compare coisas iguais. Se em fevereiro você varreu cem portas e em março todas, metade das novidades é só alcance maior. Mesmo comando, mesma origem, mesmo horário. E a porta que sumiu também conta uma história: pode ser serviço desligado, firewall novo ou máquina que caiu sem ninguém perceber.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-que-pede-explicacao",
            title: "O que pede explicação hoje?",
            level: "pratica",
            prompt:
              "As duas varreduras usaram o mesmo comando, de dentro da mesma rede. Marque as linhas de março que trazem algo que ninguém assumiu: porta ou máquina que não está no inventário.",
            lang: "texto",
            code: `INVENTÁRIO
192.168.56.20 | 22, 443 | site | Bia
192.168.56.30 | 22, 5432 | banco | Davi
192.168.56.35 | 22, 445 | arquivos | Davi
FEVEREIRO
192.168.56.20 | 22, 443
192.168.56.30 | 22
192.168.56.35 | 22, 445, 8000
MARÇO
192.168.56.20 | 22, 443, 8443
192.168.56.30 | 22, 5432
192.168.56.35 | 22, 445, 8000
192.168.56.41 | 22`,
            lines: [10, 12, 13],
            hints: [
              "Compare março com o inventário, e não só com fevereiro.",
              "A 5432 é nova em março, e está no inventário. A 8000 não é nova. Está?",
            ],
            explain:
              "A 8443 e a máquina 41 apareceriam em qualquer comparação com o mês passado. A 8000 não: estava aberta em fevereiro, ninguém perguntou, e a comparação a trata como normal. É para isso que serve o inventário. A 5432 fez o caminho contrário: o banco voltou ao que devia ser, e vale saber por que estava fora em fevereiro.",
          },
        },
      ],
    },
    {
      id: "vista-do-outro-lado",
      title: "A sua varredura, vista do outro lado",
      covers: ["cs-varredura-e-enumeracao--detectar-varredura"],
      blocks: [
        {
          k: "texto",
          text: "Quem defende não vê o Nmap. Vê conexões. Uma origem que toca oitenta portas da mesma máquina em meio minuto não está usando nada. É a varredura vertical. Uma origem que toca a porta 445 de oitenta máquinas é a horizontal, comum quando algo infectado procura o próximo. As duas têm a mesma marca: muitos destinos, poucos bytes.",
        },
        {
          k: "texto",
          text: "O firewall já anota o que negou, o Zeek e o Suricata trazem detecção pronta, e a conta por trás é simples: destinos diferentes por origem, numa janela de tempo. O difícil é o limite. Um monitoramento toca as mesmas dez portas o dia inteiro, e um servidor de impressão fala com cinquenta máquinas. Meça o normal antes de escolher o número.",
        },
        {
          k: "texto",
          text: "Combine a sua varredura com quem cuida dos alertas, ou faça surpresa de propósito, com o dono sabendo. Nos dois casos, pergunte no dia seguinte: vocês viram? Se ninguém viu oitenta portas em meio minuto, isso também é achado do relatório, e às vezes o mais importante.",
        },
        {
          k: "texto",
          text: "Percebeu uma de fora? Bloquear o endereço vale pouco, porque ele muda em um minuto. O MITRE ATT&CK, na técnica de descoberta de serviços, recomenda fechar portas e serviços desnecessários, separar a rede em partes e usar detecção de intrusão. A varredura que não acha nada não precisa ser bloqueada. A de dentro é outra conversa: uma estação do financeiro varrendo a rede é incidente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "quem-esta-varrendo",
            title: "Quem está varrendo?",
            level: "pratica",
            runtime: "python",
            prompt:
              "Escreva `quem_varre(conexoes, limite, janela)`. Cada conexão é `(segundo, origem, destino, porta)`, e a lista pode vir fora de ordem. Devolva um dicionário da origem para o conjunto do que ela fez:\n- `portas`: tocou `limite` portas diferentes, ou mais, do mesmo destino;\n- `maquinas`: tocou a mesma porta em `limite` destinos diferentes, ou mais.\nSó conta o que coube numa janela: entre a primeira e a última dessas conexões passam no máximo `janela` segundos. Repetir a mesma porta não soma. Quem não varreu não aparece.",
            starter: `def quem_varre(conexoes, limite, janela):
    portas = {}
    for segundo, origem, destino, porta in conexoes:
        portas.setdefault(origem, []).append(porta)
    return {o: {"portas"} for o, lista in portas.items() if len(lista) >= limite}


LOG = [(i, "192.0.2.9", "192.168.56.20", 20 + i) for i in range(6)]
LOG += [(i * 60, "192.168.56.5", "192.168.56.20", 443) for i in range(9)]
LOG += [(i, "192.168.56.77", f"192.168.56.{i}", 445) for i in range(1, 7)]
print(quem_varre(LOG, 5, 30))
`,
            solution: `def muitos(eventos, limite, janela):
    """Há \`limite\` alvos diferentes em alguma janela que começa num evento?"""
    for inicio, _ in eventos:
        vistos = {alvo for t, alvo in eventos if inicio <= t <= inicio + janela}
        if len(vistos) >= limite:
            return True
    return False


def quem_varre(conexoes, limite, janela):
    por_destino, por_porta = {}, {}
    for segundo, origem, destino, porta in conexoes:
        por_destino.setdefault((origem, destino), []).append((segundo, porta))
        por_porta.setdefault((origem, porta), []).append((segundo, destino))
    achados = {}
    for nome, grupos in (("portas", por_destino), ("maquinas", por_porta)):
        for (origem, _), eventos in grupos.items():
            if muitos(eventos, limite, janela):
                achados.setdefault(origem, set()).add(nome)
    return achados


LOG = [(i, "192.0.2.9", "192.168.56.20", 20 + i) for i in range(6)]
LOG += [(i * 60, "192.168.56.5", "192.168.56.20", 443) for i in range(9)]
LOG += [(i, "192.168.56.77", f"192.168.56.{i}", 445) for i in range(1, 7)]
print(quem_varre(LOG, 5, 30))
`,
            setup: `def _d(r):
    return {k: sorted(v) for k, v in r.items()}
`,
            tests: [
              {
                name: "muitas portas do mesmo destino é varredura de portas",
                expr: `_d(quem_varre([(i, "a", "x", p) for i, p in enumerate([22, 80, 443])], 3, 10))`,
                expect: "{'a': ['portas']}",
              },
              {
                name: "a mesma porta em muitas máquinas é varredura de máquinas",
                hint: "Agrupe também por origem e porta, e conte destinos.",
                expr: `_d(quem_varre([(i, "a", d, 445) for i, d in enumerate("xyz")], 3, 10))`,
                expect: "{'a': ['maquinas']}",
              },
              {
                name: "insistir na mesma porta não é varredura",
                hint: "Conte portas diferentes: use um conjunto, e não uma lista.",
                expr: `_d(quem_varre([(i, "a", "x", 443) for i in range(50)], 3, 100))`,
                expect: "{}",
              },
              {
                name: "portas de destinos diferentes não se somam",
                hint: "Três conexões, cada uma para uma máquina e uma porta diferente, são uso comum. Agrupe por origem e destino.",
                expr: `_d(quem_varre([(1, "a", "x", 22), (2, "a", "y", 80), (3, "a", "z", 443)], 3, 10))`,
                expect: "{}",
              },
              {
                name: "origens diferentes não se somam",
                expr: `_d(quem_varre([(1, "a", "x", 22), (2, "b", "x", 80), (3, "c", "x", 443)], 3, 10))`,
                expect: "{}",
              },
              {
                name: "a janela vale até o limite exato, em qualquer ponto do log",
                hint: "A janela pode começar em qualquer conexão. Teste `t <= inicio + janela`.",
                expr: `[_d(quem_varre([(0, "a", "x", 1), (100, "a", "x", 2), (105, "a", "x", 3), (f, "a", "x", 4)], 3, 10)) for f in (110, 111)]`,
                expect: "[{'a': ['portas']}, {}]",
              },
              {
                name: "a porta repetida antes ou depois não esconde a varredura",
                hint: "Guarde todas as vezes de cada porta, e não só a primeira ou a última.",
                expr: `[_d(quem_varre([(t, "a", "x", p) for t, p in l], 3, 10)) for l in ([(0, 1), (100, 1), (101, 2), (102, 3)], [(0, 1), (1, 2), (2, 3), (100, 1)])]`,
                expect: "[{'a': ['portas']}, {'a': ['portas']}]",
              },
              {
                name: "a janela vale também para as máquinas",
                hint: "Três máquinas em 200 segundos não cabem numa janela de 10.",
                expr: `_d(quem_varre([(0, "a", "x", 445), (100, "a", "y", 445), (200, "a", "z", 445)], 3, 10))`,
                expect: "{}",
              },
              {
                name: "log fora de ordem dá o mesmo resultado",
                expr: `_d(quem_varre([(9, "a", "x", 3), (1, "a", "x", 1), (5, "a", "x", 2)], 3, 8))`,
                expect: "{'a': ['portas']}",
              },
              {
                name: "quem fez as duas coisas aparece com as duas",
                expr: `_d(quem_varre([(i, "a", d, p) for i, (d, p) in enumerate([("x", 1), ("x", 2), ("y", 1), ("y", 2)])], 2, 10))`,
                expect: "{'a': ['maquinas', 'portas']}",
              },
            ],
            hints: [
              "São duas contagens com a mesma forma: portas por (origem, destino) e destinos por (origem, porta).",
              "Para cada evento, olhe os que caem entre ele e ele mais `janela`, e conte os alvos diferentes com um conjunto.",
              "Escreva uma função `muitos(eventos, limite, janela)` e use nas duas contagens.",
            ],
            explain:
              "O começo da regra acusava o monitoramento, que bate na 443 a cada minuto, e não via a estação que procura a 445. Uma varredura lenta ainda passa: uma porta por hora não cabe em janela nenhuma de segundos. Para ela, use uma segunda regra, com janela de um dia e limite maior, e aceite que parte do trabalho é ter menos portas para achar.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "a-varredura-do-mes",
    title: "A varredura do mês, com dono",
    level: "desafio",
    runtime: "python",
    prompt:
      "Transforme duas saídas do Nmap numa lista de perguntas. O formato é o de uma linha por máquina, gravado pelo `-oA` no arquivo `.gnmap`: depois de `Host:` vem o endereço, e depois de `Ports:` vêm as portas separadas por vírgula, com os campos `número/estado/protocolo/...`. Os trechos da linha são separados por tabulação.\n- `abertas(texto)`: conjunto de pares `(endereço, porta)`, com a porta no formato `'22/tcp'`. Só o estado `open` conta. Linhas que começam com `#` e linhas sem `Ports:` são puladas.\n- `comparar(antes, depois, inventario)`: dicionário com quatro conjuntos desses pares. `novas`: abertas agora e não antes. `fecharam`: abertas antes e não agora. `sem_dono`: abertas agora e fora do inventário. `faltando`: no inventário e não abertas agora.\nO inventário é um dicionário do par para o nome do dono.",
    starter: `def abertas(texto):
    pares = set()
    for linha in texto.splitlines():
        if "open" in linha:
            endereco = linha.split()[1]
            pares.add((endereco, "22/tcp"))
    return pares


def comparar(antes, depois, inventario):
    return {"novas": set(), "fecharam": set(), "sem_dono": set(), "faltando": set()}
${AMOSTRA}`,
    solution: `def abertas(texto):
    pares = set()
    for linha in texto.splitlines():
        if not linha.startswith("Host:") or "Ports:" not in linha:
            continue
        endereco = linha.split()[1]
        portas = linha.split("Ports:", 1)[1].split("\\t")[0]
        for porta in portas.split(","):
            campos = porta.strip().split("/")
            if len(campos) >= 3 and campos[1] == "open":
                pares.add((endereco, f"{campos[0]}/{campos[2]}"))
    return pares


def comparar(antes, depois, inventario):
    a, d, donos = abertas(antes), abertas(depois), set(inventario)
    return {"novas": d - a, "fecharam": a - d, "sem_dono": d - donos, "faltando": donos - d}
${AMOSTRA}`,
    setup: `def _h(ip, portas, nome=""):
    return f"Host: {ip} ({nome})\\tPorts: {portas}\\tIgnored State: closed (995)\\n"


def _s(r):
    return {k: sorted(r[k]) for k in ("novas", "fecharam", "sem_dono", "faltando")}
`,
    tests: [
      {
        name: "lê endereço, porta e protocolo",
        hint: "Cada porta tem campos separados por barra: número, estado, protocolo. Junte o primeiro com o terceiro.",
        expr: `sorted(abertas(_h("10.0.0.5", "22/open/tcp//ssh///, 53/open/udp//domain///", "a.lab")))`,
        expect: "[('10.0.0.5', '22/tcp'), ('10.0.0.5', '53/udp')]",
      },
      {
        name: "filtrada, fechada e a que tem dúvida não contam como abertas",
        hint: "Compare o estado inteiro com `open`. A palavra também aparece dentro de `open|filtered`.",
        expr: `sorted(abertas(_h("10.0.0.5", "22/filtered/tcp//ssh///, 80/closed/tcp//http///, 161/open|filtered/udp//snmp///, 443/open/tcp//https///")))`,
        expect: "[('10.0.0.5', '443/tcp')]",
      },
      {
        name: "comentário, linha de estado e máquina sem porta aberta não atrapalham",
        hint: "Pule o que não tem `Ports:`. O comentário pode trazer qualquer palavra.",
        expr: `sorted(abertas("# Ports: 22/open/tcp//x///\\nHost: 10.0.0.5 ()\\tStatus: Up\\n\\n" + _h("10.0.0.6", "80/closed/tcp//http///")))`,
        expect: "[]",
      },
      {
        name: "o que abriu e o que fechou desde a última vez",
        hint: "Diferença de conjuntos nos dois sentidos: `d - a` e `a - d`.",
        expr: `(lambda r: (sorted(r["novas"]), sorted(r["fecharam"])))(comparar(_h("10.0.0.5", "22/open/tcp//ssh///, 80/open/tcp//http///"), _h("10.0.0.5", "22/open/tcp//ssh///, 8080/open/tcp//x///"), {}))`,
        expect: "([('10.0.0.5', '8080/tcp')], [('10.0.0.5', '80/tcp')])",
      },
      {
        name: "porta antiga e sem dono continua sendo cobrada",
        hint: "`sem_dono` compara o que está aberto agora com o inventário, e não com a varredura anterior.",
        expr: `_s(comparar(_h("10.0.0.5", "8000/open/tcp//x///"), _h("10.0.0.5", "8000/open/tcp//x///"), {("10.0.0.5", "22/tcp"): "ana"}))`,
        expect:
          "{'novas': [], 'fecharam': [], 'sem_dono': [('10.0.0.5', '8000/tcp')], 'faltando': [('10.0.0.5', '22/tcp')]}",
      },
      {
        name: "a mesma porta em outra máquina ou em outro protocolo é outra coisa",
        expr: `_s(comparar(_h("10.0.0.5", "53/open/tcp//domain///"), _h("10.0.0.5", "53/open/udp//domain///") + _h("10.0.0.50", "53/open/tcp//domain///"), {("10.0.0.5", "53/udp"): "bia"}))`,
        expect:
          "{'novas': [('10.0.0.5', '53/udp'), ('10.0.0.50', '53/tcp')], 'fecharam': [('10.0.0.5', '53/tcp')], 'sem_dono': [('10.0.0.50', '53/tcp')], 'faltando': []}",
      },
    ],
    hints: [
      "Faça `abertas` primeiro e confira com um `print` antes de comparar.",
      "`linha.split('Ports:', 1)[1].split('\\t')[0]` deixa só a lista de portas. Depois divida por vírgula e por barra.",
      "Com três conjuntos, `a`, `d` e `donos`, as quatro respostas são quatro subtrações.",
    ],
    explain:
      "No exemplo, a 8080 apareceu sem dono, a 80 fechou, e o SSH da 30 ficou filtrado: alguém mexeu no firewall, ou a máquina está para sumir. A 161 passou de dúvida a aberta. Cada par vira uma pergunta com nome e prazo. O manual do Nmap marca este formato como antigo e recomenda o XML para uso sério, com a mesma lógica.",
  },
  recap: [
    "Alvo e exclusão saem de arquivo, o ritmo cabe no aparelho mais frágil e toda saída fica guardada.",
    "Silêncio diz que ninguém respondeu daqui. Use uma segunda fonte antes de escrever que não existe.",
    "SYN-ACK é aberta, RST é fechada, silêncio é filtrada. Em UDP o silêncio deixa a dúvida `open|filtered`.",
    "Nome de serviço e versão são hipóteses. Converse com a porta ou olhe no servidor.",
    "Compare com a varredura anterior e com o inventário. Porta sem dono é achado, mesmo que seja velha.",
    "Muitos destinos diferentes por origem em pouco tempo denunciam a varredura. Ter pouco para achar ajuda mais que bloquear.",
  ],
};
