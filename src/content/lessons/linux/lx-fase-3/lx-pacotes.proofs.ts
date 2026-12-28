import type { LessonProofs } from "../../proofs";

const REINSTALA = "sudo apt install --reinstall -y rsync";
const DONO = "echo /usr/bin/fecha-caixa > ~/sem-dono.txt";

const LISTA = "sudo apt update";
const TRAVA = "sudo apt-mark hold curl";
const TUDO = "sudo apt upgrade -y";
const NOTA = "echo 'curl 2026-03-31 quebra a integracao com o banco' > ~/travas.txt";

const ROCKY = [
  "rpm -qf",
  "-V",
  ".rpmnew",
  "undo 57",
  "--showduplicates",
  "versionlock add",
  "-r",
  "addlock",
];
/** O gabarito da Rocky com uma lacuna trocada. */
const com = (lacuna: number, valor: string) => ROCKY.map((v, i) => (i === lacuna - 1 ? valor : v));

export const proofs: LessonProofs = {
  "que-versao-esta-instalada": {
    accept: [{ answer: "8.5.0-2ubuntu10\n8.5.0-2ubuntu10\n8.5.0-2ubuntu10.4" }],
    reject: [
      {
        answer: "8.5.0-2ubuntu10\n8.5.0-2ubuntu10.4\n8.5.0-2ubuntu10.4",
        why: "acha que o `update` atualiza o programa",
      },
    ],
  },
  "antes-de-apertar-y": {
    accept: [{ answer: ["5", "11", "14"] }],
    reject: [
      { answer: ["5", "11"], why: "não viu os pacotes sem assinatura conferida" },
      { answer: ["5", "7", "9", "11", "14"], why: "marcou o que é normal numa instalação" },
      { answer: ["3", "5", "11", "14"], why: "sobra de dependência antiga não é motivo" },
    ],
  },
  "alguem-mexeu-na-mao": {
    accept: [
      { answer: [REINSTALA, DONO] },
      { answer: ["sudo apt remove -y rsync", "sudo apt install -y rsync", DONO] },
      { answer: ["sudo rm /usr/bin/rsync", REINSTALA, DONO] },
    ],
    reject: [
      { answer: [DONO], why: "deixou o programa trocado" },
      {
        answer: ["sudo rm /usr/bin/rsync", DONO],
        why: "apagou o script e deixou o servidor sem o programa",
      },
      { answer: ["sudo apt purge -y rsync", DONO], why: "tirou o pacote em vez de devolver" },
      {
        answer: [
          REINSTALA,
          "sudo apt purge -y nginx nginx-common",
          "sudo apt install -y nginx",
          DONO,
        ],
        why: "limpou a lista do `dpkg -V` apagando a configuração da equipe",
      },
      {
        answer: [REINSTALA, "sudo rm /usr/bin/fecha-caixa", DONO],
        why: "apagou o programa do caixa",
      },
      { answer: [REINSTALA, "echo /usr/bin/rsync > ~/sem-dono.txt"], why: "o `rsync` tem dono" },
    ],
  },
  "atualize-tudo-menos-um": {
    accept: [
      { answer: [LISTA, TRAVA, NOTA, TUDO] },
      {
        answer: [
          LISTA,
          "sudo apt install -y openssl sudo openssh-client openssh-server",
          TRAVA,
          "echo '2026-04-01: curl travado, integracao do banco quebra' >> ~/travas.txt",
        ],
      },
      { answer: [TRAVA, "sudo apt-get update && sudo apt-get dist-upgrade -y", NOTA] },
    ],
    reject: [
      {
        answer: [TRAVA, TUDO, NOTA],
        why: "sem o `update`, a lista velha diz que está tudo em dia",
      },
      { answer: [LISTA, TUDO, TRAVA, NOTA], why: "travou depois de atualizar" },
      {
        answer: [LISTA, "sudo apt install -y openssl sudo openssh-client openssh-server", NOTA],
        why: "não travou: a madrugada atualiza o `curl`",
      },
      {
        answer: [LISTA, "sudo apt-mark hold curl openssl", TUDO, NOTA],
        why: "travou também o `openssl`",
      },
      {
        answer: [LISTA, "sudo apt remove -y curl", TUDO, NOTA],
        why: "tirou o `curl` da frente em vez de segurar a versão",
      },
      { answer: [LISTA, TRAVA, TUDO, "echo curl > ~/travas.txt"], why: "sem data nem motivo" },
      {
        answer: [LISTA, TRAVA, TUDO, "echo 'curl 2026-03-10 quebra a integracao' > ~/travas.txt"],
        why: "anotou a data de hoje, e não a de rever",
      },
      {
        answer: [LISTA, TRAVA, TUDO, "echo 'curl 2026-03-31' > ~/travas.txt"],
        why: "sem o motivo",
      },
    ],
  },
  "volte-so-o-nginx": {
    accept: [{ answer: ["1.24.0-2ubuntu7", "1.24.0-2ubuntu7", "hold"] }],
    reject: [
      {
        answer: ["1.24.0-2ubuntu7.1", "1.24.0-2ubuntu7.1", "hold"],
        why: "é a versão que entrou de madrugada",
      },
      { answer: ["1.24.0-2ubuntu7", "1.24.0-2ubuntu7.1", "hold"], why: "só metade voltou" },
      { answer: ["1.24.0-2ubuntu7", "1.24.0-2ubuntu7", "unhold"], why: "solta em vez de travar" },
    ],
  },
  "a-madrugada-da-rocky": {
    accept: [
      { answer: ROCKY },
      {
        answer: [
          "rpm -q -f",
          "--verify",
          ".rpmnew",
          "undo -y 57",
          "--showduplicates",
          "versionlock add",
          "--reboothint",
          "al",
        ],
      },
      { answer: ["dnf provides", ...ROCKY.slice(1)] },
    ],
    reject: [
      { answer: com(1, "dpkg -S"), why: "comando do Debian numa Rocky" },
      { answer: com(1, "rpm -ql"), why: "lista os arquivos de um pacote, a pergunta ao contrário" },
      { answer: com(3, ".rpmsave"), why: "esse sufixo guarda a sua, e aqui a sua está valendo" },
      { answer: com(3, ".dpkg-dist"), why: "sufixo da outra família" },
      { answer: com(4, "undo 58"), why: "desfaz o jq, que não tem nada com isso" },
      { answer: com(6, "hold"), why: "trava do apt" },
      { answer: com(7, "-s"), why: "lista serviços, e não responde sobre a máquina" },
      { answer: com(8, "hold"), why: "o zypper chama a trava de addlock" },
    ],
  },
};
