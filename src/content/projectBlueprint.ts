// Lista fechada de projetos (02 §5.5). O corpo de cada projeto fica em projects.ts.

import type { ProjectLevel } from "@/domain/content";
import type { PhaseId, ProjectId, TopicId } from "@/domain/ids";

export interface ProjectBlueprint {
  id: ProjectId;
  order: number;
  level: ProjectLevel;
  title: string;
  phaseIds: PhaseId[];
  topicIds: TopicId[];
  hours: number;
  legacyIndex?: 1 | 2 | 3 | 4 | 5;
}

export const PROJECT_BLUEPRINT: readonly ProjectBlueprint[] = [
  {
    id: "p01-blink-profissional-e-cli-serial",
    order: 1,
    level: "iniciante",
    title: "Blink profissional: timer por hardware, sem `delay`, e CLI serial",
    phaseIds: ["fase-3", "fase-4"],
    topicIds: ["c-para-embarcados", "microcontroladores-na-pratica"],
    hours: 10,
  },
  {
    id: "p02-controlador-ambiental-fsm",
    order: 2,
    level: "iniciante",
    title: "Controlador ambiental bare-metal com máquina de estados",
    phaseIds: ["fase-4"],
    topicIds: ["arquitetura-de-firmware", "sensores-e-atuadores"],
    hours: 20,
    legacyIndex: 1,
  },
  {
    id: "p03-driver-i2c-spi-do-zero",
    order: 3,
    level: "intermediario",
    title: "Driver I2C/SPI do zero + diagnóstico no analisador lógico",
    phaseIds: ["fase-4"],
    topicIds: ["protocolos-de-comunicacao-embarcada", "testes-de-firmware"],
    hours: 25,
    legacyIndex: 2,
  },
  {
    id: "p04-bancada-automatizada-python",
    order: 4,
    level: "intermediario",
    title: "Bancada automatizada em Python (pyserial, coleta, gráficos, relatório)",
    phaseIds: ["fase-1", "fase-2", "fase-3", "fase-4"],
    topicIds: ["python-para-engenharia", "instrumentacao-e-diagnostico"],
    hours: 15,
  },
  {
    id: "p05-placa-de-sensores-kicad",
    order: 5,
    level: "intermediario",
    title: "Placa de sensores em KiCad (regulador, proteção, conector, DRC, Gerber)",
    phaseIds: ["fase-2", "fase-5"],
    topicIds: ["esquematicos-e-pcb-kicad", "fontes-de-alimentacao-e-potencia"],
    hours: 30,
  },
  {
    id: "p06-controle-pid-de-motor",
    order: 6,
    level: "intermediario",
    title: "Controle PID de velocidade de motor DC com encoder",
    phaseIds: ["fase-5"],
    topicIds: ["controle-e-pid", "motores-e-acionamentos"],
    hours: 25,
  },
  {
    id: "p07-gateway-iot-freertos-mqtt-tls",
    order: 7,
    level: "avancado",
    title: "Gateway IoT com FreeRTOS, MQTT sobre TLS e resiliência offline",
    phaseIds: ["fase-6"],
    topicIds: ["rtos-freertos-e-zephyr", "tls-e-certificados-em-dispositivos"],
    hours: 40,
    legacyIndex: 3,
  },
  {
    id: "p08-no-ble-baixo-consumo-zephyr",
    order: 8,
    level: "avancado",
    title: "Nó BLE de baixo consumo em Zephyr com medição de energia",
    phaseIds: ["fase-4", "fase-6"],
    topicIds: ["zephyr-rtos-em-profundidade", "bluetooth-low-energy", "baixo-consumo-de-energia"],
    hours: 30,
  },
  {
    id: "p09-imagem-linux-buildroot",
    order: 9,
    level: "avancado",
    title: "Imagem Linux mínima com Buildroot + serviço systemd + GPIO/I2C (QEMU ou SBC)",
    phaseIds: ["fase-7"],
    topicIds: ["buildroot-e-yocto", "programacao-de-sistemas-linux"],
    hours: 30,
  },
  {
    id: "p10-manutencao-preditiva-tinyml",
    order: 10,
    level: "avancado",
    title: "Manutenção preditiva na borda com TinyML",
    phaseIds: ["fase-5", "fase-9"],
    topicIds: ["edge-ai-e-tinyml", "dsp-pratico"],
    hours: 40,
    legacyIndex: 4,
  },
  {
    id: "p11-ota-seguro-e-ci",
    order: 11,
    level: "avancado",
    title: "OTA assinado com rollback + pipeline de CI com testes no host",
    phaseIds: ["fase-8"],
    topicIds: ["bootloaders-e-ota", "seguranca-de-firmware", "ci-cd-para-firmware"],
    hours: 30,
  },
  {
    id: "p12-produto-end-to-end",
    order: 12,
    level: "contratacao",
    title: "Produto end-to-end: PCB + firmware OTA + telemetria + diagnóstico assistido por IA",
    phaseIds: ["fase-5", "fase-6", "fase-7", "fase-8", "fase-9"],
    topicIds: ["integracao-de-ia-e-automacao", "esquematicos-e-pcb-kicad"],
    hours: 60,
    legacyIndex: 5,
  },
];

export const PROJECT_IDS: readonly ProjectId[] = PROJECT_BLUEPRINT.map((p) => p.id);
export const PROJECT_BLUEPRINT_BY_ID: ReadonlyMap<ProjectId, ProjectBlueprint> = new Map(
  PROJECT_BLUEPRINT.map((p) => [p.id, p]),
);
