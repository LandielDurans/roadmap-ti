import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_13: Topic[] = [
  defineTopic("rd-janelas-de-mudanca-e-incidentes", {
    summary:
      "Planejar janelas de manutenção seguras com MOP, pré-checagens, rollback testado e mecanismos de proteção como `commit confirmed`, além de conduzir incidentes de rede e post-mortems sem busca por culpados.",
    why: "Quedas severas em redes maduras costumam nascer de mudanças mal preparadas executadas sem critério de parada nem plano de volta, e não apenas de falhas de hardware. No cenário fictício do Contratempo, alterar políticas BGP ou firmware de switches na véspera de um recital transmitido ao vivo coloca o evento inteiro em risco. Dominar um MOP (Method of Procedure) rigoroso, respeitar congelamentos de mudança, saber estabilizar antes de depurar uma queda e extrair aprendizados reais no post-mortem separa quem apenas configura comandos de quem opera redes críticas.",
    subtopics: [
      {
        id: "rd-janelas-de-mudanca-e-incidentes--anatomia-do-mop",
        text: "Estrutura de um MOP (Method of Procedure) executável: objetivo claro, escopo e serviços impactados, janela horária aprovada, lista de pré-checagens quantitativas, passos numerados com comandos exatos, validação pós-mudança e critério explícito de abortar",
      },
      {
        id: "rd-janelas-de-mudanca-e-incidentes--pre-e-pos-checagens",
        text: "Pré-checagens e pós-checagens comparáveis: registrar contagem exata de rotas na FIB, sessões OSPF/BGP estabelecidas, tabelas ARP/MAC e latência de referência antes de tocar em qualquer equipamento para fazer diff objetivo ao final",
      },
      {
        id: "rd-janelas-de-mudanca-e-incidentes--rollback-testado-e-salvaguardas",
        text: "Rollback testado previamente em laboratório e salvaguardas de último recurso: usar `commit confirmed` (NETCONF/Junos/IOS-XR), agendamento de reinício de segurança (`reload in`, lembrando de cancelar com `reload cancel` assim que confirmar o acesso) antes de mexer em ACLs remotas e acesso fora de banda (OOB) verificado antes da janela",
      },
      {
        id: "rd-janelas-de-mudanca-e-incidentes--drenagem-e-graceful-shutdown",
        text: "Drenar tráfego antes da manutenção: usar comunidade BGP Graceful Shutdown (RFC 8326, `65535:0`), aumento planejado de métrica OSPF (`max-metric`) ou ajuste de prioridade VRRP para esvaziar o equipamento antes de desligá-lo",
      },
      {
        id: "rd-janelas-de-mudanca-e-incidentes--congelamento-de-mudancas",
        text: "Política de change freeze (congelamento de mudanças): suspender alterações não emergenciais antes e durante eventos críticos — como a semana de recitais ao vivo no auditório Farol — e exigir aprovação reforçada para exceções",
      },
      {
        id: "rd-janelas-de-mudanca-e-incidentes--conducao-de-incidente-estabilizar-primeiro",
        text: "Condução estruturada de incidentes de rede: separar papéis (coordenação, operação técnica e comunicação), priorizar restaurar o serviço (reverter mudança recente ou desviar para o enlace reserva) antes de mergulhar na causa raiz profunda",
      },
      {
        id: "rd-janelas-de-mudanca-e-incidentes--comunicacao-e-linha-do-tempo",
        text: "Comunicação objetiva durante a queda: atualizações periódicas curtas com o que está afetado, o que está sendo feito e horário da próxima atualização, mantendo uma linha do tempo única em UTC com cada ação tomada",
      },
      {
        id: "rd-janelas-de-mudanca-e-incidentes--post-mortem-sem-culpados",
        text: "Post-mortem sem caça às bruxas (blameless): reconstruir por que o sistema permitiu a falha (falta de validação no CI, ausência de alerta, MOP incompleto) e encerrar com ações preventivas concretas com dono e prazo",
      },
    ],
    tools: [
      "Template de MOP em Markdown versionado no Git junto com os diffs de configuração",
      "Acesso console fora de banda (OOB) e mecanismos `commit confirmed` / Graceful Shutdown (RFC 8326)",
      "Coleta automatizada de pré/pós-checagens (`diff -u pre.txt pos.txt`)",
      "Registro cronológico de incidente em UTC e modelo de post-mortem",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Book: Managing Incidents",
        url: "https://sre.google/sre-book/managing-incidents/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIC.br: Boas Práticas Operacionais (BCP)",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "MANRS: Mutually Agreed Norms for Routing Security",
        url: "https://www.manrs.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8326: Graceful BGP Session Shutdown",
        url: "https://www.rfc-editor.org/info/rfc8326",
        free: true,
        lang: "en",
        note: "Desvio planejado de tráfego BGP antes de manutenção sem perda abrupta.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para atuar como revisora cética do seu MOP procurando passos implícitos, pré-checagens ausentes e pontos sem volta. Nunca delegue à IA a decisão de aprovar a janela nem cole IPs ou nomes reais de clientes no rascunho.",
      prompt:
        "Revise meu rascunho de MOP para uma manutenção planejada na borda fictícia do Contratempo (`AS 64500`, troca de filtro de entrada e drenagem da sessão com `provedora`).\n\nRascunho atual do MOP:\n- Objetivo: [descreva]\n- Janela prevista e impacto esperado: [descreva]\n- Pré-checagens listadas: [cole]\n- Passos de execução: [cole]\n- Plano de rollback: [cole]\n\nAtue como revisor de mudanças (CAB) exigente e responda:\n1. Quais três passos podem cortar meu próprio acesso remoto e qual salvaguarda (OOB, `commit confirmed`, Graceful Shutdown) está faltando?\n2. Em que minuto exato da janela devo acionar o gatilho de abortar e voltar atrás (go/no-go)?\n3. Quais medições quantitativas preciso comparar entre pré-checagem e pós-checagem para declarar a janela concluída sem dúvida?",
    },
    challenge:
      "Escreva um MOP completo em Markdown para executar uma manutenção no anel Contratempo no Containerlab: drenar o roteador `olaria` (elevando custo OSPF e aplicando Graceful Shutdown se houver BGP), aplicar uma alteração de configuração planejada e restaurar o tráfego sem perda prolongada. Execute a janela inteira no laboratório salvando os arquivos `pre-check.txt` e `pos-check.txt`, depois simule uma falha no meio do passo 3 e execute o plano de rollback cronometrando o retorno ao estado inicial. Entregue o MOP completo, o diff das checagens e um post-mortem curto (uma página) da falha simulada com duas ações preventivas concretas.",
    mastery: [
      "Redige um MOP completo com pré-checagens quantitativas, passos exatos, critério de abortar e rollback testado.",
      "Executa drenagem controlada de tráfego com Graceful Shutdown ou métrica IGP antes de desligar um nó.",
      "Prioriza estabilização e comunicação clara durante incidentes, separando mitigação de investigação profunda.",
      "Conduz post-mortems focados em falhas sistêmicas e gera ações preventivas verificáveis.",
    ],
    selfCheck: [
      {
        question:
          "Você está na metade de uma janela de 60 minutos, faltam 20 minutos para o fim e uma adjacência BGP crítica ainda não subiu após a mudança. Qual é a decisão correta?",
        answer:
          "Acionar imediatamente o plano de rollback testado no MOP enquanto ainda há tempo dentro da janela para voltar ao estado estável e confirmar as pós-checagens. Tentar depurar ao vivo até estourar a janela coloca a rede em horário comercial sem saída limpa; a investigação do motivo fica para o laboratório no dia seguinte.",
      },
      {
        question:
          "Por que um post-mortem que conclui apenas 'erro humano — operador precisa prestar mais atenção' não evita a próxima queda?",
        answer:
          "Porque atenção humana falha sob cansaço ou pressão. Um post-mortem útil pergunta quais barreiras técnicas faltaram: por que a mudança entrou sem revisão por pares, por que não havia teste automático no Batfish/Containerlab ou por que o roteador não exigia `commit confirmed`. Corrigir o processo e as travas técnicas impede que qualquer outra pessoa repita o mesmo erro.",
      },
    ],
  }),

  defineTopic("rd-projeto-e-documentacao-de-rede", {
    summary:
      "Produzir documentação de engenharia útil — separando HLD e LLD, matriz de tráfego, BOM técnica sem preços e diagramas limpos por camada — e defender decisões de arquitetura pelos seus trade-offs.",
    why: "Uma rede excelente que só existe na cabeça de quem a montou é um risco operacional permanente: ninguém consegue diagnosticar rápido de madrugada, expandir com segurança ou justificar um investimento para a diretoria. Na evolução fictícia do Contratempo, apresentar um desenho HLD claro sobre domínios de falha, detalhar um LLD coerente com o NetBox e montar uma lista técnica de materiais compatíveis (BOM) permite que qualquer colega entenda, revise e opere a infraestrutura sem adivinhação.",
    subtopics: [
      {
        id: "rd-projeto-e-documentacao-de-rede--hld-vs-lld",
        text: "Separação entre HLD (High-Level Design: requisitos, arquitetura, domínios de falha, fronteiras de segurança e trade-offs para decisão) e LLD (Low-Level Design: IPs exatos, VLANs, interfaces, portas físicas, políticas e convenções de nomenclatura prontas para implantação)",
      },
      {
        id: "rd-projeto-e-documentacao-de-rede--requisitos-e-matriz-de-trafego",
        text: "Levantamento de requisitos antes de escolher protocolos: metas de disponibilidade, latência máxima, crescimento previsto e matriz de tráfego (origem, destino, protocolo/porta, perfil de banda e criticidade) guiando dimensionamento e firewall",
      },
      {
        id: "rd-projeto-e-documentacao-de-rede--bom-tecnica-sem-precos",
        text: "Lista de materiais técnica (BOM — Bill of Materials) focada em compatibilidade física e operacional, sem depender de preços voláteis: modelos de portas, transceptores ópticos (SFP+/QSFP28, comprimento de onda, alcance monomodo/multimodo), cordões LC/SC, orçamento PoE, fontes redundantes e sobressalentes frios (spares)",
      },
      {
        id: "rd-projeto-e-documentacao-de-rede--diagramas-separados-por-camada",
        text: "Desenhar diagramas legíveis separando visões: diagrama físico L1 (racks, interfaces exatas e meios ópticos/cobre), diagrama lógico L2 (VLANs, trunks, STP/LACP) e diagrama L3 (prefixos, áreas OSPF, VRFs, ASNs e políticas BGP) em vez de empilhar tudo numa teia ilegível",
      },
      {
        id: "rd-projeto-e-documentacao-de-rede--nomenclatura-e-padronizacao",
        text: "Convenção consistente de nomes e descrições (`<site>-<papel><nn>`, como `mtz-leaf01`, e descrições padronizadas de interface indicando destino e circuito) facilitando busca em logs, alertas e automação",
      },
      {
        id: "rd-projeto-e-documentacao-de-rede--documentacao-viva-e-diataxis",
        text: "Evitar documentação morta combinando o modelo Diátaxis (separar guias práticos de operação/runbooks de referências técnicas e explicações de arquitetura) com geração automática de tabelas a partir do NetBox",
      },
      {
        id: "rd-projeto-e-documentacao-de-rede--defesa-de-trade-offs",
        text: "Defender arquitetura com registros de decisão (ADR): explicitar alternativas descartadas e trade-offs reais — como complexidade do EVPN versus simplicidade de VLANs pequenas, ou redundância ativa-ativa versus custo de operação",
      },
      {
        id: "rd-projeto-e-documentacao-de-rede--revisao-de-ponto-unico-de-falha",
        text: "Auditoria sistemática de pontos únicos de falha (SPOF) no projeto: testar no papel o que acontece se cair um cabo óptico, uma fonte elétrica, um switch, um provedor ou o servidor DNS antes de comprar o primeiro equipamento",
      },
    ],
    tools: [
      "NetBox como fonte viva para tabelas de IPs, racks e conexões do LLD",
      "Diagramas versionáveis em texto (Mermaid ou Draw.io XML no Git)",
      "Estrutura Diátaxis para separar runbooks de emergência, referência e explicações",
      "Checklist de revisão de arquitetura (SPOF, crescimento, compatibilidade óptica)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Diátaxis: framework aberto de documentação técnica",
        url: "https://diataxis.fr/",
        free: true,
        lang: "en",
        note: "Ajuda a separar runbooks operacionais de documentos de arquitetura e referência.",
      },
      {
        kind: "documentacao",
        title: "NetBox: documentação oficial",
        url: "https://netboxlabs.com/docs/netbox/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIC.br: Boas Práticas Operacionais (BCP)",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Network Design and Scaling",
        url: "https://book.systemsapproach.org/scaling/global.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para auditar seu HLD/LLD procurando pontos únicos de falha escondidos, incompatibilidades de transceptores na BOM (como ligar transceptor monomodo 10GBASE-LR em fibra multimodo sem atenção) e lacunas na matriz de tráfego. Mantenha todos os nomes e prefixos fictícios.",
      prompt:
        "Redigi o HLD e um esboço de BOM técnica (sem valores financeiros) para expandir a unidade fictícia `farol` do Contratempo.\n\nResumo do projeto:\n- Usuários e dispositivos previstos: [ex.: 200 visitantes Wi-Fi, 20 estações fixas, 1 estúdio de transmissão]\n- Enlaces externos: [ex.: 1 fibra para Matriz + 1 fibra para Olaria + 1 link `provedorb`]\n- Itens técnicos na BOM: [liste switches, quantidade de portas PoE, transceptores SFP+/fibra e fontes]\n- Matriz de tráfego principal: [liste fluxos críticos]\n\nFaça uma revisão crítica de arquitetura:\n1. Identifique todos os pontos únicos de falha (L1, energia, roteamento e serviços como DNS/DHCP) que ainda ficaram abertos.\n2. Confira se existe incompatibilidade física na BOM (tipo de fibra, conector, potência PoE total ou falta de sobressalentes críticos).\n3. Aponte quais decisões deste texto pertencem ao HLD e quais detalhes deveriam ser movidos para o LLD para não poluir a leitura.",
    },
    challenge:
      "Produza o pacote completo de documentação técnica da expansão do Contratempo (anel das três unidades + pequena sala técnica spine-leaf na Matriz): (1) um HLD de duas páginas com requisitos, três decisões justificadas por trade-offs e análise de pontos únicos de falha; (2) um LLD contendo matriz de tráfego das quatro VLANs, convenção de nomes e tabela de endereçamento IPv4/IPv6; (3) três diagramas separados (L1 físico, L2 VLANs/trunks e L3 roteamento/BGP) em formato versionável no Git; e (4) uma BOM estritamente técnica (sem preços) listando transceptores, cabos e sobressalentes. Entregue todos os arquivos organizados num diretório de documentação.",
    mastery: [
      "Separa com clareza escopo de HLD (decisões e arquitetura) de LLD (parâmetros exatos de implantação).",
      "Elabora matriz de tráfego e BOM técnica verificando compatibilidade de fibra, transceptores, PoE e sobressalentes.",
      "Cria diagramas físicos e lógicos separados por camada sem misturar cablagem com tabelas de roteamento.",
      "Identifica pontos únicos de falha no papel e defende escolhas de arquitetura pelos seus trade-offs reais.",
    ],
    selfCheck: [
      {
        question:
          "Por que colocar detalhes de portas físicas, endereços IP exatos e `route-maps` dentro do HLD prejudica a revisão do projeto?",
        answer:
          "O HLD serve para validar a arquitetura geral, os domínios de falha, a segurança e os trade-offs antes de gastar semanas detalhando configurações. Misturar centenas de IPs e portas no HLD cansa os revisores e faz passar despercebidos erros estruturais — como um ponto único de falha — que seriam fáceis de corrigir antes de partir para o LLD.",
      },
      {
        question:
          "O que torna uma BOM técnica incompleta mesmo quando todos os switches e roteadores principais estão listados corretamente?",
        answer:
          "Esquecer os itens de interconexão e resiliência: transceptores ópticos compatíveis com o modelo de cada switch e o tipo de fibra instalada (monomodo OS2 versus multimodo OM3/OM4), cordões com conectores corretos (LC/SC), cabos DAC (Direct Attach Copper) ou AOC (Active Optical Cable), fontes redundantes, trilhos de rack e peças sobressalentes frias (spares) para substituição rápida em falha.",
      },
    ],
  }),

  defineTopic("rd-certificacoes-de-redes", {
    summary:
      "Comparar de forma honesta as principais trilhas de certificação — CompTIA Network+ N10-009, Cisco CCNA 200-301 v1.1, Juniper JNCIA-Junos e CCNP — construindo um plano baseado em laboratório e sem decoreba.",
    why: "Certificações em redes ajudam a estruturar um currículo de estudo e provar base comum em triagens técnicas, mas viram armadilha quando tratadas como atalho mágico ou corrida de decoreba. Escolher a prova errada para o seu momento — ou memorizar bancos de questões sem saber depurar um OSPF travado no terminal — desmorona na primeira pergunta prática de entrevista. Entender o foco real de cada exame (conferido em 12/2026) e alinhar o preparo ao blueprint oficial com prática diária evita desperdício de tempo e constrói conhecimento duradouro.",
    subtopics: [
      {
        id: "rd-certificacoes-de-redes--comptia-network-plus-n10-009",
        text: "CompTIA Network+ (`N10-009`, consulta 12/2026): certificação neutra de fabricante organizada em cinco domínios (conceitos de rede, implementação, operações, segurança e troubleshooting, sendo diagnóstico o de maior peso), forte em terminologia, cabeamento, serviços e método sem exigir CLI específica",
      },
      {
        id: "rd-certificacoes-de-redes--cisco-ccna-200-301-v11",
        text: "Cisco CCNA (`200-301 v1.1`, consulta 12/2026): seis domínios cobrindo fundamentos, acesso L2/Wi-Fi, conectividade IP (OSPF, rotas estáticas e FHRP — First Hop Redundancy Protocols, como VRRP e HSRP — com maior peso), serviços IP, segurança e automação/programabilidade; exige leitura fluente de saídas CLI, tabelas de rotas e cálculos rápidos de sub-redes",
      },
      {
        id: "rd-certificacoes-de-redes--juniper-jncia-junos",
        text: "Juniper JNCIA-Junos (código vigente `JN0-106`, consulta 12/2026, que substituiu o aposentado `JN0-105` em abril de 2026 — confira sempre a versão ativa no portal oficial antes de agendar): excelente segunda trilha para dominar separação clara entre plano de controle e encaminhamento, hierarquia de configuração, `commit confirmed` e políticas de roteamento em Junos OS",
      },
      {
        id: "rd-certificacoes-de-redes--ccnp-e-especializacao",
        text: "Nível profissional como CCNP Enterprise (consulta 12/2026: exame núcleo `ENCOR` combinado a uma especialidade como roteamento avançado ou automação) e trilhas equivalentes de outros fabricantes: faz sentido depois de consolidar prática real em BGP, redes corporativas ou operação em produção, não como primeiro passo",
      },
      {
        id: "rd-certificacoes-de-redes--por-que-fugir-de-dumps",
        text: "Por que rejeitar bancos de questões vazadas (braindumps): além de violar o contrato de ética do exame (com risco de revogação da credencial), decorar gabaritos cria falsa confiança que desaba em entrevistas de quadro branco e em incidentes reais de produção",
      },
      {
        id: "rd-certificacoes-de-redes--metodo-blueprint-e-laboratorio",
        text: "Método de preparo ancorado no blueprint oficial: baixar o PDF vigente dos objetivos do exame, mapear cada verbo (`configure`, `verify`, `troubleshoot`, `describe`) para laboratórios práticos no Containerlab/FRR ou simuladores, capturas Wireshark e revisão espaçada (Anki) de sub-redes e protocolos",
      },
      {
        id: "rd-certificacoes-de-redes--quando-certificar-vs-projetos",
        text: "Critério honesto de priorização: nenhuma certificação substitui portfólio reproduzível ou garante contratação automática; use o exame como meta estruturada quando já domina os fundamentos práticos e confira sempre versão vigente, idioma e políticas de renovação na página oficial antes de se inscrever",
      },
    ],
    tools: [
      "PDFs oficiais de objetivos de exame da Cisco Learning Network e da CompTIA (conferir versão vigente)",
      "Containerlab + FRRouting e Cisco Networking Academy (cursos abertos e simulador) para prática guiada",
      "Wireshark para provar cada conceito teórico do blueprint em pacotes reais",
      "Anki para repetição espaçada de sub-redes CIDR, portas, estados OSPF/BGP e métricas sem decoreba cega",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Cisco Learning Network: CCNA Exam Topics (200-301)",
        url: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
        free: true,
        lang: "en",
        note: "Lista oficial de domínios e revisão vigente (consulta 12/2026).",
      },
      {
        kind: "documentacao",
        title: "CompTIA: Network+ Certification Overview (N10-009)",
        url: "https://www.comptia.org/certifications/network",
        free: true,
        lang: "en",
        note: "Página oficial dos objetivos e requisitos do exame (consulta 12/2026).",
      },
      {
        kind: "curso",
        title: "Cisco Networking Academy: catálogo de cursos abertos",
        url: "https://www.netacad.com/courses",
        free: true,
        lang: "en",
        note: "Cursos introdutórios gratuitos de redes da própria Cisco.",
      },
      {
        kind: "ferramenta",
        title: "Anki: ferramenta aberta de repetição espaçada",
        url: "https://apps.ankiweb.net/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar exercícios inéditos de sub-redes, leitura de tabelas de rotas e cenários de diagnóstico alinhados aos verbos do blueprint oficial, explicando o raciocínio de cada alternativa errada. Nunca peça questões reais de prova nem aceite versões ou códigos de exame sem conferir no site oficial.",
      prompt:
        "Quero montar um plano de estudo baseado em laboratório (sem decoreba) alinhado ao blueprint oficial de [CCNA 200-301 v1.1 / Network+ N10-009 / JNCIA-Junos], estudando [horas] horas por semana.\n\nTópicos onde ainda tropeço:\n- [ex.: leitura rápida de tabela de rotas com Longest Prefix Match]\n- [ex.: estados de adjacência OSPF e travamento por MTU]\n- [ex.: IPv6 SLAAC versus DHCPv6]\n\nOrganize a resposta em três blocos:\n1. Mapeie cada ponto fraco acima para um laboratório prático executável no Containerlab/Wireshark com um critério objetivo de verificação.\n2. Crie três questões inéditas de cenário técnico (com topologia curta e saída simulada de terminal) que testem entendimento real em vez de memorização de sigla, deixando o gabarito comentado ao final.\n3. Proponha 10 cartões curtos de revisão espaçada (pergunta objetiva + resposta de duas linhas) sem copiar texto de nenhum exame oficial.",
    },
    challenge:
      "Baixe o blueprint oficial vigente da certificação mais alinhada ao seu objetivo atual (por exemplo, CCNA `200-301 v1.1` ou CompTIA Network+ `N10-009`, conferindo eventuais atualizações no site oficial) e construa uma matriz de cobertura pessoal em Markdown cruzando cada domínio do exame com os tópicos do seu estudo e um laboratório prático correspondente no cenário Contratempo. Execute um simulado prático autoral de 45 minutos (cálculo de 10 sub-redes CIDR/VLSM sem calculadora + leitura de duas tabelas de rotas + diagnóstico de um defeito injetado no Containerlab) e registre onde perdeu mais tempo. Entregue a matriz de lacunas e o plano revisado das próximas quatro semanas.",
    mastery: [
      "Diferencia o foco técnico de CompTIA Network+ N10-009, Cisco CCNA 200-301 v1.1, JNCIA-Junos e CCNP.",
      "Traduz cada verbo do blueprint oficial (`configure`, `verify`, `troubleshoot`) em prática verificável de laboratório.",
      "Explica por que dumps sabotam a formação técnica e aplica revisão espaçada para consolidar fundamentos.",
      "Verifica sempre a versão vigente e os requisitos do exame diretamente na página oficial antes de agendar.",
    ],
    selfCheck: [
      {
        question:
          "Como escolher entre começar pela CompTIA Network+ N10-009 ou mirar direto na Cisco CCNA 200-301 v1.1?",
        answer:
          "A Network+ N10-009 (consulta 12/2026) é neutra de fabricante e cobre bem fundamentos, operação, segurança e método de diagnóstico sem cobrar sintaxe de CLI, sendo útil para quem busca base ampla de infraestrutura ou suporte. A CCNA 200-301 v1.1 vai mais fundo em comutação, roteamento OSPF, leitura de saídas de equipamento e automação; se o seu foco é atuar diretamente em operação e engenharia de redes e você já pratica em laboratório, começar pelo escopo do CCNA evita duplicar esforço.",
      },
      {
        question:
          "Por que decorar a resposta certa de questões de simulado sem montar a topologia no laboratório falha mesmo se você passar na prova?",
        answer:
          "Porque entrevistas técnicas e o trabalho real em redes raramente apresentam quatro alternativas prontas: exigem ler uma tabela FIB desconhecida, interpretar uma captura Wireshark ao vivo ou explicar por que uma adjacência parou em `EXSTART`. Quem decorou respostas não consegue raciocinar quando um único parâmetro muda de lugar.",
      },
    ],
  }),

  defineTopic("rd-portfolio-e-entrevista-de-redes", {
    summary:
      "Transformar laboratórios reproduzíveis em portfólio técnico auditável no Git e treinar com método os formatos clássicos de entrevista de redes: jornada do pacote, quadro branco e diagnóstico ao vivo.",
    why: "Dizer no currículo que você conhece BGP, EVPN e automação não prova o que você consegue fazer quando um enlace cai. Por outro lado, ninguém precisa comprar um rack caro em casa para demonstrar senioridade prática: um repositório bem documentado com topologia Containerlab que qualquer pessoa sobe com um comando, plano IPv4/IPv6 limpo, capturas Wireshark comentadas e testes automatizados fala muito mais alto. Somar isso à clareza em entrevistas de quadro branco e participação na comunidade técnica brasileira acelera sua evolução profissional.",
    subtopics: [
      {
        id: "rd-portfolio-e-entrevista-de-redes--repositorio-containerlab-reproduzivel",
        text: "Portfólio de redes reproduzível no Git: arquivo `.clab.yml`, configurações FRR/Linux, diagrama limpo e `README.md` com instruções de como subir o cenário Contratempo, reproduzir a falha e verificar a correção sem segredos nem dados reais",
      },
      {
        id: "rd-portfolio-e-entrevista-de-redes--artefatos-que-provam-dominio",
        text: "Quatro artefatos que diferenciam um portfólio de redes: plano de endereçamento IPv4/IPv6 validado em Python, autópsia comentada de capturas PCAP (com filtros exatos), pipeline de validação pré-mudança e um MOP com rollback documentado",
      },
      {
        id: "rd-portfolio-e-entrevista-de-redes--pergunta-classica-jornada-url",
        text: "Dominar a pergunta clássica de entrevista ('o que acontece do pedido no navegador até o primeiro byte da resposta'): encadear sem pular camadas DHCP/SLAAC, cache e resolução DNS, ARP/NDP, Longest Prefix Match, NAT, handshake TCP/QUIC, TLS 1.3 e HTTP ajustando a profundidade conforme a banca",
      },
      {
        id: "rd-portfolio-e-entrevista-de-redes--desenho-no-quadro-branco",
        text: "Entrevista de desenho no quadro branco: fazer perguntas de requisitos antes de rabiscar caixas (escala, latência, orçamento de falha, IPv6, segurança), desenhar domínios de falha explicitamente e declarar trade-offs sem fingir que existe solução perfeita",
      },
      {
        id: "rd-portfolio-e-entrevista-de-redes--troubleshooting-ao-vivo",
        text: "Diagnóstico ao vivo pensando em voz alta: confirmar o escopo do sintoma, declarar a hipótese antes de pedir um comando ao entrevistador, interpretar a saída completa (incluindo contadores e flags) e admitir claramente quando precisa conferir uma sintaxe",
      },
      {
        id: "rd-portfolio-e-entrevista-de-redes--comportamental-incidentes-e-mudancas",
        text: "Narrar experiências reais ou de laboratório usando contexto, decisão técnica, evidência e lição aprendida: como você lidou com uma quebra, o que mudou no processo depois e como negociou janelas de manutenção",
      },
      {
        id: "rd-portfolio-e-entrevista-de-redes--comunidade-brasileira-gter-nicbr",
        text: "Inserção na comunidade técnica de redes no Brasil: acompanhar listas abertas como GTER (Grupo de Trabalho de Engenharia e Operação de Redes) e GTS (Grupo de Trabalho de Segurança de Redes), eventos e cursos abertos do NIC.br e fóruns do IX.br para aprender com problemas reais de operação",
      },
      {
        id: "rd-portfolio-e-entrevista-de-redes--revisao-etica-e-privacidade-no-portfolio",
        text: "Higiene obrigatória antes de tornar o portfólio público: usar apenas blocos RFC 1918, RFC 5737, RFC 3849 e ASNs de documentação (RFC 5398, faixa 16 bits 64496–64511) ou privados (RFC 6996, faixa 16 bits 64512–65534), sanitizar capturas PCAP removendo credenciais ou endereços reais e nunca publicar topologias confidenciais de empregadores",
      },
    ],
    tools: [
      "Git e repositório público limpo contendo topologias Containerlab e scripts Python/Ansible",
      "Wireshark/`tshark` para gerar capturas curtas sanitizadas e comentadas no README",
      "Quadro branco (físico ou digital) para treinar desenhos de arquitetura cronometrados",
      "Portal de cursos e eventos abertos do NIC.br (`cursoseventos.nic.br`) e documentação BCP",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Containerlab: Quickstart",
        url: "https://containerlab.dev/quickstart/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "NIC.br: Cursos e Eventos abertos sobre redes e internet",
        url: "https://cursoseventos.nic.br/",
        free: true,
        lang: "pt-BR",
        note: "Cursos presenciais/online, webinars e trilhas oficiais do NIC.br no Brasil.",
      },
      {
        kind: "livro-livre",
        title: "Pro Git (em português)",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "NIC.br: Boas Práticas Operacionais (BCP)",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA como entrevistadora técnica exigente conduzindo simulações de diagnóstico ao vivo (onde ela só devolve a saída do comando específico que você pedir) e revisando o `README.md` do seu portfólio. Nunca cole informações confidenciais de redes reais da sua empresa.",
      prompt:
        "Conduza comigo uma entrevista técnica simulada de Engenharia de Redes focada em troubleshooting ao vivo.\n\nRegras da simulação:\n- Crie um incidente realista numa rede parecida com o Contratempo (sem me contar a causa raiz no início), apresentando apenas a reclamação inicial de um usuário.\n- A cada turno, espere eu formular uma hipótese e pedir UM único comando de diagnóstico (ex.: `ip route get`, `show bgp summary`, `tcpdump`).\n- Responda apenas com a saída plausível daquele comando — não dê dicas gratuitas nem corrija minha rota antes do fim.\n- Quando eu declarar a causa raiz e a correção, avalie minha condução em quatro notas curtas: clareza de escopo, eficiência da bissecção, leitura dos protocolos e cuidado com evidência/rollback.\n\nPerfil alvo da vaga simulada: [NOC / Campus / ISP / Data Center / NetDevOps]. Comece agora com a reclamação vaga.",
    },
    challenge:
      "Monte e revise o repositório-vitrine da rede Contratempo pronto para mostrar numa entrevista: inclua uma topologia Containerlab que suba com um comando, o diagrama L2/L3, o plano IPv4/IPv6 validado, uma pasta de testes automatizados que comprove roteamento e segurança, e um `README.md` explicando o problema resolvido, os trade-offs e como reproduzir e depurar um defeito intencional. Depois faça uma gravação de áudio ou anotação cronometrada de 8 minutos respondendo em voz alta à jornada completa de um pacote (do clique até o primeiro byte) e revise onde houve gagueira ou salto de camada. Entregue o link ou estrutura do repositório sanitizado e a autoavaliação da explicação.",
    mastery: [
      "Publica um laboratório Containerlab reproduzível, sanitizado com endereços de documentação e sem segredos.",
      "Explica ponta a ponta o trajeto de uma requisição atravessando DNS, L2, L3, NAT, TCP/QUIC e TLS sem lacunas.",
      "Conduz desenhos de quadro branco levantando requisitos, pontos únicos de falha e trade-offs antes de detalhar.",
      "Executa diagnóstico ao vivo verbalizando hipóteses testáveis e interpretando saídas sem chutar.",
    ],
    selfCheck: [
      {
        question:
          "Numa entrevista de quadro branco, o entrevistador pede apenas: 'desenhe a rede para uma nova filial com 150 pessoas'. Qual erro custa caro logo nos primeiros dois minutos?",
        answer:
          "Sair desenhando switches e protocolos imediatamente sem fazer perguntas de requisitos. Antes de desenhar a primeira caixa, é preciso perguntar sobre criticidade e tolerância a queda, perfil de tráfego (voz, vídeo ao vivo, nuvem, acesso à matriz), necessidade de Wi-Fi denso, separação de visitantes/IoT, requisitos de IPv6 e se há espaço para redundância física de enlaces e energia.",
      },
      {
        question:
          "O que torna um repositório de laboratório Containerlab muito mais convincente para quem avalia seu portfólio do que apenas prints de tela de um simulador?",
        answer:
          "Reprodutibilidade e evidência verificável. Com um arquivo `.clab.yml`, configurações versionadas, capturas comentadas e um script de validação que testa conectividade e bloqueios automaticamente, qualquer pessoa avaliadora consegue ler seu raciocínio no código, auditar seus filtros e subir a topologia na própria máquina em poucos minutos.",
      },
    ],
  }),
];
