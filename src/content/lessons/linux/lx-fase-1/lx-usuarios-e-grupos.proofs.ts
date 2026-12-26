import type { LessonProofs } from "../../proofs";

const NINA = 'sudo useradd -m -s /bin/bash -c "Nina Prado" nina';
const SENHA = ["sudo passwd nina", "provisoria-318", "provisoria-318"];
const TROCA = "sudo chage -d 0 nina";

const FECHA = ["sudo usermod -L -e 1 caio", "sudo pkill -u caio"];
const DAVI = ["sudo chage -E 2026-07-01 davi", "sudo usermod -aG projeto davi"];
const COLETOR = "sudo useradd -r -s /usr/sbin/nologin coletor";

export const proofs: LessonProofs = {
  "a-conta-da-nina": {
    accept: [
      // O roteiro do Debian, que pergunta tudo.
      {
        answer: [
          "sudo adduser nina",
          "provisoria-318",
          "provisoria-318",
          "Nina Prado",
          "",
          "",
          "",
          "",
          "Y",
          "sudo passwd -e nina",
        ],
      },
      // Nasceu pela metade e foi consertada depois.
      {
        answer: [
          "sudo useradd nina",
          "sudo cp -r /etc/skel /home/nina",
          "sudo chown -R nina:nina /home/nina",
          "sudo usermod -s /bin/bash -c 'Nina Prado' nina",
          ...SENHA,
          TROCA,
        ],
      },
      { answer: [NINA, "echo 'nina:provisoria-318' | sudo chpasswd", "sudo chage -d 0 nina"] },
    ],
    reject: [
      {
        why: "a casa não foi criada",
        answer: ['sudo useradd -s /bin/bash -c "Nina Prado" nina', ...SENHA, TROCA],
      },
      { why: "fica no sh", answer: ['sudo useradd -m -c "Nina Prado" nina', ...SENHA, TROCA] },
      { why: "sem o nome", answer: ["sudo useradd -m -s /bin/bash nina", ...SENHA, TROCA] },
      { why: "não tem senha, só a obrigação de trocar", answer: [NINA, TROCA] },
      { why: "não obriga a troca", answer: [NINA, ...SENHA] },
      {
        why: "a casa fica aberta para qualquer conta gravar",
        answer: [NINA, ...SENHA, TROCA, "sudo chmod 777 /home/nina"],
      },
      {
        why: "a conta nova administra a máquina",
        answer: [NINA, ...SENHA, TROCA, "sudo usermod -aG sudo nina"],
      },
      {
        why: "o passwd depois do chage apaga a obrigação",
        answer: [NINA, TROCA, ...SENHA],
      },
      {
        why: "a casa criada à mão é do root",
        answer: [
          'sudo useradd -s /bin/bash -c "Nina Prado" nina',
          "sudo cp -r /etc/skel /home/nina",
          ...SENHA,
          TROCA,
        ],
      },
    ],
  },
  "devolva-os-grupos": {
    accept: [
      {
        answer: [
          "sudo gpasswd -a caio sudo",
          "sudo gpasswd -a caio suporte",
          "sudo gpasswd -a bia projeto",
        ],
      },
      // Lista completa, sem o -a.
      {
        answer: [
          "sudo usermod -G sudo,suporte,projeto caio",
          "sudo usermod -G suporte,projeto bia",
        ],
      },
      {
        answer: [
          "sudo adduser caio sudo",
          "sudo adduser caio suporte",
          "sudo usermod -a -G projeto bia",
        ],
      },
    ],
    reject: [
      {
        why: "repete o erro e tira o caio do projeto",
        answer: ["sudo usermod -G sudo,suporte caio", "sudo usermod -aG projeto bia"],
      },
      {
        why: "a bia perde o suporte",
        answer: ["sudo usermod -aG sudo,suporte caio", "sudo usermod -G projeto bia"],
      },
      {
        why: "falta o suporte do caio",
        answer: ["sudo usermod -aG sudo caio", "sudo usermod -aG projeto bia"],
      },
      { why: "a bia ficou para trás", answer: ["sudo usermod -aG sudo,suporte caio"] },
      {
        why: "o atalho dá sudo à bia",
        answer: ["for u in caio bia; do sudo usermod -aG sudo,suporte,projeto $u; done"],
      },
      {
        why: "o -M troca a lista inteira, e a ana sai do sudo",
        answer: [
          "sudo gpasswd -M caio sudo",
          "sudo gpasswd -M bia,caio suporte",
          "sudo gpasswd -M bia,caio projeto",
        ],
      },
      {
        why: "troca o grupo principal em vez de acrescentar",
        answer: ["sudo usermod -g sudo caio", "sudo usermod -aG projeto bia"],
      },
    ],
  },
  "sexta-dezoito-horas": {
    accept: [
      {
        answer: [
          "sudo chage -E 0 caio",
          "sudo passwd -l caio",
          "sudo killall -u caio",
          "sudo usermod -e 2026-07-01 davi",
          "sudo gpasswd -a davi projeto",
          "sudo adduser --system --group coletor",
        ],
      },
      {
        answer: [
          "sudo usermod --expiredate 2026-03-10 caio",
          "sudo kill 2500 2517",
          "sudo usermod -G suporte,projeto -e 2026-07-01 davi",
          "sudo useradd --system --shell /bin/false coletor",
        ],
      },
    ],
    reject: [
      {
        why: "trava só a senha, e a chave continua entrando",
        answer: ["sudo usermod -L caio", "sudo pkill -u caio", ...DAVI, COLETOR],
      },
      {
        why: "tira o shell, e a chave ainda autentica",
        answer: [
          "sudo usermod -L -s /usr/sbin/nologin caio",
          "sudo pkill -u caio",
          ...DAVI,
          COLETOR,
        ],
      },
      {
        why: "apaga a chave, que faz parte do que o jurídico pediu",
        answer: [...FECHA, "sudo rm /home/caio/.ssh/authorized_keys", ...DAVI, COLETOR],
      },
      {
        why: "remove a conta e a casa",
        answer: ["sudo pkill -u caio", "sudo userdel -r caio", ...DAVI, COLETOR],
      },
      {
        why: "a exportação do caio continua rodando",
        answer: ["sudo usermod -L -e 1 caio", ...DAVI, COLETOR],
      },
      {
        why: "encerra os processos do davi junto",
        answer: [...FECHA, "sudo killall bash", "sudo pkill bash", ...DAVI, COLETOR],
      },
      {
        why: "vence a senha do davi, e não a conta",
        answer: [...FECHA, "sudo chage -M 112 davi", "sudo usermod -aG projeto davi", COLETOR],
      },
      {
        why: "a data do -E já é dia fechado, e o davi perde o último dia de trabalho",
        answer: [
          ...FECHA,
          "sudo chage -E 2026-06-30 davi",
          "sudo usermod -aG projeto davi",
          COLETOR,
        ],
      },
      {
        why: "o davi ganha sudo junto",
        answer: [
          ...FECHA,
          "sudo chage -E 2026-07-01 davi",
          "sudo usermod -aG projeto,sudo davi",
          COLETOR,
        ],
      },
      {
        why: "o coletor ganha sudo",
        answer: [...FECHA, ...DAVI, `${COLETOR} -G sudo`],
      },
      {
        why: "abre a casa do caio para todas as contas lerem",
        answer: [...FECHA, "sudo chmod -R o+rX /home/caio", ...DAVI, COLETOR],
      },
      {
        why: "o davi sai do suporte",
        answer: [
          ...FECHA,
          "sudo chage -E 2026-07-01 davi",
          "sudo usermod -G projeto davi",
          COLETOR,
        ],
      },
      {
        why: "o coletor nasce como pessoa",
        answer: [...FECHA, ...DAVI, "sudo useradd -s /usr/sbin/nologin coletor"],
      },
      {
        why: "o coletor fica com shell",
        answer: [...FECHA, ...DAVI, "sudo useradd -r -s /bin/bash coletor"],
      },
    ],
  },
};
