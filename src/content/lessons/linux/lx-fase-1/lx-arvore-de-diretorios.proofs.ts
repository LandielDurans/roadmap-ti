import type { LessonProofs } from "../../proofs";

const FATOS = [
  "echo memoria_kb=2014336 >> ~/ficha.txt",
  "echo cpus=2 >> ~/ficha.txt",
  "echo mac=52:54:00:8a:4c:10 >> ~/ficha.txt",
  "echo programa=/opt/coletor/bin/coletor >> ~/ficha.txt",
];

/** As três linhas do mapa, com o que mudar em cada prova. */
const mapa = (config: string, log: string, dados: string) => [
  `printf 'config=${config}\\nlog=${log}\\ndados=${dados}\\n' > ~/mapa.txt`,
];
const CONFIG = "/etc/loja/loja.conf";
const ERROS = "/var/log/loja/erro.log";
const PEDIDOS = "/var/lib/loja";

export const proofs: LessonProofs = {
  "em-que-arquivo": {
    accept: [
      { answer: mapa(CONFIG, ERROS, `${PEDIDOS}/`) },
      {
        answer: [
          `echo dados=${PEDIDOS} > mapa.txt`,
          `echo log=${ERROS} >> mapa.txt`,
          `echo config=${CONFIG} >> mapa.txt`,
        ],
      },
    ],
    reject: [
      {
        why: "aponta o exemplo que vem com o pacote",
        answer: mapa("/usr/share/doc/loja/loja.conf", ERROS, PEDIDOS),
      },
      {
        why: "aponta a cópia antiga, que o serviço não lê",
        answer: mapa("/var/backups/loja.conf", ERROS, PEDIDOS),
      },
      {
        why: "anota o registro de visitas no lugar do de erros",
        answer: mapa(CONFIG, "/var/log/loja/acesso.log", PEDIDOS),
      },
      {
        why: "confunde o cache com os dados",
        answer: mapa(CONFIG, ERROS, "/var/cache/loja"),
      },
      { why: "confunde o site com os dados", answer: mapa(CONFIG, ERROS, "/srv/loja") },
      {
        why: "anota o arquivo, e o pedido é a pasta",
        answer: mapa(CONFIG, ERROS, `${PEDIDOS}/pedidos.db`),
      },
      {
        why: "caminho relativo, que só vale de um lugar",
        answer: mapa("loja.conf", ERROS, PEDIDOS),
      },
      { why: "falta uma das três linhas", answer: [`echo config=${CONFIG} > ~/mapa.txt`] },
    ],
  },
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
  "o-plano-de-limpeza": {
    accept: [{ answer: ["8", "6", "5", "3"] }],
    reject: [
      { why: "marca o log que já tem cópia no backup", answer: ["3", "4", "5", "6", "8"] },
      { why: "marca a imagem que se baixa de novo", answer: ["3", "5", "6", "7", "8"] },
      { why: "acredita que /lib é uma cópia repetida", answer: ["3", "5", "8"] },
      { why: "deixa apagar as fotos da loja", answer: ["3", "5", "6"] },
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
