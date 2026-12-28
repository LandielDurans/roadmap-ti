import type { LessonProofs } from "../../proofs";

const PING = "0 * * * * /home/ana/bin/vivo.sh";
/** Troca o crontab da ana pelas duas linhas. */
const tabela = (copia: string) => [
  `echo '${PING}' > novo.txt`,
  `echo '${copia}' >> novo.txt`,
  "crontab novo.txt",
];
const TAR = "tar czf /srv/copias/loja-$(date +\\%F).tgz -C /srv loja";
const LOG = ">> /home/ana/copia.log 2>&1";
const TRAVA = "flock -n /home/ana/copia.lock";
/** A cópia num script da ana, com a trava dentro dele. */
const comScript = (trava: string) => [
  "mkdir -p ~/scripts",
  `printf '#!/bin/bash\\nexec 9> /home/ana/copia.lock\\n${trava}\\ntar czf /srv/copias/loja-$(date +%%F).tgz -C /srv loja\\n' > ~/scripts/copia.sh`,
  "chmod +x ~/scripts/copia.sh",
  ...tabela(`30 2 * * * /home/ana/scripts/copia.sh ${LOG}`),
];

const agendas = (relatorio: string, fila: string, revisao: string) => [
  `echo 'relatorio=${relatorio}' > ~/agendas.txt`,
  `echo 'fila=${fila}' >> ~/agendas.txt`,
  `echo 'revisao=${revisao}' >> ~/agendas.txt`,
];

const servico = (linhas: string) =>
  `printf '[Unit]\\nDescription=Espaco\\n\\n[Service]\\n${linhas}' | sudo tee /etc/systemd/system/espaco.service`;
const timer = (linhas: string) =>
  `printf '[Unit]\\nDescription=Espaco\\n\\n[Timer]\\n${linhas}\\n[Install]\\nWantedBy=timers.target\\n' | sudo tee /etc/systemd/system/espaco.timer`;
const BOM =
  "Type=oneshot\\nUser=espaco\\nEnvironment=PATH=/opt/ferramentas/bin:/usr/bin:/bin\\nExecStart=/usr/local/bin/espaco.sh\\n";
const HORA = "OnCalendar=Mon..Fri 03:15\\nPersistent=true\\n";
const RELOAD = "sudo systemctl daemon-reload";
const AGORA = "sudo systemctl start espaco.service";
const LIGA = "sudo systemctl enable --now espaco.timer";
const TIRA = "sudo sed -i '/espaco.sh/d' /etc/cron.d/loja";

