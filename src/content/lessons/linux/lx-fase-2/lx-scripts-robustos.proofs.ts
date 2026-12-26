import type { LessonProofs } from "../../proofs";

/** Grava o script com um here-doc e o torna executável, como a pessoa faria. */
const script = (nome: string, corpo: string): string[] => [
  `cat > ${nome} <<'FIM'\n${corpo}\nFIM`,
  `chmod +x ${nome}`,
];

const FAXINA_COM_VETOR = `#!/bin/bash
# status: 0 certo, 1 falha ou ocupada, 2 uso
uso() { echo "uso: faxina.sh [--apagar] PASTA DIAS ($1)" >&2; exit 2; }

modo=ensaio
[ "$1" = "--apagar" ] && { modo=valer; shift; }
[ $# -eq 2 ] || uso "faltam argumentos"
[ -n "$1" ] || uso "pasta vazia"
alvo=$(cd -- "$1" 2>/dev/null && pwd -P) || uso "não entrei em $1"
case $2 in '' | *[!0-9]*) uso "dias inválidos: $2" ;; esac
case $alvo in / | "$HOME") uso "pasta protegida: $alvo" ;; esac

exec 200>>"$HOME/.faxina.lock"
if ! flock --nonblock 200; then
  echo "ocupada: outra faxina em andamento" >&2
  exit 1
fi

mapfile -d '' -t velhos < <(find "$alvo" -type f -mtime "+$2" -print0)
if [ "$modo" = ensaio ]; then
  [ \${#velhos[@]} -eq 0 ] || printf '%s\\n' "\${velhos[@]}"
  exit 0
fi
n=0; b=0; saida=0
for v in "\${velhos[@]}"; do
  t=$(stat -c %s "$v")
  if rm -- "$v" < /dev/null; then n=$((n+1)); b=$((b+t)); else saida=1; fi
done
printf '%(%Y-%m-%dT%H:%M:%S)T faxina arquivos=%d bytes=%d pasta=%s\\n' -1 "$n" "$b" "$alvo" >> "$HOME/faxina.log"
[ $saida -eq 0 ] || echo "sobrou arquivo em $alvo" >&2
exit $saida`;

const FAXINA_COM_FUNCOES = `#!/usr/bin/env bash
set -euo pipefail
readonly TRAVA=~/.faxina.lock REGISTRO=~/faxina.log
aviso() { printf 'faxina: %s\\n' "$*" >&2; logger -t faxina -- "$*"; }
morre() { local s=$1; shift; aviso "$@"; exit "$s"; }

tmp=''
limpa() { if [[ -n $tmp ]]; then rm -rf -- "$tmp"; fi; }
trap limpa EXIT

main() {
  local apagar=0 pasta casa f t n=0 b=0 ruins=0
  if [[ $# -gt 0 && $1 == --apagar ]]; then apagar=1; shift; fi
  (( $# == 2 )) || morre 2 "uso: $0 [--apagar] PASTA DIAS"
  [[ -d $1 ]] || morre 2 "não é pasta: [$1]"
  [[ $2 =~ ^[0-9]+$ ]] || morre 2 "dias: [$2]"
  pasta=$(readlink -f -- "$1")
  casa=$(readlink -f -- ~)
  [[ $pasta != / && $pasta != "$casa" ]] || morre 2 "recusada: $pasta"
  exec 9> "$TRAVA"
  flock -n 9 || morre 1 "já em execução"
  tmp=$(mktemp -d)
  find "$pasta" -type f -mtime +"$2" -print0 > "$tmp/lista"
  while IFS= read -r -d '' f; do
    if (( ! apagar )); then echo "[ensaio] $f"; continue; fi
    t=$(stat --format=%s -- "$f")
    rm -f -- "$f" || { ruins=$((ruins + 1)); continue; }
    n=$((n + 1)) b=$((b + t))
  done < "$tmp/lista"
  if (( apagar )); then echo "$(date -Is) arquivos=$n bytes=$b" >> "$REGISTRO"; fi
  (( ruins == 0 )) || morre 1 "$ruins arquivo(s) presos"
}
main "$@"`;

