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
# dentro da pasta, "." serve para qualquer nome, e as três buscas são iguais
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
if [[ ! -r $1 || ! -x $1 ]]; then echo "sem permissão: $1" >&2; exit 4; fi
declare -A ext
total=0 soma=0 linhas=''
while IFS= read -r -d '' f; do
  t=$(stat -c %s -- "$f")
  total=$((total + 1)); soma=$((soma + t))
  nome=\${f##*/}
  if [[ $nome == *.* ]]; then e=\${nome##*.}; else e='sem extensão'; fi
  ext[$e]=$(( \${ext[$e]:-0} + 1 ))
  linhas+="$t $nome"$'\\n'
done < <(find -H "$(realpath -- "$1")" -maxdepth 1 -type f -print0)
printf 'arquivos: %d\\nbytes: %d\\n' "$total" "$soma"
printf '%s' "$linhas" | sort -rn | head -n "$itens"
for e in "\${!ext[@]}"; do printf '%d %s\\n' "\${ext[$e]}" "$e"; done
exit 0`;

/** A solução do colega, com um defeito trocado em cada recusa. */
const resumo = (de: string, para: string): string[] => {
  if (!RESUMO_COM_FIND.includes(de)) throw new Error(`trecho ausente: ${de}`);
  return script(
    "resumo-pasta.sh",
    RESUMO_COM_FIND.replace(de, () => para),
  );
};

/** Um verificador certo, para cada recusa errar em uma coisa só. */
const VERIFICA = `#!/usr/bin/env bash
arquivo=\${1:-}
if [[ -f $arquivo && -r $arquivo ]]; then
  if grep -q -- ERRO "$arquivo"; then echo "tem erro"; exit 1; else echo "limpo"; exit 0; fi
else
  echo "não deu para ler: \${arquivo:-nenhum arquivo}" >&2
  exit 2
fi`;

/** Trocador de final certo, idem. */
const MINUSCULAS = `#!/usr/bin/env bash
shopt -s nullglob
[[ -d $1 && -x $1 ]] || { echo "não abri: $1" >&2; exit 1; }
saida=0
for f in "$1"/*.JPG; do
  d=\${f/%.JPG/.jpg}
  [[ -e $d ]] && { printf '%s já existe\\n' "$d" >&2; continue; }
  mv -- "$f" "$d" || saida=1
done
exit $saida`;

/** Criador de pastas certo, idem. */
const PASTAS = `#!/bin/bash
[[ -f $1 && -r $1 ]] || { echo "sem lista: $1" >&2; exit 1; }
n=0 ruim=0
while IFS= read -r l || [[ -n $l ]]; do
  [[ -z $l || $l == "#"* ]] && continue
  if mkdir -p -- "$l"; then n=$((n + 1)); else ruim=1; fi
done < "$1"
echo $n
exit $ruim`;

const trocar =
  (nome: string, base: string) =>
  (de: string, para: string): string[] => {
    if (!base.includes(de)) throw new Error(`trecho ausente: ${de}`);
    return script(
      nome,
      base.replace(de, () => para),
    );
  };
const verifica = trocar("tem-erro.sh", VERIFICA);
const minusculas = trocar("minusculas.sh", MINUSCULAS);
const pastas = trocar("criar-pastas.sh", PASTAS);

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
      // Em sh puro, com a resposta virada na última linha.
      {
        answer: script(
          "tem-erro.sh",
          '#!/bin/sh\nif [ ! -f "$1" ] || [ ! -r "$1" ]; then\n  echo "não li: $1" >&2; exit 2\nfi\n! grep -q -e ERRO -- "$1"',
        ),
      },
      { answer: ["nano --version > /dev/null", ...script("tem-erro.sh", VERIFICA)] },
    ],
    reject: [
      {
        why: "devolve o status do `grep` como veio, com 0 e 1 trocados",
        answer: script("tem-erro.sh", '#!/bin/bash\ngrep -q -- ERRO "$1"'),
      },
      {
        why: "o `if` junta o 1 e o 2 do `grep`: arquivo ausente e pasta viram log limpo",
        answer: script(
          "tem-erro.sh",
          '#!/bin/bash\nif grep -q -- ERRO "$1"; then exit 1; fi\nexit 0',
        ),
      },
      {
        why: "`-r` aceita uma pasta, o `grep` devolve 2 e o script responde que está limpo",
        answer: verifica("-f $arquivo && -r $arquivo", "-r $arquivo"),
      },
      {
        why: "sem `--`, `-x.log` vira opção, o `grep` falha e o script responde que está limpo",
        answer: verifica("grep -q -- ERRO", "grep -q ERRO"),
      },
      {
        why: "a mensagem de falha sai pela saída padrão",
        answer: verifica(" >&2", ""),
      },
      {
        why: "sem aspas, o nome com espaço vira três",
        answer: verifica('ERRO "$arquivo"', "ERRO $arquivo"),
      },
      {
        why: "`:?` sai com 1 quando falta o argumento",
        // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
        answer: verifica("arquivo=${1:-}", "arquivo=${1:?informe o log}"),
      },
      {
        why: "o último `echo` devolve 0 sempre",
        answer: verifica('echo "tem erro"; exit 1', 'echo "tem erro"'),
      },
      {
        why: "falta a permissão de execução",
        answer: [`cat > tem-erro.sh <<'FIM'\n${VERIFICA}\nFIM`],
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
            '#!/bin/bash\ncd -- "$1" || exit 1\nr=0\nfor f in ./*.JPG; do\n  if [ -e "$f" ]; then\n    n="$(basename "$f" .JPG).jpg"\n    if [ -e "$n" ]; then echo "ocupado: $n" >&2; else mv -- "$f" "$n" || r=1; fi\n  fi\ndone\nexit $r',
          ),
          "./minusculas.sh /home/ana/fotos",
        ],
      },
      // nullglob no lugar do teste, ensaio com echo antes.
      {
        answer: [
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          'for f in fotos/*.JPG; do echo mv "$f" "${f%.JPG}.jpg"; done',
          ...script("minusculas.sh", MINUSCULAS),
          "./minusculas.sh fotos/",
        ],
      },
      // Com find, lendo nomes separados por zero, e o status saindo do laço.
      {
        answer: [
          ...script(
            "minusculas.sh",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            '#!/bin/bash\nset -o pipefail\nfind "$1" -maxdepth 1 -name \'*.JPG\' -print0 | {\n  r=0\n  while IFS= read -r -d "" f; do\n    novo=${f%JPG}jpg\n    if [[ -e $novo ]]; then echo "pulei $f" >&2; else mv -n "$f" "$novo" || r=1; fi\n  done\n  exit $r\n}',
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
          ...minusculas(
            "  [[ -e $d ]] && { printf '%s já existe\\n' \"$d\" >&2; continue; }\n",
            "",
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "escreveu e ensaiou, mas não rodou para valer",
        answer: minusculas("  mv --", "  echo mv --"),
      },
      {
        why: "o destino existe, e a original ganha outro nome em vez de ficar como está",
        answer: [
          // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
          ...minusculas('"$d" >&2; continue; }', '"$d" >&2; d=${f%.JPG}-2.jpg; }'),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "`mv -n` protege, mas não avisa que uma foto ficou para trás",
        answer: [
          ...minusculas(
            "  [[ -e $d ]] && { printf '%s já existe\\n' \"$d\" >&2; continue; }\n  mv --",
            "  [[ -e $d ]] && continue\n  mv -n --",
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "sem o teste, a pasta vazia de `.JPG` dá erro",
        answer: [...minusculas("shopt -s nullglob\n", ""), "./minusculas.sh fotos"],
      },
      {
        why: "a pasta está fixa dentro do script",
        answer: [
          ...minusculas("shopt -s nullglob\n", "shopt -s nullglob\nset -- ~/fotos\n"),
          "./minusculas.sh",
        ],
      },
      {
        why: "põe o caminho inteiro em minúsculas, e estraga `Natal em Recife`",
        answer: [
          ...minusculas(
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            "d=${f/%.JPG/.jpg}",
            'd=$(echo "$f" | tr A-Z a-z)',
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "põe o nome inteiro em minúsculas, e não só o final",
        answer: [
          ...minusculas(
            // biome-ignore lint/suspicious/noTemplateCurlyInString: é expansão do shell, não template do JavaScript
            "d=${f/%.JPG/.jpg}",
            'd=$1/$(basename -- "$f" | tr A-Z a-z)',
          ),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "`exit 0` fixo no fim esconde a troca que falhou",
        answer: [...minusculas("exit $saida", "exit 0"), "./minusculas.sh fotos"],
      },
      {
        why: "vale o status da última foto, e a falha da primeira some",
        answer: [
          ...minusculas(" || saida=1\ndone\nexit $saida", "\ndone"),
          "./minusculas.sh fotos",
        ],
      },
      {
        why: "a pasta que não existe termina com 0 e sem mensagem",
        answer: [
          ...minusculas('[[ -d $1 && -x $1 ]] || { echo "não abri: $1" >&2; exit 1; }\n', ""),
          "./minusculas.sh fotos",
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
          '#!/bin/bash\n[ -f "$1" ] || { echo "lista?" >&2; exit 2; }\nmapfile -t linhas < "$1" || exit 1\nn=0; s=0\nfor l in "${linhas[@]}"; do\n  case $l in \'\' | \\#*) continue ;; esac\n  if mkdir -p "./$l"; then n=$((n + 1)); else s=1; fi\ndone\necho $n\nexit $s',
        ),
      },
      // Filtra antes com grep, que também completa a última quebra.
      {
        answer: script(
          "criar-pastas.sh",
          '#!/usr/bin/env bash\nif ! texto=$(cat -- "$1"); then exit 1; fi\ntotal=0\nfalhou=0\nwhile IFS= read -r nome; do\n  if [[ ! -d $nome ]]; then mkdir -- "$nome" || { falhou=1; continue; }; fi\n  let total+=1\ndone < <(grep -Ev \'^(#|$)\' <<< "$texto")\nprintf \'%d\\n\' "$total"\nexit "$falhou"',
        ),
      },
      // xargs cria, e a contagem olha o que existe.
      {
        answer: script(
          "criar-pastas.sh",
          "#!/bin/bash\n[[ -f $1 && -r $1 ]] || { echo \"não li $1\" >&2; exit 1; }\nnomes() { grep -v '^#' \"$lista\" | grep .; }\nlista=$1\nnomes | tr '\\n' '\\0' | xargs -0 mkdir -p --\ns=$?\nnomes | while IFS= read -r l; do if [[ -d ./$l ]]; then echo; fi; done | wc -l\nexit $s",
        ),
      },
      { answer: script("criar-pastas.sh", PASTAS) },
    ],
    reject: [
      {
        why: "o `for` sobre `$(cat …)` faz uma pasta por palavra",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\n[[ -f $1 ]] || exit 1\nn=0\nfor l in $(grep -v "^#" "$1"); do mkdir -p -- "$l"; n=$((n + 1)); done\necho $n',
        ),
      },
      {
        why: "o laço depois do pipe perde a contagem",
        answer: script(
          "criar-pastas.sh",
          '#!/bin/bash\n[[ -f $1 ]] || { echo "sem lista" >&2; exit 1; }\nn=0\ngrep -Ev "^(#|$)" "$1" | while IFS= read -r l; do mkdir -p -- "$l"; n=$((n + 1)); done\necho $n',
        ),
      },
      {
        why: "a última linha sem quebra fica de fora",
        answer: pastas(" || [[ -n $l ]]", ""),
      },
      { why: "comentário vira pasta", answer: pastas(' || $l == "#"*', "") },
      { why: "sem `-p`, a segunda rodada reclama", answer: pastas("mkdir -p --", "mkdir --") },
      {
        why: "sem aspas, o nome com espaço vira várias pastas",
        answer: pastas('mkdir -p -- "$l"', "mkdir -p -- $l"),
      },
      {
        why: "sem `IFS=`, os espaços do começo da linha somem",
        answer: pastas("IFS= read", "read"),
      },
      {
        why: "sem `-r`, a barra invertida some",
        answer: pastas("read -r l", "read l"),
      },
      {
        why: "sem `--`, a pasta que começa com hífen vira opção",
        answer: pastas("mkdir -p --", "mkdir -p"),
      },
      {
        why: "a contagem está escrita no script, e só serve para uma lista",
        answer: pastas("echo $n", "echo 4"),
      },
      {
        why: "a saída tem mais do que o número",
        answer: pastas("mkdir -p --", "mkdir -pv --"),
      },
      {
        why: "soma mesmo quando o `mkdir` falhou, e termina com 0",
        answer: pastas(
          'if mkdir -p -- "$l"; then n=$((n + 1)); else ruim=1; fi',
          'mkdir -p -- "$l"; n=$((n + 1))',
        ),
      },
      {
        why: "conta certo, mas a falha do `mkdir` não chega ao status",
        answer: pastas("exit $ruim", "exit 0"),
      },
      {
        why: "a lista que não existe vira contagem zero com status 0",
        answer: pastas('[[ -f $1 && -r $1 ]] || { echo "sem lista: $1" >&2; exit 1; }\n', ""),
      },
      {
        why: "testa só o `-r`, e uma pasta no lugar da lista passa",
        answer: pastas("-f $1 && -r $1", "-r $1"),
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
        why: "conta com o curinga, que pula os ocultos, e lista com o `find`, que não pula",
        answer: resumo(
          "find . -maxdepth 1 -type f -printf '%s\\n' | awk",
          'for f in *; do [ -f "$f" ] && stat -c %s -- "$f"; done | awk',
        ),
      },
      {
        why: "os ocultos ficam de fora das três partes",
        answer: script(
          "resumo-pasta.sh",
          RESUMO_COM_FIND.replaceAll("-type f", "-type f ! -name '.*'"),
        ),
      },
      {
        why: "link para pasta: o `find` olha o link, não entra e responde zero",
        answer: script(
          "resumo-pasta.sh",
          RESUMO_COM_FIND.replace('cd -- "$1" || exit 1\n', "").replaceAll("find . ", 'find "$1" '),
        ),
      },
      {
        why: "a pasta `-p` vira opção do `find`, e o resumo sai zerado com status 0",
        answer: script(
          "resumo-pasta.sh",
          RESUMO_COM_FIND.replace('cd -- "$1" || exit 1\n', "").replaceAll(
            "find . ",
            'find "$1/" ',
          ),
        ),
      },
      {
        why: "as partes saem em outra ordem: a contagem por extensão antes dos maiores",
        answer: resumo(
          `echo "maiores:"
find . -maxdepth 1 -type f -printf '%s %f\\n' | sort -k1,1nr | head -n "$n"
`,
          `find . -maxdepth 1 -type f -printf '%f\\n' | awk -F. '{e = (NF > 1) ? $NF : "sem extensão"; q[e]++} END {for (e in q) print q[e], e}'
echo "maiores:"
find . -maxdepth 1 -type f -printf '%s %f\\n' | sort -k1,1nr | head -n "$n"
exit
`,
        ),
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
