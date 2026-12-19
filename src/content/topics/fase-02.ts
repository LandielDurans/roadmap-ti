import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_02: Topic[] = [
  defineTopic("analise-de-circuitos", {
    summary:
      "Métodos sistemáticos para resolver circuitos em corrente contínua e alternada: leis de Kirchhoff, análise nodal, Thévenin, transitórios RC/RL, fasores, impedância e resposta em frequência.",
    why: "Todo divisor de tensão na entrada de um ADC, todo filtro RC antes de um sensor e todo capacitor de desacoplamento é um problema de análise de circuitos. Quem sabe montar as equações e conferir com um simulador para de chutar valores de componentes e passa a prever o comportamento antes de soldar. É também a base direta de condicionamento de sinais, fontes, filtros digitais e controle.",
    subtopics: [
      {
        id: "analise-de-circuitos--grandezas-e-convencoes",
        text: "Grandezas e convenções: tensão como diferença de potencial, nó de referência (terra), sentido convencional da corrente, convenção passiva de sinais e potência absorvida × fornecida",
      },
      {
        id: "analise-de-circuitos--ohm-kirchhoff-e-associacoes",
        text: "Lei de Ohm, lei de Kirchhoff das correntes (nós) e das tensões (malhas), associações série e paralelo, divisores de tensão e de corrente e o efeito da carga sobre um divisor",
      },
      {
        id: "analise-de-circuitos--analise-nodal-e-de-malhas",
        text: "Análise nodal e de malhas com fontes dependentes e independentes, supernó e supermalha; montagem do sistema linear na forma matricial e solução com `numpy.linalg.solve`",
      },
      {
        id: "analise-de-circuitos--thevenin-norton-e-superposicao",
        text: "Teoremas de Thévenin e Norton, superposição e máxima transferência de potência; uso prático: impedância de saída de um sensor, impedância de entrada de um ADC e erro de carga",
      },
      {
        id: "analise-de-circuitos--capacitores-indutores-e-transitorios",
        text: "Capacitores e indutores (`i = C dv/dt`, `v = L di/dt`, energia armazenada); transitórios de primeira ordem RC e RL, constante de tempo τ (cerca de 63,2% do valor final em 1τ e mais de 99% em 5τ)",
      },
      {
        id: "analise-de-circuitos--fasores-e-impedancia",
        text: "Regime senoidal permanente: fasores, números complexos, impedância (`Z = R`, `Z = 1/(jωC)`, `Z = jωL`), reatância, valor eficaz (RMS), defasagem e potência ativa, reativa e aparente",
      },
      {
        id: "analise-de-circuitos--resposta-em-frequencia-e-bode",
        text: "Resposta em frequência: função de transferência, decibéis, frequência de corte `fc = 1/(2πRC)`, filtros RC passa-baixa e passa-alta de primeira ordem (−3 dB em fc, −20 dB/década) e diagrama de Bode",
      },
      {
        id: "analise-de-circuitos--ressonancia-e-segunda-ordem",
        text: "Circuitos de segunda ordem: RLC série e paralelo, frequência de ressonância, fator de qualidade Q, amortecimento e o ringing que aparece em trilhas e cabos longos",
      },
      {
        id: "analise-de-circuitos--simulacao-spice",
        text: "Simulação SPICE: netlist, análises `.op` (ponto de operação), `.tran` (transitório) e `.ac` (frequência) no ngspice, e o hábito de conferir o resultado à mão antes de confiar no simulador",
      },
    ],
    tools: [
      "Falstad Circuit Simulator (no navegador)",
      "ngspice (também integrado ao simulador do KiCad)",
      "Python com NumPy para resolver os sistemas lineares",
      "Multímetro e fonte de bancada com limite de corrente (opcional, baixa tensão)",
    ],
    resources: [
      {
        kind: "curso",
        title: "Khan Academy: Electrical engineering",
        url: "https://www.khanacademy.org/science/electrical-engineering",
        free: true,
        lang: "en",
        note: "Circuitos CC, análise nodal, RC/RL e senoides, com exercícios.",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.002: Circuits and Electronics",
        url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ngspice: documentação e manual",
        url: "https://ngspice.sourceforge.io/docs.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como geradora de exercícios e corretora de raciocínio, não de respostas: peça circuitos com dificuldade crescente, resolva no papel e só então compare. Toda resposta numérica da IA deve ser conferida no ngspice ou no Falstad, porque modelos de linguagem erram aritmética e sinais com frequência.",
      prompt:
        "Atue como professor de análise de circuitos. Gere 5 exercícios em ordem crescente de dificuldade: (1) divisor de tensão com carga; (2) análise nodal com duas fontes de tensão e um supernó; (3) equivalente de Thévenin visto por um ADC; (4) transitório RC com chave; (5) filtro RC passa-baixa em regime senoidal, pedindo módulo e fase da saída em duas frequências. Para cada um, descreva o circuito como netlist SPICE (nós numerados, valores com unidade) para eu simular no ngspice. Não mostre as respostas. Quando eu enviar minhas soluções, aponte o primeiro passo errado de cada uma, explique a regra violada e só então mostre a solução completa.",
    },
    challenge:
      "Monte um circuito com duas fontes de tensão (5 V e 3,3 V) e cinco resistores formando pelo menos três nós. Resolva as tensões de nó à mão por análise nodal, resolva o mesmo sistema com `numpy.linalg.solve` e simule com `.op` no ngspice: os três resultados devem bater com erro abaixo de 0,1%. Depois projete um filtro RC passa-baixa com fc de 1 kHz usando valores comerciais (série E12), rode `.ac` com varredura de 10 Hz a 100 kHz e mostre no gráfico que a atenuação em fc é de cerca de −3 dB e cai 20 dB por década acima dela.",
    mastery: [
      "Resolve por análise nodal um circuito com fonte de tensão entre dois nós (supernó) sem consultar exemplo.",
      "Calcula o equivalente de Thévenin de um divisor e prevê o erro de leitura quando ele alimenta uma entrada de impedância finita.",
      "Projeta um filtro RC de primeira ordem para uma frequência de corte dada e confirma com análise `.ac`.",
      "Escreve uma netlist SPICE do zero e interpreta `.op`, `.tran` e `.ac`.",
      "Converte entre forma retangular e polar de impedâncias e calcula módulo e fase da saída de um filtro.",
    ],
    selfCheck: [
      {
        question:
          "Um divisor de 10 kΩ (em cima) e 10 kΩ (embaixo) ligado em 3,3 V alimenta uma entrada com impedância de 10 kΩ. Qual é a tensão na entrada?",
        answer:
          "A carga fica em paralelo com o resistor de baixo: 10 kΩ ∥ 10 kΩ = 5 kΩ. A tensão vira 3,3 V × 5 / (10 + 5) = 1,1 V, e não os 1,65 V esperados sem carga. Por isso se usa divisor de valor bem menor que a impedância de entrada, ou um buffer.",
      },
      {
        question: "Qual é a frequência de corte de um filtro RC com R = 1,6 kΩ e C = 100 nF?",
        answer:
          "fc = 1/(2π × 1600 × 100 × 10⁻⁹) ≈ 995 Hz, ou seja, cerca de 1 kHz. Nessa frequência a saída está cerca de 3 dB abaixo da entrada (amplitude multiplicada por aproximadamente 0,707) e defasada de −45°.",
      },
      {
        question:
          "Em regime permanente de corrente contínua, como se comportam um capacitor e um indutor ideais?",
        answer:
          "O capacitor se comporta como circuito aberto, porque com tensão constante `dv/dt = 0` e a corrente é nula. O indutor se comporta como curto-circuito, porque com corrente constante `di/dt = 0` e a tensão sobre ele é nula. Durante o transitório isso não vale: é aí que entram as constantes de tempo.",
      },
    ],
  }),

  defineTopic("eletronica-essencial-para-firmware", {
    summary:
      "A eletrônica que todo desenvolvedor de firmware usa no dia a dia: pinos de GPIO por dentro, pull-ups, desacoplamento, transistores como chave, proteção, níveis lógicos, ADC, DAC e PWM.",
    why: "Firmware não vive no vácuo: um botão sem pull-up gera leituras aleatórias, um MOSFET mal escolhido esquenta e um relé sem diodo de flyback reseta o microcontrolador. Saber ler o esquemático e o datasheet de um componente permite separar bug de software de problema elétrico, conversar de igual para igual com quem projeta o hardware e evitar queimar placas.",
    subtopics: [
      {
        id: "eletronica-essencial-para-firmware--ohm-kirchhoff-e-divisores",
        text: "Lei de Ohm, potência dissipada (`P = V × I = R × I²`), leis de Kirchhoff e divisores de tensão (ex.: adaptar 5 V para uma entrada de 3,3 V)",
        legacyRef: "t6#0",
      },
      {
        id: "eletronica-essencial-para-firmware--pull-up-pull-down-e-debounce",
        text: "Resistores de pull-up e pull-down (internos, tipicamente de dezenas de kΩ, × externos) e debounce de botões por filtro RC com Schmitt trigger ou por software",
        legacyRef: "t6#1",
      },
      {
        id: "eletronica-essencial-para-firmware--desacoplamento-e-filtro-rc",
        text: "Capacitores de desacoplamento (ex.: 100 nF junto a cada pino de alimentação, mais um capacitor de maior valor por placa) e filtro RC passa-baixa",
        legacyRef: "t6#2",
      },
      {
        id: "eletronica-essencial-para-firmware--transistores-como-chave",
        text: "Transistores BJT e MOSFET (canal N/P) como chave para acionar cargas e relés: BJT saturado com corrente de base folgada, MOSFET canal N no lado baixo (low-side) e canal P no lado alto (high-side), resistor de gate e pull-down no gate",
        legacyRef: "t6#3",
      },
      {
        id: "eletronica-essencial-para-firmware--diodos-de-protecao-e-niveis-logicos",
        text: "Diodos de proteção (flyback em cargas indutivas, ESD/TVS) e níveis lógicos (3,3 V × 5 V): VIH/VIL, pinos tolerantes a 5 V só quando o datasheet garante, 74HCT e conversores de nível bidirecionais para I2C",
        legacyRef: "t6#4",
      },
      {
        id: "eletronica-essencial-para-firmware--adc-dac-e-pwm",
        text: "ADC (resolução, LSB = VREF/2ᴺ, taxa de amostragem, tempo de amostragem e impedância da fonte), DAC e PWM (frequência, duty cycle, resolução em bits e filtro RC para obter tensão média)",
        legacyRef: "t6#5",
      },
      {
        id: "eletronica-essencial-para-firmware--gpio-por-dentro",
        text: "GPIO por dentro: saída push-pull × open-drain, entrada flutuante, diodos de proteção internos, corrente máxima por pino e total do chip, e a diferença entre absolute maximum ratings e condições recomendadas de operação",
      },
      {
        id: "eletronica-essencial-para-firmware--leds-e-resistor-limitador",
        text: "LEDs e resistor limitador: `R = (VCC − VF) / I`, com VF e corrente tirados do datasheet do LED e respeitando o limite do GPIO; quando usar transistor para LEDs de potência ou fitas",
      },
      {
        id: "eletronica-essencial-para-firmware--reles-opto-e-isolamento",
        text: "Relés, optoacopladores e isolamento galvânico; contatos de relé × corrente da bobina; alerta: circuitos ligados à rede elétrica exigem isolação adequada, invólucro e quem saiba fazer, nunca protoboard",
      },
      {
        id: "eletronica-essencial-para-firmware--lendo-datasheet-de-componente",
        text: "Leitura de datasheet de componente discreto: valores mínimo, típico e máximo, condições de teste de cada parâmetro (ex.: RDS(on) medido em qual VGS) e curvas características",
      },
    ],
    tools: [
      "Falstad Circuit Simulator",
      "Wokwi (MCU simulado com LEDs, botões, relés e analisador lógico)",
      "ngspice ou o simulador do KiCad",
      "Multímetro, protoboard e fonte com limite de corrente (baixa tensão)",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
        note: "Tem exemplos prontos de transistor como chave, diodo de flyback e filtros.",
      },
      {
        kind: "curso",
        title: "Khan Academy: Electrical engineering",
        url: "https://www.khanacademy.org/science/electrical-engineering",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: Fundamentals of MOSFET and IGBT Gate Driver Circuits (SLUA618)",
        url: "https://www.ti.com/lit/an/slua618a/slua618a.pdf",
        free: true,
        lang: "en",
        note: "Nota de aplicação sobre carga de gate, perdas de chaveamento e quando usar driver.",
      },
      {
        kind: "documentacao",
        title: "Documentação do Wokwi",
        url: "https://docs.wokwi.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que critique o seu projeto de circuito, nunca que escolha a peça por você sem justificativa. Exija que ela cite o parâmetro do datasheet e a condição de teste de cada afirmação, e confira você mesmo no datasheet real e no simulador; a IA costuma confundir VGS(th) com tensão de condução plena.",
      prompt:
        "Atue como engenheiro de hardware revisando o acionamento de uma carga por um microcontrolador de 3,3 V. Carga: solenoide de 12 V, 500 mA. Proponho um MOSFET canal N no lado baixo, acionado direto pelo GPIO. Avalie: (1) o MOSFET só serve se o datasheet especificar RDS(on) num VGS menor ou igual à tensão que o GPIO realmente entrega (3,3 V ou menos, considerando VOH mínimo); muitos MOSFETs vendidos como logic-level só especificam RDS(on) a 4,5 V e isso não basta; se não houver peça adequada, proponha um driver de gate; (2) explique por que VGS(th) não indica condução plena; (3) calcule a dissipação `P = I² × RDS(on)` no pior caso de temperatura e diga se o encapsulamento aguenta sem dissipador; (4) dimensione resistor de gate e pull-down no gate; (5) dimensione o diodo de flyback e diga onde ligá-lo. Liste os parâmetros que devo conferir no datasheet, com a condição de teste de cada um.",
    },
    challenge:
      "No Falstad, monte um MCU simulado por uma fonte quadrada de 0 a 3,3 V acionando uma bobina de 12 V (indutor em série com resistor) por um MOSFET canal N. Mostre no osciloscópio do simulador o pico de tensão no dreno sem diodo de flyback e com ele, e anote os dois valores. Em paralelo, escolha um MOSFET real cujo datasheet especifique RDS(on) em VGS de 2,5 V ou 3,3 V, calcule a dissipação a 500 mA e justifique a escolha numa tabela. Por fim, no Wokwi, leia um botão com pull-up interno e implemente debounce por software de 20 ms, provando com o analisador lógico que um toque gera exatamente um evento.",
    mastery: [
      "Explica por que um MOSFET com VGS(th) de 2 V pode esquentar e falhar com gate a 3,3 V, citando o parâmetro certo do datasheet.",
      "Dimensiona resistor de LED, pull-up e resistor de base de BJT com folga e mostra as contas.",
      "Desenha corretamente um diodo de flyback numa bobina de relé e explica o que acontece sem ele.",
      "Calcula o LSB de um ADC e a tensão média de um PWM filtrado para um duty cycle dado.",
      "Identifica no datasheet se um pino é tolerante a 5 V e escolhe a interface de nível adequada quando não é.",
    ],
    selfCheck: [
      {
        question:
          "Um botão liga o pino ao GND e há pull-up de 4,7 kΩ para 3,3 V. Que corrente circula com o botão pressionado e que nível o firmware lê?",
        answer:
          "I = 3,3 V / 4,7 kΩ ≈ 0,70 mA, e o firmware lê nível baixo (lógica invertida: pressionado = 0). Solto, o pull-up mantém o pino em nível alto em vez de deixá-lo flutuando.",
      },
      {
        question: "Qual é o LSB de um ADC de 12 bits com referência de 3,3 V?",
        answer:
          "LSB = 3,3 V / 2¹² = 3,3 V / 4096 ≈ 0,806 mV. A resolução efetiva costuma ser menor por causa de ruído e erros do conversor (veja o ENOB no datasheet), e o resultado só é confiável se a fonte do sinal tiver impedância baixa o bastante para carregar o capacitor de amostragem no tempo configurado.",
      },
      {
        question:
          "Onde e para que se liga o diodo de flyback numa bobina de relé acionada por transistor no lado baixo?",
        answer:
          "Em antiparalelo com a bobina: cátodo no lado positivo da alimentação e ânodo no nó do transistor. Quando o transistor desliga, o indutor tenta manter a corrente e geraria um pico de tensão capaz de destruir o transistor; o diodo dá um caminho para essa corrente circular e se dissipar na própria bobina.",
      },
      {
        question:
          "Um MCU de 3,3 V pode acionar diretamente uma entrada de um CI 74HC alimentado em 5 V?",
        answer:
          "Não com garantia: na família HC o VIH mínimo é proporcional à alimentação (em 5 V fica em torno de 3,5 V), acima do que um pino de 3,3 V entrega. As opções são usar um CI da família HCT, que aceita níveis TTL (VIH de 2,0 V), um buffer conversor de nível ou alimentar a lógica em 3,3 V.",
      },
    ],
  }),

  defineTopic("logica-digital", {
    summary:
      "Da álgebra booleana aos circuitos sequenciais: portas, combinacionais, flip-flops, registradores, contadores, máquinas de estado e as restrições de temporização que governam todo hardware síncrono.",
    why: "Um microcontrolador é um grande circuito digital síncrono, e os periféricos que o firmware configura (timers, registradores de deslocamento, máquinas de estado de protocolo) são lógica digital exposta em registradores. Entender setup, hold e metaestabilidade explica bugs de sincronização entre domínios de clock, e entender open-drain e tri-state explica por que um barramento I2C funciona. É também a porta de entrada para FPGA.",
    subtopics: [
      {
        id: "logica-digital--sistemas-de-numeracao",
        text: "Sistemas de numeração: binário, hexadecimal, complemento de dois, faixa de inteiros com e sem sinal, BCD e a diferença entre carry e overflow",
      },
      {
        id: "logica-digital--algebra-booleana-e-simplificacao",
        text: "Álgebra booleana: portas, tabelas-verdade, leis de De Morgan, formas soma de produtos e produto de somas, mapas de Karnaugh e NAND/NOR como portas universais",
      },
      {
        id: "logica-digital--circuitos-combinacionais",
        text: "Circuitos combinacionais: multiplexador, demultiplexador, decodificador, codificador de prioridade, meio-somador e somador completo, comparador e uma ULA simples",
      },
      {
        id: "logica-digital--latches-flip-flops-e-metaestabilidade",
        text: "Latches SR e D, flip-flops D, JK e T disparados por borda, tempos de setup e hold, metaestabilidade e sincronizador de dois flip-flops para sinais assíncronos",
      },
      {
        id: "logica-digital--registradores-e-contadores",
        text: "Registradores, registradores de deslocamento (ex.: 74HC595 expandindo saídas por SPI), contadores síncronos e assíncronos e divisores de frequência, a base dos timers de um MCU",
      },
      {
        id: "logica-digital--maquinas-de-estado-moore-mealy",
        text: "Máquinas de estado finitas de Moore e de Mealy: diagrama de estados, tabela de transição, codificação binária × one-hot, e a correspondência direta com uma FSM em C",
      },
      {
        id: "logica-digital--familias-logicas-e-saidas",
        text: "Famílias lógicas CMOS e TTL: níveis VIL/VIH/VOL/VOH, margem de ruído, fan-out, entradas CMOS nunca flutuantes, Schmitt trigger, saídas tri-state e open-drain (wired-AND, como no I2C)",
      },
      {
        id: "logica-digital--temporizacao-e-glitches",
        text: "Temporização: atraso de propagação, caminho crítico e frequência máxima de clock, glitches e hazards em lógica combinacional, e por que projetos síncronos amostram só na borda",
      },
      {
        id: "logica-digital--hdl-e-fpga-panorama",
        text: "Panorama de HDL (Verilog, VHDL) e FPGA: descrever hardware × escrever software, simulação com testbench e visualização de formas de onda",
      },
    ],
    tools: [
      "Falstad Circuit Simulator (modo digital)",
      "Logisim-evolution ou Digital para montar circuitos por blocos",
      "Icarus Verilog e GTKWave para simular HDL",
      "PulseView para inspecionar formas de onda exportadas",
    ],
    resources: [
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.004: Computation Structures",
        url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/",
        free: true,
        lang: "en",
        note: "Da lógica digital ao processador; liga este tópico à arquitetura de computadores.",
      },
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: portfólio e guias de lógica digital",
        url: "https://www.ti.com/logic-circuit/overview.html",
        free: true,
        lang: "en",
        note: "Datasheets de famílias 74HC/74HCT/74LVC para conferir níveis e temporização reais.",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar exercícios de simplificação e de projeto de FSM e para revisar seus diagramas descritos em texto. Valide sempre simulando: um circuito que a IA diz estar correto só está correto se passar na tabela-verdade completa no simulador.",
      prompt:
        "Atue como monitor de lógica digital. Quero projetar uma FSM de Moore para um semáforo com botão de pedestre: estados verde, amarelo, vermelho e travessia; o botão só é atendido no verde, e cada estado dura um número fixo de pulsos de um clock de 1 Hz. (1) Peça que eu proponha o diagrama de estados em texto e corrija só os erros que eu cometer; (2) depois peça a tabela de transição e a codificação one-hot e binária, comparando número de flip-flops e complexidade da lógica de próximo estado; (3) gere um conjunto de vetores de teste (sequência de entradas e saídas esperadas) que cubra todas as transições, inclusive botão pressionado fora do verde. Não me dê o circuito pronto.",
    },
    challenge:
      "Projete a FSM do semáforo com botão de pedestre, monte-a no Logisim-evolution ou no Falstad com flip-flops D e um contador para a duração de cada estado, e prove com uma tabela de vetores de teste que todas as transições acontecem como especificado. Em seguida implemente a mesma FSM em C como tabela de transições e rode os mesmos vetores num teste no PC: as saídas das duas versões devem ser idênticas.",
    mastery: [
      "Converte entre binário, hexadecimal e decimal com sinal em complemento de dois de cabeça para 8 bits.",
      "Simplifica uma função de quatro variáveis por mapa de Karnaugh e confirma por tabela-verdade.",
      "Explica metaestabilidade e desenha um sincronizador de dois flip-flops para um sinal assíncrono.",
      "Projeta uma FSM de Moore a partir de uma especificação em texto e a implementa em hardware simulado e em C.",
      "Explica por que uma saída open-drain precisa de pull-up e por que várias podem compartilhar a mesma linha.",
    ],
    selfCheck: [
      {
        question:
          "Como −1 é representado em complemento de dois com 8 bits, e qual é a faixa de um inteiro de 8 bits com sinal?",
        answer:
          "−1 é `0xFF` (todos os bits em 1). A faixa vai de −128 (`0x80`) a +127 (`0x7F`). Somar 1 a 127 produz `0x80`, que é −128: isso é overflow com sinal, enquanto o carry indica estouro em aritmética sem sinal.",
      },
      {
        question: "O que é metaestabilidade e quando ela aparece?",
        answer:
          "É o estado em que um flip-flop fica temporariamente entre 0 e 1 porque a entrada mudou dentro da janela de setup/hold em torno da borda do clock. Aparece ao amostrar sinais assíncronos (botões, sinais de outro domínio de clock). Não dá para eliminá-la, só reduzir a probabilidade de falha passando o sinal por dois ou mais flip-flops em série antes de usá-lo.",
      },
      {
        question: "Por que não se deve deixar uma entrada CMOS flutuando?",
        answer:
          "Porque a entrada tem impedância altíssima e capta ruído, podendo ficar perto do limiar de comutação. Isso causa leituras aleatórias e pode deixar os dois transistores do estágio de entrada parcialmente conduzindo ao mesmo tempo, aumentando o consumo e o aquecimento. Entradas sem uso vão para GND ou VCC, diretamente ou por resistor.",
      },
    ],
  }),

  defineTopic("amplificadores-operacionais-e-condicionamento", {
    summary:
      "Como transformar o sinal fraco, ruidoso ou fora de faixa de um sensor em algo que o ADC consegue medir bem: amplificadores operacionais, polarização em alimentação única, filtros ativos e anti-aliasing.",
    why: "A maioria dos sensores analógicos não entrega um sinal pronto para o ADC: a saída é pequena, tem offset, é diferencial ou carrega ruído. Sem condicionamento, nenhum firmware recupera a informação perdida na entrada. Saber escolher e polarizar um amplificador operacional e projetar o filtro anti-aliasing é o que permite medições confiáveis de temperatura, força, corrente e vibração.",
    subtopics: [
      {
        id: "amplificadores-operacionais-e-condicionamento--modelo-ideal-e-realimentacao",
        text: "Modelo ideal do amplificador operacional, realimentação negativa e curto-circuito virtual; por que sem realimentação negativa ele funciona como comparador",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--configuracoes-basicas",
        text: "Configurações básicas: inversor (`G = −Rf/Rin`), não inversor (`G = 1 + Rf/Rg`), seguidor de tensão (buffer), somador, diferencial e integrador",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--parametros-reais",
        text: "Parâmetros reais no datasheet: tensão de offset, corrente de polarização, produto ganho-banda (GBW), slew rate, ruído, CMRR, faixa de entrada e saída rail-to-rail e alimentação mínima",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--alimentacao-unica-e-referencia",
        text: "Alimentação única: deslocar um sinal bipolar para a faixa do ADC com uma referência em meia alimentação (VCC/2) bufferizada, casando ganho e offset com a faixa de 0 a VREF",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--amplificador-de-instrumentacao-e-ponte",
        text: "Amplificador de instrumentação, ponte de Wheatstone e sinais diferenciais pequenos (strain gauge, célula de carga), com atenção ao ganho e à rejeição de modo comum",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--filtros-ativos-e-anti-aliasing",
        text: "Filtros ativos (Sallen-Key, realimentação múltipla), ordem do filtro e filtro anti-aliasing antes do ADC, com frequência de corte bem abaixo da metade da taxa de amostragem (Nyquist)",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--interface-com-adc",
        text: "Interface com o ADC: capacitor de amostragem (sample-and-hold), impedância da fonte × tempo de amostragem, capacitor de carga na entrada, buffer e qualidade da referência de tensão",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--comparadores-e-histerese",
        text: "Comparadores e histerese (Schmitt trigger) para limpar sinais ruidosos; comparador dedicado × amplificador operacional usado como comparador",
      },
      {
        id: "amplificadores-operacionais-e-condicionamento--sensores-tipicos",
        text: "Condicionamento de sensores típicos: termistor NTC em divisor, fotodiodo com amplificador de transimpedância e medição de corrente com resistor shunt (low-side × high-side, amplificador de shunt)",
      },
    ],
    tools: [
      "Falstad Circuit Simulator",
      "ngspice (ou LTspice) com modelos SPICE fornecidos pelos fabricantes",
      "Python com SciPy (`scipy.signal`) para conferir a resposta dos filtros",
      "Ferramentas de projeto de filtros dos fabricantes",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: Understanding Operational Amplifier Specifications (SLOA011)",
        url: "https://www.ti.com/lit/an/sloa011b/sloa011b.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "TI Precision Labs (vídeos e exercícios sobre amplificadores e ADCs)",
        url: "https://www.ti.com/precisionlabs",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ngspice: documentação e manual",
        url: "https://ngspice.sourceforge.io/docs.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a cadeia de condicionamento completa (sensor, ganho, offset, filtro, ADC) e para levantar os parâmetros do amplificador que importam no seu caso. Confirme tudo simulando com o modelo SPICE do fabricante: a IA não conhece os limites reais de cada peça e costuma ignorar a faixa de entrada em modo comum.",
      prompt:
        "Atue como engenheiro de instrumentação. Tenho um sensor com saída senoidal de ±1 V em torno de 0 V, banda útil até 500 Hz, e um ADC de 12 bits com faixa de 0 a 3,3 V amostrando a 10 kHz, tudo alimentado só em 3,3 V. (1) Proponha a topologia para deslocar e ajustar o ganho do sinal, deixando pelo menos 0,1 V de margem em cada extremo; (2) liste os requisitos do amplificador operacional (rail-to-rail na entrada e na saída, GBW mínimo para o ganho escolhido, slew rate, offset) e explique cada número; (3) projete um filtro anti-aliasing de segunda ordem e justifique a frequência de corte em relação a 500 Hz e a 5 kHz (Nyquist); (4) diga qual impedância a saída do filtro precisa ter para o capacitor de amostragem do ADC. Mostre todas as contas e diga o que devo simular para confirmar.",
    },
    challenge:
      "Projete o condicionamento do prompt acima (±1 V para a faixa de 0,15 V a 3,15 V, alimentação única de 3,3 V) com referência de meia alimentação bufferizada e um filtro Sallen-Key de segunda ordem. Simule no ngspice com o modelo SPICE de um amplificador rail-to-rail real: `.tran` deve mostrar a saída inteira dentro da faixa, sem saturar, e `.ac` deve mostrar a frequência de corte projetada com erro menor que 10%. Entregue esquemático, netlist e gráficos.",
    mastery: [
      "Calcula ganho e offset para levar qualquer faixa de sensor à faixa de um ADC em alimentação única.",
      "Escolhe um amplificador operacional pelos parâmetros certos (faixa de entrada, saída rail-to-rail, GBW, offset) e justifica.",
      "Projeta e simula um filtro anti-aliasing coerente com a taxa de amostragem.",
      "Explica por que uma fonte de alta impedância distorce a leitura de um ADC e como um buffer resolve.",
    ],
    selfCheck: [
      {
        question:
          "Um amplificador não inversor tem Rf = 9 kΩ e Rg = 1 kΩ, com GBW de 1 MHz. Qual o ganho e a banda aproximada?",
        answer:
          "G = 1 + 9/1 = 10 (20 dB). Pela aproximação do produto ganho-banda, a banda em malha fechada fica em torno de 1 MHz / 10 = 100 kHz. Na prática ainda é preciso conferir o slew rate para a amplitude de saída desejada.",
      },
      {
        question:
          "Por que um amplificador operacional comum pode não funcionar alimentado só em 3,3 V?",
        answer:
          "Muitos amplificadores clássicos exigem tensão de alimentação maior e não conseguem levar a entrada nem a saída perto dos trilhos: a saída pode ficar presa a mais de 1 V de cada trilho, sobrando quase nada de faixa útil. Em 3,3 V é preciso um modelo especificado para essa alimentação e com entrada e saída rail-to-rail.",
      },
      {
        question: "Para que serve a histerese num comparador?",
        answer:
          "Ela cria dois limiares diferentes, um para subir e outro para descer. Assim, um sinal ruidoso que passa lentamente pelo limiar não gera várias transições seguidas na saída. É feita com realimentação positiva por um resistor, e a largura da histerese deve ser maior que o ruído pico a pico do sinal.",
      },
    ],
  }),

  defineTopic("fontes-de-alimentacao-e-potencia", {
    summary:
      "Como alimentar um dispositivo de forma eficiente e segura: reguladores lineares e chaveados, dissipação e térmica, baterias e carregadores de lítio, proteções de entrada e medição de consumo.",
    why: "Muitos defeitos de campo em produtos embarcados começam na alimentação: reset por queda de tensão quando o rádio transmite, regulador que esquenta demais, bateria que dura uma fração do previsto ou placa queimada por fonte invertida. Saber dimensionar e medir a alimentação define a autonomia do produto e evita riscos reais, porque baterias de lítio mal tratadas podem pegar fogo.",
    subtopics: [
      {
        id: "fontes-de-alimentacao-e-potencia--ldo-x-chaveado",
        text: "Regulador linear (LDO): tensão de dropout, corrente quiescente, PSRR, eficiência aproximada de Vout/Vin e potência dissipada `P = (Vin − Vout) × I`; quando o LDO ainda é a melhor escolha (baixo ruído, pouca diferença de tensão)",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--buck-boost-e-buck-boost",
        text: "Conversores chaveados buck, boost e buck-boost: princípio com indutor e chave, retificação síncrona, ripple, frequência de chaveamento, modos de baixa carga (PFM) e o laço de corrente que o layout precisa manter curto",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--dissipacao-e-termica",
        text: "Dissipação e térmica: resistência térmica (θJA, θJC), `TJ = TA + P × θJA`, temperatura máxima de junção do datasheet, área de cobre como dissipador e derating",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--capacitores-de-fonte",
        text: "Capacitores de entrada e saída: ESR, estabilidade de LDOs (alguns exigem faixa de ESR), cerâmicos X5R/X7R e a perda de capacitância com tensão contínua aplicada (DC bias)",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--baterias",
        text: "Baterias: Li-ion/LiPo (tensões de carga e de corte no datasheet da célula), LiFePO4, NiMH, alcalinas e células tipo moeda (resistência interna alta); capacidade em mAh × energia em Wh e curva de descarga",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--carregadores-e-seguranca-de-litio",
        text: "Carregadores de Li-ion: carga em corrente constante e tensão constante (CC/CV) com CI carregador dedicado, proteção de célula (sobretensão, subtensão, sobrecorrente, curto) e NTC de temperatura; alerta: nunca carregue lítio sem carregador e proteção adequados, não perfure nem esmague, não deixe carregando sem supervisão e descarte células estufadas",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--polaridade-reversa",
        text: "Proteção contra polaridade reversa: diodo em série (queda e perda), diodo Schottky, MOSFET canal P na linha positiva ou canal N no retorno e controladores de diodo ideal",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--fusivel-efuse-e-surtos",
        text: "Proteção de sobrecorrente e surtos: fusível (rápido × retardado), PTC rearmável, eFuse com limite de corrente e desligamento térmico, e diodo TVS na entrada",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--brownout-e-sequenciamento",
        text: "Rampa de energização, sequenciamento de trilhos, detector de brown-out (BOR) e supervisor de reset; por que o MCU reinicia quando o rádio transmite",
      },
      {
        id: "fontes-de-alimentacao-e-potencia--medicao-de-consumo",
        text: "Medição de consumo: resistor shunt com amplificador, multímetro em série e sua queda de tensão interna (burden voltage), medidores de perfil de corrente e cálculo de corrente média e autonomia a partir do ciclo de trabalho",
      },
    ],
    tools: [
      "Falstad Circuit Simulator e ngspice",
      "Ferramentas de projeto de fontes dos fabricantes (ex.: TI WEBENCH)",
      "Fonte de bancada com limite de corrente",
      "Multímetro e medidor de perfil de corrente (ex.: Nordic Power Profiler Kit)",
      "Planilha ou notebook Jupyter para orçamento de energia",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title:
          "Texas Instruments: Understanding the Terms and Definitions of LDO Voltage Regulators (SLVA079)",
        url: "https://www.ti.com/lit/an/slva079/slva079.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: Basic Calculation of a Buck Converter's Power Stage (SLVA477)",
        url: "https://www.ti.com/lit/an/slva477b/slva477b.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: Basic Calculation of a Boost Converter's Power Stage (SLVA372)",
        url: "https://www.ti.com/lit/an/slva372d/slva372d.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: Semiconductor and IC Package Thermal Metrics (SPRA953)",
        url: "https://www.ti.com/lit/an/spra953c/spra953c.pdf",
        free: true,
        lang: "en",
        note: "Explica o que θJA realmente mede e por que ele depende da placa.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar o orçamento de energia e comparar arquiteturas de alimentação, mas trate cada número como hipótese: confira dropout, θJA e corrente quiescente no datasheet real da peça e valide o consumo medindo ou simulando. Em qualquer assunto de bateria de lítio, siga o datasheet da célula e do CI carregador, nunca uma receita da IA.",
      prompt:
        "Atue como engenheiro de hardware revisando a alimentação de um nó IoT. Fonte: uma célula Li-ion 1S (faixa de operação de 3,0 V a 4,2 V, confirme no datasheet da célula), carregada por CI carregador dedicado com proteção. Carga: MCU de 3,3 V com média de 20 mA acordado, picos de 300 mA durante transmissão Wi-Fi por 50 ms a cada 10 s, e 10 µA dormindo. (1) Compare LDO × buck-boost × buck para gerar 3,3 V em toda a faixa da bateria, considerando dropout perto do fim da descarga; (2) calcule a dissipação do LDO no pior caso e a temperatura de junção para um θJA que eu informar; (3) estime a autonomia com 2000 mAh considerando a corrente quiescente do regulador; (4) proponha proteção contra polaridade reversa e sobrecorrente; (5) liste os riscos de segurança da célula e o que o projeto precisa ter. Mostre as contas e marque o que devo conferir no datasheet.",
    },
    challenge:
      "Sem hardware: faça o orçamento de energia do nó IoT do prompt numa planilha ou notebook (corrente média ponderada pelo ciclo de trabalho, autonomia com 2000 mAh), calcule a dissipação e a temperatura de junção de um LDO real a partir do θJA do datasheet e compare com um buck-boost real usando a curva de eficiência do fabricante. No Falstad, simule a proteção de polaridade reversa com MOSFET canal P e mostre a carga protegida com a fonte invertida. Alerta de segurança: se for testar com bateria de lítio real, use célula protegida, carregador dedicado e fonte com limite de corrente; nunca curte os terminais.",
    mastery: [
      "Calcula a dissipação e a temperatura de junção de um regulador linear e decide se ele cabe sem dissipador.",
      "Explica quando escolher LDO, buck, boost ou buck-boost para uma faixa de entrada dada.",
      "Estima a autonomia de bateria a partir de um perfil de consumo com estados de sono e de pico.",
      "Desenha proteção contra polaridade reversa com MOSFET e explica a vantagem sobre o diodo em série.",
      "Descreve os requisitos mínimos de segurança para carregar e usar uma célula Li-ion.",
    ],
    selfCheck: [
      {
        question:
          "Um LDO converte 5 V em 3,3 V com 300 mA de carga. Quanto ele dissipa, qual sua eficiência e o que acontece se o datasheet indicar θJA de 200 °C/W?",
        answer:
          "P = (5 − 3,3) × 0,3 = 0,51 W, e a eficiência é cerca de 3,3/5, ou 66%. Com θJA de 200 °C/W, a junção esquenta cerca de 102 °C acima do ambiente: a 25 °C chegaria perto de 127 °C, no limite ou acima do máximo de muitos CIs. É preciso mais cobre, outro encapsulamento ou um conversor chaveado.",
      },
      {
        question:
          "Por que medir a corrente de um MCU com multímetro na escala de µA pode fazê-lo reiniciar ao acordar?",
        answer:
          "O multímetro mede pela queda num resistor shunt interno (burden voltage), que na escala de µA é grande. Quando o MCU acorda e puxa miliampères, essa queda derruba a tensão de alimentação e aciona o brown-out. Medidores de perfil de corrente com faixa automática ou um shunt externo pequeno com amplificador resolvem.",
      },
      {
        question:
          "Qual a vantagem de um MOSFET canal P sobre um diodo em série para proteção de polaridade reversa?",
        answer:
          "Com a polaridade correta o MOSFET conduz totalmente e a queda é só `I × RDS(on)`, geralmente bem menor que os 0,3 V a 0,7 V de um diodo, o que reduz perda e aquecimento. Com a polaridade invertida o gate fica polarizado de forma a manter o MOSFET desligado e a carga fica isolada. É preciso respeitar o VGS máximo, às vezes com zener e resistor no gate.",
      },
    ],
  }),

  defineTopic("instrumentacao-e-diagnostico", {
    summary:
      "Os instrumentos de bancada e o método para diagnosticar hardware: multímetro, fonte com limite de corrente, analisador lógico, osciloscópio e o raciocínio que liga medição a hipótese.",
    why: "Muitos bugs de firmware são, na verdade, problemas de sinal: um clock de I2C lento demais, um ripple na alimentação ou um pino configurado errado. Sem instrumentos você depura no escuro e troca código ao acaso. Com um analisador lógico e um método simples você vê o que realmente acontece no fio, e com o uso correto da fonte e do osciloscópio evita danificar protótipos e se machucar.",
    subtopics: [
      {
        id: "instrumentacao-e-diagnostico--multimetro",
        text: "Multímetro: tensão, continuidade, resistência (sempre com o circuito desenergizado) e corrente em série, com a ponta no borne certo; categorias de medição (CAT) e por que não medir rede elétrica sem treinamento e instrumento adequados",
        legacyRef: "t8#0",
      },
      {
        id: "instrumentacao-e-diagnostico--fonte-com-limite-de-corrente",
        text: "Fonte de bancada com limitação de corrente para energizar protótipos novos: ajustar o limite pouco acima do consumo esperado e observar se a fonte entra em modo de corrente constante",
        legacyRef: "t8#1",
      },
      {
        id: "instrumentacao-e-diagnostico--analisador-logico",
        text: "Analisador lógico de baixo custo baseado em FX2 com firmware livre (`fx2lafw`) e sigrok/PulseView: canais digitais, taxa de amostragem várias vezes maior que o sinal, trigger e decodificadores de UART, I2C e SPI",
        legacyRef: "t8#2",
      },
      {
        id: "instrumentacao-e-diagnostico--osciloscopio",
        text: "Osciloscópio: trigger, base de tempo, acoplamento CC/CA, ripple da alimentação, sinais analógicos, banda passante e tempo de subida (aproximadamente 0,35/banda)",
        legacyRef: "t8#3",
      },
      {
        id: "instrumentacao-e-diagnostico--soldagem-basica-e-esd",
        text: "Soldagem básica THT/SMD (temperatura, fluxo, malha dessoldadora) e cuidados contra ESD; o tópico de soldagem e montagem aprofunda retrabalho e inspeção",
        legacyRef: "t8#4",
      },
      {
        id: "instrumentacao-e-diagnostico--pontas-de-prova-e-terra",
        text: "Pontas de prova 1× e 10×, compensação com o sinal de calibração, garra de terra curta; alerta: no osciloscópio de bancada a garra de terra é ligada ao terra da tomada, e prendê-la num ponto com outro potencial causa curto e pode destruir o circuito e o instrumento",
      },
      {
        id: "instrumentacao-e-diagnostico--metodo-de-diagnostico",
        text: "Método de diagnóstico: inspeção visual, medir curto entre alimentação e GND antes de energizar, conferir trilhos de alimentação e clock primeiro, comparar com uma placa boa, uma hipótese e uma medição por vez, tudo anotado no caderno de bancada",
      },
      {
        id: "instrumentacao-e-diagnostico--instrumentos-sem-hardware",
        text: "Instrumentação sem hardware: analisador lógico do Wokwi exportando VCD para o PulseView, osciloscópio do Falstad e drivers de demonstração do sigrok para treinar decodificação",
      },
    ],
    tools: [
      "Multímetro com categoria de medição adequada ao uso",
      "Fonte de bancada com limite de corrente",
      "Analisador lógico FX2 com `fx2lafw` e sigrok/PulseView",
      "Osciloscópio com pontas 10×",
      "Analisador lógico do Wokwi (sem hardware)",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "sigrok: PulseView",
        url: "https://sigrok.org/wiki/PulseView",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "sigrok: firmware livre fx2lafw para analisadores baseados em FX2",
        url: "https://sigrok.org/wiki/Fx2lafw",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "sigrok: hardware suportado",
        url: "https://sigrok.org/wiki/Supported_hardware",
        free: true,
        lang: "en",
        note: "Confira aqui se um instrumento funciona com software livre antes de comprar.",
      },
      {
        kind: "documentacao",
        title: "Wokwi: guia do analisador lógico",
        url: "https://docs.wokwi.com/guides/logic-analyzer",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva à IA o sintoma, o que você já mediu e com qual instrumento, e peça um plano de diagnóstico ordenado por probabilidade e custo de verificação. Execute as medições você mesmo e volte com os números; não aceite conclusões sem uma medição que as confirme.",
      prompt:
        "Atue como engenheiro de bancada experiente. Sintoma: um sensor I2C responde às vezes e às vezes não; o firmware recebe NACK de forma intermitente. Tenho multímetro, fonte com limite de corrente, analisador lógico FX2 com PulseView e um osciloscópio de duas pontas. (1) Monte um plano de diagnóstico em ordem, do mais provável e barato ao menos provável; (2) para cada passo diga o instrumento, onde ligar as pontas, a configuração (taxa de amostragem, trigger, escala) e o resultado que confirmaria ou descartaria a hipótese; (3) inclua hipóteses elétricas (pull-ups, tempo de subida, alimentação, GND comum) e de firmware (velocidade, clock stretching, endereço); (4) avise sobre qualquer risco de ligação errada das pontas.",
    },
    challenge:
      "No Wokwi, faça um MCU enviar `OK` pela UART a 115200 bit/s e ler um sensor I2C a 100 kHz, com o analisador lógico do simulador nos pinos. Exporte o VCD, abra no PulseView, aplique os decodificadores de UART e I2C e entregue capturas que mostrem: a duração de um bit de UART (deve ficar perto de 8,68 µs), o endereço do sensor com o ACK e a frequência real do SCL. Com hardware, repita com um analisador FX2 e `fx2lafw` numa placa real e compare.",
    mastery: [
      "Mede corrente em série sem queimar o fusível do multímetro e explica por que a ponta precisa voltar ao borne de tensão.",
      "Configura taxa de amostragem e trigger num analisador lógico e decodifica UART, I2C e SPI.",
      "Compensa uma ponta 10× e mede ripple de alimentação no osciloscópio com acoplamento correto.",
      "Explica o risco da garra de terra do osciloscópio de bancada e como medir sem criar curto.",
      "Segue um roteiro de diagnóstico com hipóteses e medições registradas.",
    ],
    selfCheck: [
      {
        question: "Quanto dura um bit numa UART a 115200 bit/s, e quanto dura um quadro 8N1?",
        answer:
          "Um bit dura 1/115200 ≈ 8,68 µs. Um quadro 8N1 tem 10 bits (start, 8 de dados e stop), portanto cerca de 86,8 µs, o que limita a taxa útil a cerca de 11 520 bytes por segundo.",
      },
      {
        question: "Que taxa de amostragem usar num analisador lógico para capturar I2C a 400 kHz?",
        answer:
          "Bem acima da frequência do SCL: uma regra prática é pelo menos 4 vezes, preferindo 10 vezes ou mais para resolver com folga a relação entre as bordas de SCL e SDA (setup e hold), ou seja, de alguns MHz para cima. Tempo de subida se mede com osciloscópio: o analisador só vê transições digitais. Um analisador FX2 com `fx2lafw` chega a 24 MHz, suficiente para esse caso.",
      },
      {
        question: "Por que energizar um protótipo novo com limite de corrente?",
        answer:
          "Porque um curto ou um componente invertido faz a fonte entrar em modo de corrente constante, limitando a energia entregue em vez de queimar trilhas e componentes. O limite deve ficar pouco acima do consumo esperado e é elevado aos poucos enquanto se acompanha a corrente.",
      },
    ],
  }),

  defineTopic("soldagem-e-montagem", {
    summary:
      "Soldar, dessoldar, retrabalhar e inspecionar placas com segurança: ferro e ar quente, ligas e fluxo, SMD à mão, pasta e refluxo, ESD, fumaça e critérios de aceitação.",
    why: "Montar o próprio protótipo, trocar um componente queimado ou soldar um fio de modificação são tarefas frequentes em quem trabalha com embarcados. Uma junta fria gera falhas intermitentes que parecem bug de firmware. Fazer isso com técnica e segurança protege a placa, os componentes sensíveis a ESD e a sua saúde.",
    subtopics: [
      {
        id: "soldagem-e-montagem--ferro-e-pontas",
        text: "Estação de solda com controle de temperatura, escolha de ponta (cônica, chanfrada, faca), estanhagem e limpeza, e ajuste de temperatura conforme a liga, a massa térmica e o limite do componente",
      },
      {
        id: "soldagem-e-montagem--ligas-e-fluxo",
        text: "Ligas com chumbo (Sn63Pb37, eutética, fusão em torno de 183 °C) × sem chumbo (ex.: SAC305, fusão em torno de 217 °C), tipos de fluxo (no-clean, rosin, solúvel em água) e limpeza com álcool isopropílico",
      },
      {
        id: "soldagem-e-montagem--tht-e-smd-a-mao",
        text: "THT e SMD à mão: passivos 0805 e 0603, SOIC, QFP por arraste (drag soldering), pads térmicos; defeitos típicos como junta fria, ponte de solda, tombstoning e falta de molhagem",
      },
      {
        id: "soldagem-e-montagem--retrabalho-com-ar-quente",
        text: "Retrabalho com ar quente: temperatura e vazão, pré-aquecimento da placa, proteção dos vizinhos com fita de poliimida, remoção de QFN e conectores, malha dessoldadora e sugador; BGA como panorama",
      },
      {
        id: "soldagem-e-montagem--pasta-estencil-e-refluxo",
        text: "Pasta de solda, estêncil e refluxo: perfil térmico (pré-aquecimento, imersão, pico, resfriamento) do datasheet da pasta, sensibilidade à umidade (MSL) e secagem, e o que enviar para montagem terceirizada (BOM e arquivo de posicionamento)",
      },
      {
        id: "soldagem-e-montagem--seguranca-fumaca-esd-e-queimaduras",
        text: "Segurança: fumaça de fluxo irrita as vias respiratórias (use extrator com filtro e ventilação), chumbo exige lavar as mãos e não comer na bancada, ferro sempre no suporte, óculos ao cortar terminais, e ESD com pulseira aterrada por resistor, manta dissipativa e embalagens antiestáticas",
      },
      {
        id: "soldagem-e-montagem--normas-ipc-panorama",
        text: "Normas como referência: IPC-A-610 (aceitabilidade de montagens eletrônicas) e IPC J-STD-001 (requisitos de soldagem) definem classes e critérios de inspeção; são normas pagas, úteis como vocabulário e critério, não como requisito para protótipos",
      },
      {
        id: "soldagem-e-montagem--inspecao-e-primeira-energizacao",
        text: "Inspeção e primeira energização: lupa ou microscópio, continuidade e ausência de curto entre trilhos antes de ligar, energização com limite de corrente e checklist de bring-up placa a placa",
      },
    ],
    tools: [
      "Estação de solda com controle de temperatura e pontas variadas",
      "Estação de ar quente para retrabalho",
      "Fluxo no-clean, malha dessoldadora e álcool isopropílico",
      "Lupa ou microscópio de bancada",
      "Extrator de fumaça com filtro",
      "Pulseira ESD e manta dissipativa",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: Absolute Maximum Ratings for Soldering (SNOA549)",
        url: "https://www.ti.com/lit/an/snoa549c/snoa549c.pdf",
        free: true,
        lang: "en",
        note: "Limites de temperatura e tempo na soldagem e no refluxo de componentes.",
      },
      {
        kind: "datasheet-manual",
        title: "Texas Instruments: Electrostatic Discharge (ESD) (SSYA010)",
        url: "https://www.ti.com/lit/an/ssya010a/ssya010a.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "IPC: catálogo de normas (IPC-A-610, J-STD-001)",
        url: "https://www.ipc.org/ipc-standards",
        free: false,
        lang: "en",
        note: "Normas pagas; a página oficial descreve o escopo de cada uma.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar checklists de inspeção e roteiros de retrabalho e para interpretar o perfil de refluxo de um datasheet. Para temperaturas e tempos, a fonte de verdade é o datasheet da liga, da pasta e do componente; confira antes de aplicar.",
      prompt:
        "Atue como técnico de montagem eletrônica. Preciso trocar um CI QFN com pad térmico numa placa de duas camadas, perto de um conector plástico e de capacitores 0402. (1) Monte um roteiro passo a passo de retrabalho com ar quente: preparo, proteção dos vizinhos, pré-aquecimento, remoção, limpeza dos pads, aplicação de pasta ou estanho, recolocação e inspeção; (2) diga quais parâmetros eu devo tirar do datasheet do componente e da pasta (temperatura de pico, tempo acima do liquidus, MSL) em vez de usar valores genéricos; (3) liste os defeitos prováveis e como inspecioná-los sem raio X; (4) inclua os cuidados de segurança com fumaça, queimadura e ESD.",
    },
    challenge:
      "Sem hardware: a partir do datasheet de uma pasta de solda e de um CI real, monte o perfil de refluxo (gráfico temperatura × tempo com as faixas permitidas), um checklist de inspeção baseado nos defeitos clássicos e um roteiro de primeira energização com limite de corrente para uma placa sua do KiCad. Com hardware: solde um kit com THT e SMD 0805, inspecione cada junta com lupa, documente com fotos as corrigidas e prove com o multímetro que não há curto entre os trilhos antes de energizar. Use extrator de fumaça e pulseira ESD.",
    mastery: [
      "Solda e dessolda passivos 0805 e um SOIC sem pontes nem juntas frias, conferindo com lupa.",
      "Explica a diferença prática entre ligas com e sem chumbo e ajusta o processo para cada uma.",
      "Planeja um retrabalho com ar quente protegendo componentes vizinhos e respeitando os limites do datasheet.",
      "Aplica as medidas de proteção contra fumaça, chumbo, queimadura e ESD sem precisar de lembrete.",
    ],
    selfCheck: [
      {
        question: "Como reconhecer uma junta fria e por que ela é perigosa?",
        answer:
          "Ela tem aspecto opaco, granulado ou em bola, sem molhar bem o pad e o terminal, geralmente por calor insuficiente ou movimento durante o resfriamento. É perigosa porque pode conduzir no teste e falhar com vibração ou variação de temperatura, gerando defeitos intermitentes difíceis de reproduzir.",
      },
      {
        question: "Para que servem a pulseira ESD e o resistor em série com ela?",
        answer:
          "A pulseira mantém o corpo no mesmo potencial da bancada aterrada, escoando cargas estáticas antes que elas descarreguem nos componentes. O resistor em série, tipicamente da ordem de megaohms, limita a corrente para que, se você tocar numa tensão perigosa, a pulseira não vire um caminho direto para a terra.",
      },
      {
        question: "O que significa a classificação MSL de um componente?",
        answer:
          "É o nível de sensibilidade à umidade (moisture sensitivity level). Encapsulamentos plásticos absorvem umidade do ar, e no refluxo essa água vaporiza e pode trincar o encapsulamento. O MSL diz por quanto tempo o componente pode ficar exposto depois de aberta a embalagem selada e quando é preciso secá-lo em estufa antes de soldar.",
      },
    ],
  }),
];
