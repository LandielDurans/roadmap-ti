import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "rd-terminal-de-rede",
    to: "lx-tcp-ip-para-administradores",
    kind: "aprofunda",
    why: "Aqui você usa o terminal para inspecionar a rede; em Linux você administra interfaces, systemd e o servidor inteiro.",
  },
  {
    from: "rd-dhcp-e-relay",
    to: "lx-dns-dhcp-e-email",
    kind: "aprofunda",
    why: "Aqui você desenha DHCP e relay entre VLANs; em Linux você instala e mantém o serviço no servidor do sistema operacional.",
  },
  {
    from: "rd-dns-arquitetura-e-resolucao",
    to: "lx-resolucao-de-nomes",
    kind: "prepara",
    why: "Entendendo a árvore e o cache do DNS, configurar `systemd-resolved` e `/etc/hosts` num servidor deixa de ser tentativa e erro.",
  },
  {
    from: "rd-tls-http-e-quic",
    to: "be-redes-e-http",
    kind: "prepara",
    why: "Sabendo como TLS 1.3, TCP e QUIC se comportam no fio, você entende cabeçalhos, conexões persistentes e latência em APIs HTTP.",
  },
  {
    from: "rd-balanceamento-l4-e-l7",
    to: "dv-entrada-do-trafego",
    kind: "prepara",
    why: "Com balanceamento L4/L7 e health checks claros, a Gateway API e o roteamento de entrada em clusters fazem sentido imediato.",
  },
  {
    from: "rd-captura-com-wireshark-e-tcpdump",
    to: "cs-redes-tcp-ip",
    kind: "prepara",
    why: "Ler fluxos e anomalias em PCAPs é a base para investigar varreduras, intrusões e tráfego suspeito em Cibersegurança.",
  },
  {
    from: "rd-acls-e-firewall-stateful",
    to: "lx-firewall",
    kind: "aprofunda",
    why: "Aqui o firewall separa zonas de rede; lá você aplica `nftables`, `firewalld` e `ufw` para proteger um servidor específico.",
  },
  {
    from: "rd-acls-e-firewall-stateful",
    to: "cs-firewall-segmentacao-e-vpn",
    kind: "aprofunda",
    why: "A mesma política stateful vista pelo olhar de quem modela ameaças e testa brechas de segmentação.",
  },
  {
    from: "rd-seguranca-wifi-wpa3-e-8021x",
    to: "cs-wireless-e-rede-local",
    kind: "aprofunda",
    why: "Aqui você projeta e protege o Wi-Fi corporativo; em Cibersegurança você estuda como esses controles são atacados em laboratório.",
  },
  {
    from: "rd-vpn-wireguard-e-acesso-remoto",
    to: "lx-roteamento-e-vpn",
    kind: "aprofunda",
    why: "O desenho de acesso remoto e roteamento por peer se complementa com a configuração prática de um servidor Linux roteador.",
  },
  {
    from: "rd-redes-de-conteineres-e-ebpf",
    to: "dv-cluster-cercado",
    kind: "prepara",
    why: "Entender `netns`, `veth`, CNI e Cilium explica como políticas de rede cercam Pods dentro de um cluster Kubernetes.",
  },
  {
    from: "rd-redes-de-conteineres-e-ebpf",
    to: "lx-strace-perf-e-ebpf",
    kind: "aprofunda",
    why: "Do plano de dados de rede com eBPF/XDP à investigação profunda de chamadas de sistema e desempenho no kernel Linux.",
  },
  {
    from: "rd-snmp-syslog-e-telemetria",
    to: "lx-metricas-e-alertas",
    kind: "aprofunda",
    why: "Os contadores exportados via SNMP e gNMI entram no mesmo Prometheus e Grafana usados para vigiar servidores.",
  },
  {
    from: "rd-snmp-syslog-e-telemetria",
    to: "cs-logs-e-siem",
    kind: "prepara",
    why: "O syslog centralizado com hora certa que ajuda na operação de rede também alimenta correlação de alertas no SIEM.",
  },
  {
    from: "rd-automacao-com-ansible-e-nornir",
    to: "lx-ansible",
    kind: "aprofunda",
    why: "A idempotência aplicada a roteadores usa os mesmos fundamentos de inventário, módulos e playbooks do Ansible em servidores.",
  },
  {
    from: "rd-ci-cd-e-validacao-de-rede",
    to: "dv-primeiro-pipeline",
    kind: "aprofunda",
    why: "Validar topologias no CI usa a mesma disciplina de gatilhos, máquinas limpas e portões de qualidade de um pipeline DevOps.",
  },
  {
    from: "rd-janelas-de-mudanca-e-incidentes",
    to: "dv-conduzir-o-incidente",
    kind: "aprofunda",
    why: "Da condução de uma queda de enlace à coordenação de incidentes maiores com múltiplos times e papéis formais.",
  },
  {
    from: "rd-protecao-do-plano-de-controle",
    to: "cs-hardening",
    kind: "aprofunda",
    why: "Endurecer roteadores e gerência fora de banda segue a mesma disciplina de linha de base e superfície mínima aplicada a sistemas.",
  },
];
