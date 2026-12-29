import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_07: Topic[] = [
  defineTopic("rd-sistemas-autonomos-e-ebgp", {
    summary:
      "Operar sessões eBGP (RFC 4271) sobre TCP porta 179, diferenciar ASNs de 16 e 32 bits, diagnosticar a máquina de estados e anunciar prefixos com rota `blackhole` âncora e política explícita.",
    why: "Dentro do Contratempo, o OSPF encontra o menor caminho por custo de enlace. Na borda com a internet, a decisão deixa de ser só técnica e passa a seguir política comercial e acordos entre redes independentes — os Sistemas Autônomos. Entender como o eBGP fecha sessão TCP com `provedora` (`AS 64501`) e `provedorb` (`AS 64502`), por que uma sessão trava em `Active` e por que o FRR recusa anúncios sem política explícita é o alicerce do roteamento externo.",
    subtopics: [
      {
        id: "rd-sistemas-autonomos-e-ebgp--asns-16-e-32-bits-e-faixas-reservadas",
        text: "Sistemas Autônomos (AS) e numeração de 16 e 32 bits (RFC 6793): ASNs públicos delegados por Registro.br/LACNIC, privados pela RFC 6996 (`64512–65534` em 16 bits e `4200000000–4294967294` em 32 bits) e de documentação pela RFC 5398 (`64496–64511` em 16 bits e `65536–65551` em 32 bits, faixa onde entram `AS 64500`–`64502` do laboratório Contratempo)",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--bgp4-path-vector-sobre-tcp-179",
        text: "BGP-4 (RFC 4271) como protocolo path-vector sobre TCP/179: ausência de descoberta multicast (vizinhos sempre declarados manualmente), entrega confiável delegada ao TCP e prevenção de loop rejeitando qualquer rota que já contenha o próprio ASN no `AS_PATH`",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--maquina-de-estados-e-sessao-active",
        text: "Estados BGP (`Idle`, `Connect`, `Active`, `OpenSent`, `OpenConfirm`, `Established`): por que `Active` não significa sessão saudável, mas sim tentativas repetidas de handshake TCP sem resposta (IP errado, firewall bloqueando TCP/179 ou TTL insuficiente)",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--mensagens-open-update-keepalive-notification",
        text: "As quatro mensagens BGP: `OPEN` (ASN, Router ID, `Hold Time` e capacidades), `UPDATE` (prefixos anunciados, retirados e atributos), `KEEPALIVE` (padrão 60 s para `Hold Time` 180 s) e `NOTIFICATION` (código de erro que encerra a sessão)",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--ttl-1-ebgp-multihop-e-gtsm",
        text: "Regra padrão de `TTL = 1` em pacotes eBGP para vizinhos diretamente conectados, quando ajustar `ebgp-multihop` (ex.: fechamento entre loopbacks) e proteção GTSM (`ttl-security`, RFC 5082) exigindo `TTL = 255` na chegada",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--anuncio-network-e-rota-blackhole-ancora",
        text: "Origem de prefixos com comando `network 192.0.2.0/24`: exigência de correspondência exata (prefixo e máscara) na RIB do roteador e uso de rota `blackhole` âncora para evitar retirada do anúncio quando uma VLAN interna oscila",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--politica-explicita-rfc8212-no-frr",
        text: "Comportamento seguro padrão do FRRouting no perfil `traditional` alinhado à RFC 8212 (`bgp ebgp-requires-policy`, desativado no perfil `datacenter`): sem `route-map` de entrada e saída aplicado ao vizinho eBGP, o roteador fecha `Established` exibindo `0 (Policy)` em `show bgp summary` sem enviar nem aceitar prefixos",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--soft-reset-e-route-refresh",
        text: "Aplicação de novas políticas sem derrubar a sessão TCP usando capacidade `Route Refresh` (RFC 2918) com `clear ip bgp <vizinho> soft in/out` em vez de reset abrupto",
      },
      {
        id: "rd-sistemas-autonomos-e-ebgp--laboratorio-ebgp-provedora-provedorb",
        text: "Configuração da borda do Contratempo (`AS 64500`) anunciando `192.0.2.0/24` para `provedora` (`AS 64501`, `198.51.100.0/31`) e `provedorb` (`AS 64502`, `198.51.100.4/31`) e leitura de `show bgp summary`",
      },
    ],
    tools: [
      "FRRouting (`bgpd` no `vtysh`) em Containerlab",
      "`show bgp summary`, `show bgp neighbors` e `show bgp ipv4 unicast`",
      "`tcpdump -ni eth0 tcp port 179` e Wireshark com filtro `bgp`",
      "`ss -tnp 'sport = :179 or dport = :179'` para conferir a conexão TCP subjacente",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4271 — A Border Gateway Protocol 4 (BGP-4)",
        url: "https://www.rfc-editor.org/info/rfc4271",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 6996 — Autonomous System (AS) Reservation for Private Use",
        url: "https://www.rfc-editor.org/info/rfc6996",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8212 — Default External BGP (EBGP) Route Propagation Behavior without Policies",
        url: "https://www.rfc-editor.org/info/rfc8212",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — BGP (`bgpd`)",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para decodificar códigos de erro de mensagens `NOTIFICATION` e cruzar `show bgp neighbors` entre duas pontas (sem IPs reais), exigindo sempre um teste `tcpdump` ou `ss` antes de alterar timers ou política.",
      prompt:
        "A sessão eBGP entre `matriz` (`AS 64500`, `198.51.100.1`) e `provedora` (`AS 64501`, `198.51.100.0`) não troca rotas no FRRouting.\n\nEvidências:\n- `show bgp summary`: [cole aqui]\n- `show bgp neighbors 198.51.100.0` (linhas de estado, última `NOTIFICATION` e políticas): [cole aqui]\n- `show ip route 192.0.2.0/24`: [cole aqui]\n\nDiagnostique:\n1. Se o bloqueio está na camada TCP (`Active`/`Connect`), na negociação `OPEN`, na ausência de rota exata na RIB para o comando `network` ou na exigência de política da RFC 8212;\n2. Qual alteração mínima no `bgpd` resolve o problema sem desativar `bgp ebgp-requires-policy`;\n3. Qual comando comprova o prefixo em `advertised-routes` e `received-routes`.",
    },
    challenge:
      "No Containerlab, ligue `matriz` (`AS 64500`) a `provedora` (`AS 64501`, `198.51.100.0/31`) e `farol` (`AS 64500`) a `provedorb` (`AS 64502`, `198.51.100.4/31`). Configure `ip route 192.0.2.0/24 blackhole`, suba as sessões eBGP com `route-map` explícito anunciando apenas `192.0.2.0/24` e recebendo `203.0.113.0/25` e `203.0.113.128/25`. Capture no Wireshark a troca `OPEN`, `UPDATE` e `KEEPALIVE` em TCP/179, depois quebre propositalmente o `remote-as` de um lado para registrar o código `NOTIFICATION` (`Bad Peer AS`). Entregue `show bgp summary`, `advertised-routes` e a captura comentada.",
    mastery: [
      "Diferencia ASNs públicos, privados e de documentação de 16 e 32 bits e explica a prevenção de loop via `AS_PATH`.",
      "Diagnostica sessões presas em `Active`, `Idle` ou `Established` sem prefixos (RFC 8212).",
      "Configura anúncio estável com rota `blackhole` âncora e aplica mudanças com `soft` reset.",
      "Lê mensagens `OPEN`, `UPDATE`, `KEEPALIVE` e `NOTIFICATION` no Wireshark e no `vtysh`.",
    ],
    selfCheck: [
      {
        question:
          "A saída de `show bgp summary` no FRR mostra a sessão estabelecida com `0 (Policy)` em `State/PfxRcd` e nenhum prefixo aparece em `advertised-routes`. Qual a causa provável?",
        answer:
          "No perfil padrão `traditional`, o FRRouting segue a RFC 8212 (`bgp ebgp-requires-policy`, desativado no perfil `datacenter`): sessões eBGP fecham normalmente em `Established`, mas exibem `0 (Policy)`, descartam todas as rotas recebidas e não anunciam nenhuma até que existam `route-map` explícitos de entrada (`in`) e saída (`out`) associados ao vizinho.",
      },
      {
        question:
          "Por que anunciar `192.0.2.0/24` usando uma rota `blackhole` âncora é mais seguro do que depender de uma rota conectada ou OSPF?",
        answer:
          "O comando `network` no BGP só anuncia um prefixo enquanto existir correspondência exata na RIB. Se o bloco `/24` estiver dividido em `/26` internos que oscilam, a rota `blackhole` mantém o `/24` sempre presente na RIB (estabilizando o BGP externo) enquanto os `/26` mais específicos continuam encaminhando o tráfego real.",
      },
      {
        question:
          "Por que uma sessão eBGP parada em `Active` não se resolve mexendo nos atributos BGP?",
        answer:
          "`Active` indica que o daemon está tentando abrir a conexão TCP na porta 179 e não conseguiu completar o handshake de três vias. A causa está abaixo do BGP: rota até o vizinho, firewall bloqueando TCP/179, IP incorreto ou necessidade de `ebgp-multihop` quando o vizinho está a mais de um salto.",
      },
    ],
  }),

  defineTopic("rd-ibgp-e-route-reflectors", {
    summary:
      "Distribuir rotas externas dentro do AS com iBGP sobre loopbacks, superar o split-horizon com `next-hop-self`, Route Reflectors (RFC 4456) ou Confederations e eliminar buracos negros de trânsito.",
    why: "No Contratempo, `matriz` fala eBGP com `provedora` e `farol` fala eBGP com `provedorb`, enquanto `olaria` fecha o anel no meio. Se `matriz` e `farol` não trocarem rotas via iBGP com `next-hop-self` — ou se `olaria` ficar fora do iBGP — pacotes destinados a `203.0.113.128/25` somem no núcleo como buraco negro. Dominar as regras do iBGP e os Route Reflectors evita que o crescimento do AS vire um emaranhado inviável de sessões.",
    subtopics: [
      {
        id: "rd-ibgp-e-route-reflectors--diferencas-estruturais-ebgp-vs-ibgp",
        text: "eBGP versus iBGP: no iBGP ambos os roteadores compartilham o mesmo ASN (`AS 64500`), o `AS_PATH` não é alterado e o `NEXT_HOP` externo é preservado por padrão, exigindo outro mecanismo contra loops internos",
      },
      {
        id: "rd-ibgp-e-route-reflectors--regra-do-split-horizon-e-malha-completa",
        text: "Regra de split-horizon do iBGP: uma rota aprendida de um vizinho iBGP nunca é repassada a outro vizinho iBGP, forçando malha completa de `N*(N-1)/2` sessões quando não há Route Reflector",
      },
      {
        id: "rd-ibgp-e-route-reflectors--sessoes-entre-loopbacks-e-igp",
        text: "Fechamento de sessões iBGP entre interfaces loopback (`neighbor ... update-source lo`) sustentado pelo IGP (OSPF/IS-IS): se o enlace `matriz`–`farol` cair, a sessão iBGP permanece de pé desviando por `olaria`",
      },
      {
        id: "rd-ibgp-e-route-reflectors--next-hop-self-nas-bordas",
        text: "Inalcançabilidade do `NEXT_HOP` externo no interior do AS: quando `matriz` repassa `203.0.113.0/25` com `next-hop 198.51.100.0`, `farol` marca a rota como inválida até que `matriz` aplique `next-hop-self` (ou o IGP carregue o enlace externo passivamente)",
      },
      {
        id: "rd-ibgp-e-route-reflectors--route-reflectors-rfc4456",
        text: "Route Reflectors (RFC 4456): flexibilização controlada do split-horizon usando clientes (`route-reflector-client`) e não-clientes — rotas de clientes são refletidas para todos, rotas de não-clientes apenas para clientes e pares eBGP",
      },
      {
        id: "rd-ibgp-e-route-reflectors--originator-id-e-cluster-list",
        text: "Prevenção de loops em reflexão com dois atributos opcionais não transitivos: `ORIGINATOR_ID` (Router ID de quem injetou a rota no AS) e `CLUSTER_LIST` (lista de `cluster-id` atravessados), rejeitando atualizações que tragam o próprio ID",
      },
      {
        id: "rd-ibgp-e-route-reflectors--redundancia-de-rr-e-confederations",
        text: "Par redundante de Route Reflectors (evitando ponto único de falha no plano de controle) e visão objetiva de Confederations (RFC 5065, subdividindo um grande AS em sub-ASNs privados) como alternativa menos usada hoje",
      },
      {
        id: "rd-ibgp-e-route-reflectors--buraco-negro-em-roteadores-de-nucleo",
        text: "Problema do roteador de trânsito sem iBGP (`olaria` rodando apenas OSPF entre `matriz` e `farol`): ao encaminhar um pacote para `203.0.113.128/25`, `olaria` não encontra a rota na FIB e descarta — por que todo salto do plano de dados precisa de iBGP ou encapsulamento (MPLS/tunnel)",
      },
    ],
    tools: [
      "FRRouting (`bgpd` + `ospfd` no `vtysh`) no anel Contratempo",
      "`show bgp ipv4 unicast <prefixo>` para inspecionar `NEXT_HOP`, `Originator` e `Cluster list`",
      "`show bgp ipv4 unicast summary` conferindo sessões entre loopbacks",
      "`traceroute` verificando trânsito sem buraco negro passando por `olaria`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4456 — BGP Route Reflection: An Alternative to Full Mesh Internal BGP (IBGP)",
        url: "https://www.rfc-editor.org/info/rfc4456",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 4271 — A Border Gateway Protocol 4 (regras de iBGP e NEXT_HOP)",
        url: "https://www.rfc-editor.org/info/rfc4271",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — BGP Route Reflectors e iBGP",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Interdomain Routing (BGP)",
        url: "https://book.systemsapproach.org/scaling/global.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para simular quais rotas cada roteador recebe ou rejeita numa topologia com Route Reflectors e apontar onde falta `next-hop-self` ou onde surge buraco negro. Comprove a simulação conferindo o sinal `*>` (válida e melhor) em `show bgp ipv4 unicast`.",
      prompt:
        "Na topologia Contratempo (`AS 64500`), `olaria` atua como Route Reflector tendo `matriz` (ligada a `provedora`) e `farol` (ligado a `provedorb`) como clientes iBGP via loopback sobre OSPF.\n\nEstado observado:\n- Em `farol`, `show bgp ipv4 unicast 203.0.113.0/25` mostra: [cole a saída, indicando se falta `>` ou se diz `inaccessible`]\n- Configuração iBGP de `matriz`, `olaria` e `farol`: [cole trechos resumidos]\n\nExplique:\n1. Por que a rota aparece na tabela BGP mas não entra na FIB (ou não é refletida);\n2. Quais atributos da RFC 4456 (`ORIGINATOR_ID`, `CLUSTER_LIST`) devem aparecer em `farol` quando a reflexão estiver correta;\n3. O que aconteceria no plano de dados se `olaria` fosse apenas RR fora do caminho versus no caminho físico dos pacotes.",
    },
    challenge:
      "No anel `matriz`–`olaria`–`farol` com OSPF anunciando as loopbacks (`10.40.255.1`, `10.41.255.1`, `10.42.255.1`), configure `olaria` como Route Reflector (`route-reflector-client`) para `matriz` e `farol` usando `update-source lo`. Observe primeiro `203.0.113.0/25` aparecer sem o símbolo `>` em `farol` por `NEXT_HOP` inalcançável (`198.51.100.0`), depois habilite `next-hop-self` nas bordas `matriz` e `farol`, valide `ORIGINATOR_ID` e `CLUSTER_LIST` em `show bgp ipv4 unicast 203.0.113.0/25` e derrube o enlace direto `matriz`–`farol` provando que as sessões iBGP não caem. Entregue as saídas antes e depois.",
    mastery: [
      "Explica a regra de split-horizon do iBGP e calcula o ganho de sessões ao adotar Route Reflectors.",
      "Fecha sessões iBGP via loopback sobre IGP e corrige rotas inacessíveis com `next-hop-self`.",
      "Lê `ORIGINATOR_ID` e `CLUSTER_LIST` para validar prevenção de loops em reflexão.",
      "Identifica e evita buracos negros de trânsito quando roteadores intermediários não conhecem rotas externas.",
    ],
    selfCheck: [
      {
        question:
          "Por que `farol` mostra `203.0.113.0/25` na tabela BGP recebida de `matriz`, mas não a marca com `>` nem a instala no kernel?",
        answer:
          "Ao repassar uma rota eBGP para um par iBGP, `matriz` preserva o `NEXT_HOP` original (`198.51.100.0`, IP da `provedora`). Se `farol` não tiver rota no IGP para `198.51.100.0/31`, o `NEXT_HOP` fica inalcançável e o BGP ignora a rota até `matriz` aplicar `next-hop-self` (substituindo pelo IP de loopback de `matriz`).",
      },
      {
        question:
          "Um Route Reflector recebe um prefixo de um par iBGP não-cliente. Para quem ele pode refletir esse prefixo?",
        answer:
          "Pela RFC 4456, rotas aprendidas de um não-cliente só são refletidas para os clientes do Route Reflector e para vizinhos eBGP — nunca para outros não-clientes, pois todos os não-clientes devem formar malha completa entre si.",
      },
      {
        question:
          "Por que sessões iBGP entre roteadores de um anel devem usar `update-source lo` em vez dos IPs das interfaces físicas `/31`?",
        answer:
          "Se a sessão usar o IP da interface física direta entre `matriz` e `farol`, qualquer corte nesse cabo derruba a sessão TCP do iBGP imediatamente. Usando loopbacks alcançáveis via OSPF, o IGP redireciona os pacotes da sessão por `olaria` e o iBGP continua em `Established` sem reanunciar tabelas inteiras.",
      },
    ],
  }),

  defineTopic("rd-atributos-e-selecao-bgp", {
    summary:
      "Dominar as categorias de atributos BGP, o algoritmo completo de seleção de melhor caminho no FRR e a marcação de rotas com comunidades padrão (RFC 1997) e Large Communities (RFC 8092).",
    why: "O BGP não escolhe o caminho mais rápido nem o de menor latência: ele segue uma escada rígida de atributos que começa por política local (`Weight` e `LOCAL_PREF`) e só chega ao tamanho do `AS_PATH` no meio da lista. Quem não domina essa ordem mexe no `MED` tentando alterar a saída e nada muda, ou tenta filtrar cem prefixos por IP em vez de etiquetar fluxos com comunidades BGP limpas.",
    subtopics: [
      {
        id: "rd-atributos-e-selecao-bgp--categorias-de-atributos-bgp",
        text: "Classificação dos Path Attributes na RFC 4271: Well-Known Mandatory (`ORIGIN`, `AS_PATH`, `NEXT_HOP`), Well-Known Discretionary (`LOCAL_PREF`, `ATOMIC_AGGREGATE`), Optional Transitive (`COMMUNITY`, `LARGE_COMMUNITY`) e Optional Non-Transitive (`MED`, `ORIGINATOR_ID`)",
      },
      {
        id: "rd-atributos-e-selecao-bgp--algoritmo-completo-de-desempate",
        text: "Ordem de decisão de melhor caminho no FRRouting: `NEXT_HOP` alcançável -> maior `Weight` (local ao roteador) -> maior `LOCAL_PREF` -> originado localmente -> menor `AS_PATH` -> menor `ORIGIN` (`i < e < ?`) -> menor `MED` -> eBGP sobre iBGP -> menor custo IGP ao `NEXT_HOP` -> rota mais antiga / menor Router ID / menor IP do vizinho",
      },
      {
        id: "rd-atributos-e-selecao-bgp--weight-vs-local-pref",
        text: "Diferença de escopo entre `Weight` (proprietário/local à caixa, nunca sai em `UPDATE`) e `LOCAL_PREF` (propagado por todo o iBGP do `AS 64500`, garantindo saída consistente em `matriz`, `olaria` e `farol`)",
      },
      {
        id: "rd-atributos-e-selecao-bgp--as-path-e-origin",
        text: "Papel do `AS_PATH` na comparação de distância entre ASNs, manipulação por `set as-path prepend` e leitura do código `ORIGIN` (`i` vindo de `network`, `?` vindo de `redistribute`)",
      },
      {
        id: "rd-atributos-e-selecao-bgp--med-e-suas-armadilhas",
        text: "Multi-Exit Discriminator (`MED`): atributo opcional não transitivo que sugere ao AS vizinho qual ponto de entrada preferir entre múltiplos enlaces para o mesmo AS, e por que por padrão o BGP só compara `MED` de rotas vindas do mesmo AS vizinho (salvo `bgp always-compare-med`)",
      },
      {
        id: "rd-atributos-e-selecao-bgp--comunidades-padrao-e-bem-conhecidas",
        text: "Comunidades BGP de 32 bits (`ASN:valor`, RFC 1997) como etiquetas de política reutilizáveis e comunidades bem conhecidas: `NO_EXPORT` (não repassar a eBGP), `NO_ADVERTISE` (não repassar a ninguém) e `BLACKHOLE` (`65535:666`, RFC 7999)",
      },
      {
        id: "rd-atributos-e-selecao-bgp--large-communities-rfc8092",
        text: "BGP Large Communities de 96 bits (`ASN_global:funcao:parametro`, RFC 8092): solução limpa para ASNs de 32 bits que não cabiam nos 16 bits das comunidades clássicas, hoje padrão em IXPs e provedores modernos",
      },
      {
        id: "rd-atributos-e-selecao-bgp--politicas-com-route-map-e-community-list",
        text: "Implementação no FRR com `bgp community-list`, `bgp large-community-list`, `set community ... additive` (sem sobrescrever etiquetas existentes) e `neighbor ... send-community all` (já ativo por padrão no FRR moderno; `both` cobre apenas standard e extended, omitindo Large Communities)",
      },
      {
        id: "rd-atributos-e-selecao-bgp--inspecao-de-empate-e-bestpath",
        text: "Leitura cirúrgica de `show bgp ipv4 unicast <prefixo>` identificando exatamente qual passo do algoritmo eliminou o segundo caminho e quando habilitar `maximum-paths` para multipath BGP",
      },
    ],
    tools: [
      "FRRouting (`vtysh` com `route-map`, `bgp community-list` e `large-community-list`)",
      "`show bgp ipv4 unicast <prefixo>` exibindo `bestpath` e motivos de descarte",
      "`show bgp community` e `show bgp large-community` para filtrar tabela por etiqueta",
      "`clear bgp ipv4 unicast <vizinho> soft` aplicando mudanças sem queda",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4271 — A Border Gateway Protocol 4 (Path Attributes e Decision Process)",
        url: "https://www.rfc-editor.org/info/rfc4271",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8092 — BGP Large Communities Attribute",
        url: "https://www.rfc-editor.org/info/rfc8092",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 1997 — BGP Communities Attribute",
        url: "https://www.rfc-editor.org/info/rfc1997",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — BGP Path Selection e Communities",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como banca de simulação: dê duas rotas candidatas com atributos diferentes (e armadilhas como `LOCAL_PREF` vs `AS_PATH` ou `MED` de ASNs diferentes), tente prever a vencedora sozinho e peça que a IA aponte exatamente em qual degrau da tabela do FRR ocorreu o desempate.",
      prompt:
        "Teste meu domínio do algoritmo de seleção BGP do FRRouting criando 5 pares de rotas candidatas para o mesmo prefixo `203.0.113.0/24` recebidas no `AS 64500` (Contratempo).\n\nRegras dos cenários:\n- Inclua pelo menos um conflito entre `LOCAL_PREF` e `AS_PATH`, um caso onde o `MED` não é comparado por vir de ASNs distintos, um empate chegando ao custo IGP (hot-potato) e um caso com `NO_EXPORT` ou Large Community `64500:100:1`;\n- Não mostre o gabarito antes da minha resposta.\n\nDepois que eu indicar a rota vencedora e o degrau de desempate de cada cenário, corrija citando o atributo exato da RFC 4271/8092 e mostre o `route-map` mínimo no FRR para inverter a decisão no cenário `[escolha um número após minha resposta]`.",
    },
    challenge:
      "Faça `provedora` (`AS 64501`) e `provedorb` (`AS 64502`) anunciarem o mesmo prefixo `203.0.113.0/24` para o `AS 64500`. Crie um esquema de Large Communities próprio do Contratempo (`64500:10:1` para rotas de `provedora` e `64500:10:2` para rotas de `provedorb`), aplique `LOCAL_PREF 200` via `route-map` combinando `match large-community` para priorizar `provedora` em todo o AS e valide em `olaria` e `farol` que todos os roteadores elegeram o mesmo melhor caminho. Depois troque a preferência apenas editando o `route-map` da comunidade e rode `clear bgp * soft in`. Entregue `show bgp ipv4 unicast 203.0.113.0/24` antes e depois.",
    mastery: [
      "Aplica a ordem de desempate BGP do FRR de memória até o custo IGP e Router ID.",
      "Escolhe `LOCAL_PREF` para saída global do AS em vez de `Weight` ou `MED`.",
      "Classifica comunidades padrão, bem conhecidas (`NO_EXPORT`, `BLACKHOLE`) e Large Communities (RFC 8092).",
      "Escreve políticas modulares com `route-map` e `large-community-list` sem sobrescrever comunidades existentes.",
    ],
    selfCheck: [
      {
        question:
          "Uma rota tem `AS_PATH` de 4 saltos e `LOCAL_PREF 150`; outra tem `AS_PATH` de 1 salto e `LOCAL_PREF 100`. Qual o BGP escolhe?",
        answer:
          "Escolhe a rota de 4 saltos com `LOCAL_PREF 150`. Na ordem de seleção do BGP, `LOCAL_PREF` é avaliado antes do comprimento do `AS_PATH`, justamente para que a política explícita do administrador prevaleça sobre a contagem bruta de ASNs.",
      },
      {
        question:
          "Por que `set community 64500:100` sem a palavra-chave `additive` pode quebrar uma política já existente?",
        answer:
          "Sem `additive`, o comando substitui e apaga todas as comunidades que o prefixo já carregava (incluindo `NO_EXPORT` ou etiquetas de origem), podendo causar vazamento indevido de rotas para outro provedor ou perda de classificação no núcleo.",
      },
      {
        question:
          "Por que Large Communities (RFC 8092) substituíram comunidades clássicas de 32 bits em redes novas?",
        answer:
          "A comunidade clássica reserva apenas 16 bits para o número do ASN, o que não comporta ASNs de 32 bits (acima de 65535) alocados hoje pelo Registro.br e demais RIRs. A Large Community usa três campos de 32 bits (`GlobalAdmin:LocalData1:LocalData2`), comportando qualquer ASN nativamente.",
      },
    ],
  }),

  defineTopic("rd-multihoming-e-engenharia-de-trafego", {
    summary:
      "Operar borda multihomed com dois provedores controlando tráfego de saída (`LOCAL_PREF`) e entrada (`AS_PATH` prepending, mais específicos, comunidades), evitando trânsito acidental e usando Graceful Shutdown.",
    why: "Contratar dois links independentes (`provedora` em `matriz` e `provedorb` em `farol`) dá alta disponibilidade, mas traz desafios novos: você controla perfeitamente por onde os pacotes saem, mas só consegue influenciar por onde voltam. Sem filtros de saída corretos, o Contratempo pode virar ponte de trânsito entre as duas operadoras e saturar seus enlaces em minutos; sem Graceful Shutdown, toda manutenção derruba conexões ativas.",
    subtopics: [
      {
        id: "rd-multihoming-e-engenharia-de-trafego--default-partial-vs-full-table",
        text: "Volume de rotas recebido dos provedores: apenas rota padrão (`default-only`, leve mas cega à topologia externa), rotas parciais (clientes do provedor + default) ou `full routing table` (DFZ completa, exigindo mais RAM/FIB mas oferecendo decisão fina por destino)",
      },
      {
        id: "rd-multihoming-e-engenharia-de-trafego--controle-de-saida-local-pref",
        text: "Engenharia de tráfego de saída (outbound): ajuste de `LOCAL_PREF` na entrada de `provedora` e `provedorb` por provedor inteiro ou por blocos específicos, escolhendo saídas distintas para grupos de destinos com determinismo total",
      },
      {
        id: "rd-multihoming-e-engenharia-de-trafego--controle-de-entrada-prepending",
        text: "Engenharia de tráfego de entrada (inbound) com `AS_PATH` prepending (`set as-path prepend 64500 64500`): por que alongar o caminho nem sempre vence o `LOCAL_PREF` do outro lado e por que prepends exagerados (acima de 3–5) perdem eficácia e amplificam risco de hijack",
      },
      {
        id: "rd-multihoming-e-engenharia-de-trafego--mais-especificos-e-comunidades-provedor",
        text: "Outras alavancas de entrada: anúncio de prefixos mais específicos (ex.: dois `/24` de um `/23`, sempre mantendo o agregado como contingência e respeitando mínimo `/24` IPv4 e `/48` IPv6) e uso das comunidades de TE documentadas pelos provedores (baixar `LOCAL_PREF` ou fazer prepend seletivo)",
      },
      {
        id: "rd-multihoming-e-engenharia-de-trafego--prevencao-de-transito-acidental",
        text: "Bloqueio rigoroso contra virar trânsito acidental entre `provedora` e `provedorb`: aplicar `prefix-list` restrita aos blocos próprios (`192.0.2.0/24`) combinada com `bgp as-path access-list` `^$` (apenas rotas originadas localmente) em toda saída eBGP",
      },
      {
        id: "rd-multihoming-e-engenharia-de-trafego--roteamento-assimetrico-e-firewalls",
        text: "Roteamento assimétrico na borda (pacote sai por `matriz`->`provedora` e o retorno chega por `provedorb`->`farol`): por que isso é normal na internet, mas derruba firewalls stateful independentes em `matriz` e `farol` se eles não compartilharem estado ou não ficarem atrás da borda BGP",
      },
      {
        id: "rd-multihoming-e-engenharia-de-trafego--bfd-em-ebgp-e-queda-de-transito",
        text: "Uso de BFD nas sessões eBGP diretas com os provedores (quando suportado) para retirar rotas em sub-segundo em vez de esperar o `Hold Time` de 90–180 segundos após falha silenciosa de camada 2",
      },
      {
        id: "rd-multihoming-e-engenharia-de-trafego--graceful-shutdown-rfc8326",
        text: "Manutenção planejada sem corte com BGP Graceful Shutdown (RFC 8326): enviar a comunidade bem conhecida `GRACEFUL_SHUTDOWN` (`65535:0`) antes de derrubar a sessão para que os vizinhos reduzam o `LOCAL_PREF` para 0 e drenem o tráfego suavemente",
      },
    ],
    tools: [
      "FRRouting (`bgpd` e `bfdd` no `vtysh`)",
      "`bgp as-path access-list` (`^$`) e `ip prefix-list` de saída",
      "`set community graceful-shutdown additive` (RFC 8326)",
      "`traceroute` nos dois sentidos (saindo do Contratempo e entrando a partir de `provedora`/`provedorb`)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 8326 — Graceful BGP Session Shutdown",
        url: "https://www.rfc-editor.org/info/rfc8326",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — BGP Route Filtering e Graceful Shutdown",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas Práticas de Operação de Sistemas Autônomos",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "RFC 4271 — BGP-4 (anúncio e seleção em multihoming)",
        url: "https://www.rfc-editor.org/info/rfc4271",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar planos de engenharia de tráfego multihomed cobrando duas checagens obrigatórias: garantia de que o AS nunca vira trânsito acidental e impacto de assimetria em firewalls. Teste a política injetando um prefixo externo em `provedora` e verificando se ele jamais aparece em `provedorb`.",
      prompt:
        "Revise a política de multihoming do Contratempo (`AS 64500`, bloco `192.0.2.0/24`) conectado a `provedora` (`AS 64501`, principal) e `provedorb` (`AS 64502`, contingência).\n\nConfiguração de saída atual nos dois roteadores de borda:\n[cole os blocos `route-map`, `prefix-list` e `as-path access-list`]\n\nVerifique:\n1. Se um erro de filtro permitiria que `provedorb` aprendesse `203.0.113.0/25` (da `provedora`) atravessando o `AS 64500`;\n2. Como estruturar um `route-map` de manutenção com a comunidade `65535:0` (RFC 8326) antes de desligar `matriz`–`provedora`;\n3. Onde posicionar o firewall stateful da borda para que um retorno assimétrico via `farol` não derrube conexões TCP abertas por `matriz`.",
    },
    challenge:
      "Na topologia Contratempo com `matriz`, `olaria`, `farol`, `provedora` e `provedorb`, torne `provedora` o caminho preferido de saída (`LOCAL_PREF 200`) e de entrada (aplicando `set as-path prepend 64500 64500` no anúncio para `provedorb`). Aplique filtro estrito de saída (`prefix-list` + `as-path ^$`) e comprove em `provedorb` que `203.0.113.0/25` jamais vaza pelo `AS 64500`. Em seguida, simule uma manutenção em `matriz` enviando `graceful-shutdown` (`65535:0`) para `provedora`, observe o tráfego migrar sem perda para `provedorb` antes de desativar a sessão e entregue o passo a passo com as capturas de `show bgp`.",
    mastery: [
      "Escolhe conscientemente entre rota padrão, tabela parcial e tabela completa conforme hardware e perfil de tráfego.",
      "Combina `LOCAL_PREF` na saída com prepending, mais específicos e comunidades na entrada.",
      "Impede trânsito acidental combinando `prefix-list` restrita e filtro `as-path ^$` na saída eBGP.",
      "Executa drenagem limpa de sessão com BGP Graceful Shutdown (RFC 8326) e prevê efeitos de assimetria em firewalls.",
    ],
    selfCheck: [
      {
        question:
          "Você aplicou `set as-path prepend 64500 64500 64500` no anúncio para `provedorb`, mas clientes da própria `provedorb` continuam entrando por ela. Por quê?",
        answer:
          "Operadoras costumam atribuir `LOCAL_PREF` mais alto para rotas recebidas diretamente de seus clientes do que para rotas aprendidas via trânsito ou peering. Como `LOCAL_PREF` vence `AS_PATH`, nenhum número de prepends altera a preferência interna da `provedorb` — para isso é preciso usar a comunidade de TE de rebaixamento de `LOCAL_PREF` oferecida por ela.",
      },
      {
        question:
          "Como um `AS 64500` multihomed acaba virando trânsito acidental entre `provedora` e `provedorb`?",
        answer:
          "Sem filtro de saída (`prefix-list` só dos blocos próprios e `as-path ^$`), as rotas aprendidas de `provedora` via eBGP chegam a `farol` pelo iBGP e são reanunciadas a `provedorb`. Se `provedorb` julgar o caminho pelo `AS 64500` mais curto que sua própria rota, despeja tráfego de terceiros nos links do Contratempo.",
      },
      {
        question:
          "Por que a comunidade `65535:0` (RFC 8326) reduz perdas em manutenção comparada a simplesmente dar `shutdown` no vizinho?",
        answer:
          "Ao dar `shutdown` direto, os pacotes ainda em voo e o tempo até a retirada convergir geram perdas breves. Anunciar `65535:0` segundos antes sinaliza aos pares que reduzam o `LOCAL_PREF` daquelas rotas para 0 enquanto o enlace ainda encaminha pacotes, drenando o fluxo para o caminho alternativo antes do corte físico.",
      },
    ],
  }),

  defineTopic("rd-ixp-peering-e-transito", {
    summary:
      "Diferenciar trânsito IP de peering privado e público, operar em Pontos de Troca de Tráfego (IXP / IX.br) com Route Servers (BIRD) e consultar PeeringDB, Registro.br e LACNIC.",
    why: "Sem peering em um IXP, um pacote saindo do Contratempo em São Paulo para uma universidade ou plataforma de streaming na mesma cidade pode atravessar dois provedores de trânsito — às vezes saindo do país e voltando. Conectar-se ao IX.br encurta saltos, reduz latência e alivia a conta de trânsito pago, desde que o engenheiro respeite as regras estritas da rede camada 2 do IXP e as comunidades do Route Server.",
    subtopics: [
      {
        id: "rd-ixp-peering-e-transito--transito-vs-peering",
        text: "Trânsito IP versus peering: no trânsito você paga um provedor para alcançar a internet inteira (`0.0.0.0/0` ou full table); no peering duas redes trocam tráfego diretamente apenas entre seus próprios prefixos e os de seus clientes, geralmente sem cobrança mútua (settlement-free)",
      },
      {
        id: "rd-ixp-peering-e-transito--pni-vs-ixp-publico",
        text: "Peering privado (PNI, cabo dedicado entre dois ASNs com volume muito alto) versus peering público em Ponto de Troca de Tráfego (IXP), onde uma única conexão física permite conversar com centenas de ASNs simultaneamente",
      },
      {
        id: "rd-ixp-peering-e-transito--arquitetura-camada-2-do-ixp",
        text: "Operação na LAN camada 2 de um IXP: interface do roteador conectada à VLAN de peering com endereço IP da faixa do IX, desativando estritamente protocolos de controle locais (STP, CDP, LLDP, Proxy ARP, ICMP Redirect e multicast desnecessário) para não ser colocado em quarentena",
      },
      {
        id: "rd-ixp-peering-e-transito--route-servers-bird-e-openbgpd",
        text: "Route Servers (BIRD ou OpenBGPD) em IXPs: em vez de abrir 400 sessões bilaterais, o participante fecha sessão eBGP com o par de Route Servers, que redistribuem prefixos preservando o `NEXT_HOP` do participante original e omitindo o próprio ASN do `AS_PATH` (RFC 7947)",
      },
      {
        id: "rd-ixp-peering-e-transito--ecossistema-ixbr-registrobr-e-lacnic",
        text: "Ecossistema de interconexão no Brasil e América Latina: IX.br (operado pelo NIC.br, entre os maiores conjuntos de IXPs do mundo), Registro.br (alocação nacional de ASN e blocos IPv4/IPv6 no Brasil) e LACNIC (Registro Regional da América Latina e Caribe)",
      },
      {
        id: "rd-ixp-peering-e-transito--peeringdb-e-politicas-de-peering",
        text: "Uso operacional do PeeringDB: consulta de locais físicos (PIX/data centers), velocidades de porta, e-mail de NOC/peering, limite recomendado de `max-prefix` IPv4/IPv6 e classificação da política de peering (aberta, seletiva ou restrita)",
      },
      {
        id: "rd-ixp-peering-e-transito--comunidades-de-controle-no-ixbr",
        text: "Comunidades BGP do Route Server (como no IX.br): controlar seletivamente para quais participantes anunciar ou não anunciar um prefixo, aplicar prepending por ASN destino e sinalizar mitigação `BLACKHOLE` em caso de ataque volumétrico",
      },
      {
        id: "rd-ixp-peering-e-transito--diagnostico-de-peering-e-ganho-de-latencia",
        text: "Medição prática do valor do IXP: comparação de `traceroute`, contagem de saltos de AS (`AS_PATH`), RTT e volume desviado do trânsito para a porta do IX, somada à preferência `LOCAL_PREF` (clientes > peering > trânsito)",
      },
    ],
    tools: [
      "BIRD (`birdc`) ou FRRouting simulando um Route Server de IXP no Containerlab",
      "PeeringDB (consulta web ou API pública) para checar `max-prefix` e política de pares",
      "`whois` (Registro.br / LACNIC) para conferir titularidade de ASNs e blocos",
      "`mtr` e `show bgp` comparando RTT e `AS_PATH` via trânsito versus via IXP",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "IX.br (NIC.br) — Documentação técnica, regras da LAN e comunidades BGP",
        url: "https://ix.br/documentacao",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "PeeringDB — Documentação oficial",
        url: "https://docs.peeringdb.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BIRD Internet Routing Daemon — Documentação oficial",
        url: "https://bird.network.cz/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LACNIC — Registro de Endereços da Internet para a América Latina e Caribe",
        url: "https://www.lacnic.net/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Registro.br — Numeração IP e Sistemas Autônomos no Brasil",
        url: "https://registro.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar a checklist de preparação de interface física/VLAN antes de ligar um roteador num IXP (quais protocolos L2 desligar e quais comunidades configurar) e validar a hierarquia de `LOCAL_PREF`. Confirme sempre os números exatos de comunidade diretamente na documentação vigente do IX.br.",
      prompt:
        "O Contratempo (`AS 64500`) vai se conectar a um IXP simulado com Route Server (ASN `64510`, LAN `198.51.100.128/25`) mantendo `provedora` e `provedorb` como trânsito.\n\nParâmetros:\n- `LOCAL_PREF` atual do trânsito: `100`\n- Roteador ligado ao IXP: `matriz` (`198.51.100.131/25`)\n- Participante remoto no IXP: `universidade` (`AS 64520`, `198.51.100.140/25`)\n\nElabore:\n1. A lista de protocolos L2/L3 que precisam estar desabilitados na interface voltada à LAN do IXP e o motivo de cada um;\n2. Como o pacote de dados flui entre `matriz` e `universidade` quando a rota foi aprendida via Route Server (explicando por que o Route Server não está no plano de dados);\n3. A hierarquia recomendada de `LOCAL_PREF` entre clientes, peering no IXP e trânsito, com a configuração equivalente no FRR.",
    },
    challenge:
      "Suba uma LAN de IXP simulada no Containerlab com um switch Linux (`bridge`) ligando três participantes (`matriz` `AS 64500`, `provedora` `AS 64501` e `universidade` `AS 64520`) a um Route Server rodando BIRD (`rs-client` configurado para não inserir seu ASN no `AS_PATH` e preservar `NEXT_HOP`). Feche sessões eBGP dos três participantes apenas com o Route Server (sem sessão direta entre `matriz` e `universidade`), configure `LOCAL_PREF 150` nas rotas do IXP e comprove com `show bgp ipv4 unicast` e `traceroute` que o plano de controle passa pelo BIRD mas os pacotes de dados saltam direto de `matriz` para `universidade` na LAN do IXP. Entregue a configuração do BIRD, do FRR e o `traceroute`.",
    mastery: [
      "Explica a diferença técnica e econômica entre trânsito IP, peering privado (PNI) e IXP público.",
      "Justifica como o Route Server desacopla plano de controle e plano de dados preservando `NEXT_HOP` e omitindo seu ASN.",
      "Enumera os cuidados obrigatórios numa porta de IXP (limpeza L2, `max-prefix`, políticas e comunidades).",
      "Usa PeeringDB, Registro.br e documentação do IX.br para planejar sessões de interconexão.",
    ],
    selfCheck: [
      {
        question:
          "Se o Route Server de um IXP reiniciar, o tráfego que já estava passando entre `matriz` e `universidade` cai imediatamente? E por que os pacotes não passam pela CPU do Route Server?",
        answer:
          "O Route Server participa apenas do plano de controle (troca de mensagens BGP) e mantém o `NEXT_HOP` apontando direto para o IP de cada participante na LAN do IXP, portanto os pacotes de dados nunca passam por ele. Porém, se o Route Server cair sem redundância (par RS1/RS2) e a sessão encerrar, as rotas aprendidas dele são retiradas — por isso IXPs operam sempre com dois Route Servers independentes.",
      },
      {
        question:
          "Por que IXPs como o IX.br colocam em quarentena portas que enviam quadros STP, LLDP ou múltiplos MACs diferentes?",
        answer:
          "A infraestrutura do IXP é uma grande rede camada 2 compartilhada por centenas de roteadores críticos. Quadros de descoberta, loops STP ou enxurradas de broadcast/MACs podem derrubar a estabilidade de todos os participantes; por isso, exige-se apenas um MAC por porta (salvo acordos específicos) e apenas tráfego ARP/NDP e unicast legítimo.",
      },
      {
        question: "Por que o padrão de `LOCAL_PREF` em um ASN é `clientes > peering > trânsito`?",
        answer:
          "Enviar tráfego para um cliente gera receita ou atende diretamente sua própria rede; enviar via peering em IXP tem custo marginal baixo e menor latência; deixar trânsito com o menor `LOCAL_PREF` usa o link pago apenas quando não existe caminho direto pelo cliente ou pelo IXP.",
      },
    ],
  }),

  defineTopic("rd-seguranca-bgp-rpki-e-manrs", {
    summary:
      "Defender a borda BGP contra sequestros de prefixo e vazamentos de rota (RFC 7908) aplicando filtros de bogons, `max-prefix`, IRR, RPKI/ROA com ROV (RFC 6480) e os princípios MANRS.",
    why: "O BGP nasceu confiando na palavra do vizinho: basta um erro de digitação em um provedor ou um anúncio malicioso de prefixo mais específico para desviar o tráfego de toda uma instituição para o lugar errado em segundos. Proteger o `AS 64500` do Contratempo exige camadas complementares — filtros estritos, validação criptográfica de origem com RPKI (descartando `Invalid`) e aderência às normas operacionais do programa MANRS.",
    subtopics: [
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--sequestro-de-prefixo-e-route-leak",
        text: "Diferença entre sequestro de prefixo (route hijack: anunciar prefixo de terceiros com origem forjada ou mais específico `/24` para vencer por longest-match) e vazamento de rota (route leak, RFC 7908: reanunciar rotas de um provedor/peer a outro violando o modelo vale-livre)",
      },
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--filtros-bogon-tamanho-e-max-prefix",
        text: "Higiene obrigatória em toda sessão eBGP: descarte de prefixos bogon (RFC 1918, RFC 5737, RFC 6598, não alocados), recusa de prefixos maiores que `/24` IPv4 ou `/48` IPv6 e trava `neighbor ... maximum-prefix` com `warning-only` ou desligamento com `restart`",
      },
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--irr-objetos-route-e-as-set",
        text: "Internet Routing Registry (IRR): registro de objetos `route`, `route6` e `as-set` (ex.: no Registro.br/RADb) para gerar `prefix-list` de clientes automaticamente com ferramentas como `bgpq4`, e seus limites por depender de dados mantidos manualmente",
      },
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--rpki-rfc6480-e-emissao-de-roas",
        text: "RPKI (Resource Public Key Infrastructure, RFC 6480): cadeia criptográfica X.509 partindo dos RIRs (LACNIC/Registro.br) até o titular do bloco, emitindo ROAs (Route Origin Authorizations) que vinculam prefixo, `maxLength` mínimo necessário e ASN autorizado",
      },
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--armadilha-do-maxlength-no-roa",
        text: "Cuidado crítico ao criar ROAs (RFC 9319): definir `maxLength` largo demais (ex.: `/24` num ROA para um `/22` que só anuncia o `/22`) deixa brecha para sequestro por subprefixo forjado; `maxLength` deve refletir exatamente os comprimentos realmente anunciados",
      },
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--rov-protocolo-rtr-e-descarte-invalid",
        text: "Route Origin Validation (ROV): validador local (como Routinator ou StayRTR) baixando repositórios RPKI e entregando a tabela validada ao roteador FRR via protocolo RTR (RFC 8210), classificando rotas em `Valid`, `NotFound` e `Invalid` (RFC 6811 e RFC 8481) — e a recomendação operacional de descartar `Invalid` na entrada (RFC 7115 e MANRS)",
      },
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--aspa-e-prevencao-de-route-leaks",
        text: "Por que o RPKI/ROV sozinho valida apenas o ASN de origem (não impedindo route leaks onde o originador continua legítimo) e como `BGP Roles` / `Only-to-Customer` (RFC 9234) e a evolução do ASPA atuam na detecção de vazamentos",
      },
      {
        id: "rd-seguranca-bgp-rpki-e-manrs--quatro-acoes-manrs",
        text: "Os quatro pilares do programa MANRS para operadores de rede: filtragem de anúncios incorretos, anti-spoofing (uRPF/BCP 38), coordenação global (contatos atualizados no Registro.br e PeeringDB) e validação global (IRR e RPKI ROAs)",
      },
    ],
    tools: [
      "FRRouting módulo `rpki` (`rpki cache`, `match rpki invalid` no `route-map`)",
      "StayRTR ou Routinator simulando servidor RTR local com arquivo JSON de ROAs",
      "`bgpq4` para gerar `ip prefix-list` a partir de objetos IRR",
      "`show rpki prefix-table` e `show bgp ipv4 unicast` conferindo estado `Valid`/`Invalid`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 6480 — An Infrastructure to Support Secure Internet Routing (RPKI)",
        url: "https://www.rfc-editor.org/info/rfc6480",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MANRS — Mutually Agreed Norms for Routing Security (Network Operators)",
        url: "https://www.manrs.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "RIPE NCC — Resource Public Key Infrastructure (RPKI) Documentation",
        url: "https://www.ripe.net/support/get-started/resource-public-key-infrastructure-rpki/what-is-rpki/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "RIPE-688 — Routing Security Best Current Operational Practices",
        url: "https://www.ripe.net/publications/docs/ripe-688/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 7908 — Problem Definition and Classification of BGP Route Leaks",
        url: "https://www.rfc-editor.org/info/rfc7908",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar sua política de entrada BGP procurando brechas de bogons, `maxLength` permissivo em ROAs e ausência de `maximum-prefix`. Valide sempre o bloqueio de uma rota `Invalid` simulando um anúncio com ASN errado contra um servidor RTR local.",
      prompt:
        "Audite o pacote de segurança BGP planejado para a borda do Contratempo (`AS 64500`, bloco `192.0.2.0/24` e `2001:db8:40::/48`) seguindo MANRS e RPKI.\n\nRegras atuais:\n- ROA planejado: `[prefixo, maxLength, ASN]`\n- `route-map` de entrada para `provedora`: [cole aqui]\n- Limite `maximum-prefix` configurado: [informe]\n\nAvalie de forma defensiva:\n1. Se o `maxLength` do ROA abre espaço para anúncio de subprefixo não utilizado;\n2. Se o `route-map` descarta bogons (RFC 1918, RFC 6598, `127.0.0.0/8`, `169.254.0.0/16`, `224.0.0.0/4`, abrindo exceção controlada apenas para a RFC 5737 no laboratório), prefixos longos demais (`/25`–`/32` na DFZ em produção, ou `/26`–`/32` neste laboratório para comportar os dois `/25` em `203.0.113.0/24`) e rotas marcadas como `rpki invalid`, mantendo `NotFound` aceito;\n3. Como testar no laboratório com StayRTR + FRR que `10.99.0.0/24` cai pelo filtro de bogon, `203.0.113.64/26` cai pelo filtro de tamanho e `203.0.113.0/25` anunciado pelo ASN errado cai especificamente por `Invalid` no ROV sem entrar na FIB.",
    },
    challenge:
      "No laboratório Contratempo, suba um servidor RTR leve (como StayRTR apontando para um arquivo JSON local de ROAs autorizando `203.0.113.0/25` com `maxLength 25` para `AS 64501` e `203.0.113.128/25` com `maxLength 25` para `AS 64502`). Conecte `matriz` ao servidor RTR com o módulo `rpki` do FRR e crie um `route-map` de entrada com `maximum-prefix 100` que descarte: (1) bogons (RFC 1918, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16` e `224.0.0.0/4`, abrindo exceção controlada para os blocos RFC 5737 usados como espaço público simulado); (2) prefixos fora de `/8`–`/25` (lembrando que na DFZ em produção o corte é `/8`–`/24`, estendido até `/25` aqui apenas para dividir `203.0.113.0/24` entre os dois provedores de estudo); e (3) qualquer rota com `match rpki invalid`. Prove separadamente que `10.99.0.0/24` cai no filtro de bogon, que `203.0.113.64/26` cai no filtro de tamanho, que `203.0.113.0/25` vindo de `provedora` (`AS 64501`) sobe como `Valid` e que `203.0.113.0/25` anunciado indevidamente por `provedorb` (`AS 64502`) é rejeitado especificamente pelo `match rpki invalid` antes da FIB. Entregue o JSON de ROA, o `route-map` e as saídas de `show rpki prefix-table`, `show route-map` e `show bgp ipv4 unicast`.",
    mastery: [
      "Diferencia route hijack de route leak e explica por que RPKI/ROV impede o primeiro mas exige filtros/RFC 9234 para o segundo.",
      "Emite e revisa ROAs escolhendo o `maxLength` mínimo necessário para evitar brechas de subprefixo.",
      "Configura validação ROV via RTR no FRR descartando rotas `Invalid` e protegendo sessões com `maximum-prefix` e filtro de bogons.",
      "Aplica os quatro pilares do programa MANRS na rotina de operação de um Sistema Autônomo.",
    ],
    selfCheck: [
      {
        question:
          "Por que descartar rotas `RPKI NotFound` na borda quebraria o acesso à internet hoje?",
        answer:
          "`NotFound` significa apenas que o titular legítimo daquele prefixo ainda não publicou um ROA no RPKI — não que a rota seja falsa. A prática recomendada (RFC 6811, RFC 7115 e MANRS) é descartar exclusivamente rotas `Invalid` (que contradizem um ROA assinado existente) e aceitar `Valid` e `NotFound`.",
      },
      {
        question:
          "Um ROA para `2001:db8:40::/46` foi criado com `maxLength = 48`, mas o ASN anuncia apenas o `/46` agregado. Qual risco isso cria?",
        answer:
          "Se outro ator forjar o ASN de origem e anunciar `2001:db8:40::/48`, esse anúncio mais específico (aceito na DFZ por ser `/48`) será validado como `Valid` pelo ROV por caber no `maxLength = 48` e vencerá o `/46` legítimo por prefixo mais longo. Pela RFC 9319, o correto é manter `maxLength = 46` se apenas o `/46` for anunciado.",
      },
      {
        question:
          "Por que um filtro de bogons e `maximum-prefix` continua obrigatório mesmo com ROV ativo?",
        answer:
          "O RPKI valida apenas se o ASN de origem tem autorização para aquele prefixo; ele não impede que um vizinho com erro de configuração despeje centenas de milhares de rotas válidas (vazamento de tabela completa) estourando a memória da FIB do seu roteador, o que só o `maximum-prefix` e filtros de escopo seguram.",
      },
    ],
  }),

  defineTopic("rd-bgp-em-ipv6-e-mp-bgp", {
    summary:
      "Operar MP-BGP (RFC 4760) em bordas dual-stack com famílias IPv4 e IPv6 isoladas, entender next-hop IPv6 para rotas IPv4 (RFC 8950) e manter simetria de filtros e RPKI nas duas pilhas.",
    why: "Uma falha recorrente em bordas corporativas e provedores é cuidar com rigor dos filtros IPv4 e deixar a família IPv6 aberta com políticas improvisadas ou misturada na mesma sessão sem isolamento. Dominar o Multiprotocol BGP (MP-BGP) e o padrão `no bgp default ipv4-unicast` no FRR garante operação dual-stack limpa no Contratempo — e abre caminho direto para o EVPN que também roda sobre MP-BGP em data centers.",
    subtopics: [
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--mp-bgp-rfc4760-afi-safi",
        text: "Multiprotocol Extensions for BGP-4 (RFC 4760): negociação de capacidades no `OPEN` usando pares AFI/SAFI (`IPv4 Unicast`, `IPv6 Unicast`, `L2VPN EVPN`) e transporte de prefixos e next-hops não-IPv4 nos atributos `MP_REACH_NLRI` e `MP_UNREACH_NLRI`",
      },
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--no-bgp-default-ipv4-unicast",
        text: "Boa prática estrutural no FRRouting: declarar `no bgp default ipv4-unicast` para impedir que vizinhos IPv6 sejam ativados por acidente na família IPv4 e habilitar cada par explicitamente dentro de `address-family ipv4 unicast` ou `address-family ipv6 unicast`",
      },
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--sessoes-separadas-vs-sessao-unica",
        text: "Transporte dedicado por família (sessão TCP IPv4 para rotas IPv4 e sessão TCP IPv6 para rotas IPv6) versus sessão única multiprotocolo: por que provedores e IXPs costumam preferir sessões separadas para isolar quedas, logs e `NEXT_HOP` nativo",
      },
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--rfc8950-next-hop-ipv6-para-ipv4",
        text: "Extended Next Hop Encoding (RFC 8950, evoluindo a RFC 5549): anúncio de prefixos IPv4 carregando um `NEXT_HOP` IPv6 (inclusive link-local em BGP unnumbered no FRR), eliminando endereçamento IPv4 nos enlaces entre roteadores de data center",
      },
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--prefixo-minimo-barra-48-ipv6",
        text: "Limites de visibilidade global na DFZ: aceitação padrão até `/48` em IPv6 e `/24` em IPv4 — por que anunciar um `/64` da VLAN `sala` na borda eBGP será descartado pelos provedores enquanto `2001:db8:40::/48` propaga normalmente",
      },
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--next-hop-link-local-em-ebgp-ipv6",
        text: "Duplo `NEXT_HOP` no `MP_REACH_NLRI` em enlaces compartilhados IPv6 (RFC 2545): envio simultâneo do GUA e do link-local `fe80::` no anúncio eBGP para evitar redirecionamentos, e o cuidado com `next-hop-self` ao propagar no iBGP",
      },
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--simetria-de-filtros-e-rpki-dual-stack",
        text: "Paridade de segurança nas duas famílias: criar `ipv6 prefix-list` de bogons IPv6 (`::/0` indesejado, `fe80::/10`, `fc00::/7`, `2001:db8::/32` em produção), limites `maximum-prefix` próprios para IPv6 e ROAs/ROV cobrindo tanto `192.0.2.0/24` quanto `2001:db8:40::/48`",
      },
      {
        id: "rd-bgp-em-ipv6-e-mp-bgp--verificacao-dual-stack-no-vtysh",
        text: "Inspeção separada por família no FRR (`show bgp ipv6 unicast summary`, `show bgp ipv6 unicast`, `show ipv6 route bgp`) e leitura de capacidades negociadas em `show bgp neighbors` (`Extended nexthop encoding`)",
      },
    ],
    tools: [
      "FRRouting (`bgpd` com `address-family ipv4 unicast` e `ipv6 unicast`)",
      "`show bgp ipv6 unicast summary` e `show bgp neighbors` (seção Capabilities)",
      "Wireshark com filtros `bgp.mp_reach_nlri` e `ipv6 && tcp.port == 179`",
      "`ip -6 route show proto bgp` e `ip route show proto bgp` (incluindo `via inet6` na RFC 8950)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4760 — Multiprotocol Extensions for BGP-4",
        url: "https://www.rfc-editor.org/info/rfc4760",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title:
          "RFC 8950 — Advertising IPv4 Network Layer Reachability Information (NLRI) with an IPv6 Next Hop",
        url: "https://www.rfc-editor.org/info/rfc8950",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting Documentation — MP-BGP, IPv6 Unicast e BGP Unnumbered",
        url: "https://docs.frrouting.org/en/latest/bgp.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Portal IPv6.br (NIC.br) — BGP com IPv6 e boas práticas",
        url: "https://ipv6.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para auditar configurações dual-stack no FRR verificando se `no bgp default ipv4-unicast` está presente e se toda proteção aplicada ao IPv4 (`prefix-list`, `as-path ^$`, `maximum-prefix`, RPKI) tem espelho exato na `address-family ipv6 unicast`. Valide no `vtysh` com `show running-config bgpd`.",
      prompt:
        "Compare as duas `address-family` (`ipv4 unicast` e `ipv6 unicast`) da configuração BGP de borda do Contratempo (`matriz`, `AS 64500`) e aponte assimetrias de segurança ou erros de MP-BGP.\n\nConfiguração atual no FRRouting:\n[cole o bloco `router bgp 64500` sem segredos reais]\n\nVerifique:\n1. Se falta `no bgp default ipv4-unicast` ou ativação explícita de algum vizinho;\n2. Se a família IPv6 possui filtros equivalentes de bogons, comprimento máximo `/48`, `as-path ^$` na saída, `maximum-prefix` e descarte `rpki invalid`;\n3. Como habilitar `capability extended-nexthop` (RFC 8950) num enlace de teste IPv6-only entre `matriz` e `olaria` e qual saída de `ip route` no Linux confirma o encaminhamento de IPv4 sobre next-hop IPv6.",
    },
    challenge:
      "Ative a operação dual-stack completa na borda do Contratempo (`matriz` e `farol` em `AS 64500` com `provedora` e `provedorb`), usando `no bgp default ipv4-unicast` e sessões eBGP separadas por família anunciando `192.0.2.0/24` (com `blackhole` âncora) e `2001:db8:40::/48` (com `ipv6 route ... blackhole`). Aplique filtros simétricos e ROAs para as duas famílias. Como bônus obrigatório, configure um enlace interno com `capability extended-nexthop` (RFC 8950) anunciando um prefixo IPv4 sobre sessão IPv6 sem configurar IPv4 na interface e capture a linha `via inet6 fe80::...` no `ip route show`. Entregue as saídas de `show bgp ipv6 unicast summary`, `show bgp neighbors` e `ip route`.",
    mastery: [
      "Explica o funcionamento de `MP_REACH_NLRI` e AFI/SAFI na RFC 4760 e usa `no bgp default ipv4-unicast` por padrão.",
      "Justifica quando separar sessões IPv4/IPv6 na borda externa versus usar RFC 8950 (next-hop IPv6 para IPv4) em enlaces internos.",
      "Aplica os limites de prefixo da DFZ (`/24` IPv4 e `/48` IPv6) e trata corretamente next-hops link-local em IPv6.",
      "Mantém paridade completa de filtros, `maximum-prefix` e RPKI entre as duas famílias de endereços.",
    ],
    selfCheck: [
      {
        question:
          "Por que omitir `no bgp default ipv4-unicast` no FRRouting causa confusão ao configurar um vizinho IPv6?",
        answer:
          "Sem esse comando, o FRR ativa automaticamente qualquer novo `neighbor` — mesmo com endereço IPv6 — dentro de `address-family ipv4 unicast`. Isso dispara negociação indesejada de rotas IPv4 sobre a sessão IPv6 (ou mensagens de erro de next-hop), misturando políticas que deveriam permanecer isoladas.",
      },
      {
        question:
          "Como um roteador Linux consegue encaminhar um pacote IPv4 usando um `NEXT_HOP` IPv6 pela RFC 8950 sem fazer NAT?",
        answer:
          "O pacote IPv4 continua intacto na camada 3. O `NEXT_HOP` serve apenas para o roteador descobrir o endereço MAC do próximo salto no enlace Ethernet — em vez de resolver por ARP em IPv4, o kernel resolve o MAC do vizinho IPv6 via Neighbor Discovery (NDP) e encapsula o pacote IPv4 diretamente naquele quadro Ethernet.",
      },
      {
        question:
          "Por que anunciar `2001:db8:40:10::/64` diretamente para `provedora` falha na internet real mesmo estando funcional no laboratório?",
        answer:
          "Operadoras e IXPs filtram anúncios IPv6 mais longos que `/48` para impedir o crescimento descontrolado da tabela global (DFZ). No Contratempo, a borda deve anunciar o agregado `/48` (`2001:db8:40::/48`) ancorado em `blackhole` e manter os `/64` internos apenas no IGP.",
      },
    ],
  }),
];
