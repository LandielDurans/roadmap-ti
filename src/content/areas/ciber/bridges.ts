import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "cs-como-a-web-funciona",
    to: "fe-como-o-navegador-monta-a-tela",
    kind: "aprofunda",
    why: "Quem entende como o navegador monta a página vê onde um texto pode virar código.",
  },
  {
    from: "cs-linux-para-seguranca",
    to: "lx-permissoes-especiais-e-acl",
    kind: "aprofunda",
    why: "SUID e ACL aparecem em muita escalação de privilégio. Lá você aprende para que servem quando estão certos.",
  },
  {
    from: "cs-autenticacao-e-acesso-na-web",
    to: "be-spring-security-oauth2-e-jwt",
    kind: "aprofunda",
    why: "Você acha a falha de sessão e de acesso; lá você constrói o login e o controle por recurso que a evitam.",
  },
  {
    from: "cs-firewall-segmentacao-e-vpn",
    to: "lx-firewall",
    kind: "aprofunda",
    why: "A decisão de quem fala com quem vira regra escrita e testada dos dois lados, sem perder o acesso ao servidor.",
  },
  {
    from: "cs-hardware-radio-e-telecom",
    to: "seguranca-de-firmware",
    kind: "prepara",
    why: "Depois de examinar a placa, veja como quem fabrica fecha essas portas: inicialização assinada e chave guardada.",
  },
  {
    from: "cs-engenharia-social-e-phishing",
    to: "pc-instrucao-escondida",
    kind: "aprofunda",
    why: "O golpe também tenta enganar o assistente. Lá se aprende a reconhecer a ordem plantada num arquivo.",
  },
  {
    from: "cs-autenticacao-e-acesso-na-web",
    to: "fs-provar-quem-nao-pode",
    kind: "aprofunda",
    why: "Você achou a falha uma vez. Lá ela vira teste que roda a cada mudança.",
  },
  {
    from: "cs-revisao-de-codigo-e-devsecops",
    to: "dv-pipeline-com-pouco-poder",
    kind: "aprofunda",
    why: "As conferências de segurança rodam no pipeline. Aqui o alvo é o próprio pipeline.",
  },
  {
    from: "cs-cadeia-de-suprimentos",
    to: "dv-origem-provada",
    kind: "aprofunda",
    why: "Você conhece os ataques. Aqui assina o pacote e vê o adulterado ser recusado.",
  },
  {
    from: "cs-conteineres-e-kubernetes",
    to: "dv-cluster-cercado",
    kind: "aprofunda",
    why: "Você sabe por onde se escapa. Aqui instala a cerca com os serviços funcionando.",
  },
  {
    from: "cs-resposta-a-incidentes",
    to: "dv-trocar-segredo-no-ar",
    kind: "prepara",
    why: "Conter um vazamento exige trocar chave depressa. Aqui a troca é ensaiada sem parar ninguém.",
  },
  {
    from: "cs-injecoes",
    to: "bd-atacar-o-proprio-banco",
    kind: "aprofunda",
    why: "A injeção entrou. Aqui se decide o que ela alcança depois.",
  },
  {
    from: "cs-logs-e-siem",
    to: "bd-trilha-de-acesso",
    kind: "aprofunda",
    why: "O registro chega à central. Aqui se decide o que o banco escreve nele.",
  },
  {
    from: "cs-governanca-riscos-e-normas",
    to: "bd-dado-pessoal-no-banco",
    kind: "aprofunda",
    why: "A regra está escrita. Aqui ela vira coluna, prazo e comando.",
  },
  {
    from: "cs-logs-e-siem",
    to: "an-valor-estranho",
    kind: "aprofunda",
    why: "O raro pode ser erro ou notícia. Lá se decide sem apagar.",
  },
  {
    from: "cs-redes-tcp-ip",
    to: "rd-tcp-conexao-e-entrega",
    kind: "aprofunda",
    why: "Para investigar anomalias de tráfego com firmeza, vale dominar estados TCP, números de sequência e encerramento de conexão em profundidade.",
  },
  {
    from: "cs-firewall-segmentacao-e-vpn",
    to: "rd-vpn-ipsec-e-ikev2",
    kind: "aprofunda",
    why: "Aqui você avalia segmentação e VPN pelo risco; em Engenharia de redes você implementa túneis IPsec/IKEv2, VTI e ajuste de MTU.",
  },
  {
    from: "cs-wireless-e-rede-local",
    to: "rd-seguranca-de-camada-2",
    kind: "aprofunda",
    why: "Entender ataques de rede local pede conhecer as defesas nativas de switch: DHCP snooping, DAI, Port Security e RA Guard.",
  },
  {
    from: "cs-logs-e-siem",
    to: "rd-fluxos-ipfix-sflow-e-visibilidade",
    kind: "aprofunda",
    why: "Os alertas do SIEM ficam muito mais precisos quando você sabe exportar e interpretar fluxos IPFIX, NetFlow e sFlow da borda.",
  },
];
