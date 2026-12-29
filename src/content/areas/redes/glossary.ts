import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "rd-802-1q",
    term: "802.1Q",
    expansion: "IEEE 802.1Q",
    definition:
      "Padrão que insere uma etiqueta de 4 bytes no quadro Ethernet para identificar VLAN e prioridade em enlaces trunk.",
    topicIds: ["rd-vlans-e-trunk-8021q"],
    seeAlso: ["rd-vlan", "rd-trunk", "rd-ethernet"],
  },
  {
    id: "rd-802-1x",
    term: "802.1X",
    expansion: "IEEE 802.1X",
    definition:
      "Controle de acesso por porta que autentica dispositivos via RADIUS antes de liberar tráfego na rede cabeada ou Wi-Fi corporativa.",
    topicIds: ["rd-nac-8021x-e-segmentacao", "rd-seguranca-wifi-wpa3-e-8021x"],
    seeAlso: ["rd-radius", "rd-vlan"],
  },
  {
    id: "rd-acl",
    term: "ACL",
    expansion: "Access Control List",
    definition:
      "Lista ordenada de regras em interfaces de roteadores ou switches que permite ou descarta pacotes por endereço, protocolo e porta, sem acompanhar estado de conexão.",
    topicIds: ["rd-acls-e-firewall-stateful"],
    seeAlso: ["rd-firewall-stateful", "rd-copp"],
  },
  {
    id: "rd-anycast",
    term: "Anycast",
    definition:
      "Técnica em que vários servidores em locais distintos anunciam o mesmo prefixo IP via BGP, direcionando cada cliente à instância topologicamente mais próxima.",
    topicIds: ["rd-balanceamento-l4-e-l7", "rd-dns-operacao-e-dnssec"],
    seeAlso: ["rd-bgp", "rd-dns"],
  },
  {
    id: "rd-arp",
    term: "ARP",
    expansion: "Address Resolution Protocol",
    definition:
      "Protocolo IPv4 que descobre o endereço MAC correspondente a um IP na mesma rede local via broadcast, protegido contra falsificação por DAI.",
    topicIds: ["rd-arp-e-vizinhanca"],
    seeAlso: ["rd-mac", "rd-dai", "rd-ndp"],
  },
  {
    id: "rd-as-path",
    term: "AS-PATH",
    definition:
      "Atributo BGP que lista os sistemas autônomos atravessados por um anúncio, evitando loops e influenciando a escolha de rota inclusive via prepending.",
    topicIds: ["rd-atributos-e-selecao-bgp", "rd-multihoming-e-engenharia-de-trafego"],
    seeAlso: ["rd-bgp", "rd-asn", "rd-local-pref"],
  },
  {
    id: "rd-asn",
    term: "ASN",
    expansion: "Autonomous System Number",
    definition:
      "Número único que identifica uma rede independente no BGP. A RFC 5398 reserva `64496–64511` para documentação e a RFC 6996 define `64512–65534` como privados em 16 bits.",
    topicIds: ["rd-sistemas-autonomos-e-ebgp"],
    seeAlso: ["rd-bgp", "rd-ebgp", "rd-as-path"],
  },
  {
    id: "rd-batfish",
    term: "Batfish",
    definition:
      "Analisador estático que modela planos de controle e dados a partir de configurações de rede para validar alcance, BGP e ACLs no CI antes de ir a produção.",
    topicIds: ["rd-ci-cd-e-validacao-de-rede"],
    seeAlso: ["rd-netbox", "rd-acl"],
  },
  {
    id: "rd-bbr",
    term: "BBR",
    expansion: "Bottleneck Bandwidth and Round-trip propagation time",
    definition:
      "Controle de congestionamento TCP que estima banda do gargalo e menor RTT em vez de reagir só a perdas, mantendo vazão sem inflar filas.",
    topicIds: ["rd-tcp-janelas-e-congestionamento"],
    seeAlso: ["rd-cubic", "rd-bdp", "rd-bufferbloat"],
  },
  {
    id: "rd-bdp",
    term: "BDP",
    expansion: "Bandwidth-Delay Product",
    definition:
      "Produto entre capacidade do enlace e RTT, indicando quantos bytes precisam estar em trânsito para preencher o caminho sem subutilizar o link.",
    topicIds: ["rd-tcp-janelas-e-congestionamento"],
    seeAlso: ["rd-tcp", "rd-bbr", "rd-cubic"],
  },
  {
    id: "rd-bfd",
    term: "BFD",
    expansion: "Bidirectional Forwarding Detection",
    definition:
      "Protocolo leve (RFC 5880) que troca sondas em milissegundos entre vizinhos e aciona reconvergência imediata em OSPF, IS-IS ou BGP ao detectar queda.",
    topicIds: ["rd-bfd-ecmp-e-convergencia"],
    seeAlso: ["rd-ospf", "rd-bgp", "rd-ecmp"],
  },
  {
    id: "rd-bgp",
    term: "BGP",
    expansion: "Border Gateway Protocol",
    definition:
      "Protocolo de roteamento por vetor de caminho (RFC 4271) sobre TCP porta 179 que interliga sistemas autônomos e escolhe rotas por política de atributos.",
    topicIds: ["rd-sistemas-autonomos-e-ebgp", "rd-atributos-e-selecao-bgp"],
    seeAlso: ["rd-ebgp", "rd-ibgp", "rd-asn", "rd-rpki"],
  },
  {
    id: "rd-bufferbloat",
    term: "Bufferbloat",
    definition:
      "Elevação acentuada de latência e jitter causada por filas superdimensionadas em roteadores ou modems durante rajadas, mitigada com gerenciamento ativo de filas e QoS.",
    topicIds: ["rd-qos-classificacao-e-filas"],
    seeAlso: ["rd-qos", "rd-jitter", "rd-bbr"],
  },
  {
    id: "rd-cgnat",
    term: "CGNAT",
    expansion: "Carrier-Grade NAT",
    definition:
      "Tradução de endereços em escala de provedor usando a faixa `100.64.0.0/10` (RFC 6598) para compartilhar IPv4 públicos entre assinantes, exigindo logs de portas e horários.",
    topicIds: ["rd-nat-pat-e-cgnat"],
    seeAlso: ["rd-nat", "rd-ipv4", "rd-ipv6"],
  },
  {
    id: "rd-cidr",
    term: "CIDR",
    expansion: "Classless Inter-Domain Routing",
    definition:
      "Modelo de endereçamento da RFC 4632 que substituiu classes fixas por prefixos de tamanho variável como `/24` ou `/27`, permitindo agregação de rotas e sub-redes sob medida.",
    topicIds: ["rd-cidr-e-mascaras"],
    seeAlso: ["rd-vlsm", "rd-ipv4"],
  },
  {
    id: "rd-cni",
    term: "CNI",
    expansion: "Container Network Interface",
    definition:
      "Especificação de plugins que configuram interfaces, IPs e rotas de contêineres e Pods no Linux; implementações como Cilium usam eBPF no encaminhamento.",
    topicIds: ["rd-redes-de-conteineres-e-ebpf"],
    seeAlso: ["rd-vxlan", "rd-firewall-stateful"],
  },
  {
    id: "rd-comunidade-bgp",
    term: "Comunidade BGP",
    definition:
      "Etiqueta anexada a prefixos BGP para agrupar rotas e sinalizar ações entre redes, como ajuste de preferência ou blackhole, nos formatos padrão, estendido e Large.",
    topicIds: ["rd-atributos-e-selecao-bgp", "rd-multihoming-e-engenharia-de-trafego"],
    seeAlso: ["rd-bgp", "rd-local-pref", "rd-as-path"],
  },
  {
    id: "rd-copp",
    term: "CoPP",
    expansion: "Control Plane Policing",
    definition:
      "Filtragem e limitação de taxa aplicada ao tráfego destinado à CPU do roteador, protegendo sessões BGP e OSPF contra rajadas e ataques volumétricos.",
    topicIds: ["rd-protecao-do-plano-de-controle"],
    seeAlso: ["rd-acl", "rd-qos"],
  },
  {
    id: "rd-csma-ca",
    term: "CSMA/CA",
    expansion: "Carrier Sense Multiple Access with Collision Avoidance",
    definition:
      "Acesso ao meio compartilhado no Wi-Fi em que estações escutam o canal e aguardam intervalo aleatório antes de transmitir para evitar colisões no ar.",
    topicIds: ["rd-wifi-80211-e-geracoes"],
    seeAlso: ["rd-ofdma", "rd-snr"],
  },
  {
    id: "rd-cubic",
    term: "CUBIC",
    definition:
      "Algoritmo padrão de controle de congestionamento TCP no Linux (RFC 9438) que expande a janela em função cúbica do tempo desde a última perda, escalando bem em links longos.",
    topicIds: ["rd-tcp-janelas-e-congestionamento"],
    seeAlso: ["rd-tcp", "rd-bbr", "rd-bdp"],
  },
  {
    id: "rd-dai",
    term: "DAI",
    expansion: "Dynamic ARP Inspection",
    definition:
      "Proteção de camada 2 no switch que valida pacotes ARP contra a tabela do DHCP Snooping e descarta respostas falsificadas antes que desviem tráfego na VLAN.",
    topicIds: ["rd-seguranca-de-camada-2"],
    seeAlso: ["rd-arp", "rd-dhcp-snooping"],
  },
  {
    id: "rd-dbm",
    term: "dBm",
    expansion: "Decibel-milliwatt",
    definition:
      "Escala logarítmica de potência absoluta referenciada a 1 miliwatt usada em Wi-Fi e enlaces ópticos; cada variação de 3 dB dobra ou reduz à metade a potência real.",
    topicIds: ["rd-rf-espectro-e-canais", "rd-cabo-fibra-e-sinal"],
    seeAlso: ["rd-snr", "rd-faixa-6-ghz"],
  },
  {
    id: "rd-dhcp",
    term: "DHCP",
    expansion: "Dynamic Host Configuration Protocol",
    definition:
      "Protocolo que entrega automaticamente IPv4, máscara, gateway e DNS aos clientes pelo ciclo DORA, centralizando concessões na rede.",
    topicIds: ["rd-dhcp-e-relay"],
    seeAlso: ["rd-dhcp-relay", "rd-dhcp-snooping", "rd-dhcpv6"],
  },
  {
    id: "rd-dhcp-relay",
    term: "DHCP Relay",
    definition:
      "Agente no roteador ou SVI que converte broadcasts DHCP locais em unicast para um servidor central, evitando um servidor por VLAN.",
    topicIds: ["rd-dhcp-e-relay"],
    seeAlso: ["rd-dhcp", "rd-svi", "rd-vlan"],
  },
  {
    id: "rd-dhcp-snooping",
    term: "DHCP Snooping",
    definition:
      "Filtro de switch que bloqueia respostas de servidores DHCP não autorizados em portas de acesso e alimenta a tabela confiável usada pelo DAI.",
    topicIds: ["rd-seguranca-de-camada-2"],
    seeAlso: ["rd-dhcp", "rd-dai", "rd-ra-guard"],
  },
  {
    id: "rd-dhcpv6",
    term: "DHCPv6",
    expansion: "Dynamic Host Configuration Protocol for IPv6",
    definition:
      "Protocolo da RFC 9915 (STD 103, que obsoletou a RFC 8415) para atribuir endereços IPv6, parâmetros e delegação de prefixos (PD), operando stateful ou com SLAAC.",
    topicIds: ["rd-dhcpv6-e-delegacao-de-prefixos"],
    seeAlso: ["rd-slaac", "rd-ipv6", "rd-icmpv6"],
  },
  {
    id: "rd-distancia-administrativa",
    term: "Distância administrativa",
    definition:
      "Índice de preferência usado pelo roteador para decidir qual origem vence quando duas fontes anunciam o mesmo prefixo; valores menores têm prioridade.",
    topicIds: ["rd-rotas-estaticas-e-distancia"],
    seeAlso: ["rd-ospf", "rd-bgp"],
  },
  {
    id: "rd-dns",
    term: "DNS",
    expansion: "Domain Name System",
    definition:
      "Sistema hierárquico que resolve nomes de domínio em registros como `A`, `AAAA` e `MX`, apoiado em cache controlado por TTL.",
    topicIds: ["rd-dns-arquitetura-e-resolucao"],
    seeAlso: ["rd-dnssec", "rd-ttl", "rd-anycast"],
  },
  {
    id: "rd-dnssec",
    term: "DNSSEC",
    expansion: "Domain Name System Security Extensions",
    definition:
      "Extensão da RFC 9364 que assina registros DNS em cadeia desde a raiz para provar autenticidade e integridade contra envenenamento de cache, sem cifrar a consulta.",
    topicIds: ["rd-dns-operacao-e-dnssec"],
    seeAlso: ["rd-dns", "rd-tls-1-3"],
  },
  {
    id: "rd-dscp",
    term: "DSCP",
    expansion: "Differentiated Services Code Point",
    definition:
      "Campo de 6 bits no cabeçalho IP que marca a classe de prioridade do pacote para orientar o enfileiramento QoS nos roteadores do caminho.",
    topicIds: ["rd-qos-classificacao-e-filas"],
    seeAlso: ["rd-qos", "rd-bufferbloat"],
  },
  {
    id: "rd-dual-stack",
    term: "Dual-stack",
    expansion: "Pilha dupla",
    definition:
      "Operação simultânea de IPv4 e IPv6 nas mesmas interfaces e roteadores, evitando tradução sempre que origem e destino suportam IPv6.",
    topicIds: ["rd-pilha-dupla-e-transicao", "rd-bgp-em-ipv6-e-mp-bgp"],
    seeAlso: ["rd-ipv6", "rd-happy-eyeballs", "rd-nat64"],
  },
  {
    id: "rd-ebgp",
    term: "eBGP",
    expansion: "External BGP",
    definition:
      "Sessão BGP entre sistemas autônomos distintos, usada na borda com provedores e em underlays spine-leaf; por padrão usa TTL 1 e acrescenta o próprio ASN ao AS-PATH.",
    topicIds: ["rd-sistemas-autonomos-e-ebgp", "rd-arquitetura-spine-leaf"],
    seeAlso: ["rd-bgp", "rd-ibgp", "rd-asn"],
  },
  {
    id: "rd-ecmp",
    term: "ECMP",
    expansion: "Equal-Cost Multi-Path",
    definition:
      "Encaminhamento paralelo por múltiplos caminhos de mesmo custo usando hash de fluxo para preservar ordem dos pacotes, base da escala em spine-leaf.",
    topicIds: ["rd-bfd-ecmp-e-convergencia", "rd-arquitetura-spine-leaf"],
    seeAlso: ["rd-spine-leaf", "rd-bfd", "rd-lacp"],
  },
  {
    id: "rd-ethernet",
    term: "Ethernet",
    expansion: "IEEE 802.3",
    definition:
      "Padrão de camada física e enlace que encapsula quadros com MAC de origem e destino, EtherType e FCS em redes cabeadas e enlaces de data center.",
    topicIds: ["rd-ethernet-e-mac"],
    seeAlso: ["rd-mac", "rd-802-1q", "rd-mtu"],
  },
  {
    id: "rd-evpn",
    term: "EVPN",
    expansion: "Ethernet VPN",
    definition:
      "Plano de controle sobre MP-BGP (RFCs 7432 e 8365) que anuncia MACs e prefixos IP entre switches leaf sobre VXLAN, eliminando flooding e habilitando IRB simétrico.",
    topicIds: ["rd-bgp-evpn-na-pratica"],
    seeAlso: ["rd-vxlan", "rd-mp-bgp", "rd-vrf"],
  },
  {
    id: "rd-faixa-6-ghz",
    term: "Faixa de 6 GHz",
    definition:
      "Banda de Wi-Fi 6E e 7 livre de dispositivos legados. No Brasil, o Ato nº 10.400/2026 da Anatel restringe radiação restrita à subfaixa 5.925–6.425 MHz, obrigatória a partir de março de 2027.",
    topicIds: ["rd-rf-espectro-e-canais"],
    seeAlso: ["rd-dbm", "rd-ofdma", "rd-snr"],
  },
  {
    id: "rd-firewall-stateful",
    term: "Firewall stateful",
    definition:
      "Mecanismo que registra conexões ativas em tabela de estados para liberar retornos legítimos e bloquear pacotes fora de contexto entre zonas de rede.",
    topicIds: ["rd-acls-e-firewall-stateful"],
    seeAlso: ["rd-acl", "rd-nat", "rd-tcp"],
  },
  {
    id: "rd-gnmi",
    term: "gNMI",
    expansion: "gRPC Network Management Interface",
    definition:
      "Protocolo sobre gRPC e modelos OpenConfig/YANG que configura roteadores e entrega telemetria contínua por streaming com granularidade de segundos.",
    topicIds: ["rd-snmp-syslog-e-telemetria", "rd-modelos-yang-netconf-e-restconf"],
    seeAlso: ["rd-yang", "rd-snmp", "rd-netconf"],
  },
  {
    id: "rd-gua",
    term: "GUA",
    expansion: "Global Unicast Address",
    definition:
      "Endereço IPv6 globalmente roteável na internet (bloco `2000::/3`), permitindo comunicação fim a fim sem NAT com acesso controlado por firewall.",
    topicIds: ["rd-ipv6-enderecamento-e-tipos"],
    seeAlso: ["rd-ipv6", "rd-ula", "rd-link-local"],
  },
  {
    id: "rd-happy-eyeballs",
    term: "Happy Eyeballs",
    definition:
      "Algoritmo em clientes dual-stack que tenta IPv6 primeiro e dispara IPv4 após breve espera se não houver resposta, evitando travamentos por rota IPv6 quebrada.",
    topicIds: ["rd-pilha-dupla-e-transicao"],
    seeAlso: ["rd-dual-stack", "rd-ipv6"],
  },
  {
    id: "rd-ibgp",
    term: "iBGP",
    expansion: "Internal BGP",
    definition:
      "Sessão BGP dentro do mesmo sistema autônomo para distribuir rotas externas; pela regra de split-horizon, exige malha completa, Route Reflectors ou confederations.",
    topicIds: ["rd-ibgp-e-route-reflectors"],
    seeAlso: ["rd-bgp", "rd-ebgp", "rd-route-reflector"],
  },
  {
    id: "rd-icmp",
    term: "ICMP",
    expansion: "Internet Control Message Protocol",
    definition:
      "Protocolo de controle sobre IPv4 para diagnósticos e avisos de erro como destino inalcançável e tempo excedido, base de `ping`, `traceroute` e PMTUD.",
    topicIds: ["rd-icmp-ping-e-traceroute"],
    seeAlso: ["rd-icmpv6", "rd-pmtud", "rd-ttl"],
  },
  {
    id: "rd-icmpv6",
    term: "ICMPv6",
    expansion: "Internet Control Message Protocol version 6",
    definition:
      "Protocolo essencial no IPv6 que reúne diagnóstico, Neighbor Discovery, SLAAC e aviso Packet Too Big; bloqueá-lo por completo derruba a rede.",
    topicIds: ["rd-icmpv6-ndp-e-slaac"],
    seeAlso: ["rd-ndp", "rd-slaac", "rd-pmtud"],
  },
  {
    id: "rd-igp",
    term: "IGP",
    expansion: "Interior Gateway Protocol",
    definition:
      "Família de protocolos dinâmicos como OSPF e IS-IS que calculam rotas internas entre enlaces e loopbacks dentro de um único sistema autônomo.",
    topicIds: ["rd-ospf-fundamentos-e-adjacencia", "rd-isis-para-grandes-redes"],
    seeAlso: ["rd-ospf", "rd-is-is", "rd-bgp"],
  },
  {
    id: "rd-ikev2",
    term: "IKEv2",
    expansion: "Internet Key Exchange version 2",
    definition:
      "Protocolo (RFC 7296) que autentica peers e negocia chaves e parâmetros de túnel para IPsec, com suporte nativo a NAT traversal e reconexão ágil.",
    topicIds: ["rd-vpn-ipsec-e-ikev2"],
    seeAlso: ["rd-ipsec", "rd-mtu"],
  },
  {
    id: "rd-ipfix",
    term: "IPFIX",
    expansion: "IP Flow Information Export",
    definition:
      "Padrão aberto (RFC 7011) derivado do NetFlow v9 que exporta resumos de fluxos com IPs, portas, volume e ASNs para visibilidade de tráfego sem gravar pacotes inteiros.",
    topicIds: ["rd-fluxos-ipfix-sflow-e-visibilidade"],
    seeAlso: ["rd-snmp", "rd-gnmi"],
  },
  {
    id: "rd-ipsec",
    term: "IPsec",
    expansion: "Internet Protocol Security",
    definition:
      "Suíte de camada 3 que cifra e autentica pacotes IP em VPNs site-to-site entre matriz, filiais e nuvem; o cabeçalho ESP reduz o espaço útil e exige ajuste de MTU/MSS.",
    topicIds: ["rd-vpn-ipsec-e-ikev2"],
    seeAlso: ["rd-ikev2", "rd-wireguard", "rd-mss"],
  },
  {
    id: "rd-ipv4",
    term: "IPv4",
    expansion: "Internet Protocol version 4",
    definition:
      "Protocolo de camada 3 com endereços de 32 bits em quatro octetos decimais e roteamento salto a salto, operado hoje junto a CIDR, NAT e IPv6.",
    topicIds: ["rd-ipv4-cabecalho-e-enderecos"],
    seeAlso: ["rd-cidr", "rd-ipv6", "rd-nat"],
  },
  {
    id: "rd-ipv6",
    term: "IPv6",
    expansion: "Internet Protocol version 6",
    definition:
      "Versão atual do IP (RFC 8200) com endereços de 128 bits em hexadecimal e cabeçalho fixo simplificado, eliminando broadcast e trazendo SLAAC nativo.",
    topicIds: ["rd-ipv6-enderecamento-e-tipos", "rd-plano-de-enderecamento-ipv6"],
    seeAlso: ["rd-gua", "rd-ula", "rd-slaac", "rd-icmpv6"],
  },
  {
    id: "rd-is-is",
    term: "IS-IS",
    expansion: "Intermediate System to Intermediate System",
    definition:
      "IGP de estado de enlace em níveis L1/L2 encapsulado direto sobre camada 2, cuja extensibilidade em TLVs facilita operar IPv4, IPv6 e Segment Routing em backbones.",
    topicIds: ["rd-isis-para-grandes-redes"],
    seeAlso: ["rd-igp", "rd-ospf", "rd-mpls"],
  },
  {
    id: "rd-ixp",
    term: "IXP",
    expansion: "Internet Exchange Point",
    definition:
      "Ponto físico de troca de tráfego em camada 2 onde redes fazem peering BGP direto; no Brasil, o IX.br reduz saltos, latência e custo de trânsito.",
    topicIds: ["rd-ixp-peering-e-transito"],
    seeAlso: ["rd-bgp", "rd-asn", "rd-rpki"],
  },
  {
    id: "rd-jitter",
    term: "Jitter",
    definition:
      "Variação no tempo de chegada entre pacotes sucessivos do mesmo fluxo; valores altos degradam voz e áudio ao vivo mesmo com latência média baixa.",
    topicIds: ["rd-medicao-de-desempenho-e-sla", "rd-qos-classificacao-e-filas"],
    seeAlso: ["rd-qos", "rd-bufferbloat"],
  },
  {
    id: "rd-lacp",
    term: "LACP",
    expansion: "Link Aggregation Control Protocol",
    definition:
      "Protocolo IEEE 802.1AX que agrupa portas físicas em um enlace lógico redundante, distribuindo fluxos por hash e removendo links falhos sem criar loop.",
    topicIds: ["rd-agregacao-lacp-e-mlag"],
    seeAlso: ["rd-stp", "rd-ecmp", "rd-trunk"],
  },
  {
    id: "rd-link-local",
    term: "Link-local",
    definition:
      "Endereço IPv6 em `fe80::/10` criado automaticamente em toda interface e restrito ao enlace local, usado em NDP e como próximo salto de protocolos de roteamento.",
    topicIds: ["rd-ipv6-enderecamento-e-tipos", "rd-icmpv6-ndp-e-slaac"],
    seeAlso: ["rd-ipv6", "rd-ndp", "rd-gua"],
  },
  {
    id: "rd-local-pref",
    term: "LOCAL_PREF",
    expansion: "Local Preference",
    definition:
      "Atributo BGP interno ao sistema autônomo que define a saída preferida para um prefixo externo; quanto maior o valor, maior a prioridade.",
    topicIds: ["rd-atributos-e-selecao-bgp", "rd-multihoming-e-engenharia-de-trafego"],
    seeAlso: ["rd-bgp", "rd-ibgp", "rd-as-path"],
  },
  {
    id: "rd-lsa",
    term: "LSA",
    expansion: "Link-State Advertisement",
    definition:
      "Anúncio inundado pelos roteadores OSPF dentro de uma área para sincronizar a LSDB com enlaces, vizinhos e prefixos antes do cálculo SPF.",
    topicIds: ["rd-ospf-fundamentos-e-adjacencia", "rd-ospf-multiarea-e-ospfv3"],
    seeAlso: ["rd-ospf", "rd-igp"],
  },
  {
    id: "rd-mac",
    term: "MAC",
    expansion: "Media Access Control",
    definition:
      "Identificador físico de 48 bits em hexadecimal de uma interface Ethernet ou Wi-Fi, consultado na tabela CAM dos switches para encaminhar quadros no segmento local.",
    topicIds: ["rd-ethernet-e-mac", "rd-switch-e-tabela-cam"],
    seeAlso: ["rd-ethernet", "rd-arp"],
  },
  {
    id: "rd-manrs",
    term: "MANRS",
    expansion: "Mutually Agreed Norms for Routing Security",
    definition:
      "Conjunto de boas práticas contra sequestros e vazamentos BGP que combina filtros de prefixo, antispoofing, contatos atualizados e validação por IRR e RPKI.",
    topicIds: ["rd-seguranca-bgp-rpki-e-manrs"],
    seeAlso: ["rd-rpki", "rd-bgp"],
  },
  {
    id: "rd-mp-bgp",
    term: "MP-BGP",
    expansion: "Multiprotocol BGP",
    definition:
      "Extensão do BGP que transporta várias famílias de endereços na mesma sessão TCP, como IPv4, IPv6, VPNv4 e EVPN.",
    topicIds: ["rd-bgp-em-ipv6-e-mp-bgp", "rd-bgp-evpn-na-pratica"],
    seeAlso: ["rd-bgp", "rd-evpn", "rd-dual-stack"],
  },
  {
    id: "rd-mpls",
    term: "MPLS",
    expansion: "Multiprotocol Label Switching",
    definition:
      "Encaminhamento por rótulos curtos (RFC 3031) inseridos entre as camadas 2 e 3, usado por operadoras para isolar L3VPNs e fazer engenharia de tráfego.",
    topicIds: ["rd-mpls-e-segment-routing"],
    seeAlso: ["rd-vrf", "rd-is-is", "rd-mp-bgp"],
  },
  {
    id: "rd-mss",
    term: "MSS",
    expansion: "Maximum Segment Size",
    definition:
      "Maior carga útil de um segmento TCP negociada no SYN sem cabeçalhos IP e TCP; ajustá-lo via clamping evita quedas silenciosas em túneis VPN e PPPoE.",
    topicIds: ["rd-mtu-mss-e-fragmentacao"],
    seeAlso: ["rd-mtu", "rd-pmtud", "rd-tcp"],
  },
  {
    id: "rd-mtu",
    term: "MTU",
    expansion: "Maximum Transmission Unit",
    definition:
      "Maior pacote IP transmitido sem fragmentação em uma interface (1500 bytes no Ethernet comum), reduzido na prática quando há encapsulamento de VPN ou VXLAN.",
    topicIds: ["rd-mtu-mss-e-fragmentacao"],
    seeAlso: ["rd-mss", "rd-pmtud", "rd-vxlan"],
  },
  {
    id: "rd-nat",
    term: "NAT",
    expansion: "Network Address Translation",
    definition:
      "Tradução entre endereços IP privados e públicos na borda; no modo PAT, vários hosts compartilham um IP público diferenciando sessões pela porta de origem.",
    topicIds: ["rd-nat-pat-e-cgnat"],
    seeAlso: ["rd-cgnat", "rd-firewall-stateful", "rd-nat64"],
  },
  {
    id: "rd-nat64",
    term: "NAT64",
    definition:
      "Tradutor de borda que, junto ao DNS64, permite a clientes em redes somente IPv6 acessarem serviços ainda exclusivos em IPv4.",
    topicIds: ["rd-pilha-dupla-e-transicao"],
    seeAlso: ["rd-dual-stack", "rd-ipv6", "rd-nat"],
  },
  {
    id: "rd-ndp",
    term: "NDP",
    expansion: "Neighbor Discovery Protocol",
    definition:
      "Protocolo sobre ICMPv6 (RFC 4861) que substitui ARP e descoberta de roteadores no IPv6 via multicast, resolvendo MACs, detectando duplicidade e anunciando prefixos.",
    topicIds: ["rd-icmpv6-ndp-e-slaac"],
    seeAlso: ["rd-icmpv6", "rd-slaac", "rd-arp", "rd-ra-guard"],
  },
  {
    id: "rd-netbox",
    term: "NetBox",
    definition:
      "Ferramenta aberta de IPAM e DCIM usada como fonte da verdade de prefixos, VLANs, cabos e ASNs, alimentando automações Ansible e Nornir.",
    topicIds: ["rd-fonte-da-verdade-com-netbox"],
    seeAlso: ["rd-batfish", "rd-yang"],
  },
  {
    id: "rd-netconf",
    term: "NETCONF",
    expansion: "Network Configuration Protocol",
    definition:
      "Protocolo sobre SSH que aplica configurações estruturadas em XML segundo modelos YANG, com transações, validação prévia e rollback confirmado.",
    topicIds: ["rd-modelos-yang-netconf-e-restconf"],
    seeAlso: ["rd-yang", "rd-gnmi"],
  },
  {
    id: "rd-ntp",
    term: "NTP",
    expansion: "Network Time Protocol",
    definition:
      "Protocolo sobre UDP porta 123 que mantém relógios de rede sincronizados por estratos, indispensável para correlacionar logs, validar TLS e depurar incidentes.",
    topicIds: ["rd-ntp-e-sincronismo"],
    seeAlso: ["rd-udp", "rd-snmp"],
  },
  {
    id: "rd-ofdma",
    term: "OFDMA",
    expansion: "Orthogonal Frequency-Division Multiple Access",
    definition:
      "Recurso do Wi-Fi 6 e 7 que divide o canal de rádio em subunidades para atender vários clientes na mesma transmissão, reduzindo disputa em ambientes densos.",
    topicIds: ["rd-wifi-80211-e-geracoes"],
    seeAlso: ["rd-csma-ca", "rd-faixa-6-ghz"],
  },
  {
    id: "rd-ospf",
    term: "OSPF",
    expansion: "Open Shortest Path First",
    definition:
      "IGP de estado de enlace que calcula rotas pelo custo dos links usando SPF e áreas ligadas à Área 0; OSPFv2 atende IPv4 e OSPFv3 cobre IPv6.",
    topicIds: ["rd-ospf-fundamentos-e-adjacencia", "rd-ospf-multiarea-e-ospfv3"],
    seeAlso: ["rd-lsa", "rd-igp", "rd-bfd"],
  },
  {
    id: "rd-pmtud",
    term: "PMTUD",
    expansion: "Path MTU Discovery",
    definition:
      "Mecanismo que descobre o menor MTU do trajeto reagindo a avisos ICMP ou ICMPv6 de pacote grande demais; falha quando firewalls bloqueiam essas mensagens.",
    topicIds: ["rd-mtu-mss-e-fragmentacao"],
    seeAlso: ["rd-mtu", "rd-mss", "rd-icmp", "rd-icmpv6"],
  },
  {
    id: "rd-qos",
    term: "QoS",
    expansion: "Quality of Service",
    definition:
      "Classificação, marcação DSCP, filas, policing e shaping para proteger fluxos sensíveis a atraso quando há disputa por banda em enlaces congestionados.",
    topicIds: ["rd-qos-classificacao-e-filas"],
    seeAlso: ["rd-dscp", "rd-bufferbloat", "rd-jitter"],
  },
  {
    id: "rd-quic",
    term: "QUIC",
    definition:
      "Transporte da RFC 9000 sobre UDP com TLS 1.3 nativo, múltiplos fluxos sem bloqueio de fila única e migração de conexão, base do HTTP/3.",
    topicIds: ["rd-tls-http-e-quic"],
    seeAlso: ["rd-udp", "rd-tls-1-3", "rd-tcp"],
  },
  {
    id: "rd-ra-guard",
    term: "RA Guard",
    expansion: "Router Advertisement Guard",
    definition:
      "Filtro de switch que bloqueia mensagens ICMPv6 Router Advertisement em portas de acesso, impedindo roteadores intrusos de assumirem o gateway IPv6 da VLAN.",
    topicIds: ["rd-seguranca-de-camada-2"],
    seeAlso: ["rd-ndp", "rd-slaac", "rd-dhcp-snooping"],
  },
  {
    id: "rd-radius",
    term: "RADIUS",
    expansion: "Remote Authentication Dial-In User Service",
    definition:
      "Protocolo AAA sobre UDP usado para autenticar clientes Wi-Fi WPA3-Enterprise e portas cabeadas 802.1X, combinando autenticação e autorização na mesma resposta.",
    topicIds: ["rd-seguranca-wifi-wpa3-e-8021x", "rd-protecao-do-plano-de-controle"],
    seeAlso: ["rd-802-1x", "rd-tacacs"],
  },
  {
    id: "rd-route-reflector",
    term: "Route Reflector",
    definition:
      "Roteador iBGP que reflete rotas de clientes para outros peers internos, contornando o split-horizon sem malha completa e operando em pares redundantes.",
    topicIds: ["rd-ibgp-e-route-reflectors"],
    seeAlso: ["rd-ibgp", "rd-bgp"],
  },
  {
    id: "rd-rpki",
    term: "RPKI",
    expansion: "Resource Public Key Infrastructure",
    definition:
      "Infraestrutura criptográfica que liga prefixos IP aos ASNs autorizados por meio de ROAs, permitindo que roteadores BGP descartem anúncios inválidos.",
    topicIds: ["rd-seguranca-bgp-rpki-e-manrs"],
    seeAlso: ["rd-bgp", "rd-manrs", "rd-asn"],
  },
  {
    id: "rd-slaac",
    term: "SLAAC",
    expansion: "Stateless Address Autoconfiguration",
    definition:
      "Autoconfiguração IPv6 (RFC 4862) em que o host combina o prefixo `/64` recebido via Router Advertisement com um identificador de interface, dispensando servidor de concessões.",
    topicIds: ["rd-icmpv6-ndp-e-slaac"],
    seeAlso: ["rd-ndp", "rd-dhcpv6", "rd-ipv6"],
  },
  {
    id: "rd-snmp",
    term: "SNMP",
    expansion: "Simple Network Management Protocol",
    definition:
      "Protocolo de monitoramento que coleta contadores de interface e estado via MIBs e OIDs; em produção deve usar SNMPv3 autenticado e cifrado ou conviver com gNMI.",
    topicIds: ["rd-snmp-syslog-e-telemetria"],
    seeAlso: ["rd-gnmi", "rd-ipfix"],
  },
  {
    id: "rd-snr",
    term: "SNR",
    expansion: "Signal-to-Noise Ratio",
    definition:
      "Diferença em decibéis entre o sinal recebido e o ruído de fundo no canal de rádio; SNR baixo derruba a modulação e a vazão real do Wi-Fi.",
    topicIds: ["rd-rf-espectro-e-canais", "rd-projeto-de-cobertura-e-capacidade"],
    seeAlso: ["rd-dbm", "rd-faixa-6-ghz"],
  },
  {
    id: "rd-spine-leaf",
    term: "Spine-leaf",
    definition:
      "Arquitetura Clos em dois níveis onde cada leaf liga-se a todos os spines em camada 3 com ECMP, entregando latência uniforme sem enlaces bloqueados por STP.",
    topicIds: ["rd-arquitetura-spine-leaf"],
    seeAlso: ["rd-ecmp", "rd-vxlan", "rd-evpn"],
  },
  {
    id: "rd-stp",
    term: "STP",
    expansion: "Spanning Tree Protocol",
    definition:
      "Protocolo de camada 2 que bloqueia caminhos redundantes entre switches para impedir loops e tempestades de broadcast; o RSTP (802.1w) acelera a convergência para instantes.",
    topicIds: ["rd-spanning-tree-e-loops"],
    seeAlso: ["rd-lacp", "rd-vlan", "rd-spine-leaf"],
  },
  {
    id: "rd-svi",
    term: "SVI",
    expansion: "Switched Virtual Interface",
    definition:
      "Interface lógica camada 3 dentro de um switch gerenciável que serve de gateway padrão de uma VLAN e roteia tráfego inter-VLAN em hardware.",
    topicIds: ["rd-roteamento-entre-vlans"],
    seeAlso: ["rd-vlan", "rd-vrrp", "rd-dhcp-relay"],
  },
  {
    id: "rd-tacacs",
    term: "TACACS+",
    expansion: "Terminal Access Controller Access-Control System Plus",
    definition:
      "Protocolo AAA sobre TCP que cifra todo o pacote e separa autenticação, autorização por comando e auditoria no acesso administrativo a roteadores e switches.",
    topicIds: ["rd-protecao-do-plano-de-controle"],
    seeAlso: ["rd-radius", "rd-copp"],
  },
  {
    id: "rd-tcp",
    term: "TCP",
    expansion: "Transmission Control Protocol",
    definition:
      "Protocolo de transporte orientado a conexão (RFC 9293) que garante entrega ordenada, controle de fluxo por janela e controle de congestionamento com handshake em três vias.",
    topicIds: ["rd-tcp-conexao-e-entrega", "rd-tcp-janelas-e-congestionamento"],
    seeAlso: ["rd-udp", "rd-bdp", "rd-cubic", "rd-mss"],
  },
  {
    id: "rd-tls-1-3",
    term: "TLS 1.3",
    expansion: "Transport Layer Security 1.3",
    definition:
      "Protocolo criptográfico (RFC 8446) sobre TCP ou dentro do QUIC que reduziu o handshake para um RTT e eliminou cifras antigas sem sigilo perfeito.",
    topicIds: ["rd-tls-http-e-quic"],
    seeAlso: ["rd-quic", "rd-tcp", "rd-dnssec"],
  },
  {
    id: "rd-trunk",
    term: "Trunk",
    definition:
      "Porta 802.1Q que transporta quadros etiquetados de múltiplas VLANs entre switches, pontos de acesso ou roteadores, devendo liberar apenas as VLANs necessárias.",
    topicIds: ["rd-vlans-e-trunk-8021q"],
    seeAlso: ["rd-802-1q", "rd-vlan", "rd-lacp"],
  },
  {
    id: "rd-ttl",
    term: "TTL",
    expansion: "Time to Live",
    definition:
      "No IPv4 (Hop Limit no IPv6), contador reduzido a cada roteador para evitar loops infinitos; no DNS, tempo em segundos que um registro permanece válido em cache.",
    topicIds: [
      "rd-ipv4-cabecalho-e-enderecos",
      "rd-icmp-ping-e-traceroute",
      "rd-dns-arquitetura-e-resolucao",
    ],
    seeAlso: ["rd-icmp", "rd-dns"],
  },
  {
    id: "rd-udp",
    term: "UDP",
    expansion: "User Datagram Protocol",
    definition:
      "Transporte sem conexão que adiciona apenas portas e checksum sobre IP, preferido por DNS, NTP, WireGuard, áudio ao vivo e QUIC.",
    topicIds: ["rd-udp-e-portas"],
    seeAlso: ["rd-tcp", "rd-quic", "rd-ntp"],
  },
  {
    id: "rd-ula",
    term: "ULA",
    expansion: "Unique Local Address",
    definition:
      "Faixa IPv6 `fc00::/7` (na prática `fd00::/8`) reservada a tráfego interno não roteável na internet, coexistindo com GUA sem depender de NAT.",
    topicIds: ["rd-ipv6-enderecamento-e-tipos"],
    seeAlso: ["rd-ipv6", "rd-gua", "rd-link-local"],
  },
  {
    id: "rd-vlan",
    term: "VLAN",
    expansion: "Virtual Local Area Network",
    definition:
      "Segmentação lógica de camada 2 que divide switches físicos em domínios de broadcast isolados, exigindo roteador ou switch camada 3 para tráfego entre segmentos.",
    topicIds: ["rd-vlans-e-trunk-8021q", "rd-roteamento-entre-vlans"],
    seeAlso: ["rd-802-1q", "rd-trunk", "rd-svi"],
  },
  {
    id: "rd-vlsm",
    term: "VLSM",
    expansion: "Variable-Length Subnet Mask",
    definition:
      "Divisão de um bloco IP em sub-redes de tamanhos distintos conforme a demanda real, como `/24` para salas e `/31` para enlaces ponto a ponto.",
    topicIds: ["rd-vlsm-e-plano-de-enderecos"],
    seeAlso: ["rd-cidr", "rd-ipv4"],
  },
  {
    id: "rd-vrf",
    term: "VRF",
    expansion: "Virtual Routing and Forwarding",
    definition:
      "Instância virtual que mantém tabelas de roteamento isoladas no mesmo roteador físico para separar produção, visitantes e gerência fora de banda.",
    topicIds: ["rd-vrf-e-isolamento-de-rotas"],
    seeAlso: ["rd-evpn", "rd-mpls", "rd-vlan"],
  },
  {
    id: "rd-vrrp",
    term: "VRRP",
    expansion: "Virtual Router Redundancy Protocol",
    definition:
      "Protocolo da RFC 9568 (v3 para IPv4 e IPv6) que compartilha um gateway virtual entre roteadores, assumindo o tráfego em instantes se o ativo falhar.",
    topicIds: ["rd-vrrp-e-redundancia-de-gateway"],
    seeAlso: ["rd-svi", "rd-bfd"],
  },
  {
    id: "rd-vxlan",
    term: "VXLAN",
    expansion: "Virtual Extensible LAN",
    definition:
      "Overlay (RFC 7348) que encapsula quadros Ethernet em UDP sobre camada 3 com identificadores VNI de 24 bits, exigindo MTU ampliado nos VTEPs e no underlay.",
    topicIds: ["rd-vxlan-e-encapsulamento"],
    seeAlso: ["rd-evpn", "rd-spine-leaf", "rd-mtu"],
  },
  {
    id: "rd-wireguard",
    term: "WireGuard",
    definition:
      "VPN moderna de camada 3 integrada ao kernel Linux sobre UDP que associa prefixos permitidos a chaves públicas de cada peer (Cryptokey Routing).",
    topicIds: ["rd-vpn-wireguard-e-acesso-remoto"],
    seeAlso: ["rd-ipsec", "rd-udp", "rd-mtu"],
  },
  {
    id: "rd-yang",
    term: "YANG",
    expansion: "Yet Another Next Generation",
    definition:
      "Linguagem de modelagem da RFC 7950 que define com tipos formais a estrutura de configuração e estado consumida por NETCONF, RESTCONF e gNMI.",
    topicIds: ["rd-modelos-yang-netconf-e-restconf"],
    seeAlso: ["rd-netconf", "rd-gnmi", "rd-netbox"],
  },
];
