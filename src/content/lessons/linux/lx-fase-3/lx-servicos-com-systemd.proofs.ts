import type { LessonProofs } from "../../proofs";

const UNIDADE = "/etc/systemd/system/etiquetas.service";
const CONTA = [
  `sudo sed -i 's/^User=.*/User=etiquetas/' ${UNIDADE}`,
  "sudo systemctl daemon-reload",
];
const CONF = "echo 'IMPRESSORA=caixa-2' | sudo tee /etc/etiquetas/etiquetas.conf";
const SOBE = "sudo systemctl restart etiquetas";
const NGINX = "/etc/nginx/conf.d/loja.conf";
const TROCA = [`sudo cp loja.conf ${NGINX}`, `sudo sed -i 's/retorn/return/' ${NGINX}`];
const SITE = "sudo systemctl enable site";
const ALVO = "sudo systemctl set-default multi-user.target";
const FORA = "sudo systemctl mask --now sincroniza";

export const proofs: LessonProofs = {
  "etiquetas-em-tres-camadas": {
    accept: [
      // Parte do modelo, e a unidade muda por complemento.
      {
        answer: [
          "sudo mkdir -p /etc/systemd/system/etiquetas.service.d",
          "printf '[Service]\\nUser=etiquetas\\n' | sudo tee /etc/systemd/system/etiquetas.service.d/override.conf",
          "sudo systemctl daemon-reload",
          "sudo chmod +x /opt/etiquetas/imprime",
          "sudo cp /etc/etiquetas/etiquetas.conf.modelo /etc/etiquetas/etiquetas.conf",
          "sudo sed -i 's/nome-da-impressora/caixa-2/' /etc/etiquetas/etiquetas.conf",
          SOBE,
        ],
      },
      { answer: [CONF, "sudo chmod a+rx /opt/etiquetas/imprime", ...CONTA, SOBE] },
      // Só o grupo do serviço executa.
      {
        answer: [
          CONF,
          "sudo chgrp etiquetas /opt/etiquetas/imprime",
          "sudo chmod 750 /opt/etiquetas/imprime",
          ...CONTA,
          SOBE,
        ],
      },
    ],
    reject: [
      {
        why: "abre a escrita do programa para todos",
        answer: [CONF, "sudo chmod 777 /opt/etiquetas/imprime", ...CONTA, SOBE],
      },
      {
        why: "entrega o programa à conta do serviço",
        answer: [
          CONF,
          "sudo chown etiquetas /opt/etiquetas/imprime",
          "sudo chmod 755 /opt/etiquetas/imprime",
          ...CONTA,
          SOBE,
        ],
      },
      {
        why: "roda como root",
        answer: [
          CONF,
          "sudo chmod 755 /opt/etiquetas/imprime",
          `sudo sed -i 's/^User=.*/User=root/' ${UNIDADE}`,
          "sudo systemctl daemon-reload",
          SOBE,
        ],
      },
      {
        why: "cria a conta errada em vez de usar a que existe",
        answer: [CONF, "sudo chmod 755 /opt/etiquetas/imprime", "sudo useradd -r etiqueta", SOBE],
      },
      {
        why: "escreve o nome no programa, e não na configuração",
        answer: [
          "sudo chmod 755 /opt/etiquetas/imprime",
          "sudo sed -i -e '/^source/d' -e 's/\\$IMPRESSORA/caixa-2/' /opt/etiquetas/imprime",
          ...CONTA,
          SOBE,
        ],
      },
      {
        why: "copia o modelo e não troca o nome",
        answer: [
          "sudo cp /etc/etiquetas/etiquetas.conf.modelo /etc/etiquetas/etiquetas.conf",
          "sudo chmod 755 /opt/etiquetas/imprime",
          ...CONTA,
          SOBE,
        ],
      },
      {
        why: "esquece o daemon-reload",
        answer: [CONF, "sudo chmod 755 /opt/etiquetas/imprime", CONTA[0] as string, SOBE],
      },
      {
        why: "conserta os três e não sobe",
        answer: [CONF, "sudo chmod 755 /opt/etiquetas/imprime", ...CONTA],
      },
    ],
  },
  "a-promocao-entra-no-ar": {
    accept: [
      { answer: [...TROCA, "sudo systemctl reload nginx"] },
      { answer: [...TROCA, "sudo nginx -t && sudo nginx -s reload"] },
      // Corrige antes de copiar, e `reload-or-restart` recarrega quem sabe.
      {
        answer: [
          "sed -i 's/retorn/return/' loja.conf",
          `sudo cp loja.conf ${NGINX}`,
          "sudo systemctl reload-or-restart nginx",
        ],
      },
      // Recarregar com o erro não derruba nada; depois corrige.
      {
        answer: [
          `sudo cp loja.conf ${NGINX}`,
          "sudo systemctl reload nginx",
          `sudo sed -i 's/retorn/return/' ${NGINX}`,
          "sudo systemctl reload nginx",
        ],
      },
    ],
    reject: [
      { why: "reinicia o nginx", answer: [...TROCA, "sudo systemctl restart nginx"] },
      {
        why: "para e inicia",
        answer: [...TROCA, "sudo systemctl stop nginx", "sudo systemctl start nginx"],
      },
      { why: "não recarrega", answer: [...TROCA, "sudo nginx -t"] },
      {
        why: "recarrega com o erro e para por aí",
        answer: [`sudo cp loja.conf ${NGINX}`, "sudo systemctl reload nginx"],
      },
      {
        why: "daemon-reload fala com o systemd, e não com o nginx",
        answer: [...TROCA, "sudo systemctl daemon-reload"],
      },
      {
        why: "apaga a linha com erro e a promoção não funciona",
        answer: [
          `sudo cp loja.conf ${NGINX}`,
          `sudo sed -i '/retorn/d' ${NGINX}`,
          "sudo systemctl reload nginx",
        ],
      },
    ],
  },
  "antes-do-reinicio-de-sexta": {
    accept: [
      { answer: [ALVO, FORA, SITE] },
      {
        answer: [
          "sudo systemctl enable --now site",
          "sudo systemctl stop sincroniza",
          "sudo systemctl mask sincroniza",
          ALVO,
        ],
      },
      // O `mask` escrito à mão.
      {
        answer: [
          SITE,
          "sudo ln -s /dev/null /etc/systemd/system/sincroniza.service",
          "sudo systemctl daemon-reload",
          "sudo systemctl stop sincroniza",
          ALVO,
        ],
      },
    ],
    reject: [
      {
        why: "`disable` deixa o painel puxar de novo",
        answer: [SITE, ALVO, "sudo systemctl disable --now sincroniza"],
      },
      { why: "mascara e deixa rodando", answer: [SITE, ALVO, "sudo systemctl mask sincroniza"] },
      { why: "reinicia o site", answer: [SITE, "sudo systemctl restart site", ALVO, FORA] },
      { why: "o site segue fora do boot", answer: ["sudo systemctl restart site", ALVO, FORA] },
      {
        why: "liga tudo de uma vez, inclusive o de teste",
        answer: ["sudo systemctl enable --now site painel homologa", ALVO, FORA],
      },
      {
        why: "muda a unidade do painel",
        answer: [
          SITE,
          ALVO,
          "sudo sed -i '/^Wants=/d' /etc/systemd/system/painel.service",
          "sudo systemctl daemon-reload",
          FORA,
        ],
      },
      {
        why: "apaga o arquivo do pacote",
        answer: [
          SITE,
          ALVO,
          "sudo systemctl disable --now sincroniza",
          "sudo rm /usr/lib/systemd/system/sincroniza.service",
          "sudo systemctl daemon-reload",
        ],
      },
      { why: "o alvo do boot não mudou", answer: [SITE, FORA] },
      { why: "derruba o painel junto", answer: [SITE, ALVO, FORA, "sudo systemctl stop painel"] },
    ],
  },
  "depois-do-reinicio": {
    accept: [{ answer: "loja\ncache" }],
    reject: [
      { why: "confunde agora com o boot", answer: "estoque\nfila" },
      { why: "`static` não quer dizer que nunca sobe", answer: "loja" },
      { why: "`Wants=` não vence o `mask`", answer: "loja\ncache\nantigo" },
      { why: "ninguém puxa a fila", answer: "loja\ncache\nfila" },
    ],
  },
  "a-linha-que-e-causa": {
    accept: [{ answer: ["3"] }],
    reject: [
      { why: "é o systemd contando a consequência", answer: ["6"] },
      { why: "é a unidade que só esperava", answer: ["8"] },
    ],
  },
  "tres-perguntas-ao-journal": {
    accept: [{ answer: ["--boot", "-S", "--follow"] }],
    reject: [{ why: "`-e` só abre no fim", answer: ["-b", "--since", "-e"] }],
  },
  "o-roteiro-do-plantao": {
    accept: [{ answer: ["4", "7", "11"] }],
    reject: [
      { why: "deixa passar o `restart`, porque houve teste", answer: ["7", "11"] },
      { why: "acusa o `stop` das etiquetas", answer: ["4", "7", "11", "17"] },
      { why: "acusa o `disable` do relatório", answer: ["4", "7", "11", "20"] },
    ],
  },
};
