import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_06: Topic[] = [
  defineTopic("rtos-freertos-e-zephyr", {
    summary:
      "Como um RTOS organiza o firmware em tarefas com prioridade e prazos: escalonador preemptivo, filas, semáforos, mutexes, timers e ISRs bem escritas, com FreeRTOS como base e Zephyr como segundo ecossistema.",
    why: "Quando o firmware precisa atender vários eventos com prazos diferentes (rede, sensores, interface, controle), um super loop vira um emaranhado de flags e atrasos. Um RTOS dá previsibilidade, mas traz uma nova classe de bugs: inversão de prioridade, deadlock, estouro de pilha e condição de corrida entre tarefa e ISR. Saber dimensionar e depurar isso é pré-requisito para trabalhar com conectividade, BLE e praticamente qualquer firmware de produto.",
    subtopics: [
      {
        id: "rtos-freertos-e-zephyr--tempo-real-e-escalonador",
        text: "Tempo real (hard × soft, prazo × vazão) e escalonador preemptivo por prioridades fixas, com time slicing entre tarefas de mesma prioridade",
        legacyRef: "t14#0",
      },
      {
        id: "rtos-freertos-e-zephyr--tasks-estados-e-stack",
        text: "Tasks, estados (Running, Ready, Blocked, Suspended) e dimensionamento de stack com `uxTaskGetStackHighWaterMark()` e margem medida, não chutada",
        legacyRef: "t14#1",
      },
      {
        id: "rtos-freertos-e-zephyr--filas-e-notificacoes",
        text: "Comunicação entre tasks: filas (`xQueueSend`/`xQueueReceive`), stream e message buffers, event groups e task notifications como alternativa leve",
        legacyRef: "t14#2",
      },
      {
        id: "rtos-freertos-e-zephyr--semaforos-e-mutexes",
        text: "Sincronização: semáforos binários e contadores × mutexes (herança de prioridade contra inversão); mutex recursivo e por que mutex não se usa em ISR",
        legacyRef: "t14#3",
      },
      {
        id: "rtos-freertos-e-zephyr--boas-praticas-em-isr",
        text: "Boas práticas em ISRs: APIs `...FromISR()` do FreeRTOS, `xHigherPriorityTaskWoken` com `portYIELD_FROM_ISR()` e processamento diferido numa task",
        legacyRef: "t14#4",
      },
      {
        id: "rtos-freertos-e-zephyr--stack-overflow-deadlock-e-zephyr",
        text: "Detecção de stack overflow (`configCHECK_FOR_STACK_OVERFLOW`, hook de overflow, `configASSERT`) e de deadlocks (ordem fixa de travas, timeouts); introdução ao Zephyr RTOS",
        legacyRef: "t14#5",
      },
      {
        id: "rtos-freertos-e-zephyr--tick-delays-e-timers",
        text: "Tick do sistema (`configTICK_RATE_HZ`), `vTaskDelay` × `xTaskDelayUntil` para períodos sem deriva, software timers e a task de serviço de timers (daemon)",
      },
      {
        id: "rtos-freertos-e-zephyr--memoria-estatica-e-heaps",
        text: "Alocação de objetos do kernel: esquemas `heap_1` a `heap_5`, criação estática (`xTaskCreateStatic`, `configSUPPORT_STATIC_ALLOCATION`) e por que firmware de produto prefere memória estática",
      },
      {
        id: "rtos-freertos-e-zephyr--prioridades-de-interrupcao-cortex-m",
        text: "Prioridades de interrupção no Cortex-M e o RTOS: `configMAX_SYSCALL_INTERRUPT_PRIORITY`, números NVIC invertidos (menor número = maior prioridade) e ISRs que não podem chamar o kernel",
      },
      {
        id: "rtos-freertos-e-zephyr--equivalencias-zephyr-e-tracing",
        text: "Equivalências no Zephyr (`k_thread`, `k_msgq`, `k_sem`, `k_mutex`, `k_work`, `k_timer`) e visualização do escalonamento com ferramentas de tracing para achar jitter e inversões",
      },
    ],
    tools: [
      "FreeRTOS (kernel e port POSIX/Linux para rodar no PC)",
      "Zephyr RTOS com `west` e as placas `native_sim` e `qemu_cortex_m3`",
      "QEMU (demos oficiais do FreeRTOS para Cortex-M) e Renode",
      "GDB com suporte a threads do RTOS (OpenOCD ou pyOCD)",
      "Ferramentas de tracing (subsistema de tracing do Zephyr, SEGGER SystemView ou Percepio Tracealyzer como exemplos)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FreeRTOS: documentação oficial do kernel",
        url: "https://www.freertos.org/",
        free: true,
        lang: "en",
        note: "Inclui o guia de referência da API e o livro gratuito Mastering the FreeRTOS Real Time Kernel.",
      },
      {
        kind: "documentacao",
        title: "Zephyr: serviços do kernel (threads, filas, semáforos, mutexes, workqueues)",
        url: "https://docs.zephyrproject.org/latest/kernel/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Operating Systems: Three Easy Pieces (parte de concorrência)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
        free: true,
        lang: "en",
        note: "Base teórica de travas, variáveis de condição e deadlock que todo RTOS aplica.",
      },
      {
        kind: "ferramenta",
        title: "Renode: simulação de MCUs e placas inteiras",
        url: "https://renode.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o desenho de concorrência, não para gerar o firmware inteiro. Descreva tarefas, prioridades, períodos e recursos compartilhados e peça um diagnóstico de riscos; depois confirme cada apontamento na documentação oficial da API e reproduza o problema no simulador. A IA confunde APIs de ISR e de tarefa e inventa nomes de configuração: compile e confira no `FreeRTOSConfig.h`.",
      prompt:
        "Atue como revisor de arquitetura de firmware com FreeRTOS num Cortex-M4. Tenho estas tarefas: (descreva nome, prioridade, período ou evento que a acorda, pilha alocada e recursos que acessa) e estas ISRs: (descreva). Analise e liste: (1) riscos de inversão de prioridade e onde um mutex com herança resolve ou não; (2) possíveis deadlocks e uma ordem de aquisição de travas que os elimine; (3) chamadas de API proibidas dentro de ISR e a versão `...FromISR()` correta; (4) se alguma ISR com prioridade acima de `configMAX_SYSCALL_INTERRUPT_PRIORITY` chama o kernel; (5) como medir a pilha real de cada tarefa. Para cada item, diga como eu provo o problema num teste no simulador. Não escreva o firmware inteiro.",
    },
    challenge:
      "No PC, com o port POSIX do FreeRTOS ou com Zephyr em `native_sim`/`qemu_cortex_m3`, crie três tarefas: um produtor periódico de 10 ms usando atraso absoluto (`xTaskDelayUntil` ou `k_sleep` com tempo absoluto), um consumidor que recebe por fila e uma tarefa de baixa prioridade que segura um recurso compartilhado. Reproduza uma inversão de prioridade com semáforo binário, depois troque por mutex e mostre no log (com timestamps) que a tarefa de alta prioridade deixa de atrasar. Ao final, imprima o high water mark de cada pilha e o jitter máximo do produtor em 1000 ciclos.",
    mastery: [
      "Explica a diferença entre semáforo binário e mutex e demonstra a herança de prioridade num experimento.",
      "Escreve uma ISR que acorda uma tarefa com task notification ou fila usando apenas APIs `...FromISR()` e o yield correto.",
      "Dimensiona a pilha de cada tarefa a partir do high water mark medido, com margem justificada.",
      "Implementa uma tarefa periódica sem deriva acumulada e mede o jitter.",
      "Traduz um desenho simples de FreeRTOS para as primitivas equivalentes do Zephyr.",
    ],
    selfCheck: [
      {
        question:
          "Por que `vTaskDelay(10)` dentro de um laço não gera um período exato de 10 ticks, e o que usar no lugar?",
        answer:
          "Porque `vTaskDelay` conta a partir do momento da chamada: o tempo de execução do corpo do laço e eventuais preempções se somam a cada ciclo, e o período deriva. `xTaskDelayUntil` (antes `vTaskDelayUntil`) usa um instante de referência absoluto atualizado a cada ciclo, então o período médio fica fixo e só sobra jitter, sem deriva acumulada.",
      },
      {
        question: "O que é inversão de prioridade e como a herança de prioridade a resolve?",
        answer:
          "Uma tarefa de alta prioridade bloqueia esperando um recurso que está com uma tarefa de baixa prioridade; enquanto isso, uma tarefa de prioridade média, que não precisa do recurso, preempta a de baixa e atrasa indefinidamente a de alta. Com herança de prioridade, o mutex eleva temporariamente a tarefa dona à prioridade da tarefa mais alta que espera por ele, então a média não consegue preemptá-la e o recurso é liberado logo. Semáforos binários não têm dono e por isso não fazem herança.",
      },
      {
        question:
          "Por que uma ISR não pode chamar `xSemaphoreTake` com timeout nem tomar um mutex?",
        answer:
          "Uma ISR não é uma tarefa: ela não pode bloquear nem ser colocada em espera pelo escalonador, e mutex tem dono e herança de prioridade, conceitos que só fazem sentido para tarefas. Na ISR se usam as variantes `...FromISR()`, que nunca bloqueiam, e se adia o trabalho pesado para uma tarefa acordada por notificação, semáforo ou fila.",
      },
    ],
  }),

  defineTopic("zephyr-rtos-em-profundidade", {
    summary:
      "O modelo de trabalho do Zephyr: hardware descrito em devicetree, software configurado por Kconfig, workspace gerenciado pelo `west`, drivers acessados por APIs genéricas e testes automatizados com twister.",
    why: "Zephyr não é só um kernel: é um sistema de build que separa descrição de hardware, configuração e código de aplicação, o que permite portar a mesma aplicação entre placas trocando um overlay. Esse modelo assusta no começo porque os erros aparecem como macros de devicetree indecifráveis ou símbolos Kconfig que não ligam. Quem entende o fluxo consegue ler qualquer projeto Zephyr, criar placas próprias e escrever testes que rodam em CI sem hardware.",
    subtopics: [
      {
        id: "zephyr-rtos-em-profundidade--west-e-workspace",
        text: "`west` e o workspace: manifesto `west.yml`, `west init`/`west update`, `west build -b <placa>`, `west flash`, `west debug` e builds limpos com `-p always`",
      },
      {
        id: "zephyr-rtos-em-profundidade--devicetree-e-overlays",
        text: 'Devicetree no Zephyr: arquivos da placa, overlays da aplicação (`app.overlay`, `boards/<placa>.overlay`), `aliases`, `chosen`, `status = "okay"` e o `zephyr.dts` final em `build/`',
      },
      {
        id: "zephyr-rtos-em-profundidade--bindings-e-macros-dt",
        text: "Bindings YAML e o acesso em C: `DT_NODELABEL`, `DT_ALIAS`, `GPIO_DT_SPEC_GET`, `DEVICE_DT_GET` e a checagem `device_is_ready()` antes de usar um dispositivo",
      },
      {
        id: "zephyr-rtos-em-profundidade--kconfig",
        text: "Kconfig: `prj.conf`, fragmentos por placa, `west build -t menuconfig`/`guiconfig`, dependências (`depends on`, `select`) e como descobrir por que um símbolo não foi habilitado",
      },
      {
        id: "zephyr-rtos-em-profundidade--modelo-de-drivers-e-apis",
        text: "Modelo de drivers: APIs genéricas (GPIO, I2C, SPI, UART, sensor, ADC), instâncias criadas a partir do devicetree, níveis de inicialização e quando escrever um driver fora da árvore",
      },
      {
        id: "zephyr-rtos-em-profundidade--shell-e-logging",
        text: "Subsistemas de shell (comandos próprios, `gpio`, `i2c scan`, `kernel threads`) e logging (`LOG_MODULE_REGISTER`, níveis por módulo, modo deferred × immediate, backends)",
      },
      {
        id: "zephyr-rtos-em-profundidade--testes-ztest-e-twister",
        text: "Testes com ztest e twister: `testcase.yaml`/`sample.yaml`, filtros por plataforma, execução em `native_sim` e QEMU, relatórios para CI",
      },
      {
        id: "zephyr-rtos-em-profundidade--native-sim-e-emulacao",
        text: "Desenvolvimento sem placa: `native_sim` (aplicação Zephyr como processo Linux), alvos QEMU e emuladores de periféricos do próprio Zephyr para testar drivers",
      },
      {
        id: "zephyr-rtos-em-profundidade--sysbuild-mcuboot-e-placas",
        text: "Sysbuild para montar bootloader (MCUboot) e aplicação juntos; criação de uma placa própria a partir de uma placa de referência e do SoC",
      },
    ],
    tools: [
      "`west` e o Zephyr SDK (toolchains) na versão estável vigente",
      "`native_sim` e QEMU para rodar sem hardware",
      "twister e ztest",
      "Editor com extensão de devicetree e Kconfig (ex.: VS Code)",
      "`dtc` para inspecionar o devicetree gerado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Zephyr: guia de primeiros passos",
        url: "https://docs.zephyrproject.org/latest/develop/getting_started/index.html",
        free: true,
        lang: "en",
        note: "Instalação do SDK e do west; confira a versão estável vigente na própria página.",
      },
      {
        kind: "documentacao",
        title: "Zephyr: guia de devicetree",
        url: "https://docs.zephyrproject.org/latest/build/dts/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: configuração com Kconfig",
        url: "https://docs.zephyrproject.org/latest/build/kconfig/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: ferramenta de testes twister",
        url: "https://docs.zephyrproject.org/latest/develop/test/twister.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: ferramenta west",
        url: "https://docs.zephyrproject.org/latest/develop/west/index.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Erros de devicetree e Kconfig são o ponto em que a IA mais ajuda e mais engana. Cole a mensagem de erro completa e o trecho do `zephyr.dts` gerado (não só o seu overlay) e peça hipóteses; teste cada uma com um build limpo. Desconfie de nomes de propriedade, compatibles e símbolos Kconfig sugeridos: confira no binding YAML e na busca de símbolos da documentação, porque a API muda entre versões.",
      prompt:
        "Estou num projeto Zephyr para a placa (nome) e o build falha com o erro abaixo. Anexo: meu overlay, meu `prj.conf`, o trecho relevante de `build/zephyr/zephyr.dts` e o binding YAML do dispositivo. Explique, passo a passo: (1) qual macro de devicetree gerou o erro e por quê (nó inexistente, `status` desabilitado, propriedade ausente no binding); (2) que símbolo Kconfig falta e quais dependências ele tem; (3) a correção mínima no overlay e no `prj.conf`. Não invente propriedades: se não tiver certeza de um nome, diga que eu preciso conferir no binding. Erro: (cole aqui)",
    },
    challenge:
      "Crie uma aplicação Zephyr que lê um sensor (pode ser um sensor emulado ou um valor gerado) por uma thread periódica, publica o valor por log e expõe um comando de shell próprio (`app status`) que mostra a última leitura e o número de amostras. A mesma aplicação deve compilar para `native_sim` e para uma placa real escolhida, mudando só overlay e configuração. Escreva um teste ztest para a função de conversão do sensor e rode tudo com twister em `native_sim`, entregando o relatório gerado.",
    mastery: [
      "Lê o `zephyr.dts` final e explica de onde veio cada nó usado pela aplicação.",
      "Habilita um subsistema pelo Kconfig e diagnostica sozinho por que um símbolo não ficou ativo.",
      "Acessa GPIO e I2C só por specs do devicetree, sem número de pino fixo no código.",
      "Escreve um teste ztest e o executa com twister em `native_sim`.",
      "Porta a aplicação para outra placa alterando apenas overlay e configuração.",
    ],
    selfCheck: [
      {
        question: "Qual a diferença de papel entre devicetree e Kconfig no Zephyr?",
        answer:
          "O devicetree descreve o hardware: quais periféricos existem, endereços, pinos, interrupções e como estão ligados. O Kconfig configura o software: quais subsistemas, drivers e opções entram no build e com quais parâmetros. Um driver precisa das duas coisas: o nó habilitado no devicetree e o símbolo do driver ativo no Kconfig (muitas vezes ativado automaticamente pela presença do nó).",
      },
      {
        question:
          "Por que chamar `device_is_ready()` antes de usar um dispositivo obtido com `DEVICE_DT_GET`?",
        answer:
          "`DEVICE_DT_GET` resolve em tempo de compilação o ponteiro para a instância, mas a inicialização do driver acontece no boot e pode falhar (barramento sem resposta, dependência não iniciada). `device_is_ready()` confirma que a inicialização terminou com sucesso; sem isso a aplicação pode chamar a API de um driver não pronto e ter comportamento indefinido.",
      },
    ],
  }),

  defineTopic("conectividade-iot-e-telemetria", {
    summary:
      "Como levar dados de um dispositivo até um servidor de forma confiável: escolha do rádio, Wi-Fi com reconexão robusta, panorama de BLE e LPWAN, MQTT seguro e telemetria que sobrevive a quedas de rede e de energia.",
    why: "Conectar um MCU ao Wi-Fi numa bancada é fácil; manter milhares de dispositivos enviando dados corretos durante meses, com rede instável, roteador reiniciando e energia caindo, é o problema real. Telemetria sem timestamp confiável, sem número de sequência e sem fila local perde ou duplica dados em silêncio. Este tópico dá a visão de sistema; os tópicos seguintes aprofundam BLE, LoRa, protocolos de aplicação e TLS.",
    subtopics: [
      {
        id: "conectividade-iot-e-telemetria--wifi-reconexao-e-provisionamento",
        text: "Wi-Fi em MCUs: modos STA/AP, eventos de conexão e desconexão, reconexão com backoff exponencial e jitter, e provisionamento de credenciais (SoftAP ou BLE)",
        legacyRef: "t15#0",
      },
      {
        id: "conectividade-iot-e-telemetria--ble-gap-gatt",
        text: "Panorama de Bluetooth Low Energy: GAP, GATT, serviços, características e notify × read (aprofundado no tópico de BLE)",
        legacyRef: "t15#1",
      },
      {
        id: "conectividade-iot-e-telemetria--lpwan-lora",
        text: "Panorama de LPWAN: LoRa/LoRaWAN para longa distância e baixo consumo, com taxa de dados baixa (aprofundado no tópico de LoRa e LPWAN)",
        legacyRef: "t15#2",
      },
      {
        id: "conectividade-iot-e-telemetria--mqtt-sobre-tls",
        text: "MQTT sobre TLS (porta 8883): certificados de CA, autenticação do dispositivo e Last Will and Testament para sinalizar queda",
        legacyRef: "t15#3",
      },
      {
        id: "conectividade-iot-e-telemetria--resiliencia-offline",
        text: "Resiliência offline: guardar leituras em buffer circular na RAM ou em flash quando a rede cai e sincronizar depois, respeitando desgaste da flash e ordem dos dados",
        legacyRef: "t15#4",
      },
      {
        id: "conectividade-iot-e-telemetria--escolha-do-radio",
        text: "Escolha do rádio por requisito: alcance, taxa, consumo, custo de infraestrutura e regulamentação (Wi-Fi, BLE, LoRaWAN, LTE-M/NB-IoT, Thread/Matter como panorama)",
      },
      {
        id: "conectividade-iot-e-telemetria--modelo-de-dados-da-telemetria",
        text: "Modelo de dados da telemetria: timestamp em UTC, número de sequência, id do dispositivo, unidades explícitas, versionamento do payload e formato (JSON, CBOR, Protocol Buffers)",
      },
      {
        id: "conectividade-iot-e-telemetria--hora-sntp-e-rtc",
        text: "Hora confiável: sincronização por SNTP, RTC com bateria, o que fazer antes da primeira sincronização e por que a hora importa também para validar certificados",
      },
      {
        id: "conectividade-iot-e-telemetria--entrega-duplicatas-e-idempotencia",
        text: "Semântica de entrega: pelo menos uma vez × no máximo uma vez, deduplicação no servidor por (dispositivo, sequência) e ingestão idempotente",
      },
      {
        id: "conectividade-iot-e-telemetria--saude-e-watchdog",
        text: "Saúde do dispositivo: heartbeat, métricas de RSSI, reconexões e reinicializações, causa do último reset, watchdog que cobre também a pilha de rede",
      },
    ],
    tools: [
      "ESP-IDF (Wi-Fi, SNTP, MQTT) ou Zephyr (pilha de rede nativa)",
      "Mosquitto local em Docker como broker de desenvolvimento",
      "Wokwi para simular ESP32 com Wi-Fi",
      "Wireshark para inspecionar o tráfego",
      "Python (paho-mqtt) para o lado servidor e para gerar carga",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ESP-IDF: guia do driver Wi-Fi",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/wifi.html",
        free: true,
        lang: "en",
        note: "Eventos, modos e reconexão; o link aponta para a versão estável vigente.",
      },
      {
        kind: "documentacao",
        title: "Zephyr: pilha de rede",
        url: "https://docs.zephyrproject.org/latest/connectivity/networking/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MQTT.org: visão geral e especificações",
        url: "https://mqtt.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wokwi: documentação (ESP32 e Wi-Fi simulado)",
        url: "https://docs.wokwi.com/",
        free: true,
        lang: "en",
        note: "O plano gratuito usa um gateway IoT público compartilhado; acessar um serviço na sua máquina exige o Private IoT Gateway, dos planos pagos.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para atacar seu desenho com cenários de falha, não para escrever a pilha de rede. Liste os estados do seu cliente (sem Wi-Fi, sem IP, sem broker, conectado) e peça os casos que você não cobriu; depois transforme cada caso em teste: derrube o broker, desligue o roteador simulado, reinicie no meio do envio. Confira nomes de eventos e APIs na documentação do SDK, que muda entre versões.",
      prompt:
        "Atue como engenheiro de confiabilidade de IoT. Meu dispositivo (ESP32 com ESP-IDF) lê um sensor a cada 10 s e publica via MQTT com QoS 1. Descrevo abaixo a máquina de estados de conectividade e o formato do payload. Liste: (1) cenários de falha que eu não trato (queda de Wi-Fi, DHCP lento, broker fora, DNS falhando, perda de energia durante escrita na flash, hora não sincronizada); (2) para cada um, o comportamento esperado e como testá-lo sem hardware; (3) problemas no payload que impedem deduplicação ou ordenação no servidor; (4) riscos de desgaste da flash no buffer offline. Seja concreto e não proponha serviços de nuvem pagos. Máquina de estados e payload: (cole aqui)",
    },
    challenge:
      "Simule no Wokwi (ESP32) ou rode no PC um cliente que publica leituras com timestamp UTC e número de sequência num Mosquitto local em Docker. Use um broker público como `test.mosquitto.org` apenas se o Wokwi gratuito não alcançar sua máquina, e nunca com dado real: ele é aberto e qualquer pessoa lê os tópicos. Derrube o broker por 2 minutos durante o envio: o cliente deve guardar as leituras num buffer circular, reconectar com backoff exponencial e reenviar em ordem. Um script Python no servidor deve provar, pelo número de sequência, que não houve perda e listar as duplicatas descartadas.",
    mastery: [
      "Desenha a máquina de estados de conectividade com backoff e limite máximo de espera, e a justifica.",
      "Projeta um payload de telemetria que permite ordenar, deduplicar e evoluir o formato sem quebrar o servidor.",
      "Demonstra recuperação após queda de rede sem perda de dados num teste reproduzível.",
      "Escolhe entre Wi-Fi, BLE, LoRaWAN e celular para um caso dado, com argumentos de alcance, consumo e infraestrutura.",
    ],
    selfCheck: [
      {
        question: "Por que adicionar jitter aleatório ao backoff exponencial de reconexão?",
        answer:
          "Quando um roteador ou broker volta depois de uma queda, todos os dispositivos tentam reconectar. Com backoff puramente exponencial e determinístico, eles tentam nos mesmos instantes e sobrecarregam o servidor em ondas sincronizadas. O jitter espalha as tentativas no tempo. Também se define um teto para a espera, para o dispositivo não ficar horas sem tentar.",
      },
      {
        question: "QoS 1 no MQTT garante que o servidor não verá a mesma leitura duas vezes?",
        answer:
          "Não. QoS 1 é entrega pelo menos uma vez: se o PUBACK se perde, o cliente reenvia e o broker pode entregar duplicado. A deduplicação precisa ser feita na aplicação, por exemplo com o par id do dispositivo e número de sequência como chave única na ingestão.",
      },
      {
        question:
          "O que o dispositivo deve fazer com o timestamp das leituras feitas antes da primeira sincronização de hora?",
        answer:
          "Não deve enviar como se a hora fosse válida. Opções corretas: marcar a leitura com tempo monotônico desde o boot e um indicador de hora não sincronizada, e converter para UTC quando o SNTP responder; ou usar um RTC com bateria já ajustado. Enviar a hora padrão de boot (por exemplo 1970) como se fosse real corrompe séries temporais.",
      },
    ],
  }),

  defineTopic("bluetooth-low-energy", {
    summary:
      "BLE de verdade: camada física e canais, advertising, conexões e seus parâmetros, ATT/GATT com notificações, MTU, segurança de pareamento e o impacto de cada escolha no consumo.",
    why: "BLE é o caminho mais comum entre um dispositivo e um celular, e quase todo problema de campo (desconexões, throughput baixo, bateria acabando, falha de pareamento) vem de parâmetros mal escolhidos, não de bug de código. Entender o que acontece no ar permite ler uma captura de sniffer e negociar parâmetros com o app do celular em vez de adivinhar.",
    subtopics: [
      {
        id: "bluetooth-low-energy--camada-fisica-e-canais",
        text: "Camada física: 2,4 GHz, 40 canais de 2 MHz (3 de advertising primário: 37, 38 e 39), salto de frequência adaptativo e as PHYs LE 1M, LE 2M e LE Coded (S=2, S=8)",
      },
      {
        id: "bluetooth-low-energy--advertising-e-scan",
        text: "Advertising e scan: papéis broadcaster/observer, tipos de PDU, intervalo de advertising, scan response, limite de 31 bytes do advertising legado, extended e periodic advertising",
      },
      {
        id: "bluetooth-low-energy--conexao-e-parametros",
        text: "Conexões: papéis central/peripheral, intervalo de conexão, latência do peripheral, supervision timeout e o compromisso entre latência, throughput e consumo",
      },
      {
        id: "bluetooth-low-energy--att-gatt-e-cccd",
        text: "ATT e GATT a fundo: handles, UUIDs de 16 e 128 bits, propriedades, descritor CCCD para habilitar notify/indicate, diferença de confirmação entre notify e indicate",
      },
      {
        id: "bluetooth-low-energy--mtu-dle-e-throughput",
        text: "Throughput: ATT MTU (padrão de 23 bytes), Data Length Extension, PHY 2M, pacotes por evento de conexão e como estimar a vazão real",
      },
      {
        id: "bluetooth-low-energy--seguranca-e-pareamento",
        text: "Segurança: LE Secure Connections × pareamento legado, métodos Just Works, Passkey, Numeric Comparison e OOB, bonding, endereços privados resolvíveis e o que Just Works não protege",
      },
      {
        id: "bluetooth-low-energy--pilhas-e-ferramentas",
        text: "Pilhas e ferramentas: NimBLE, pilha Bluetooth do Zephyr, BlueZ no Linux (`bluetoothctl`, `btmon`), app nRF Connect e sniffer com Wireshark",
      },
      {
        id: "bluetooth-low-energy--consumo-e-perfis",
        text: "Consumo em BLE: duty cycle do rádio, intervalo de advertising e de conexão, medição de corrente por evento; perfis padronizados × serviços proprietários",
      },
    ],
    tools: [
      "Zephyr (pilha Bluetooth) ou ESP-IDF com NimBLE",
      "Simulação BabbleSim do Zephyr (placas `nrf52_bsim`) para BLE sem rádio, no Linux",
      "BlueZ (`bluetoothctl`, `btmon`) e Python com a biblioteca bleak",
      "App nRF Connect for Mobile",
      "Wireshark com sniffer BLE (ex.: nRF Sniffer)",
    ],
    resources: [
      {
        kind: "curso",
        title: "Nordic DevAcademy: Bluetooth Low Energy Fundamentals",
        url: "https://academy.nordicsemi.com/courses/bluetooth-low-energy-fundamentals/",
        free: true,
        lang: "en",
        note: "Curso gratuito com exercícios; usa o SDK do fabricante, mas os conceitos valem para qualquer pilha.",
      },
      {
        kind: "especificacao",
        title: "Bluetooth SIG: especificações (Core Specification)",
        url: "https://www.bluetooth.com/specifications/specs/",
        free: true,
        lang: "en",
        note: "A Core Specification é extensa; use como referência para Vol 6 (Low Energy Controller) e Vol 3 (ATT/GATT).",
      },
      {
        kind: "documentacao",
        title: "Zephyr: subsistema Bluetooth",
        url: "https://docs.zephyrproject.org/latest/connectivity/bluetooth/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wireshark: documentação",
        url: "https://www.wireshark.org/docs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para interpretar capturas e logs, não para inventar UUIDs ou números da especificação. Exporte a captura do sniffer ou o log do `btmon` como texto e peça uma leitura evento a evento; confira cada afirmação sobre limites e temporizações na Core Specification ou no curso do fabricante.",
      prompt:
        "Atue como engenheiro de BLE. Meu peripheral envia notificações de 100 bytes a cada 50 ms para um app Android, mas a vazão real é menor que a esperada e às vezes a conexão cai com supervision timeout. Abaixo estão os parâmetros negociados (intervalo de conexão, latência, timeout, MTU, PHY, DLE) e um trecho do log do `btmon`. Explique: (1) a vazão teórica com esses parâmetros e onde está o gargalo; (2) o que mudar no peripheral e o que depende do central; (3) por que a conexão pode estar caindo e como confirmar na captura; (4) o impacto de cada mudança no consumo. Cite em que parte da especificação cada limite aparece e avise quando não tiver certeza. Dados: (cole aqui)",
    },
    challenge:
      "Implemente um peripheral BLE com um serviço próprio (UUID de 128 bits) contendo uma característica de leitura e uma de notify que envia um contador. Rode na simulação BabbleSim do Zephyr com um central também simulado, ou num ESP32/nRF real com o app nRF Connect. Prove que as notificações só começam depois que o central escreve no CCCD, meça quantas notificações por segundo chegam com MTU padrão e com MTU maior negociado, e documente os parâmetros de conexão observados.",
    mastery: [
      "Lê uma captura BLE e identifica advertising, conexão, troca de MTU, escrita no CCCD e notificações.",
      "Calcula a vazão aproximada a partir de intervalo de conexão, MTU, PHY e pacotes por evento.",
      "Escolhe o método de pareamento adequado às capacidades de entrada e saída do dispositivo e explica o risco do Just Works.",
      "Ajusta intervalo de advertising e de conexão para um orçamento de consumo e mede o efeito.",
    ],
    selfCheck: [
      {
        question: "Por que, com o MTU padrão, uma notificação carrega no máximo 20 bytes de dados?",
        answer:
          "O ATT MTU padrão é de 23 bytes e a PDU de notificação usa 1 byte de opcode e 2 bytes de handle, sobrando 20 bytes de valor. Para enviar mais por notificação é preciso negociar um MTU maior (troca de MTU) e, para eficiência no enlace, habilitar a Data Length Extension.",
      },
      {
        question: "Qual a diferença prática entre notify e indicate?",
        answer:
          "Notify não tem confirmação na camada ATT: o servidor pode enviar várias por evento de conexão, com mais vazão. Indicate exige confirmação do cliente antes da próxima indicação, então é mais lenta, mas dá confirmação no nível da aplicação. Em ambos a camada de enlace já retransmite pacotes perdidos enquanto a conexão existe.",
      },
      {
        question: "O que é o supervision timeout e o que acontece quando ele estoura?",
        answer:
          "É o tempo máximo sem receber um pacote válido do outro lado antes de considerar a conexão perdida. Se estourar, a conexão é encerrada nos dois lados. A especificação exige que ele seja maior que (1 + latência do peripheral) × intervalo de conexão × 2; na prática se usa folga extra, senão a conexão cai com qualquer sequência curta de pacotes perdidos.",
      },
    ],
  }),

  defineTopic("lora-e-lpwan", {
    summary:
      "Modulação LoRa e seus compromissos (spreading factor, largura de banda, tempo no ar), a arquitetura LoRaWAN com ativação, classes e chaves, os planos regionais e o panorama das outras LPWAN.",
    why: "LPWAN permite sensores a quilômetros de distância rodando anos com bateria, mas cobra caro em taxa de dados e latência: um projeto que manda payload grande ou com frequência alta simplesmente não cabe. Saber calcular o tempo no ar, respeitar as regras regionais e desenhar payloads compactos é o que decide se a solução funciona e é legal de operar.",
    subtopics: [
      {
        id: "lora-e-lpwan--modulacao-css",
        text: "Modulação LoRa (chirp spread spectrum): spreading factor SF7 a SF12, largura de banda (125, 250 ou 500 kHz), coding rate e sensibilidade × taxa de dados",
      },
      {
        id: "lora-e-lpwan--tempo-no-ar-e-orcamento-de-enlace",
        text: "Tempo no ar (time on air) pela fórmula do datasheet do transceptor, efeito de cada SF, orçamento de enlace (potência, ganho de antena, sensibilidade) e consumo por mensagem",
      },
      {
        id: "lora-e-lpwan--arquitetura-lorawan",
        text: "Arquitetura LoRaWAN: dispositivo, gateway (encaminhador de pacotes), network server, join server e application server; servidores abertos como ChirpStack e The Things Stack",
      },
      {
        id: "lora-e-lpwan--ativacao-chaves-e-contadores",
        text: "Ativação OTAA × ABP, identificadores DevEUI e JoinEUI, AppKey, chaves de sessão, contadores de quadro e por que reiniciar contadores com ABP quebra a segurança",
      },
      {
        id: "lora-e-lpwan--classes-adr-e-downlink",
        text: "Classes A, B e C (janelas de recepção e consumo), ADR (adaptive data rate), confirmação de uplink e o custo de downlinks para o gateway",
      },
      {
        id: "lora-e-lpwan--planos-regionais-e-regulamentacao",
        text: "Planos regionais (Regional Parameters da LoRa Alliance): no Brasil o usual é o AU915-928, com canais e regras próprias; limites de duty cycle ou tempo de permanência por região e homologação na Anatel",
      },
      {
        id: "lora-e-lpwan--payload-compacto",
        text: "Payloads compactos: codificação binária com escala fixa, bytes por campo, decodificador (payload formatter) no servidor e versionamento",
      },
      {
        id: "lora-e-lpwan--outras-lpwan",
        text: "Outras LPWAN em panorama: LTE-M e NB-IoT (espectro licenciado, operadora, PSM e eDRX), Sigfox, Wi-SUN e LoRa ponto a ponto sem LoRaWAN",
      },
    ],
    tools: [
      "Calculadora de tempo no ar (script próprio a partir da fórmula do datasheet)",
      "ChirpStack em Docker como network server local",
      "The Things Stack (rede comunitária The Things Network) para testes",
      "Módulos baseados em transceptores LoRa (ex.: família SX126x/SX127x) com bibliotecas LoRaWAN abertas",
      "Python para decodificar e validar payloads",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "The Things Network: documentação de LoRaWAN",
        url: "https://www.thethingsnetwork.org/docs/lorawan/",
        free: true,
        lang: "en",
        note: "Explica modulação, classes, ativação, ADR e limites de uso da rede comunitária.",
      },
      {
        kind: "especificacao",
        title: "LoRa Alliance: especificação LoRaWAN e Regional Parameters",
        url: "https://lora-alliance.org/",
        free: true,
        lang: "en",
        note: "Os documentos de especificação ficam na área de recursos do site; confira a revisão vigente.",
      },
      {
        kind: "datasheet-manual",
        title: "Semtech: transceptores LoRa (datasheets com a fórmula de tempo no ar)",
        url: "https://www.semtech.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Anatel: regulamentação e certificação de produtos de radiocomunicação",
        url: "https://www.gov.br/anatel/pt-br",
        free: true,
        lang: "pt-BR",
        note: "Equipamentos de radiação restrita e homologação de produtos vendidos no Brasil.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para conferir contas e revisar o desenho de payload, mas refaça o cálculo de tempo no ar no seu próprio script com a fórmula do datasheet. Regras regionais e de uso de rede mudam: confira sempre no documento Regional Parameters vigente e na política da rede, nunca num número citado pela IA.",
      prompt:
        "Atue como engenheiro de LoRaWAN. Tenho um sensor no Brasil (plano AU915-928) que precisa enviar temperatura (resolução de 0,1 °C, faixa de -40 a 85 °C), umidade (1 %) e tensão de bateria (10 mV) a cada 15 minutos, com bateria de longa duração. Faça: (1) proponha uma codificação binária mínima, byte a byte, e o decodificador correspondente em JavaScript; (2) calcule o tempo no ar para SF7 e SF12 com 125 kHz, mostrando a fórmula usada e cada termo; (3) discuta classe, ADR e uplink confirmado para este caso; (4) diga que regras regionais eu preciso conferir no documento oficial. Marque explicitamente qualquer valor do qual não tenha certeza.",
    },
    challenge:
      "Sem hardware: escreva em Python uma calculadora de tempo no ar seguindo a fórmula do datasheet do transceptor (com preâmbulo, cabeçalho explícito, CRC e low data rate optimization) e valide-a contra uma calculadora de referência para pelo menos quatro combinações de SF e tamanho de payload. Depois projete um payload binário de no máximo 11 bytes para um sensor ambiental, escreva o codificador em C e o decodificador em JavaScript, e prove com testes que ida e volta preservam os valores. Com hardware, envie o payload por OTAA para um ChirpStack local ou para a rede comunitária, respeitando a política de uso.",
    mastery: [
      "Calcula o tempo no ar de uma mensagem e explica por que cada aumento de SF quase dobra esse tempo.",
      "Explica OTAA × ABP e o papel das chaves de sessão e dos contadores de quadro.",
      "Desenha um payload binário compacto com decodificador e versionamento.",
      "Escolhe entre LoRaWAN, NB-IoT/LTE-M e Wi-Fi para um cenário, considerando infraestrutura, consumo e regras regionais.",
    ],
    selfCheck: [
      {
        question:
          "Por que passar de SF7 para SF12 aumenta o alcance, mas pode inviabilizar o envio frequente?",
        answer:
          "Cada incremento de SF dobra a duração do símbolo (Tsym = 2^SF / BW), o que melhora a sensibilidade do receptor e portanto o alcance, mas multiplica o tempo no ar. Mais tempo no ar significa mais energia por mensagem, mais chance de colisão com outros dispositivos e esgotamento mais rápido dos limites regionais de ocupação do canal e das políticas da rede.",
      },
      {
        question: "Quando um dispositivo LoRaWAN classe A pode receber dados do servidor?",
        answer:
          "Somente logo após enviar um uplink: ele abre duas janelas curtas de recepção (RX1 e RX2) em instantes definidos depois da transmissão. Fora disso o rádio fica desligado. Por isso classe A é a de menor consumo, mas o servidor precisa esperar o próximo uplink para entregar um comando. Classes B e C abrem janelas adicionais à custa de consumo.",
      },
    ],
  }),

  defineTopic("mqtt-coap-e-protocolos-iot", {
    summary:
      "Os protocolos de aplicação mais usados em IoT: MQTT (modelo publish/subscribe, QoS, retain, LWT, sessões, MQTT 5 e controle de acesso) e CoAP sobre UDP (métodos REST, observe, transferência em blocos e DTLS).",
    why: "O protocolo de aplicação define o que acontece quando a rede falha, quem recebe cada mensagem e quanto o dispositivo gasta para falar. Escolher QoS, retain e sessão sem entender a semântica leva a duplicatas, comandos perdidos ou estado fantasma no painel. Saber configurar um broker com autenticação e ACL é parte do trabalho, não detalhe de infraestrutura.",
    subtopics: [
      {
        id: "mqtt-coap-e-protocolos-iot--modelo-pub-sub-e-topicos",
        text: "Modelo publish/subscribe com broker; desenho de tópicos hierárquicos (`empresa/site/dispositivo/telemetria`), curingas `+` e `#`, tópicos `$SYS` e o que não pôr no tópico",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--qos-0-1-2",
        text: "QoS 0, 1 e 2: no máximo uma vez, pelo menos uma vez (PUBACK) e exatamente uma vez (PUBREC, PUBREL, PUBCOMP); QoS efetivo é o menor entre publicação e assinatura, e vale por salto",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--retain-lwt-e-keepalive",
        text: "Mensagens retidas (retain) para estado atual, Last Will and Testament para presença (com retain no tópico de status), keepalive e PINGREQ/PINGRESP",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--sessoes-persistentes",
        text: "Sessões: clean session (3.1.1) e clean start com session expiry interval (MQTT 5), assinaturas e mensagens QoS 1/2 guardadas para clientes offline, client id estável",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--mqtt-5-propriedades",
        text: "MQTT 5: reason codes, user properties, message expiry, topic alias, shared subscriptions (`$share/grupo/tópico`), request/response com response topic e correlation data",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--broker-autenticacao-e-acl",
        text: "Broker em produção: Mosquitto com `listener`, `allow_anonymous false`, arquivo de senhas, ACL por usuário e padrões (`%c`, `%u`), TLS e limites de mensagens e conexões",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--coap-rfc-7252",
        text: "CoAP (RFC 7252) sobre UDP: mensagens CON, NON, ACK e RST, message id e token, métodos GET/POST/PUT/DELETE, códigos de resposta, opções e porta 5683",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--coap-observe-blocos-e-dtls",
        text: "CoAP avançado: observe (RFC 7641) para assinaturas, transferência em blocos (RFC 7959) para payloads grandes, DTLS na porta 5684 e o panorama do LwM2M para gestão de dispositivos",
      },
      {
        id: "mqtt-coap-e-protocolos-iot--serializacao-e-comparacao",
        text: "Serialização (JSON, CBOR RFC 8949, Protocol Buffers) e comparação com HTTP/REST e WebSocket: overhead, consumo, NAT e conexões mantidas abertas",
      },
    ],
    tools: [
      "Eclipse Mosquitto em Docker (`mosquitto`, `mosquitto_pub`, `mosquitto_sub`, `mosquitto_passwd`)",
      "Python com paho-mqtt e aiocoap",
      "libcoap (`coap-client`) para testar servidores CoAP",
      "MQTT Explorer para visualizar a árvore de tópicos",
      "Wireshark (dissectores MQTT e CoAP)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "OASIS: MQTT Version 5.0",
        url: "https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "OASIS: MQTT Version 3.1.1",
        url: "https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/mqtt-v3.1.1.html",
        free: true,
        lang: "en",
        note: "Ainda muito usada por bibliotecas de MCU; vale comparar com a 5.0.",
      },
      {
        kind: "documentacao",
        title: "Eclipse Mosquitto: documentação e manual do mosquitto.conf",
        url: "https://mosquitto.org/documentation/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 7252: The Constrained Application Protocol (CoAP)",
        url: "https://www.rfc-editor.org/rfc/rfc7252",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 7641: Observing Resources in CoAP",
        url: "https://www.rfc-editor.org/rfc/rfc7641",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para revisar desenho de tópicos, ACL e escolhas de QoS, e para gerar casos de teste de borda. Valide cada afirmação sobre comportamento do protocolo na especificação OASIS ou na RFC e no seu broker local: o comportamento de sessão e retain varia entre 3.1.1 e 5, e a IA mistura os dois.",
      prompt:
        "Atue como arquiteto de mensageria IoT. Vou usar MQTT 5 com Mosquitto para 200 dispositivos que enviam telemetria a cada minuto e recebem comandos. Abaixo estão minha árvore de tópicos, minha ACL e as configurações de QoS, retain, LWT e sessão de cada fluxo. Revise e responda: (1) há fluxo em que retain ou QoS escolhido causa estado fantasma ou duplicata perigosa? (2) a ACL impede que um dispositivo leia ou publique em tópicos de outro? (3) comandos enviados com o dispositivo offline serão entregues, perdidos ou entregues tarde demais, e como usar message expiry; (4) onde CoAP com observe seria melhor que MQTT. Indique a seção da especificação que embasa cada resposta. Dados: (cole aqui)",
    },
    challenge:
      "Suba o Mosquitto em Docker com `allow_anonymous false`, arquivo de senhas e uma ACL em que cada dispositivo só publica em `dev/<seu-id>/#` e só lê `cmd/<seu-id>`. Com scripts Python (paho-mqtt), demonstre e registre em log: QoS 1 com duplicata após derrubar a conexão antes do PUBACK; mensagem retida recebida por um assinante novo; LWT publicado ao matar o processo do cliente sem DISCONNECT; sessão persistente recebendo comandos enviados enquanto o cliente estava offline; e uma publicação negada pela ACL. Capture o tráfego com Wireshark. Não use broker público.",
    mastery: [
      "Explica o fluxo de pacotes de QoS 1 e 2 e quando cada um gera duplicata ou atraso.",
      "Configura um broker com autenticação, ACL por cliente e TLS, e prova o bloqueio com um teste.",
      "Usa retain e LWT juntos para publicar presença confiável de dispositivos.",
      "Implementa um cliente CoAP com observe e explica a diferença entre mensagens CON e NON.",
      "Justifica a escolha entre MQTT, CoAP e HTTP para um cenário de rede e energia dado.",
    ],
    selfCheck: [
      {
        question:
          "Um dispositivo publica com QoS 2, mas o assinante se inscreveu com QoS 0. Qual QoS o assinante recebe e por quê?",
        answer:
          "Recebe QoS 0. O QoS é negociado por salto: entre publicador e broker vale o QoS da publicação; entre broker e assinante vale o menor entre o QoS da mensagem e o QoS máximo pedido na assinatura. Não existe garantia fim a fim de exatamente uma vez se algum salto usa QoS menor.",
      },
      {
        question: "Para que serve combinar LWT com retain num tópico de status?",
        answer:
          "Ao conectar, o dispositivo publica `online` com retain no tópico de status e registra um LWT `offline` também com retain. Se ele cair sem enviar DISCONNECT (perda de energia, queda de rede detectada pelo keepalive), o broker publica o LWT. Como as duas mensagens são retidas, qualquer assinante que chegue depois recebe imediatamente o último estado conhecido.",
      },
      {
        question: "Como o CoAP consegue confiabilidade usando UDP?",
        answer:
          "Mensagens confirmáveis (CON) exigem um ACK com o mesmo message id; sem ACK, o remetente retransmite com backoff exponencial até um limite. O message id também permite descartar duplicatas, e o token casa respostas com requisições. Mensagens NON não são confirmadas e servem para dados periódicos em que perder uma amostra é aceitável.",
      },
    ],
  }),

  defineTopic("tls-e-certificados-em-dispositivos", {
    summary:
      "TLS em hardware limitado: o handshake e seu custo de memória e tempo, cadeias de certificados X.509, validação de hora, autenticação mútua, armazenamento seguro de chaves e rotação de certificados ao longo da vida do produto.",
    why: "Quase todo dispositivo conectado fala com a nuvem por TLS, e os erros típicos são graves e silenciosos: verificação de certificado desligada para o protótipo funcionar, chave privada igual em todos os aparelhos, certificado que expira com a frota em campo ou dispositivo que não valida nada porque não sabe que horas são. Entender o mecanismo permite fazer a escolha segura caber na RAM e no orçamento de energia.",
    subtopics: [
      {
        id: "tls-e-certificados-em-dispositivos--handshake-tls-12-e-13",
        text: "Handshake TLS 1.2 × TLS 1.3 (RFC 8446): troca de chaves ECDHE, autenticação por certificado, cifras AEAD (AES-GCM, ChaCha20-Poly1305), SNI e verificação do nome do servidor",
      },
      {
        id: "tls-e-certificados-em-dispositivos--custo-de-memoria-e-tempo",
        text: "Custo no MCU: RAM para buffers de registro (até 16 KB por direção sem negociação), extensões de tamanho de fragmento, ECC × RSA, aceleradores de hardware e tempo de handshake medido",
      },
      {
        id: "tls-e-certificados-em-dispositivos--cadeia-de-certificados-x509",
        text: "Cadeia X.509 (RFC 5280): raiz, intermediária e folha, campos de validade, SAN, uso de chave, qual CA embarcar no dispositivo e o risco de fixar só a folha (pinning)",
      },
      {
        id: "tls-e-certificados-em-dispositivos--validacao-de-hora",
        text: "Validação de hora: certificados têm início e fim de validade, então o dispositivo precisa de hora confiável (RTC com bateria, SNTP) e de uma política para o primeiro boot sem hora",
      },
      {
        id: "tls-e-certificados-em-dispositivos--mtls-e-identidade",
        text: "TLS mútuo (mTLS): certificado e chave por dispositivo, geração da chave no próprio dispositivo com CSR, provisionamento na fábrica e alternativa com PSK",
      },
      {
        id: "tls-e-certificados-em-dispositivos--armazenamento-de-chaves",
        text: "Armazenamento de chaves: elemento seguro externo, TrustZone/TF-M, periféricos de assinatura com chave em eFuse, criptografia de flash e por que a chave nunca deve sair do dispositivo",
      },
      {
        id: "tls-e-certificados-em-dispositivos--bibliotecas-tls",
        text: "Bibliotecas TLS para MCU (Mbed TLS e wolfSSL como exemplos): configuração mínima de cifras, desligar o que não usa, retomada de sessão e integração com a pilha de rede",
      },
      {
        id: "tls-e-certificados-em-dispositivos--rotacao-e-revogacao",
        text: "Rotação e revogação: renovação de certificado de dispositivo e troca da CA confiável via atualização, certificados de vida curta, limites de CRL/OCSP em dispositivos",
      },
    ],
    tools: [
      "OpenSSL (`openssl req`, `openssl x509`, `openssl s_client`, `openssl verify`)",
      "Mbed TLS (programas de exemplo `ssl_client2`/`ssl_server2` no PC)",
      "Mosquitto com listener TLS em Docker",
      "Wireshark (com arquivo de chaves de sessão para decifrar capturas de teste)",
      "ESP-IDF (`esp-tls`) ou Zephyr (sockets TLS) no dispositivo",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3",
        url: "https://www.rfc-editor.org/rfc/rfc8446",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 5280: perfil de certificados X.509 e CRL",
        url: "https://www.rfc-editor.org/rfc/rfc5280",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Mbed TLS: documentação oficial",
        url: "https://mbed-tls.readthedocs.io/",
        free: true,
        lang: "en",
        note: "Inclui guias de redução de RAM e de configuração mínima.",
      },
      {
        kind: "documentacao",
        title: "OpenSSL: documentação",
        url: "https://www.openssl.org/docs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para explicar erros de handshake e revisar sua cadeia de comandos OpenSSL, mas teste tudo localmente: `openssl s_client` e `openssl verify` dizem a verdade. Nunca cole chaves privadas reais num chat. Desconfie de sugestões que desligam verificação (`verify none`, `insecure`) para resolver erro: elas eliminam a segurança.",
      prompt:
        "Atue como engenheiro de segurança de dispositivos. Meu ESP32 conecta por mTLS a um broker MQTT e o handshake falha. Abaixo estão: a saída de `openssl s_client -connect broker:8883 -CAfile ca.pem -cert dev.pem -key dev.key` (com a chave omitida), a saída de `openssl x509 -text -noout` do certificado do servidor e do dispositivo (sem chaves) e o log de erro do dispositivo. Diagnostique: (1) se a cadeia está completa e qual CA o dispositivo precisa ter; (2) problemas de nome (SAN) ou de uso de chave; (3) se a hora do dispositivo pode estar invalidando o certificado; (4) quanta RAM o handshake deve exigir com essa configuração e como reduzir sem enfraquecer. Não proponha desligar a verificação. Dados: (cole aqui)",
    },
    challenge:
      "Com OpenSSL, crie uma CA raiz, uma CA intermediária, um certificado de servidor com SAN `localhost` e certificados de dois dispositivos. Configure o Mosquitto em Docker com `cafile`, `certfile`, `keyfile` e `require_certificate true`, e conecte com `mosquitto_pub` usando o certificado do dispositivo. Prove com logs quatro falhas esperadas: cliente sem certificado, certificado assinado por outra CA, nome de servidor errado e certificado expirado (emita um com validade já vencida). Depois meça o tempo e o pico de memória de um handshake com o `ssl_client2` do Mbed TLS no PC, comparando chave ECC P-256 e RSA 2048.",
    mastery: [
      "Monta e verifica uma cadeia de certificados completa com OpenSSL e explica cada campo relevante.",
      "Configura mTLS de ponta a ponta e demonstra que conexões sem certificado válido são recusadas.",
      "Explica por que o dispositivo precisa de hora confiável e define a política de primeiro boot.",
      "Propõe onde guardar a chave privada do dispositivo e como rotacionar certificados e a CA durante a vida do produto.",
    ],
    selfCheck: [
      {
        question:
          "Por que desligar a verificação do certificado do servidor no dispositivo é grave, mesmo com a conexão cifrada?",
        answer:
          "Porque a cifra só protege contra quem escuta passivamente. Sem verificar a cadeia e o nome do servidor, qualquer um no caminho (Wi-Fi falso, DNS adulterado) pode se passar pelo servidor, fazer o handshake com o próprio certificado e ler ou alterar todo o tráfego, inclusive comandos e atualizações.",
      },
      {
        question:
          "Qual o problema de embarcar no dispositivo só o certificado folha do servidor (pinning da folha)?",
        answer:
          "Quando o certificado do servidor for renovado, o que acontece com frequência, todos os dispositivos deixam de conectar até receberem uma atualização, que por sua vez pode depender da conexão. Embarcar a CA raiz ou intermediária, ou fixar a chave pública com um plano de troca, permite renovar o certificado do servidor sem quebrar a frota.",
      },
      {
        question:
          "Por que um handshake TLS pode exigir dezenas de kilobytes de RAM num MCU e como reduzir?",
        answer:
          "Os buffers de registro TLS podem chegar a cerca de 16 KB por direção, além da cadeia de certificados recebida e do estado criptográfico. Dá para reduzir negociando registros menores (extensão de tamanho máximo de fragmento ou limite de tamanho de registro, se o servidor suportar), usando ECC em vez de RSA, limitando as cifras habilitadas e mantendo cadeias curtas.",
      },
    ],
  }),
];
