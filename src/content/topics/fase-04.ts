import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_04: Topic[] = [
  defineTopic("microcontroladores-na-pratica", {
    summary:
      "Programar microcontroladores reais (STM32, ESP32, RP2040) do jeito que se faz em produto: ambiente reprodutível, GPIO com interrupção, timers, PWM, ADC com DMA, watchdog e configuração persistente, com ou sem placa na mão.",
    why: "É aqui que a teoria de C e de arquitetura vira firmware que roda. Cada fabricante tem SDK, ferramentas e nomes próprios, mas os periféricos são os mesmos conceitos: quem entende timer, interrupção e DMA num MCU aprende o próximo em dias. Saber ler o reference manual e configurar periféricos sem depender de exemplo pronto é o que entrevistas e projetos de verdade cobram.",
    subtopics: [
      {
        id: "microcontroladores-na-pratica--ambiente-profissional",
        text: "Ambiente profissional: VS Code + ESP-IDF ou STM32CubeIDE, com CMake (use a versão estável vigente de cada SDK; confira em docs.espressif.com e st.com)",
        legacyRef: "t12#0",
      },
      {
        id: "microcontroladores-na-pratica--gpio-exti-e-timers",
        text: "GPIO com interrupções externas (EXTI) e temporização não bloqueante com timers de hardware: ISR curta, flag `volatile` de tamanho atômico, debounce por tempo e nada de `delay()` no laço principal",
        legacyRef: "t12#1",
      },
      {
        id: "microcontroladores-na-pratica--pwm-e-adc",
        text: "PWM por hardware (brilho, servo) e leitura de ADC (polling × DMA): frequência = clock do timer / ((PSC + 1) × (ARR + 1)), tempo de amostragem × impedância da fonte, referência de tensão e calibração",
        legacyRef: "t12#2",
      },
      {
        id: "microcontroladores-na-pratica--watchdog",
        text: "Watchdog (ex.: IWDG/WWDG no STM32; Task Watchdog no ESP-IDF) para recuperar travamentos em campo, alimentado só quando todas as tarefas críticas provaram estar vivas",
        legacyRef: "t12#3",
      },
      {
        id: "microcontroladores-na-pratica--armazenamento-nao-volatil",
        text: "Armazenamento não volátil na flash interna / NVS para salvar configurações, com versão de layout e valor padrão quando o dado estiver ausente ou corrompido",
        legacyRef: "t12#4",
      },
      {
        id: "microcontroladores-na-pratica--simulacao-sem-hardware",
        text: "Simulação sem hardware: Wokwi (ESP32, RP2040, STM32) e Renode, incluindo analisador lógico virtual e testes automatizados no simulador",
        legacyRef: "t12#5",
      },
      {
        id: "microcontroladores-na-pratica--clock-reset-e-boot",
        text: "Árvore de clock (oscilador interno × cristal externo, PLL, prescalers de barramento), fontes de reset, modos de boot e o caminho do vetor de reset até `main()`",
      },
      {
        id: "microcontroladores-na-pratica--niveis-de-abstracao",
        text: "Níveis de abstração: registradores via headers CMSIS, drivers LL e HAL da ST, drivers do ESP-IDF e do Pico SDK; quando descer ao registrador e como conferir no reference manual e na errata",
      },
      {
        id: "microcontroladores-na-pratica--dma-e-buffers",
        text: "DMA: transferências periférico-memória, modo circular, buffer duplo (interrupções de meia transferência e transferência completa) e coerência de cache em núcleos com cache (Cortex-M7)",
      },
      {
        id: "microcontroladores-na-pratica--familias-e-diferencas",
        text: "Comparar famílias: STM32 (Cortex-M de M0 a M7, M33 e M55), ESP32 (Xtensa ou RISC-V, Wi-Fi/BLE, ESP-IDF sempre com FreeRTOS por baixo) e RP2040 (dois Cortex-M0+, flash QSPI externa, blocos PIO programáveis)",
      },
    ],
    tools: [
      "ESP-IDF (`idf.py build flash monitor`, `menuconfig`)",
      "STM32CubeIDE / STM32CubeMX e Arm GNU Toolchain",
      "Raspberry Pi Pico SDK com CMake",
      "OpenOCD ou probe-rs para gravar e depurar via SWD/JTAG",
      "Wokwi e Renode para simular sem placa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ESP-IDF Programming Guide (versão estável)",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/",
        free: true,
        lang: "en",
        note: "Selecione o chip (ESP32, S3, C3, C6...) no topo; o link stable aponta para a versão estável vigente.",
      },
      {
        kind: "ferramenta",
        title: "STM32CubeIDE (ST)",
        url: "https://www.st.com/en/development-tools/stm32cubeide.html",
        free: true,
        lang: "en",
        note: "Download exige cadastro gratuito no site da ST.",
      },
      {
        kind: "documentacao",
        title: "Raspberry Pi: documentação de microcontroladores (RP2040, Pico SDK)",
        url: "https://www.raspberrypi.com/documentation/microcontrollers/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Wokwi: documentação do simulador",
        url: "https://docs.wokwi.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Renode: emulação de sistemas embarcados",
        url: "https://renode.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o cálculo e o raciocínio, nunca o valor final sem conferência: valores de PSC/ARR, tempos de amostragem do ADC e configuração de DMA devem ser checados no reference manual do seu chip exato. A IA mistura famílias (F1, F4, L4, G0 têm registradores diferentes) e versões de SDK; diga sempre o modelo e a versão do SDK que você usa e peça a seção do manual que justifica cada linha.",
      prompt:
        "Sou estudante de firmware e uso um [modelo exato do MCU, ex.: STM32G071RB] com [SDK e versão]. Quero gerar PWM de [frequência] com resolução de [N passos] num timer cujo clock de entrada é [frequência do clock]. (1) Calcule PSC e ARR mostrando a fórmula; (2) diga qual registrador recebe o duty cycle e como calcular o valor para 25 por cento; (3) liste os bits que preciso habilitar (clock do periférico, modo do pino, canal de saída), citando o nome do registrador e a seção do reference manual onde devo conferir; (4) aponte dois erros comuns nessa configuração. Se algum nome de registrador depender da família, diga isso em vez de chutar.",
    },
    challenge:
      "No Wokwi (ESP32 ou STM32), faça um firmware sem `delay()` que: pisca um LED a 2 Hz com timer de hardware; muda o brilho de outro LED por PWM conforme um potenciômetro lido pelo ADC; conta toques num botão por interrupção com debounce de 20 ms; grava o contador na NVS ou na flash e o recupera após reset; e reinicia pelo watchdog se o laço principal travar (simule com um comando serial que entra em laço infinito). Verifique: o contador sobrevive ao reset e o log serial mostra a causa do reset como watchdog.",
    mastery: [
      "Configura um timer para uma frequência pedida calculando prescaler e período sem ajuda e confirma no osciloscópio ou analisador lógico (real ou simulado).",
      "Explica o que roda entre o reset e `main()` e o que acontece se o clock do periférico não for habilitado.",
      "Lê um canal de ADC por DMA em modo circular e processa metade do buffer enquanto a outra metade é preenchida.",
      "Usa watchdog de forma que um travamento de qualquer tarefa crítica provoque reset, e registra a causa do reset no boot seguinte.",
      "Aponta as diferenças práticas entre STM32, ESP32 e RP2040 para escolher um deles num projeto.",
    ],
    selfCheck: [
      {
        question:
          "O clock de um timer é 16 MHz. Que PSC e ARR geram PWM de 1 kHz com 1000 passos de resolução, e qual valor de comparação dá duty cycle de 25 por cento?",
        answer:
          "Com PSC = 15 o contador anda a 16 MHz / 16 = 1 MHz. Com ARR = 999 o período tem 1000 contagens, logo 1 MHz / 1000 = 1 kHz. O registrador de comparação (CCR no STM32) recebe 250, porque 250 / 1000 = 25 por cento.",
      },
      {
        question: "Por que não se deve chamar `printf()` ou esperar dentro de uma ISR?",
        answer:
          "A ISR bloqueia interrupções de prioridade igual ou menor enquanto roda, então qualquer espera aumenta a latência do sistema inteiro e pode perder eventos. `printf()` costuma ser lento, pode usar heap e não é reentrante. O padrão é a ISR registrar o evento (flag, fila, buffer circular) e o laço principal ou uma tarefa fazer o trabalho pesado.",
      },
      {
        question: "Qual a diferença entre IWDG e WWDG no STM32?",
        answer:
          "O IWDG (independente) usa um oscilador interno próprio de baixa frequência, continua funcionando mesmo se o clock principal falhar e, depois de iniciado, não pode ser desligado por software; ele só exige ser recarregado antes de estourar. O WWDG (janela) usa o clock do barramento e exige que a recarga aconteça dentro de uma janela de tempo: recarregar cedo demais também gera reset, o que detecta código que roda rápido demais ou fora de ordem.",
      },
    ],
  }),

  defineTopic("protocolos-de-comunicacao-embarcada", {
    summary:
      "UART, I2C e SPI do nível elétrico ao driver: temporização, modos de velocidade, endereçamento, modos de clock, recepção por interrupção e DMA, e como provar no analisador lógico o que está trafegando no fio.",
    why: "Quase todo sensor, memória, display e módulo de rádio fala por um desses três barramentos. A maior parte dos bugs de integração aparece aqui: pull-up errado, modo SPI trocado, GND não compartilhado, baud rate fora da tolerância. Quem sabe ler a forma de onda e o diagrama de tempo do datasheet resolve em minutos o que outros levam dias tentando por tentativa e erro.",
    subtopics: [
      {
        id: "protocolos-de-comunicacao-embarcada--uart",
        text: "UART: assíncrono, baud rate, start/stop bits, paridade, framing (8N1) e recepção por interrupção/DMA com buffer circular e detecção de linha ociosa (idle line)",
        legacyRef: "t13#0",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--i2c",
        text: "I2C: SDA/SCL open-drain, pull-ups, endereço de 7 bits, ACK/NACK, START repetido e clock stretching; termos atuais controlador/alvo (NXP UM10204), antes chamados mestre/escravo",
        legacyRef: "t13#1",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--spi",
        text: "SPI: full-duplex, SCLK, SDO/SDI (antes MOSI/MISO; relativos a cada dispositivo: o SDO do controlador liga no SDI do alvo), CS (antes SS), modos 0 a 3 definidos por CPOL/CPHA, ordem dos bits e um CS por alvo ou cadeia (daisy chain)",
        legacyRef: "t13#2",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--debug-de-barramento",
        text: "Debug de barramento no analisador lógico: NACK, endereço errado (7 bits × byte já deslocado) e CPOL/CPHA invertidos; amostrar a pelo menos 4 vezes, de preferência 10 vezes, a taxa de bits",
        legacyRef: "t13#3",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--rs485-modbus-e-can",
        text: "Panorama industrial e automotivo: RS-485 (diferencial), Modbus RTU e CAN / CAN FD; o aprofundamento fica no tópico de barramentos industriais e automotivos",
        legacyRef: "t13#4",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--modos-de-velocidade-i2c",
        text: "Modos de velocidade do I2C (UM10204): Standard 100 kHz, Fast 400 kHz, Fast-mode Plus 1 MHz, High-speed 3,4 MHz e Ultra Fast-mode 5 MHz, este unidirecional e sem ACK; o alvo mais lento limita o barramento",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--eletrica-dos-barramentos",
        text: "Elétrica: GND comum entre os dispositivos sempre, cálculo de pull-up do I2C pelo tempo de subida e pela capacitância do barramento, tradução de nível 3,3 V × 5 V, níveis TTL × RS-232 e conversores USB-UART",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--robustez-do-driver",
        text: "Driver robusto: timeouts em toda espera, recuperação de I2C travado (até 9 pulsos de SCL e STOP), checagem de ID do dispositivo no boot, CRC/checksum quando o protocolo oferece e contadores de erro expostos no log",
      },
      {
        id: "protocolos-de-comunicacao-embarcada--controle-de-fluxo-e-tolerancia",
        text: "UART em detalhe: tolerância de baud (erro de TX + RX somados precisa ficar pequeno), sobreamostragem, controle de fluxo RTS/CTS, erros de framing/overrun/paridade e protocolo de quadros com delimitador e CRC sobre a serial",
      },
    ],
    tools: [
      "Analisador lógico baseado em FX2 com firmware livre `fx2lafw` + sigrok/PulseView (decodificadores de UART, I2C e SPI)",
      "Analisador lógico virtual do Wokwi (exporta VCD para o PulseView)",
      "Conversor USB-UART e terminal serial (`picocom`, `minicom` ou `pyserial-miniterm`)",
      "Osciloscópio para ver tempos de subida e ruído",
      "`i2cdetect` e `spidev` em Linux embarcado (i2c-tools)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "NXP UM10204: I2C-bus specification and user manual",
        url: "https://www.nxp.com/docs/en/user-guide/UM10204.pdf",
        free: true,
        lang: "en",
        note: "Fonte dos modos de velocidade, dos tempos de subida, da capacitância máxima e dos termos controlador/alvo.",
      },
      {
        kind: "documentacao",
        title: "Analog Dialogue: Introduction to SPI Interface",
        url: "https://www.analog.com/en/resources/analog-dialogue/articles/introduction-to-spi-interface.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "sigrok PulseView: analisador lógico com decodificadores de protocolo",
        url: "https://sigrok.org/wiki/PulseView",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: driver de I2C (exemplo de API real de controlador e alvo)",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/i2c.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Wokwi: guia do analisador lógico virtual",
        url: "https://docs.wokwi.com/guides/logic-analyzer",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para interpretar capturas e diagramas de tempo, não para adivinhar registradores. Exporte a decodificação do PulseView em texto (ou descreva a sequência START, endereço, ACK/NACK, dados) e peça hipóteses ordenadas por probabilidade. Confira cada hipótese no datasheet do sensor e na UM10204; a IA costuma confundir endereço de 7 bits com o byte de endereço já deslocado.",
      prompt:
        "Atue como engenheiro de firmware sênior depurando um barramento [I2C ou SPI]. Dispositivo alvo: [nome do sensor e link do datasheet]. MCU: [modelo]. Abaixo está a decodificação exportada do PulseView e o trecho do meu driver. (1) Descreva, transação por transação, o que o controlador pediu e o que o alvo respondeu; (2) liste as causas prováveis do erro observado [ex.: NACK no endereço, bytes 0xFF, dados deslocados de um bit], em ordem de probabilidade, com o teste que confirma ou descarta cada uma; (3) para SPI, diga qual modo (CPOL/CPHA) o datasheet exige, citando a figura; (4) para I2C, confira se o endereço está em 7 bits e se os pull-ups e o GND comum estão corretos. Não invente valores de registrador: se faltar informação, pergunte.\n\n[cole a decodificação e o código]",
    },
    challenge:
      "Escreva do zero (sem a biblioteca pronta do sensor) um driver que lê ID, temperatura e pressão de um BME280 por I2C e o mesmo sensor por SPI, com timeout em toda espera e contadores de erro. No Wokwi (ou em bancada), capture as duas transações no analisador lógico, abra no PulseView com o decodificador certo e anote, para uma leitura, cada byte e seu significado conforme o mapa de registradores do datasheet. Depois inverta CPHA de propósito e documente a forma de onda e o sintoma.",
    mastery: [
      "Lê uma captura de I2C e aponta START, endereço de 7 bits, bit R/W, ACK/NACK, START repetido e STOP sem ajuda.",
      "Escolhe o modo SPI correto a partir do diagrama de tempo do datasheet e explica o que CPOL e CPHA controlam.",
      "Calcula o pull-up mínimo e máximo de um barramento I2C dados a tensão, o modo de velocidade e a capacitância.",
      "Implementa recepção UART por DMA ou interrupção com buffer circular, sem perder bytes em rajadas.",
      "Explica por que dois dispositivos sem GND comum não se comunicam de forma confiável, mesmo com os fios de dados ligados.",
    ],
    selfCheck: [
      {
        question:
          "Barramento I2C em Fast-mode (400 kHz), 3,3 V, capacitância estimada de 100 pF. Qual a faixa de pull-up aceitável?",
        answer:
          "Mínimo: (VDD − VOL máx) / IOL = (3,3 V − 0,4 V) / 3 mA, cerca de 970 Ω. Máximo: tempo de subida máximo / (0,8473 × Cb) = 300 ns / (0,8473 × 100 pF), cerca de 3,5 kΩ. Um valor como 2,2 kΩ atende. As fórmulas e os limites (VOL de 0,4 V a 3 mA, tr de 300 ns no Fast-mode) estão na UM10204.",
      },
      {
        question:
          "O datasheet diz que o endereço do sensor é 0x76, mas o seu código envia 0x76 e recebe NACK. O que verificar primeiro?",
        answer:
          "Se a API espera o endereço de 7 bits (0x76) ou o byte já deslocado com o bit R/W (0xEC para escrita). Depois: pino de seleção de endereço do sensor (o BME280 vai para 0x77 com SDO em nível alto), alimentação, pull-ups presentes, GND comum e se o barramento está travado com SDA em nível baixo.",
      },
      {
        question: "No SPI modo 0, quando o dado é amostrado?",
        answer:
          "Modo 0 é CPOL = 0 (clock em repouso baixo) e CPHA = 0: o dado é amostrado na primeira borda do clock, a de subida, e muda na borda de descida. Por isso o transmissor precisa colocar o primeiro bit na linha antes da primeira borda, logo após o CS ir a nível baixo.",
      },
      {
        question: "Por que o Ultra Fast-mode do I2C não serve para ler um sensor?",
        answer:
          "Porque é unidirecional: o controlador só escreve, as linhas são push-pull e não há ACK do alvo. Ele foi pensado para acionar dispositivos que só recebem dados, como drivers de LED. Para leitura em velocidade maior, use Fast-mode Plus (1 MHz) ou High-speed (3,4 MHz) se o alvo suportar.",
      },
    ],
  }),

  defineTopic("arquitetura-de-firmware", {
    summary:
      "Como organizar firmware que cresce sem virar emaranhado: camadas (BSP, HAL, drivers, serviços, aplicação), máquinas de estado, eventos e filas, interfaces que permitem testar no PC e tratamento de erro explícito.",
    why: "Um blink cabe em `main()`; um produto com sensores, rádio, atualização e interface não cabe. Sem arquitetura, cada mudança quebra outra coisa e nada pode ser testado fora da placa. Os padrões deste tópico (FSM, objetos ativos, inversão de dependência) aparecem em código de mercado, em RTOS e em entrevistas que pedem para desenhar um sistema embarcado.",
    subtopics: [
      {
        id: "arquitetura-de-firmware--camadas",
        text: "Camadas e fronteiras: BSP (pinos e clocks da placa), HAL/drivers de periférico, drivers de dispositivo (sensor, memória), serviços (log, configuração, armazenamento) e aplicação; dependências só apontam para baixo",
      },
      {
        id: "arquitetura-de-firmware--superloop-e-agendador",
        text: "Superloop, superloop com flags de ISR e agendador cooperativo disparado por tempo (time-triggered): quando bastam e quando é hora de um RTOS",
      },
      {
        id: "arquitetura-de-firmware--maquinas-de-estado",
        text: "Máquinas de estado: `switch`/`case`, tabela de transições com ponteiros de função, máquinas hierárquicas (statecharts UML) e o framework SMF do Zephyr como referência",
      },
      {
        id: "arquitetura-de-firmware--eventos-e-objetos-ativos",
        text: "Arquitetura orientada a eventos: fila de eventos, objetos ativos (cada um com fila e thread ou contexto próprio), publicação/assinatura (ex.: zbus no Zephyr) e o que nunca fazer dentro de um handler",
      },
      {
        id: "arquitetura-de-firmware--interfaces-e-inversao-de-dependencia",
        text: "Interfaces em C: struct de ponteiros de função, handles opacos (tipo incompleto no `.h`), injeção de dependência para trocar o hardware por um fake nos testes no host",
      },
      {
        id: "arquitetura-de-firmware--comunicacao-isr-tarefa",
        text: "Comunicação ISR → aplicação: buffer circular SPSC sem trava, flags atômicas, filas e notificações do RTOS; seção crítica curta e regra de que a ISR só registra o evento",
      },
      {
        id: "arquitetura-de-firmware--tratamento-de-erro",
        text: "Tratamento de erro explícito: códigos de retorno tipados (`enum`), nada de falha silenciosa, `assert` em desenvolvimento, estratégia de degradação (modo seguro) e registro da causa do último reset",
      },
      {
        id: "arquitetura-de-firmware--configuracao-e-variantes",
        text: "Configuração em tempo de compilação (Kconfig, `#define` centralizado, CMake) × em tempo de execução (NVS), variantes de placa sem `#ifdef` espalhado e estrutura de diretórios do repositório",
      },
      {
        id: "arquitetura-de-firmware--documentar-a-arquitetura",
        text: "Documentar a arquitetura: diagrama de blocos, diagrama de estados e de sequência em texto versionado (Mermaid ou PlantUML), registro de decisões (ADR) e contrato de cada módulo no `.h`",
      },
    ],
    tools: [
      "Mermaid ou PlantUML para diagramas de estado e sequência",
      "Unity e CMock (ThrowTheSwitch) para testar módulos no PC",
      "GCC no host com CMake para compilar a lógica fora da placa",
      "Zephyr SMF e zbus como referências de implementação",
      "Wokwi para integrar os módulos num MCU simulado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Zephyr: State Machine Framework (SMF)",
        url: "https://docs.zephyrproject.org/latest/services/smf/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: modelo de drivers de dispositivo (interfaces e camadas)",
        url: "https://docs.zephyrproject.org/latest/kernel/drivers/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: zbus (barramento de mensagens publicação/assinatura)",
        url: "https://docs.zephyrproject.org/latest/services/zbus/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "ThrowTheSwitch: Unity, CMock e Ceedling",
        url: "https://www.throwtheswitch.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como parceira de revisão de arquitetura: descreva requisitos, eventos e restrições (memória, tempo real, consumo) e peça alternativas com prós e contras, não um código pronto. Desconfie de propostas que usam alocação dinâmica, dependências circulares ou lógica pesada em ISR. Valide a proposta escrevendo o diagrama de estados e testando a lógica no PC antes de levar à placa.",
      prompt:
        "Atue como arquiteto de firmware revisando um projeto bare-metal em C para [MCU]. Requisitos: [lista: sensores, atuadores, comunicação, modos de operação, consumo]. Restrições: sem `malloc` após a inicialização, [RAM e flash disponíveis], latência máxima de [X] ms para [evento]. (1) Proponha a divisão em camadas e módulos, com a interface pública (`.h`) de cada um em no máximo 5 funções; (2) desenhe em Mermaid o diagrama de estados da aplicação, incluindo estados de erro e modo seguro; (3) diga como a ISR de cada periférico entrega eventos à aplicação sem condição de corrida; (4) aponte quais módulos podem ser testados no PC e qual fake de hardware cada um precisa; (5) liste os três maiores riscos da sua proposta.",
    },
    challenge:
      "Implemente, testado no PC antes de ir à placa, o controlador de uma estufa com estados OCIOSO, AQUECENDO, VENTILANDO, ALARME e FALHA_DE_SENSOR. Use tabela de transições em C, fila de eventos estática e uma interface `sensor_ops` com implementação fake para os testes (Unity) e real para o Wokwi. Critérios: testes cobrindo todas as transições, inclusive sensor desconectado; nenhum `malloc`; diagrama de estados em Mermaid no README idêntico à tabela do código.",
    mastery: [
      "Desenha a arquitetura em camadas de um firmware e justifica cada dependência.",
      "Implementa uma FSM por tabela e consegue adicionar um estado sem tocar no código dos outros.",
      "Escreve uma interface com handle opaco e struct de operações e troca o hardware por um fake em teste.",
      "Explica como eventos saem de uma ISR e chegam à aplicação sem perda e sem corrida.",
      "Define uma política de erro (retorno, log, modo seguro, reset) e a aplica de forma consistente.",
    ],
    selfCheck: [
      {
        question: "O que é um handle opaco em C e por que ele ajuda a arquitetura?",
        answer:
          "É um ponteiro para um tipo declarado mas não definido no `.h` (por exemplo `typedef struct sensor sensor_t;`). Quem usa o módulo só manipula o ponteiro e chama as funções públicas, sem acessar campos internos. Isso encapsula o estado, impede acoplamento acidental e permite mudar a implementação sem recompilar quem usa a interface.",
      },
      {
        question: "Quando um superloop deixa de ser suficiente?",
        answer:
          "Quando as tarefas têm requisitos de tempo conflitantes que o laço não consegue garantir: uma operação longa (pilha de rede, escrita em flash, cálculo pesado) atrasa outra com prazo curto, e quebrar tudo em máquinas de estado não bloqueantes fica mais complexo que adotar um RTOS com prioridades. Também quando é preciso bloquear esperando eventos de forma limpa e economizar energia entre eles.",
      },
      {
        question: "Por que a lógica de aplicação não deve chamar funções da HAL diretamente?",
        answer:
          "Porque isso amarra a regra de negócio a um fabricante e a uma placa: a lógica não compila no PC, não pode ser testada com fakes e precisa ser reescrita ao trocar de MCU. Com uma camada de driver ou interface no meio, a aplicação depende de um contrato estável e só a camada de baixo muda.",
      },
    ],
  }),

  defineTopic("sensores-e-atuadores", {
    summary:
      "Escolher, ligar, calibrar e ler sensores (temperatura, IMU, distância, corrente, força) e acionar atuadores (LED, relé, solenoide, servo, buzzer) com a eletrônica de interface correta e os cuidados de segurança.",
    why: "Firmware embarcado existe para medir e agir no mundo físico. Saber o que significa exatidão, resolução e ruído evita conclusões erradas a partir de números bonitos, e saber acionar uma carga indutiva evita queimar o MCU. É também o assunto que transforma exemplos de biblioteca em drivers próprios, confiáveis e testáveis.",
    subtopics: [
      {
        id: "sensores-e-atuadores--caracteristicas-de-sensores",
        text: "Características de um sensor: faixa, resolução, exatidão × precisão, offset, ganho, não linearidade, histerese, ruído, deriva térmica e tempo de resposta, lidos na tabela de especificações do datasheet",
      },
      {
        id: "sensores-e-atuadores--temperatura",
        text: "Temperatura: NTC (divisor de tensão, equação Beta ou Steinhart-Hart), RTD PT100/PT1000 (excitação, medição a 3 ou 4 fios), termopar (compensação de junta fria) e sensores digitais (1-Wire, I2C)",
      },
      {
        id: "sensores-e-atuadores--imu-e-movimento",
        text: "IMU: acelerômetro, giroscópio e magnetômetro; taxa de saída de dados (ODR), fundo de escala, FIFO, pino de interrupção, calibração de offset e fusão simples (filtro complementar)",
      },
      {
        id: "sensores-e-atuadores--distancia-forca-e-corrente",
        text: "Distância (ultrassom: d = v × t / 2 com v de cerca de 343 m/s a 20 °C; tempo de voo óptico), força (célula de carga em ponte de Wheatstone + ADC de 24 bits) e corrente (shunt com amplificador ou sensor Hall)",
      },
      {
        id: "sensores-e-atuadores--calibracao",
        text: "Calibração: dois pontos, regressão linear com várias referências, tabela de consulta com interpolação, armazenamento dos coeficientes na flash e verificação periódica",
      },
      {
        id: "sensores-e-atuadores--interface-eletrica",
        text: "Interface elétrica: tradução de nível 5 V → 3,3 V (divisor, tradutor dedicado; nem todo pino é tolerante a 5 V, e o ESP32 não é), filtro RC na entrada do ADC, proteção contra ESD e sobretensão",
      },
      {
        id: "sensores-e-atuadores--acionando-cargas",
        text: "Acionar cargas: LED com resistor, transistor/MOSFET no lado baixo com RDS(on) especificado no VGS que o MCU fornece (3,3 V; muitos ditos logic-level só especificam a 4,5 V) ou driver de gate, diodo de roda livre em cargas indutivas",
      },
      {
        id: "sensores-e-atuadores--atuadores-comuns",
        text: "Atuadores comuns: relé (bobina via transistor + diodo, capacidade dos contatos), relé de estado sólido, solenoide, buzzer ativo × passivo e servo de hobby (PWM de cerca de 50 Hz, largura de pulso conforme o datasheet)",
      },
      {
        id: "sensores-e-atuadores--driver-de-sensor",
        text: "Driver de sensor próprio: sequência de inicialização, leitura do mapa de registradores, conversão para unidades SI em ponto fixo ou flutuante, detecção de sensor ausente e valores fora de faixa",
      },
    ],
    tools: [
      "Multímetro e osciloscópio (real) ou Falstad para simular a interface analógica",
      "Wokwi com sensores virtuais (DHT22, MPU6050, HC-SR04, potenciômetro, servo)",
      "Python com NumPy e Matplotlib para calibrar e plotar medições",
      "Analisador lógico com sigrok/PulseView para conferir a comunicação com o sensor",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Bosch Sensortec BME280: página e datasheet",
        url: "https://www.bosch-sensortec.com/products/environmental-sensors/humidity-sensors-bme280/",
        free: true,
        lang: "en",
        note: "Bom exemplo de datasheet com mapa de registradores e fórmulas de compensação.",
      },
      {
        kind: "datasheet-manual",
        title: "Analog Devices ADXL345: acelerômetro digital (datasheet)",
        url: "https://www.analog.com/en/products/adxl345.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
        note: "Simule divisor de NTC, filtro RC e transistor acionando relé com diodo de roda livre.",
      },
      {
        kind: "documentacao",
        title: "Zephyr: API de sensores (canais, unidades e gatilhos)",
        url: "https://docs.zephyrproject.org/latest/hardware/peripherals/sensor/index.html",
        free: true,
        lang: "en",
        note: "Referência de como um RTOS padroniza leitura e unidades de sensores.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar sensores e montar a eletrônica de interface, mas confira todo valor elétrico no datasheet: tensão máxima nos pinos, corrente da bobina, RDS(on) no VGS real e taxa de amostragem. Peça sempre a tabela do datasheet que sustenta o número. Para calibração, peça o método e implemente você mesmo, comparando com uma referência conhecida.",
      prompt:
        "Preciso medir [grandeza] na faixa de [mín a máx] com exatidão de [valor] usando um MCU de 3,3 V [modelo]. (1) Compare três tipos de sensor adequados em uma tabela com faixa, exatidão típica segundo o datasheet, interface, consumo e complexidade de condicionamento; (2) para o escolhido, desenhe em texto o circuito de interface (níveis, pull-ups, filtro, proteção) e justifique cada componente; (3) se houver atuador [tipo e corrente], diga como acioná-lo com segurança a partir de um GPIO de 3,3 V, exigindo um MOSFET com RDS(on) especificado em VGS de no máximo 3,3 V ou um driver de gate, e incluindo diodo de roda livre se a carga for indutiva; (4) proponha um procedimento de calibração de dois pontos. Marque como 'conferir no datasheet' todo número que você não tiver certeza.",
    },
    challenge:
      "No Wokwi, leia um NTC em divisor de tensão pelo ADC e converta para °C com a equação Beta em ponto fixo, compare com um DHT22 ou sensor digital no mesmo circuito, e acione um relé (com transistor e diodo, desenhado também no Falstad) quando a temperatura passar de um limiar com histerese de 2 °C. Critérios: tabela no README com 5 pontos comparando as duas leituras, conversão testada no PC com valores conhecidos e nenhuma oscilação do relé perto do limiar. Se for montar em bancada com relé, não ligue nenhuma carga de rede elétrica: use uma carga de baixa tensão.",
    mastery: [
      "Distingue exatidão, precisão e resolução e aponta essas grandezas na tabela de um datasheet.",
      "Converte a leitura de um NTC ou RTD em temperatura e estima o erro da conversão.",
      "Dimensiona o acionamento de uma carga indutiva a partir de um GPIO de 3,3 V, com transistor, diodo e corrente de base ou gate corretos.",
      "Escreve um driver de sensor que detecta ausência do dispositivo e devolve valores em unidades SI.",
      "Executa e documenta uma calibração de dois pontos com coeficientes salvos em memória não volátil.",
    ],
    selfCheck: [
      {
        question: "Por que um relé ou solenoide precisa de diodo em antiparalelo com a bobina?",
        answer:
          "Ao desligar a corrente de uma indutância, ela gera uma tensão (V = L × di/dt) de polaridade oposta, que pode chegar a dezenas ou centenas de volts e destruir o transistor que aciona a bobina. O diodo de roda livre dá um caminho para essa corrente circular e se dissipar, limitando a tensão a cerca de uma queda de diodo acima da alimentação.",
      },
      {
        question: "Um sensor ultrassônico mede eco de 5,8 ms. Qual a distância aproximada?",
        answer:
          "O som vai e volta, então d = v × t / 2 = 343 m/s × 0,0058 s / 2, cerca de 0,99 m. A velocidade do som varia com a temperatura do ar (cerca de 0,6 m/s por °C), por isso medições precisas compensam a temperatura.",
      },
      {
        question:
          "Um sensor tem resolução de 0,01 °C e exatidão de ±0,5 °C. O que isso significa na prática?",
        answer:
          "A leitura muda em passos de 0,01 °C, mas o valor absoluto pode estar até 0,5 °C acima ou abaixo do real. A resolução fina serve para ver variações relativas pequenas; para confiar no valor absoluto com erro menor, é preciso calibrar contra uma referência melhor.",
      },
    ],
  }),

  defineTopic("barramentos-industriais-e-automotivos", {
    summary:
      "RS-485, Modbus RTU e CAN em profundidade: camada física diferencial, terminação e polarização, quadros e CRC do Modbus, arbitragem, bit stuffing e tratamento de erro do CAN, CAN FD e um panorama de J1939 e CANopen.",
    why: "Máquinas, inversores, medidores de energia, veículos e equipamentos agrícolas conversam por esses barramentos há décadas, e eles continuam em produtos novos por serem robustos a ruído e distância. Entender a camada física e o protocolo permite integrar firmware a equipamentos reais e diagnosticar falhas que só aparecem em campo, longe da bancada.",
    subtopics: [
      {
        id: "barramentos-industriais-e-automotivos--rs485-camada-fisica",
        text: "RS-485 físico: par trançado diferencial, half-duplex a 2 fios × full-duplex a 4 fios, topologia em barramento (não estrela), faixa de modo comum, cargas unitárias e controle dos pinos DE/RE no tempo certo",
      },
      {
        id: "barramentos-industriais-e-automotivos--terminacao-e-polarizacao",
        text: "Terminação de 120 Ω só nas duas extremidades, polarização de segurança (fail-safe biasing) para linha ociosa definida, referência de terra ou isolamento galvânico e a confusão de nomes A/B entre fabricantes",
      },
      {
        id: "barramentos-industriais-e-automotivos--modbus-rtu",
        text: "Modbus RTU: quadro endereço + código de função + dados + CRC-16 (polinômio 0x8005 refletido, valor inicial 0xFFFF, byte menos significativo primeiro), silêncio de 3,5 caracteres entre quadros, funções 0x03, 0x04, 0x06, 0x10 e respostas de exceção",
      },
      {
        id: "barramentos-industriais-e-automotivos--modbus-tcp-e-mapa-de-registradores",
        text: "Modbus na prática: mapa de registradores do equipamento, valores de 32 bits em dois registradores (ordem de palavras varia), escala e unidades, Modbus TCP (cabeçalho MBAP, porta 502) e termos cliente/servidor",
      },
      {
        id: "barramentos-industriais-e-automotivos--can-fisico-e-arbitragem",
        text: "CAN: CANH/CANL, bits dominante (0) e recessivo (1), arbitragem bit a bit não destrutiva pelo identificador (menor id vence), identificadores de 11 e 29 bits e controlador × transceptor",
      },
      {
        id: "barramentos-industriais-e-automotivos--can-quadros-e-erros",
        text: "Quadro CAN clássico (SOF, arbitragem, controle/DLC, até 8 bytes, CRC de 15 bits, ACK, EOF), bit stuffing após 5 bits iguais, erros de bit/stuff/CRC/forma/ACK, contadores TEC/REC e estados error-active, error-passive e bus-off",
      },
      {
        id: "barramentos-industriais-e-automotivos--can-fd-e-temporizacao",
        text: "CAN FD: até 64 bytes de dados e taxa maior na fase de dados (bit BRS); temporização de bit (segmentos, ponto de amostragem, SJW) e por que todos os nós precisam da mesma configuração; CAN XL como panorama",
      },
      {
        id: "barramentos-industriais-e-automotivos--j1939-canopen-panorama",
        text: "Panorama de protocolos de camada superior: SAE J1939 (identificador de 29 bits, PGN e SPN, veículos pesados e agrícolas), CANopen (dicionário de objetos, PDO/SDO, NMT, heartbeat) e ISO-TP/UDS para diagnóstico",
      },
      {
        id: "barramentos-industriais-e-automotivos--ferramentas-e-diagnostico",
        text: "Diagnóstico: SocketCAN no Linux (`ip link`, `candump`, `cansend`, interface virtual `vcan` sem hardware), Wireshark para Modbus TCP e CAN, medir 60 Ω entre CANH e CANL com o barramento desligado",
      },
    ],
    tools: [
      "Linux SocketCAN com `can-utils` e interface virtual `vcan`",
      "Wireshark (dissecadores de Modbus/TCP e SocketCAN)",
      "Transceptores RS-485 e CAN de 3,3 V em placa de desenvolvimento",
      "Controlador CAN integrado ao MCU (ex.: TWAI no ESP32, bxCAN/FDCAN no STM32)",
      "Python com `pymodbus` e `python-can` para simular cliente e servidor no PC",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TI: The RS-485 Design Guide (SLLA272)",
        url: "https://www.ti.com/lit/pdf/slla272",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TI: Introduction to the Controller Area Network (SLOA101)",
        url: "https://www.ti.com/lit/pdf/sloa101",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Modbus Organization: especificações oficiais",
        url: "https://www.modbus.org/",
        free: true,
        lang: "en",
        note: "Na seção de especificações estão o protocolo de aplicação e o guia de Modbus sobre linha serial.",
      },
      {
        kind: "documentacao",
        title: "Linux kernel: SocketCAN",
        url: "https://docs.kernel.org/networking/can.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CAN in Automation (CiA): conhecimento sobre CAN, CAN FD e CANopen",
        url: "https://www.can-cia.org/",
        free: true,
        lang: "en",
        note: "Parte do material é aberta; as especificações CiA completas podem exigir cadastro ou associação.",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda a montar quadros, calcular CRC e interpretar capturas, mas erra detalhes de protocolo com frequência (ordem de bytes do CRC, ordem de palavras em valores de 32 bits, temporização). Valide todo quadro gerado com uma implementação de referência (`pymodbus`, `python-can`) e com o Wireshark. Nunca injete quadros num barramento de veículo ou máquina real sem autorização e sem saber o efeito.",
      prompt:
        "Atue como engenheiro de automação revisando minha implementação de Modbus RTU servidor em C para [MCU] com transceptor RS-485 [modelo]. (1) Confira meu cálculo de CRC-16 com o vetor de teste 01 03 00 00 00 0A e diga o CRC esperado e a ordem de transmissão dos bytes; (2) revise a detecção de fim de quadro pelo silêncio de 3,5 caracteres na taxa de [baud] e diga quanto tempo isso dá; (3) revise o controle do pino DE para não cortar o último byte (aguardar o fim da transmissão, não só o registrador vazio); (4) liste as respostas de exceção que meu servidor deve gerar e quando. Mostre o raciocínio e aponte o que eu devo conferir na especificação oficial.\n\n[cole o código]",
    },
    challenge:
      "Sem hardware: no Linux, crie uma interface `vcan0`, escreva em Python (python-can) dois nós que trocam mensagens com identificadores diferentes e mostre no `candump` e no Wireshark; depois implemente um servidor Modbus RTU em C que roda no PC sobre um par de portas seriais virtuais (`socat`) e responda às funções 0x03 e 0x06 a um cliente `pymodbus`. Critérios: CRC conferido por teste automatizado com vetores conhecidos, exceção 0x02 para endereço inválido e captura documentada no README.",
    mastery: [
      "Desenha um barramento RS-485 com terminação, polarização e controle de DE/RE corretos e explica cada escolha.",
      "Monta e valida à mão um quadro Modbus RTU com CRC e interpreta uma resposta de exceção.",
      "Explica a arbitragem do CAN e por que ela não destrói a mensagem de maior prioridade.",
      "Descreve bit stuffing, os tipos de erro do CAN e quando um nó entra em bus-off.",
      "Usa SocketCAN e Wireshark para capturar, filtrar e enviar quadros.",
    ],
    selfCheck: [
      {
        question:
          "Dois nós CAN começam a transmitir ao mesmo tempo com os identificadores 0x120 e 0x0F0. O que acontece?",
        answer:
          "Os dois transmitem o identificador bit a bit e leem o barramento. No primeiro bit em que diferem, o nó que envia recessivo (1) lê dominante (0), percebe que perdeu e para de transmitir, virando receptor. Vence o identificador de menor valor, 0x0F0, cuja mensagem segue intacta; o perdedor tenta de novo quando o barramento ficar livre.",
      },
      {
        question:
          "Por que medir cerca de 60 Ω entre CANH e CANL com tudo desligado é um bom sinal?",
        answer:
          "Porque indica as duas terminações de 120 Ω presentes, uma em cada extremidade, em paralelo. Cerca de 120 Ω indica que falta uma terminação; valores bem menores indicam terminação demais (nós intermediários com resistor) ou curto.",
      },
      {
        question: "O que é bit stuffing e por que o CAN precisa dele?",
        answer:
          "Depois de 5 bits consecutivos de mesmo nível, o transmissor insere um bit de nível oposto, que o receptor remove. Isso garante bordas frequentes para os nós ressincronizarem o relógio de bit, já que o CAN não tem linha de clock. Seis bits iguais seguidos dentro do trecho com stuffing são detectados como erro de stuff.",
      },
      {
        question: "Uma resposta Modbus chega com o código de função 0x83. O que significa?",
        answer:
          "É uma resposta de exceção à função 0x03 (ler registradores de retenção): o servidor soma 0x80 ao código da função. O byte seguinte traz o código da exceção, por exemplo 0x02 (endereço de dados inválido) ou 0x03 (valor de dados inválido).",
      },
    ],
  }),

  defineTopic("usb-essencial", {
    summary:
      "O suficiente de USB para fazer um dispositivo funcionar e ser diagnosticado: velocidades, enumeração, descritores, tipos de transferência, classes (CDC, HID, MSC, DFU), pilhas como TinyUSB e o hardware mínimo, inclusive USB-C.",
    why: "USB substituiu a serial em quase todo produto: gravação, console, atualização de firmware e periféricos. Quando a enumeração falha, sem entender descritores e transferências não há o que depurar. Com esse básico você usa as pilhas prontas com confiança e sabe o que olhar na captura.",
    subtopics: [
      {
        id: "usb-essencial--topologia-e-velocidades",
        text: "Topologia host/dispositivo/hub e velocidades do USB 2.0: Low-speed 1,5 Mbit/s, Full-speed 12 Mbit/s e High-speed 480 Mbit/s; o que muda no USB 3.x (panorama) e por que o host comanda toda transação",
      },
      {
        id: "usb-essencial--enumeracao-e-descritores",
        text: "Enumeração: reset, endpoint 0, GET_DESCRIPTOR, SET_ADDRESS, SET_CONFIGURATION; descritores de dispositivo, configuração, interface, endpoint e string; VID/PID",
      },
      {
        id: "usb-essencial--tipos-de-transferencia",
        text: "Tipos de transferência: controle, bulk, interrupção e isócrona; tamanho máximo de pacote por velocidade, intervalo de polling e o que cada classe usa",
      },
      {
        id: "usb-essencial--classes",
        text: "Classes de dispositivo: CDC-ACM (porta serial virtual), HID (teclado, controles, dados genéricos sem driver), MSC (armazenamento), DFU (atualização), áudio e classe de fornecedor com libusb/WinUSB",
      },
      {
        id: "usb-essencial--pilhas-de-software",
        text: "Pilhas de dispositivo: TinyUSB (usada no Pico SDK e no ESP-IDF), USB do Zephyr e bibliotecas dos fabricantes; callbacks, descritores em tabela e testes de reconexão",
      },
      {
        id: "usb-essencial--hardware-e-usb-c",
        text: "Hardware: D+/D− em par diferencial de 90 Ω, pull-up de 1,5 kΩ em D+ que sinaliza Full-speed, proteção ESD, VBUS de 5 V; USB-C como dispositivo exige um resistor Rd de 5,1 kΩ para GND em cada pino CC (CC1 e CC2 separados); Power Delivery como panorama",
      },
      {
        id: "usb-essencial--energia-e-suspensao",
        text: "Energia no USB 2.0: até 100 mA antes de configurado e até 500 mA depois (campo bMaxPower), estado de suspensão e remote wakeup; dispositivo autoalimentado × alimentado pelo barramento",
      },
      {
        id: "usb-essencial--vid-pid-e-diagnostico",
        text: "VID é atribuído pelo USB-IF (alguns fabricantes de MCU cedem PIDs sob o próprio VID; confira as condições); diagnóstico com `lsusb -v`, `dmesg`, `usbmon` + Wireshark no Linux",
      },
    ],
    tools: [
      "TinyUSB (via Pico SDK ou ESP-IDF)",
      "`lsusb -v` e `dmesg -w` no Linux",
      "`usbmon` + Wireshark para capturar tráfego USB",
      "`dfu-util` para atualização por DFU",
      "Python com `pyusb` ou `hidapi` para conversar com o dispositivo",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "USB-IF: especificação USB 2.0",
        url: "https://www.usb.org/document-library/usb-20-specification",
        free: true,
        lang: "en",
        note: "O capítulo 9 (framework do dispositivo) descreve enumeração e descritores.",
      },
      {
        kind: "especificacao",
        title: "USB-IF: códigos de classe definidos",
        url: "https://www.usb.org/defined-class-codes",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux kernel: usbmon (captura de tráfego USB)",
        url: "https://docs.kernel.org/usb/usbmon.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wireshark Wiki: captura USB",
        url: "https://wiki.wireshark.org/CaptureSetup/USB",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: USB Device Stack",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/usb_device.html",
        free: true,
        lang: "en",
        note: "Disponível nos chips com USB OTG (ex.: ESP32-S2, ESP32-S3); selecione o chip no topo.",
      },
    ],
    ai: {
      strategy:
        "Descritores USB são tabelas de bytes cheias de campos de tamanho e contagem: a IA é útil para explicá-los e montá-los, mas erra comprimentos e contagens com facilidade. Confira a saída de `lsusb -v` contra o que você declarou e use a captura do Wireshark para ver em que passo a enumeração para. Não use VID/PID de terceiros em produto.",
      prompt:
        "Estou fazendo um dispositivo USB composto (CDC-ACM + HID) com TinyUSB num [MCU]. A enumeração falha no Linux e o `dmesg` mostra: [cole o log]. Abaixo estão meus descritores. (1) Confira campo a campo os comprimentos (bLength, wTotalLength), as contagens de interfaces e endpoints e os números de endpoint, apontando qualquer inconsistência; (2) explique em que etapa da enumeração o erro do `dmesg` ocorre; (3) diga o que eu deveria ver na captura do usbmon no Wireshark se os descritores estiverem certos. Não suponha valores que não estão no código.\n\n[cole os descritores]",
    },
    challenge:
      "Com um RP2040 ou ESP32-S3 (ou, sem hardware, estudando uma captura pronta de enumeração aberta no Wireshark), faça um dispositivo CDC-ACM que responde a comandos de texto e um HID genérico que envia um contador. Capture a enumeração com `usbmon` e marque no README cada descritor pedido pelo host e a resposta. Critério: `lsusb -v` mostra exatamente as interfaces e endpoints declarados e um script Python lê o HID com `hidapi`.",
    mastery: [
      "Descreve a sequência de enumeração e o papel do endpoint 0.",
      "Lê a saída de `lsusb -v` e explica cada descritor.",
      "Escolhe a classe e o tipo de transferência adequados para um requisito (latência, volume, driver nativo).",
      "Projeta o conector USB-C de um dispositivo simples com os resistores CC corretos e proteção ESD.",
      "Captura e interpreta tráfego USB no Wireshark para localizar uma falha de enumeração.",
    ],
    selfCheck: [
      {
        question: "Por que um teclado USB usa transferência de interrupção e um pendrive usa bulk?",
        answer:
          "Interrupção garante latência limitada: o host consulta o endpoint num intervalo definido, ideal para poucos bytes que precisam chegar rápido. Bulk aproveita a banda que sobra, sem garantia de tempo, mas com verificação de erro e retransmissão, ideal para grandes volumes como arquivos. Nenhuma das duas é iniciada pelo dispositivo: o host sempre pergunta.",
      },
      {
        question:
          "Um dispositivo USB-C funciona com cabo A-para-C mas não com carregador ou cabo C-para-C. Causa provável?",
        answer:
          "Faltam os resistores Rd de 5,1 kΩ para GND nos pinos CC, ou foi usado um único resistor para CC1 e CC2 juntos. Uma fonte USB-C só liga o VBUS quando detecta um consumidor pelo CC; o cabo A-para-C tem um resistor interno que mascara o problema.",
      },
    ],
  }),

  defineTopic("baixo-consumo-de-energia", {
    summary:
      "Projetar firmware e hardware para durar meses ou anos com bateria: medir o perfil de corrente, usar os modos de sono de cada fabricante, acordar por RTC ou eventos, eliminar consumos parasitas e calcular a autonomia de forma honesta.",
    why: "Em dispositivos a bateria, o consumo é requisito de produto tanto quanto a função. O erro mais comum é estimar pelo datasheet e esquecer o LED, o divisor de tensão, o regulador ou um pino flutuando, que dominam a média. Medir e modelar o consumo é uma habilidade rara e muito valorizada em IoT.",
    subtopics: [
      {
        id: "baixo-consumo-de-energia--corrente-media-e-perfil",
        text: "Corrente média a partir do perfil: I média = soma de (corrente de cada fase × duração) / período; picos de rádio, tempo acordado e corrente de sono; por que o multímetro comum não serve para pulsos curtos (tensão de carga e lentidão)",
      },
      {
        id: "baixo-consumo-de-energia--instrumentos-de-medicao",
        text: "Medição: resistor shunt + osciloscópio ou amplificador, medidores de perfil de corrente com faixa automática (ex.: Nordic Power Profiler Kit II, Joulescope) e ferramentas de estimativa dos fabricantes",
      },
      {
        id: "baixo-consumo-de-energia--modos-de-sono-por-fabricante",
        text: "Modos de sono têm nomes por fabricante: ST (Sleep, Stop, Standby, Shutdown nas séries de baixo consumo), Espressif (Modem-sleep, Light-sleep, Deep-sleep), Nordic nRF52 (System ON ocioso, System OFF), RP2040 (SLEEP, DORMANT); o que cada um retém (RAM, registradores) e como acorda",
      },
      {
        id: "baixo-consumo-de-energia--rtc-e-fontes-de-wakeup",
        text: "Fontes de despertar: alarme e wake-up timer do RTC, LPTIM, GPIO/EXTI, comparador, UART de baixo consumo, toque capacitivo e coprocessador ULP; conferir a causa do despertar no boot (ex.: `esp_sleep_get_wakeup_causes()`, na versão estável vigente do ESP-IDF)",
      },
      {
        id: "baixo-consumo-de-energia--consumos-parasitas",
        text: "Consumos parasitas: corrente quiescente do regulador, divisor de medição de bateria sempre ligado, pull-ups com nível ativo, pinos de entrada flutuando, LED de power, sensores sem modo de espera e o detector de brown-out",
      },
      {
        id: "baixo-consumo-de-energia--estrategias-de-firmware",
        text: "Estratégias de firmware: correr para dormir (race to sleep), agrupar transmissões, escalonar clock e tensão, desligar clocks de periféricos, configurar pinos em modo analógico antes de dormir e tickless idle no RTOS (`configUSE_TICKLESS_IDLE` no FreeRTOS, gerência de energia do Zephyr)",
      },
      {
        id: "baixo-consumo-de-energia--calculo-de-autonomia",
        text: "Cálculo de autonomia: capacidade útil da bateria (tensão de corte, temperatura, autodescarga, envelhecimento) dividida pela corrente média, com margem; quando a autodescarga domina e quando trocar de química",
      },
      {
        id: "baixo-consumo-de-energia--seguranca-de-baterias",
        text: "Segurança com baterias de lítio: proteção contra curto, sobrecarga e descarga profunda, carregador dedicado, nunca perfurar ou aquecer, e fusível ou proteção no pack",
      },
    ],
    tools: [
      "Resistor shunt + osciloscópio ou medidor de perfil de corrente",
      "Planilha ou script Python para modelar o perfil e a autonomia",
      "ESP-IDF sleep modes e ULP; STM32CubeMX com estimador de consumo",
      "Gerência de energia do Zephyr ou tickless idle do FreeRTOS",
      "Wokwi para validar a lógica de sono e despertar (o consumo real só se mede em hardware)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ESP-IDF: Sleep Modes",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/sleep_modes.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: Power Management",
        url: "https://docs.zephyrproject.org/latest/services/pm/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FreeRTOS: documentação do kernel (inclui tickless idle)",
        url: "https://www.freertos.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: guia de modos de baixo consumo (Low Power Mode)",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/low-power-mode/index.html",
        free: true,
        lang: "en",
        note: "Para STM32, o capítulo de controle de energia (PWR) do reference manual da sua família traz os modos e as fontes de despertar.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar o modelo de consumo e revisar a configuração de sono, mas os números de corrente vêm do datasheet do seu chip e, principalmente, da sua medição. Peça que ela liste todo consumidor do circuito, inclusive os parasitas, e compare o modelo com o perfil medido: diferenças grandes indicam algo esquecido.",
      prompt:
        "Projeto um nó sensor a bateria com [MCU], [sensor], [rádio] e regulador [modelo]. Ciclo: acorda a cada [período], mede por [tempo] a [corrente], transmite por [tempo] a [corrente] e dorme em [modo] com [corrente medida ou do datasheet]. Bateria: [química e capacidade]. (1) Calcule a corrente média e a autonomia mostrando as contas, com uma margem explícita para autodescarga e capacidade útil; (2) liste todos os consumos parasitas que eu posso ter esquecido neste circuito, com ordem de grandeza e como medir cada um; (3) diga quais modos de sono deste fabricante específico retêm RAM e como o firmware retoma em cada um; (4) proponha três mudanças de firmware em ordem de impacto. Marque como 'conferir no datasheet' todo valor que você não tiver certeza.",
    },
    challenge:
      "Modele em Python (ou planilha) um nó sensor que acorda a cada 60 s, fica 50 ms ativo a 20 mA e dorme a 5 µA, e mostre a autonomia com uma bateria de 1000 mAh considerando capacidade útil de 80 por cento. Depois adicione um divisor de 2 × 100 kΩ sempre ligado para medir a bateria e recalcule. No Wokwi, implemente o ciclo com deep sleep do ESP32 e um contador em `RTC_DATA_ATTR` que sobrevive aos ciclos. Critérios: gráfico do perfil, as duas autonomias e uma proposta para eliminar o consumo do divisor.",
    mastery: [
      "Calcula corrente média e autonomia a partir de um perfil e explica as margens usadas.",
      "Mede o perfil de corrente de um dispositivo (ou explica exatamente como mediria) sem o erro da tensão de carga do multímetro.",
      "Configura o modo de sono mais profundo possível de um MCU, com despertar por RTC e por GPIO, e retoma o estado corretamente.",
      "Identifica e elimina pelo menos três consumos parasitas num esquemático.",
    ],
    selfCheck: [
      {
        question:
          "Ciclo de 60 s: 50 ms a 20 mA e o resto a 5 µA. Qual a corrente média e a autonomia com 800 mAh úteis?",
        answer:
          "Carga por ciclo: 20 mA × 0,05 s = 1 mA·s, mais 0,005 mA × 59,95 s, cerca de 0,30 mA·s, total de cerca de 1,30 mA·s. Média: 1,30 / 60, cerca de 21,7 µA. Autonomia: 800 mAh / 0,0217 mA, cerca de 36 900 h, pouco mais de 4 anos; nesse horizonte a autodescarga da bateria e o envelhecimento passam a pesar e precisam entrar na conta.",
      },
      {
        question:
          "Por que um divisor de 2 × 100 kΩ para medir uma bateria de 4,2 V é um problema nesse nó sensor?",
        answer:
          "Ele consome 4,2 V / 200 kΩ = 21 µA o tempo todo, praticamente a mesma corrente média de todo o resto do sistema, o que reduz a autonomia quase pela metade. Soluções: chavear o divisor com um MOSFET só durante a medição, usar resistores maiores com capacitor na entrada do ADC ou um medidor de bateria dedicado.",
      },
      {
        question:
          "Ao acordar do Deep-sleep do ESP32 ou do Standby do STM32, o código continua de onde parou?",
        answer:
          "Não. Nos dois casos a maior parte da RAM é perdida e o chip passa pelo boot de novo, como num reset; o firmware precisa consultar a causa do despertar e recuperar o estado de uma memória retida (RTC memory no ESP32 com `RTC_DATA_ATTR`, registradores de backup no STM32). Já o Light-sleep do ESP32 e o Stop do STM32 retêm a RAM e retomam a execução após a instrução de sono.",
      },
    ],
  }),

  defineTopic("memoria-flash-e-armazenamento", {
    summary:
      "Guardar dados em flash sem corromper nem gastar a memória: setores e páginas, apagamento e escrita, ciclos de vida, wear leveling, NVS e EEPROM emulada, sistemas de arquivos como LittleFS e FatFS, e projeto à prova de queda de energia.",
    why: "Configuração, calibração, logs e imagens de firmware moram em flash, e flash tem regras que a RAM não tem: apaga em blocos, desgasta e pode ficar pela metade se a energia cair no meio da escrita. Produtos voltam do campo com dados corrompidos por ignorar essas regras. Este tópico também é base para bootloaders e atualização OTA.",
    subtopics: [
      {
        id: "memoria-flash-e-armazenamento--nor-nand-e-organizacao",
        text: "Flash NOR × NAND, interna × externa (SPI/QSPI), organização em setores, blocos e páginas; apagar leva bits a 1 e programar só leva bits de 1 para 0; granularidade mínima de escrita conforme o MCU",
      },
      {
        id: "memoria-flash-e-armazenamento--ciclos-e-retencao",
        text: "Resistência (ciclos de apagamento por setor, tipicamente da ordem de 10 mil a 100 mil conforme o datasheet), retenção de dados, ECC e bits ruins em NAND; EEPROM e FRAM como alternativas de alta resistência",
      },
      {
        id: "memoria-flash-e-armazenamento--escrita-na-flash-interna",
        text: "Escrever na flash interna: desbloqueio, apagamento de página, programação, espera de busy, efeito sobre a execução (CPU parada ao escrever no mesmo banco; no ESP32 o cache é desligado e ISRs precisam estar na IRAM com `IRAM_ATTR`)",
      },
      {
        id: "memoria-flash-e-armazenamento--wear-leveling",
        text: "Wear leveling dinâmico e estático, estrutura de log (append-only), coleta de lixo, e por que FAT direto em flash crua desgasta setores de tabela; camada de wear leveling do ESP-IDF",
      },
      {
        id: "memoria-flash-e-armazenamento--nvs-e-eeprom-emulada",
        text: "Armazenamento chave-valor: NVS do ESP-IDF, NVS/ZMS do Zephyr e EEPROM emulada em flash (ex.: nota de aplicação AN4894 da ST), com versão de layout e valores padrão",
      },
      {
        id: "memoria-flash-e-armazenamento--sistemas-de-arquivos",
        text: "Sistemas de arquivos: LittleFS (resistente a queda de energia, copy-on-write, wear leveling embutido) × FatFS (compatível com PC e cartões SD, mas sem garantia contra queda de energia); partições e tabela de partições",
      },
      {
        id: "memoria-flash-e-armazenamento--queda-de-energia",
        text: "Projeto à prova de queda de energia: escrever novo e só então validar (número de sequência + CRC), cópias A/B, journaling, detecção de brown-out e capacitor de sustentação; testes com cortes de energia aleatórios",
      },
      {
        id: "memoria-flash-e-armazenamento--cartao-sd-e-emmc",
        text: "Cartão SD e eMMC: controlador interno com FTL, modo SPI × SDIO, sistema de arquivos FAT, desmontagem segura e falhas típicas por corte de energia durante a escrita",
      },
    ],
    tools: [
      "LittleFS e FatFS (integrados ao ESP-IDF e ao Zephyr)",
      "NVS do ESP-IDF e NVS/ZMS do Zephyr",
      "`esptool.py` e `parttool.py` para ler e gravar partições",
      "STM32CubeProgrammer ou OpenOCD para inspecionar a flash",
      "Simulação de flash em RAM no PC para testes de queda de energia",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ESP-IDF: Non-Volatile Storage (NVS)",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/storage/nvs_flash.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: Wear Levelling API",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/storage/wear-levelling.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: sistemas de arquivos (LittleFS, FatFS)",
        url: "https://docs.zephyrproject.org/latest/services/file_system/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: NVS (armazenamento chave-valor em flash)",
        url: "https://docs.zephyrproject.org/latest/services/storage/nvs/nvs.html",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "ST AN4894: EEPROM emulation techniques for STM32",
        url: "https://www.st.com/resource/en/application_note/an4894-eeprom-emulation-techniques-and-software-for-stm32-microcontrollers-stmicroelectronics.pdf",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o algoritmo de gravação contra queda de energia: peça que ela simule cortes em cada linha do seu código e diga o estado da flash resultante. Confira tamanhos de setor, granularidade de escrita e ciclos no datasheet do seu chip, que variam muito entre famílias. Valide com testes de corte de energia aleatório, não com argumento.",
      prompt:
        "Atue como revisor de firmware focado em integridade de dados. Abaixo está minha rotina que salva uma struct de configuração de [N] bytes na flash interna de um [MCU] com páginas de [tamanho]. (1) Para cada passo (apagar, escrever cabeçalho, escrever dados, escrever CRC, marcar válido), descreva o estado da flash se a energia cair exatamente ali e o que o boot seguinte faz; (2) aponte qualquer janela em que se perde tanto a cópia nova quanto a antiga; (3) proponha um esquema A/B com número de sequência e CRC que resolva isso; (4) estime quantos anos a página dura se eu salvar [frequência] com [ciclos do datasheet] ciclos; (5) diga se no meu chip a CPU para durante a escrita e o que isso implica para as interrupções.\n\n[cole o código]",
    },
    challenge:
      "No PC, implemente em C um armazenamento de configuração A/B sobre uma flash simulada em RAM (apagar põe 0xFF; programar só faz AND), com número de sequência e CRC-32. Escreva um teste que interrompe a gravação em um ponto aleatório (milhares de vezes, com semente registrada) e verifica que o boot sempre recupera a última configuração completa ou a anterior, nunca lixo. Depois porte para o ESP32 no Wokwi usando a NVS e compare as abordagens no README.",
    mastery: [
      "Explica por que flash precisa ser apagada antes de reescrita e o que isso implica para atualizar um único byte.",
      "Implementa um esquema de gravação resistente a queda de energia e o prova com testes de corte aleatório.",
      "Escolhe entre NVS, EEPROM emulada, LittleFS e FatFS para um requisito e justifica.",
      "Estima a vida útil da flash dada a frequência de gravação e a estratégia de wear leveling.",
    ],
    selfCheck: [
      {
        question: "Por que não dá para gravar 0xFF por cima de um byte 0x0F na flash sem apagar?",
        answer:
          "Porque programar só muda bits de 1 para 0. Para voltar bits a 1 é preciso apagar, e o apagamento atua no setor ou página inteiro. Por isso atualizações de dados pequenos usam estrutura de log (escrever a nova versão em espaço apagado e invalidar a antiga) em vez de reescrever no lugar.",
      },
      {
        question:
          "Uma configuração é salva a cada minuto sempre na mesma página, especificada para 10 mil ciclos. Quanto ela dura e como melhorar?",
        answer:
          "10 000 apagamentos a um por minuto dão cerca de 7 dias. Para melhorar: gravar só quando o valor muda, acumular mudanças em RAM, usar estrutura de log que escreve vários registros por página antes de apagar e distribuir o desgaste por várias páginas (wear leveling), ou mover dados que mudam muito para FRAM ou EEPROM.",
      },
      {
        question: "Por que LittleFS costuma ser preferido a FatFS na flash interna de um MCU?",
        answer:
          "LittleFS foi feito para flash crua: usa copy-on-write e pares de metadados, então uma queda de energia deixa o sistema na versão anterior consistente, e distribui o desgaste. FAT reescreve as mesmas áreas de tabela e diretório, desgasta esses setores e pode ficar inconsistente se a energia cair no meio. FatFS faz sentido quando é preciso compatibilidade com PC, como em cartão SD.",
      },
    ],
  }),
];
