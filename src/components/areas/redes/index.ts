import type { AreaVisual } from "@/components/area/visual";
import { Hero } from "./Hero";
import { lessonArt } from "./LessonArt";
import { scene } from "./Scene";

export const VISUAL: AreaVisual = {
  Hero,
  scene,
  lessonArt,
  rail: { shape: "curva", swing: 9 },
  phaseState: { todo: "Sem linha", doing: "Chamando", done: "Em linha" },
  layers: [
    {
      title: "Bancada de entrada",
      text: "Do primeiro cabo e da conta binária ao IPv4, máscaras CIDR, ARP e decisão de salto.",
      from: 0,
      to: 1,
    },
    {
      title: "Enlace, transporte e serviços",
      text: "Comutação Ethernet, VLANs, TCP/QUIC no fio e os serviços que mantêm nomes, endereços e relógios no ar.",
      from: 2,
      to: 4,
    },
    {
      title: "IPv6 e malha de rotas",
      text: "Endereçamento moderno em /64, roteamento interno com OSPF e BFD, e a borda da internet com BGP e RPKI.",
      from: 5,
      to: 7,
    },
    {
      title: "Rádio e perímetro",
      text: "Engenharia de Wi-Fi em alta densidade, firewalls stateful, proteção de camada 2 e túneis IPsec e WireGuard.",
      from: 8,
      to: 9,
    },
    {
      title: "Fábrica de dados e escala",
      text: "Spine-leaf com EVPN, MPLS, nuvem híbrida, filas QoS e telemetria contínua com diagnóstico de método.",
      from: 10,
      to: 11,
    },
    {
      title: "Rede como código e plantão",
      text: "Automação com YANG, NetBox e validação no CI, até janelas de mudança seguras, certificações e entrevista.",
      from: 12,
      to: 13,
    },
  ],
};
