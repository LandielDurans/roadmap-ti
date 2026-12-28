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
  {
    from: "lx-scripts-robustos",
    to: "dv-script-de-publicacao",
    kind: "aprofunda",
    why: "O script já é firme. Aqui ele ganha uma tarefa de risco: trocar versão e voltar sozinho.",
  },
  {
    from: "lx-ansible",
    to: "dv-infra-em-arquivo",
    kind: "aprofunda",
    why: "O Ansible arruma o que há na máquina. Aqui a própria máquina passa a nascer de um arquivo.",
  },
  {
    from: "lx-conteineres-com-podman",
    to: "dv-quando-usar-cluster",
    kind: "prepara",
    why: "Um servidor com contêineres resolve muita coisa. Aqui se decide quando deixa de bastar.",
  },
  {
    from: "lx-metricas-e-alertas",
    to: "dv-alerta-que-acorda",
    kind: "aprofunda",
    why: "O alarme já toca. Aqui ele só toca quando a promessa feita a quem usa está em risco.",
  },
  {
    from: "lx-operacao-e-incidentes",
    to: "dv-plantao-que-se-sustenta",
    kind: "aprofunda",
    why: "Você atende a pane do servidor. Aqui a escala é de uma equipe e precisa durar anos.",
  },
  {
    from: "lx-linux-na-nuvem",
    to: "dv-estado-e-trava",
    kind: "aprofunda",
    why: "A primeira máquina nasceu do arquivo. Aqui duas pessoas mexem nela sem se atropelar.",
  },
  {
    from: "lx-recuperacao-de-desastre",
    to: "dv-perder-tudo-e-voltar",
    kind: "aprofunda",
    why: "Uma máquina voltou. Aqui voltam serviço, segredo e dado, numa ordem que importa.",
  },
  {
    from: "lx-banco-de-dados",
    to: "bd-servidor-e-parametros",
    kind: "aprofunda",
    why: "O serviço está de pé. Aqui se decide como ele usa memória, disco e registro.",
  },
  {
    from: "lx-backup-e-restauracao",
    to: "bd-copia-fisica",
    kind: "aprofunda",
    why: "Copiar arquivo de banco ligado engana. Aqui está a cópia que volta.",
  },
  {
    from: "lx-recuperacao-de-desastre",
    to: "bd-dado-corrompido",
    kind: "aprofunda",
    why: "A máquina voltou. Aqui se confere se o dado voltou inteiro.",
  },
  {
    from: "lx-metricas-e-alertas",
    to: "bd-vigiar-o-banco",
    kind: "aprofunda",
    why: "A coleta funciona. Aqui estão as perguntas que só o banco responde.",
  },
  {
    from: "lx-metricas-e-alertas",
    to: "an-meta-e-faixa-normal",
    kind: "aprofunda",
    why: "Um limite tirado da própria história serve à máquina e ao negócio.",
  },
];
