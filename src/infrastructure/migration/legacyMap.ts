// Gerado à mão a partir de docs/pipeline/migracao/legacy-map.json (03 §3.3).
// O teste legacyMap.test.ts garante que este arquivo e o JSON não divergem.
import type { SubtopicId, TopicId } from "@/domain/ids";

export const V1_PACE_DEFAULT = 20;
export const ORPHAN_PREFIX = "v1:";
export const LEGACY_CHECKLIST = ["ats1", "ats2", "ats3", "ats4", "ats5", "ats6", "ats7"] as const;

export const LEGACY_TOPICS: ReadonlyMap<string, { topicId: TopicId; count: number }> = new Map([
  ["t1", { topicId: "estruturas-de-dados-e-memoria", count: 5 }],
  ["t2", { topicId: "linux-e-terminal", count: 5 }],
  ["t3", { topicId: "git-e-github", count: 5 }],
  ["t4", { topicId: "apis-e-bancos-de-dados", count: 5 }],
  ["t5", { topicId: "ingles-tecnico-e-datasheets", count: 5 }],
  ["t6", { topicId: "eletronica-essencial-para-firmware", count: 6 }],
  ["t7", { topicId: "arquitetura-de-computadores-e-mcus", count: 6 }],
  ["t8", { topicId: "instrumentacao-e-diagnostico", count: 5 }],
  ["t9", { topicId: "esquematicos-e-pcb-kicad", count: 5 }],
  ["t10", { topicId: "c-para-embarcados", count: 6 }],
  ["t11", { topicId: "cpp-embarcado-e-rust", count: 5 }],
  ["t12", { topicId: "microcontroladores-na-pratica", count: 6 }],
  ["t13", { topicId: "protocolos-de-comunicacao-embarcada", count: 5 }],
  ["t14", { topicId: "rtos-freertos-e-zephyr", count: 6 }],
  ["t15", { topicId: "conectividade-iot-e-telemetria", count: 5 }],
  ["t16", { topicId: "embedded-linux", count: 5 }],
  ["t17", { topicId: "debug-profissional", count: 5 }],
  ["t18", { topicId: "ia-como-copiloto-de-engenharia", count: 5 }],
  ["t19", { topicId: "integracao-de-ia-e-automacao", count: 5 }],
  ["t20", { topicId: "edge-ai-e-tinyml", count: 5 }],
  ["t21", { topicId: "portfolio-prova-de-trabalho", count: 5 }],
  ["t22", { topicId: "curriculo-ats-e-linkedin", count: 5 }],
  ["t23", { topicId: "simulacao-de-entrevistas", count: 5 }],
]);

/** Índice do array = posição do subtópico na v1. */
export const LEGACY_SUBTOPICS: ReadonlyMap<
  string,
  readonly { topicId: TopicId; subtopicId: SubtopicId }[]
