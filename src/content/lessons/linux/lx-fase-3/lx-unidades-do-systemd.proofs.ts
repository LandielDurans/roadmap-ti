import type { LessonProofs } from "../../proofs";

const COLETA = "/etc/systemd/system/coleta.service";
const RELE = "sudo systemctl daemon-reload";
const EXEC = `sudo sed -i 's|^ExecStart=.*|ExecStart=/srv/coleta/coleta.sh sao-luis|' ${COLETA}`;
const PASTA = `sudo sed -i '/^ExecStart=/i WorkingDirectory=/srv/coleta' ${COLETA}`;
const TETO = `sudo sed -i 's/^MemoriaMax/MemoryMax/' ${COLETA}`;
const SOBE = "sudo systemctl restart coleta";

const DROPIN = "/etc/systemd/system/vitrine.service.d";
const PACOTE = "/usr/lib/systemd/system/vitrine.service";
const PORTA = "ExecStart=/usr/bin/python3 -m http.server 9090";
const VAI = [RELE, "sudo systemctl restart vitrine"];

const LINHAS = {
  freio: "StartLimitIntervalSec=2min\\nStartLimitBurst=5\\n",
  conta: "User=painel\\n",
  pasta: "StateDirectory=painel\\n",
  env: "EnvironmentFile=/etc/painel/painel.env\\n",
  volta: "Restart=on-failure\\n",
  espera: "RestartSec=5s\\n",
  teto: "MemoryMax=200M\\n",
  extra: "",
};
/** A unidade do desafio com partes trocadas. */
const painel = (troca: Partial<typeof LINHAS> = {}, depois: string[] = []) => {
  const l = { ...LINHAS, ...troca };
  return [
    `printf '[Unit]\\nDescription=Painel\\n${l.freio}[Service]\\n${l.conta}${l.pasta}${l.env}ExecStart=/opt/painel/painel.sh\\n${l.volta}${l.espera}${l.teto}${l.extra}[Install]\\nWantedBy=multi-user.target\\n' | sudo tee /etc/systemd/system/painel.service`,
    ...depois,
    RELE,
    "sudo systemctl enable --now painel",
    "sleep 2",
  ];
};

