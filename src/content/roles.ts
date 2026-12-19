import type { Role } from "@/domain/content";

// 8 cargos de 02 §5.7. Sem remuneração: só o que o cargo faz e como se preparar.
export const ROLES: Role[] = [
  {
    id: "firmware-jr",
    name: "Dev de Firmware Júnior",
    tag: "C / RTOS / MCU",
    description:
      "Escreve e mantém o software que roda direto no microcontrolador: drivers de periféricos, protocolos (UART, I2C, SPI, CAN), tarefas de RTOS, tratamento de interrupções e correção de bugs com depurador e instrumentos. Trabalha perto do time de hardware, lendo esquemáticos e datasheets.",
    coreTopicIds: [
      "c-para-embarcados",
      "microcontroladores-na-pratica",
      "protocolos-de-comunicacao-embarcada",
      "arquitetura-de-firmware",
      "rtos-freertos-e-zephyr",
      "debug-profissional",
      "testes-de-firmware",
    ],
    portfolioProjectIds: [
      "p01-blink-profissional-e-cli-serial",
      "p02-controlador-ambiental-fsm",
      "p03-driver-i2c-spi-do-zero",
      "p07-gateway-iot-freertos-mqtt-tls",
    ],
    entryTips: [
      "Mostre um driver escrito a partir do datasheet, com capturas do analisador lógico e testes no host: é a prova mais direta do trabalho diário.",
      "Treine em voz alta manipulação de bits, `volatile`, ISR e ring buffer; são temas recorrentes em entrevistas técnicas de firmware.",
      "Saiba usar GDB com SWD ou JTAG e explique um bug difícil que você resolveu com método (hipótese, medição, correção).",
    ],
  },
  {
    id: "embarcados-iot",
    name: "Dev de Sistemas Embarcados / IoT",
    tag: "MCU + nuvem",
    description:
      "Liga o dispositivo à nuvem: firmware com Wi-Fi, BLE, celular ou LoRaWAN, protocolos como MQTT e HTTP, TLS e certificados, atualização remota e o lado do servidor que recebe e guarda a telemetria. Valoriza quem transita entre firmware, redes, Linux e APIs.",
    coreTopicIds: [
      "c-para-embarcados",
      "rtos-freertos-e-zephyr",
      "conectividade-iot-e-telemetria",
      "mqtt-coap-e-protocolos-iot",
      "tls-e-certificados-em-dispositivos",
      "bootloaders-e-ota",
      "apis-e-bancos-de-dados",
      "redes-de-computadores",
    ],
    portfolioProjectIds: [
      "p07-gateway-iot-freertos-mqtt-tls",
      "p08-no-ble-baixo-consumo-zephyr",
      "p11-ota-seguro-e-ci",
      "p12-produto-end-to-end",
    ],
    entryTips: [
      "Tenha um projeto que mostre o caminho completo, do sensor ao banco de dados, com broker próprio e TLS configurado por você.",
      "Documente o comportamento em falhas (queda de rede, broker fora, reconexão com backoff): é o que diferencia um protótipo de um produto.",
      "Saiba explicar QoS do MQTT, LWT e por que verificar o certificado do servidor no dispositivo.",
    ],
  },
  {
    id: "embedded-linux-jr",
    name: "Engenheiro(a) de Embedded Linux Júnior",
    tag: "Linux / C / Yocto",
    description:
      "Trabalha com processadores que rodam Linux (SoCs ARM em SBCs e módulos): compilação cruzada, bootloader, kernel, device tree, rootfs com Buildroot ou Yocto, serviços systemd, acesso a hardware pelas interfaces do kernel e atualização de sistema em campo.",
    coreTopicIds: [
      "linux-e-terminal",
      "embedded-linux",
      "programacao-de-sistemas-linux",
      "buildroot-e-yocto",
      "device-tree-e-drivers-de-kernel",
      "atualizacao-e-operacao-de-linux-embarcado",
      "toolchain-build-e-linker",
    ],
    portfolioProjectIds: [
      "p09-imagem-linux-buildroot",
      "p07-gateway-iot-freertos-mqtt-tls",
      "p11-ota-seguro-e-ci",
    ],
    entryTips: [
      "Publique um `BR2_EXTERNAL` ou uma camada Yocto que gera uma imagem reproduzível, com log de boot comentado.",
      "Domine o terminal, `journalctl`, `dmesg`, permissões de `/dev` e regras udev; isso aparece em qualquer teste prático da área.",
      "Uma correção pequena aceita no kernel, no Buildroot ou no Yocto (mesmo de documentação) mostra que você conhece o fluxo de contribuição.",
    ],
  },
  {
    id: "edge-ai",
    name: "Engenheiro(a) de Edge AI / Visão",
    tag: "TinyML / Python / C++",
    description:
      "Leva modelos de aprendizado de máquina para dispositivos com pouca memória e energia: coleta e preparo de dados, treino e avaliação, quantização, conversão para runtimes embarcados (LiteRT, ONNX Runtime) e integração em MCUs, SBCs ou aceleradores, medindo latência, memória e acurácia.",
    coreTopicIds: [
      "python-para-engenharia",
      "dsp-pratico",
      "fundamentos-de-machine-learning",
      "dados-e-avaliacao-de-modelos",
      "edge-ai-e-tinyml",
      "visao-computacional-na-borda",
      "cpp-embarcado-e-rust",
    ],
    portfolioProjectIds: [
      "p10-manutencao-preditiva-tinyml",
      "p12-produto-end-to-end",
      "p09-imagem-linux-buildroot",
    ],
    entryTips: [
      "Mostre avaliação honesta: divisão de dados sem vazamento, matriz de confusão e acurácia antes e depois da quantização.",
      "Meça no dispositivo (latência, flash, RAM, tensor arena) e explique o método; números de notebook não bastam.",
      "Saiba justificar a taxa de amostragem e o pré-processamento a partir do sinal: muitos problemas de TinyML são de dados, não de modelo.",
    ],
  },
  {
    id: "qa-hil",
    name: "QA / Automação de Testes de Hardware (HIL)",
    tag: "Python / instrumentação",
    description:
      "Cria e mantém bancadas automáticas que testam placas e firmware: scripts em Python que controlam instrumentos e o dispositivo, testes de regressão em hardware real ligados ao CI, análise de dados de teste e relatórios de falha reproduzíveis. É uma boa porta de entrada para quem gosta de investigar defeitos.",
    coreTopicIds: [
      "python-para-engenharia",
      "instrumentacao-e-diagnostico",
      "testes-de-firmware",
      "hil-e-automacao-de-testes",
      "ci-cd-para-firmware",
      "protocolos-de-comunicacao-embarcada",
      "comunicacao-tecnica-e-documentacao",
    ],
    portfolioProjectIds: [
      "p04-bancada-automatizada-python",
      "p03-driver-i2c-spi-do-zero",
      "p11-ota-seguro-e-ci",
    ],
    entryTips: [
      "Tenha uma bancada em Python que roda com simulador e com hardware real, gera relatório e roda no CI.",
      "Mostre relatórios de bug que outra pessoa reproduz sem perguntar nada: é a habilidade central do cargo.",
      "Conheça o básico de instrumentos (multímetro, osciloscópio, fonte programável) e de controle por SCPI.",
    ],
  },
  {
    id: "hardware-jr",
    name: "Projetista de Hardware Júnior",
    tag: "KiCad / analógica / bancada",
    description:
      "Projeta circuitos e placas: escolhe componentes, desenha esquemáticos e layouts, calcula alimentação e proteções, prepara arquivos de fabricação e faz o bring-up da placa na bancada, em parceria com quem escreve o firmware.",
    coreTopicIds: [
      "analise-de-circuitos",
      "eletronica-essencial-para-firmware",
      "fontes-de-alimentacao-e-potencia",
      "amplificadores-operacionais-e-condicionamento",
      "esquematicos-e-pcb-kicad",
      "pcb-avancado-e-integridade-de-sinal",
      "instrumentacao-e-diagnostico",
    ],
    portfolioProjectIds: [
      "p05-placa-de-sensores-kicad",
      "p12-produto-end-to-end",
      "p06-controle-pid-de-motor",
    ],
    entryTips: [
      "Publique um projeto KiCad completo com memorial de cálculo (dissipação, proteções, desacoplamento) e plano de bring-up.",
      "Se possível, fabrique e monte uma placa e documente o que deu errado e como corrigiu na revisão seguinte.",
      "Saiba ler datasheet de regulador e MOSFET e explicar cada componente do seu esquemático.",
    ],
  },
  {
    id: "validacao-hw",
    name: "Técnico(a)/Eng. de Validação e Testes de Hardware",
    tag: "bancada / normas / relatórios",
    description:
      "Planeja e executa a verificação de placas e produtos: ensaios elétricos e funcionais, testes de estresse e de temperatura, preparação para ensaios de conformidade (EMC, segurança elétrica, homologação), registro rigoroso de resultados e relatórios técnicos.",
    coreTopicIds: [
      "seguranca-de-bancada",
      "instrumentacao-e-diagnostico",
      "soldagem-e-montagem",
      "estatistica-e-probabilidade-aplicadas",
      "emc-e-projeto-para-conformidade",
      "normas-e-regulamentacao",
      "comunicacao-tecnica-e-documentacao",
    ],
    portfolioProjectIds: [
      "p05-placa-de-sensores-kicad",
      "p04-bancada-automatizada-python",
      "p08-no-ble-baixo-consumo-zephyr",
    ],
    entryTips: [
      "Mostre relatórios de teste completos: objetivo, setup, procedimento, dados brutos, análise e incerteza.",
      "Conheça segurança de bancada e o panorama de normas (EMC, segurança elétrica, homologação Anatel) sem prometer conformidade.",
      "Automatize pelo menos uma medição repetitiva com Python e compare com a medição manual.",
    ],
  },
  {
    id: "estagio-embarcados",
    name: "Estágio em Embarcados/Eletrônica",
    tag: "fundamentos + portfólio",
    description:
      "Porta de entrada para estudantes: apoio em testes de bancada, firmware de baixa complexidade, documentação, montagem de protótipos e automação de tarefas, sob supervisão. O que se espera é base sólida, vontade de aprender e evidência de prática.",
    coreTopicIds: [
      "como-estudar-engenharia",
      "seguranca-de-bancada",
      "linux-e-terminal",
      "git-e-github",
      "eletronica-essencial-para-firmware",
      "c-para-embarcados",
      "microcontroladores-na-pratica",
      "carreira-no-brasil",
    ],
    portfolioProjectIds: [
      "p01-blink-profissional-e-cli-serial",
      "p02-controlador-ambiental-fsm",
      "p04-bancada-automatizada-python",
    ],
    entryTips: [
      "Dois projetos pequenos, completos e bem documentados (com simulação e README reproduzível) valem mais que muitos inacabados.",
      "Conheça as regras do estágio (Lei 11.788/2008) e procure também o setor de estágios da sua instituição, iniciação científica e equipes de competição.",
      "Na entrevista, mostre como você aprende: um caderno de engenharia ou issues registrando problemas e soluções ajudam muito.",
    ],
  },
];