> = new Map([
  [
    "t1",
    [
      {
        topicId: "estruturas-de-dados-e-memoria",
        subtopicId: "estruturas-de-dados-e-memoria--sistemas-numericos",
      },
      {
        topicId: "estruturas-de-dados-e-memoria",
        subtopicId: "estruturas-de-dados-e-memoria--complemento-de-dois-e-overflow",
      },
      {
        topicId: "estruturas-de-dados-e-memoria",
        subtopicId: "estruturas-de-dados-e-memoria--stack-heap-e-fragmentacao",
      },
      {
        topicId: "estruturas-de-dados-e-memoria",
        subtopicId: "estruturas-de-dados-e-memoria--estruturas-essenciais",
      },
      {
        topicId: "estruturas-de-dados-e-memoria",
        subtopicId: "estruturas-de-dados-e-memoria--complexidade-big-o",
      },
    ],
  ],
  [
    "t2",
    [
      { topicId: "linux-e-terminal", subtopicId: "linux-e-terminal--hierarquia-e-permissoes" },
      { topicId: "linux-e-terminal", subtopicId: "linux-e-terminal--processos-e-systemd" },
      { topicId: "linux-e-terminal", subtopicId: "linux-e-terminal--bash-scripting" },
      { topicId: "linux-e-terminal", subtopicId: "linux-e-terminal--ssh-e-acesso-remoto" },
      { topicId: "linux-e-terminal", subtopicId: "linux-e-terminal--redes-na-pratica" },
    ],
  ],
  [
    "t3",
    [
      { topicId: "git-e-github", subtopicId: "git-e-github--fluxo-diario" },
      { topicId: "git-e-github", subtopicId: "git-e-github--branches-e-pull-requests" },
      { topicId: "git-e-github", subtopicId: "git-e-github--conventional-commits-e-semver" },
      { topicId: "git-e-github", subtopicId: "git-e-github--gitignore-por-tipo-de-projeto" },
      { topicId: "git-e-github", subtopicId: "git-e-github--github-actions-ci" },
    ],
  ],
  [
    "t4",
    [
      { topicId: "apis-e-bancos-de-dados", subtopicId: "apis-e-bancos-de-dados--http-e-rest" },
      {
        topicId: "apis-e-bancos-de-dados",
        subtopicId: "apis-e-bancos-de-dados--websockets-e-mqtt",
      },
      {
        topicId: "apis-e-bancos-de-dados",
        subtopicId: "apis-e-bancos-de-dados--serializacao-json-e-protobuf",
      },
      { topicId: "apis-e-bancos-de-dados", subtopicId: "apis-e-bancos-de-dados--sql-essencial" },
      {
        topicId: "apis-e-bancos-de-dados",
        subtopicId: "apis-e-bancos-de-dados--api-de-telemetria",
      },
    ],
  ],
  [
    "t5",
    [
      {
        topicId: "ingles-tecnico-e-datasheets",
        subtopicId: "ingles-tecnico-e-datasheets--anatomia-de-um-datasheet",
      },
      {
        topicId: "ingles-tecnico-e-datasheets",
        subtopicId: "ingles-tecnico-e-datasheets--datasheet-x-reference-manual",
      },
      {
        topicId: "ingles-tecnico-e-datasheets",
        subtopicId: "ingles-tecnico-e-datasheets--diagramas-de-tempo",
      },
      {
        topicId: "ingles-tecnico-e-datasheets",
        subtopicId: "ingles-tecnico-e-datasheets--erratas",
      },
      {
        topicId: "ingles-tecnico-e-datasheets",
        subtopicId: "ingles-tecnico-e-datasheets--vocabulario-tecnico-em-ingles",
      },
    ],
  ],
  [
    "t6",
    [
      {
        topicId: "eletronica-essencial-para-firmware",
        subtopicId: "eletronica-essencial-para-firmware--ohm-kirchhoff-e-divisores",
      },
      {
        topicId: "eletronica-essencial-para-firmware",
        subtopicId: "eletronica-essencial-para-firmware--pull-up-pull-down-e-debounce",
      },
      {
        topicId: "eletronica-essencial-para-firmware",
        subtopicId: "eletronica-essencial-para-firmware--desacoplamento-e-filtro-rc",
      },
      {
        topicId: "eletronica-essencial-para-firmware",
        subtopicId: "eletronica-essencial-para-firmware--transistores-como-chave",
      },
      {
        topicId: "eletronica-essencial-para-firmware",
        subtopicId: "eletronica-essencial-para-firmware--diodos-de-protecao-e-niveis-logicos",
      },
      {
        topicId: "eletronica-essencial-para-firmware",
        subtopicId: "eletronica-essencial-para-firmware--adc-dac-e-pwm",
      },
    ],
  ],
  [
    "t7",
    [
      {
        topicId: "arquitetura-de-computadores-e-mcus",
        subtopicId: "arquitetura-de-computadores-e-mcus--harvard-von-neumann-e-registradores",
      },
      {
        topicId: "arquitetura-de-computadores-e-mcus",
        subtopicId: "arquitetura-de-computadores-e-mcus--mapa-de-memoria",
      },
      {
        topicId: "arquitetura-de-computadores-e-mcus",
        subtopicId: "arquitetura-de-computadores-e-mcus--endianness",
      },
      {
        topicId: "arquitetura-de-computadores-e-mcus",
        subtopicId: "arquitetura-de-computadores-e-mcus--interrupcoes-e-nvic",
      },
      {
        topicId: "arquitetura-de-computadores-e-mcus",
        subtopicId: "arquitetura-de-computadores-e-mcus--dma",
      },
      {
        topicId: "arquitetura-de-computadores-e-mcus",
        subtopicId: "arquitetura-de-computadores-e-mcus--clock-e-baixo-consumo",
      },
    ],
  ],
  [
    "t8",
    [
      {
        topicId: "instrumentacao-e-diagnostico",
        subtopicId: "instrumentacao-e-diagnostico--multimetro",
      },
      {
        topicId: "instrumentacao-e-diagnostico",
        subtopicId: "instrumentacao-e-diagnostico--fonte-com-limite-de-corrente",
      },
      {
        topicId: "instrumentacao-e-diagnostico",
        subtopicId: "instrumentacao-e-diagnostico--analisador-logico",
      },
      {
        topicId: "instrumentacao-e-diagnostico",
        subtopicId: "instrumentacao-e-diagnostico--osciloscopio",
      },
      {
        topicId: "instrumentacao-e-diagnostico",
        subtopicId: "instrumentacao-e-diagnostico--soldagem-basica-e-esd",
      },
    ],
  ],
  [
    "t9",
    [
      {
        topicId: "esquematicos-e-pcb-kicad",
        subtopicId: "esquematicos-e-pcb-kicad--leitura-de-esquematicos",
      },
      {
        topicId: "esquematicos-e-pcb-kicad",
        subtopicId: "esquematicos-e-pcb-kicad--esquematico-no-kicad-e-erc",
      },
      {
        topicId: "esquematicos-e-pcb-kicad",
        subtopicId: "esquematicos-e-pcb-kicad--footprints-e-encapsulamentos-smd",
      },
      {
        topicId: "esquematicos-e-pcb-kicad",
        subtopicId: "esquematicos-e-pcb-kicad--layout-2-camadas",
      },
      {
        topicId: "esquematicos-e-pcb-kicad",
        subtopicId: "esquematicos-e-pcb-kicad--drc-gerber-e-bom",
      },
    ],
  ],
  [
    "t10",
    [
      { topicId: "c-para-embarcados", subtopicId: "c-para-embarcados--tipos-de-tamanho-fixo" },
      { topicId: "c-para-embarcados", subtopicId: "c-para-embarcados--operadores-bitwise" },
      { topicId: "c-para-embarcados", subtopicId: "c-para-embarcados--ponteiros-e-callbacks" },
      { topicId: "c-para-embarcados", subtopicId: "c-para-embarcados--volatile-static-extern" },
      {
        topicId: "c-para-embarcados",
        subtopicId: "c-para-embarcados--structs-unions-e-alinhamento",
      },
      {
        topicId: "c-para-embarcados",
        subtopicId: "c-para-embarcados--boas-praticas-sem-malloc-e-fsm",
      },
    ],
  ],
  [
    "t11",
    [
      { topicId: "cpp-embarcado-e-rust", subtopicId: "cpp-embarcado-e-rust--cpp-classes-e-raii" },
      {
        topicId: "cpp-embarcado-e-rust",
        subtopicId: "cpp-embarcado-e-rust--abstracoes-de-custo-zero",
      },
      { topicId: "cpp-embarcado-e-rust", subtopicId: "cpp-embarcado-e-rust--footprint-c-x-cpp" },
      {
        topicId: "cpp-embarcado-e-rust",
        subtopicId: "cpp-embarcado-e-rust--rust-no-std-ownership",
      },
      {
        topicId: "cpp-embarcado-e-rust",
        subtopicId: "cpp-embarcado-e-rust--ecossistema-rust-embarcado",
      },
    ],
  ],
  [
    "t12",
    [
      {
        topicId: "microcontroladores-na-pratica",
        subtopicId: "microcontroladores-na-pratica--ambiente-profissional",
      },
      {
        topicId: "microcontroladores-na-pratica",
        subtopicId: "microcontroladores-na-pratica--gpio-exti-e-timers",
      },
      {
        topicId: "microcontroladores-na-pratica",
        subtopicId: "microcontroladores-na-pratica--pwm-e-adc",
      },
      {
        topicId: "microcontroladores-na-pratica",
        subtopicId: "microcontroladores-na-pratica--watchdog",
      },
      {
        topicId: "microcontroladores-na-pratica",
        subtopicId: "microcontroladores-na-pratica--armazenamento-nao-volatil",
      },
      {
        topicId: "microcontroladores-na-pratica",
        subtopicId: "microcontroladores-na-pratica--simulacao-sem-hardware",
      },
    ],
  ],
  [
    "t13",
    [
      {
        topicId: "protocolos-de-comunicacao-embarcada",
        subtopicId: "protocolos-de-comunicacao-embarcada--uart",
      },
      {
        topicId: "protocolos-de-comunicacao-embarcada",
        subtopicId: "protocolos-de-comunicacao-embarcada--i2c",
      },
      {
        topicId: "protocolos-de-comunicacao-embarcada",
        subtopicId: "protocolos-de-comunicacao-embarcada--spi",
      },
      {
        topicId: "protocolos-de-comunicacao-embarcada",
        subtopicId: "protocolos-de-comunicacao-embarcada--debug-de-barramento",
      },
      {
        topicId: "protocolos-de-comunicacao-embarcada",
        subtopicId: "protocolos-de-comunicacao-embarcada--rs485-modbus-e-can",
      },
    ],
  ],
  [
    "t14",
    [
      {
        topicId: "rtos-freertos-e-zephyr",
        subtopicId: "rtos-freertos-e-zephyr--tempo-real-e-escalonador",
      },
      {
        topicId: "rtos-freertos-e-zephyr",
        subtopicId: "rtos-freertos-e-zephyr--tasks-estados-e-stack",
      },
      {
        topicId: "rtos-freertos-e-zephyr",
        subtopicId: "rtos-freertos-e-zephyr--filas-e-notificacoes",
      },
      {
        topicId: "rtos-freertos-e-zephyr",
        subtopicId: "rtos-freertos-e-zephyr--semaforos-e-mutexes",
      },
      {
        topicId: "rtos-freertos-e-zephyr",
        subtopicId: "rtos-freertos-e-zephyr--boas-praticas-em-isr",
      },
      {
        topicId: "rtos-freertos-e-zephyr",
        subtopicId: "rtos-freertos-e-zephyr--stack-overflow-deadlock-e-zephyr",
      },
    ],
  ],
  [
    "t15",
    [
      {
        topicId: "conectividade-iot-e-telemetria",
        subtopicId: "conectividade-iot-e-telemetria--wifi-reconexao-e-provisionamento",
      },
      {
        topicId: "conectividade-iot-e-telemetria",
        subtopicId: "conectividade-iot-e-telemetria--ble-gap-gatt",
      },
      {
        topicId: "conectividade-iot-e-telemetria",
        subtopicId: "conectividade-iot-e-telemetria--lpwan-lora",
      },
      {
        topicId: "conectividade-iot-e-telemetria",
        subtopicId: "conectividade-iot-e-telemetria--mqtt-sobre-tls",
      },
      {
        topicId: "conectividade-iot-e-telemetria",
        subtopicId: "conectividade-iot-e-telemetria--resiliencia-offline",
      },
    ],
  ],
  [
    "t16",
    [
      { topicId: "embedded-linux", subtopicId: "embedded-linux--quatro-pilares" },
      { topicId: "embedded-linux", subtopicId: "embedded-linux--compilacao-cruzada" },
      { topicId: "embedded-linux", subtopicId: "embedded-linux--device-tree" },
      { topicId: "embedded-linux", subtopicId: "embedded-linux--hardware-em-user-space" },
      { topicId: "embedded-linux", subtopicId: "embedded-linux--buildroot-e-yocto-introducao" },
    ],
  ],
  [
    "t17",
    [
      { topicId: "debug-profissional", subtopicId: "debug-profissional--swd-jtag-e-gdb" },
      { topicId: "testes-de-firmware", subtopicId: "testes-de-firmware--testes-unitarios-no-host" },
      { topicId: "bootloaders-e-ota", subtopicId: "bootloaders-e-ota--bootloader-e-particoes" },
      { topicId: "bootloaders-e-ota", subtopicId: "bootloaders-e-ota--ota-segura-com-rollback" },
      {
        topicId: "seguranca-de-firmware",
        subtopicId: "seguranca-de-firmware--secure-boot-e-criptografia-de-flash",
      },
    ],
  ],
  [
    "t18",
    [
      {
        topicId: "ia-como-copiloto-de-engenharia",
        subtopicId: "ia-como-copiloto-de-engenharia--engenharia-de-contexto",
      },
      {
        topicId: "ia-como-copiloto-de-engenharia",
        subtopicId: "ia-como-copiloto-de-engenharia--extracao-de-tabelas-de-registradores",
      },
      {
        topicId: "ia-como-copiloto-de-engenharia",
        subtopicId: "ia-como-copiloto-de-engenharia--boilerplate-com-revisao",
      },
      {
        topicId: "ia-como-copiloto-de-engenharia",
        subtopicId: "ia-como-copiloto-de-engenharia--agentes-com-testes-como-juiz",
      },
      {
        topicId: "ia-como-copiloto-de-engenharia",
        subtopicId: "ia-como-copiloto-de-engenharia--alucinacoes-comuns",
      },
    ],
  ],
  [
    "t19",
    [
      {
        topicId: "integracao-de-ia-e-automacao",
        subtopicId: "integracao-de-ia-e-automacao--saidas-estruturadas",
      },
      {
        topicId: "integracao-de-ia-e-automacao",
        subtopicId: "integracao-de-ia-e-automacao--rag-em-manuais-e-logs",
      },
      {
        topicId: "integracao-de-ia-e-automacao",
        subtopicId: "integracao-de-ia-e-automacao--alertas-a-partir-de-series-temporais",
      },
      {
        topicId: "integracao-de-ia-e-automacao",
        subtopicId: "integracao-de-ia-e-automacao--custos-latencia-e-fallback",
      },
      {
        topicId: "integracao-de-ia-e-automacao",
        subtopicId: "integracao-de-ia-e-automacao--avaliacoes-evals",
      },
    ],
  ],
  [
    "t20",
    [
      { topicId: "edge-ai-e-tinyml", subtopicId: "edge-ai-e-tinyml--ml-aplicado-a-sinais" },
      { topicId: "edge-ai-e-tinyml", subtopicId: "edge-ai-e-tinyml--quantizacao-e-pruning" },
      { topicId: "edge-ai-e-tinyml", subtopicId: "edge-ai-e-tinyml--tinyml-em-mcus" },
      {
        topicId: "edge-ai-e-tinyml",
        subtopicId: "edge-ai-e-tinyml--medicao-de-latencia-memoria-e-energia",
      },
      { topicId: "edge-ai-e-tinyml", subtopicId: "edge-ai-e-tinyml--visao-na-borda-panorama" },
    ],
  ],
  [
    "t21",
    [
      {
        topicId: "portfolio-prova-de-trabalho",
        subtopicId: "portfolio-prova-de-trabalho--readme-de-engenharia",
      },
      {
        topicId: "portfolio-prova-de-trabalho",
        subtopicId: "portfolio-prova-de-trabalho--demonstracao-visual",
      },
      {
        topicId: "portfolio-prova-de-trabalho",
        subtopicId: "portfolio-prova-de-trabalho--trade-offs-documentados",
      },
      {
        topicId: "portfolio-prova-de-trabalho",
        subtopicId: "portfolio-prova-de-trabalho--codigo-limpo-ci-e-licenca",
      },
      {
        topicId: "portfolio-prova-de-trabalho",
        subtopicId: "portfolio-prova-de-trabalho--repositorios-fixados",
      },
    ],
  ],
  [
    "t22",
    [
      {
        topicId: "curriculo-ats-e-linkedin",
        subtopicId: "curriculo-ats-e-linkedin--curriculo-uma-pagina",
      },
      {
        topicId: "curriculo-ats-e-linkedin",
        subtopicId: "curriculo-ats-e-linkedin--formula-dos-bullets",
      },
      {
        topicId: "curriculo-ats-e-linkedin",
        subtopicId: "curriculo-ats-e-linkedin--headline-do-linkedin",
      },
      {
        topicId: "curriculo-ats-e-linkedin",
        subtopicId: "curriculo-ats-e-linkedin--posts-tecnicos",
      },
      {
        topicId: "curriculo-ats-e-linkedin",
        subtopicId: "curriculo-ats-e-linkedin--estrategia-de-candidatura",
      },
    ],
  ],
  [
    "t23",
    [
      {
        topicId: "simulacao-de-entrevistas",
        subtopicId: "simulacao-de-entrevistas--live-coding-em-c",
      },
      {
        topicId: "simulacao-de-entrevistas",
        subtopicId: "simulacao-de-entrevistas--cenarios-de-troubleshooting",
      },
      {
        topicId: "simulacao-de-entrevistas",
        subtopicId: "simulacao-de-entrevistas--system-design-iot",
      },
      {
        topicId: "simulacao-de-entrevistas",
        subtopicId: "simulacao-de-entrevistas--storytelling-star",
      },
      {
        topicId: "simulacao-de-entrevistas",
        subtopicId: "simulacao-de-entrevistas--perguntas-ao-entrevistador",
      },
    ],
  ],
]);
