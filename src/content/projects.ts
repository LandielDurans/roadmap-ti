import type { Project } from "@/domain/content";
import { defineProject } from "./defineProject";

// 12 projetos de PROJECT_BLUEPRINT (02 §5.5), na mesma ordem. Metadados vêm do blueprint.
export const PROJECTS: Project[] = [
  defineProject("p01-blink-profissional-e-cli-serial", {
    summary:
      "O primeiro projeto feito do jeito profissional: LED piscando por interrupção de timer de hardware, sem `delay`, e uma interface de linha de comando pela UART para consultar e alterar o comportamento em tempo de execução.",
    extraTopicIds: ["toolchain-build-e-linker", "git-e-github"],
    components: [
      "Placa de desenvolvimento com MCU de 32 bits (ESP32, Raspberry Pi Pico ou uma STM32 Nucleo)",
      "LED com resistor em série (ou o LED da placa)",
      "Botão tátil (opcional, para trocar o modo)",
      "Cabo USB com dados (UART pela ponte USB-serial ou USB CDC da placa)",
    ],
    withoutHardware:
      "Rode tudo no Wokwi, que simula ESP32, Raspberry Pi Pico e algumas placas STM32 (confira a lista atual em docs.wokwi.com) com LED, botão e monitor serial. O plano gratuito do Wokwi basta para este projeto. Os módulos de parsing da CLI e de agendamento também podem ser compilados e testados no PC.",
    architecture: [
      "Timer de hardware configurado para gerar interrupção periódica (por exemplo 1 ms); a ISR só incrementa um contador de ticks ou seta uma flag `volatile`, e o laço principal decide quando alternar o LED.",
      "Recepção UART por interrupção alimentando um ring buffer; o laço principal monta linhas e entrega a um parser de comandos baseado em tabela (`help`, `status`, `led on`, `led off`, `period <ms>`).",
      "Código separado em módulos `.h`/`.c` (bsp, led, cli, app), sem variáveis globais expostas, compilado com `-Wall -Wextra -Werror` e um `Makefile` ou `CMakeLists.txt` reprodutível.",
    ],
    deliverables: [
      {
        id: "repositorio-modular",
        text: "Repositório com código modular, instruções de build e gravação testadas num clone limpo e licença.",
      },
      {
        id: "simulacao-ou-video",
        text: "Link da simulação no Wokwi ou vídeo de até 60 s mostrando a CLI mudando o período do LED.",
      },
      {
        id: "medicao-do-periodo",
        text: "Medição do período real do LED (analisador lógico, osciloscópio ou analisador lógico do Wokwi) comparada ao configurado, com a explicação da diferença.",
      },
      {
        id: "testes-do-parser",
        text: "Testes unitários do parser de comandos rodando no PC (por exemplo com Unity) e no CI.",
      },
    ],
    proves:
      "Que você entende interrupções, temporização não bloqueante, UART com buffer e organização de código em módulos, deixando para trás o estilo de exemplo com `delay`.",
    stretchGoals: [
      "Trocar o pisca por PWM com brilho ajustável pela CLI (`pwm <duty>`).",
      "Guardar a configuração em memória não volátil e restaurá-la no boot.",
      "Adicionar watchdog e um comando `reset` que registra a causa do último reset.",
    ],
  }),

  defineProject("p02-controlador-ambiental-fsm", {
    summary:
      "Controlador de temperatura e umidade bare-metal com máquina de estados (normal, alerta, configuração, falha de sensor), histerese, botão com debounce e CLI serial para ajustar limiares.",
    extraTopicIds: ["c-para-embarcados", "microcontroladores-na-pratica"],
    components: [
      "Placa com ESP32, Raspberry Pi Pico ou STM32",
      "Sensor de temperatura e umidade (DHT22) ou termistor NTC com divisor resistivo no ADC",
      "Botão tátil e LED RGB (indicação de estado por PWM)",
      "Ventilador de 5 V ou 12 V acionado por MOSFET (com diodo flyback) ou módulo de relé para carga de baixa tensão",
      "Display OLED SSD1306 via I2C (opcional)",
    ],
    withoutHardware:
      "O Wokwi tem DHT22, termistor NTC, botão, LED RGB, relé e display SSD1306; dá para simular o circuito inteiro e alterar a temperatura do sensor durante a execução para provocar as transições. A FSM, a histerese e o debounce também podem ser testados no PC com entradas sintéticas.",
    architecture: [
      "Máquina de estados explícita (tabela de transições ou `switch` por estado) com eventos gerados por timer, botão e leituras; nenhuma espera bloqueante.",
      "Histerese nos limiares para o atuador não ficar ligando e desligando perto do ponto de ajuste, e detecção de falha de sensor (timeout, leitura fora da faixa, CRC ou checksum inválido) que leva a um estado seguro.",
      "Camadas separadas: drivers (sensor, botão, saída PWM), lógica da aplicação (FSM pura, testável no host) e CLI pela UART para consultar leituras e ajustar limiares.",
    ],
    deliverables: [
      {
        id: "diagrama-da-fsm",
        text: "Diagrama da máquina de estados (estados, eventos, ações) versionado no repositório e coerente com o código.",
      },
      {
        id: "testes-da-fsm-no-host",
        text: "Testes unitários da FSM e da histerese no PC cobrindo todas as transições, inclusive falha de sensor.",
      },
      {
        id: "simulacao-publica",
        text: "Projeto do Wokwi público ou vídeo curto mostrando as transições de estado provocadas por mudança de temperatura e pelo botão.",
      },
      {
        id: "readme-com-decisoes",
        text: "README com esquema de ligação, valores de histerese escolhidos e por quê, e limitações conhecidas.",
      },
    ],
    proves:
      "Domínio de C embarcado, interrupções, temporização não bloqueante, máquinas de estado e projeto à prova de falha de sensor, com lógica testável fora do hardware.",
    stretchGoals: [
      "Registrar as leituras com timestamp num buffer circular e exportá-las pela CLI em CSV.",
      "Controlar a velocidade do ventilador por PWM proporcional ao erro de temperatura.",
      "Portar a mesma lógica para outra família de MCU trocando só a camada de drivers.",
    ],
    safety:
      "Não acione cargas ligadas à rede elétrica neste projeto: use ventilador ou carga de 5 V a 12 V. Mesmo que o módulo de relé diga suportar tensão de rede, montagem em protoboard não tem isolação adequada. Use diodo flyback em cargas indutivas e fonte com limite de corrente.",
  }),

  defineProject("p03-driver-i2c-spi-do-zero", {
    summary:
      "Driver próprio para um sensor I2C e um dispositivo SPI escrito a partir do datasheet, com camada de abstração do barramento que permite testes no PC e capturas comentadas no analisador lógico.",
    extraTopicIds: [
      "microcontroladores-na-pratica",
      "instrumentacao-e-diagnostico",
      "ingles-tecnico-e-datasheets",
      "ci-cd-para-firmware",
    ],
    components: [
      "Placa com ESP32, STM32 ou RP2040",
      "Sensor I2C com datasheet público (por exemplo acelerômetro e giroscópio MPU-6050 ou sensor ambiental)",
      "Dispositivo SPI (memória flash SPI NOR, cartão microSD ou display)",
      "Resistores de pull-up para o I2C (se o módulo não tiver) e fios curtos",
      "Analisador lógico baseado em FX2 com firmware livre `fx2lafw` + sigrok/PulseView (opcional)",
    ],
    withoutHardware:
      "O Wokwi tem MPU-6050, cartão microSD e um analisador lógico virtual que exporta arquivo VCD para abrir no PulseView. Para um dispositivo que o simulador não tenha, a Custom Chips API do Wokwi permite escrever o comportamento do alvo. Os testes unitários do driver rodam no PC com um barramento falso (mock). Se publicar leituras por MQTT, use um broker Mosquitto local em Docker; brokers públicos como `test.mosquitto.org` expõem os dados a qualquer pessoa e só servem para testes com dados fictícios.",
    architecture: [
      "Interface de barramento mínima (`bus_write`, `bus_read`, `bus_write_read`) com implementação real por MCU e implementação falsa para testes; o driver do sensor depende só dessa interface.",
      "Driver escrito a partir do datasheet: mapa de registradores em `enum` ou `#define`, sequência de inicialização, leitura em rajada, conversão para unidades físicas e tratamento de NACK e timeout com códigos de erro.",
      "Validação no nível elétrico e lógico: capturas comentadas mostrando endereço do alvo, ACK/NACK, bits de leitura e escrita, modo SPI (CPOL/CPHA) e tempos medidos.",
    ],
    deliverables: [
      {
        id: "driver-documentado",
        text: "Driver em C com API documentada no cabeçalho, sem dependência de biblioteca pronta do sensor.",
      },
      {
        id: "capturas-comentadas",
        text: "Capturas do PulseView (ou do VCD do Wokwi) com decodificador I2C e SPI e comentários sobre cada transação.",
      },
      {
        id: "testes-com-mock",
        text: "Testes unitários com barramento falso cobrindo inicialização, conversão de unidades e falhas (NACK, timeout).",
      },
      {
        id: "ci-verde",
        text: "Workflow de CI que compila o firmware e roda os testes a cada push.",
      },
    ],
    proves:
      "Que você lê datasheet em inglês, implementa protocolo sem biblioteca pronta, diagnostica comunicação no nível elétrico e lógico e escreve código testável.",
    stretchGoals: [
      "Usar DMA na transferência SPI e medir a diferença de ocupação da CPU.",
      "Implementar rotina de recuperação de barramento I2C travado (pulsos de clock até liberar SDA).",
      "Portar o driver para Zephyr usando a API de I2C/SPI e o devicetree.",
    ],
  }),

  defineProject("p04-bancada-automatizada-python", {
    summary:
      "Uma bancada de testes em Python que conversa com o dispositivo pela serial, executa um roteiro de comandos, coleta dados com timestamp, gera gráficos e produz um relatório de aprovado ou reprovado.",
    extraTopicIds: [
      "git-e-github",
      "protocolos-de-comunicacao-embarcada",
      "estatistica-e-probabilidade-aplicadas",
    ],
    components: [
      "Placa de desenvolvimento rodando firmware com CLI serial (pode ser o P01 ou o P02)",
      "Cabo USB e PC com Python, `pyserial`, `pandas` e `matplotlib`",
      "Sensor ou entrada analógica para gerar dados (potenciômetro, termistor)",
      "Instrumento com interface SCPI (multímetro ou fonte programável), opcional",
    ],
    withoutHardware:
      "Crie um par de portas seriais virtuais no Linux com `socat` e escreva um simulador de dispositivo em Python que responde aos comandos; a bancada não percebe a diferença. Também é possível conectar o `pyserial` à serial de uma simulação do Wokwi para VS Code via RFC 2217 (confira a configuração em docs.wokwi.com).",
    architecture: [
      "Camada de transporte (abrir porta, timeouts, leitura por linha, reconexão) separada da camada de protocolo (comandos, respostas, validação) e dos roteiros de teste.",
      "Coleta com timestamp em CSV, análise com `pandas` (média, desvio padrão, mínimo e máximo, detecção de valores fora da faixa) e gráficos com `matplotlib` salvos como imagem.",
      "Roteiros de teste como testes `pytest` parametrizados, com limites de aprovação definidos em arquivo de configuração e relatório gerado ao final (HTML ou Markdown).",
    ],
    deliverables: [
      {
        id: "pacote-python",
        text: "Pacote Python com `pyproject.toml`, ambiente virtual documentado e comando único para rodar a bancada.",
      },
      {
        id: "simulador-de-dispositivo",
        text: "Simulador do dispositivo para rodar a bancada sem hardware, usado também no CI.",
      },
      {
        id: "relatorio-gerado",
        text: "Exemplo de relatório gerado com gráficos, estatísticas e veredito por teste.",
      },
      {
        id: "testes-da-bancada",
        text: "Testes da própria bancada (parser de respostas, tratamento de timeout e de resposta inválida).",
      },
    ],
    proves:
      "Que você automatiza testes de hardware com Python, trata comunicação serial de forma robusta e transforma medições em relatório útil, base de vagas de QA e testes HIL.",
    stretchGoals: [
      "Controlar um instrumento por SCPI (via PyVISA) para variar a tensão de alimentação durante o teste.",
      "Rodar a bancada num runner do CI ligado a uma placa real (HIL simples).",
      "Adicionar teste de longa duração que registra resets e erros de comunicação ao longo de horas.",
    ],
  }),

  defineProject("p05-placa-de-sensores-kicad", {
    summary:
      "Projeto completo de uma placa de sensores no KiCad: entrada de alimentação protegida, regulador de 3,3 V, sensores I2C, conectores de expansão e de gravação, verificação ERC/DRC e arquivos de fabricação.",
    extraTopicIds: [
      "eletronica-essencial-para-firmware",
      "sensores-e-atuadores",
      "soldagem-e-montagem",
    ],
    components: [
      "Entrada de 5 V por USB-C (só alimentação, com resistores de 5,1 kΩ nos pinos CC) ou conector de bancada",
      "Proteção: fusível ou PTC, proteção contra polaridade reversa (MOSFET P ou diodo Schottky) e TVS na entrada",
      "Regulador LDO de 3,3 V com capacitores de entrada e saída conforme o datasheet",
      "Dois sensores I2C com pull-ups e capacitores de desacoplamento de 100 nF junto a cada CI",
      "Conector de expansão I2C, conector de gravação/depuração (SWD ou UART) e pontos de teste",
    ],
    withoutHardware:
      "O projeto inteiro é feito em software: KiCad para esquemático, layout, ERC, DRC, Gerber e visualização 3D, e o simulador ngspice integrado ao KiCad para conferir o comportamento do regulador e da proteção. Fabricar e montar a placa é opcional.",
    architecture: [
      "Esquemático hierárquico ou em blocos claros (alimentação, proteção, sensores, conectores), com notas de projeto e cálculo de dissipação do LDO (queda de tensão vezes corrente).",
      "Layout em 2 camadas com plano de GND contínuo, desacoplamento próximo aos pinos de alimentação, laços de corrente curtos na entrada e trilhas dimensionadas para a corrente.",
      "Saídas de fabricação: Gerber, furação, BOM com códigos de fabricante, arquivo de posição para montagem e PDF do esquemático para revisão.",
    ],
    deliverables: [
      {
        id: "projeto-kicad",
        text: "Projeto KiCad versionado (esquemático, PCB, bibliotecas próprias) sem erros de ERC e DRC ou com exceções justificadas.",
      },
      {
        id: "arquivos-de-fabricacao",
        text: "Pacote de fabricação (Gerber, furação, BOM, posição) e render 3D da placa.",
      },
      {
        id: "memorial-de-projeto",
        text: "Memorial de projeto: requisitos, escolha de cada bloco, cálculo de dissipação do regulador e checklist de revisão de layout.",
      },
      {
        id: "plano-de-bring-up",
        text: "Plano de bring-up: ordem de testes na primeira energização, valores esperados em cada ponto de teste e critérios de aprovação.",
      },
    ],
    proves:
      "Que você transforma requisitos em esquemático e PCB fabricáveis, conhece proteção de entrada, regulação e desacoplamento e documenta um projeto de hardware para revisão.",
    stretchGoals: [
      "Incluir carregador de bateria Li-ion com proteção e medição de tensão da bateria pelo ADC.",
      "Fabricar, montar e executar o plano de bring-up, registrando as correções para a revisão B.",
      "Trocar o LDO por um conversor buck e comparar eficiência e ruído medidos.",
    ],
    safety:
      "Na primeira energização da placa montada, use fonte de bancada com limite de corrente baixo e aumente aos poucos, observando aquecimento. Solda gera fumaça de fluxo: trabalhe com ventilação ou exaustão. Se adicionar bateria de lítio, use célula com proteção, CI carregador adequado e nunca deixe carregando sem supervisão.",
  }),

  defineProject("p06-controle-pid-de-motor", {
    summary:
      "Controle de velocidade de um motor DC com encoder usando PID discreto a taxa fixa, com anti-windup, telemetria para o PC e sintonia documentada por resposta ao degrau.",
    extraTopicIds: ["sinais-e-sistemas", "microcontroladores-na-pratica", "python-para-engenharia"],
    components: [
      "Motor DC com redução e encoder em quadratura",
      "Driver de ponte H com MOSFETs (por exemplo da família DRV88xx ou TB6612FNG), dimensionado para a corrente de partida do motor",
      "Placa com timer em modo encoder (STM32), contador de pulsos (PCNT do ESP32) ou PIO (RP2040)",
      "Fonte separada para o motor, capacitor de reserva junto ao driver e GND comum com o MCU",
    ],
    withoutHardware:
      "Modele o motor como sistema de primeira ordem (ou segunda, incluindo a parte elétrica) em Python com SciPy e rode o mesmo código C do PID no PC, alimentando-o com a saída do modelo a cada passo. Assim dá para sintonizar e testar anti-windup e saturação sem motor. O Wokwi não simula motor DC com encoder, mas serve para testar a leitura de encoder rotativo e o PWM.",
    architecture: [
      "Laço de controle disparado por interrupção de timer a período fixo (por exemplo 1 ms a 10 ms): lê o encoder, calcula velocidade, executa o PID e atualiza o PWM; nada de cálculo pesado ou `printf` dentro da ISR.",
      "PID discreto com saturação da saída, anti-windup (clamping ou back-calculation), derivada sobre a medição e filtro passa-baixas na velocidade estimada.",
      "Telemetria em lote pela UART (referência, velocidade, saída) para um script Python que plota a resposta e calcula sobressinal, tempo de subida e tempo de acomodação.",
    ],
    deliverables: [
      {
        id: "codigo-do-pid-testado",
        text: "Módulo PID em C, independente de hardware, com testes unitários no host (degrau, saturação, anti-windup).",
      },
      {
        id: "modelo-e-sintonia",
        text: "Notebook ou script com o modelo do motor, o método de sintonia usado e os ganhos escolhidos.",
      },
      {
        id: "graficos-de-resposta",
        text: "Gráficos de resposta ao degrau e a perturbação de carga, medidos (ou simulados) e comentados.",
      },
    ],
    proves:
      "Que você implementa controle em malha fechada em firmware com temporização determinística, entende saturação e windup e valida o comportamento com dados.",
    stretchGoals: [
      "Adicionar controle de posição em cascata sobre o laço de velocidade.",
      "Identificar os parâmetros do motor a partir de um ensaio de degrau em malha aberta.",
      "Medir a corrente do motor e implementar limitação de corrente.",
    ],
    safety:
      "Motores puxam corrente alta na partida e com o eixo travado: dimensione o driver e a fonte para isso, use fusível ou fonte com limite de corrente e nunca alimente o motor pelo pino do MCU ou pela USB do computador. Use capacitor de reserva e GND comum, prenda o motor e mantenha dedos, cabelo e fios longe de partes girando.",
  }),

  defineProject("p07-gateway-iot-freertos-mqtt-tls", {
    summary:
      "Gateway de telemetria com FreeRTOS que lê sensores, publica por MQTT sobre TLS num broker próprio e não perde dados quando a rede cai, com backend que grava e mostra as medições.",
    extraTopicIds: [
      "conectividade-iot-e-telemetria",
      "mqtt-coap-e-protocolos-iot",
      "apis-e-bancos-de-dados",
    ],
    components: [
      "ESP32 (ou outra placa com Wi-Fi) com FreeRTOS",
      "Sensores de temperatura, umidade ou corrente",
      "Broker Eclipse Mosquitto em Docker na sua máquina, com TLS na porta 8883 e certificados de uma CA própria",
      "Backend em Python (por exemplo FastAPI) com SQLite ou PostgreSQL e um painel simples",
    ],
    withoutHardware:
      "Três caminhos, com limitações claras. (1) Firmware no Wokwi: o plano gratuito usa um gateway IoT público compartilhado que alcança serviços na internet, mas não a sua máquina; acessar o Mosquitto local exige o Private IoT Gateway, recurso dos planos pagos do Wokwi (confira em docs.wokwi.com). (2) Wokwi gratuito com broker público como `test.mosquitto.org`: serve só para testar o fluxo com dados fictícios, porque qualquer pessoa pode ler os tópicos. (3) Totalmente local: compile as tasks da aplicação com a porta POSIX do FreeRTOS no Linux, ou use o QEMU da Espressif (confira na documentação do ESP-IDF quais chips são suportados), conectando ao Mosquitto em Docker.",
    architecture: [
      "Tasks com responsabilidades isoladas (aquisição, processamento, rede/MQTT, supervisão com watchdog) comunicando por filas; prioridades e tamanhos de stack justificados e medidos com a marca d'água da stack.",
      "Resiliência offline: buffer circular (em RAM e opcionalmente em flash) que guarda as leituras quando o Wi-Fi ou o broker caem, reconexão com backoff exponencial e jitter, reenvio ordenado e QoS 1 com tratamento de duplicatas no backend.",
      "Segurança: TLS com verificação do certificado do servidor pela CA própria, credenciais por dispositivo fora do código-fonte, Last Will and Testament para indicar dispositivo offline e backend recebendo, validando e gravando a telemetria.",
    ],
    deliverables: [
      {
        id: "monorepo-com-compose",
        text: "Monorepo com `firmware/`, `backend/` e `docker-compose.yml` que sobe Mosquitto com TLS e o backend com um comando.",
      },
      {
        id: "teste-de-queda-de-rede",
        text: "Teste documentado de queda de rede e do broker mostrando reconexão e ausência de perda de leituras dentro da capacidade do buffer.",
      },
      {
        id: "diagrama-de-tasks",
        text: "Diagrama de tasks, filas e prioridades, com uso de stack medido de cada task.",
      },
      {
        id: "guia-de-certificados",
        text: "Guia para gerar a CA e os certificados do broker com `openssl`, sem nenhuma chave privada no repositório.",
      },
    ],
    proves:
      "Domínio de RTOS, concorrência, MQTT, TLS e projeto resiliente a falhas de rede, com visão do sensor ao banco de dados.",
    stretchGoals: [
      "Autenticação mútua (mTLS) com certificado de cliente por dispositivo.",
      "Configuração remota por tópico MQTT com validação e confirmação.",
      "Painel no Grafana lendo o banco do backend, com alerta de dispositivo offline pelo LWT.",
    ],
  }),

  defineProject("p08-no-ble-baixo-consumo-zephyr", {
    summary:
      "Nó sensor BLE em Zephyr que passa quase todo o tempo dormindo, anuncia ou serve medições por GATT e tem o consumo medido e comparado com um orçamento de energia calculado.",
    extraTopicIds: ["instrumentacao-e-diagnostico", "sensores-e-atuadores"],
    components: [
      "Placa com SoC BLE suportado pelo Zephyr (por exemplo um kit de desenvolvimento nRF52)",
      "Sensor I2C de baixo consumo (temperatura e umidade ou acelerômetro com modo de baixo consumo)",
      "Instrumento para medir corrente dinâmica (perfilador de energia, ou resistor shunt com osciloscópio)",
      "Bateria tipo moeda de lítio ou bateria Li-ion com proteção, conforme o orçamento de energia",
    ],
    withoutHardware:
      "O Zephyr tem placas simuladas para BLE com BabbleSim (`nrf52_bsim`), usadas nos próprios testes do projeto, e o Renode simula plataformas nRF52840; confira em docs.zephyrproject.org e renode.io o que cada um suporta. Sem medidor, faça o orçamento de energia com as correntes do datasheet e os tempos de cada estado, e valide a lógica de sono no `native_sim`.",
    architecture: [
      "Aplicação Zephyr configurada por devicetree e Kconfig: sensor descrito no devicetree, gerenciamento de energia do sistema e dos dispositivos habilitado e periféricos desligados entre medições.",
      "Perfil BLE definido: anúncio com dados de fabricante ou serviço GATT com característica de leitura e notificação; intervalos de anúncio e de conexão escolhidos a partir do orçamento de energia.",
      "Medição de energia por estado (sono, medição, transmissão): corrente média calculada a partir do perfil medido e estimativa de autonomia comparada ao cálculo teórico.",
    ],
    deliverables: [
      {
        id: "orcamento-de-energia",
        text: "Planilha de orçamento de energia (corrente e duração de cada estado, corrente média, autonomia estimada) com as fontes de cada número.",
      },
      {
        id: "perfil-de-consumo-medido",
        text: "Captura do perfil de corrente medido (ou justificativa de estimativa sem hardware) e comparação com o orçamento.",
      },
      {
        id: "aplicacao-zephyr",
        text: "Aplicação Zephyr com `west.yml` ou manifesto, overlay de devicetree, `prj.conf` comentado e instruções de build para placa real e simulada.",
      },
    ],
    proves:
      "Que você domina Zephyr (devicetree, Kconfig, west), BLE em nível de GAP e GATT e projeto orientado a energia com medição, e não só com suposição.",
    stretchGoals: [
      "Atualização de firmware por BLE usando MCUboot e o gerenciador de dispositivos do Zephyr.",
      "Pareamento com segurança (LE Secure Connections) e característica protegida.",
      "Comparar o consumo com dois intervalos de anúncio e duas potências de transmissão, documentando o alcance obtido.",
    ],
    safety:
      "Baterias de lítio exigem cuidado: não recarregue células primárias (como as do tipo moeda), não fure, não amasse e não curte os terminais. Células Li-ion recarregáveis devem ter proteção e carregador próprio; carregue sob supervisão e longe de material inflamável. Baterias tipo moeda são perigosas se engolidas: guarde longe de crianças.",
  }),

  defineProject("p09-imagem-linux-buildroot", {
    summary:
      "Imagem Linux mínima gerada com Buildroot, com um serviço próprio em C gerenciado pelo systemd que lê GPIO e I2C pelas interfaces do kernel, rodando no QEMU ou numa placa de computador única.",
    extraTopicIds: ["embedded-linux", "device-tree-e-drivers-de-kernel"],
    components: [
      "PC Linux com espaço em disco e tempo para a primeira compilação do Buildroot",
      "QEMU (máquina `virt` de ARM64) ou uma SBC suportada pelo Buildroot (por exemplo Raspberry Pi)",
      "Sensor I2C e um LED ou botão em GPIO (apenas na SBC)",
      "Cabo serial USB-UART de 3,3 V para o console (na SBC)",
    ],
    withoutHardware:
      "Use uma configuração de QEMU do próprio Buildroot (por exemplo `qemu_aarch64_virt_defconfig`). Para exercitar o código sem hardware, o kernel tem o módulo `gpio-sim`, que cria linhas de GPIO simuladas, e o `i2c-stub`, que simula um dispositivo I2C com registradores; ambos estão documentados em docs.kernel.org.",
    architecture: [
      "Configuração do Buildroot versionada como `defconfig` próprio num diretório externo (`BR2_EXTERNAL`), com pacote próprio para o serviço e overlay de rootfs para arquivos de configuração.",
      "Serviço em C que usa a libgpiod (dispositivo de caractere `/dev/gpiochipN`, sem a interface sysfs obsoleta) e `/dev/i2c-N` com `ioctl`, registrando no journal e tratando sinais para encerrar limpo.",
      "Unidade systemd com reinício automático em falha, dependências corretas e usuário sem privilégio de root com acesso aos dispositivos por grupo ou regra udev.",
    ],
    deliverables: [
      {
        id: "br2-external",
        text: "Repositório `BR2_EXTERNAL` com `defconfig`, pacote do serviço e overlay, reproduzível a partir das instruções.",
      },
      {
        id: "servico-systemd",
        text: "Serviço em C com unidade systemd, logs no journal e demonstração de reinício automático após falha.",
      },
      {
        id: "log-de-boot-e-medicoes",
        text: "Log de boot comentado (bootloader, kernel, init) e medição do tempo de boot e do tamanho da imagem.",
      },
    ],
    proves:
      "Que você entende como uma imagem Linux embarcada é construída (toolchain, kernel, rootfs, init), escreve serviço de sistema robusto e acessa hardware pelas interfaces modernas do kernel.",
    stretchGoals: [
      "Escrever um overlay de device tree para o sensor e usar o driver do kernel via IIO ou hwmon.",
      "Reduzir o tempo de boot e documentar cada otimização com a medição antes e depois.",
      "Reproduzir a mesma imagem com Yocto e comparar fluxo, tempo de build e flexibilidade.",
    ],
  }),

  defineProject("p10-manutencao-preditiva-tinyml", {
    summary:
      "Detecção de anomalia em vibração de máquina rodando no microcontrolador: aquisição na ordem de kHz com anti-aliasing, extração de features espectrais, modelo quantizado em int8 e envio só de alertas.",
    extraTopicIds: [
      "sinais-e-sistemas",
      "fundamentos-de-machine-learning",
      "dados-e-avaliacao-de-modelos",
      "sensores-e-atuadores",
    ],
    components: [
      "MCU com RAM suficiente para o modelo e, de preferência, instruções DSP (Cortex-M4/M7/M33 com DSP, ou ESP32-S3)",
      "Acelerômetro digital com taxa de saída na ordem de kHz (por exemplo ADXL345, até 3,2 kHz de taxa de dados, preferencialmente via SPI e com FIFO)",
      "Ventilador de 12 V DC ou pequeno motor DC com desbalanceamento controlado (um peso preso a uma pá) para gerar classes normal e anômala",
      "Fixação rígida do sensor na carcaça (parafuso ou adesivo firme), não fita frouxa",
    ],
    withoutHardware:
      "Use datasets públicos de vibração de rolamentos amostrados em kHz (por exemplo o da Case Western Reserve University) para treinar e avaliar no PC. Execute a mesma cadeia de features e o modelo quantizado no host com LiteRT para microcontroladores (antigo TensorFlow Lite for Microcontrollers), ou exporte pelo Edge Impulse, cujo plano gratuito para desenvolvedores tem limites (confira em docs.edgeimpulse.com).",
    architecture: [
      "Aquisição: taxa de amostragem escolhida a partir das frequências de interesse (rotação e harmônicas, frequências de defeito), na ordem de kHz; com 100 Hz o limite de Nyquist seria 50 Hz, inútil para rolamentos. Filtro anti-aliasing (o filtro digital interno do sensor ou analógico) e leitura em rajada da FIFO por SPI.",
      "Features: janelas com sobreposição, janelamento (Hann), FFT com CMSIS-DSP ou equivalente, energia por bandas e RMS; o mesmo código de features roda no PC (treino) e no MCU (inferência), com teste que compara as saídas.",
      "Modelo pequeno (autoencoder ou classificador) quantizado em int8, com medição de acurácia antes e depois da quantização, latência por inferência, uso de flash e tamanho da tensor arena; o dispositivo envia só alertas e um resumo periódico.",
    ],
    deliverables: [
      {
        id: "relatorio-de-avaliacao",
        text: "Relatório com divisão treino/validação/teste sem vazamento entre janelas do mesmo ensaio, matriz de confusão, precisão e recall no conjunto de teste.",
      },
      {
        id: "medicoes-no-dispositivo",
        text: "Medições no dispositivo (ou no host, se sem hardware): latência por inferência, flash, RAM e tensor arena, com o método de medição.",
      },
      {
        id: "justificativa-da-amostragem",
        text: "Justificativa da taxa de amostragem e do filtro anti-aliasing a partir do espectro do sinal medido ou do dataset.",
      },
      {
        id: "demo-de-anomalia",
        text: "Vídeo curto ou log mostrando a detecção de operação normal e anômala em tempo real.",
      },
    ],
    proves:
      "Que você une aquisição de sinais, processamento digital, aprendizado de máquina e firmware com restrição de memória, avaliando o modelo com método e números medidos.",
    stretchGoals: [
      "Comparar modelo com e sem quantização e com features diferentes, documentando o compromisso entre acurácia, latência e memória.",
      "Detectar desvio de dados (data drift) e sinalizar quando o modelo precisa de novo treino.",
      "Integrar ao gateway do P07 enviando alertas por MQTT sobre TLS.",
    ],
    safety:
      "Partes girando machucam: prenda bem o ventilador ou motor, proteja as pás e verifique se o peso de desbalanceamento não pode se soltar. Use ventilador ou motor de baixa tensão DC; não abra nem modifique equipamentos ligados à rede elétrica para instalar sensores.",
  }),

  defineProject("p11-ota-seguro-e-ci", {
    summary:
      "Atualização de firmware assinada, com troca segura de imagem e rollback automático se a nova versão não se confirmar, mais um pipeline de CI que compila, testa no host, analisa e assina os artefatos.",
    extraTopicIds: [
      "testes-de-firmware",
      "modelagem-de-ameacas-e-criptografia",
      "memoria-flash-e-armazenamento",
    ],
    components: [
      "Placa com flash suficiente para duas imagens (por exemplo nRF52, STM32 ou ESP32)",
      "Bootloader com verificação de assinatura (MCUboot com Zephyr, ou o bootloader e o mecanismo de OTA com rollback do ESP-IDF)",
      "Canal de atualização (serial, BLE ou HTTPS)",
      "Repositório com GitHub Actions (ou outro CI) e ferramenta de assinatura (`imgtool` no MCUboot)",
    ],
    withoutHardware:
      "Renode e QEMU executam Zephyr com MCUboot em algumas plataformas (confira as placas suportadas na documentação de cada um), o que permite testar troca de imagem, reboot e rollback. A lógica de decisão de atualização e a verificação de cabeçalhos podem ser testadas no host com testes unitários, e o pipeline de CI roda sem hardware.",
    architecture: [
      "Layout de flash com partições de bootloader, slot primário, slot secundário e área de estado; a nova imagem é gravada no slot secundário, verificada pela assinatura (por exemplo ECDSA P-256 ou Ed25519) e trocada em modo de teste.",
      "Rollback: a aplicação nova só se confirma depois de passar por um autoteste (sensores, rede, watchdog); se não confirmar ou reiniciar antes, o bootloader volta para a imagem anterior. Proteção contra downgrade por número de versão quando aplicável.",
      "CI em estágios: build reprodutível, testes unitários no host, análise estática (por exemplo cppcheck ou clang-tidy), assinatura com chave de desenvolvimento guardada como segredo do CI, artefatos com hash e SBOM.",
    ],
    deliverables: [
      {
        id: "demonstracao-de-rollback",
        text: "Demonstração gravada ou log de uma atualização bem-sucedida e de uma atualização com falha proposital que volta para a versão anterior.",
      },
      {
        id: "teste-de-queda-de-energia",
        text: "Teste de corte de alimentação em pontos diferentes da gravação e da troca, mostrando que o dispositivo sempre volta a uma imagem válida.",
      },
      {
        id: "pipeline-de-ci",
        text: "Workflow de CI com build, testes, análise estática, assinatura e publicação de artefatos.",
      },
      {
        id: "modelo-de-ameacas",
        text: "Modelo de ameaças curto do processo de atualização (imagem adulterada, downgrade, chave vazada) e como cada ameaça é mitigada.",
      },
    ],
    proves:
      "Que você projeta atualização de campo segura e resistente a falhas de energia e sabe montar a esteira de qualidade que impede firmware quebrado de chegar ao dispositivo.",
    stretchGoals: [
      "Criptografar a imagem em trânsito e em repouso, além de assiná-la.",
      "Habilitar secure boot do hardware e documentar o procedimento irreversível de gravação de chaves.",
      "Executar testes de integração em hardware real num runner próprio (HIL) a cada merge.",
    ],
  }),

  defineProject("p12-produto-end-to-end", {
    summary:
      "Um produto completo de ponta a ponta: placa própria em KiCad, firmware com OTA e telemetria segura, backend com banco de dados e um assistente de diagnóstico com IA que gera laudo estruturado e verificado.",
    extraTopicIds: [
      "conectividade-iot-e-telemetria",
      "mqtt-coap-e-protocolos-iot",
      "bootloaders-e-ota",
      "fontes-de-alimentacao-e-potencia",
      "etica-privacidade-e-lgpd-com-ia",
    ],
    components: [
      "PCB de 2 camadas projetada no KiCad (alimentação protegida, MCU com rádio, sensores, conectores de depuração)",
      "Firmware com RTOS (FreeRTOS ou Zephyr), OTA assinado e telemetria por MQTT sobre TLS",
      "Backend com broker Mosquitto em Docker, API e banco SQL (SQLite ou PostgreSQL)",
      "Serviço de diagnóstico que chama um modelo de linguagem com saída estruturada validada por JSON Schema",
    ],
    withoutHardware:
      "Todo o fluxo pode ser demonstrado sem fabricar a placa: KiCad com ERC, DRC, Gerber e render 3D; firmware em simulador (Wokwi, Renode ou QEMU, com as limitações de rede descritas no P07); backend e broker locais em Docker. A chamada ao modelo de linguagem depende do provedor escolhido e de suas condições de uso; um modelo local também serve.",
    architecture: [
      "Hardware: esquemático e PCB com proteção de entrada, regulação, desacoplamento, pontos de teste e conector de depuração, com memorial de projeto e plano de bring-up.",
      "Firmware e nuvem: tasks isoladas, buffer offline, OTA com rollback, telemetria por MQTT sobre TLS em broker próprio e backend que valida e grava as medições.",
      "Diagnóstico assistido por IA: o backend envia ao modelo apenas dados técnicos necessários (sem dados pessoais), exige resposta em JSON validada contra um schema (causa provável, evidências, confiança, próximos testes), rejeita respostas inválidas e mantém uma pessoa revisando antes de qualquer ação.",
    ],
    deliverables: [
      {
        id: "hardware-completo",
        text: "Projeto KiCad, pacote de fabricação, BOM e render 3D, com memorial de projeto.",
      },
      {
        id: "firmware-e-backend",
        text: "Firmware e backend num monorepo com `docker-compose.yml`, CI e instruções de reprodução.",
      },
      {
        id: "avaliacao-do-diagnostico",
        text: "Conjunto de casos de teste do diagnóstico (falhas conhecidas injetadas) com a taxa de acerto medida e exemplos de respostas rejeitadas pelo schema.",
      },
      {
        id: "documento-de-arquitetura",
        text: "Documento de arquitetura com decisões, trade-offs, riscos, modelo de ameaças e um vídeo de até 3 minutos apresentando o produto.",
      },
    ],
    proves:
      "Que você pensa como engenheiro(a) de produto: integra hardware, firmware, nuvem e IA com segurança, testes e documentação, e sabe onde a IA ajuda e onde precisa de verificação.",
    stretchGoals: [
      "Painel com histórico, alertas e o laudo de diagnóstico associado a cada evento.",
      "Montar e testar a placa física, executando o plano de bring-up e documentando a revisão B.",
      "Avaliar o diagnóstico com dois modelos diferentes e comparar acerto, latência e custo computacional.",
    ],
    safety:
      "Se a placa usar bateria de lítio, use célula com proteção e CI carregador adequado e teste sob supervisão; na primeira energização, use fonte com limite de corrente. Não ligue o protótipo à rede elétrica sem fonte isolada certificada.",
  }),
];
