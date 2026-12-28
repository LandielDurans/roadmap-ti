import type { LessonProofs } from "../../proofs";

const script = (corpo: string) => `cat > ~/confere.sh <<'FIM'\n${corpo}\nFIM`;

// O gabarito da aula, para estragar um ponto por vez.
const CERTO = script(`#!/bin/bash
set -euo pipefail
if [ $# -ne 1 ] || [ ! -f "$1" ] || [ ! -r "$1" ]; then
    echo "uso: confere.sh ARQUIVO, que precisa existir" >&2
    exit 2
fi
formato='^[0-9]{2}:[0-9]{2}:[0-9]{2} T=-?[0-9]+\\.[0-9] H=[0-9]+$'
boas=$(grep -cE -- "$formato" "$1" || true)
ruins=$(grep -cvE -- "$formato" "$1" || true)
echo "boas=$boas ruins=$ruins"
[ "$ruins" -eq 0 ]`);
const troca = (de: string, para: string) => {
  if (!CERTO.includes(de)) throw new Error(`não achei: ${de}`);
  return [CERTO.replace(de, () => para)];
};

const TIMER = `sudo tee /etc/systemd/system/estufa-resumo.timer <<'FIM'
[Unit]
Description=Chama o resumo

[Timer]
OnCalendar=*-*-* *:00:00
Persistent=true

[Install]
WantedBy=timers.target
FIM`;
const LIGA_TIMER = [
  "sudo systemctl daemon-reload",
  "sudo systemctl enable --now estufa-resumo.timer",
];
const PASTA = "sudo chown estufa:estufa /var/lib/estufa";
const GRUPO = "sudo usermod -aG dialout estufa";
const SOBE = "sudo systemctl enable --now estufa";

