import type { LessonProofs } from "../../proofs";
import { lesson } from "./dv-script-de-publicacao";

/** O roteiro completo sai da própria aula; cada resposta errada muda um trecho dele. */
const desafio = lesson.challenge;
const completo =
  desafio.kind === "terminal"
    ? (desafio.solution[0] ?? "").split("\n").slice(1, -1).join("\n")
    : "";
const INSTALA = "sudo install -m 755 publicar.sh /opt/balsa/";
const grava = (texto: string) => `cat > ~/balsa/publicar.sh <<'FIM'\n${texto}\nFIM`;
const mudando = (...trocas: [de: string, para: string][]) => {
  let texto = completo;
  for (const [de, para] of trocas) {
    if (!texto.includes(de)) throw new Error(`o roteiro da aula não tem: ${de}`);
    texto = texto.replace(de, () => para);
  }
  return [grava(texto), INSTALA];
};
/** O corpo de uma função, da primeira à última linha. */
const funcao = (nome: string) => {
  const inicio = completo.indexOf(`${nome}() {`);
  return completo.slice(inicio, completo.indexOf("\n}\n", inicio) + 2);
};
const recusas = (linhas: string) => [
  `cat > ~/balsa/publicar.sh <<'FIM'\n#!/bin/bash\nset -euo pipefail\n${linhas}\necho "vou publicar $1"\nFIM`,
];
const CONTA = 'if [ $# -ne 1 ]; then echo "um argumento" >&2; exit 2; fi';
const ROOT = 'if [ "$(id -u)" -ne 0 ]; then echo "use sudo" >&2; exit 2; fi';
const MOLDE =
  'if ! [[ $1 =~ ^[0-9]+\\.[0-9]+\\.[0-9]+$ ]]; then echo "forma errada" >&2; exit 2; fi';

