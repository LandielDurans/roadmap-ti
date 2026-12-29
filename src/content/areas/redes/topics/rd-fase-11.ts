import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_11: Topic[] = [
  defineTopic("rd-qos-classificacao-e-filas", {
    summary:
      "Classificar tráfego com DSCP, priorizar fluxos sensíveis a latência e jitter com filas dedicadas e combater bufferbloat usando shaping, policing e algoritmos modernos de gestão de fila como FQ-CoDel.",
    why: "Qualidade de serviço não fabrica banda nova onde o enlace já está cheio; ela decide quem passa primeiro e quem espera ou descarta quando existe fila. No caso fictício do Contratempo, durante a transmissão ao vivo de um recital saindo do estúdio `piano` no Farol até a Matriz, um único backup pesado pode encher o buffer do roteador, empurrar a latência de milissegundos para segundos e picotar o áudio em tempo real. Com DiffServ, fronteira de confiança bem definida e filas corretas, o áudio segue liso enquanto transferências em massa ocupam toda a banda restante sem morrer de inanição.",
    subtopics: [
      {
        id: "rd-qos-classificacao-e-filas--quando-qos-atua",
        text: "Regra fundamental de QoS: políticas de enfileiramento só entram em ação quando há congestionamento na interface de saída; em enlaces ociosos, marcações DSCP não reduzem a latência física de propagação",
      },
      {
        id: "rd-qos-classificacao-e-filas--diffserv-dscp-rfc2474-4594",
        text: "Arquitetura DiffServ (RFC 2474 e RFC 4594): os 6 bits de DSCP no cabeçalho IPv4/IPv6 e classes práticas — `EF` (Expedited Forwarding, valor 46) para voz e áudio ao vivo, `AF41` para vídeo interativo, `CS6` para controle de roteamento (OSPF/BGP/BFD) e `BE` (Best Effort, 0) para tráfego comum",
      },
      {
        id: "rd-qos-classificacao-e-filas--fronteira-de-confianca",
        text: "Fronteira de confiança (trust boundary): por que nunca confiar cegamente no DSCP marcado por estações de visitantes na VLAN 20, remarcando tráfego não confiável para `BE` na porta de acesso e aceitando marcação apenas de dispositivos gerenciados como a mesa de áudio na VLAN 40 `midia`",
      },
      {
        id: "rd-qos-classificacao-e-filas--filas-llq-cbwfq-htb",
        text: "Escalonamento de filas: Priority Queueing estrito (risco de inanição das demais classes), LLQ (Low Latency Queueing com teto de banda para proteger voz sem sufocar o resto) e compartilhamento ponderado (WFQ, CBWFQ e HTB no Linux)",
      },
      {
        id: "rd-qos-classificacao-e-filas--policing-vs-shaping",
        text: "Policing versus shaping: policing mede o fluxo com balde de fichas (token bucket) e descarta ou remarca imediatamente o excedente (típico na entrada de operadoras), enquanto shaping segura rajadas em fila de saída para suavizar a taxa sem estourar o policer do vizinho",
      },
      {
        id: "rd-qos-classificacao-e-filas--bufferbloat-e-aqm-fq-codel",
        text: "Bufferbloat e Gestão Ativa de Fila (AQM): por que buffers gigantes em roteadores transformam perda saudável em segundos de atraso enfileirado, e como RED/WRED, CoDel e FQ-CoDel (com apoio de ECN) mantêm filas curtas descartando cedo e isolando fluxos interativos",
      },
      {
        id: "rd-qos-classificacao-e-filas--tc-qdisc-no-linux",
        text: "Aplicação prática no Linux com `tc qdisc` e `tc class`: combinar `htb` (para impor teto de saída abaixo da taxa contratada), filtros por marca DSCP e folhas `fq_codel` para proteger fluxos sensíveis (comandos específicos do Linux, não rodam no PowerShell)",
      },
      {
        id: "rd-qos-classificacao-e-filas--desenho-ponta-a-ponta-e-limites",
        text: "Limites do QoS na internet pública: marcações DSCP frequentemente são zeradas ao cruzar provedores externos sem contrato de classe de serviço, mantendo o benefício concentrado nas suas próprias bordas, túneis VPN e enlaces privados entre unidades",
      },
    ],
    tools: [
      "`tc` (`qdisc`, `class`, `filter`) do pacote `iproute2` no Linux",
      "`tc netem` para criar gargalo artificial e latência controlada em laboratório",
      "`iperf3` gerando carga TCP concorrente enquanto pacotes UDP marcados com `--dscp ef` medem jitter",
      "Wireshark para confirmar o campo `ip.dsfield.dscp` antes e depois da remarcação na borda",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 2474: Definition of the Differentiated Services Field (DS Field)",
        url: "https://www.rfc-editor.org/info/rfc2474",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 4594: Configuration Guidelines for DiffServ Service Classes",
        url: "https://www.rfc-editor.org/info/rfc4594",
        free: true,
        lang: "en",
        note: "Guia de referência de classes DSCP (`EF`, `AF`, `CS6`) por perfil de aplicação.",
      },
      {
        kind: "documentacao",
        title: "Manual Linux: tc(8) — Traffic Control",
        url: "https://man7.org/linux/man-pages/man8/tc.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Quality of Service",
        url: "https://book.systemsapproach.org/congestion/qos.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para conferir o orçamento de banda das suas classes (garantindo que a fila prioritária não ultrapasse a fração segura do enlace) e traduzir requisitos de áudio/vídeo em filtros `tc`. Valide sempre o efeito real medindo latência sob saturação, nunca apenas conferindo a sintaxe.",
      prompt:
        "Quero desenhar uma política de QoS com `tc` no roteador Linux da borda do Farol (enlace simulado de [taxa em Mbps] Mbps até a Matriz) para o dia de recital do Contratempo.\n\nClasses de tráfego previstas:\n- Áudio ao vivo da VLAN 40 `midia`: taxa constante [ex.: 4 Mbps], DSCP `EF`\n- Controle de roteamento (OSPF/BGP/BFD): DSCP `CS6`\n- Navegação e backup das salas: DSCP `BE` (satura o resto do enlace)\n- Visitantes da VLAN 20: sem confiança no DSCP de origem\n\nAvalie e entregue:\n1. Onde deve ficar a fronteira de confiança e qual regra limpa marcações indevidas vindas da VLAN 20.\n2. Por que o teto do shaper `htb` na saída deve ficar um pouco abaixo da taxa nominal da operadora.\n3. A hierarquia de classes (`rate` e `ceil`) garantindo que `EF` tenha baixa latência sem causar inanição nos backups quando `midia` disparar um pico inesperado.\n4. Um roteiro de teste com `iperf3` TCP + UDP `--dscp` para provar que o jitter do áudio cai após ativar `htb` + `fq_codel`.",
    },
    challenge:
      "No laboratório Containerlab do Contratempo, estrangule o enlace entre `farol` e `matriz` para 20 Mbps simulados usando `tc`. Primeiro, sem QoS, sature o link com quatro fluxos TCP de `iperf3` enquanto envia um fluxo UDP constante de 2 Mbps simulando o áudio do `piano` (`--dscp ef`) e anote latência, jitter e perda. Depois configure no roteador de saída um shaper `htb` com classe prioritária limitada para `DSCP EF` e `fq_codel` na classe padrão, repetindo exatamente o mesmo teste. Entregue o script `tc`, a captura mostrando o campo DSCP preservado e a tabela antes/depois de RTT, jitter e perda.",
    mastery: [
      "Explica por que QoS atua apenas sob congestionamento e como definir a fronteira de confiança de DSCP.",
      "Diferencia policing, shaping e filas LLQ/CBWFQ escolhendo o mecanismo certo na entrada e na saída.",
      "Demonstra bufferbloat em laboratório e mede a redução de atraso enfileirado ao ativar `fq_codel`.",
      "Audita marcações DSCP no fio com Wireshark e contadores de fila com `tc -s qdisc show`.",
    ],
    selfCheck: [
      {
        question:
          "Por que colocar uma fila de prioridade estrita sem limite de taxa (unbounded priority queue) para áudio ou vídeo pode derrubar o roteamento da rede?",
        answer:
          "Porque uma fila estrita sem teto consome toda a capacidade disponível antes de atender qualquer outra classe. Se um equipamento defeituoso ou um usuário mal-intencionado inundar a rede com pacotes marcados como prioritários, as filas de controle (`CS6` com hellos OSPF, BFD e BGP) e de dados comuns sofrem inanição completa, derrubando adjacências de roteamento.",
      },
      {
        question:
          "Por que aplicar shaping na sua interface de saída ligeiramente abaixo da banda contratada ajuda quando a operadora usa policing rígido?",
        answer:
          "Porque o policer da operadora descarta de imediato qualquer rajada acima da taxa contratada, derrubando pacotes importantes e provocando serrote agressivo no TCP. Fazendo shaping na sua borda com teto levemente menor, você traz o ponto de fila para dentro do seu roteador — onde controla prioridades DSCP e usa `fq_codel` — evitando acionar o descarte cego do provedor.",
      },
    ],
  }),

  defineTopic("rd-medicao-de-desempenho-e-sla", {
    summary:
      "Medir capacidade real, vazão útil, latência, jitter e perda com rigor usando iperf3, mtr e TWAMP, separando limitações do equipamento de teste de violações objetivas de SLA da operadora.",
    why: "Abrir um chamado na operadora dizendo apenas que o link parece lento gera respostas genéricas baseadas em médias diárias que escondem picos de perda justamente no horário de pico. No cenário fictício do Contratempo, quando a transmissão do auditório Farol trava e o provedor afirma que o circuito está livre de erros, você precisa diferenciar taxa bruta do enlace de goodput TCP, evitar armadilhas do `ping` e produzir um laudo reproduzível com percentis, janela de coleta e evidência limpa.",
    subtopics: [
      {
        id: "rd-medicao-de-desempenho-e-sla--capacidade-throughput-goodput",
        text: "Três métricas que nunca devem ser misturadas: capacidade nominal da interface (line rate em L1/L2), throughput (taxa entregue incluindo cabeçalhos L3/L4 e retransmissões) e goodput (dados úteis efetivamente entregues à aplicação)",
      },
      {
        id: "rd-medicao-de-desempenho-e-sla--iperf3-tcp-e-retransmissoes",
        text: "Testes TCP com `iperf3`: uso de fluxos paralelos (`-P`) para superar limites de janela única em enlaces de alto BDP, modo reverso (`-R`) para distinguir download de upload, duração suficiente para passar do slow start e leitura atenta da coluna `Retr` (retransmissões)",
      },
      {
        id: "rd-medicao-de-desempenho-e-sla--iperf3-udp-jitter-e-perda",
        text: "Testes UDP com `iperf3 -u -b <taxa>`: medir perda percentual, pacotes fora de ordem e jitter (variação do atraso entre chegadas consecutivas) em diferentes patamares de carga, além de evitar CPU saturada no próprio gerador usando máquinas adequadas e nunca rodando `iperf3` na CPU de um roteador de produção",
      },
      {
        id: "rd-medicao-de-desempenho-e-sla--limites-ping-e-mtr",
        text: "Interpretação correta de `ping` e `mtr`: por que perda em um salto intermediário que não se propaga aos saltos seguintes costuma ser limitação de taxa ICMP (CoPP) no plano de controle do roteador, e não descarte no tráfego de trânsito",
      },
      {
        id: "rd-medicao-de-desempenho-e-sla--twamp-rfc5357-e-sondas",
        text: "Medição ativa padronizada com TWAMP (Two-Way Active Measurement Protocol, RFC 5357) e sondas sintéticas contínuas: separa atraso de ida e atraso de volta (quando relógios estão sincronizados por NTP/PTP), registra microquedas fora do horário comercial e gera série histórica",
      },
      {
        id: "rd-medicao-de-desempenho-e-sla--media-vs-percentis",
        text: "Por que médias escondem sofrimento real: registrar p50 (mediana), p95 e p99 de RTT e jitter junto com a taxa de perda em intervalos curtos, evitando que dez segundos ruins sumam numa média de vinte e quatro horas",
      },
      {
        id: "rd-medicao-de-desempenho-e-sla--auditoria-de-sla-operadora",
        text: "Leitura técnica de SLA (Service Level Agreement) de circuito dedicado: disponibilidade mensal, teto de latência ida-e-volta, perda máxima, tempo de reparo (MTTR), exclusões contratuais e exigência de medição entre pontos de demarcação com o circuito livre de outro tráfego",
      },
      {
        id: "rd-medicao-de-desempenho-e-sla--laudo-reproduzivel",
        text: "Estrutura de um laudo técnico irrefutável: topologia do teste, carimbo de tempo em UTC sincronizado, comandos exatos executados, contadores físicos da interface (`ip -s link` / potência óptica) e capturas ou JSON bruto do `iperf3 -J` anexados",
      },
    ],
    tools: [
      "`iperf3` com saída estruturada (`-J`) para testes TCP/UDP reproduzíveis",
      "`mtr -r -c 100 -n` para rastrear perda e latência salto a salto",
      "`tc netem` no laboratório para validar se as sondas detectam perda e jitter injetados",
      "Sondas TWAMP ou scripts Python analisando JSON do `iperf3` e calculando percentis",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ESnet: documentação oficial do iperf3",
        url: "https://software.es.net/iperf/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 5357: A Two-Way Active Measurement Protocol (TWAMP)",
        url: "https://www.rfc-editor.org/info/rfc5357",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIC.br: Boas Práticas Operacionais para Redes (BCP)",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Network Performance",
        url: "https://book.systemsapproach.org/foundation/performance.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para resumir saídas JSON extensas do `iperf3`, calcular percentis de latência e checar se o seu laudo deixou brechas que o suporte da operadora poderia contestar (como rodar o teste por cima de Wi-Fi ou sem isolar o tráfego de produção). Nunca cole endereços reais de clientes.",
      prompt:
        "Preciso auditar um circuito simulado do Contratempo entre `matriz` e `farol` com SLA fictício de [banda em Mbps] Mbps, latência máxima [ms] e perda máxima [valor].\n\nResultados coletados (JSON ou resumo textual do `iperf3`):\n- Teste TCP 1 fluxo: [cole taxa e Retr]\n- Teste TCP `-P 4` e `-R`: [cole taxa e Retr]\n- Teste UDP `-b [taxa]`: [cole jitter e perda]\n- Saída de `mtr -r -c 100 -n`:\n[cole aqui]\n- Contadores de erro na interface física (`ip -s link`):\n[cole aqui]\n\nAtue como engenheiro de redes revisando este laudo antes do envio à operadora:\n1. Diga se os dados provam falha do circuito ou se há indício de limitação local (janela TCP, CPU do host ou erro de cabo).\n2. Explique cada salto do `mtr` separando rate-limit ICMP de perda real.\n3. Liste três perguntas críticas que o NOC da operadora faria para invalidar este teste e como respondê-las com evidência.",
    },
    challenge:
      "No laboratório Containerlab do Contratempo, injete artificialmente no enlace `matriz`–`farol` (via `tc netem`) atraso base de 18 ms com variação de 4 ms e perda de 0,5 por cento, sem alterar o enlace reserva via `olaria`. Execute uma bateria completa com `iperf3` (TCP 1 fluxo, TCP `-P 4`, modo `-R` e UDP medindo jitter/perda) e `mtr` em ambos os caminhos, salvando saídas JSON (`iperf3 -J`). Escreva um script Python curto que leia os JSONs e gere um laudo comparativo com p50/p95, retransmissões e veredito contra um SLA fictício de 25 ms e 0,1 por cento de perda. Entregue o script, os comandos `tc netem` usados e o laudo final.",
    mastery: [
      "Distingue line rate, throughput e goodput calculando o impacto de cabeçalhos e retransmissões no resultado.",
      "Executa testes bidirecionais TCP e UDP com `iperf3` sem enviesar o resultado por gargalo de CPU ou janela única.",
      "Lê saídas de `mtr` diferenciando limitação de ICMP em salto intermediário de perda real de encaminhamento.",
      "Redige um laudo de SLA com percentis, carimbo UTC e evidência de camada física pronto para escalonamento técnico.",
    ],
    selfCheck: [
      {
        question:
          "Num `mtr` de 100 pacotes até o destino final, o salto 3 mostra 35 por cento de perda, mas os saltos 4, 5 e o destino final mostram 0 por cento de perda. Há um defeito no salto 3?",
        answer:
          "Não. O salto 3 está encaminhando normalmente os pacotes de trânsito pelo plano de dados (prova disso é que todos chegam ao destino final sem perda). A perda aparente ocorre porque o roteador limita a taxa de respostas ICMP Time Exceeded geradas pela sua CPU no plano de controle para se proteger contra sobrecarga.",
      },
      {
        question:
          "Por que nunca se deve usar a própria CPU de um roteador de produção como origem ou destino de um teste de banda com `iperf3`?",
        answer:
          "Porque roteadores encaminham tráfego de trânsito em hardware dedicado (ASIC) ou caminho otimizado, mas gerar ou consumir pacotes localmente passa pela CPU de gerência, que é lenta e protegida por CoPP. O teste vai mostrar uma taxa muito abaixo da capacidade real do circuito e ainda pode derrubar sessões BGP ou OSPF por exaustão de CPU.",
      },
    ],
  }),

  defineTopic("rd-snmp-syslog-e-telemetria", {
    summary:
      "Coletar saúde de interfaces, eventos operacionais e métricas em alta resolução combinando SNMPv3, syslog estruturado (RFC 5424) e streaming telemetry orientado a modelos OpenConfig via gNMI.",
    why: "Descobrir que um enlace óptico degradou ou que uma sessão BGP oscilou só quando alguém telefona reclamando mostra ausência de telemetria, não azar. Na rede fictícia do Contratempo, vigiar apenas se o equipamento responde a `ping` não revela contadores CRC subindo, potência óptica caindo ou fila de QoS descartando áudio do Farol. Saber onde o SNMPv3 e o syslog ainda cumprem papel essencial e quando adotar telemetria por streaming com gNMI transforma operação reativa em detecção antecipada com dados confiáveis.",
    subtopics: [
      {
        id: "rd-snmp-syslog-e-telemetria--snmpv2c-vs-snmpv3",
        text: "Evolução do SNMP: por que SNMPv2c trafega strings de acesso em texto claro (inaceitável fora de laboratório isolado) e como o SNMPv3 em modo `authPriv` protege consultas com autenticação e cifragem, sempre lendo credenciais de cofre ou variável de ambiente fora do Git",
      },
      {
        id: "rd-snmp-syslog-e-telemetria--mib-oid-e-contadores-64-bits",
        text: "Árvore MIB, OIDs e a armadilha dos contadores de 32 bits: por que `ifInOctets` estoura e zera em cerca de 34 segundos num enlace de 1 Gbps saturado, exigindo obrigatoriamente contadores de 64 bits (`ifHCInOctets` / `ifHCOutOctets` da `IF-MIB`)",
      },
      {
        id: "rd-snmp-syslog-e-telemetria--polling-vs-traps-e-custo-cpu",
        text: "Polling periódico versus SNMP traps: trade-off entre intervalos curtos de coleta que sobrecarregam a CPU do roteador e intervalos longos (como 5 minutos) que escondem microbursts de congestionamento e quedas rápidas",
      },
      {
        id: "rd-snmp-syslog-e-telemetria--syslog-estruturado-rfc5424",
        text: "Syslog estruturado (RFC 5424): níveis de severidade (0 Emergency a 7 Debug), facilities, carimbo de tempo em UTC sincronizado via NTP para correlacionar quedas entre Matriz e Farol, e envio confiável sobre TCP/TLS em vez de apenas UDP/514",
      },
      {
        id: "rd-snmp-syslog-e-telemetria--streaming-telemetry-openconfig-gnmi",
        text: "Streaming telemetry baseado em modelos estruturados YANG/OpenConfig (detalhados na Fase 12) via gNMI (gRPC Network Management Interface): o equipamento empurra (push) dados estruturados em Protocol Buffers sobre HTTP/2 + TLS sem o custo de traduzir OIDs a cada segundo",
      },
      {
        id: "rd-snmp-syslog-e-telemetria--modos-sample-e-on-change",
        text: "Assinaturas gNMI `SAMPLE` versus `ON_CHANGE`: usar `SAMPLE` em intervalos curtos (como 5 ou 10 segundos) para contadores contínuos de banda e erros, e `ON_CHANGE` orientado a eventos para mudanças instantâneas de estado de porta, adjacência OSPF ou sessão BGP",
      },
      {
        id: "rd-snmp-syslog-e-telemetria--pipeline-gnmic-prometheus-grafana",
        text: "Pilha gratuita de telemetria na VLAN 30 `gerencia` do Contratempo (`10.40.30.20`): coletor gNMIc (binário `gnmic`) assinando caminhos OpenConfig (ou exportadores SNMP/FRR onde gNMI não existir), armazenando séries temporais no Prometheus e exibindo painéis e alertas úteis no Grafana",
      },
      {
        id: "rd-snmp-syslog-e-telemetria--alertas-acionaveis-sem-fadiga",
        text: "Desenho de alertas de rede que evitam fadiga no NOC: alertar por sintoma e taxa sustentada (aumento contínuo de erros FCS, perda de adjacência BGP, queda de potência óptica além do limiar do transceptor), evitando alertas ruidosos por cada pico isolado de CPU",
      },
    ],
    tools: [
      "`gnmic` para testar assinaturas OpenConfig `SAMPLE` e `ON_CHANGE` e exportar métricas",
      "Prometheus + Grafana (instalação local em contêiner) para séries temporais e alertas",
      "`snmpwalk` / `snmpget` (Net-SNMP) validando `IF-MIB` 64 bits em ambiente de laboratório",
      "`rsyslog` ou coletor compatível com RFC 5424 recebendo eventos da rede Contratempo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenConfig: documentação de modelos YANG e gNMI",
        url: "https://www.openconfig.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "gNMIc: documentação oficial do cliente e coletor gNMI",
        url: "https://gnmic.openconfig.net/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 5424: The Syslog Protocol",
        url: "https://www.rfc-editor.org/info/rfc5424",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: Overview",
        url: "https://prometheus.io/docs/introduction/overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Grafana: documentação oficial",
        url: "https://grafana.com/docs/grafana/latest/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para mapear métricas de negócio de rede para caminhos OpenConfig (`/interfaces/interface/state/counters`) e consultas PromQL (linguagem de consulta do Prometheus, com `rate()` e `increase()`), além de revisar regras de alerta procurando falsos positivos. Nunca cole senhas SNMPv3, chaves TLS ou tokens reais no prompt.",
      prompt:
        "Estou montando o monitoramento da rede fictícia do Contratempo (coletor em `10.40.30.20` na `vrf-gerencia`) usando `gnmic` + Prometheus e syslog RFC 5424.\n\nDispositivos e sinais que quero acompanhar:\n- Roteadores de borda e spine-leaf: [ex.: estado de sessão BGP, contadores de interface, descartes de fila, erros FCS]\n- Enlace crítico: [ex.: `matriz`–`farol` 1 Gbps]\n- Intervalo atual de coleta: [ex.: 15s] | Janela de alerta desejada: [ex.: 2 minutos]\n\nResponda com precisão técnica:\n1. Liste os caminhos OpenConfig correspondentes indicando para cada um se a assinatura gNMI deve ser `SAMPLE` ou `ON_CHANGE` e por quê.\n2. Escreva duas expressões PromQL (taxa de saída em bits/s usando contadores de 64 bits e taxa de erros de entrada) explicando por que `rate()` lida com reinício de contador.\n3. Proponha um critério de alerta para oscilação de BGP (flapping) que avise antes da queda total sem disparar alarme falso em manutenção.\n4. Indique como passar credenciais ao coletor por variáveis de ambiente sem gravar segredos em arquivos YAML versionados.",
    },
    challenge:
      "Suba localmente Prometheus e Grafana (via contêineres) ligados ao laboratório Contratempo no Containerlab e colete métricas dos roteadores FRR/Linux (via `node_exporter`/`frr_exporter` ou `gnmic` contra um nó compatível como SR Linux / cEOS de laboratório) mais syslog centralizado em UTC. Gere tráfego controlado e derrube uma adjacência OSPF/BGP para verificar o tempo entre a falha real e o disparo do evento no painel e no log. Entregue: arquivo de configuração de coleta sem credenciais literais, duas consultas PromQL (banda em bits/s e variação de erros/sessões), registro syslog RFC 5424 correlacionado da queda e captura de tela ou exportação JSON do painel.",
    mastery: [
      "Explica por que contadores SNMP de 32 bits falham em enlaces de 1 Gbps ou mais e exige `ifHC*` de 64 bits.",
      "Justifica a migração de polling SNMP clássico para streaming telemetry via gNMI diferenciando `SAMPLE` e `ON_CHANGE`.",
      "Configura syslog estruturado em UTC sincronizado com NTP para cruzar eventos de múltiplos roteadores.",
      "Escreve consultas PromQL com `rate()` e regras de alerta acionáveis sem vazar credenciais na configuração.",
    ],
    selfCheck: [
      {
        question:
          "Um gráfico SNMP de um enlace de 10 Gbps coletado a cada 5 minutos mostra a banda travada em patamares estranhos e quedas abruptas mesmo com o link lotado. Qual é a causa clássica?",
        answer:
          "Uso de contadores de 32 bits (`ifInOctets`/`ifOutOctets`) em vez de 64 bits (`ifHCInOctets`/`ifHCOutOctets`). Em 10 Gbps, um contador de 32 bits (máximo de 4,29 bilhões de bytes) dá uma volta completa a cada ~3,4 segundos; num polling de 5 minutos ele estoura dezenas de vezes e o coletor calcula uma taxa completamente distorcida.",
      },
      {
        question:
          "Por que usar `ON_CHANGE` para estado de interface e sessão BGP e `SAMPLE` para contadores de bytes no gNMI?",
        answer:
          "Contadores de bytes mudam a cada pacote transmitido: assiná-los em `ON_CHANGE` inundaria o roteador e o coletor com mensagens contínuas. Já o estado operacional de uma porta ou sessão BGP raramente muda; `ON_CHANGE` entrega a transição em milissegundos sem desperdício de banda em períodos normais.",
      },
    ],
  }),

  defineTopic("rd-fluxos-ipfix-sflow-e-visibilidade", {
    summary:
      "Obter visibilidade de quem gera tráfego, para qual destino e por qual ASN usando metadados de fluxo IPFIX/NetFlow e amostragem estatística sFlow, sem o custo de armazenar capturas completas de pacotes.",
    why: "Contadores SNMP ou gNMI mostram que o enlace `matriz`–`provedora` bateu no teto às 20h, mas não respondem qual host, qual porta ou qual ASN remoto consumiu aquela banda. Capturar todo o tráfego em PCAP continuamente lotaria discos em minutos e levantaria riscos de privacidade por guardar o conteúdo dos pacotes. Protocolos de exportação de fluxos como IPFIX (RFC 7011) e sFlow resolvem essa cegueira gravando apenas cabeçalhos e estatísticas — permitindo identificar top talkers, planejar peering no IX.br e reconhecer ataques volumétricos rapidamente.",
    subtopics: [
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--pcap-vs-metadados-de-fluxo",
        text: "Diferença entre captura completa de pacotes (PCAP com payload, usada em investigações cirúrgicas curtas) e telemetria de fluxos (apenas metadados de cabeçalho, leve o bastante para rodar continuamente em toda a borda)",
      },
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--definicao-fluxo-e-timers",
        text: "Anatomia de um fluxo (5-tupla ou 7-tupla: IP origem/destino, portas, protocolo, DSCP, interface de entrada) e papel dos timers `active timeout` (exporta fluxos longos periodicamente para não distorcer gráficos) e `inactive timeout` (encerra fluxos ociosos)",
      },
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--netflow-v9-e-ipfix-rfc7011",
        text: "NetFlow v9 e o padrão aberto IETF IPFIX (RFC 7011): arquitetura baseada em templates dinâmicos que permite exportar IPv4, IPv6, VLAN, VXLAN, MPLS, ASN de origem/destino e next-hop BGP sobre UDP, TCP ou SCTP",
      },
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--sflow-amostragem-estatistica",
        text: "sFlow em switches de alta capacidade: em vez de manter cache de estado de fluxos em memória, o ASIC amostra aleatoriamente 1 em cada N pacotes (ex.: 1:1000), envia os primeiros bytes do cabeçalho bruto e soma contadores de interface ao coletor",
      },
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--taxa-amostragem-e-precisao",
        text: "Trade-off da taxa de amostragem: como ajustar 1:N conforme a velocidade do enlace (1 Gbps versus 100 Gbps), entendendo que a estimativa estatística é excelente para fluxos elefantes e capacidade agregada, mas pode perder conexões minúsculas isoladas",
      },
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--top-talkers-e-planejamento-peering",
        text: "Uso prático em provedores e campi: listar top talkers internos, mapear volume de tráfego por ASN de destino (cruzando tabela BGP no roteador) para decidir se vale fechar peering direto ou ampliar porta no IX.br",
      },
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--deteccao-anomalias-e-ddos",
        text: "Detecção rápida de anomalias e DDoS com fluxos: reconhecer explosões de pacotes UDP pequenos (amplificação DNS/NTP), varreduras de porta ou vazamento de backup fora da janela sem inspecionar o conteúdo útil das aplicações",
      },
      {
        id: "rd-fluxos-ipfix-sflow-e-visibilidade--armadilhas-dupla-contagem-e-nat",
        text: "Erros frequentes de implantação: habilitar exportação em `ingress` e `egress` em todas as interfaces do mesmo roteador (contando cada pacote ao entrar numa porta e de novo ao sair por outra), esquecer de exportar mapeamentos pós-NAT (perdendo o IP interno original) e não filtrar a interface de coleta gerando loop de telemetria",
      },
    ],
    tools: [
      "`softflowd` ou `fprobe` no Linux para exportar fluxos IPFIX/NetFlow de um roteador de laboratório",
      "`hsflowd` (Host sFlow) para experimentar amostragem sFlow em interfaces Linux",
      "`nfdump` / `nfcapd` ou `goflow2` para coletar, agregar e consultar top talkers",
      "`tshark` filtrando `cflow` ou `sflow` para inspecionar templates IPFIX no fio",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 7011: Specification of the IP Flow Information Export (IPFIX) Protocol",
        url: "https://www.rfc-editor.org/info/rfc7011",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "sFlow.org: About sFlow",
        url: "https://sflow.org/about/index.php",
        free: true,
        lang: "en",
        note: "Explica amostragem estatística de pacotes e contadores sem cache no switch.",
      },
      {
        kind: "documentacao",
        title: "NIC.br: Boas Práticas Operacionais (BCP)",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "IX.br: documentação técnica",
        url: "https://ix.br/documentacao",
        free: true,
        lang: "pt-BR",
        note: "Contexto real de troca de tráfego por ASN no Brasil.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para escrever consultas agregadas de fluxos (`nfdump` ou SQL sobre registros IPFIX) e checar se sua configuração de coleta introduz dupla contagem ou viés de `active timeout`. Remova ou substitua IPs públicos reais por blocos RFC 5737 antes de colar amostras.",
      prompt:
        "Estou configurando visibilidade de tráfego na borda simulada do Contratempo (`AS 64500`, duas saídas `provedora` e `provedorb`) para responder quem satura o enlace nos horários de recital.\n\nCenário atual:\n- Equipamentos: [ex.: roteador Linux de borda 1 Gbps + switches leaf 10 Gbps]\n- Tecnologia considerada: [IPFIX, sFlow ou ambos]\n- Configuração pensada: exportação em [ingress, egress ou ambos], `active timeout` de [segundos], taxa de amostragem [1:N ou 1:1]\n- Coletor em `10.40.30.20` (sem dados pessoais)\n\nAnalise o plano e responda:\n1. Indique onde usar IPFIX sem amostragem versus sFlow amostrado neste parque e justifique pelo consumo de memória/CPU.\n2. Aponte se há risco de dupla contagem ou de gráficos em formato de “dente de serra” por causa do `active timeout` escolhido.\n3. Liste quais campos de template IPFIX são indispensáveis para cruzar tráfego com ASN de destino e rastrear fluxos atrás do NAT.\n4. Escreva três consultas conceituais (top 5 IPs internos por bytes, top 5 ASNs remotos e detecção de pico de UDP/53) que devo automatizar no coletor.",
    },
    challenge:
      "No laboratório Containerlab do Contratempo, habilite um exportador IPFIX/NetFlow (como `softflowd`) na interface de entrada da borda da Matriz enviando fluxos para um coletor `nfcapd` em `10.40.30.20` com `active timeout` de 60 segundos. Gere simultaneamente três perfis de tráfego distintos (transferência longa com `iperf3`, consultas DNS repetidas e um fluxo UDP contínuo simulando áudio). Use `nfdump` para extrair: top talkers por volume, top conversas por porta/protocolo e a prova de que o fluxo longo foi dividido em registros periódicos pelo `active timeout`. Entregue os comandos de exportação/coleta, a saída resumida do `nfdump` e uma explicação curta de como evitar dupla contagem ao expandir para o segundo roteador de borda.",
    mastery: [
      "Distingue quando usar PCAP completo, IPFIX baseado em cache de fluxos e sFlow por amostragem estatística.",
      "Ajusta `active timeout`, `inactive timeout` e taxa de amostragem evitando picos artificiais nos gráficos.",
      "Evita dupla contagem de tráfego escolhendo corretamente pontos de coleta `ingress` e preservando informação pós-NAT.",
      "Usa relatórios de fluxo por IP, porta e ASN para diagnosticar saturação e fundamentar decisões de peering.",
    ],
    selfCheck: [
      {
        question:
          "Você habilitou exportação de fluxos com `active timeout` de 30 minutos e uma transferência pesada de 20 minutos aparece no gráfico como um único pico impossível acima da velocidade do link. Por quê?",
        answer:
          "Porque o roteador manteve o fluxo inteiro no cache durante os 20 minutos e só enviou o registro consolidado ao coletor quando a conexão terminou. O coletor contabilizou todos os bytes transferidos em 20 minutos dentro de um único intervalo de gráfico. Reduzir o `active timeout` para 60 segundos faz o roteador fatiar fluxos longos em relatórios periódicos compatíveis com a taxa real.",
      },
      {
        question:
          "Por que grandes switches de data center costumam oferecer sFlow nativo em hardware em vez de manter cache completo de fluxos IPFIX para cada porta de 100 Gbps?",
        answer:
          "Manter tabela de estado de milhões de fluxos simultâneos em 100 Gbps exige muita memória rápida (TCAM/SRAM) e processamento para expirar caches e montar registros. O sFlow delega a agregação ao coletor: o switch apenas copia 1 em cada N quadros e envia o início do cabeçalho em hardware com impacto quase nulo no encaminhamento.",
      },
    ],
  }),

  defineTopic("rd-diagnostico-sistematico", {
    summary:
      "Aplicar um método reproduzível de investigação em produção — definindo escopo verificável, escolhendo estratégia de busca por camadas ou bissecção e provando cada hipótese com evidência antes de alterar a rede.",
    why: "Diante de uma queda sob pressão, o impulso de sair reiniciando switches ou trocando regras de firewall por palpite costuma apagar os rastros do defeito original e criar um segundo incidente por cima do primeiro. Na rede fictícia do Contratempo, quando um professor liga dizendo apenas que a internet do estúdio parou, engenheiros experientes não chutam: delimitam o escopo em duas perguntas, escolhem o ponto de corte mais informativo, leem contadores e pacotes antes de tocar na configuração e só encerram depois de comprovar a causa raiz.",
    subtopics: [
      {
        id: "rd-diagnostico-sistematico--escopo-verificavel",
        text: "Transformar sintoma vago em enunciado testável: delimitar exatamente qual origem, qual destino, qual protocolo/porta, se afeta IPv4 e IPv6, qual unidade ou VLAN sofre e o que mudou na janela anterior",
      },
      {
        id: "rd-diagnostico-sistematico--estrategias-bottom-up-top-down-bisseccao",
        text: "Três estratégias formais de busca: bottom-up (da camada física L1 subindo até a aplicação, ideal quando o enlace ou hardware é suspeito), top-down (útil quando só um serviço específico falha) e dividir ao meio (bissecção na camada 3 ou no meio do caminho físico para cortar metade das hipóteses a cada teste)",
      },
      {
        id: "rd-diagnostico-sistematico--checklist-objetivo-por-camada",
        text: "Checklist mínimo de provas por camada: L1 (link up, potência óptica, erros CRC/FCS e duplex), L2 (VLAN permitida no trunk, tabela CAM, porta bloqueada por STP), L3 (ARP/NDP, rota vencedora na FIB e rota de retorno), L4 (handshake TCP, RST, retransmissões, MSS/MTU) e serviços (DNS, TLS, firewall stateful)",
      },
      {
        id: "rd-diagnostico-sistematico--armadilha-roteamento-assimetrico",
        text: "Armadilha clássica 1 — roteamento assimétrico com firewall stateful: o `SYN` sai pelo roteador A (criando estado), o `SYN-ACK` volta pelo roteador B (que não conhece a sessão e descarta o pacote), explicando por que `ping` pode até funcionar enquanto TCP falha",
      },
      {
        id: "rd-diagnostico-sistematico--armadilha-mtu-dns-janela-duplex",
        text: "Armadilha clássica 2 — falsos culpados recorrentes: buraco negro de PMTUD (conecta mas trava no envio de dados), atraso de DNS ou fallback IPv6 quebrado confundido com lentidão de banda, janela TCP estrangulada (Zero Window) e duplex mismatch em enlaces legados",
      },
      {
        id: "rd-diagnostico-sistematico--evidencia-antes-de-alterar",
        text: "Disciplina de evidência antes da intervenção: salvar contadores, tabelas de rotas, logs e capturas curtas antes de reiniciar ou alterar qualquer regra, e mudar rigorosamente uma variável por vez com teste de confirmação imediato",
      },
      {
        id: "rd-diagnostico-sistematico--isolar-rede-vs-servidor",
        text: "Separar atraso de rede de lentidão da aplicação com prova no fio: comparar o tempo do handshake TCP (RTT puro de rede) com o intervalo entre o pedido enviado e o primeiro byte da resposta do servidor (TTFB) no `tshark` ou Wireshark",
      },
      {
        id: "rd-diagnostico-sistematico--fechamento-e-causa-raiz",
        text: "Diferença entre contorno imediato (mitigação para voltar o recital ao ar) e causa raiz verificada: por que reiniciar um equipamento sem registrar o estado anterior apenas adia a repetição do incidente",
      },
    ],
    tools: [
      "`ip -s link`, `ip neigh`, `ip route get <destino>` e `ss -ti` (comandos Linux para inspeção rápida)",
      "`tcpdump` e Wireshark/`tshark` para provar RTT, perda, RST e demora de servidor",
      "`vtysh` no FRRouting (`show ip route`, `show bgp summary`, `show ospf neighbor`)",
      "Caderno de hipóteses com linha do tempo de comandos, saídas e resultados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Wireshark User's Guide",
        url: "https://www.wireshark.org/docs/wsug_html/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FRRouting: documentação do Zebra e tabela FIB",
        url: "https://docs.frrouting.org/en/latest/zebra.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Performance and Diagnostics",
        url: "https://book.systemsapproach.org/foundation/performance.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual Linux: ss(8)",
        url: "https://man7.org/linux/man-pages/man8/ss.8.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como parceira de revisão de hipóteses (pensamento socrático): cole o sintoma e os resultados dos primeiros testes e peça para ela listar apenas hipóteses que ainda são compatíveis com as evidências e qual único teste elimina metade delas. Nunca aplique comandos sugeridos sem entender o impacto.",
      prompt:
        "Estou conduzindo o diagnóstico de uma falha na rede fictícia do Contratempo e quero evitar chutes.\n\nEscopo verificado:\n- Origem: [ex.: `piano` `10.42.10.11` no Farol] -> Destino: [ex.: servidor de mídia `10.40.40.20:443` na Matriz]\n- O que funciona: [ex.: `ping` normal de 64 B, consulta DNS rápida]\n- O que falha: [ex.: `curl` trava durante o TLS ClientHello]\n- Quando começou / o que mudou: [descreva]\n\nEvidências coletadas até agora (sem dados pessoais):\n[cole saídas de `ip route get`, `ss -ti` ou `tcpdump`]\n\nResponda estruturado em três partes:\n1. Quais camadas já estão comprovadamente saudáveis com base nas evidências acima (e por quê).\n2. Liste exatamente três hipóteses ainda abertas, ordenadas da mais provável à menos provável.\n3. Para a hipótese número 1, indique UM único comando não destrutivo de leitura (informando se é exclusivo do Linux) e diga qual saída confirma a hipótese e qual saída a descarta.",
    },
    challenge:
      "Peça a um colega (ou use um script de sorteio escrito por você) para injetar três defeitos ocultos distintos na topologia Contratempo no Containerlab — escolhidos entre: MTU menor num enlace intermediário, regra `nftables` bloqueando retorno, VLAN ausente num trunk, rota assimétrica ou DNS quebrado. Sem olhar os arquivos de configuração do defeito antes da hora, conduza a investigação por bissecção registrando um diário cronológico: sintoma inicial, hipótese, comando executado, evidência obtida e conclusão. Entregue os três diários de diagnóstico completos com a prova no fio que identificou cada defeito antes da correção.",
    mastery: [
      "Traduz uma queixa vaga em escopo técnico verificável antes de executar o primeiro comando.",
      "Escolhe conscientemente entre abordagem bottom-up, top-down ou bissecção para reduzir o espaço de busca.",
      "Identifica por evidência no fio armadilhas como roteamento assimétrico, buraco negro de PMTUD e demora de servidor.",
      "Registra estado e coleta provas antes de alterar qualquer configuração, mudando uma variável por vez.",
    ],
    selfCheck: [
      {
        question:
          "Um usuário reclama que o sistema web está lentíssimo. No Wireshark, o handshake TCP (`SYN` -> `SYN-ACK` -> `ACK`) leva 4 ms sem retransmissões, mas a resposta HTTP chega 2,8 segundos após o `GET`. O problema está na rede?",
        answer:
          "Os dados apontam que o atraso principal está no servidor ou na aplicação, e não no transporte da rede. O handshake TCP de 4 ms sem retransmissões prova que a ida e volta pela rede está rápida e limpa; a espera de 2,8 segundos entre o `ACK` do pedido e o primeiro byte útil devolvido é tempo de processamento interno do servidor (consulta ao banco, fila de aplicação ou serviço externo).",
      },
      {
        question:
          "Por que `ping` com tamanho padrão pode funcionar perfeitamente entre `farol` e `matriz` enquanto transferências HTTPS travam logo após o início da conexão?",
        answer:
          "Esse é o sintoma clássico de buraco negro de Path MTU Discovery (PMTUD) ou de roteamento assimétrico em firewall stateful. No caso de PMTUD, o `ping` padrão envia pacotes pequenos (cerca de 84 bytes IP), que passam facilmente por um túnel com MTU 1420; já o handshake TLS ou os dados HTTPS geram pacotes IPv4 de 1500 bytes com a flag `DF` ligada, que são descartados silenciosamente quando o ICMP Fragmentation Needed é bloqueado no meio do caminho.",
      },
    ],
  }),
];
