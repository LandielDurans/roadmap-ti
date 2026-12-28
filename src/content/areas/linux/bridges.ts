import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "lx-logs-e-journal",
    to: "cs-logs-e-siem",
    kind: "prepara",
    why: "O log que resolve um problema seu também conta uma invasão, desde que esteja centralizado e com a hora certa.",
  },
  {
    from: "lx-endurecimento",
    to: "cs-hardening",
    kind: "aprofunda",
    why: "A mesma ideia do ponto de vista de quem defende vários sistemas: o que cada serviço a menos tira de quem ataca.",
  },
  {
    from: "lx-banco-de-dados",
    to: "be-postgresql-na-pratica",
    kind: "aprofunda",
    why: "Você mantém o banco no ar. Lá está o que o deixa rápido por dentro: índice, plano de consulta e trava.",
  },
  {
    from: "lx-namespaces-e-cgroups",
    to: "be-kubernetes-essencial",
    kind: "prepara",
    why: "Limite de memória e isolamento deixam de ser mistério quando um Pod é encerrado por falta de recurso.",
  },
  {
    from: "lx-kernel-e-hardware",
    to: "device-tree-e-drivers-de-kernel",
    kind: "aprofunda",
    why: "De carregar um módulo a escrever o seu: numa placa, é você quem descreve o hardware para o kernel.",
  },
  {
    from: "lx-servidor-web-e-proxy",
    to: "fs-empacotar-o-conjunto",
    kind: "prepara",
    why: "Com a porta de entrada pronta, falta pôr atrás dela página, trabalhador e banco.",
  },
];
