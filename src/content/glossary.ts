import type { GlossaryTerm } from "@/domain/content";

// Escrito no passo E11. Ordem alfabética por `term` (sem acentos/maiúsculas).
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "abi",
    term: "ABI",
    expansion: "Application Binary Interface",
    definition:
      "Regras em nível binário que permitem que código compilado separadamente funcione junto: passagem de parâmetros em registradores e pilha, alinhamento, layout de structs, registradores preservados e formato de objeto. No Arm, o AAPCS define essa convenção, e objetos compilados com ABI de ponto flutuante hard e soft não podem ser ligados entre si.",
    topicIds: ["toolchain-build-e-linker"],
    seeAlso: ["toolchain", "isa", "fpu", "padding"],
  },
  {
    id: "adc",
    term: "ADC",
    expansion: "Analog-to-Digital Converter",
    definition:
      "Conversor que transforma uma tensão analógica num número de N bits relativo a uma tensão de referência; cada passo (LSB) vale aproximadamente Vref/2^N. Resolução não é exatidão: ruído, erros de offset e de ganho e a impedância da fonte limitam o resultado.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["adc-sar", "amostragem", "oversampling", "divisor-de-tensao"],
  },
  {
    id: "adc-sar",
    term: "ADC SAR",
    expansion: "Successive Approximation Register",
    definition:
      "Arquitetura de ADC mais comum em MCUs: um circuito de amostragem e retenção captura a tensão e um DAC interno a compara bit a bit, do mais significativo para o menos, numa busca binária. A entrada carrega um capacitor de amostragem, então uma fonte de alta impedância pede tempo de amostragem maior ou um buffer.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["adc", "amplificador-operacional", "impedancia"],
  },
  {
    id: "aliasing",
    term: "Aliasing",
    definition:
      "Efeito em que componentes acima da frequência de Nyquist reaparecem, depois da amostragem, como frequências falsas mais baixas, impossíveis de separar depois. Evita-se com filtro analógico anti-aliasing e taxa adequada: um sensor de vibração amostrado a 100 Hz, por exemplo, só enxerga até 50 Hz.",
    topicIds: ["sinais-e-sistemas"],
    seeAlso: ["nyquist", "amostragem", "filtro-rc"],
  },
  {
    id: "alucinacao",
    term: "Alucinação",
    definition:
      "Saída de um modelo de linguagem que soa confiante mas é falsa ou inventada: um registrador inexistente, um parâmetro de API errado, uma referência que não existe. Mitiga-se exigindo fontes, conferindo no datasheet ou na documentação e testando o código gerado.",
    topicIds: ["ia-como-copiloto-de-engenharia"],
    seeAlso: ["llm", "rag", "eval"],
  },
  {
    id: "amostragem",
    term: "Amostragem",
    definition:
      "Conversão de um sinal contínuo numa sequência de valores tomados em intervalos regulares (período Ts, taxa fs = 1/Ts). A taxa é escolhida pelo conteúdo de frequência do sinal, e a regularidade importa: jitter no instante de amostragem vira ruído.",
    topicIds: ["sinais-e-sistemas"],
    seeAlso: ["nyquist", "aliasing", "adc", "oversampling"],
  },
  {
    id: "amplificador-operacional",
    term: "Amplificador operacional (amp-op)",
    definition:
      "Amplificador diferencial de ganho muito alto usado quase sempre com realimentação negativa, em que resistores definem o ganho (não inversor: 1 + Rf/Rg; inversor: −Rf/Rg). É a base do condicionamento de sinais: buffers, filtros ativos e amplificadores de instrumentação; em 3,3 V, escolha um modelo rail-to-rail.",
    topicIds: ["amplificadores-operacionais-e-condicionamento"],
    seeAlso: ["histerese", "filtro-rc", "adc"],
  },
  {
    id: "analisador-logico",
    term: "Analisador lógico",
    definition:
      "Instrumento que captura vários sinais digitais como 0 ou 1 ao longo do tempo e decodifica protocolos como UART, I2C, SPI e CAN. Uma opção acessível é um analisador baseado em FX2 com firmware livre `fx2lafw` e o software sigrok/PulseView; a taxa de amostragem deve ser várias vezes maior que a do sinal.",
    topicIds: ["instrumentacao-e-diagnostico"],
    seeAlso: ["osciloscopio", "trigger", "i2c", "spi"],
  },
  {
    id: "analise-estatica",
    term: "Análise estática",
    definition:
      "Verificação do código sem executá-lo, em busca de bugs, comportamento indefinido e violações de regras de codificação. Exemplos: Cppcheck, clang-tidy e os avisos do compilador (`-Wall -Wextra`); como gera falsos positivos, cada supressão deve ser justificada.",
    topicIds: ["padroes-de-codigo-e-analise-estatica"],
    seeAlso: ["misra-c", "comportamento-indefinido", "integracao-continua"],
  },
  {
    id: "arquivo-map",
    term: "Arquivo .map",
    definition:
      "Relatório gerado pelo linker (com `-Wl,-Map=firmware.map`, por exemplo) com endereço e tamanho de cada seção, símbolo e arquivo objeto. É a ferramenta para descobrir quem está consumindo flash e RAM e onde cada variável foi parar.",
    topicIds: ["toolchain-build-e-linker"],
    seeAlso: ["linker-script", "secoes-data-bss-text"],
  },
  {
    id: "assinatura-de-firmware",
    term: "Assinatura de firmware",
    definition:
      "Assinatura digital (por exemplo, ECDSA ou Ed25519) calculada sobre a imagem com uma chave privada mantida fora do dispositivo; o bootloader a verifica com a chave pública. Garante autenticidade e integridade da atualização; a chave privada exige proteção rigorosa, idealmente em HSM.",
    topicIds: ["seguranca-de-firmware", "bootloaders-e-ota"],
    seeAlso: ["secure-boot", "ota", "crc"],
  },
  {
    id: "atomic",
    term: "Atomic (operação atômica)",
    definition:
      "Operação que acontece por inteiro ou não acontece, sem que outra tarefa ou ISR observe um estado intermediário. Em C11 há `_Atomic` e `<stdatomic.h>`; o suporte de hardware depende do núcleo (Cortex-M3 e superiores têm as instruções exclusivas `LDREX`/`STREX`, M0/M0+ não), e sem ele recorre-se a seção crítica.",
    topicIds: ["sistemas-operacionais-e-concorrencia", "c-para-embarcados"],
    seeAlso: ["volatile", "secao-critica", "condicao-de-corrida"],
  },
  {
    id: "ats",
    term: "ATS",
    expansion: "Applicant Tracking System",
    definition:
      "Sistema que empresas usam para receber, organizar e filtrar candidaturas, extraindo o texto do currículo. Um currículo com layout simples, texto selecionável, títulos padrão e as palavras-chave reais da vaga é lido melhor; tabelas, colunas e texto em imagem podem se perder.",
    topicIds: ["curriculo-ats-e-linkedin"],
    seeAlso: ["portfolio", "metodo-star"],
  },
  {
    id: "backoff-exponencial",
    term: "Backoff exponencial",
    definition:
      "Estratégia de nova tentativa em que o intervalo cresce por um fator (em geral dobra) a cada falha, até um teto, normalmente com uma variação aleatória (jitter). Evita que uma frota inteira reconecte no mesmo instante depois de uma queda do servidor e sobrecarregue a infraestrutura.",
    topicIds: ["conectividade-iot-e-telemetria"],
    seeAlso: ["mqtt", "wifi-sta-ap", "dns"],
  },
  {
    id: "bare-metal",
    term: "Bare-metal",
    definition:
      "Firmware que roda diretamente no hardware, sem sistema operacional, controlando periféricos por registradores ou HAL. Dá controle total e mínimo overhead, mas concorrência e temporização ficam inteiramente por conta do programador.",
    topicIds: ["arquitetura-de-firmware"],
    seeAlso: ["superloop", "rtos", "hal"],
  },
  {
    id: "baud-rate",
    term: "Baud rate",
    definition:
      "Taxa de símbolos por segundo de um enlace serial; na UART cada símbolo é um bit, então 115200 baud equivalem a 115200 bit/s brutos, incluindo start e stop bits. Diferença de clock de poucos por cento entre os dois lados já corrompe os dados.",
    topicIds: ["protocolos-de-comunicacao-embarcada"],
    seeAlso: ["uart", "pll"],
  },
  {
    id: "bitfield",
    term: "Bitfield (campo de bits)",
    definition:
      "Membro de struct declarado com largura em bits, como `unsigned modo : 3;`. Economiza memória, mas a ordem dos bits, o alinhamento e a largura do acesso dependem da implementação, então não é portável para mapear registradores ou formatos de protocolo; prefira máscaras e deslocamentos.",
    topicIds: ["c-para-embarcados"],
    seeAlso: ["padding", "registrador", "endianness"],
  },
  {
    id: "bjt",
    term: "BJT",
    expansion: "Bipolar Junction Transistor",
    definition:
      "Transistor bipolar (NPN ou PNP) controlado pela corrente de base: na região ativa, a corrente de coletor é aproximadamente β vezes a de base. Usado como chave, o resistor de base é dimensionado para saturá-lo com folga, e sobra uma queda VCE(sat) de alguns décimos de volt.",
    topicIds: ["eletronica-essencial-para-firmware"],
    seeAlso: ["mosfet", "gpio"],
  },
  {
    id: "bldc",
    term: "BLDC",
    expansion: "Brushless DC motor",
    definition:
      "Motor CC sem escovas, em que a comutação das fases é feita eletronicamente por um inversor trifásico, guiado por sensores Hall, pela força contraeletromotriz (sem sensor) ou por controle por campo orientado (FOC). É mais eficiente e durável que o motor com escovas, mas exige driver e firmware de controle.",
    topicIds: ["motores-e-acionamentos"],
    seeAlso: ["ponte-h", "encoder", "pwm"],
  },
  {
    id: "ble",
    term: "BLE",
    expansion: "Bluetooth Low Energy",
    definition:
      "Variante do Bluetooth feita para baixo consumo: o dispositivo passa a maior parte do tempo dormindo e troca pequenos pacotes em anúncios (advertising) ou eventos de conexão. Papéis comuns: periférico, que anuncia e aceita conexões, e central, que procura e conecta; os dados conectados são organizados pelo GATT.",
    topicIds: ["bluetooth-low-energy"],
    seeAlso: ["gatt", "wifi-sta-ap", "lorawan"],
  },
  {
    id: "bootrom",
    term: "Boot ROM",
    definition:
      "Código gravado de fábrica numa ROM do chip, que roda primeiro após o reset e decide de onde carregar o firmware; muitos oferecem modo de gravação por UART ou USB, selecionado por um pino de boot. Por ser imutável, é a raiz de confiança do secure boot.",
    topicIds: ["bootloaders-e-ota"],
    seeAlso: ["bootloader", "secure-boot"],
  },
  {
    id: "bootloader",
    term: "Bootloader",
    definition:
      "Programa que roda logo após o reset e carrega a aplicação ou o sistema operacional. Em MCUs, costuma ficar no início da flash e validar e escolher a imagem a executar (base do OTA); em Linux embarcado, carrega kernel, device tree e initramfs para a RAM.",
    topicIds: ["bootloaders-e-ota", "embedded-linux"],
    seeAlso: ["u-boot", "bootrom", "ota", "secure-boot"],
  },
  {
    id: "broker",
    term: "Broker",
    definition:
      "Servidor central do modelo publicar/assinar que recebe as publicações e as encaminha aos assinantes de cada tópico, cuidando de sessões, mensagens retidas, QoS e controle de acesso. Exemplos: Mosquitto e EMQX; brokers públicos de teste expõem os dados, então em desenvolvimento prefira um Mosquitto local em Docker.",
    topicIds: ["mqtt-coap-e-protocolos-iot"],
    seeAlso: ["mqtt", "qos-mqtt", "tls"],
  },
  {
    id: "brown-out",
    term: "Brown-out",
    definition:
      "Queda da tensão de alimentação abaixo do mínimo de operação sem chegar a zero, situação em que o MCU pode executar instruções erradas ou corromper a flash durante uma escrita. O detector de brown-out (BOR/BOD) mantém o chip em reset até a tensão voltar a um nível seguro.",
    topicIds: ["microcontroladores-na-pratica", "fontes-de-alimentacao-e-potencia"],
    seeAlso: ["watchdog", "memoria-flash", "ldo"],
  },
  {
    id: "buildroot",
    term: "Buildroot",
    definition:
      "Ferramenta de construção que gera, a partir de uma configuração Kconfig e makefiles, a toolchain cruzada, o kernel, o bootloader e um rootfs mínimo para um alvo. Simples e rápida de aprender, é ideal para imagens pequenas e fixas; reconstrói a imagem inteira em vez de gerenciar pacotes no alvo.",
    topicIds: ["buildroot-e-yocto"],
    seeAlso: ["yocto", "rootfs", "compilacao-cruzada", "kconfig"],
  },
  {
    id: "cache",
    term: "Cache",
    definition:
      "Memória pequena e rápida perto do núcleo que guarda cópias de instruções ou dados usados recentemente. Em MCUs de alto desempenho (como o Cortex-M7) acelera o acesso à flash e à memória externa, mas cria problemas de coerência com DMA, que exigem limpar ou invalidar linhas ou usar regiões não cacheáveis.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["dma", "harvard-modificada", "memoria-flash"],
  },
  {
    id: "can",
    term: "CAN",
    expansion: "Controller Area Network",
    definition:
      "Barramento diferencial (CAN_H e CAN_L) multimestre com arbitragem por identificador: se dois nós transmitem juntos, o de ID menor (mais prioritário) vence sem corromper a mensagem. Tem CRC, confirmação e confinamento de falhas, exige transceptor e terminação de 120 Ω nas duas pontas, e o CAN clássico vai até 1 Mbit/s com até 8 bytes de dados por quadro.",
    topicIds: ["barramentos-industriais-e-automotivos"],
    seeAlso: ["can-fd", "crc", "rs-485"],
  },
  {
    id: "can-fd",
    term: "CAN FD",
    expansion: "CAN with Flexible Data-Rate",
    definition:
      "Evolução do CAN que permite até 64 bytes de dados por quadro e taxa maior na fase de dados, mantendo a arbitragem na taxa nominal. Controladores CAN clássicos sem suporte a FD sinalizam erro ao ver quadros FD, então a rede precisa ser planejada para isso.",
    topicIds: ["barramentos-industriais-e-automotivos"],
    seeAlso: ["can", "crc"],
  },
  {
    id: "capacitor-de-desacoplamento",
    term: "Capacitor de desacoplamento",
    definition:
      "Capacitor cerâmico (tipicamente 100 nF, às vezes com um de valor maior em paralelo) colocado o mais perto possível de cada pino de alimentação de um CI, entre VCC e GND. Fornece a corrente dos transientes rápidos de chaveamento e reduz o ruído na alimentação; a indutância da trilha até ele importa tanto quanto o valor.",
    topicIds: ["eletronica-essencial-para-firmware"],
    seeAlso: ["esr", "ripple", "ldo"],
  },
  {
    id: "certificado-x509",
    term: "Certificado X.509",
    definition:
      "Documento digital padronizado que liga uma chave pública a uma identidade (nome de domínio, ID de dispositivo) e é assinado por uma autoridade certificadora (CA). Tem prazo de validade, então o dispositivo precisa de relógio correto (SNTP ou RTC) para validá-lo, além da cadeia até uma CA raiz confiável.",
    topicIds: ["tls-e-certificados-em-dispositivos"],
    seeAlso: ["tls", "sntp", "rtc"],
  },
  {
    id: "clock-stretching",
    term: "Clock stretching",
    definition:
      "Mecanismo do I2C em que o alvo mantém SCL em nível baixo para pedir mais tempo ao controlador antes de a transferência continuar. O controlador precisa suportá-lo (nem toda implementação, em software ou periférico, o faz bem), e um alvo travado segurando a linha bloqueia o barramento inteiro.",
    topicIds: ["protocolos-de-comunicacao-embarcada"],
    seeAlso: ["i2c", "open-drain"],
  },
  {
    id: "cmsis",
    term: "CMSIS",
    expansion: "Common Microcontroller Software Interface Standard",
    definition:
      "Conjunto de padrões e bibliotecas da Arm para Cortex-M, como CMSIS-Core (acesso ao núcleo, NVIC e SysTick), CMSIS-DSP (filtros, FFT, matrizes), CMSIS-NN (redes neurais) e CMSIS-DAP (protocolo de sonda de depuração). Os fabricantes constroem seus headers de dispositivo sobre ele.",
    topicIds: ["arm-cortex-m-em-profundidade"],
    seeAlso: ["nvic", "fft", "q15", "swd"],
  },
  {
    id: "coap",
    term: "CoAP",
    expansion: "Constrained Application Protocol",
    definition:
      "Protocolo web para dispositivos restritos (RFC 7252), com modelo REST (GET, POST, PUT, DELETE) sobre UDP e mensagens binárias compactas. Oferece mensagens confirmáveis, observação de recursos e segurança por DTLS ou OSCORE.",
    topicIds: ["mqtt-coap-e-protocolos-iot"],
    seeAlso: ["udp", "mqtt", "tls"],
  },
  {
    id: "compilacao-cruzada",
    term: "Compilação cruzada (cross-compilation)",
    definition:
      "Compilar no PC (host) um binário que vai rodar em outra arquitetura (alvo), como um MCU Arm ou um SBC. Exige toolchain e bibliotecas do alvo; em Linux embarcado, Buildroot e Yocto geram a toolchain e o sysroot coerentes com a imagem.",
    topicIds: ["toolchain-build-e-linker"],
    seeAlso: ["toolchain", "buildroot", "yocto"],
  },
  {
    id: "comportamento-indefinido",
    term: "Comportamento indefinido (UB)",
    expansion: "Undefined Behavior",
    definition:
      "Situação para a qual o padrão C não impõe requisito algum: overflow de inteiro com sinal, acesso fora do array, ponteiro solto, violação de aliasing estrito. O compilador pode assumir que UB nunca ocorre e otimizar de formas surpreendentes; avisos (`-Wall -Wextra`), sanitizers no host e análise estática ajudam a encontrá-lo.",
    topicIds: ["c-para-embarcados"],
    seeAlso: ["ponteiro", "analise-estatica", "misra-c"],
  },
  {
    id: "condicao-de-corrida",
    term: "Condição de corrida (race condition)",
    definition:
      "Bug em que o resultado depende da ordem imprevisível de execução de dois contextos (tarefas, ISR e laço principal) que acessam o mesmo dado, com ao menos uma escrita. Exemplo clássico: `contador++`, que se divide em ler, somar e escrever e pode ser interrompido no meio.",
    topicIds: ["sistemas-operacionais-e-concorrencia"],
    seeAlso: ["secao-critica", "atomic", "mutex", "volatile"],
  },
  {
    id: "conversor-boost",
    term: "Conversor boost",
    definition:
      "Fonte chaveada elevadora: armazena energia num indutor e a libera por um diodo ou retificador síncrono, gerando uma saída maior que a entrada. É comum para obter 5 V a partir de uma célula de lítio ou para alimentar LEDs em série.",
    topicIds: ["fontes-de-alimentacao-e-potencia"],
    seeAlso: ["conversor-buck", "ripple", "ldo"],
  },
  {
    id: "conversor-buck",
    term: "Conversor buck",
    definition:
      "Fonte chaveada abaixadora: um transistor chaveia em alta frequência e um indutor e um capacitor filtram a saída, que fica menor que a entrada. Tem eficiência muito maior que a de um regulador linear em grandes quedas, ao custo de ripple, ruído de chaveamento e layout mais exigente.",
    topicIds: ["fontes-de-alimentacao-e-potencia"],
    seeAlso: ["conversor-boost", "ldo", "ripple"],
  },
  {
    id: "corrente",
    term: "Corrente elétrica",
    definition:
      "Fluxo de carga elétrica por unidade de tempo, medido em ampères (A). Mede-se em série com o circuito: o multímetro no modo de corrente tem resistência muito baixa e vira um curto se for ligado em paralelo com uma fonte.",
    topicIds: ["fisica-da-eletricidade"],
    seeAlso: ["tensao", "lei-de-ohm", "limite-de-corrente", "multimetro"],
  },
  {
    id: "cpol-cpha",
    term: "CPOL/CPHA",
    definition:
      "Parâmetros que definem os 4 modos do SPI: CPOL é o nível do clock em repouso (0 baixo, 1 alto) e CPHA indica se o dado é amostrado na primeira ou na segunda borda do clock. Controlador e alvo precisam usar o mesmo modo, indicado no datasheet do alvo; modo errado costuma produzir bits deslocados.",
    topicIds: ["protocolos-de-comunicacao-embarcada"],
    seeAlso: ["spi", "analisador-logico"],
  },
  {
    id: "cpu",
    term: "CPU",
    expansion: "Central Processing Unit",
    definition:
      "Unidade que busca, decodifica e executa instruções, com registradores, ALU e unidade de controle. Num MCU é o núcleo (por exemplo, um Cortex-M ou um RISC-V); os periféricos ao redor é que fazem do chip um microcontrolador.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["mcu", "isa", "registrador"],
  },
  {
    id: "crc",
    term: "CRC",
    expansion: "Cyclic Redundancy Check",
    definition:
      "Código de detecção de erros calculado por divisão polinomial sobre os dados, que o receptor recalcula e compara. Detecta muito bem erros em rajada típicos de canais ruidosos, mas não protege contra adulteração intencional (para isso, MAC ou assinatura); polinômio, valor inicial, reflexão e XOR final precisam coincidir nos dois lados.",
    topicIds: ["protocolos-de-comunicacao-embarcada"],
    seeAlso: ["can", "modbus-rtu", "assinatura-de-firmware"],
  },
  {
    id: "criptografia-de-flash",
    term: "Criptografia de flash",
    definition:
      "Recurso em que o conteúdo da flash é armazenado cifrado e decifrado de forma transparente na leitura, com a chave guardada em eFuse ou área protegida. Protege contra a leitura física do firmware e de segredos; deve ser combinado com secure boot e com a desativação ou proteção da depuração.",
    topicIds: ["seguranca-de-firmware"],
    seeAlso: ["secure-boot", "jtag", "memoria-flash"],
  },
  {
    id: "cve",
    term: "CVE",
    expansion: "Common Vulnerabilities and Exposures",
    definition:
      "Identificador público e único de uma vulnerabilidade conhecida (formato CVE-ano-número), mantido pelo programa CVE. Acompanhar as CVEs das bibliotecas usadas (TLS, pilha de rede, kernel) faz parte de manter seguro um produto conectado.",
    topicIds: ["seguranca-de-firmware"],
    seeAlso: ["sbom", "modelagem-de-ameacas", "ota"],
  },
  {
    id: "dac",
    term: "DAC",
    expansion: "Digital-to-Analog Converter",
    definition:
      "Conversor que gera uma tensão analógica a partir de um número digital, com resolução e taxa de atualização definidas. Serve para formas de onda, referências e áudio; quando o MCU não tem DAC, PWM filtrado é a alternativa comum.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["adc", "pwm", "filtro-rc"],
  },
  {
    id: "dataset",
    term: "Dataset (conjunto de dados)",
    definition:
      "Coleção de exemplos usada para treinar e avaliar um modelo, dividida em treino, validação e teste sem vazamento entre as partes. Com sensores, dividir por sessão, dispositivo ou dia, e não por janelas sorteadas, evita resultados otimistas demais.",
    topicIds: ["dados-e-avaliacao-de-modelos"],
    seeAlso: ["overfitting", "feature", "matriz-de-confusao"],
  },
  {
    id: "deadlock",
    term: "Deadlock (impasse)",
    definition:
      "Situação em que duas ou mais tarefas esperam, cada uma, um recurso que a outra detém, e nenhuma avança. Previne-se adquirindo locks sempre na mesma ordem global, evitando segurar um lock enquanto se espera outro e usando timeout nas esperas.",
    topicIds: ["sistemas-operacionais-e-concorrencia", "rtos-freertos-e-zephyr"],
    seeAlso: ["mutex", "secao-critica", "watchdog"],
  },
  {
    id: "debounce",
    term: "Debounce",
    definition:
      "Tratamento do repique (bounce) de contatos mecânicos, que geram várias transições em poucos milissegundos ao pressionar ou soltar um botão. Faz-se em hardware (RC seguido de Schmitt trigger) ou em software, aceitando a mudança só quando o nível fica estável por um tempo da ordem de 10 a 50 ms.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["schmitt-trigger", "histerese", "pull-up-pull-down"],
  },
  {
    id: "decibel",
    term: "Decibel (dB)",
    definition:
      "Unidade logarítmica de razão: 10·log10 para potências e 20·log10 para amplitudes (tensão, corrente). Assim, −3 dB corresponde a metade da potência e −20 dB a um décimo da amplitude; dBm é potência relativa a 1 mW, comum em RF.",
    topicIds: ["sinais-e-sistemas"],
    seeAlso: ["frequencia-de-corte", "filtro-rc"],
  },
  {
    id: "device-tree",
    term: "Device tree",
    definition:
      "Estrutura de dados (fonte `.dts`, compilada em `.dtb`) que descreve o hardware que não pode ser descoberto automaticamente: endereços de periféricos, interrupções, clocks, pinos e dispositivos em barramentos. O kernel Linux e o Zephyr a usam para que o mesmo driver sirva a placas diferentes.",
    topicIds: ["device-tree-e-drivers-de-kernel"],
    seeAlso: ["kernel", "u-boot", "kconfig"],
  },
  {
    id: "diodo-flyback",
    term: "Diodo de flyback (roda-livre)",
    definition:
      "Diodo em antiparalelo com uma carga indutiva (relé, solenoide, motor) que dá caminho à corrente quando a chave abre. Sem ele, a indutância gera um pico de tensão (V = L·di/dt) capaz de destruir o transistor ou o pino do MCU.",
    topicIds: ["eletronica-essencial-para-firmware", "motores-e-acionamentos"],
    seeAlso: ["mosfet", "tvs", "ponte-h"],
  },
  {
    id: "tvs",
    term: "Diodo TVS",
    expansion: "Transient Voltage Suppressor",
    definition:
      "Diodo feito para absorver transientes rápidos (ESD, surtos), grampeando a linha numa tensão segura. Escolhe-se pela tensão de trabalho (acima da tensão normal do sinal), pela tensão de grampeamento e pela capacitância, que precisa ser baixa em linhas rápidas como USB.",
    topicIds: ["emc-e-projeto-para-conformidade"],
    seeAlso: ["esd", "diodo-flyback", "usb"],
  },
  {
    id: "divisor-de-tensao",
    term: "Divisor de tensão",
    definition:
      "Dois resistores em série que entregam no ponto central Vout = Vin·R2/(R1+R2). Serve para referências e para trazer uma tensão para a faixa do ADC, mas só vale com carga de impedância muito maior que os resistores: não use divisor como fonte de alimentação.",
    topicIds: ["analise-de-circuitos"],
    seeAlso: ["lei-de-ohm", "adc", "impedancia"],
  },
  {
    id: "dma",
    term: "DMA",
    expansion: "Direct Memory Access",
    definition:
      "Periférico que copia dados entre memória e periféricos (ou de memória para memória) sem a CPU mover cada byte, avisando por interrupção ao terminar ou na metade do buffer (buffer duplo). Essencial para ADC contínuo, áudio e UART em alta taxa; em núcleos com cache de dados, exige manutenção de cache ou região não cacheável.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["cache", "adc", "interrupcao"],
  },
  {
    id: "dmesg",
    term: "dmesg",
    definition:
      "Comando que mostra o buffer de mensagens do kernel: detecção de hardware, carga de drivers, erros de barramento e falhas. É o primeiro lugar a olhar quando um dispositivo USB, I2C ou um driver não aparece; `dmesg -w` acompanha as mensagens em tempo real.",
    topicIds: ["linux-e-terminal"],
    seeAlso: ["kernel", "device-tree"],
  },
  {
    id: "dns",
    term: "DNS",
    expansion: "Domain Name System",
    definition:
      "Sistema distribuído que traduz nomes (como `broker.exemplo.com`) em endereços IP. Um dispositivo que falha na resolução não conecta mesmo com o Wi-Fi funcionando; timeout, cache e tratamento de erro do resolvedor fazem parte de um firmware robusto.",
    topicIds: ["redes-de-computadores"],
    seeAlso: ["ip", "udp", "backoff-exponencial"],
  },
  {
    id: "duty-cycle",
    term: "Duty cycle (ciclo de trabalho)",
    definition:
      "Fração do período em que um sinal periódico fica em nível ativo, geralmente em porcentagem: um PWM de 1 kHz com duty cycle de 25% fica 250 µs em alto e 750 µs em baixo. Em rádio (como LoRa), o termo também designa a fração máxima de tempo de transmissão permitida pela regulamentação.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["pwm", "lorawan"],
  },
  {
    id: "eeprom",
    term: "EEPROM",
    expansion: "Electrically Erasable Programmable Read-Only Memory",
    definition:
      "Memória não volátil apagável byte a byte, em geral com mais ciclos de escrita que a flash, usada para configurações e calibrações. Pode ser um chip externo (normalmente I2C ou SPI) ou emulada sobre a flash do MCU por uma camada de software com nivelamento de desgaste.",
    topicIds: ["memoria-flash-e-armazenamento"],
    seeAlso: ["memoria-flash", "wear-leveling", "nvs"],
  },
  {
    id: "encoder",
    term: "Encoder",
    definition:
      "Sensor que converte posição ou movimento em sinais digitais. O incremental de quadratura gera dois canais (A e B) defasados de 90 graus, cuja ordem indica o sentido, e muitos MCUs têm timer em modo encoder para contá-los em hardware; o absoluto informa a posição diretamente.",
    topicIds: ["motores-e-acionamentos"],
    seeAlso: ["timer", "pid", "bldc"],
  },
  {
    id: "endianness",
    term: "Endianness",
    definition:
      "Ordem dos bytes de um valor de vários bytes na memória: little-endian guarda o byte menos significativo no menor endereço (o usual em Cortex-M e RISC-V); big-endian guarda o mais significativo. Importa ao serializar dados para a rede (a ordem de rede é big-endian) e em protocolos como Modbus.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["modbus-rtu", "padding"],
  },
  {
    id: "escalonador-preemptivo",
    term: "Escalonador preemptivo",
    definition:
      "Escalonador que interrompe a tarefa em execução assim que outra de prioridade maior fica pronta, sem esperar que ela ceda a CPU. Tarefas de mesma prioridade podem dividir o tempo em fatias (time slicing), conforme a configuração do RTOS.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["rtos", "task", "tick", "inversao-de-prioridade"],
  },
  {
    id: "esd",
    term: "ESD",
    expansion: "Electrostatic Discharge",
    definition:
      "Descarga eletrostática: pulso de alta tensão e curtíssima duração, vindo de pessoas ou objetos carregados, que pode danificar ou degradar CIs sem sinal visível. Mitigação: pulseira e manta aterradas na bancada, TVS nos conectores expostos e ensaios de imunidade conforme as normas de EMC.",
    topicIds: ["emc-e-projeto-para-conformidade"],
    seeAlso: ["tvs"],
  },
  {
    id: "esr",
    term: "ESR",
    expansion: "Equivalent Series Resistance",
    definition:
      "Resistência série equivalente de um capacitor real, que modela suas perdas internas. Influencia o ripple de fontes chaveadas e a estabilidade de alguns LDOs, que exigem ESR dentro de uma faixa no capacitor de saída (confira no datasheet do regulador).",
    topicIds: ["fontes-de-alimentacao-e-potencia"],
    seeAlso: ["ripple", "ldo", "capacitor-de-desacoplamento"],
  },
  {
    id: "eval",
    term: "Eval (avaliação de LLM)",
    definition:
      "Conjunto de casos de teste, com entradas e critérios de sucesso, usado para medir a qualidade de um sistema com LLM e detectar regressões ao mudar prompt, modelo ou dados. A verificação pode ser feita por código, por pessoas ou por outro modelo (LLM como juiz), cujos vieses também precisam ser controlados.",
    topicIds: ["integracao-de-ia-e-automacao"],
    seeAlso: ["llm", "alucinacao", "precisao-e-recall"],
  },
  {
    id: "feature",
    term: "Feature (característica)",
    definition:
      "Variável de entrada do modelo, crua ou derivada dos dados, como RMS, pico e energia por banda de frequência de uma janela de vibração. Boas features reduzem o tamanho do modelo necessário, o que pesa muito em microcontroladores.",
    topicIds: ["fundamentos-de-machine-learning"],
    seeAlso: ["dataset", "fft", "machine-learning"],
  },
  {
    id: "fft",
    term: "FFT",
    expansion: "Fast Fourier Transform",
    definition:
      "Algoritmo eficiente para calcular a transformada discreta de Fourier, que decompõe um bloco de N amostras em componentes de frequência. A resolução em frequência é fs/N; em MCUs Cortex-M, a CMSIS-DSP oferece implementações otimizadas.",
    topicIds: ["dsp-pratico"],
    seeAlso: ["janelamento", "amostragem", "cmsis"],
  },
  {
    id: "fila",
    term: "Fila (queue)",
    definition:
      "Primitiva de RTOS que transfere mensagens de tamanho fixo entre tarefas, ou de uma ISR para uma tarefa, por cópia e em ordem FIFO. A tarefa receptora pode bloquear até chegar um dado, o que desacopla produtor e consumidor sem variáveis globais compartilhadas.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["task", "semaforo", "isr"],
  },
  {
    id: "filtro-fir",
    term: "Filtro FIR",
    expansion: "Finite Impulse Response",
    definition:
      "Filtro digital cuja saída é uma soma ponderada das últimas N entradas, sem realimentação. É sempre estável e pode ter fase linear (atraso constante para todas as frequências), mas costuma exigir mais coeficientes e processamento que um IIR de resposta parecida.",
    topicIds: ["dsp-pratico"],
    seeAlso: ["filtro-iir", "q15", "fft"],
  },
  {
    id: "filtro-iir",
    term: "Filtro IIR",
    expansion: "Infinite Impulse Response",
    definition:
      "Filtro digital com realimentação, cuja saída depende de entradas e de saídas anteriores. Obtém resposta seletiva com poucos coeficientes (como biquads em cascata), mas pode ficar instável, é sensível à quantização dos coeficientes em ponto fixo e não tem fase linear.",
    topicIds: ["dsp-pratico"],
    seeAlso: ["filtro-fir", "q15", "filtro-rc"],
  },
  {
    id: "filtro-rc",
    term: "Filtro RC",
    definition:
      "Filtro de primeira ordem com um resistor e um capacitor, passa-baixas quando a saída é tirada no capacitor. Atenua 20 dB por década acima da frequência de corte fc = 1/(2πRC) e é o anti-aliasing mais simples antes de um ADC.",
    topicIds: ["analise-de-circuitos"],
    seeAlso: ["frequencia-de-corte", "aliasing", "decibel"],
  },
  {
    id: "fonte-de-bancada",
    term: "Fonte de bancada",
    definition:
      "Fonte de alimentação ajustável em tensão, com limite de corrente configurável, usada para alimentar protótipos de forma controlada. Mostra o consumo em tempo real, o que já denuncia um curto ou um firmware que não entra em baixo consumo.",
    topicIds: ["kit-de-bancada-e-simuladores"],
    seeAlso: ["limite-de-corrente", "multimetro"],
  },
  {
    id: "fpu",
    term: "FPU",
    expansion: "Floating-Point Unit",
    definition:
      "Unidade de hardware que executa operações de ponto flutuante. Cortex-M4 e M7 podem vir com FPU de precisão simples (o M7 também com precisão dupla); sem FPU, `float` é emulado em software e fica muito mais lento, e literais como `0.5` sem o sufixo `f` promovem a conta para `double`.",
    topicIds: ["arm-cortex-m-em-profundidade"],
    seeAlso: ["q15", "abi", "cpu"],
  },
  {
    id: "frequencia-de-corte",
    term: "Frequência de corte",
    definition:
      "Frequência em que a resposta de um filtro cai 3 dB (cerca de 70,7% da amplitude) em relação à banda passante. Para um filtro RC de primeira ordem, fc = 1/(2πRC).",
    topicIds: ["analise-de-circuitos"],
    seeAlso: ["filtro-rc", "decibel", "largura-de-banda"],
  },
  {
    id: "fsm",
    term: "FSM (máquina de estados finitos)",
    expansion: "Finite State Machine",
    definition:
      "Modelo em que o sistema está sempre em um de um número finito de estados e muda de estado em resposta a eventos, executando ações nas transições. Em firmware, torna explícita a lógica de protocolos, interfaces e controle, evita flags espalhadas e é fácil de testar.",
    topicIds: ["arquitetura-de-firmware"],
    seeAlso: ["superloop", "teste-unitario", "bare-metal"],
  },
  {
    id: "gatt",
    term: "GATT",
    expansion: "Generic Attribute Profile",
    definition:
      "Modelo de dados do BLE conectado: o servidor expõe serviços, cada um com características identificadas por UUID que podem ser lidas, escritas ou notificadas. O Heart Rate Service, por exemplo, padroniza a característica de medição de frequência cardíaca.",
    topicIds: ["bluetooth-low-energy"],
    seeAlso: ["ble"],
  },
  {
    id: "gdb",
    term: "GDB",
    expansion: "GNU Debugger",
    definition:
      "Depurador de linha de comando que controla a execução (breakpoints, passo a passo, watchpoints) e inspeciona variáveis, memória e pilha de chamadas. Em embarcados, conecta-se ao alvo por um servidor GDB (OpenOCD, pyOCD, J-Link GDB Server) com `target extended-remote`.",
    topicIds: ["debug-profissional"],
    seeAlso: ["openocd", "swd", "toolchain"],
  },
  {
    id: "gpio",
    term: "GPIO",
    expansion: "General-Purpose Input/Output",
    definition:
      "Pino de uso geral configurável como entrada (com ou sem pull-up/pull-down) ou saída (push-pull ou open-drain), em geral multiplexado com funções alternativas de periféricos. Cada pino tem limites de corrente e tensão no datasheet; LEDs pedem resistor e cargas maiores, transistor.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["pull-up-pull-down", "open-drain", "nivel-logico", "mosfet"],
  },
  {
    id: "hal",
    term: "HAL",
    expansion: "Hardware Abstraction Layer",
    definition:
      "Camada de software que expõe uma interface estável (por exemplo, `uart_write()`) e esconde os registradores de um chip específico. Facilita portar o firmware e testar a lógica no host com mocks; como HALs de fabricante podem ser genéricas e pesadas, muitos projetos definem a própria interface fina por cima.",
    topicIds: ["arquitetura-de-firmware"],
    seeAlso: ["mock", "teste-unitario", "cmsis"],
  },
  {
    id: "harvard-modificada",
    term: "Harvard modificada",
    definition:
      "Arquitetura com barramentos separados para instruções e dados, que permite buscar uma instrução e acessar um dado ao mesmo tempo, mas com um mapa de memória unificado (código e dados no mesmo espaço de endereços). É o caso dos Cortex-M3/M4/M7; os Cortex-M0/M0+ usam um barramento único, no modelo Von Neumann.",
    topicIds: ["arm-cortex-m-em-profundidade"],
    seeAlso: ["von-neumann", "cache", "isa"],
  },
  {
    id: "heap",
    term: "Heap",
    definition:
      "Região de memória para alocação dinâmica em tempo de execução (`malloc`/`free`). Em firmware, alocar depois da inicialização arrisca fragmentação e falhas imprevisíveis; por isso prefere-se alocação estática, pools de blocos de tamanho fixo ou alocação apenas no boot.",
    topicIds: ["c-para-embarcados"],
    seeAlso: ["stack-overflow", "sram", "tensor-arena"],
  },
  {
    id: "heranca-de-prioridade",
    term: "Herança de prioridade",
    definition:
      "Mecanismo em que a tarefa que detém um mutex herda temporariamente a prioridade da tarefa mais prioritária que o espera, para liberar o recurso logo. Limita, mas não elimina, a inversão de prioridade; o protocolo de teto de prioridade é a alternativa mais rigorosa.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["inversao-de-prioridade", "mutex"],
  },
  {
    id: "hil",
    term: "HIL",
    expansion: "Hardware-in-the-Loop",
    definition:
      "Teste em que o firmware roda no hardware real enquanto uma bancada automatizada simula ou mede o ambiente: injeta sinais, emula sensores, lê saídas e verifica o comportamento. Pega erros de temporização e de integração que testes no host não pegam e pode rodar no CI.",
    topicIds: ["hil-e-automacao-de-testes"],
    seeAlso: ["teste-unitario", "integracao-continua"],
  },
  {
    id: "histerese",
    term: "Histerese",
    definition:
      "Diferença entre os limiares de subida e de descida de uma decisão, para que ruído perto do limiar não provoque várias transições. Aparece em comparadores e entradas Schmitt trigger, em termostatos (liga a 20 °C, desliga a 22 °C) e no debounce por software.",
    topicIds: ["amplificadores-operacionais-e-condicionamento"],
    seeAlso: ["schmitt-trigger", "debounce", "amplificador-operacional"],
  },
  {
    id: "i2c",
    term: "I2C",
    expansion: "Inter-Integrated Circuit",
    definition:
      "Barramento serial síncrono de dois fios (SDA e SCL), open-drain com resistores de pull-up e GND comum, em que um controlador endereça alvos por endereço de 7 bits (ou 10 bits). A especificação da NXP (UM10204) define os modos Standard (100 kHz), Fast (400 kHz), Fast-mode Plus (1 MHz), High-speed (3,4 MHz) e Ultra Fast-mode (5 MHz, unidirecional). Ela usa hoje os termos controlador e alvo no lugar dos antigos mestre e escravo.",
    topicIds: ["protocolos-de-comunicacao-embarcada"],
    seeAlso: ["clock-stretching", "open-drain", "pull-up-pull-down", "spi"],
  },
  {
    id: "impedancia",
    term: "Impedância",
    definition:
      "Generalização da resistência para corrente alternada: a razão complexa entre tensão e corrente, em ohms, que inclui a reatância de capacitores e indutores e por isso varia com a frequência. Está por trás de filtros, do casamento de linhas de transmissão e da carga que uma ponta de prova impõe ao circuito.",
    topicIds: ["analise-de-circuitos"],
    seeAlso: ["resistencia", "filtro-rc", "ponta-de-prova-10x"],
  },
  {
    id: "inferencia",
    term: "Inferência",
    definition:
      "Uso de um modelo já treinado para produzir previsões a partir de entradas novas. Na borda, avalia-se pela latência por inferência, pela memória de pico e pela energia, que precisam caber no orçamento do dispositivo.",
    topicIds: ["edge-ai-e-tinyml"],
    seeAlso: ["tinyml", "machine-learning", "tensor-arena"],
  },
  {
    id: "integracao-continua",
    term: "Integração contínua (CI)",
    expansion: "Continuous Integration",
    definition:
      "Prática de integrar mudanças com frequência e verificá-las automaticamente a cada push: build reprodutível, testes no host, análise estática e, quando possível, testes em emulador ou hardware. GitHub Actions e GitLab CI são ferramentas comuns.",
    topicIds: ["ci-cd-para-firmware"],
    seeAlso: ["teste-unitario", "analise-estatica", "hil", "pull-request"],
  },
  {
    id: "interrupcao",
    term: "Interrupção",
    definition:
      "Sinal de hardware (ou software) que suspende o fluxo normal da CPU para executar uma rotina de tratamento e depois retomar de onde parou. Permite reagir a eventos sem polling; latência, prioridade e aninhamento são definidos pelo controlador de interrupções.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["isr", "nvic", "tabela-de-vetores"],
  },
  {
    id: "inversao-de-prioridade",
    term: "Inversão de prioridade",
    definition:
      "Situação em que uma tarefa de alta prioridade espera um recurso preso por uma de baixa prioridade enquanto tarefas de prioridade intermediária, sem relação com o recurso, ocupam a CPU. O caso da sonda Mars Pathfinder, em 1997, é o exemplo clássico.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["heranca-de-prioridade", "mutex", "escalonador-preemptivo"],
  },
  {
    id: "ip",
    term: "IP",
    expansion: "Internet Protocol",
    definition:
      "Protocolo da camada de rede que endereça e roteia pacotes entre redes, sem garantia de entrega. O IPv4 usa endereços de 32 bits (como 192.168.0.10) e o IPv6, de 128 bits; máscara de sub-rede e gateway padrão definem o que é local e o que segue para o roteador.",
    topicIds: ["redes-de-computadores"],
    seeAlso: ["tcp", "udp", "dns"],
  },
  {
    id: "isa",
    term: "ISA",
    expansion: "Instruction Set Architecture",
    definition:
      "Contrato entre software e hardware: instruções, registradores visíveis, modos de endereçamento e modelo de exceções. Exemplos: Armv7-M (Cortex-M3/M4/M7), Armv8-M (Cortex-M33) e RV32IMC (RISC-V); código compilado para uma ISA roda em núcleos que a implementam, desde que periféricos e mapa de memória também correspondam.",
    topicIds: ["arquitetura-de-computadores-e-mcus", "risc-v-e-outras-arquiteturas"],
    seeAlso: ["cpu", "abi", "registrador"],
  },
  {
    id: "isr",
    term: "ISR",
    expansion: "Interrupt Service Routine",
    definition:
      "Função executada quando uma interrupção é atendida. Deve ser curta: limpa a causa, guarda o dado ou sinaliza uma tarefa (flag `volatile`, fila do RTOS com a variante própria para ISR) e retorna, sem `printf`, esperas ou chamadas bloqueantes.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["interrupcao", "volatile", "fila", "secao-critica"],
  },
  {
    id: "janelamento",
    term: "Janelamento (windowing)",
    definition:
      "Multiplicação do bloco de amostras por uma função janela (Hann, Hamming, Blackman) antes da FFT, para reduzir o vazamento espectral causado pelo corte abrupto nas bordas. Troca resolução em frequência por menos vazamento; a escolha depende de separar frequências próximas ou medir amplitudes com exatidão.",
    topicIds: ["dsp-pratico"],
    seeAlso: ["fft", "amostragem"],
  },
  {
    id: "jtag",
    term: "JTAG",
    expansion: "Joint Test Action Group",
    definition:
      "Padrão IEEE 1149.1, criado para testar placas por boundary scan e usado também para depuração e gravação, com os sinais TCK, TMS, TDI e TDO (e TRST opcional). Permite encadear vários chips numa mesma cadeia; deixar o JTAG aberto num produto final é um risco de segurança.",
    topicIds: ["debug-profissional"],
    seeAlso: ["swd", "openocd", "secure-boot"],
  },
  {
    id: "kconfig",
    term: "Kconfig",
    definition:
      "Linguagem e sistema de configuração herdados do kernel Linux, que define opções com tipos, dependências e valores padrão e gera um arquivo de configuração para o build. Usado também por Zephyr, Buildroot e ESP-IDF, e editado com `menuconfig` ou arquivos de fragmento.",
    topicIds: ["zephyr-rtos-em-profundidade"],
    seeAlso: ["device-tree", "buildroot", "kernel"],
  },
  {
    id: "kernel",
    term: "Kernel",
    definition:
      "Núcleo do sistema operacional, que gerencia processos, memória, sistemas de arquivos, rede e drivers, rodando em modo privilegiado. No Linux embarcado, recebe do bootloader a imagem, o device tree e a linha de comando, e então monta o rootfs.",
    topicIds: ["embedded-linux"],
    seeAlso: ["bootloader", "device-tree", "rootfs", "dmesg"],
  },
  {
    id: "largura-de-banda",
    term: "Largura de banda",
    definition:
      "Em instrumentos, a frequência em que a amplitude medida cai 3 dB; sinais perto dela já chegam atenuados e com bordas arredondadas. Regra prática: tempo de subida mínimo visível ≈ 0,35 dividido pela largura de banda, então para bordas digitais escolha banda várias vezes maior que a frequência do sinal.",
    topicIds: ["instrumentacao-e-diagnostico"],
    seeAlso: ["osciloscopio", "frequencia-de-corte", "ponta-de-prova-10x"],
  },
  {
    id: "ldo",
    term: "LDO",
    expansion: "Low-Dropout Regulator",
    definition:
      "Regulador linear que mantém a saída estável mesmo com pouca diferença entre entrada e saída (dropout). É silencioso e simples, mas dissipa (Vin − Vout)·I como calor; em projetos a bateria, a corrente quiescente (Iq) também pesa na escolha.",
    topicIds: ["fontes-de-alimentacao-e-potencia"],
    seeAlso: ["conversor-buck", "esr", "ripple"],
  },
  {
    id: "lei-de-ohm",
    term: "Lei de Ohm",
    definition:
      "V = R·I: a tensão sobre um resistor é o produto da resistência pela corrente que o atravessa. Vale para elementos lineares; diodos, LEDs e transistores não a obedecem, mas ela continua sendo a primeira conta de qualquer resistor limitador ou divisor.",
    topicIds: ["fisica-da-eletricidade"],
    seeAlso: ["tensao", "corrente", "resistencia", "leis-de-kirchhoff"],
  },
  {
    id: "leis-de-kirchhoff",
    term: "Leis de Kirchhoff",
    definition:
      "Lei das correntes (KCL): a soma das correntes que entram num nó é igual à soma das que saem. Lei das tensões (KVL): a soma das tensões ao longo de qualquer malha fechada é zero. Com a lei de Ohm, bastam para analisar qualquer circuito resistivo.",
    topicIds: ["analise-de-circuitos"],
    seeAlso: ["lei-de-ohm", "divisor-de-tensao"],
  },
  {
    id: "libgpiod",
    term: "libgpiod",
    definition:
      "Biblioteca e ferramentas de linha de comando (`gpiodetect`, `gpioinfo`, `gpioget`, `gpioset`) para acessar GPIOs no Linux pela interface de dispositivo de caractere (`/dev/gpiochipN`). Substitui a interface sysfs (`/sys/class/gpio`), que está obsoleta.",
    topicIds: ["programacao-de-sistemas-linux"],
    seeAlso: ["gpio", "device-tree", "kernel"],
  },
  {
    id: "limite-de-corrente",
    term: "Limite de corrente",
    definition:
      "Ajuste da fonte de bancada que a faz passar de tensão constante (CV) para corrente constante (CC) quando a carga tenta puxar mais que o valor definido. Ligar uma placa nova com o limite um pouco acima do consumo esperado evita que um curto queime componentes.",
    topicIds: ["kit-de-bancada-e-simuladores", "instrumentacao-e-diagnostico"],
    seeAlso: ["fonte-de-bancada", "corrente"],
  },
  {
    id: "linker-script",
    term: "Linker script",
    definition:
      "Arquivo (`.ld` no GNU ld) que descreve as regiões de memória do chip, como FLASH e RAM, e em qual delas cada seção (`.text`, `.data`, `.bss`, pilha) será colocada. Também define os símbolos que o código de inicialização usa para copiar `.data` e zerar `.bss`.",
    topicIds: ["toolchain-build-e-linker"],
    seeAlso: ["secoes-data-bss-text", "arquivo-map", "toolchain"],
  },
  {
    id: "littlefs",
    term: "LittleFS",
    definition:
      "Sistema de arquivos para flash em microcontroladores, projetado para resistir a quedas de energia (copy-on-write) e distribuir o desgaste com uso limitado de RAM. Está disponível no Zephyr e em componentes para o ESP-IDF, entre outras plataformas.",
    topicIds: ["memoria-flash-e-armazenamento"],
    seeAlso: ["wear-leveling", "memoria-flash", "nvs"],
  },
  {
    id: "llm",
    term: "LLM",
    expansion: "Large Language Model",
    definition:
      "Modelo de linguagem de grande porte, treinado em grandes volumes de texto para prever o próximo token, capaz de gerar e transformar texto e código. Produz respostas plausíveis, não necessariamente corretas: toda saída usada em código, leitura de datasheet ou decisão técnica precisa de verificação.",
    topicIds: ["ia-como-copiloto-de-engenharia"],
    seeAlso: ["alucinacao", "rag", "eval", "saida-estruturada"],
  },
  {
    id: "lorawan",
    term: "LoRaWAN",
    definition:
      "Protocolo de rede de longo alcance e baixa potência (LPWAN) sobre a modulação LoRa, especificado pela LoRa Alliance: dispositivos enviam pequenos pacotes a gateways, que os encaminham a um servidor de rede. Taxa baixa, limites de ocupação do canal definidos pelo plano regional e downlink restrito o tornam ideal para sensores que enviam poucos bytes esporadicamente.",
    topicIds: ["lora-e-lpwan"],
    seeAlso: ["ble", "duty-cycle", "mqtt"],
  },
  {
    id: "lwt",
    term: "LWT",
    expansion: "Last Will and Testament",
    definition:
      "Mensagem que o cliente MQTT registra no broker ao conectar e que o broker publica se o cliente cair sem se desconectar corretamente, por exemplo quando o keepalive expira. Uso típico: `offline` com retain num tópico de status, enquanto o dispositivo publica `online` ao conectar.",
    topicIds: ["mqtt-coap-e-protocolos-iot"],
    seeAlso: ["mqtt", "broker", "qos-mqtt"],
  },
  {
    id: "machine-learning",
    term: "Machine learning (aprendizado de máquina)",
    definition:
      "Área que constrói modelos cujos parâmetros são ajustados a partir de dados, em vez de regras escritas à mão. Divide-se, de forma geral, em aprendizado supervisionado (dados rotulados), não supervisionado (estrutura sem rótulos) e por reforço.",
    topicIds: ["fundamentos-de-machine-learning"],
    seeAlso: ["dataset", "feature", "overfitting", "inferencia"],
  },
  {
    id: "matriz-de-confusao",
    term: "Matriz de confusão",
    definition:
      "Tabela que cruza a classe real com a classe prevista, mostrando verdadeiros e falsos positivos e negativos de cada classe. Revela quais classes o modelo confunde, algo que a acurácia sozinha esconde, sobretudo com classes desbalanceadas.",
    topicIds: ["dados-e-avaliacao-de-modelos"],
    seeAlso: ["precisao-e-recall", "dataset", "overfitting"],
  },
  {
    id: "mcu",
    term: "MCU",
    expansion: "Microcontroller Unit",
    definition:
      "Microcontrolador: CPU, memória flash, SRAM e periféricos (GPIO, timers, ADC, UART, I2C, SPI) num único chip, feito para controlar hardware com baixo consumo e tempo de resposta previsível. Normalmente roda firmware bare-metal ou um RTOS, não um sistema operacional de propósito geral.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["soc", "cpu", "bare-metal", "rtos"],
  },
  {
    id: "memoria-flash",
    term: "Memória flash",
    definition:
      "Memória não volátil onde fica o firmware e, às vezes, dados de configuração. Lê-se byte a byte, mas apaga-se apenas em blocos (páginas ou setores), e cada bloco suporta um número finito de ciclos de apagamento; dados que mudam com frequência exigem nivelamento de desgaste.",
    topicIds: ["memoria-flash-e-armazenamento"],
    seeAlso: ["wear-leveling", "eeprom", "littlefs", "sram"],
  },
  {
    id: "metodo-star",
    term: "Método STAR",
    expansion: "Situation, Task, Action, Result",
    definition:
      "Estrutura para responder a perguntas comportamentais em entrevistas: situação (contexto), tarefa (seu papel), ação (o que você fez, em primeira pessoa) e resultado (efeito concreto e aprendizado). Evita respostas vagas e ajuda a preparar histórias com antecedência.",
    topicIds: ["simulacao-de-entrevistas"],
    seeAlso: ["ats", "portfolio"],
  },
  {
    id: "misra-c",
    term: "MISRA C",
    definition:
      "Diretrizes de codificação em C publicadas pela MISRA para sistemas críticos, que restringem construções propensas a erro ou a comportamento indefinido e classificam as regras como obrigatórias, requeridas ou consultivas. É um documento pago; a conformidade se demonstra com análise estática, revisão e desvios documentados, não só com uma ferramenta.",
    topicIds: ["padroes-de-codigo-e-analise-estatica"],
    seeAlso: ["analise-estatica", "comportamento-indefinido"],
  },
  {
    id: "mmio",
    term: "MMIO",
    expansion: "Memory-Mapped I/O",
    definition:
      "Técnica em que os registradores de periféricos ocupam endereços do mapa de memória e são lidos e escritos como variáveis, por meio de ponteiros `volatile`. Ler ou escrever pode ter efeito colateral (limpar uma flag, disparar uma transmissão), por isso o compilador não pode eliminar nem fundir esses acessos.",
    topicIds: ["arquitetura-de-computadores-e-mcus", "c-para-embarcados"],
    seeAlso: ["volatile", "registrador", "ponteiro"],
  },
  {
    id: "mmu",
    term: "MMU",
    expansion: "Memory Management Unit",
    definition:
      "Hardware que traduz endereços virtuais em físicos por meio de tabelas de páginas e aplica permissões por página. É o que permite a um sistema como o Linux dar a cada processo seu próprio espaço de endereços; MCUs Cortex-M não têm MMU, no máximo MPU.",
    topicIds: ["sistemas-operacionais-e-concorrencia"],
    seeAlso: ["mpu-protecao-de-memoria", "kernel", "sbc"],
  },
  {
    id: "mock",
    term: "Mock (dublê de teste)",
    definition:
      "Implementação falsa de uma dependência (driver, HAL, relógio) usada em testes para controlar o que ela retorna e verificar como foi chamada. Ferramentas como CMock e fff geram mocks a partir de headers C; o termo genérico para stubs, fakes e mocks é dublê de teste (test double).",
    topicIds: ["testes-de-firmware"],
    seeAlso: ["teste-unitario", "hal"],
  },
  {
    id: "modbus-rtu",
    term: "Modbus RTU",
    definition:
      "Protocolo de requisição e resposta sobre linha serial, em geral RS-485, com quadros binários de endereço, código de função, dados e CRC-16; o fim do quadro é detectado por silêncio na linha. Organiza os dados em coils, entradas discretas, holding registers e input registers; a terminologia atual da Modbus Organization é cliente/servidor, no lugar de mestre/escravo.",
    topicIds: ["barramentos-industriais-e-automotivos"],
    seeAlso: ["rs-485", "crc", "endianness"],
  },
  {
    id: "modelagem-de-ameacas",
    term: "Modelagem de ameaças",
    definition:
      "Processo sistemático de listar ativos, pontos de entrada, atacantes plausíveis e ameaças a um sistema, e decidir as mitigações. Métodos como STRIDE ajudam a não esquecer categorias: falsificação de identidade, adulteração, repúdio, vazamento de informação, negação de serviço e elevação de privilégio.",
    topicIds: ["modelagem-de-ameacas-e-criptografia"],
    seeAlso: ["secure-boot", "cve", "tls"],
  },
  {
    id: "mosfet",
    term: "MOSFET",
    expansion: "Metal-Oxide-Semiconductor Field-Effect Transistor",
    definition:
      "Transistor controlado pela tensão entre gate e source (VGS), sem corrente de gate em regime estático. Em firmware é a chave típica para cargas (LED de potência, relé, motor): para acioná-lo direto de um GPIO de 3,3 V, o RDS(on) precisa estar especificado no VGS que o MCU fornece; caso contrário, use um driver de gate.",
    topicIds: ["eletronica-essencial-para-firmware"],
    seeAlso: ["rds-on", "bjt", "diodo-flyback", "ponte-h"],
  },
  {
    id: "mpu-protecao-de-memoria",
    term: "MPU (unidade de proteção de memória)",
    expansion: "Memory Protection Unit",
    definition:
      "Hardware que define regiões de memória com permissões (leitura, escrita, execução, privilégio) e gera uma falha em acesso indevido, sem traduzir endereços. Em Cortex-M, permite isolar tarefas de um RTOS, detectar estouro de pilha e impedir execução a partir da RAM; não confunda com MPU no sentido de microprocessador.",
    topicIds: ["arm-cortex-m-em-profundidade"],
    seeAlso: ["mmu", "stack-overflow", "rtos"],
  },
  {
    id: "mqtt",
    term: "MQTT",
    definition:
      "Protocolo de mensagens publicar/assinar (publish/subscribe) sobre TCP, padronizado pela OASIS: clientes publicam em tópicos hierárquicos (`casa/sala/temp`) e um broker entrega aos assinantes, com curingas `+` e `#`. Leve e com sessões persistentes, é muito usado em telemetria IoT; a segurança vem de TLS e da autenticação no broker.",
    topicIds: ["mqtt-coap-e-protocolos-iot"],
    seeAlso: ["broker", "qos-mqtt", "lwt", "tls"],
  },
  {
    id: "multimetro",
    term: "Multímetro",
    definition:
      "Instrumento que mede tensão, corrente, resistência e continuidade (muitos também medem capacitância, frequência e diodos). Tensão se mede em paralelo e corrente em série, com a ponta na entrada certa; a categoria de medição (CAT II, CAT III) indica em que tipo de instalação ele pode ser usado com segurança.",
    topicIds: ["instrumentacao-e-diagnostico"],
    seeAlso: ["osciloscopio", "corrente", "tensao"],
  },
  {
    id: "mutex",
    term: "Mutex",
    definition:
      "Primitiva de exclusão mútua com dono: só a tarefa que o obteve pode liberá-lo, e ele protege um recurso compartilhado (barramento, estrutura de dados). Em FreeRTOS e Zephyr, mutexes implementam herança de prioridade e não devem ser usados dentro de ISR.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["semaforo", "heranca-de-prioridade", "deadlock", "secao-critica"],
  },
  {
    id: "nivel-logico",
    term: "Nível lógico",
    definition:
      "Faixa de tensão interpretada como 0 ou 1, definida no datasheet por VIL/VIH (entrada) e VOL/VOH (saída). Ligar uma saída de 5 V a uma entrada de 3,3 V que não tolera 5 V pode danificá-la: confira o datasheet e use conversor de nível quando preciso.",
    topicIds: ["eletronica-essencial-para-firmware"],
    seeAlso: ["tensao", "open-drain", "gpio"],
  },
  {
    id: "nvic",
    term: "NVIC",
    expansion: "Nested Vectored Interrupt Controller",
    definition:
      "Controlador de interrupções dos Cortex-M: cada fonte tem um vetor e uma prioridade programável, e uma interrupção mais prioritária pode preemptar outra em andamento (aninhamento). No Cortex-M, número menor significa prioridade maior, e a quantidade de bits de prioridade implementados varia por fabricante.",
    topicIds: ["arm-cortex-m-em-profundidade"],
    seeAlso: ["interrupcao", "isr", "tabela-de-vetores", "cmsis"],
  },
  {
    id: "nvs",
    term: "NVS",
    expansion: "Non-Volatile Storage",
    definition:
      "Biblioteca do ESP-IDF que guarda pares chave-valor (configurações, credenciais de Wi-Fi, contadores) numa partição da flash, com distribuição de desgaste e tolerância a queda de energia. O Zephyr tem um subsistema com nome e propósito parecidos.",
    topicIds: ["memoria-flash-e-armazenamento"],
    seeAlso: ["memoria-flash", "wear-leveling", "littlefs", "eeprom"],
  },
  {
    id: "nyquist",
    term: "Nyquist (teorema da amostragem)",
    definition:
      "Para reconstruir um sinal sem perda, a taxa de amostragem precisa ser maior que o dobro da maior frequência presente nele; metade da taxa (fs/2) é a frequência de Nyquist. Na prática, amostra-se com folga acima do dobro e usa-se um filtro anti-aliasing antes do ADC.",
    topicIds: ["sinais-e-sistemas"],
    seeAlso: ["amostragem", "aliasing", "filtro-rc"],
  },
  {
    id: "open-source",
    term: "Open source (código aberto)",
    definition:
      "Software distribuído sob licença que permite usar, estudar, modificar e redistribuir o código, como MIT, Apache 2.0 e GPL. Licenças copyleft como a GPL exigem que obras derivadas distribuídas mantenham a mesma licença, o que precisa ser entendido antes de embutir código de terceiros num produto.",
    topicIds: ["comunidades-e-open-source"],
    seeAlso: ["pull-request", "sbom", "portfolio"],
  },
  {
    id: "open-drain",
    term: "Open-drain (dreno aberto)",
    definition:
      "Saída que só consegue puxar a linha para GND; o nível alto vem de um resistor de pull-up. Permite vários dispositivos na mesma linha sem conflito (wired-AND), por isso é usada no I2C, em linhas de interrupção compartilhadas e em conversão de nível simples.",
    topicIds: ["eletronica-essencial-para-firmware"],
    seeAlso: ["pull-up-pull-down", "i2c", "nivel-logico"],
  },
  {
    id: "openocd",
    term: "OpenOCD",
    expansion: "Open On-Chip Debugger",
    definition:
      "Software livre que conversa com sondas de depuração (ST-LINK, CMSIS-DAP, J-Link, adaptadores FTDI) via SWD ou JTAG e expõe um servidor GDB e comandos para gravar a flash, resetar e inspecionar o alvo. É configurado por scripts de interface e de alvo.",
    topicIds: ["debug-profissional"],
    seeAlso: ["gdb", "swd", "jtag"],
  },
  {
    id: "osciloscopio",
    term: "Osciloscópio",
    definition:
      "Instrumento que mostra a tensão em função do tempo, revelando formas de onda, ruído, ringing e temporização que o multímetro não vê. As especificações-chave são largura de banda, taxa de amostragem, profundidade de memória e número de canais.",
    topicIds: ["instrumentacao-e-diagnostico"],
    seeAlso: ["trigger", "largura-de-banda", "ponta-de-prova-10x", "analisador-logico"],
  },
  {
    id: "ota",
    term: "OTA",
    expansion: "Over-the-Air",
    definition:
      "Atualização de firmware pela rede, sem acesso físico. Um processo seguro grava a imagem numa partição inativa, verifica integridade e assinatura, troca de partição e só confirma depois que o novo firmware prova que funciona, com rollback automático em caso de falha.",
    topicIds: ["bootloaders-e-ota"],
    seeAlso: ["bootloader", "assinatura-de-firmware", "secure-boot"],
  },
  {
    id: "overfitting",
    term: "Overfitting (sobreajuste)",
    definition:
      "Quando o modelo memoriza detalhes e ruído do treino e generaliza mal: desempenho ótimo no treino e pior em dados novos. Combate-se com mais dados, regularização, modelos menores, aumento de dados e validação honesta.",
    topicIds: ["fundamentos-de-machine-learning"],
    seeAlso: ["dataset", "matriz-de-confusao", "machine-learning"],
  },
  {
    id: "oversampling",
    term: "Oversampling (sobreamostragem)",
    definition:
      "Amostrar acima do necessário e então calcular médias ou decimar, reduzindo ruído e ganhando resolução efetiva: havendo ruído suficiente, cada 4 vezes mais amostras rendem cerca de 1 bit a mais. Também alivia as exigências do filtro anti-aliasing analógico.",
    topicIds: ["dsp-pratico"],
    seeAlso: ["adc", "amostragem", "aliasing"],
  },
  {
    id: "padding",
    term: "Padding (preenchimento)",
    definition:
      "Bytes que o compilador insere entre os membros de uma struct (ou no fim dela) para respeitar o alinhamento de cada tipo, fazendo `sizeof` ser maior que a soma dos campos. Ordenar os campos do maior para o menor reduz o desperdício; `packed` remove o padding, mas pode gerar acessos desalinhados lentos ou inválidos.",
    topicIds: ["c-para-embarcados"],
    seeAlso: ["bitfield", "abi", "endianness"],
  },
  {
    id: "pid",
    term: "PID",
    expansion: "Proporcional-Integral-Derivativo",
    definition:
      "Controlador de malha fechada que calcula a ação a partir do erro (referência menos medida): o termo P reage ao erro atual, o I elimina o erro em regime permanente e o D amortece reagindo à taxa de variação. Implementações reais precisam de anti-windup no integrador, filtro no derivativo e período de amostragem fixo.",
    topicIds: ["controle-e-pid"],
    seeAlso: ["encoder", "pwm", "amostragem"],
  },
  {
    id: "pll",
    term: "PLL",
    expansion: "Phase-Locked Loop",
    definition:
      "Circuito que multiplica (e divide) uma frequência de referência, como a de um cristal, para gerar o clock do núcleo e dos periféricos. A configuração da árvore de clocks define a frequência real de UART, timers e ADC: um erro aqui aparece como baud rate errado ou temporização fora do esperado.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["timer", "baud-rate"],
  },
  {
    id: "ponta-de-prova-10x",
    term: "Ponta de prova 10x",
    definition:
      "Ponta de osciloscópio que atenua o sinal 10 vezes e, em troca, carrega muito menos o circuito (impedância de entrada alta, capacitância baixa) e tem mais largura de banda que na posição 1x. Precisa ser compensada no sinal de calibração do instrumento, o canal deve estar configurado para 10x e o terra curto (mola) é essencial para bordas rápidas.",
    topicIds: ["instrumentacao-e-diagnostico"],
    seeAlso: ["osciloscopio", "largura-de-banda", "impedancia"],
  },
  {
    id: "ponte-h",
    term: "Ponte H",
    definition:
      "Circuito com quatro chaves (transistores) dispostas em H que aplica tensão a um motor CC nos dois sentidos e, com PWM, controla velocidade e frenagem. As duas chaves do mesmo braço nunca podem conduzir juntas (shoot-through), por isso drivers integrados inserem tempo morto (dead time).",
    topicIds: ["motores-e-acionamentos"],
    seeAlso: ["mosfet", "pwm", "diodo-flyback", "bldc"],
  },
  {
    id: "ponteiro",
    term: "Ponteiro",
    definition:
      "Variável que guarda um endereço de memória com um tipo associado, usada para acessar dados indiretamente, passar estruturas por referência, percorrer buffers e acessar registradores (MMIO). Desreferenciar ponteiro nulo, solto ou desalinhado é comportamento indefinido.",
    topicIds: ["c-para-embarcados"],
    seeAlso: ["mmio", "volatile", "comportamento-indefinido"],
  },
  {
    id: "portfolio",
    term: "Portfólio",
    definition:
      "Conjunto público de projetos que prova o que você sabe fazer: repositórios organizados, README claro, fotos, capturas de osciloscópio ou analisador lógico, medições e decisões de engenharia explicadas. Em embarcados, um projeto bem documentado de ponta a ponta diz mais que vários tutoriais copiados.",
    topicIds: ["portfolio-prova-de-trabalho"],
    seeAlso: ["readme", "open-source", "ats"],
  },
  {
    id: "precisao-e-recall",
    term: "Precisão e recall",
    definition:
      "Precisão = VP/(VP+FP): dos alarmes que o modelo deu, quantos eram reais. Recall (sensibilidade) = VP/(VP+FN): dos casos reais, quantos ele detectou. Os dois competem entre si conforme o limiar de decisão, e o F1 é a média harmônica deles.",
    topicIds: ["dados-e-avaliacao-de-modelos"],
    seeAlso: ["matriz-de-confusao", "eval"],
  },
  {
    id: "pruning",
    term: "Pruning (poda)",
    definition:
      "Remoção de pesos ou neurônios pouco relevantes de uma rede neural para reduzir tamanho e custo computacional. O ganho real de velocidade depende de o runtime explorar a esparsidade; a poda estruturada (canais inteiros) costuma ajudar mais em MCU do que zerar pesos isolados.",
    topicIds: ["edge-ai-e-tinyml"],
    seeAlso: ["quantizacao-int8", "tinyml"],
  },
  {
    id: "pull-request",
    term: "Pull request (PR)",
    definition:
      "Pedido para integrar as mudanças de um branch em outro, com revisão de código, discussão e verificação automatizada (CI) antes do merge; no GitLab, o equivalente se chama merge request. PRs pequenos e com descrição clara são revisados mais rápido.",
    topicIds: ["git-e-github"],
    seeAlso: ["integracao-continua", "open-source", "readme"],
  },
  {
    id: "pull-up-pull-down",
    term: "Pull-up / pull-down",
    definition:
      "Resistor que leva uma linha a um nível lógico definido (VCC no pull-up, GND no pull-down) quando nada a está acionando, evitando entrada flutuante. É obrigatório em barramentos open-drain como o I2C e em botões; muitos MCUs têm pull-ups internos fracos, da ordem de dezenas de kΩ.",
    topicIds: ["eletronica-essencial-para-firmware"],
    seeAlso: ["open-drain", "i2c", "gpio", "debounce"],
  },
  {
    id: "pwm",
    term: "PWM",
    expansion: "Pulse-Width Modulation",
    definition:
      "Sinal digital de frequência fixa cuja fração de tempo em nível alto (duty cycle) codifica um valor. Controla o brilho de LEDs e a velocidade de motores e, com um filtro passa-baixas, vira uma tensão analógica; a frequência é escolhida conforme a carga (acima da faixa audível em motores, por exemplo).",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["duty-cycle", "timer", "ponte-h", "dac"],
  },
  {
    id: "q15",
    term: "Q15 (ponto fixo)",
    definition:
      "Formato de ponto fixo de 16 bits com sinal em que o valor representa n/32768, cobrindo de −1 até pouco menos de +1. É usado em DSP sem FPU (como nas funções `q15` da CMSIS-DSP); a multiplicação gera um resultado de 32 bits que precisa ser deslocado e saturado.",
    topicIds: ["dsp-pratico"],
    seeAlso: ["fpu", "filtro-fir", "cmsis", "quantizacao-int8"],
  },
  {
    id: "qos-mqtt",
    term: "QoS do MQTT",
    expansion: "Quality of Service",
    definition:
      "Nível de garantia de entrega por mensagem: QoS 0 no máximo uma vez (sem confirmação), QoS 1 pelo menos uma vez (pode duplicar, então o receptor deve ser idempotente) e QoS 2 exatamente uma vez, com handshake de quatro mensagens. Vale separadamente em cada trecho, do publicador ao broker e do broker ao assinante.",
    topicIds: ["mqtt-coap-e-protocolos-iot"],
    seeAlso: ["mqtt", "broker", "lwt"],
  },
  {
    id: "quantizacao-int8",
    term: "Quantização int8",
    definition:
      "Conversão de pesos e ativações de um modelo em ponto flutuante para inteiros de 8 bits com escala e ponto zero, reduzindo memória e acelerando a inferência em MCUs sem FPU ou com instruções SIMD. Costuma custar alguma exatidão, que precisa ser medida no conjunto de teste em comparação com o modelo float; a quantização pós-treino exige dados representativos para calibração.",
    topicIds: ["edge-ai-e-tinyml"],
    seeAlso: ["tinyml", "pruning", "q15", "tensor-arena"],
  },
  {
    id: "rag",
    term: "RAG",
    expansion: "Retrieval-Augmented Generation",
    definition:
      "Técnica que busca trechos relevantes numa base de documentos (datasheets, manuais, código) e os coloca no contexto do LLM antes da geração da resposta. Reduz alucinações e permite citar a fonte, mas a qualidade depende da divisão dos documentos em trechos (chunking) e da busca.",
    topicIds: ["integracao-de-ia-e-automacao"],
    seeAlso: ["llm", "alucinacao", "eval"],
  },
  {
    id: "rds-on",
    term: "RDS(on)",
    definition:
      "Resistência entre dreno e source de um MOSFET totalmente ligado, especificada no datasheet para um VGS e uma temperatura definidos. Determina a dissipação (P = I²·RDS(on)); muitos MOSFETs ditos logic-level só garantem o valor com VGS de 4,5 V, o que não vale para um GPIO de 3,3 V.",
    topicIds: ["eletronica-essencial-para-firmware"],
    seeAlso: ["mosfet", "ponte-h"],
  },
  {
    id: "readme",
    term: "README",
    definition:
      "Arquivo de entrada de um repositório (geralmente `README.md`) que explica o que o projeto faz, como compilar, gravar e testar, o hardware necessário, diagramas, limitações e licença. É a primeira coisa que um recrutador ou colaborador lê.",
    topicIds: ["comunicacao-tecnica-e-documentacao"],
    seeAlso: ["portfolio", "pull-request", "open-source"],
  },
  {
    id: "registrador",
    term: "Registrador",
    definition:
      "Célula de armazenamento do tamanho de uma palavra. Há os registradores da CPU (R0 a R15 no Arm de 32 bits, incluindo SP, LR e PC) e os registradores de periférico, mapeados em memória, cujos bits configuram e leem o hardware conforme o reference manual.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["mmio", "cpu", "volatile"],
  },
  {
    id: "resistencia",
    term: "Resistência elétrica",
    definition:
      "Oposição à passagem de corrente, medida em ohms (Ω). Num resistor, a tensão é proporcional à corrente (lei de Ohm) e a potência dissipada é P = V·I = I²·R, o que define a potência nominal mínima do componente.",
    topicIds: ["fisica-da-eletricidade"],
    seeAlso: ["lei-de-ohm", "impedancia", "divisor-de-tensao"],
  },
  {
    id: "ripple",
    term: "Ripple (ondulação)",
    definition:
      "Componente alternada residual sobreposta a uma tensão contínua, na saída de retificadores e fontes chaveadas. Mede-se em volts pico a pico com o osciloscópio em acoplamento AC e terra curto na ponta; a ESR do capacitor e a frequência de chaveamento influenciam diretamente.",
    topicIds: ["fontes-de-alimentacao-e-potencia"],
    seeAlso: ["esr", "conversor-buck", "osciloscopio"],
  },
  {
    id: "rootfs",
    term: "Rootfs (sistema de arquivos raiz)",
    definition:
      "Sistema de arquivos montado em `/` que contém o init, as bibliotecas, os binários e a configuração do espaço de usuário. Em embarcados é gerado por Buildroot ou Yocto e muitas vezes montado como somente leitura, com os dados graváveis numa partição separada.",
    topicIds: ["embedded-linux"],
    seeAlso: ["buildroot", "yocto", "kernel", "systemd"],
  },
  {
    id: "rs-485",
    term: "RS-485",
    definition:
      "Padrão de camada física diferencial (par trançado A/B) para comunicação serial em longas distâncias e ambientes ruidosos, com vários nós no mesmo par. Na forma mais comum é half-duplex, exige controle de direção do transceptor (DE/RE) e terminação nas pontas; não define protocolo, por isso costuma transportar Modbus RTU.",
    topicIds: ["barramentos-industriais-e-automotivos"],
    seeAlso: ["modbus-rtu", "uart", "can"],
  },
  {
    id: "rtc",
    term: "RTC",
    expansion: "Real-Time Clock",
    definition:
      "Relógio de hardware que mantém data e hora, geralmente com cristal de 32,768 kHz e alimentação de backup (bateria ou supercapacitor) para continuar contando com o sistema desligado ou dormindo. Não confunda com o tempo real de um RTOS.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["sntp", "certificado-x509", "timer"],
  },
  {
    id: "rtos",
    term: "RTOS",
    expansion: "Real-Time Operating System",
    definition:
      "Sistema operacional pequeno cujo foco é previsibilidade temporal: escalonamento preemptivo por prioridade, tarefas, filas, semáforos, mutexes e temporizadores, com latência limitada. Exemplos: FreeRTOS e Zephyr; tempo real significa cumprir prazos, não ser rápido.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["escalonador-preemptivo", "task", "tempo-real-hard-soft", "superloop"],
  },
  {
    id: "saida-estruturada",
    term: "Saída estruturada",
    definition:
      "Configuração em que o LLM é obrigado a responder num formato definido por esquema, normalmente JSON Schema, em vez de texto livre. Facilita integrar a resposta a outros sistemas, mas o conteúdo ainda precisa de validação semântica no código.",
    topicIds: ["integracao-de-ia-e-automacao"],
    seeAlso: ["llm", "eval"],
  },
  {
    id: "sbc",
    term: "SBC",
    expansion: "Single-Board Computer",
    definition:
      "Computador completo numa única placa, com SoC de aplicação, RAM, armazenamento e interfaces, capaz de rodar Linux; Raspberry Pi e BeagleBone são exemplos. Diferentemente de uma placa com MCU, tem MMU, sistema operacional e boot mais demorado, e não oferece tempo real por padrão.",
    topicIds: ["embedded-linux"],
    seeAlso: ["soc", "mmu", "kernel"],
  },
  {
    id: "sbom",
    term: "SBOM",
    expansion: "Software Bill of Materials",
    definition:
      "Inventário legível por máquina de todos os componentes de software de um produto (bibliotecas, versões, licenças), em formatos como SPDX ou CycloneDX. Permite saber rapidamente se uma nova CVE afeta o firmware e aparece entre as exigências de regulamentações como o Cyber Resilience Act europeu.",
    topicIds: ["seguranca-de-firmware", "normas-e-regulamentacao"],
    seeAlso: ["cve", "open-source", "yocto"],
  },
  {
    id: "schmitt-trigger",
    term: "Schmitt trigger",
    definition:
      "Entrada ou comparador com histerese: muda para alto num limiar e só volta a baixo num limiar menor. Limpa sinais lentos ou ruidosos (botões, sensores) antes da lógica digital; muitas entradas de GPIO já têm Schmitt trigger embutido.",
    topicIds: ["logica-digital"],
    seeAlso: ["histerese", "debounce", "gpio"],
  },
  {
    id: "secao-critica",
    term: "Seção crítica",
    definition:
      "Trecho de código que acessa um recurso compartilhado e não pode ser intercalado com outro contexto que use o mesmo recurso. Em MCU, implementa-se desabilitando interrupções (ou elevando a máscara de prioridade) pelo menor tempo possível, ou com mutex quando apenas tarefas disputam o recurso.",
    topicIds: ["sistemas-operacionais-e-concorrencia"],
    seeAlso: ["condicao-de-corrida", "mutex", "atomic", "isr"],
  },
  {
    id: "secoes-data-bss-text",
    term: "Seções .text, .data e .bss",
    definition:
      "`.text` guarda o código na flash (as constantes costumam ir para `.rodata`, também na flash); `.data`, as variáveis globais inicializadas, cujos valores iniciais ficam na flash e são copiados para a RAM no boot; `.bss`, as globais sem inicializador ou zeradas, apenas zeradas na RAM. O comando `arm-none-eabi-size firmware.elf` mostra o tamanho de cada uma.",
    topicIds: ["toolchain-build-e-linker"],
    seeAlso: ["linker-script", "arquivo-map", "sram", "memoria-flash"],
  },
  {
    id: "secure-boot",
    term: "Secure boot",
    definition:
      "Cadeia de inicialização em que cada estágio verifica a assinatura criptográfica do próximo antes de executá-lo, a partir de uma raiz de confiança imutável (boot ROM e chave ou hash gravados em OTP/eFuse). Impede a execução de firmware não autorizado, mas não esconde o conteúdo da flash: esse é o papel da criptografia de flash.",
    topicIds: ["seguranca-de-firmware"],
    seeAlso: ["assinatura-de-firmware", "criptografia-de-flash", "bootrom", "bootloader"],
  },
  {
    id: "semaforo",
    term: "Semáforo",
    definition:
      "Contador de RTOS usado para sinalização: uma tarefa ou ISR o libera e outra o obtém, bloqueando enquanto o valor é zero. O binário avisa que um evento aconteceu; o de contagem controla recursos ou eventos acumulados. Ao contrário do mutex, não tem dono nem herança de prioridade.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["mutex", "fila", "isr"],
  },
  {
    id: "sntp",
    term: "SNTP",
    expansion: "Simple Network Time Protocol",
    definition:
      "Versão simplificada do NTP usada por dispositivos para obter a hora certa de servidores na rede, sobre UDP. Hora correta é pré-requisito para validar certificados TLS e para registrar dados com timestamp confiável.",
    topicIds: ["conectividade-iot-e-telemetria"],
    seeAlso: ["rtc", "certificado-x509", "udp"],
  },
  {
    id: "soc",
    term: "SoC",
    expansion: "System on Chip",
    definition:
      "Chip que integra num só encapsulamento processador(es), controladores de memória e periféricos de um sistema inteiro. O termo vale tanto para processadores de aplicação com MMU que rodam Linux (como os de SBCs) quanto para MCUs com rádio integrado, como o ESP32.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["mcu", "sbc", "mmu"],
  },
  {
    id: "spi",
    term: "SPI",
    expansion: "Serial Peripheral Interface",
    definition:
      "Barramento serial síncrono full-duplex com clock (SCK), dados SDO e SDI (antes MOSI e MISO) e uma linha de seleção CS por dispositivo (antes SS). SDO e SDI são relativos a cada dispositivo: o SDO do controlador liga no SDI do alvo (alguns documentos usam COPI/CIPO ou PICO/POCI). Não tem endereçamento nem confirmação de recebimento: é rápido e simples, mas cada alvo precisa do seu CS e o modo (CPOL/CPHA) precisa coincidir.",
    topicIds: ["protocolos-de-comunicacao-embarcada"],
    seeAlso: ["cpol-cpha", "i2c", "dma"],
  },
  {
    id: "sram",
    term: "SRAM",
    expansion: "Static Random-Access Memory",
    definition:
      "Memória volátil rápida, sem necessidade de refresh, usada como RAM principal em MCUs: guarda pilha, heap e variáveis globais (seções `.data` e `.bss`). Perde o conteúdo sem alimentação, embora muitos MCUs mantenham uma pequena região retida em modos de baixo consumo.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["memoria-flash", "secoes-data-bss-text", "heap"],
  },
  {
    id: "stack-overflow",
    term: "Stack overflow (estouro de pilha)",
    definition:
      "Quando a pilha cresce além da área reservada e sobrescreve outras variáveis ou a pilha de outra tarefa, causando falhas erráticas. Causas comuns: recursão, buffers locais grandes e pilhas de tarefas do RTOS subdimensionadas; detecta-se com pintura de pilha (stack painting), verificação do RTOS ou MPU.",
    topicIds: ["c-para-embarcados", "rtos-freertos-e-zephyr"],
    seeAlso: ["heap", "task", "mpu-protecao-de-memoria"],
  },
  {
    id: "superloop",
    term: "Superloop",
    definition:
      "Arquitetura bare-metal em que `main()` inicializa o hardware e executa um laço infinito chamando cada tarefa em sequência, com interrupções sinalizando eventos. É simples e previsível em sistemas pequenos; o tempo de resposta piora conforme o laço cresce, e aí entram escalonadores cooperativos ou um RTOS.",
    topicIds: ["arquitetura-de-firmware"],
    seeAlso: ["bare-metal", "fsm", "rtos", "isr"],
  },
  {
    id: "swd",
    term: "SWD",
    expansion: "Serial Wire Debug",
    definition:
      "Interface de depuração da Arm com dois sinais (SWDIO e SWCLK, além de GND e referência de tensão) que dá acesso a registradores, memória e breakpoints do Cortex-M. Usa menos pinos que o JTAG e é o padrão em placas Cortex-M, com sondas como ST-LINK, J-Link ou CMSIS-DAP.",
    topicIds: ["debug-profissional"],
    seeAlso: ["jtag", "openocd", "gdb", "cmsis"],
  },
  {
    id: "systemd",
    term: "systemd",
    definition:
      "Sistema de init e gerenciador de serviços da maioria das distribuições Linux: inicia serviços a partir de units, reinicia o que cai (`Restart=on-failure`) e centraliza logs no journal (`journalctl`). Em imagens embarcadas mínimas, alternativas como o init do BusyBox também são comuns.",
    topicIds: ["embedded-linux"],
    seeAlso: ["rootfs", "kernel"],
  },
  {
    id: "tabela-de-vetores",
    term: "Tabela de vetores",
    definition:
      "Tabela de endereços que a CPU consulta para encontrar o tratador de cada exceção ou interrupção. No Cortex-M, a primeira entrada é o valor inicial do stack pointer e a segunda, o endereço do tratador de reset; nos núcleos com registrador VTOR ela pode ser realocada, recurso que bootloaders usam.",
    topicIds: ["arm-cortex-m-em-profundidade"],
    seeAlso: ["nvic", "interrupcao", "bootloader", "linker-script"],
  },
  {
    id: "task",
    term: "Task (tarefa)",
    definition:
      "Unidade de execução de um RTOS, com pilha, prioridade e estado próprios (pronta, executando, bloqueada, suspensa). Normalmente é um laço infinito que bloqueia à espera de um evento (fila, semáforo, notificação) em vez de fazer polling.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["escalonador-preemptivo", "fila", "stack-overflow"],
  },
  {
    id: "tcp",
    term: "TCP",
    expansion: "Transmission Control Protocol",
    definition:
      "Protocolo de transporte orientado a conexão que entrega um fluxo de bytes confiável e em ordem, com retransmissão, controle de fluxo e de congestionamento. É a base de HTTP, MQTT e TLS; o custo é o handshake e o estado de cada conexão, relevantes em dispositivos com pouca RAM.",
    topicIds: ["redes-de-computadores"],
    seeAlso: ["udp", "ip", "tls", "mqtt"],
  },
  {
    id: "tempo-real-hard-soft",
    term: "Tempo real hard e soft",
    definition:
      "Em tempo real hard, perder um prazo é falha do sistema (acionamento de airbag, controle de inversor); em soft, perdas ocasionais degradam a qualidade sem falha (áudio, interface). O que define tempo real é a garantia do pior caso (tempo de execução e latência máximos), não a velocidade média.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["rtos", "escalonador-preemptivo", "interrupcao"],
  },
  {
    id: "tensao",
    term: "Tensão elétrica",
    definition:
      "Diferença de potencial elétrico entre dois pontos, medida em volts (V). É o que empurra a corrente através de um circuito e sempre se mede em relação a uma referência, normalmente o GND.",
    topicIds: ["fisica-da-eletricidade"],
    seeAlso: ["corrente", "lei-de-ohm", "nivel-logico", "multimetro"],
  },
  {
    id: "tensor-arena",
    term: "Tensor arena",
    definition:
      "Bloco de memória estático que o LiteRT para microcontroladores (antigo TensorFlow Lite for Microcontrollers) usa para entradas, saídas e tensores intermediários, sem alocação dinâmica. O tamanho é ajustado empiricamente (o interpretador informa quanto foi usado) e pode ser o maior consumidor de SRAM do projeto.",
    topicIds: ["edge-ai-e-tinyml"],
    seeAlso: ["tinyml", "sram", "heap", "quantizacao-int8"],
  },
  {
    id: "teste-unitario",
    term: "Teste unitário",
    definition:
      "Teste automatizado de uma unidade pequena de código (função ou módulo), isolada das dependências e, de preferência, rodando no PC (host). Em firmware, separar a lógica do acesso ao hardware permite testar com frameworks como Unity, CppUTest ou GoogleTest em segundos.",
    topicIds: ["testes-de-firmware"],
    seeAlso: ["mock", "hal", "integracao-continua", "hil"],
  },
  {
    id: "tick",
    term: "Tick",
    definition:
      "Interrupção periódica (por exemplo, a cada 1 ms) que serve de base de tempo do RTOS para atrasos, timeouts e fatias de tempo. Atrasos têm resolução de um tick; o modo tickless suprime o tick quando o sistema está ocioso, para economizar energia.",
    topicIds: ["rtos-freertos-e-zephyr"],
    seeAlso: ["escalonador-preemptivo", "timer", "rtos"],
  },
  {
    id: "timer",
    term: "Timer",
    definition:
      "Contador de hardware incrementado por um clock (com prescaler) que gera interrupções periódicas, mede o tempo entre eventos (captura de entrada) ou produz formas de onda (comparação de saída, PWM). É a base de temporização precisa sem `delay` bloqueante.",
    topicIds: ["microcontroladores-na-pratica"],
    seeAlso: ["pwm", "encoder", "interrupcao", "watchdog"],
  },
  {
    id: "tinyml",
    term: "TinyML",
    definition:
      "Execução de modelos de machine learning em microcontroladores e outros dispositivos de energia muito baixa, com memória da ordem de kilobytes a poucos megabytes. Permite inferência local, sem nuvem, para palavras-chave, gestos e detecção de anomalias, com modelos pequenos, quantizados e runtimes como o LiteRT para microcontroladores.",
    topicIds: ["edge-ai-e-tinyml"],
    seeAlso: ["inferencia", "quantizacao-int8", "tensor-arena", "machine-learning"],
  },
  {
    id: "tls",
    term: "TLS",
    expansion: "Transport Layer Security",
    definition:
      "Protocolo que dá confidencialidade, integridade e autenticação a uma conexão sobre TCP (o DTLS faz o mesmo sobre UDP). O cliente valida o certificado do servidor contra uma CA confiável e, no TLS mútuo (mTLS), também apresenta o seu; em MCUs, bibliotecas como Mbed TLS e wolfSSL implementam o protocolo.",
    topicIds: ["tls-e-certificados-em-dispositivos"],
    seeAlso: ["certificado-x509", "tcp", "sntp", "mqtt"],
  },
  {
    id: "toolchain",
    term: "Toolchain",
    definition:
      "Conjunto de ferramentas que transforma código-fonte em binário para um alvo: compilador, assembler, linker, biblioteca C (como newlib) e utilitários (`objcopy`, `objdump`, `size`, `gdb`). Para Cortex-M, o exemplo clássico é o Arm GNU Toolchain (`arm-none-eabi-gcc`).",
    topicIds: ["toolchain-build-e-linker"],
    seeAlso: ["compilacao-cruzada", "linker-script", "abi", "gdb"],
  },
  {
    id: "trigger",
    term: "Trigger (disparo)",
    definition:
      "Condição que estabiliza a captura de um osciloscópio ou analisador lógico: borda, nível, largura de pulso ou padrão de protocolo. Os modos normal e single permitem capturar um evento raro, como um glitch ou o primeiro byte depois do reset.",
    topicIds: ["instrumentacao-e-diagnostico"],
    seeAlso: ["osciloscopio", "analisador-logico"],
  },
  {
    id: "u-boot",
    term: "U-Boot",
    expansion: "Das U-Boot",
    definition:
      "Bootloader de código aberto muito usado em Linux embarcado, com suporte a muitas placas e arquiteturas. Inicializa a memória, carrega kernel e device tree de cartão SD, eMMC, rede ou USB e oferece um console com variáveis de ambiente e scripts de boot.",
    topicIds: ["embedded-linux"],
    seeAlso: ["bootloader", "device-tree", "kernel"],
  },
  {
    id: "uart",
    term: "UART",
    expansion: "Universal Asynchronous Receiver-Transmitter",
    definition:
      "Periférico de comunicação serial assíncrona: sem clock compartilhado, os dois lados precisam usar a mesma taxa (baud rate) e o mesmo formato (por exemplo, 8N1: 8 bits de dados, sem paridade, 1 stop bit). Liga-se TX de um ao RX do outro, com GND comum; RS-232 e RS-485 são camadas físicas diferentes que podem transportar o mesmo quadro.",
    topicIds: ["protocolos-de-comunicacao-embarcada"],
    seeAlso: ["baud-rate", "rs-485", "analisador-logico"],
  },
  {
    id: "udp",
    term: "UDP",
    expansion: "User Datagram Protocol",
    definition:
      "Protocolo de transporte sem conexão que envia datagramas independentes, sem garantia de entrega, ordem ou ausência de duplicação. Leve e de baixa latência, é usado por DNS, CoAP e SNTP; a confiabilidade, quando necessária, fica a cargo da aplicação.",
    topicIds: ["redes-de-computadores"],
    seeAlso: ["tcp", "coap", "dns"],
  },
  {
    id: "usb",
    term: "USB",
    expansion: "Universal Serial Bus",
    definition:
      "Barramento serial em que um host controla toda a comunicação e os dispositivos respondem; cada dispositivo se descreve por descritores durante a enumeração e troca dados por endpoints. Classes padronizadas, como CDC (porta serial), HID e MSC, dispensam driver específico na maioria dos sistemas operacionais.",
    topicIds: ["usb-essencial"],
    seeAlso: ["uart", "tvs", "crc"],
  },
  {
    id: "volatile",
    term: "volatile",
    definition:
      "Qualificador de C que obriga o compilador a realizar cada leitura e escrita do objeto exatamente como no código, sem guardá-lo em registrador nem eliminar acessos. Serve para registradores mapeados em memória e flags compartilhadas com ISR de tamanho atômico; não garante atomicidade nem ordenação entre threads (para isso, `_Atomic`, seção crítica ou primitivas do RTOS).",
    topicIds: ["c-para-embarcados"],
    seeAlso: ["atomic", "mmio", "isr", "secao-critica"],
  },
  {
    id: "von-neumann",
    term: "Von Neumann",
    definition:
      "Arquitetura em que instruções e dados compartilham a mesma memória e o mesmo barramento, de modo que busca de instrução e acesso a dado disputam o acesso. É simples e barata; os Cortex-M0/M0+ seguem esse modelo.",
    topicIds: ["arquitetura-de-computadores-e-mcus"],
    seeAlso: ["harvard-modificada", "cpu"],
  },
  {
    id: "watchdog",
    term: "Watchdog",
    definition:
      "Temporizador que reinicia o sistema se o firmware não o alimentar dentro do prazo, recuperando travamentos. Deve ser alimentado apenas quando a aplicação comprova que está saudável (por exemplo, todas as tarefas críticas reportaram), nunca numa ISR de timer que continua rodando com o programa travado.",
    topicIds: ["arquitetura-de-firmware"],
    seeAlso: ["timer", "brown-out", "task"],
  },
  {
    id: "wear-leveling",
    term: "Wear leveling (nivelamento de desgaste)",
    definition:
      "Técnica que espalha as escritas pelos blocos da flash para que nenhum atinja o limite de ciclos de apagamento antes dos outros. Vem embutida em cartões SD e eMMC e, em MCUs, em sistemas de arquivos como o LittleFS e em bibliotecas como o NVS.",
    topicIds: ["memoria-flash-e-armazenamento"],
    seeAlso: ["memoria-flash", "littlefs", "nvs", "eeprom"],
  },
  {
    id: "wifi-sta-ap",
    term: "Wi-Fi STA e AP",
    definition:
      "Modos de operação de uma interface Wi-Fi: STA (estação) conecta-se a um roteador existente como cliente; AP (ponto de acesso) cria a própria rede, comum na configuração inicial (provisionamento). Chips como o ESP32 suportam os dois ao mesmo tempo (AP+STA).",
    topicIds: ["conectividade-iot-e-telemetria"],
    seeAlso: ["ip", "dns", "backoff-exponencial"],
  },
  {
    id: "yocto",
    term: "Yocto Project",
    definition:
      "Projeto da Linux Foundation que fornece ferramentas (BitBake, OpenEmbedded) e metadados em camadas (layers) e receitas para construir distribuições Linux embarcadas sob medida. É mais complexo que o Buildroot, mas escala melhor para produtos com muitas variantes, pacotes e manutenção de longo prazo.",
    topicIds: ["buildroot-e-yocto"],
    seeAlso: ["buildroot", "rootfs", "sbom"],
  },
];
