import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_05: Topic[] = [
  defineTopic("rd-ipv6-enderecamento-e-tipos", {
    summary:
      "Ler, abreviar e classificar endereços IPv6 de 128 bits segundo a RFC 5952 e entender o cabeçalho fixo de 40 bytes da RFC 8200, distinguindo GUA, link-local, ULA e multicast.",
    why: "No Contratempo, uma interface na VLAN 10 `sala` carrega ao mesmo tempo um `fe80::` para falar com o roteador local, um global `2001:db8:40:10::` para alcançar a internet e endereços multicast para descoberta de vizinhos. Quem traz o modelo mental de um endereço único do IPv4 se perde no `ip -6 addr` e bloqueia tráfego vital por engano. Dominar a forma canônica e os escopos evita filtros quebrados e erros de diagnóstico.",
    subtopics: [
      {
        id: "rd-ipv6-enderecamento-e-tipos--cabecalho-fixo-e-extensoes",
        text: "Cabeçalho IPv6 fixo de 40 bytes (RFC 8200): fim do checksum L3 e da fragmentação nos roteadores, campo `Next Header` encadeando extensões e `Hop Limit` no lugar do TTL",
      },
      {
        id: "rd-ipv6-enderecamento-e-tipos--notacao-hex-e-compressao-canonica",
        text: "Oito hextetos hexadecimais e compressão canônica da RFC 5952: minúsculas, zeros à esquerda omitidos, `::` único para a maior sequência com dois ou mais blocos zerados e desempate à esquerda",
      },
      {
        id: "rd-ipv6-enderecamento-e-tipos--gua-e-anatomia-do-endereco",
        text: "Global Unicast Address (GUA) em `2000::/3`: prefixo global alocado pelo Registro.br ou provedor, identificador de sub-rede de 16 bits e Interface Identifier (IID) de 64 bits no Contratempo",
      },
      {
        id: "rd-ipv6-enderecamento-e-tipos--link-local-e-escopo-de-interface",
        text: "Link-local em `fe80::/10` (na prática `fe80::/64`): obrigatório em toda interface ativa, restrito ao enlace físico, nunca roteado e exigindo zona (`fe80::1%eth0`) em `ping` e rotas",
      },
      {
        id: "rd-ipv6-enderecamento-e-tipos--ula-e-diferenca-para-rfc1918",
        text: "Unique Local Address (ULA) em `fc00::/7` (`fd00::/8` com Global ID aleatório de 40 bits, RFC 4193): uso em serviços internos isolados e por que a seleção padrão prefere IPv4 sobre ULA",
      },
      {
        id: "rd-ipv6-enderecamento-e-tipos--enderecos-especiais-e-documentacao",
        text: "Reservados essenciais: não especificado `::/128`, loopback `::1/128`, documentação `2001:db8::/32` (RFC 3849) e mapeamento IPv4 `::ffff:0:0/96` em sockets dual-stack",
      },
      {
        id: "rd-ipv6-enderecamento-e-tipos--multicast-e-fim-do-broadcast",
        text: "Multicast `ff00::/8` substituindo o broadcast: flags e escopo (`ff02::1` todos os nós, `ff02::2` roteadores, `ff02::5` OSPFv3) e mapeamento direto para MAC Ethernet `33:33:xx:xx:xx:xx`",
      },
      {
        id: "rd-ipv6-enderecamento-e-tipos--solicited-node-multicast",
        text: "Solicited-Node multicast `ff02::1:ff00:0/104`: combina prefixo fixo com os 24 bits finais do unicast, deixando a placa de rede filtrar resoluções em hardware sem acordar a VLAN toda",
      },
    ],
    tools: [
      "`ip -6 addr` e `ip -6 maddr` no Linux (`iproute2`)",
      "`ping -6` com especificador de zona (`%eth0`)",
      "Wireshark com filtros `ipv6.addr`, `ipv6.nxt` e `eth.dst[0:2] == 33:33`",
      "Python (`ipaddress.IPv6Address`) para conferir compressão canônica",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 8200 — Internet Protocol, Version 6 (IPv6) Specification",
        url: "https://www.rfc-editor.org/info/rfc8200",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 5952 — A Recommendation for IPv6 Address Text Representation",
        url: "https://www.rfc-editor.org/info/rfc5952",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Portal IPv6.br (NIC.br) — Endereçamento e fundamentos",
        url: "https://ipv6.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "RFC 3849 — IPv6 Address Prefix Reserved for Documentation",
        url: "https://www.rfc-editor.org/info/rfc3849",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça exercícios de compressão, expansão e derivação de Solicited-Node multicast e cobre a regra de cada passo. Confira todas as respostas com `ipaddress` em Python, pois modelos costumam errar o desempate da RFC 5952 entre sequências iguais de zeros.",
      prompt:
        "Monte 8 exercícios de endereçamento IPv6 para o laboratório do conservatório Contratempo:\n- 3 endereços expandidos com empates de zeros para comprimir segundo a RFC 5952;\n- 3 endereços comprimidos para expandir e classificar (GUA, link-local, ULA, multicast ou documentação);\n- 2 unicasts na faixa `[informe um prefixo em 2001:db8:40::/48]` para calcular o Solicited-Node (`ff02::1:ff00:0/104`) e o MAC Ethernet `33:33:...`.\n\nNão entregue o gabarito antes da minha tentativa. Quando eu colar minhas respostas, corrija item por item citando a regra exata da RFC 5952 ou o bit de escopo, e forneça um comando Python com `ipaddress` para eu validar cada item.",
    },
    challenge:
      "Conecte dois namespaces Linux por `veth` simulando um host da VLAN 10 `sala` (`2001:db8:40:10::11/64`) e `matriz` (`2001:db8:40:10::1/64`). Liste unicasts e multicasts com `ip -6 addr` e `ip -6 maddr`, confirme o Solicited-Node e o MAC `33:33:...` à mão, teste `ping -6` via GUA e via `fe80::` (sem e com `%interface`) e capture um pacote no `tcpdump` conferindo os 40 bytes de cabeçalho e `Next Header = 58`. Entregue a tabela de endereços e a anotação do pacote.",
    mastery: [
      "Comprime e expande endereços IPv6 seguindo a RFC 5952 sem calculadora.",
      "Classifica GUA, link-local, ULA, loopback, documentação e multicast pelos primeiros bits.",
      "Deriva o Solicited-Node multicast e o MAC `33:33:...` de qualquer unicast.",
      "Emprega o identificador de zona `%interface` corretamente em testes link-local.",
    ],
    selfCheck: [
      {
        question:
          "Por que `2001:db8:0:0:1:0:0:1` vira `2001:db8::1:0:0:1` e não `2001:db8:0:0:1::1`?",
        answer:
          "O `::` só pode aparecer uma vez para manter a expansão sem ambiguidade. Havendo duas sequências de zeros do mesmo tamanho, a RFC 5952 obriga a comprimir a primeira à esquerda, garantindo formato único para logs, buscas e filtros.",
      },
      {
        question: "Por que `ping fe80::1` falha no Linux mesmo com o roteador ativo na mesma VLAN?",
        answer:
          "Endereços `fe80::/10` valem apenas dentro de cada enlace e podem se repetir em interfaces distintas da mesma máquina. Sem o sufixo de zona (`fe80::1%eth0`), o kernel não sabe por qual placa disparar o quadro e recusa o envio.",
      },
      {
        question: "Como muda a fragmentação no IPv6 em relação ao IPv4?",
        answer:
          "Roteadores IPv6 nunca fragmentam pacotes em trânsito. Se o pacote ultrapassar a MTU do próximo enlace, o roteador descarta e devolve ICMPv6 Packet Too Big para que apenas o host de origem ajuste o tamanho ou use o cabeçalho de extensão Fragment.",
      },
    ],
  }),

  defineTopic("rd-icmpv6-ndp-e-slaac", {
    summary:
      "Operar ICMPv6 sem quebrar conectividade (RFC 4890), acompanhar as mensagens do Neighbor Discovery Protocol (RFC 4861) e configurar SLAAC (RFC 4862) com RDNSS e privacidade.",
    why: "Bloquear ICMP por reflexo herdado do IPv4 derruba uma rede IPv6 inteira em segundos: sem ICMPv6 não há resolução de MAC, detecção de endereço duplicado, descoberta de roteador nem ajuste de MTU de caminho. Na VLAN 10 `sala` do Contratempo, ler cada pacote RS, RA, NS e NA permite diagnosticar rapidamente por que um host recebeu link-local mas ficou sem rota padrão ou sem DNS.",
    subtopics: [
      {
        id: "rd-icmpv6-ndp-e-slaac--icmpv6-essencial-rfc4890",
        text: "ICMPv6 estrutural e diretrizes da RFC 4890: tipos indispensáveis em trânsito e na borda (Packet Too Big tipo 2, Destination Unreachable, Time Exceeded e NDP tipos 133–137) e falhas silenciosas de PMTUD ao filtrar PTB",
      },
      {
        id: "rd-icmpv6-ndp-e-slaac--mensagens-ndp-rs-ra-ns-na",
        text: "Neighbor Discovery Protocol (RFC 4861): ciclo entre Router Solicitation (`ff02::2`), Router Advertisement (`ff02::1`), Neighbor Solicitation ao Solicited-Node e Neighbor Advertisement, todos exigindo `Hop Limit = 255`",
      },
      {
        id: "rd-icmpv6-ndp-e-slaac--dad-deteccao-de-duplicidade",
        text: "Duplicate Address Detection (DAD): estado `tentative` antes de ativar qualquer unicast, envio de NS com origem `::` para o Solicited-Node pretendido e aborto em `dadfailed` se outro nó responder NA",
      },
      {
        id: "rd-icmpv6-ndp-e-slaac--slaac-e-flags-a-m-o",
        text: "Autoconfiguração SLAAC (RFC 4862): prefixo `/64`, tempos `preferred` e `valid`, e flags do Router Advertisement — `A` (Autonomous), `L` (On-Link), `M` (Managed/DHCPv6 stateful) e `O` (Other/stateless)",
      },
      {
        id: "rd-icmpv6-ndp-e-slaac--rdnss-e-dnssl-no-ra",
        text: "Entrega de servidores DNS e domínio de busca direto no RA via opções RDNSS e DNSSL (RFC 8106), permitindo operar a VLAN `visita` do Contratempo apenas com SLAAC sem servidor DHCPv6",
      },
      {
        id: "rd-icmpv6-ndp-e-slaac--privacidade-e-iid-estavel",
        text: "Geração do IID de 64 bits: por que EUI-64 expõe o endereço MAC entre redes e como sistemas atuais combinam IID estável opaco por rede (RFC 7217) com endereços temporários rotativos de saída (RFC 8981)",
      },
      {
        id: "rd-icmpv6-ndp-e-slaac--tabela-de-vizinhos-e-nud",
        text: "Neighbor Unreachability Detection (NUD) e tabela `ip -6 neigh` no Linux: transições `INCOMPLETE`, `REACHABLE`, `STALE`, `DELAY` e `PROBE`, distinguindo envelhecimento normal de falha física",
      },
      {
        id: "rd-icmpv6-ndp-e-slaac--anuncio-de-ra-com-radvd-e-frr",
        text: "Publicação de Router Advertisements no Linux com `radvd` ou `zebra` do FRRouting (`ipv6 nd prefix`, `ipv6 nd rdnss`) e conferência das flags recebidas no host com `rdisc6`",
      },
    ],
    tools: [
      "`ip -6 neigh` e `ip -6 route` no Linux",
      "`radvd` ou FRR `zebra` para anunciar Router Advertisements",
      "`rdisc6` (`ndisc6`) para inspecionar flags A/M/O e RDNSS",
      "`tcpdump -ni eth0 icmp6` e Wireshark (`icmpv6.type >= 133 && icmpv6.type <= 137`)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4861 — Neighbor Discovery for IP version 6 (IPv6)",
        url: "https://www.rfc-editor.org/info/rfc4861",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 4862 — IPv6 Stateless Address Autoconfiguration (SLAAC)",
        url: "https://www.rfc-editor.org/info/rfc4862",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 4890 — Recommendations for Filtering ICMPv6 Messages in Firewalls",
        url: "https://www.rfc-editor.org/info/rfc4890",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Portal IPv6.br (NIC.br) — NDP e autoconfiguração SLAAC",
        url: "https://ipv6.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para ler saídas de `rdisc6` e resumos de `tcpdump icmp6` (sem endereços reais de produção) relacionando cada flag do RA à reação de Linux, Windows e Android. Valide a hipótese mudando a flag no laboratório.",
      prompt:
        "Depure a autoconfiguração IPv6 na VLAN 10 `sala` (`2001:db8:40:10::/64`) do laboratório Contratempo. Abaixo estão os dados sem informações pessoais ou reais:\n- Saída de `rdisc6` ou configuração do RA: [cole aqui]\n- `ip -6 addr` e `ip -6 route` no cliente: [cole aqui]\n- Sintoma: [ex.: cliente monta GUA mas não recebe DNS ou fica sem rota padrão]\n\nExplique, campo a campo (flags A, M, O, Router Lifetime, Preferred/Valid Lifetime e RDNSS), a causa do sintoma. Verifique se o prefixo foge de `/64` ou se há filtro de `Hop Limit`, e indique o comando `tcpdump` exato para confirmar o conserto.",
    },
    challenge:
      "Monte dois namespaces (`matriz` anunciando `2001:db8:40:10::/64` com `radvd` ou FRR e `sala` com `accept_ra=1`). Capture no `tcpdump` toda a subida: DAD do link-local (`::` -> Solicited-Node), RS (`ff02::2`), RA (`ff02::1`) com RDNSS `2001:db8:40:10::1`, DAD do GUA e NS/NA durante `ping -6`. Depois configure o mesmo endereço estático num terceiro nó, registre `dadfailed` no `ip -6 addr` e entregue a linha do tempo explicando o `Hop Limit = 255`.",
    mastery: [
      "Explica por que filtrar ICMPv6 (PTB tipo 2 e NDP 133–136) interrompe a rede.",
      "Lê um Router Advertisement e prevê o comportamento do cliente pelas flags A, M, O e RDNSS.",
      "Diagnostica falhas de DAD, tabela `ip -6 neigh` e ausência de gateway via captura NDP.",
      "Diferencia EUI-64, IID estável opaco (RFC 7217) e endereços temporários (RFC 8981).",
    ],
    selfCheck: [
      {
        question: "Por que mensagens NDP exigem `Hop Limit = 255` na chegada?",
        answer:
          "Todo roteador decrementa o `Hop Limit` ao encaminhar um pacote. Como 255 é o valor máximo de 8 bits, exigir `Hop Limit = 255` prova que o pacote não cruzou nenhum roteador, restringindo RS, RA, NS e NA ao mesmo enlace físico.",
      },
      {
        question: "O que ocorre se o roteador anunciar um `/80` no RA com a flag `A=1`?",
        answer:
          "O cliente ignora o prefixo para SLAAC porque o padrão exige soma exata de 128 bits entre prefixo e IID de 64 bits. A interface fica só com `fe80::` e pode instalar rota padrão sem ter GUA para trafegar.",
      },
      {
        question: "Qual a diferença entre `STALE` e `INCOMPLETE` em `ip -6 neigh`?",
        answer:
          "`STALE` é normal: o MAC segue válido no cache e o kernel só dispara `PROBE` se enviar novo tráfego ao vizinho. Já `INCOMPLETE` mostra que os NS ficaram sem resposta NA, indicando queda física, VLAN errada ou bloqueio de ICMPv6.",
      },
    ],
  }),

  defineTopic("rd-dhcpv6-e-delegacao-de-prefixos", {
    summary:
      "Combinar SLAAC, DHCPv6 stateless e stateful segundo a RFC 9915 (Internet Standard que substituiu a RFC 8415), respeitando o papel do RA e operando DHCPv6-PD com ISC Kea.",
    why: "Tentar copiar o modelo do DHCPv4 para o IPv6 cria redes onde celulares Android ficam sem IPv6, estações pegam endereço mas não recebem gateway padrão e roteadores de filial não obtêm bloco próprio. No Contratempo e em provedores, dominar a divisão entre Router Advertisement, DHCPv6 (`IA_NA`) e delegação de prefixos (`IA_PD`) garante distribuição previsível para hosts e roteadores.",
    subtopics: [
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--rfc9915-e-evolucao-da-rfc8415",
        text: "Norma vigente do DHCPv6: RFC 9915 (Internet Standard de janeiro de 2026 que tornou obsoleta a RFC 8415), consolidando erratas e removendo endereços temporários `IA_TA` e unicast de servidor",
      },
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--stateless-vs-stateful",
        text: "Stateless (`A=1, O=1, M=0` via `Information-Request`/`Reply` só para opções como DNS/NTP) versus stateful (`M=1`, troca `Solicit`, `Advertise`, `Request` e `Reply` em UDP 546/547 entregando `IA_NA`)",
      },
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--gateway-sempre-via-ra",
        text: "Por que o gateway padrão nunca vem no DHCPv6: ausência de opção de rota padrão no protocolo e dependência permanente do Router Advertisement (`fe80::` do roteador) para instalar a rota de saída",
      },
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--compatibilidade-android-e-redes-mistas",
        text: "Incompatibilidade deliberada do Android com DHCPv6 stateful: por que redes com celulares (como a VLAN `visita` do Contratempo) precisam manter SLAAC (`A=1`) com RDNSS ativo",
      },
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--duid-e-iaid-identificacao",
        text: "Identificação do cliente por DUID (LLT, EN, LL ou UUID) e IAID em vez do MAC cru, e o impacto disso em reservas estáticas quando um sistema operacional é reinstalado",
      },
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--delegacao-de-prefixos-pd",
        text: "DHCPv6 Prefix Delegation (`IA_PD`): delegação de `/56` ou `/60` do provedor ou `matriz` para um roteador de borda, instalação da rota de retorno do bloco delegado e fatiamento em `/64` internos",
      },
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--relay-dhcpv6-entre-vlans",
        text: "Agente relay DHCPv6: recebe pedidos de clientes no multicast link-local `ff02::1:2`, encapsula em `Relay-Forward` (unicast ou multicast de site `ff05::1:3`) com `link-address` e `interface-id` até o servidor central e devolve o `Relay-Reply` unicast de volta à VLAN",
      },
      {
        id: "rd-dhcpv6-e-delegacao-de-prefixos--isc-kea-dhcp6-na-pratica",
        text: "Operação do `kea-dhcp6` (ISC Kea): blocos `subnet6`, `pools` de `IA_NA`, `pd-pools` com `delegated-len`, opções DNS, arquivo `kea-leases6.csv` e validação de sintaxe com `kea-dhcp6 -t`",
      },
    ],
    tools: [
      "ISC Kea (`kea-dhcp6`) em Linux ou Containerlab",
      "Cliente `dhclient -6` ou `systemd-networkd` para testar `IA_NA` e `IA_PD`",
      "`radvd` ou FRR `zebra` ajustando flags `M` e `O` no RA",
      "Wireshark com filtro `dhcpv6` (UDP 546/547)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 9915 — Dynamic Host Configuration Protocol for IPv6 (DHCPv6)",
        url: "https://www.rfc-editor.org/info/rfc9915",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8415 — Dynamic Host Configuration Protocol for IPv6 (obsoleta pela RFC 9915)",
        url: "https://www.rfc-editor.org/info/rfc8415",
        free: true,
        lang: "en",
        note: "Referência útil ao lidar com equipamentos e manuais publicados antes de 2026.",
      },
      {
        kind: "documentacao",
        title: "ISC Kea Administrator Reference Manual — DHCPv6 Server",
        url: "https://kea.readthedocs.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Portal IPv6.br (NIC.br) — Distribuição de endereços e DHCPv6-PD",
        url: "https://ipv6.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para cruzar o JSON do `kea-dhcp6.conf` com as flags configuradas no RA, cobrando verificação de alinhamento de `pd-pools` e compatibilidade de clientes. Sempre rode `kea-dhcp6 -t` antes de aplicar.",
      prompt:
        "Audite o desenho de entrega IPv6 abaixo para o Contratempo segundo a RFC 9915 e o ISC Kea:\n- VLAN ou enlace: [ex.: VLAN 10 `2001:db8:40:10::/64` ou delegação para filial]\n- Clientes presentes: [ex.: Linux, Windows, macOS, Android, roteador CPE]\n- Flags no RA: A=[0/1], M=[0/1], O=[0/1], RDNSS=[sim/nao]\n- Trecho do `kea-dhcp6.conf` (sem credenciais reais): [cole aqui]\n\nResponda:\n1. Quais clientes recebem endereço, rota padrão e DNS corretamente e quais falham;\n2. Para `pd-pools`, valide o `delegated-len` e explique como o servidor instala a rota de retorno do bloco delegado;\n3. Liste dois comandos (`kea-dhcp6 -t`, `tcpdump`, `ip -6 route`) para comprovar a entrega em laboratório.",
    },
    challenge:
      "Em três nós Linux (`matriz` com `kea-dhcp6`, `olaria` solicitando prefixo e um host interno atrás de `olaria`), delegue um `/56` via DHCPv6-PD (`IA_PD`) dentro de `2001:db8:41::/48` e faça `olaria` anunciar o primeiro `/64` por SLAAC ao host. Capture `Solicit`/`Advertise`/`Request`/`Reply` no Wireshark, verifique a rota de retorno do `/56` em `matriz` e teste `ping -6` de ponta a ponta. Entregue o JSON validado com `kea-dhcp6 -t`, o registro de concessão e `ip -6 route` dos dois roteadores.",
    mastery: [
      "Situa a RFC 9915 frente à RFC 8415 e escolhe entre SLAAC, DHCPv6 stateless, stateful e PD.",
      "Explica por que o RA permanece indispensável mesmo quando `M=1` está ativo.",
      "Evita deixar clientes Android sem IPv6 ao manter SLAAC + RDNSS em redes de acesso.",
      "Configura e valida delegação de prefixos (`IA_PD`) no ISC Kea conferindo a rota de volta.",
    ],
    selfCheck: [
      {
        question:
          "Numa VLAN com DHCPv6 stateful (`M=1`, `A=0`) e RA desligado, por que os hosts pegam `/128` mas não saem da rede?",
        answer:
          "O DHCPv6 entrega o endereço `IA_NA` e opções como DNS, mas não possui opção de roteador padrão. Sem um Router Advertisement ativo com `Router Lifetime > 0`, o host nunca instala `default via fe80::...` e todo destino externo falha.",
      },
      {
        question:
          "Por que delegar pelo menos `/56` via DHCPv6-PD a uma filial em vez de um único `/64`?",
        answer:
          "Cada VLAN precisa de um `/64` inteiro para suportar SLAAC e NDP. Com um único `/64`, o roteador da filial não consegue segmentar convidados, voz e estação de trabalho; um `/56` entrega 256 redes `/64` alinhadas em nibble.",
      },
      {
        question: "Qual o efeito prático de reservas DHCPv6 usarem DUID em vez do endereço MAC?",
        answer:
          "O DUID identifica o nó como um todo (e o IAID cada interface) conforme a RFC 9915. Se o sistema operacional for reinstalado sem preservar o DUID, a reserva fixa deixa de casar mesmo que a placa física e o MAC continuem idênticos.",
      },
    ],
  }),

  defineTopic("rd-plano-de-enderecamento-ipv6", {
    summary:
      "Estruturar planos hierárquicos IPv6 alinhados em nibbles, aplicando `/64` em toda LAN, `/127` em enlaces ponto a ponto (RFC 6164) e `/128` em loopbacks no cenário Contratempo.",
    why: "Economizar bits no IPv6 como se fosse um `/24` apertado cria sub-redes `/80` que quebram o SLAAC e prefixos desalinhados impossíveis de sumarizar em protocolos de roteamento dinâmico como OSPF e BGP (vistos nos Quadros 6 e 7). No Contratempo, organizar `2001:db8:40::/48` (`matriz`), `2001:db8:41::/48` (`olaria`) e `2001:db8:42::/48` (`farol`) desde o primeiro dia deixa unidade, função e VLAN legíveis direto no endereço durante qualquer incidente.",
    subtopics: [
      {
        id: "rd-plano-de-enderecamento-ipv6--alinhamento-em-nibbles",
        text: "Fronteiras de nibble (4 bits = 1 dígito hex): por que `/48`, `/52`, `/56`, `/60` e `/64` preservam delegação reversa `ip6.arpa`, leitura imediata e sumarização exata sem aritmética binária",
      },
      {
        id: "rd-plano-de-enderecamento-ipv6--regra-do-barra-64-em-lan",
        text: "Regra do `/64` em toda rede local: um `/48` contém 65.536 redes `/64`, dispensando sub-redes mais longas que quebram SLAAC, endereços de privacidade e hardware de encaminhamento",
      },
      {
        id: "rd-plano-de-enderecamento-ipv6--enlaces-p2p-barra-127-rfc6164",
        text: "Enlaces ponto a ponto em `/127` (RFC 6164) cortados de um `/64` reservado para infraestrutura (ex.: `2001:db8:40:fe::0/127` entre `matriz` e `olaria`): evita esgotamento de cache NDP e loops ping-pong",
      },
      {
        id: "rd-plano-de-enderecamento-ipv6--loopbacks-barra-128",
        text: "Loopbacks `/128` para IDs de roteador, sessões de roteamento interno como iBGP (Quadro 7) e gerência dentro de um `/64` dedicado por unidade (`2001:db8:40:ff::1/128` em `matriz`), simplificando filtros de plano de controle (Quadro 9)",
      },
      {
        id: "rd-plano-de-enderecamento-ipv6--esparso-vs-denso-e-crescimento",
        text: "Alocação esparsa (divisão equilibrada mantendo vizinhos livres) versus sequencial densa para acomodar novas unidades e VLANs do Contratempo sem renumerar redes em produção",
      },
      {
        id: "rd-plano-de-enderecamento-ipv6--mapeamento-vlan-para-hexteto",
        text: "Mapeamento visual entre VLAN e quarto hexteto (`:10::/64` para `sala`, `:20::/64` para `visita`, `:30::/64` para `gerencia`, `:40::/64` para `midia`) e o cuidado com a convenção decimal vs hexadecimal",
      },
      {
        id: "rd-plano-de-enderecamento-ipv6--alocacao-rir-provedor-e-empresa",
        text: "Hierarquia adotada no Brasil (Registro.br / BCP NIC.br): `/32` ou `/29` para provedores, `/48` por unidade corporativa ou PI e `/56` mínimo recomendado a clientes finais",
      },
      {
        id: "rd-plano-de-enderecamento-ipv6--documentacao-e-sumarizacao-contratempo",
        text: "Sumarização por unidade no anel Contratempo (`matriz`, `olaria`, `farol`), anunciando um único `/48` por site no núcleo e agrupando faixas de segurança no firewall",
      },
    ],
    tools: [
      "`sipcalc` ou `ipv6calc` para conferir fronteiras e `ip6.arpa`",
      "Python `ipaddress.IPv6Network` para validar sub-redes e checar `overlaps()`",
      "Tabela CSV versionada em Git ou IPAM dedicado como NetBox (visto no Quadro 12)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 6164 — Using 127-Bit IPv6 Prefixes on Inter-Router Links",
        url: "https://www.rfc-editor.org/info/rfc6164",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 5375 — IPv6 Unicast Address Assignment Considerations",
        url: "https://www.rfc-editor.org/info/rfc5375",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Portal IPv6.br (NIC.br) — Planejamento de endereçamento IPv6",
        url: "https://ipv6.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas Práticas Operacionais para Redes e IPv6",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA como revisora de tabela IPAM: forneça o bloco raiz e as sub-redes propostas e peça que procure quebras de nibble, sobreposições e falhas de sumarização. Comprove sempre executando um script Python com `overlaps()`.",
      prompt:
        "Revise o plano de endereçamento IPv6 abaixo para uma rede multiunidade inspirada no Contratempo.\n\nBloco raiz: `[ex.: 2001:db8:4000::/44]`\nTabela proposta (unidade, função, prefixo):\n[cole a tabela]\n\nAvalie em quatro pontos:\n1. Existe algum prefixo fora de fronteira de nibble (exceto `/127` p2p e `/128` loopback)?\n2. Há sobreposição ou mistura de infraestrutura com VLANs de acesso que atrapalhe filtros agregados?\n3. Qual único prefixo sumarizado cada unidade deve anunciar no roteamento interno?\n4. Escreva um script Python curto com `ipaddress.IPv6Network` que valide ausência de sobreposição e pertinência ao bloco pai.",
    },
    challenge:
      "Partindo de `2001:db8:4000::/44`, desenhe o plano IPv6 para 8 unidades do Contratempo (iniciando por `matriz`, `olaria` e `farol`), com um `/48` por unidade e faixas separadas em nibbles para usuários, visitantes, mídia, gerência, loopbacks (`/128` em `/64` dedicado) e enlaces p2p (`/127` em `/64` dedicado). Escreva um script Python com `ipaddress` que leia o CSV, comprove zero sobreposições e cheque cada fronteira. Entregue a tabela Markdown, o resumo de sumarização e a saída do validador.",
    mastery: [
      "Alinha blocos IPv6 em fronteiras de nibble para sumarização limpa e DNS reverso simples.",
      "Explica por que LANs usam `/64` enquanto enlaces entre roteadores usam `/127` retirado de um `/64` reservado.",
      "Separa faixas de gerência, loopbacks e usuários para habilitar filtros agregados no firewall.",
      "Valida programaticamente um inventário IPv6 contra colisões e erros de comprimento.",
    ],
    selfCheck: [
      {
        question:
          "Por que usar `/127` em enlaces ponto a ponto, mas ainda reservar um `/64` inteiro para esses enlaces?",
        answer:
          "Um `/64` ativo direto no enlace permite que tráfego externo sonde milhares de endereços inexistentes e esgote o cache NDP do roteador. O `/127` limita o enlace aos dois extremos, enquanto reservar um `/64` dedicado de onde saem os `/127` preserva o alinhamento em nibble e evita conflitos futuros.",
      },
      {
        question:
          "Qual armadilha surge ao mapear a VLAN 100 em `:100::/64` sem documentar a convenção?",
        answer:
          "O quarto hexteto é hexadecimal (`0x0100` equivale a 256 em decimal), mas o mapeamento visual o trata como rótulo decimal. Isso ajuda na leitura humana, desde que a equipe documente o padrão (abrindo mão de `a`–`f` na faixa) e reserve hextetos altos como `:fe::` e `:ff::` fora do intervalo de VLANs.",
      },
      {
        question:
          "Recebendo um `/48`, faz sentido alocar um `/64` por filial e dividi-lo em `/80` por VLAN?",
        answer:
          "Não. Um `/48` já oferece 65.536 redes `/64` — cada filial pode receber um `/56` (256 VLANs) ou `/60` (16 VLANs) sem apertos. Cortar abaixo de `/64` em LANs quebra SLAAC e cria problemas operacionais sem qualquer ganho real.",
      },
    ],
  }),

  defineTopic("rd-pilha-dupla-e-transicao", {
    summary:
      "Operar redes dual-stack com políticas simétricas, detectar falhas mascaradas pelo Happy Eyeballs v2 (RFC 8305) e implantar redes IPv6-only com NAT64, DNS64 e 464XLAT.",
    why: "Ligar IPv6 sem paridade de firewall e monitoramento cria um ponto cego clássico: o Happy Eyeballs v2 desvia o navegador para IPv4 em frações de segundo e ninguém reclama, enquanto o IPv6 fica quebrado silenciosamente. Em contrapartida, em VLANs lotadas de celulares como o auditório do Farol, NAT64, DNS64 e 464XLAT permitem operar clientes exclusivamente em IPv6 poupando endereços IPv4 sem perder acesso a destinos legados.",
    subtopics: [
      {
        id: "rd-pilha-dupla-e-transicao--dual-stack-e-paridade-operacional",
        text: "Pilha dupla (dual-stack): tabelas IPv4 e IPv6 independentes no roteador e nos hosts, exigindo paridade rigorosa em firewall, telemetria e DNS para evitar desvios sem controle",
      },
      {
        id: "rd-pilha-dupla-e-transicao--happy-eyeballs-v2-rfc8305",
        text: "Happy Eyeballs v2 (RFC 8305): consultas `AAAA` e `A` em paralelo, tentativa preferencial por IPv6 e fallback rápido para IPv4 (~250 ms), mascarando rotas IPv6 quebradas ou PMTUD bloqueado",
      },
      {
        id: "rd-pilha-dupla-e-transicao--nat64-stateful-rfc6146",
        text: "NAT64 stateful (RFC 6146): tradução na borda usando `64:ff9b::/96` (ou `/96` do próprio GUA) com os 32 bits do destino IPv4 embutidos nos últimos 32 bits do endereço IPv6",
      },
      {
        id: "rd-pilha-dupla-e-transicao--dns64-sintese-de-aaaa-rfc6147",
        text: "DNS64 (RFC 6147): resolvedor recursivo (Unbound/BIND) que intercepta respostas sem `AAAA`, busca o registro `A` e sintetiza um `AAAA` dentro do prefixo NAT64",
      },
      {
        id: "rd-pilha-dupla-e-transicao--dns64-e-interacao-com-dnssec",
        text: "DNS64 com DNSSEC: por que o `AAAA` sintetizado não tem assinatura da zona original e por que a validação precisa ocorrer no próprio resolvedor DNS64 (e não num validador stub no cliente)",
      },
      {
        id: "rd-pilha-dupla-e-transicao--464xlat-clat-e-plat-rfc6877",
        text: "464XLAT (RFC 6877): tradutor stateless no cliente ou CPE (CLAT) combinado ao NAT64 stateful na rede (PLAT) para manter funcionando aplicativos que abrem conexões para IPv4 literais",
      },
      {
        id: "rd-pilha-dupla-e-transicao--por-que-evitar-nat66",
        text: "Por que NAT66 e NPTv6 raramente se justificam: quebram a conectividade fim a fim sem trazer segurança real e costumam ser substituídos por BGP ou múltiplos prefixos",
      },
      {
        id: "rd-pilha-dupla-e-transicao--descoberta-pref64-e-dhcp-option-108",
        text: "Apoio a redes Wi-Fi IPv6-only (plateia do Farol): anúncio de prefixo NAT64 via opção PREF64 no RA (RFC 8781) e opção DHCPv4 108 (`IPv6-Only Preferred`, RFC 8925) para poupar o pool IPv4",
      },
    ],
    tools: [
      "`curl -6 -v` e `curl -4 -v` para isolar cada pilha sem Happy Eyeballs",
      "Jool ou Tayga (NAT64) combinado com Unbound (`dns64`) em Linux",
      "`dig AAAA` para conferir endereços sintetizados em `64:ff9b::/96`",
      "Wireshark comparando o pacote IPv6 interno e o IPv4 traduzido na borda",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 8305 — Happy Eyeballs Version 2: Better Connectivity Using Concurrency",
        url: "https://www.rfc-editor.org/info/rfc8305",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 6146 — Stateful NAT64: Network Address and Protocol Translation",
        url: "https://www.rfc-editor.org/info/rfc6146",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 6147 — DNS64: DNS Extensions for Network Address Translation",
        url: "https://www.rfc-editor.org/info/rfc6147",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Portal IPv6.br (NIC.br) — Mecanismos de transição e convivência",
        url: "https://ipv6.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para desenhar o pacote salto a salto (origem e destino em cada interface) num fluxo NAT64/DNS64 ou 464XLAT e listar o que quebra com IPv4 literal ou DNSSEC local. Valide cada etapa rodando `dig` e `curl -6` no laboratório.",
      prompt:
        "Planejamos migrar a VLAN 20 `visita` do Contratempo (`2001:db8:40:20::/64`) para IPv6-only com NAT64 (`64:ff9b::/96`) e DNS64.\n\nAmbiente:\n- Resolvedor recursivo: [ex.: Unbound em `2001:db8:40:30::53`]\n- Clientes: [ex.: Android, iOS, notebooks e um app que acessa `198.51.100.20` por IP literal]\n- Restrições de firewall: [descreva]\n\nApresente:\n1. Cabeçalhos IP e consultas DNS passo a passo para um domínio IPv4-only versus o acesso literal a `198.51.100.20`;\n2. Como CLAT (464XLAT) e opção DHCPv4 108 alteram esse comportamento;\n3. Quatro comandos (`dig`, `curl -6`, `tcpdump`) para provar que destinos dual-stack seguem por IPv6 nativo sem passar pelo NAT64.",
    },
    challenge:
      "Monte três namespaces Linux (`cliente-v6` sem IPv4, `borda-nat64` com Unbound DNS64 + Tayga ou Jool usando `64:ff9b::/96`, e `servidor-v4` só em `198.51.100.20`). Confirme com `dig AAAA legado.contratempo.example` a síntese `64:ff9b::c633:6414`, faça um pedido HTTP do `cliente-v6` ao `servidor-v4` e capture os pacotes nos dois lados de `borda-nat64`. Entregue as capturas comparando os cabeçalhos e demonstre por que o acesso direto ao IP literal falha sem CLAT.",
    mastery: [
      "Isola testes em IPv6 (`curl -6`, `ping -6`) para flagrar falhas mascaradas pelo Happy Eyeballs.",
      "Converte um endereço IPv4 para sua forma embutida no prefixo `64:ff9b::/96`.",
      "Explica a coordenação entre DNS64, NAT64 e CLAT (464XLAT) e as interações com DNSSEC.",
      "Compara dual-stack, NAT64/DNS64 e 464XLAT sem recorrer a NAT66 como atalho.",
    ],
    selfCheck: [
      {
        question: "Por que usuários podem não notar que a rota padrão IPv6 da rede caiu?",
        answer:
          "Com Happy Eyeballs v2 (RFC 8305), o navegador tenta IPv6 e, sem resposta em cerca de 250 ms, abre IPv4 em paralelo usando a primeira conexão pronta. A navegação segue fluindo e o problema só aparece quando o monitoramento testa IPv6 isoladamente.",
      },
      {
        question: "Qual `AAAA` o DNS64 sintetiza para `198.51.100.20` usando `64:ff9b::/96`?",
        answer:
          "Convertendo cada octeto para hexadecimal (`198=c6`, `51=33`, `100=64`, `20=14`), o endereço sintetizado é `64:ff9b::c633:6414`. O roteador envia o tráfego desse `/96` ao tradutor NAT64, que reconstitui o destino IPv4.",
      },
      {
        question:
          "Por que NAT64 + DNS64 não resolvem um cliente que conecta direto ao IP `203.0.113.10`, e como o 464XLAT contorna isso?",
        answer:
          "Sem consulta DNS, não existe síntese de `AAAA` e o cliente IPv6-only não tem pilha IPv4 roteável. No 464XLAT, o CLAT local fornece um IPv4 virtual ao aplicativo, traduz o pacote de forma stateless para o prefixo NAT64 e o entrega ao PLAT da rede.",
      },
    ],
  }),
];
