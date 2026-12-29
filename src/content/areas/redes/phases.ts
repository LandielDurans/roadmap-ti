import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "rd-fase-0",
    order: 0,
    code: "QUADRO 0",
    title: "Primeiros passos na rede",
    short: "Primeiros passos",
    description:
      "O caminho de um pacote, camadas, binário, cabos e fibra, comandos de terminal e um laboratório descartável. Começa do zero e se sustenta sozinho.",
    outcomes: [
      "Você acompanha um pedido do navegador até o servidor e nomeia o que muda em cada salto.",
      "Você converte endereços entre decimal, binário e hexadecimal e diferencia bit de byte sem errar a taxa do enlace.",
      "Você lê interfaces, endereços, rotas e portas abertas no terminal e sobe uma topologia de roteadores em casa.",
    ],
    milestoneProjectIds: ["rd-p01-plano-ip-e-lab-contratempo"],
  },
  {
    id: "rd-fase-1",
    order: 1,
    code: "QUADRO 1",
    title: "Endereçamento IPv4, sub-redes e ARP",
    short: "IPv4 e sub-redes",
    description:
      "Ethernet, cabeçalho IPv4, máscaras CIDR, divisão com VLSM, descoberta de vizinhos por ARP, diagnóstico com ICMP e decisão de rota pelo prefixo mais longo.",
    outcomes: [
      "Você calcula rede, primeiro endereço útil, último útil e broadcast de um prefixo CIDR de cabeça ou no papel.",
      "Você desenha um plano VLSM para várias unidades sem desperdiçar espaço nem sobrepor faixas.",
      "Você explica por que o endereço MAC muda a cada salto enquanto o IP de origem e destino segue até o fim.",
      "Você escolhe a rota vencedora numa tabela de encaminhamento e interpreta o que `ping` e `traceroute` devolvem.",
    ],
    milestoneProjectIds: ["rd-p01-plano-ip-e-lab-contratempo"],
  },
  {
    id: "rd-fase-2",
    order: 2,
    code: "QUADRO 2",
    title: "Comutação Ethernet e redes locais",
    short: "Comutação e VLANs",
    description:
      "Como um comutador aprende endereços, VLANs 802.1Q, roteamento entre VLANs, prevenção de loops com Spanning Tree, agregação LACP e desenho de campus.",
    outcomes: [
      "Você prevê quando um comutador encaminha, inunda ou descarta um quadro olhando a tabela CAM.",
      "Você separa equipes e visitantes em VLANs diferentes no mesmo enlace trunk e liga o tráfego permitido entre elas.",
      "Você explica qual porta o RSTP bloqueia para evitar tempestade de broadcast e protege bordas com BPDU Guard.",
      "Você agrega dois enlaces com LACP e projeta um campus de acesso e distribuição com PoE.",
    ],
    milestoneProjectIds: ["rd-p02-campus-segmentado-vlans"],
  },
  {
    id: "rd-fase-3",
    order: 3,
    code: "QUADRO 3",
    title: "Transporte, captura e protocolos modernos",
    short: "Transporte e captura",
    description:
      "UDP, estados e controle de congestionamento no TCP, MTU e fragmentação, TLS 1.3 com HTTP/2 e QUIC, e investigação no fio com tcpdump e Wireshark.",
    outcomes: [
      "Você lê o aperto de mão, o encerramento, as retransmissões e o esgotamento de janela do TCP numa captura.",
      "Você calcula o produto atraso-banda (BDP) e identifica um buraco negro de Path MTU Discovery.",
      "Você explica o que muda na visibilidade de rede quando o tráfego migra para TLS 1.3 e QUIC sobre UDP.",
      "Você escreve filtros de captura e de exibição para provar se o atraso está na rede ou na aplicação.",
    ],
    milestoneProjectIds: ["rd-p03-autopsia-de-pacotes"],
  },
  {
    id: "rd-fase-4",
    order: 4,
    code: "QUADRO 4",
    title: "Serviços essenciais: DHCP, DNS, NAT e NTP",
    short: "DNS, DHCP e NAT",
    description:
      "Atribuição de endereços com DHCP relay, resolução e operação segura de DNS com DNSSEC, tradução NAT e CGNAT, sincronismo NTP e balanceamento L4 e L7.",
    outcomes: [
      "Você configura DHCP atendendo várias VLANs por meio de relay e lê cada mensagem da troca DORA.",
      "Você rastreia uma consulta DNS da raiz ao servidor autoritativo, confere TTL e valida assinaturas DNSSEC.",
      "Você explica a tabela de tradução do NAT e do CGNAT e os registros exigidos para rastrear conexões de saída.",
      "Você diferencia balanceamento de carga L4 e L7 e escolhe o modo de saúde certo para um serviço web.",
    ],
    milestoneProjectIds: ["rd-p04-servicos-essenciais-no-ar"],
  },
  {
    id: "rd-fase-5",
    order: 5,
    code: "QUADRO 5",
    title: "IPv6 na prática",
    short: "IPv6 na prática",
    description:
      "Endereços e escopos IPv6, Neighbor Discovery e SLAAC, DHCPv6 com delegação de prefixos, plano de endereçamento em `/64` e transição com pilha dupla e NAT64.",
    outcomes: [
      "Você lê, comprime e classifica endereços link-local, GUA, ULA e multicast solicitado sem tropeçar.",
      "Você explica como um equipamento ganha endereço e rota padrão por SLAAC ou DHCPv6 sem usar ARP.",
      "Você divide um bloco `/48` em unidades e VLANs mantendo `/64` em toda rede final.",
      "Você opera redes em pilha dupla e usa NAT64 com DNS64 para alcançar serviços que ainda só falam IPv4.",
    ],
    milestoneProjectIds: ["rd-p05-contratempo-em-ipv6"],
  },
  {
    id: "rd-fase-6",
    order: 6,
    code: "QUADRO 6",
    title: "Roteamento interno e alta disponibilidade",
    short: "Roteamento interno",
    description:
      "Rotas estáticas e por política, OSPF em área única e multiárea com OSPFv3, IS-IS, redistribuição controlada, VRRP v3, BFD e caminhos iguais com ECMP.",
    outcomes: [
      "Você sobe vizinhanças OSPF e IS-IS, lê a base de estado de enlaces e explica o caminho escolhido pelo custo.",
      "Você sumariza prefixos entre áreas e redistribui rotas com prefix-lists e route-maps sem criar loops.",
      "Você garante redundância de gateway com VRRP v3 sem interromper a rede local quando um roteador cai.",
      "Você mede o tempo real de convergência com e sem BFD quando um enlace entre unidades é derrubado.",
    ],
    milestoneProjectIds: ["rd-p06-anel-ospf-com-bfd"],
  },
  {
    id: "rd-fase-7",
    order: 7,
    code: "QUADRO 7",
    title: "BGP e a borda da internet",
    short: "BGP e internet",
    description:
      "Sistemas autônomos, eBGP e iBGP com route reflectors, atributos de seleção, multihoming, troca de tráfego no IX.br, segurança com RPKI e MANRS, e MP-BGP dual-stack.",
    outcomes: [
      "Você fecha sessões eBGP com provedores e iBGP interno, evitando buracos negros com `next-hop-self` e route reflectors.",
      "Você influencia saída e entrada de tráfego com local-preference, AS-PATH prepending, MED e comunidades BGP.",
      "Você projeta a conexão a dois provedores e a um ponto de troca de tráfego como o IX.br.",
      "Você protege a borda contra vazamento e sequestro de prefixos com filtros de entrada, IRR e validação RPKI.",
    ],
    milestoneProjectIds: ["rd-p07-borda-bgp-multihoming"],
  },
  {
    id: "rd-fase-8",
    order: 8,
    code: "QUADRO 8",
    title: "Redes sem fio e engenharia de rádio",
    short: "Wi-Fi e rádio",
    description:
      "Radiofrequência, bandas de 2,4, 5 e 6 GHz sob as regras brasileiras, Wi-Fi 6 e 7, projeto por capacidade, roaming 802.11k/v/r e segurança corporativa com WPA3 e 802.1X.",
    outcomes: [
      "Você interpreta sinal em dBm, relação sinal-ruído (SNR) e largura de canal sem cair no mito da potência máxima.",
      "Você desenha um plano de canais sem sobreposição para ambientes densos considerando 2,4, 5 e 6 GHz no Brasil.",
      "Você diagnostica roaming lento e problemas de cliente pegajoso usando métricas de rádio e 802.11k/v/r.",
      "Você separa Wi-Fi corporativo autenticado via WPA3-Enterprise e RADIUS da rede isolada de visitantes.",
    ],
    milestoneProjectIds: ["rd-p08-wifi-do-auditorio-farol"],
  },
  {
    id: "rd-fase-9",
    order: 9,
    code: "QUADRO 9",
    title: "Segurança de rede, firewalls e túneis VPN",
    short: "Firewalls e VPNs",
    description:
      "ACLs, firewall stateful em zonas, proteção de camada 2, 802.1X cabeado, VPN site-to-site IPsec/IKEv2, acesso remoto WireGuard e proteção do plano de controle.",
    outcomes: [
      "Você escreve políticas stateful com negação padrão em nftables e confere o efeito de cada regra no fluxo real.",
      "Você neutraliza ataques comuns de rede local com DHCP snooping, DAI, Port Security e RA Guard.",
      "Você fecha túneis IPsec IKEv2 entre unidades e acesso remoto WireGuard ajustando MTU e rotas de retorno.",
      "Você isola o plano de gerência fora de banda e aplica controle de plano de controle (CoPP) e AAA nos roteadores.",
    ],
    milestoneProjectIds: ["rd-p09-perimetro-firewall-e-vpn"],
  },
  {
    id: "rd-fase-10",
    order: 10,
    code: "QUADRO 10",
    title: "Data center, overlays, MPLS e nuvem",
    short: "Data center e nuvem",
    description:
      "Topologias spine-leaf, VRFs, VXLAN e BGP EVPN, MPLS e Segment Routing, redes híbridas em nuvem e o caminho de pacotes em contêineres com CNI e eBPF.",
    outcomes: [
      "Você projeta uma malha spine-leaf camada 3 com eBGP no underlay e balanceamento por ECMP.",
      "Você isola clientes ou ambientes com VRFs e estende redes sobre VXLAN controlado por BGP EVPN.",
      "Você explica comutação por rótulos em MPLS e Segment Routing e conecta redes locais a VPCs na nuvem por BGP.",
      "Você rastreia um pacote saindo de um contêiner por veth, namespace de rede, CNI e programas eBPF/XDP.",
    ],
    milestoneProjectIds: ["rd-p10-fabrica-spine-leaf-evpn"],
  },
  {
    id: "rd-fase-11",
    order: 11,
    code: "QUADRO 11",
    title: "Qualidade de serviço, desempenho e telemetria",
    short: "QoS e telemetria",
    description:
      "Marcação DSCP, filas e controle de bufferbloat, medição de banda e jitter com iperf3, SNMP, syslog, streaming telemetry com gNMI, IPFIX/sFlow e diagnóstico com método.",
    outcomes: [
      "Você prioriza voz e vídeo sob congestionamento real com DSCP, filas e shaping sem matar o restante do tráfego.",
      "Você mede vazão, latência, jitter e perda com `iperf3` e confronta o resultado com o contrato do enlace.",
      "Você coleta saúde de equipamentos por SNMP e gNMI e descobre os maiores consumidores de banda com IPFIX e sFlow.",
      "Você conduz uma investigação de ponta a ponta formulando hipóteses testáveis e descartando camadas com prova.",
    ],
    milestoneProjectIds: ["rd-p11-recital-sob-congestionamento"],
  },
  {
    id: "rd-fase-12",
    order: 12,
    code: "QUADRO 12",
    title: "Automação de redes e rede como código",
    short: "Automação de redes",
    description:
      "Python para redes, modelagem com YANG e OpenConfig, NetBox como fonte da verdade, automação idempotente com Ansible e Nornir e validação no pipeline com Batfish e Containerlab.",
    outcomes: [
      "Você escreve scripts Python com `ipaddress` e Jinja2 que validam endereços e geram configurações sem erro manual.",
      "Você lê e altera estado de roteadores usando modelos YANG via NETCONF, RESTCONF e gNMI.",
      "Você modela a rede inteira no NetBox e aplica mudanças idempotentes em vários dispositivos com Ansible ou Nornir.",
      "Você valida regras de roteamento e firewall num pipeline automático com Batfish e Containerlab antes da janela.",
    ],
    milestoneProjectIds: ["rd-p12-rede-como-codigo-contratempo"],
  },
  {
    id: "rd-fase-13",
    order: 13,
    code: "QUADRO 13",
    title: "Operação em produção, certificações e carreira",
    short: "Operação e carreira",
    description:
      "Janelas de mudança com rollback, condução de incidentes, documentação HLD/LLD, preparação honesta para certificações de redes e portfólio reproduzível para entrevistas.",
    outcomes: [
      "Você escreve um plano de mudança de rede com verificações antes e depois, janela segura e volta testada.",
      "Você produz um desenho de alto e baixo nível (HLD/LLD) com matriz de tráfego e decisões defendidas.",
      "Você compara CCNA, Network+, JNCIA e CCNP sem decoreba e escolhe a prova certa para o seu momento.",
      "Você apresenta um laboratório reproduzível em entrevista e depura uma topologia quebrada em voz alta.",
    ],
    milestoneProjectIds: ["rd-p12-rede-como-codigo-contratempo"],
  },
];
