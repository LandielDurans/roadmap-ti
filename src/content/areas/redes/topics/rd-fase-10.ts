import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_10: Topic[] = [
  defineTopic("rd-arquitetura-spine-leaf", {
    summary:
      "Projetar uma malha de data center em duas camadas Clos onde todo enlace permanece ativo via roteamento camada 3, ECMP e eBGP no underlay, garantindo latência previsível para tráfego leste-oeste.",
    why: "No desenho clássico de três camadas com Spanning Tree bloqueando enlaces redundantes, servidores em racks vizinhos disputam gargalos no núcleo e sofrem saltos irregulares quando o tráfego principal deixa de ir para fora e passa a circular entre máquinas internas. Na sala técnica fictícia da Matriz do Contratempo, quando gravações multipista e réplicas de mídia passam a conversar rack a rack, metade da capacidade comprada ficaria parada sob bloqueio L2. A topologia spine-leaf elimina portas bloqueadas: cada switch de acesso conecta-se a todos os spines em camada 3, divide fluxos por igual e mantém exatamente dois saltos entre quaisquer racks.",
    subtopics: [
      {
        id: "rd-arquitetura-spine-leaf--clos-leste-oeste",
        text: "Malha Clos em duas camadas (spine e leaf): todo leaf conecta a todo spine, nunca leaf a leaf nem spine a spine, mantendo distância fixa de dois saltos para tráfego leste-oeste entre servidores e eliminando portas bloqueadas por Spanning Tree",
      },
      {
        id: "rd-arquitetura-spine-leaf--underlay-l3-e-ecmp",
        text: "Underlay totalmente roteado em camada 3 com enlaces ponto a ponto `/31` e ECMP (Equal-Cost Multi-Path): como o hash por 5-tupla espalha fluxos pelos spines sem reordenar pacotes dentro da mesma conexão TCP",
      },
      {
        id: "rd-arquitetura-spine-leaf--ebgp-no-datacenter-rfc7938",
        text: "eBGP como protocolo do underlay (RFC 7938): por que grandes data centers preferem um ASN privado por leaf (`AS 65101` a `AS 65103` no caso simulado do Contratempo) e um ASN compartilhado nos spines (`AS 65100`) em vez de um domínio IGP gigante",
      },
      {
        id: "rd-arquitetura-spine-leaf--bgp-unnumbered-rfc8950",
        text: "BGP unnumbered com endereços IPv6 link-local descobertos por Router Advertisement e next-hop IPv6 para prefixos IPv4 (RFC 8950): dispensa alocar dezenas de sub-redes `/31` entre spines e leafs e reduz erros de digitação na cablagem",
      },
      {
        id: "rd-arquitetura-spine-leaf--oversubscription-e-escala",
        text: "Cálculo de oversubscription (razão entre banda voltada aos servidores e soma dos uplinks aos spines): como dimensionar 3:1 ou 1:1 sem desperdício e escalar adicionando novos leafs (mais portas) ou spines (mais capacidade agregada)",
      },
      {
        id: "rd-arquitetura-spine-leaf--border-leaf-e-norte-sul",
        text: "Border leaf e saída norte-sul: concentrar firewalls, balanceadores e borda externa em leafs dedicados em vez de pendurar serviços nos spines, preservando o spine como encaminhador puro de alta velocidade",
      },
      {
        id: "rd-arquitetura-spine-leaf--falha-de-spine-e-convergencia",
        text: "Comportamento sob falha de um spine ou enlace: perda proporcional da banda agregada sem derrubar nenhum rack, combinando BFD e `bgp bestpath as-path multipath-relax` no FRR para manter ECMP entre ASNs diferentes",
      },
      {
        id: "rd-arquitetura-spine-leaf--hash-polarizacao-e-elefantes",
        text: "Limites do ECMP em fluxos elefantes e polarização de hash: por que dois fluxos pesados podem cair no mesmo uplink físico e como semente distinta por switch e entropia de porta mitigam gargalos silenciosos",
      },
    ],
    tools: [
      "Containerlab para subir a malha simulada `spine1`, `spine2` e `leaf1` a `leaf3` do Contratempo",
      "FRRouting (`bgpd` e `bfdd`) com BGP unnumbered e multipath ECMP",
      "`ip route show` e `vtysh -c 'show bgp summary'` (comandos Linux no contêiner)",
      "`iperf3 -P` para verificar distribuição de múltiplos fluxos pelos uplinks",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 7938: Use of BGP for Routing in Large-Scale Data Centers",
        url: "https://www.rfc-editor.org/info/rfc7938",
        free: true,
        lang: "en",
        note: "Referência clássica do modelo eBGP spine-leaf e esquema de ASNs.",
      },
      {
        kind: "especificacao",
        title:
          "RFC 8950: Advertising IPv4 Network Layer Reachability Information with an IPv6 Next Hop",
        url: "https://www.rfc-editor.org/info/rfc8950",
        free: true,
        lang: "en",
        note: "Base do BGP unnumbered em enlaces ponto a ponto.",
      },
      {
        kind: "documentacao",
        title: "FRRouting: documentação do daemon BGP",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Scaling and Data Center Fabrics",
        url: "https://book.systemsapproach.org/scaling/global.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para conferir seu plano de ASNs, cálculo de oversubscription e risco de loop de caminho (`as-path`) quando os spines compartilham ASN. Valide sempre os comandos gerados em um laboratório Containerlab com FRR, pois opções de multipath variam entre plataformas.",
      prompt:
        "Estou projetando a malha spine-leaf da sala técnica fictícia do Contratempo com FRRouting.\n\nTopologia:\n- Spines: [quantidade] switches, [velocidade dos uplinks], ASN [compartilhado ou individual]\n- Leafs: [quantidade] switches, [portas de acesso e velocidade], faixa de ASN [ex.: 65101-65103]\n- Endereçamento de loopback: [ex.: 10.40.255.11/32..]\n- Underlay escolhido: [/31 estático ou BGP unnumbered]\n\nAnalise meu desenho e responda em quatro blocos:\n1. Calcule a taxa de oversubscription por leaf em operação normal e com um spine fora do ar.\n2. Aponte se há risco de um leaf descartar rotas de outro leaf por causa de ASN repetido nos spines e qual proteção BGP resolve ou mascara esse caso.\n3. Verifique se falta `multipath-relax` ou ajuste de timers BFD para convergência sub-segundo.\n4. Escreva três testes verificáveis no `vtysh` e no shell Linux (avise se não rodam no PowerShell) para provar que o tráfego entre `leaf1` e `leaf2` usa todos os spines ativos.\n\nNão cole credenciais nem senhas no exemplo. Se algum dado da topologia estiver ambíguo, liste o que falta antes de concluir.",
    },
    challenge:
      "Suba no Containerlab uma malha reduzida do Contratempo com `spine1` e `spine2` (`AS 65100`) ligados a `leaf1` (`AS 65101`, loopback `10.40.255.11/32`) e `leaf2` (`AS 65102`, loopback `10.40.255.12/32`) usando FRR e BGP unnumbered. Habilite ECMP, gere oito fluxos paralelos entre hosts atrás de `leaf1` e `leaf2` e prove com `ip -s link` que os dois uplinks carregam tráfego. Em seguida, derrube o enlace `leaf1`–`spine1` e entregue: topologia `.clab.yml`, configurações FRR, saída de `show ip route` antes/depois da queda e tempo observado de recuperação.",
    mastery: [
      "Calcula a razão de oversubscription de um leaf em estado normal e em falha de um spine.",
      "Justifica a escolha de eBGP com ASNs privados (RFC 7938) frente a OSPF ou STP num data center.",
      "Configura BGP unnumbered e ECMP no FRR verificando caminhos iguais na FIB do kernel Linux.",
      "Explica por que serviços de borda ficam em border leafs e nunca conectados diretamente aos spines.",
    ],
    selfCheck: [
      {
        question:
          "Por que compartilhar o mesmo ASN em todos os spines funciona no modelo RFC 7938 sem derrubar rotas entre leafs?",
        answer:
          "Porque no spine-leaf um spine nunca anuncia uma rota aprendida de outro spine: o caminho entre `leaf1` (`AS 65101`) e `leaf2` (`AS 65102`) passa por apenas um spine (`AS 65100`). Quando `leaf2` recebe o prefixo, o `AS_PATH` contém `65100 65101`, que não inclui o próprio ASN de `leaf2`. Além disso, se um spine recebesse de volta um prefixo vindo de um leaf que já passou por `AS 65100`, a detecção nativa de loop do BGP descarta a rota e impede um vale indesejado (`leaf -> spine -> leaf -> spine`).",
      },
      {
        question:
          "O que acontece com o ECMP se você usar ASNs diferentes nos spines e esquecer `bgp bestpath as-path multipath-relax` no FRR?",
        answer:
          "Por padrão, o BGP exige que caminhos candidatos a ECMP tenham não apenas o mesmo comprimento de `AS_PATH`, mas exatamente a mesma sequência de ASNs. Com ASNs distintos nos spines, o FRR escolhe apenas um caminho vencedor e instala um único next-hop na FIB, deixando os demais uplinks ociosos até a falha do ativo. Ativar `multipath-relax` permite instalar múltiplos caminhos de mesmo comprimento com ASNs diferentes.",
      },
    ],
  }),

  defineTopic("rd-vrf-e-isolamento-de-rotas", {
    summary:
      "Criar múltiplas tabelas de roteamento independentes no mesmo roteador com VRF-Lite para isolar ambientes, reutilizar espaços de endereço e permitir vazamento controlado de rotas apenas onde há política.",
    why: "Separar redes na camada 2 com VLANs não impede que o mesmo roteador encaminhe pacotes livremente entre a VLAN de visitantes e os estúdios internos assim que ambas têm SVIs na tabela global. No cenário fictício do Contratempo, manter `sala`, `visita` e `gerencia` na mesma RIB exige dezenas de ACLs frágeis que podem falhar após uma mudança descuidada. Com VRF (Virtual Routing and Forwarding), cada domínio ganha sua própria tabela de rotas e interfaces vinculadas, garantindo isolamento em camada 3 por construção e liberando apenas serviços pontuais por vazamento explícito.",
    subtopics: [
      {
        id: "rd-vrf-e-isolamento-de-rotas--conceito-vrf-lite",
        text: "VRF-Lite como virtualização do plano de roteamento: cada VRF mantém sua própria RIB, FIB e adjacências ARP/ND independentes, funcionando como roteadores lógicos distintos dentro do mesmo equipamento físico",
      },
      {
        id: "rd-vrf-e-isolamento-de-rotas--vrf-no-kernel-linux",
        text: "Implementação de VRF no Linux (`ip link add vrf-visita type vrf table 20`, `ip link set vrf-visita up` e `ip link set eth1 master vrf-visita`): como o kernel associa uma tabela de roteamento numerada à interface mestre VRF, que nasce desativada até subir (comandos específicos do Linux, não disponíveis no PowerShell)",
      },
      {
        id: "rd-vrf-e-isolamento-de-rotas--sobreposicao-de-enderecos",
        text: "Endereços IPv4 sobrepostos em VRFs distintas: como duas unidades ou clientes isolados podem usar exatamente o mesmo prefixo RFC 1918 sem conflito na FIB, e onde entra NAT caso precisem alcançar um destino compartilhado",
      },
      {
        id: "rd-vrf-e-isolamento-de-rotas--vrf-de-gerencia-oob",
        text: "VRF dedicada para gerência fora de banda (`vrf-gerencia` na VLAN 30 `10.40.30.0/24` do Contratempo): impede que uma rota padrão aprendida em produção ou na internet redirecione tráfego de administração (SSH e protocolos de monitoramento e telemetria vistos na Fase 11)",
      },
      {
        id: "rd-vrf-e-isolamento-de-rotas--protocolos-por-vrf-no-frr",
        text: "Instâncias de OSPF e BGP por VRF no FRRouting (`router bgp 64500 vrf vrf-producao`): separar vizinhanças, logs e políticas sem misturar rotas de clientes e infraestrutura na tabela padrão",
      },
      {
        id: "rd-vrf-e-isolamento-de-rotas--route-leaking-controlado",
        text: "Route leaking (vazamento controlado de rotas) entre VRFs via rotas estáticas ou BGP import/export com `route-map` e `prefix-list`: liberar exclusivamente o DNS/NTP `10.40.10.53/32` para `vrf-visita` garantindo ida e volta simétricas",
      },
      {
        id: "rd-vrf-e-isolamento-de-rotas--vrf-entre-roteadores-subinterfaces",
        text: "Estender VRF-Lite entre dois roteadores vizinhos usando subinterfaces 802.1Q por VRF quando ainda não há MPLS ou EVPN: limite de escala dessa abordagem e por que overlays resolvem o excesso de sessões",
      },
      {
        id: "rd-vrf-e-isolamento-de-rotas--diagnostico-no-contexto-da-vrf",
        text: "Diagnóstico consciente da VRF: por que `ping 10.40.20.11` falha na tabela padrão e como usar `ip vrf exec vrf-visita ping`, `ip route show vrf vrf-visita` e `show ip route vrf all` no `vtysh`",
      },
    ],
    tools: [
      "`ip link` e `ip vrf exec` do pacote `iproute2` no Linux",
      "FRRouting (`zebra` e `bgpd`) com suporte nativo a VRFs do kernel Linux",
      "`ss -tulnp` para confirmar em qual VRF os daemons estão escutando",
      "Containerlab para validar isolamento e route leaking entre `vrf-producao` e `vrf-visita`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Linux Kernel: Virtual Routing and Forwarding (VRF)",
        url: "https://www.kernel.org/doc/html/latest/networking/vrf.html",
        free: true,
        lang: "en",
        note: "Explica a arquitetura de tabelas, `l3mdev` e sockets vinculados a VRF.",
      },
      {
        kind: "documentacao",
        title: "Manual Linux: ip-vrf(8)",
        url: "https://man7.org/linux/man-pages/man8/ip-vrf.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting: configuração de VRF no Zebra",
        url: "https://docs.frrouting.org/en/latest/zebra.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting: BGP VRF e import/export de rotas",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar planos de route leaking procurando assimetria: é comum importar o destino na VRF A e esquecer a rota de retorno na VRF B. Nunca aceite regras abertas sem `prefix-list` restringindo o `/32` ou sub-rede exata.",
      prompt:
        "Tenho um roteador Linux com FRRouting separando três domínios do Contratempo em VRFs e um vazamento de rota que não fecha conexão.\n\nVRFs e tabelas:\n- `vrf-producao` (tabela [número]): prefixos [ex.: 10.40.10.0/24]\n- `vrf-visita` (tabela [número]): prefixos [ex.: 10.40.20.0/24]\n- Serviço compartilhado desejado: [ex.: DNS 10.40.10.53/32]\n\nSaídas coletadas:\n`ip route show vrf vrf-visita`:\n[cole aqui]\n`ip route show vrf vrf-producao`:\n[cole aqui]\nConfiguração de import/export no FRR:\n[cole sem credenciais]\n\nFaça o diagnóstico passo a passo:\n1. Rastreie o pacote de ida de um host em `vrf-visita` até o serviço e diga qual entrada da tabela foi casada.\n2. Rastreie o pacote de volta e aponte exatamente onde ele cai ou sai pela rota errada.\n3. Proponha o `prefix-list` e `route-map` mínimos para vazar apenas o serviço desejado sem expor o restante de `10.40.10.0/24`.\n4. Indique o comando exato com `ip vrf exec` para provar o isolamento contra `10.40.10.11`.",
    },
    challenge:
      "Num contêiner Linux com FRRouting na topologia Contratempo, crie `vrf-producao` (tabela 10, `10.40.10.1/24`) e `vrf-visita` (tabela 20, `10.40.20.1/24`) — lembrando de subir ambas com `ip link set ... up` — atendendo dois hosts simulados. Prove primeiro que nenhum pacote cruza entre as VRFs. Depois origine `10.40.10.53/32` como prefixo `/32` na `vrf-producao` (numa interface `dummy` vinculada à `vrf-producao` ou via rota estática `/32` para o host simulado, redistribuída no BGP da VRF) e configure route leaking bidirecional controlado no BGP do FRR (`import vrf` com `route-map`/`prefix-list`) expondo apenas `10.40.10.53/32` para `vrf-visita` e o retorno `10.40.20.0/24` na `vrf-producao`, sem liberar acesso a `10.40.10.11`. Entregue os comandos `ip`, a configuração FRR, as duas tabelas de rotas (`ip route show vrf ...`) e os testes de sucesso no `.53` e falha no `.11`.",
    mastery: [
      "Cria VRFs no kernel Linux com `iproute2` e associa interfaces sem misturar rotas na tabela padrão.",
      "Explica a diferença entre isolamento por VLAN (L2) e isolamento por VRF (L3).",
      "Configura route leaking bidirecional filtrado por `prefix-list` garantindo simetria no retorno.",
      "Executa testes e inspeções no contexto da VRF correta usando `ip vrf exec` e `vtysh`.",
    ],
    selfCheck: [
      {
        question:
          "Você importou `10.40.10.53/32` dentro da `vrf-visita`, o `tcpdump` no servidor mostra o pacote chegando, mas o `ping` expira sem resposta. O que faltou?",
        answer:
          "Faltou a rota de retorno na `vrf-producao`. O pacote de ida saiu da `vrf-visita` porque a entrada `/32` vazada apontou para `vrf-producao`, mas quando o servidor `10.40.10.53` respondeu para o IP de origem em `10.40.20.0/24`, a `vrf-producao` não tinha rota vazada apontando de volta para `vrf-visita` e descartou a resposta ou a enviou para a rota padrão errada.",
      },
      {
        question:
          "Por que colocar a interface de administração numa `vrf-gerencia` separada evita ficar trancado fora do roteador durante um incidente de roteamento?",
        answer:
          "Porque a `vrf-gerencia` possui tabela própria com apenas a sub-rede de gerência fora de banda (`10.40.30.0/24`) e seu gateway administrativo. Mesmo que uma falha de OSPF ou BGP injete uma rota padrão quebrada ou apague rotas na tabela de produção, o acesso SSH e a telemetria pela VRF de gerência continuam alcançáveis.",
      },
    ],
  }),

  defineTopic("rd-vxlan-e-encapsulamento", {
    summary:
      "Encapsular quadros Ethernet dentro de pacotes UDP/4789 sobre uma rede IP roteada usando VXLAN, entendendo VTEPs, identificadores VNI de 24 bits, impacto no MTU e limitações do aprendizado por inundação.",
    why: "Numa malha spine-leaf camada 3, cada rack tem sua própria sub-rede roteada e não existe domínio de broadcast estendido entre leafs. Quando uma aplicação legada ou um protocolo de áudio em rede do Contratempo precisa que equipamentos em racks diferentes compartilhem a mesma rede L2, voltar atrás e esticar VLANs por Spanning Tree destruiria os ganhos do underlay L3. O VXLAN (Virtual Extensible LAN, RFC 7348) resolve esse dilema carregando quadros Ethernet inteiros dentro de datagramas UDP sobre o underlay IP, mantendo ECMP ativo e superando o teto histórico de 4.094 VLANs.",
    subtopics: [
      {
        id: "rd-vxlan-e-encapsulamento--anatomia-cabecalho-rfc7348",
        text: "Estrutura do pacote VXLAN (RFC 7348): quadro Ethernet original encapsulado em cabeçalho VXLAN de 8 bytes (com VNI de 24 bits), UDP porta destino 4789, IP externo e Ethernet externo",
      },
      {
        id: "rd-vxlan-e-encapsulamento--vtep-e-vni-24-bits",
        text: "Papel do VTEP (VXLAN Tunnel Endpoint) e do VNI (VXLAN Network Identifier): mapeamento entre VLAN local (ex.: VLAN 40 `midia` no Contratempo) e VNI global `10040`, suportando até 16.777.216 segmentos lógicos",
      },
      {
        id: "rd-vxlan-e-encapsulamento--overhead-e-calculo-de-mtu",
        text: "Cálculo exato do overhead e ajuste de MTU no underlay: 50 bytes de overhead L3 sobre IPv4 (14 Ethernet interno + 8 VXLAN + 8 UDP + 20 IPv4 externo, exigindo MTU L3 mínima de 1550 bytes no underlay — ou 1554 bytes se preservar tag 802.1Q interna; uma tag 802.1Q externa soma 4 bytes apenas ao quadro L2 físico) e 70 bytes sobre IPv6 (exigindo MTU L3 mínima de 1570 bytes, ou 1574 com tag interna); na prática configura-se MTU 1600 ou Jumbo 9000 no underlay para entregar 1500 bytes úteis sem fragmentação",
      },
      {
        id: "rd-vxlan-e-encapsulamento--ecmp-porta-origem-udp",
        text: "Por que o VTEP varia a porta UDP de origem usando um hash do quadro interno: permite que os switches spine distribuam fluxos diferentes dentro do mesmo túnel VXLAN pelos múltiplos caminhos ECMP do underlay",
      },
      {
        id: "rd-vxlan-e-encapsulamento--trafego-bum-multicast-vs-her",
        text: "Tratamento de tráfego BUM (Broadcast, Unknown unicast e Multicast) sem plano de controle: replicação via multicast IP no underlay (PIM) versus Head-End Replication (HER), onde o VTEP de origem envia uma cópia unicast para cada VTEP remoto",
      },
      {
        id: "rd-vxlan-e-encapsulamento--limites-do-flood-and-learn",
        text: "Limitações do VXLAN estático (flood-and-learn): tráfego ARP inundando vários racks, lista manual de VTEPs remotos difícil de manter e ausência de mobilidade controlada de MACs — exatamente o problema que o BGP EVPN resolve no próximo tópico",
      },
      {
        id: "rd-vxlan-e-encapsulamento--vxlan-no-linux-bridge-fdb",
        text: "Configuração prática no kernel Linux com `ip link add vxlan10040 type vxlan id 10040 dstport 4789 local 10.40.255.11 nolearning` (ou aprendizado ligado), associação a uma `bridge` e inspeção da tabela de encaminhamento em `bridge fdb show` (comandos Linux)",
      },
      {
        id: "rd-vxlan-e-encapsulamento--captura-e-diagnostico-wireshark",
        text: "Inspeção de pacotes VXLAN no `tcpdump` e Wireshark (`udp.port == 4789` e `vxlan.vni == 10040`): diferenciar falha de roteamento do underlay (VTEP inalcançável) de falha de mapeamento VNI ou descarte silencioso por MTU insuficiente no underlay (menor que 1550 bytes em IPv4 ou 1570 em IPv6)",
      },
    ],
    tools: [
      "`ip link` e `bridge fdb` no Linux para criar VTEPs e auditar entradas MAC -> IP remoto",
      "`tcpdump` e Wireshark decodificando cabeçalhos VXLAN na porta UDP 4789",
      "`ping -M do -s 1472` (Linux) para provar ausência de fragmentação com payload máximo de 1500 bytes dentro do túnel",
      "Containerlab com topologia spine-leaf do Contratempo",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 7348: Virtual eXtensible Local Area Network (VXLAN)",
        url: "https://www.rfc-editor.org/rfc/rfc7348",
        free: true,
        lang: "en",
        note: "Especificação oficial do formato de pacote, porta UDP 4789 e operação do VTEP.",
      },
      {
        kind: "documentacao",
        title: "Linux Kernel: VXLAN documentation",
        url: "https://www.kernel.org/doc/html/latest/networking/vxlan.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual Linux: ip-link(8)",
        url: "https://man7.org/linux/man-pages/man8/ip-link.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual Linux: bridge(8)",
        url: "https://man7.org/linux/man-pages/man8/bridge.8.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para conferir contas de overhead de MTU em empilhamentos combinados (VXLAN sobre IPv6, tag 802.1Q dupla ou túneis aninhados) e interpretar decodificações hexadecimais de captura. Sempre valide o MTU real com `ping -M do` ponta a ponta.",
      prompt:
        "Montei um túnel VXLAN estático entre dois leafs do Contratempo (`leaf1` `10.40.255.11` e `leaf2` `10.40.255.12`) para a VLAN 40 `midia` (VNI `10040`), mas apenas pacotes pequenos passam.\n\nDados do ambiente:\n- MTU configurada nas interfaces físicas do underlay (spine e leaf): [ex.: 1500]\n- MTU da interface `vxlan10040` e da bridge: [ex.: 1500]\n- Família do underlay: [IPv4 ou IPv6] | Há tag 802.1Q nos uplinks? [sim ou não]\n- Saída de `bridge fdb show dev vxlan10040`:\n[cole aqui]\n- Resultado de `ping -M do -s 1472` entre os hosts finais:\n[cole aqui]\n\nResponda de forma objetiva:\n1. Some byte a byte cada cabeçalho adicionado pelo encapsulamento neste cenário e informe a MTU mínima obrigatória no underlay.\n2. Explique por que pings curtos funcionaram enquanto transferências TCP travaram após o handshake.\n3. Indique a sequência exata de comandos `ip link set ... mtu ...` no Linux para corrigir sem reduzir a MTU dos hosts finais.\n4. Diga qual filtro de exibição no Wireshark confirma que a porta UDP de origem varia por fluxo.",
    },
    challenge:
      "Sobre o underlay spine-leaf do Contratempo no Containerlab, configure interfaces VXLAN manuais (VNI `10040`) em `leaf1` (`10.40.255.11`) e `leaf2` (`10.40.255.12`) com Head-End Replication, colocando dois hosts na mesma sub-rede `10.40.40.0/24`. Primeiro deixe o underlay em MTU 1500 e registre a falha de `ping -M do -s 1472` entre os hosts; depois ajuste o underlay para MTU 1600 e repita o teste. Entregue: comandos `ip`/`bridge`, saída de `bridge fdb show`, captura `tshark` exibindo o cabeçalho VXLAN (VNI `10040` e porta UDP 4789) e o comparativo antes/depois do MTU.",
    mastery: [
      "Calcula o overhead de encapsulamento VXLAN sobre IPv4 e IPv6 e dimensiona corretamente a MTU do underlay.",
      "Cria uma interface VXLAN acoplada a uma Linux bridge e lê entradas MAC -> VTEP em `bridge fdb show`.",
      "Explica o papel da porta UDP de origem aleatorizada pelo hash para habilitar ECMP nos spines.",
      "Compara replicação BUM via multicast e Head-End Replication apontando os limites do flood-and-learn.",
    ],
    selfCheck: [
      {
        question:
          "Por que o VXLAN usa um cabeçalho UDP com porta de origem calculada por hash em vez de encapsular direto sobre IP?",
        answer:
          "Switches de underlay camada 3 tradicionais fazem hash de ECMP lendo os campos IP e as portas TCP/UDP. Se o encapsulamento não tivesse cabeçalho UDP com porta de origem derivada dos endereços e portas internos, todo o tráfego entre `leaf1` e `leaf2` teria a mesma 5-tupla externa e cairia sempre no mesmo spine, desperdiçando os demais uplinks.",
      },
      {
        question:
          "Qual é a diferença de risco entre reduzir a MTU das máquinas finais para 1450 ou aumentar a MTU do underlay para 1600?",
        answer:
          "Aumentar a MTU do underlay (para 1600 ou 9000 bytes) é transparente para sistemas operacionais, contêineres e aplicações ligados aos leafs, que seguem operando com o padrão de 1500 bytes. Já reduzir a MTU em cada servidor exige alterar todos os hosts e abre espaço para buracos negros de Path MTU Discovery sempre que um equipamento novo entra com 1500 por padrão.",
      },
    ],
  }),

  defineTopic("rd-bgp-evpn-na-pratica", {
    summary:
      "Usar MP-BGP com família EVPN como plano de controle para VXLAN, substituindo inundações ARP pela troca controlada de rotas de MAC, IP e prefixos entre VTEPs com gateway anycast e isolamento por VRF.",
    why: "VXLAN com aprendizado por inundação funciona em dois racks de laboratório, mas vira um pesadelo operacional quando a malha cresce: qualquer broadcast ARP atravessa todos os túneis e toda inclusão de leaf exige editar listas estáticas de vizinhos remotos. O BGP EVPN (Ethernet VPN, RFC 7432 e RFC 8365) resolve isso tratando endereços MAC e pares MAC/IP como rotas BGP distribuídas pela própria malha. Na sala técnica fictícia do Contratempo, isso permite estender `sala` e `midia`, manter `vrf-producao` isolada de `vrf-visita` e rotear localmente no primeiro leaf com gateway distribuído.",
    subtopics: [
      {
        id: "rd-bgp-evpn-na-pratica--plano-controle-vs-plano-dados",
        text: "Separação limpa entre plano de dados (encapsulamento VXLAN em hardware ou kernel Linux) e plano de controle (MP-BGP `l2vpn evpn` trocando alcançabilidade de MACs, VTEPs e sub-redes sem inundação desnecessária)",
      },
      {
        id: "rd-bgp-evpn-na-pratica--rotas-tipo-2-3-5",
        text: "Tipos essenciais de rota EVPN: Tipo 2 (MAC/IP Advertisement para aprendizado unicast e host routes `/32`), Tipo 3 (Inclusive Multicast Ethernet Tag para descoberta automática de VTEPs que compartilham o mesmo L2VNI) e Tipo 5 (IP Prefix para anunciar sub-redes inteiras entre VRFs)",
      },
      {
        id: "rd-bgp-evpn-na-pratica--route-distinguisher-e-route-target",
        text: "Route Distinguisher (RD) versus Route Target (RT): o RD torna únicas rotas de VRFs ou VNIs com prefixos sobrepostos dentro do BGP, enquanto o RT (Extended Community) define quem importa e exporta cada rota",
      },
      {
        id: "rd-bgp-evpn-na-pratica--irb-assimetrico-vs-simetrico",
        text: "Roteamento integrado (IRB — Integrated Routing and Bridging): IRB assimétrico (exige todas as VLANs em todos os leafs) versus IRB simétrico com L3VNI dedicada por VRF (ex.: L3VNI `50001` para `vrf-producao` no Contratempo), que escala para dezenas de racks",
      },
      {
        id: "rd-bgp-evpn-na-pratica--anycast-gateway-distribuido",
        text: "Distributed Anycast Gateway: todos os leafs anunciam o mesmo IP e o mesmo MAC virtual de gateway para a VLAN (ex.: `10.40.10.1` na VLAN 10 `sala`), garantindo saída ótima pelo leaf local sem precisar de VRRP",
      },
      {
        id: "rd-bgp-evpn-na-pratica--supressao-arp-e-mobilidade-mac",
        text: "Supressão de ARP/ND (ARP suppression) e mobilidade de MAC: o leaf responde localmente a consultas ARP usando a tabela sincronizada por rotas Tipo 2, e usa extended community de sequência (`MAC Mobility`) para atualizar VTEPs quando uma máquina migra de rack",
      },
      {
        id: "rd-bgp-evpn-na-pratica--multihoming-ativo-ativo-esi",
        text: "Multihoming EVPN ativo-ativo sem MLAG proprietário (RFC 7432): identificador de segmento Ethernet (ESI), rotas Tipo 1 (Ethernet Auto-Discovery) e Tipo 4 (Ethernet Segment) para eleição de Designated Forwarder e prevenção de eco de broadcast (split-horizon)",
      },
      {
        id: "rd-bgp-evpn-na-pratica--lab-frr-evpn-e-verificacao",
        text: "Operação e depuração no FRRouting (`address-family l2vpn evpn`, `advertise-all-vni`, `vni 50001` na VRF): ler `show bgp l2vpn evpn`, `show evpn mac vni 10010` e `show evpn vni` para confirmar sincronismo entre BGP e kernel Linux",
      },
    ],
    tools: [
      "FRRouting (`bgpd` e `zebra`) com família `l2vpn evpn` sobre Containerlab",
      "Kernel Linux com bridge `vlan_filtering 1`, interfaces `vxlan` em modo `nolearning` e VRFs",
      "`vtysh -c 'show bgp l2vpn evpn'` e `bridge fdb show` (Linux)",
      "`tshark` para confirmar supressão de broadcast ARP entre racks",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 7432: BGP MPLS-Based Ethernet VPN",
        url: "https://www.rfc-editor.org/rfc/rfc7432",
        free: true,
        lang: "en",
        note: "Define os tipos de rota EVPN, RD/RT, mobilidade de MAC e multihoming ESI.",
      },
      {
        kind: "especificacao",
        title: "RFC 8365: A Network Virtualization Overlay Solution Using Ethernet VPN (EVPN)",
        url: "https://www.rfc-editor.org/rfc/rfc8365",
        free: true,
        lang: "en",
        note: "Aplica EVPN especificamente sobre encapsulamento VXLAN.",
      },
      {
        kind: "documentacao",
        title: "FRRouting: documentação de BGP EVPN",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Containerlab: Quickstart",
        url: "https://containerlab.dev/quickstart/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A depuração de EVPN envolve três camadas ao mesmo tempo (underlay IP, tabela BGP EVPN e FIB/FDB do Linux). Peça à IA para cruzar as saídas dessas três camadas e apontar exatamente onde a cadeia quebrou, em vez de pedir uma configuração inteira do zero.",
      prompt:
        "Estou depurando roteamento entre duas sub-redes (`10.40.10.0/24` na L2VNI `10010` e `10.40.40.0/24` na L2VNI `10040`) dentro da `vrf-producao` (L3VNI `50001`) com BGP EVPN no FRR.\n\nEstado observado:\n- Tráfego dentro da mesma VNI entre `leaf1` e `leaf2`: [funciona ou falha]\n- Tráfego entre VLAN 10 em `leaf1` e VLAN 40 em `leaf2`: [funciona ou falha]\n\nSaídas coletadas em `leaf1`:\n`show evpn vni`:\n[cole aqui]\n`show bgp l2vpn evpn route type prefix`:\n[cole aqui]\n`show ip route vrf vrf-producao`:\n[cole aqui]\n\nCom base apenas nessas saídas:\n1. Verifique se a L3VNI `50001` está com status operacional e associada à `vrf-producao`.\n2. Confira se há rotas Tipo 2 ou Tipo 5 importadas com o Route Target esperado e apontando para o next-hop VTEP de `leaf2`.\n3. Indique se falta `advertise ipv4 unicast` dentro da família EVPN ou Router MAC ausente no pacote interno.\n4. Sugira dois comandos `vtysh` e um comando `bridge`/`ip` no Linux para confirmar a correção.",
    },
    challenge:
      "Evolua a fábrica spine-leaf do Contratempo no Containerlab para BGP EVPN completo com FRR: crie as L2VNIs `10010` (`sala`, `10.40.10.0/24`) e `10040` (`midia`, `10.40.40.0/24`), a L3VNI `50001` na `vrf-producao` e configure Anycast Gateway nos dois leafs. Coloque um host da VLAN 10 em `leaf1` e um host da VLAN 40 em `leaf2`, prove a comunicação roteada em IRB simétrico e verifique na captura que o quadro encapsulado entre os leafs trafega na L3VNI `50001`. Entregue as configs FRR, saídas de `show bgp l2vpn evpn` (destacando rotas Tipo 2, 3 e 5) e `show ip route vrf vrf-producao`.",
    mastery: [
      "Diferencia com precisão as funções das rotas EVPN Tipo 2, Tipo 3 e Tipo 5 na tabela BGP.",
      "Explica a distinção entre Route Distinguisher (unicidade) e Route Target (política de importação/exportação).",
      "Compara IRB assimétrico e IRB simétrico com L3VNI justificando a escolha em ambientes multi-rack.",
      "Depura uma falha EVPN cruzando underlay IP, `show bgp l2vpn evpn` e a FDB/FIB do kernel Linux.",
    ],
    selfCheck: [
      {
        question:
          "Por que o IRB simétrico exige uma L3VNI dedicada por VRF enquanto o IRB assimétrico usa apenas L2VNIs?",
        answer:
          "No IRB assimétrico, o leaf de origem faz o roteamento para a VLAN de destino e encapsula o pacote na L2VNI de destino, obrigando todo leaf a instanciar todas as VLANs da VRF mesmo sem ter hosts locais nelas. No IRB simétrico, o leaf de origem roteia o pacote para a L3VNI da VRF (`50001`) e o leaf de destino roteia da L3VNI para a VLAN final; assim cada leaf só precisa configurar as VLANs cujos servidores estão fisicamente conectados a ele.",
      },
      {
        question:
          "Se dois tenants diferentes usam o mesmo prefixo `10.99.0.0/24` em VRFs distintas, o que impede o Route Reflector BGP de descartar um deles como duplicado?",
        answer:
          "O Route Distinguisher (RD). Ele é um prefixo de 8 bytes anexado à rota dentro do MP-BGP para formar um prefixo VPN único (ex.: `10.40.255.11:10` versus `10.40.255.11:20`). Como os prefixos resultantes são distintos, o BGP transporta ambos normalmente, e os Route Targets decidem qual VRF importa cada rota.",
      },
    ],
  }),

  defineTopic("rd-mpls-e-segment-routing", {
    summary:
      "Entender como operadoras encaminham tráfego por pilhas de rótulos em MPLS, constroem L3VPNs isoladas sobre um núcleo livre de rotas de clientes e evoluem para Segment Routing sem protocolos extras de sinalização.",
    why: "Quando uma rede cresce além de um único campus e precisa ligar unidades distantes como Matriz, Olaria e Farol por meio de uma operadora (`provedora`, `AS 64501` no caso simulado do Contratempo), o núcleo do provedor não consegue carregar as rotas privadas de milhares de clientes em cada roteador de trânsito. O MPLS (Multiprotocol Label Switching, RFC 3031) resolve isso desacoplando o encaminhamento interno da consulta IP completa: a borda empilha rótulos curtos e o núcleo só troca números fixos. O Segment Routing (RFC 8402) leva o mesmo conceito adiante eliminando o estado por túnel no meio da rede.",
    subtopics: [
      {
        id: "rd-mpls-e-segment-routing--rotulo-32-bits-e-operacoes",
        text: "Cabeçalho MPLS de 32 bits entre L2 e L3 (Label de 20 bits, Traffic Class de 3 bits, Bottom of Stack S de 1 bit e TTL de 8 bits) e as três operações no plano de dados: `push` na borda de entrada (LER — Label Edge Router / PE — Provider Edge), `swap` no núcleo (LSR — Label Switch Router / P — Provider) e `pop` na saída",
      },
      {
        id: "rd-mpls-e-segment-routing--nucleo-bgp-free-e-ldp",
        text: "Distribuição de rótulos com LDP (Label Distribution Protocol) guiada pelo IGP (OSPF ou IS-IS) para criar um núcleo livre de BGP (BGP-free core), onde os roteadores P conhecem apenas loopbacks dos PEs",
      },
      {
        id: "rd-mpls-e-segment-routing--php-penultimate-hop-popping",
        text: "Penultimate Hop Popping (PHP): por que o roteador de saída anuncia o rótulo especial `Implicit Null` (valor 3) para que o penúltimo salto remova o rótulo de transporte e evite dupla consulta na borda final",
      },
      {
        id: "rd-mpls-e-segment-routing--l3vpn-rfc4364-pilha-dois-rotulos",
        text: "MPLS L3VPN (RFC 4364): papel dos roteadores CE (Customer Edge, borda do cliente), PE e P, troca de rotas privadas via MP-BGP VPNv4/VPNv6 entre PEs e a pilha de dois rótulos no fio (rótulo externo de transporte até o PE remoto + rótulo interno de serviço indicando a VRF do cliente)",
      },
      {
        id: "rd-mpls-e-segment-routing--limites-ldp-e-rsvp-te",
        text: "Limitações operacionais de LDP (segue apenas o menor custo IGP, sem engenharia de tráfego) e RSVP-TE (exige manter estado de reserva em cada roteador do núcleo, dificultando escala e convergência)",
      },
      {
        id: "rd-mpls-e-segment-routing--segment-routing-sr-mpls",
        text: "Arquitetura Segment Routing (RFC 8402) em modo SR-MPLS: o roteador de origem codifica o caminho como uma lista ordenada de instruções (SIDs — Prefix-SID global e Adjacency-SID local) propagadas diretamente por extensões do IS-IS ou OSPF, dispensando LDP e RSVP",
      },
      {
        id: "rd-mpls-e-segment-routing--srv6-e-ti-lfa",
        text: "Evolução para SRv6 (segmentos expressos como endereços IPv6 de 128 bits com cabeçalho SRH — Segment Routing Header) e proteção contra falhas com TI-LFA (Topology-Independent Loop-Free Alternate), garantindo desvio pré-calculado em dezenas de milissegundos",
      },
      {
        id: "rd-mpls-e-segment-routing--lab-ldp-frr-e-mtu",
        text: "Laboratório prático no FRRouting (`ldpd` + módulo `mpls_router` no kernel Linux) e cuidado com MTU: cada rótulo MPLS soma 4 bytes ao quadro, exigindo atenção em pilhas profundas de Segment Routing",
      },
    ],
    tools: [
      "FRRouting (`ldpd`, `ospfd`/`isisd`, `bgpd`) com módulos MPLS do kernel Linux (`mpls_router`, `mpls_iptunnel`)",
      "`ip -M route show` e `vtysh -c 'show mpls table'` (comandos Linux)",
      "Wireshark para inspecionar a pilha de rótulos MPLS (flag Bottom of Stack `S=0` e `S=1`)",
      "Containerlab para montar o mini-backbone CE–PE1–P–PE2–CE",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 3031: Multiprotocol Label Switching Architecture",
        url: "https://www.rfc-editor.org/info/rfc3031",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 4364: BGP/MPLS IP Virtual Private Networks (VPNs)",
        url: "https://www.rfc-editor.org/info/rfc4364",
        free: true,
        lang: "en",
        note: "Base do serviço L3VPN oferecido por operadoras.",
      },
      {
        kind: "especificacao",
        title: "RFC 8402: Segment Routing Architecture",
        url: "https://www.rfc-editor.org/info/rfc8402",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting: documentação do daemon LDP (`ldpd`)",
        url: "https://docs.frrouting.org/en/latest/ldpd.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Rótulos MPLS mudam a cada salto e confundem quem tenta acompanhar o caminho de cabeça. Peça à IA para montar a tabela de encaminhamento por rótulos salto a salto (LFIB — Label Forwarding Information Base) de `CE1 -> PE1 -> P -> PE2 -> CE2` mostrando qual rótulo entra, qual sai e o valor do bit `S`, depois confira comparando com uma captura Wireshark.",
      prompt:
        "Quero verificar meu entendimento de uma pilha MPLS L3VPN conectando duas unidades do Contratempo (`matriz` e `farol`) através da operadora simulada (`PE1`, `P1`, `PE2`).\n\nDados do laboratório:\n- Prefixo da Matriz atrás de `PE1`: [ex.: 10.40.10.0/24]\n- Prefixo do Farol atrás de `PE2`: [ex.: 10.42.10.0/24]\n- Rótulo de transporte LDP alocado por `P1` para loopback de `PE2`: [ex.: 1020]\n- Rótulo de transporte LDP anunciado por `PE2` para sua própria loopback: [Implicit Null 3 ou número]\n- Rótulo de serviço VPNv4 anunciado por `PE2` para `10.42.10.0/24`: [ex.: 2042]\n\nMonte uma tabela salto a salto para um pacote de `10.40.10.11` para `10.42.10.11`:\n1. Enlace `CE1 -> PE1`: cabeçalho no fio (com ou sem rótulo).\n2. Enlace `PE1 -> P1`: pilha exata (topo, fundo, bit `S` de cada rótulo) e operação feita por `PE1`.\n3. Enlace `P1 -> PE2`: operação feita por `P1` (considerando PHP) e pilha restante.\n4. Enlace `PE2 -> CE2`: como `PE2` descobre a VRF correta sem consultar a tabela global.\n5. Explique em um parágrafo o que mudaria na sinalização se trocássemos LDP por SR-MPLS com Prefix-SID.",
    },
    challenge:
      "Monte no Containerlab uma topologia linear de cinco nós (`ce-matriz` — `pe1` — `p1` — `pe2` — `ce-farol`) rodando FRR com OSPF e `ldpd` no núcleo e MP-BGP VPNv4 entre `pe1` e `pe2` (sem BGP no roteador `p1`). Prove que `ce-matriz` (`10.40.10.11`) alcança `ce-farol` (`10.42.10.11`) mesmo sem que `p1` possua rota para `10.40.10.0/24` ou `10.42.10.0/24`. Entregue: saída de `show ip route` em `p1` (provando núcleo livre de rotas do cliente), saída de `show mpls table` nos três nós do núcleo e captura `tshark` mostrando dois rótulos entre `pe1` e `p1` e apenas um rótulo entre `p1` e `pe2` após o PHP.",
    mastery: [
      "Identifica os campos do cabeçalho MPLS de 32 bits e descreve as operações `push`, `swap` e `pop` com PHP.",
      "Explica por que uma MPLS L3VPN usa pilha de dois rótulos e como o núcleo P encaminha sem conhecer rotas dos clientes.",
      "Compara LDP, RSVP-TE e Segment Routing (SR-MPLS/SRv6) em complexidade de estado no núcleo e engenharia de tráfego.",
      "Lê uma tabela LFIB (`show mpls table`) e diagnostica perda de sinalização LDP ou incompatibilidade de MTU.",
    ],
    selfCheck: [
      {
        question:
          "Por que o roteador P do núcleo consegue entregar um pacote da `vrf-producao` do Contratempo até o PE remoto sem ter nenhuma rota para `10.40.0.0/16`?",
        answer:
          "Porque o `PE1` coloca no topo da pilha o rótulo de transporte associado ao endereço de loopback do `PE2` remoto (aprendido via LDP ou Segment Routing). O roteador `P` olha exclusivamente esse rótulo externo na sua LFIB, faz `swap` ou `pop` (PHP) e encaminha em direção ao `PE2`, sem nunca inspecionar o rótulo interno de VRF nem o cabeçalho IP privado do cliente.",
      },
      {
        question:
          "Qual é a principal simplificação operacional do Segment Routing em relação à combinação clássica de LDP + RSVP-TE?",
        answer:
          "No Segment Routing, não existem protocolos extras de sinalização de rótulos nem estado por túnel guardado nos roteadores intermediários. Os segmentos (Prefix-SIDs e Adjacency-SIDs) são distribuídos pelo próprio IGP (IS-IS ou OSPF), e o caminho desejado é gravado como uma pilha de rótulos (ou endereços IPv6 no SRv6) diretamente no pacote na borda de entrada.",
      },
    ],
  }),

  defineTopic("rd-redes-em-nuvem-e-hibridas", {
    summary:
      "Projetar endereçamento CIDR, tabelas de rotas, filtragem, trânsito entre VPCs e conectividade híbrida com BGP sobre VPN IPsec ou enlaces dedicados, tratando a nuvem estritamente como mais um domínio de roteamento.",
    why: "Incidentes recorrentes em ambientes híbridos costumam nascer de tratar uma VPC na nuvem como uma ilha isolada em vez de integrá-la ao plano de endereçamento e roteamento corporativo. Se alguém cria uma VPC usando `10.40.0.0/16`, exatamente o bloco da Matriz fictícia do Contratempo, fechar uma VPN ou enlace dedicado se torna um quebra-cabeça de NAT duplo e rotas quebradas. Dominar as diferenças reais da malha em nuvem — ausência de camada 2 tradicional, tabelas de rotas gerenciadas, trânsito não transitivo e BGP híbrido — permite integrar o on-premises à nuvem com previsibilidade.",
    subtopics: [
      {
        id: "rd-redes-em-nuvem-e-hibridas--plano-cidr-sem-colisao",
        text: "Alocação CIDR para VPC/VNet integrada ao plano corporativo: reservar blocos sumarizáveis e livres de colisão (ex.: `10.44.0.0/16` na nuvem do Contratempo, separado de `10.40/16` a `10.42/16`) e sub-redes por zona de disponibilidade respeitando IPs reservados pelo provedor",
      },
      {
        id: "rd-redes-em-nuvem-e-hibridas--tabelas-rotas-igw-natgw",
        text: "Roteamento na VPC: sub-rede pública (rota `0.0.0.0/0` para Internet Gateway com IP público associado) versus sub-rede privada (saída controlada via NAT Gateway), e como o provedor aplica Longest Prefix Match sem acesso direto ao plano de controle físico",
      },
      {
        id: "rd-redes-em-nuvem-e-hibridas--sg-stateful-vs-nacl-stateless",
        text: "Filtragem de pacotes na nuvem: na AWS, Security Groups (stateful, aplicados na interface de rede, apenas regras de permissão) complementam Network ACLs (stateless, na borda da sub-rede, com regras numeradas de permissão e negação exigindo cuidado com portas efêmeras de retorno); já Azure NSGs e Google Cloud VPC Firewall Rules são stateful e aceitam regras de permissão e negação por prioridade",
      },
      {
        id: "rd-redes-em-nuvem-e-hibridas--ausencia-l2-nativo",
        text: "O que não existe na rede virtual de nuvem: por que não há broadcast L2 real, multicast nativo, VRRP tradicional nem promiscuous mode de switch físico, e como o SDN do provedor intercepta ARP e encaminha pacotes em camada 3",
      },
      {
        id: "rd-redes-em-nuvem-e-hibridas--peering-vs-transit-gateway",
        text: "Interconexão entre múltiplas VPCs: VPC Peering ponto a ponto (não transitivo — se A fala com B e B fala com C, A não alcança C) versus topologia hub-and-spoke com Transit Gateway, Virtual WAN ou Network Connectivity Center para centralizar rotas e inspeção",
      },
      {
        id: "rd-redes-em-nuvem-e-hibridas--vpn-ipsec-bgp-hibrido",
        text: "Conectividade híbrida via VPN IPsec site-to-site com BGP dinâmico: dois túneis redundantes por conexão, blocos link-local `/30` na faixa `169.254.0.0/16` para a sessão eBGP, ajuste de MSS clamping para evitar buraco negro de MTU e controle de preferência via `AS_PATH` ou `LOCAL_PREF`",
      },
      {
        id: "rd-redes-em-nuvem-e-hibridas--direct-connect-e-interconnect",
        text: "Enlaces dedicados privados (AWS Direct Connect, Google Cloud Interconnect, Azure ExpressRoute): conexão física em ponto de presença (colocation), VIF (Virtual Interface, na terminologia da AWS Direct Connect) privada ou de trânsito com 802.1Q + eBGP, latência determinística e por que ainda se recomenda backup via VPN IPsec com failover automático",
      },
      {
        id: "rd-redes-em-nuvem-e-hibridas--roteamento-assimetrico-e-dns-hibrido",
        text: "Armadilhas clássicas em redes híbridas: roteamento assimétrico entre dois túneis quebrando firewalls stateful na borda da Matriz, limites de rotas por tabela na nuvem exigindo sumarização na saída do Contratempo e encaminhamento DNS split-horizon entre zonas privadas",
      },
    ],
    tools: [
      "Documentação e diagramas de tabela de rotas de AWS VPC, Google Cloud VPC e Azure Virtual Network",
      "Containerlab com FRR + strongSwan simulando a borda híbrida do Contratempo (`AS 64500`) fechando eBGP sobre dois túneis `/30` em `169.254.0.0/16`",
      "`ip route`, `vtysh -c 'show bgp ipv4 unicast'` e `tcpdump` para validar failover e simetria",
      "Calculadora ou script Python `ipaddress` para garantir ausência de sobreposição CIDR",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "AWS: What is Amazon VPC?",
        url: "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud: VPC network overview",
        url: "https://cloud.google.com/vpc/docs/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft Learn: O que é a Rede Virtual do Azure (VNet)?",
        url: "https://learn.microsoft.com/pt-br/azure/virtual-network/virtual-networks-overview",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "RFC 4271: A Border Gateway Protocol 4 (BGP-4)",
        url: "https://www.rfc-editor.org/info/rfc4271",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para auditar matrizes de rotas entre múltiplas VPCs e o ambiente local procurando colisões de CIDR, caminhos não transitivos em peering e falhas de retorno em Network ACLs. Nunca envie IDs reais de conta, IPs públicos produtivos ou chaves pré-compartilhadas.",
      prompt:
        "Estou revisando o desenho de rede híbrida conectando o Contratempo (`10.40.0.0/16`, `AS 64500`) a duas VPCs na nuvem sem usar serviços pagos de computação.\n\nPlano proposto:\n- VPC Produção: CIDR [ex.: 10.44.0.0/16], sub-redes [liste]\n- VPC Homologação: CIDR [ex.: 10.45.0.0/16], sub-redes [liste]\n- Interconexão entre VPCs: [Peering ou Transit Gateway]\n- Conexão híbrida com a Matriz: [ex.: Direct Connect principal + VPN IPsec backup via eBGP]\n- Política de retorno na borda local: [firewall stateful ativo-passivo ou ativo-ativo]\n\nFaça uma auditoria estritamente de rede:\n1. Verifique se existe sobreposição de CIDR ou oportunidade de sumarização para reduzir entradas na tabela da nuvem.\n2. Aponte se há risco de tráfego falhar por falta de transitividade ou rota de retorno ausente nas sub-redes.\n3. Indique exatamente qual atributo BGP (`AS_PATH` prepending, `MED` ou `LOCAL_PREF`) garante que tanto a ida quanto a volta prefiram o enlace dedicado e desviem para a VPN apenas em queda.\n4. Liste duas causas comuns de queda silenciosa em Network ACLs stateless quando o tráfego cruza a VPN.",
    },
    challenge:
      "Sem precisar criar conta paga em nuvem, simule a conectividade híbrida do Contratempo no Containerlab: um roteador `matriz-gw` (`AS 64500`, anunciando o sumarizado `10.40.0.0/16`) ligado a um roteador `nuvem-vgw` (`AS 64512`, anunciando `10.44.0.0/16`) por dois túneis (um representando enlace dedicado e outro backup IPsec/GRE) usando endereços `/30` em `169.254.10.0/30` e `169.254.10.4/30`. Configure BGP para que ida e volta trafeguem de forma simétrica pelo caminho principal e façam failover automático ao derrubar o túnel primário. Entregue: plano CIDR sem sobreposição, diagrama de tabelas de rotas da VPC simulada, configs FRR e prova de simetria antes e após o failover.",
    mastery: [
      "Planeja blocos CIDR para VPCs sem colisão com redes locais e sumariza anúncios para respeitar limites de tabela.",
      "Diferencia filtragem stateful (como AWS Security Groups, Azure NSGs e GCP VPC Firewall Rules) de stateless (AWS Network ACLs), explicando o impacto das portas efêmeras.",
      "Escolhe entre VPC Peering e Transit Gateway considerando transitividade, número de VPCs e inspeção centralizada.",
      "Projeta failover simétrico entre enlace dedicado e VPN IPsec usando atributos BGP e ajuste de MTU/MSS.",
    ],
    selfCheck: [
      {
        question:
          "Você conectou a Matriz à VPC-A via VPN com BGP e fechou um VPC Peering entre VPC-A e VPC-B. Por que hosts da Matriz não alcançam a VPC-B?",
        answer:
          "Porque o VPC Peering não é transitivo: a VPC-A não encaminha pacotes vindos de sua VPN/gateway híbrido para a VPC-B através do peering. Para ter roteamento transitivo centralizado entre a rede local e várias VPCs, é necessário usar um hub de trânsito (como Transit Gateway) ou fechar conexões dedicadas diretamente com cada VPC.",
      },
      {
        question:
          "Uma regra de entrada numa Network ACL da AWS libera TCP na porta 443 de `10.40.10.0/24` para a sub-rede na nuvem, mas a conexão HTTPS nunca completa. Qual regra costuma estar faltando?",
        answer:
          "A regra de saída para a faixa de portas efêmeras TCP (por exemplo, `1024-65535`) de volta para `10.40.10.0/24`. Diferente de firewalls stateful (como Security Groups da AWS, NSGs do Azure ou VPC Firewall Rules do GCP), a Network ACL da AWS é stateless e avalia o pacote de retorno separadamente; sem permitir a porta efêmera de destino escolhida pelo cliente, a resposta do servidor é descartada na borda da sub-rede.",
      },
    ],
  }),

  defineTopic("rd-redes-de-conteineres-e-ebpf", {
    summary:
      "Rastrear o plano de dados de rede dentro do kernel Linux em contêineres: namespaces de rede, pares veth, modelos CNI overlay versus BGP nativo e filtragem programável de pacotes com eBPF, XDP e Cilium.",
    why: "Quando uma aplicação migra para contêineres, o pacote não deixa de obedecer a Ethernet, ARP, roteamento e firewall — ele apenas atravessa interfaces virtuais e tabelas do kernel Linux em microssegundos. Quem enxerga a rede do cluster como uma caixa-preta trava assim que surge perda de pacotes entre nós, sobrecarga de NAT em milhares de regras `iptables` ou latência extra por duplo encapsulamento. Compreender `netns`, `veth`, CNI e o desvio programável com eBPF/XDP traz o engenheiro de redes de volta ao controle do plano de dados.",
    subtopics: [
      {
        id: "rd-redes-de-conteineres-e-ebpf--netns-veth-e-bridge",
        text: "Blocos básicos do plano de dados no Linux: namespaces de rede (`ip netns`) com pilha IP e tabela de rotas próprias, pares `veth` atuando como cabo virtual entre o contêiner e o host, e comutação local via Linux bridge ou roteamento direto `/32` (comandos exclusivos do Linux)",
      },
      {
        id: "rd-redes-de-conteineres-e-ebpf--modelo-rede-kubernetes-e-cni",
        text: "Contrato de rede de contêineres e CNI (Container Network Interface): cada Pod recebe um IP roteável único sem NAT entre Pods, e o plugin CNI é invocado na criação/remoção para conectar a `veth`, alocar IP (IPAM — gestão de endereços IP) e programar rotas no nó",
      },
      {
        id: "rd-redes-de-conteineres-e-ebpf--cni-overlay-vs-bgp-nativo",
        text: "Troca de arquitetura no CNI: modo overlay (VXLAN ou Geneve sobre qualquer rede existente, pagando overhead de MTU e CPU de encapsulamento) versus roteamento nativo com BGP anunciando prefixos de Pods diretamente para os switches leaf da fábrica spine-leaf",
      },
      {
        id: "rd-redes-de-conteineres-e-ebpf--gargalo-iptables-e-conntrack",
        text: "Por que o encaminhamento de serviços via listas lineares de `iptables` degrada quando o número de regras chega a milhares: travessia sequencial por pacote, disputa em locks do `conntrack` e custo de reescrever a tabela inteira a cada mudança de endpoint",
      },
      {
        id: "rd-redes-de-conteineres-e-ebpf--ebpf-no-plano-de-dados",
        text: "eBPF (extended Berkeley Packet Filter) aplicado a redes: programas verificados pelo kernel e compilados via JIT anexados a ganchos `tc` e sockets que consultam mapas hash em tempo constante O(1), substituindo cadeias longas de regras e encurtando o caminho do pacote",
      },
      {
        id: "rd-redes-de-conteineres-e-ebpf--xdp-express-data-path",
        text: "XDP (eXpress Data Path): execução de filtros eBPF diretamente no driver da placa de rede antes mesmo de o kernel alocar a estrutura `sk_buff`, permitindo descartar (`XDP_DROP`), redirecionar (`XDP_REDIRECT`) ou balancear pacotes em taxas de milhões por segundo",
      },
      {
        id: "rd-redes-de-conteineres-e-ebpf--cilium-identidade-e-politicas",
        text: "Cilium sob o olhar de redes: políticas L3/L4 baseadas em identidade numérica desacoplada do IP transitório do contêiner, substituição de `kube-proxy` por balanceamento eBPF (incluindo suporte a DSR) e integração BGP nativa com o top-of-rack",
      },
      {
        id: "rd-redes-de-conteineres-e-ebpf--observabilidade-de-fluxos-hubble",
        text: "Depuração do caminho virtual: capturar pacotes simultaneamente na `veth` do host e na interface física com `tcpdump`, inspecionar mapas/rotas por namespace e usar fluxos de eventos (como o Hubble no Cilium) para identificar exatamente qual política descartou um pacote",
      },
    ],
    tools: [
      "`ip netns`, `ip link add type veth` e `bridge` no kernel Linux (não disponíveis no PowerShell do Windows)",
      "`tcpdump -i any` e `ip -n <ns> route` para rastrear o pacote dentro e fora do namespace",
      "`bpftool` para listar programas eBPF/XDP anexados às interfaces",
      "Cilium (plano de dados eBPF/CNI) e documentação do Hubble",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual Linux: ip-netns(8)",
        url: "https://man7.org/linux/man-pages/man8/ip-netns.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "eBPF.io: What is eBPF?",
        url: "https://ebpf.io/what-is-ebpf/",
        free: true,
        lang: "en",
        note: "Visão técnica dos ganchos de rede `tc`, sockets e XDP no kernel.",
      },
      {
        kind: "documentacao",
        title: "Cilium: documentação oficial",
        url: "https://docs.cilium.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: Cluster Networking",
        url: "https://kubernetes.io/docs/concepts/cluster-administration/networking/",
        free: true,
        lang: "en",
        note: "Define o contrato de rede que todo plugin CNI precisa cumprir.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para desenhar o diagrama exato das interfaces (`eth0` no namespace, `veth` no host, `bridge`, `vxlan` ou rota BGP) e confirmar onde o NAT ou o filtro eBPF atua. Exija sempre os comandos de inspeção correspondentes para checar no seu kernel Linux.",
      prompt:
        "Construí manualmente uma rede de contêineres no Linux com dois namespaces (`ns-a` em `10.40.80.11/24` e `ns-b` em `10.40.80.12/24`) ligados por pares `veth` a uma bridge `br-cni` (`10.40.80.1/24`), e os pacotes chegam até a bridge mas não alcançam a sub-rede externa `10.40.10.0/24`.\n\nSaídas coletadas no host Linux:\n`ip -n ns-a route`:\n[cole aqui]\n`sysctl net.ipv4.ip_forward`:\n[cole aqui]\n`ip link show master br-cni`:\n[cole aqui]\nRegras de firewall/nftables ou estado de `bridge-nf-call-iptables`:\n[cole aqui]\n\nResponda como engenheiro de redes focado no plano de dados:\n1. Trace o caminho exato do pacote da `eth0` de `ns-a` até a interface física do host, indicando onde ocorre troca de MAC e consulta FIB.\n2. Aponte a causa provável da falha entre `ip_forward`, rota padrão ausente no namespace, retorno faltando no roteador externo ou filtro `nftables` na cadeia `forward`.\n3. Explique o que mudaria nesse trajeto se trocássemos a bridge + NAT por um CNI Cilium em modo roteamento nativo com BGP falando com o `leaf1`.\n4. Dê um comando `tcpdump` específico para confirmar em qual interface o pacote para.",
    },
    challenge:
      "Numa máquina ou VM Linux (sem precisar subir um cluster Kubernetes inteiro), recrie na mão o plano de dados de um CNI usando apenas `iproute2`: crie dois namespaces (`ns-estudo1` e `ns-estudo2`), conecte cada um via par `veth` a uma bridge `br-lab` com IP `10.40.80.1/24`, habilite roteamento no host para alcançar uma terceira rede simulada `10.40.81.0/24` em outro namespace roteador (`ns-gw`) sem usar MASQUERADE. Depois compare, num quadro técnico de uma página, esse caminho tradicional via bridge/netfilter com o encaminhamento direto via eBPF (`tc`/XDP) e CNI BGP. Entregue o script shell idempotente, a saída de `ip -n ... route`, a captura `tcpdump` na `veth` e o quadro comparativo.",
    mastery: [
      "Constrói conectividade entre namespaces Linux com pares `veth`, bridges e roteamento L3 sem depender de Docker.",
      "Compara CNI em modo overlay (VXLAN/Geneve) e modo roteamento nativo BGP avaliando MTU, visibilidade e requisitos do underlay.",
      "Explica por que mapas hash em eBPF e o gancho XDP no driver superam listas lineares de `iptables` sob alta carga.",
      "Rastreia pacotes perdidos entre um contêiner e a rede física inspecionando `veth`, rotas do namespace e contadores de descarte.",
    ],
    selfCheck: [
      {
        question:
          "Por que o XDP consegue descartar pacotes maliciosos muito mais rápido do que uma regra `drop` no `nftables`?",
        answer:
          "Porque o programa XDP roda diretamente no driver da placa de rede, no momento em que o quadro chega ao anel de recepção, antes de o kernel alocar e preencher a estrutura `sk_buff` ou percorrer a pilha TCP/IP e o `conntrack`. O `nftables` só atua bem mais tarde, quando o kernel já gastou ciclos de CPU e memória preparando o pacote.",
      },
      {
        question:
          "Quando vale a pena usar um CNI com roteamento nativo BGP em vez de um CNI overlay com VXLAN?",
        answer:
          "Quando você controla os switches top-of-rack (como na fábrica spine-leaf do Contratempo) e quer eliminar o overhead de 50 bytes de encapsulamento, simplificar capturas de rede (os IPs dos Pods ficam visíveis diretamente no fio) e aproveitar o ECMP do underlay sem encapsular duas vezes. Se a rede física for gerenciada por terceiros ou não aceitar anúncios BGP dos nós, o modo overlay é mais prático.",
      },
    ],
  }),
];
