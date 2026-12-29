import type { Course } from "@/domain/content";

/** Domínios exclusivos de cursos/certificações recomendados (ADR 0007). */
export const COURSE_DOMAINS: readonly string[] = [
  "apnic.net", // APNIC Academy: cursos abertos e laboratórios oficiais de roteamento, BGP e IPv6.
  "juniper.net", // Página oficial da certificação Juniper JNCIA-Junos (exame JN0-106).
];

/**
 * Cursos, livros abertos e certificações de Engenharia de redes conferidos em 2026-12-28.
 * Sem preços: sempre confira condições, datas e versões vigentes na página oficial.
 */
export const COURSES: Course[] = [
  {
    id: "rd-curso-nicbr-ipv6-bcop",
    kind: "curso",
    title: "Cursos de IPv6 e BCOP (Boas Práticas Operacionais para AS)",
    provider: "NIC.br / CEPTRO.br",
    url: "https://cursoseventos.nic.br/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Turmas gratuitas EaD e presenciais em português cobrindo implantação de IPv6, operação de sistemas autônomos, BGP, RPKI, IX.br, DNSSEC e endurecimento de roteadores.",
    bestFor:
      "Quem mora no Brasil e quer formação oficial alinhada à operação real de redes corporativas e provedores nacionais, após concluir os quadros iniciais.",
    caveat:
      "As turmas síncronas têm calendário e vagas limitadas que fecham rápido; acompanhe o portal e use os módulos autoinstrucionais de IPv6 enquanto aguarda nova turma.",
    topicIds: [
      "rd-plano-de-enderecamento-ipv6",
      "rd-sistemas-autonomos-e-ebgp",
      "rd-ixp-peering-e-transito",
      "rd-seguranca-bgp-rpki-e-manrs",
    ],
  },
  {
    id: "rd-curso-portal-ipv6br",
    kind: "formacao",
    title: "Portal IPv6.br: livro, laboratório e trilha aberta",
    provider: "NIC.br",
    url: "https://ipv6.br/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Acervo oficial em português com livro aberto, roteiros de laboratório, ferramentas de teste e guias completos sobre endereçamento, SLAAC, DHCPv6 e transição.",
    bestFor:
      "Estudantes e operadores que querem aprender IPv6 do zero sem traduzir jargão e com exemplos adaptados à realidade dos provedores brasileiros.",
    caveat:
      "O portal concentra material para públicos variados; siga a ordem do Quadro 5 deste roadmap para não pular fundamentos de Neighbor Discovery antes da transição.",
    topicIds: [
      "rd-ipv6-enderecamento-e-tipos",
      "rd-icmpv6-ndp-e-slaac",
      "rd-dhcpv6-e-delegacao-de-prefixos",
      "rd-pilha-dupla-e-transicao",
    ],
  },
  {
    id: "rd-curso-bcp-nicbr",
    kind: "formacao",
    title: "Boas Práticas Operacionais para Internet (BCP.nic.br)",
    provider: "NIC.br",
    url: "https://bcp.nic.br/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Guias práticos mantidos pela comunidade técnica brasileira sobre CGNAT, registro de logs, DNS, NTP, filtragem BGP, proteção de plano de controle e mitigação de DDoS.",
    bestFor:
      "Quem já entende roteamento e serviços essenciais e quer referência direta de operação em produção no Brasil, com exemplos reais de configuração.",
    caveat:
      "É biblioteca de referência operacional, não curso linear com exercícios; leia junto com um laboratório no Containerlab para testar cada recomendação.",
    topicIds: [
      "rd-nat-pat-e-cgnat",
      "rd-multihoming-e-engenharia-de-trafego",
      "rd-protecao-do-plano-de-controle",
      "rd-janelas-de-mudanca-e-incidentes",
    ],
  },
  {
    id: "rd-curso-systems-approach",
    kind: "formacao",
    title: "Computer Networks: A Systems Approach",
    provider: "Larry Peterson e Bruce Davie (livro aberto CC BY 4.0)",
    url: "https://book.systemsapproach.org/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Livro universitário clássico e aberto que explica o porquê das decisões de arquitetura de redes: enlaces, Ethernet, IP, roteamento, TCP, controle de congestionamento e QoS.",
    bestFor:
      "Quem lê inglês e busca base conceitual sólida para entender mecanismos de protocolo além de comandos específicos de um fabricante.",
    caveat:
      "Privilegia fundamentos e algoritmos em vez de sintaxe de equipamentos; combine a leitura com prática constante em `iproute2`, Wireshark e FRRouting.",
    topicIds: [
      "rd-caminho-do-pacote",
      "rd-camadas-e-encapsulamento",
      "rd-tcp-janelas-e-congestionamento",
      "rd-ospf-fundamentos-e-adjacencia",
      "rd-qos-classificacao-e-filas",
    ],
  },
  {
    id: "rd-curso-intronetworks-luc",
    kind: "formacao",
    title: "An Introduction to Computer Networks",
    provider: "Peter Dordal, Loyola University Chicago",
    url: "https://intronetworks.cs.luc.edu/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Livro aberto com exemplos numéricos detalhados sobre Ethernet, sub-redes CIDR e VLSM, comutação, TCP dinâmico, fila de roteadores, IPv6 e BGP.",
    bestFor:
      "Quem quer acompanhar contas passo a passo de máscaras, janelas TCP e tabelas de encaminhamento com exercícios comentados.",
    caveat:
      "Extenso e em inglês; funciona melhor consultando capítulos específicos nos Quadros 0, 1 e 3 do que tentando ler de capa a capa sem laboratório.",
    topicIds: [
      "rd-binario-hex-e-unidades",
      "rd-cidr-e-mascaras",
      "rd-vlsm-e-plano-de-enderecos",
      "rd-tcp-conexao-e-entrega",
    ],
  },
  {
    id: "rd-curso-netacad-networking-basics",
    kind: "curso",
    title: "Networking Basics e trilha introdutória NetAcad",
    provider: "Cisco Networking Academy",
    url: "https://www.netacad.com/courses",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Curso autodirigido gratuito de introdução a redes cobrindo dispositivos, cabos, endereçamento IPv4 e IPv6, redes sem fio residenciais e diagnóstico básico com laboratórios guiados.",
    bestFor:
      "Quem está nos primeiros passos e quer módulos curtos com verificações interativas antes de avançar para roteamento dinâmico.",
    caveat:
      "Requer cadastro na plataforma e tem ritmo voltado ao público iniciante; use-o como apoio aos Quadros 0 a 2 e migre para laboratórios em FRR/Linux nos quadros seguintes.",
    topicIds: [
      "rd-caminho-do-pacote",
      "rd-cabo-fibra-e-sinal",
      "rd-ethernet-e-mac",
      "rd-cidr-e-mascaras",
    ],
  },
  {
    id: "rd-curso-ripe-academy",
    kind: "curso",
    title: "RIPE NCC Academy: IPv6 Fundamentals e BGP Security",
    provider: "RIPE NCC",
    url: "https://academy.ripe.net/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cursos autoinstrucionais interativos com laboratórios virtuais sobre fundamentos e segurança de IPv6, filtragem BGP, registro IRR e validação de origem com RPKI.",
    bestFor:
      "Quem terminou o Quadro 5 ou 7 e deseja praticar segurança de roteamento e operação de internet com material produzido por um Registro Regional.",
    caveat:
      "Exige conta gratuita no portal RIPE NCC e todo o conteúdo está em inglês; parte dos exemplos cita processos administrativos europeus que no Brasil passam pelo Registro.br e LACNIC.",
    topicIds: [
      "rd-ipv6-enderecamento-e-tipos",
      "rd-sistemas-autonomos-e-ebgp",
      "rd-seguranca-bgp-rpki-e-manrs",
      "rd-bgp-em-ipv6-e-mp-bgp",
    ],
  },
  {
    id: "rd-curso-apnic-academy",
    kind: "curso",
    title: "APNIC Academy: Routing Fundamentals e Introduction to BGP",
    provider: "APNIC",
    url: "https://academy.apnic.net/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Módulos gratuitos e laboratórios abertos sobre RIB/FIB, roteamento estático, OSPF, IS-IS, atributos BGP, seleção de melhor caminho e planejamento de endereçamento IPv6.",
    bestFor:
      "Quem quer reforçar roteamento interno e BGP vendo a mesma lógica aplicada a diferentes sistemas operacionais de roteadores.",
    caveat:
      "Requer cadastro gratuito e inglês técnico; laboratórios ao vivo seguem fuso da Ásia-Pacífico, mas os cursos autoinstrucionais ficam disponíveis a qualquer hora.",
    topicIds: [
      "rd-decisao-de-encaminhamento",
      "rd-ospf-fundamentos-e-adjacencia",
      "rd-isis-para-grandes-redes",
      "rd-atributos-e-selecao-bgp",
    ],
  },
  {
    id: "rd-curso-ripe-688-manrs",
    kind: "formacao",
    title: "Guia de Boas Práticas BGP e Segurança de Roteamento (RIPE-688 e MANRS)",
    provider: "RIPE NCC e MANRS",
    url: "https://www.ripe.net/publications/docs/ripe-688/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Especificação operacional aberta sobre filtros de prefixos bogons e de clientes, `max-prefix`, validação RPKI, coordenação de incidentes e normas MANRS para operadores.",
    bestFor:
      "Quem já sobe sessões BGP no laboratório e precisa traduzir teoria em políticas defensivas prontas para borda de internet.",
    caveat:
      "Documento técnico denso sem aulas em vídeo; leia com um laboratório BGP aberto para validar cada filtro com anúncios corretos e inválidos.",
    topicIds: [
      "rd-multihoming-e-engenharia-de-trafego",
      "rd-seguranca-bgp-rpki-e-manrs",
      "rd-protecao-do-plano-de-controle",
    ],
  },
  {
    id: "rd-curso-ixbr-documentacao",
    kind: "formacao",
    title: "Documentação Técnica e Comunidades BGP do IX.br",
    provider: "IX.br / NIC.br",
    url: "https://ix.br/documentacao",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Manuais oficiais em português sobre conexão física em Pontos de Troca de Tráfego, Route Servers, comunidades BGP de controle de anúncio, filtros e boas práticas de peering.",
    bestFor:
      "Quem estuda interconexão e quer entender como funciona na prática o maior ecossistema de troca de tráfego da América Latina.",
    caveat:
      "Pressupõe domínio prévio de sessões eBGP, comunidades e prefix-lists; não substitui o aprendizado inicial de BGP.",
    topicIds: [
      "rd-ixp-peering-e-transito",
      "rd-atributos-e-selecao-bgp",
      "rd-seguranca-bgp-rpki-e-manrs",
    ],
  },
  {
    id: "rd-curso-containerlab-e-frr",
    kind: "formacao",
    title: "Guias Práticos de Containerlab e FRRouting",
    provider: "Containerlab e FRRouting",
    url: "https://containerlab.dev/quickstart/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Documentação mão na massa para criar topologias de roteadores em contêineres, definir enlaces `veth`, inspecionar capturas no fio e integrar validação em pipelines CI.",
    bestFor:
      "Todo estudante deste roadmap a partir do Quadro 0 que quer reproduzir OSPF, BGP, VXLAN, EVPN e automação na própria máquina sem comprar hardware.",
    caveat:
      "Exige ambiente Linux (nativo, VM ou WSL2 com Docker) e noções básicas de YAML; para sintaxe de protocolos consulte também o manual do FRRouting.",
    topicIds: [
      "rd-laboratorio-de-redes",
      "rd-arquitetura-spine-leaf",
      "rd-bgp-evpn-na-pratica",
      "rd-ci-cd-e-validacao-de-rede",
    ],
  },
  {
    id: "rd-curso-wireshark-docs",
    kind: "formacao",
    title: "Wireshark User's Guide e Referência de Filtros",
    provider: "Wireshark Foundation",
    url: "https://www.wireshark.org/docs/wsug_html/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Manual oficial completo sobre captura de pacotes, filtros de exibição, acompanhamento de fluxos TCP/TLS/QUIC, gráficos de tempo e sequência e uso do `tshark` em linha de comando.",
    bestFor:
      "Quem já conhece os cabeçalhos Ethernet, IP, TCP e DNS e quer transformar capturas brutas em diagnósticos objetivos de latência e perda.",
    caveat:
      "Funciona como manual de consulta e exige capturas próprias para praticar; use junto com o Projeto 3 de autópsia de panes.",
    topicIds: [
      "rd-captura-com-wireshark-e-tcpdump",
      "rd-tcp-conexao-e-entrega",
      "rd-tcp-janelas-e-congestionamento",
      "rd-diagnostico-sistematico",
    ],
  },
  {
    id: "rd-curso-missing-semester",
    kind: "curso",
    title: "The Missing Semester of Your CS Education",
    provider: "MIT CSAIL",
    url: "https://missing.csail.mit.edu/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Aulas abertas com exercícios sobre terminal, shell, Git, automação, depuração e ferramentas de linha de comando que aceleram o trabalho diário com infraestrutura e NetDevOps.",
    bestFor:
      "Quem vem de redes tradicionais por interface gráfica e quer ganhar fluência no terminal e no controle de versão antes de entrar em Python e CI/CD.",
    caveat:
      "Não aborda protocolos de roteamento nem comutação; use os módulos de shell, Git e depuração como complemento aos Quadros 0 e 12.",
    topicIds: [
      "rd-terminal-de-rede",
      "rd-laboratorio-de-redes",
      "rd-python-para-redes",
      "rd-ci-cd-e-validacao-de-rede",
    ],
  },
  {
    id: "rd-cert-comptia-network-plus",
    kind: "certificacao",
    title: "CompTIA Network+ (exame N10-009)",
    provider: "CompTIA",
    url: "https://www.comptia.org/certifications/network",
    lang: "en",
    cost: "pago",
    level: "base",
    focus:
      "Certificação neutra em fabricante que avalia conceitos de rede, implementações cabeadas e sem fio, operações, segurança de perímetro e metodologia de troubleshooting.",
    bestFor:
      "Quem busca uma primeira certificação ampla para vagas de NOC ou suporte de redes sem se amarrar à linha de comando de um único fornecedor.",
    caveat:
      "Avalia amplitude conceitual com pouca configuração profunda em CLI; confira na página oficial se o código N10-009 segue vigente e quais idiomas estão ativos na data da inscrição.",
    topicIds: [
      "rd-cabo-fibra-e-sinal",
      "rd-vlsm-e-plano-de-enderecos",
      "rd-rf-espectro-e-canais",
      "rd-diagnostico-sistematico",
      "rd-certificacoes-de-redes",
    ],
  },
  {
    id: "rd-cert-cisco-ccna",
    kind: "certificacao",
    title: "Cisco Certified Network Associate (CCNA 200-301 v1.1)",
    provider: "Cisco",
    url: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Exame amplamente reconhecido em vagas de redes cobrindo acesso L2, VLANs, STP, conectividade IPv4/IPv6, OSPF, serviços IP, fundamentos de segurança, Wi-Fi e automação.",
    bestFor:
      "Quem concluiu os Quadros 0 a 9 e quer uma credencial muito pedida em triagens de vagas para campus, NOC avançado e engenharia de redes júnior/pleno.",
    caveat:
      "Cobra sintaxe Cisco IOS e possui grande volume de detalhes; estude montando laboratórios reais e confira o blueprint oficial vigente da revisão 200-301 antes de agendar.",
    topicIds: [
      "rd-vlans-e-trunk-8021q",
      "rd-ospf-fundamentos-e-adjacencia",
      "rd-acls-e-firewall-stateful",
      "rd-seguranca-wifi-wpa3-e-8021x",
      "rd-certificacoes-de-redes",
    ],
  },
  {
    id: "rd-cert-juniper-jncia-junos",
    kind: "certificacao",
    title: "Juniper Networks Certified Associate — Junos (JNCIA-Junos, JN0-106)",
    provider: "Juniper Networks",
    url: "https://www.juniper.net/us/en/training/certification.html",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Certificação de entrada no ecossistema Junos cobrindo fundamentos de roteamento, separação entre plano de controle e encaminhamento, políticas de roteamento, filtros e commit/rollback.",
    bestFor:
      "Quem mira operadoras, ISPs e data centers que adotam roteadores Juniper e quer complementar a base neutra com o modelo de configuração transacional do Junos.",
    caveat:
      "O exame vigente na consulta de 12/2026 é o JN0-106 (o JN0-105 foi aposentado em 04/2026); verifique sempre a trilha oficial atualizada e a disponibilidade de material preparatório aberto antes de se inscrever.",
    topicIds: [
      "rd-decisao-de-encaminhamento",
      "rd-rotas-estaticas-e-distancia",
      "rd-redistribuicao-e-filtros-igp",
      "rd-janelas-de-mudanca-e-incidentes",
      "rd-certificacoes-de-redes",
    ],
  },
];
