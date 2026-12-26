import type { LessonProofs } from "../../proofs";

/** Grava o script com um here-doc e o torna executável, como a pessoa faria. */
const script = (nome: string, corpo: string): string[] => [
  `cat > ${nome} <<'FIM'\n${corpo}\nFIM`,
  `chmod +x ${nome}`,
];

const RESUMO_COM_FIND = `#!/bin/bash
uso() { echo "uso: $0 [-n ITENS] PASTA (padrão: 5 itens)"; }
n=5
while getopts hn: o; do
  case "$o" in
    h) uso; exit ;;
    n) n="$OPTARG" ;;
    \\?) uso 1>&2; exit 64 ;;
  esac
done
shift "$((OPTIND-1))"
[ $# -eq 1 ] || { uso >&2; exit 64; }
case $n in
  '' | *[!0-9]*) echo "número inválido: $n" >&2; exit 64 ;;
esac
[ -d "$1" ] && [ -r "$1" ] && [ -x "$1" ] || { echo "$1: pasta ausente ou proibida" >&2; exit 1; }
cd -- "$1" || exit 1
find . -maxdepth 1 -type f -printf '%s\\n' | awk '{t += $1} END {print "arquivos: " NR; print "bytes: " t + 0}'
echo "maiores:"
find . -maxdepth 1 -type f -printf '%s %f\\n' | sort -k1,1nr | head -n "$n"
echo "por extensão:"
find . -maxdepth 1 -type f -printf '%f\\n' | awk -F. '{e = (NF > 1) ? $NF : "sem extensão"; q[e]++} END {for (e in q) print q[e], e}'`;

const RESUMO_COM_VETOR = `#!/usr/bin/env bash
ajuda="uso: resumo-pasta.sh [-n ITENS] PASTA"
itens=5
while getopts ':n:h' op; do
  case $op in
    n) itens=$OPTARG ;;
    h) echo "$ajuda"; exit 0 ;;
    :) echo "falta o valor de -$OPTARG. $ajuda" >&2; exit 2 ;;
    *) echo "opção desconhecida: -$OPTARG. $ajuda" >&2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))
if (( $# == 0 )); then echo "$ajuda" >&2; exit 2; fi
if [[ $itens == *[!0-9]* || -z $itens ]]; then echo "-n: $itens não é número" >&2; exit 2; fi
if [[ ! -d $1 ]]; then echo "não existe: $1" >&2; exit 3; fi
if [[ ! -r $1 ]]; then echo "sem permissão: $1" >&2; exit 4; fi
declare -A ext
total=0 soma=0 linhas=''
while IFS= read -r -d '' f; do
  t=$(stat -c %s "$f")
  total=$((total + 1)); soma=$((soma + t))
  nome=\${f##*/}
  if [[ $nome == *.* ]]; then e=\${nome##*.}; else e='sem extensão'; fi
  ext[$e]=$(( \${ext[$e]:-0} + 1 ))
  linhas+="$t $nome"$'\\n'
done < <(find "$1" -maxdepth 1 -type f -print0)
printf 'arquivos: %d\\nbytes: %d\\n' "$total" "$soma"
printf '%s' "$linhas" | sort -rn | head -n "$itens"
for e in "\${!ext[@]}"; do printf '%d %s\\n' "\${ext[$e]}" "$e"; done
exit 0`;

/** A solução do colega, com um defeito trocado em cada recusa. */
const resumo = (de: string, para: string): string[] => {
  if (!RESUMO_COM_FIND.includes(de)) throw new Error(`trecho ausente: ${de}`);
  return script("resumo-pasta.sh", RESUMO_COM_FIND.replace(de, para));
};