export const proofs: LessonProofs = {
  "ate-quanto-ele-pode-errar": {
    accept: [{ answer: "13.512" }, { answer: "13,512" }],
    reject: [
      { answer: "1.512", why: "esqueceu metade do Root delay" },
      { answer: "25.512", why: "somou o Root delay inteiro" },
      { answer: "0.412", why: "leu só o desvio da tela" },
    ],
  },
  "da-frase-para-o-cron": {
    accept: [
      { answer: ["30 6 * * 1-5", "*/15 8-17 * * *", "0 3 1 * *", "5 23 * * 0"] },
      { answer: ["30 06 * * 1,2,3,4,5", "0,15,30,45 8-17 * * *", "00 03 1 * *", "05 23 * * 7"] },
    ],
    reject: [
      {
        answer: ["6 30 * * 1-5", "*/15 8-17 * * *", "0 3 1 * *", "5 23 * * 0"],
        why: "minuto e hora trocados",
      },
      {
        answer: ["30 6 * * 1-5", "*/15 8-18 * * *", "0 3 1 * *", "5 23 * * 0"],
        why: "até 18: roda também às 18h15, 18h30 e 18h45",
      },
      {
        answer: ["30 6 * * 1-5", "*/15 8-17 * * *", "* 3 1 * *", "5 23 * * 0"],
        why: "minuto em asterisco: sessenta vezes",
      },
      {
        answer: ["30 6 * * 1-5", "15 8-17 * * *", "0 3 1 * *", "5 23 * * 0"],
        why: "no minuto 15, e não a cada 15",
      },
    ],
  },
  "em-que-dias-ele-roda": {
    accept: [{ answer: "1 2 9 16 23 30" }],
    reject: [
      { answer: "1", why: "só o dia do mês" },
      { answer: "2 9 16 23 30", why: "só o dia da semana" },
      { answer: "2", why: "a primeira segunda-feira" },
    ],
  },
  "a-copia-que-nunca-existiu": {
    accept: [
      { answer: tabela(`30 2 * * * ${TRAVA} ${TAR} ${LOG}`) },
      {
        answer: [
          "mkdir -p ~/bin",
          "printf '#!/bin/bash\\ntar czf /srv/copias/loja-$(date +%%F).tgz -C /srv loja\\n' > ~/bin/copia.sh",
          "chmod +x ~/bin/copia.sh",
          ...tabela(`30 2 * * * ${TRAVA} /home/ana/bin/copia.sh ${LOG}`),
        ],
      },
      {
        answer: tabela(`30 02 * * * flock -n /home/ana/copia.lock -c "${TAR}" ${LOG}`),
      },
      // A trava mora no script, fora de `~/bin`.
      { answer: comScript("flock -n 9 || exit 0") },
      // O cron começa na pasta pessoal, e o caminho pode ser relativo a ela.
      {
        answer: [
          ...comScript("flock -n 9 || exit 0"),
          ...tabela(`30 2 * * * bash scripts/copia.sh ${LOG}`),
        ],
      },
      { answer: tabela(`30 2 * * * flock -xn /home/ana/copia.lock ${TAR} ${LOG}`) },
    ],
    reject: [
      { answer: tabela(`30 2 * * * ${TAR} ${LOG}`), why: "sem a trava" },
      {
        answer: tabela(`30 2 * * * flock /home/ana/copia.lock ${TAR} ${LOG}`),
        why: "sem `-n`, ela fica na fila e começa quando a trava solta",
      },
      { answer: comScript("flock 9"), why: "sem `-n` dentro do script" },
      {
        answer: tabela(`30 2 * * * flock /home/ana/copia.lock nice -n 10 ${TAR} ${LOG}`),
        why: "o `-n` é do `nice`, e a trava espera na fila",
      },
      {
        answer: tabela(
          `30 2 * * * ${TRAVA} tar czf /srv/copias/loja-$(date +%F).tgz -C /srv loja ${LOG}`,
        ),
        why: "pôs a trava e deixou o `%`",
      },
      {
        answer: tabela(`30 2 * * * ${TRAVA} tar czf /srv/copias/loja.tgz -C /srv loja ${LOG}`),
        why: "tirou a data do nome: cada noite apaga a anterior",
      },
      {
        answer: tabela(`30 2 * * * ${TRAVA} ${TAR} >> /home/ana/copia.log`),
        why: "o erro continua sem ir para o arquivo",
      },
      {
        answer: [`echo '30 2 * * * ${TRAVA} ${TAR} ${LOG}' | crontab -`],
        why: "trocou o crontab inteiro e perdeu a outra tarefa",
      },
      {
        answer: ["tar czf /srv/copias/loja-2026-03-11.tgz -C /srv loja"],
        why: "fez a cópia na mão e deixou a tarefa quebrada",
      },
    ],
  },
  "o-arquivo-do-cron-d": {
    accept: [{ answer: ["6", "8", "12", "14"] }],
    reject: [
      { answer: ["6", "8", "12"], why: "não viu os dois campos de dia" },
      { answer: ["6", "8", "10", "12", "14"], why: "marcou a tarefa certa do dia 15" },
      {
        answer: ["4", "6", "8", "12", "14"],
        why: "achou que faltava o caminho, e o PATH do topo resolve",
      },
    ],
  },
  "tres-agendas-para-o-systemd": {
    accept: [
      {
        answer: agendas("Mon..Fri 06:30", "*-*-* 8..17:0/15", "Mon *-*-1..7 03:00"),
      },
      {
        answer: agendas(
          "Mon,Tue,Wed,Thu,Fri *-*-* 6:30:00",
          "8,9,10,11,12,13,14,15,16,17:00,15,30,45",
          "Mon *-*-01,02,03,04,05,06,07 3:00",
        ),
      },
      {
        answer: agendas("OnCalendar=Mon..Fri 06:30", '"8..17:0/15"', "mon *-*-01..07 03:00"),
      },
    ],
    reject: [
      {
        answer: agendas("30 6 * * 1-5", "*/15 8-17 * * *", "0 3 1-7 * 1"),
        why: "escreveu no formato do cron",
      },
      {
        answer: agendas("*-*-* 06:30", "*-*-* 8..17:0/15", "Mon *-*-1..7 03:00"),
        why: "o relatório sai no sábado",
      },
      {
        answer: agendas("Mon..Fri 06:30", "*-*-* 8..18:0/15", "Mon *-*-1..7 03:00"),
        why: "a fila vai até 18h45",
      },
      {
        answer: agendas("Mon..Fri 06:30", "Mon..Fri 8..17:0/15", "Mon *-*-1..7 03:00"),
        why: "a fila para no fim de semana",
      },
      {
        answer: agendas("Mon..Fri 06:30", "*-*-* 8..17:15", "Mon *-*-1..7 03:00"),
        why: "uma vez por hora, no minuto 15",
      },
      {
        answer: agendas("Mon..Fri 06:30", "*-*-* 8..17:0/15", "Mon *-*-01 03:00"),
        why: "só quando o dia 1 é segunda",
      },
      {
        answer: agendas("Mon..Fri 06:30", "*-*-* 8..17:0/15", "Mon 03:00"),
        why: "toda segunda-feira",
      },
    ],
  },
  "do-cron-para-o-timer": {
    accept: [
      {
        answer: [servico(BOM), timer(HORA), RELOAD, AGORA, LIGA, TIRA],
      },
      {
        answer: [
          "sudo sed -i 's|livre-em-gb|/opt/ferramentas/bin/livre-em-gb|' /usr/local/bin/espaco.sh",
          servico("Type=oneshot\\nUser=espaco\\nExecStart=/usr/local/bin/espaco.sh\\n"),
          timer(
            "OnCalendar=Mon,Tue,Wed,Thu,Fri *-*-* 3:15:00\\nPersistent=yes\\nRandomizedDelaySec=5min\\n",
          ),
          RELOAD,
          LIGA,
          AGORA,
          "sudo sed -i 's/^15 3/# 15 3/' /etc/cron.d/loja",
        ],
      },
      // O cron ignora arquivo com ponto ou til no nome.
      {
        answer: [
          "sudo cp /etc/cron.d/loja /etc/cron.d/loja.bak",
          "sudo cp /etc/cron.d/loja /etc/cron.d/loja~",
          servico(BOM),
          timer(HORA),
          RELOAD,
          AGORA,
          LIGA,
          TIRA,
        ],
      },
      {
        answer: [
          servico("Type=oneshot\\nUser=espaco\\nExecStart=/usr/local/bin/espaco.sh\\n"),
          RELOAD,
          AGORA,
          "journalctl -u espaco",
          servico(BOM),
          timer(HORA),
          RELOAD,
          AGORA,
          LIGA,
          TIRA,
        ],
      },
    ],
    reject: [
      {
        answer: [
          servico(BOM),
          timer(HORA),
          RELOAD,
          AGORA,
          "sudo systemctl start espaco.timer",
          TIRA,
        ],
        why: "ligou o timer só até o próximo boot",
      },
      {
        answer: [servico(BOM), timer(HORA), RELOAD, AGORA, LIGA],
        why: "deixou no cron: roda em dobro",
      },
      {
        answer: [
          "sudo cp /etc/cron.d/loja /etc/cron.d/loja-antigo",
          servico(BOM),
          timer(HORA),
          RELOAD,
          AGORA,
          LIGA,
          TIRA,
        ],
        why: "a cópia sem ponto no nome continua valendo no cron",
      },
      {
        answer: [servico(BOM), timer(HORA), RELOAD, AGORA, LIGA, "sudo rm /etc/cron.d/loja"],
        why: "apagou o arquivo e levou a fila junto",
      },
      {
        answer: [
          servico(BOM.replace("User=espaco\\n", "")),
          timer(HORA),
          RELOAD,
          AGORA,
          LIGA,
          TIRA,
        ],
        why: "roda como root",
      },
      {
        answer: [
          servico("Type=oneshot\\nUser=espaco\\nExecStart=/usr/local/bin/espaco.sh\\n"),
          timer(HORA),
          RELOAD,
          AGORA,
          LIGA,
          TIRA,
        ],
        why: "mudou de agendador e levou o defeito junto",
      },
      {
        answer: [servico(BOM), timer("OnCalendar=Mon..Fri 03:15\\n"), RELOAD, AGORA, LIGA, TIRA],
        why: "sem recuperar a execução perdida",
      },
      {
        answer: [
          servico(BOM),
          timer("OnCalendar=*-*-* 03:15\\nPersistent=true\\n"),
          RELOAD,
          AGORA,
          LIGA,
          TIRA,
        ],
        why: "roda também no fim de semana",
      },
      {
        answer: [
          servico(`${BOM}\\n[Install]\\nWantedBy=multi-user.target\\n`),
          timer(HORA),
          RELOAD,
          AGORA,
          LIGA,
          "sudo systemctl enable espaco.service",
          TIRA,
        ],
        why: "habilitou o serviço: roda em todo boot",
      },
      {
        answer: [
          servico(`${BOM}\\n[Install]\\nWantedBy=default.target\\n`),
          timer(HORA),
          RELOAD,
          AGORA,
          LIGA,
          "sudo systemctl enable espaco.service",
          TIRA,
        ],
        why: "habilitou o serviço por outro alvo",
      },
      {
        answer: [
          servico(BOM),
          timer(HORA),
          RELOAD,
          "sudo -u espaco env PATH=/opt/ferramentas/bin:/usr/bin:/bin /usr/local/bin/espaco.sh",
          LIGA,
          TIRA,
        ],
        why: "rodou o script na mão, sem registro no journal da unidade",
      },
    ],
  },
};
