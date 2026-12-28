import { lessonExercises } from "@/domain/lesson";
import type { LessonProofs } from "../../proofs";
import { lesson } from "./lx-raid-e-saude-do-disco";

/** O script que a aula entrega: é ele que a pessoa copia. */
const vigias = lessonExercises(lesson).find((e) => e.id === "o-vigia-dos-servidores");
const MODELO = vigias?.kind === "terminal" ? (vigias.solution[0] ?? "") : "";
const vigia = (corpo: string) => `cat > ~/vigia.sh <<'FIM'\n${corpo}\nFIM`;
const TROCAR = "printf 'banco-sda\\ncopias-sda\\n' > ~/trocar.txt";
const CABO = "echo banco-sdb > ~/cabo.txt";

export const proofs: LessonProofs = {
  "o-espaco-que-sobra": {
    accept: [{ answer: "12" }],
    reject: [
      { answer: "16", why: "esqueceu a paridade, ou contou o reserva" },
      { answer: "20", why: "somou os cinco" },
      { answer: "8", why: "descontou como se fosse RAID 6 de quatro" },
    ],
  },
  "o-conjunto-degradado": {
    accept: [{ answer: ["8", "11"] }],
    reject: [
      { answer: ["8"], why: "tomou a reconstrução por conjunto completo" },
      { answer: ["2", "8", "11"], why: "RAID 0 não mostra colchetes" },
      { answer: ["5", "8", "11"], why: "o reserva não é falha" },
      { answer: ["7", "10"], why: "marcou a linha do nome, e o pedido é a do estado" },
    ],
  },
  "que-disco-trocar": {
    accept: [
      { answer: ["echo copias-sda > ~/trocar.txt", "echo banco-sda >> ~/trocar.txt", CABO] },
      {
        answer: [
          "cd /srv/smart/marco",
          "ls banco-sda.txt copias-sda.txt > ~/trocar.txt",
          "ls banco-sdb.txt > ~/cabo.txt",
        ],
      },
    ],
    reject: [
      {
        answer: ["printf 'banco-sda\\ncopias-sda\\nweb1-sdb\\n' > ~/trocar.txt", CABO],
        why: "incluiu o de valor alto e parado",
      },
      {
        answer: ["printf 'banco-sda\\nbanco-sdb\\ncopias-sda\\n' > ~/trocar.txt", CABO],
        why: "erro de transferência não é setor ruim",
      },
      { answer: ["echo copias-sda > ~/trocar.txt", CABO], why: "olhou só o atributo 5" },
      { answer: ["ls /srv/smart/marco > ~/trocar.txt", CABO], why: "listou todos" },
      { answer: [TROCAR], why: "faltou o do cabo" },
    ],
  },
  "anotar-e-avisar": {
    accept: [
      { answer: ["/etc/mdadm/mdadm.conf", "MAILADDR", "update-initramfs -u", "--test"] },
      { answer: ["/etc/mdadm/mdadm.conf", "mailaddr", "update-initramfs -u -k all", "-t"] },
    ],
    reject: [
      {
        answer: ["/etc/mdadm.conf", "MAILADDR", "update-initramfs -u", "--test"],
        why: "é o caminho da família Red Hat",
      },
      {
        answer: ["/etc/mdadm/mdadm.conf", "MAILADDR", "dracut -f", "--test"],
        why: "é o comando da família Red Hat",
      },
      {
        answer: ["/etc/mdadm/mdadm.conf", "EMAIL", "update-initramfs -u", "--test"],
        why: "a palavra é MAILADDR",
      },
      {
        answer: ["/etc/mdadm/mdadm.conf", "MAILADDR", "update-initramfs -u", "--detail"],
        why: "não manda mensagem de teste",
      },
    ],
  },
  "o-vigia-dos-servidores": {
    accept: [
      // O modelo aponta também o conjunto que nem subiu: se calar, some.
      {
        answer: [
          MODELO,
          "mkdir -p c/s1; printf 'md0 : inactive sda1[0](S)\\n      1046528 blocks super 1.2\\n' > c/s1/mdstat",
          "[ \"$(bash ~/vigia.sh c)\" = 's1 md0' ] || rm ~/vigia.sh",
        ],
      },
      // Só `grep`, com o nome tirado do caminho e a decisão pelo par de números.
      {
        answer: [
          vigia(
            'cd "$1" || exit 2\nsaida=$(\n  for s in *; do\n    if ! grep -q "^md" "$s/mdstat"; then echo "$s sem-dados"; continue; fi\n    awk -v s="$s" \'/^md/ {m = $1} match($0, /\\[[0-9]+\\/[0-9]+\\]/) {split(substr($0, RSTART + 1, RLENGTH - 2), n, "/"); if (n[1] != n[2]) print s, m}\' "$s/mdstat"\n  done\n)\n[ -z "$saida" ] && exit 0\necho "$saida"\nexit 1',
          ),
        ],
      },
    ],
    reject: [
      {
        answer: [vigia("echo 'banco md1'\necho 'web2 md0'\necho 'copias sem-dados'\nexit 1")],
        why: "escreveu a resposta de hoje",
      },
      {
        answer: [
          vigia(
            'r=0\nfor f in "$1"/*/mdstat; do\n  s=$(basename "$(dirname "$f")")\n  for m in $(awk \'/^md/ {m = $1} /\\[U*_[U_]*\\]/ {print m}\' "$f"); do echo "$s $m"; r=1; done\ndone\nexit $r',
          ),
        ],
        why: "calou diante do arquivo vazio",
      },
      {
        answer: [
          vigia(
            'r=0\nfor f in "$1"/*/mdstat; do\n  s=$(basename "$(dirname "$f")")\n  [ -s "$f" ] || { echo "$s sem-dados"; r=1; continue; }\n  for m in $(awk \'/^md/ {m = $1} /\\[U+_\\]/ {print m}\' "$f"); do echo "$s $m"; r=1; done\ndone\nexit $r',
          ),
        ],
        why: "só vê o lugar vazio no fim",
      },
      {
        answer: [
          vigia(
            'for f in "$1"/*/mdstat; do\n  s=$(basename "$(dirname "$f")")\n  [ -s "$f" ] || { echo "$s sem-dados"; continue; }\n  for m in $(awk \'/^md/ {m = $1} /\\[U*_[U_]*\\]/ {print m}\' "$f"); do echo "$s $m"; done\ndone\nexit 0',
          ),
        ],
        why: "sai sempre com 0",
      },
      {
        answer: [
          vigia(
            'r=0\nfor f in /srv/coletas/*/mdstat; do\n  s=$(basename "$(dirname "$f")")\n  [ -s "$f" ] || { echo "$s sem-dados"; r=1; continue; }\n  for m in $(awk \'/^md/ {m = $1} /\\[U*_[U_]*\\]/ {print m}\' "$f"); do echo "$s $m"; r=1; done\ndone\nexit $r',
          ),
        ],
        why: "ignorou a pasta recebida",
      },
    ],
  },
  "a-gaveta-certa": {
    accept: [
      {
        answer: [
          "/dev/sda2",
          "--fail",
          "LAB-0417",
          "/dev/sdb",
          "/dev/sda",
          "--add",
          "/proc/mdstat",
        ],
      },
      { answer: ["failed", "-f", "LAB-0417", "/dev/sdb", "/dev/sda", "-a", "/proc/mdstat"] },
    ],
    reject: [
      {
        answer: [
          "/dev/sdb2",
          "--fail",
          "LAB-0933",
          "/dev/sda",
          "/dev/sdb",
          "--add",
          "/proc/mdstat",
        ],
        why: "tirou o disco bom",
      },
      {
        answer: [
          "/dev/sda2",
          "--fail",
          "LAB-0933",
          "/dev/sdb",
          "/dev/sda",
          "--add",
          "/proc/mdstat",
        ],
        why: "puxou a peça errada",
      },
      {
        answer: [
          "/dev/sda2",
          "--fail",
          "LAB-0417",
          "/dev/sda",
          "/dev/sdb",
          "--add",
          "/proc/mdstat",
        ],
        why: "aponta a gravação para o único disco bom",
      },
      {
        answer: [
          "/dev/sda1",
          "--fail",
          "LAB-0417",
          "/dev/sdb",
          "/dev/sda",
          "--add",
          "/proc/mdstat",
        ],
        why: "no `md1` a partição é a 2",
      },
      {
        answer: [
          "/dev/sda2",
          "--re-add",
          "LAB-0417",
          "/dev/sdb",
          "/dev/sda",
          "--add",
          "/proc/mdstat",
        ],
        why: "o disco ativo não sai sem ser marcado como falho",
      },
    ],
  },
};
