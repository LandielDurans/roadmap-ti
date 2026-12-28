import type { Lesson } from "@/domain/lesson";

// Conferido em: RFC 9293 (TCP), RFC 768 (UDP), RFC 791 (TTL), RFC 1918 (faixas privadas), RFC 2131 (DHCP) e
// RFC 4862 (SLAAC); código do lwIP, a pilha de rede do ESP32 (saída sem gateway); referência de filtros do
// Wireshark. As rotas foram conferidas com `ip route get`. A captura foi feita entre duas interfaces
// virtuais, com um pacote perdido de propósito.
const REGRA_SSH = "(192\\.168\\.56\\.10 )?(22(/tcp)?|OpenSSH)( \\(v6\\)| on eth0)* +(ALLOW|LIMIT) ";
const REGRA_SENSORES =
  "(192\\.168\\.56\\.10 )?8080(/tcp)?( on eth0)? +ALLOW +192\\.168\\.56\\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])/26";

// No ufw vale a primeira regra que pega o pacote: um DENY acima da liberação tranca quem deveria entrar.
const PRIMEIRA = (porta: string, regra: string) =>
  `ufw status | grep -E '^(${regra}|(192\\.168\\.56\\.10 )?(${porta}|Anywhere)( on eth0)? +(DENY|REJECT) +(Anywhere|192\\.168\\.))' | head -n 1 | grep -Eq '^${regra}'`;

