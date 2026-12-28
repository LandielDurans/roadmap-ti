import type { LessonProofs } from "../../proofs";

const CONF = "/etc/balsa/embarque.conf";
const pasta = (corpo: string) => [
  `cat > pasta.sh <<'FIM'\n#!/bin/bash\nset -euo pipefail\n${corpo}\nFIM`,
  "bash pasta.sh",
];
const avisar = (corpo: string) => [
  `cat > avisar.sh <<'FIM'\n#!/bin/bash\nset -euo pipefail\ncd /home/ana/balsa/avisos || exit 1\n${corpo}\nFIM`,
  "./avisar.sh atraso-0603",
];

const CONTA = `id embarque > /dev/null 2>&1 || { sudo useradd --system --shell /usr/sbin/nologin embarque; echo "mudou: conta"; }`;
const PASTA = `if [ "$(stat -c %U:%G:%a /srv/embarque 2> /dev/null)" != embarque:embarque:750 ]; then
  sudo install -d -o embarque -g embarque -m 750 /srv/embarque
  echo "mudou: pasta"
fi`;
const LIMITE = `if [ "$(grep '^LIMITE=' "$conf")" != LIMITE=60 ]; then
  sudo sed -i '/^LIMITE=/d' "$conf"
  sudo sed -i '$a\\' "$conf"
  echo "LIMITE=60" | sudo tee -a "$conf" > /dev/null
  echo "mudou: limite"
fi`;
const preparar = (partes: { conta?: string; pasta?: string; limite?: string }, topo = "") => [
  `cat > preparar.sh <<'FIM'\n#!/bin/bash\nset -euo pipefail\nconf=${CONF}\n${topo}\n${partes.conta ?? CONTA}\n${partes.pasta ?? PASTA}\n${partes.limite ?? LIMITE}\nFIM`,
  "bash preparar.sh",
];

