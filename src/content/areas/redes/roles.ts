import type { Role } from "@/domain/content";

// Oito papéis da área de Engenharia de redes. Sem faixas salariais: foco em rotina e preparação.
export const ROLES: Role[] = [
  {
    id: "rd-analista-noc",
    name: "Pessoa Analista de NOC",
    tag: "Porta de entrada",
    description:
      "Monitora enlaces, switches, roteadores e serviços críticos em tempo real, faz a primeira triagem de alertas, isola a camada com defeito e aciona operadoras ou níveis superiores com evidências claras. É a porta de entrada clássica para enxergar redes vivas em escala.",
    coreTopicIds: [
      "rd-terminal-de-rede",
      "rd-icmp-ping-e-traceroute",
      "rd-captura-com-wireshark-e-tcpdump",
      "rd-snmp-syslog-e-telemetria",
      "rd-diagnostico-sistematico",
      "rd-janelas-de-mudanca-e-incidentes",
    ],
    portfolioProjectIds: [
      "rd-p01-plano-ip-e-lab-contratempo",
      "rd-p03-autopsia-de-pacotes",
      "rd-p11-recital-sob-congestionamento",
    ],
    entryTips: [
      "Treine abrir um chamado técnico completo: escopo afetado, hora de início, saídas de `mtr` ou `tcpdump` e o que já foi descartado.",
      "Saiba diferenciar perda no destino de limitação de ICMP em salto intermediário sem gerar falso alarme.",
      "Domine leitura de interface (`ip -s link`, erros CRC, estado de link e duplex) antes de escalar um incidente.",
    ],
  },
  {
    id: "rd-engenheira-redes-campus",
    name: "Pessoa Engenheira de Redes Corporativas (Campus)",
    tag: "LAN / Wi-Fi",
    description:
      "Projeta, implanta e opera a rede interna de escritórios, escolas, hospitais e plantas industriais: cabeamento estruturado, switches de acesso e distribuição, VLANs, PoE, Wi-Fi de alta densidade, controle de porta 802.1X e serviços de DHCP, DNS e NTP.",
    coreTopicIds: [
      "rd-vlans-e-trunk-8021q",
      "rd-spanning-tree-e-loops",
      "rd-projeto-de-campus-e-poe",
      "rd-dhcp-e-relay",
      "rd-projeto-de-cobertura-e-capacidade",
      "rd-seguranca-wifi-wpa3-e-8021x",
      "rd-nac-8021x-e-segmentacao",
    ],
    portfolioProjectIds: [
      "rd-p02-campus-segmentado-vlans",
      "rd-p04-servicos-essenciais-no-ar",
      "rd-p08-wifi-do-auditorio-farol",
    ],
    entryTips: [
      "Apresente um plano completo de campus com matriz de VLANs, orçamento de PoE e plano de canais sem sobreposição.",
      "Saiba explicar por que aumentar potência de pontos de acesso costuma piorar o Wi-Fi em salas cheias.",
      "Domine a combinação de RSTP, BPDU Guard, DHCP Snooping e 802.1X para impedir que um cabo errado derrube o prédio.",
    ],
  },
  {
    id: "rd-engenheira-redes-isp",
    name: "Pessoa Engenheira de Redes de Provedor (ISP / ASN)",
    tag: "BGP / Backbone",
    description:
      "Opera sistemas autônomos conectados à internet: sessões eBGP com trânsitos e pontos de troca de tráfego como o IX.br, engenharia de tráfego de entrada e saída, pilha dupla com IPv6 e CGNAT, segurança de roteamento com IRR/RPKI e núcleos em OSPF, IS-IS ou MPLS.",
    coreTopicIds: [
      "rd-plano-de-enderecamento-ipv6",
      "rd-ospf-multiarea-e-ospfv3",
      "rd-isis-para-grandes-redes",
      "rd-sistemas-autonomos-e-ebgp",
      "rd-multihoming-e-engenharia-de-trafego",
      "rd-ixp-peering-e-transito",
      "rd-seguranca-bgp-rpki-e-manrs",
    ],
    portfolioProjectIds: [
      "rd-p05-contratempo-em-ipv6",
      "rd-p06-anel-ospf-com-bfd",
      "rd-p07-borda-bgp-multihoming",
    ],
    entryTips: [
      "Mostre no portfólio a borda do `AS 64500` com dois provedores, comunidades BGP, prefix-lists restritas e validação RPKI.",
      "Estude as recomendações do `bcp.nic.br`, o funcionamento do IX.br e as exigências de registro de logs em CGNAT no Brasil.",
      "Participe dos cursos gratuitos de IPv6 e BCOP do NIC.br para falar a língua dos operadores nacionais.",
    ],
  },
  {
    id: "rd-engenheira-seguranca-redes",
    name: "Pessoa Engenheira de Segurança de Redes",
    tag: "Perímetro / VPN",
    description:
      "Desenha zonas de confiança, firewalls stateful, segmentação de camada 2 e camada 3, acesso remoto seguro com IPsec, WireGuard ou ZTNA, proteção do plano de controle de roteadores e mitigação de negação de serviço sem quebrar o tráfego legítimo.",
    coreTopicIds: [
      "rd-acls-e-firewall-stateful",
      "rd-seguranca-de-camada-2",
      "rd-nac-8021x-e-segmentacao",
      "rd-vpn-ipsec-e-ikev2",
      "rd-vpn-wireguard-e-acesso-remoto",
      "rd-protecao-do-plano-de-controle",
      "rd-seguranca-bgp-rpki-e-manrs",
    ],
    portfolioProjectIds: [
      "rd-p09-perimetro-firewall-e-vpn",
      "rd-p07-borda-bgp-multihoming",
      "rd-p03-autopsia-de-pacotes",
    ],
    entryTips: [
      "Prove toda regra de defesa testando tanto o bloqueio do tráfego indevido quanto a passagem do fluxo autorizado.",
      "Saiba depurar túneis IPsec e WireGuard lendo tabelas de estado, NAT-T na porta UDP 4500 e problemas de MTU/MSS.",
      "Diferencie segurança do plano de dados, do plano de controle e do plano de gerência fora de banda na entrevista.",
    ],
  },
  {
    id: "rd-engenheira-redes-datacenter",
    name: "Pessoa Engenheira de Redes de Data Center",
    tag: "Spine-Leaf / EVPN",
    description:
      "Constrói e mantém malhas de alta disponibilidade e baixa latência para servidores e clusters: arquiteturas spine-leaf camada 3 com ECMP, isolamento em VRFs, overlays VXLAN com BGP EVPN, balanceamento L4/L7 e telemetria contínua por streaming.",
    coreTopicIds: [
      "rd-arquitetura-spine-leaf",
      "rd-vrf-e-isolamento-de-rotas",
      "rd-vxlan-e-encapsulamento",
      "rd-bgp-evpn-na-pratica",
      "rd-balanceamento-l4-e-l7",
      "rd-snmp-syslog-e-telemetria",
    ],
    portfolioProjectIds: [
      "rd-p10-fabrica-spine-leaf-evpn",
      "rd-p04-servicos-essenciais-no-ar",
      "rd-p11-recital-sob-congestionamento",
    ],
    entryTips: [
      "Leve o laboratório spine-leaf com rotas EVPN Tipo 2, 3 e 5 funcionando e saiba explicar o caminho de um pacote entre duas VRFs.",
      "Saiba calcular o MTU mínimo de underlay para VXLAN (1550 B em IPv4 e 1570 B em IPv6) e o impacto de oversubscription.",
      "Mostre domínio de diagnóstico por VRF e de leitura de tabelas MAC/IP no plano de controle EVPN.",
    ],
  },
  {
    id: "rd-engenheira-redes-nuvem",
    name: "Pessoa Engenheira de Redes em Nuvem e Híbridas",
    tag: "Cloud / Híbrida",
    description:
      "Conecta ambientes locais a provedores de nuvem sem colisão de endereços nem pontos únicos de falha: desenho de VPCs e VNets, trânsito centralizado, enlaces dedicados e VPNs IPsec com BGP, DNS híbrido e redes de contêineres com CNI e eBPF.",
    coreTopicIds: [
      "rd-redes-em-nuvem-e-hibridas",
      "rd-vpn-ipsec-e-ikev2",
      "rd-multihoming-e-engenharia-de-trafego",
      "rd-dns-operacao-e-dnssec",
      "rd-redes-de-conteineres-e-ebpf",
      "rd-balanceamento-l4-e-l7",
    ],
    portfolioProjectIds: [
      "rd-p09-perimetro-firewall-e-vpn",
      "rd-p10-fabrica-spine-leaf-evpn",
      "rd-p12-rede-como-codigo-contratempo",
    ],
    entryTips: [
      "Saiba comparar a camada de rede da nuvem com a rede física: ausência de broadcast L2 nativo, tabelas de rota, Security Groups e NACLs.",
      "Prepare um plano de endereçamento sem sobreposição entre matriz, filiais e VPCs (como `10.44.0.0/16` ao lado de `10.40.0.0/16`).",
      "Entenda como roteamento BGP sobre túneis redundantes evita assimetria de tráfego com firewalls em trânsito.",
    ],
  },
  {
    id: "rd-engenheira-automacao-redes",
    name: "Pessoa Engenheira de Automação de Redes (NetDevOps)",
    tag: "NetDevOps / Código",
    description:
      "Transforma a operação manual de roteadores e switches em fluxo versionado e testável: modela o estado pretendido no NetBox, gera configurações com Python e Jinja2, aplica mudanças via Ansible, Nornir, NETCONF ou gNMI e valida topologias em CI com Batfish e Containerlab.",
    coreTopicIds: [
      "rd-python-para-redes",
      "rd-modelos-yang-netconf-e-restconf",
      "rd-fonte-da-verdade-com-netbox",
      "rd-automacao-com-ansible-e-nornir",
      "rd-ci-cd-e-validacao-de-rede",
      "rd-snmp-syslog-e-telemetria",
    ],
    portfolioProjectIds: [
      "rd-p12-rede-como-codigo-contratempo",
      "rd-p10-fabrica-spine-leaf-evpn",
      "rd-p06-anel-ospf-com-bfd",
    ],
    entryTips: [
      "Mostre um pipeline real que impede o merge quando uma regra de firewall bloqueia serviço crítico ou cria loop de rota no Batfish.",
      "Explique por que modelar dados no NetBox e consumir via API evita que planilhas desatualizadas derrubem mudanças.",
      "Demonstre execução idempotente (segunda rodada sem alterações) e rollback automatizado em caso de falha de validação.",
    ],
  },
  {
    id: "rd-arquiteta-redes",
    name: "Pessoa Arquiteta de Redes",
    tag: "Arquitetura / HLD",
    description:
      "Traduz requisitos de negócio, disponibilidade, latência e segurança em desenhos de alto e baixo nível (HLD e LLD): escolhe entre topologias de campus, backbone, nuvem híbrida e data center, define padrões de endereçamento e sustenta decisões técnicas diante de equipes e liderança.",
    coreTopicIds: [
      "rd-projeto-e-documentacao-de-rede",
      "rd-projeto-de-campus-e-poe",
      "rd-multihoming-e-engenharia-de-trafego",
      "rd-arquitetura-spine-leaf",
      "rd-redes-em-nuvem-e-hibridas",
      "rd-qos-classificacao-e-filas",
      "rd-janelas-de-mudanca-e-incidentes",
    ],
    portfolioProjectIds: [
      "rd-p07-borda-bgp-multihoming",
      "rd-p10-fabrica-spine-leaf-evpn",
      "rd-p12-rede-como-codigo-contratempo",
    ],
    entryTips: [
      "Escreva HLD e LLD completos para um caso coerente como o Contratempo, explicando o que foi descartado e por quê.",
      "Sempre quantifique modos de falha: o que acontece quando cai um switch de distribuição, um enlace óptico ou um provedor BGP.",
      "Fale de complexidade operacional junto com tecnologia: a melhor arquitetura é a que o time consegue operar e recuperar às três da manhã.",
    ],
  },
];
