import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS: InterviewQuestion[] = [
  // ---------------------------------------------------------------- rd-fundamentos (4)
  {
    id: "rd-mac-e-ip-no-salto",
    category: "rd-fundamentos",
    level: "junior",
    question:
      "Quando a estação `sala` (`10.40.10.11`) acessa `piano` (`10.42.10.11`) cruzando três roteadores, quais endereços mudam em cada salto e quais permanecem iguais até o destino?",
    answer: [
      "Os endereços IP de origem (`10.40.10.11`) e destino (`10.42.10.11`) atravessam toda a trajetória intactos, salvo quando existe tradução NAT no caminho. Já os endereços MAC de origem e destino são reescritos a cada salto camada 3, porque o quadro Ethernet vale apenas dentro do enlace local atual.",
      "Ao sair de `sala`, o quadro leva MAC de origem de `sala` e MAC de destino do gateway `10.40.10.1`. O roteador desencapsula o quadro, decrementa o TTL do pacote IPv4, consulta a tabela de encaminhamento e monta um novo quadro com seu próprio MAC de saída e o MAC do próximo roteador.",
      "A armadilha clássica é dizer que o roteador preserva o MAC original até o destino ou esquecer que um switch camada 2 puro encaminha o quadro sem alterar MAC, IP nem TTL.",
    ],
    followUps: [
      "O que acontece se o TTL chegar a zero no segundo roteador do caminho?",
      "Como esse comportamento muda se houver um firewall realizando PAT na borda?",
    ],
    topicIds: ["rd-caminho-do-pacote", "rd-camadas-e-encapsulamento", "rd-ethernet-e-mac"],
  },
  {
    id: "rd-duplex-mismatch-e-crc",
    category: "rd-fundamentos",
    level: "junior",
    question:
      "Um link Ethernet de 1 Gbps entre um switch e um servidor está em estado `UP`, mas a transferência cai drasticamente e `ip -s link` mostra erros de CRC e colisões tardias crescendo. Qual é a causa provável e como provar?",
    answer: [
      "O sintoma aponta para falha física no meio (cabo fora de especificação, conector oxidado ou fibra atenuada) ou para duplex mismatch, típico quando um lado é forçado em full-duplex e o outro permanece em autonegociação e cai para half-duplex.",
      "Em half-duplex, a ponta que transmite e recebe ao mesmo tempo dispara colisões tardias e quadros truncados com FCS inválido. Para confirmar, inspeciono a negociação nas duas pontas com `ethtool` ou `show interface`, comparando velocidade, duplex, contadores de CRC/FCS e potência óptica se houver transceptor SFP.",
      "A armadilha é apenas forçar velocidade fixa de um lado para tentar resolver rápido: em Gigabit Ethernet (1000BASE-T), a autonegociação faz parte do padrão e desabilitá-la em uma ponta apenas agrava o desalinhamento.",
    ],
    followUps: [
      "Qual a diferença entre um erro de CRC crescente e descartes na fila de saída (`tx_dropped`)?",
      "Quando uma fibra monomodo (OS2) com transceptor errado gera o mesmo sintoma de perda intermitente?",
    ],
    topicIds: ["rd-cabo-fibra-e-sinal", "rd-terminal-de-rede"],
  },
  {
    id: "rd-banda-latencia-e-unidades",
    category: "rd-fundamentos",
    level: "junior",
    question:
      "Um usuário reclama que contratou um link de 100 Mbps, mas o download aparece a cerca de 11,5 MB/s no navegador e o áudio ao vivo trava quando há pico de envio. Como você explica os dois números?",
    answer: [
      "Taxas de enlaces de rede são medidas em bits por segundo na base decimal (100 Mbps = 100 milhões de bits/s), enquanto navegadores costumam exibir transferências em bytes por segundo (MB/s ou MiB/s). Dividindo 100 Mbps por 8 obtém-se 12,5 MB/s teóricos no fio; descontando cabeçalhos Ethernet, IP e TCP, cerca de 11,5 MB/s significa que o enlace está próximo do limite.",
      "Já o áudio travando sob carga tem relação com latência, jitter e enfileiramento (bufferbloat), não com falta de banda nominal. Mesmo em um link largo, se uma transferência enche o buffer do roteador, pacotes pequenos de áudio ficam presos atrás de pacotes grandes.",
      "A armadilha é confundir banda alta com baixa latência ou dividir por 8 sem lembrar da diferença entre base decimal (MB) e base binária (MiB) e do overhead dos cabeçalhos.",
    ],
    followUps: [
      "Qual a diferença entre atraso de transmissão e atraso de propagação em uma fibra de 1.000 km?",
      "Por que aumentar o tamanho do link sozinho não garante estabilidade para áudio em tempo real?",
    ],
    topicIds: ["rd-binario-hex-e-unidades", "rd-caminho-do-pacote"],
  },
  {
    id: "rd-modelo-camadas-no-diagnostico",
    category: "rd-fundamentos",
    level: "junior",
    question:
      "Em um laboratório Linux, `ping 10.42.10.11` funciona, mas `curl https://partituras.contratempo.example` falha com timeout. O que você já descartou usando o modelo em camadas e qual o próximo teste?",
    answer: [
      "O sucesso do `ping` confirma que enlace físico, Ethernet, resolução ARP/vizinhança, endereçamento IP e roteamento de ida e volta até o destino estão saudáveis (camadas 1 a 3). Não faz sentido perder tempo trocando cabo ou revisando máscara IP.",
      "O próximo passo é testar camada 4 e serviços em ordem: resolver o nome com `dig partituras.contratempo.example` para validar DNS e depois testar a abertura da porta TCP 443 com `nc -zv` ou `curl -v`. Se a porta der timeout enquanto o ICMP responde, o suspeito principal passa a ser firewall intermediário, porta errada ou serviço escutando apenas em `127.0.0.1`.",
      "A armadilha é assumir que se o `ping` responde, a rede está totalmente livre de culpa: um firewall stateful ou um problema de MTU pode deixar pacotes ICMP pequenos passarem enquanto derruba o handshake TLS.",
    ],
    followUps: [
      "Como você diferencia timeout de conexão (`SYN` sem resposta) de recusa imediata (`Connection refused`)?",
      "O que você checa se `ping` falha por IP mas o serviço continua acessível?",
    ],
    topicIds: ["rd-camadas-e-encapsulamento", "rd-terminal-de-rede", "rd-icmp-ping-e-traceroute"],
  },

  // ---------------------------------------------------------------- rd-enderecamento (5)
  {
    id: "rd-vlsm-alinhamento-e-crescimento",
    category: "rd-enderecamento",
    level: "junior",
    question:
      "Você recebeu `10.40.16.0/22` para criar sub-redes de 400 hosts, 110 hosts, 50 hosts e três enlaces ponto a ponto. Em que ordem você aloca os blocos e qual erro de alinhamento precisa evitar?",
    answer: [
      "No VLSM, a alocação começa sempre da maior demanda para a menor: primeiro um `/23` (510 úteis, `10.40.16.0/23`) para 400 hosts, depois um `/25` (126 úteis, `10.40.18.0/25`) para 110 hosts, um `/26` (62 úteis, `10.40.18.128/26`) para 50 hosts e três `/31` (RFC 3021, como `10.40.18.192/31`, `.194/31` e `.196/31`) para os enlaces ponto a ponto.",
      "Todo prefixo precisa começar em um múltiplo exato do seu tamanho em endereços. Tentar colocar um `/25` começando em `.64` viola a fronteira binária e cria sobreposição com o bloco anterior.",
      "A armadilha é alocar sem margem de crescimento ou espalhar blocos de uma mesma unidade sem hierarquia, o que impede sumarizar rotas no roteamento dinâmico depois.",
    ],
    followUps: [
      "Quando ainda vale usar `/30` em vez de `/31` em enlaces ponto a ponto?",
      "Como você verificaria rapidamente se `10.40.18.130/26` e `10.40.18.190/26` estão na mesma sub-rede?",
    ],
    topicIds: ["rd-cidr-e-mascaras", "rd-vlsm-e-plano-de-enderecos"],
  },
  {
    id: "rd-lpm-e-rota-assimetrica",
    category: "rd-enderecamento",
    level: "junior",
    question:
      "Um roteador tem na FIB as rotas `10.40.0.0/16` via `10.40.254.1` (métrica 10) e `10.40.10.0/24` via `10.40.254.3` (métrica 50). Qual rota vence para `10.40.10.11` e por quê?",
    answer: [
      "Vence `10.40.10.0/24` via `10.40.254.3`, apesar da métrica maior. A consulta na tabela de encaminhamento aplica sempre o Longest Prefix Match (prefixo mais longo): o comprimento da máscara (`/24` contra `/16`) tem prioridade absoluta sobre distância administrativa e métrica.",
      "Distância administrativa e métrica só desempatam rotas candidatas para exatamente o mesmo prefixo e comprimento de máscara. No Linux, `ip route get 10.40.10.11` mostra imediatamente a decisão real do kernel.",
      "A armadilha é achar que uma rota estática ou com métrica menor sobrepõe um prefixo mais específico aprendido por outro caminho, ou esquecer de checar a rota de volta no destino, criando roteamento assimétrico que quebra firewalls stateful.",
    ],
    followUps: [
      "Se o enlace de `10.40.254.3` cair e a rota `/24` sumir da FIB, o que acontece com o tráfego para `10.40.10.11`?",
      "Como o roteamento assimétrico derruba conexões TCP quando há um firewall no caminho?",
    ],
    topicIds: ["rd-decisao-de-encaminhamento", "rd-rotas-estaticas-e-distancia"],
  },
  {
    id: "rd-arp-e-gateway-errado",
    category: "rd-enderecamento",
    level: "junior",
    question:
      "Uma estação recém-configurada em `10.40.10.11/24` tenta falar com `10.42.10.11`, mas `ip neigh` mostra o gateway `10.40.10.1` em estado `INCOMPLETE`. O que isso indica?",
    answer: [
      "Antes de enviar qualquer pacote para fora da sua sub-rede, a estação verifica que `10.42.10.11` não pertence a `10.40.10.0/24` e dispara um ARP Request em broadcast perguntando pelo MAC do gateway `10.40.10.1`, nunca pelo MAC do destino remoto.",
      "O estado `INCOMPLETE` significa que o ARP Request saiu, mas nenhum ARP Reply retornou. As causas típicas são porta do switch na VLAN errada, interface do gateway fora do ar, cabo desconectado ou filtragem de camada 2 (como DAI bloqueando o pacote).",
      "A armadilha é procurar defeito de roteamento no roteador remoto quando o pacote sequer conseguiu sair da LAN de origem. Outro erro comum é configurar máscara `/16` por engano na estação: ela acharia que `10.42.10.11` é local ou tentaria ARP direto fora da sub-rede.",
    ],
    followUps: [
      "Para que serve um Gratuitous ARP quando um gateway redundante assume o IP virtual?",
      "Como o IPv6 resolve o endereço físico do gateway sem usar ARP nem broadcast?",
    ],
    topicIds: ["rd-arp-e-vizinhanca", "rd-decisao-de-encaminhamento"],
  },
  {
    id: "rd-slaac-vs-dhcpv6-e-android",
    category: "rd-enderecamento",
    level: "pleno",
    question:
      "Ao implantar IPv6 numa rede Wi-Fi corporativa com notebooks e celulares Android, o que acontece se você desabilitar SLAAC (`A=0`) e tentar distribuir endereços apenas com DHCPv6 stateful (`M=1`)?",
    answer: [
      "Dispositivos Android não implementam cliente DHCPv6 stateful (RFC 9915), confiando exclusivamente em SLAAC (RFC 4862) via Router Advertisements com `RDNSS` para receber endereço e DNS. Com `A=0`, esses aparelhos ficam sem conectividade IPv6 global e recuam para IPv4 ou ficam sem acesso em redes somente IPv6.",
      "Além disso, mesmo quando DHCPv6 stateful é usado em servidores ou estações compatíveis, o gateway padrão em IPv6 nunca é entregue pelo DHCPv6: ele sempre vem do endereço link-local (`fe80::`) anunciado no Router Advertisement.",
      "A armadilha é copiar o modelo mental de DHCPv4 para o IPv6 e desligar SLAAC achando que isso aumenta controle. Em redes de usuários heterogêneas, mantém-se `/64` com SLAAC + `RDNSS` (ou SLAAC combinado com DHCPv6 stateless `O=1`) e reserva-se DHCPv6-PD (`IA_PD`) para delegar prefixos a roteadores.",
    ],
    followUps: [
      "Por que todas as redes locais IPv6 devem usar prefixo `/64` em vez de `/96` ou `/120`?",
      "Qual o papel das flags `A`, `M` e `O` num Router Advertisement?",
    ],
    topicIds: [
      "rd-icmpv6-ndp-e-slaac",
      "rd-dhcpv6-e-delegacao-de-prefixos",
      "rd-plano-de-enderecamento-ipv6",
    ],
  },
  {
    id: "rd-icmpv6-bloqueio-e-nat64",
    category: "rd-enderecamento",
    level: "pleno",
    question:
      "Por que bloquear todo ICMPv6 no firewall quebra completamente uma rede IPv6, ao contrário do que muitos administradores faziam com ICMP no IPv4?",
    answer: [
      "No IPv6, o ICMPv6 não serve apenas para `ping`: ele transporta o Neighbor Discovery Protocol (RS, RA, NS, NA e DAD), que substitui o ARP e a descoberta de roteadores, além das mensagens `Packet Too Big`, indispensáveis para o Path MTU Discovery porque roteadores IPv6 nunca fragmentam pacotes em trânsito.",
      "Se o firewall descartar ICMPv6 indiscriminadamente, estações não descobrem o MAC do gateway, não validam endereços duplicados e conexões travam silenciosamente em enlaces com MTU reduzido. A RFC 4890 define exatamente quais tipos de ICMPv6 devem ser permitidos.",
      "A armadilha é aplicar regras legadas de bloqueio total de ICMP ao migrar para pilha dupla ou NAT64/DNS64. Em cenários de transição, manter `Packet Too Big` e NDP liberados é obrigatório para que o Happy Eyeballs (RFC 8305) e o tráfego traduzido operem sem quedas.",
    ],
    followUps: [
      "Como o Happy Eyeballs v2 evita que um IPv6 quebrado deixe o usuário esperando dezenas de segundos?",
      "Como funciona o prefixo `64:ff9b::/96` em uma rede somente IPv6 com NAT64 e DNS64?",
    ],
    topicIds: ["rd-icmpv6-ndp-e-slaac", "rd-pilha-dupla-e-transicao", "rd-mtu-mss-e-fragmentacao"],
  },

  // ---------------------------------------------------------------- rd-comutacao (4)
  {
    id: "rd-cam-flooding-e-envelhecimento",
    category: "rd-comutacao",
    level: "junior",
    question:
      "Em que situações um switch Ethernet encaminha um quadro unicast por todas as portas da VLAN (exceto a de entrada), e quando isso passa a indicar um problema sério?",
    answer: [
      "O switch aprende endereços associando o MAC de origem à porta e VLAN de entrada na tabela CAM. Quando chega um quadro cujo MAC de destino ainda não está na tabela (unicast desconhecido), o switch inunda o quadro por todas as outras portas daquela VLAN até o destino responder.",
      "Em operação normal, isso dura poucos quadros. Torna-se um problema quando ocorre com frequência alta: exaustão da tabela CAM (MAC flooding), temporizador de aging da CAM menor que o cache ARP dos roteadores (causando flooding contínuo em tráfego assimétrico) ou instabilidade de MAC trocando de porta por causa de loop L2.",
      "A armadilha é confundir unknown unicast flooding com tráfego broadcast. Monitorar mudanças rápidas de porta na tabela CAM (`bridge fdb show` ou logs de MAC flapping) denuncia loops antes de derrubar o switch.",
    ],
    followUps: [
      "Por que um switch separa domínios de colisão por porta, mas não separa domínios de broadcast sem VLANs?",
      "O que acontece se o aging time da tabela CAM for de 60 s enquanto o timeout ARP do roteador for de 4 horas?",
    ],
    topicIds: ["rd-switch-e-tabela-cam", "rd-vlans-e-trunk-8021q"],
  },
  {
    id: "rd-vlan-nativa-mismatch",
    category: "rd-comutacao",
    level: "junior",
    question:
      "Dois switches estão ligados por um trunk 802.1Q, mas um lado está com VLAN nativa 10 (`sala`) e o outro com VLAN nativa 20 (`visita`). O que acontece com os quadros sem tag?",
    answer: [
      "Em um trunk 802.1Q, os quadros da VLAN nativa trafegam sem o cabeçalho de 4 bytes (`0x8100`). Quando o primeiro switch envia um quadro da VLAN 10 sem tag, o segundo switch recebe esse quadro sem tag e o entrega na sua própria VLAN nativa — a VLAN 20.",
      "O resultado é vazamento direto de tráfego camada 2 entre domínios que deveriam ser isolados, além de falhas de Spanning Tree e mistura de servidores DHCP entre `sala` e `visita`.",
      "A armadilha é deixar a VLAN 1 padrão como nativa carregando tráfego de produção ou de gerência. A prática segura é usar uma VLAN nativa dedicada e sem portas de acesso associadas, igual nas duas pontas, ou configurar todas as VLANs com tag no trunk.",
    ],
    followUps: [
      "Qual a diferença entre uma porta de acesso com PVID 10 e uma porta trunk permitindo a VLAN 10?",
      "Como um router-on-a-stick difere de SVIs em um switch camada 3 quando o tráfego entre VLANs cresce?",
    ],
    topicIds: ["rd-vlans-e-trunk-8021q", "rd-roteamento-entre-vlans"],
  },
  {
    id: "rd-stp-root-e-bpdu-guard",
    category: "rd-comutacao",
    level: "pleno",
    question:
      "Por que nunca se deve deixar a eleição de Root Bridge do Spanning Tree no padrão de fábrica, e qual o papel conjunto de PortFast (edge) com BPDU Guard?",
    answer: [
      "Sem configurar prioridade explicitamente, a eleição do Root Bridge desempata pelo menor endereço MAC. Um switch antigo de acesso, com enlaces mais lentos e posicionado na ponta do prédio, pode virar a raiz e forçar todo o tráfego do campus a dar voltas subótimas.",
      "Nas portas de acesso ligadas a estações, habilitar porta de borda (PortFast/edge) evita a espera de convergência do STP quando o cabo é conectado. Contudo, se alguém plugar um switch não autorizado nessa porta, pode injetar BPDUs e provocar loop ou sequestrar a raiz; o BPDU Guard derruba a porta (`err-disable`) imediatamente ao receber qualquer BPDU.",
      "A armadilha é ativar PortFast sem BPDU Guard ou usar STP clássico (802.1D) onde RSTP (802.1w) já existe, perdendo dezenas de segundos de convergência desnecessariamente.",
    ],
    followUps: [
      "Qual a diferença entre Root Guard e BPDU Guard, e onde cada um é aplicado?",
      "Quando faz mais sentido abandonar enlaces redundantes em L2 e levar roteamento camada 3 até a camada de distribuição ou acesso?",
    ],
    topicIds: ["rd-spanning-tree-e-loops", "rd-projeto-de-campus-e-poe"],
  },
  {
    id: "rd-lacp-fluxo-unico-e-mlag",
    category: "rd-comutacao",
    level: "pleno",
    question:
      "Você agregou dois cabos de 1 Gbps com LACP (802.1AX) entre dois switches, mas uma cópia única de arquivo grande não passa de 1 Gbps. O LACP está quebrado?",
    answer: [
      "Não: esse é o comportamento esperado do LACP. Para impedir reordenação de pacotes TCP, o agregador calcula um hash (baseado em MAC, IP e/ou portas L4) e fixa todos os pacotes de um mesmo fluxo em um único enlace físico membro.",
      "A capacidade agregada de 2 Gbps aparece quando há múltiplos fluxos paralelos cujos hashes se distribuem pelos dois cabos. Se a política de hash estiver apenas em L2 (MAC origem/destino) entre dois roteadores, todos os fluxos entre eles cairão no mesmo cabo mesmo havendo centenas de conexões; trocar o hash para L3+L4 resolve a distribuição.",
      "A armadilha é vender agregação de 2x1 Gbps como um tubo único de 2 Gbps para um único fluxo, ou esquecer que LACP comum só agrega cabos no mesmo switch — para redundância de chassi sem bloquear metade dos links via STP, é preciso MLAG/vPC.",
    ],
    followUps: [
      "Qual a diferença entre LACP em modo ativo/passivo e agregação estática sem LACP quando uma fibra sofre falha unidirecional?",
      "Para que serve o peer-link em uma arquitetura MLAG?",
    ],
    topicIds: ["rd-agregacao-lacp-e-mlag", "rd-spanning-tree-e-loops"],
  },

  // ---------------------------------------------------------------- rd-transporte (4)
  {
    id: "rd-bdp-e-janela-tcp",
    category: "rd-transporte",
    level: "pleno",
    question:
      "Um enlace entre duas unidades tem 1 Gbps e RTT de 40 ms, sem perda de pacotes, mas uma única transferência TCP não passa de 13 Mbps. O que pode estar travando a vazão?",
    answer: [
      "Calculando o Produto Atraso-Banda (BDP): 1.000.000.000 bits/s × 0,040 s = 40.000.000 bits, ou 5 MB de dados em voo necessários para encher o tubo. Se a janela de recepção TCP (`rwnd`) estiver limitada a 64 KB (por Window Scaling desabilitado ou buffer de socket pequeno), a vazão máxima teórica cai para 65.535 B / 0,040 s ≈ 1,64 MB/s, cerca de 13 Mbps.",
      "A confirmação vem no Wireshark ou em `ss -ti`: basta checar se a opção Window Scale foi negociada no `SYN`/`SYN-ACK` e se o emissor para repetidamente esperando espaço na janela anunciada pelo receptor.",
      "A armadilha é culpar o roteador ou o provedor quando o gargalo está na janela TCP de um host ou em um firewall antigo que remove opções TCP no handshake.",
    ],
    followUps: [
      "Qual a diferença entre controle de fluxo (`rwnd`) e controle de congestionamento (`cwnd`)?",
      "Em que cenário o algoritmo BBR supera o CUBIC (RFC 9438) em enlaces com alguma perda aleatória?",
    ],
    topicIds: ["rd-tcp-janelas-e-congestionamento", "rd-tcp-conexao-e-entrega"],
  },
  {
    id: "rd-pmtud-blackhole-e-mss",
    category: "rd-transporte",
    level: "pleno",
    question:
      "Usuários conectam no site corporativo por uma VPN: `ping` pequeno funciona e o handshake TCP completa, mas páginas maiores congelam logo no início do TLS. Como você diagnostica e resolve?",
    answer: [
      "Esse é o retrato clássico de buraco negro de Path MTU Discovery (PMTUD). O handshake TCP e o `ping` têm pacotes pequenos e passam pelo túnel, mas quando o servidor envia o certificado TLS em segmentos cheios (MSS 1460 B, pacote IPv4 de 1500 B com flag DF ligada), o roteador do túnel precisa descartá-los porque o MTU útil é menor (por exemplo, 1420 B).",
      "Se um firewall no caminho bloqueia mensagens ICMP Type 3 Code 4 (`Fragmentation Needed`) em IPv4 ou `Packet Too Big` em IPv6, o remetente nunca descobre o MTU menor e retransmite o mesmo pacote grande até dar timeout. Eu provo isso com `ping -M do -s 1472` reduzindo o tamanho até passar e conferindo no `tcpdump` os pacotes grandes sem ACK.",
      "A correção combina liberar as mensagens ICMP de MTU no firewall e aplicar MSS clamping na borda do túnel (como 1360 B), ajustando o MSS negociado no `SYN` antes que a aplicação envie dados.",
    ],
    followUps: [
      "Por que em IPv6 o roteador intermediário não pode simplesmente fragmentar o pacote grande?",
      "Qual o tamanho do cabeçalho TCP+IPv4 padrão que explica MSS 1460 B num MTU Ethernet de 1500 B?",
    ],
    topicIds: ["rd-mtu-mss-e-fragmentacao", "rd-captura-com-wireshark-e-tcpdump"],
  },
  {
    id: "rd-quic-http3-na-rede",
    category: "rd-transporte",
    level: "pleno",
    question:
      "O que muda para firewalls, NATs e equipes de diagnóstico quando o tráfego web migra de HTTP/2 (TCP + TLS) para HTTP/3 sobre QUIC (UDP/443)?",
    answer: [
      "O QUIC (RFC 9000) move confiabilidade, controle de congestionamento e criptografia TLS 1.3 para dentro da camada de transporte sobre UDP/443, eliminando o bloqueio de cabeça de fila (HoL blocking) entre streams independentes e permitindo migração de conexão quando o celular troca de Wi-Fi para 5G.",
      "Para a rede, quase todo o cabeçalho de transporte vai cifrado: firewalls deixam de enxergar flags `SYN`/`FIN`/`RST` e números de sequência TCP, e tabelas de NAT precisam lidar com timeouts de estado UDP mais curtos e pacotes de inicialização maiores (mínimo 1200 B).",
      "A armadilha é achar que bloquear UDP/443 melhora a segurança por si só sem avaliar o impacto: clientes modernos fazem fallback para TCP/443, mas isso desperdiça tentativas iniciais e esconde o verdadeiro problema de política ou inspeção.",
    ],
    followUps: [
      "Como o QUIC reduz o tempo de estabelecimento de conexão comparado a TCP + TLS 1.2?",
      "O que um engenheiro ainda consegue observar num PCAP de QUIC sem ter a chave de sessão?",
    ],
    topicIds: ["rd-tls-http-e-quic", "rd-udp-e-portas", "rd-captura-com-wireshark-e-tcpdump"],
  },
  {
    id: "rd-wireshark-rede-ou-aplicacao",
    category: "rd-transporte",
    level: "junior",
    question:
      "Uma API está demorando 2 segundos para responder e o time de desenvolvimento culpa a rede. Como você usa uma captura `tcpdump`/Wireshark para provar de quem é o atraso?",
    answer: [
      "Medindo dois intervalos separados na mesma conexão TCP capturada no cliente ou próximo ao servidor: primeiro o tempo entre `SYN` e `SYN-ACK` (que mede o RTT puro da rede), e depois o delta entre o envio da requisição HTTP (`PSH,ACK` do cliente) e a primeira resposta com dados do servidor, observando se o servidor mandou apenas um `ACK` vazio rápido e demorou quase 2 segundos para devolver o payload.",
      "Se o RTT do handshake é de 8 ms, não há retransmissões nem Zero Window, e o servidor devolve o `ACK` em 8 ms mas só envia os dados HTTP 1.980 ms depois, a prova objetiva é de processamento lento na aplicação ou banco de dados, não na malha.",
      "A armadilha é olhar apenas o tempo total da requisição sem separar tempo de transporte de tempo de resposta do servidor, ou capturar no lado errado sem sincronismo de relógio quando se comparam duas capturas.",
    ],
    followUps: [
      "Qual filtro de captura BPF você usaria no `tcpdump` para gravar apenas o tráfego de um host específico na porta 443 sem encher o disco?",
      "O que indica uma sequência de pacotes `TCP Dup ACK` seguida de `Fast Retransmission`?",
    ],
    topicIds: ["rd-captura-com-wireshark-e-tcpdump", "rd-tcp-conexao-e-entrega"],
  },

  // ---------------------------------------------------------------- rd-servicos (4)
  {
    id: "rd-dhcp-relay-e-giaddr",
    category: "rd-servicos",
    level: "junior",
    question:
      "Na Matriz, o servidor ISC Kea DHCP fica na VLAN 30 (`10.40.30.12`). Como ele sabe entregar um IP de `10.40.10.0/24` para quem está na VLAN 10 e de `10.40.20.0/24` para quem está na VLAN 20?",
    answer: [
      "O `DHCPDISCOVER` nasce em broadcast camada 2 (`255.255.255.255`) e não atravessa roteadores sozinho. O agente DHCP Relay configurado nas interfaces de gateway (`10.40.10.1` e `10.40.20.1`) intercepta o broadcast, grava o próprio IP da interface receptora no campo `giaddr` do pacote e o encaminha em unicast para `10.40.30.12`.",
      "Ao ler `giaddr = 10.40.10.1`, o ISC Kea escolhe exatamente o escopo correspondente a `10.40.10.0/24` e devolve o `DHCPOFFER` em unicast para o relay, que o entrega ao cliente na VLAN correta.",
      "A armadilha é abrir rota ou regra de firewall apenas para a porta UDP 67 sem liberar a volta pela UDP 68/67 entre o servidor e o IP do relay, ou esquecer que a renovação T1 (50% do lease) ocorre em unicast direto entre cliente e servidor DHCP.",
    ],
    followUps: [
      "O que acontece se o firewall permitir o relay até `10.40.30.12`, mas bloquear unicast da VLAN 10 direto para `10.40.30.12` na hora da renovação T1?",
      "Qual a diferença entre os timers T1 (50%) e T2 (87,5%) de uma concessão DHCP?",
    ],
    topicIds: ["rd-dhcp-e-relay", "rd-roteamento-entre-vlans"],
  },
  {
    id: "rd-dnssec-servfail-e-ttl",
    category: "rd-servicos",
    level: "pleno",
    question:
      "Depois de uma migração de zona autoritativa, clientes que usam o Unbound (`10.40.30.53`) passaram a receber `SERVFAIL` para um domínio que responde normalmente com `dig +cd`. Qual é a causa mais provável?",
    answer: [
      "A opção `+cd` (Checking Disabled) desliga a validação DNSSEC no resolvedor recursivo. Se a consulta funciona com `+cd` e devolve `SERVFAIL` sem ela, a cadeia de confiança DNSSEC está quebrada.",
      "As causas mais comuns após migração são registro `DS` antigo publicado na zona pai (como no Registro.br) apontando para uma `DNSKEY` que não assina mais a zona, assinaturas `RRSIG` expiradas ou relógio desalinhado no servidor. Eu confirmo comparando `dig DS` na zona pai com `dig DNSKEY` na zona filha e checando o tempo via NTP.",
      "A armadilha é desabilitar DNSSEC no resolvedor interno em vez de corrigir o `DS`/assinatura no autoritativo, ou esquecer de baixar o TTL antes de uma troca de IP esperando propagação imediata.",
    ],
    followUps: [
      "Qual a diferença entre `NXDOMAIN` e `SERVFAIL` na hora de diagnosticar um incidente de DNS?",
      "Quando uma consulta DNS precisa sair do UDP/53 e refazer a pergunta em TCP/53?",
    ],
    topicIds: [
      "rd-dns-arquitetura-e-resolucao",
      "rd-dns-operacao-e-dnssec",
      "rd-ntp-e-sincronismo",
    ],
  },
  {
    id: "rd-cgnat-portas-e-logs-brasil",
    category: "rd-servicos",
    level: "pleno",
    question:
      "Em um provedor brasileiro usando CGNAT (`100.64.0.0/10`), quais problemas técnicos surgem quando muitos assinantes dividem o mesmo IPv4 público e como reduzir o volume de logs exigido para rastreabilidade?",
    answer: [
      "Compartilhar um IPv4 público via PAT cria exaustão de portas efêmeras na tabela de tradução (`conntrack`), quebra serviços que dependem de conexão de entrada e provoca bloqueios cruzados quando um assinante gera abuso e todos no mesmo IP sofrem bloqueio ou CAPTCHA.",
      "Em vez de gravar cada conexão individual (o que gera terabytes de registros), a prática recomendada (RFC 7422 e guias do `bcp.nic.br`) é o CGNAT determinístico: cada cliente recebe uma faixa fixa e conhecida de portas num IP público, reduzindo drasticamente o log enquanto preserva a rastreabilidade exigida pelo Marco Civil da Internet (IP público, porta de origem e carimbo de hora sincronizado via NTP).",
      "A armadilha é guardar logs sem a porta de origem ou com relógio sem sincronismo NTP confiável: sem a porta e a hora exata, é impossível identificar qual assinante originou a sessão.",
    ],
    followUps: [
      "Por que implantar IPv6 nativo é a forma mais eficaz de aliviar a carga de um CGNAT?",
      "O que é hairpin NAT e quando ele ocorre em uma rede com servidores publicados internamente?",
    ],
    topicIds: ["rd-nat-pat-e-cgnat", "rd-ntp-e-sincronismo", "rd-pilha-dupla-e-transicao"],
  },
  {
    id: "rd-balanceamento-l4-vs-l7",
    category: "rd-servicos",
    level: "pleno",
    question:
      "Quando você escolhe balanceamento L4 (incluindo DSR) em vez de balanceamento L7 (HAProxy ou Envoy) para publicar um serviço corporativo?",
    answer: [
      "Escolho balanceamento L7 quando preciso inspecionar HTTP/TLS para rotear por caminho ou host, encerrar TLS de forma centralizada, injetar `X-Forwarded-For`, aplicar limites por requisição ou fazer health checks que validam se a aplicação realmente responde código 200.",
      "Escolho balanceamento L4 quando o protocolo não é HTTP, quando preciso de máxima vazão com menor uso de CPU ou quando não posso encerrar TLS no balanceador. Com Direct Server Return (DSR), o tráfego de resposta volta direto do backend ao cliente sem passar de novo pelo balanceador, evitando gargalo em streaming ou downloads pesados.",
      "A armadilha é usar apenas check TCP em um balanceador L4/L7 para uma aplicação web que trava internamente: a porta 80 continua aceitando handshake enquanto o serviço devolve erro 500 para todos os usuários.",
    ],
    followUps: [
      "Para que serve o PROXY Protocol quando um balanceador L4 encaminha conexões para um servidor web?",
      "Como o anycast com BGP complementa um balanceador local entre sites geograficamente separados?",
    ],
    topicIds: ["rd-balanceamento-l4-e-l7", "rd-tls-http-e-quic"],
  },

  // ---------------------------------------------------------------- rd-roteamento (4)
  {
    id: "rd-ospf-travado-exstart-ou-init",
    category: "rd-roteamento",
    level: "junior",
    question:
      "Ao ligar `matriz` e `farol` no OSPF, a adjacência trava em `ExStart`/`Exchange` ou nem sai de `Init`. O que você checa em cada caso?",
    answer: [
      "Se trava em `ExStart`/`Exchange`, a causa mais frequente é divergência de MTU entre as interfaces: o pacote Database Description (DBD) informa o MTU e, por padrão, o OSPF recusa avançar para `Full` quando os valores não batem. Também pode haver Router ID duplicado.",
      "Se fica em `Init`, um lado recebe o `Hello` do vizinho, mas o retorno não volta ou o próprio Router ID não aparece na lista de vizinhos do outro lado — sinal de falha unidirecional, ACL bloqueando protocolo IP 89 ou multicast `224.0.0.5`. Se nem sai de `Down`, verifico parâmetros que precisam coincidir no `Hello`: área, máscara (em redes broadcast), timers Hello/Dead, autenticação e flag de área stub.",
      "A armadilha é usar `ip ospf mtu-ignore` como reflexo imediato sem corrigir o MTU real do enlace: a adjacência sobe, mas pacotes grandes de dados continuam sofrendo descarte depois.",
    ],
    followUps: [
      "Por que alterar o tipo de rede OSPF de `broadcast` para `point-to-point` em um enlace `/31` melhora a convergência?",
      "Qual o efeito de não ajustar a banda de referência (`auto-cost reference-bandwidth`) em uma rede com links de 1 Gbps e 10 Gbps?",
    ],
    topicIds: ["rd-ospf-fundamentos-e-adjacencia", "rd-ospf-multiarea-e-ospfv3"],
  },
  {
    id: "rd-ospf-vs-isis-e-multiarea",
    category: "rd-roteamento",
    level: "pleno",
    question:
      "Quando uma rede cresce e vira backbone de operadora ou grande campus, por que muitos arquitetos preferem IS-IS ou dividem o OSPF em múltiplas áreas?",
    answer: [
      "No OSPF multiárea, isolar domínios atrás da Área 0 com ABRs permite sumarizar prefixos e conter recalculos completos de SPF quando um enlace instável oscila dentro de uma área periférica, reduzindo o tamanho da LSDB.",
      "Grandes provedores frequentemente optam por IS-IS porque ele roda diretamente sobre camada 2 (sem depender de endereçamento IP para formar adjacências, facilitando a proteção do plano de controle), suporta IPv4, IPv6 e extensões como Segment Routing por meio de TLVs em uma única instância, e escala de forma limpa em redes com centenas de roteadores.",
      "A armadilha é criar áreas OSPF desconectadas da Área 0 sem planejamento ou subdividir cedo demais uma rede pequena de dez roteadores, adicionando complexidade operacional sem ganho real.",
    ],
    followUps: [
      "Qual a diferença entre uma área Stub, Totally Stubby e NSSA no OSPF?",
      "Por que o OSPFv3 usa endereços IPv6 link-local para formar vizinhanças entre roteadores?",
    ],
    topicIds: ["rd-ospf-multiarea-e-ospfv3", "rd-isis-para-grandes-redes"],
  },
  {
    id: "rd-redistribuicao-loops-e-tags",
    category: "rd-roteamento",
    level: "pleno",
    question:
      "Ao redistribuir rotas mutuamente entre dois domínios de roteamento em dois roteadores de borda redundantes, como surge um loop de roteamento e como você o impede?",
    answer: [
      "Quando o roteador A redistribui um prefixo do domínio 1 para o domínio 2, o roteador B aprende esse prefixo pelo domínio 2 e, se não houver controle, pode reinjetá-lo de volta no domínio 1 com distância administrativa ou métrica mais atraente. Os pacotes passam a circular entre A e B até o TTL expirar.",
      "A defesa padrão usa route tags acopladas a `route-map` e `prefix-list`: ao redistribuir do domínio 1 para o 2, marco a rota com uma tag específica (por exemplo, tag 100) e configuro o filtro de volta para negar qualquer prefixo carregando essa tag, além de restringir explicitamente quais blocos podem cruzar a fronteira.",
      "A armadilha é fazer redistribuição aberta sem `prefix-list` nem semente de métrica explícita, deixando uma rota acidental de laboratório ou uma rota padrão invadir todo o IGP.",
    ],
    followUps: [
      "Qual a diferença entre `ip prefix-list ... ge 24 le 24` e uma entrada sem `ge`/`le`?",
      "Como a distância administrativa de rotas internas versus externas influencia o risco de caminho subótimo?",
    ],
    topicIds: ["rd-redistribuicao-e-filtros-igp", "rd-rotas-estaticas-e-distancia"],
  },
  {
    id: "rd-vrrp-tracking-e-bfd",
    category: "rd-roteamento",
    level: "pleno",
    question:
      "No anel do Contratempo, por que configurar VRRP v3 sem uplink tracking pode gerar buraco negro, e por que combinar OSPF com BFD muda radicalmente a percepção de queda em uma transmissão ao vivo?",
    answer: [
      "No VRRP v3 (RFC 9568), o roteador mestre mantém o IP virtual enquanto sua interface LAN continua ativa. Se o enlace de saída (uplink) dele cair mas a LAN permanecer ligada, ele continua atraindo os pacotes da VLAN e descartando o tráfego. Com uplink tracking, a queda do uplink reduz a prioridade VRRP abaixo da do backup, forçando a troca limpa do gateway.",
      "No anel interno, o Dead Interval padrão do OSPF leva 40 segundos para detectar um enlace que parou de encaminhar sem baixar fisicamente a interface (como em um trecho óptico intermediário com switch). O BFD (RFC 5880) envia sondas leves a cada centena de milissegundos e avisa o OSPF em menos de 1 segundo para recalcular o caminho.",
      "A armadilha é reduzir os timers do próprio OSPF para valores agressivos em vez de usar BFD, sobrecarregando a CPU do plano de controle e provocando quedas falsas sob carga.",
    ],
    followUps: [
      "Quando você desabilita ou atrasa a preempção no VRRP após um roteador reiniciar?",
      "Como o ECMP divide fluxos entre dois caminhos de mesmo custo sem reordenar pacotes TCP?",
    ],
    topicIds: ["rd-vrrp-e-redundancia-de-gateway", "rd-bfd-ecmp-e-convergencia"],
  },

  // ---------------------------------------------------------------- rd-bgp (5)
  {
    id: "rd-ibgp-split-horizon-e-next-hop-self",
    category: "rd-bgp",
    level: "pleno",
    question:
      "Você fechou eBGP em `matriz` e `farol` e uma sessão iBGP entre eles. Por que `farol` vê o prefixo externo na tabela BGP, mas marca a rota como inválida e não a instala na FIB?",
    answer: [
      "Por padrão, ao anunciar via iBGP um prefixo aprendido por eBGP, `matriz` preserva o atributo `NEXT_HOP` original — o IP do enlace externo de `provedora`. Se `farol` não possui rota no IGP para aquele enlace externo, o `NEXT_HOP` fica inalcançável e o BGP recusa instalar o prefixo na FIB.",
      "A solução padrão é ativar `next-hop-self` na sessão iBGP (fechada entre loopbacks alcançáveis via OSPF/IS-IS), fazendo `matriz` anunciar seu próprio loopback como próximo salto. Além disso, ao crescer para três ou mais roteadores internos, a regra de split-horizon do iBGP impede repassar rotas iBGP a outro vizinho iBGP, exigindo malha completa ou Route Reflectors (RFC 4456).",
      "A armadilha é redistribuir toda a tabela BGP para dentro do OSPF para tentar resolver alcance de `NEXT_HOP`, derrubando a memória e a estabilidade do IGP.",
    ],
    followUps: [
      "Por que sessões iBGP são fechadas entre interfaces de loopback em vez de IPs dos enlaces físicos?",
      "Como um Route Reflector evita loops sem alterar o `AS_PATH`?",
    ],
    topicIds: ["rd-ibgp-e-route-reflectors", "rd-sistemas-autonomos-e-ebgp"],
  },
  {
    id: "rd-bgp-engenharia-saida-vs-entrada",
    category: "rd-bgp",
    level: "pleno",
    question:
      "Com dois provedores (`provedora` e `provedorb`), qual atributo você ajusta para direcionar o tráfego de saída e por que controlar o tráfego de entrada é muito menos determinístico?",
    answer: [
      "Para controlar a saída dentro do próprio `AS 64500`, ajusto `LOCAL_PREF` na entrada das sessões: quanto maior o valor, maior a preferência, e esse atributo é propagado a todo o iBGP para que todos os roteadores internos concordem na saída.",
      "Para influenciar a entrada (o retorno vindo da internet), não tenho controle direto sobre a tabela de terceiros. Uso `AS_PATH` prepending (repetindo `64500` no anúncio menos preferido), comunidades BGP oferecidas pelo provedor para reduzir `LOCAL_PREF` lá na rede dele ou, em último caso, anúncio de prefixos mais específicos (como dois `/24` além de um `/23`, respeitando o mínimo aceito na internet).",
      "A armadilha é exagerar no `AS_PATH` prepending achando que sempre resolve: se o provedor concorrente der `LOCAL_PREF` maior para clientes ou peering local, ele ignora o `AS_PATH` mais longo porque `LOCAL_PREF` é avaliado antes na seleção BGP.",
    ],
    followUps: [
      "Por que o atributo `MED` só influencia diretamente quando dois enlaces chegam ao mesmo sistema autônomo vizinho?",
      "Como a comunidade Graceful Shutdown (RFC 8326) evita perda de pacotes ao drenar uma sessão BGP antes de manutenção?",
    ],
    topicIds: ["rd-atributos-e-selecao-bgp", "rd-multihoming-e-engenharia-de-trafego"],
  },
  {
    id: "rd-bgp-route-leak-e-rpki",
    category: "rd-bgp",
    level: "pleno",
    question:
      "Como um cliente multihomed com dois provedores pode provocar acidentalmente um route leak grave, e o que o RPKI/ROV impede — e o que ele não impede sozinho?",
    answer: [
      "Se o roteador do `AS 64500` anunciar de volta para `provedorb` os prefixos aprendidos de `provedora`, o Contratempo passa a atrair tráfego da internet como se fosse trânsito entre os dois provedores, saturando seus próprios enlaces e derrubando a conectividade. A prevenção obrigatória é aplicar `prefix-list` de saída permitindo anunciar apenas os próprios blocos e os de eventuais clientes diretos.",
      "O RPKI com ROAs e validação de origem (ROV) valida criptograficamente se o ASN de origem está autorizado a anunciar aquele prefixo e comprimento máximo, descartando anúncios `Invalid` (sequestro de origem ou erro de digitação de prefixo).",
      "A armadilha é achar que RPKI sozinho impede route leaks: em um vazamento, o ASN de origem do prefixo continua válido no ROA, então o anúncio permanece `Valid`. Combater leaks exige filtros rígidos de cliente/provedor baseados em IRR, `max-prefix` e práticas MANRS.",
    ],
    followUps: [
      "Qual a diferença entre os três estados de validação RPKI (`Valid`, `Invalid` e `NotFound`) e qual ação tomar em cada um?",
      "Para que serve o limite `max-prefix` numa sessão eBGP com um participante de IXP?",
    ],
    topicIds: ["rd-seguranca-bgp-rpki-e-manrs", "rd-multihoming-e-engenharia-de-trafego"],
  },
  {
    id: "rd-ixp-route-server-e-peering",
    category: "rd-bgp",
    level: "junior",
    question:
      "Qual é a vantagem prática de se conectar a um ponto de troca de tráfego como o IX.br com Route Servers em vez de enviar todo o tráfego pelos provedores de trânsito?",
    answer: [
      "No IXP, participantes conectados na mesma malha camada 2 trocam tráfego diretamente entre si sem pagar por tráfego de trânsito nem dar voltas por outras cidades ou países, reduzindo latência e melhorando a resiliência.",
      "Os Route Servers (rodando BIRD ou OpenBGPD) permitem fechar uma única sessão BGP redundante e receber rotas de centenas de participantes de uma vez, preservando o `NEXT_HOP` do participante real para que o plano de dados trafegue direto entre os roteadores sem passar pelo Route Server.",
      "A armadilha é esquecer que o IXP não substitui o trânsito IP: você alcança apenas os prefixos anunciados pelos participantes daquele IX, continuando dependente de trânsito para o restante da internet.",
    ],
    followUps: [
      "Qual a diferença entre peering público via Route Server e peering privado (bilateral ou PNI)?",
      "Por que manter o cadastro atualizado no PeeringDB agiliza acordos de peering?",
    ],
    topicIds: ["rd-ixp-peering-e-transito", "rd-atributos-e-selecao-bgp"],
  },
  {
    id: "rd-mp-bgp-ipv6-e-filtros",
    category: "rd-bgp",
    level: "pleno",
    question:
      "Ao ativar BGP para IPv6 na borda, quais diferenças críticas de anúncio mínimo, `NEXT_HOP` e filtragem você precisa garantir para não deixar a família IPv6 desprotegida?",
    answer: [
      "Na internet global, o menor prefixo aceito na tabela DFZ costuma ser `/24` em IPv4 e `/48` em IPv6; anunciar um `/64` individual será filtrado pelos provedores. Além disso, o MP-BGP (RFC 4760) separa cada família de endereços (`ipv4 unicast`, `ipv6 unicast`), o que significa que filtros, `max-prefix` e validação RPKI precisam ser aplicados explicitamente em ambas.",
      "Um detalhe comum em eBGP IPv6 sobre enlaces globais é garantir que o `NEXT_HOP` não fique preso apenas a um endereço link-local incompatível quando redistribuído ou refletido, usando `next-hop-self` em iBGP. Já em fabrics modernos, a RFC 8950 permite até carregar rotas IPv4 usando next-hop IPv6.",
      "A armadilha é copiar apenas a política IPv4 e esquecer de ativar `no bgp default ipv4-unicast` ou deixar a família IPv6 sem filtro de entrada e saída, expondo a borda a route leaks em IPv6.",
    ],
    followUps: [
      "Por que desabilitar `bgp default ipv4-unicast` no FRR evita anúncios acidentais em sessões IPv6?",
      "Qual a diferença entre usar um bloco `/48` ancorado por rota blackhole e anunciar redes conectadas diretamente no BGP?",
    ],
    topicIds: ["rd-bgp-em-ipv6-e-mp-bgp", "rd-seguranca-bgp-rpki-e-manrs"],
  },

  // ---------------------------------------------------------------- rd-wifi (4)
  {
    id: "rd-wifi-potencia-maxima-mito",
    category: "rd-wifi",
    level: "junior",
    question:
      "O auditório Farol está com Wi-Fi lento durante os recitais e alguém sugere colocar todos os pontos de acesso em potência máxima e largura de 80 MHz. Por que essa medida piora o problema?",
    answer: [
      "Wi-Fi é meio compartilhado half-duplex (CSMA/CA). Aumentar a potência dos pontos de acesso faz células vizinhas se enxergarem no mesmo canal (interferência co-canal, CCI) e cria assimetria de potência: o celular ouve o AP de longe, mas seu rádio fraco não consegue responder de volta com qualidade, gerando retries e clientes pegajosos.",
      "Usar canais largos de 80 MHz em alta densidade reduz drasticamente o número de canais não sobrepostos disponíveis, forçando vários APs a competirem pelo mesmo espectro. Em auditórios cheios, o desenho correto prioriza canais de 20 MHz, potência reduzida e calibrada ao cliente móvel, e mais APs com células menores.",
      "A armadilha é projetar Wi-Fi apenas olhando cobertura (barras de sinal em sala vazia) em vez de capacidade de tempo de ar por cliente simultâneo.",
    ],
    followUps: [
      "Por que desabilitar taxas legadas baixas (como 1, 2 e 5,5 Mbps em 2,4 GHz) melhora o desempenho da rede?",
      "Qual a diferença entre interferência co-canal (CCI) e interferência de canal adjacente (ACI)?",
    ],
    topicIds: ["rd-rf-espectro-e-canais", "rd-projeto-de-cobertura-e-capacidade"],
  },
  {
    id: "rd-wifi-6ghz-brasil-anatel",
    category: "rd-wifi",
    level: "pleno",
    question:
      "Ao planejar Wi-Fi 6E ou Wi-Fi 7 no Brasil, quais restrições regulatórias da Anatel para a faixa de 6 GHz precisam entrar no plano de canais e na compra de equipamentos?",
    answer: [
      "Pelo Acórdão nº 203 e pelo Ato nº 10.400/2026 da Anatel (consulta em 12/2026), o uso de radiação restrita em 6 GHz no Brasil fica restrito à subfaixa inferior de `5.925 a 6.425 MHz` (500 MHz de espectro), com obrigatoriedade a partir de 1º de março de 2027; a porção superior (`6.425 a 7.125 MHz`) foi reservada para o serviço móvel (IMT).",
      "Na prática, isso reduz a quantidade de canais de 160 MHz e 320 MHz em comparação com mercados que liberaram toda a banda de 1.200 MHz. Pontos de acesso e placas clientes precisam estar homologados e com domínio regulatório brasileiro atualizado para não operar fora da subfaixa autorizada.",
      "A armadilha é montar o plano de canais seguindo planilhas norte-americanas com 59 canais de 20 MHz em 6 GHz e descobrir na implantação que metade dos canais não pode ser usada legalmente no país.",
    ],
    followUps: [
      "Qual a diferença entre OFDMA e MU-MIMO introduzidos no Wi-Fi 6 (802.11ax) em ambientes densos?",
      "O que são canais DFS em 5 GHz e por que eles exigem cuidado em locais próximos a aeroportos ou radares meteorológicos?",
    ],
    topicIds: ["rd-rf-espectro-e-canais", "rd-wifi-80211-e-geracoes"],
  },
  {
    id: "rd-wifi-roaming-sticky-client",
    category: "rd-wifi",
    level: "pleno",
    question:
      "Usuários andando pelos corredores do conservatório perdem chamadas de voz mesmo com bom sinal do AP mais próximo. Quem decide o roaming no Wi-Fi e como 802.11k, 802.11v e 802.11r ajudam?",
    answer: [
      "No padrão 802.11, quem decide trocar de ponto de acesso é sempre o dispositivo cliente, nunca o AP. Quando a sobreposição de células é mal calibrada ou a potência está alta demais, o cliente permanece agarrado ao AP antigo com SNR ruim (sticky client).",
      "Os protocolos trabalham juntos para acelerar a transição: `802.11k` fornece ao cliente a lista de APs vizinhos para evitar varredura lenta de todos os canais; `802.11v` permite que a rede sugira a migração para um AP melhor; e `802.11r` (Fast BSS Transition) encurta a reautenticação criptográfica em redes 802.1X para dezenas de milissegundos, evitando corte em voz.",
      "A armadilha é habilitar `802.11r` em toda a rede sem testar clientes legados que podem recusar associação, ou achar que esses protocolos consertam sozinhos um projeto de RF com células mal posicionadas.",
    ],
    followUps: [
      "Por que manter mais de três ou quatro SSIDs no mesmo rádio degrada o tempo de ar mesmo sem ninguém conectado?",
      "Qual a diferença entre RSSI e SNR na hora de julgar se a qualidade do rádio é aceitável?",
    ],
    topicIds: ["rd-roaming-e-controladoras", "rd-projeto-de-cobertura-e-capacidade"],
  },
  {
    id: "rd-wifi-wpa3-enterprise-vs-psk",
    category: "rd-wifi",
    level: "junior",
    question:
      "Por que uma rede corporativa deve migrar de senha compartilhada (PSK) para WPA3-Enterprise com 802.1X e EAP-TLS, e como tratar a rede de visitantes?",
    answer: [
      "Com senha compartilhada, a saída de um colaborador exige trocar a chave em todos os dispositivos da empresa, além de não existir identidade individual por usuário. No WPA3-Enterprise com 802.1X e EAP-TLS, cada dispositivo apresenta seu próprio certificado validado pelo servidor RADIUS, gera chaves de sessão exclusivas, ativa PMF (802.11w) contra quadros de desautenticação forjados e pode receber sua VLAN dinamicamente.",
      "Para visitantes, a prática segura é usar um SSID separado na VLAN 20 (`visita`) com isolamento entre clientes (impedindo comunicação direta de estação para estação) e firewall bloqueando qualquer acesso às VLANs internas e de gerência.",
      "A armadilha é implementar EAP baseado em senha sem validar o certificado do servidor RADIUS no cliente, permitindo que um ponto de acesso falso capture credenciais corporativas.",
    ],
    followUps: [
      "Qual melhoria o WPA3-Personal (SAE) traz em relação ao WPA2-Personal contra captura de handshake offline?",
      "O que faz o padrão OWE (Opportunistic Wireless Encryption) em redes abertas de visitantes?",
    ],
    topicIds: ["rd-seguranca-wifi-wpa3-e-8021x", "rd-nac-8021x-e-segmentacao"],
  },

  // ---------------------------------------------------------------- rd-seguranca (4)
  {
    id: "rd-firewall-stateful-vs-stateless",
    category: "rd-seguranca",
    level: "junior",
    question:
      "Qual é a diferença prática entre uma ACL stateless em um roteador e um firewall stateful em `nftables`, e por que a ordem das regras e o fluxo de retorno importam?",
    answer: [
      "Uma ACL stateless avalia cada pacote de forma isolada, sem memória de conexões anteriores: para permitir que `sala` acesse um servidor HTTPS externo, você precisa liberar a ida para a porta 443 e também liberar manualmente o retorno para portas efêmeras altas, abrindo superfície excessiva.",
      "Um firewall stateful mantém uma tabela de conexões (`conntrack`): ao autorizar a abertura da sessão (`ct state new`) na cadeia `forward`, uma única regra no topo para `ct state established,related accept` libera automaticamente apenas os pacotes de retorno pertencentes a fluxos legítimos, com política padrão de descarte (`default deny`).",
      "A armadilha é colocar regras muito genéricas acima de regras específicas ou esquecer que tráfego destinado ao próprio firewall passa pela cadeia `input`, enquanto tráfego roteado entre VLANs passa pela cadeia `forward`.",
    ],
    followUps: [
      "O que acontece em um firewall stateful quando o tráfego de ida passa por ele, mas o de volta retorna por outro roteador?",
      "Por que registrar descartes com limite de taxa (`limit rate`) evita derrubar o próprio firewall sob varredura intensa?",
    ],
    topicIds: ["rd-acls-e-firewall-stateful", "rd-protecao-do-plano-de-controle"],
  },
  {
    id: "rd-defesa-camada-2-integrada",
    category: "rd-seguranca",
    level: "pleno",
    question:
      "Um aluno pluga um roteador residencial barato na tomada de parede da VLAN 10 e vários computadores perdem internet. Quais controles de camada 2 evitam esse cenário em IPv4 e IPv6?",
    answer: [
      "Em IPv4, o equipamento alheio costuma distribuir IPs errados via DHCP ou envenenar a tabela ARP. A defesa combina `DHCP Snooping` (marcando apenas o uplink para o servidor legítimo como porta `trusted` e descartando `DHCPOFFER` nas portas de acesso), `Dynamic ARP Inspection (DAI)` validando pacotes ARP contra o banco de binding do DHCP Snooping e `Port Security` limitando a quantidade de MACs por porta.",
      "Em IPv6, um roteador intruso envia Router Advertisements falsos assumindo o gateway da rede; a proteção equivalente é `RA Guard` (RFC 6105) e `DHCPv6 Guard` nas portas não confiáveis.",
      "A armadilha é ativar DAI sem antes estabilizar o banco de DHCP Snooping (ou cadastrar entradas estáticas para servidores com IP fixo), o que bloqueia imediatamente o tráfego legítimo da rede.",
    ],
    followUps: [
      "Como o controle de acesso cabeado 802.1X complementa esses recursos de camada 2?",
      "Por que o MAB (MAC Authentication Bypass) deve ficar restrito a dispositivos específicos como impressoras e com perfil isolado?",
    ],
    topicIds: ["rd-seguranca-de-camada-2", "rd-nac-8021x-e-segmentacao"],
  },
  {
    id: "rd-ipsec-vti-vs-wireguard",
    category: "rd-seguranca",
    level: "pleno",
    question:
      "Quando você escolhe IPsec/IKEv2 route-based (VTI) versus WireGuard para interligar unidades e dar acesso técnico remoto?",
    answer: [
      "Para túneis site-to-site corporativos ou conexões com equipamentos heterogêneos e provedores de nuvem, IPsec com IKEv2 (RFC 7296) em modo route-based (VTI/XFRM) é o padrão universal: expõe uma interface roteável que suporta OSPF ou BGP por cima, faz failover limpo e interopera com praticamente qualquer fabricante.",
      "Para acesso técnico remoto moderno ou enlaces entre máquinas Linux sob nosso controle, o WireGuard se destaca pela simplicidade criptográfica, baixa sobrecarga, silêncio a pacotes não autenticados (não responde a varreduras), roaming transparente quando o técnico muda de rede e controle de tráfego por `AllowedIPs`.",
      "A armadilha é esquecer o impacto do encapsulamento no MTU/MSS nos dois protocolos ou confundir a função de `AllowedIPs` no WireGuard, que atua ao mesmo tempo como filtro criptográfico (cryptokey routing) e como referência de roteamento.",
    ],
    followUps: [
      "Qual a função da porta UDP 4500 (NAT-T) quando um peer IPsec está atrás de um roteador com NAT?",
      "Qual o risco de split tunnel versus full tunnel no acesso remoto e como evitar vazamento de consultas DNS?",
    ],
    topicIds: ["rd-vpn-ipsec-e-ikev2", "rd-vpn-wireguard-e-acesso-remoto"],
  },
  {
    id: "rd-copp-oob-e-urpf",
    category: "rd-seguranca",
    level: "pleno",
    question:
      "Por que proteger apenas o tráfego que atravessa o roteador não basta? Explique o papel de gerência fora de banda (OOB), CoPP e uRPF na sobrevivência de um roteador de borda.",
    answer: [
      "Um roteador tem três planos: dados (encaminhamento em hardware/fast path), controle (CPU rodando BGP, OSPF, ARP e ICMP) e gerência (SSH, SNMP, gNMI). Um ataque volumétrico direcionado ao próprio IP do roteador pode esgotar a CPU e derrubar sessões BGP mesmo que o link não esteja saturado.",
      "Control Plane Policing (CoPP, RFC 6192) aplica taxas e filtros específicos no tráfego destinado à CPU, garantindo prioridade a sessões BGP/BFD conhecidas enquanto limita ICMP e descarta o resto. A gerência fora de banda (como o bastion SSH `10.40.30.10` em `vrf mgmt`) garante que você consiga acessar e recuperar o equipamento mesmo quando o plano de dados está sob ataque. Já o uRPF (BCP 38) na borda de clientes bloqueia pacotes com IP de origem forjado.",
      "A armadilha é aplicar uRPF em modo estrito (`strict`) em uma borda multihomed com roteamento assimétrico, descartando tráfego legítimo que entra por um provedor cuja melhor rota de saída aponta para o outro; nesses links, usa-se modo `loose` ou ACLs explícitas.",
    ],
    followUps: [
      "Qual a diferença entre TACACS+ e RADIUS na autenticação e autorização de comandos em roteadores?",
      "Quando você usa RTBH (Remote Triggered Black Hole) versus BGP FlowSpec ou centro de limpeza (scrubbing) contra DDoS?",
    ],
    topicIds: ["rd-protecao-do-plano-de-controle", "rd-seguranca-bgp-rpki-e-manrs"],
  },

  // ---------------------------------------------------------------- rd-datacenter-auto (4)
  {
    id: "rd-spine-leaf-vxlan-evpn",
    category: "rd-datacenter-auto",
    level: "pleno",
    question:
      "Na sala técnica spine-leaf da Matriz com VXLAN e BGP EVPN, qual é o MTU mínimo no underlay e qual problema o BGP EVPN resolve em relação ao VXLAN tradicional (flood-and-learn)?",
    answer: [
      "O encapsulamento VXLAN (RFC 7348) adiciona 50 bytes sobre IPv4 (14 Ethernet + 20 IPv4 + 8 UDP + 8 VXLAN) ou 70 bytes sobre IPv6, exigindo MTU mínimo de `1550 B` (IPv4) ou `1570 B` (IPv6) no underlay para carregar quadros Ethernet de 1500 B sem fragmentação; na prática padroniza-se 1600 B ou Jumbo Frames de 9000 B.",
      "No VXLAN sem plano de controle, a descoberta de MACs depende de flooding ou multicast no underlay. O BGP EVPN (RFC 7432/8365) substitui esse aprendizado reativo por anúncios estruturados no plano de controle: rotas Tipo 2 distribuem pares MAC/IP (permitindo supressão de ARP/ND), Tipo 3 constroem a árvore de replicação BUM e Tipo 5 anunciam prefixos IP entre VRFs.",
      "A armadilha é esquecer de ajustar o MTU em todas as interfaces intermediárias entre os VTEPs ou confundir IRB assimétrico com IRB simétrico (que usa um L3VNI dedicado por VRF, como `50001` em `vrf-producao`, evitando configurar todas as VLANs em todos os leafs).",
    ],
    followUps: [
      "Por que data centers modernos preferem eBGP no underlay spine-leaf (RFC 7938) em vez de estender Spanning Tree entre racks?",
      "Para que servem os atributos Route Distinguisher (RD) e Route Target (RT) em EVPN e MPLS L3VPN?",
    ],
    topicIds: ["rd-arquitetura-spine-leaf", "rd-vxlan-e-encapsulamento", "rd-bgp-evpn-na-pratica"],
  },
  {
    id: "rd-nuvem-hibrida-e-ebpf",
    category: "rd-datacenter-auto",
    level: "pleno",
    question:
      "Ao conectar o conservatório local (`10.40.0.0/16`–`10.42.0.0/16`) a uma VPC na nuvem (`10.44.0.0/16`), quais premissas de rede mudam em relação à rede física, e o que o Cilium/eBPF muda dentro de clusters de contêineres?",
    answer: [
      "Na nuvem (VPC/VNet), não há broadcast camada 2 nem Spanning Tree: encaminhamento é definido por tabelas de rota, interfaces virtuais e controles em dois níveis — Security Groups (stateful por instância) e NACLs (stateless por sub-rede). Planejar blocos sem colisão CIDR desde o início evita remendos caros de NAT duplo ao fechar túneis IPsec+BGP ou enlaces dedicados.",
      "Dentro do Linux com contêineres, cada Pod vive em um namespace de rede (`netns`) ligado ao host via pares `veth`. Soluções CNI baseadas em eBPF/XDP como o Cilium substituem cadeias longas de `iptables` por programas verificados executando direto no caminho do pacote no kernel, acelerando políticas L3/L4, balanceamento de serviços e observabilidade.",
      "A armadilha é tentar replicar VRRP ou extensões camada 2 cruas dentro da nuvem pública ou abrir `0.0.0.0/0` em Security Groups para compensar uma rota de retorno ausente no gateway de trânsito.",
    ],
    followUps: [
      "Quando um Transit Gateway compensa mais do que peering ponto a ponto entre VPCs?",
      "Qual a diferença entre um CNI em modo overlay (VXLAN/Geneve) e um CNI com roteamento BGP nativo?",
    ],
    topicIds: [
      "rd-redes-em-nuvem-e-hibridas",
      "rd-redes-de-conteineres-e-ebpf",
      "rd-vrf-e-isolamento-de-rotas",
    ],
  },
  {
    id: "rd-qos-policing-vs-shaping",
    category: "rd-datacenter-auto",
    level: "pleno",
    question:
      "Para proteger o áudio ao vivo de um recital sob enlace congestionado, qual a diferença entre policing e shaping, e por que a marcação DSCP não funciona sozinha sem filas configuradas?",
    answer: [
      "DSCP (RFC 2474) é apenas um rótulo de 6 bits no cabeçalho IP (como `EF` para voz/áudio interativo); se os roteadores no gargalo mantiverem uma única fila FIFO, pacotes marcados e não marcados continuam esperando na mesma fila. O QoS só tem efeito quando há congestionamento real e política de enfileiramento ativa (como LLQ ou HTB com FQ-CoDel no `tc`).",
      "Policing descarta (ou remarca) imediatamente o tráfego que excede a taxa contratada, causando quedas abruptas e serrilhamento de janela TCP. Shaping armazena rajadas breves em fila e libera os pacotes em ritmo suavizado na taxa definida, sendo preferido na saída rumo a enlaces mais lentos para evitar que o policer da operadora descarte cegamente.",
      "A armadilha é confiar cegamente em marcas DSCP vindas da rede de visitantes sem reclassificar na borda: qualquer usuário poderia marcar downloads como `EF` e estrangular a transmissão real.",
    ],
    followUps: [
      "O que é bufferbloat e como o FQ-CoDel reduz a latência sob carga sem desperdiçar banda?",
      "Qual a diferença entre throughput TCP medido no `iperf3`, goodput da aplicação e capacidade nominal do link?",
    ],
    topicIds: ["rd-qos-classificacao-e-filas", "rd-medicao-de-desempenho-e-sla"],
  },
  {
    id: "rd-netbox-yang-e-validacao-ci",
    category: "rd-datacenter-auto",
    level: "pleno",
    question:
      "Por que equipes de NetDevOps combinam NetBox, modelos YANG/NETCONF e validação com Batfish antes de aplicar mudanças via Ansible ou Nornir?",
    answer: [
      "Automatizar sobre arquivos soltos ou screen scraping de CLI apenas acelera a propagação de erros. O NetBox atua como Fonte da Verdade (estado pretendido de prefixos, VLANs, VRFs e interfaces), enquanto modelos YANG (RFC 7950) via NETCONF (RFC 6241) ou gNMI oferecem dados estruturados, travas de configuração e `commit confirmed` com rollback automático.",
      "Antes de tocar na produção, o pipeline de CI valida as configurações renderizadas no Batfish (verificando alcance, loops, filtros ACL e sessões BGP de forma estática) e sobe a topologia no Containerlab para testes dinâmicos. Só depois Ansible ou Nornir aplicam a mudança de forma idempotente.",
      "A armadilha é atualizar o roteador na mão em uma emergência e esquecer de reconciliar o NetBox depois, criando drift que a próxima automação pode sobrescrever causando incidente.",
    ],
    followUps: [
      "Quando o Nornir em Python puro oferece vantagem sobre o Ansible Network?",
      "Qual a diferença entre streaming telemetry com gNMI (`ON_CHANGE`/`SAMPLE`) e coleta periódica via SNMP?",
    ],
    topicIds: [
      "rd-fonte-da-verdade-com-netbox",
      "rd-modelos-yang-netconf-e-restconf",
      "rd-automacao-com-ansible-e-nornir",
      "rd-ci-cd-e-validacao-de-rede",
    ],
  },

  // ---------------------------------------------------------------- rd-diagnostico-carreira (4)
  {
    id: "rd-diagnostico-reclamacao-vaga",
    category: "rd-diagnostico-carreira",
    level: "junior",
    question:
      "Você está no plantão e recebe o chamado “a internet do conservatório está lenta”. Quais perguntas e comandos você executa nos primeiros cinco minutos antes de alterar qualquer configuração?",
    answer: [
      "Primeiro transformo a reclamação vaga em escopo verificável: afeta um usuário, uma VLAN, o Wi-Fi ou o prédio inteiro? Ocorre para serviços internos (`partituras.contratempo.example`) ou apenas externos? Começou em que horário e houve mudança recente?",
      "Com o escopo definido, uso corte ao meio com evidência: testo DNS (`dig`), caminho e perda (`mtr`), contadores de interface e saturação de enlace (`ip -s link`, telemetria SNMP/gNMI) e top talkers no IPFIX/sFlow. Nunca reinicio roteador ou aplico regra paliativa antes de coletar o estado atual que comprova a causa.",
      "A armadilha é sair mudando configuração por palpite (reiniciando switch ou alterando DNS) e destruir a evidência do defeito intermitente sem saber se o problema realmente passou.",
    ],
    followUps: [
      "Quando você escolhe abordagem bottom-up versus dividir ao meio em um incidente com dezenas de saltos?",
      "Por que `mtr` mostrando 30% de perda apenas no salto 4 e 0% no destino final geralmente não indica defeito no enlace?",
    ],
    topicIds: [
      "rd-diagnostico-sistematico",
      "rd-fluxos-ipfix-sflow-e-visibilidade",
      "rd-icmp-ping-e-traceroute",
    ],
  },
  {
    id: "rd-janela-mudanca-e-rollback",
    category: "rd-diagnostico-carreira",
    level: "pleno",
    question:
      "Você precisa trocar a política BGP de borda do Contratempo sem derrubar a transmissão de um recital. O que não pode faltar no seu plano de mudança (MOP)?",
    answer: [
      "Primeiro verifico o calendário de congelamento: nunca executo mudança arriscada durante um recital ao vivo. O MOP traz objetivo, escopo de impacto, pré-checagens quantitativas salvas antes da janela (contagem de prefixos BGP, rotas ativas, testes de conectividade), passos exatos e critérios objetivos de sucesso nas pós-checagens.",
      "O item mais importante é o rollback testado e com prazo definido (tempo de `go/no-go`): usar `commit confirmed` ou `reload in` quando altero acesso remoto/roteamento, manter gerência fora de banda validada antes de começar e ter os comandos exatos de reversão prontos para colar sem improviso.",
      "A armadilha é testar a volta apenas na teoria ou iniciar uma janela sem validar se o acesso fora de banda está funcionando naquele momento.",
    ],
    followUps: [
      "O que deve constar em um post-mortem técnico depois que uma mudança causa queda inesperada?",
      "Como você defende tecnicamente a recusa de uma mudança urgente sem plano de rollback?",
    ],
    topicIds: ["rd-janelas-de-mudanca-e-incidentes", "rd-protecao-do-plano-de-controle"],
  },
  {
    id: "rd-url-ponta-a-ponta-entrevista",
    category: "rd-diagnostico-carreira",
    level: "junior",
    question:
      "Na entrevista técnica, pedem para você explicar no quadro branco o que acontece na rede desde o instante em que alguém acessa `https://partituras.contratempo.example` até a página aparecer.",
    answer: [
      "Organizo a explicação em etapas limpas: primeiro o sistema verifica cache local e envia consulta DNS (`A` e `AAAA`) ao resolvedor configurado (`10.40.30.53`), que resolve recursivamente se não estiver em cache e valida DNSSEC. Com o IP em mãos, o sistema consulta a tabela de rotas (LPM) para saber se o destino é local ou vai pelo gateway padrão.",
      "Em seguida, resolve o MAC do próximo salto via ARP (IPv4) ou Neighbor Discovery (IPv6), encapsula em quadro Ethernet (com tag 802.1Q se passar por trunk) e envia salto a salto trocando MACs e decrementando TTL/Hop Limit. Chegando ao destino (ou balanceador), ocorre o handshake TCP + TLS 1.3 (ou QUIC sobre UDP/443 com Happy Eyeballs), seguido da requisição HTTP e da resposta de volta até o navegador.",
      "A armadilha é pular direto para o HTTP esquecendo DNS, ARP/NDP e tabela de rotas, ou tentar recitar tudo fora de ordem sem pausar para perguntar qual camada o entrevistador quer aprofundar.",
    ],
    followUps: [
      "Se o servidor estiver na internet atrás de um gateway NAT na Matriz, em que ponto do fluxo o IP de origem é traduzido?",
      "Em qual parte desse trajeto um problema de MTU aparece pela primeira vez?",
    ],
    topicIds: [
      "rd-caminho-do-pacote",
      "rd-dns-arquitetura-e-resolucao",
      "rd-portfolio-e-entrevista-de-redes",
    ],
  },
  {
    id: "rd-hld-lld-e-tradeoffs",
    category: "rd-diagnostico-carreira",
    level: "pleno",
    question:
      "Qual a diferença entre um documento HLD e um LLD de redes, e como você apresenta trade-offs de arquitetura para quem aprova o projeto?",
    answer: [
      "O HLD (High-Level Design) foca em requisitos, disponibilidade, zonas de segurança, topologia lógica, domínios de falha e escolhas arquiteturais (como optar por spine-leaf L3 em vez de malha L2 grande), permitindo alinhamento técnico e executivo antes de descer ao detalhe.",
      "O LLD (Low-Level Design) traduz essas decisões em dados executáveis para implantação: tabela exata de VLANs e prefixos IPv4/IPv6, mapeamento porta a porta, ASNs, parâmetros OSPF/BGP, matriz de portas de firewall, BOM sem chute e plano de testes de aceitação.",
      "A armadilha é entregar apenas uma lista de comandos ou um diagrama bonito sem declarar o modo de falha de cada escolha: uma boa defesa mostra o que acontece quando um enlace, switch ou provedor cai e por que a opção escolhida equilibra resiliência e simplicidade operacional.",
    ],
    followUps: [
      "Por que um BOM de rede precisa detalhar compatibilidade de transceptores SFP, fontes redundantes e peças sobressalentes?",
      "Como você usa seu portfólio em Containerlab para defender uma decisão de arquitetura na entrevista?",
    ],
    topicIds: ["rd-projeto-e-documentacao-de-rede", "rd-portfolio-e-entrevista-de-redes"],
  },
];
