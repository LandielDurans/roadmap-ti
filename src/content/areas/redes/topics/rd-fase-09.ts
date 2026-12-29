import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_09: Topic[] = [
  defineTopic("rd-acls-e-firewall-stateful", {
    summary:
      "Construir políticas de filtragem por zonas com bloqueio padrão (`default deny`), diferenciar ACLs stateless de firewall stateful (`conntrack`) e operar `nftables` com `sets`, `maps` e logs controlados.",
    why: "Separar o Contratempo nas VLANs `sala`, `visita`, `gerencia` e `midia` não cria segurança enquanto o roteador encaminhar tudo livremente entre elas. Um firewall stateful bem desenhado em `nftables` transforma a segmentação em política verificável: bloqueia tudo por padrão, libera só fluxos documentados, acompanha o estado das conexões na volta e registra descartes sem travar o disco.",
    subtopics: [
      {
        id: "rd-acls-e-firewall-stateful--acl-stateless-vs-firewall-stateful",
        text: "ACLs sem estado (avaliam cada pacote isoladamente, obrigando a liberar portas altas efêmeras no retorno) versus firewall stateful com `conntrack` (`NEW`, `ESTABLISHED`, `RELATED`, `INVALID`), liberando automaticamente apenas a volta de sessões legítimas",
      },
      {
        id: "rd-acls-e-firewall-stateful--zonas-e-default-deny",
        text: "Desenho por zonas de confiança (`sala`, `visita`, `gerencia`, `midia`, `wan`) com política `policy drop` (default deny): qualquer novo serviço ou VLAN nasce fechado até ter origem, destino, protocolo e porta aprovados",
      },
      {
        id: "rd-acls-e-firewall-stateful--arquitetura-nftables-familia-inet",
        text: "Arquitetura do `nftables` no kernel Linux: família `inet` aplicando regras unificadas para IPv4 e IPv6 no mesmo conjunto de tabelas e cadeias, evitando que uma liberação ou bloqueio esqueça a pilha IPv6",
      },
      {
        id: "rd-acls-e-firewall-stateful--hooks-input-forward-output",
        text: "Diferença crítica entre hooks Netfilter: `input` (tráfego destinado ao próprio roteador, como SSH/BGP/OSPF), `output` (gerado pelo roteador) e `forward` (pacotes atravessando o roteador entre VLANs ou rumo à WAN — onde fica o filtro de trânsito)",
      },
      {
        id: "rd-acls-e-firewall-stateful--sets-e-verdict-maps-nftables",
        text: "Uso de `sets` (listas nomeadas de IPs, prefixos ou portas) e `maps` / verdict maps (`iifname . oifname vmap`) no `nftables` para substituir centenas de regras lineares por despacho por zona em busca rápida e legível",
      },
      {
        id: "rd-acls-e-firewall-stateful--ordem-de-regras-e-antitravamento",
        text: "Avaliação sequencial (primeira regra que casa encerra a cadeia): posicionar `ct state established,related accept` e `ct state invalid drop` no topo para desempenho e segurança, e aplicar mudanças de forma atômica (`nft -f`) com rollback temporizado para não perder o acesso remoto",
      },
      {
        id: "rd-acls-e-firewall-stateful--logs-com-limite-de-taxa-e-contadores",
        text: "Instrumentação segura com `counter` e `limit rate 5/second` antes de `log prefix`: visibilidade imediata de descartes inesperados sem permitir que uma rajada de pacotes lote o disco ou consuma CPU de syslog",
      },
      {
        id: "rd-acls-e-firewall-stateful--interacao-firewall-nat-e-icmp",
        text: "Interação entre filtragem, NAT (RFC 4787, ordenação de `prerouting` -> `forward` -> `postrouting`) e liberação criteriosa de ICMP/ICMPv6 essenciais (PMTUD e NDP) para não quebrar entregas TCP/QUIC",
      },
      {
        id: "rd-acls-e-firewall-stateful--auditoria-e-teste-de-politica",
        text: "Prova objetiva da política com `nft list ruleset` (checando contadores subirem em cada regra), `conntrack -L` e testes ativos a partir de cada zona confirmando tanto o que deve passar quanto o que deve ser descartado",
      },
    ],
    tools: [
      "`nft` (`nftables`) com carga atômica via `nft -c -f` (checagem) e `nft -f`",
      "`conntrack -L` e `conntrack -E` para observar estados de sessão em tempo real",
      "`nc` / `curl` / `ping` disparados a partir de namespaces de cada VLAN para provar bloqueios",
      "`tcpdump` confirmando descarte silencioso (`drop`) versus recusa ativa (`reject`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "nftables Wiki — Documentação oficial, hooks, sets e maps",
        url: "https://wiki.nftables.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Netfilter Project — Documentação oficial de filtragem e conntrack",
        url: "https://www.netfilter.org/documentation/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title:
          "RFC 4787 — Network Address Translation (NAT) Behavioral Requirements for Unicast UDP",
        url: "https://www.rfc-editor.org/info/rfc4787",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas práticas de filtragem e segurança de borda",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para auditar arquivos `nftables.conf` linha a linha buscando regras sombreadas, brechas de IPv6, falhas na cadeia `forward` vs `input` e ausência de `limit rate` nos logs. Valide a sintaxe com `nft -c -f` e prove cada bloqueio com conexões de teste.",
      prompt:
        "Audite o conjunto de regras `nftables` (família `inet`) abaixo, preparado para o roteador `matriz` do Contratempo separando VLAN 10 `sala`, VLAN 20 `visita`, VLAN 30 `gerencia` e VLAN 40 `midia`.\n\nArquivo `nftables.conf` (apenas endereços RFC 1918/3849 de laboratório):\n[cole aqui]\n\nVerifique de forma defensiva:\n1. Algum tráfego da VLAN `visita` consegue atingir `sala`, `gerencia` ou a porta SSH do próprio roteador na cadeia `input` (em IPv4 ou IPv6)?\n2. Alguma regra bloqueou ICMPv6 Packet Too Big ou NDP por descuido?\n3. Como reescrever as transições entre interfaces usando um `vmap` limpo e quais quatro testes (`nc`/`curl`/`ping`) provam tanto as liberações quanto os bloqueios?",
    },
    challenge:
      "No laboratório Linux com `matriz` roteando as VLANs `sala` (`10.40.10.0/24`), `visita` (`10.40.20.0/24`) e `gerencia` (`10.40.30.0/24`) mais suas respectivas redes `/64` IPv6, escreva um arquivo `nftables.conf` na tabela `inet filtro` com `policy drop` em `input` e `forward`. Libere apenas: (a) `gerencia` alcançando SSH de `matriz` e das demais redes; (b) `sala` acessando WAN e servidor interno na porta 443; (c) `visita` saindo apenas para DNS/HTTP/HTTPS na WAN com bloqueio total às demais VLANs e log limitado a `5/second`. Valide com `nft -c -f`, aplique, execute testes positivos e negativos de cada VLAN e entregue o `nft list ruleset` mostrando os contadores de `accept` e `drop`.",
    mastery: [
      "Explica a diferença entre filtragem stateless e stateful (`conntrack`) e posiciona regras em `input` versus `forward`.",
      "Escreve políticas `nftables` dual-stack (`inet`) com `policy drop`, `sets`, `vmap` e logs com `limit rate`.",
      "Aplica alterações atômicas (`nft -c -f` e `nft -f`) preservando ICMPv6 essencial e acesso de gerência.",
      "Comprova cada fronteira da matriz de segurança com testes ativos positivos e negativos.",
    ],
    selfCheck: [
      {
        question:
          "Você bloqueou a VLAN 20 `visita` na cadeia `forward`, mas um convidado ainda conseguiu abrir tentativa de SSH no IP `10.40.20.1` do roteador. Por quê?",
        answer:
          "A cadeia `forward` filtra apenas pacotes que atravessam o roteador rumo a outra interface. Como `10.40.20.1` é um endereço local do próprio roteador, pacotes destinados a ele passam pela cadeia `input`, que precisa restringir SSH exclusivamente à interface e faixa da VLAN 30 `gerencia`.",
      },
      {
        question:
          "Por que `ct state established,related accept` deve ficar no topo da cadeia antes das regras de porta?",
        answer:
          "Grande parte dos pacotes de uma conexão pertence a fluxos já aprovados. Casar `established,related` na primeira regra evita reavaliar dezenas de regras para cada pacote da sessão (melhorando o desempenho) e impede que um pacote de retorno legítimo caia num `drop` posterior.",
      },
      {
        question:
          "Qual risco operacional existe ao adicionar `log` direto na regra final de `drop` sem `limit rate`?",
        answer:
          "Durante uma varredura de portas ou rajada anômala, milhares de pacotes descartados por segundo geram uma enxurrada de linhas no log do kernel (`dmesg`/syslog), podendo encher a partição `/var/log`, derrubar o daemon de registro e consumir CPU do plano de controle.",
      },
    ],
  }),

  defineTopic("rd-seguranca-de-camada-2", {
    summary:
      "Blindar switches de acesso contra ameaças dentro da mesma VLAN combinando DHCP Snooping, Dynamic ARP Inspection (DAI), Port Security, proteção contra VLAN hopping, RA Guard (RFC 6105) e BPDU Guard.",
    why: "Um firewall de borda impecável não enxerga nada do que acontece entre duas portas da mesma VLAN no switch de acesso do Contratempo. Se alguém plugar um roteador doméstico invertido numa tomada da sala de aula, pode distribuir IPs falsos por DHCP, envenenar o cache ARP dos colegas ou anunciar um Router Advertisement IPv6 falso sequestrando o tráfego local. Endurecer a camada 2 corta esses vetores direto na porta de acesso.",
    subtopics: [
      {
        id: "rd-seguranca-de-camada-2--dhcp-snooping-e-tabela-de-vinculo",
        text: "DHCP Snooping no switch de acesso: marcação explícita das portas `trusted` (apenas uplinks e porta do servidor DHCP oficial) e `untrusted` (todas as portas de usuário), bloqueando `DHCP Offer`/`Ack` indevidos, limitando taxa por porta e montando a tabela de vínculo (`binding table`: MAC, IP, VLAN, porta e tempo de concessão)",
      },
      {
        id: "rd-seguranca-de-camada-2--dynamic-arp-inspection-dai",
        text: "Dynamic ARP Inspection (DAI): interceptação de quadros ARP em portas `untrusted` validando o par IP+MAC contra a tabela do DHCP Snooping (e ACLs estáticas para servidores com IP fixo), barrando envenenamento de cache ARP e impersonação do gateway",
      },
      {
        id: "rd-seguranca-de-camada-2--port-security-e-modos-de-violacao",
        text: "Port Security limitando o número máximo de endereços MAC aprendidos por tomada de usuário (ex.: 1 para estação ou 2 para telefone IP + estação), aprendizado `sticky` e escolha consciente entre modos de violação `protect`, `restrict` (registra log/SNMP sem derrubar) e `shutdown` (com recuperação `errdisable`)",
      },
      {
        id: "rd-seguranca-de-camada-2--protecao-contra-vlan-hopping",
        text: "Bloqueio estrutural contra salto de VLAN (VLAN hopping): desabilitar negociação dinâmica de trunk (DTP), fixar portas de usuário em modo `access`, tirar portas não usadas para uma VLAN estacionária isolada, nunca usar a VLAN 1 como nativa e forçar tag na VLAN nativa nos trunks",
      },
      {
        id: "rd-seguranca-de-camada-2--ra-guard-rfc6105-em-ipv6",
        text: "RA Guard (RFC 6105) na camada 2 IPv6: inspecionar quadros ICMPv6 tipo 134 em portas de acesso e descartar qualquer Router Advertisement originado por um host comum na VLAN `sala` ou `visita`, impedindo sequestro de gateway padrão IPv6",
      },
      {
        id: "rd-seguranca-de-camada-2--dhcpv6-guard-e-limites-rfc7113",
        text: "DHCPv6 Guard (DHCPv6-Shield, RFC 7610) filtrando mensagens originadas por servidor ou relay (`Advertise`, `Reply`, `Reconfigure` e `Relay-Reply`) em portas de cliente, somado ao alerta da RFC 7113 sobre cabeçalhos de extensão e fragmentação IPv6 tentando burlar implementações rasas de RA Guard (exigindo descarte de pacotes com cadeia indeterminada)",
      },
      {
        id: "rd-seguranca-de-camada-2--bpdu-guard-e-root-guard-no-stp",
        text: "Proteção da árvore Spanning Tree nas bordas: ativar `BPDU Guard` em todas as portas `PortFast`/`edge` (colocando em erro qualquer porta de usuário que envie BPDUs de switch não autorizado) e `Root Guard` nas portas voltadas à borda para preservar o Root Bridge da `matriz`",
      },
      {
        id: "rd-seguranca-de-camada-2--ip-source-guard-e-operacao-segura",
        text: "IP Source Guard usando a mesma tabela do DHCP Snooping para impedir spoofing de IP de origem na porta de acesso, e o cuidado operacional de habilitar primeiro em modo auditoria/inventário de IPs fixos para não derrubar impressoras e mesas de áudio",
      },
    ],
    tools: [
      "`bridge` e `ebtables` / `nftables` família `bridge` em Linux para simular filtros L2 (RA Guard / DHCP Snooping conceitual)",
      "Wireshark com filtros `bootp`, `arp`, `icmpv6.type == 134` e `stp`",
      "Checklist de linha de base de porta de acesso e porta trunk para switches gerenciáveis",
      "Logs de violação de porta (`syslog` / `errdisable`) em laboratório",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 6105 — IPv6 Router Advertisement Guard",
        url: "https://www.rfc-editor.org/info/rfc6105",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 7113 — Implementation Advice for IPv6 Router Advertisement Guard (RA-Guard)",
        url: "https://www.rfc-editor.org/info/rfc7113",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Cisco CCNA 200-301 — Layer 2 Security Features (DHCP Snooping, DAI, Port Security)",
        url: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas práticas de segurança para redes locais e IPv6",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar um template de endurecimento de switch de acesso verificando dependências entre recursos (por exemplo, ativar DAI sem DHCP Snooping ou sem exceção para servidores com IP estático derruba a VLAN). Valide os filtros L2 em uma bridge Linux no laboratório.",
      prompt:
        "Revise o padrão de endurecimento de camada 2 para os switches de acesso das salas de aula do Contratempo (VLAN 10 `sala`, VLAN 20 `visita`, VLAN 40 `midia` com duas mesas de áudio usando IP estático).\n\nRecursos planejados por porta:\n- Portas de usuário: `[descreva modo access, Port Security, DHCP Snooping untrusted, DAI, RA Guard, BPDU Guard]`\n- Portas de uplink para `matriz`: `[descreva trunk, trusted, VLAN nativa]`\n\nAvalie defensivamente:\n1. O que acontece com as duas mesas de áudio com IP estático na VLAN `midia` no instante em que o DAI for ligado sem entrada estática?\n2. Por que a escolha entre `restrict` e `shutdown` no Port Security muda o impacto operacional em salas de aula?\n3. Como provar em laboratório (usando `nftables` na família `bridge` sobre uma Linux bridge) que um Router Advertisement vindo de uma porta de usuário é descartado enquanto o RA vindo do uplink passa intacto?",
    },
    challenge:
      "Em laboratório Linux com uma `bridge` ligando três namespaces (`roteador-matriz` como porta `trusted`, `sala-ok` e `host-teste` como portas `untrusted`), escreva uma tabela `nftables` na família `bridge` que implemente na prática um RA Guard (bloqueando ICMPv6 tipo 134 vindo das portas `untrusted` e permitindo da porta `trusted`) e um filtro DHCP Snooping (bloqueando UDP porta origem 67 vindo de portas `untrusted`). Teste disparando um anúncio `radvd` de `host-teste` e de `roteador-matriz`, comprove com `rdisc6` em `sala-ok` que apenas o RA legítimo de `roteador-matriz` é recebido e entregue o ruleset `bridge`, os contadores de `drop` e a checklist completa de porta de acesso para o Contratempo.",
    mastery: [
      "Explica a dependência direta entre a tabela do DHCP Snooping, DAI e IP Source Guard (incluindo IPs estáticos).",
      "Configura endurecimento contra VLAN hopping, loops de borda (`BPDU Guard`) e excesso de MACs (`Port Security`).",
      "Implementa e valida defesa IPv6 em camada 2 (RA Guard, RFC 6105/7113 e DHCPv6 Guard).",
      "Planeja a implantação gradual de controles L2 sem derrubar equipamentos legítimos com IP fixo.",
    ],
    selfCheck: [
      {
        question:
          "Por que ativar Dynamic ARP Inspection (DAI) numa VLAN que possui servidores com IP estático sem criar entradas estáticas derruba esses servidores imediatamente?",
        answer:
          "O DAI aprova respostas e requisições ARP apenas quando o par IP+MAC existe na tabela dinâmica criada pelo DHCP Snooping (ou numa lista ARP estática). Como o servidor com IP fixo nunca negociou concessão DHCP, o switch considera seus quadros ARP inválidos e os descarta até receber uma entrada estática explícita.",
      },
      {
        question:
          "Qual falha de projeto facilita o ataque de dupla marcação (double tagging) de VLAN hopping e como eliminá-la?",
        answer:
          "Ocorre quando uma porta de acesso fica na mesma VLAN configurada como VLAN nativa sem tag no trunk entre switches (frequentemente a VLAN 1 padrão). Ao mover todas as portas de acesso para VLANs dedicadas, usar uma VLAN nativa exclusiva sem hosts e exigir marcação (`vlan dot1q tag native`) nos trunks, o primeiro tag nunca é removido indevidamente.",
      },
      {
        question:
          "Por que bloquear apenas pacotes DHCPv4 falsos não protege uma VLAN dual-stack contra desvio de tráfego local?",
        answer:
          "Em redes dual-stack, sistemas operacionais modernos preferem IPv6 quando recebem um Router Advertisement válido. Sem RA Guard (RFC 6105) e DHCPv6 Guard nas portas de acesso, um equipamento na mesma VLAN pode anunciar um RA falso com prioridade alta e atrair o tráfego mesmo com DHCP Snooping e DAI ativos no IPv4.",
      },
    ],
  }),

  defineTopic("rd-nac-8021x-e-segmentacao", {
    summary:
      "Implantar controle de acesso à porta cabeada com IEEE 802.1X e VLAN dinâmica, restringir exceções MAB, construir matrizes de segmentação e aplicar princípios Zero Trust (NIST SP 800-207).",
    why: "Deixar tomadas Ethernet abertas nos corredores, estúdios e salas de aula do Contratempo significa que qualquer dispositivo plugado na parede herda automaticamente a confiança da VLAN daquela porta. O controle de acesso à rede (NAC) com 802.1X amarra a autorização à identidade verificada — e não à tomada física — enquanto a matriz de segmentação e a abordagem Zero Trust garantem que cada dispositivo alcance apenas os serviços mínimos necessários.",
    subtopics: [
      {
        id: "rd-nac-8021x-e-segmentacao--triade-8021x-cabeado",
        text: "IEEE 802.1X em portas cabeadas: tríade suplicante (host com EAPOL), autenticador (switch mantendo a porta em estado não autorizado onde só trafega EAPOL) e servidor de autenticação (RADIUS via EAP, RFC 3748) liberando a porta após `Access-Accept`",
      },
      {
        id: "rd-nac-8021x-e-segmentacao--vlan-dinamica-e-acl-por-identidade",
        text: "Atribuição dinâmica de VLAN (RFC 2868: `Tunnel-Type`, `Tunnel-Medium-Type`, `Tunnel-Private-Group-Id`) e ACL baixável (dACL): a mesma tomada física entrega VLAN `sala` para um professor autenticado, VLAN `gerencia` para a equipe de rede ou VLAN `visita` para convidado",
      },
      {
        id: "rd-nac-8021x-e-segmentacao--mab-excecao-controlada",
        text: "MAC Authentication Bypass (MAB) como fallback estrito para equipamentos sem suplicante 802.1X (mesas de áudio e impressoras na VLAN `midia`): por que o MAC pode ser copiado com facilidade e como compensar com perfilamento, lista fechada de destino e ACL restritiva",
      },
      {
        id: "rd-nac-8021x-e-segmentacao--migracao-em-modo-monitor",
        text: "Estratégia segura de implantação em campus ativo: rodar primeiro em modo monitor (`open authentication` registrando falhas sem bloquear), corrigir suplicantes e certificados, migrar para baixa restrição e só então ativar imposição total (`closed mode`) com plano de contingência caso o RADIUS caia (`critical VLAN`)",
      },
      {
        id: "rd-nac-8021x-e-segmentacao--matriz-de-segmentacao",
        text: "Construção de matriz de segmentação do Contratempo: tabela explícita cruzando zonas de origem e destino, portas/protocolos permitidos, justificativa operacional e responsável por cada exceção, servindo de fonte única para o firewall e para as ACLs de porta",
      },
      {
        id: "rd-nac-8021x-e-segmentacao--microsegmentacao-leste-oeste",
        text: "Limitação da segmentação apenas por perímetro (tráfego norte-sul) e avanço para microsegmentação controlando o tráfego leste-oeste entre hosts dentro da mesma sub-rede ou entre servidores de aplicação e banco de dados",
      },
      {
        id: "rd-nac-8021x-e-segmentacao--arquitetura-zero-trust-nist-800-207",
        text: "Princípios da Arquitetura Zero Trust (NIST SP 800-207): nunca assumir confiança implícita pela localização na LAN física, validar identidade do usuário e postura do dispositivo por sessão, separar Policy Decision Point (PDP) de Policy Enforcement Point (PEP) e aplicar menor privilégio",
      },
      {
        id: "rd-nac-8021x-e-segmentacao--auditoria-de-sessoes-nac",
        text: "Operação contínua do NAC: acompanhamento de contabilidade RADIUS (Accounting `Start`/`Stop` em UDP 1813), uso de Change of Authorization (CoA, RFC 5176) para rebaixar ou isolar uma porta ativa sem reiniciar o switch",
      },
    ],
    tools: [
      "FreeRADIUS (`users`/políticas retornando atributos RFC 2868 de VLAN dinâmica) e `eapol_test`",
      "`wpa_supplicant` em modo `-D wired` para testar suplicante cabeado em laboratório Linux",
      "Matriz de segmentação versionada em Markdown/CSV cruzando todas as VLANs do Contratempo",
      "Wireshark com filtros `eapol` (EtherType `0x888e`) e `radius`",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-207 — Zero Trust Architecture",
        url: "https://csrc.nist.gov/pubs/sp/800/207/final",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 3748 — Extensible Authentication Protocol (EAP)",
        url: "https://www.rfc-editor.org/info/rfc3748",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "IEEE Standards Association — IEEE 802.1X Port-Based Network Access Control",
        url: "https://standards.ieee.org/ieee/802.1X/7345/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 2865 — RADIUS (autenticação e autorização de acesso)",
        url: "https://www.rfc-editor.org/info/rfc2865",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para cruzar sua matriz de segmentação procurando caminhos transitivos esquecidos (ex.: `visita` não acessa `gerencia`, mas acessa um servidor em `sala` que fala com `gerencia`) e para planejar fases de migração 802.1X sem interromper aulas. Valide o retorno de VLAN dinâmica no FreeRADIUS.",
      prompt:
        "Audite o plano de implantação de 802.1X cabeado e a matriz de segmentação do conservatório Contratempo (VLANs `sala`, `visita`, `gerencia` e `midia`).\n\nDados atuais:\n- Dispositivos com suplicante EAP-TLS: [liste]\n- Dispositivos legados sem suplicante (candidatos a MAB): [liste]\n- Matriz de tráfego permitida entre VLANs: [cole a matriz]\n\nResponda:\n1. Quais etapas do modo monitor até imposição garantem que o laboratório de música não pare durante a semana de provas, e como configurar a contingência se o servidor RADIUS ficar indisponível;\n2. Onde o uso de MAB exige compensação adicional por ACL ou perfilamento para reduzir risco de clonagem de MAC;\n3. Qual fluxo leste-oeste na matriz ainda viola o menor privilégio da NIST SP 800-207 e como refiná-lo.",
    },
    challenge:
      "Configure o FreeRADIUS em laboratório local com duas políticas de autorização (uma para certificado do grupo `professores` devolvendo `Tunnel-Private-Group-Id = 10` e outra para `tecnicos` devolvendo `Tunnel-Private-Group-Id = 30`, além de rejeição ou VLAN `20` para identidade desconhecida — sem colocar senhas reais em arquivos versionados). Valide os três cenários com `eapol_test` conferindo os atributos RFC 2868 retornados no `Access-Accept` e escreva a matriz completa de segmentação das quatro VLANs do Contratempo com o plano de migração 802.1X em três fases (monitor, baixa restrição e imposição). Entregue as saídas do `eapol_test` e a matriz.",
    mastery: [
      "Descreve o fluxo EAPOL/RADIUS no 802.1X cabeado e os atributos RFC 2868 para VLAN dinâmica.",
      "Trata MAB como exceção restrita compensada por ACL e perfilamento, nunca como substituto equivalente ao 802.1X.",
      "Planeja a virada do 802.1X começando em modo monitor com tratamento explícito de indisponibilidade do RADIUS.",
      "Constrói uma matriz de segmentação coerente com os princípios PDP/PEP e menor privilégio da NIST SP 800-207.",
    ],
    selfCheck: [
      {
        question:
          "Por que a clonagem de endereço MAC neutraliza o MAB puro, e o que impede que isso dê acesso livre à rede corporativa?",
        answer:
          "Como o MAB autentica apenas o endereço MAC impresso na etiqueta do equipamento, qualquer máquina pode anunciar o mesmo MAC. Para conter o risco, dispositivos em MAB nunca entram na VLAN de produção geral: recebem VLAN dedicada (`midia` ou impressoras) com ACL fechada permitindo falar somente com as portas exatas dos servidores que aquele equipamento precisa usar.",
      },
      {
        question:
          "Por que ativar 802.1X direto em modo fechado (`closed`) numa sexta-feira sem fase de monitoramento costuma causar um incidente grave?",
        answer:
          "Em campus reais existem dezenas de equipamentos esquecidos (relógios de ponto, interfaces de áudio, controles de acesso, máquinas com suplicante desativado) que só aparecem nos logs quando o switch tenta autenticar. A fase em modo monitor permite inventariar e regularizar cada dispositivo antes de ligar o bloqueio real.",
      },
      {
        question:
          "Na arquitetura Zero Trust da NIST SP 800-207, qual é a diferença entre PEP e PDP no contexto de 802.1X e firewall?",
        answer:
          "O PDP (Policy Decision Point) é o motor que avalia identidade, certificado e contexto para decidir se o acesso vale (por exemplo, o servidor RADIUS/NAC e suas políticas). O PEP (Policy Enforcement Point) é o equipamento no caminho dos pacotes que impõe essa decisão na prática (o switch de acesso bloqueando ou aplicando a VLAN/ACL, ou o firewall liberando a sessão).",
      },
    ],
  }),

  defineTopic("rd-vpn-ipsec-e-ikev2", {
    summary:
      "Interligar unidades com VPN site-to-site IPsec (RFC 4301) e IKEv2 (RFC 7296) usando strongSwan, escolhendo entre modo política e modo rota (VTI/XFRM) e ajustando NAT-T, DPD e MTU/MSS.",
    why: "Quando o Contratempo precisa ligar o estúdio `piano` no Farol à sede `matriz` atravessando enlaces comuns de internet, o tráfego cruza redes que você não controla. O IPsec com IKEv2 oferece o padrão interoperável usado entre firewalls, roteadores de borda e nuvens públicas — mas basta errar o `Traffic Selector`, esquecer UDP 4500 atrás de NAT ou ignorar o overhead de MTU/MSS para o túnel subir bonito e travar toda conexão HTTPS grande.",
    subtopics: [
      {
        id: "rd-vpn-ipsec-e-ikev2--ipsec-esp-tunel-vs-transporte",
        text: "Arquitetura IPsec (RFC 4301): ESP (Encapsulating Security Payload, protocolo IP 50, oferecendo cifragem, integridade e autenticação) versus AH (sem cifragem e incompatível com NAT), e modo Túnel (encapsulando o pacote IP inteiro entre gateways site-to-site) versus modo Transporte (host-to-host)",
      },
      {
        id: "rd-vpn-ipsec-e-ikev2--ikev2-rfc7296-fases-e-rekey",
        text: "Negociação automática com IKEv2 (RFC 7296, UDP 500): troca `IKE_SA_INIT` (acordo criptográfico e Diffie-Hellman) seguida de `IKE_AUTH` (autenticação mútua preferencialmente por certificados X.509 e criação da primeira `Child SA`), rotação periódica de chaves (`rekey`) e abandono do antigo IKEv1",
      },
      {
        id: "rd-vpn-ipsec-e-ikev2--policy-based-vs-route-based-vti-xfrm",
        text: "VPN baseada em políticas (policy-based com seletores de sub-rede estáticos difíceis de escalar) versus baseada em rotas (route-based usando interfaces virtuais VTI ou interfaces `xfrm` modernas no Linux com `if_id`), permitindo rodar OSPF ou BGP diretamente por dentro do túnel",
      },
      {
        id: "rd-vpn-ipsec-e-ikev2--nat-traversal-udp-4500-e-dpd",
        text: "Travessia de NAT (NAT-T): detecção automática durante o `IKE_SA_INIT` e encapsulamento do ESP dentro de UDP porta 4500, somado ao DPD (Dead Peer Detection) para derrubar SAs órfãs quando o gateway remoto trava sem avisar",
      },
      {
        id: "rd-vpn-ipsec-e-ikev2--overhead-mtu-e-mss-clamping",
        text: "Cálculo do overhead de encapsulamento IPsec (novo cabeçalho IP + UDP 4500 + cabeçalho/trailer ESP + padding, reduzindo a MTU efetiva para cerca de 1380–1400 bytes) e ajuste de TCP MSS clamping no `nftables` para impedir travamento silencioso em PMTUD bloqueado",
      },
      {
        id: "rd-vpn-ipsec-e-ikev2--escolhas-criptograficas-atuais",
        text: "Propostas criptográficas sólidas no IKEv2: cifras AEAD como `aes256gcm16` com PRF SHA-256/384 e grupos Diffie-Hellman de curva elíptica (`ecp256` ou `curve25519`), aposentando `3DES`, `MD5`, `SHA1` e grupos DH fracos",
      },
      {
        id: "rd-vpn-ipsec-e-ikev2--strongswan-e-swanctl-no-linux",
        text: "Operação moderna no Linux com `strongSwan` (`swanctl.conf` em vez do legado `ipsec.conf`): definição de `connections`, `local`/`remote` com certificados armazenados em diretórios restritos (`chmod 600`), `children` e carregamento via `swanctl --load-all`",
      },
      {
        id: "rd-vpn-ipsec-e-ikev2--diagnostico-xfrm-e-swanctl",
        text: "Depuração metódica em duas camadas: `swanctl --list-sas` para conferir negociação IKEv2/Child SA, `ip -s xfrm state` e `ip xfrm policy` para confirmar contadores de pacotes cifrados/decifrados no kernel e `tcpdump` em UDP 500/4500 ou `esp`",
      },
    ],
    tools: [
      "`strongSwan` (`charon` + `swanctl`) em dois contêineres/namespaces Linux",
      "`ip link add xfrm0 type xfrm` e `ip -s xfrm state` / `ip xfrm policy`",
      "`nftables` aplicando `tcp flags syn / syn,rst tcp option maxseg size set rt mtu` (equivalente a `tcp flags & (syn | rst) == syn`, ajustando MSS em `SYN` e `SYN,ACK`)",
      "`tcpdump -ni eth0 'esp or udp port 500 or udp port 4500'`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4301 — Security Architecture for the Internet Protocol (IPsec)",
        url: "https://www.rfc-editor.org/info/rfc4301",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 7296 — Internet Key Exchange Protocol Version 2 (IKEv2)",
        url: "https://www.rfc-editor.org/info/rfc7296",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "strongSwan Documentation — Route-Based VPN (XFRM) e swanctl",
        url: "https://docs.strongswan.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages — ip-xfrm(8): setting xfrm parameters",
        url: "https://man7.org/linux/man-pages/man8/ip-xfrm.8.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar propostas criptográficas, `Traffic Selectors` e sintaxe de `swanctl.conf` (sem nunca colar chaves privadas ou segredos pré-compartilhados) e para diagnosticar falhas de `NO_PROPOSAL_CHOSEN` ou `TS_UNACCEPTABLE`. Confirme os contadores reais de cifragem em `ip -s xfrm state`.",
      prompt:
        "Revise o projeto de túnel IPsec/IKEv2 route-based entre `matriz` (`198.51.100.1`) e `farol` (`198.51.100.4`) usando `strongSwan` com interfaces `xfrm` no Linux.\n\nTrecho sanitizado do `swanctl.conf` (sem chaves ou segredos) e erro observado:\n[cole as seções `proposals`, `children` com `if_id_in/out` e log do `charon`]\n\nAnalise:\n1. Se há incompatibilidade entre as propostas criptográficas (`NO_PROPOSAL_CHOSEN`) ou entre os seletores (`TS_UNACCEPTABLE`) dos dois lados;\n2. Qual MTU na interface `xfrm0` e qual regra de MSS clamping no `nftables` garantem transferência estável de pacotes de 1500 bytes sobre WAN com NAT-T (UDP 4500);\n3. Como comprovar com `ip -s xfrm state` e `tcpdump` que o tráfego de `10.40.10.11` para `10.42.10.11` está saindo cifrado e não em claro.",
    },
    challenge:
      "Em laboratório Linux com três nós (`matriz`, `wan` simulando a internet e `farol`), suba um túnel IPsec/IKEv2 route-based com `strongSwan` (`swanctl`) autenticado por certificados X.509 de laboratório (gerados localmente fora do Git) sobre uma interface `xfrm` (`if_id 42`) em cada ponta, configurando rotas estáticas ou OSPF dentro do túnel para interligar `10.40.10.0/24` e `10.42.10.0/24`. Capture no nó `wan` com `tcpdump` comprovando que os pacotes ICMP/TCP viajam apenas como `ESP` (ou UDP 4500 se inserir NAT no meio), ajuste MTU/MSS clamping e valide `ping -M do -s 1360` sem fragmentação. Entregue `swanctl --list-sas`, `ip -s xfrm state` e o trecho da captura em `wan`.",
    mastery: [
      "Diferencia ESP de AH, modo túnel de transporte e as trocas `IKE_SA_INIT` e `IKE_AUTH` do IKEv2.",
      "Escolhe VPN route-based (`xfrm`/VTI) quando precisa de roteamento dinâmico (OSPF/BGP) e múltiplos prefixos.",
      "Explica por que NAT-T encapsula ESP em UDP/4500 e calcula o ajuste necessário de MTU e MSS clamping.",
      "Depura SAs e políticas IPsec no Linux usando `swanctl --list-sas` e `ip -s xfrm state`.",
    ],
    selfCheck: [
      {
        question:
          "Por que a VPN baseada em rotas (VTI / interface `xfrm`) facilita muito a operação em comparação à VPN baseada em políticas quando o Contratempo cresce?",
        answer:
          "Na VPN baseada em políticas, cada nova VLAN precisa ser adicionada manualmente nos `Traffic Selectors` das duas pontas, e o multicast do OSPF não atravessa com facilidade. Com interface `xfrm` usando `0.0.0.0/0` como seletor amarrado ao `if_id`, toda decisão fica na tabela de rotas comum, permitindo rodar OSPF ou BGP direto pelo túnel.",
      },
      {
        question:
          "Por que o túnel IPsec sobe normalmente, o `ping` pequeno funciona, mas páginas HTTPS e transferências SSH travam logo após o handshake?",
        answer:
          "O encapsulamento ESP (mais UDP 4500 no NAT-T) consome cerca de 60 a 80 bytes extras por pacote, reduzindo a MTU útil abaixo de 1500 bytes. Pacotes pequenos de `ping` passam intactos, mas segmentos TCP cheios com bit DF ligado são descartados no meio se o ICMP Fragmentation Needed for bloqueado — resolvido ajustando MTU da interface virtual e aplicando TCP MSS clamping.",
      },
      {
        question:
          "Qual o papel do NAT-T (UDP 4500) quando um dos roteadores IPsec está atrás de um equipamento fazendo NAT?",
        answer:
          "O ESP nativo usa protocolo IP 50 sem portas TCP/UDP, impedindo que roteadores NAT comuns traduzam múltiplas sessões ou preservem o cabeçalho externo intacto. Ao detectar NAT no `IKE_SA_INIT`, o IKEv2 encapsula os pacotes ESP dentro de datagramas UDP porta 4500 para atravessar o NAT de forma transparente.",
      },
    ],
  }),

  defineTopic("rd-vpn-wireguard-e-acesso-remoto", {
    summary:
      "Operar WireGuard no kernel Linux com Cryptokey Routing (`AllowedIPs`), gerenciar split versus full tunnel sem vazamento de DNS, comparar VPNs e posicionar o ZTNA moderno.",
    why: "Enquanto o IPsec/IKEv2 brilha na interoperabilidade entre caixas heterogêneas de borda, o WireGuard transformou o acesso remoto e os enlaces Linux-para-Linux por ter base de código enxuta no kernel, criptografia moderna fixa e reconexão instantânea quando um professor troca do Wi-Fi para o 5G. Porém, errar o `AllowedIPs` abre brechas de roteamento ou derruba a internet do usuário, e dar VPN ampla demais hoje costuma ser substituído por ZTNA por aplicação.",
    subtopics: [
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--criptografia-opinativa-e-kernel",
        text: "Desenho minimalista do WireGuard: conjunto criptográfico fixo e versionado (Noise protocol framework, Curve25519, ChaCha20-Poly1305 e BLAKE2s) rodando direto no kernel Linux, eliminando negociação de cifras fracas e reduzindo a superfície de ataque",
      },
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--cryptokey-routing-e-allowedips",
        text: "Modelo Cryptokey Routing: cada peer é identificado por sua chave pública e associado a uma lista `AllowedIPs`, que atua simultaneamente como tabela de roteamento na saída (para qual peer cifrar) e filtro anti-spoofing estrito na entrada (aceita apenas IPs de origem declarados naquele peer)",
      },
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--silencio-udp-roaming-e-keepalive",
        text: "Operação silenciosa sobre UDP: pacotes sem autenticação válida são descartados sem resposta (invisível a varreduras comuns), roaming transparente quando o IP externo do notebook muda e uso de `PersistentKeepalive` apenas no lado atrás de NAT para manter o mapeamento aberto",
      },
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--gestao-segura-de-chaves-wg",
        text: "Ciclo de vida de chaves com `wg genkey` e `wg pubkey`: armazenar a chave privada exclusivamente no host com permissão `chmod 600` (nunca em repositórios Git nem compartilhada por mensageiros), adicionar `PresharedKey` opcional para resistência pós-quântica simétrica e rotacionar chaves ao revogar acesso",
      },
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--split-tunnel-vs-full-tunnel-e-dns-leak",
        text: "Acesso remoto para professores e técnicos do Contratempo: `split tunnel` (`AllowedIPs = 10.40.0.0/16, 2001:db8:40::/48`, poupando banda da matriz) versus `full tunnel` (`0.0.0.0/0, ::/0`, forçando inspeção centralizada) e prevenção de vazamento de DNS (`DNS leak`) e vazamento IPv6 quando só IPv4 entra no túnel",
      },
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--comparacao-wireguard-ipsec-openvpn",
        text: "Comparação honesta: WireGuard (desempenho, simplicidade, roaming rápido, mas sem gerenciamento nativo de usuários/SSO sem camada externa), IPsec/IKEv2 (interoperabilidade universal entre fabricantes e nuvens) e OpenVPN (opção sobre TCP/443 para atravessar redes muito restritivas que bloqueiam UDP)",
      },
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--integracao-com-firewall-e-roteamento",
        text: "Integração com `ip route`, `nftables` e MTU (overhead enxuto de ~60 bytes em IPv4 e ~80 bytes em IPv6, padrão `MTU 1420` sobre Ethernet 1500): controlar quais VLANs cada peer de acesso remoto pode atingir mesmo depois de autenticado no túnel",
      },
      {
        id: "rd-vpn-wireguard-e-acesso-remoto--evolucao-para-ztna",
        text: "Da VPN tradicional ao ZTNA (Zero Trust Network Access, NIST SP 800-207): por que conceder acesso camada 3 a uma sub-rede inteira amplia o raio de impacto em caso de notebook comprometido, e como arquiteturas ZTNA publicam apenas aplicações específicas com verificação contínua de identidade e dispositivo",
      },
    ],
    tools: [
      "`wg` e `wg-quick` (`wireguard-tools`) no Linux",
      "`ip route show` e `ip -6 route show` conferindo rotas injetadas a partir de `AllowedIPs`",
      "`resolvectl status` ou `dig` verificando ausência de vazamento de DNS",
      "`nftables` restringindo o tráfego que entra pela interface `wg0`",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "WireGuard — Protocol & Cryptography (especificação oficial)",
        url: "https://www.wireguard.com/protocol/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "WireGuard — Quick Start (configuração no Linux)",
        url: "https://www.wireguard.com/quickstart/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-207 — Zero Trust Architecture (princípios de ZTNA)",
        url: "https://csrc.nist.gov/pubs/sp/800/207/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas práticas de segurança para acesso remoto",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar planos de `AllowedIPs`, política split/full tunnel e regras `nftables` sobre `wg0` — nunca cole sua chave privada nem `PresharedKey` real no prompt, substitua sempre por rótulos como `[CHAVE_PUBLICA_MATRIZ]`. Valide cada rota observando `wg show` e `ip route get`.",
      prompt:
        "Revise a configuração de acesso remoto WireGuard para técnicos do Contratempo conectando em `matriz` (interface `wg0` em `10.40.250.1/24` e `2001:db8:40:fa::1/64`).\n\nPolítica planejada (use apenas rótulos no lugar das chaves):\n- No cliente técnico: `AllowedIPs = [informe]`, `PersistentKeepalive = [s]`, `DNS = [informe]`\n- Em `matriz`: `[informe AllowedIPs do peer e regras nftables na interface wg0]`\n\nResponda:\n1. Se dois peers em `matriz` acidentalmente declararem o mesmo prefixo em `AllowedIPs`, o que o kernel WireGuard faz?\n2. O plano escolhido (split ou full tunnel) deixa risco de vazamento de DNS ou de tráfego IPv6 escapar fora do túnel?\n3. Que argumento técnico justificaria migrar o acesso de professores a um sistema web interno de VPN WireGuard para ZTNA segundo a NIST SP 800-207?",
    },
    challenge:
      "Em laboratório Linux com três namespaces (`tecnico`, `wan` com NAT e `matriz`), suba uma interface `wg0` entre `tecnico` (`10.40.250.10/32`) e `matriz` (`10.40.250.1/24`), gerando chaves descartáveis localmente com `umask 077` e `wg genkey` (jamais registrando as chaves no relatório). Configure split tunnel alcançando apenas `10.40.30.0/24` (`gerencia`), ative `PersistentKeepalive = 25` no lado atrás do NAT e aplique uma regra `nftables` em `matriz` permitindo apenas SSH vindo de `10.40.250.10`. Depois troque o IP externo do `tecnico` no lado `wan` durante um `ping` contínuo e comprove o roaming instantâneo em `wg show` (observando `latest handshake` e `endpoint` atualizado). Entregue os comandos sanitizados e a saída de `wg show` (com chaves ocultadas).",
    mastery: [
      "Explica o duplo papel de `AllowedIPs` (roteamento de saída e validação anti-spoofing de entrada) no Cryptokey Routing.",
      "Configura `PersistentKeepalive`, MTU e gestão segura de chaves sem expor segredos em repositórios.",
      "Previne vazamento de DNS e de tráfego IPv6 ao projetar split ou full tunnel.",
      "Compara WireGuard, IPsec/IKEv2, OpenVPN e ZTNA escolhendo a ferramenta certa para cada caso de uso.",
    ],
    selfCheck: [
      {
        question:
          "Você adicionou uma nova rota `ip route add 10.42.10.0/24 dev wg0`, mas o pacote é descartado pelo WireGuard sem sair pela rede. O que faltou?",
        answer:
          "No modelo Cryptokey Routing, a tabela de rotas do Linux apenas entrega o pacote à interface `wg0`; dentro da `wg0`, o WireGuard consulta a tabela `AllowedIPs` de cada peer para decidir com qual chave pública cifrar o pacote. Sem incluir `10.42.10.0/24` no `AllowedIPs` do peer correspondente, o driver não sabe a quem enviar e descarta com erro de chave/rota.",
      },
      {
        question:
          "Por que um cliente em full tunnel IPv4 (`AllowedIPs = 0.0.0.0/0`) numa rede Wi-Fi dual-stack pode vazar navegação e consultas DNS para fora da VPN?",
        answer:
          "Se o túnel só capturar `0.0.0.0/0` sem incluir `::/0` (ou sem bloquear IPv6 local), todo acesso a sites dual-stack e consultas ao resolvedor IPv6 local saem direto pela placa Wi-Fi fora do túnel criptografado. Um full tunnel completo exige incluir `::/0` (ou política explícita de IPv6) e forçar o DNS pelo servidor interno do túnel.",
      },
      {
        question:
          "Por que o WireGuard responde melhor do que o OpenVPN tradicional quando um celular alterna entre Wi-Fi e rede móvel durante o uso?",
        answer:
          "O WireGuard não amarra a sessão autenticada ao endereço IP de origem do cliente; ele identifica o peer pela chave criptográfica no cabeçalho do pacote autenticado. Assim que o próximo pacote autenticado chega de um novo IP externo, o servidor atualiza o `endpoint` em memória imediatamente sem renegociar handshake.",
      },
    ],
  }),

  defineTopic("rd-protecao-do-plano-de-controle", {
    summary:
      "Endurecer roteadores separando os planos de dados, controle e gerência, operando OOB, AAA (TACACS+/RADIUS), CoPP (RFC 6192), anti-spoofing uRPF (BCP 38) e mitigação de DDoS na borda.",
    why: "Um roteador com capacidade de encaminhar dezenas de gigabits no plano de dados pode travar com poucos megabits de lixo direcionados à sua CPU no plano de controle — derrubando sessões OSPF, BFD e BGP de todo o Contratempo ao mesmo tempo. Blindar o acesso administrativo fora de banda (OOB), limitar o que chega à CPU com CoPP, barrar pacotes com IP forjado via uRPF e preparar a resposta a DDoS (RTBH e FlowSpec) garante que o operador nunca perca o leme no meio de um incidente.",
    subtopics: [
      {
        id: "rd-protecao-do-plano-de-controle--tres-planos-do-roteador",
        text: "Separação estrutural dos três planos: plano de dados (encaminhamento de trânsito em hardware/kernel), plano de controle (CPU rodando OSPF, BGP, BFD, ARP/NDP e ICMP) e plano de gerência (SSH, NTP, syslog e protocolos de monitoramento como SNMPv3 e gNMI, vistos no Quadro 11)",
      },
      {
        id: "rd-protecao-do-plano-de-controle--gerencia-oob-vrf-e-ssh",
        text: "Gerência fora de banda (OOB) isolada na VLAN 30 `gerencia` (em produção frequentemente separada em tabela de roteamento própria via VRF — Virtual Routing and Forwarding, aprofundada no Quadro 10): acesso administrativo restrito a SSH v2 por chave pública (sem login por senha e sem Telnet/HTTP), ACL limitando origens autorizadas (bastion `10.40.30.10`) e console serial para recuperação de emergência",
      },
      {
        id: "rd-protecao-do-plano-de-controle--aaa-tacacs-vs-radius",
        text: "Autenticação, Autorização e Auditoria (AAA) comparando TACACS+ (RFC 8907, TCP/49, autoriza comando a comando no CLI do roteador e ofusca o corpo inteiro — a própria RFC 8907 alerta que o MD5 legado é ofuscação fraca sem integridade, exigindo rede OOB isolada, túnel IPsec ou TACACS+ sobre TLS 1.3 da RFC 9887) com RADIUS (RFC 2865, UDP, foco em acesso de usuários à rede), sempre mantendo uma conta local de contingência caso o servidor AAA fique inacessível",
      },
      {
        id: "rd-protecao-do-plano-de-controle--copp-rfc6192",
        text: "Control Plane Policing (CoPP, RFC 6192): classificação e policiamento de taxa na cadeia `input` da CPU do roteador — priorizando tráfego crítico legítimo (BGP apenas de peers conhecidos, OSPF, BFD) e aplicando limite rígido a ICMP, pacotes com TTL expirado, fragmentos e tráfego desconhecido",
      },
      {
        id: "rd-protecao-do-plano-de-controle--urpf-bcp38-estrito-vs-frouxo",
        text: "Anti-spoofing na borda com uRPF (Unicast Reverse Path Forwarding, BCP 38 / RFC 2827 e RFC 3704): modo estrito (`rp_filter = 1` em bordas de acesso/clientes com rota simétrica) versus modo frouxo (`rp_filter = 2` em bordas BGP multihomed assimétricas para não descartar pacotes válidos que chegam por outro provedor) — lembrando que no Linux vale `max(conf.all.rp_filter, conf.<iface>.rp_filter)`, exigindo `all.rp_filter = 0` (ou `1`) antes de diferenciar `1` e `2` por interface",
      },
      {
        id: "rd-protecao-do-plano-de-controle--ddos-rtbh-flowspec-e-scrubbing",
        text: "Mitigação em rede contra DDoS volumétrico na borda do `AS 64500`: RTBH (Remotely Triggered Black Hole enviando comunidade `65535:666` aos provedores para sacrificar um IP alvo e salvar o restante do bloco), BGP FlowSpec (RFC 8955) para filtrar combinações de protocolo/porta sem apagar o IP inteiro e desvio para centros de limpeza (scrubbing)",
      },
      {
        id: "rd-protecao-do-plano-de-controle--endurecimento-de-servicos-do-roteador",
        text: "Redução da superfície de ataque no equipamento: desativar serviços ociosos (CDP/LLDP voltados à WAN, ICMP Redirects, Source Routing, servidores web locais), autenticar sessões BGP (TCP-AO / GTSM) e sincronizar NTP com fontes confiáveis (NTP.br) para correlacionar logs em incidentes",
      },
      {
        id: "rd-protecao-do-plano-de-controle--testes-defensivos-do-plano-de-controle",
        text: "Validação em laboratório de que as proteções funcionam sem derrubar protocolos: checar `sysctl net.ipv4.conf.*.rp_filter`, testar limites de taxa na cadeia `input` do `nftables` com rajada controlada e confirmar que sessões BGP/OSPF permanecem estáveis",
      },
    ],
    tools: [
      "`nftables` na cadeia `input` com `limit rate` e `sets` de vizinhos BGP/gerência (implementando CoPP no Linux)",
      "`sshd` vinculado à interface da VLAN 30 `gerencia` (com extensão opcional de VRF de gerência no Quadro 10)",
      "`sysctl net.ipv4.conf.all.rp_filter` e `conf.<iface>.rp_filter` (0 desligado, 1 estrito, 2 frouxo)",
      "`ss -tulnp` auditando portas abertas na CPU do roteador",
    ],
    resources: [
      {
        kind: "especificacao",
        title:
          "RFC 2827 (BCP 38) — Network Ingress Filtering: Defeating Denial of Service Attacks which employ IP Source Address Spoofing",
        url: "https://www.rfc-editor.org/info/rfc2827",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 6192 — Protecting the Router Control Plane",
        url: "https://www.rfc-editor.org/info/rfc6192",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title:
          "RFC 8907 — The Terminal Access Controller Access-Control System Plus (TACACS+) Protocol",
        url: "https://www.rfc-editor.org/info/rfc8907",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BCP NIC.br — Boas práticas de segurança para roteadores e sistemas autônomos",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "CERT.br — Cartilhas, alertas e recomendações sobre anti-spoofing e DDoS",
        url: "https://cert.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para estruturar uma política CoPP em camadas (classes crítica, importante, normal e descarte) e revisar o valor de `rp_filter` em cada interface do roteador de borda. Valide sempre se a regra de policiamento jamais corta BFD, OSPF ou BGP de pares legítimos.",
      prompt:
        "Construa e audite a política de proteção do plano de controle (CoPP, OOB e uRPF) para o roteador de borda `matriz` do Contratempo (`AS 64500`), rodando Linux + FRRouting com enlaces para `provedora`, `olaria`, `farol` e VLAN 30 `gerencia`.\n\nRequisitos:\n- Sessão eBGP com `198.51.100.0` (`provedora`) e iBGP via loopbacks;\n- Gerência SSH permitida somente do bastion `10.40.30.10` na VLAN 30;\n- Borda multihomed sujeita a roteamento assimétrico de entrada.\n\nEntregue:\n1. As classes CoPP implementadas na cadeia `input` da tabela `inet` do `nftables` (preservando loopback, `ct state established,related` e ICMPv6 NDP/PTB, liberando SSH da gerência e BGP/OSPF/BFD legítimos, aplicando `limit rate` a ICMP Echo e descartando o restante);\n2. Qual valor de `all.rp_filter` e de `rp_filter` por interface (`1` ou `2`) aplicar na interface voltada à `provedora` versus na interface voltada às VLANs internas pela regra `max(all, iface)` e o porquê;\n3. O fluxo operacional de ativação de RTBH (`65535:666`) em um `/32` sob ataque volumétrico e os cuidados para não derrubar o `/24` inteiro.",
    },
    challenge:
      'No roteador `matriz` do laboratório Contratempo (Linux + FRRouting), isole a gerência OOB na interface dedicada da VLAN 30 `gerencia` com `sshd` vinculado a ela (deixando o isolamento em `vrf mgmt` como extensão opcional ligada ao Quadro 10). Ajuste `net.ipv4.conf.all.rp_filter = 0` (evitando que `max(all, iface)` sobrescreva as interfaces), configure `rp_filter = 1` nas VLANs internas e `rp_filter = 2` (modo frouxo) no enlace externo de borda. Implemente a política CoPP na cadeia `input` da tabela `inet copp` do `nftables` com: (1) `iif "lo" accept` e `ct state established,related accept` no topo (garantindo IPC local e retorno de sessões BGP iniciadas por `matriz`); (2) ICMPv6 essencial (`nd-neighbor-solicit`, `nd-neighbor-advert`, `nd-router-solicit`, `nd-router-advert` e `packet-too-big`); (3) SSH (TCP/22) apenas pela interface da VLAN 30 `gerencia` vindo do bastion `10.40.30.10`; (4) BGP (TCP/179) exclusivamente dos IPs dos peers configurados e OSPF (proto 89) / BFD (UDP 3784–3785) apenas nas interfaces internas do anel; (5) ICMP/ICMPv6 `echo-request` limitado a `10/second`; e (6) `counter drop` no restante. Teste com `ping -f` (ou rajada rápida controlada no laboratório) e tentativa de conexão na porta 179 vinda de um IP não autorizado, comprovando que o acesso SSH da gerência, o NDP IPv6 e a sessão eBGP legítima seguem ativos enquanto os contadores CoPP barram o excesso. Entregue `nft list chain inet copp input`, `sysctl` do `rp_filter` e `show bgp summary`.',
    mastery: [
      "Separa responsabilidades dos planos de dados, controle e gerência e isola o acesso administrativo fora de banda (OOB) na VLAN de gerência.",
      "Escolhe TACACS+ para controle granular de comandos em roteadores versus RADIUS para acesso à rede.",
      "Projeta CoPP (RFC 6192) protegendo a CPU sem derrubar BGP, OSPF ou BFD legítimos.",
      "Aplica uRPF estrito no acesso e frouxo em borda assimétrica, e diferencia RTBH, FlowSpec e scrubbing contra DDoS.",
    ],
    selfCheck: [
      {
        question:
          "Por que ativar uRPF em modo estrito (`rp_filter = 1`) na interface externa de uma borda multihomed com dois provedores derruba tráfego legítimo?",
        answer:
          "No modo estrito, o roteador só aceita um pacote entrando por uma interface se a melhor rota na FIB para o IP de origem daquele pacote sair pela exatamente mesma interface. Em bordas multihomed com roteamento assimétrico, o retorno legítimo entra por `provedorb` enquanto a melhor saída aponta para `provedora`, levando o uRPF estrito a descartar o pacote — ali usa-se modo frouxo (`rp_filter = 2`) e reserva-se modo estrito para bordas de acesso/clientes.",
      },
      {
        question:
          "Por que TACACS+ (RFC 8907) costuma ser preferido sobre RADIUS para administrar roteadores e switches via CLI?",
        answer:
          "O TACACS+ separa autenticação, autorização e auditoria sobre TCP e permite autorizar ou registrar cada comando digitado no terminal do roteador (por exemplo, liberar `show` para o NOC e restringir `configure terminal`). Ele ofusca o corpo inteiro do pacote (diferente do RADIUS, que protege apenas a senha), embora a própria RFC 8907 alerte que essa ofuscação MD5 não substitui rede OOB isolada, IPsec ou TACACS+ sobre TLS 1.3 (RFC 9887). Já o RADIUS agrupa autenticação e autorização numa resposta e foca em acesso de usuários à rede.",
      },
      {
        question:
          "Qual é a limitação central do RTBH (Remotely Triggered Black Hole) em comparação ao BGP FlowSpec ou a um centro de limpeza (scrubbing)?",
        answer:
          "O RTBH anuncia o `/32` atacado com a comunidade `BLACKHOLE` (`65535:666`) para que os provedores descartem todo o tráfego rumo àquele IP na borda antes de saturar seu link — isso salva o restante da rede, mas tira do ar o serviço legítimo daquele IP. O FlowSpec e o scrubbing permitem filtrar apenas o vetor abusivo mantendo o tráfego legítimo ativo.",
      },
    ],
  }),
];
