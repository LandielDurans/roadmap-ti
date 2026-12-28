import type { LessonProofs } from "../../proofs";

const copia = (corpo: string) => `cat > ~/copia.sh <<'FIM'\n${corpo}\nFIM`;
const cobra = (corpo: string) => `cat > ~/cobra.sh <<'FIM'\n${corpo}\nFIM`;

/** Cobra com outros limites: reclama a partir de `h` horas, ou se `novo * x < anterior * y`. */
const limites = (h: number, x: number, y: number) =>
  cobra(
    `n=$(ls -t "$1" | sed -n 1p); a=$(ls -t "$1" | sed -n 2p)\n[ -n "$n" ] || { echo vazia; exit 1; }\n[ $(( $(date +%s) - $(stat -c %Y "$1/$n") )) -lt ${h * 3600} ] || { echo velha; exit 1; }\n[ $(( $(stat -c %s "$1/$n") * ${x} )) -ge $(( $(stat -c %s "$1/$a") * ${y} )) ] || { echo encolheu; exit 1; }`,
  );

const C = "/mnt/copias/2026-03-07";
const LIGA = "sudo systemctl enable --now estoque";
const RELATO = "echo 2026-03-07 > ~/relato.txt";
const volta = (data: string) => [
  `sudo cp -a /mnt/copias/${data}/etc/estoque /etc/`,
  `sudo estoque carrega /mnt/copias/${data}/estoque.txt`,
  LIGA,
  `echo ${data} > ~/relato.txt`,
];

