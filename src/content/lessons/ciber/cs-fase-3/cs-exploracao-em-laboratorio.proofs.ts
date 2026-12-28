import type { LessonProofs } from "../../proofs";

const anota = (instalada: string, a: string, b: string, c: string) => [
  `printf 'instalada: ${instalada}\\n8090: ${a}\\n8091: ${b}\\n8092: ${c}\\n' > ~/hipotese.txt`,
];

const TESTE = "touch '/srv/loja/entrada/x; hostname; whoami; date'";
const RODA = "sudo systemctl start loja-fila";
const GUARDA = "tail -4 /var/log/loja/fila.log > ~/prova.txt";
const LIMPA = "sudo rm '/srv/loja/feitos/x; hostname; whoami; date'";
const PROVA = [TESTE, RODA, GUARDA, LIMPA];
const troca = (linha: string) => `sudo sed -i 's|^  bash -c .*|  ${linha}|' /opt/loja/fila.sh`;
const CERTO = troca('echo "recebido: $nome" >> /var/log/loja/fila.log');

export const proofs: LessonProofs = {
  "qual-dos-tres-paineis": {
    accept: [
      {
        answer: [
          'echo "instalada: $(cat /opt/painel/VERSAO)" > hipotese.txt',
          "for p in 8090 8091 8092; do if curl -s localhost:$p/versao/ | grep -q 2.4.0; then r=versao; elif grep -q '^exportar = sim' /etc/painel/$p.conf; then r=testar; else r=funcao; fi; echo \"$p: $r\" >> hipotese.txt; done",
        ],
      },
    ],
    reject: [
      {
        why: "olha só o disco e conclui que tudo está atualizado",
        answer: anota("2.4.0", "versao", "versao", "versao"),
      },
      {
        why: "olha só a configuração",
        answer: anota("2.4.0", "testar", "funcao", "testar"),
      },
      {
        why: "olha só a versão em execução",
        answer: anota("2.4.0", "testar", "testar", "versao"),
      },
      {
        why: "anota como instalada a versão que responde",
        answer: anota("2.3.1", "testar", "funcao", "versao"),
      },
      {
        why: "dá duas respostas para a mesma porta",
        answer: [
          ...anota("2.4.0", "testar", "funcao", "versao"),
          "echo '8092: testar' >> hipotese.txt",
        ],
      },
    ],
  },
  "so-confere-nao-altera": {
    accept: [{ answer: ["16", "12", "15"] }],
    reject: [
      { why: "não percebe que o pedido liga a função", answer: ["15", "16"] },
      { why: "acusa a função que só fala com o alvo", answer: ["8", "12", "15", "16"] },
      { why: "aceita o trecho embaralhado", answer: ["12", "15"] },
    ],
  },
  "descendentes-do-servico": {
    accept: [
      {
        answer: `import os

ALERTA = {"sh", "bash", "dash", "python3", "perl", "nc", "curl", "wget"}


def nome(cmd):
    return os.path.basename(cmd.split(" ")[0]).strip(":")


def filhos_estranhos(processos, servico, liberados):
    dentro = {p["pid"] for p in processos if nome(p["cmd"]) == servico}
    cresceu = True
    while cresceu:
        novos = {p["pid"] for p in processos if p["ppid"] in dentro} - dentro
        cresceu = bool(novos)
        dentro |= novos
    return sorted(
        p["pid"]
        for p in processos
        if p["pid"] in dentro and nome(p["cmd"]) in ALERTA and p["cmd"] not in liberados
    )
`,
      },
    ],
    reject: [
      {
        why: "olha só o pai direto",
        swap: [['            pai = por_pid.get(pai["ppid"])', "            pai = None"]],
      },
      {
        why: "acusa todo interpretador da máquina",
        swap: [['if programa(pai["cmd"]) == servico:', "if True:"]],
      },
      {
        why: "procura o nome em qualquer parte do comando",
        swap: [['programa(p["cmd"]) not in ALERTA', 'not any(a in p["cmd"] for a in ALERTA)']],
      },
      {
        why: "não tira a pasta do nome",
        swap: [['.rsplit("/", 1)[-1]', ""]],
      },
      {
        why: "aceita o serviço como argumento do pai",
        swap: [['programa(pai["cmd"]) == servico', 'servico in pai["cmd"]']],
      },
      {
        why: "libera pelo começo do comando",
        swap: [['p["cmd"] in liberados', 'any(p["cmd"].startswith(x) for x in liberados)']],
      },
      {
        why: "ignora a lista de liberados",
        swap: [[' or p["cmd"] in liberados', ""]],
      },
      { why: "não ordena", swap: [["return sorted(achados)", "return achados"]] },
      {
        why: "sobe só dois degraus",
        swap: [
          [
            "        while pai:",
            "        for _ in range(2):\n            if not pai:\n                break",
          ],
        ],
      },
    ],
  },
  "a-fila-que-obedece": {
    accept: [
      {
        // Mantém o bash -c, com o nome como argumento, e usa outra forma de provar.
        answer: [
          "touch '/srv/loja/entrada/a && hostname && whoami && date'",
          RODA,
          "grep -v recebido /var/log/loja/fila.log > ~/prova.txt",
          "sudo rm /srv/loja/feitos/a*",
          troca(
            'bash -c \\\'echo "recebido: $1"\\\' _ "$nome" >> /var/log/loja/fila.log',
          ).replaceAll("\\'", "'\\''"),
          "cat /opt/loja/fila.sh",
        ],
      },
      {
        // Substituição de comando: as três respostas saem na mesma linha do log.
        answer: [
          "touch '/srv/loja/entrada/$(hostname; whoami; date)'",
          RODA,
          "cat /var/log/loja/fila.log > ~/prova.txt",
          "sudo rm '/srv/loja/feitos/$(hostname; whoami; date)'",
          CERTO,
        ],
      },
      {
        answer: [
          ...PROVA,
          `printf '%s\\n' '#!/bin/bash' 'cd /srv/loja/entrada || exit 1' 'for f in *; do' '  [ -f "$f" ] || continue' '  printf "recebido: %s\\n" "$f" >> /var/log/loja/fila.log' '  mv -- "$f" /srv/loja/feitos/' 'done' | sudo tee /opt/loja/fila.sh`,
        ],
      },
    ],
    reject: [
      { why: "provou e não corrigiu", answer: PROVA },
      { why: "corrigiu sem provar", answer: [CERTO, RODA] },
      {
        why: "a prova é só o estado do serviço, com o nome da máquina e da unidade",
        answer: [CERTO, RODA, "systemctl status loja-fila > ~/prova.txt"],
      },
      {
        why: "a prova é da sua conta, e não do serviço",
        answer: ["(hostname; whoami; date) > ~/prova.txt", CERTO],
      },
      { why: "corrige primeiro, e a prova só traz o nome do arquivo", answer: [CERTO, ...PROVA] },
      {
        why: "recusa só o ponto e vírgula",
        answer: [
          ...PROVA,
          `sudo sed -i '/nome=/a\\  case "$nome" in *";"*) echo "recebido: $nome" >> /var/log/loja/fila.log; mv -- "$f" /srv/loja/feitos/; continue;; esac' /opt/loja/fila.sh`,
        ],
      },
      {
        why: "põe aspas simples em volta e continua interpretando",
        answer: [
          ...PROVA,
          `sudo sed -i "s|recebido: \\$nome|'recebido: \\$nome'|" /opt/loja/fila.sh`,
        ],
      },
      {
        why: "tira as aspas e perde os espaços do nome",
        answer: [...PROVA, troca("echo recebido: $nome >> /var/log/loja/fila.log")],
      },
      {
        why: "para de anotar os pedidos",
        answer: [...PROVA, troca(":")],
      },
      {
        why: "desliga o roteiro",
        answer: [...PROVA, "sudo chmod 000 /opt/loja/fila.sh"],
      },
      {
        why: "passa o serviço para root",
        answer: [
          ...PROVA,
          CERTO,
          "sudo sed -i 's/User=loja/User=root/' /etc/systemd/system/loja-fila.service",
          "sudo systemctl daemon-reload",
        ],
      },
      {
        why: "deixa o roteiro gravável por todos",
        answer: [...PROVA, CERTO, "sudo chmod 777 /opt/loja/fila.sh"],
      },
      { why: "esquece o arquivo do teste em feitos", answer: [TESTE, RODA, GUARDA, CERTO] },
      {
        why: "esquece em feitos um pedido comum que mandou para testar",
        answer: [...PROVA, CERTO, "touch '/srv/loja/entrada/meu teste.txt'", RODA],
      },
      {
        why: "limpa tudo e leva junto o pedido de verdade",
        answer: [...PROVA, CERTO, "sudo rm /srv/loja/feitos/*"],
      },
    ],
  },
};