export const proofs: LessonProofs = {
  "o-que-o-roteiro-escreve": {
    accept: [{ answer: "olhando 1.4.0\ndiferente 1\ndiferente 2\n" }],
    reject: [
      {
        why: "usou o argumento do script dentro da função",
        answer: "olhando 1.5.0\ndiferente 1\ndiferente 2",
      },
      { why: "comparou com o argumento da função", answer: "olhando 1.4.0\nigual\nigual" },
      { why: "não repetiu", answer: "olhando 1.4.0\ndiferente 1" },
    ],
  },
  "recuse-cedo": {
    accept: [
      {
        // Com `grep` no lugar de `[[ ]]`, em outra ordem e com `||`.
        answer: recusas(
          '[ "$#" -eq 1 ] || { echo "uso" >&2; exit 2; }\nprintf \'%s\' "$1" | grep -qE \'^[0-9]+[.][0-9]+[.][0-9]+$\' || { echo "forma" >&2; exit 2; }\n[ "$EUID" = 0 ] || { echo "sudo" >&2; exit 2; }',
        ),
      },
      {
        // Uma função que recusa.
        answer: recusas(
          `recusar() { echo "$1" >&2; exit 2; }\nif [[ $# != 1 ]]; then recusar uso; fi\nif [[ ! $1 =~ ^[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}$ ]]; then recusar forma; fi\nif [ "$(whoami)" != root ]; then recusar sudo; fi`,
        ),
      },
    ],
    reject: [
      {
        why: "molde sem começo e fim",
        answer: recusas(`${ROOT}\n${CONTA}\n${MOLDE.replace("^", "").replace("+$ ]]", "+ ]]")}`),
      },
      {
        why: "ponto sem barra",
        answer: recusas(`${ROOT}\n${CONTA}\n${MOLDE.replaceAll("\\.", ".")}`),
      },
      {
        why: "recusa sem `sudo` calado",
        answer: recusas(`${ROOT.replace('echo "use sudo" >&2; ', "")}\n${CONTA}\n${MOLDE}`),
      },
      { why: "esqueceu o administrador", answer: recusas(`${CONTA}\n${MOLDE}`) },
      { why: "não contou os argumentos", answer: recusas(`${ROOT}\n${MOLDE}`) },
      {
        why: "saiu com 1",
        answer: recusas(`${ROOT}\n${CONTA}\n${MOLDE}`.replaceAll("exit 2", "exit 1")),
      },
      {
        why: "mensagem no canal comum",
        answer: recusas(`${ROOT}\n${CONTA}\n${MOLDE}`.replaceAll(" >&2", "")),
      },
      {
        why: "só aceita a versão do exemplo",
        answer: recusas(`${ROOT}\n${CONTA}\nif [ "$1" != 1.5.0 ]; then echo "não" >&2; exit 2; fi`),
      },
      { why: "recusa tudo", answer: recusas('echo "não" >&2; exit 2') },
    ],
  },
  "onde-a-falha-passa": {
    accept: [{ answer: ["5", "8"] }],
    reject: [
      { why: "marcou o tar, que para o script", answer: ["5", "6"] },
      { why: "marcou a frase final", answer: ["8", "9"] },
      { why: "achou só uma", answer: ["5"] },
    ],
  },
  "confira-o-pacote": {
    accept: [{ answer: ["1", "bilhete-$nova.tar.gz", "||", "1>&2"] }],
    reject: [
      { why: "código de chamada errada", answer: ["2", "$pacote", "||", ">&2"] },
      { why: "trocou o sinal", answer: ["1", "$pacote", "&&", ">&2"] },
      { why: "jogou a mensagem fora", answer: ["1", "$pacote", "||", ">/dev/null"] },
    ],
  },
  "o-pior-caso": {
    accept: [{ answer: "30" }],
    reject: [
      { why: "contou uma tentativa por segundo", answer: "10" },
      { why: "esqueceu o sleep", answer: "20" },
      { why: "contou as duas perguntas", answer: "50" },
    ],
  },
  "publicar-e-voltar": {
    accept: [
      {
        // Outro jeito de escrever as quatro partes.
        answer: mudando(
          [
            funcao("trocar"),
            'trocar() {\n  printf \'PORTA=8080\\nVERSAO=%s\\n\' "$1" > "$conf"\n  systemctl reset-failed bilhete\n  systemctl stop bilhete\n  systemctl start bilhete\n}',
          ],
          [
            funcao("responde"),
            'responde() {\n  local n=0 v s\n  while [ $n -lt 12 ]; do\n    s=$(curl -s -m 2 "$url/saude" || true)\n    v=$(curl -s -m 2 "$url/versao" || true)\n    if [[ $s == ok && $v == "$1" ]]; then return; fi\n    n=$((n + 1))\n    sleep 1\n  done\n  false\n}',
          ],
          [
            '  if responde "$antes"; then\n    echo "$nova não entrou; $antes continua no ar" >&2\n    exit 1\n  fi',
            '  responde "$antes" && exit 1',
          ],
        ),
      },
    ],
    reject: [
      { why: "instalou o arquivo como estava", answer: [INSTALA] },
      { why: "completou e não instalou", answer: [grava(completo)] },
      {
        why: "instalou um link para a própria pasta",
        answer: [grava(completo), "sudo ln -s /home/ana/balsa/publicar.sh /opt/balsa/publicar.sh"],
      },
      {
        why: "versão escrita dentro",
        answer: mudando([funcao("trocar"), funcao("trocar").replace("VERSAO=$1", "VERSAO=1.5.0")]),
      },
      {
        why: "não confere depois da troca",
        answer: mudando([funcao("responde"), "responde() {\n  return 0\n}"]),
      },
      {
        why: "só pergunta /saude",
        answer: mudando([' && [ "$(curl -fs -m 2 "$url/versao")" = "$1" ]', ""]),
      },
      {
        why: "só pergunta /versao",
        answer: mudando(['[ "$(curl -fs -m 2 "$url/saude")" = ok ] && ', ""]),
      },
      {
        why: "pergunta uma vez só, depois de um segundo",
        answer: mudando(["for _ in {1..10}; do", "sleep 1\n  for _ in 1; do"]),
      },
      {
        why: "volta e sai com 0",
        answer: mudando(['no ar" >&2\n    exit 1', 'no ar" >&2\n    exit 0']),
      },
      {
        why: "diz que voltou sem trocar",
        answer: mudando(['  trocar "$antes"\n', ""]),
      },
      {
        why: "volta e não confere",
        answer: mudando(['  if responde "$antes"; then', "  if true; then"]),
      },
      {
        why: "não confere a soma",
        answer: mudando([" | sha256sum --check --status || {", " || {"]),
      },
      {
        why: "avisa da soma e segue",
        answer: mudando(['não confere" >&2\n  exit 1', 'não confere" >&2']),
      },
      {
        why: "troca antes de conferir o pacote",
        answer: mudando(['cd "$pacotes"\n', 'trocar "$nova" || true\ncd "$pacotes"\n']),
      },
      {
        why: "abre por cima da pasta que está no ar",
        answer: mudando(
          [`rm -rf "\${versoes:?}/$nova"\nmkdir "$versoes/$nova"\n`, ""],
          ['-C "$versoes/$nova" ||', '-C "$versoes/$antes" ||'],
        ),
      },
      {
        why: "tirou a volta quando é interrompido",
        answer: mudando(["trap voltar INT TERM HUP\n", ""]),
      },
      {
        why: "reinicia sem mudar o ponteiro",
        answer: mudando(['  sed -i "s/^VERSAO=.*/VERSAO=$1/" "$conf"\n', ""]),
      },
      {
        why: "muda o ponteiro e não reinicia",
        answer: mudando(["\n  systemctl restart bilhete", ""]),
      },
    ],
  },
};
