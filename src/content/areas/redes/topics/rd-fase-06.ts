import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_06: Topic[] = [
  defineTopic("rd-rotas-estaticas-e-distancia", {
    summary:
      "Configurar rotas estáticas, rotas `blackhole` âncora e rotas flutuantes por distância administrativa, diferenciando RIB de FIB e aplicando roteamento por política (`ip rule`) no Linux.",
    why: "Mesmo redes com OSPF e BGP dependem de rotas estáticas bem feitas: âncoras `blackhole` evitam loops em blocos sumarizados, rotas flutuantes seguram enlaces de contingência e políticas de origem (`ip rule`) separam tráfego de gerência do tráfego de produção. No anel do Contratempo, entender como o daemon `zebra` escolhe entre várias fontes na RIB antes de programar a FIB do kernel impede desvios inesperados após uma queda.",
    subtopics: [
      {
        id: "rd-rotas-estaticas-e-distancia--proximo-salto-vs-interface-de-saida",
        text: "Rota estática por endereço de próximo salto (`via 10.40.254.1`) versus por interface de saída (`dev eth1`): por que apontar só interface em Ethernet multiacesso dispara ARP para cada destino e depende de Proxy ARP",
      },
      {
        id: "rd-rotas-estaticas-e-distancia--rota-blackhole-e-prevencao-de-loop",
        text: "Rotas `blackhole` (`Null0`): descarte silencioso de sub-redes não usadas dentro de um agregado anunciado (`10.40.0.0/16` em `matriz`), impedindo que pacotes devolvam para a rota padrão em loop infinito",
      },
      {
        id: "rd-rotas-estaticas-e-distancia--rotas-flutuantes-e-distancia-administrativa",
        text: "Distância administrativa (AD) como critério de preferência entre protocolos (conectada 0, estática 1, eBGP 20, OSPF 110, IS-IS 115, iBGP 200 no FRR) e uso de rota estática flutuante com AD alta (ex.: 200) para contingência",
      },
      {
        id: "rd-rotas-estaticas-e-distancia--rib-vs-fib-no-frr-e-linux",
        text: "Separação entre RIB (Routing Information Base gerenciada pelo `zebra`, guardando candidatas de todos os protocolos) e FIB (Forwarding Information Base programada no kernel Linux e lida com `ip route show`)",
      },
      {
        id: "rd-rotas-estaticas-e-distancia--resolucao-recursiva-de-next-hop",
        text: "Busca recursiva de próximo salto: quando o `next-hop` de uma rota não está diretamente conectado, o roteador resolve o caminho até ele na própria RIB — e o que acontece se essa rota recursiva sumir",
      },
      {
        id: "rd-rotas-estaticas-e-distancia--pbr-e-multiplas-tabelas-ip-rule",
        text: "Policy-Based Routing (PBR) no Linux com `ip rule` e tabelas alternativas em `/etc/iproute2/rt_tables`: encaminhar por IP de origem, interface de entrada ou marca de firewall (`fwmark`) em vez de olhar só o destino",
      },
      {
        id: "rd-rotas-estaticas-e-distancia--armadilhas-de-rota-flutuante-em-ethernet",
        text: "Por que uma rota estática flutuante não assume quando a falha está depois de um switch intermediário (interface física segue `UP`), exigindo rastreamento com BFD ou protocolo dinâmico",
      },
      {
        id: "rd-rotas-estaticas-e-distancia--verificacao-de-caminho-com-ip-route-get",
        text: "Validação determinística do encaminhamento real com `ip route get <destino> from <origem>` e `show ip route` no `vtysh`, cruzando prefixo mais longo, AD e regra PBR antes de culpar o firewall",
      },
    ],
    tools: [
      "FRRouting (`vtysh` e daemon `zebra`) em Containerlab",
      "`ip route`, `ip route get` e `ip rule` (`iproute2`) no Linux",
      "`tcpdump` para comprovar o enlace escolhido e ausência de loop",
      "Script simples de teste derrubando enlace (`ip link set dev ... down`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FRRouting Documentation — Zebra (RIB, rotas estáticas e distância administrativa)",
        url: "https://docs.frrouting.org/en/latest/zebra.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages — ip-rule(8): routing policy database management",
        url: "https://man7.org/linux/man-pages/man8/ip-rule.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages — ip-route(8): routing table management",
        url: "https://man7.org/linux/man-pages/man8/ip-route.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Routing",
        url: "https://book.systemsapproach.org/internetworking/routing.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traçar como o kernel Linux avalia uma pilha de regras `ip rule` somada à RIB do `zebra` e caçar loops de roteamento quando falta rota `blackhole`. Teste sempre cada previsão com `ip route get` no laboratório.",
      prompt:
        "Analise o roteamento de `matriz` no anel Contratempo e encontre possíveis loops ou rotas sombra.\n\nSaída de `show ip route` no FRR (sem endereços reais):\n[cole aqui]\nSaída de `ip rule show` e tabelas extras do Linux:\n[cole aqui]\nObjetivo operacional: [ex.: VLAN 20 `visita` sai pelo enlace `matriz-farol` enquanto VLAN 10 `sala` usa `matriz-olaria`, com fallback automático se um enlace cair]\n\nResponda:\n1. Em qual ordem `ip rule` e prefixo mais longo decidem o próximo salto para um pacote de `10.40.20.11` rumo a `10.42.10.11`;\n2. Onde uma rota `blackhole` é necessária para impedir ping-pong de TTL quando um prefixo não alocado é acessado;\n3. Qual comando `ip route get` e qual queda simulada devo executar para comprovar que a rota flutuante assume como esperado.",
    },
    challenge:
      "Suba o triângulo `matriz`, `olaria` e `farol` no Containerlab usando os `/31` do Contratempo (`10.40.254.0/31`, `.2/31`, `.4/31`). Em `matriz`, crie rota estática principal para `10.42.10.0/24` via `farol` (AD padrão) e rota flutuante via `olaria` (AD 200), adicione uma `blackhole` para `10.40.0.0/16` e crie uma regra `ip rule` enviando a VLAN 20 `visita` por uma tabela separada via `olaria`. Derrube o enlace `matriz`–`farol`, comprove a troca com `ip route get` e `show ip route` no `vtysh` e entregue o relatório com os comandos e saídas.",
    mastery: [
      "Explica a diferença entre RIB e FIB e prevê qual rota vence combinando prefixo mais longo e distância administrativa.",
      "Justifica o uso de rota `blackhole` para impedir loops de roteamento em prefixos sumarizados.",
      "Configura e depura rotas flutuantes e reconhece quando a falha indireta exige BFD ou IGP.",
      "Cria e testa regras PBR com `ip rule` e múltiplas tabelas no Linux usando `ip route get`.",
    ],
    selfCheck: [
      {
        question:
          "Uma rota OSPF para `10.42.10.0/24` (AD 110) e uma estática para `10.42.0.0/16` (AD 1) coexistem em `matriz`. Qual vence para `10.42.10.11`?",
        answer:
          "Vence a rota OSPF `10.42.10.0/24`. A distância administrativa só desempata rotas para o exatamente mesmo prefixo e comprimento de máscara; na decisão de encaminhamento, o prefixo mais específico (`/24` sobre `/16`) prevalece sempre, independentemente da AD.",
      },
      {
        question:
          "Por que adicionar `ip route 10.40.0.0/16 blackhole` em `matriz` evita um loop quando `matriz` tem rota padrão apontando para `olaria`?",
        answer:
          "Se alguém pingar `10.40.99.5` (sub-rede inexistente dentro do `/16` da matriz), `olaria` encaminha para `matriz` pelo resumo `10.40.0.0/16`. Sem a rota `blackhole`, `matriz` devolveria o pacote para `olaria` pela rota `0.0.0.0/0`, criando ping-pong até o TTL zerar.",
      },
      {
        question:
          "Por que uma rota estática flutuante via `olaria` pode nunca ativar se `matriz` e `farol` estiverem ligados por um switch L2 e o cabo cair do lado de `farol`?",
        answer:
          "A porta Ethernet de `matriz` continua recebendo sinal elétrico do switch e permanece em estado `UP`, portanto o kernel mantém a rota principal ativa enviando pacotes para o vazio. Sem BFD ou protocolo de roteamento dinâmico checando a ponta remota, a rota flutuante não assume.",
      },
    ],
  }),

  defineTopic("rd-ospf-fundamentos-e-adjacencia", {
    summary:
      "Configurar e depurar OSPF em área única (RFC 2328), dominando a máquina de estados de adjacência, tipos de rede, eleição DR/BDR, custo por banda de referência, LSAs 1 e 2 e `passive-interface`.",
    why: "No anel do Contratempo (`matriz`, `olaria` e `farol`), gerenciar rotas estáticas vira fonte constante de erros toda vez que nasce uma nova VLAN. O OSPF automatiza o cálculo do melhor caminho com o algoritmo de Dijkstra, mas basta uma MTU divergente ou uma máscara trocada para a vizinhança travar em `ExStart` ou `Init`. Saber ler a LSDB e cada transição de estado transforma o diagnóstico de tentativa e erro em leitura direta.",
    subtopics: [
      {
        id: "rd-ospf-fundamentos-e-adjacencia--link-state-lsdb-e-dijkstra",
        text: "Modelo link-state (RFC 2328): em vez de repassar tabelas prontas, cada roteador inunda o mapa de enlaces em LSAs para que todos na mesma área possuam uma LSDB idêntica e rodem Dijkstra (SPF) de forma independente",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--estados-de-vizinhanca-down-a-full",
        text: "Máquina de estados OSPF (`Down`, `Init`, `2-Way`, `ExStart`, `Exchange`, `Loading`, `Full`): o que é trocado em cada passo (`Hello`, `DBD`, `LSR`, `LSU`, `LSAck`) e por que `2-Way` é normal entre dois `DROTHER`",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--diagnostico-de-travamentos",
        text: "Causas clássicas de adjacência travada: `Hello`/`Dead` diferentes, ID de área trocado, máscara divergente em enlace broadcast, MTU desigual prendendo em `ExStart`, tipo de rede incompatível ou falha de autenticação",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--tipos-de-rede-p2p-vs-broadcast",
        text: "Tipos de rede OSPF: `broadcast` (padrão em Ethernet, com eleição de DR/BDR e atraso de espera inicial) versus `ip ospf network point-to-point` nos enlaces `/31` do anel Contratempo para convergir rápido sem DR",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--eleicao-dr-bdr-e-multicasts",
        text: "Eleição de DR e BDR por prioridade e Router ID sem preempção (para evitar recalculo desnecessário), uso de `224.0.0.5` (AllSPFRouters) e `224.0.0.6` (AllDRouters) reduzindo adjacências em segmentos compartilhados",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--custo-e-banda-de-referencia",
        text: "Cálculo de custo OSPF (`reference-bandwidth / interface-bandwidth`): a armadilha do padrão histórico de 100 Mbps que atribui custo 1 igual a enlaces de 100M, 1G e 10G, e o ajuste uniforme com `auto-cost reference-bandwidth 100000`",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--lsas-tipo-1-e-tipo-2",
        text: "Anatomia dos LSAs intra-área: LSA Tipo 1 (Router LSA, originado por cada roteador listando seus enlaces e custos) e LSA Tipo 2 (Network LSA, gerado pelo DR descrevendo o segmento multiacesso)",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--router-id-estavel-e-loopback",
        text: "Escolha determinística do `ospf router-id` alinhada à loopback (`10.40.255.1` em `matriz`, `10.41.255.1` em `olaria`, `10.42.255.1` em `farol`) evitando quedas de processo por colisão ou troca de interface física",
      },
      {
        id: "rd-ospf-fundamentos-e-adjacencia--passive-interface-em-vlans-de-acesso",
        text: "Uso de `passive-interface default` liberando apenas os enlaces entre roteadores: anuncia os prefixos das VLANs `sala`, `visita` e `midia` no OSPF sem emitir `Hello` nem aceitar adjacências indevidas de hosts",
      },
    ],
    tools: [
      "FRRouting (`ospfd` no `vtysh`) em topologia Containerlab de 3 roteadores",
      "`show ip ospf neighbor`, `show ip ospf database` e `show ip ospf interface`",
      "`tcpdump -ni eth0 proto 89` e Wireshark com filtro `ospf`",
      "`ip link set dev eth1 mtu 1400` para reproduzir travamento em `ExStart`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 2328 — OSPF Version 2",
        url: "https://www.rfc-editor.org/info/rfc2328",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — OSPFv2 (`ospfd`)",
        url: "https://docs.frrouting.org/en/latest/ospfd.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Link-State Routing (OSPF)",
        url: "https://book.systemsapproach.org/internetworking/routing.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Forneça à IA saídas reais de `show ip ospf neighbor` e `show ip ospf interface` de dois vizinhos (sem IPs reais de produção) e peça uma hipótese única para o estado travado antes de olhar a resposta pronta. Confirme reproduzindo ou corrigindo no Containerlab.",
      prompt:
        "Dois roteadores do anel Contratempo (`matriz` e `farol`) não sobem adjacência OSPF na Área 0.\n\nEvidências coletadas no FRRouting:\n- `show ip ospf neighbor` nos dois lados: [cole aqui]\n- `show ip ospf interface` nos dois lados: [cole aqui]\n- Trecho de `debug ospf event` ou `tcpdump proto 89`: [cole aqui]\n\nSem adivinhar fora das evidências:\n1. Identifique em qual transição da máquina de estados o processo parou;\n2. Liste as causas exatas compatíveis com esse estado (por exemplo, por que `ExStart` difere de `Init` ou `2-Way`);\n3. Indique a alteração mínima de configuração no FRR e o comando de verificação na LSDB (`show ip ospf database`) para provar que o LSA Tipo 1 foi sincronizado.",
    },
    challenge:
      "Configure OSPF Área 0 no anel `matriz`–`olaria`–`farol` com `auto-cost reference-bandwidth 100000`, `ip ospf network point-to-point` nos três `/31` e `passive-interface` nas VLANs de acesso. Verifique `Full` em todas as adjacências e inspecione os LSAs Tipo 1. Em seguida, injete dois defeitos controlados um de cada vez: (1) reduza a MTU de um lado de `matriz`–`farol` para 1400 e capture o travamento em `ExStart`; (2) mude o custo de `matriz`–`farol` para 500 e comprove que o tráfego de `sala` para `piano` desvia por `olaria`. Entregue as saídas de `show ip ospf neighbor`, `database` e `traceroute`.",
    mastery: [
      "Diagnostica adjacências presas em `Init`, `2-Way` ou `ExStart` relacionando o estado ao campo divergente.",
      "Escolhe `point-to-point` em enlaces `/31` e ajusta `reference-bandwidth` de forma uniforme na área.",
      "Lê LSAs Tipo 1 e Tipo 2 na LSDB e reconstrói manualmente o custo total do caminho SPF.",
      "Aplica `passive-interface` para anunciar VLANs de acesso sem expor o plano de controle OSPF a usuários.",
    ],
    selfCheck: [
      {
        question:
          "Por que uma divergência de MTU trava a adjacência especificamente em `ExStart` em vez de impedir o `Hello`?",
        answer:
          "Os pacotes `Hello` não carregam o valor da MTU, então os vizinhos chegam normalmente até `2-Way`. Só no primeiro pacote `DBD` (Database Description), na fase `ExStart`, o campo Interface MTU é anunciado e comparado; se diferir sem `mtu-ignore`, o roteador rejeita o `DBD` em loop.",
      },
      {
        question:
          "Dois roteadores em uma mesma VLAN aparecem como `2-Way/DROTHER` no `show ip ospf neighbor`. Isso indica falha?",
        answer:
          "Não. Em redes `broadcast`, apenas o DR e o BDR formam adjacência `Full` com todos os vizinhos. Dois roteadores `DROTHER` trocam `Hello` bidirecional e param intencionalmente em `2-Way` para evitar a explosão quadrática de trocas de LSAs no segmento.",
      },
      {
        question:
          "Por que deixar `auto-cost reference-bandwidth` no padrão de 100 Mbps prejudica redes modernas de 1G e 10G?",
        answer:
          "O custo OSPF é um inteiro mínimo de 1 calculado por `banda_referencia / banda_interface`. Com 100 Mbps de referência, tanto 100 Mbps quanto 1 Gbps e 10 Gbps resultam em custo 1, fazendo o OSPF tratar um enlace lento e um backbone de 10G como caminhos equivalentes.",
      },
    ],
  }),

  defineTopic("rd-ospf-multiarea-e-ospfv3", {
    summary:
      "Escalar OSPF com múltiplas áreas conectadas à Área 0, sumarização no ABR, áreas Stub/NSSA e operação paralela em IPv6 com OSPFv3 (RFC 5340, `ospf6d`).",
    why: "Quando uma rede cresce além de dezenas de roteadores e centenas de sub-redes, manter tudo em uma única área faz qualquer oscilação de porta numa unidade disparar recalculo completo de Dijkstra em toda a organização. Dividir o OSPF em áreas com sumarização no ABR isola falhas e reduz a LSDB, enquanto dominar o OSPFv3 garante roteamento interno IPv6 limpo sobre `2001:db8:40::/48`, `41::/48` e `42::/48` no Contratempo.",
    subtopics: [
      {
        id: "rd-ospf-multiarea-e-ospfv3--area-0-abr-e-asbr",
        text: "Hierarquia obrigatória de duas camadas: toda área não-backbone precisa conectar-se à Área 0 através de um Area Border Router (ABR), evitando loops interáreas, enquanto o ASBR injeta rotas externas no domínio OSPF",
      },
      {
        id: "rd-ospf-multiarea-e-ospfv3--lsas-1-a-5-e-escopo-de-inundacao",
        text: "Escopo de inundação dos LSAs: Tipo 1 e 2 restritos à própria área, Tipo 3 (Summary) gerado pelo ABR anunciando prefixos de outras áreas, Tipo 4 localizando o ASBR e Tipo 5 (External) inundado por todo o domínio não-stub",
      },
      {
        id: "rd-ospf-multiarea-e-ospfv3--sumarizacao-no-abr-e-contencao-spf",
        text: "Sumarização no ABR com `area X range <prefixo>` (ex.: resumir todas as VLANs de `farol` em `10.42.0.0/16`): impede que o flap de uma VLAN local gere recalculo SPF na Área 0 e cria automaticamente rota `blackhole` de segurança",
      },
      {
        id: "rd-ospf-multiarea-e-ospfv3--areas-stub-e-totally-stubby",
        text: "Áreas Stub (bloqueiam LSAs Tipo 4 e 5, substituindo externos por uma rota padrão Tipo 3 do ABR) e Totally Stubby (bloqueiam também LSAs Tipo 3 detalhados, deixando apenas `0.0.0.0/0` para roteadores simples de ponta)",
      },
      {
        id: "rd-ospf-multiarea-e-ospfv3--areas-nssa-e-lsa-tipo-7",
        text: "Not-So-Stubby Area (NSSA): permite que uma unidade isolada redistribua uma rota externa local como LSA Tipo 7 sem receber Tipo 5 da Área 0, cabendo ao ABR com maior Router ID traduzir Tipo 7 em Tipo 5 para o backbone",
      },
      {
        id: "rd-ospf-multiarea-e-ospfv3--ospfv3-rfc5340-e-link-local",
        text: "OSPFv3 para IPv6 (RFC 5340, `ospf6d` no FRR): adjacências fechadas exclusivamente sobre endereços link-local (`fe80::/10`), multicast `ff02::5`/`ff02::6`, remoção de endereços IP dos LSAs de topologia (Tipo 1/2) e separação em LSAs Link (0x0008) e Intra-Area-Prefix (0x2009)",
      },
      {
        id: "rd-ospf-multiarea-e-ospfv3--ospfv3-familias-e-router-id",
        text: "Particularidades operacionais do OSPFv3: o `router-id` continua sendo um número de 32 bits em notação IPv4 (`10.40.255.1`), autenticação delegada ao IPsec ou extensões criptográficas (RFC 7166) e extensão multi-família (RFC 5838)",
      },
      {
        id: "rd-ospf-multiarea-e-ospfv3--virtual-links-e-quando-evitar",
        text: "Virtual links conectando temporariamente uma área órfã à Área 0 por dentro de uma área de trânsito: utilidade em migrações ou fusões de rede e por que nunca devem virar topologia definitiva",
      },
    ],
    tools: [
      "FRRouting (`ospfd` e `ospf6d`) em laboratório Containerlab",
      "`show ip ospf database summary` e `show ipv6 ospf6 database`",
      "`show ipv6 ospf6 neighbor` e `show ipv6 route ospf6`",
      "Wireshark com filtro `ospf` e `ipv6.nxt == 89`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 5340 — OSPF for IPv6 (OSPFv3)",
        url: "https://www.rfc-editor.org/info/rfc5340",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — OSPFv3 (`ospf6d`)",
        url: "https://docs.frrouting.org/en/latest/ospf6d.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — OSPFv2 Multi-area e áreas especiais",
        url: "https://docs.frrouting.org/en/latest/ospfd.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 2328 — OSPF Version 2 (áreas e sumarização)",
        url: "https://www.rfc-editor.org/info/rfc2328",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para comparar a LSDB antes e depois de transformar uma área em Totally Stubby ou NSSA, listando exatamente quais tipos de LSA desaparecem e qual rota padrão entra. Valide inspecionando `show ip ospf database` no FRR.",
      prompt:
        "Vamos dividir o OSPF do Contratempo em Área 0 (`matriz`–`olaria`, `10.40.254.0/31`) e Área 42 (`farol`, com as VLANs de `10.42.0.0/16` e `2001:db8:42::/48`), rodando OSPFv2 e OSPFv3 em paralelo.\n\nRequisitos:\n- Topologia do enlace direto `matriz`–`farol` (`10.40.254.2/31`): [informe se foi desativado neste laboratório para isolar `olaria` como único ABR, ou se também entrou na Área 42 tornando `matriz` e `olaria` um par redundante de ABRs];\n- `farol` não precisa conhecer rotas externas injetadas em `matriz`, mas precisa que a Área 0 receba apenas um agregado por protocolo;\n- Restrição adicional: [ex.: `farol` redistribui uma rota estática de um estúdio anexo ou é totalmente stub].\n\nExplique:\n1. Qual tipo de área (normal, Stub, Totally Stubby ou NSSA) atende o requisito e quais LSAs (1 a 7) circulam na Área 42;\n2. Os comandos exatos no `ospfd` e no `ospf6d` do FRRouting para sumarização em cada ABR e para configurar `router-id` sem erro no IPv6;\n3. Qual verificação na LSDB comprova que derrubar uma VLAN interna em `farol` não altera a tabela da Área 0.",
    },
    challenge:
      "Expanda o laboratório do anel colocando `matriz`–`olaria` (`10.40.254.0/31`) na Área 0 e movendo `olaria`–`farol` (`10.40.254.4/31`) mais `farol` (com três VLANs `/24` em `10.42.0.0/16` e três `/64` em `2001:db8:42::/48`) para a Área 42. Para isolar um único ABR em `olaria`, desative administrativamente o enlace direto `matriz`–`farol` (`10.40.254.2/31` / `2001:db8:40:fe::2/127`) neste exercício — ou, se optar por manter o anel fechado com redundância, coloque também `matriz`–`farol` na Área 42 e configure `area 42 range` e `area 42 stub` em ambos os ABRs (`matriz` e `olaria`). Habilite `ospf6d` em paralelo usando os `/127` ativos, derrube uma das VLANs de `farol` e comprove na Área 0 que o agregado permanece estável sem disparo de novo LSA Tipo 3. Entregue as saídas de `show ip ospf database`, `show ipv6 ospf6 route` e a análise dos LSAs.",
    mastery: [
      "Explica a regra da Área 0 e diferencia os papéis dos LSAs Tipo 1 a 5 e Tipo 7.",
      "Aplica sumarização no ABR e escolhe corretamente entre Stub, Totally Stubby e NSSA.",
      "Configura OSPFv3 (`ospf6d`) sabendo por que ele usa link-local e `router-id` de 32 bits.",
      "Comprova na LSDB a contenção de oscilações entre áreas após sumarização.",
    ],
    selfCheck: [
      {
        question:
          "Por que o OSPF exige que toda área não-backbone se conecte à Área 0 em vez de permitir áreas em cadeia (Área 1 -> Área 2 -> Área 0)?",
        answer:
          "Entre áreas, o OSPF não enxerga a topologia completa de enlaces — ele opera de forma semelhante a vetor de distância trocando LSAs Tipo 3. A topologia em estrela com a Área 0 no centro garante ausência de loops interáreas porque um ABR nunca reinjeta de volta na Área 0 um resumo aprendido dela.",
      },
      {
        question: "Quando escolher NSSA em vez de uma área Stub comum?",
        answer:
          "A área Stub comum bloqueia completamente a existência de um ASBR interno (não permite LSAs Tipo 5). Se uma filial precisa receber apenas rota padrão do núcleo mas ainda redistribuir uma rota estática local no OSPF, a NSSA permite gerar LSAs Tipo 7 internamente e traduzi-los para Tipo 5 no ABR.",
      },
      {
        question:
          "No OSPFv3, por que é possível formar adjacência mesmo que as duas pontas de um enlace tenham prefixos globais `/64` diferentes ou nenhum GUA configurado?",
        answer:
          "Diferente do OSPFv2, o OSPFv3 executa diretamente sobre endereços link-local (`fe80::/10`) e desacoplou o cálculo de topologia dos endereços de sub-rede. Os prefixos IPv6 são transportados à parte nos LSAs Intra-Area-Prefix (0x2009), permitindo até enlaces unnumbered só com link-local.",
      },
    ],
  }),

  defineTopic("rd-isis-para-grandes-redes", {
    summary:
      "Entender o IS-IS sobre camada 2 (RFC 1195), endereços NET/NSAP, níveis L1 e L2, eleição de DIS, extensibilidade por TLVs para IPv4/IPv6 e por que backbones de provedores preferem ele.",
    why: "Enquanto redes corporativas e campus costumam adotar OSPF, grandes provedores de internet e backbones de operadoras frequentemente rodam IS-IS como IGP principal. Por operar direto sobre quadros Ethernet sem depender de endereços IP e carregar novos recursos como IPv6 e Segment Routing em simples TLVs sem reescrever o protocolo, o IS-IS oferece estabilidade notável em larga escala. Conhecê-lo abre portas em vagas de ISP e data center.",
    subtopics: [
      {
        id: "rd-isis-para-grandes-redes--isis-sobre-camada-2-clns",
        text: "Encapsulamento nativo sobre camada 2 (ISO/IEC 10589 e RFC 1195): PDUs IS-IS trafegam direto em quadros Ethernet/LLC sem cabeçalho IP, tornando o plano de controle imune a ataques vindos de fora do enlace físico",
      },
      {
        id: "rd-isis-para-grandes-redes--formato-net-e-nsap",
        text: "Endereçamento NET (Network Entity Title) no formato NSAP: prefixo AFI privado `49`, Area ID (ex.: `0001`), System ID único de 6 bytes (frequentemente derivado da loopback do roteador) e NSEL `00` obrigatório",
      },
      {
        id: "rd-isis-para-grandes-redes--niveis-l1-l2-e-l1-l2",
        text: "Hierarquia de dois níveis: roteadores Level-1 (L1, intra-área), Level-2 (L2, formando um backbone contínuo entre áreas) e Level-1-2 (fronteira de área sinalizando o bit `ATT` para que L1 instale rota padrão)",
      },
      {
        id: "rd-isis-para-grandes-redes--fronteira-no-roteador-vs-enlace",
        text: "Diferença estrutural frente ao OSPF: no IS-IS, a fronteira entre áreas passa pelos enlaces (cada roteador pertence inteiro a uma área), simplificando a expansão ou fusão de backbones L2-only",
      },
      {
        id: "rd-isis-para-grandes-redes--dis-pseudonode-e-sem-backup",
        text: "Eleição do DIS (Designated Intermediate System) em redes broadcast: diferente do DR do OSPF, o DIS sofre preempção imediata, não tem backup (sem BDR), gera um pseudonode e sincroniza a base periodicamente com CSNP",
      },
      {
        id: "rd-isis-para-grandes-redes--lsps-csnp-e-psnp",
        text: "Tipos de PDU do IS-IS: IIH (Hello), LSP (Link State PDU carregando vizinhos e prefixos), CSNP (resumo completo da base) e PSNP (pedido ou confirmação de LSPs faltantes)",
      },
      {
        id: "rd-isis-para-grandes-redes--extensibilidade-por-tlvs",
        text: "Arquitetura modular baseada em TLVs (Type-Length-Value): como o mesmo processo IS-IS passou a suportar métricas largas (`metric-style wide`), IPv6 nativo (RFC 5308), engenharia de tráfego e Segment Routing sem criar um protocolo novo",
      },
      {
        id: "rd-isis-para-grandes-redes--comparacao-pragmatica-ospf-vs-isis",
        text: "OSPF versus IS-IS na escolha de arquitetura: familiaridade de equipe, suporte em switches de acesso e controle fino de áreas no OSPF versus processo único dual-stack, menor chattiness e escalabilidade em ISPs no IS-IS",
      },
    ],
    tools: [
      "FRRouting (`isisd` no `vtysh`) em Containerlab",
      "`show isis neighbor`, `show isis database detail` e `show isis topology`",
      "Wireshark com filtro `isis` (quadros LLC DSAP/SSAP `0xfe`)",
      "`ip -6 route show proto isis` e `ip route show proto isis`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 1195 — Use of OSI IS-IS for Routing in TCP/IP and Dual Environments",
        url: "https://www.rfc-editor.org/info/rfc1195",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 5308 — Routing IPv6 with IS-IS",
        url: "https://www.rfc-editor.org/info/rfc5308",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — IS-IS (`isisd`)",
        url: "https://docs.frrouting.org/en/latest/isisd.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Global Internetworking",
        url: "https://book.systemsapproach.org/scaling/global.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir conceitos do OSPF que você já domina para o vocabulário do IS-IS (LSA -> LSP, DR -> DIS, Área 0 -> backbone L2) e checar a formação do endereço NET a partir das loopbacks. Confirme a sintaxe subindo `isisd` no Containerlab.",
      prompt:
        "Estou migrando um laboratório do anel Contratempo (`matriz`, `olaria`, `farol`) de OSPFv2+OSPFv3 para um único processo IS-IS dual-stack (`isisd` no FRRouting).\n\nDados do laboratório:\n- Loopbacks IPv4: `10.40.255.1`, `10.41.255.1`, `10.42.255.1`\n- Modo desejado: [ex.: `level-2-only` em todo o anel com `metric-style wide`]\n- Dúvida específica: [ex.: como derivar o System ID e configurar enlaces p2p]\n\nForneça:\n1. Os três endereços NET (`49.0001.xxxx.xxxx.xxxx.00`) derivados das loopbacks de forma legível;\n2. Os comandos mínimos de `router isis` e interface no FRR para anunciar IPv4 e IPv6 juntos;\n3. Uma tabela comparando o que muda no diagnóstico (`show isis database detail`, `tcpdump`) em relação ao OSPF.",
    },
    challenge:
      "Configure `isisd` em modo `level-2-only` com `metric-style wide` e `isis network point-to-point` no anel `matriz`–`olaria`–`farol` anunciando tanto os prefixos IPv4 (`10.40–42.x`) quanto os IPv6 (`2001:db8:40–42::/48`) no mesmo processo. Capture um quadro `IIH` e um `LSP` no Wireshark comprovando a ausência de cabeçalho IP na camada 3 e a presença das TLVs de IPv4 e IPv6 dentro do mesmo LSP. Entregue as saídas de `show isis neighbor`, `show isis database detail` e a comparação com o OSPF.",
    mastery: [
      "Monta e decodifica um endereço NET/NSAP identificando AFI, Area ID, System ID e NSEL.",
      "Explica a diferença entre L1, L2 e L1/L2 e por que a fronteira de área fica no enlace.",
      "Compara DIS com DR/BDR (preempção, pseudonode e sincronização via CSNP/PSNP).",
      "Justifica por que um único processo IS-IS dual-stack escala bem em backbones de provedores.",
    ],
    selfCheck: [
      {
        question:
          "Por que um roteador pode rodar IS-IS para IPv4 e IPv6 no mesmo daemon enquanto no OSPF tradicional rodam `ospfd` e `ospf6d` separados?",
        answer:
          "O OSPF acoplou fortemente os LSAs da v2 ao IPv4, exigindo a criação da v3 (RFC 5340) para IPv6. Já o IS-IS transporta informações como blocos modulares TLV sobre camada 2; adicionar suporte a IPv6 (RFC 5308) bastou definir novas TLVs dentro do mesmo LSP e processo SPF.",
      },
      {
        question: "Por que não existe BDR (Backup Designated Router) no IS-IS?",
        answer:
          "No IS-IS, todos os roteadores de um segmento broadcast já formam adjacência entre si (em vez de apenas com DR/BDR como no OSPF), e o DIS envia CSNPs periódicos para manter a base sincronizada. Se o DIS cair, a eleição imediata de outro roteador ocorre sem precisar reerguer adjacências do zero.",
      },
      {
        question:
          "Qual o erro comum ao configurar `49.0001.0100.4025.5001` como NET no FRRouting sem o último byte?",
        answer:
          "Todo endereço NET precisa terminar com o byte NSEL igual a `00` (`49.0001.0100.4025.5001.00`), indicando que o endereço identifica o próprio roteador no plano de rede e não uma aplicação superior. Sem o `00`, o `isisd` recusa o comando ou interpreta o System ID errado.",
      },
    ],
  }),

  defineTopic("rd-redistribuicao-e-filtros-igp", {
    summary:
      "Controlar trocas entre protocolos e rotas estáticas com `ip prefix-list` (`ge`/`le`), `route-map`, sementes de métrica e `route-tags`, evitando loops na redistribuição mútua.",
    why: "Sempre que uma organização conecta duas redes distintas — como uma unidade antiga em rotas estáticas ou IS-IS sendo integrada ao OSPF do Contratempo — aparece a tentação de digitar `redistribute` dos dois lados sem filtro. O resultado costuma ser loop de roteamento ou tráfego dando volta por caminhos subótimos por causa da diferença de distância administrativa. Dominar `prefix-list`, `route-map` e `route-tags` torna a fronteira previsível e segura.",
    subtopics: [
      {
        id: "rd-redistribuicao-e-filtros-igp--prefix-list-com-ge-e-le",
        text: "Construção precisa de `ip prefix-list` e `ipv6 prefix-list`: correspondência exata de prefixo e máscara, uso combinado de `ge` e `le` (ex.: `10.40.0.0/16 ge 24 le 24`), negação implícita no fim e por que substitui ACLs em roteamento",
      },
      {
        id: "rd-redistribuicao-e-filtros-igp--anatomia-de-route-map",
        text: "Estrutura de `route-map` no FRRouting: cláusulas numeradas em ordem crescente (`permit`/`deny`), lógica AND entre múltiplos `match` de tipos diferentes, ações `set` (métrica, tipo, tag) e efeito de uma cláusula `permit` vazia no final",
      },
      {
        id: "rd-redistribuicao-e-filtros-igp--semente-de-metrica-e-tipos-e1-e2",
        text: "Semente de métrica na redistribuição: por que métricas de protocolos diferentes não são comparáveis e a diferença no OSPF entre rotas externas `E2` (custo fixo, padrão) e `E1` (custo externo somado ao custo interno até o ASBR)",
      },
      {
        id: "rd-redistribuicao-e-filtros-igp--redistribuicao-mutua-e-loops",
        text: "Como nascem loops e caminhos subótimos na redistribuição mútua em dois pontos de fronteira: um prefixo redistribuído de OSPF (AD 110) para IS-IS (AD 115) e de volta pode ser preferido pelo caminho errado se a AD ou métrica enganar o segundo ASBR",
      },
      {
        id: "rd-redistribuicao-e-filtros-igp--route-tags-contra-realimentacao",
        text: "Quebra definitiva de realimentação com `route-tags`: marcar na entrada do domínio B com `set tag 100` e criar cláusula `deny` no topo do `route-map` de volta ao domínio A para nunca reinjetar um prefixo de volta à origem",
      },
      {
        id: "rd-redistribuicao-e-filtros-igp--filtragem-em-igp-link-state",
        text: "Por que protocolos link-state (OSPF/IS-IS) não permitem filtrar LSAs intra-área arbitrariamente: todos os roteadores da área precisam da mesma LSDB para evitar loops; onde realmente aplicar filtros (`distribute-list` para a FIB local, `area filter-list` no ABR e `route-map` na redistribuição no ASBR)",
      },
      {
        id: "rd-redistribuicao-e-filtros-igp--redistribute-connected-vs-network",
        text: "Cuidados ao usar `redistribute connected` ou `redistribute static` sem `route-map`: vazamento de enlaces de gerência, interfaces de contêiner ou rotas locais indesejadas para toda a tabela corporativa",
      },
      {
        id: "rd-redistribuicao-e-filtros-igp--auditoria-de-politicas-no-frr",
        text: "Teste e auditoria no `vtysh` com `show ip prefix-list detail` (contadores de acerto), `show route-map` e inspeção da tag na LSDB (`show ip ospf database external`) antes e depois da mudança",
      },
    ],
    tools: [
      "FRRouting (`vtysh` com `ospfd` e `isisd` ou rotas estáticas)",
      "`show ip prefix-list detail` e `show route-map` para checar contadores",
      "`show ip ospf database external` para conferir `Route Tag` e `Metric Type`",
      "`traceroute` comprovando ausência de loop entre dois pontos de redistribuição",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FRRouting Documentation — Route Maps",
        url: "https://docs.frrouting.org/en/latest/routemap.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — Prefix Lists e Filter",
        url: "https://docs.frrouting.org/en/latest/filter.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — OSPF Redistribution",
        url: "https://docs.frrouting.org/en/latest/ospfd.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para fazer teste de mesa em seus `prefix-list` e `route-map` antes de colar no roteador, pedindo que passe cinco prefixos de fronteira (um permitido, um fora do `ge/le`, um com tag bloqueada) linha a linha. Depois confira os contadores reais no FRR.",
      prompt:
        "Faça o teste de mesa do `prefix-list` e `route-map` abaixo, projetados para redistribuir rotas entre OSPF e IS-IS em dois roteadores de fronteira do Contratempo (`matriz` e `olaria`).\n\nConfiguração proposta:\n[cole seus blocos `ip prefix-list` e `route-map`]\n\nExecute:\n1. Passe 5 prefixos de teste (incluindo `10.40.10.0/24`, `10.40.0.0/16`, `10.40.254.0/31` e um prefixo já marcado com tag) por cada sequência e diga o resultado (`permit`/`deny` e atributos alterados);\n2. Aponte se existe risco de realimentação entre `matriz` e `olaria` quando um enlace interno cai;\n3. Sugira o comando de inspeção no `vtysh` que prova que a `route-tag` está sendo propagada e bloqueada na volta.",
    },
    challenge:
      "Monte uma fronteira redundante de redistribuição no Containerlab com dois roteadores (`matriz` e `olaria`) falando OSPF de um lado e IS-IS do outro (com `farol` no lado IS-IS). Primeiro faça redistribuição mútua sem filtros nem tags e observe o caminho subótimo ou realimentação ao derrubar um enlace; depois corrija com `ip prefix-list` restrito aos blocos desejados, `route-map` marcando `set tag 110` e `set tag 115` e negando a reentrada de cada tag no sentido oposto. Entregue a configuração final, `show ip ospf database external` exibindo as tags e o `traceroute` estável após a queda.",
    mastery: [
      "Escreve `ip prefix-list` com `ge` e `le` sem confundir faixa de prefixo com comprimento de máscara.",
      "Constrói `route-map` seguro com `match`, `set` e negação implícita controlada.",
      "Explica a diferença entre métricas externas `E1` e `E2` no OSPF e quando escolher cada uma.",
      "Elimina loops em redistribuição mútua multiponto usando `route-tags` e filtros explícitos.",
    ],
    selfCheck: [
      {
        question:
          "Qual a diferença entre `ip prefix-list P seq 10 permit 10.40.0.0/16` e `ip prefix-list P seq 10 permit 10.40.0.0/16 ge 24 le 24`?",
        answer:
          "A primeira linha casa exclusivamente com o prefixo exato `10.40.0.0/16` e rejeita qualquer `/24` dentro dele. A segunda rejeita o `/16` agregado e permite apenas redes `/24` contidas dentro de `10.40.0.0/16`, como `10.40.10.0/24` e `10.40.20.0/24`.",
      },
      {
        question:
          "Por que `route-map` em redistribuição costuma preferir `metric-type 1` (E1) quando há dois ASBRs saindo para a mesma rede externa?",
        answer:
          "Com o padrão `E2`, todos os roteadores veem apenas o custo externo fixo (ex.: 20), ignorando a distância interna até cada ASBR até o desempate. Com `E1`, cada roteador soma o custo interno do caminho até o ASBR ao custo externo, escolhendo naturalmente o ponto de saída mais próximo.",
      },
      {
        question:
          "Por que aplicar `distribute-list in` no OSPF de apenas um roteador no meio da área pode criar um buraco negro ou loop?",
        answer:
          "O `distribute-list in` no OSPF não impede o LSA de ser inundado na LSDB; ele apenas bloqueia a instalação da rota na FIB daquele roteador específico. Os vizinhos continuam enviando pacotes para ele acreditando que ele conhece o destino, mas ele descarta ou devolve pela rota padrão.",
      },
    ],
  }),

  defineTopic("rd-vrrp-e-redundancia-de-gateway", {
    summary:
      "Eliminar o ponto único de falha do gateway padrão nas VLANs usando VRRP v3 (RFC 9568) em IPv4 e IPv6, rastreamento de uplink, `keepalived`/FRR e alinhamento com o STP.",
    why: "De nada adianta ter dois roteadores ligados em anel se todos os hosts da VLAN 10 `sala` apontam para o IP fixo `10.40.10.1` de uma única caixa: se ela reinicia durante uma gravação, o estúdio perde acesso externo mesmo com o roteador reserva ocioso ao lado. O VRRP v3 cria um gateway virtual (IP e MAC compartilhados) que migra em frações de segundo sem exigir nenhuma reconfiguração nos hosts.",
    subtopics: [
      {
        id: "rd-vrrp-e-redundancia-de-gateway--problema-do-gateway-unico-fhrp",
        text: "Protocolos de Redundância de Primeiro Salto (FHRP): por que hosts finais não rodam OSPF e como um gateway virtual preserva a tabela ARP/NDP da VLAN durante a troca de roteador ativo",
      },
      {
        id: "rd-vrrp-e-redundancia-de-gateway--vrrp-v3-rfc9568-ipv4-e-ipv6",
        text: "VRRP versão 3 (RFC 9568, que substituiu a RFC 5798): suporte unificado a IPv4 e IPv6, anúncios em protocolo IP 112 (`224.0.0.18` e `ff02::12`), temporizadores em centissegundos e MAC virtual padrão (`00:00:5e:00:01:XX` para IPv4 e `00:00:5e:00:02:XX` para IPv6)",
      },
      {
        id: "rd-vrrp-e-redundancia-de-gateway--prioridade-proprietario-e-preempcao",
        text: "Eleição Active/Backup (historicamente chamados de Master/Backup na RFC 5798 e ainda usados no `keepalived`) por prioridade (1 a 254, sendo 255 reservada ao dono real do IP), desempate pelo maior endereço IP da interface e controle de preempção (`preempt-delay`) para não roubar o tráfego antes de o OSPF convergir",
      },
      {
        id: "rd-vrrp-e-redundancia-de-gateway--hsrp-glbp-e-balanceamento-por-vlan",
        text: "Comparação objetiva com HSRP (Cisco, ativo/reserva) e GLBP (balanceamento por MACs virtuais na mesma VLAN) e como distribuir carga com VRRP padrão elegendo R1 como Active (Master) das VLANs 10/30 e R2 nas VLANs 20/40",
      },
      {
        id: "rd-vrrp-e-redundancia-de-gateway--rastreamento-de-uplink",
        text: "Uplink tracking: por que a queda do enlace norte do roteador Active (Master) não interrompe seus anúncios VRRP na VLAN sul (gerando buraco negro), e como um monitor decrementa sua prioridade abaixo do Backup para forçar a virada",
      },
      {
        id: "rd-vrrp-e-redundancia-de-gateway--alinhamento-vrrp-com-stp",
        text: "Alinhamento entre camada 2 e camada 3: manter o roteador Active VRRP no mesmo equipamento (ou ligado direto ao) Root Bridge do STP daquela VLAN evita que os quadros cruzem desnecessariamente o enlace inter-switch em triângulo",
      },
      {
        id: "rd-vrrp-e-redundancia-de-gateway--keepalived-e-frr-vrrpd-no-linux",
        text: "Implementação em Linux com `keepalived` ou `vrrpd` do FRRouting: criação de interfaces `macvlan` para responder pelo MAC virtual, envio de Gratuitous ARP (IPv4) ou Unsolicited NA (IPv6) na virada para atualizar a tabela CAM do switch",
      },
      {
        id: "rd-vrrp-e-redundancia-de-gateway--diagnostico-de-split-brain",
        text: "Sintoma de split-brain (dois roteadores Active/Master simultâneos na mesma VLAN por filtro bloqueando protocolo IP 112 ou VLAN trunk truncada): detecção em `tcpdump proto 112` e flapping constante do MAC virtual na tabela CAM",
      },
    ],
    tools: [
      "`keepalived` ou FRRouting (`vrrpd`) em Linux/Containerlab",
      "`ip link add ... type macvlan` para interfaces de MAC virtual",
      "`tcpdump -ni eth0 proto 112` e `arp` / `icmp6` na virada de Active/Master",
      "`show vrrp` no `vtysh` ou `ip -d addr` conferindo o VIP ativo",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 9568 — Virtual Router Redundancy Protocol (VRRP) Version 3 for IPv4 and IPv6",
        url: "https://www.rfc-editor.org/info/rfc9568",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — VRRP (`vrrpd`)",
        url: "https://docs.frrouting.org/en/latest/vrrp.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages — ip-link(8): interfaces macvlan",
        url: "https://man7.org/linux/man-pages/man8/ip-link.8.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar prioridades, decrementos de uplink tracking e temporizadores do VRRP v3 em pares ativo/reserva, garantindo que a soma de decremento realmente faça o Active perder para o Backup. Teste a falha real no laboratório.",
      prompt:
        "Revise o desenho de redundância de gateway VRRP v3 para a VLAN 10 `sala` (`10.40.10.0/24` e `2001:db8:40:10::/64`) e VLAN 40 `midia` (`10.40.40.0/24`) no Contratempo.\n\nParâmetros planejados:\n- Roteador A: prioridade `[valor]`, decremento de uplink `[valor]`, preempção `[sim/nao]`\n- Roteador B: prioridade `[valor]`, preempção `[sim/nao]`\n- VRID IPv4/IPv6 e intervalo de anúncio: [informe]\n- Ferramenta: [`keepalived` ou FRR `vrrpd`]\n\nVerifique:\n1. Se o uplink norte do Roteador A cair, a nova prioridade fica estritamente menor que a do Roteador B?\n2. Qual MAC virtual será gerado pela RFC 9568 e qual pacote avisa o switch da virada em IPv4 e IPv6?\n3. Que regra de firewall (protocolo IP 112 / multicast) precisa estar aberta na cadeia `input` para evitar split-brain?",
    },
    challenge:
      "Monte dois roteadores (`matriz-a` e `matriz-b`) compartilhando a VLAN 10 `sala` (`10.40.10.0/24`) com um switch Linux (`bridge`) e um host `sala` (`10.40.10.11`, gateway `10.40.10.1`). Configure VRRP v3 com VRID 10 (prioridade 150 em `matriz-a` e 100 em `matriz-b`) e adicione um script ou track de interface decrementando 60 pontos se o uplink norte cair. Mantendo um `ping -i 0.2` contínuo de `sala` para um destino externo, derrube o uplink de `matriz-a`, conte quantos pacotes se perderam, capture o Gratuitous ARP e o MAC `00:00:5e:00:01:0a` e entregue o relatório.",
    mastery: [
      "Calcula o MAC virtual VRRP v3 para IPv4 e IPv6 a partir do VRID conforme a RFC 9568.",
      "Projeta prioridades, preempção atrasada e uplink tracking para evitar buracos negros.",
      "Alinha o roteador Active (Master) do VRRP ao Root Bridge do STP e distribui VLANs entre os roteadores do par.",
      "Identifica e corrige cenários de split-brain observando protocolo IP 112 e tabela CAM.",
    ],
    selfCheck: [
      {
        question:
          "Por que a troca do roteador Active (Master) no VRRP quase não exige espera pela expiração da tabela ARP dos hosts?",
        answer:
          "Os hosts continuam enviando pacotes para o mesmo IP virtual e o mesmo MAC virtual (`00:00:5e:00:01:XX`). Ao assumir como Active (Master), o roteador reserva dispara um Gratuitous ARP (ou Unsolicited NA em IPv6) com esse MAC virtual, atualizando imediatamente a porta correspondente na tabela CAM do switch.",
      },
      {
        question:
          "O que acontece se o firewall do roteador bloquear o protocolo IP 112 na VLAN de usuários?",
        answer:
          "O Backup deixa de ouvir os anúncios periódicos do Active e promove a si mesmo a Active (Master), criando split-brain. Os dois roteadores passam a responder pelo mesmo IP e MAC virtual simultaneamente, provocando flapping na tabela CAM do switch e perda intermitente de sessões.",
      },
      {
        question:
          "Por que atrasar a preempção (`preempt-delay`) quando o roteador Active original volta de uma reinicialização?",
        answer:
          "O daemon VRRP costuma subir antes que o OSPF ou o BGP terminem de aprender a tabela de rotas completa no uplink norte. Se a preempção ocorrer no primeiro segundo, o roteador retoma o tráfego dos hosts sem ainda saber encaminhá-lo, causando um corte breve que o atraso evita.",
      },
    ],
  }),

  defineTopic("rd-bfd-ecmp-e-convergencia", {
    summary:
      "Reduzir o tempo de detecção de falhas de dezenas de segundos para sub-segundo com BFD (RFC 5880), distribuir carga em múltiplos caminhos iguais com ECMP e medir convergência real com `tc netem`.",
    why: "No Contratempo, uma transmissão ao vivo do estúdio `piano` no Farol não sobrevive aos 40 segundos padrão do `Dead Timer` do OSPF quando um conversor óptico falha silenciosamente no meio do caminho sem derrubar a porta física. Desacoplar a detecção com BFD, somar capacidade com ECMP sem reordenar pacotes TCP e medir a perda real sob falha controlada separa uma rede redundante no diagrama de uma rede resiliente na prática.",
    subtopics: [
      {
        id: "rd-bfd-ecmp-e-convergencia--limite-dos-timers-igp-classicos",
        text: "Por que os timers padrão do OSPF (`Hello` 10 s, `Dead` 40 s) são lentos demais para áudio e voz ao vivo, e por que encurtar demais os `Hello` direto no processo OSPF sobrecarrega a CPU do plano de controle",
      },
      {
        id: "rd-bfd-ecmp-e-convergencia--bfd-rfc5880-deteccao-subsegundo",
        text: "BFD (Bidirectional Forwarding Detection, RFC 5880; encapsulamento single-hop IPv4/IPv6 nas portas UDP 3784 controle e 3785 echo pela RFC 5881): protocolo leve desacoplado do roteamento, negociando `min-tx`, `min-rx` (ex.: 100 ms) e `multiplier` (ex.: 3) para sinalizar queda em 300 ms",
      },
      {
        id: "rd-bfd-ecmp-e-convergencia--integracao-bfd-com-ospf-isis-e-estaticas",
        text: "Integração de `bfdd` no FRRouting com múltiplos clientes simultâneos (`ip ospf bfd`, IS-IS, BGP e rotas estáticas), derrubando a adjacência imediatamente ao sinal do BFD sem esperar o `Dead Timer`",
      },
      {
        id: "rd-bfd-ecmp-e-convergencia--ecmp-e-hash-por-fluxo",
        text: "ECMP (Equal-Cost Multi-Path): instalação de múltiplos `next-hops` de mesmo custo na FIB e encaminhamento por hash de fluxo (em vez de pacote a pacote) para impedir reordenação e quedas de janela TCP",
      },
      {
        id: "rd-bfd-ecmp-e-convergencia--fib-multipath-hash-policy-no-linux",
        text: "Escolha do hash ECMP no kernel Linux via `net.ipv4.fib_multipath_hash_policy`: diferença entre hash L3 (origem+destino, concentrando todo o tráfego de um par de servidores num único enlace) e L4 (incluindo portas TCP/UDP, espalhando fluxos)",
      },
      {
        id: "rd-bfd-ecmp-e-convergencia--gargalos-restantes-de-convergencia",
        text: "As quatro parcelas do tempo total de convergência: detecção (BFD), propagação do LSA, recalculo SPF (e `timers throttle spf`) e reprogramação da FIB — além do conceito de caminhos de backup pré-calculados (LFA / TI-LFA)",
      },
      {
        id: "rd-bfd-ecmp-e-convergencia--simulacao-de-falha-silenciosa-tc-netem",
        text: "Injeção de falha silenciosa (blackhole de enlace sem queda de carrier) com `tc qdisc add dev eth1 root netem loss 100%` ou latência controlada para provar se o BFD reage mesmo com a porta física `UP`",
      },
      {
        id: "rd-bfd-ecmp-e-convergencia--medicao-objetiva-de-perda-na-virada",
        text: "Medição prática da janela de interrupção contando pacotes perdidos em fluxo UDP/ICMP de alta frequência (`ping -i 0.01` ou `iperf3 -u`) antes e depois do BFD no anel Contratempo",
      },
    ],
    tools: [
      "FRRouting (`bfdd` integrado ao `ospfd` no `vtysh`)",
      "`tc qdisc ... netem` (`iproute2`) para simular falha silenciosa e atraso",
      "`sysctl net.ipv4.fib_multipath_hash_policy` e `ip route show` (entradas `nexthop`)",
      "`iperf3 -u` ou `ping -i 0.01` e `show bfd peers`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 5880 — Bidirectional Forwarding Detection (BFD)",
        url: "https://www.rfc-editor.org/info/rfc5880",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — BFD (`bfdd`)",
        url: "https://docs.frrouting.org/en/latest/bfd.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages — tc-netem(8): Network Emulator",
        url: "https://man7.org/linux/man-pages/man8/tc-netem.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — OSPF Timers e ECMP",
        url: "https://docs.frrouting.org/en/latest/ospfd.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para dimensionar os timers do BFD (`receive-interval`, `transmit-interval`, `detect-multiplier`) considerando o jitter real do enlace e evitar falsos positivos em congestionamento. Valide a folga simulando jitter com `tc netem` no laboratório.",
      prompt:
        "Preciso calibrar BFD e ECMP no anel Contratempo (`matriz`, `olaria` e `farol`) para proteger transmissões de áudio ao vivo sem disparar falsos positivos de queda.\n\nParâmetros atuais:\n- RTT medido entre `matriz` e `farol`: [ex.: 4 ms com pico de 18 ms sob carga]\n- Configuração pretendida de BFD: `transmit-interval` [ms], `receive-interval` [ms], `detect-multiplier` [n]\n- Política ECMP no Linux: `fib_multipath_hash_policy=[0 ou 1]`\n\nAvalie:\n1. Qual é o tempo máximo de detecção e se a folga suporta o pico de jitter informado sem flapping;\n2. Como dois fluxos simultâneos entre `10.40.10.11` e `10.42.10.11` em portas diferentes se distribuem com política 0 versus política 1;\n3. Monte um roteiro curto de dois testes com `tc netem` (perda total sem derrubar link e pico de atraso) para validar o ajuste no Containerlab.",
    },
    challenge:
      "No anel `matriz`–`olaria`–`farol` rodando OSPF, ajuste os custos para que `matriz` tenha dois caminhos de custo igual (ECMP) ou faça uma falha silenciosa no caminho principal (`tc qdisc add dev <iface> root netem loss 100%`) enquanto dispara `ping -i 0.02` de `sala` para `piano`. Meça quantos pacotes caem usando apenas os timers padrão do OSPF; em seguida habilite `bfdd` com `ip ospf bfd` (intervalo 100 ms, multiplicador 3), repita o mesmo bloqueio com `tc netem` e compare o número de pacotes perdidos. Entregue a tabela antes/depois, `show bfd peers` e a conferência de `fib_multipath_hash_policy=1` com dois fluxos `iperf3`.",
    mastery: [
      "Calcula o tempo de detecção BFD a partir de intervalo e multiplicador evitando falsos positivos sob jitter.",
      "Integra `bfdd` ao OSPF no FRR e comprova detecção sub-segundo numa falha silenciosa com `tc netem`.",
      "Configura ECMP no Linux escolhendo hash L4 (`fib_multipath_hash_policy=1`) para distribuir fluxos sem reordenação.",
      "Decompõe o tempo total de convergência entre detecção, inundação de LSA, cálculo SPF e atualização da FIB.",
    ],
    selfCheck: [
      {
        question:
          "Por que fazer balanceamento ECMP pacote a pacote (round-robin) costuma piorar a vazão de conexões TCP?",
        answer:
          "Se enlaces de mesmo custo tiverem latências ligeiramente diferentes, pacotes da mesma conexão TCP chegam fora de ordem no destino. O receptor dispara ACKs duplicados, levando o emissor TCP a interpretar reordenação como perda por congestionamento e reduzir drasticamente a janela de envio.",
      },
      {
        question:
          "Por que derrubar a interface com `ip link set down` não testa de verdade se o BFD está salvando o OSPF?",
        answer:
          "Quando a interface cai fisicamente, o kernel avisa o `zebra` e o `ospfd` na hora (link-down local), disparando convergência rápida mesmo sem BFD. O valor real do BFD aparece na falha silenciosa (transceptor travado, switch intermediário ou perda total no meio óptico), reproduzida com `tc netem loss 100%` mantendo a porta `UP`.",
      },
      {
        question:
          "O que acontece no tempo de detecção de `farol` se `matriz` configurar BFD com `transmit 50 ms` e `multiplier 3`, enquanto `farol` exige `min-rx 200 ms`?",
        answer:
          "Na negociação BFD (RFC 5880), prevalece o intervalo mais conservador (`max(50 ms, 200 ms) = 200 ms`), então `matriz` envia pacotes a cada 200 ms. Em modo assíncrono, o tempo de detecção usa o `multiplier` anunciado pelo par remoto (`matriz`), levando `farol` a declarar queda após `3 × 200 ms = 600 ms` sem resposta.",
      },
    ],
  }),
];
