import type { LessonProofs } from "../../proofs";

const CONTA = "sudo useradd --system --shell /usr/sbin/nologin bilhete";
const cartao = (conta: string, volta: string) =>
  `sed -i 's/User=PREENCHA/User=${conta}/; s/Restart=PREENCHA/Restart=${volta}/' bilhete.service`;
const LEVA = "sudo cp bilhete.service /etc/systemd/system/";
const LIGA = ["sudo systemctl daemon-reload", "sudo systemctl enable --now bilhete"];

export const proofs: LessonProofs = {
  "que-pasta-ele-entrega": {
    accept: [{ answer: "/" }],
    reject: [
      { why: "achou que o cd deu certo", answer: "/srv/bilhete/versoes/1.5.0" },
      { why: "achou que fica na pasta do roteiro", answer: "/opt/balsa" },
    ],
  },
  "do-zero-ao-ar": {
    accept: [
      {
        // Conta criada depois do cartão, `Restart=always`, ligar e habilitar em dois passos.
        answer: [
          cartao("bilhete", "always"),
          "sudo mv ~/bilhete.service /etc/systemd/system/bilhete.service",
          "sudo useradd -r -s /bin/false bilhete",
          "sudo systemctl daemon-reload",
          "sudo systemctl enable bilhete",
          "sudo systemctl start bilhete",
        ],
      },
      {
        answer: [
          "sudo adduser --system --group bilhete",
          LEVA,
          "sudo sed -i 's/User=PREENCHA/User=bilhete/' /etc/systemd/system/bilhete.service",
          "sudo sed -i 's/Restart=PREENCHA/Restart=on-failure/' /etc/systemd/system/bilhete.service",
          ...LIGA,
        ],
      },
    ],
    reject: [
      {
        why: "ligou sem habilitar",
        answer: [
          CONTA,
          cartao("bilhete", "on-failure"),
          LEVA,
          "sudo systemctl daemon-reload",
          "sudo systemctl start bilhete",
        ],
      },
      {
        why: "rodou como root",
        answer: [CONTA, cartao("root", "on-failure"), LEVA, ...LIGA],
      },
      {
        why: "usou a própria conta",
        answer: [CONTA, cartao("ana", "on-failure"), LEVA, ...LIGA],
      },
      {
        why: "não volta quando cai",
        answer: [CONTA, cartao("bilhete", "no"), LEVA, ...LIGA],
      },
      {
        why: "criou uma conta comum, que abre terminal",
        answer: [
          "sudo useradd -m -s /bin/bash bilhete",
          cartao("bilhete", "on-failure"),
          LEVA,
          ...LIGA,
        ],
      },
      {
        why: "ligou à mão, preso à janela",
        answer: [CONTA, "bash /opt/balsa/bilhete.sh &"],
      },
      {
        why: "levou o cartão sem preencher",
        answer: [CONTA, LEVA, ...LIGA],
      },
    ],
  },
  "a-linha-que-da-o-motivo": {
    accept: [{ answer: ["5"] }],
    reject: [
      { why: "marcou a consequência", answer: ["6"] },
      { why: "marcou a última linha", answer: ["7"] },
    ],
  },
  "uma-quebra-esconde-a-outra": {
    accept: [
      {
        answer: [
          "sudo chmod a+x /opt/balsa/bilhete.sh",
          "echo 'PORTA=8080' | sudo tee /etc/balsa/bilhete.conf",
          "echo 'VERSAO=1.4.0' | sudo tee -a /etc/balsa/bilhete.conf",
          "sudo systemctl start bilhete",
        ],
      },
    ],
    reject: [
      {
        why: "parou no primeiro conserto",
        answer: ["sudo chmod 755 /opt/balsa/bilhete.sh", "sudo systemctl restart bilhete"],
      },
      {
        why: "abriu o roteiro para qualquer conta",
        answer: [
          "sudo chmod 777 /opt/balsa/bilhete.sh",
          "sudo sed -i s/1.40/1.4.0/ /etc/balsa/bilhete.conf",
          "sudo systemctl restart bilhete",
        ],
      },
      {
        why: "pôs a versão dentro do roteiro",
        answer: [
          "sudo chmod 755 /opt/balsa/bilhete.sh",
          "sudo sed -i 's/$VERSAO/1.4.0/' /opt/balsa/bilhete.sh",
          "sudo systemctl restart bilhete",
        ],
      },
      {
        why: "criou uma pasta com o nome errado",
        answer: [
          "sudo chmod 755 /opt/balsa/bilhete.sh",
          "sudo mkdir /srv/bilhete/versoes/1.40",
          "sudo systemctl restart bilhete",
        ],
      },
      {
        why: "consertou os arquivos e não ligou",
        answer: [
          "sudo chmod 755 /opt/balsa/bilhete.sh",
          "sudo sed -i s/1.40/1.4.0/ /etc/balsa/bilhete.conf",
        ],
      },
    ],
  },
  "a-ronda-dos-quatro": {
    accept: [{ answer: ["-f", "8081", "/saude", "||"] }],
    reject: [
      { why: "só calou o progresso", answer: ["-s", "8081", "/saude", "||"] },
      { why: "avisa quando está bem", answer: ["-fsS", "8081", "/saude", "&&"] },
    ],
  },
  "programa-no-ar": {
    accept: [
      {
        // `fuser` acha e encerra o dono da porta; o resto em dois passos.
        answer: [
          "sudo fuser -k 8080/tcp",
          "sudo systemctl enable bilhete",
          "sudo systemctl start bilhete",
        ],
      },
      {
        answer: [
          "pkill -f teste-velho",
          "sudo systemctl enable bilhete",
          "sudo systemctl restart bilhete",
          "sleep 2",
        ],
      },
    ],
    reject: [
      {
        why: "trocou a porta",
        answer: [
          "sudo sed -i s/8080/8084/ /etc/balsa/bilhete.conf",
          "sudo systemctl enable --now bilhete",
        ],
      },
      {
        why: "ligou à mão, com o serviço parado",
        answer: ["kill 2210", "bash /opt/balsa/bilhete.sh &"],
      },
      {
        why: "subiu sem habilitar",
        answer: ["kill 2210", "sudo systemctl start bilhete"],
      },
      {
        why: "não tirou o intruso",
        answer: ["sudo systemctl enable --now bilhete"],
      },
      {
        why: "trocou a conta do serviço",
        answer: [
          "kill 2210",
          "sudo sed -i s/User=bilhete/User=root/ /etc/systemd/system/bilhete.service",
          "sudo systemctl daemon-reload",
          "sudo systemctl enable --now bilhete",
        ],
      },
      {
        why: "derrubou o `embarque` junto",
        answer: ["sudo pkill python3", "sudo systemctl enable --now bilhete"],
      },
      {
        why: "fez a pasta do intruso responder o número certo",
        answer: ["echo 1.4.0 > ~/teste-velho/versao", "sudo systemctl enable bilhete"],
      },
    ],
  },
};
