import type { Lesson } from "@/domain/lesson";

const SRV = "192.168.56.10";
const syn = (t: string, de: string, porta: number) =>
  `${t} IP ${de} > ${SRV}.${porta}: Flags [S], seq 1187652201, win 64240, length 0`;
const aceita = (t: string, para: string, porta: number) =>
  `${t} IP ${SRV}.${porta} > ${para}: Flags [S.], seq 902114778, ack 1187652202, win 65160, length 0`;
const recusa = (t: string, para: string, porta: number) =>
  `${t} IP ${SRV}.${porta} > ${para}: Flags [R.], seq 0, ack 1187652202, win 0, length 0`;
const conclui = (t: string, de: string, porta: number) =>
  `${t} IP ${de} > ${SRV}.${porta}: Flags [.], ack 902114779, win 502, length 0`;

/** Um cliente com muitas conexões na mesma porta e uma origem que toca muitas portas uma vez. */
function capturaDaMadrugada(): string {
  const linhas: string[] = [];
  const hora = (s: number) =>
    `03:${String(10 + Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const sondadas: [porta: number, resposta: "aberta" | "fechada" | "nada"][] = [
    [21, "fechada"],
    [22, "aberta"],
    [23, "fechada"],
    [25, "fechada"],
    [80, "aberta"],
    [110, "fechada"],
    [443, "aberta"],
    [445, "nada"],
    [3306, "nada"],
    [5432, "aberta"],
    [8080, "fechada"],
  ];
  sondadas.forEach(([porta, resposta], i) => {
    const s = i * 7;
    const de = `203.0.113.50.${41022 + i}`;
    linhas.push(syn(`${hora(s)}.101200`, de, porta));
    if (resposta === "aberta") linhas.push(aceita(`${hora(s)}.101391`, de, porta));
    if (resposta === "fechada") linhas.push(recusa(`${hora(s)}.101366`, de, porta));
    // Duas conexões de um cliente comum para cada porta sondada, sempre na 443.
    for (const k of [0, 1]) {
      const cliente = `198.51.100.7.${52100 + i * 2 + k}`;
      const t = `${hora(s + 2 + k)}.4402`;
      linhas.push(syn(`${t}10`, cliente, 443));
      linhas.push(aceita(`${t}31`, cliente, 443));
      linhas.push(conclui(`${t}88`, cliente, 443));
    }
  });
  return `${linhas.join("\n")}\n`;
}

export const lesson: Lesson = {
  topicId: "cs-redes-tcp-ip",
  opening:
    'Às 2h40 o monitoramento avisa que o site caiu. Um colega já escreveu no grupo: "DDoS, bloqueiem o 203.0.113.50". Você abre a captura do servidor e acha quinze pacotes desse endereço em pouco mais de dois minutos. Quinze pacotes não enchem link nenhum. Então o que ele estava fazendo ali?',
  goal: "No fim você calcula quem é vizinho de quem, testa se uma porta está aberta, fechada ou em silêncio, encontra uma varredura numa captura e escreve uma linha do tempo em que cada fato aponta para um pacote.",
  chapters: [
    {
      id: "quatro-envelopes",
      title: "Quatro envelopes, um dentro do outro",
      covers: ["cs-redes-tcp-ip--camadas-e-encapsulamento"],
      blocks: [
        {
          k: "texto",
          text: "Cada pacote daquela captura é uma pilha de envelopes. O navegador escreve um pedido e entrega ao sistema. O TCP põe o pedido num segmento e anota as portas. O IP põe o segmento num pacote e anota os dois endereços. A placa de rede põe o pacote num quadro Ethernet e anota os MAC. Quem recebe abre na ordem contrária.",
        },
        {
          k: "diagrama",
          caption:
            "Um pedido de página, do envelope de fora para o de dentro. Cada camada só lê o próprio cabeçalho e trata o resto como carga.",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Quadro Ethernet", text: "MAC de origem e de destino" },
              { label: "Pacote IP", text: "IP de origem e de destino, TTL" },
              { label: "Segmento TCP", text: "portas, flags, números de sequência" },
              { label: "Dados da aplicação", text: "GET /index.html", accent: true },
            ],
          },
        },
        {
          k: "texto",
          text: "O quadro só vive até o próximo roteador. Ele chega, o roteador joga fora o envelope de fora, lê o IP de destino, desconta 1 do TTL e monta um quadro novo, com outros MAC. Os endereços IP seguem iguais de ponta a ponta, a não ser que exista um NAT no caminho, que troca o endereço e quase sempre a porta. O TTL existe para matar pacote perdido: quando chega a zero, o roteador descarta e avisa a origem.",
        },
        {
          k: "tabela",
          caption: "Três endereços, três alcances",
          head: ["Endereço", "Diz", "Vale até"],
          rows: [
            ["MAC", "Que placa de rede", "O próximo roteador"],
            ["IP", "Que máquina, ou que NAT", "O outro lado da conversa"],
            ["Porta", "Que programa naquela máquina", "O outro lado da conversa"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "bloquear-pelo-mac",
            title: "Bloquear pelo MAC?",
            level: "aquecimento",
            prompt:
              "Na captura do servidor, os pacotes de `203.0.113.50`, que está em outro país, chegam com o MAC de origem `0a:00:27:00:00:00`. Um colega propõe bloquear esse MAC no switch, já que IP se troca fácil. O que acontece?",
            options: [
              {
                text: "O visitante perde o acesso de vez, porque o MAC vem gravado na placa dele",
                correct: false,
                feedback:
                  "O MAC da placa dele ficou no primeiro enlace, do outro lado do mundo. O que chega aqui é o do último roteador.",
              },
              {
                text: "Nada muda: o switch não enxerga MAC em tráfego que veio da internet",
                correct: false,
                feedback:
                  "Enxerga, sim. Todo quadro que entra no switch tem MAC de origem. A pergunta é de quem ele é.",
              },
              {
                text: "O servidor perde a internet inteira, porque esse MAC é do roteador",
                correct: true,
                feedback:
                  "O quadro foi montado pelo roteador da sua rede. Tudo o que vem de fora traz o mesmo MAC.",
              },
              {
                text: "Funciona até o visitante trocar de IP, e aí o MAC também muda",
                correct: false,
                feedback:
                  "O MAC visto aqui não acompanha o visitante. Ele seria o mesmo com qualquer IP de origem externa.",
              },
            ],
            hints: [
              "Quem montou o último quadro, o que entrou no switch?",
              "Compare com outro visitante de fora. O MAC de origem dele, na sua captura, seria diferente?",
            ],
            explain:
              "MAC identifica alguém só dentro da sua rede local. Num log de borda, a pista de origem é o IP, e ele também tem limite: pode ser de um NAT com centenas de pessoas atrás ou de uma máquina invadida.",
          },
        },
      ],
    },
    {
      id: "vizinho-ou-roteador",
      title: "Quem é vizinho e quem passa pelo roteador",
      covers: ["cs-redes-tcp-ip--enderecamento-e-sub-redes"],
      blocks: [
        {
          k: "texto",
          text: "Antes de mandar qualquer coisa, a máquina faz uma pergunta: o destino está na minha rede? Quem responde é a máscara. Em `192.168.56.10/24`, os 24 primeiros bits dizem a rede e os 8 que sobram dizem a máquina. Se o destino tem os mesmos 24 bits, a entrega é direta. Se não tem, o pacote vai para o roteador.",
        },
        {
          k: "terminal",
          title: "O endereço e as duas rotas do laboratório",
          lines: [
            { cmd: "ip -br addr show eth0" },
            { out: "eth0             UP             192.168.56.10/24 fe80::5054:ff:fe8a:4c10/64 " },
            { cmd: "ip route" },
            {
              out: "default via 192.168.56.1 dev eth0 proto static \n192.168.56.0/24 dev eth0 proto kernel scope link src 192.168.56.10 ",
            },
          ],
        },
        {
          k: "texto",
          text: "A segunda rota não tem `via`: é a entrega direta. A primeira é a rota padrão, usada quando nenhuma outra serve, e `192.168.56.1` é o gateway.",
        },
        {
          k: "texto",
          text: "O número depois da barra diz o tamanho. Sobram 32 menos ele em bits para as máquinas. Num `/26` sobram 6, e 2 elevado a 6 dá 64 endereços. O primeiro nomeia a rede e o último é o broadcast, que fala com todos, então cabem 62 máquinas. As redes `/26` começam de 64 em 64: `.0`, `.64`, `.128` e `.192`. Por isso `10.0.5.130/26` mora na rede que vai de `.128` a `.191`, e `10.0.5.200`, que parece vizinho, só é alcançado pelo roteador.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "sub-rede-no-papel",
            title: "A sub-rede no papel",
            level: "pratica",
            prompt:
              "O inventário diz que o caixa da loja é `192.168.10.70/26`. Complete a ficha. Nas três primeiras lacunas basta o último número do endereço, e na última escreva `direto` ou `roteador`.",
            lang: "texto",
            template:
              "Caixa: 192.168.10.70/26\nEndereço da rede:        192.168.10.{{1}}\nÚltimo que uma máquina pode usar: 192.168.10.{{2}}\nBroadcast:               192.168.10.{{3}}\nMáquinas que cabem:      {{4}}\nO caixa fala com a impressora 192.168.10.130 por: {{5}}",
            blanks: [
              { accept: ["64"] },
              { accept: ["126"] },
              { accept: ["127"] },
              { accept: ["62"] },
              { accept: ["roteador", "gateway", "o roteador", "pelo roteador"], ignoreCase: true },
            ],
            hints: [
              "Num `/26` as redes começam em 0, 64, 128 e 192. Em qual delas cai o 70?",
              "A rede seguinte começa em 128, então o broadcast desta é o número anterior.",
              "A impressora termina em 130. Está na mesma faixa de 64 a 127?",
            ],
            explain:
              "O caixa e a impressora começam com os mesmos três números e mesmo assim estão em redes diferentes. É isso que a segmentação usa: entre os dois agora existe um roteador, e nele cabe uma regra dizendo quem pode falar com quem.",
          },
        },
        {
          k: "texto",
          text: "Três faixas são privadas, pela RFC 1918, e não circulam na internet: `10.0.0.0/8`, `172.16.0.0/12` e `192.168.0.0/16`. Num log, origem privada quer dizer alguém de dentro, da VPN ou atrás de um NAT seu. Cuidado com a do meio: ela vai de `172.16` a `172.31`, e `172.32` já é endereço público.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A mesma máquina tem outra porta de entrada",
          text: "Aquele `fe80::…` é um endereço IPv6, que a placa ganhou sozinha. O IPv6 tem 128 bits, e uma rede local costuma ser um `/64`. Um serviço que escuta em `[::]` atende por ele também. Se a regra de firewall foi escrita só para IPv4, a porta que você fechou continua aberta do outro lado.",
        },
      ],
    },
    {
      id: "quem-responde-por-quem",
      title: "O vizinho que responde por outro",
      covers: ["cs-redes-tcp-ip--arp-e-rede-local"],
      blocks: [
        {
          k: "texto",
          text: 'Para entregar ao vizinho falta o MAC dele. O ARP resolve com um grito: "quem tem `192.168.56.1`?". A máquina certa responde, e quem perguntou guarda o par numa tabela por alguns minutos.',
        },
        {
          k: "terminal",
          title: "A tabela de vizinhos",
          lines: [
            { cmd: "ip neigh" },
            { out: "192.168.56.1 dev eth0 lladdr 0a:00:27:00:00:00 REACHABLE" },
          ],
        },
        {
          k: "texto",
          text: 'Nenhuma parte dessa conversa prova identidade. O protocolo é de 1982, feito para redes em que todos se conheciam, e muitos sistemas atualizam a tabela com qualquer resposta, até a que ninguém pediu. Quem está na mesma rede pode repetir "`192.168.56.1` sou eu" e passar a receber o que ia para o roteador. O nome disso é ARP spoofing.',
        },
        {
          k: "diagrama",
          caption:
            "A segunda resposta chega sem pergunta. A estação troca o MAC guardado e passa a mandar tudo para a máquina errada.",
          diagram: {
            type: "sequencia",
            actors: ["Estação", "Roteador", "Intruso"],
            messages: [
              { from: 0, to: 1, label: "quem tem .1?" },
              { from: 1, to: 0, label: ".1 está em 0a:00:27…" },
              { from: 2, to: 0, label: ".1 está em 52:54:00…", dashed: true },
              { from: 0, to: 2, label: "tráfego para fora" },
            ],
          },
        },
        {
          k: "texto",
          text: "O rastro é um IP que muda de MAC. Ele também tem causa inocente: roteador trocado, placa nova, um par de roteadores em que o reserva assumiu. Por isso a segunda pergunta importa: de quem é o MAC novo? Se ele já pertence a outra estação da rede, a explicação inocente fica difícil. A defesa vem de fora do ARP: inspeção de ARP no switch, redes menores e tráfego cifrado, que o intruso até recebe e não lê.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-roteador-mudou-de-casa",
            title: "O roteador mudou de casa?",
            level: "pratica",
            prompt:
              "Captura de ARP numa rede em que o roteador é `192.168.56.1`. Marque as três linhas que sustentam a suspeita:\n- as respostas que entregam o endereço do roteador a outro MAC;\n- a resposta que revela que esse MAC já é de uma estação da rede.",
            lang: "texto",
            code: "09:12:01.104 ARP, Request who-has 192.168.56.1 tell 192.168.56.20\n09:12:01.105 ARP, Reply 192.168.56.1 is-at 0a:00:27:00:00:00\n09:12:07.330 ARP, Request who-has 192.168.56.30 tell 192.168.56.20\n09:12:07.331 ARP, Reply 192.168.56.30 is-at 52:54:00:1f:77:02\n09:13:15.870 ARP, Request who-has 192.168.56.11 tell 192.168.56.30\n09:13:15.871 ARP, Reply 192.168.56.11 is-at 52:54:00:9a:3c:11\n09:14:40.002 ARP, Reply 192.168.56.1 is-at 52:54:00:9a:3c:11\n09:14:42.003 ARP, Reply 192.168.56.1 is-at 52:54:00:9a:3c:11\n09:15:02.418 ARP, Request who-has 192.168.56.1 tell 192.168.56.30\n09:15:02.419 ARP, Reply 192.168.56.1 is-at 0a:00:27:00:00:00",
            lines: [6, 7, 8],
            hints: [
              "Procure `192.168.56.1 is-at` e compare os MAC. Um deles é o original.",
              "O MAC novo termina em `3c:11`. Em que outra resposta ele aparece?",
            ],
            explain:
              "As linhas 7 e 8 não têm pergunta antes, e o MAC delas é o da `.11`. No relatório entra o fato, com horário: a `.11` anunciou o endereço do roteador duas vezes. Se foi a pessoa que usa a `.11` ou um programa que alguém pôs lá, a captura não diz.",
          },
        },
      ],
    },
    {
      id: "tres-respostas",
      title: "Três respostas para um SYN",
      covers: ["cs-redes-tcp-ip--tcp-estados-e-flags"],
      blocks: [
        {
          k: "texto",
          text: "Toda conexão TCP começa com três pacotes. O cliente manda `SYN`: quero falar, e meus números começam aqui. O servidor responde `SYN-ACK`: aceito, e os meus começam aqui. O cliente fecha com `ACK`. Daí em diante cada byte tem número, e o `ack` de um lado diz qual byte ele espera agora. É assim que se percebe pacote perdido.",
        },
        {
          k: "texto",
          text: "No `tcpdump` as flags viram uma letra: `[S]` é SYN, `[S.]` é SYN-ACK, porque o ponto é o ACK, `[P.]` carrega dados, `[F.]` encerra com educação e `[R]` ou `[R.]` corta na hora.",
        },
        {
          k: "tabela",
          caption: "O que volta depois do SYN",
          head: ["Resposta", "Estado da porta", "O que aconteceu"],
          rows: [
            ["`SYN-ACK`", "Aberta", "Um programa escuta e aceitou"],
            ["`RST`", "Fechada", "O sistema está de pé e nada escuta ali"],
            ["Nada", "Filtrada, talvez", "Um firewall descartou, ou não há máquina"],
          ],
        },
        {
          k: "terminal",
          title: "Aberta e fechada, na sua própria máquina",
          lines: [
            { cmd: "nc -zvw2 192.168.56.10 22" },
            { out: "Connection to 192.168.56.10 22 port [tcp/ssh] succeeded!" },
            { cmd: "nc -zvw2 192.168.56.10 81" },
            {
              out: "nc: connect to 192.168.56.10 port 81 (tcp) failed: Connection refused",
            },
          ],
        },
        {
          k: "texto",
          text: "O `nc -z` só tenta a conexão e desliga. O `-v` conta o resultado e o `-w2` desiste em 2 segundos. `Connection refused` é o `RST` traduzido, e já conta algo: a máquina existe e respondeu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "uma-conversa-inteira",
            title: "Uma conversa inteira",
            level: "aquecimento",
            prompt:
              "Oito linhas de uma conexão HTTP, sem os horários. `C` é o cliente e `S`, o servidor. Ponha em ordem usando as flags e o `ack`, que diz o próximo byte esperado.",
            code: true,
            items: [
              "C > S.80: Flags [S], seq 0",
              "S.80 > C: Flags [S.], seq 0, ack 1",
              "C > S.80: Flags [.], ack 1",
              "C > S.80: Flags [P.], seq 1:79, length 78: GET /",
              "S.80 > C: Flags [P.], seq 1:280, ack 79, length 279: 200 OK",
              "C > S.80: Flags [.], ack 280",
              "C > S.80: Flags [F.], seq 79, ack 280",
              "S.80 > C: Flags [F.], seq 280, ack 80",
            ],
            hints: [
              "Comece pelos três pacotes da abertura: `[S]`, `[S.]` e `[.]`.",
              "O pedido tem 78 bytes, do 1 ao 78. Quem responde com `ack 79` já recebeu o pedido.",
            ],
            explain:
              "O `F` também gasta um número, por isso o último `ack` é 80. Numa varredura você vai ver só o começo desta lista: `[S]`, `[S.]` e um `[R]`, sem nenhum byte de dados.",
          },
        },
      ],
    },
    {
      id: "o-que-o-ping-prova",
      title: "O que o `ping` prova e o que não prova",
      covers: ["cs-redes-tcp-ip--udp-icmp-e-diagnostico"],
      blocks: [
        {
          k: "texto",
          text: "UDP manda e não espera confirmação. DNS, relógio e chamada de vídeo usam, porque repetir a pergunta custa menos que abrir conexão. Para quem investiga há um preço: sem os três passos, a origem é mais fácil de forjar, e uma porta UDP em silêncio pode estar aberta com um programa que não entendeu a pergunta.",
        },
        {
          k: "texto",
          text: "O ICMP carrega os avisos da própria rede: não há rota, o TTL acabou, você está aí? O `ping` usa a última. Se responde, há caminho de ida e volta, e nada sobre o site, que é um programa em outra porta. Se não responde, você sabe pouco: muita gente bloqueia ICMP com o site no ar.",
        },
        {
          k: "texto",
          text: "O `traceroute` manda pacotes com TTL 1, 2, 3, e cada roteador que descarta um deles se apresenta. Asterisco no meio do caminho quer dizer que aquele roteador não quis responder. Se o destino final aparece, não há defeito nenhum ali.",
        },
        {
          k: "terminal",
          title: "Um endereço da rede local sem ninguém",
          lines: [
            { cmd: "ping -c1 192.168.56.99" },
            {
              out: "PING 192.168.56.99 (192.168.56.99) 56(84) bytes of data.\nFrom 192.168.56.10 icmp_seq=1 Destination Host Unreachable\n\n--- 192.168.56.99 ping statistics ---\n1 packets transmitted, 0 received, +1 errors, 100% packet loss, time 1000ms\n",
            },
          ],
        },
        {
          k: "texto",
          text: "Quem disse `Destination Host Unreachable` foi `192.168.56.10`, a sua própria máquina. Ela perguntou o MAC por ARP e ninguém respondeu. É a diferença entre uma porta filtrada e uma máquina que não está lá.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "aberta-fechada-ou-silencio",
            title: "Aberta, fechada ou silêncio",
            level: "pratica",
            prompt:
              "Seu laboratório tem três nomes, e você é responsável por todos: `alvo.lab`, `roteador.lab` e `antigo.lab`. Teste as quatro portas com `nc -zvw2 NOME PORTA` e, onde houver silêncio, tire a dúvida com `ping -c1 NOME`. Anote em `~/portas.txt` uma linha para cada, no formato `alvo.lab:443 estado`:\n- `alvo.lab:443`\n- `alvo.lab:8080`\n- `roteador.lab:22`\n- `antigo.lab:80`\nO estado é `aberta`, `fechada`, `filtrada` (a máquina responde, a porta não) ou `desligada` (não há máquina). Para gravar uma linha, `echo 'alvo.lab:443 estado' >> ~/portas.txt`; para corrigir, `nano ~/portas.txt`.",
            setup: {
              files: {
                "/etc/hosts":
                  "127.0.0.1 localhost\n127.0.1.1 lab\n192.0.2.80 alvo.lab\n192.168.56.1 roteador.lab\n192.168.56.77 antigo.lab\n",
              },
            },
            goals: [
              {
                name: "O estado de `alvo.lab:443`",
                check:
                  "f=/home/ana/portas.txt; [ \"$(grep -c '^ *alvo.lab:443' $f)\" = 1 ] && grep -Eqi '^ *alvo\\.lab:443 +aberta *$' $f",
                hint: "`succeeded` quer dizer que o SYN-ACK voltou. Falta a linha, ou há mais de uma para este alvo.",
              },
              {
                name: "O estado de `alvo.lab:8080`",
                check:
                  "f=/home/ana/portas.txt; [ \"$(grep -c '^ *alvo.lab:8080' $f)\" = 1 ] && grep -Eqi '^ *alvo\\.lab:8080 +filtrada *$' $f",
                hint: "`timed out` é silêncio. O `ping` no mesmo nome responde?",
              },
              {
                name: "O estado de `roteador.lab:22`",
                check:
                  "f=/home/ana/portas.txt; [ \"$(grep -c '^ *roteador.lab:22' $f)\" = 1 ] && grep -Eqi '^ *roteador\\.lab:22 +fechada *$' $f",
                hint: "`Connection refused` é uma resposta. Qual das três flags ela traduz?",
              },
              {
                name: "O estado de `antigo.lab:80`",
                check:
                  "f=/home/ana/portas.txt; [ \"$(grep -c '^ *antigo.lab:80' $f)\" = 1 ] && grep -Eqi '^ *antigo\\.lab:80 +desligada *$' $f",
                hint: "Leia no `ping` quem está dando o recado: o alvo ou a sua própria máquina?",
              },
            ],
            solution: [
              "nc -zvw2 alvo.lab 443",
              "nc -zvw2 alvo.lab 8080",
              "ping -c1 alvo.lab",
              "nc -zvw2 roteador.lab 22",
              "nc -zvw2 antigo.lab 80",
              "ping -c1 antigo.lab",
              "printf 'alvo.lab:443 aberta\\nalvo.lab:8080 filtrada\\nroteador.lab:22 fechada\\nantigo.lab:80 desligada\\n' > ~/portas.txt",
            ],
            hints: [
              "O `nc` tem três finais: `succeeded`, `Connection refused` e `timed out`.",
              "Duas portas ficam em silêncio. O `ping` separa: numa a máquina responde, na outra não há ninguém para responder.",
            ],
            explain:
              "`antigo.lab` e a porta 8080 dão a mesma mensagem no `nc`, e só a segunda pergunta separa as duas. Fora do laboratório, teste porta apenas em sistema seu ou com autorização por escrito: para quem recebe, o seu teste é igual ao começo de uma varredura.",
          },
        },
      ],
    },
    {
      id: "nomes-e-silhuetas",
      title: "Nomes que contam histórias",
      covers: ["cs-redes-tcp-ip--dns-na-pratica", "cs-redes-tcp-ip--tls-visto-de-fora"],
      blocks: [
        {
          k: "texto",
          text: "Quase toda conexão começa com uma pergunta de DNS. Sua máquina pergunta ao resolvedor. Se ele não tem a resposta guardada, desce a árvore: servidores raiz, servidores do `.com` e o autoritativo, que tem a palavra final sobre o domínio. A resposta vem com um TTL, os segundos em que pode ser reaproveitada.",
        },
        {
          k: "tabela",
          caption: "Os registros e o que perguntar a cada um",
          head: ["Registro", "Guarda", "Por que interessa"],
          rows: [
            ["`A` e `AAAA`", "O IPv4 e o IPv6 do nome", "O nome mudou de endereço ontem?"],
            ["`CNAME`", "Outro nome", "Aponta para um serviço que você já cancelou?"],
            ["`MX`", "Quem recebe o e-mail", "A caixa postal foi desviada?"],
            ["`TXT`", "Texto livre, como o SPF", "Quem pode enviar em nome do domínio?"],
            ["`NS`", "Os servidores autoritativos", "Quem controla todo o resto?"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-registro-responde",
            title: "Qual registro responde?",
            level: "pratica",
            prompt:
              "Cinco dúvidas de uma investigação. Ligue cada uma ao registro que você consultaria primeiro, com `dig +short TIPO dominio`.",
            pairs: [
              {
                left: "Chegou cobrança falsa com o nosso remetente. Que servidores declaramos como permitidos?",
                right: "`TXT`",
              },
              {
                left: "As mensagens dos clientes pararam de chegar desde ontem. Para onde elas estão indo?",
                right: "`MX`",
              },
              {
                left: "`promo` abre a página de uma plataforma que deixamos de pagar. Para onde ele aponta?",
                right: "`CNAME`",
              },
              {
                left: "Todos os endereços da empresa mudaram ao mesmo tempo. Quem está respondendo por ela?",
                right: "`NS`",
              },
              {
                left: "O firewall só tem regra de IPv4. Este nome também atende por outro caminho?",
                right: "`AAAA`",
              },
            ],
            hints: [
              "Dois casos são de correio. Um fala de quem envia, o outro de quem recebe.",
              "Se tudo mudou junto, alguém trocou quem dá a palavra final.",
            ],
            explain:
              "O caso do `promo` tem nome: subdomínio abandonado. Quem criar uma conta naquela plataforma com o mesmo endereço passa a publicar com o seu domínio. A correção é apagar o registro no dia em que o serviço é cancelado.",
          },
        },
        {
          k: "texto",
          text: "O DNS também carrega dados. Um programa que não consegue sair pela web pode perguntar por `4d5a90…a1.exemplo.test`: o pedaço comprido é o arquivo, em fatias, e o servidor autoritativo do atacante só precisa anotar. O sinal é o conjunto: nomes longos e sem sentido, todos diferentes, em volume, para o mesmo domínio. Um nome estranho sozinho costuma ser rede de entrega de conteúdo ou antivírus.",
        },
        {
          k: "texto",
          text: "Com o endereço na mão, o navegador abre o TLS, e daí para a frente a captura vira silhueta. Você vê os dois IP, as portas, o horário, a duração e o volume de cada lado. Em geral vê também o nome do servidor, que o cliente manda aberto na primeira mensagem, num campo chamado SNI. Não vê o caminho da página, os cookies, a senha nem o conteúdo.",
        },
        {
          k: "texto",
          text: "Esse campo aberto já tem substituto. O Encrypted Client Hello, RFC 9849, de março de 2026, cifra o nome quando site e navegador têm suporte. Detecção que depende só do SNI precisa de outra fonte, como o log do resolvedor da empresa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-a-silhueta-diz",
            title: "O que dá para afirmar?",
            level: "pratica",
            prompt:
              "A captura mostra uma conexão TLS da estação `192.168.56.20` para `198.51.100.7`, na porta 443, das 22h10 às 22h41. Foram 900 MB para fora e 4 MB para dentro. O SNI diz `arquivos.example`. Marque tudo o que pode entrar no relatório como fato.",
            options: [
              {
                text: "Saíram da estação cerca de 900 MB em 31 minutos",
                correct: true,
                feedback: "Volume, direção e duração estão nos cabeçalhos, que ninguém cifra.",
              },
              {
                text: "O cliente pediu o nome `arquivos.example` ao abrir a conexão",
                correct: true,
                feedback:
                  "É o que o SNI registra. Quem está de fato do outro lado, só o certificado e o dono do endereço confirmam.",
              },
              {
                text: "A bia, que usa essa estação, enviou os arquivos",
                correct: false,
                feedback:
                  "O pacote identifica a máquina. Quem estava logado vem do log do sistema, e um programa pode enviar sem ninguém no teclado.",
              },
              {
                text: "O que saiu foi uma cópia da base de clientes",
                correct: false,
                feedback: "O conteúdo está cifrado. O tamanho combina com muita coisa.",
              },
              {
                text: "É vazamento, porque saiu muito mais do que entrou",
                correct: false,
                feedback:
                  "Cópia de segurança e envio de vídeo têm a mesma silhueta. É motivo para investigar, e a palavra fica na hipótese.",
              },
            ],
            hints: [
              "Para cada frase, pergunte em que campo do pacote ela está escrita.",
              "Endereço, porta, horário e volume são visíveis. Pessoa, conteúdo e intenção não são.",
            ],
            explain:
              "São duas frases, e já dão trabalho para o resto da noite: conferir se havia cópia de segurança marcada, quem estava logado na estação e que processo abriu aquela conexão.",
          },
        },
      ],
    },
    {
      id: "capturar-e-filtrar",
      title: "Capturar menos, olhar melhor",
      covers: ["cs-redes-tcp-ip--captura-e-filtros"],
      blocks: [
        {
          k: "texto",
          text: "O `tcpdump` grava e o Wireshark lê. No servidor, `sudo tcpdump -i eth0 -w noite.pcap`: o `-i` escolhe a placa e o `-w` grava os pacotes em arquivo. Para uma olhada rápida, `tcpdump -n -r noite.pcap` lê o arquivo na tela. Sem o `-n`, ele pergunta ao DNS o nome de cada endereço, e a sua investigação passa a gerar tráfego. O terminal desta página não captura pacotes, então rode essa parte no seu laboratório.",
        },
        {
          k: "texto",
          text: "São dois filtros, com duas línguas. O de captura decide o que entra no arquivo, e o que ficou de fora não volta. O de exibição só esconde linhas. Na dúvida, capture largo por pouco tempo e filtre depois.",
        },
        {
          k: "tabela",
          caption: "A mesma ideia nas duas línguas",
          head: ["Quero", "Captura (`tcpdump`)", "Exibição (Wireshark)"],
          rows: [
            ["Uma máquina", "`host 10.0.0.5`", "`ip.addr == 10.0.0.5`"],
            ["Uma porta TCP", "`tcp port 22`", "`tcp.port == 22`"],
            ["Só DNS", "`port 53`", "`dns`"],
            [
              "Só pedidos de conexão",
              "`tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn`",
              "`tcp.flags.syn == 1 && tcp.flags.ack == 0`",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dois-filtros",
            title: "Cada filtro na sua língua",
            level: "pratica",
            prompt:
              "Complete a coleta de hoje. No servidor, o comando grava no arquivo `noite.pcap` só o que envolve `203.0.113.50` na porta TCP 443. Depois, no Wireshark, a primeira linha mostra a mesma coisa e a segunda mostra as respostas `SYN-ACK`.",
            lang: "bash",
            template:
              "# no servidor\nsudo tcpdump -i eth0 {{1}} noite.pcap 'host 203.0.113.50 and {{2}}'\n\n# na barra de filtro do Wireshark\nip.addr == 203.0.113.50 && {{3}} == 443\ntcp.flags.syn == 1 && tcp.flags.ack == {{4}}",
            blanks: [
              { accept: ["-w"] },
              {
                accept: ["tcp port 443", "tcp and port 443", "port 443 and tcp", "(tcp port 443)"],
              },
              { accept: ["tcp.port"] },
              { accept: ["1", "true", "True"] },
            ],
            hints: [
              "A opção que grava em arquivo está no primeiro parágrafo do capítulo.",
              "Na língua de captura não há `==` nem ponto: são palavras, como em `tcp port 22`.",
              "SYN-ACK tem as duas flags ligadas ao mesmo tempo.",
            ],
            explain:
              "Escrever `tcp.port == 443` no `tcpdump` dá erro de sintaxe, e `tcp port 443` deixa vermelha a barra do Wireshark. É o tropeço mais comum de quem começa, e a mensagem de erro raramente diz que você trocou de língua.",
          },
        },
        {
          k: "texto",
          text: "Dentro do Wireshark, dois menus rendem mais que rolar a lista. `Statistics`, `Conversations` mostra quem falou com quem e quanto: ordene por bytes e a linha que destoa sobe. Com o botão direito num pacote, `Follow`, `TCP Stream` junta a conversa inteira em texto.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O arquivo de captura é segredo",
          text: "Se havia HTTP, FTP ou DNS sem cifra, o arquivo guarda senha, cookie e nome de site. Capture só a rede do seu laboratório ou a que o responsável autorizou, guarde com acesso restrito e nunca envie para uma ferramenta externa.",
        },
      ],
    },
    {
      id: "varredura-ou-enchente",
      title: "Varredura ou enchente",
      covers: ["cs-redes-tcp-ip--rastros-de-varredura", "cs-redes-tcp-ip--negacao-de-servico"],
      blocks: [
        {
          k: "texto",
          text: "Varredura é alguém batendo em muitas portas para ver qual atende. O desenho é uma origem, um alvo, portas diferentes, um `SYN` em cada e nenhuma conversa depois. Contar `SYN` por origem não basta, porque um cliente comum abre dezenas de conexões na mesma porta. Conte quantas portas diferentes cada origem tocou.",
        },
        {
          k: "terminal",
          title: "Contar numa captura em texto",
          lines: [
            { cmd: "head -2 exemplo.txt" },
            {
              out: "01:00:00.100000 IP 198.51.100.9.50001 > 192.168.56.10.443: Flags [S], length 0\n01:00:00.100200 IP 192.168.56.10.443 > 198.51.100.9.50001: Flags [S.], length 0",
            },
            {
              cmd: "grep -F 'Flags [S],' exemplo.txt | awk '{print $3}' | cut -d. -f1-4 | sort | uniq -c",
            },
            { out: "      3 198.51.100.9" },
            {
              cmd: "grep -F 'Flags [S],' exemplo.txt | grep -F 'IP 198.51.100.9.' | awk '{print $5}' | sort | uniq -c",
            },
            { out: "      3 192.168.56.10.443:" },
          ],
        },
        {
          k: "texto",
          text: "Leia da esquerda para a direita. O `grep -F` fica com as linhas que têm aquele texto exato. O `awk` imprime uma coluna: a 3 é a origem, a 5 é o destino. O `cut` corta a porta do fim. E `sort | uniq -c` junta as iguais e conta. Aqui, três pedidos, todos na 443: um cliente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "quem-bateu-em-todas-as-portas",
            title: "Quem bateu em todas as portas",
            level: "desafio",
            prompt:
              "`~/captura.txt` é a saída de texto do `tcpdump` neste servidor, `192.168.56.10`, entre 3h10 e 3h12. Duas origens aparecem, e só uma varreu portas. Grave em `~/varredura.txt` duas linhas:\n- `origem:` e o IP de quem varreu;\n- `abertas:` e as portas em que o servidor respondeu `SYN-ACK` a essa origem, em qualquer ordem, separadas por espaço.",
            setup: { files: { "/home/ana/captura.txt": capturaDaMadrugada() } },
            goals: [
              {
                name: "A origem da varredura",
                check:
                  "f=/home/ana/varredura.txt; [ \"$(grep -ci '^ *origem:' $f)\" = 1 ] && grep -Eqi '^ *origem: *203\\.0\\.113\\.50 *$' $f",
                hint: "Quem mais mandou SYN foi um cliente. Olhe quantas portas diferentes cada origem tocou.",
              },
              {
                name: "As portas que responderam que estão abertas",
                check:
                  "f=/home/ana/varredura.txt; [ \"$(grep -ci '^ *abertas:' $f)\" = 1 ] && [ \"$(grep -i '^ *abertas:' $f | cut -d: -f2 | tr -s ', ' '\\n\\n' | grep . | sort -n | uniq | tr '\\n' ' ')\" = '22 80 443 5432 ' ]",
                hint: "A resposta de porta aberta é `Flags [S.],`, e nela o servidor está à esquerda do `>`. Filtre as que vão para a origem que varreu.",
              },
            ],
            solution: [
              "grep -F 'Flags [S],' ~/captura.txt | awk '{print $3}' | cut -d. -f1-4 | sort | uniq -c",
              "grep -F 'Flags [S],' ~/captura.txt | grep -F 'IP 203.0.113.50.' | awk '{print $5}'",
              "grep -F 'Flags [S.],' ~/captura.txt | grep -F '> 203.0.113.50.'",
              "printf 'origem: 203.0.113.50\\nabertas: 22 80 443 5432\\n' > ~/varredura.txt",
            ],
            hints: [
              "Rode os dois comandos do exemplo, trocando o arquivo e o endereço. Compare as duas origens.",
              "Para as respostas, `grep -F 'Flags [S.],' captura.txt | grep -F '> 203.0.113.50.'`. A porta está no fim do endereço do servidor.",
              "Para gravar: `printf 'origem: IP\\nabertas: 1 2 3\\n' > ~/varredura.txt`.",
            ],
            explain:
              "O cliente mandou o dobro de SYN e é inocente. A lista de portas abertas é o que o visitante levou, então é por ela que você começa: por que a 5432, porta padrão do PostgreSQL, atende a um endereço da internet? As duas portas em silêncio não aparecem em `[S.]` nem em `[R.]`.",
          },
        },
        {
          k: "texto",
          text: "Agora a palavra do colega. Negação de serviço é esgotar alguma coisa, e o que se esgota decide a defesa. Na captura ela também aparece como `SYN` sem conclusão, só que com a proporção trocada: uma porta, volume enorme, origens demais.",
        },
        {
          k: "tabela",
          caption: "O que acaba primeiro",
          head: ["Tipo", "Esgota", "Sinal", "O que ajuda"],
          rows: [
            [
              "Volume",
              "A banda do link",
              "Gráfico no teto, máquina ociosa",
              "Filtro no provedor, antes do seu link",
            ],
            [
              "Protocolo",
              "A fila de conexões pela metade",
              "Milhares de `SYN` sem o `ACK` final",
              "SYN cookies, que respondem sem guardar estado",
            ],
            [
              "Aplicação",
              "CPU ou banco",
              "Pouco tráfego, uma busca cara repetida",
              "Limite por cliente, cache, consulta mais barata",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "O link está cheio às 3h. Você cria no firewall do servidor uma regra que descarta tudo o que vem das origens suspeitas. O site volta?",
          answer:
            "Não volta. O descarte acontece depois que o pacote já ocupou o link, e no volumétrico o gargalo é ele. Quem resolve está antes: o provedor ou um serviço de mitigação. Por isso o plano se combina num dia calmo: telefone, contrato e quem pode mandar desviar o tráfego. E teste de carga, só em sistema seu ou com autorização por escrito.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A captura das 2h14: todos os pacotes de 203.0.113.50",
          code: `Nº  Horário      Origem > destino                      Informação
 1  02:14:03.10  203.0.113.50:41022 > servidor:21      [SYN]
 2  02:14:03.10  servidor:21 > 203.0.113.50:41022      [RST, ACK]
 3  02:14:03.31  203.0.113.50:41023 > servidor:22      [SYN]
 4  02:14:03.31  servidor:22 > 203.0.113.50:41023      [SYN, ACK]
 5  02:14:03.35  203.0.113.50:41023 > servidor:22      [RST]
 6  02:14:03.52  203.0.113.50:41024 > servidor:80      [SYN]
 7  02:14:03.52  servidor:80 > 203.0.113.50:41024      [SYN, ACK]
 8  02:14:03.56  203.0.113.50:41024 > servidor:80      [RST]
 9  02:14:03.73  203.0.113.50:41025 > servidor:3306    [SYN]
10  02:14:04.75  203.0.113.50:41025 > servidor:3306    [SYN] repetido
11  02:16:20.02  203.0.113.50:41090 > servidor:80      [SYN]
12  02:16:20.02  servidor:80 > 203.0.113.50:41090      [SYN, ACK]
13  02:16:20.06  203.0.113.50:41090 > servidor:80      [ACK]
14  02:16:20.07  203.0.113.50:41090 > servidor:80      GET /backup.zip
15  02:16:20.31  servidor:80 > 203.0.113.50:41090      200 OK, application/zip`,
          notes: [
            {
              from: 11,
              text: "O pacote 10 repete o 9: um segundo depois, sem resposta, o cliente insiste.",
            },
            { from: 16, text: "O `200 OK` diz que o servidor aceitou entregar o arquivo." },
          ],
        },
        {
          k: "texto",
          text: "Uma linha do tempo boa deixa outra pessoa refazer o seu caminho. Cada linha traz horário, número do pacote e o que ele mostra. A interpretação vai separada, com o nome de hipótese, e o que falta saber diz ao próximo turno onde procurar.",
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "a-linha-do-tempo-das-2h14",
    title: "A linha do tempo das 2h14",
    level: "desafio",
    prompt:
      'Responda ao colega que escreveu "DDoS", usando a captura do fim do último capítulo:\n- Pelo menos quatro linhas começando pelo horário, no formato `02:14:03 | pacotes 1 e 2 | o que aconteceu`.\n- Elas cobrem as portas 21, 22, 80 e 3306, com o estado de cada uma, e o pedido do arquivo. Cada fato cita um pacote da própria conversa.\n- Nessas linhas só entra fato: ataque, invasão, hacker e DDoS ficam fora delas.\n- Uma linha `Hipótese:` com a sua interpretação.\n- Uma linha `Não dá para afirmar:` com algo que estes pacotes não respondem.',
    starter: "02:14:03 | pacotes 1 e 2 | início do ataque\nHipótese:\nNão dá para afirmar:",
    rules: [
      {
        name: "Quatro linhas ou mais começam pelo horário",
        must: ["(?:^[ \\-*•]{0,4}0?2[:h]1[46][^\\n]*$[\\s\\S]*?){4}"],
        fix: "Comece cada linha da história pelo horário do pacote, como `02:14:03`.",
      },
      {
        name: "Porta 21 fechada, com o pacote",
        must: [
          "^(?=[^\\n]*(?<![\\d:.])21(?![\\d:]))(?=[^\\n]*(fechad|rst|reset|recus|refused))(?=[^\\n]*(?<![\\d:.])[12](?![\\d:h]|\\.\\d))",
        ],
        fix: "Diga o estado da porta 21 e cite o pacote que prova. O servidor respondeu, e a resposta foi um não.",
      },
      {
        name: "Portas 22 e 80 abertas, com os pacotes",
        must: [
          "^(?=[^\\n]*(?<![\\d:.])22(?![\\d:]))(?=[^\\n]*(abert|syn.{0,3}ack|aceit|atend))(?=[^\\n]*(?<![\\d:.])[345](?![\\d:h]|\\.\\d))",
          "^(?=[^\\n]*(?<![\\d:.])80(?![\\d:]))(?=[^\\n]*(abert|syn.{0,3}ack|aceit|atend))(?=[^\\n]*(?<![\\d:.])([678]|1[123])(?![\\d:h]|\\.\\d))",
        ],
        fix: "Para a 22 e para a 80, escreva o estado e um pacote da conversa daquela porta.",
      },
      {
        name: "Porta 3306 em silêncio, com o pacote",
        must: [
          "^(?=[^\\n]*(?<![\\d:.])3306(?!\\d))(?=[^\\n]*(filtrad|sem\\s+(nenhuma\\s+)?resposta|sil[êe]ncio|n[ãa]o\\s+(houve\\s+)?respo|nada\\s+vol|ningu[ée]m\\s+respo|nenhuma\\s+resposta|descart))(?=[^\\n]*(?<![\\d:.])(9|10)(?![\\d:h]|\\.\\d))",
        ],
        fix: "Dois SYN e nenhuma volta. Diga isso e cite o pacote 9 ou o 10.",
      },
      {
        name: "O pedido do `/backup.zip`, com horário e pacote",
        must: [
          "^(?=[ \\-*•]{0,4}0?2[:h]16)(?=[^\\n]*backup)(?=[^\\n]*(?<![\\d:.])1[1-5](?![\\d:h]|\\.\\d))",
        ],
        fix: "Às 02:16 uma conversa foi até o fim. Diga o que foi pedido, o que voltou e em que pacotes.",
      },
      {
        name: "Só fatos nas linhas com horário",
        mustNot: [
          "^[ \\-*•]{0,4}0?2[:h]1\\d[^\\n]*(ataque|ataca|atac[oa]u|invas|invad|hacker|ddos)",
        ],
        fix: "Tire das linhas com horário as palavras de interpretação. Elas cabem na hipótese.",
      },
      {
        name: "Hipótese escrita à parte",
        must: ["^[ \\-*•]{0,4}hip[óo]tese[\\s*]*:[^\\n]{20,}"],
        fix: "Diga em uma frase o que você acha que a pessoa estava fazendo.",
      },
      {
        name: "O que a captura não permite afirmar",
        must: ["^[ \\-*•]{0,4}n[ãa]o d[áa] para afirmar[\\s*]*:[^\\n]{20,}"],
        fix: "Que pergunta continua sem resposta? Pense na queda do site, no conteúdo do arquivo e em quem está por trás do endereço.",
      },
    ],
    model:
      "02:14:03 | pacotes 1 e 2 | 203.0.113.50 pede conexão na porta 21 e recebe RST: fechada\n02:14:03 | pacotes 3 a 5 | porta 22 responde SYN-ACK, está aberta; a origem corta com RST\n02:14:03 | pacotes 6 a 8 | porta 80 responde SYN-ACK, está aberta; a origem corta de novo\n02:14:03 | pacotes 9 e 10 | porta 3306 recebe dois SYN e não responde: filtrada\n02:16:20 | pacotes 11 a 15 | a mesma origem conclui a conexão na 80, pede /backup.zip e recebe 200 OK\nHipótese: varredura curta de portas, seguida da busca de um arquivo de cópia exposto no site.\nNão dá para afirmar: que isso derrubou o site. São 15 pacotes, e a queda precisa de outra evidência, como o log do servidor web.",
    hints: [
      "Agrupe os quinze pacotes por porta do servidor. Dá quatro conversas às 02:14 e uma às 02:16.",
      "Estado da porta: `RST` é fechada, `SYN, ACK` é aberta, dois `SYN` sem volta é filtrada.",
      "Para a última linha, volte à abertura da aula. Estes pacotes explicam a queda do site?",
    ],
    explain:
      "O relatório muda o que o time faz às 3h: em vez de esperar o provedor filtrar uma enchente que não existe, alguém tira o `/backup.zip` do ar e descobre o que havia nele. A plataforma confere a forma do texto. Se a hipótese se sustenta, quem diz é outra pessoa lendo os mesmos pacotes.",
  },
  recap: [
    "O MAC vale até o próximo roteador; IP e porta valem de ponta a ponta, salvo NAT.",
    "`SYN-ACK` é porta aberta, `RST` é fechada, silêncio pede uma segunda pergunta.",
    "Um IP que troca de MAC pode ser manutenção. Descubra de quem é o MAC novo antes de concluir.",
    "Com TLS você ainda vê endereços, horários, volumes e, em geral, o nome pedido no SNI.",
    "Varredura toca muitas portas com poucos pacotes; negação de serviço esgota banda, estado ou CPU.",
    "Num relatório, fato tem horário e número de pacote. O resto se chama hipótese.",
  ],
};
