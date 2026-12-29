import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "rd-fundamentos", label: "Fundamentos, camadas e meios físicos" },
  { id: "rd-enderecamento", label: "IPv4, CIDR, VLSM, ARP e IPv6" },
  { id: "rd-comutacao", label: "Ethernet, VLANs, STP e LACP" },
  { id: "rd-transporte", label: "TCP, UDP, MTU, TLS e QUIC" },
  { id: "rd-servicos", label: "DHCP, DNS, DNSSEC, NAT e balanceamento" },
  { id: "rd-roteamento", label: "Roteamento interno, OSPF, IS-IS, VRRP e BFD" },
  { id: "rd-bgp", label: "BGP, multihoming, IXP e RPKI" },
  { id: "rd-wifi", label: "Redes sem fio, RF e 802.1X" },
  { id: "rd-seguranca", label: "Firewalls, defesa L2 e VPNs" },
  { id: "rd-datacenter-auto", label: "Data center, EVPN, nuvem, QoS e automação" },
  { id: "rd-diagnostico-carreira", label: "Troubleshooting, operação e comportamental" },
];
