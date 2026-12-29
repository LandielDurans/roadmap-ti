import type { ChecklistItem } from "@/domain/content";

export const CHECKLIST: ChecklistItem[] = [
  // --- Currículo (5) ---
  {
    id: "rd-cv-cargo-e-escopo",
    group: "curriculo",
    text: "Topo do currículo com o cargo-alvo exato (NOC, Redes Campus, ISP/BGP, Segurança de Redes ou NetDevOps) e os protocolos realmente operados.",
    why: "Recrutadores filtram por escopo de rede. Um título genérico mistura suporte de estação com engenharia de roteamento.",
  },
  {
    id: "rd-cv-metricas-de-lab",
    group: "curriculo",
    text: "Cada projeto resumido em duas linhas com topologia, protocolos e número medido por você, como tempo de convergência com BFD ou perda sob QoS.",
    why: "Evidência medida gera conversa técnica na entrevista; adjetivos vagos não diferenciam candidatos.",
  },
  {
    id: "rd-cv-lab-separado",
    group: "curriculo",
    text: "Laboratórios em Containerlab e FRR descritos em seção própria de projetos técnicos, nunca disfarçados como experiência em produção.",
    why: "Laboratório reproduzível é prova legítima para vagas de entrada e pleno; misturar com emprego derruba a credibilidade.",
  },
  {
    id: "rd-cv-pilha-dupla-e-auto",
    group: "curriculo",
    text: "Experiência explícita com IPv6, análise de pacotes no Wireshark e automação em Python ou Ansible, apenas no nível que você sustenta ao vivo.",
    why: "Redes corporativas e provedores cobram pilha dupla e automação básica já nas entrevistas de nível inicial.",
  },
  {
    id: "rd-cv-certificacoes-claras",
    group: "curriculo",
    text: "Certificações listadas com código da prova vigente (como CCNA 200-301, Network+ N10-009 ou JNCIA-Junos JN0-106) e status real: obtida com link ou data marcada.",
    why: "Códigos e verificações oficiais confirmam atualidade; escrever apenas que estuda para a prova sem prazo pouco ajuda.",
  },

  // --- LinkedIn (5) ---
  {
    id: "rd-in-titulo-protocolos",
    group: "linkedin",
    text: "Título objetivo combinando função e frente técnica, como “Engenharia de Redes | OSPF, BGP, IPv6, Linux Networking e Automação”.",
    why: "A busca de recrutadores cruza cargo e protocolo antes de abrir o perfil completo.",
  },
  {
    id: "rd-in-resumo-foco",
    group: "linkedin",
    text: "Resumo em até cinco linhas dizendo qual tipo de malha você projeta ou opera, qual laboratório comprova isso e sua disponibilidade.",
    why: "Deixa claro em segundos se o seu momento mira NOC, campus, provedor, data center ou automação.",
  },
  {
    id: "rd-in-diagrama-destaque",
    group: "linkedin",
    text: "Seção Em destaque com o repositório do laboratório Contratempo e a imagem limpa do diagrama lógico com VLANs, anel OSPF e borda BGP.",
    why: "Um bom diagrama de endereçamento e roteamento comunica maturidade técnica antes mesmo da leitura do texto.",
  },
  {
    id: "rd-in-relatos-de-pcap",
    group: "linkedin",
    text: "Três publicações curtas explicando uma pane reproduzida em laboratório (como MTU blackhole, loop de rota ou falha de DNSSEC) com filtro de captura e solução.",
    why: "Demonstra método de diagnóstico baseado em evidência, o critério central das entrevistas de redes.",
  },
  {
    id: "rd-in-comunidade-br",
    group: "linkedin",
    text: "Acompanhar discussões técnicas de GTER, IX.br, NIC.br e grupos de operadores de redes para absorver vocabulário e problemas reais do Brasil.",
    why: "Conhecer a prática local de CGNAT, IPv6, IX.br e RPKI aproxima suas respostas da operação real.",
  },

  // --- GitHub (5) ---
  {
    id: "rd-gh-topologias-reprodutiveis",
    group: "github",
    text: "Três repositórios fixados com arquivo `.clab.yml`, configurações FRR ou `nftables` e comando único para subir e validar a topologia.",
    why: "Avaliadores técnicos valorizam um laboratório que realmente sobe em outra máquina sem ajuste manual oculto.",
  },
  {
    id: "rd-gh-hld-lld-e-tabela-ip",
    group: "github",
    text: "README com diagrama, tabela de endereçamento IPv4/IPv6 usando apenas blocos de documentação (RFC 1918, RFC 5737 e RFC 3849) e testes de prova.",
    why: "Mostra higiene de documentação e respeito a padrões da internet desde o portfólio.",
  },
  {
    id: "rd-gh-pcaps-e-laudos",
    group: "github",
    text: "Pasta com capturas pequenas filtradas e laudos curtos mostrando o pacote antes e depois da correção de uma pane.",
    why: "Provar no fio que a mudança funcionou separa quem entende protocolos de quem apenas copia comandos.",
  },
  {
    id: "rd-gh-sem-segredos-ou-ips-reais",
    group: "github",
    text: "Histórico do Git auditado para garantir zero senhas, chaves privadas de WireGuard, tokens de API do NetBox ou IPs públicos reais de terceiros.",
    why: "Vazar credencial ou endereço real de cliente em repositório público é falha eliminatória em times de redes.",
  },
  {
    id: "rd-gh-automacao-validada",
    group: "github",
    text: "Scripts Python com `ipaddress`, templates Jinja2 e validação automática (como `pytest` ou Batfish) rodando no CI a cada alteração.",
    why: "Comprova disciplina de rede como código mesmo em um portfólio de entrada.",
  },

  // --- Candidatura (5) ---
  {
    id: "rd-ap-mapa-de-vagas",
    group: "candidatura",
    text: "Dez vagas reais lidas e classificadas por foco (campus, ISP, segurança, nuvem ou NetDevOps) com lista dos protocolos mais pedidos.",
    why: "Direciona o estudo final para o recorte exato das vagas da sua região sem dispersão.",
  },
  {
    id: "rd-ap-jornada-da-url",
    group: "candidatura",
    text: "Treinar em voz alta a explicação ponta a ponta de “o que acontece ao abrir um site”, cobrindo DNS, ARP/NDP, roteamento, TCP/QUIC, TLS e NAT.",
    why: "É a pergunta de abertura mais recorrente em entrevistas de redes e revela rapidamente a profundidade da base.",
  },
  {
    id: "rd-ap-quadro-branco",
    group: "candidatura",
    text: "Praticar cinco sessões de desenho no papel ou quadro branco: plano VLSM, VLANs com trunk, anel OSPF, borda BGP com dois provedores e firewall por zonas.",
    why: "Desenhar fluxos e tabelas de rota sem consultar anotações organiza o raciocínio sob pressão.",
  },
  {
    id: "rd-ap-troubleshooting-ao-vivo",
    group: "candidatura",
    text: "Simular defeitos em voz alta seguindo método por camadas, dizendo sempre qual hipótese cada comando (`ip`, `ss`, `dig`, `tcpdump`) confirma ou descarta.",
    why: "Na entrevista prática, testar hipóteses ordenadamente conta tanto quanto chegar à causa final.",
  },
  {
    id: "rd-ap-perguntas-operacionais",
    group: "candidatura",
    text: "Levar perguntas concretas sobre a operação do time: política de janela de mudança, existência de gerência fora de banda, maturidade de IPv6 e uso de fonte da verdade.",
    why: "Ajuda a avaliar a saúde do ambiente e demonstra vivência de boas práticas operacionais.",
  },
];