export const proofs: LessonProofs = {
  "a-coleta-que-pensa-que-e-shell": {
    accept: [
      { answer: [EXEC, PASTA, TETO, RELE, SOBE] },
      // Um shell pedido de propósito.
      {
        answer: [
          `sudo sed -i "s|^ExecStart=.*|ExecStart=/bin/bash -c 'cd /srv/coleta \\&\\& exec ./coleta.sh sao-luis'|" ${COLETA}`,
          TETO,
          RELE,
          SOBE,
        ],
      },
      // Unidade reescrita, com o limite em outra grafia.
      {
        answer: [
          `printf '[Unit]\\nDescription=Coleta\\n[Service]\\nUser=coleta\\nWorkingDirectory=/srv/coleta\\nExecStart=/srv/coleta/coleta.sh sao-luis\\nMemoryMax=102400K\\n[Install]\\nWantedBy=multi-user.target\\n' | sudo tee ${COLETA}`,
          RELE,
          SOBE,
        ],
      },
    ],
    reject: [
      { why: "o limite continua com o nome errado", answer: [EXEC, PASTA, RELE, SOBE] },
      {
        why: "apaga a linha do limite em vez de corrigir",
        answer: [EXEC, PASTA, `sudo sed -i '/^MemoriaMax/d' ${COLETA}`, RELE, SOBE],
      },
      { why: "sem a pasta, o programa não acha as estações", answer: [EXEC, TETO, RELE, SOBE] },
      { why: "não relê os arquivos", answer: [EXEC, PASTA, TETO, SOBE] },
      {
        why: "roda como root",
        answer: [EXEC, PASTA, TETO, `sudo sed -i '/^User=/d' ${COLETA}`, RELE, SOBE],
      },
      {
        why: "põe o `cd` no script",
        answer: [EXEC, TETO, "sudo sed -i '3a cd /srv/coleta' /srv/coleta/coleta.sh", RELE, SOBE],
      },
      {
        why: "manda a saída para um arquivo, e o journal fica sem as leituras",
        answer: [
          EXEC,
          PASTA,
          TETO,
          `sudo sed -i '/^ExecStart=/i StandardOutput=append:/var/log/coleta.log' ${COLETA}`,
          RELE,
          SOBE,
        ],
      },
    ],
  },
  "outra-porta-sem-tocar-no-pacote": {
    accept: [
      {
        answer: [
          `sudo mkdir -p ${DROPIN}`,
          `printf '[Service]\\nExecStart=\\n${PORTA}\\n' | sudo tee ${DROPIN}/porta.conf`,
          ...VAI,
        ],
      },
      // O `systemctl edit` com um editor que escreve sozinho.
      {
        answer: [
          `printf '#!/bin/bash\\nprintf "[Service]\\\\nExecStart=\\\\n${PORTA}\\\\n" > "$1"\\n' > ed.sh`,
          "chmod +x ed.sh",
          "sudo SYSTEMD_EDITOR=/home/ana/ed.sh EDITOR=/home/ana/ed.sh systemctl edit vitrine",
          "sudo systemctl restart vitrine",
        ],
      },
    ],
    reject: [
      {
        why: "edita o arquivo do pacote",
        answer: [`sudo sed -i 's/8080/9090/' ${PACOTE}`, ...VAI],
      },
      {
        why: "copia a unidade inteira para /etc",
        answer: [
          `sed 's/8080/9090/' ${PACOTE} | sudo tee /etc/systemd/system/vitrine.service`,
          ...VAI,
        ],
      },
      {
        why: "a cópia inteira, dentro do complemento",
        answer: [
          `sudo mkdir -p ${DROPIN}`,
          `sed -e 's/8080/9090/' -e '/^ExecStart=/i ExecStart=' ${PACOTE} | sudo tee ${DROPIN}/override.conf`,
          ...VAI,
        ],
      },
      {
        why: "sem o `ExecStart=` vazio, o systemd recusa",
        answer: [
          `sudo mkdir -p ${DROPIN}`,
          `printf '[Service]\\n${PORTA}\\n' | sudo tee ${DROPIN}/override.conf`,
          ...VAI,
        ],
      },
      {
        why: "não reinicia",
        answer: [
          `sudo mkdir -p ${DROPIN}`,
          `printf '[Service]\\nExecStart=\\n${PORTA}\\n' | sudo tee ${DROPIN}/override.conf`,
          RELE,
        ],
      },
      {
        why: "sobe um segundo servidor à mão, e a 8080 continua",
        answer: ["cd /srv/vitrine", "python3 -m http.server 9090 &"],
      },
    ],
  },
  "do-tmux-para-o-boot": {
    accept: [
      { answer: painel() },
      // Outras grafias para os mesmos valores, e o `5` de fábrica no freio.
      {
        answer: painel({
          freio: "StartLimitIntervalSec=120\\n",
          espera: "RestartSec=5\\n",
          volta: "Restart=always\\n",
          teto: "MemoryMax=204800K\\n",
          pasta: "StateDirectory=painel\\nWorkingDirectory=/var/lib/painel\\n",
        }),
      },
    ],
    reject: [
      { why: "roda como root", answer: painel({ conta: "" }) },
      {
        why: "cria a pasta à mão",
        answer: painel({ pasta: "" }, [
          "sudo mkdir /var/lib/painel",
          "sudo chown painel /var/lib/painel",
        ]),
      },
      {
        why: "abre a senha para a conta do serviço",
        answer: painel({}, [
          "sudo chgrp painel /etc/painel/painel.env",
          "sudo chmod 640 /etc/painel/painel.env",
        ]),
      },
      {
        why: "põe a senha na unidade",
        answer: painel({ env: "Environment=PORTA=8080 SENHA_BANCO=troque-esta\\n" }),
      },
      {
        why: "porta e senha inventadas na unidade, sem ler o `painel.env`",
        answer: painel({ env: "Environment=PORTA=8080 SENHA_BANCO=x\\n" }),
      },
      {
        why: "lê uma cópia da senha aberta a todos",
        answer: painel({ env: "EnvironmentFile=/etc/painel/copia.env\\n" }, [
          "sudo install -m 644 /etc/painel/painel.env /etc/painel/copia.env",
        ]),
      },
      { why: "não volta depois da queda", answer: painel({ volta: "", espera: "" }) },
      { why: "volta em 100 ms, e não em 5 s", answer: painel({ espera: "" }) },
      { why: "espera 30 s", answer: painel({ espera: "RestartSec=30s\\n" }) },
      { why: "sem freio próprio, os 10 s de fábrica não agem", answer: painel({ freio: "" }) },
      {
        why: "o freio na seção errada",
        answer: painel({ freio: "", extra: LINHAS.freio }),
      },
      { why: "sem teto", answer: painel({ teto: "" }) },
      { why: "teto dez vezes maior", answer: painel({ teto: "MemoryMax=2000M\\n" }) },
      {
        why: "está no ar e não sobe no boot",
        answer: [...painel(), "sudo systemctl disable painel"],
      },
      {
        why: "muda o script para não precisar da senha",
        answer: painel({ env: "Environment=PORTA=8080\\n" }, [
          "sudo sed -i '/SENHA/d' /opt/painel/painel.sh",
        ]),
      },
    ],
  },
  "monte-o-esqueleto": {
    accept: [{ answer: ["After", "Service", "User", "multi-user.target", "daemon-reload"] }],
    reject: [
      {
        why: "`Requires=` puxa, e não espera",
        answer: ["Requires", "Service", "User", "multi-user.target", "daemon-reload"],
      },
      {
        why: "`reload` fala com o programa",
        answer: ["After", "Service", "User", "multi-user.target", "reload"],
      },
    ],
  },
  "a-conta-do-freio": {
    accept: [{ answer: "30" }],
    reject: [
      { why: "esquece o tempo até cair", answer: "25" },
      { why: "conta seis voltas", answer: "36" },
    ],
  },
  "a-unidade-do-forum": {
    accept: [{ answer: ["6", "9", "10", "13"] }],
    reject: [
      { why: "deixa passar a seção do freio", answer: ["6", "9", "10"] },
      { why: "acusa a variável que não é segredo", answer: ["6", "8", "9", "10", "13"] },
    ],
  },
  "a-soma-dos-tres-arquivos": {
    accept: [{ answer: "www-data\n9090\n200M\nalways" }],
    reject: [
      { why: "o 90 não é o último", answer: "www-data\n9090\n300M\nalways" },
      { why: "o original não vence", answer: "www-data\n8080\n100M\non-failure" },
    ],
  },
};
