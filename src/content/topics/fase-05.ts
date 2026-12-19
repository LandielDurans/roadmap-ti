import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_05: Topic[] = [
  defineTopic("sinais-e-sistemas", {
    summary:
      "A base matemática de todo sistema que mede e processa sinais: senoides, sistemas lineares, amostragem, Nyquist, aliasing, quantização, espectro com FFT, janelamento, resposta em frequência e decibéis.",
    why: "Todo ADC amostra e quantiza, e todo erro nesse passo é irreversível: um sinal com aliasing não pode ser consertado por software. Escolher taxa de amostragem, filtro anti-aliasing e resolução de forma consciente separa medições confiáveis de números enganosos. É também o vocabulário que DSP, controle, áudio, vibração e Edge AI pressupõem.",
    subtopics: [
      {
        id: "sinais-e-sistemas--sinais-e-senoides",
        text: "Sinais contínuos e discretos, periódicos e aperiódicos; senoide com amplitude, frequência e fase (ω = 2πf), valor médio e valor eficaz (RMS); notação complexa e fasores",
      },
      {
        id: "sinais-e-sistemas--sistemas-lti-e-convolucao",
        text: "Sistemas lineares e invariantes no tempo (LTI): resposta ao impulso, convolução, causalidade, estabilidade; por que uma senoide entra e sai de um LTI com a mesma frequência",
      },
      {
        id: "sinais-e-sistemas--amostragem-e-nyquist",
        text: "Amostragem e teorema de Nyquist-Shannon: taxa de amostragem acima do dobro da maior frequência presente no sinal (não só a de interesse), frequência de Nyquist = fs / 2",
      },
      {
        id: "sinais-e-sistemas--aliasing-e-anti-aliasing",
        text: "Aliasing: frequências acima de fs / 2 dobram para dentro da banda (alias em |f − k × fs|); filtro anti-aliasing analógico antes do ADC, sobreamostragem e decimação como alternativa",
      },
      {
        id: "sinais-e-sistemas--quantizacao",
        text: "Quantização: passo q = faixa / 2^N, erro de quantização, SQNR ideal de cerca de 6,02 × N + 1,76 dB para senoide em fundo de escala, número efetivo de bits (ENOB) e por que ruído e referência limitam o ADC real",
      },
      {
        id: "sinais-e-sistemas--fourier-e-fft",
        text: "Série e transformada de Fourier, DFT e FFT: resolução em frequência Δf = fs / N, bins, espectro de magnitude e fase, espectro unilateral e escala correta da amplitude",
      },
      {
        id: "sinais-e-sistemas--janelamento-e-vazamento",
        text: "Vazamento espectral (leakage) e janelamento: retangular, Hann, Hamming, Blackman e flat-top; largura do lóbulo principal × atenuação dos lóbulos laterais; zero padding interpola mas não aumenta a resolução",
      },
      {
        id: "sinais-e-sistemas--resposta-em-frequencia",
        text: "Resposta em frequência e diagrama de Bode: frequência de corte a −3 dB, inclinação de −20 dB por década por polo, fase, polos e zeros; filtro RC de primeira ordem com fc = 1 / (2πRC)",
      },
      {
        id: "sinais-e-sistemas--decibeis",
        text: "Decibéis: 20 × log10 para razões de amplitude e 10 × log10 para potência; dBV, dBm, dBFS; somar ganhos em dB ao encadear estágios",
      },
      {
        id: "sinais-e-sistemas--laplace-e-z",
        text: "Transformadas de Laplace e Z como ferramenta: função de transferência, polos no semiplano esquerdo (contínuo) e dentro do círculo unitário (discreto), ponte para controle e DSP",
      },
    ],
    tools: [
      "Python com NumPy (`numpy.fft`), SciPy (`scipy.signal`) e Matplotlib",
      "Jupyter para experimentos com gráficos",
      "Falstad (simulador de circuitos e de filtros) para ver resposta em frequência",
      "ngspice para análise AC de filtros analógicos",
      "Osciloscópio com FFT ou placa de som + software de espectro para medir sinais reais",
    ],
    resources: [
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.003: Signals and Systems",
        url: "https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NumPy: transformada discreta de Fourier (`numpy.fft`)",
        url: "https://numpy.org/doc/stable/reference/routines.fft.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy: processamento de sinais (`scipy.signal`)",
        url: "https://docs.scipy.org/doc/scipy/reference/signal.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Falstad: applet de série de Fourier",
        url: "https://www.falstad.com/fourier/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA explica bem os conceitos, mas confunde fatores de escala da FFT e erra contas de aliasing. Peça sempre uma explicação acompanhada de um script Python que você roda e confere no gráfico. Se o gráfico contradiz a explicação, o gráfico vence: refaça a pergunta com o resultado.",
      prompt:
        "Sou estudante de engenharia aprendendo amostragem. Quero medir vibração de um motor que gira a 3600 rpm e cujas falhas de rolamento aparecem até cerca de [frequência] Hz, usando um acelerômetro digital cuja taxa de saída vai até [ODR do datasheet]. (1) Explique qual taxa de amostragem mínima e qual taxa recomendada eu devo usar, e por que 100 Hz seria inútil; (2) explique o que é aliasing com um exemplo numérico do meu caso; (3) diga se o sensor tem filtro anti-aliasing interno ou se eu preciso de um, e o que conferir no datasheet; (4) escreva um script Python que gere a senoide, amostre em duas taxas diferentes, mostre o alias e plote o espectro com janela de Hann e escala de amplitude correta. Comente cada linha do script que envolve escala da FFT.",
    },
    challenge:
      "Em Python, gere a soma de senoides de 50 Hz (amplitude 1) e 120 Hz (amplitude 0,5) mais ruído e: (1) amostre a 1 kHz e mostre o espectro com e sem janela de Hann, com amplitudes corretas; (2) amostre a 200 Hz e explique onde o componente de 120 Hz aparece e por quê; (3) quantize para 8 e 12 bits e compare o SQNR medido com 6,02 × N + 1,76 dB. Critérios: gráficos com eixos em Hz e dB, valores numéricos no notebook e uma conclusão de três frases.",
    mastery: [
      "Calcula a frequência em que um sinal acima de fs / 2 aparece após a amostragem.",
      "Escolhe taxa de amostragem e filtro anti-aliasing para um sensor e um fenômeno dados.",
      "Calcula e plota uma FFT com eixo de frequência e amplitude corretos e explica o efeito da janela.",
      "Converte entre razões lineares e decibéis de cabeça para os casos comuns (×2, ×10, ×0,707).",
      "Desenha o Bode aproximado de um filtro RC e confere com simulação.",
    ],
    selfCheck: [
      {
        question: "Um sinal de 700 Hz é amostrado a 1 kHz. Em que frequência ele aparece?",
        answer:
          "A frequência de Nyquist é 500 Hz e 700 Hz está acima dela, então dobra para |700 − 1000| = 300 Hz. Depois de amostrado, não há como distinguir esse sinal de uma senoide real de 300 Hz; só um filtro anti-aliasing antes do ADC evita o problema.",
      },
      {
        question:
          "Uma FFT de 1024 pontos a 8 kHz tem que resolução em frequência? Zero padding até 4096 pontos melhora a resolução?",
        answer:
          "Δf = fs / N = 8000 / 1024, cerca de 7,8 Hz por bin. Zero padding deixa o espectro mais suave (interpola entre bins), mas não separa duas frequências mais próximas que cerca de fs / N do registro original: para isso é preciso observar o sinal por mais tempo, isto é, mais amostras reais.",
      },
      {
        question: "Quanto é −3 dB, −6 dB e −20 dB em razão de amplitude?",
        answer:
          "Em amplitude (20 × log10): −3 dB é cerca de 0,707 (metade da potência), −6 dB é cerca de 0,5 e −20 dB é 0,1. Em potência (10 × log10), −3 dB é metade e −10 dB é um décimo.",
      },
    ],
  }),

  defineTopic("dsp-pratico", {
    summary:
      "Filtros e análise espectral rodando em microcontroladores: média móvel, filtros FIR e IIR, projeto em Python com `scipy.signal`, implementação em ponto fixo (Q15/Q31) com CMSIS-DSP e verificação contra vetores de referência.",
    why: "Sinais de sensores chegam com ruído, deriva e interferência da rede elétrica, e boa parte do valor de um produto embarcado está em limpar e interpretar esses sinais com pouca memória e pouco processamento. DSP bem feito é projetado no PC, implementado com aritmética adequada ao MCU e provado com testes, não ajustado por tentativa.",
    subtopics: [
      {
        id: "dsp-pratico--media-movel-e-ema",
        text: "Média móvel de N pontos (implementação com soma acumulada, atraso de (N − 1) / 2 amostras, zeros em múltiplos de fs / N) e média móvel exponencial y += α × (x − y) como IIR de primeira ordem",
      },
      {
        id: "dsp-pratico--filtros-fir",
        text: "Filtros FIR: convolução com coeficientes, fase linear com coeficientes simétricos, atraso de grupo, projeto por janela (`scipy.signal.firwin`) e custo de N multiplicações por amostra",
      },
      {
        id: "dsp-pratico--filtros-iir",
        text: "Filtros IIR: Butterworth, Chebyshev e notch, biquads em cascata (seções de segunda ordem, `output='sos'`), estabilidade, sensibilidade à quantização dos coeficientes e forma direta II transposta",
      },
      {
        id: "dsp-pratico--ponto-fixo-q15",
        text: "Ponto fixo: formato Q15 (faixa de −1 a 1 − 2^−15) e Q31, produto Q15 × Q15 em Q30 com deslocamento de 15 bits, arredondamento, saturação e escalonamento para evitar overflow em acumuladores",
      },
      {
        id: "dsp-pratico--cmsis-dsp",
        text: "CMSIS-DSP: `arm_fir_q15`, `arm_biquad_cascade_df1_q15`, `arm_rfft_fast_f32`, funções estatísticas; aceleração SIMD só em núcleos com extensão DSP (Cortex-M4/M7/M33 com DSP, M55 com Helium), ausente no M0/M0+; ESP-DSP como equivalente da Espressif",
      },
      {
        id: "dsp-pratico--processamento-em-blocos",
        text: "Processamento em blocos com DMA em buffer duplo (ping-pong), orçamento de ciclos por amostra, estado do filtro entre blocos e medição do tempo de execução (contador de ciclos DWT ou GPIO + osciloscópio)",
      },
      {
        id: "dsp-pratico--prototipo-em-python",
        text: "Prototipagem em Python: `butter`, `firwin`, `freqz`/`sosfreqz`, `lfilter`/`sosfilt`, `welch`; exportar coeficientes para C e comparar a saída do C com vetores de referência (golden vectors) gerados no Python",
      },
      {
        id: "dsp-pratico--decimacao-e-taxa",
        text: "Mudança de taxa: decimação com filtro antes de descartar amostras, interpolação, sobreamostragem do ADC para ganhar resolução efetiva",
      },
      {
        id: "dsp-pratico--tecnicas-uteis",
        text: "Técnicas úteis em produto: filtro de mediana contra picos, algoritmo de Goertzel para detectar um tom, envelope e RMS, detecção de limiar com histerese e remoção de componente DC",
      },
    ],
    tools: [
      "Python com SciPy (`scipy.signal`), NumPy e Matplotlib",
      "CMSIS-DSP (Arm) e ESP-DSP (Espressif)",
      "GCC no PC para testar a implementação em C contra vetores de referência",
      "Renode ou QEMU para rodar código Cortex-M sem placa",
      "Contador de ciclos DWT ou analisador lógico para medir tempo de execução",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "CMSIS-DSP (Arm): documentação da biblioteca",
        url: "https://arm-software.github.io/CMSIS-DSP/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy: `scipy.signal` (projeto e aplicação de filtros)",
        url: "https://docs.scipy.org/doc/scipy/reference/signal.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ESP-DSP: biblioteca de DSP da Espressif",
        url: "https://docs.espressif.com/projects/esp-dsp/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.341: Discrete-Time Signal Processing",
        url: "https://ocw.mit.edu/courses/6-341-discrete-time-signal-processing-fall-2005/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Projete o filtro com a IA explicando as escolhas, mas gere os coeficientes com SciPy, nunca copiados da resposta. Peça à IA para revisar a implementação em ponto fixo procurando overflow e perda de precisão, e prove tudo com vetores de referência: a saída do C precisa bater com a do Python dentro de uma tolerância que você justificou.",
      prompt:
        "Atue como engenheiro de DSP embarcado. Tenho um sinal amostrado a [fs] com interesse na faixa de [faixa] e interferência de 60 Hz da rede e de [outra fonte]. O alvo é um [MCU, ex.: Cortex-M4F] com [RAM livre] e orçamento de [ciclos ou porcentagem de CPU]. (1) Compare FIR e IIR para este caso (ordem necessária, atraso, fase, custo por amostra); (2) escreva o script Python com `scipy.signal` que projeta o filtro escolhido e plota a resposta em frequência; (3) explique como converter os coeficientes para Q15 ou usar float, e onde pode haver overflow; (4) diga quais funções do CMSIS-DSP usar e como validar a saída em C contra o Python com vetores de teste. Não invente coeficientes: gere-os no script.",
    },
    challenge:
      "Projete em Python um filtro IIR passa-baixas Butterworth de 4ª ordem (duas seções biquad) para fs = 1 kHz e fc = 40 Hz, exporte os coeficientes, implemente em C em float e em Q15 (à mão ou com CMSIS-DSP) e rode no PC sobre um sinal de teste com 10 Hz + 150 Hz + ruído. Critérios: erro máximo entre C float e SciPy menor que 1e-5; erro do Q15 medido e explicado; gráfico das três saídas; se tiver Cortex-M4 (real ou no Renode), o número de ciclos por amostra medido.",
    mastery: [
      "Projeta um FIR e um IIR em SciPy a partir de especificações e explica a escolha.",
      "Implementa um biquad em C, em float e em Q15, e prova a equivalência com vetores de referência.",
      "Identifica e evita overflow e perda de precisão em aritmética de ponto fixo.",
      "Mede o custo em ciclos de um filtro num MCU e decide se cabe no orçamento.",
    ],
    selfCheck: [
      {
        question:
          "Por que se implementa um IIR de ordem alta como cascata de biquads em vez de uma única equação de diferenças?",
        answer:
          "Porque os polos de um filtro de ordem alta ficam muito sensíveis à quantização dos coeficientes: um pequeno erro de arredondamento pode deslocá-los para fora do círculo unitário e tornar o filtro instável ou distorcido. Seções de segunda ordem mantêm cada par de polos isolado, com coeficientes de faixa menor e comportamento numérico bem mais robusto.",
      },
      {
        question: "Quanto vale 0x4000 em Q15 e qual o resultado em Q15 de 0x4000 × 0x4000?",
        answer:
          "0x4000 = 16384 e 16384 / 32768 = 0,5. O produto inteiro é 268 435 456 (Q30); deslocado 15 bits à direita dá 8192 = 0x2000, que em Q15 vale 0,25, como esperado para 0,5 × 0,5.",
      },
      {
        question: "Um FIR de 64 coeficientes simétricos a 1 kHz atrasa o sinal em quanto?",
        answer:
          "Um FIR de fase linear com N coeficientes atrasa (N − 1) / 2 amostras: 31,5 amostras, ou 31,5 ms a 1 kHz, igual para todas as frequências. Em controle ou interface com usuário esse atraso pode ser inaceitável, o que leva a preferir IIR ou filtros mais curtos.",
      },
    ],
  }),

  defineTopic("controle-e-pid", {
    summary:
      "Controle em malha fechada para quem escreve firmware: modelar a planta pela resposta ao degrau, entender as ações P, I e D, discretizar o PID, tratar saturação e windup, sintonizar com método e validar em simulação antes do hardware.",
    why: "Temperatura, velocidade de motor, posição, tensão de fonte e nível de tanque são controlados por malhas que rodam em firmware. Um PID copiado sem entender oscila, satura ou demora demais, e o problema quase sempre está em amostragem, saturação ou sintonia, não na fórmula. Simular a malha no PC antes de ligar o atuador economiza tempo e hardware.",
    subtopics: [
      {
        id: "controle-e-pid--malha-aberta-e-fechada",
        text: "Malha aberta × fechada: referência (setpoint), erro, planta, sensor e atuador; perturbações, ruído de medição e por que realimentação corrige o que o modelo não prevê",
      },
      {
        id: "controle-e-pid--modelagem-de-primeira-ordem",
        text: "Modelagem de primeira ordem com atraso (FOPDT) pela resposta ao degrau: ganho K, constante de tempo τ (63,2 por cento da variação final) e tempo morto θ; identificar a partir de dados registrados",
      },
      {
        id: "controle-e-pid--acoes-p-i-d",
        text: "Ações P, I e D: proporcional reduz o erro mas deixa erro em regime em plantas sem integrador, integral elimina esse erro e pode oscilar, derivativa antecipa e amplifica ruído; métricas de sobressinal, tempo de acomodação e erro em regime",
      },
      {
        id: "controle-e-pid--discretizacao",
        text: "Discretização: período de amostragem fixo por timer, aproximações de Euler e Tustin (bilinear), forma posicional × forma incremental (velocidade) e `scipy.signal.cont2discrete` para conferir",
      },
      {
        id: "controle-e-pid--saturacao-e-anti-windup",
        text: "Saturação do atuador e anti-windup: integração condicional (clamping) e back-calculation; derivativa sobre a medição para evitar o chute derivativo; filtro passa-baixas na ação D",
      },
      {
        id: "controle-e-pid--sintonia",
        text: "Sintonia: manual guiada por dados, Ziegler-Nichols (agressivo, ponto de partida), métodos baseados em modelo como lambda/IMC e SIMC; sempre registrar resposta ao degrau antes e depois",
      },
      {
        id: "controle-e-pid--estabilidade-e-amostragem",
        text: "Estabilidade e amostragem: atraso e tempo morto reduzem a margem, regra prática de amostrar bem mais rápido que a dinâmica de malha fechada, efeito de jitter e de filtros no sensor",
      },
      {
        id: "controle-e-pid--estruturas-avancadas",
        text: "Estruturas além do PID simples: feedforward, malhas em cascata (corrente → velocidade → posição), transferência sem solavanco (bumpless) entre manual e automático e controle liga-desliga com histerese",
      },
      {
        id: "controle-e-pid--simulacao-e-implementacao",
        text: "Simulação no PC da planta discreta + controlador antes do hardware, implementação em C testável (struct de estado, função `pid_step()` pura) e telemetria para registrar setpoint, medição e saída",
      },
    ],
    tools: [
      "Python com SciPy (`scipy.signal`), NumPy e Matplotlib para modelar e simular",
      "Jupyter para registrar experimentos de sintonia",
      "Implementação em C com testes no PC (Unity) e no MCU",
      "Telemetria serial + script Python para plotar a resposta em tempo real",
      "CMSIS-DSP (funções PID) como referência de implementação",
    ],
    resources: [
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.302: Feedback Systems",
        url: "https://ocw.mit.edu/courses/6-302-feedback-systems-spring-2007/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 2.14: Analysis and Design of Feedback Control Systems",
        url: "https://ocw.mit.edu/courses/2-14-analysis-and-design-of-feedback-control-systems-spring-2014/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy: `cont2discrete` (discretização de sistemas)",
        url: "https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.cont2discrete.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CMSIS-DSP: funções de controle PID",
        url: "https://arm-software.github.io/CMSIS-DSP/latest/group__PID.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar e revisar, não para sintonizar no escuro: ganhos só fazem sentido para a sua planta, então forneça o modelo identificado ou os dados do degrau. Exija que toda sugestão de ganho venha com o script de simulação que mostra a resposta, e confira na simulação antes de aplicar no hardware.",
      prompt:
        "Atue como engenheiro de controle revisando um PID em firmware. Planta: [descrição], identificada por degrau como primeira ordem com K = [valor], τ = [valor] s e tempo morto θ = [valor] s. Atuador satura em [mín, máx]. Laço roda a [frequência] Hz. (1) Escreva um script Python que simule a planta discreta com o meu PID abaixo, incluindo saturação, e plote setpoint, saída e esforço de controle; (2) aponte problemas no meu código: discretização, windup, chute derivativo, unidades de tempo; (3) sugira ganhos iniciais por um método baseado em modelo (lambda/IMC ou SIMC), mostrando as fórmulas usadas; (4) diga que métricas eu devo medir no hardware para confirmar.\n\n[cole o código C do PID]",
    },
    challenge:
      "Em Python, simule uma planta térmica de primeira ordem (K = 2 °C por unidade, τ = 60 s, θ = 5 s, atuador de 0 a 100) amostrada a 1 Hz. Implemente o mesmo PID em Python e em C (compilado no PC, chamado com os mesmos vetores), com saturação e anti-windup por integração condicional. Critérios: degrau de 25 °C para 60 °C sem sobressinal maior que 5 °C; comparação com e sem anti-windup num gráfico; saída do C idêntica à do Python dentro de 1e-6.",
    mastery: [
      "Identifica K, τ e θ a partir de uma resposta ao degrau registrada.",
      "Implementa um PID discreto com saturação, anti-windup e derivativa sobre a medição, testado no PC.",
      "Explica o efeito de cada ganho e diagnostica oscilação, lentidão e erro em regime num gráfico.",
      "Sintoniza uma malha por método baseado em modelo e valida em simulação antes do hardware.",
    ],
    selfCheck: [
      {
        question: "O que é windup e quando ele aparece?",
        answer:
          "Quando o atuador satura (por exemplo, aquecedor em potência máxima), o erro continua existindo e a integral continua acumulando, mesmo sem efeito na planta. Quando a medição finalmente chega ao setpoint, a integral enorme mantém o atuador saturado por muito tempo e gera grande sobressinal. Anti-windup congela ou corrige a integral enquanto a saída está saturada.",
      },
      {
        question: "Por que calcular a derivativa sobre a medição em vez de sobre o erro?",
        answer:
          "Porque um degrau no setpoint faz o erro mudar instantaneamente, e a derivada do erro vira um pico enorme na saída (chute derivativo). Como a planta não muda de forma instantânea, derivar a medição dá a mesma ação de amortecimento sem esse pico.",
      },
      {
        question: "Numa resposta ao degrau de primeira ordem, como estimar τ?",
        answer:
          "Descontado o tempo morto, τ é o tempo para a saída atingir cerca de 63,2 por cento da variação final. Em cerca de 4τ ela chega perto de 98 por cento. O ganho K é a variação final da saída dividida pela variação do degrau de entrada.",
      },
    ],
  }),

  defineTopic("motores-e-acionamentos", {
    summary:
      "Acionar e controlar motores DC, de passo e BLDC a partir de um MCU: ponte H, PWM, diodos de roda livre, corrente de partida, drivers dedicados, encoders e controle de velocidade, com os cuidados de segurança que alta corrente exige.",
    why: "Robótica, automação, drones, impressoras 3D e eletrodomésticos dependem de motores bem acionados. Os erros clássicos (MOSFET queimado por indutância, MCU que reinicia na partida do motor, motor de passo perdendo passos) vêm de não entender a parte elétrica. Este tópico junta potência, PWM, sensores e controle num sistema real.",
    subtopics: [
      {
        id: "motores-e-acionamentos--motor-dc-escovado",
        text: "Motor DC escovado: torque proporcional à corrente, velocidade proporcional à tensão menos a força contraeletromotriz, corrente de partida (rotor travado) = V / R da armadura, muito maior que a nominal",
      },
      {
        id: "motores-e-acionamentos--ponte-h",
        text: "Ponte H: quatro chaves, sentido de giro, modos de freio e roda livre (coast), curto de braço (shoot-through) e tempo morto (dead time); drivers integrados com proteção × pontes discretas",
      },
      {
        id: "motores-e-acionamentos--pwm-e-flyback",
        text: "PWM no motor: frequência acima da faixa audível × perdas de chaveamento; diodos de roda livre (diodos de corpo ou Schottky) para a corrente da indutância e capacitor de desacoplamento junto ao driver",
      },
      {
        id: "motores-e-acionamentos--alimentacao-e-ruido",
        text: "Alimentação e ruído: fonte dimensionada para a corrente de partida, capacitor de reserva (bulk), energia regenerada que eleva a tensão do barramento, terra de potência separado do terra de sinal e MCU que reinicia por queda de tensão",
      },
      {
        id: "motores-e-acionamentos--medicao-de-corrente-e-protecao",
        text: "Medição de corrente com shunt e amplificador, limitação de corrente, proteção contra sobrecorrente, sobretemperatura e travamento do rotor",
      },
      {
        id: "motores-e-acionamentos--motor-de-passo",
        text: "Motor de passo bipolar × unipolar, passo completo, meio passo e micropasso, driver STEP/DIR com limite de corrente ajustado conforme o datasheet, rampas de aceleração e perda de passos",
      },
      {
        id: "motores-e-acionamentos--bldc",
        text: "BLDC: três fases, comutação trapezoidal de seis passos com sensores Hall, operação sem sensor por força contraeletromotriz e panorama de controle orientado a campo (FOC: transformadas de Clarke e Park)",
      },
      {
        id: "motores-e-acionamentos--encoders",
        text: "Encoders incrementais em quadratura (canais A/B, índice Z), decodificação ×4 com timer em modo encoder, PPR × contagens por volta, cálculo de velocidade por contagem em janela ou por período entre pulsos",
      },
      {
        id: "motores-e-acionamentos--servo-e-controle",
        text: "Servo de hobby (pulso PWM de período de cerca de 20 ms) e controle de velocidade/posição com PID e malha de corrente interna; integração com o tópico de controle",
      },
      {
        id: "motores-e-acionamentos--seguranca",
        text: "Segurança: alta corrente aquece fios e trilhas, baterias de lítio (LiPo) podem incendiar em curto, peças girando prendem dedos e cabelo; fusível, botão de emergência acessível e primeiros testes com limite de corrente na fonte",
      },
    ],
    tools: [
      "Drivers integrados de ponte H e de motor de passo (com proteção de corrente e temperatura)",
      "Fonte de bancada com limite de corrente",
      "Osciloscópio com ponta de corrente ou shunt para ver a corrente do motor",
      "Wokwi (motor de passo, driver A4988, servo) e Falstad (ponte H, diodo de roda livre)",
      "Python para registrar e plotar velocidade e corrente",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TI: visão geral de drivers de motor (DC escovado, passo, BLDC)",
        url: "https://www.ti.com/motor-drivers/overview.html",
        free: true,
        lang: "en",
        note: "As páginas de cada driver trazem datasheet e notas de aplicação sobre layout e proteção.",
      },
      {
        kind: "documentacao",
        title: "TI: Understanding Smart Gate Drive (SLVA714)",
        url: "https://www.ti.com/lit/pdf/slva714",
        free: true,
        lang: "en",
        note: "Explica chaveamento de MOSFETs em pontes, tempo morto e taxa de subida.",
      },
      {
        kind: "ferramenta",
        title: "Wokwi: motor de passo",
        url: "https://docs.wokwi.com/parts/wokwi-stepper-motor",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Wokwi: driver A4988",
        url: "https://docs.wokwi.com/parts/wokwi-a4988",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
        note: "Simule ponte H com carga indutiva e veja o efeito de remover os diodos de roda livre.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para dimensionar e revisar o acionamento, mas todo valor elétrico (corrente de partida, RDS(on), corrente de pico do driver, dissipação) precisa ser conferido no datasheet do motor e do driver. Peça que ela liste os modos de falha e os cuidados de segurança. Teste primeiro com fonte limitada em corrente, nunca direto numa bateria de lítio.",
      prompt:
        "Atue como engenheiro de eletrônica de potência revisando o acionamento de um motor DC de [tensão] com resistência de armadura de [valor] Ω e corrente nominal de [valor] A, a partir de um MCU de 3,3 V [modelo], alimentado por [fonte ou bateria]. (1) Calcule a corrente de partida e diga se o driver [modelo ou ponte discreta] aguenta, citando o parâmetro do datasheet que devo conferir; (2) revise o esquema: diodos de roda livre, tempo morto, capacitor de reserva, separação de terras, MOSFET com RDS(on) especificado no VGS que eu realmente aplico; (3) sugira frequência de PWM e explique o compromisso; (4) liste os cuidados de segurança para os primeiros testes (limite de corrente, fusível, proteção de bateria). Marque como 'conferir no datasheet' todo número que você não tiver certeza.",
    },
    challenge:
      "No Wokwi, controle um motor de passo com driver A4988 (STEP/DIR) com rampa trapezoidal de aceleração e um servo por PWM, ambos comandados por serial. No Falstad, monte uma ponte H com motor modelado como indutor + resistor, mostre o pico de tensão ao desligar sem diodos e o efeito dos diodos. Se for para a bancada com motor DC e encoder: fonte com limite de corrente, fusível e nada de bateria LiPo sem proteção. Critérios: gráfico de velocidade da rampa, capturas do Falstad e cálculo da corrente de partida do seu motor.",
    mastery: [
      "Calcula a corrente de partida de um motor DC e dimensiona fonte, driver e fusível a partir dela.",
      "Explica tempo morto, roda livre e freio numa ponte H e por que o shoot-through destrói a ponte.",
      "Configura um timer em modo encoder e mede velocidade em rpm com resolução conhecida.",
      "Aciona um motor de passo com rampa de aceleração sem perder passos.",
      "Lista e aplica os cuidados de segurança com alta corrente e baterias de lítio.",
    ],
    selfCheck: [
      {
        question:
          "Um motor de 12 V tem armadura de 2 Ω e corrente nominal de 0,8 A. Qual a corrente na partida?",
        answer:
          "Com o rotor parado não há força contraeletromotriz, então I = V / R = 12 V / 2 Ω = 6 A, mais de sete vezes a nominal. O driver, a fonte, o fusível e as trilhas precisam suportar esse pico, ou o firmware precisa limitar a partida com rampa de PWM ou limitação de corrente.",
      },
      {
        question:
          "Um encoder de 500 PPR é lido em quadratura ×4. Quantas contagens por volta e qual a velocidade se o contador avança 1000 em 10 ms?",
        answer:
          "×4 dá 2000 contagens por volta. 1000 contagens em 10 ms são 0,5 volta em 0,01 s, ou 50 voltas por segundo, que são 3000 rpm.",
      },
      {
        question:
          "Por que o MCU reinicia quando o motor parte, mesmo com fonte de corrente suficiente?",
        answer:
          "Causas típicas: queda de tensão nos fios e na fonte com o pico de corrente, ruído de chaveamento acoplado pelo terra comum mal roteado, ou picos da indutância sem roda livre adequada. Soluções: capacitor de reserva junto ao driver, terra de potência separado ligado ao terra de sinal num único ponto, regulador do MCU com folga e desacoplamento, e rampa de partida.",
      },
    ],
  }),

  defineTopic("esquematicos-e-pcb-kicad", {
    summary:
      "Do esquemático à placa fabricada com KiCad (versão estável vigente; confira em kicad.org): ler esquemáticos comerciais, desenhar com ERC, escolher footprints, fazer layout de duas camadas com regras do fabricante e gerar Gerber, furação e BOM.",
    why: "Projetar a própria placa tira o projeto da protoboard e prova que você entende o hardware em que o firmware roda. Ler esquemáticos de placas de desenvolvimento é rotina de quem escreve firmware: é ali que se descobre qual pino tem pull-up, qual regulador alimenta o quê e onde ficam os pontos de teste. O KiCad é livre e usado em projetos profissionais e abertos.",
    subtopics: [
      {
        id: "esquematicos-e-pcb-kicad--leitura-de-esquematicos",
        text: "Leitura de esquemáticos de placas comerciais (ex.: placa de desenvolvimento ESP32 ou STM32 Nucleo): blocos de alimentação, reset e boot, cristal, USB, desacoplamento e pinos com pull-up",
        legacyRef: "t9#0",
      },
      {
        id: "esquematicos-e-pcb-kicad--esquematico-no-kicad-e-erc",
        text: "Esquemático no KiCad: símbolos, labels (locais, globais, hierárquicos), folhas hierárquicas e ERC (Electrical Rules Check) com flags de alimentação",
        legacyRef: "t9#1",
      },
      {
        id: "esquematicos-e-pcb-kicad--footprints-e-encapsulamentos-smd",
        text: "Associação de footprints e encapsulamentos SMD (0805, 0603, SOT-23, QFN), conferindo dimensões no desenho mecânico do datasheet",
        legacyRef: "t9#2",
      },
      {
        id: "esquematicos-e-pcb-kicad--layout-2-camadas",
        text: "Layout de PCB de 2 camadas: posicionamento, plano de GND e largura de trilhas",
        legacyRef: "t9#3",
      },
      {
        id: "esquematicos-e-pcb-kicad--drc-gerber-e-bom",
        text: "DRC (Design Rules Check), visualização 3D e geração de Gerber e BOM para fabricação",
        legacyRef: "t9#4",
      },
      {
        id: "esquematicos-e-pcb-kicad--bibliotecas-e-simbolos-proprios",
        text: "Bibliotecas: símbolos e footprints próprios com pinagem conferida no datasheet, tabelas de bibliotecas do projeto e campos (fabricante, código, valor) que alimentam a BOM",
      },
      {
        id: "esquematicos-e-pcb-kicad--regras-do-fabricante",
        text: "Regras antes de rotear: largura e espaçamento mínimos, furo e anel mínimos, classes de rede (netclasses) para potência e sinal, conforme a capacidade publicada pelo fabricante escolhido",
      },
      {
        id: "esquematicos-e-pcb-kicad--largura-de-trilha-e-corrente",
        text: "Largura de trilha por corrente e elevação de temperatura com a Calculadora de PCB do KiCad (baseada no IPC-2221), espessura de cobre e vias para corrente",
      },
      {
        id: "esquematicos-e-pcb-kicad--revisao-e-fabricacao",
        text: "Revisão antes de fabricar: desacoplamento junto aos pinos, pontos de teste, conector de gravação SWD, furos de fixação, polaridade e pino 1 na serigrafia; arquivos de posição para montagem e projeto versionado em git",
      },
      {
        id: "esquematicos-e-pcb-kicad--simulacao-no-kicad",
        text: "Simulação SPICE integrada ao KiCad (ngspice) para conferir divisores, filtros e reguladores simples antes do layout",
      },
    ],
    tools: [
      "KiCad (esquemático, PCB, visualizador 3D, calculadora de PCB), versão estável vigente",
      "ngspice integrado ao KiCad",
      "Visualizador de Gerber do próprio KiCad",
      "Git para versionar o projeto (arquivos em texto)",
      "Datasheets dos componentes para conferir footprints e pinagens",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Documentação oficial do KiCad",
        url: "https://docs.kicad.org/",
        free: true,
        lang: "en",
        note: "Escolha a documentação da versão estável vigente; há guia de primeiros passos e manuais de cada editor.",
      },
      {
        kind: "ferramenta",
        title: "KiCad: download (versão estável vigente)",
        url: "https://www.kicad.org/download/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "ngspice: simulador SPICE livre",
        url: "https://ngspice.sourceforge.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "IPC: normas de projeto de placas (IPC-2221 e outras)",
        url: "https://www.ipc.org/",
        free: false,
        lang: "en",
        note: "Normas pagas; a página oficial descreve o escopo. A calculadora do KiCad aplica as fórmulas do IPC-2221.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como revisora de projeto: descreva o esquemático bloco a bloco (ou exporte a netlist e a BOM em texto) e peça uma checklist de revisão. Ela não enxerga sua placa e erra pinagens: todo pino, footprint e valor precisa ser conferido no datasheet. Use o ERC e o DRC do KiCad como verdade, não a opinião da IA.",
      prompt:
        "Atue como engenheiro de hardware revisando meu primeiro projeto de PCB no KiCad: [descrição da placa, ex.: placa de sensores com ESP32-C3, regulador de 3,3 V, conector USB-C e dois sensores I2C]. Abaixo estão a netlist resumida e a BOM. (1) Faça uma checklist de revisão de esquemático: desacoplamento por pino de alimentação, pull-ups, circuito de reset e boot, proteção de entrada (polaridade, ESD), resistores CC do USB-C; (2) aponte riscos de layout para 2 camadas: posição dos capacitores, plano de GND contínuo, laço do regulador, antena do módulo; (3) diga o que eu devo configurar nas regras de projeto antes de rotear; (4) liste o que conferir no datasheet de cada componente crítico. Não afirme pinagens de memória.\n\n[cole netlist e BOM]",
    },
    challenge:
      "Projete no KiCad uma placa de 2 camadas com regulador de 3,3 V, conector de alimentação com proteção contra polaridade reversa, um MCU ou módulo com conector SWD ou UART de gravação, um sensor I2C com pull-ups, LED de status e pontos de teste. Critérios verificáveis sem fabricar: ERC e DRC sem erros com as regras de um fabricante real configuradas; Gerber, furação e BOM gerados e conferidos no visualizador; visualização 3D sem conflitos; projeto versionado no GitHub com README explicando cada bloco. Se for soldar, siga os cuidados de bancada: ventilação para a fumaça do fluxo, óculos e suporte para o ferro.",
    mastery: [
      "Lê o esquemático de uma placa de desenvolvimento e explica cada bloco de alimentação, reset e boot.",
      "Cria símbolo e footprint próprios conferidos contra o datasheet.",
      "Configura regras de projeto a partir da capacidade de um fabricante antes de rotear.",
      "Entrega uma placa de 2 camadas com ERC/DRC limpos, Gerber, furação, BOM e arquivo de posição.",
      "Dimensiona largura de trilha para uma corrente usando a calculadora do KiCad.",
    ],
    selfCheck: [
      {
        question:
          "Por que os capacitores de desacoplamento de 100 nF ficam o mais perto possível dos pinos de alimentação do CI?",
        answer:
          "Porque eles fornecem a corrente de transientes rápidos que o CI puxa a cada borda de clock. Trilhas e vias têm indutância: quanto maior o caminho entre capacitor, pino e GND, maior a indutância do laço e menor a eficácia do capacitor em altas frequências, o que gera ruído na alimentação e emissões.",
      },
      {
        question: "Qual a diferença entre ERC e DRC?",
        answer:
          "O ERC verifica o esquemático: pinos de saída ligados entre si, entradas sem ligação, redes de alimentação sem fonte declarada. O DRC verifica a placa: espaçamentos, larguras, furos, anéis e conexões que não batem com o esquemático, segundo as regras configuradas. Passar nos dois é necessário mas não suficiente: ainda é preciso revisar o projeto.",
      },
      {
        question: "Que arquivos um fabricante costuma pedir para fabricar e montar a placa?",
        answer:
          "Para fabricar: Gerber de cada camada de cobre, máscara de solda, serigrafia, contorno da placa e arquivo de furação (Excellon). Para montar: BOM com código de fabricante dos componentes e arquivo de posição (pick-and-place) com coordenadas e rotação. Confira os formatos e convenções exigidos por cada fabricante.",
      },
    ],
  }),

  defineTopic("pcb-avancado-e-integridade-de-sinal", {
    summary:
      "O que muda quando a placa tem quatro ou mais camadas, sinais rápidos e fontes chaveadas: caminho de retorno, empilhamento, impedância controlada, pares diferenciais, rede de distribuição de energia, vias, diafonia, terminação e projeto térmico.",
    why: "Bordas rápidas existem até em MCUs simples: um SPI de alguns MHz com trilha longa e retorno mal planejado já gera reflexões, diafonia e emissões. USB, Ethernet, memórias externas e reguladores chaveados exigem layout pensado em correntes de retorno e impedância. Entender isso evita placas que funcionam na bancada e falham no ensaio de EMC ou em campo.",
    subtopics: [
      {
        id: "pcb-avancado-e-integridade-de-sinal--caminho-de-retorno",
        text: "Caminho de retorno: em alta frequência a corrente volta pelo plano logo abaixo da trilha; nunca cruzar fendas no plano de referência, vias de retorno ao trocar de camada e área de laço mínima",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--empilhamento",
        text: "Empilhamento (stack-up) de 4 camadas: sinal, GND, alimentação, sinal ou variantes com dois planos de GND; dielétrico, espessuras e a tabela de empilhamento do fabricante",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--impedancia-controlada",
        text: "Impedância controlada: microstrip × stripline, 50 Ω em linhas simples, 90 Ω diferencial no USB e 100 Ω diferencial no Ethernet; calculadora do KiCad ou do fabricante e cupom de teste",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--pares-diferenciais",
        text: "Pares diferenciais: acoplamento, espaçamento constante, casamento de comprimento dentro do par e entre pares, roteamento de pares diferenciais e ajuste de comprimento no KiCad",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--tempo-de-subida-e-linhas",
        text: "Quando uma trilha vira linha de transmissão: o que importa é o tempo de subida comparado ao atraso de propagação (no FR-4, cerca de metade da velocidade da luz), não a frequência do clock; reflexões e terminação série na fonte",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--pdn-e-desacoplamento",
        text: "Rede de distribuição de energia (PDN): capacitores de valores e encapsulamentos diferentes, ESR e ESL, posição e vias curtas, capacitância entre planos, laço quente do regulador chaveado o menor possível",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--vias-e-diafonia",
        text: "Vias (indutância, stub, costura de GND nas bordas e em volta de sinais críticos) e diafonia (crosstalk): espaçamento entre trilhas, distância ao plano e trechos paralelos longos",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--sinal-misto-e-terra",
        text: "Sinal misto: plano de GND único e contínuo com posicionamento separado das partes analógica e digital em vez de planos divididos; layout de cristal, ADC e referência de tensão",
      },
      {
        id: "pcb-avancado-e-integridade-de-sinal--termico-e-dfm",
        text: "Projeto térmico (vias térmicas sob encapsulamentos com pad exposto, área de cobre, IPC-2152 como referência) e DFM/DFA: fiduciais, painelização, máscara entre pads e abertura de pasta de solda",
      },
    ],
    tools: [
      "KiCad (pares diferenciais, ajuste de comprimento, calculadora de impedância, regras por netclass)",
      "Calculadora de empilhamento e impedância do fabricante",
      "ngspice para simular reflexões em linhas de transmissão simples",
      "Osciloscópio com banda adequada e ponta com mola de terra curta",
      "Notas de aplicação de layout dos fabricantes de silício",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TI: High-Speed Layout Guidelines (SCAA082)",
        url: "https://www.ti.com/lit/pdf/scaa082",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TI: PCB Design Guidelines for Reduced EMI (SZZA009)",
        url: "https://www.ti.com/lit/an/szza009/szza009.pdf",
        free: true,
        lang: "en",
        note: "Documento antigo, mas os princípios de retorno, planos e desacoplamento continuam válidos.",
      },
      {
        kind: "documentacao",
        title: "Documentação oficial do KiCad (editor de PCB e calculadora)",
        url: "https://docs.kicad.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "IPC: normas de impedância e corrente em placas (IPC-2141, IPC-2152)",
        url: "https://www.ipc.org/",
        free: false,
        lang: "en",
        note: "Normas pagas; a página oficial descreve o escopo.",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda a montar checklists e a explicar fenômenos, mas valores de impedância dependem do empilhamento real do fabricante: calcule com a calculadora dele ou do KiCad e peça impedância controlada quando importar. Descreva o roteamento com precisão (camadas, planos, vias) e peça que a IA trace o caminho de retorno de cada sinal crítico; confira você mesmo no layout.",
      prompt:
        "Atue como engenheiro de integridade de sinal revisando uma placa de 4 camadas com [MCU], USB 2.0 Full-speed ou High-speed, memória [tipo] e regulador buck de [corrente]. Empilhamento: [camadas e espessuras do fabricante]. (1) Para cada sinal crítico [lista], descreva o caminho de retorno da corrente e aponte onde ele pode ser interrompido (fendas, trocas de camada sem via de retorno); (2) diga que impedância cada interface exige e o que conferir na calculadora do fabricante; (3) revise o laço quente do buck e o posicionamento dos capacitores; (4) liste cinco verificações de diafonia e reflexão para este projeto. Não invente larguras de trilha: diga como calculá-las.",
    },
    challenge:
      "Pegue a placa do tópico anterior e refaça em 4 camadas no KiCad com um par USB diferencial roteado a 90 Ω calculado para o empilhamento de um fabricante real, plano de GND contínuo, costura de vias e regras por netclass. No ngspice, simule uma linha de transmissão de 50 Ω com e sem resistor série na fonte e mostre a reflexão. Critérios: DRC limpo, relatório de comprimentos do par dentro da tolerância definida, capturas da simulação e um parágrafo explicando o caminho de retorno de cada sinal rápido.",
    mastery: [
      "Explica o caminho de retorno de um sinal rápido e por que fendas no plano causam problemas de SI e EMC.",
      "Define um empilhamento de 4 camadas e calcula a geometria de uma linha de impedância controlada.",
      "Roteia pares diferenciais com casamento de comprimento no KiCad.",
      "Projeta a rede de desacoplamento e o laço do regulador chaveado com justificativa.",
    ],
    selfCheck: [
      {
        question:
          "Por que uma trilha de clock que passa sobre uma fenda no plano de GND é um problema?",
        answer:
          "A corrente de retorno em alta frequência quer seguir logo abaixo da trilha; com a fenda, ela contorna o recorte, aumentando muito a área do laço. Isso aumenta a indutância, gera degraus de impedância com reflexões, acopla ruído em outros sinais e transforma o laço numa antena que irradia.",
      },
      {
        question: "Um SPI de 10 MHz precisa de cuidado de linha de transmissão?",
        answer:
          "Depende do tempo de subida dos pinos, não dos 10 MHz. GPIOs modernos podem ter bordas de poucos nanossegundos; com trilhas ou cabos de dezenas de centímetros, o atraso de ida e volta se aproxima do tempo de subida e aparecem reflexões. Resistor série perto da fonte, trilha curta sobre plano contínuo e redução da velocidade de borda do GPIO, quando o MCU permite, costumam resolver.",
      },
    ],
  }),

  defineTopic("emc-e-projeto-para-conformidade", {
    summary:
      "Compatibilidade eletromagnética para quem projeta placas e firmware: emissões e imunidade, conduzidas e irradiadas, laço de corrente, plano de retorno, cabos como antenas, filtragem, ESD/EFT/surto como panorama e pré-conformidade na bancada.",
    why: "Produtos eletrônicos vendidos precisam atender a requisitos de EMC, e reprovar no laboratório no fim do projeto custa caro em tempo e retrabalho. Quase todo problema de EMC nasce de decisões de layout, cabos e firmware tomadas muito antes. Projetar pensando em EMC desde o esquemático e fazer pré-conformidade simples reduz muito o risco, sem prometer aprovação.",
    subtopics: [
      {
        id: "emc-e-projeto-para-conformidade--emissoes-e-imunidade",
        text: "Emissões × imunidade, conduzidas × irradiadas; modelo fonte, caminho e vítima; modo diferencial × modo comum e por que correntes de modo comum pequenas em cabos irradiam muito",
      },
      {
        id: "emc-e-projeto-para-conformidade--laco-de-corrente-e-di-dt",
        text: "Laço de corrente e di/dt: área de laço de sinais rápidos e do conversor chaveado, plano de retorno contínuo, controle de velocidade de borda (slew rate do GPIO, resistor série) e espalhamento de espectro do clock",
      },
      {
        id: "emc-e-projeto-para-conformidade--cabos-e-conectores",
        text: "Cabos como antenas: filtragem e proteção no ponto de entrada do conector, ferrites, choques de modo comum, blindagem com terminação de 360° e conexão do chassi",
      },
      {
        id: "emc-e-projeto-para-conformidade--filtragem-de-alimentacao",
        text: "Filtragem de alimentação: filtros LC e pi, capacitores X/Y em entrada de rede (só com componentes certificados e por quem é qualificado), amortecimento de ressonâncias do filtro",
      },
      {
        id: "emc-e-projeto-para-conformidade--esd-eft-surto",
        text: "Panorama de imunidade: ESD (IEC 61000-4-2), transientes rápidos EFT/burst (IEC 61000-4-4) e surto (IEC 61000-4-5); diodos TVS junto ao conector com retorno curto e firmware que se recupera de perturbações",
      },
      {
        id: "emc-e-projeto-para-conformidade--pre-conformidade",
        text: "Pré-conformidade na bancada: sondas de campo próximo + analisador de espectro (ou SDR como indicação grosseira), LISN para emissões conduzidas, comparação antes/depois de cada mudança; resultados indicam tendência, não aprovação",
      },
      {
        id: "emc-e-projeto-para-conformidade--normas-e-regulamentacao",
        text: "Panorama regulatório: CISPR 32 (emissões) e CISPR 35 (imunidade) para equipamentos multimídia, CISPR 11 para equipamentos industriais, Diretiva de EMC 2014/30/UE, FCC Parte 15 nos EUA e homologação Anatel no Brasil para produtos de telecomunicações, incluindo os com rádio",
      },
      {
        id: "emc-e-projeto-para-conformidade--firmware-e-emc",
        text: "Firmware e EMC: desligar clocks e periféricos sem uso, reduzir slew rate de pinos, watchdog e validação de entradas para imunidade, recuperação de periféricos travados por ESD",
      },
      {
        id: "emc-e-projeto-para-conformidade--checklist-de-projeto",
        text: "Checklist de projeto para EMC: plano de GND contínuo, sinais rápidos longe das bordas e conectores, desacoplamento correto, conversor chaveado compacto, proteção em todo conector externo e plano de testes com laboratório acreditado",
      },
    ],
    tools: [
      "Sondas de campo próximo (H e E) com analisador de espectro ou SDR",
      "LISN para emissões conduzidas (em montagem segura, ligada à rede por quem é qualificado)",
      "KiCad para revisar laços, planos e posicionamento",
      "ngspice para simular filtros de entrada e ressonâncias",
      "Ferrites e choques de modo comum de amostra para testar na bancada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TI: PCB Design Guidelines for Reduced EMI (SZZA009)",
        url: "https://www.ti.com/lit/an/szza009/szza009.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TI: High-Speed Layout Guidelines (SCAA082)",
        url: "https://www.ti.com/lit/pdf/scaa082",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Anatel: certificação e homologação de produtos",
        url: "https://www.gov.br/anatel/pt-br",
        free: true,
        lang: "pt-BR",
        note: "Panorama oficial; confira os requisitos vigentes para cada tipo de produto antes de lançar.",
      },
      {
        kind: "norma",
        title: "IEC: normas de EMC (série IEC 61000 e publicações CISPR)",
        url: "https://www.iec.ch/",
        free: false,
        lang: "en",
        note: "Normas pagas; o site oficial descreve escopo e edições vigentes.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar hipóteses a partir de uma medição de pré-conformidade (frequências dos picos, harmônicas de quais clocks, sondas em que região) e para montar checklists de revisão. Requisitos normativos mudam e dependem do produto: confira sempre na fonte oficial e com um laboratório acreditado. Nunca trate a resposta da IA como parecer de conformidade.",
      prompt:
        "Atue como engenheiro de EMC analisando uma medição de pré-conformidade. Produto: [descrição, alimentação, cabos, clocks presentes: cristal de X MHz, SPI a Y MHz, buck a Z kHz]. Com sonda de campo próximo H encontrei picos em [lista de frequências e amplitudes] mais fortes perto de [região da placa ou cabo]. (1) Associe cada pico a uma fonte provável (harmônica de qual clock ou conversor) mostrando a conta; (2) para cada fonte, diga o caminho provável (laço na placa, modo comum no cabo) e como confirmar com outra medição; (3) proponha correções em ordem de custo (firmware, componentes, layout); (4) diga o que a pré-conformidade não consegue garantir. Não afirme limites normativos de memória.",
    },
    challenge:
      "Sem hardware: escolha o esquemático e o layout de uma placa aberta (por exemplo, uma placa de desenvolvimento com KiCad publicado) e faça uma revisão de EMC por escrito: identifique os três maiores laços de corrente, os cabos que podem irradiar, a proteção ESD de cada conector externo e a qualidade do plano de retorno, com capturas anotadas. Com hardware: monte uma sonda de campo próximo simples (laço de cabo coaxial) com um SDR e compare o espectro perto de um regulador chaveado antes e depois de mudar o layout ou acrescentar filtro. Não abra fontes ligadas à rede elétrica e não faça ensaios de surto ou ESD fora de laboratório.",
    mastery: [
      "Explica emissões e imunidade, modo diferencial e modo comum, com um exemplo de cada numa placa real.",
      "Revisa um layout apontando laços de corrente, plano de retorno e proteção de conectores.",
      "Associa picos de um espectro medido às harmônicas dos clocks e conversores do projeto.",
      "Descreve o panorama de normas e certificações aplicáveis a um produto e onde conferir os requisitos oficiais.",
    ],
    selfCheck: [
      {
        question: "Por que um cabo de poucos metros costuma ser a maior antena de um produto?",
        answer:
          "Porque seu comprimento é comparável a frações do comprimento de onda das frequências de interesse (dezenas a centenas de MHz) e porque correntes de modo comum, que fluem no mesmo sentido em todos os condutores, não se cancelam. Bastam microampères de corrente de modo comum para exceder limites de emissão irradiada; por isso filtragem e ferrite ficam no ponto em que o cabo sai da placa.",
      },
      {
        question: "Um cristal de 16 MHz pode causar emissão em 144 MHz?",
        answer:
          "Sim. Sinais de clock são aproximadamente quadrados e têm harmônicas em múltiplos da fundamental; 144 MHz é a 9ª harmônica de 16 MHz. Quanto mais rápidas as bordas, mais energia nas harmônicas altas. Laço pequeno, desacoplamento, trilha curta e, quando possível, borda mais lenta ou espalhamento de espectro reduzem o problema.",
      },
      {
        question: "Passar na pré-conformidade garante aprovação no laboratório?",
        answer:
          "Não. A pré-conformidade com sondas de campo próximo e equipamento de bancada mostra tendências e permite comparar antes e depois de uma mudança, mas não reproduz a câmara, as antenas calibradas, a configuração e os limites do ensaio formal. Ela reduz o risco de surpresa; a aprovação só vem do ensaio em laboratório acreditado, segundo a norma aplicável.",
      },
    ],
  }),
];
