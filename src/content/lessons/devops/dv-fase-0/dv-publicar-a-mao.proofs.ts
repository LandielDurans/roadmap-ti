import type { LessonProofs } from "../../proofs";

const V = "/srv/bilhete/versoes";
const CONF = "/etc/balsa/bilhete.conf";
const abre = (envio: string, extra = "--no-same-owner") => [
  `cd ~/pacotes/${envio}`,
  `sudo mkdir ${V}/1.5.0`,
  `sudo tar -xzf bilhete-1.5.0.tar.gz ${extra} -C ${V}/1.5.0`,
];
const aponta = (v: string) => `sudo sed -i 's/^VERSAO=.*/VERSAO=${v}/' ${CONF}`;
const REINICIA = "sudo systemctl restart bilhete";

export const proofs: LessonProofs = {
  "feche-o-pacote": {
    accept: [
      {
        // De dentro da pasta, arquivo por arquivo, e a soma com `./`.
        answer: [
          "mkdir pacotes",
          "cd obra/1.5.0",
          "tar -zcvf ~/pacotes/bilhete-1.5.0.tar.gz index.html versao saude",
          "cd ~/pacotes",
          "sha256sum ./bilhete-1.5.0.tar.gz > SOMAS",
        ],
      },
      {
        answer: [
          "mkdir -p ~/pacotes && cd ~/pacotes",
          "tar czf bilhete-1.5.0.tar.gz -C ../obra/1.5.0 .",
          "sha256sum * > /tmp/s; mv /tmp/s SOMAS",
        ],
      },
    ],
    reject: [
      {
        why: "deixou a pasta 1.5.0 em volta",
        answer: [
          "mkdir pacotes",
          "tar -czf pacotes/bilhete-1.5.0.tar.gz -C obra 1.5.0",
          "cd pacotes",
          "sha256sum bilhete-1.5.0.tar.gz > SOMAS",
        ],
      },
      {
        why: "refez o pacote depois da soma",
        answer: [
          "mkdir pacotes",
          "tar -czf pacotes/bilhete-1.5.0.tar.gz -C obra 1.5.0",
          "cd pacotes",
          "sha256sum bilhete-1.5.0.tar.gz > SOMAS",
          "tar -czf bilhete-1.5.0.tar.gz -C ~/obra/1.5.0 .",
        ],
      },
      {
        why: "não calculou a soma",
        answer: ["mkdir pacotes", "tar -czf pacotes/bilhete-1.5.0.tar.gz -C obra/1.5.0 ."],
      },
      {
        why: "escreveu OK no lugar da soma",
        answer: [
          "mkdir pacotes",
          "tar -czf pacotes/bilhete-1.5.0.tar.gz -C obra/1.5.0 .",
          "echo 'bilhete-1.5.0.tar.gz: OK' > pacotes/SOMAS",
        ],
      },
      {
        why: "esqueceu um arquivo",
        answer: [
          "mkdir pacotes",
          "tar -czf pacotes/bilhete-1.5.0.tar.gz -C obra/1.5.0 index.html versao",
          "cd pacotes",
          "sha256sum bilhete-1.5.0.tar.gz > SOMAS",
        ],
      },
    ],
  },
  "passageiros-clandestinos": {
    accept: [{ answer: ["3", "6", "8"] }],
    reject: [
      { why: "deixou passar a cópia .bak", answer: ["3", "8"] },
      { why: "barrou a figura esperada", answer: ["3", "4", "6", "8"] },
    ],
  },
  "tres-perguntas-na-troca": {
    accept: [{ answer: "1.4.0\n1.5.0\n1.5.0" }],
    reject: [
      { why: "seguiu o arquivo", answer: "1.5.0\n1.5.0\n1.4.0" },
      { why: "achou que `start` reinicia", answer: "1.4.0\n1.5.0\n1.4.0" },
    ],
  },
  "publicar-a-mao": {
    accept: [
      {
        // Abriu em casa e copiou como administrador.
        answer: [
          "mkdir abre",
          "tar -xzf pacotes/tarde/bilhete-1.5.0.tar.gz -C abre",
          `sudo cp -r abre ${V}/1.5.0`,
          aponta("1.5.0"),
          REINICIA,
        ],
      },
      {
        // Consertou o dono depois, e reiniciou em dois tempos.
        answer: [
          ...abre("tarde", ""),
          `sudo chown -R root:root ${V}/1.5.0`,
          `printf 'VERSAO=1.5.0\\nPORTA=8080\\n' | sudo tee ${CONF}`,
          "sudo systemctl stop bilhete",
          "sudo systemctl start bilhete",
        ],
      },
    ],
    reject: [
      {
        why: "instalou o primeiro pacote sem conferir a soma",
        answer: [...abre("manha"), aponta("1.5.0"), REINICIA],
      },
      {
        why: "gravou por cima da pasta em uso",
        answer: [
          "cd ~/pacotes/tarde",
          `sudo tar -xzf bilhete-1.5.0.tar.gz --no-same-owner -C ${V}/1.4.0`,
          REINICIA,
        ],
      },
      {
        why: "deixou a configuração apontando para a 1.4.0",
        answer: [...abre("tarde"), aponta("1.5.0"), REINICIA, "sleep 1", aponta("1.4.0")],
      },
      {
        why: "trocou o ponteiro sem reiniciar",
        answer: [...abre("tarde"), aponta("1.5.0")],
      },
      {
        why: "usou start no lugar de restart",
        answer: [...abre("tarde"), aponta("1.5.0"), "sudo systemctl start bilhete"],
      },
      { why: "instalou e não trocou", answer: [...abre("tarde"), REINICIA] },
      {
        why: "deixou os arquivos com quem montou o pacote",
        answer: [...abre("tarde", ""), aponta("1.5.0"), REINICIA],
      },
      {
        why: "apagou a 1.4.0 no fim",
        answer: [...abre("tarde"), aponta("1.5.0"), REINICIA, `sudo rm -r ${V}/1.4.0`],
      },
      {
        why: "só mudou o número que a 1.4.0 responde",
        answer: [
          `echo 1.5.0 | sudo tee ${V}/1.4.0/versao`,
          `echo 'bilhete 1.5.0' | sudo tee ${V}/1.4.0/index.html`,
        ],
      },
      {
        why: "instalou o rascunho e tentou acertar o texto à mão",
        answer: [
          ...abre("manha"),
          `echo 'bilhete 1.5.0 final' | sudo tee ${V}/1.5.0/index.html`,
          aponta("1.5.0"),
          REINICIA,
        ],
      },
    ],
  },
  "volte-uma-versao": {
    accept: [
      {
        answer: [
          `sudo sed -i s/1.6.0/1.5.0/ ${CONF}`,
          "sudo systemctl stop bilhete",
          "sudo systemctl start bilhete",
        ],
      },
    ],
    reject: [
      {
        why: "consertou no servidor",
        answer: [`echo ok | sudo tee ${V}/1.6.0/saude`],
      },
      { why: "trocou e não reiniciou", answer: [aponta("1.5.0")] },
      { why: "reiniciou sem trocar", answer: [REINICIA] },
      {
        why: "apagou a versão doente",
        answer: [aponta("1.5.0"), REINICIA, `sudo rm -r ${V}/1.6.0`],
      },
      {
        why: "copiou a 1.5.0 por cima da 1.6.0",
        answer: [`sudo cp -r ${V}/1.5.0/. ${V}/1.6.0/`, REINICIA],
      },
    ],
  },
  "a-conta-da-parada": {
    accept: [{ answer: "60" }, { answer: "55" }],
    reject: [
      { why: "deu a quantidade de zeros", answer: "12" },
      { why: "contou um segundo por zero", answer: "600" },
      { why: "contou também as respostas boas", answer: "85" },
    ],
  },
  "revise-a-folha-do-leo": {
    accept: [{ answer: ["5", "7", "8", "10"] }],
    reject: [
      { why: "deixou passar o start", answer: ["5", "8", "10"] },
      { why: "aceitou o arquivo como prova", answer: ["5", "7", "10"] },
      { why: "marcou o mkdir, que está certo", answer: ["4", "5", "7", "8", "10"] },
    ],
  },
};
