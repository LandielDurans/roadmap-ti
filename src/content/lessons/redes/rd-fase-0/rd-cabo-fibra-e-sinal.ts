import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "rd-cabo-fibra-e-sinal",
  opening:
    "No auditório `farol`, o novo cabo que liga o palco ao rack passa encostado nos refletores de iluminação. A porta do comutador acende em verde, mas a gravação que deveria correr a 100 Mbps arrasta-se a menos de 2 Mbps enquanto os contadores de erro sobem sem parar. Ao mesmo tempo, o conservatório precisa ligar `matriz` e `olaria` por 14 km de fibra externa sem estourar o orçamento óptico. O que realmente limita um cabo de cobre, uma fibra óptica e a negociação da porta física?",
  goal: "No fim você escolhe entre par trançado de cobre e fibra monomodo ou multimodo, calcula o orçamento óptico em dB e dBm, diagnostica duplex mismatch e contadores de erro físico e planeja alimentação PoE dentro do limite de 100 metros.",
  chapters: [
    {
      id: "par-trancado-e-t568",
      title: "Par trançado de cobre, limite de 100 m e padrões T568A/B",
      covers: [
        "rd-cabo-fibra-e-sinal--par-trancado-categorias",
        "rd-cabo-fibra-e-sinal--padroes-t568a-t568b",
      ],
      blocks: [
        {
          k: "texto",
          text: "O cabo de rede mais comum dentro de salas de aula e escritórios é o par trançado de cobre UTP (Unshielded Twisted Pair, par trançado sem blindagem). Os oito fios internos são agrupados em quatro pares e trançados com passos diferentes de propósito: a trança faz o ruído eletromagnético atingir os dois fios do par de forma quase idêntica, permitindo ao receptor cancelar boa parte da interferência.",
        },
        {
          k: "tabela",
          caption: "Categorias de par trançado Ethernet e limites práticos de canal",
          head: ["Categoria", "Taxa típica", "Alcance de canal", "Observação de projeto"],
          rows: [
            ["Cat5e", "1 Gbps", "Até 100 m", "Atende estações comuns e pontos de acesso Gigabit"],
            [
              "Cat6",
              "1 Gbps (100 m) / 10 Gbps (até ~55 m)",
              "55 m em 10G",
              "Sofre mais em feixes densos de cabos a 10 Gbps",
            ],
            [
              "Cat6A",
              "10 Gbps",
              "Até 100 m",
              "90 m de cabo fixo mais até 10 m de cordões de manobra",
            ],
          ],
        },
        {
          k: "texto",
          text: "O limite de 100 metros do canal de cobre divide-se em 90 metros de cabeamento permanente na parede ou eletrocalha mais até 10 metros somados de cordões (patch cords) nas duas pontas. Passar de 100 metros degrada o sinal elétrico e faz a porta cair de velocidade ou acumular erros.",
        },
        {
          k: "texto",
          text: "Na ponta do conector RJ45, a ordem das cores segue os padrões TIA/EIA T568A ou T568B. A única diferença entre eles é a troca de posição entre o par verde e o par laranja. Usar o mesmo padrão nas duas pontas produz um cabo direto. Placas Gigabit modernas trazem Auto-MDIX, que detecta e ajusta transmissão e recepção sozinho; mesmo assim, nunca se pode dividir um par trançado em pinos errados (split pair), pois isso destrói o cancelamento de ruído mesmo quando o testador simples acusa continuidade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-categoria-75m-10g",
            kind: "quiz",
            level: "aquecimento",
            title: "Qual cabo cobre 75 metros a 10 Gbps com segurança?",
            prompt:
              "Na `matriz` do Contratempo, o estúdio de gravação fica a 75 metros de cabo do rack principal e precisa de enlace estável de 10 Gbps em cobre. Qual categoria atende esse trecho dentro da norma?",
            options: [
              {
                text: "Cat6A, que garante 10 Gbps nos 100 metros completos do canal.",
                correct: true,
                feedback:
                  "Correto: Cat6A suporta 10 Gbps até 100 metros (90 m fixo + 10 m de cordões), cobrindo os 75 metros com folga.",
              },
              {
                text: "Cat5e, porque todo cabo de cobre entrega 10 Gbps até 100 metros.",
                correct: false,
                feedback: "Cat5e é homologado para 1 Gbps até 100 metros, não para 10 Gbps.",
              },
              {
                text: "Cat6, porque entrega 10 Gbps garantidos até 150 metros.",
                correct: false,
                feedback:
                  "O limite do canal de cobre é 100 metros, e em 10 Gbps o Cat6 cai para cerca de 55 metros em ambiente sem ruído severo.",
              },
              {
                text: "Qualquer cabo com conector RJ45, desde que montado em T568B.",
                correct: false,
                feedback:
                  "T568B define apenas a ordem das cores nos pinos; a capacidade em 10 Gbps depende da categoria e construção do cabo.",
              },
            ],
            hints: ["Compare o alcance em 10 Gbps de Cat6 (~55 m) com o de Cat6A (100 m)."],
            explain:
              "Quando o trecho em 10 Gbps passa de 55 metros (ou corre perto de fontes de interferência), Cat6A é a escolha segura em cobre; se houver interferência elétrica forte ou distância acima de 100 m, migra-se para fibra.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-cobre-e-pinagem",
            kind: "lacunas",
            level: "aquecimento",
            title: "Complete as regras do cabeamento metálico",
            prompt: "Preencha as quatro lacunas sobre cabeamento de par trançado Ethernet.",
            lang: "texto",
            template:
              "1. O limite maximo de um canal de par trancado Ethernet e de {{1}} metros (90 m de cabo fixo mais ate 10 m de cordoes).\n2. A unica diferenca entre T568A e T568B e a troca entre o par verde e o par {{2}}.\n3. O recurso das placas modernas que ajusta transmissao e recepcao automaticamente chama-se {{3}}.\n4. Os pares de fios sao trancados para cancelar interferencia {{4}}.",
            blanks: [
              { accept: ["100"], ignoreCase: true },
              { accept: ["laranja"], ignoreCase: true },
              { accept: ["Auto-MDIX", "MDIX"], ignoreCase: true },
              { accept: ["eletromagnetica", "eletromagnética"], ignoreCase: true },
            ],
            hints: [
              "A lacuna 1 é o limite clássico de distância do cobre em metros.",
              "A lacuna 3 é o recurso de detecção automática de pinos TX/RX.",
            ],
            explain:
              "Respeitar os 100 metros, manter o pareamento correto das tranças e padronizar T568A ou T568B em todo o prédio elimina a maior parte dos defeitos intermitentes em L1.",
          },
        },
      ],
    },
    {
      id: "fibra-conectores-e-modulos",
      title: "Fibra óptica, conectores LC/SC e módulos transceptores",
      covers: [
        "rd-cabo-fibra-e-sinal--fibra-monomodo-versus-multimodo",
        "rd-cabo-fibra-e-sinal--conectores-e-transceptores",
      ],
      blocks: [
        {
          k: "texto",
          text: "Acima de 100 metros, em áreas externas sujeitas a descargas elétricas ou perto de cabos de alta potência de palco, entra a fibra óptica. Como ela transporta pulsos de luz dentro de um filamento de vidro, é imune a interferência eletromagnética e alcança dezenas de quilômetros.",
        },
        {
          k: "comparacao",
          left: {
            title: "Fibra multimodo (OM3, OM4, OM5)",
            verdict: "neutro",
            text: "Núcleo largo de 50 micrômetros (capa azul-turquesa ou violeta). Usa fontes ópticas VCSEL mais simples para dezenas ou centenas de metros dentro do mesmo prédio (por exemplo, até 300 m ou 400 m em 10 Gbps com OM4).",
          },
          right: {
            title: "Fibra monomodo (OS2)",
            verdict: "neutro",
            text: "Núcleo fino de 9 micrômetros (capa amarela). Usa laser para alcançar quilômetros com pouquíssima dispersão, ideal para ligar `matriz`, `olaria` e `farol` no anel externo do Contratempo.",
          },
        },
        {
          k: "texto",
          text: "Nas pontas da fibra, dois conectores dominam salas técnicas: o LC (compacto, com trava parecida com um mini RJ45, padrão nos transceptores modernos) e o SC (quadrado, de encaixe direto, frequente em painéis de distribuição e acessos de operadora). Além do formato, o polimento da ponta de cerâmica precisa combinar: conectores azuis têm polimento UPC (Ultra Physical Contact, face reta levemente curva) e conectores verdes têm polimento APC (Angled Physical Contact, face cortada em 8 graus para reduzir reflexão). Nunca encaixe um conector verde APC em um acoplador azul UPC, pois a fenda de ar derruba o sinal e pode lascar a cerâmica.",
        },
        {
          k: "texto",
          text: "Os comutadores e roteadores modernos usam gaiolas vazias onde encaixamos módulos transceptores trocáveis conforme a velocidade e a fibra: SFP para 1 Gbps, SFP+ para 10 Gbps e QSFP28 para 100 Gbps. Assim, o mesmo equipamento aceita fibra curta multimodo numa porta e fibra longa monomodo na porta ao lado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-modulos-e-fibras",
            kind: "associar",
            level: "aquecimento",
            title: "Combine o componente óptico com seu papel",
            prompt: "Relacione cada fibra ou módulo transceptor à característica técnica correta.",
            pairs: [
              {
                left: "Fibra OS2 (monomodo)",
                right: "Núcleo de 9 micrômetros para quilômetros entre unidades",
              },
              {
                left: "Fibra OM4 (multimodo)",
                right: "Núcleo de 50 micrômetros para centenas de metros dentro do prédio",
              },
              { left: "Módulo SFP+", right: "Transceptor encaixável voltado para 10 Gbps" },
              { left: "Módulo QSFP28", right: "Transceptor encaixável voltado para 100 Gbps" },
            ],
            hints: [
              "SFP atende 1 Gbps, SFP+ sobe para 10 Gbps e QSFP28 entrega 100 Gbps.",
              "Monomodo (OS2) tem núcleo bem mais fino (9 micrômetros) que multimodo (50 micrômetros).",
            ],
            explain:
              "Escolher o par correto de fibra e transceptor garante que o comprimento de onda e o tipo de núcleo combinem nas duas pontas do enlace.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-upc-versus-apc",
            kind: "quiz",
            level: "pratica",
            title: "Por que nunca misturar ponta verde (APC) com ponta azul (UPC)?",
            prompt:
              "Durante uma manutenção na sala técnica da `olaria`, sobra apenas um cordão óptico de ponta verde (APC) para ligar em um painel de acopladores azuis (UPC). O que acontece se alguém forçar o encaixe?",
            options: [
              {
                text: "A face angulada do APC contra a face reta do UPC cria fenda de ar e eleva a perda.",
                correct: true,
                feedback:
                  "Exato: os polimentos têm geometrias incompatíveis; o encaixe gera perda severa de sinal e risco mecânico no ferrolho.",
              },
              {
                text: "A conexão funciona normalmente, mas cai de 10 Gbps para 1 Gbps.",
                correct: false,
                feedback:
                  "Não há negociação de queda graciosa para polimento incompatível: a perda óptica pode impedir o link de subir e danificar os conectores.",
              },
              {
                text: "O cabo funciona apenas em half-duplex porque a cor verde indica sentido único.",
                correct: false,
                feedback: "A cor verde identifica o polimento angular APC, não o modo de duplex.",
              },
              {
                text: "Nada de errado acontece, pois verde e azul são apenas cores estéticas de fabricantes.",
                correct: false,
                feedback:
                  "Na fibra óptica, azul (UPC) e verde (APC) seguem convenção técnica rígida de polimento da face do conector.",
              },
            ],
            hints: [
              "Lembre da diferença geométrica entre a face reta do UPC e a face angulada em 8 graus do APC.",
            ],
            explain:
              "Conferir tipo de fibra, polimento (UPC com UPC, APC com APC) e limpeza da ponta antes de plugar evita horas procurando um defeito que nasceu na mão de quem instalou o cordão.",
          },
        },
      ],
    },
    {
      id: "orcamento-optico",
      title: "Atenuação em dB e orçamento óptico em dBm",
      covers: ["rd-cabo-fibra-e-sinal--atenuacao-e-orcamento-optico"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo no vidro puro da fibra, a luz perde intensidade ao longo da distância e a cada conexão física no caminho. Essa perda chama-se atenuação e é medida em decibéis (`dB`), uma unidade relativa. Já a potência absoluta de luz emitida pelo transmissor ou recebida pelo detector é medida em `dBm` (decibéis relativos a 1 miliwatt).",
        },
        {
          k: "texto",
          text: "O orçamento óptico de um par de transceptores é a diferença entre a potência mínima de transmissão e a sensibilidade mínima de recepção. Por exemplo, se um módulo SFP+ emite `-3 dBm` e o receptor do outro lado exige pelo menos `-18 dBm` para entender os bits sem erro, o orçamento óptico é `(-3) - (-18) = 15 dB`. Toda a perda somada da fibra, dos pares de conectores e das emendas precisa caber dentro desses `15 dB`, deixando ainda uma margem de segurança (costuma-se reservar pelo menos `2 dB` para envelhecimento e reparos futuros).",
        },
        {
          k: "texto",
          text: "Veja a conta no trecho inventado de `14 km` entre `matriz` e `olaria` em fibra monomodo OS2: assumindo `0,35 dB/km` na fibra (`14 * 0,35 = 4,9 dB`), `4` pares de conectores a `0,5 dB` cada (`2,0 dB`) e `4` emendas de fusão a `0,1 dB` cada (`0,4 dB`), a perda total é `7,3 dB`. Se o par de módulos SFP+ tem orçamento de `10 dB`, sobra uma folga de `2,7 dB`, fechando o enlace acima da margem de `2 dB`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-perda-total-14km",
            kind: "numero",
            level: "aquecimento",
            title: "Some a perda óptica de um enlace de 10 km",
            prompt:
              "Um enlace óptico inventado no Contratempo tem 10 km de fibra monomodo com atenuação de 0,35 dB/km, 4 pares de conectores perdendo 0,5 dB cada e 5 emendas perdendo 0,1 dB cada. Qual é a perda total do enlace em dB?",
            answer: 6,
            tolerance: 0.01,
            unit: "dB",
            hints: [
              "Multiplique cada quantidade pela sua perda unitária: `10 * 0,35`, `4 * 0,5` e `5 * 0,1`.",
              "Some as três parcelas: `3,5 + 2,0 + 0,5`.",
            ],
            explain:
              "A fibra consome 3,5 dB, os conectores 2,0 dB e as emendas 0,5 dB, totalizando 6,0 dB de atenuação.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-calcular-orcamento-optico",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Valide o orçamento óptico de um enlace do Contratempo",
            prompt:
              'Complete `avaliar_enlace_optico(tx_dbm, rx_sens_dbm, distancia_km, aten_por_km, pares_conectores, emendas, perda_conector=0.5, perda_emenda=0.1, margem_min_db=2.0)`:\n- `orcamento_db = round(tx_dbm - rx_sens_dbm, 2)`\n- `perda_total_db = round(distancia_km * aten_por_km + pares_conectores * perda_conector + emendas * perda_emenda, 2)`\n- `rx_estimado_dbm = round(tx_dbm - perda_total_db, 2)`\n- `folga_db = round((tx_dbm - rx_sens_dbm) - (distancia_km * aten_por_km + pares_conectores * perda_conector + emendas * perda_emenda), 2)`\n- `status`: `"ok"` se `folga_db >= margem_min_db`, `"alerta"` se `0 <= folga_db < margem_min_db`, e `"falha"` se `folga_db < 0`.\n- Devolva o dicionário com essas cinco chaves.',
            starter: `def avaliar_enlace_optico(
    tx_dbm,
    rx_sens_dbm,
    distancia_km,
    aten_por_km,
    pares_conectores,
    emendas,
    perda_conector=0.5,
    perda_emenda=0.1,
    margem_min_db=2.0,
):
    orcamento = tx_dbm - rx_sens_dbm
    perda = distancia_km * aten_por_km
    folga = orcamento - perda
    return {
        "orcamento_db": round(orcamento, 2),
        "perda_total_db": round(perda, 2),
        "rx_estimado_dbm": round(tx_dbm - perda, 2),
        "folga_db": round(folga, 2),
        "status": "ok",
    }


print(avaliar_enlace_optico(-3.0, -13.0, 14, 0.35, 4, 4))
`,
            solution: `def avaliar_enlace_optico(
    tx_dbm,
    rx_sens_dbm,
    distancia_km,
    aten_por_km,
    pares_conectores,
    emendas,
    perda_conector=0.5,
    perda_emenda=0.1,
    margem_min_db=2.0,
):
    orcamento = tx_dbm - rx_sens_dbm
    perda = (
        distancia_km * aten_por_km
        + pares_conectores * perda_conector
        + emendas * perda_emenda
    )
    rx_estimado = tx_dbm - perda
    folga = round(orcamento - perda, 2)
    if folga >= margem_min_db:
        status = "ok"
    elif folga >= 0:
        status = "alerta"
    else:
        status = "falha"
    return {
        "orcamento_db": round(orcamento, 2),
        "perda_total_db": round(perda, 2),
        "rx_estimado_dbm": round(rx_estimado, 2),
        "folga_db": folga,
        "status": status,
    }


print(avaliar_enlace_optico(-3.0, -13.0, 14, 0.35, 4, 4))
`,
            tests: [
              {
                name: "enlace matriz-olaria de 14 km fecha com folga de 2,7 dB (ok)",
                hint: "Some fibra (`14 * 0.35`), conectores (`4 * 0.5`) e emendas (`4 * 0.1`) para chegar a `7.3` dB.",
                expr: "avaliar_enlace_optico(-3.0, -13.0, 14, 0.35, 4, 4)",
                expect:
                  "{'orcamento_db': 10.0, 'perda_total_db': 7.3, 'rx_estimado_dbm': -10.3, 'folga_db': 2.7, 'status': 'ok'}",
              },
              {
                name: "folga positiva abaixo da margem mínima entra em alerta",
                hint: "Quando `0 <= folga_db < margem_min_db`, o enlace sobe no limite mas precisa de status `alerta`.",
                expr: "avaliar_enlace_optico(-3.0, -13.0, 20, 0.35, 4, 4)",
                expect:
                  "{'orcamento_db': 10.0, 'perda_total_db': 9.4, 'rx_estimado_dbm': -12.4, 'folga_db': 0.6, 'status': 'alerta'}",
              },
              {
                name: "perda maior que o orçamento resulta em falha",
                expr: "avaliar_enlace_optico(-3.0, -13.0, 25, 0.35, 4, 4)",
                expect:
                  "{'orcamento_db': 10.0, 'perda_total_db': 11.15, 'rx_estimado_dbm': -14.15, 'folga_db': -1.15, 'status': 'falha'}",
              },
              {
                name: "folga exatamente igual à margem mínima é aceita como ok",
                expr: "avaliar_enlace_optico(-2.0, -12.0, 20, 0.3, 4, 0, margem_min_db=2.0)",
                expect:
                  "{'orcamento_db': 10.0, 'perda_total_db': 8.0, 'rx_estimado_dbm': -10.0, 'folga_db': 2.0, 'status': 'ok'}",
              },
            ],
            hints: [
              "Inclua `pares_conectores * perda_conector + emendas * perda_emenda` na perda total.",
              "Compare `folga` com `margem_min_db` usando `>=` para o limite exato ser `ok`.",
            ],
            explain:
              "Separar `ok`, `alerta` e `falha` evita aprovar enlaces que sobem na bancada limpa mas caem na primeira chuva ou após uma emenda de reparo na rua.",
          },
        },
      ],
    },
    {
      id: "duplex-e-contadores-fisicos",
      title: "Duplex, autonegociação e leitura de contadores físicos",
      covers: [
        "rd-cabo-fibra-e-sinal--duplex-e-autonegociacao",
        "rd-cabo-fibra-e-sinal--contadores-de-erro-fisico",
      ],
      blocks: [
        {
          k: "texto",
          text: "No modo half-duplex, uma ponta só pode falar quando a outra está em silêncio, como um rádio comunicador. No modo full-duplex, padrão nas redes modernas com comutadores, ambas as pontas transmitem e recebem ao mesmo tempo sem colisões. A norma IEEE 802.3 inclui autonegociação para que as duas pontas combinem automaticamente a maior velocidade comum e o modo full-duplex.",
        },
        {
          k: "texto",
          text: "Um erro caro acontece quando alguém trava manualmente uma porta do comutador em `100 Mbps full-duplex` (desligando a autonegociação) e deixa o computador na outra ponta em `auto`. Sem receber os pulsos de autonegociação do comutador, o computador detecta a velocidade de `100 Mbps`, mas pela norma é obrigado a assumir `half-duplex`. Nasce assim o duplex mismatch: o link acende verde, abre textos pequenos, mas assim que os dois lados falam juntos surgem colisões tardias e a vazão despenca para uma fração mínima.",
        },
        {
          k: "texto",
          text: "Quando a camada física sofre com cabo ruim, conector sujo ou duplex desalinhado, a interface do sistema operacional denuncia o sintoma nos contadores de erro:",
        },
        {
          k: "tabela",
          caption: "Contadores de erro físico e o que cada um costuma denunciar",
          head: ["Contador", "Significado", "Pista física típica"],
          rows: [
            [
              "CRC / FCS errors",
              "Quadros cujo verificador final não bateu",
              "Cabo danificado, interferência eletromagnética ou fibra suja/atenuada",
            ],
            [
              "Runts",
              "Quadros menores que o mínimo Ethernet de 64 bytes",
              "Colisões, duplex mismatch ou cabo com defeito severo",
            ],
            [
              "Giants",
              "Quadros acima do tamanho máximo aceito pela porta",
              "MTU maior configurado na ponta vizinha (por exemplo Jumbo Frames)",
            ],
            [
              "Late collisions",
              "Colisões detectadas depois do início do quadro",
              "Forte indício de duplex mismatch ou cabo além do limite",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Onde ler esses contadores no Linux",
          text: "No Linux (e no Ubuntu dentro do WSL), `ip -s link show` exibe os contadores RX/TX de erros, descartes e colisões da interface em segundos, e `ethtool <interface>` mostra velocidade e duplex negociados. Esses comandos não existem no PowerShell puro do Windows, onde o equivalente básico é `Get-NetAdapterStatistics`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-duplex-mismatch",
            kind: "quiz",
            level: "pratica",
            title: "Por que a porta de 100 Mbps caiu para menos de 2 Mbps?",
            prompt:
              "Uma estação do Contratempo está em autonegociação e foi ligada a uma porta de switch fixada manualmente em `100 Mbps full-duplex`. O link acende normal, mas transferências grandes ficam abaixo de 2 Mbps com colisões tardias. Qual é a causa direta?",
            options: [
              {
                text: "Duplex mismatch: estação em half-duplex contra switch em full-duplex.",
                correct: true,
                feedback:
                  "Exato: o switch transmite sem escutar, a estação interpreta isso como colisão tardia e descarta quadros sem parar. Deixar ambos em autonegociação resolve o problema.",
              },
              {
                text: "O cabo Cat6A não suporta full-duplex em 100 Mbps.",
                correct: false,
                feedback:
                  "Cat5e, Cat6 e Cat6A suportam perfeitamente 100 Mbps e 1 Gbps em full-duplex.",
              },
              {
                text: "A estação entrou em modo PoE e reservou 98 por cento da banda para energia.",
                correct: false,
                feedback:
                  "PoE envia energia elétrica nos pares de cobre sem consumir largura de banda de dados.",
              },
              {
                text: "O roteador reduziu o TTL para 2 porque o cabo passou de 50 metros.",
                correct: false,
                feedback:
                  "TTL é um campo de camada 3 descontado apenas por roteadores e não tem relação com comprimento de cabo ou colisões.",
              },
            ],
            hints: [
              "Lembre do que a norma IEEE 802.3 manda uma porta em `auto` fazer quando não recebe pulsos de negociação da outra ponta.",
            ],
            explain:
              "A regra de ouro em Ethernet moderno é deixar autonegociação ativada nas duas pontas (em 1 Gbps e acima ela é inclusive parte obrigatória do padrão em cobre).",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "rd-cf-diagnosticar-porta-l1",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Diagnostique alertas físicos de uma interface",
            prompt:
              'Complete `diagnosticar_porta(lado_a, lado_b, contadores)`:\n- `lado_a` e `lado_b` podem ser `"auto"`, `"100-full"`, `"100-half"` ou `"1000-full"`.\n- `contadores` é um dicionário com chaves opcionais `"crc"`, `"runts"`, `"giants"` e `"late_collisions"` (trate chave ausente como `0`).\n- Monte uma lista de alertas sem duplicatas, ordenada alfabeticamente:\n  - Adicione `"duplex-mismatch"` se um lado for `"auto"` e o outro terminar com `"-full"` (ex.: `"100-full"` ou `"1000-full"`), OU se um lado terminar com `"-full"` e o outro terminar com `"-half"`.\n  - Adicione `"erro-cabo-ou-conector"` se `crc > 0` ou `runts > 0`.\n  - Adicione `"mtu-excedido"` se `giants > 0`.\n  - Adicione `"colisao-tardia"` se `late_collisions > 0`.\n- Se nenhum alerta for disparado, devolva `["saudavel"]`.',
            starter: `def diagnosticar_porta(lado_a, lado_b, contadores):
    alertas = []
    if contadores.get("crc", 0) > 0:
        alertas.append("erro-cabo-ou-conector")
    return alertas or ["saudavel"]


print(diagnosticar_porta("auto", "100-full", {"crc": 0, "late_collisions": 18}))
`,
            solution: `def diagnosticar_porta(lado_a, lado_b, contadores):
    alertas = set()
    pares = (lado_a, lado_b)
    if ("auto" in pares and any(x.endswith("-full") for x in pares)) or (
        any(x.endswith("-full") for x in pares) and any(x.endswith("-half") for x in pares)
    ):
        alertas.add("duplex-mismatch")
    if contadores.get("crc", 0) > 0 or contadores.get("runts", 0) > 0:
        alertas.add("erro-cabo-ou-conector")
    if contadores.get("giants", 0) > 0:
        alertas.add("mtu-excedido")
    if contadores.get("late_collisions", 0) > 0:
        alertas.add("colisao-tardia")
    if not alertas:
        return ["saudavel"]
    return sorted(alertas)


print(diagnosticar_porta("auto", "100-full", {"crc": 0, "late_collisions": 18}))
`,
            tests: [
              {
                name: "detecta duplex mismatch entre auto e 100-full junto com colisão tardia",
                hint: 'Verifique nos dois sentidos: `(lado_a, lado_b)` pode vir como `("auto", "100-full")` ou `("100-full", "auto")`.',
                expr: 'diagnosticar_porta("auto", "100-full", {"late_collisions": 18})',
                expect: "['colisao-tardia', 'duplex-mismatch']",
              },
              {
                name: "detecta duplex mismatch entre 100-full e 100-half",
                expr: 'diagnosticar_porta("100-full", "100-half", {})',
                expect: "['duplex-mismatch']",
              },
              {
                name: "não repete erro-cabo-ou-conector quando crc e runts são ambos maiores que zero",
                expr: 'diagnosticar_porta("auto", "auto", {"crc": 5, "runts": 3, "giants": 2})',
                expect: "['erro-cabo-ou-conector', 'mtu-excedido']",
              },
              {
                name: "auto com auto e contadores zerados devolve saudavel",
                expr: 'diagnosticar_porta("auto", "auto", {"crc": 0, "runts": 0, "giants": 0, "late_collisions": 0})',
                expect: "['saudavel']",
              },
            ],
            hints: [
              "Use um `set()` para evitar duplicatas quando `crc > 0` e `runts > 0` ocorrem juntos, e devolva `sorted(alertas)`.",
              'Use `contadores.get("chave", 0)` para não falhar quando alguma chave não vier no dicionário.',
            ],
            explain:
              "Cruzar o modo de negociação das duas pontas com os contadores da placa transforma números soltos em hipóteses concretas de camada física.",
          },
        },
      ],
    },
    {
      id: "alimentacao-poe",
      title: "Energia pelo cabo de rede: PoE na prática",
      covers: ["rd-cabo-fibra-e-sinal--poe-basico"],
      blocks: [
        {
          k: "texto",
          text: "No teto do auditório `farol` e nos corredores da `matriz`, instalar tomadas elétricas ao lado de cada ponto de acesso Wi-Fi, câmera ou telefone IP encarece e complica a obra. O padrão PoE (Power over Ethernet, família IEEE 802.3af, 802.3at e 802.3bt) resolve isso levando energia elétrica de baixa tensão pelo mesmo cabo de par trançado de cobre que transporta os dados.",
        },
        {
          k: "texto",
          text: "Antes de energizar o cabo, o comutador PoE faz uma detecção segura de resistência e negocia a classe de potência com o equipamento conectado. Se você plugar um notebook comum que não usa PoE naquela porta, o comutador percebe e envia apenas dados, sem queimar a placa de rede.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Fibra óptica não conduz PoE",
          text: "Como a fibra óptica é feita de vidro e transporta luz, ela não conduz corrente elétrica de PoE. Pontos alimentados por PoE precisam usar par trançado de cobre dentro do limite de 100 metros (ou usar alimentação elétrica local ao lado do conversor óptico).",
        },
      ],
    },
  ],
  challenge: {
    id: "rd-cf-planejador-enlaces-contratempo",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Planeje os meios físicos dos novos enlaces do Contratempo",
    prompt:
      'Complete `planejar_enlaces(enlaces)` para recomendar meio físico e módulo para uma lista de enlaces do Contratempo. Cada item traz `{"nome", "distancia_m", "taxa_gbps", "poe_w", "ruido_alto"}`.\nRegras de decisão:\n- Se `poe_w > 0` (precisa energia PoE, logo exige cobre):\n  - Se `distancia_m > 100`: `meio = "inviavel-poe-acima-100m"`, `modulo = "nenhum"`, `poe_ok = False`.\n  - Se `taxa_gbps <= 1` e não `ruido_alto`: `meio = "Cat5e"`, `modulo = "RJ45-1G"`, `poe_ok = True`.\n  - Se `taxa_gbps <= 10`: `meio = "Cat6A"`, `modulo = "RJ45-10G"`, `poe_ok = True`.\n  - Acima de 10 Gbps com PoE: `meio = "inviavel-cobre"`, `modulo = "nenhum"`, `poe_ok = False`.\n- Se `poe_w == 0`:\n  - Se `distancia_m <= 100` e não `ruido_alto` e `taxa_gbps <= 1`: `meio = "Cat5e"`, `modulo = "RJ45-1G"`.\n  - Se `distancia_m <= 100` e não `ruido_alto` e `taxa_gbps <= 10`: `meio = "Cat6A"`, `modulo = "RJ45-10G"`.\n  - Caso contrário, se `distancia_m <= 300` e `taxa_gbps <= 10`: `meio = "OM4"`, `modulo = "SFP+"`.\n  - Caso contrário (acima de 300 m ou acima de 10 Gbps): `meio = "OS2"` e `modulo` igual a `"SFP"` (`<= 1`), `"SFP+"` (`<= 10`) ou `"QSFP28"` (`> 10`).\n  - Em todos os casos com `poe_w == 0`, `poe_ok = True`.\nDevolva uma lista de dicionários `{"nome", "meio", "modulo", "poe_ok"}` na mesma ordem.',
    starter: `def planejar_enlaces(enlaces):
    saida = []
    for e in enlaces:
        saida.append({
            "nome": e["nome"],
            "meio": "Cat5e",
            "modulo": "RJ45-1G",
            "poe_ok": True,
        })
    return saida


print(planejar_enlaces([{"nome": "matriz-olaria", "distancia_m": 14000, "taxa_gbps": 10, "poe_w": 0, "ruido_alto": False}]))
`,
    solution: `def planejar_enlaces(enlaces):
    saida = []
    for e in enlaces:
        dist = e["distancia_m"]
        taxa = e["taxa_gbps"]
        poe = e["poe_w"]
        ruido = e["ruido_alto"]
        if poe > 0:
            if dist > 100:
                meio, modulo, poe_ok = "inviavel-poe-acima-100m", "nenhum", False
            elif taxa <= 1 and not ruido:
                meio, modulo, poe_ok = "Cat5e", "RJ45-1G", True
            elif taxa <= 10:
                meio, modulo, poe_ok = "Cat6A", "RJ45-10G", True
            else:
                meio, modulo, poe_ok = "inviavel-cobre", "nenhum", False
        else:
            poe_ok = True
            if dist <= 100 and not ruido and taxa <= 1:
                meio, modulo = "Cat5e", "RJ45-1G"
            elif dist <= 100 and not ruido and taxa <= 10:
                meio, modulo = "Cat6A", "RJ45-10G"
            elif dist <= 300 and taxa <= 10:
                meio, modulo = "OM4", "SFP+"
            else:
                meio = "OS2"
                if taxa <= 1:
                    modulo = "SFP"
                elif taxa <= 10:
                    modulo = "SFP+"
                else:
                    modulo = "QSFP28"
        saida.append({"nome": e["nome"], "meio": meio, "modulo": modulo, "poe_ok": poe_ok})
    return saida


print(planejar_enlaces([{"nome": "matriz-olaria", "distancia_m": 14000, "taxa_gbps": 10, "poe_w": 0, "ruido_alto": False}]))
`,
    tests: [
      {
        name: "escolhe fibra OM4 quando há ruído alto em 75 m a 10 Gbps sem PoE e OS2 para 14 km",
        hint: "Com `ruido_alto=True` e `poe_w == 0`, o trecho de 75 m foge do cobre e cai em `OM4` com `SFP+`.",
        expr: 'planejar_enlaces([{"nome": "palco-estudio", "distancia_m": 75, "taxa_gbps": 10, "poe_w": 0, "ruido_alto": True}, {"nome": "matriz-olaria", "distancia_m": 14000, "taxa_gbps": 10, "poe_w": 0, "ruido_alto": False}])',
        expect:
          "[{'nome': 'palco-estudio', 'meio': 'OM4', 'modulo': 'SFP+', 'poe_ok': True}, {'nome': 'matriz-olaria', 'meio': 'OS2', 'modulo': 'SFP+', 'poe_ok': True}]",
      },
      {
        name: "respeita limite exato de 100 m para PoE e recusa 101 m",
        expr: 'planejar_enlaces([{"nome": "ap-teto", "distancia_m": 100, "taxa_gbps": 1, "poe_w": 25, "ruido_alto": False}, {"nome": "camera-muro", "distancia_m": 101, "taxa_gbps": 1, "poe_w": 15, "ruido_alto": False}])',
        expect:
          "[{'nome': 'ap-teto', 'meio': 'Cat5e', 'modulo': 'RJ45-1G', 'poe_ok': True}, {'nome': 'camera-muro', 'meio': 'inviavel-poe-acima-100m', 'modulo': 'nenhum', 'poe_ok': False}]",
      },
      {
        name: "escolhe QSFP28 em OS2 para 100 Gbps e Cat6A para 80 m sem ruído a 10 Gbps",
        expr: 'planejar_enlaces([{"nome": "nucleo", "distancia_m": 200, "taxa_gbps": 100, "poe_w": 0, "ruido_alto": False}, {"nome": "sala-gravacao", "distancia_m": 80, "taxa_gbps": 10, "poe_w": 0, "ruido_alto": False}])',
        expect:
          "[{'nome': 'nucleo', 'meio': 'OS2', 'modulo': 'QSFP28', 'poe_ok': True}, {'nome': 'sala-gravacao', 'meio': 'Cat6A', 'modulo': 'RJ45-10G', 'poe_ok': True}]",
      },
      {
        name: "lista vazia devolve lista vazia",
        expr: "planejar_enlaces([])",
        expect: "[]",
      },
    ],
    hints: [
      "Trate primeiro o ramo `if poe > 0:` e depois o ramo `else:` para manter as condições limpas.",
      "Lembre que `100` metros ainda cabe no limite do cobre (`<= 100`), enquanto `101` metros já passa do limite (`> 100`).",
    ],
    explain:
      "Cada escolha de camada física cruza quatro restrições reais: distância, taxa, interferência eletromagnética e necessidade de energia PoE.",
  },
  recap: [
    "Par trançado de cobre atende até 100 m de canal: Cat5e até 1 Gbps, Cat6 até ~55 m em 10 Gbps e Cat6A até 100 m em 10 Gbps.",
    "Fibra multimodo (OM3/OM4/OM5) atende centenas de metros dentro do prédio; monomodo (OS2) liga quilômetros entre unidades.",
    "Nunca misture polimento azul UPC com verde APC, e some atenuação da fibra, conectores e emendas dentro do orçamento óptico.",
    "Deixe autonegociação nos dois lados para evitar duplex mismatch e vigie contadores CRC/FCS, runts, giants e colisões tardias.",
    "PoE leva energia pelo cabo de cobre dentro dos 100 m, negociando a potência antes de energizar a porta.",
  ],
};