export const proofs: LessonProofs = {
  "tres-vezes-o-mesmo-passo": {
    accept: [{ answer: "CAIS=norte\nLIMITE=40\nLIMITE=60\nLIMITE=60\nLIMITE=60\n" }],
    reject: [
      { why: "acha que o passo é um estado", answer: "CAIS=norte\nLIMITE=60" },
      { why: "acha que a repetição não acumula", answer: "CAIS=norte\nLIMITE=40\nLIMITE=60" },
      { why: "confunde com `>`", answer: "LIMITE=60" },
    ],
  },
  "a-pasta-que-abriram": {
    accept: [
      {
        answer: pasta(
          "sudo mkdir -p /srv/embarque\nsudo chown embarque:embarque /srv/embarque\nsudo chmod 750 /srv/embarque",
        ),
      },
      { answer: pasta("sudo install -d -m 0750 --owner=embarque --group=embarque /srv/embarque") },
    ],
    reject: [
      { why: "só consertou à mão", answer: ["sudo chmod 750 /srv/embarque", "bash pasta.sh"] },
      {
        why: "`mkdir -m` não conserta a que existe",
        answer: pasta("sudo mkdir -p -m 750 /srv/embarque"),
      },
      { why: "esqueceu o dono", answer: pasta("sudo install -d -m 750 /srv/embarque") },
      {
        why: "apaga e cria de novo",
        answer: pasta(
          "sudo rm -rf /srv/embarque\nsudo install -d -o embarque -g embarque -m 750 /srv/embarque",
        ),
      },
      {
        why: "conserta e não cria",
        answer: pasta("sudo chown embarque:embarque /srv/embarque\nsudo chmod 750 /srv/embarque"),
      },
      {
        why: "escreveu e não rodou",
        answer: pasta("sudo install -d -o embarque -g embarque -m 750 /srv/embarque").slice(0, 1),
      },
    ],
  },
  "so-a-minha-linha": {
    accept: [{ answer: ["--count", "^", ".*", "--append"] }],
    reject: [
      { why: "sem prender ao começo, conta a de outra equipe", answer: ["-c", ".", ".*", "-a"] },
      { why: "só troca se o valor for 60", answer: ["-c", "^", "60", "-a"] },
      { why: "no molde, `*` sozinho não é qualquer texto", answer: ["-c", "^", "*", "-a"] },
    ],
  },
  "o-que-a-segunda-estraga": {
    accept: [{ answer: ["4", "6", "8"] }],
    reject: [
      { why: "só vê a que para o script", answer: ["4"] },
      { why: "acusa o enable, que aceita repetição", answer: ["4", "6", "7"] },
      { why: "acusa o mkdir -p", answer: ["3", "4", "6"] },
    ],
  },
  "um-aviso-so": {
    accept: [
      {
        answer: avisar(
          'if [ -d "enviados/$1" ]; then exit 0; fi\nmkdir "enviados/$1" || exit 1\n./enviar.sh "$1"',
        ),
      },
      {
        answer: avisar(
          'if ! mkdir enviados/"$1" 2>/dev/null; then\n  [ -d enviados/"$1" ] && exit 0\n  exit 1\nfi\nexec ./enviar.sh "$1"',
        ),
      },
    ],
    reject: [
      { why: "não mudou nada", answer: ["./avisar.sh atraso-0603"] },
      {
        why: "marca depois de enviar",
        answer: avisar(
          '[ -d "enviados/$1" ] && exit 0\n[ -d enviados ] || exit 1\n./enviar.sh "$1"\nmkdir "enviados/$1"',
        ),
      },
      {
        why: "marca a mesma para todos",
        answer: avisar('mkdir enviados/marca 2>/dev/null || exit 0\n./enviar.sh "$1"'),
      },
      {
        why: "trata toda falha como já enviado",
        answer: avisar('mkdir "enviados/$1" 2>/dev/null || exit 0\n./enviar.sh "$1"'),
      },
      {
        why: "`mkdir -p` nunca falha, e envia sempre",
        answer: avisar('mkdir -p "enviados/$1" && ./enviar.sh "$1"'),
      },
      {
        why: "repetido termina com erro",
        answer: avisar('mkdir "enviados/$1" 2>/dev/null || exit 1\n./enviar.sh "$1"'),
      },
      {
        why: "decora o nome do enunciado",
        answer: avisar(
          '[ "$1" = atraso-0603 ] && mkdir enviados/atraso-0603 2>/dev/null || exit 0\n./enviar.sh "$1"',
        ),
      },
      {
        why: "cria a pasta que falta e esconde o problema",
        answer: avisar(
          'mkdir -p enviados\nif mkdir "enviados/$1" 2>/dev/null; then ./enviar.sh "$1"; fi',
        ),
      },
    ],
  },
  "preparar-duas-vezes": {
    accept: [
      {
        // Funções, `awk` no lugar do `sed` e troca com `mv`.
        answer: [
          `cat > preparar.sh <<'FIM'
#!/bin/bash
set -euo pipefail
conf=${CONF}
mudou() { echo "mudou: $1"; }
if ! getent passwd embarque > /dev/null; then
  sudo useradd -r -s /usr/sbin/nologin embarque
  mudou "a conta embarque"
fi
atual=$(stat -c '%U %G %a' /srv/embarque 2> /dev/null || true)
if [ "$atual" != "embarque embarque 750" ]; then
  sudo mkdir -p /srv/embarque
  sudo chown embarque:embarque /srv/embarque
  sudo chmod 750 /srv/embarque
  mudou "a pasta, que estava assim: $atual"
fi
if [ "$(grep -c '^LIMITE=' $conf)" = 1 ] && grep -qx 'LIMITE=60' $conf; then
  :
else
  { grep -v '^LIMITE=' $conf; echo LIMITE=60; } | sudo tee $conf.novo > /dev/null
  sudo mv $conf.novo $conf
  mudou "o limite"
fi
FIM`,
          "bash preparar.sh",
        ],
      },
      {
        answer: preparar({
          limite: `n=$(grep -c '^LIMITE=' "$conf" || true)
if [ "$n" -eq 1 ]; then
  if ! grep -qx LIMITE=60 "$conf"; then
    sudo sed -i 's/^LIMITE=.*/LIMITE=60/' "$conf"
    echo "mudou: limite"
  fi
else
  sudo sed -i '/^LIMITE=/d' "$conf"
  sudo sed -i '$a\\' "$conf"
  echo LIMITE=60 | sudo tee -a "$conf" > /dev/null
  echo "mudou: limite"
fi`,
        }),
      },
    ],
    reject: [
      {
        why: "fez tudo à mão e deixou o script vazio",
        answer: [
          "sudo useradd --system --shell /usr/sbin/nologin embarque",
          "sudo install -d -o embarque -g embarque -m 750 /srv/embarque",
          `sudo sed -i 's/^LIMITE=.*/LIMITE=60/' ${CONF}`,
        ],
      },
      {
        why: "acrescenta a cada rodada",
        answer: preparar({
          limite: 'echo "LIMITE=60" | sudo tee -a "$conf" > /dev/null; echo "mudou: limite"',
        }),
      },
      {
        why: "reescreve o arquivo inteiro",
        answer: preparar({
          limite:
            'grep -qx LIMITE=60 "$conf" || { echo "LIMITE=60" | sudo tee "$conf" > /dev/null; echo "mudou: limite"; }',
        }),
      },
      {
        why: "só cria se a pasta não existe",
        answer: preparar({
          pasta:
            '[ -d /srv/embarque ] || { sudo install -d -o embarque -g embarque -m 750 /srv/embarque; echo "mudou: pasta"; }',
        }),
      },
      {
        why: "para na conta que existe",
        answer: preparar({
          conta: 'sudo useradd --system --shell /usr/sbin/nologin embarque; echo "mudou: conta"',
        }),
      },
      {
        why: "conta que abre terminal",
        answer: preparar({
          conta:
            'id embarque > /dev/null 2>&1 || { sudo useradd --system --shell /bin/bash embarque; echo "mudou: conta"; }',
        }),
      },
      {
        why: "sai cedo se já rodou uma vez",
        answer: preparar({}, "if id embarque > /dev/null 2>&1; then exit 0; fi"),
      },
      {
        why: "regrava o arquivo toda vez, calado",
        answer: preparar({
          limite: `sudo sed -i '/^LIMITE=/d' "$conf"\nsudo sed -i '$a\\' "$conf"\necho LIMITE=60 | sudo tee -a "$conf" > /dev/null`,
        }),
      },
      {
        why: "troca também a linha de outra equipe",
        answer: preparar({
          limite: `if ! grep -qx LIMITE=60 "$conf"; then sudo sed -i 's/LIMITE=.*/LIMITE=60/' "$conf"; echo "mudou: limite"; fi`,
        }),
      },
      {
        why: "aceita 600 como 60",
        answer: preparar({
          limite: LIMITE.replace(
            `[ "$(grep '^LIMITE=' "$conf")" != LIMITE=60 ]`,
            `! grep -q '^LIMITE=60' "$conf"`,
          ),
        }),
      },
      {
        why: "vê uma linha certa e não a sobra",
        answer: preparar({
          limite: LIMITE.replace(
            `[ "$(grep '^LIMITE=' "$conf")" != LIMITE=60 ]`,
            `! grep -qx 'LIMITE=60' "$conf"`,
          ),
        }),
      },
      {
        why: "cola a linha na última",
        answer: preparar({ limite: LIMITE.replace(`  sudo sed -i '$a\\' "$conf"\n`, "") }),
      },
      {
        why: "só troca o valor, e não cobre a falta",
        answer: preparar({
          limite: `if ! grep -qx LIMITE=60 "$conf"; then sudo sed -i 's/^LIMITE=.*/LIMITE=60/' "$conf"; echo "mudou: limite"; fi`,
        }),
      },
      {
        why: "diz que mudou sempre",
        answer: preparar({
          pasta:
            'sudo install -d -o embarque -g embarque -m 750 /srv/embarque\necho "mudou: pasta"',
        }),
      },
      { why: "conserta calado", answer: preparar({ pasta: PASTA.replace(/\n {2}echo .*/, "") }) },
      {
        why: "tira do serviço o direito de ler o arquivo",
        answer: preparar({
          limite: LIMITE.replace('  echo "mudou', '  sudo chmod 600 "$conf"\n  echo "mudou'),
        }),
      },
    ],
  },
};
