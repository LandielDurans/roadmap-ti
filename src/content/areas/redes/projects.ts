import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

export const PROJECTS: Project[] = [
  defineProject("rd-p01-plano-ip-e-lab-contratempo", {
    summary:
      "Desenhe o plano IPv4 VLSM das três unidades do conservatório Contratempo e suba a primeira topologia descartável no Containerlab com roteadores FRRouting e estações de teste, provando o encaminhamento salto a salto.",
    extraTopicIds: ["rd-terminal-de-rede", "rd-cidr-e-mascaras", "rd-arp-e-vizinhanca"],
    components: [
      "Computador Linux, máquina virtual Linux ou WSL2 com Docker e Containerlab instalados",
      "Imagem oficial do FRRouting (`frr`) para os roteadores `matriz`, `olaria` e `farol`",
      "Contêineres leves com `iproute2`, `ping`, `traceroute` e `mtr` para as estações `sala` e `piano`",
      "Repositório Git com o arquivo `.clab.yml`, configurações iniciais e matriz de endereçamento",
    ],
    withoutHardware:
      "Funciona em um computador comum com 8 GB de memória usando Linux nativo, VM Linux ou WSL2 com Docker e Containerlab gratuitos. Nenhum roteador físico é necessário; no Windows, os comandos de `iproute2` rodam dentro do ambiente Linux.",
    architecture: [
      "Bloco `10.40.0.0/16` reservado à `matriz`, `10.41.0.0/16` à `olaria` e `10.42.0.0/16` ao `farol`, todos sumarizáveis por unidade e sem sobreposição.",
      "Sub-redes da Matriz divididas por VLSM: `10.40.10.0/24` (`sala`), `10.40.20.0/24` (`visita`), `10.40.30.0/24` (`gerencia`) e `10.40.40.0/24` (`midia`), além de `10.42.10.0/24` para o estúdio `piano`.",
      "Enlaces ponto a ponto `/31` entre os três roteadores (`10.40.254.0/31`, `10.40.254.2/31` e `10.40.254.4/31`) e rotas estáticas explícitas ligando `sala` (`10.40.10.11`) a `piano` (`10.42.10.11`).",
    ],
    deliverables: [
      {
        id: "matriz-vlsm",
        text: "Tabela VLSM completa do Contratempo com prefixo, máscara decimal, primeiro e último endereço útil, broadcast, gateway e reserva de crescimento.",
      },
      {
        id: "topologia-clab",
        text: "Arquivo `contratempo.clab.yml` versionado no Git que sobe os três roteadores e as duas estações com um único comando `containerlab deploy`.",
      },
      {
        id: "prova-salto-a-salto",
        text: "Saídas salvas de `ip addr`, `ip route`, `ip neigh`, `ping` e `traceroute` provando alcance entre `sala` e `piano` e a troca de MAC em cada salto.",
      },
      {
        id: "teste-erro-rota",
        text: "Registro de um defeito injetado de propósito (máscara errada ou rota de volta ausente) com o diagnóstico via `ip route get` e a correção verificada.",
      },
    ],
    proves:
      "Que você calcula sub-redes VLSM sem sobreposição, sobe um laboratório reproduzível e valida encaminhamento IPv4 e resolução ARP salto a salto.",
    stretchGoals: [
      "Documentar a leitura de contadores de erro físico simulados (`ip -s link`) e o orçamento óptico teórico para o enlace entre `matriz` e `farol`.",
      "Escrever um roteiro shell de validação que verifica automaticamente todos os `ping` esperados após `containerlab deploy`.",
    ],
  }),

  defineProject("rd-p02-campus-segmentado-vlans", {
    summary:
      "Monte a rede local da Matriz separando `sala`, `visita`, `gerencia` e `midia` em quatro VLANs 802.1Q sobre switches virtuais Linux, com trunk entre acesso e distribuição, proteção RSTP contra loops, agregação LACP e roteamento inter-VLAN.",
    extraTopicIds: ["rd-switch-e-tabela-cam", "rd-projeto-de-campus-e-poe"],
    components: [
      "Topologia Containerlab com dois switches de distribuição, dois de acesso e estações nas VLANs 10, 20, 30 e 40",
      "Linux `bridge` com `vlan_filtering 1`, comandos `bridge vlan` e `bridge fdb`",
      "Módulo Linux `bonding` em modo `802.3ad` (LACP) nos uplinks redundantes",
      "Roteador FRR ou switch camada 3 com subinterfaces 802.1Q (`eth4.10` a `eth4.40`) ou SVIs",
    ],
    withoutHardware:
      "Roda inteiramente em Linux nativo, VM ou WSL2 com Containerlab e `iproute2`/`bridge`, sem precisar de switch gerenciável físico. Caso o kernel do WSL2 não inclua o módulo `bonding`, use uma VM Linux gratuita (KVM ou VirtualBox).",
    architecture: [
      "Portas de acesso configuradas como untagged com PVID da respectiva VLAN (10 `sala`, 20 `visita`, 30 `gerencia`, 40 `midia`) e portas entre switches como trunk 802.1Q permitindo apenas as VLANs necessárias.",
      "Dois enlaces agregados via LACP (`802.3ad`) ligam acesso e distribuição, enquanto um enlace redundante extra fica sob controle do RSTP para impedir tempestade de broadcast.",
      "Roteamento entre VLANs concentrado nas subinterfaces ou SVIs de gateway (`10.40.10.1`, `10.40.20.1`, `10.40.30.1`, `10.40.40.1`).",
    ],
    deliverables: [
      {
        id: "tabela-vlans-e-portas",
        text: "Mapa de portas de acesso, trunks, PVIDs e gateways das quatro VLANs da Matriz com os comandos `bridge vlan show` confirmando o isolamento.",
      },
      {
        id: "prova-isolamento-l2",
        text: "Teste demonstrando que quadros broadcast da VLAN 20 (`visita`) não chegam à VLAN 10 (`sala`) e que a tabela CAM (`bridge fdb show`) aprende MACs por VLAN.",
      },
      {
        id: "validacao-rstp-e-lacp",
        text: "Evidência da eleição de Root Bridge, da porta bloqueada pelo RSTP, da remoção de um cabo do par LACP sem queda de conectividade e da proteção em porta de borda.",
      },
      {
        id: "roteamento-inter-vlan",
        text: "Teste de conectividade camada 3 entre estações em VLANs distintas passando pelo gateway, com `traceroute` confirmando o salto no roteador.",
      },
    ],
    proves:
      "Que você segmenta domínios de broadcast em 802.1Q, evita loops de camada 2, agrega enlaces com LACP e interliga VLANs com previsibilidade.",
    stretchGoals: [
      "Simular um mismatch de VLAN nativa num trunk, registrar o vazamento observado e documentar a mitigação usando VLAN nativa dedicada sem tráfego de usuário.",
      "Elaborar uma planilha de orçamento PoE (802.3af/at/bt) para pontos de acesso e telefones do campus da Matriz.",
    ],
  }),

  defineProject("rd-p03-autopsia-de-pacotes", {
    summary:
      "Reproduza cinco panes clássicas de transporte no laboratório da Matriz, capture o tráfego com `tcpdump` e entregue laudos objetivos no Wireshark separando defeito de rede de lentidão de aplicação.",
    extraTopicIds: ["rd-udp-e-portas", "rd-tcp-conexao-e-entrega"],
    components: [
      "Topologia simples de três nós (cliente, roteador intermediário e servidor HTTP/TLS/QUIC) no Containerlab",
      "`tcpdump`, `tshark`, Wireshark e `ss` para captura, filtros e leitura de estados",
      "Servidor web local com suporte a HTTP/2 e HTTP/3 (como Caddy ou Nginx) e cliente `curl`",
      "Script simples em Python ou `nc` para simular consumidor lento (Zero Window) e porta fechada (RST)",
    ],
    withoutHardware:
      "Roda em qualquer máquina com Linux/VM/WSL2 para capturar os `.pcap` com `tcpdump` e o Wireshark gratuito no seu sistema operacional para analisar os gráficos e filtros.",
    architecture: [
      "O roteador intermediário recebe ajustes controlados por cenário, como redução de MTU para 1400 B em um enlace com bloqueio de ICMP Fragmentation Needed para reproduzir buraco negro de PMTUD.",
      "Cada cenário gera um arquivo `.pcap` curto e filtrado, acompanhado da saída de `ss -ti` mostrando `cwnd`, RTT e retransmissões.",
      "Os cinco cenários cobrem: buraco negro de MTU/MSS, Zero Window por leitor lento, encerramento abrupto com RST, retransmissão com SACK e negociação TLS 1.3 com HTTP/3 sobre QUIC (UDP/443).",
    ],
    deliverables: [
      {
        id: "cinco-pcaps-limpos",
        text: "Cinco arquivos `.pcap` enxutos (um por pane) com os comandos exatos de `tcpdump` e filtros BPF usados na captura.",
      },
      {
        id: "laudos-com-filtros",
        text: "Cinco laudos curtos indicando filtro de exibição no Wireshark, número do quadro decisivo, causa raiz e correção aplicada.",
      },
      {
        id: "prova-mss-clamping",
        text: "Captura antes e depois do ajuste de MTU ou MSS clamping demonstrando a recuperação do tráfego travado no cenário de PMTUD blackhole.",
      },
      {
        id: "analise-tls-e-quic",
        text: "Comparação lado a lado entre um fluxo TCP+TLS 1.3 e um fluxo QUIC/HTTP/3 mostrando o que permanece visível (SNI/handshake) e o que fica cifrado no fio.",
      },
    ],
    proves:
      "Que você não chuta causas de lentidão: captura o tráfego no ponto certo, lê cabeçalhos e flags TCP/UDP/QUIC e prova a causa no fio.",
    stretchGoals: [
      "Gerar gráficos Time-Sequence (Stevens) no Wireshark comparando uma transferência saudável com uma limitada por janela de recepção.",
      "Criar um script de extração automática com `tshark` que resume RTT do handshake TCP, retransmissões e tempo até o primeiro byte da aplicação.",
    ],
  }),

  defineProject("rd-p04-servicos-essenciais-no-ar", {
    summary:
      "Coloque em operação a infraestrutura de serviços da Matriz: ISC Kea DHCP atendendo múltiplas VLANs via relay, Unbound recursivo com validação DNSSEC, zona autoritativa `contratempo.example` no BIND 9, sincronismo NTP, NAT de saída e balanceamento L4/L7.",
    extraTopicIds: ["rd-dns-arquitetura-e-resolucao", "rd-ntp-e-sincronismo"],
    components: [
      "Contêiner ISC Kea DHCP em `10.40.30.12` (VLAN 30 `gerencia`) e agente DHCP Relay no roteador da Matriz",
      "Resolvedor recursivo Unbound em `10.40.30.53` e servidor autoritativo BIND 9 para `contratempo.example`",
      "Roteador de borda com `nftables` fazendo PAT/masquerade e registro de traduções",
      "HAProxy ou Envoy no VIP `10.40.40.20` balanceando dois backends (`10.40.40.21` e `10.40.40.22`) de `partituras.contratempo.example`",
    ],
    withoutHardware:
      "Todos os serviços (Kea, Unbound, BIND 9, `chrony`, `nftables` e HAProxy/Envoy) são software livre e rodam em contêineres leves dentro do Containerlab na própria máquina.",
    architecture: [
      "Estações na VLAN 10 (`sala`) e na VLAN 20 (`visita`) obtêm IP, máscara, gateway e DNS (`10.40.30.53`) do servidor central `10.40.30.12` através de DHCP Relay com preenchimento de `giaddr`.",
      "O BIND 9 hospeda a zona `contratempo.example` assinada com DNSSEC; o Unbound valida assinaturas e devolve `SERVFAIL` para assinatura corrompida de teste.",
      "O balanceador em `10.40.40.20` realiza health checks HTTP periódicos e retira automaticamente um backend derrubado sem interromper novos acessos a `partituras.contratempo.example`.",
    ],
    deliverables: [
      {
        id: "dhcp-com-relay",
        text: "Configuração do ISC Kea (`10.40.30.12`) e do relay com captura da troca DORA mostrando o campo `giaddr` e concessões ativas em duas VLANs.",
      },
      {
        id: "dns-e-dnssec",
        text: "Arquivos de zona do BIND 9 e configuração do Unbound (`10.40.30.53`) com saída de `dig +dnssec` confirmando flag `ad` válida e falha controlada em registro adulterado.",
      },
      {
        id: "nat-e-ntp",
        text: "Regras de PAT de saída com inspeção da tabela `conntrack` sob tráfego real e verificação de sincronismo de relógio via `chronyc tracking`.",
      },
      {
        id: "balanceamento-com-failover",
        text: "Configuração do HAProxy ou Envoy e teste derrubando `10.40.40.21` enquanto requisições contínuas seguem respondendo via `10.40.40.22` com cabeçalho `X-Forwarded-For`.",
      },
    ],
    proves:
      "Que você integra DHCP, DNS seguro, tempo sincronizado, NAT e balanceamento de carga como um conjunto coeso e testável.",
    stretchGoals: [
      "Implementar DNS split-horizon devolvendo `10.40.40.20` na rede interna e `192.0.2.20` (RFC 5737) na visão externa de laboratório.",
      "Configurar um par de servidores BIND 9 primário e secundário testando transferência incremental (`IXFR`) e atualização do serial SOA.",
    ],
  }),

  defineProject("rd-p05-contratempo-em-ipv6", {
    summary:
      "Implante IPv6 nativo no Contratempo a partir do bloco de documentação `2001:db8:40::/48`, combinando SLAAC, DHCPv6-PD conforme a RFC 9915 e um laboratório funcional de transição NAT64 com DNS64 para alcançar destinos somente IPv4.",
    extraTopicIds: ["rd-ipv6-enderecamento-e-tipos"],
    components: [
      "Topologia Containerlab com roteadores FRR em `matriz`, `olaria` e `farol` operando em pilha dupla",
      "Anúncios de roteador (RA) via FRR ou `radvd` e servidor ISC Kea DHCPv6",
      "Gateway NAT64 (como Tayga ou Jool) acoplado ao Unbound com módulo DNS64",
      "Estação somente IPv6 de teste e servidor somente IPv4 simulado em `192.0.2.20`",
    ],
    withoutHardware:
      "Funciona integralmente em Containerlab no Linux ou VM Linux usando exclusivamente o bloco de documentação `2001:db8::/32` (RFC 3849), sem depender de IPv6 do seu provedor residencial.",
    architecture: [
      "Plano em fronteiras de nibble: `2001:db8:40::/48` para Matriz (`:10::/64` sala, `:20::/64` visita, `:30::/64` gerencia, `:40::/64` midia, `:fe::/64` para enlaces `/127` e `:ff::/64` para loopbacks `/128`).",
      "VLANs finais distribuem endereços com SLAAC (RA com `RDNSS`) e um roteador de borda simulado delega um `/56` para uma filial via DHCPv6-PD (`IA_PD`, RFC 9915).",
      "Na rede de teste somente IPv6, o Unbound sintetiza registros `AAAA` no prefixo bem conhecido `64:ff9b::/96` e o gateway NAT64 traduz os pacotes até o servidor IPv4.",
    ],
    deliverables: [
      {
        id: "plano-ipv6-nibbles",
        text: "Tabela completa de endereçamento IPv6 das três unidades respeitando `/64` em todas as LANs, `/127` nos enlaces ponto a ponto e `/128` em loopbacks.",
      },
      {
        id: "slaac-e-ndp-verificados",
        text: "Captura de RS, RA, NS e NA comprovando autoconfiguração SLAAC, DAD sem colisão e resolução de vizinhos sem ARP.",
      },
      {
        id: "delegacao-dhcpv6-pd",
        text: "Configuração do ISC Kea DHCPv6 e prova de que o roteador cliente recebeu o prefixo delegado (`IA_PD`) e passou a anunciar um `/64` derivado na sua LAN.",
      },
      {
        id: "prova-nat64-dns64",
        text: "Teste a partir de um host sem endereço IPv4 alcançando o servidor HTTP somente IPv4 via `64:ff9b::/96`, com saída de `dig AAAA` e `curl -6`.",
      },
    ],
    proves:
      "Que você planeja e opera IPv6 de verdade — sem tratar IPv6 como IPv4 esticado — e sabe manter interoperabilidade com serviços IPv4 legados.",
    stretchGoals: [
      "Testar a diferença prática entre flags `A`, `M` e `O` nos Router Advertisements e documentar o comportamento em clientes Linux e Android.",
      "Habilitar endereços temporários de privacidade e endereços estáveis (RFC 7217) observando a diferença em `ip -6 addr`.",
    ],
  }),

  defineProject("rd-p06-anel-ospf-com-bfd", {
    summary:
      "Interligue `matriz`, `olaria` e `farol` em anel com OSPF multiárea (IPv4 e OSPFv3 para IPv6), gateway redundante com VRRP v3 e detecção de falha sub-segundo com BFD, medindo o tempo real de desvio sob perda induzida.",
    extraTopicIds: ["rd-rotas-estaticas-e-distancia", "rd-ospf-fundamentos-e-adjacencia"],
    components: [
      "Topologia Containerlab com o anel óptico simulado entre `matriz`, `olaria` e `farol`, mais par de roteadores de gateway na Matriz",
      "FRRouting com daemons `ospfd`, `ospf6d`, `bfdd` e `vrrpd` (ou `keepalived`)",
      "`ip prefix-list` e `route-map` para filtragem e redistribuição controlada com route tags",
      "`tc netem` e `ping` com intervalo curto para medir perda de pacotes durante o failover",
    ],
    withoutHardware:
      "Roda localmente no Containerlab com FRRouting e `tc netem` no Linux. Em sistemas que bloqueiam criação de interfaces macvlan para VRRP dentro de contêineres sem privilégio, execute o Containerlab com as capacidades padrão documentadas do projeto.",
    architecture: [
      "Área `0` (backbone) cobrindo `matriz` e `olaria`, e Área `42` no `farol`, com sumarização de prefixos no ABR e interfaces de usuários marcadas como `passive-interface`.",
      "Dois roteadores de saída na VLAN 10 compartilham o gateway virtual `10.40.10.1` via VRRP v3 (RFC 9568) com rastreamento de uplink para evitar buraco negro.",
      "Sessões BFD ligadas ao OSPF nos enlaces `/31` e `/127` reduzem a detecção de queda de dezenas de segundos para centenas de milissegundos.",
    ],
    deliverables: [
      {
        id: "adjacencias-ospf-e-ospfv3",
        text: "Configurações FRR e saídas de `show ip ospf neighbor`, `show ipv6 ospf6 neighbor` e `show ip ospf database` mostrando adjacências `Full` e sumarização no ABR.",
      },
      {
        id: "redistribuicao-com-filtro",
        text: "Regra de redistribuição de rotas estáticas controlada por `prefix-list`, `route-map` e tag, acompanhada de teste provando bloqueio de prefixo não autorizado.",
      },
      {
        id: "failover-vrrp",
        text: "Teste de derrubada do roteador VRRP mestre enquanto um fluxo contínuo sai da VLAN 10, medindo quantos pacotes se perdem até o backup assumir.",
      },
      {
        id: "comparativo-convergencia-bfd",
        text: "Tabela comparando tempo de convergência e pacotes perdidos ao derrubar o enlace `matriz`–`farol` (com `ip link set down` e perda via `tc netem`) sem BFD e com BFD ativo.",
      },
    ],
    proves:
      "Que você opera roteamento dinâmico dual-stack com filtros seguros e mede convergência real em vez de confiar em tempos teóricos.",
    stretchGoals: [
      "Ajustar custos OSPF para ativar ECMP simétrico em dois caminhos até o `farol` e verificar o balanceamento de fluxos no `ip route`.",
      "Montar uma variante do mesmo anel rodando IS-IS (`isisd` no FRR) e comparar a tabela de vizinhos e LSPs com o OSPF.",
    ],
  }),

  defineProject("rd-p07-borda-bgp-multihoming", {
    summary:
      "Construa a borda externa do `AS 64500` (Contratempo) conectada a dois provedores de trânsito (`provedora` `AS 64501` e `provedorb` `AS 64502`) e a um ponto de troca de tráfego simulado, com políticas de entrada/saída, MP-BGP IPv6 e validação RPKI.",
    extraTopicIds: ["rd-sistemas-autonomos-e-ebgp", "rd-ixp-peering-e-transito"],
    components: [
      "Topologia Containerlab com roteadores de borda em `matriz` e `farol` (`AS 64500`), `provedora` (`AS 64501`), `provedorb` (`AS 64502`), Route Server (`AS 64510`) e participante `universidade` (`AS 64520`)",
      "FRRouting com `bgpd`, `bfdd` e `ospfd` para alcançar loopbacks iBGP",
      "Servidor RTR local de teste (como StayRTR) carregando ROAs sintéticos para os blocos RFC 5737 e RFC 3849",
      "Prefix-lists, `as-path access-list`, `route-map` e comunidades BGP documentadas",
    ],
    withoutHardware:
      "Roda inteiramente no Containerlab usando apenas ASNs de documentação da RFC 5398 (`64500–64510`), ASN privado RFC 6996 (`64520`) e prefixos de documentação RFC 5737 e RFC 3849, sem tocar na internet real.",
    architecture: [
      "Sessão iBGP entre `matriz` e `farol` fechada por loopbacks com `next-hop-self` e anúncios ancorados por rotas blackhole para `192.0.2.0/24` e `2001:db8:40::/48`.",
      "Engenharia de tráfego: `LOCAL_PREF` maior para rotas aprendidas no IXP (`198.51.100.128/25`) e preferência de saída por `provedora`; `AS_PATH` prepending e comunidades controlando o retorno pelo `provedorb`.",
      "Políticas defensivas MANRS: filtro estrito de saída (impedindo que o Contratempo vire trânsito entre provedores), `max-prefix`, filtro de bogons e descarte de prefixos `Invalid` via RPKI/ROV.",
    ],
    deliverables: [
      {
        id: "sessoes-ebgp-ibgp-ipv6",
        text: "Saídas de `show bgp summary` (IPv4 e IPv6 unicast) com sessões `Established` nos dois provedores, no IXP e no iBGP interno.",
      },
      {
        id: "politicas-engenharia-trafego",
        text: "Prova de mudança de caminho de saída via `LOCAL_PREF` e de entrada via `AS_PATH` prepending e comunidade de Graceful Shutdown (RFC 8326) antes de manutenção simulada.",
      },
      {
        id: "teste-anti-leak",
        text: "Demonstração na tabela de anúncios (`show bgp neighbor ... advertised-routes`) de que prefixos recebidos de `provedora` nunca são reanunciados para `provedorb`.",
      },
      {
        id: "prova-rpki-invalid",
        text: "Injeção de um anúncio falso de sequestro de prefixo no laboratório com evidência de que o roteador do Contratempo o marca como `Invalid` e recusa instalá-lo na FIB.",
      },
    ],
    proves:
      "Que você opera uma borda BGP multihomed dual-stack com controle real de tráfego e defesas concretas contra route leaks e sequestro de prefixos.",
    stretchGoals: [
      "Adicionar um terceiro roteador interno e configurar um Route Reflector (RFC 4456) observando `ORIGINATOR_ID` e `CLUSTER_LIST`.",
      "Implementar comunidades de ação inspiradas no IX.br (como não anunciar a um participante específico no Route Server).",
    ],
  }),

  defineProject("rd-p08-wifi-do-auditorio-farol", {
    summary:
      "Elabore o projeto de rádio de alta densidade para o auditório Farol respeitando a regulamentação brasileira de 6 GHz e valide a autenticação corporativa WPA3-Enterprise (802.1X + RADIUS) com separação automática de VLANs.",
    extraTopicIds: ["rd-wifi-80211-e-geracoes"],
    components: [
      "Planta esquemática do auditório Farol com capacidade de plateia, palco e estúdio `piano`",
      "Planilha de cálculo de capacidade, canais (2,4, 5 e 6 GHz), orçamento de potência e SNR mínimo",
      "Laboratório Linux com FreeRADIUS e teste de autenticação 802.1X/EAP-TLS (`eapol_test`, `radtest` ou `hostapd` com `mac80211_hwsim`)",
      "Política de roaming (802.11k/v/r), taxas mínimas básicas e isolamento de visitantes",
    ],
    withoutHardware:
      "A etapa de projeto de RF é feita com planta e planilha aberta, e a validação de WPA3-Enterprise/RADIUS roda em contêineres Linux com FreeRADIUS e `eapol_test` (ou rádios virtuais `mac80211_hwsim` em VM Linux), sem comprar pontos de acesso.",
    architecture: [
      "Plano de canais em 20 MHz na faixa de 5 GHz (considerando canais DFS) e subfaixa de 6 GHz permitida no Brasil (5.925–6.425 MHz conforme Acórdão nº 203 e Ato nº 10.400/2026 da Anatel, vigência obrigatória a partir de 1º/03/2027), limitando potência de transmissão para evitar células sobrepostas e clientes pegajosos.",
      "Dois SSIDs enxutos no máximo: `Contratempo-Equipe` (WPA3-Enterprise com EAP-TLS, PMF obrigatório e atribuição dinâmica de VLAN via RADIUS) e `Contratempo-Visita` (isolamento entre clientes na VLAN 20).",
      "Taxas legadas lentas desabilitadas em 2,4 e 5 GHz para reduzir tempo de ar gasto com beacons e quadros de gerenciamento.",
    ],
    deliverables: [
      {
        id: "planta-e-plano-canais",
        text: "Desenho de posicionamento de pontos de acesso no Farol com tabela de canal, largura (20 MHz), potência em dBm e justificativa de mitigação de CCI e ACI.",
      },
      {
        id: "calculo-capacidade-plateia",
        text: "Planilha de dimensionamento por densidade de clientes simultâneos, taxa de dados esperada e impacto do número de SSIDs no tempo de ar.",
      },
      {
        id: "freeradius-e-eap-tls",
        text: "Configuração do FreeRADIUS com certificados de teste e evidência de `Access-Accept` devolvendo o atributo de VLAN `sala` para equipe e `Access-Reject` para credencial revogada.",
      },
      {
        id: "guia-roaming-e-validacao",
        text: "Checklist de validação pós-instalação (site survey ativo, RSSI alvo, SNR mínimo, taxas de retry e teste de roaming 802.11k/v/r entre células).",
      },
    ],
    proves:
      "Que você projeta Wi-Fi por capacidade e regras reais de espectro, e coloca autenticação corporativa 802.1X/RADIUS funcionando com evidência.",
    stretchGoals: [
      "Subir dois APs virtuais com `mac80211_hwsim` e `hostapd` em uma VM Linux e capturar quadros Beacon, Probe e troca 802.11 no Wireshark.",
      "Incluir no projeto o plano de transição para clientes legados sem suporte a WPA3 usando modo dedicado ou rede separada sem enfraquecer o SSID corporativo.",
    ],
  }),

  defineProject("rd-p09-perimetro-firewall-e-vpn", {
    summary:
      "Construa o perímetro defensivo completo do Contratempo: firewall stateful por zonas em `nftables`, controles de camada 2 contra ataques na rede local, túnel site-to-site IPsec/IKEv2 entre Matriz e Farol, acesso remoto WireGuard e gerência fora de banda protegida.",
    extraTopicIds: ["rd-nac-8021x-e-segmentacao"],
    components: [
      "Topologia Containerlab com firewall de perímetro `nftables`, roteadores `matriz` e `farol`, bastion SSH (`10.40.30.10`) e cliente remoto",
      "strongSwan para túnel IPsec/IKEv2 em modo route-based (VTI/XFRM)",
      "WireGuard (`wg0` em `10.40.250.1/24` e `2001:db8:40:fa::1/64`) para acesso técnico remoto (`10.40.250.10/32`)",
      "Conjunto de testes de ataque simulado em laboratório próprio para validar bloqueios de firewall e camada 2",
    ],
    withoutHardware:
      "Roda localmente no Containerlab com Linux `nftables`, strongSwan e WireGuard gratuitos. Todo teste de spoofing ou bypass acontece exclusivamente dentro da topologia isolada de estudo.",
    architecture: [
      "Zonas de firewall com política padrão de descarte (`default deny`), regras explícitas para `established,related` e matriz estrita impedindo acesso da VLAN 20 (`visita`) às VLANs `sala`, `midia` e `gerencia`.",
      "Túnel IPsec IKEv2 com strongSwan ligando Matriz e Farol com ajuste de MSS para evitar fragmentação, complementado por acesso administrativo via WireGuard chegando apenas ao bastion `10.40.30.10` em `vrf mgmt`.",
      "Plano de controle endurecido com filtros de taxa (CoPP) e procedimentos de defesa L2 (DHCP Snooping, DAI, Port Security e RA Guard) documentados e testados no laboratório.",
    ],
    deliverables: [
      {
        id: "politica-nftables-zonas",
        text: "Arquivo `nftables.conf` comentado com sets/maps por zona e bateria de testes provando que tráfego autorizado passa e tentativas laterais de `visita` para `gerencia` são bloqueadas e registradas.",
      },
      {
        id: "tunel-ipsec-ikev2",
        text: "Configuração do strongSwan com evidência de `swanctl --list-sas` ativo, tráfego ESP cifrado visto no `tcpdump` e teste de pacote grande sem perda por MTU.",
      },
      {
        id: "acesso-wireguard-oob",
        text: "Configuração WireGuard (`wg0`) sem chaves privadas no Git, provando acesso ao bastion `10.40.30.10` em `vrf mgmt` e bloqueio de SSH direto pela rede de usuários.",
      },
      {
        id: "matriz-defesa-l2-e-copp",
        text: "Relatório de defesa de camada 2 (DHCP Snooping, DAI, RA Guard) e proteção do plano de controle (CoPP, uRPF e AAA) com os testes de falha correspondentes.",
      },
    ],
    proves:
      "Que você desenha segmentação e VPNs provando cada barreira tanto pelo caminho que precisa funcionar quanto pela tentativa que precisa ser barrada.",
    stretchGoals: [
      "Integrar o túnel VTI IPsec com roteamento dinâmico OSPF para failover automático entre dois enlaces externos simulados.",
      "Implementar teste de vazamento de DNS no cliente WireGuard comparando split tunnel e full tunnel.",
    ],
    safety:
      "Execute testes de varredura, spoofing ARP/RA ou força bruta apenas dentro da topologia isolada no Containerlab; nunca direcione esses testes para redes reais ou de terceiros.",
  }),

  defineProject("rd-p10-fabrica-spine-leaf-evpn", {
    summary:
      "Construa a sala técnica spine-leaf da Matriz com dois spines e três leafs no FRRouting: underlay camada 3 via eBGP com ECMP, encapsulamento VXLAN com MTU calibrado, plano de controle BGP EVPN e duas VRFs isoladas com vazamento controlado para DNS/NTP.",
    extraTopicIds: ["rd-redes-em-nuvem-e-hibridas"],
    components: [
      "Topologia Containerlab com `spine1`/`spine2` (`AS 65100`), `leaf1` (`AS 65101`), `leaf2` (`AS 65102`), `leaf3` (`AS 65103`) e quatro servidores virtuais",
      "FRRouting com MP-BGP família `l2vpn evpn`, VRFs Linux (`vrf-producao`, `vrf-visita`, `vrf-gerencia`) e interfaces VXLAN",
      "`bridge`, `ip -d link` e `vtysh` para inspecionar VTEPs, tabelas MAC/IP e rotas Tipo 2, 3 e 5",
      "Simulação opcional de ligação híbrida a uma VPC (`10.44.0.0/16`, `AS 64512`) sem colisão de endereços",
    ],
    withoutHardware:
      "Roda inteiramente em Linux nativo ou VM Linux com 8 a 16 GB de memória usando Containerlab e FRRouting, replicando um fabric EVPN real sem switches de data center.",
    architecture: [
      "Underlay puramente camada 3 usando eBGP entre spines e leafs (ASNs privados da RFC 6996) com ECMP e MTU de underlay acima de 1550 B (IPv4) / 1570 B (IPv6) — padronizado em 1600 B ou 9000 B no laboratório.",
      "Overlay VXLAN (UDP/4789) com L2VNIs `10010` (`sala`), `10020` (`visita`) e `10040` (`midia`) e IRB simétrico sobre L3VNIs `50001` (`vrf-producao`) e `50002` (`vrf-visita`).",
      "Vazamento controlado de rota expõe apenas o serviço compartilhado `10.40.10.53/32` sem quebrar o isolamento entre `vrf-producao` e `vrf-visita`.",
    ],
    deliverables: [
      {
        id: "underlay-ebgp-ecmp",
        text: "Saídas de `show bgp summary` e `show ip route` provando que cada leaf alcança todos os VTEPs (`10.40.255.11` a `.13`) por dois caminhos iguais via `spine1` e `spine2`.",
      },
      {
        id: "rotas-evpn-tipo-2-3-5",
        text: "Capturas de `show bgp l2vpn evpn` e `show evpn mac vni all` explicando o papel de uma rota Tipo 2, uma Tipo 3 e uma Tipo 5 geradas na sua malha.",
      },
      {
        id: "isolamento-vrfs-e-leaking",
        text: "Testes demonstrando comunicação entre servidores na mesma VRF em leafs diferentes, bloqueio entre `vrf-producao` e `vrf-visita` e alcance exclusivo ao serviço `10.40.10.53/32`.",
      },
      {
        id: "validacao-vxlan-e-falha-spine",
        text: "Captura de pacote encapsulado VXLAN (UDP/4789) comprovando MTU sem fragmentação e teste derrubando `spine1` sem perda de alcance leste-oeste.",
      },
    ],
    proves:
      "Que você domina a arquitetura moderna de data center camada 3 com VXLAN e BGP EVPN, sabendo inspecionar tanto o plano de controle quanto o encapsulamento no fio.",
    stretchGoals: [
      "Habilitar BGP unnumbered (RFC 8950) nos enlaces spine-leaf eliminando endereços IPv4 ponto a ponto no underlay.",
      "Conectar `leaf3` a um roteador simulando VPC em nuvem (`10.44.0.0/16`) via dois túneis BGP em `169.254.10.0/30` e `169.254.10.4/30`.",
    ],
  }),

  defineProject("rd-p11-recital-sob-congestionamento", {
    summary:
      "Simule a transmissão de um recital do Farol sob enlace congestionado: proteja o fluxo de áudio/vídeo com marcação DSCP e filas `tc qdisc`, exporte telemetria via `gNMIc`/Prometheus/Grafana e fluxos IPFIX/sFlow, e entregue um laudo de SLA com método de diagnóstico.",
    components: [
      "Topologia Containerlab com enlace gargalo configurado via `tc` entre `farol` e `matriz`",
      "`iperf3` gerando simultaneamente tráfego concorrente TCP em massa e fluxo UDP constante simulando áudio do recital",
      "Política de QoS com DSCP (`EF` para mídia, `BE` para downloads) e filas `tc qdisc` (HTB + FQ-CoDel)",
      "Coletor em `10.40.30.20` rodando `gNMIc`, Prometheus, Grafana e coletor de fluxos IPFIX/sFlow",
    ],
    withoutHardware:
      "Todo o laboratório de QoS, geração de carga e observabilidade roda em contêineres Linux gratuitos dentro do Containerlab, sem probes comerciais nem roteadores físicos.",
    architecture: [
      "Um enlace simulado de capacidade limitada recebe transferência pesada de arquivos competindo com um fluxo UDP constante marcado com DSCP `EF` (46).",
      "As filas `tc` aplicam shaping na saída e priorizam o tráfego marcado enquanto FQ-CoDel combate bufferbloat nas demais filas.",
      "O coletor `10.40.30.20` agrega contadores de interface e descartes no Prometheus/Grafana e identifica top talkers via IPFIX/sFlow.",
    ],
    deliverables: [
      {
        id: "comparativo-qos-iperf3",
        text: "Tabela de `iperf3` (jitter, perda UDP e latência `ping` sob carga) antes e depois da ativação de DSCP + HTB + FQ-CoDel provando proteção do fluxo de áudio.",
      },
      {
        id: "painel-telemetria-e-fluxos",
        text: "Arquivos de configuração do coletor (`gNMIc`/SNMP, Prometheus e painel Grafana) mais captura identificando o maior consumidor de banda nos registros IPFIX/sFlow.",
      },
      {
        id: "laudo-sla-enlace",
        text: "Relatório técnico de auditoria de SLA comparando capacidade contratada, throughput TCP, goodput, latência, jitter e perda com recomendações objetivas.",
      },
      {
        id: "caderno-diagnostico-sistematico",
        text: "Aplicação documentada do método de diagnóstico por camadas em duas panes ocultas (como fila mal classificada e perda assimétrica), da hipótese inicial à prova final.",
      },
    ],
    proves:
      "Que você não apenas coloca pacotes para trafegar, mas garante previsibilidade sob congestionamento, mede desempenho com rigor e observa a malha continuamente.",
    stretchGoals: [
      "Configurar um alerta no Prometheus que dispara quando a taxa de descarte de fila prioritária ou erros de interface ultrapassa um limiar definido.",
      "Comparar o efeito de policing (descarte seco na entrada) versus shaping (enfileiramento suavizado na saída) em fluxos TCP medidos no `iperf3`.",
    ],
  }),

  defineProject("rd-p12-rede-como-codigo-contratempo", {
    summary:
      "Projeto de conclusão para portfólio de contratação: modele o Contratempo no NetBox como fonte da verdade, gere configurações FRR com Python e Jinja2, aplique de forma idempotente com Ansible ou Nornir, valide automaticamente com Batfish e Containerlab no CI e escreva HLD, LLD e MOP com rollback testado.",
    extraTopicIds: ["rd-python-para-redes", "rd-modelos-yang-netconf-e-restconf"],
    components: [
      "Instância local gratuita do NetBox (`10.40.30.30` ou Docker Compose local) populada com sites, VLANs, prefixos, VRFs e ASNs do Contratempo",
      "Scripts Python (`ipaddress`, Jinja2) e automação com Ansible Network ou Nornir consumindo a API do NetBox",
      "Pipeline de validação com Batfish (`pybatfish`) e subida da topologia Containerlab para testes automatizados",
      "Documentação técnica completa: HLD, LLD, matriz de tráfego, BOM sem preços e plano de mudança (MOP)",
    ],
    withoutHardware:
      "Roda localmente em Linux ou VM Linux (recomendado 12 a 16 GB de memória se subir NetBox, Batfish e Containerlab ao mesmo tempo; com 8 GB, execute a geração no NetBox, exporte o inventário e rode Batfish/Containerlab em etapas separadas).",
    architecture: [
      "Nenhuma configuração de roteador é editada à mão: prefixos, VLANs, interfaces e sessões BGP saem da API do NetBox, passam por validação em Python (`ipaddress`) e renderizam templates Jinja2 versionados no Git.",
      "A cada Pull Request, o pipeline executa checagens estáticas no Batfish (ausência de loops, integridade de ACLs e sessões BGP) e testes dinâmicos no Containerlab antes de aprovar a janela.",
      "A mudança aprovada é aplicada por Ansible ou Nornir de modo idempotente, seguindo um MOP com pré-checagens, pós-checagens e procedimento de volta testado.",
    ],
    deliverables: [
      {
        id: "modelo-netbox-e-gerador",
        text: "Carga reproduzível do NetBox (ou exportação JSON/YAML da API) e gerador Python + Jinja2 que cria todas as configurações dos roteadores do Contratempo sem sobreposição de IP.",
      },
      {
        id: "automacao-idempotente",
        text: "Playbook Ansible ou script Nornir com registro de duas execuções seguidas mostrando convergência limpa na primeira e zero alterações desnecessárias na segunda.",
      },
      {
        id: "pipeline-batfish-e-clab",
        text: "Workflow de CI com pelo menos quatro asserções Batfish (como bloqueio de `visita` para `gerencia` e alcance de `partituras.contratempo.example`), provando que uma mudança quebrada falha o portão.",
      },
      {
        id: "hld-lld-e-mop-com-rollback",
        text: "Pacote de documentação HLD, LLD, matriz de tráfego, lista de materiais sem preços e MOP completo com registro real de execução de rollback durante uma janela simulada.",
      },
    ],
    proves:
      "Que você opera Engenharia de redes no padrão moderno de produção: estado modelado em fonte da verdade, automação idempotente, validação pré-mudança e documentação pronta para defesa em entrevista.",
    stretchGoals: [
      "Adicionar um detector de drift que compara a configuração ativa dos roteadores com o estado renderizado do NetBox e abre um relatório das divergências.",
      "Simular um incidente completo pós-mudança escrevendo um post-mortem sem caça a culpados com linha do tempo e ações corretivas implementadas no pipeline.",
    ],
  }),
];
