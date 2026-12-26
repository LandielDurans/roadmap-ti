import type { LessonProofs } from "../../proofs";

const FATOS = [
  "echo memoria_kb=2014336 >> ~/ficha.txt",
  "echo cpus=2 >> ~/ficha.txt",
  "echo mac=52:54:00:8a:4c:10 >> ~/ficha.txt",
  "echo programa=/opt/coletor/bin/coletor >> ~/ficha.txt",
];

export const proofs: LessonProofs = {
  "o-script-na-pasta-dos-pacotes": {
    accept: [
      { answer: ["cd /usr/bin", "sudo mv etiqueta ../local/bin"] },
      // Pelo atalho /bin, com cópia e remoção.
      { answer: ["sudo cp /bin/etiqueta /usr/local/bin/etiqueta", "sudo rm /bin/etiqueta"] },
      {
        answer: [
          "sudo install -m 755 /usr/bin/etiqueta /usr/local/bin/",
          "sudo rm /usr/bin/etiqueta",
        ],
      },
    ],
    reject: [
      {
        why: "o original continua na pasta dos pacotes",
        answer: ["sudo cp /usr/bin/etiqueta /usr/local/bin/"],
      },
      {
        why: "sobra um atalho no lugar antigo",
        answer: [
          "sudo mv /usr/bin/etiqueta /usr/local/bin/",
          "sudo ln -s /usr/local/bin/etiqueta /usr/bin/etiqueta",
        ],
      },
      {
        why: "só a ana acha o script",
        answer: ["mkdir -p ~/bin", "sudo mv /usr/bin/etiqueta ~/bin/"],
      },
      { why: "/opt não está no PATH", answer: ["sudo mv /usr/bin/etiqueta /opt/"] },
      {
        why: "as outras contas perdem a execução",
        answer: [
          "sudo mv /usr/bin/etiqueta /usr/local/bin/",
          "sudo chmod 700 /usr/local/bin/etiqueta",
        ],
      },
      { why: "sem sudo nada muda", answer: ["mv /usr/bin/etiqueta /usr/local/bin/"] },
    ],
  },
  "disco-cheio-sem-perder-dado": {
    accept: [
      { answer: ["cd /var/cache/miniaturas", "sudo rm lote-01.bin lote-02.bin"] },
      { answer: ["sudo find /var/cache/miniaturas -type f -delete"] },
      // Apagou a pasta e refez com o dono certo.
      {
        answer: [
          "sudo rm -r /var/cache/miniaturas",
          "sudo mkdir /var/cache/miniaturas",
          "sudo chown www-data:www-data /var/cache/miniaturas",
        ],
      },
      { answer: ["sudo apt clean", "sudo truncate -s 0 /var/cache/miniaturas/*"] },
    ],
    reject: [
      { why: "a pasta some junto", answer: ["sudo rm -r /var/cache/miniaturas"] },
      { why: "leva o cache inteiro", answer: ["sudo rm -rf /var/cache"] },
      { why: "apaga o banco", answer: ["sudo rm -r /var/lib/postgresql"] },
      {
        why: "esvazia o log que é prova",
        answer: ["sudo rm /var/cache/miniaturas/*", "sudo truncate -s 0 /var/log/loja/acesso.log"],
      },
      { why: "libera só 8 GB", answer: ["sudo rm /var/cache/miniaturas/lote-01.bin"] },
      { why: "o cache do apt não chega a 12 GB", answer: ["sudo apt clean"] },
      {
        why: "a pasta refeita é do root e o site não grava",
        answer: ["sudo rm -r /var/cache/miniaturas", "sudo mkdir /var/cache/miniaturas"],
      },
    ],
  },
  "ficha-do-servidor": {
    accept: [
      { answer: [...FATOS].reverse() },
      {
        answer: [
          "echo memoria_kb=$(grep MemTotal /proc/meminfo | tr -dc 0-9) > ficha.txt",
          "echo cpus=$(grep -c ^processor /proc/cpuinfo) >> ficha.txt",
          "echo mac=$(cat /sys/class/net/eth0/address) >> ficha.txt",
          "echo programa=$(readlink /proc/2310/exe) >> ficha.txt",
        ],
      },
    ],
    reject: [
      {
        why: "conta os processadores pelo maior número",
        answer: FATOS.map((l) => l.replace("cpus=2", "cpus=1")),
      },
      {
        why: "leva a unidade junto do número",
        answer: FATOS.map((l) => l.replace("=2014336", "='2014336 kB'")),
      },
      {
        why: "anota o nome do processo em vez do caminho do programa",
        answer: FATOS.map((l) => l.replace("/opt/coletor/bin/", "")),
      },
      {
        why: "usa > e cada linha apaga a anterior",
        answer: FATOS.map((l) => l.replace(">>", ">")),
      },
      { why: "falta um dos fatos", answer: FATOS.slice(0, 3) },
    ],
  },
};
