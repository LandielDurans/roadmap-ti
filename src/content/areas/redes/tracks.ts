import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "rd-base",
    label: "Fundamentos e meios",
    description:
      "Do bit ao sinal físico, camadas, encapsulamento, cabos, fibra óptica e o laboratório em casa.",
    color: "#7fd4da",
    icon: "cable",
  },
  {
    id: "rd-l2",
    label: "Comutação e rede local",
    description:
      "Ethernet, tabela MAC, VLAN 802.1Q, trunk, Spanning Tree, LACP e arquitetura de campus.",
    color: "#8ee6b8",
    icon: "network",
  },
  {
    id: "rd-ip",
    label: "Endereçamento e IPv6",
    description:
      "IPv4, CIDR, VLSM, ARP, IPv6 nativo, Neighbor Discovery, SLAAC, DHCPv6 e convivência em pilha dupla.",
    color: "#a5c8ff",
    icon: "binary",
  },
  {
    id: "rd-transporte",
    label: "Transporte e serviços",
    description:
      "UDP, TCP, congestionamento, MTU, TLS 1.3, QUIC, DHCP, DNS, DNSSEC, NAT, NTP e balanceamento.",
    color: "#ffd08a",
    icon: "layers",
  },
  {
    id: "rd-roteamento",
    label: "Roteamento interno",
    description:
      "Tabela de rotas, rotas estáticas, OSPF, IS-IS, redistribuição, VRRP, BFD e convergência rápida.",
    color: "#c6b6ff",
    icon: "route",
  },
  {
    id: "rd-bgp",
    label: "BGP e borda da internet",
    description:
      "Sistemas autônomos, eBGP, iBGP, políticas de caminho, multihoming, IX.br, RPKI e MANRS.",
    color: "#ff9e85",
    icon: "globe",
  },
  {
    id: "rd-wifi",
    label: "Redes sem fio e rádio",
    description:
      "Radiofrequência, canais 2,4, 5 e 6 GHz, Wi-Fi 6 e 7, projeto de cobertura, roaming e 802.1X.",
    color: "#f0a8f5",
    icon: "radar",
  },
  {
    id: "rd-seguranca",
    label: "Segurança e VPN",
    description:
      "ACLs, firewall stateful, defesa de camada 2, controle de porta, IPsec, WireGuard e proteção do roteador.",
    color: "#ffa4b4",
    icon: "shield",
  },
  {
    id: "rd-dc",
    label: "Data center e nuvem",
    description:
      "Spine-leaf, VRF, VXLAN, BGP EVPN, MPLS, redes em nuvem híbridas e rede de contêineres com eBPF.",
    color: "#9be8e0",
    icon: "server",
  },
  {
    id: "rd-auto",
    label: "Automação e telemetria",
    description:
      "Python para redes, YANG, NETCONF, gNMI, IPFIX, NetBox, Ansible, Nornir e validação no pipeline.",
    color: "#e6e88a",
    icon: "sliders",
  },
  {
    id: "rd-operacao",
    label: "Diagnóstico e carreira",
    description:
      "Terminal de rede, ICMP, Wireshark, QoS, medição de enlace, operação de mudanças, provas e entrevista.",
    color: "#d4c9b8",
    icon: "activity",
  },
];
