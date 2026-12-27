import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "fase-0",
    order: 0,
    code: "FASE 0",
    title: "Preparação e base científica",
    short: "Base científica",
    description:
      "Aprender a aprender, revisar a matemática e a física que a eletrônica usa o tempo todo e montar uma bancada segura, com ou sem hardware.",
    outcomes: [
      "Você mantém um caderno de engenharia e uma rotina de revisão espaçada.",
      "Você resolve contas de circuito com potências de dez, logaritmos, decibéis e números complexos.",
      "Você explica tensão, corrente, potência e energia com unidades corretas.",
      "Você trabalha na bancada sem risco para você e para as placas.",
    ],
    milestoneProjectIds: [],
  },
  {
    id: "fase-1",
    order: 1,
    code: "FASE 1",
    title: "Fundamentos de computação e ferramentas",
    short: "Computação e ferramentas",
    description:
      "Como os dados vivem na memória, o terminal Linux, Git, Python para automação, sistemas operacionais, redes TCP/IP, APIs e a leitura de documentação técnica em inglês.",
    outcomes: [
      "Você usa Linux e Git no dia a dia sem copiar comandos que não entende.",
      "Você escreve scripts Python que conversam com uma porta serial e geram gráficos.",
      "Você explica processos, threads, memória virtual e o caminho de um pacote TCP/IP.",
      "Você encontra uma informação num datasheet sem depender de tutorial.",
    ],
    milestoneProjectIds: [],
  },
  {
    id: "fase-2",
    order: 2,
    code: "FASE 2",
    title: "Eletrônica e bancada",
    short: "Eletrônica e bancada",
    description:
      "Circuitos CC e CA, eletrônica essencial para quem escreve firmware, lógica digital, amplificadores operacionais, fontes e baterias, instrumentação e soldagem.",
    outcomes: [
      "Você dimensiona pull-ups, divisores, filtros RC e o transistor que aciona uma carga.",
      "Você escolhe entre LDO e conversor chaveado e estima a dissipação térmica.",
      "Você mede com multímetro, osciloscópio e analisador lógico e interpreta o que vê.",
      "Você solda e retrabalha componentes THT e SMD comuns.",
    ],
    milestoneProjectIds: ["p04-bancada-automatizada-python"],
  },
  {
    id: "fase-3",
    order: 3,
    code: "FASE 3",
    title: "Arquitetura de MCUs e programação de baixo nível",
    short: "Por dentro do chip",
    description:
      "O que existe dentro de um microcontrolador, C moderno para embarcados, toolchain e linker, Arm Cortex-M em detalhe, RISC-V e um panorama de C++ e Rust para firmware.",
    outcomes: [
      "Você lê um mapa de memória e explica onde ficam `.text`, `.data`, `.bss`, heap e stack.",
      "Você manipula registradores em C com segurança (`volatile`, máscaras, tipos de tamanho fixo).",
      "Você compila, liga e inspeciona um firmware com o arquivo `.map` e `objdump`.",
      "Você explica o ciclo de vida de uma interrupção num Cortex-M.",
    ],
    milestoneProjectIds: [],
  },
  {
    id: "fase-4",
    order: 4,
    code: "FASE 4",
    title: "Firmware bare-metal e periféricos",
    short: "Firmware bare-metal",
    description:
      "Microcontroladores na prática, UART/I2C/SPI, arquitetura de firmware, sensores e atuadores, barramentos industriais, USB, baixo consumo e armazenamento em flash.",
    outcomes: [
      "Você escreve firmware sem `delay` bloqueante, com timers, interrupções e DMA.",
      "Você escreve e depura um driver I2C ou SPI olhando o barramento no analisador lógico.",
      "Você organiza o código em camadas, com HAL e máquina de estados testável.",
      "Você mede e reduz o consumo de um dispositivo alimentado por bateria.",
    ],
    milestoneProjectIds: [
      "p01-blink-profissional-e-cli-serial",
      "p02-controlador-ambiental-fsm",
      "p03-driver-i2c-spi-do-zero",
    ],
  },
  {
    id: "fase-5",
    order: 5,
    code: "FASE 5",
    title: "Sinais, controle e projeto de placas",
    short: "Sinais e placas",
    description:
      "Amostragem e domínio da frequência, DSP prático, controle PID, motores, esquemáticos e PCB no KiCad, integridade de sinal e projeto pensando em compatibilidade eletromagnética.",
    outcomes: [
      "Você escolhe taxa de amostragem e filtro anti-aliasing para um fenômeno real.",
      "Você implementa e ajusta um PID discreto com saturação e anti-windup.",
      "Você projeta uma placa de 2 camadas que passa no ERC e no DRC e gera Gerber e BOM.",
      "Você reconhece decisões de layout que causam ruído e problemas de EMC.",
    ],
    milestoneProjectIds: ["p05-placa-de-sensores-kicad", "p06-controle-pid-de-motor"],
  },
  {
    id: "fase-6",
    order: 6,
    code: "FASE 6",
    title: "RTOS e conectividade IoT",
    short: "RTOS e IoT",
    description:
      "FreeRTOS e Zephyr, Wi-Fi, BLE, LoRaWAN, MQTT e CoAP, telemetria resiliente e TLS com certificados em dispositivos com pouca memória.",
    outcomes: [
      "Você divide um firmware em tasks com filas, notificações e mutexes sem deadlock.",
      "Você configura um projeto Zephyr com devicetree, Kconfig e west.",
      "Você publica telemetria por MQTT sobre TLS e sobrevive a quedas de rede.",
      "Você escolhe entre Wi-Fi, BLE e LoRaWAN por alcance, consumo e taxa de dados.",
    ],
    milestoneProjectIds: ["p07-gateway-iot-freertos-mqtt-tls", "p08-no-ble-baixo-consumo-zephyr"],
  },
  {
    id: "fase-7",
    order: 7,
    code: "FASE 7",
    title: "Embedded Linux",
    short: "Embedded Linux",
    description:
      "Boot, kernel e rootfs em placas Linux, programação de sistemas, Buildroot e Yocto, device tree e drivers, atualização em campo e Linux de tempo real.",
    outcomes: [
      "Você explica o caminho do boot até o primeiro processo numa placa Linux.",
      "Você gera uma imagem mínima com Buildroot e roda em QEMU ou numa SBC.",
      "Você acessa GPIO, I2C e SPI pelo espaço de usuário com as interfaces atuais.",
      "Você descreve um esquema de atualização A/B com rollback.",
    ],
    milestoneProjectIds: ["p09-imagem-linux-buildroot"],
  },
  {
    id: "fase-8",
    order: 8,
    code: "FASE 8",
    title: "Qualidade, segurança e normas",
    short: "Qualidade e normas",
    description:
      "Debug profissional, testes unitários e HIL, CI/CD, padrões de código e análise estática, bootloaders e OTA, segurança de firmware, modelagem de ameaças e panorama de normas.",
    outcomes: [
      "Você depura com SWD/JTAG e GDB e analisa um HardFault sem adivinhar.",
      "Você testa lógica de firmware no PC, com mocks, dentro de um pipeline de CI.",
      "Você projeta uma atualização OTA assinada que sobrevive a queda de energia.",
      "Você faz uma modelagem de ameaças simples de um dispositivo conectado.",
    ],
    milestoneProjectIds: ["p11-ota-seguro-e-ci"],
  },
  {
    id: "fase-9",
    order: 9,
    code: "FASE 9",
    title: "IA na engenharia e Edge AI",
    short: "Edge AI",
    description:
      "IA como copiloto com verificação, fundamentos de machine learning, dados e métricas, ética e LGPD, integração de LLMs com sistemas, TinyML e visão computacional na borda.",
    outcomes: [
      "Você usa IA para acelerar o trabalho e confere cada afirmação na fonte primária.",
      "Você treina, valida e mede um modelo simples sem vazar dados de teste.",
      "Você roda inferência num microcontrolador e mede latência, memória e energia.",
      "Você integra um LLM a um sistema com saída estruturada, validação e fallback.",
    ],
    milestoneProjectIds: ["p10-manutencao-preditiva-tinyml"],
  },
  {
    id: "fase-10",
    order: 10,
    code: "FASE 10",
    title: "Carreira e conquista da vaga",
    short: "Carreira",
    description:
      "Portfólio que prova trabalho, documentação e comunicação técnica, currículo e LinkedIn, simulação de entrevistas, caminhos de entrada no Brasil e participação em comunidades.",
    outcomes: [
      "Você tem 3 a 5 repositórios que alguém consegue reproduzir seguindo o README.",
      "Você conta, com o método STAR, um bug difícil que resolveu.",
      "Você adapta o currículo a uma vaga sem inventar experiência.",
      "Você contribui com respeito em projetos e comunidades abertas.",
    ],
    milestoneProjectIds: ["p12-produto-end-to-end"],
  },
];