export const lesson: Lesson = {
  topicId: "redes-de-computadores",
  opening:
    "Bancada sem internet: um ESP32 e um Raspberry Pi no mesmo ponto de acesso, a um palmo um do outro. O ESP32 é o 192.168.10.77/26. O Pi é o 192.168.10.20/24. O Pi manda um `ping`, o ESP32 recebe, e nenhuma resposta volta. O sinal está ótimo e reiniciar não adianta. Onde a resposta foi parar?",
  goal: "No fim você calcula quanto custa mandar uma leitura, decide para quem um aparelho entrega cada pacote, segue uma tabela de rotas, acha numa captura o pacote que se perdeu, ordena o caminho do ESP32 até um servidor, monta um servidor TCP, fecha as portas que sobram e remonta mensagens que chegam em pedaços.",
  chapters: [
    {
      id: "um-envelope-dentro-do-outro",
      title: "Um envelope dentro do outro",
      covers: ["redes-de-computadores--modelos-osi-e-tcp-ip"],
      blocks: [
        {
          k: "texto",
          text: "O sensor quer mandar sete bytes: `T=24.5` e uma quebra de linha. Eles não viajam sozinhos. O TCP põe um cabeçalho com as portas e a contagem dos bytes. O IP põe outro, com os endereços de origem e destino. O enlace, que é o Wi-Fi ou o cabo, põe o último, com o endereço da placa vizinha. Quem recebe abre na ordem inversa.",
        },
        {
          k: "diagrama",
          caption: "Os 73 bytes de uma leitura de 7, numa captura de verdade",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Aplicação: 7 bytes", text: "T=24.5 e a quebra de linha" },
              {
                label: "Transporte, TCP: mais 32",
                text: "Segmento. Portas, sequência e confirmação",
              },
              { label: "Rede, IP: mais 20", text: "Pacote. Endereços IP e TTL" },
              { label: "Enlace, Ethernet: mais 14", text: "Quadro. Endereços MAC" },
            ],
          },
        },
        {
          k: "texto",
          text: "Esse é o modelo TCP/IP, de quatro camadas. O modelo OSI conta sete, porque separa o meio físico e divide a aplicação em três. Você vai ouvir os números dele: camada 2 é enlace, 3 é rede, 4 é transporte. A utilidade é prática. Cada camada tem o seu defeito, e se procura de baixo para cima.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-preco-do-envelope",
            title: "O preço do envelope",
            level: "aquecimento",
            prompt:
              "O sensor manda 60 leituras de 7 bytes por minuto, cada uma no seu quadro de 73 bytes. Você muda o firmware para juntar as 60 num envio só, com um cabeçalho só. Contando só esses quadros, sem as confirmações, quantos bytes por minuto deixam de ir ao ar?",
            answer: 3894,
            tolerance: 0,
            unit: "bytes",
            hints: [
              "Quanto do quadro de 73 é cabeçalho?",
              "Antes: 60 × 73. Depois: um cabeçalho e 60 × 7.",
            ],
            explain:
              "São 66 bytes de cabeçalho por quadro, e 59 deles somem: 59 × 66 = 3.894. De 4.380 bytes sobram 486. Num aparelho a bateria isso conta em dobro, porque o rádio também fica menos tempo ligado. O preço é a leitura chegar até um minuto atrasada.",
          },
        },
      ],
    },
    {
      id: "vizinho-ou-forasteiro",
      title: "Vizinho ou forasteiro?",
      covers: ["redes-de-computadores--ipv4-e-sub-redes", "redes-de-computadores--ethernet-e-arp"],
      blocks: [
        {
          k: "texto",
          text: "Antes de mandar qualquer coisa, o aparelho faz uma pergunta: esse endereço é da minha rede? O número depois da barra responde. `/24` quer dizer que os 24 primeiros bits são o nome da rede, e os 8 que sobram, o aparelho. `/26` deixa só 6 bits para o aparelho, e a rede se divide em blocos de 64 endereços: 0 a 63, 64 a 127, e assim por diante.",
        },
        {
          k: "texto",
          text: "Em cada bloco, o primeiro endereço é o nome da rede e o último é o de broadcast, que fala com todos. O 77 cai no bloco de 64 a 127, então pode usar de 65 a 126. As casas e bancadas usam as faixas privadas: `10.0.0.0/8`, `172.16.0.0/12` e `192.168.0.0/16`.",
        },
        {
          k: "texto",
          text: "Se o destino é vizinho, falta o endereço da placa dele, o MAC. O ARP pergunta a todos: quem tem o 192.168.10.20? O dono responde, e o switch ou o ponto de acesso entrega o quadro direto. O MAC só serve ali dentro, e nenhum roteador o leva adiante. Se o destino é de fora, a pergunta do ARP é outra: quem tem o IP do gateway? O pacote vai para o roteador, com o IP de destino intacto.",
        },
        {
          k: "texto",
          text: "Em Python, o módulo `ipaddress` faz essa conta com os bits. `ip_interface` guarda o endereço junto com a barra, `.network` devolve a rede inteira, e `in` responde se um endereço está nela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "por-quem-o-arp-pergunta",
            title: "Por quem o ARP pergunta",
            level: "pratica",
            prompt:
              "`pergunta(meu, destino, gateway)` recebe o endereço do aparelho com a barra, o destino e o gateway, que pode ser `None`. Devolve o IP pelo qual o ARP vai perguntar: o do destino, se for vizinho, ou o do gateway. A versão abaixo só compara os três primeiros números. Conserte.",
            starter: `import ipaddress

def pergunta(meu, destino, gateway):
    if meu.split(".")[:3] == destino.split(".")[:3]:
        return destino
    return gateway
`,
            solution: `import ipaddress

def pergunta(meu, destino, gateway):
    rede = ipaddress.ip_interface(meu).network
    if ipaddress.ip_address(destino) in rede:
        return destino
    return gateway
`,
            tests: [
              {
                name: "o ESP32 da abertura, sem gateway",
                hint: "O 20 não está no bloco de 64 a 127.",
                expr: 'pergunta("192.168.10.77/26", "192.168.10.20", None)',
                expect: "None",
              },
              {
                name: "o Pi da abertura",
                expr: 'pergunta("192.168.10.20/24", "192.168.10.77", None)',
                expect: "'192.168.10.77'",
              },
              {
                name: "o ESP32 fala com um vizinho do mesmo bloco",
                expr: 'pergunta("192.168.10.77/26", "192.168.10.100", "192.168.10.65")',
                expect: "'192.168.10.100'",
              },
              {
                name: "terceiro número diferente e ainda vizinho",
                hint: "Um `/22` junta quatro valores do terceiro número: aqui, de 4 a 7.",
                expr: 'pergunta("10.0.4.9/22", "10.0.7.200", "10.0.4.1")',
                expect: "'10.0.7.200'",
              },
              {
                name: "logo depois do fim do bloco já é forasteiro",
                hint: "O `/22` de 10.0.4.9 vai de 10.0.4.0 a 10.0.7.255.",
                expr: '[pergunta("10.0.4.9/22", d, "10.0.4.1") for d in ("10.0.8.1", "10.0.3.255")]',
                expect: "['10.0.4.1', '10.0.4.1']",
              },
              {
                name: "servidor na internet",
                expr: 'pergunta("192.168.10.20/24", "203.0.113.9", "192.168.10.1")',
                expect: "'192.168.10.1'",
              },
            ],
            hints: [
              '`ipaddress.ip_interface("192.168.10.77/26").network` devolve a rede inteira.',
              "Um `ip_address` pode ser procurado dentro da rede com `in`.",
            ],
            explain:
              "Está aí a resposta que sumiu. Para o Pi, com `/24`, os dois são vizinhos: ele pergunta e entrega. Para o ESP32, com `/26`, o Pi é forasteiro, e sem gateway não há para quem entregar. Na pilha de rede que o ESP32 usa, a lwIP, o envio falha com erro de rota, e o pacote não sai. A comunicação precisa que os dois lados concordem.",
          },
        },
        {
          k: "terminal",
          title: "O mesmo erro, num Linux com o endereço do ESP32",
          lines: [
            { cmd: "ip route" },
            { out: "192.168.10.64/26 dev eth0 proto kernel scope link src 192.168.10.77" },
            { cmd: "ping -c 1 192.168.10.20" },
            { out: "ping: connect: Network is unreachable" },
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Máscara certa e ainda assim surdos",
          text: "Muitos pontos de acesso têm a opção de isolar os clientes, comum em rede de visitantes: cada um chega à internet, e nenhum fala com o outro. O ARP fica sem resposta. Uma VLAN faz algo parecido de propósito: divide um switch em redes separadas, uma para os sensores e outra para os computadores.",
        },
      ],
    },
    {
      id: "o-proximo-salto",
      title: "O próximo salto",
      covers: ["redes-de-computadores--roteamento-e-icmp", "redes-de-computadores--ipv6"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém conhece o caminho inteiro. Cada máquina só sabe o próximo salto, e isso está na tabela de rotas, que o `ip route` mostra. Quando mais de uma linha serve, ganha a mais específica, a de número maior depois da barra. A linha `default` serve para tudo e por isso perde de qualquer outra.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "siga-a-tabela",
            title: "Siga a tabela",
            level: "pratica",
            prompt:
              "Este Pi é a ponte da estufa: fala com o escritório pelo Wi-Fi e com os sensores pelo cabo. Diga por onde sai cada pacote. Responda com o nome da interface na primeira lacuna e com o IP do próximo salto nas outras duas.",
            lang: "texto",
            template: `$ ip route
default via 192.168.10.1 dev wlan0
10.20.0.0/16 via 192.168.10.5 dev wlan0
10.20.7.0/24 via 192.168.50.2 dev eth0
192.168.10.0/24 dev wlan0
192.168.50.0/24 dev eth0

Para 192.168.50.31, sai pela interface: {{1}}
Para 10.20.7.9, o próximo salto é:      {{2}}
Para 203.0.113.9, o próximo salto é:    {{3}}`,
            blanks: [
              { accept: ["eth0"] },
              { accept: ["192.168.50.2"] },
              { accept: ["192.168.10.1"] },
            ],
            hints: [
              "O 10.20.7.9 cabe em duas linhas. Qual tem o número maior depois da barra?",
              "O que não cabe em linha nenhuma vai para a `default`.",
            ],
            explain:
              "O 10.20.7.9 cabe no `/16` e no `/24`, e o `/24` ganha. Tabelas assim explicam o clássico `funciona para quase todos os endereços`: há uma linha mais específica desviando um pedaço. Para perguntar à máquina, em vez de deduzir, use `ip route get 10.20.7.9`.",
          },
        },
        {
          k: "texto",
          text: "Cada pacote leva um contador, o TTL, que perde 1 em cada roteador. No zero, o pacote é descartado, e o roteador avisa por ICMP. O `traceroute` provoca isso de propósito, com TTL 1, 2, 3, para descobrir os saltos. O `ping` usa o mesmo ICMP. E há um tamanho máximo por quadro, a MTU, que na Ethernet é de 1.500 bytes. Quando mensagens curtas passam e as longas somem, desconfie dela.",
        },
        {
          k: "terminal",
          title: "Medir a MTU: 1.472 bytes, mais 8 do ICMP e 20 do IP",
          lines: [
            { cmd: "ping -c 1 -M do -s 1472 192.168.10.77" },
            {
              out: "1480 bytes from 192.168.10.77: icmp_seq=1 ttl=64 time=0.091 ms",
            },
            { cmd: "ping -c 1 -M do -s 1473 192.168.10.77" },
            { out: "ping: sendmsg: Message too long" },
          ],
        },
        {
          k: "texto",
          text: "O IPv6 tem endereços de 128 bits, e um trecho de zeros pode virar `::`, como em `2001:db8::77`. Toda interface ganha sozinha um endereço que começa com `fe80::` e só vale naquele cabo ou Wi-Fi. É ótimo na bancada: dois aparelhos se falam sem configurar nada, contanto que você diga a interface, `ping fe80::77%eth0`. Com um roteador que anuncia a rede, o aparelho monta o próprio endereço, sem DHCP: é o SLAAC. Os dois IPs convivem na mesma placa.",
        },
      ],
    },
    {
      id: "com-recibo-ou-sem",
      title: "Com recibo ou sem",
      covers: ["redes-de-computadores--tcp-x-udp", "redes-de-computadores--wireshark"],
      blocks: [
        {
          k: "texto",
          text: "O IP pode perder pacotes, e não avisa. O TCP conserta: numera cada byte, espera o recibo e manda de novo o que não teve recibo. Antes de tudo os dois combinam a conversa em três passos: `SYN`, `SYN-ACK`, `ACK`. Ele também freia por dois motivos: porque quem recebe avisou quanto ainda cabe na memória dele, ou porque a perda de pacotes sugere que o caminho está cheio. O UDP não faz nada disso: manda e esquece.",
        },
        {
          k: "texto",
          text: "Uma máquina tem um IP e muitas conversas, e a porta diz qual é qual. É um número de 16 bits. O servidor atende numa porta combinada, como 22 para SSH, 1883 para MQTT ou 5000 no nosso caso. O cliente recebe do sistema uma porta livre qualquer, só para aquela conversa. Os quatro números juntos, dois IPs e duas portas, identificam a conexão. Por isso vinte sensores falam com a mesma porta 5000 sem se misturar.",
        },
        {
          k: "texto",
          text: "Use TCP quando perder é pior do que atrasar: uma configuração, uma atualização de firmware. Use UDP quando o dado velho não serve, como a posição de um motor 50 vezes por segundo, ou quando a pergunta e a resposta cabem num pacote, como no DNS e no CoAP. Nesse caso, quem repete é a sua aplicação.",
        },
        {
          k: "texto",
          text: "O Wireshark e o `tcpdump` mostram tudo isso no fio. Há dois filtros, com línguas diferentes. O de captura decide o que é gravado: `tcpdump -n -i eth0 port 5000`. O de exibição escolhe o que aparece do que já foi gravado: `tcp.port == 5000`. No Pi, grave com `-w bancada.pcap` e abra no computador. O Wireshark ainda marca as repetições, com o filtro `tcp.analysis.retransmission`, e o menu Follow, TCP Stream remonta a conversa inteira, só com os dados.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "leia-a-captura",
            title: "Leia a captura",
            level: "pratica",
            prompt:
              "Um sensor manda quatro leituras de 7 bytes ao Pi, e uma se perde no caminho. A coluna `seq` diz a partir de que byte vai o dado, e `ack`, qual o próximo byte esperado. Marque três linhas:\n- o Pi aceita a conexão;\n- o sensor manda de novo um dado sem recibo;\n- o sensor avisa que não tem mais nada a mandar.",
            lang: "texto",
            code: `0.000  ARP     quem tem 192.168.10.20? diga a 192.168.10.77
0.000  ARP     192.168.10.20 está em 00:00:5e:00:53:20
0.000  sensor > pi  SYN       seq=0
0.000  pi > sensor  SYN,ACK   seq=0   ack=1
0.000  sensor > pi  ACK       seq=1   ack=1
0.300  sensor > pi  PSH,ACK   seq=1   ack=1   7 bytes
0.300  pi > sensor  ACK       seq=1   ack=8
0.607  sensor > pi  PSH,ACK   seq=8   ack=1   7 bytes
0.810  sensor > pi  PSH,ACK   seq=8   ack=1   7 bytes
0.810  pi > sensor  ACK       seq=1   ack=15
1.312  sensor > pi  PSH,ACK   seq=15  ack=1   7 bytes
1.312  pi > sensor  ACK       seq=1   ack=22
1.313  sensor > pi  PSH,ACK   seq=22  ack=1   7 bytes
1.313  pi > sensor  ACK       seq=1   ack=29
1.612  sensor > pi  FIN,ACK   seq=29  ack=1
1.613  pi > sensor  FIN,ACK   seq=1   ack=30
1.613  sensor > pi  ACK       seq=30  ack=2`,
            lines: [4, 9, 15],
            hints: [
              "Dado repetido tem o mesmo `seq` do anterior.",
              "`FIN` encerra um sentido só. Procure o do sensor, e não o do Pi.",
            ],
            explain:
              "O byte 8 saiu em 0.607, ninguém confirmou, e 203 ms depois saiu de novo. A aplicação não soube de nada: só viu a leitura chegar mais tarde. Por isso, numa rede ruim, o TCP não mostra erro, mostra lentidão. Repare também no começo: antes da conexão, foi preciso um ARP.",
          },
        },
      ],
    },
    {
      id: "endereco-nome-e-porta-de-saida",
      title: "Endereço, nome e porta de saída",
      covers: ["redes-de-computadores--dhcp-e-nat", "redes-de-computadores--dns"],
      blocks: [
        {
          k: "texto",
          text: "O ESP32 liga sem endereço. O DHCP resolve em quatro mensagens: ele pergunta a todos se há um servidor, o servidor oferece um endereço, ele pede aquele, e o servidor confirma. Junto vêm a máscara, o gateway e o servidor de DNS. O endereço é emprestado por um prazo, e pode mudar. Se o Pi precisa ser achado sempre no mesmo lugar, reserve o IP dele no roteador.",
        },
        {
          k: "texto",
          text: "O DNS troca nome por endereço. O registro `A` dá um IPv4, o `AAAA` um IPv6, o `CNAME` aponta para outro nome, o `MX` diz quem recebe o e-mail, e o `TXT` guarda texto. O seu servidor de DNS pergunta aos outros por você e guarda a resposta pelo tempo do TTL. Quem trocou o servidor de lugar e ainda vê o antigo está vendo esse cache. O `dig` mostra o prazo que falta.",
        },
        {
          k: "texto",
          text: "Atrás do roteador, todos saem com um endereço público só. É o NAT. Quando um pacote sai, o roteador anota de quem é, e com essa anotação sabe a quem entregar a resposta. Um pacote que chega de fora sem anotação não tem dono e é descartado. Por isso, em IoT, é o aparelho que liga para o servidor e mantém a conversa aberta, e não o contrário.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "do-boot-ao-servidor",
            title: "Do boot ao servidor",
            level: "pratica",
            prompt:
              "O ESP32 acabou de entrar no Wi-Fi e precisa mandar uma leitura para `coleta.example`, na internet. Ponha em ordem.",
            items: [
              "Pergunta a todos: há um servidor DHCP?",
              "Recebe a oferta de um endereço",
              "Pede o endereço oferecido",
              "Recebe a confirmação, com máscara, gateway e DNS",
              "Pergunta ao DNS o endereço de `coleta.example`",
              "Manda o `SYN` para o endereço que recebeu, por meio do gateway",
              "O roteador troca o endereço de origem e anota a conexão",
              "O `SYN-ACK` volta, e o roteador o entrega ao ESP32",
            ],
            hints: [
              "Sem saber qual é o servidor de DNS, não dá para perguntar o nome.",
              "A anotação do NAT nasce quando o primeiro pacote sai.",
            ],
            explain:
              "Cada passo depende do anterior, e essa é a ordem de investigar em campo: tem IP? Tem gateway? O nome vira endereço? A conexão abre? Um registro no firmware em cada um desses pontos conta, da sua mesa, onde o aparelho parou.",
          },
        },
      ],
    },
    {
      id: "o-telefone-do-programa",
      title: "O telefone do programa",
      covers: ["redes-de-computadores--sockets"],
      blocks: [
        {
          k: "texto",
          text: "Para o programa, a rede é um descritor, como um arquivo. O servidor cria um socket, escolhe endereço e porta com `bind`, passa a atender com `listen` e espera uma ligação com `accept`, que devolve um segundo socket, só daquela conversa. O cliente usa `connect`. Depois os dois usam `send` e `recv`. Em C, as funções têm os mesmos nomes, e você confere o retorno de cada uma. Há uma armadilha para quem vem do microcontrolador: na rede, o byte mais significativo vai primeiro, e o ESP32 e o Pi guardam ao contrário. Em C, a porta se escreve `htons(5000)`. Sem isso, o programa abre a porta 34835 e não reclama.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-servidor-do-pi",
            title: "O servidor do Pi",
            level: "pratica",
            prompt:
              "Complete o servidor que recebe as leituras no Pi. As lacunas são só o nome da função, sem parênteses.",
            lang: "python",
            template: `import socket

porta = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
porta.{{1}}(("192.168.10.20", 5000))
porta.{{2}}()
while True:
    conversa, de = porta.{{3}}()
    print("ligou:", de)
    with conversa:
        while dado := conversa.{{4}}(1024):
            print(dado)`,
            blanks: [
              { accept: ["bind"] },
              { accept: ["listen"] },
              { accept: ["accept"] },
              { accept: ["recv"] },
            ],
            hints: [
              "Primeiro o endereço, depois o aviso de que está atendendo.",
              "A terceira fica parada até alguém ligar.",
            ],
            explain:
              "O `recv` devolve bytes vazios quando o outro lado encerra, e é isso que termina o laço. Trocar 192.168.10.20 por 0.0.0.0 faria o programa atender em todas as interfaces, inclusive nas que você esqueceu. Em UDP seria mais curto: `SOCK_DGRAM`, `bind` e `recvfrom`, sem `listen` nem `accept`.",
          },
        },
        {
          k: "texto",
          text: "Na captura do capítulo 4, as duas últimas leituras saíram em dois envios. Veja o que o servidor imprimiu.",
        },
        {
          k: "terminal",
          title: "Quatro envios, três `recv`",
          lines: [
            { cmd: "python3 servidor.py" },
            {
              out: "ligou: ('192.168.10.77', 41660)\nb'T=24.5\\n'\nb'T=24.6\\n'\nb'T=24.7\\nT=24.8\\n'",
            },
          ],
        },
        {
          k: "texto",
          text: "Duas leituras vieram coladas. Na execução seguinte, com os mesmos envios, vieram separadas. Também pode vir meia. O TCP entrega um fluxo de bytes em ordem e não guarda onde um envio acabou e o outro começou. Quem marca o fim da mensagem é você: com uma quebra de linha ou com o tamanho escrito na frente. Guarde isso para o desafio.",
        },
        {
          k: "texto",
          text: "O tamanho veio da rede, então desconfie dele. Uma função que recebe um valor impossível deve parar e dizer por quê, e em Python isso se faz com `raise`: ela termina ali, e quem chamou decide o que fazer, com o `try` e o `except` de sempre.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Recusar um tamanho, em vez de acreditar nele",
          code: `def tamanho(cabecalho):
    n = int.from_bytes(cabecalho, "big")
    if n > 64:
        raise ValueError(f"{n} bytes não cabem")
    return n

print(tamanho(b"\\x00\\x06"))
try:
    tamanho(b"\\xff\\xff")
except ValueError as erro:
    print("recusado:", erro)`,
          notes: [
            { from: 2, text: "Dois bytes viram um número. `big` é o mais significativo primeiro." },
            { from: 4, text: "O tipo diz que defeito é, e o texto entre parênteses explica." },
          ],
          output: "6\nrecusado: 65535 bytes não cabem",
        },
      ],
    },
    {
      id: "so-a-porta-que-precisa",
      title: "Só a porta que precisa",
      covers: ["redes-de-computadores--seguranca-basica-de-rede"],
      blocks: [
        {
          k: "texto",
          text: "Toda porta aberta é um convite. O `sudo ss -tulpn` lista quem atende e em que endereço: em `127.0.0.1`, só a própria máquina alcança; em `0.0.0.0`, qualquer um que chegue até ela. A primeira defesa é essa: o que é para uso local atende só no local. A segunda é o firewall. O `ufw` é um jeito amigável de configurar o firewall do kernel, o netfilter.",
        },
        {
          k: "texto",
          text: "Ele aceita uma origem: `sudo ufw allow from REDE to any port 1883 proto tcp`. Libere o SSH antes de ligar, ou você se tranca para fora. E lembre que porta fechada não esconde conteúdo. Telnet e HTTP viajam abertos, e quem capturar a rede, como você acabou de fazer, lê a senha. O próximo passo é o TLS, que cifra a conversa e prova quem é o servidor.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "feche-o-que-sobra",
            title: "Feche o que sobra",
            level: "desafio",
            prompt:
              "Este servidor de bancada tem dois serviços. O `leituras`, na porta 8080, recebe os sensores, que usam os endereços de 192.168.56.65 a 192.168.56.126. O `manutencao`, na porta 8081, é só para quem já está dentro da máquina. Hoje os dois atendem todo mundo. Deixe assim:\n- `manutencao` atende só em 127.0.0.1. O endereço fica em `/etc/bancada/manutencao.conf`;\n- o firewall está ligado, com o SSH liberado;\n- a porta 8080 está aberta só para a rede dos sensores, numa regra só;\n- nada mais entra pela rede;\n- os dois serviços continuam no ar.",
            setup: {
              files: {
                "/opt/bancada/servidor.sh": {
                  mode: "0755",
                  content:
                    '#!/bin/bash\nexec python3 -m http.server "$PORTA" --bind "$ESCUTA" --directory /srv/bancada\n',
                },
                "/etc/bancada/leituras.conf": "ESCUTA=0.0.0.0\nPORTA=8080\n",
                "/etc/bancada/manutencao.conf": "ESCUTA=0.0.0.0\nPORTA=8081\n",
                "/srv/bancada/hoje.csv": "14:00,24.5\n14:01,24.6\n",
                "/etc/systemd/system/leituras.service":
                  "[Unit]\nDescription=Leituras dos sensores\n\n[Service]\nUser=www-data\nEnvironmentFile=/etc/bancada/leituras.conf\nExecStart=/opt/bancada/servidor.sh\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target\n",
                "/etc/systemd/system/manutencao.service":
                  "[Unit]\nDescription=Painel de manutencao\n\n[Service]\nUser=www-data\nEnvironmentFile=/etc/bancada/manutencao.conf\nExecStart=/opt/bancada/servidor.sh\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target\n",
              },
              services: [
                { name: "leituras", active: true, enabled: true },
                { name: "manutencao", active: true, enabled: true },
              ],
            },
            goals: [
              {
                name: "`manutencao` atende só em 127.0.0.1",
                hint: "Mudou o arquivo? O serviço só lê de novo quando reinicia: `systemctl restart`.",
                check:
                  "ss -Hltn 'sport = :8081' | grep -q '127\\.0\\.0\\.1:8081' && ! ss -Hltn 'sport = :8081' | grep -qv '127\\.0\\.0\\.1:8081'",
              },
              {
                name: "O firewall está ligado, e o SSH, liberado",
                hint: "Primeiro `ufw allow OpenSSH`, depois `ufw enable`.",
                check: `ufw status | grep -q '^Status: active' && ufw status verbose | grep -Eq '(deny|reject) \\(incoming\\)' && ${PRIMEIRA("22(/tcp)?|OpenSSH", REGRA_SSH)}`,
              },
              {
                name: "A porta 8080 abre para a rede dos sensores",
                hint: "De 65 a 126, mais o primeiro e o último do bloco: 64 endereços. Que número vai depois da barra? E a ordem conta: vale a primeira regra que pega o pacote, então um `deny` acima dela tranca os sensores.",
                check: PRIMEIRA("8080(/tcp)?", REGRA_SENSORES),
              },
              {
                name: "Fora o SSH e essa regra, nada mais entra",
                hint: "Leia o `sudo ufw status numbered` e apague a regra que sobra com `sudo ufw delete NÚMERO`.",
                check: `ufw status | grep -q '^Status: active' && ! ufw status | grep -E 'ALLOW|LIMIT' | grep -v ' OUT ' | grep -Evq '^(${REGRA_SSH}|${REGRA_SENSORES})'`,
              },
              {
                name: "Os dois serviços continuam no ar",
                check:
                  "curl -sf 192.168.56.10:8080/hoje.csv | grep -q 24.5 && curl -sf 127.0.0.1:8081/hoje.csv | grep -q 24.5",
              },
            ],
            solution: [
              "sudo ss -tlnp",
              "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/bancada/manutencao.conf",
              "sudo systemctl restart manutencao",
              "sudo ufw allow OpenSSH",
              "sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp",
              "sudo ufw --force enable",
              "sudo ufw status",
              "sudo ss -tlnp",
            ],
            hints: [
              "Comece olhando: `sudo ss -tlnp` mostra os dois em 0.0.0.0.",
              "A rede dos sensores é um bloco de 64 que começa no 64, como o do ESP32 da abertura.",
              "`sudo ufw allow from 192.168.56.64/26 to any port 8080 proto tcp`",
            ],
            explain:
              "São duas defesas independentes. Se alguém desligar o firewall para testar e esquecer, a manutenção continua fora de alcance, porque nem atende na rede. Teste sempre dos dois lados: de um sensor, que deve entrar, e de outra máquina sua, que não deve.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "mensagens-inteiras",
    title: "Mensagens inteiras",
    level: "desafio",
    prompt:
      'O ESP32 manda cada mensagem com 2 bytes de tamanho na frente, o mais significativo primeiro. A função `recebe()` faz o papel do `recv`: devolve o próximo pedaço, de qualquer tamanho, e `b""` quando a conexão acaba. Escreva `mensagens(recebe)`, que devolve a lista das mensagens, em bytes.\n- Um pedaço pode trazer meia mensagem, ou várias.\n- Se a conexão acabar no meio de uma, levante `ConnectionError`.\n- Tamanho acima de 1.024 é defeito ou ataque: levante `ValueError` assim que ele chegar, sem esperar o resto.',
    setup: `def _tubo(*pedacos):
    fila = list(pedacos)
    def recebe():
        return fila.pop(0) if fila else b""
    recebe.fila = fila
    return recebe

def _um_a_um(dados):
    return _tubo(*[dados[i:i + 1] for i in range(len(dados))])

def _erro(*pedacos):
    try:
        mensagens(_tubo(*pedacos))
    except Exception as e:
        return type(e).__name__
    return "nenhum erro"

def _resta(*pedacos):
    tubo = _tubo(*pedacos)
    try:
        mensagens(tubo)
    except ValueError:
        return len(tubo.fila)
    return "não recusou"
`,
    starter: `def mensagens(recebe):
    prontas = []
    while pedaco := recebe():
        tamanho = int.from_bytes(pedaco[:2], "big")
        prontas.append(pedaco[2:2 + tamanho])
    return prontas
`,
    solution: `def mensagens(recebe):
    prontas = []
    guardado = b""
    while pedaco := recebe():
        guardado += pedaco
        while len(guardado) >= 2:
            tamanho = int.from_bytes(guardado[:2], "big")
            if tamanho > 1024:
                raise ValueError(f"mensagem de {tamanho} bytes")
            if len(guardado) < 2 + tamanho:
                break
            prontas.append(guardado[2:2 + tamanho])
            guardado = guardado[2 + tamanho:]
    if guardado:
        raise ConnectionError("a conexão acabou no meio de uma mensagem")
    return prontas
`,
    tests: [
      {
        name: "uma mensagem por pedaço",
        expr: 'mensagens(_tubo(b"\\x00\\x06T=24.5", b"\\x00\\x06T=24.6"))',
        expect: "[b'T=24.5', b'T=24.6']",
      },
      {
        name: "duas mensagens coladas no mesmo pedaço",
        hint: "Depois de tirar uma, olhe se o que sobrou já tem outra inteira.",
        expr: 'mensagens(_tubo(b"\\x00\\x06T=24.7\\x00\\x06T=24.8"))',
        expect: "[b'T=24.7', b'T=24.8']",
      },
      {
        name: "um byte por vez, até no meio do tamanho",
        hint: "Guarde o que chegou e só leia o tamanho quando houver 2 bytes.",
        expr: 'mensagens(_um_a_um(b"\\x00\\x02ok\\x00\\x04H=61"))',
        expect: "[b'ok', b'H=61']",
      },
      {
        name: "tamanho que usa os dois bytes",
        expr: '[len(m) for m in mensagens(_tubo(b"\\x01\\x2c" + b"a" * 100, b"a" * 200))]',
        expect: "[300]",
      },
      {
        name: "mensagem vazia também é mensagem",
        expr: 'mensagens(_tubo(b"\\x00\\x00\\x00\\x01x"))',
        expect: "[b'', b'x']",
      },
      {
        name: "exatamente 1.024 bytes ainda vale",
        expr: '[len(m) for m in mensagens(_tubo(b"\\x04\\x00" + b"z" * 1024))]',
        expect: "[1024]",
      },
      {
        name: "1.025 bytes já não valem",
        expr: '_erro(b"\\x04\\x01" + b"z" * 1025)',
        expect: "'ValueError'",
      },
      {
        name: "a conexão acaba no meio",
        hint: "Sobrou alguma coisa guardada quando o `recebe` devolveu vazio?",
        expr: '[_erro(b"\\x00\\x06T=2"), _erro(b"\\x00\\x01x\\x00")]',
        expect: "['ConnectionError', 'ConnectionError']",
      },
      {
        name: "tamanho absurdo é recusado na hora",
        hint: "Confira o limite antes de esperar o resto da mensagem.",
        expr: '_resta(b"\\xff\\xff", b"lixo", b"lixo")',
        expect: "2",
      },
      { name: "ninguém mandou nada", expr: "mensagens(_tubo())", expect: "[]" },
    ],
    hints: [
      "Crie uma variável com os bytes que chegaram e ainda não foram usados. Cada pedaço entra no fim dela.",
      "Use dois laços: o de fora recebe pedaços, o de dentro tira mensagens enquanto houver uma inteira.",
      "O laço de dentro para em dois casos: menos de 2 bytes, ou menos bytes do que o tamanho pede.",
    ],
    explain:
      "Todo protocolo sobre TCP tem uma função como esta, do HTTP ao MQTT. Quem testa só na bancada raramente vê o problema: na rede local, cada envio costuma chegar inteiro. O limite de tamanho também é obrigatório: sem ele, dois bytes estragados fazem o Pi esperar para sempre por 65 mil que não vêm.",
  },
  recap: [
    "Sete bytes viram 73 no fio. Juntar leituras poupa rádio e bateria.",
    "O aparelho compara o destino com a própria máscara: vizinho recebe direto, o resto vai ao gateway. Os dois lados precisam concordar.",
    "TCP repete o que se perdeu e aparece como lentidão. UDP manda e esquece.",
    "Investigue em ordem: tem IP, tem gateway, o nome resolve, a conexão abre. Na dúvida, capture.",
    "TCP é um fluxo: quem marca o fim de cada mensagem é o seu protocolo.",
    "Atenda só onde precisa, libere só quem precisa e cifre o que importa.",
  ],
};
