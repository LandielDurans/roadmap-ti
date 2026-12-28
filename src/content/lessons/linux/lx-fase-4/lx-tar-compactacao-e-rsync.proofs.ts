import { lessonExercises } from "@/domain/lesson";
import type { LessonProofs } from "../../proofs";
import { lesson } from "./lx-tar-compactacao-e-rsync";

const PACOTE = "sudo tar -czf /srv/copias/site.tar.gz -C /srv site";
const PASTA = "sudo mkdir -p /srv/restauro";
const VOLTA = "sudo tar -xf /srv/copias/site.tar.gz -C /srv/restauro";
/** O script que a aula entrega: é ele que a pessoa copia. */
const espelho = lessonExercises(lesson).find((e) => e.id === "o-espelho-com-trava");
const MODELO = espelho?.kind === "terminal" ? (espelho.solution[0] ?? "") : "";
/** Roda o modelo com estes argumentos, e some com ele se não terminar em erro. */
const recusa = (args: string) => `sudo bash ~/espelha.sh ${args} && rm ~/espelha.sh`;
const script = (corpo: string) => `cat > ~/espelha.sh <<'FIM'\n${corpo}\nFIM`;

export const proofs: LessonProofs = {
  "o-site-vai-e-volta": {
    accept: [
      {
        answer: [
          "cd /srv",
          "sudo tar --create --gzip --file=copias/site.tar.gz site",
          PASTA,
          "cd restauro",
          "sudo tar --extract --file ../copias/site.tar.gz",
        ],
      },
      {
        answer: [
          "sudo tar -cf /srv/copias/site.tar -C /srv site",
          "sudo gzip /srv/copias/site.tar",
          PASTA,
          "sudo tar -xpzf /srv/copias/site.tar.gz -C /srv/restauro --same-owner",
        ],
      },
    ],
    reject: [
      {
        answer: [
          PACOTE,
          "sudo install -d -o ana /srv/restauro",
          "tar -xf /srv/copias/site.tar.gz -C /srv/restauro",
        ],
        why: "extraiu sem `sudo`: tudo ficou em nome da ana",
      },
      {
        answer: [
          "sudo chown ana /srv/copias",
          "tar -czf /srv/copias/site.tar.gz -C /srv site",
          PASTA,
          VOLTA,
        ],
        why: "empacotou sem `sudo`: o `config.ini` ficou fora",
      },
      {
        answer: [
          "sudo tar -czf /srv/copias/site.tar.gz /srv/site",
          "sudo tar -xf /srv/copias/site.tar.gz -C /",
          PASTA,
          "sudo cp -a /srv/site /srv/restauro/",
        ],
        why: "os nomes no pacote começam em `srv/`",
      },
      { answer: [PACOTE], why: "não restaurou" },
      {
        answer: ["sudo tar -cf /srv/copias/site.tar.gz -C /srv site", PASTA, VOLTA],
        why: "o nome diz `.gz`, e o conteúdo não foi compactado",
      },
    ],
  },
  "um-pacote-sem-instalar": {
    accept: [
      { answer: ["-print0", "rpm2cpio", "-i"] },
      { answer: ["-print0", "rpm2cpio", "--extract"] },
    ],
    reject: [
      {
        answer: ["-print", "rpm2cpio", "-i"],
        why: "nomes separados por linha, e o `-0` quer nulo",
      },
      { answer: ["-print0", "rpm -i", "-i"], why: "isso instala o pacote" },
      { answer: ["-print0", "rpm2cpio", "-t"], why: "só lista" },
    ],
  },
  "o-site-para-longe": {
    accept: [
      { answer: ["--partial", "/cache/", "/srv/site/"] },
      { answer: ["-P", "'/cache'", "/srv/site/."] },
    ],
    reject: [
      { answer: ["--partial", "cache/", "/srv/site/"], why: "tira também a `app/cache`" },
      { answer: ["--partial", "/srv/site/cache/", "/srv/site/"], why: "o topo é o da cópia" },
      { answer: ["--partial", "/cache/", "/srv/site"], why: "criaria `/backup/site/site`" },
      { answer: ["--delete", "/cache/", "/srv/site/"], why: "não guarda o pedaço, e apaga" },
    ],
  },
  "ler-o-ensaio": {
    accept: [{ answer: ["1", "2", "4"] }],
    reject: [
      { answer: ["1", "2"], why: "não viu a versão antiga que é substituída" },
      { answer: ["1", "2", "4", "5", "7"], why: "arquivo novo não tira nada do destino" },
      { answer: ["1", "2", "3", "4"], why: "na 3 só a permissão muda" },
    ],
  },
  "o-espelho-com-trava": {
    accept: [
      // O modelo recusa a raiz nos dois lugares, escrita de qualquer jeito, e não apaga nada.
      {
        answer: [
          MODELO,
          recusa(""),
          recusa("/srv/fotos"),
          ...['""', "/", "//", "/."].flatMap((raiz) => [
            recusa(`/srv/fotos ${raiz}`),
            recusa(`${raiz} /backup/fotos`),
          ]),
        ],
      },
      // Seguiu a dica, testou sem o disco e o deixou desmontado.
      { answer: [MODELO, "sudo umount /srv/fotos"] },
      {
        answer: [
          script(
            `findmnt -M "\${1%/}" > /dev/null || { echo "sem disco" >&2; exit 3; }\nexec rsync -aHAX --delete-after "$1/" "$2/"`,
          ),
        ],
      },
      {
        answer: [
          script(
            'set -euo pipefail\ncd "$1"\nmountpoint -q . || exit 1\nrsync --archive --delete ./ "$2"',
          ),
        ],
      },
    ],
    reject: [
      { answer: [script(`rsync -a --delete "\${1%/}/" "\${2%/}/"`)], why: "sem trava" },
      {
        answer: [
          script(`[ -n "$(ls -A "$1")" ] || exit 1\nrsync -a --delete "\${1%/}/" "\${2%/}/"`),
        ],
        why: "a pasta de baixo não está vazia, e a trava passa",
      },
      {
        answer: [script('mountpoint -q "$1" || exit 1\nrsync -a --delete "$1" "$2"')],
        why: "sem a barra, cria `fotos/fotos`",
      },
      {
        answer: [script(`mountpoint -q "$1" || exit 1\nrsync -a "\${1%/}/" "\${2%/}/"`)],
        why: "não apaga o que saiu da origem",
      },
      {
        answer: [script(`mountpoint -q "$1" || exit 0\nrsync -a --delete "\${1%/}/" "\${2%/}/"`)],
        why: "sem disco, sai com sucesso, como na abertura",
      },
      {
        answer: [
          script(
            "mountpoint -q /srv/fotos || exit 1\nrsync -a --delete /srv/fotos/ /backup/fotos/",
          ),
        ],
        why: "ignorou os caminhos recebidos",
      },
    ],
  },
  "o-que-ficou-na-copia": {
    accept: [{ answer: "1: 4\n2: 6\n3: 6\n4: 2\ncopia/img/cache/c2\ncopia/index.html" }],
    reject: [
      {
        answer: "1: 4\n2: 6\n3: 0\n4: 2\ncopia/img/cache/c2\ncopia/index.html",
        why: "não viu o `n`",
      },
      {
        answer: "1: 4\n2: 6\n3: 6\n4: 1\ncopia/index.html",
        why: "achou que `/cache/` alcança `img/cache`",
      },
      {
        answer: "1: 4\n2: 4\n3: 4\n4: 2\ncopia/img/cache/c2\ncopia/index.html",
        why: "tratou as duas primeiras como a mesma cópia",
      },
      {
        answer:
          "1: 4\n2: 6\n3: 6\n4: 5\ncopia/img/cache/c2\ncopia/index.html\ncopia/site/cache/c1\ncopia/site/img/cache/c2\ncopia/site/index.html",
        why: "esqueceu que o `--delete` tira a pasta `site` da cópia",
      },
    ],
  },
};