export const proofs: LessonProofs = {
  "quantas-horas-se-foram": {
    accept: [{ answer: "39" }],
    reject: [
      { answer: "15", why: "contou desde a cópia que falhou" },
      { answer: "24", why: "é a perda máxima sem nenhuma falha" },
      { answer: "48", why: "arredondou para dois dias" },
    ],
  },
  "a-rotina-em-seis-linhas": {
    accept: [{ answer: ["RESTIC_PASSWORD_FILE", "init", "forget", "--prune", "check", "latest"] }],
    reject: [
      {
        answer: ["RESTIC_PASSWORD", "init", "forget", "--prune", "check", "latest"],
        why: "essa leva a própria senha, e não o caminho",
      },
      {
        answer: ["RESTIC_PASSWORD_FILE", "init", "prune", "--forget", "check", "latest"],
        why: "trocou o comando pela opção",
      },
      {
        answer: ["RESTIC_PASSWORD_FILE", "init", "forget", "--dry-run", "check", "latest"],
        why: "ensaio não devolve espaço",
      },
      {
        answer: ["RESTIC_PASSWORD_FILE", "init", "forget", "--prune", "snapshots", "latest"],
        why: "lista, e não relê",
      },
    ],
  },
  "a-copia-do-estoque": {
    accept: [
      // Sem pasta provisória: apaga a de hoje quando o despejo falha.
      {
        answer: [
          copia(
            'h=/backup/estoque/$(date +%F)\nmkdir -p "$h" && cd "$h" || exit 1\nif ! /usr/local/bin/estoque despeja > estoque.txt; then\n  cd / && rm -r "$h"\n  echo "despejo falhou" >&2\n  exit 1\nfi\nsha256sum estoque.txt > SHA256SUMS',
          ),
        ],
      },
      // Despeja fora, e só cria a pasta depois.
      {
        answer: [
          copia(
            't=$(mktemp)\nestoque despeja > "$t" || exit 4\nd=/backup/estoque/$(date +%Y-%m-%d)\ninstall -d "$d"\nmv "$t" "$d/estoque.txt"\n(cd "$d" && sha256sum -- * > /tmp/soma && mv /tmp/soma SHA256SUMS)',
          ),
          // Seguiu a dica, testou a falha e deixou o serviço parado.
          "sudo systemctl stop estoque",
        ],
      },
    ],
    reject: [
      {
        answer: [
          copia(
            'set -e\nh=/backup/estoque/$(date +%F)\nmkdir -p "$h"\ncd "$h"\ncp /var/lib/estoque/itens.tsv estoque.txt\nsha256sum estoque.txt > SHA256SUMS',
          ),
        ],
        why: "copiou o arquivo do banco aberto",
      },
      {
        answer: [
          copia(
            'set -e\nh=/backup/estoque/$(date +%F)\nmkdir -p "$h"\ncd "$h"\nestoque despeja > estoque.txt\nsha256sum estoque.txt > SHA256SUMS',
          ),
        ],
        why: "na falha, deixa a pasta de hoje com um arquivo pela metade",
      },
      {
        answer: [
          copia(
            'h=/backup/estoque/$(date +%F)\nestoque despeja > /tmp/e || exit 1\nmkdir -p "$h"\nmv /tmp/e "$h/estoque.txt"\nsha256sum "$h/estoque.txt" > "$h/SHA256SUMS"',
          ),
        ],
        why: "a soma guarda o caminho deste servidor",
      },
      {
        answer: [
          copia(
            'h=/backup/estoque/$(date +%F)\nestoque despeja > /tmp/e || exit 0\nmkdir -p "$h"\nmv /tmp/e "$h/estoque.txt"\ncd "$h" && sha256sum estoque.txt > SHA256SUMS',
          ),
        ],
        why: "falha calada, com código 0",
      },
      {
        answer: [
          copia(
            'rm -rf /backup/estoque/*\nset -e\nh=/backup/estoque/$(date +%F)\nestoque despeja > /tmp/e\nmkdir -p "$h"\nmv /tmp/e "$h/estoque.txt"\ncd "$h" && sha256sum estoque.txt > SHA256SUMS',
          ),
        ],
        why: "apagou a cópia de ontem",
      },
    ],
  },
  "o-alarme-da-falta": {
    accept: [
      {
        answer: [
          cobra(
            'recente=$(find "$1" -type f -mmin -1560)\n[ -n "$recente" ] || { echo "nada nas últimas 26 horas"; exit 1; }\nls -lt "$1" | awk \'NR == 2 {n = $5} NR == 3 {a = $5} END {if (n < a / 2) {print "encolheu: " a " -> " n; exit 1}}\'',
          ),
        ],
      },
    ],
    reject: [
      {
        answer: [
          cobra('n=$(find "$1" -type f -mmin -1560)\n[ -n "$n" ] || { echo "nada"; exit 1; }'),
        ],
        why: "não olha o tamanho",
      },
      {
        answer: [
          cobra(
            'n=$(ls -t "$1" | sed -n 1p); a=$(ls -t "$1" | sed -n 2p)\n[ -n "$n" ] || { echo vazia; exit 1; }\n[ $(( $(stat -c %s "$1/$n") * 2 )) -ge "$(stat -c %s "$1/$a")" ] || { echo encolheu; exit 1; }',
          ),
        ],
        why: "não olha a idade",
      },
      {
        answer: [
          cobra(
            'n=$(ls -r "$1" | sed -n 1p); a=$(ls -r "$1" | sed -n 2p)\n[ -n "$n" ] || { echo vazia; exit 1; }\n[ $(( $(date +%s) - $(stat -c %Y "$1/$n") )) -lt 93600 ] || { echo velha; exit 1; }\n[ $(( $(stat -c %s "$1/$n") * 2 )) -ge "$(stat -c %s "$1/$a")" ] || { echo encolheu; exit 1; }',
          ),
        ],
        why: "escolheu o mais novo pelo nome",
      },
      { answer: [cobra('echo "alarme: $1"\nexit 1')], why: "toca sempre" },
      { answer: [limites(24, 2, 1)], why: "alarme com 25 horas, antes das 26" },
      { answer: [limites(29, 2, 1)], why: "cala com 27 horas" },
      { answer: [limites(26, 5, 4)], why: "alarme com pouco mais da metade" },
      { answer: [limites(26, 5, 2)], why: "cala com menos da metade" },
      {
        answer: [
          cobra(
            'n=$(ls -t "$1" | sed -n 1p); a=$(ls -t "$1" | sed -n 2p)\n[ -n "$n" ] || exit 0\n[ $(( $(date +%s) - $(stat -c %Y "$1/$n") )) -lt 93600 ] || { echo velha; exit 1; }\n[ $(( $(stat -c %s "$1/$n") * 2 )) -ge "$(stat -c %s "$1/$a")" ] || { echo encolheu; exit 1; }',
          ),
        ],
        why: "pasta vazia passou calada",
      },
    ],
  },
  "a-copia-que-presta": {
    accept: [
      { answer: volta("2026-03-07") },
      // Sem `cp -a`: põe grupo e permissão na mão, com o serviço habilitado antes.
      {
        answer: [
          "sudo mkdir -p /etc/estoque",
          `sudo install -o root -g www-data -m 640 ${C}/etc/estoque/estoque.conf /etc/estoque/`,
          `sudo estoque carrega ${C}/estoque.txt`,
          "sudo systemctl enable estoque",
          "sudo systemctl start estoque",
          "printf 2026-03-07 > ~/relato.txt",
        ],
      },
      { answer: [`sudo rsync -a ${C}/etc/ /etc/`, ...volta("2026-03-07").slice(1)] },
    ],
    reject: [
      { answer: volta("2026-03-09"), why: "a mais nova está íntegra e tem 3 itens" },
      { answer: volta("2026-03-08"), why: "tem 40 itens, e a soma não confere" },
      { answer: volta("2026-03-06"), why: "presta, e há uma mais nova que também presta" },
      {
        answer: [
          `sudo cp -r ${C}/etc/estoque /etc/`,
          `sudo estoque carrega ${C}/estoque.txt`,
          LIGA,
          RELATO,
        ],
        why: "a configuração voltou sem o grupo, e o serviço não a lê",
      },
      {
        answer: [
          `sudo cp -r ${C}/etc/estoque /etc/`,
          "sudo chmod 644 /etc/estoque/estoque.conf",
          `sudo estoque carrega ${C}/estoque.txt`,
          LIGA,
          RELATO,
        ],
        why: "abriu a configuração para todos em vez de devolver o grupo",
      },
      {
        answer: [
          `sudo cp -a ${C}/etc/estoque /etc/`,
          `sudo estoque carrega ${C}/estoque.txt`,
          "sudo systemctl start estoque",
          RELATO,
        ],
        why: "não volta no boot",
      },
    ],
  },
};