export const proofs: LessonProofs = {
  "quem-esta-em-cada-porta": {
    accept: [
      {
        answer: [
          "tail -9 ~/kernel.log",
          "echo portao=/dev/ttyUSB0 > ~/portas.txt",
          "echo estufa=/dev/ttyUSB1 >> ~/portas.txt",
        ],
      },
      // Um espaço no fim da linha não muda a resposta.
      { answer: ["printf 'estufa=/dev/ttyUSB1 \\nportao=/dev/ttyUSB0 \\n' > ~/portas.txt"] },
    ],
    reject: [
      {
        why: "leu a primeira conexão, e não a última",
        answer: ["printf 'estufa=/dev/ttyUSB0\\nportao=/dev/ttyUSB1\\n' > ~/portas.txt"],
      },
      {
        why: "deixou o caminho incompleto",
        answer: ["printf 'estufa=ttyUSB1\\nportao=ttyUSB0\\n' > ~/portas.txt"],
      },
      {
        why: "gravou uma linha por cima da outra",
        answer: [
          "echo estufa=/dev/ttyUSB1 > ~/portas.txt",
          "echo portao=/dev/ttyUSB0 > ~/portas.txt",
        ],
      },
    ],
  },
  "a-porta-negada": {
    accept: [
      { answer: ["sudo gpasswd -a ana dialout"] },
      { answer: ["sudo adduser ana dialout"] },
      { answer: ["sudo usermod -a -G dialout $USER"] },
    ],
    reject: [
      { why: "abre a porta para todo mundo", answer: ["sudo chmod 666 /dev/ttyUSB0"] },
      { why: "vira dona da porta", answer: ["sudo chown ana /dev/ttyUSB0"] },
      { why: "perde os outros grupos", answer: ["sudo usermod -G dialout ana"] },
      { why: "troca o grupo principal dela", answer: ["sudo usermod -g dialout ana"] },
      {
        why: "entra no grupo, mas deixa a porta aberta",
        answer: ["sudo chmod 666 /dev/ttyUSB0", "sudo usermod -aG dialout ana"],
      },
    ],
  },
  "um-nome-que-nao-muda": {
    accept: [{ answer: ["==", "ESTUFA01", "+=", "/dev/estufa"] }],
    reject: [
      { why: "guarda em vez de comparar", answer: ["=", "ESTUFA01", "+=", "/dev/estufa"] },
      { why: "apaga os atalhos do sistema", answer: ["==", "ESTUFA01", "=", "/dev/estufa"] },
      { why: "deu o nome à outra placa", answer: ["==", "PORTAO02", "+=", "/dev/estufa"] },
      { why: "voltou ao nome que troca", answer: ["==", "ESTUFA01", "+=", "/dev/ttyUSB1"] },
    ],
  },
  "o-bashrc-que-sumiu-com-o-ls": {
    accept: [{ answer: ["6", "4"] }],
    reject: [
      { why: "culpou a linha 3, que mantém o valor antigo", answer: ["3", "4"] },
      { why: "não viu a letra minúscula", answer: ["4"] },
    ],
  },
  "linhas-que-chegaram-pela-metade": {
    accept: [
      {
        answer: [
          script(`#!/bin/bash
if [ -z "\${1:-}" ] || [ ! -f "$1" ]; then
  echo "faltou o arquivo" >&2
  exit 2
fi
awk '
  /^[0-9][0-9]:[0-9][0-9]:[0-9][0-9] T=-?[0-9]+\\.[0-9] H=[0-9]+$/ { b++; next }
  { r++ }
  END { printf "boas=%d ruins=%d\\n", b, r; exit (r > 0) }
' "$1"`),
        ],
      },
      {
        answer: [
          script(`#!/bin/bash
set -u
if [ $# -lt 1 ]; then echo "informe o arquivo" >&2; exit 2; fi
arq=$1
boas=0
ruins=0
re='^[0-9]{2}:[0-9]{2}:[0-9]{2} T=-?[0-9]+[.][0-9] H=[0-9]+$'
test -e "$arq" || { echo "não existe: $arq" 1>&2; exit 2; }
while IFS= read -r linha; do
  if [[ $linha =~ $re ]]; then boas=$((boas+1)); else ruins=$((ruins+1)); fi
done < "$arq"
echo "boas=$boas ruins=$ruins"
if [ $ruins -gt 0 ]; then exit 1; fi`),
        ],
      },
      {
        answer: [
          script(`if [ ! -f "$1" ]; then echo uso >&2; exit 2; fi
total=$(wc -l < "$1")
boas=$(grep -cE '^[0-9:]{8} T=-?[0-9]+\\.[0-9] H=[0-9]+$' "$1")
echo "boas=$boas ruins=$((total - boas))"
[ $total = $boas ]`),
        ],
      },
    ],
    reject: [
      {
        why: "o ponto solto casa com qualquer caractere",
        answer: troca("\\.[0-9] H", ".[0-9] H"),
      },
      { why: "não aceita temperatura negativa", answer: troca("T=-?", "T=") },
      { why: "aceita duas casas na temperatura", answer: troca("\\.[0-9] H", "\\.[0-9]+ H") },
      { why: "aceita umidade com ponto", answer: troca("H=[0-9]+$'", "H=[0-9.]+$'") },
      {
        why: "aceita qualquer coisa no lugar da hora",
        answer: troca("'^[0-9]{2}:[0-9]{2}:[0-9]{2} T", "'^..:..:.. T"),
      },
      {
        why: "escreve o resultado do arquivo de exemplo, sem contar",
        answer: [
          script(`if [ ! -f "\${1:-}" ]; then echo uso >&2; exit 2; fi
case "$1" in
  *serial.log) echo "boas=5 ruins=6"; exit 1 ;;
  *ruim.log) echo "boas=0 ruins=2"; exit 1 ;;
  *) echo "boas=2 ruins=0" ;;
esac`),
        ],
      },
      { why: "aceita sobra no fim da linha", answer: troca("H=[0-9]+$'", "H=[0-9]+'") },
      { why: "aceita sobra no começo", answer: troca("'^[0-9]{2}:", "'[0-9]{2}:") },
      { why: "não aceita umidade de três algarismos", answer: troca("H=[0-9]+$'", "H=[0-9]{2}$'") },
      {
        why: "o `set -e` encerra quando não há linha boa",
        answer: troca('"$formato" "$1" || true)\nruins', '"$formato" "$1")\nruins'),
      },
      { why: "sai sempre com 0", answer: troca('[ "$ruins" -eq 0 ]', "exit 0") },
      { why: "avisa na saída comum", answer: troca('existir" >&2', 'existir"') },
      { why: "sai com 1 quando falta o arquivo", answer: troca("exit 2", "exit 1") },
      {
        why: "sem aspas, quebra com espaço no nome",
        answer: troca('"$formato" "$1" || true)\nruins', '"$formato" $1 || true)\nruins'),
      },
    ],
  },
  "o-apelido-da-estufa": {
    accept: [{ answer: ["estufa", "id_ed25519", "id_ed25519.pub", "-n", "estufa"] }],
    reject: [
      {
        why: "trocou a chave pública pela privada",
        answer: ["estufa", "id_ed25519.pub", "id_ed25519", "--dry-run", "estufa"],
      },
      {
        why: "apaga no destino em vez de ensaiar",
        answer: ["estufa", "id_ed25519", "id_ed25519.pub", "--delete", "estufa"],
      },
    ],
  },
  "o-coletor-da-estufa": {
    accept: [
      { answer: [PASTA, GRUPO, SOBE, TIMER, ...LIGA_TIMER] },
      // Do jeito da unidade mostrada na aula: o próprio systemd dá o grupo e cria a pasta.
      {
        answer: [
          "sudo sed -i 's/^User=estufa/User=estufa\\nGroup=dialout\\nStateDirectory=estufa/' /etc/systemd/system/estufa.service",
          TIMER,
          ...LIGA_TIMER,
          SOBE,
        ],
      },
      // O grupo entra como suplementar, e o principal continua sendo o da conta.
      {
        answer: [
          "sudo sed -i 's/^User=estufa/User=estufa\\nSupplementaryGroups=dialout/' /etc/systemd/system/estufa.service",
          PASTA,
          TIMER,
          ...LIGA_TIMER,
          SOBE,
        ],
      },
      // Pelo arquivo de complemento, sem mexer na unidade.
      {
        answer: [
          PASTA,
          "sudo mkdir -p /etc/systemd/system/estufa.service.d",
          "printf '[Service]\\nGroup=dialout\\n' | sudo tee /etc/systemd/system/estufa.service.d/grupo.conf",
          TIMER,
          ...LIGA_TIMER,
          SOBE,
        ],
      },
    ],
    reject: [
      {
        why: "abre a porta e a pasta para todos",
        answer: [
          "sudo chmod 666 /dev/ttyUSB0",
          "sudo chmod 777 /var/lib/estufa",
          SOBE,
          TIMER,
          ...LIGA_TIMER,
        ],
      },
      {
        why: "roda como root",
        answer: [
          "sudo sed -i 's/^User=estufa/User=root/' /etc/systemd/system/estufa.service",
          TIMER,
          ...LIGA_TIMER,
          SOBE,
        ],
      },
      {
        why: "sobe agora, mas não volta no boot",
        answer: [PASTA, GRUPO, "sudo systemctl start estufa", TIMER, ...LIGA_TIMER],
      },
      {
        why: "liga o serviço do resumo no lugar do timer",
        answer: [PASTA, GRUPO, SOBE, TIMER, "sudo systemctl start estufa-resumo.service"],
      },
      {
        why: "conta uma hora a partir de agora, e não a hora cheia",
        answer: [
          PASTA,
          GRUPO,
          SOBE,
          TIMER.replace("OnCalendar=*-*-* *:00:00", "OnActiveSec=1h\nOnUnitActiveSec=1h"),
          ...LIGA_TIMER,
        ],
      },
      {
        why: "chama uma vez por dia",
        answer: [
          PASTA,
          GRUPO,
          SOBE,
          TIMER.replace("OnCalendar=*-*-* *:00:00", "OnCalendar=daily"),
          ...LIGA_TIMER,
        ],
      },
    ],
  },
};
