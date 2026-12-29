import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const RD_FASE_08: Topic[] = [
  defineTopic("rd-rf-espectro-e-canais", {
    summary:
      "Medir rádio em dBm e SNR, calcular atenuação com a regra dos 3 e 10 dB e planejar canais em 2,4 GHz, 5 GHz (com DFS) e 6 GHz sob a regra brasileira da Anatel (Ato nº 10.400/2026).",
    why: "No auditório do Farol, uma rede Wi-Fi calibrada com a sala vazia costuma desabar na noite do recital quando centenas de pessoas absorvem o sinal de 5 GHz e elevam o ruído de fundo. Sem entender a escala logarítmica em dBm, a relação sinal-ruído (SNR), a assimetria de potência entre o ponto de acesso e o celular e o recorte regulatório brasileiro de 6 GHz, o engenheiro aumenta a potência do AP e piora o problema em vez de resolvê-lo.",
    subtopics: [
      {
        id: "rd-rf-espectro-e-canais--dbm-e-regra-dos-3-e-10-db",
        text: "Potência absoluta em dBm (escala logarítmica referenciada a 1 mW) e regra dos 3 e 10 dB: `+3 dB` dobra a potência, `-3 dB` reduz à metade, `+10 dB` multiplica por dez (ex.: `0 dBm = 1 mW`, `20 dBm = 100 mW`)",
      },
      {
        id: "rd-rf-espectro-e-canais--atenuacao-obstaculos-e-multipercurso",
        text: "Perda no espaço livre (FSPL) e atenuação física: drywall, vidro, alvenaria, concreto armado e corpo humano (plateia lotada no Farol), além de reflexão, difração e espalhamento em multipercurso",
      },
      {
        id: "rd-rf-espectro-e-canais--rssi-ruido-e-snr",
        text: "Leitura combinada de RSSI (sinal recebido), noise floor (piso de ruído) e SNR (`RSSI - ruído` em dB): por que `-65 dBm` sobre `-95 dBm` (`SNR 30 dB`) entrega modulação muito superior a `-60 dBm` sobre `-72 dBm` (`SNR 12 dB`)",
      },
      {
        id: "rd-rf-espectro-e-canais--faixa-24-ghz-canais-1-6-11",
        text: "Faixa de 2,4 GHz: alcance maior e melhor penetração em paredes, porém limitada a apenas três canais de 20 MHz que não se sobrepõem (`1`, `6` e `11`), sujeita a interferência de Bluetooth, micro-ondas e redes vizinhas",
      },
      {
        id: "rd-rf-espectro-e-canais--faixa-5-ghz-e-dfs",
        text: "Faixa de 5 GHz (UNII-1, UNII-2, UNII-2e e UNII-3): mais canais disponíveis para 20/40/80 MHz e mecanismo DFS (Dynamic Frequency Selection), que monitora radares meteorológicos e aeronáuticos e obriga o AP a evacuar o canal em segundos",
      },
      {
        id: "rd-rf-espectro-e-canais--faixa-6-ghz-no-brasil-anatel",
        text: "Faixa de 6 GHz no Brasil (consulta 12/2026): Acórdão nº 203 e Ato nº 10.400/2026 da Anatel (publicados em 12/08/2026) restringem radiação restrita (Wi-Fi 6E/7) à subfaixa inferior de `5.925` a `6.425 MHz` (500 MHz), com adequação obrigatória a partir de 1º de março de 2027 (6.425–7.125 MHz reservados ao serviço móvel SMP/IMT; equipamentos já homologados adaptados na manutenção periódica)",
      },
      {
        id: "rd-rf-espectro-e-canais--eirp-e-ganho-de-antena-dbi",
        text: "Potência irradiada efetiva (EIRP): soma da potência do rádio (`dBm`) menos perdas de cabo/conector mais ganho passivo da antena (`dBi`), que concentra energia numa direção sem criar potência nova",
      },
      {
        id: "rd-rf-espectro-e-canais--assimetria-de-potencia-ap-cliente",
        text: "Assimetria de potência entre o AP e o cliente: colocar o AP no máximo (`23 dBm`) faz o celular mostrar sinal cheio a distância, mas o rádio fraco do celular (`12–15 dBm`) não consegue responder com SNR útil, gerando perda no sentido de subida",
      },
    ],
    tools: [
      "`iw dev wlan0 link` e `iw dev wlan0 survey dump` no Linux",
      "`iwlist` ou `nmcli dev wifi list` para mapear canais vizinhos e intensidade",
      "Analisador de espectro ou scanner Wi-Fi doméstico (verificação de RSSI, canal e largura)",
      "Calculadora de orçamento de enlace (link budget) em Python para FSPL e dBm/mW",
    ],
    resources: [
      {
        kind: "norma",
        title: "Anatel — Portal oficial e atos normativos de radiocomunicação (faixa de 6 GHz)",
        url: "https://www.gov.br/anatel/pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Wi-Fi Alliance — Wi-Fi Technology (MAC/PHY e faixas de espectro)",
        url: "https://www.wi-fi.org/wi-fi-macphy",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Wireless Networks",
        url: "https://book.systemsapproach.org/direct/wireless.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para conferir contas de dBm para mW, orçamento de enlace (EIRP menos FSPL e obstáculos) e contagem de canais válidos em 5 GHz e na faixa brasileira de 6 GHz (`5.925–6.425 MHz`). Confira cada conversão logarítmica com um cálculo simples em Python.",
      prompt:
        "Revise o orçamento de enlace (link budget) e o plano de faixas para duas salas do Contratempo: o estúdio `piano` (parede de concreto + isolamento acústico) e a plateia do Farol.\n\nDados coletados:\n- Potência do AP: `[ex.: 14 dBm]`, ganho da antena: `[ex.: 4 dBi]`\n- Potência típica do cliente móvel: `[ex.: 12 dBm]`\n- Distância e obstáculos até a borda da célula: `[descreva]`\n- Faixa desejada no Brasil: `[2,4 / 5 / 6 GHz]`\n\nCalcule e responda:\n1. EIRP em dBm e em mW usando a regra dos 3 e 10 dB;\n2. Sinal estimado na borda e se há risco de assimetria de potência no sentido cliente -> AP;\n3. Quantos canais de 20, 80 e 160 MHz cabem na faixa escolhida respeitando DFS (em 5 GHz) ou o teto brasileiro de `5.925–6.425 MHz` (Ato nº 10.400/2026 da Anatel, consulta 12/2026).",
    },
    challenge:
      "Faça um levantamento de rádio no ambiente onde você estuda (em 2,4 GHz e 5 GHz) usando `iw dev <iface> scan` ou `nmcli` em quatro pontos: ao lado do roteador, atrás de uma parede fina, atrás de duas paredes ou banheiro (azulejo/cano) e no canto mais distante. Anote RSSI, canal, largura e redes vizinhas; escreva um script Python que converta cada medição dBm para mW, estime o SNR assumindo ruído de `-95 dBm` e indique quantos canais não sobrepostos sobram em 2,4 GHz, 5 GHz e na subfaixa brasileira de 6 GHz (`5.925–6.425 MHz`). Entregue a tabela de medições e a recomendação de canal e potência.",
    mastery: [
      "Converte dBm para mW de cabeça com a regra dos 3 e 10 dB e calcula EIRP com ganho de antena.",
      "Explica por que SNR determina a taxa real melhor do que o RSSI isolado.",
      "Diferencia 2,4 GHz (canais 1/6/11), 5 GHz (eventos DFS) e 6 GHz no Brasil (5.925–6.425 MHz, Anatel Ato 10.400/2026).",
      "Diagnostica assimetria de potência quando o AP transmite muito mais forte do que o cliente.",
    ],
    selfCheck: [
      {
        question:
          "Por que reduzir a potência de um AP de `20 dBm` para `14 dBm` (menos `6 dB`) equivale a cortar a potência em mW para um quarto, e quando isso melhora o Wi-Fi?",
        answer:
          "Cada redução de `3 dB` corta a potência pela metade (`20 dBm = 100 mW`, `17 dBm = 50 mW`, `14 dBm = 25 mW`). Baixar a potência do AP para perto da potência dos celulares elimina a assimetria de enlace e reduz a interferência entre APs vizinhos no mesmo canal.",
      },
      {
        question:
          "Por que a decisão da Anatel (Ato nº 10.400/2026) altera o planejamento de canais largos no Wi-Fi 7 no Brasil a partir de março de 2027?",
        answer:
          "Ao restringir a radiação restrita de 6 GHz à subfaixa de `5.925` a `6.425 MHz` (500 MHz úteis), o espaço disponível comporta apenas um canal de 320 MHz (ou três de 160 MHz), inviabilizando o reuso de canais de 320 MHz em ambientes corporativos densos com vários APs próximos.",
      },
      {
        question:
          "Um cliente mede `-58 dBm` de sinal num canal congestionado com piso de ruído em `-70 dBm`, enquanto outro mede `-68 dBm` num canal limpo com ruído em `-95 dBm`. Qual obtém melhor desempenho?",
        answer:
          "O segundo cliente. Ele opera com `SNR = 27 dB` (`-68 - (-95)`), suficiente para modulações altas, enquanto o primeiro tem apenas `SNR = 12 dB`, forçando taxas baixas e retransmissões constantes mesmo exibindo sinal aparentemente mais forte.",
      },
    ],
  }),

  defineTopic("rd-wifi-80211-e-geracoes", {
    summary:
      "Compreender o meio half-duplex CSMA/CA, quadros 802.11, custo de múltiplos SSIDs, tabelas MCS e os avanços de eficiência do Wi-Fi 5 (802.11ac), Wi-Fi 6/6E (802.11ax) e Wi-Fi 7 (802.11be).",
    why: "No cabo Ethernet moderno, cada par de portas conversa em full-duplex sem disputar o fio. No Wi-Fi, todos os celulares, notebooks e APs no mesmo canal compartilham um único meio half-duplex onde um único cliente lento ou cinco SSIDs sobrando devoram o tempo de ar de toda a sala. Entender CSMA/CA, OFDMA, BSS Coloring, MLO e tabelas MCS separa propaganda de caixa de roteador da capacidade real que a plateia do Farol vai sentir.",
    subtopics: [
      {
        id: "rd-wifi-80211-e-geracoes--meio-half-duplex-e-csma-ca",
        text: "Acesso ao meio half-duplex com CSMA/CA: detecção física de portadora (CCA), detecção virtual pelo campo Duration/NAV, contador aleatório de backoff, envio de ACK obrigatório e proteção contra nó oculto com RTS/CTS",
      },
      {
        id: "rd-wifi-80211-e-geracoes--familias-de-quadros-80211",
        text: "As três famílias de quadros 802.11: Management (`Beacon`, `Probe Request/Response`, `Authentication`, `Association`), Control (`ACK`, `Block ACK`, `RTS`, `CTS`) e Data, cada qual consumindo tempo de ar (airtime) no mesmo canal",
      },
      {
        id: "rd-wifi-80211-e-geracoes--custo-de-multiplos-ssids",
        text: "Overhead de airtime ao criar muitos SSIDs no mesmo rádio: cada SSID envia `Beacons` a cada 102,4 ms na menor taxa básica suportada; publicar seis SSIDs na mesma célula desperdiça tempo de ar constante mesmo sem nenhum cliente conectado",
      },
      {
        id: "rd-wifi-80211-e-geracoes--evolucao-80211ac-para-80211ax",
        text: "Salto do Wi-Fi 5 (`802.11ac`, apenas 5 GHz, foco em pico individual com downlink MU-MIMO) para o Wi-Fi 6/6E (`802.11ax`, operando em 2,4, 5 e 6 GHz com foco em eficiência de alta densidade)",
      },
      {
        id: "rd-wifi-80211-e-geracoes--ofdma-bss-coloring-e-twt",
        text: "Recursos-chave do 802.11ax: OFDMA fatiando o canal em Resource Units (RUs) para atender vários clientes pequenos no mesmo quadro, BSS Coloring marcando quadros por célula para ampliar o reuso espacial e TWT (Target Wake Time) economizando bateria",
      },
      {
        id: "rd-wifi-80211-e-geracoes--wifi-7-80211be-mlo-e-4k-qam",
        text: "Wi-Fi 7 (`802.11be`): canais de até 320 MHz (onde regulamentado), modulação 4096-QAM exigindo SNR muito alto a curta distância, Preamble Puncturing para contornar subcanais ocupados e Multi-Link Operation (MLO) agregando ou alternando bandas simultaneamente",
      },
      {
        id: "rd-wifi-80211-e-geracoes--tabelas-mcs-e-fluxos-espaciais",
        text: "Leitura de tabelas MCS (Modulation and Coding Scheme): como modulação (BPSK até 4K-QAM), taxa de codificação, largura de canal, Guard Interval e número de fluxos espaciais (`1x1`, `2x2`, `3x3` do cliente) definem a taxa física (PHY)",
      },
      {
        id: "rd-wifi-80211-e-geracoes--taxa-phy-vs-vazao-real",
        text: "Diferença entre a taxa PHY anunciada no link e a vazão TCP/UDP útil entregue à aplicação devido a preâmbulos, interframe spacing, backoff, ACKs e retransmissões — e por que o limite do cliente `2x2` trava um AP `4x4`",
      },
    ],
    tools: [
      "`iw dev wlan0 station dump` para ler MCS, largura de canal, NSS e taxa PHY real",
      "Wireshark com filtros `wlan.fc.type == 0` (management), `wlan.fc.type == 1` (control) e `wlan.fc.retry == 1`",
      "`iperf3` comparando vazão TCP efetiva versus taxa PHY exibida pelo driver",
      "Tabela MCS 802.11ax/be para cruzar SNR observado com índice MCS esperado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Wi-Fi Alliance — Wi-Fi Technology (OFDMA, MU-MIMO, gerações 802.11)",
        url: "https://www.wi-fi.org/wi-fi-macphy",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wi-Fi Alliance — Wi-Fi CERTIFIED 7 (802.11be, MLO, 4K-QAM)",
        url: "https://www.wi-fi.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "IEEE Standards Association — IEEE 802.11 Wireless LAN",
        url: "https://standards.ieee.org/ieee/802.11/7028/",
        free: true,
        lang: "en",
        note: "Página oficial da norma; o texto completo da IEEE é disponibilizado pelo programa IEEE GET após o período de carência.",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — 802.11 Wi-Fi",
        url: "https://book.systemsapproach.org/direct/wireless.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para traduzir saídas de `iw dev wlan0 station dump` (MCS, largura, fluxos espaciais e bitrate) em estimativa realista de vazão útil e para calcular o consumo de airtime de `Beacons` quando há múltiplos SSIDs. Valide medindo a vazão real com `iperf3`.",
      prompt:
        "Avalie o desempenho esperado do Wi-Fi na sala de aulas do Contratempo a partir dos parâmetros abaixo.\n\nCenário:\n- AP configurado com `[quantidade]` SSIDs na mesma faixa e menor taxa básica em `[ex.: 6 Mbps ou 1 Mbps]`\n- Cliente conectado reportando no `iw dev wlan0 link`: `[cole taxa PHY, MCS, largura de canal e sinal]`\n- Padrão suportado pelo AP e pelo cliente: `[ex.: Wi-Fi 6 2x2 em canal de 20 MHz]`\n\nResponda:\n1. Qual o impacto no airtime dos `Beacons` para essa quantidade de SSIDs e taxa básica;\n2. Por que a vazão medida no `iperf3` fica significativamente abaixo da taxa PHY exibida no `iw`;\n3. Quais ganhos reais o OFDMA e o BSS Coloring trazem quando 40 alunos estão ativos simultaneamente, versus quando há apenas 1 notebook baixando um arquivo grande.",
    },
    challenge:
      "Conecte um notebook Linux a um ponto de acesso local e registre `iw dev <iface> link` em duas distâncias (2 metros com visada direta e atrás de duas paredes). Em cada ponto, rode `iperf3` contra um host cabeado na mesma LAN, compare a taxa PHY (e o índice MCS/largura) com a vazão TCP obtida, e calcule em um script Python o tempo de ar gasto por segundo por `Beacons` de 300 bytes em 1, 3 e 6 SSIDs transmitidos a 1 Mbps versus 12 Mbps. Entregue a tabela comparativa e a explicação do ganho do OFDMA em quadros curtos.",
    mastery: [
      "Explica o ciclo CSMA/CA (CCA, NAV, backoff e ACK) e por que Wi-Fi é half-duplex por canal.",
      "Justifica o limite prático de 3 a 4 SSIDs por rádio calculando o overhead de quadros `Beacon`.",
      "Diferencia recursos de alta densidade do Wi-Fi 6 (OFDMA, BSS Coloring, TWT) e do Wi-Fi 7 (MLO, puncturing, 4K-QAM).",
      "Cruza índice MCS, fluxos espaciais do cliente e largura de canal para explicar a distância entre taxa PHY e vazão útil.",
    ],
    selfCheck: [
      {
        question:
          "Por que conectar um único dispositivo antigo transmitindo a 1 Mbps em 2,4 GHz derruba a velocidade de notebooks Wi-Fi 6 rápidos no mesmo canal?",
        answer:
          "O canal Wi-Fi é compartilhado por tempo de ar (airtime), não por quantidade de bytes. Para enviar o mesmo quadro de 1500 bytes, um cliente lento ocupa o rádio dezenas de vezes mais tempo do que um cliente em MCS alto, mantendo o meio ocupado no CSMA/CA e reduzindo a fatia restante para todos.",
      },
      {
        question:
          "Se o Wi-Fi 7 suporta 4096-QAM e canais de 320 MHz, por que um celular na última fileira do auditório do Farol raramente alcançará essa modulação?",
        answer:
          "A constelação 4096-QAM exige SNR altíssimo (perto de 40 dB ou mais), viável apenas a poucos metros do AP com visada limpa. Além disso, em alta densidade usa-se canais estreitos (20 ou 40 MHz) para permitir reuso entre vários APs sem interferência mútua.",
      },
      {
        question:
          "Qual a diferença prática entre MU-MIMO e OFDMA em uma sala de aula com 35 alunos usando aplicativos leves?",
        answer:
          "O MU-MIMO tenta separar clientes espacialmente com múltiplas antenas, funcionando melhor para poucos fluxos grandes e clientes bem posicionados. Já o OFDMA subdivide o próprio canal de frequência em blocos menores (Resource Units) no mesmo quadro, reduzindo o overhead de contenção para dezenas de pacotes curtos simultâneos.",
      },
    ],
  }),

  defineTopic("rd-projeto-de-cobertura-e-capacidade", {
    summary:
      "Projetar redes Wi-Fi orientadas à capacidade em alta densidade, planejando canais de 20 MHz, evitando ACI, calibrando potência, escolhendo antenas e conduzindo site surveys preditivos e de validação.",
    why: "Um projeto feito só para 'ter sinal em todos os cantos' instala dois APs no máximo de potência e falha feio no primeiro concerto do auditório Farol: centenas de clientes disputam o mesmo canal, as células se atropelam e ninguém consegue navegar mesmo com ícone de sinal cheio. Projetar por capacidade — combinando canais estreitos, antenas corretas, corte de taxas baixas e site survey real — entrega Wi-Fi previsível sob lotação.",
    subtopics: [
      {
        id: "rd-projeto-de-cobertura-e-capacidade--capacidade-vs-cobertura",
        text: "Projeto por capacidade versus projeto por cobertura: dimensionamento baseado em clientes simultâneos ativos, perfil de aplicação (áudio, vídeo, navegação) e orçamento de airtime por rádio em vez de metragem quadrada pura",
      },
      {
        id: "rd-projeto-de-cobertura-e-capacidade--largura-de-canal-20-mhz-alta-densidade",
        text: "Escolha da largura de canal: por que `20 MHz` vence `40` ou `80 MHz` em alta densidade (plateia do Farol) — mais canais não sobrepostos para reuso, menos contenção entre APs vizinhos e ganho de `+3 dB` na margem de ruído a cada divisão pela metade",
      },
      {
        id: "rd-projeto-de-cobertura-e-capacidade--cci-vs-aci",
        text: "Interferência de cocanal (CCI: APs no mesmo canal dividindo o tempo de ar de forma ordeira pelo CSMA/CA) versus interferência de canal adjacente (ACI: canais parcialmente sobrepostos, como 1 e 3 em 2,4 GHz, corrompendo quadros e disparando retransmissões)",
      },
      {
        id: "rd-projeto-de-cobertura-e-capacidade--antenas-omni-vs-direcional-auditorio",
        text: "Seleção e posicionamento de antenas: omnidirecionais montadas na horizontal em tetos de até ~4 metros versus antenas direcionais (patch) em pé-direito alto do auditório Farol ou sob assentos para confinar a célula a setores da plateia",
      },
      {
        id: "rd-projeto-de-cobertura-e-capacidade--planejamento-de-potencia-e-borda-de-celula",
        text: "Ajuste fino de potência de transmissão (Tx Power) para casar com o cliente mínimo projetado (LCNI — Least Capable, Most Important), criando células menores com borda limpa em `-67 dBm` para voz/áudio e sobreposição controlada",
      },
      {
        id: "rd-projeto-de-cobertura-e-capacidade--desabilitar-taxas-lentas-legadas",
        text: "Corte de taxas de dados baixas (`1`, `2`, `5,5` e `11 Mbps` em 2,4 GHz; `6`/`9 Mbps` quando a densidade de APs permite): encurta drasticamente o tempo de ar dos `Beacons` e encolhe a borda artificial da célula para evitar clientes distantes",
      },
      {
        id: "rd-projeto-de-cobertura-e-capacidade--ciclo-de-site-survey",
        text: "As três etapas do site survey profissional: preditivo (planta baixa com atenuação real das paredes), ativo pré-instalação (`AP-on-a-stick` testando o modelo exato no local físico) e survey de validação pós-instalação conferindo RSSI, SNR e reuso de canais",
      },
      {
        id: "rd-projeto-de-cobertura-e-capacidade--integracao-cabeadamento-vlans-e-poe",
        text: "Infraestrutura de sustentação dos APs: uplink cabeado com PoE+ (`802.3at`) ou PoE++ (`802.3bt`), portas em trunk 802.1Q separando VLAN `gerencia` (nativa ou dedicada), VLAN `sala` e VLAN `visita`",
      },
    ],
    tools: [
      "Planta baixa em escala com tabela de atenuação por material (drywall, concreto, vidro)",
      "Ferramentas de planejamento de canais e validação de RSSI/SNR por sala",
      "Switch com PoE+ e trunk 802.1Q ligando os APs às VLANs do Contratempo",
      "`iw` / scanner Wi-Fi para verificar canais vizinhos e taxas básicas anunciadas nos `Beacons`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Cisco CCNA 200-301 — Wireless Architecture e Fundamentos de Projeto",
        url: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wi-Fi Alliance — Wi-Fi Technology (canais, bandas e desempenho)",
        url: "https://www.wi-fi.org/wi-fi-macphy",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Computer Networks: A Systems Approach — Wireless Networks",
        url: "https://book.systemsapproach.org/direct/wireless.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para criticar um plano de canais e posicionamento de APs em uma planta descrita em texto, procurando APs adjacentes no mesmo canal, sobreposição excessiva em 2,4 GHz e larguras de canal incompatíveis com a densidade informada. Valide o plano conferindo o mapa de reuso.",
      prompt:
        "Revise o projeto Wi-Fi do auditório e salas anexas da unidade Farol do Contratempo.\n\nRequisitos:\n- Plateia do auditório: `[ex.: 240 pessoas em 300 m², pé-direito de 8 m, maioria com celulares 5 GHz]`\n- Salas de ensaio ao redor: `[ex.: 4 salas separadas por alvenaria]`\n- Plano atual: `[ex.: 6 APs, canais escolhidos, largura de canal e potência planejada]`\n\nAnalise e corrija:\n1. Se o plano gera ACI ou CCI severo entre APs vizinhos (incluindo o que fazer com rádios 2,4 GHz sobrando);\n2. Se a largura de canal e o tipo de antena fazem sentido para o pé-direito de 8 m;\n3. Qual taxa básica mínima recomendar e quais três métricas devo conferir no survey de validação antes da noite de estreia.",
    },
    challenge:
      "Desenhe o plano de projeto Wi-Fi do andar principal do Contratempo (auditório Farol de 20x15 m com 200 lugares e 4 salas de ensaio adjacentes). Defina o posicionamento dos APs (indicando onde usar antena direcional e onde desativar rádios 2,4 GHz redundantes), monte a matriz de canais em 2,4 GHz (só 1, 6, 11) e 5 GHz (canais de 20 MHz sem vizinhos imediatos no mesmo canal), especifique potência máxima de rádio, taxas básicas mínimas e o trunk 802.1Q no switch (`gerencia`, `sala`, `visita`). Entregue o diagrama em texto/Markdown, a planilha de canais e o roteiro do survey de validação.",
    mastery: [
      "Dimensiona células por densidade de clientes e airtime em vez de apenas área coberta.",
      "Explica por que ACI destrói mais vazão do que CCI e escolhe canais de 20 MHz em alta densidade.",
      "Seleciona antenas direcionais em pé-direito alto e desabilita taxas baixas legadas para encurtar Beacons.",
      "Descreve o papel distinto dos surveys preditivo, ativo (`AP-on-a-stick`) e de validação.",
    ],
    selfCheck: [
      {
        question:
          "Dois APs vizinhos em 2,4 GHz estão nos canais 1 e 3 para 'não ficarem no mesmo canal'. Por que isso piora a rede em comparação a colocá-los ambos no canal 1?",
        answer:
          "Os canais 1 e 3 se sobrepõem parcialmente em frequência, criando interferência de canal adjacente (ACI): um AP não decodifica o preâmbulo 802.11 do outro, não respeita o CSMA/CA e transmite por cima causando colisões reais. No mesmo canal (CCI), eles enxergam o preâmbulo e dividem o tempo de ar de forma ordeira.",
      },
      {
        question:
          "Por que em uma implantação densa com 8 APs próximos costuma-se desligar o rádio de 2,4 GHz em metade deles?",
        answer:
          "Como 2,4 GHz possui apenas três canais não sobrepostos (1, 6 e 11) e atravessa paredes com facilidade, manter todos os 8 rádios de 2,4 GHz ligados cria cocanal severo entre células vizinhas. Desligar rádios extras de 2,4 GHz (ou convertê-los em segundo rádio 5 GHz quando suportado) preserva células limpas em 5 GHz sem afogar o 2,4 GHz.",
      },
      {
        question:
          "Por que instalar um AP omnidirecional no teto de 9 metros de um auditório aberto costuma falhar sob lotação?",
        answer:
          "A essa altura, o sinal de uma antena omnidirecional se espalha por toda a plateia e todos os APs do teto enxergam uns aos outros em linha de visada direta, disputando o mesmo canal em alta potência. Antenas direcionais (patch) apontadas para setores específicos da plateia — ou montagem mais baixa — confinam cada célula e permitem reuso real de canais.",
      },
    ],
  }),

  defineTopic("rd-roaming-e-controladoras", {
    summary:
      "Garantir roaming sem corte com 802.11k/v/r, resolver clientes pegajosos (sticky clients), escolher entre arquiteturas autônoma, controladora CAPWAP e nuvem e diagnosticar falhas no ar em modo monitor.",
    why: "Um professor caminha da sala de aula até o corredor do Contratempo em uma chamada de áudio e a ligação congela por seis segundos mesmo com um AP excelente logo acima da cabeça dele. A culpa raramente é de um único ajuste mágico: o cliente decide quando trocar de AP, a reautenticação corporativa por usuário contra um servidor central (802.1X/RADIUS, detalhada no próximo tópico) demora demais sem `802.11r` e, sem captura em modo monitor, a equipe fica chutando se o problema é sinal, retry ou deauth.",
    subtopics: [
      {
        id: "rd-roaming-e-controladoras--cliente-decide-o-roaming",
        text: "Regra fundamental do roaming 802.11: quem decide quando varrer canais e migrar para outro BSSID é sempre o driver do cliente (com limiares próprios de RSSI e histerese por fabricante), e não o ponto de acesso",
      },
      {
        id: "rd-roaming-e-controladoras--sticky-client-e-limites-de-band-steering",
        text: "Síndrome do cliente pegajoso (sticky client): dispositivo que insiste num AP distante em `-82 dBm` derrubando o airtime da célula, como corrigir primeiro pelo projeto de células/taxas básicas e por que mecanismos agressivos de desconexão forçada podem piorar chamadas",
      },
      {
        id: "rd-roaming-e-controladoras--emendas-80211k-v-r",
        text: "Tríade do roaming rápido: `802.11k` (Neighbor Report entregando a lista de canais vizinhos para evitar varredura cega), `802.11v` (BSS Transition Management sugerindo gentilmente um AP melhor) e `802.11r` (Fast BSS Transition pré-negociando chaves para evitar repetir a troca completa de autenticação corporativa 802.1X/EAP contra o servidor central, detalhada no próximo tópico)",
      },
      {
        id: "rd-roaming-e-controladoras--compatibilidade-e-armadilhas-80211r",
        text: "Cuidados na ativação de `802.11r`: dispositivos IoT antigos que rejeitam `Beacons` anunciando FT, uso de modo adaptativo quando disponível ou manutenção de SSID separado para sensores legados",
      },
      {
        id: "rd-roaming-e-controladoras--arquitetura-autonoma-vs-controladora-capwap",
        text: "Modelos de gerência e plano de dados: APs autônomos (configuração caixa a caixa), controladora local (WLC) com túneis CAPWAP (RFC 5415, UDP 5246 controle e UDP 5247 dados centralizados) e modo de comutação local na filial (evitando tromboning até a matriz)",
      },
      {
        id: "rd-roaming-e-controladoras--gerencia-em-nuvem-e-plano-de-dados-local",
        text: "Arquitetura gerenciada em nuvem: plano de controle e telemetria na nuvem com encaminhamento de dados totalmente local na VLAN do switch, permitindo que o Wi-Fi da unidade Farol continue autenticando localmente se o link WAN oscilar (conforme modo de sobrevivência)",
      },
      {
        id: "rd-roaming-e-controladoras--captura-em-modo-monitor-e-radiotap",
        text: "Diagnóstico no ar (Over-the-Air) com placa em modo monitor e Wireshark: diferença entre capturar na interface comum (que só vê quadros Ethernet de dados) e o cabeçalho Radiotap expondo canal, RSSI, taxa PHY, `Retry bit` e quadros Management",
      },
      {
        id: "rd-roaming-e-controladoras--leitura-de-retries-e-tempo-de-roaming",
        text: "Métricas concretas na captura sem fio: taxa de retransmissão (`wlan.fc.retry == 1`), degraus de queda de MCS, quadros `Reassociation Request/Response`, `Deauthentication` com código de motivo (Reason Code) e medição do intervalo real entre o último quadro no AP antigo e o primeiro no novo",
      },
    ],
    tools: [
      "Wireshark com filtros `wlan.fc.retry == 1`, `wlan.fc.type_subtype == 0x02` (Reassoc) e `wlan.fixed.reason_code`",
      "`iw dev wlan0 set monitor none` / `airmon-ng` em adaptador compatível para captura OTA",
      "`tcpdump -I -i wlan0` gravando PCAP com cabeçalho Radiotap",
      "Logs de eventos de roaming no AP/controladora e no servidor central de autenticação (RADIUS, visto no próximo tópico) para correlacionar tempo de transição",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Cisco CCNA 200-301 — Arquiteturas Wireless, CAPWAP e Controladoras",
        url: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 5415 — Control And Provisioning of Wireless Access Points (CAPWAP) Protocol",
        url: "https://www.rfc-editor.org/info/rfc5415",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "IEEE Standards Association — IEEE 802.11 (802.11k, 802.11v, 802.11r)",
        url: "https://standards.ieee.org/ieee/802.11/7028/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wireshark User's Guide — Captura WLAN e filtros de exibição",
        url: "https://www.wireshark.org/docs/wsug_html/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para interpretar sequências resumidas de quadros 802.11 capturados em modo monitor (Reason Codes de Deauth, tempo entre Reassociation e a troca de chaves EAPOL (detalhada no próximo tópico)) sem colar MACs ou SSIDs confidenciais. Comprove sempre o diagnóstico conferindo os timestamps no Wireshark.",
      prompt:
        "Analise a sequência de roaming abaixo capturada no corredor do Contratempo durante uma chamada de áudio em SSID corporativo com autenticação por usuário contra servidor central (802.1X/EAP, detalhada no próximo tópico).\n\nLinha do tempo resumida (timestamps relativos, sem dados pessoais):\n[cole sequência com: tempo, quadro (Probe/Auth/Reassoc/EAP/Deauth), BSSID A ou B, RSSI e Reason Code se houver]\nRecursos ativos no SSID: `802.11k=[sim/nao]`, `802.11v=[sim/nao]`, `802.11r=[sim/nao]`\n\nResponda:\n1. Quantos milissegundos durou a interrupção e em qual etapa (varredura de canais, reautenticação EAP ou espera por resposta do AP) o tempo foi gasto;\n2. Qual emenda (k, v ou r) atacaria diretamente o gargalo observado;\n3. Quais dois filtros de exibição do Wireshark devo rodar no PCAP para checar se o problema real foi interferência (`retry`) em vez de roaming lento.",
    },
    challenge:
      "Usando um adaptador Wi-Fi compatível com modo monitor (ou analisando uma captura pública oficial de exemplo do Wireshark de quadros 802.11), abra o PCAP no Wireshark com coluna personalizada para `radiotap.dbm_antsignal` e `wlan_radio.data_rate`. Filtre quadros de gerenciamento (`wlan.fc.type == 0`), identifique um evento de associação/reassociação ou desautenticação anotando o `Reason Code`, calcule a fração de quadros com `wlan.fc.retry == 1` sobre o total de quadros de dados e redija um parecer de uma página comparando controladora CAPWAP centralizada versus encaminhamento local para a unidade Farol do Contratempo.",
    mastery: [
      "Explica por que o cliente controla o roaming e como o projeto de potência e taxas resolve sticky clients.",
      "Diferencia o papel exato de `802.11k`, `802.11v` e `802.11r` durante a troca de BSSID.",
      "Compara AP autônomo, controladora CAPWAP centralizada, comutação local e gerência em nuvem.",
      "Lê cabeçalhos Radiotap, taxa de `Retry` e `Reason Codes` em capturas 802.11 no Wireshark.",
    ],
    selfCheck: [
      {
        question:
          "Por que a emenda `802.11r` faz muito mais diferença em uma rede corporativa com autenticação centralizada por usuário (WPA3-Enterprise / 802.1X, aprofundada no próximo tópico) do que em uma rede doméstica com senha compartilhada?",
        answer:
          "Na autenticação corporativa 802.1X tradicional, toda troca de AP dispara um novo ciclo completo de autenticação (EAP) até o servidor central RADIUS (muitas vezes passando pela WAN), podendo levar centenas de milissegundos e cortar chamadas. O `802.11r` (Fast BSS Transition) deriva previamente as chaves de sessão entre os APs do mesmo domínio de mobilidade, derrubando a troca para dezenas de milissegundos.",
      },
      {
        question:
          "Qual o problema de usar túnel CAPWAP totalmente centralizado na `matriz` para os APs da unidade `farol`?",
        answer:
          "Todo pacote da VLAN `visita` ou `sala` no Farol — inclusive tráfego local para o servidor de gravação da própria unidade — viaja encapsulado pelo enlace WAN até a controladora na `matriz` e volta (efeito tromboning), consumindo banda desnecessária e derrubando o Wi-Fi local se o enlace com a matriz cair.",
      },
      {
        question:
          "Por que uma captura comum no Wireshark feita na interface Wi-Fi em modo gerenciado não mostra quadros `Beacon`, `Deauthentication` nem `Retry`?",
        answer:
          "No modo gerenciado, o firmware da placa Wi-Fi processa os quadros de controle e gerenciamento internamente e entrega ao sistema operacional apenas quadros de dados já convertidos para um cabeçalho Ethernet falso. Somente colocando a placa em modo monitor os quadros 802.11 brutos e os metadados Radiotap chegam ao Wireshark.",
      },
    ],
  }),

  defineTopic("rd-seguranca-wifi-wpa3-e-8021x", {
    summary:
      "Proteger redes sem fio com WPA3-Personal (SAE), OWE em redes abertas, WPA3-Enterprise com 802.1X/EAP-TLS + RADIUS, quadros de gerenciamento protegidos (PMF / 802.11w) e isolamento da VLAN `visita`.",
    why: "O ar não tem porta trancada nem parede impenetrável: qualquer pessoa na calçada em frente ao Contratempo recebe os mesmos quadros de rádio que os alunos lá dentro. Usar senha compartilhada única (PSK) na rede corporativa obriga a trocar a senha em dezenas de máquinas toda vez que alguém sai, além de expor o handshake antigo do WPA2 a quebra offline. Adotar WPA3-Enterprise com EAP-TLS, PMF e isolamento estrito para visitantes fecha a superfície sem fio pela raiz.",
    subtopics: [
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--wpa3-personal-sae-vs-wpa2-psk",
        text: "Evolução de WPA2-Personal para WPA3-Personal: substituição da derivação estática da PMK via PSK (que expunha o 4-way handshake do WPA2 a quebra offline) pela autenticação interativa SAE (Simultaneous Authentication of Equals / protocolo Dragonfly), gerando uma PMK única por sessão com sigilo direto (forward secrecy) antes do 4-way handshake",
      },
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--owe-enhanced-open-em-redes-publicas",
        text: "OWE (Opportunistic Wireless Encryption / Wi-Fi Enhanced Open, RFC 8110): cifragem individualizada via Diffie-Hellman sem exigir senha do usuário, protegendo a plateia do auditório Farol contra escuta passiva em redes abertas",
      },
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--wpa3-enterprise-8021x-e-eap",
        text: "WPA3-Enterprise sobre IEEE 802.1X e framework EAP (RFC 3748): cada pessoa ou dispositivo autentica com identidade própria e recebe chaves únicas de sessão, eliminando senhas compartilhadas na VLAN `sala` do Contratempo",
      },
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--eap-tls-vs-peap-mschapv2",
        text: "Comparação de métodos EAP: EAP-TLS (autenticação mútua por certificados X.509 no servidor e no cliente, imune a phishing por AP falso) versus PEAP-MSCHAPv2 (dependente de senha e altamente arriscado se o cliente não validar o certificado e o domínio do servidor RADIUS)",
      },
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--radius-e-autorizacao-dinamica",
        text: "Papel do servidor RADIUS (RFC 2865, como FreeRADIUS): troca `Access-Request`, `Access-Challenge` e `Access-Accept`/`Access-Reject` sobre UDP 1812 (com segredo compartilhado entre AP e RADIUS fora de arquivos públicos) devolvendo atributos de VLAN dinâmica",
      },
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--pmf-80211w-contra-desautenticacao",
        text: "PMF (Protected Management Frames, IEEE 802.11w), obrigatório no WPA3: assinatura criptográfica de quadros `Deauthentication` e `Disassociation`, barrando desconexões forjadas no ar sem depender de controle físico do espectro",
      },
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--modo-transicao-wpa2-wpa3-e-riscos",
        text: "Cuidados ao usar modo de transição WPA2/WPA3 no mesmo SSID: embora mantenha clientes antigos conectando, permite downgrade para WPA2 em clientes que não impõem WPA3-only e obriga PMF como opcional em vez de exigido",
      },
      {
        id: "rd-seguranca-wifi-wpa3-e-8021x--isolamento-da-vlan-visita",
        text: "Defesa em profundidade para convidados no Contratempo: SSID dedicado mapeado para a VLAN 20 `visita`, `client isolation` (bloqueando tráfego direto entre celulares no mesmo AP), limite de banda por estação e firewall impedindo acesso às VLANs `sala`, `gerencia` e `midia`",
      },
    ],
    tools: [
      "FreeRADIUS em laboratório Linux (`freeradius -X` em modo depuração para ler EAP/RADIUS)",
      "`eapol_test` (do projeto `wpa_supplicant`) simulando autenticação EAP-TLS contra o RADIUS sem precisar de hardware de rádio",
      "OpenSSL para emitir certificados de teste de uma CA interna de laboratório (`contratempo.example`)",
      "Wireshark com filtros `eap`, `radius` e `wlan.rsn.capabilities.mfpr == 1` (PMF exigido)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Wi-Fi Alliance — Wi-Fi Security (WPA3-Personal, WPA3-Enterprise e Enhanced Open)",
        url: "https://www.wi-fi.org/wi-fi-macphy",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 3748 — Extensible Authentication Protocol (EAP)",
        url: "https://www.rfc-editor.org/info/rfc3748",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 2865 — Remote Authentication Dial In User Service (RADIUS)",
        url: "https://www.rfc-editor.org/info/rfc2865",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "IEEE Standards Association — IEEE 802.11 (PMF 802.11w e RSN)",
        url: "https://standards.ieee.org/ieee/802.11/7028/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a política de segurança dos SSIDs (comparando WPA3-Enterprise, OWE e modo de transição) e validar atributos RADIUS de atribuição de VLAN, sem jamais colar chaves privadas, certificados reais ou segredos compartilhados. Prove a autenticação rodando `eapol_test` no laboratório.",
      prompt:
        "Revise a arquitetura de segurança sem fio do conservatório Contratempo, que terá três perfis de acesso: equipe/professores (VLAN 10 `sala`), visitantes/plateia (VLAN 20 `visita`) e instrumentos/mesas Wi-Fi legadas sem suporte a EAP-TLS (VLAN 40 `midia`).\n\nProposta inicial:\n- SSID corporativo: [ex.: WPA3-Enterprise EAP-TLS com FreeRADIUS e PMF obrigatório]\n- SSID visitantes: [ex.: OWE ou portal com client isolation]\n- SSID mídia: [descreva proposta]\n\nAvalie defensivamente:\n1. Como impedir que um notebook corporativo aceite um AP falso imitando o SSID do Contratempo;\n2. Quais atributos RADIUS (RFC 2868) retornam a VLAN dinâmica no `Access-Accept` e o que acontece se um certificado de cliente for revogado;\n3. Que camadas de isolamento protegem a rede interna contra um dispositivo comprometido na VLAN `visita` ou `midia`.",
    },
    challenge:
      "Em laboratório Linux local (sem hardware Wi-Fi extra), crie uma CA de teste com OpenSSL para `contratempo.example`, emita certificado para o servidor RADIUS e para um cliente de teste, suba o FreeRADIUS em modo `freeradius -X` e valide o fluxo completo EAP-TLS usando `eapol_test` apontando para o servidor local (mantendo o segredo de laboratório em arquivo restrito `chmod 600` fora de qualquer repositório). Em seguida, revogue o certificado do cliente na CRL, repita o `eapol_test` provando o `Access-Reject` e entregue os trechos sanitizados da troca `Access-Request`/`Challenge`/`Accept` e `Reject`.",
    mastery: [
      "Explica como SAE (WPA3-Personal), OWE e PMF (802.11w) corrigem falhas clássicas do WPA2.",
      "Justifica por que EAP-TLS supera PEAP-MSCHAPv2 em redes corporativas e exige validação do certificado do servidor.",
      "Acompanha e depura trocas EAP/RADIUS (`Access-Request`, `Challenge`, `Accept`/`Reject`) usando `eapol_test` e `freeradius -X`.",
      "Desenha uma VLAN `visita` isolada combinando client isolation, segmentação 802.1Q e firewall de borda.",
    ],
    selfCheck: [
      {
        question:
          "Por que o WPA3-Personal com SAE resiste à captura passiva do handshake seguida de tentativa offline de senhas em GPU?",
        answer:
          "No WPA2-PSK, quem captura o 4-way handshake consegue testar milhões de senhas offline sem conversar novamente com o AP. No WPA3-SAE (Dragonfly), a chave de sessão nasce de uma troca interativa de conhecimento zero: cada tentativa de senha exige interagir em tempo real com o AP, tornando ataques offline impraticáveis.",
      },
      {
        question:
          "Em uma rede 802.1X com PEAP, por que marcar 'não validar certificado do servidor' no cliente cria um risco grave mesmo usando criptografia WPA3?",
        answer:
          "Sem validar a CA e o nome do servidor RADIUS, o cliente aceita fechar o túnel TLS com um ponto de acesso falso anunciando o mesmo SSID, entregando o desafio MSCHAPv2 ou credenciais ao equipamento intruso. No EAP-TLS bem configurado com validação estrita de CA e nome, o cliente rejeita o AP falso antes de concluir a autenticação.",
      },
      {
        question:
          "Por que ativar apenas WPA3-Personal ou OWE no SSID de visitantes não dispensa o `client isolation` e regras de firewall na VLAN 20 `visita`?",
        answer:
          "A criptografia no ar protege os quadros contra quem está fora da rede, mas dentro da mesma VLAN todos os visitantes compartilham o domínio de camada 2 e podem alcançar endereços internos se o roteamento não for bloqueado. O `client isolation` impede comunicação direta entre dispositivos da plateia e o firewall bloqueia a passagem da VLAN `visita` para `sala`, `gerencia` e `midia`.",
      },
    ],
  }),
];