/** A faxina com vetor e um defeito só, para cada recusa. */
const faxina = (de: string, para: string): string[] => {
  if (!FAXINA_COM_VETOR.includes(de)) throw new Error(`trecho ausente: ${de}`);
  return script(
    "faxina.sh",
    FAXINA_COM_VETOR.replace(de, () => para),
  );
};

export const proofs: LessonProofs = {
  "a-loja-sem-nome": {
    accept: [
      // Teste explícito e caminho inteiro entre aspas.
      {
        answer: script(
          "limpa-cache.sh",
          '#!/bin/bash\nif [[ -z $1 ]]; then\n  echo "uso: limpa-cache.sh LOJA" >&2\n  exit 2\nfi\nrm -rf -- "$HOME/lojas/$1/cache"',
        ),
      },
      // Só edita as duas linhas do original.
      {
        answer: [
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          'sed -i \'s|^loja=.*|loja="${1:?diga qual loja}"|; s|^rm -r .*|rm -r "/home/ana/lojas/$loja/cache"|\' limpa-cache.sh',
        ],
      },
      {
        answer: [
          ...script(
            "limpa-cache.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/usr/bin/env bash\nset -eu\n[ $# -eq 1 ] && [ -d ~/lojas/"${1:-/nada}" ] && [ -n "$1" ] || { echo "loja desconhecida" >&2; exit 1; }\ncd ~/lojas/"$1"\nrm -r ./cache',
          ),
          "./limpa-cache.sh centro",
        ],
      },
    ],
    reject: [
      {
        why: "só as aspas: o vazio ainda apaga a pasta de todas",
        answer: script("limpa-cache.sh", '#!/bin/bash\nloja=$1\nrm -r ~/lojas/"$loja"/cache'),
      },
      {
        why: "`set -u` pega o argumento ausente, e o vazio passa",
        answer: script(
          "limpa-cache.sh",
          '#!/bin/bash\nset -euo pipefail\nrm -r ~/lojas/"$1"/cache',
        ),
      },
      {
        why: "recusa o vazio, mas o espaço ainda divide o nome",
        answer: script(
          "limpa-cache.sh",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          "#!/bin/bash\nloja=${1:?informe a loja}\nrm -r ~/lojas/$loja/cache",
        ),
      },
      {
        why: "com o `~` entre aspas, nada é apagado",
        answer: script(
          "limpa-cache.sh",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          '#!/bin/bash\nloja=${1:?informe a loja}\nrm -rf "~/lojas/$loja/cache"',
        ),
      },
      {
        why: "ficou no ensaio",
        answer: script(
          "limpa-cache.sh",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          '#!/bin/bash\nloja=${1:?informe a loja}\necho rm -r ~/lojas/"$loja"/cache',
        ),
      },
      {
        why: "rodou o script antigo antes de consertar, e a loja `loja` se foi",
        answer: [
          "./limpa-cache.sh 'loja sul'",
          ...script(
            "limpa-cache.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nloja=${1:?informe a loja}\nrm -r ~/lojas/"$loja"/cache',
          ),
        ],
      },
      {
        why: "a recusa sai com status 0",
        answer: script(
          "limpa-cache.sh",
          '#!/bin/bash\nif [[ -z $1 ]]; then echo "informe a loja" >&2; exit; fi\nrm -r ~/lojas/"$1"/cache',
        ),
      },
    ],
  },
  "o-rascunho-que-ficou": {
    accept: [
      // Pasta temporária em vez de arquivo.
      {
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\nset -euo pipefail\npasta=$(mktemp -d)\ntrap "rm -rf -- \'$pasta\'" EXIT\nsort "$1" > "$pasta/ordenado"\nsleep 3\nuniq -c "$pasta/ordenado" > "$pasta/pronto"\ncp "$pasta/pronto" "$2"',
        ),
      },
      // Função de limpeza e sinais por extenso.
      {
        answer: script(
          "relatorio.sh",
          '#!/usr/bin/env bash\nset -euo pipefail\nlimpa() { rm -f "$tmp"; }\ntmp=$(mktemp /tmp/relatorio.XXXXXX)\ntrap limpa EXIT\ntrap "exit 130" INT\ntrap "exit 143" TERM\nsort "$1" > "$tmp"\nsleep 3\nuniq -c "$tmp" > "$2"',
        ),
      },
      // Sem rascunho nenhum: o pipe dispensa o arquivo.
      {
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\nset -euo pipefail\n[[ -r $1 ]] || { echo "não li $1" >&2; exit 1; }\nsleep 3\nsort -- "$1" | uniq -c > "$2"',
        ),
      },
    ],
    reject: [
      {
        why: "o `rm` do fim só roda quando tudo dá certo",
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\nset -euo pipefail\ntmp=$(mktemp)\nsort "$1" > "$tmp"\nsleep 3\nuniq -c "$tmp" > "$2"\nrm "$tmp"',
        ),
      },
      {
        why: "limpa, mas o nome fixo mistura as duas execuções",
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\nset -euo pipefail\ntmp=/tmp/relatorio.tmp\ntrap \'rm -f "$tmp"\' EXIT\nsort "$1" > "$tmp"\nsleep 3\nuniq -c "$tmp" > "$2"',
        ),
      },
      {
        why: "o `trap` só cuida do erro, e a interrupção deixa o rascunho",
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\nset -euo pipefail\ntmp=$(mktemp)\ntrap \'rm -f "$tmp"\' ERR\nsort "$1" > "$tmp"\nsleep 3\nuniq -c "$tmp" > "$2"\nrm "$tmp"',
        ),
      },
      {
        why: "o `trap` com `local` perde o nome quando a função termina",
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\nset -eo pipefail\nmain() {\n  local tmp\n  tmp=$(mktemp)\n  trap \'rm -f "$tmp"\' EXIT\n  sort "$1" > "$tmp"\n  sleep 3\n  uniq -c "$tmp" > "$2"\n}\nmain "$@"',
        ),
      },
      {
        why: "o rascunho foi para a sua casa, e a interrupção o deixa lá",
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\ntmp="$2.parte.$$"\nif ! sort "$1" > "$tmp"; then rm -f "$tmp"; exit 1; fi\nsleep 3\nuniq -c "$tmp" > "$2"\nrm -f "$tmp"',
        ),
      },
      {
        why: "sem a entrada, o script de hoje falha, e este termina com 0",
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\ntmp=$(mktemp)\ntrap \'rm -f "$tmp"\' EXIT\nsort "$1" > "$tmp"\nsleep 3\nuniq -c "$tmp" > "$2"',
        ),
      },
      {
        why: "tirou a consulta para não ter o que interromper",
        answer: script(
          "relatorio.sh",
          '#!/bin/bash\nset -euo pipefail\nsort "$1" | uniq -c > "$2"',
        ),
      },
      {
        why: "apagou o rascunho à mão, e o script continua igual",
        answer: ["./relatorio.sh manha.txt m.txt", "rm -f /tmp/relatorio.tmp"],
      },
    ],
  },
  "a-segunda-vez": {
    accept: [
      // Perguntas com if, link refeito.
      {
        answer: [
          ...script(
            "prepara.sh",
            "#!/bin/bash\nset -e\ncd ~/loja\nif [[ ! -d logs ]]; then mkdir logs; fi\nif ! grep -q '^MODO=producao$' loja.conf; then\n  echo 'MODO=producao' >> loja.conf\nfi\nrm -f atual\nln -s versao-2 atual",
          ),
          "./prepara.sh && ./prepara.sh",
        ],
      },
      // Grava a versão nova ao lado e troca com mv.
      {
        answer: [
          ...script(
            "prepara.sh",
            '#!/usr/bin/env bash\nset -euo pipefail\nbase=$HOME/loja\nmkdir -p "$base/logs"\ntmp=$(mktemp "$base/loja.conf.XXXXXX")\ntrap \'rm -f -- "$tmp"\' EXIT\ngrep -vxF \'MODO=producao\' "$base/loja.conf" > "$tmp"\necho \'MODO=producao\' >> "$tmp"\nchmod --reference="$base/loja.conf" "$tmp"\nmv -- "$tmp" "$base/loja.conf"\nln --symbolic --force --no-dereference "$base/versao-2" "$base/atual"',
          ),
          "bash prepara.sh",
          "bash prepara.sh",
        ],
      },
    ],
    reject: [
      {
        why: "o script de antes, rodado uma vez só",
        answer: ["./prepara.sh"],
      },
      {
        why: "sem `-x`, o comentário conta como linha presente e o modo nunca liga",
        answer: [
          ...script(
            "prepara.sh",
            "#!/bin/bash\nmkdir -p ~/loja/logs\ngrep -q 'MODO=producao' ~/loja/loja.conf || echo 'MODO=producao' >> ~/loja/loja.conf\nln -sfn ~/loja/versao-2 ~/loja/atual",
          ),
          "./prepara.sh",
        ],
      },
      {
        why: "`ln -sf` sem `-n` cria o link dentro da pasta de versão",
        answer: [
          ...script(
            "prepara.sh",
            "#!/bin/bash\nmkdir -p ~/loja/logs\ngrep -qxF 'MODO=producao' ~/loja/loja.conf || echo 'MODO=producao' >> ~/loja/loja.conf\nln -sf ~/loja/versao-2 ~/loja/atual",
          ),
          "./prepara.sh",
          "./prepara.sh",
        ],
      },
      {
        why: "duplica a linha a cada rodada",
        answer: [
          ...script(
            "prepara.sh",
            "#!/bin/bash\nmkdir -p ~/loja/logs\necho 'MODO=producao' >> ~/loja/loja.conf\nln -sfn ~/loja/versao-2 ~/loja/atual",
          ),
          "./prepara.sh",
        ],
      },
      {
        why: "esconde o erro com `|| true`, e o link continua entrando na pasta",
        answer: [
          ...script(
            "prepara.sh",
            "#!/bin/bash\nmkdir ~/loja/logs 2>/dev/null || true\ngrep -qxF 'MODO=producao' ~/loja/loja.conf || echo 'MODO=producao' >> ~/loja/loja.conf\nln -s ~/loja/versao-2 ~/loja/atual 2>/dev/null || true",
          ),
          "./prepara.sh",
          "./prepara.sh",
        ],
      },
      {
        why: "reescreve o arquivo inteiro e perde o resto",
        answer: [
          ...script(
            "prepara.sh",
            "#!/bin/bash\nmkdir -p ~/loja/logs\necho 'MODO=producao' > ~/loja/loja.conf\nln -sfn ~/loja/versao-2 ~/loja/atual",
          ),
          "./prepara.sh",
        ],
      },
      {
        why: "consertou o script e não rodou",
        answer: script(
          "prepara.sh",
          "#!/bin/bash\nmkdir -p ~/loja/logs\ngrep -qxF 'MODO=producao' ~/loja/loja.conf || echo 'MODO=producao' >> ~/loja/loja.conf\nln -sfn ~/loja/versao-2 ~/loja/atual",
        ),
      },
    ],
  },
  "a-faxina-de-confianca": {
    accept: [
      { answer: script("faxina.sh", FAXINA_COM_VETOR) },
      {
        answer: [...script("faxina.sh", FAXINA_COM_FUNCOES), "./faxina.sh --apagar entregas 30"],
      },
    ],
    reject: [
      {
        why: "apaga por padrão",
        answer: faxina("modo=ensaio\n", "modo=valer\n"),
      },
      {
        why: "compara o que a pessoa digitou, e `/tmp/..` passa",
        answer: faxina("&& pwd -P)", '&& echo "$1")'),
      },
      {
        why: "sem testar o vazio, `cd` com nada fica na pasta atual",
        answer: faxina('[ -n "$1" ] || uso "pasta vazia"\n', ""),
      },
      {
        why: "a pasta ausente não é recusa de uso",
        answer: faxina('|| uso "não entrei em $1"', "|| exit 1"),
      },
      {
        why: "aceita `DIAS` com letras",
        answer: faxina("case $2 in '' | *[!0-9]*) uso \"dias inválidos: $2\" ;; esac\n", ""),
      },
      {
        why: "sem trava",
        answer: faxina("if ! flock --nonblock 200; then", "if false; then"),
      },
      {
        why: "testa a trava com outro programa e a solta antes de trabalhar",
        answer: faxina(
          "if ! flock --nonblock 200; then",
          'if ! flock --nonblock "$HOME/.faxina.lock" true; then',
        ),
      },
      {
        why: "trava pela existência do arquivo, que fica para trás",
        answer: faxina(
          'exec 200>>"$HOME/.faxina.lock"\nif ! flock --nonblock 200; then',
          'if ! mkdir "$HOME/.faxina.lock" 2>/dev/null; then',
        ),
      },
      {
        why: "separa os nomes por linha, e a quebra no nome vira dois arquivos",
        answer: faxina(
          'mapfile -d \'\' -t velhos < <(find "$alvo" -type f -mtime "+$2" -print0)',
          'mapfile -t velhos < <(find "$alvo" -type f -mtime "+$2")',
        ),
      },
      {
        why: "conta como apagado o que não saiu, e termina com 0",
        answer: faxina(
          'if rm -- "$v" < /dev/null; then n=$((n+1)); b=$((b+t)); else saida=1; fi',
          'rm -f -- "$v"; n=$((n+1)); b=$((b+t))',
        ),
      },
      {
        why: "com `set -e`, o primeiro que não sai derruba o resto",
        answer: faxina(
          'if rm -- "$v" < /dev/null; then n=$((n+1)); b=$((b+t)); else saida=1; fi',
          'rm -f -- "$v" || exit 1; n=$((n+1)); b=$((b+t))',
        ),
      },
      {
        why: "deixa a lista temporária em `/tmp`",
        answer: faxina(
          'mapfile -d \'\' -t velhos < <(find "$alvo" -type f -mtime "+$2" -print0)',
          'lista=$(mktemp)\nfind "$alvo" -type f -mtime "+$2" -print0 > "$lista"\nmapfile -d \'\' -t velhos < "$lista"',
        ),
      },
      {
        why: "o registro não traz os bytes",
        answer: faxina("bytes=%d", "total=%d"),
      },
      {
        why: "cada execução apaga o registro da anterior",
        answer: faxina('>> "$HOME/faxina.log"', '> "$HOME/faxina.log"'),
      },
      {
        why: "conta minutos em vez de dias completos, e leva quem tem 30 dias e meio",
        answer: faxina('-mtime "+$2"', '-mmin "+$(($2 * 1440))"'),
      },
      {
        why: "`pwd` sem `-P` não resolve o link que aponta para a sua casa",
        answer: faxina("pwd -P", "pwd"),
      },
      {
        why: "só as pastas de cima: os velhos das subpastas ficam",
        answer: faxina('find "$alvo" -type f', 'find "$alvo" -maxdepth 1 -type f'),
      },
      {
        why: "script certo, mas um teste apagou o documento antigo da casa",
        answer: ["find . -type f -mtime +30 -delete", ...script("faxina.sh", FAXINA_COM_VETOR)],
      },
    ],
  },
};