export const proofs: LessonProofs = {
  "um-verificador-com-tres-respostas": {
    accept: [
      // Pelo status do próprio grep, com case.
      {
        answer: script(
          "tem-erro.sh",
          '#!/bin/bash\n[ $# -ge 1 ] || { echo "uso: tem-erro.sh ARQUIVO" >&2; exit 2; }\ngrep -q -- ERRO "$1"\ncase $? in\n  0) exit 1 ;;\n  1) exit 0 ;;\n  *) exit 2 ;;\nesac',
        ),
      },
      // Capturando a contagem, em sh puro.
      {
        answer: script(
          "tem-erro.sh",
          '#!/bin/sh\nif [ -z "$1" ]; then echo "informe o log" >&2; exit 2; fi\nif ! n=$(grep -c ERRO "$1" 2>/dev/null) && [ "$n" != 0 ]; then\n  echo "não li $1" >&2; exit 2\nfi\n[ "$n" = 0 ]',
        ),
      },
      {
        answer: [
          "nano --version > /dev/null",
          ...script(
            "tem-erro.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/usr/bin/env bash\narquivo=${1:-}\nif [[ -r $arquivo ]]; then\n  if grep -q ERRO "$arquivo"; then echo "tem erro"; exit 1; else echo "limpo"; exit 0; fi\nelse\n  echo "não deu para ler: ${arquivo:-nenhum arquivo}" >&2\n  exit 2\nfi',
          ),
        ],
      },
    ],
    reject: [
      {
        why: "devolve o status do `grep` como veio, com 0 e 1 trocados",
        answer: script("tem-erro.sh", '#!/bin/bash\ngrep -q ERRO "$1"'),
      },
      {
        why: "arquivo ausente vira log limpo",
        answer: script("tem-erro.sh", '#!/bin/bash\nif grep -q ERRO "$1"; then exit 1; fi\nexit 0'),
      },
      {
        why: "a mensagem de falha sai pela saída padrão",
        answer: script(
          "tem-erro.sh",
          '#!/bin/bash\nif [[ ! -r $1 ]]; then echo "não li"; exit 2; fi\nif grep -q ERRO "$1"; then exit 1; fi',
        ),
      },
      {
        why: "sem aspas, o nome com espaço vira três",
        answer: script(
          "tem-erro.sh",
          '#!/bin/bash\nif [[ ! -r $1 ]]; then echo "não li" >&2; exit 2; fi\nif grep -q ERRO $1; then exit 1; fi\nexit 0',
        ),
      },
      {
        why: "`:?` sai com 1 quando falta o argumento",
        answer: script(
          "tem-erro.sh",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          '#!/bin/bash\na=${1:?informe o log}\nif [[ ! -r $a ]]; then echo "não li" >&2; exit 2; fi\nif grep -q ERRO "$a"; then exit 1; fi\nexit 0',
        ),
      },
      {
        why: "o último `echo` devolve 0 sempre",
        answer: script(
          "tem-erro.sh",
          '#!/bin/bash\nif [[ ! -r $1 ]]; then echo "não li" >&2; exit 2; fi\ngrep ERRO "$1"\necho "pronto"',
        ),
      },
      {
        why: "falta a permissão de execução",
        answer: [
          "cat > tem-erro.sh <<'FIM'\n#!/bin/bash\nif [[ ! -r $1 ]]; then echo não >&2; exit 2; fi\nif grep -q ERRO \"$1\"; then exit 1; fi\nexit 0\nFIM",
        ],
      },
    ],
  },
  "as-fotos-do-colega": {
    accept: [
      // Entra na pasta e usa nome relativo.
      {
        answer: [
          ...script(
            "minusculas.sh",
            '#!/bin/bash\ncd -- "$1" || exit 1\nfor f in *.JPG; do\n  if [ -e "$f" ]; then\n    n="$(basename "$f" .JPG).jpg"\n    if [ -e "$n" ]; then echo "ocupado: $n" >&2; else mv -- "$f" "$n"; fi\n  fi\ndone',
          ),
          "./minusculas.sh /home/ana/fotos",
        ],
      },
      // nullglob no lugar do teste, ensaio com echo antes.
      {
        answer: [
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          'for f in fotos/*.JPG; do echo mv "$f" "${f%.JPG}.jpg"; done',
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/usr/bin/env bash\nshopt -s nullglob\nfor f in "$1"/*.JPG; do\n  d=${f/%.JPG/.jpg}\n  [[ -e $d ]] && { printf \'%s já existe\\n\' "$d" >&2; continue; }\n  mv "$f" "$d"\ndone\nexit 0',
          ),
          "./minusculas.sh fotos/",
        ],
      },
      // Com find, lendo nomes separados por zero.
      {
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nfind "$1" -maxdepth 1 -name \'*.JPG\' -print0 | while IFS= read -r -d "" f; do\n  novo=${f%JPG}jpg\n  if [[ -e $novo ]]; then echo "pulei $f" >&2; else mv -n "$f" "$novo"; fi\ndone',
          ),
          "bash minusculas.sh ~/fotos",
        ],
      },
    ],
    reject: [
      {
        why: "a linha da abertura: corta os nomes e escreve por cima do bolo",
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\ncd "$1"\nfor f in $(ls *.JPG); do mv $f ${f%.JPG}.jpg; done',
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "nomes inteiros, mas o destino ocupado é sobrescrito",
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nfor f in "$1"/*.JPG; do [[ -e $f ]] || continue; mv "$f" "${f%.JPG}.jpg"; done',
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "escreveu e ensaiou, mas não rodou para valer",
        answer: script(
          "minusculas.sh",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          '#!/bin/bash\nfor f in "$1"/*.JPG; do [[ -e $f ]] || continue; echo mv "$f" "${f%.JPG}.jpg"; done',
        ),
      },
      {
        why: "o destino existe, e a original ganha outro nome em vez de ficar como está",
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nfor f in "$1"/*.JPG; do\n  [[ -e $f ]] || continue\n  n="${f%.JPG}.jpg"\n  if [[ -e $n ]]; then echo "ocupado $n" >&2; n="${f%.JPG}-2.jpg"; fi\n  mv "$f" "$n"\ndone',
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "`mv -n` protege, mas não avisa que uma foto ficou para trás",
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nfor f in "$1"/*.JPG; do [[ -e $f ]] || continue; mv -n "$f" "${f%.JPG}.jpg"; done\nexit 0',
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "sem o teste, a pasta vazia de `.JPG` dá erro",
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nfor f in "$1"/*.JPG; do\n  n="${f%.JPG}.jpg"\n  if [[ -e $n ]]; then echo "ocupado $n" >&2; else mv "$f" "$n"; fi\ndone',
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "a pasta está fixa dentro do script",
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nfor f in ~/fotos/*.JPG; do\n  [[ -e $f ]] || continue\n  n="${f%.JPG}.jpg"\n  if [[ -e $n ]]; then echo "ocupado $n" >&2; else mv "$f" "$n"; fi\ndone',
          ),
          "./minusculas.sh",
        ],
      },
    ],
  },
  "as-pastas-da-lista": {
    accept: [
      // mapfile e for.
      {
        answer: script(
          "criar-pastas.sh",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          '#!/bin/bash\nmapfile -t linhas < "$1"\nn=0\nfor l in "${linhas[@]}"; do\n  case $l in \'\' | \\#*) continue ;; esac\n  mkdir -p "./$l" && n=$((n + 1))\ndone\necho $n',
        ),
      },
      // Filtra antes com grep, que também completa a última quebra.
      {
        answer: script(
          "criar-pastas.sh",
          '#!/usr/bin/env bash\ntotal=0\nwhile IFS= read -r nome; do\n  if [[ ! -d $nome ]]; then mkdir -- "$nome"; fi\n  let total+=1\ndone < <(grep -Ev \'^(#|$)\' "$1")\nprintf \'%d\\n\' "$total"',
        ),
      },
      {
        answer: script(
          "criar-pastas.sh",
          "#!/bin/bash\ngrep -v '^#' \"$1\" | grep . | tr '\\n' '\\0' | xargs -0 mkdir -p --\ngrep -v '^#' \"$1\" | grep -c .",
        ),
      },
    ],
    reject: [
      {
        why: "o `for` sobre `$(cat …)` faz uma pasta por palavra",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\nn=0\nfor l in $(grep -v "^#" "$1"); do mkdir -p "$l"; n=$((n + 1)); done\necho $n',
        ),
      },
      {
        why: "o laço depois do pipe perde a contagem",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\nn=0\ngrep -Ev "^(#|$)" "$1" | while IFS= read -r l; do mkdir -p -- "$l"; n=$((n + 1)); done\necho $n',
        ),
      },
      {
        why: "a última linha sem quebra fica de fora",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\nn=0\nwhile IFS= read -r l; do\n  [[ -z $l || $l == "#"* ]] && continue\n  mkdir -p -- "$l"; n=$((n + 1))\ndone < "$1"\necho $n',
        ),
      },
      {
        why: "comentário vira pasta",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\nn=0\nwhile IFS= read -r l || [[ -n $l ]]; do\n  [[ -z $l ]] && continue\n  mkdir -p -- "$l"; n=$((n + 1))\ndone < "$1"\necho $n',
        ),
      },
      {
        why: "sem `-p`, a segunda rodada reclama",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\nn=0\nwhile IFS= read -r l || [[ -n $l ]]; do\n  [[ -z $l || $l == "#"* ]] && continue\n  mkdir -- "$l"; n=$((n + 1))\ndone < "$1"\necho $n',
        ),
      },
      {
        why: "sem aspas, o nome com espaço vira várias pastas",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\nn=0\nwhile IFS= read -r l || [[ -n $l ]]; do\n  [[ -z $l || $l == "#"* ]] && continue\n  mkdir -p $l; n=$((n + 1))\ndone < "$1"\necho $n',
        ),
      },
      {
        why: "a contagem está escrita no script, e só serve para uma lista",
        answer: script(
          "criar-pastas.sh",
          "#!/bin/bash\ngrep -v '^#' \"$1\" | grep . | tr '\\n' '\\0' | xargs -0 mkdir -p --\necho 4",
        ),
      },
      {
        why: "a saída tem mais do que o número",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\nn=0\nwhile IFS= read -r l || [[ -n $l ]]; do\n  [[ -z $l || $l == "#"* ]] && continue\n  mkdir -pv -- "$l"; n=$((n + 1))\ndone < "$1"\necho "$n pastas"',
        ),
      },
      {
        why: "criou as pastas à mão, sem script",
        answer: ["mkdir vendas 'contas a pagar' 'estoque  antigo' compras", "echo 4"],
      },
    ],
  },
  "o-resumo-da-pasta": {
    accept: [
      { answer: script("resumo-pasta.sh", RESUMO_COM_FIND) },
      { answer: script("resumo-pasta.sh", RESUMO_COM_VETOR) },
    ],
    reject: [
      {
        why: "entra nas subpastas",
        answer: script("resumo-pasta.sh", RESUMO_COM_FIND.replaceAll("-maxdepth 1 ", "")),
      },
      { why: "o padrão é 10, e não 5", answer: resumo("n=5", "n=10") },
      { why: "ignora o `-n`", answer: resumo('head -n "$n"', "head -n 5") },
      {
        why: "ordena os tamanhos como texto",
        answer: resumo("sort -k1,1nr", "sort -r"),
      },
      {
        why: "pasta vazia mostra a soma em branco",
        answer: resumo("t + 0", "t"),
      },
      {
        why: "corta no primeiro ponto, e `tar.gz` vira uma extensão",
        answer: resumo("? $NF :", '? substr($0, index($0, ".") + 1) :'),
      },
      {
        why: "quem não tem ponto conta como extensão própria",
        answer: resumo('(NF > 1) ? $NF : "sem extensão"', "$NF"),
      },
      {
        why: "aceita `-n dois`",
        answer: resumo("'' | *[!0-9]*)", "'')"),
      },
      {
        why: "a recusa sai com status 0",
        answer: resumo(
          'pasta ausente ou proibida" >&2; exit 1',
          'pasta ausente ou proibida" >&2; exit 0',
        ),
      },
      {
        why: "a queixa sai na saída padrão, misturada com o resultado",
        answer: resumo('pasta ausente ou proibida" >&2', 'pasta ausente ou proibida"'),
      },
      {
        why: "sem argumento, resume a pasta atual em vez de avisar",
        answer: resumo("[ $# -eq 1 ] || { uso >&2; exit 64; }", "[ $# -eq 1 ] || set -- ."),
      },
      {
        why: "a ajuda sai com status de erro",
        answer: resumo("h) uso; exit ;;", "h) uso; exit 2 ;;"),
      },
      {
        why: "conta com `ls`, que inclui a subpasta",
        answer: resumo(
          "find . -maxdepth 1 -type f -printf '%s\\n' | awk '{t += $1} END {print \"arquivos: \" NR; print \"bytes: \" t + 0}'",
          'echo "arquivos: $(ls | wc -l)"; echo "bytes: $(cat * 2>/dev/null | wc -c)"',
        ),
      },
    ],
  },
};
