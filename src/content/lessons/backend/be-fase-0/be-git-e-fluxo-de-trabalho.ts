import type { Lesson, ShellFile } from "@/domain/lesson";

/**
 * Git de treino: o motor `terminal` não simula o `git`, então a aula põe este script em
 * /usr/local/bin/git. Ele guarda cada commit como uma pasta em .git/objetos e responde com as
 * mensagens do Git de verdade para os comandos que os exercícios usam.
 */
const GIT = `#!/bin/bash
# Git de treino: imita o básico do Git com arquivos simples, só para este exercício.
erro() { echo "$*" >&2; exit 1; }
fatal() { echo "fatal: $*" >&2; exit 128; }
aqui() { echo "[git de treino] $*" >&2; exit 1; }
ajuda="Entendo: status, add, restore, commit, log, show, diff, branch, switch, checkout, merge, reset, revert, cherry-pick, reflog e stash."
cmd=$1; shift
case $cmd in
''|help|--help) echo "[git de treino] $ajuda"; exit 0 ;;
--version|version) echo "git version 2.43.0 (treino)"; exit 0 ;;
esac
raiz=$PWD
while [ ! -d "$raiz/.git" ]; do
[ "$raiz" = / ] && fatal "not a git repository (or any of the parent directories): .git"
raiz=$(dirname "$raiz")
done
prefixo=$(realpath -m --relative-to="$raiz" "$PWD")
[ "$prefixo" = . ] && prefixo= || prefixo=$prefixo/
cd "$raiz" || exit 1
G=.git; O=$G/objetos; I=$G/index
vazio=$G/vazio; nada=$G/nada; mkdir -p "$vazio" "$I"; : > $nada

ramo() { sed -n 's|^ref: refs/heads/||p' $G/HEAD; }
ponta() { local r; r=$(ramo); if [ -n "$r" ]; then cat "$G/refs/heads/$r" 2>/dev/null; else cat $G/HEAD; fi; }
anota() { echo "$1 $2" >> $G/reflog; }
aponta() {
local r; r=$(ramo)
if [ -n "$r" ]; then echo "$1" > "$G/refs/heads/$r"; else echo "$1" > $G/HEAD; fi
anota "$1" "$2"
}
arvore() { if [ -n "$1" ]; then echo "$O/$1/tree"; else echo "$vazio"; fi; }
pai() { cut -d' ' -f"\${2:-1}" "$O/$1/pais"; }
titulo() { head -n 1 "$O/$1/msg"; }
lista() { (cd "$1" && find . -name .git -prune -o -type f -print | sed 's|^\\./||' | sort); }
commit_de() {
local b=$1 n=0 id p
[ "$b" = @ ] && b=HEAD
case $b in
*'~'*) p=\${b#*\\~}; b=\${b%%\\~*}
case $p in ''|*'~'*) n=$((\${#p} + 1)) ;; *) n=$p ;; esac ;;
*^) while [ "\${b%^}" != "$b" ]; do b=\${b%^}; n=$((n + 1)); done ;;
esac
case $b in
*'@{'*'}') p=\${b#*@\\{}; id=$(tac $G/reflog | sed -n "$((\${p%\\}} + 1))s/ .*//p") ;;
HEAD) id=$(ponta) ;;
ORIG_HEAD) id=$(cat $G/ORIG_HEAD 2>/dev/null) ;;
*) if [ -f "$G/refs/heads/$b" ]; then id=$(cat "$G/refs/heads/$b")
elif [ -f "$G/refs/remotes/$b" ]; then id=$(cat "$G/refs/remotes/$b")
else
case $b in [0-9a-f][0-9a-f][0-9a-f][0-9a-f]*) id=$(ls $O | grep "^\${b:0:7}" | head -n 1) ;; esac
fi ;;
esac
while [ "$n" -gt 0 ] && [ -n "$id" ]; do id=$(pai "$id"); n=$((n - 1)); done
[ -n "$id" ] && echo "$id"
}
exige() { commit_de "$1" || { echo "fatal: ambiguous argument '$1': unknown revision or path not in the working tree." >&2; return 1; }; }

ignorado() {
[ -f .gitignore ] || return 1
local l c=1 sim alvo=$1
while IFS= read -r l || [ -n "$l" ]; do
l=\${l%$'\\r'}; l=\${l%"\${l##*[! ]}"}
case $l in ''|'#'*) continue ;; esac
sim=0; case $l in '!'*) sim=1; l=\${l#!} ;; esac
case $l in
*/) l=\${l%/}
case $l in /*) case $alvo in \${l#/}/*) c=$sim ;; esac ;;
*) case /$alvo in */$l/*) c=$sim ;; esac ;; esac ;;
/*|*/*) l=\${l#/}; case $alvo in $l|$l/*) c=$sim ;; esac ;;
*) case /$alvo in */$l|*/$l/*) c=$sim ;; esac ;;
esac
done < .gitignore
return $c
}
novos() { lista . | while IFS= read -r f; do [ -e "$I/$f" ] || ignorado "$f" || echo "$f"; done; }
mudancas() {
{ lista "$1"; lista "$2"; } | sort -u | while IFS= read -r f; do
if [ ! -e "$1/$f" ]; then echo "A $f"
elif [ ! -e "$2/$f" ]; then echo "D $f"
elif ! cmp -s "$1/$f" "$2/$f"; then echo "M $f"; fi
done
}
no_index() { mudancas "$(arvore "$(ponta)")" $I; }
na_pasta() { lista $I | while IFS= read -r f; do
if [ ! -e "$f" ]; then echo "D $f"; elif ! cmp -s "$I/$f" "$f"; then echo "M $f"; fi; done; }
conflitos() { cat $G/CONFLITOS 2>/dev/null; }
em_conflito() { conflitos | grep -qxF -- "$1"; }
sujo() { [ -n "$(no_index)$(na_pasta)" ]; }
grava() { mkdir -p "$(dirname "$2")"; cp "$1" "$2"; }
apaga() { rm -f "$1"; rmdir -p "$(dirname "$1")" 2>/dev/null; return 0; }
para_index() {
rm -rf $I; mkdir -p $I; cp -r "$1/." $I/
}
para_pasta() {
lista $I | while IFS= read -r f; do [ -e "$1/$f" ] || apaga "$f"; done
lista "$1" | while IFS= read -r f; do cmp -s "$1/$f" "$f" || grava "$1/$f" "$f"; done
para_index "$1"
}
troca() {
local de para choque
de=$(arvore "$(ponta)"); para=$(arvore "$1")
choque=$( { no_index; na_pasta; } | cut -c3- | sort -u | while IFS= read -r f; do
cmp -s "$de/$f" "$para/$f" || { [ ! -e "$de/$f" ] && [ ! -e "$para/$f" ]; } || printf '\\t%s\\n' "$f"; done
novos | while IFS= read -r f; do [ ! -e "$para/$f" ] || printf '\\t%s\\n' "$f"; done )
if [ -n "$choque" ]; then
echo "error: Your local changes to the following files would be overwritten by $2:" >&2
echo "$choque" >&2
echo "Please commit your changes or stash them before you $3." >&2
echo "Aborting" >&2
return 1
fi
mudancas "$de" "$para" | while read -r l f; do
if [ "$l" = D ]; then apaga "$f"; apaga "$I/$f"; else grava "$para/$f" "$f"; grava "$para/$f" "$I/$f"; fi
done
}
cria_commit() {
local id t=$G/novo
rm -rf $t; mkdir -p $t; cp -r $I $t/tree
printf '%s\\n' "$1" > $t/msg; echo "$2" > $t/pais; date '+%a %b %-d %H:%M:%S %Y %z' > $t/data
[ -n "$2" ] || : > $t/pais
id=$( { cat $t/msg $t/pais $t/data; (cd $t/tree && find . -type f | sort | xargs -r sha1sum); wc -l < $G/reflog; } | sha1sum | cut -c1-7)
mv $t "$O/$id"; echo "$id"
}
resumo() {
mudancas "$1" "$2" | while read -r l f; do
local a=$1/$f b=$2/$f; [ -e "$a" ] || a=$nada; [ -e "$b" ] || b=$nada
diff "$a" "$b" | sed -n 's/^\\([<>]\\).*/\\1/p'
echo "f"
done | sort | uniq -c | awk '
$2 == "f" { f = $1 } $2 == ">" { m = $1 } $2 == "<" { d = $1 }
END { if (!f) exit
s = " " f " file" (f > 1 ? "s" : "") " changed"
if (m || !d) s = s ", " m + 0 " insertion" (m == 1 ? "" : "s") "(+)"
if (d || !m) s = s ", " d + 0 " deletion" (d == 1 ? "" : "s") "(-)"
print s }'
}
compara() {
local a b l f de=$1 para=$2; shift 2
mudancas "$de" "$para" | while read -r l f; do
if [ $# -gt 0 ]; then case " $* " in *" $f "*) ;; *) continue ;; esac; fi
echo "diff --git a/$f b/$f"
a=$de/$f; b=$para/$f; na="a/$f"; nb="b/$f"
[ -e "$a" ] || { a=$nada; na=/dev/null; echo "new file mode 100644"; }
[ -e "$b" ] || { b=$nada; nb=/dev/null; echo "deleted file mode 100644"; }
diff -u --label "$na" --label "$nb" "$a" "$b"
done
}
pasta_seguida() {
rm -rf $G/pasta; mkdir -p $G/pasta
lista $I | while IFS= read -r f; do [ -e "$f" ] && grava "$f" "$G/pasta/$f"; done
}
remotas() { ls $G/refs/remotes/origin 2>/dev/null | sed 's|^|origin/|'; }
rastreia() {
local o=$G/refs/remotes/origin/$1 a b eu ele
[ -f "$o" ] || return 0
eu=$(alcanca "$(ponta)"); ele=$(alcanca "$(cat "$o")")
a=$(echo "$eu" | grep -cvxF "$ele"); b=$(echo "$ele" | grep -cvxF "$eu")
if [ "$a$b" = 00 ]; then echo "Your branch is up to date with 'origin/$1'."
elif [ "$b" = 0 ]; then echo "Your branch is ahead of 'origin/$1' by $a commit$([ "$a" = 1 ] || echo s)."; echo '  (use "git push" to publish your local commits)'
elif [ "$a" = 0 ]; then echo "Your branch is behind 'origin/$1' by $b commit$([ "$b" = 1 ] || echo s), and can be fast-forwarded."; echo '  (use "git pull" to update your local branch)'
else echo "Your branch and 'origin/$1' have diverged,"; echo "and have $a and $b different commits each, respectively."; echo '  (use "git pull" if you want to integrate the remote branch with yours)'; fi
echo
}
enfeite() {
local r t='' x
r=$(ramo); [ "$(ponta)" = "$1" ] && { [ -n "$r" ] && t="HEAD -> $r" || t=HEAD; }
for x in $(remotas); do [ "$(cat "$G/refs/remotes/$x")" = "$1" ] && t="\${t:+$t, }$x"; done
for x in $(ls $G/refs/heads); do
[ "$x" = "$r" ] && continue
[ "$(cat "$G/refs/heads/$x")" = "$1" ] && t="\${t:+$t, }$x"
done
[ -n "$t" ] && echo " ($t)"
}
alcanca() {
local fila="$*" vistos=' ' id
while [ -n "$fila" ]; do
id=$(for x in $fila; do echo "$(cat "$O/$x/ordem" 2>/dev/null || echo 0) $x"; done | sort -rn | head -n 1 | cut -d' ' -f2)
fila=$(for x in $fila; do [ "$x" = "$id" ] || echo "$x"; done)
case $vistos in *" $id "*) continue ;; esac
vistos="$vistos$id "; echo "$id"
fila="$fila $(cat "$O/$id/pais")"; fila=$(echo $fila)
done
}
grafo() {
local -A filhos=() quem=(); local -a pilha=() faixas=(); local id p i j n linha ps todos="$*"
for id in $todos; do for p in $(cat "$O/$id/pais"); do filhos[$p]=$((\${filhos[$p]:-0} + 1)); done; done
for id in $(for x in $todos; do echo "$(cat "$O/$x/ordem") $x"; done | sort -n | cut -d' ' -f2); do
[ "\${filhos[$id]:-0}" -eq 0 ] && pilha+=("$id")
done
while [ \${#pilha[@]} -gt 0 ]; do
n=$((\${#pilha[@]} - 1)); id=\${pilha[$n]}; unset "pilha[$n]"
i=-1; for j in \${!faixas[@]}; do [ "\${faixas[$j]}" = "$id" ] && { i=$j; break; }; done
[ $i -lt 0 ] && { i=\${#faixas[@]}; faixas+=("$id"); }
linha=; for j in \${!faixas[@]}; do if [ "$j" -eq $i ]; then linha="$linha* "; else linha="$linha| "; fi; done
ps=$(cat "$O/$id/pais"); set -- $ps
[ $# -gt 1 ] && linha="$linha  "
echo "$linha$id$(enfeite "$id") $(titulo "$id")"
linha=; for ((j = 0; j < i; j++)); do linha="$linha| "; done
if [ $# -gt 1 ]; then
echo "$linha|\\\\  "
faixas=("\${faixas[@]:0:i}" "$1" "$2" "\${faixas[@]:i+1}")
elif [ $# -eq 1 ]; then faixas[i]=$1
else faixas=("\${faixas[@]:0:i}" "\${faixas[@]:i+1}"); fi
if [ $# -gt 0 ]; then
for j in \${!faixas[@]}; do
[ "$j" -ne $i ] && [ "\${faixas[$j]}" = "$1" ] || continue
n=$((j < i ? j : i)); linha=; for ((p = 0; p < n; p++)); do linha="$linha| "; done; linha="$linha|/"
for ((p = n + 2; p < \${#faixas[@]}; p++)); do linha="$linha /"; done
echo "$linha  "; p=$((j > i ? j : i)); faixas=("\${faixas[@]:0:p}" "\${faixas[@]:p+1}"); break
done
fi
for p in "$@"; do filhos[$p]=$((\${filhos[$p]} - 1)); [ \${filhos[$p]} -eq 0 ] && pilha+=("$p"); done
done
}
mostra() {
local ps; ps=$(cat "$O/$1/pais")
echo "commit $1$(enfeite "$1")"
case $ps in *' '*) echo "Merge: $ps" ;; esac
echo "Author: $(cat "$O/$1/autor" 2>/dev/null || echo 'Ana <ana@loja.example>')"
echo "Date:   $(cat "$O/$1/data")"; echo; sed 's/^\\(.\\)/    \\1/' "$O/$1/msg"
}
junta_linhas() {
awk -v ot=HEAD -v tt="$4" '
function le(arq, nome,   l, n, p, c, cmd, a, b, k) {
cmd = "diff \\"" base "\\" \\"" arq "\\""; n = 0
while ((cmd | getline l) > 0) {
if (l ~ /^[0-9]/) {
c = match(l, /[acd]/); split(substr(l, 1, c - 1), p, ",")
a = p[1]; b = (2 in p) ? p[2] : p[1]; if (substr(l, c, 1) == "a") { a++; b = a - 1 }
n++; S[nome, n] = a; E[nome, n] = b; Q[nome, n] = 0
} else if (l ~ /^>/) { k = ++Q[nome, n]; L[nome, n, k] = substr(l, 3) }
}
close(cmd); N[nome] = n
}
function lado(nome, i, f, s, e, R,   p, k, n) {
p = s; n = 0
for (; i < f; i++) {
while (p < S[nome, i]) R[++n] = B[p++]
for (k = 1; k <= Q[nome, i]; k++) R[++n] = L[nome, i, k]
p = E[nome, i] + 1
}
while (p <= e) R[++n] = B[p++]
return n
}
BEGIN {
base = ARGV[1]; nb = 0; while ((getline l < base) > 0) B[++nb] = l
le(ARGV[2], "o"); le(ARGV[3], "t"); p = 1; i = j = 1
while (i <= N["o"] || j <= N["t"]) {
q = (j > N["t"] || (i <= N["o"] && S["o", i] <= S["t", j])) ? "o" : "t"
i0 = i; j0 = j; s = S[q, q == "o" ? i : j]; e = E[q, q == "o" ? i : j]
if (q == "o") i++; else j++
do { mais = 0
if (i <= N["o"] && S["o", i] <= e + 1 && (j > j0 || S["o", i] <= e)) { if (E["o", i] > e) e = E["o", i]; i++; mais = 1 }
if (j <= N["t"] && S["t", j] <= e + 1 && (i > i0 || S["t", j] <= e)) { if (E["t", j] > e) e = E["t", j]; j++; mais = 1 }
} while (mais)
while (p < s) print B[p++]
delete X; delete Y; x = lado("o", i0, i, s, e, X); y = lado("t", j0, j, s, e, Y)
if (j == j0) for (k = 1; k <= x; k++) print X[k]
else if (i == i0) for (k = 1; k <= y; k++) print Y[k]
else {
a = 1; while (a <= x && a <= y && X[a] == Y[a]) print X[a++]
z = 0; while (x - z >= a && y - z >= a && X[x - z] == Y[y - z]) z++
if (a <= x - z || a <= y - z) {
ruim = 1; print "<<<<<<< " ot; for (k = a; k <= x - z; k++) print X[k]
print "======="; for (k = a; k <= y - z; k++) print Y[k]; print ">>>>>>> " tt
}
for (k = x - z + 1; k <= x; k++) print X[k]
}
p = e + 1
}
while (p <= nb) print B[p++]
exit ruim
}' "$1" "$2" "$3"
}
junta() {
local f b o t ruim=0; rm -f $G/CONFLITOS
for f in $(mudancas "$1" "$2" | cut -c3-); do
b=$1/$f; t=$2/$f; o=$I/$f
if [ -e "$o" ] && [ -e "$t" ] && cmp -s "$o" "$t"; then continue; fi
if [ ! -e "$o" ] && [ ! -e "$t" ]; then continue; fi
if { [ -e "$b" ] && cmp -s "$b" "$o"; } || { [ ! -e "$b" ] && [ ! -e "$o" ]; }; then
if [ -e "$t" ]; then grava "$t" "$f"; grava "$t" "$o"; else apaga "$f"; apaga "$o"; fi; continue
fi
if [ ! -e "$t" ] || [ ! -e "$o" ]; then
if [ -e "$o" ]; then echo "CONFLICT (modify/delete): $f deleted in $3 and modified in HEAD.  Version HEAD of $f left in tree."
else echo "CONFLICT (modify/delete): $f deleted in HEAD and modified in $3.  Version $3 of $f left in tree."; grava "$t" "$f"; fi
echo "$f" >> $G/CONFLITOS; ruim=1; continue
fi
[ -e "$b" ] || b=$nada
echo "Auto-merging $f"
if junta_linhas "$b" "$o" "$t" "$3" > $G/junto; then cp $G/junto "$f"; cp $G/junto "$o"
else cp $G/junto "$f"; echo "$f" >> $G/CONFLITOS; ruim=1
if [ "$b" = $nada ]; then echo "CONFLICT (add/add): Merge conflict in $f"; else echo "CONFLICT (content): Merge conflict in $f"; fi
fi
done
rm -f $G/junto; return $ruim
}
ocupado() {
[ -f $G/MERGE_HEAD ] || return 1
echo "error: $1 is not possible because you have unmerged files or a merge in progress." >&2
echo "hint: Finish it with 'git commit', or go back with 'git $(cat $G/OPERACAO) --abort'." >&2
exit 128
}
limpa_operacao() { rm -f $G/MERGE_HEAD $G/MERGE_MSG $G/OPERACAO $G/CONFLITOS; }
fecha() {
local id antes r; antes=$(ponta); r=$(ramo)
id=$(cria_commit "$1" "$2"); echo $(($(cat $O/*/ordem 2>/dev/null | sort -n | tail -n 1) + 1)) > "$O/$id/ordem"
aponta "$id" "$3: $(printf '%s\\n' "$1" | head -n 1)"
echo "[\${r:-detached HEAD}$([ -n "$antes" ] || echo ' (root-commit)') $id] $(titulo "$id")"
resumo "$(arvore "$(pai "$id")")" "$O/$id/tree"
}
base_comum() { local a; a=" $(alcanca "$2" | tr '\\n' ' ')"; alcanca "$1" | while read -r id; do case $a in *" $id "*) echo "$id"; break ;; esac; done; }
aborta() { [ -f $G/MERGE_HEAD ] || fatal "There is no $1 to abort (MERGE_HEAD missing)."; para_pasta "$(arvore "$(ponta)")"; limpa_operacao; anota "$(ponta)" "reset: moving to HEAD"; exit 0; }
aplica() {
sujo && { echo "error: your local changes would be overwritten by $1." >&2; echo "hint: commit your changes or stash them to proceed." >&2; echo "fatal: $1 failed" >&2; exit 128; }
if junta "$2" "$3" "$4"; then
[ -n "$(no_index)" ] || { echo "nothing to commit, working tree clean"; exit 1; }
fecha "$5" "$(ponta)" "$1"; exit 0
fi
ponta > $G/MERGE_HEAD; echo "$1" > $G/OPERACAO; printf '%s\\n' "$5" > $G/MERGE_MSG
echo "error: could not $1 $4" >&2
echo "hint: After resolving the conflicts, mark them with 'git add', then run 'git $1 --continue'." >&2
echo "hint: To go back, run 'git $1 --abort'." >&2; exit 1
}
arquivos() {
local a f achou
for a in "$@"; do
f=$(realpath -m --relative-to=. "$prefixo$a" 2>/dev/null); achou=
if [ "$f" = . ]; then { lista $I; novos; lista . | while IFS= read -r x; do [ -e "$I/$x" ] && echo "$x"; done; } | sort -u; continue; fi
{ lista $I; lista .; } | sort -u | while IFS= read -r x; do case $x in "$f"|"$f"/*) echo "$x" ;; esac; done
done
}
case $cmd in
status)
r=$(ramo); idx=$(no_index); pas=$(na_pasta); nov=$(novos); conf=$(conflitos)
if [ "$1" = -s ] || [ "$1" = --short ]; then
for f in $conf; do idx=$(echo "$idx" | grep -vxF -- "M $f"); pas=$(echo "$pas" | grep -vxF -- "M $f"); done
{ echo "$idx" | sed -n 's/^\\(.\\) \\(.*\\)/\\2 \\1 i/p'; echo "$pas" | sed -n 's/^\\(.\\) \\(.*\\)/\\2 \\1 p/p'; } | sort |
awk '{ if ($3 == "i") a[$1] = $2; else b[$1] = $2; v[$1] = 1 } END { for (f in v) print (f in a ? a[f] : " ") (f in b ? b[f] : " ") " " f }' | sort -k2
for f in $conf; do echo "UU $f"; done
[ -n "$nov" ] && echo "$nov" | sed 's/^/?? /'; exit 0
fi
if [ -n "$r" ]; then echo "On branch $r"; rastreia "$r"; else echo "HEAD detached at $(ponta)"; fi
[ -n "$(ponta)" ] || printf '\\nNo commits yet\\n\\n'
if [ -f $G/MERGE_HEAD ]; then
if [ -n "$conf" ]; then echo "You have unmerged paths."; echo '  (fix conflicts and run "git commit")'
else echo "All conflicts fixed but you are still merging."; echo '  (use "git commit" to conclude merge)'; fi
[ "$(cat $G/OPERACAO)" = merge ] && [ -n "$conf" ] && echo '  (use "git merge --abort" to abort the merge)'
echo
fi
nome() { sed 's/^M /\\tmodified:   /; s/^A /\\tnew file:   /; s/^D /\\tdeleted:    /'; }
for f in $conf; do idx=$(echo "$idx" | grep -vxF -- "M $f"); pas=$(echo "$pas" | grep -vxF -- "M $f"); done
tem=; seguinte() { [ -n "$tem" ] && echo; tem=1; }
if [ -n "$idx" ]; then
seguinte; echo "Changes to be committed:"; [ -f $G/MERGE_HEAD ] || echo '  (use "git restore --staged <file>..." to unstage)'; echo "$idx" | nome
fi
if [ -n "$conf" ]; then seguinte; echo "Unmerged paths:"; echo '  (use "git add <file>..." to mark resolution)'; echo "$conf" | sed 's/^/\\tboth modified:   /'; fi
if [ -n "$pas" ]; then
seguinte; echo "Changes not staged for commit:"
case $pas in *D\\ *) echo '  (use "git add/rm <file>..." to update what will be committed)' ;; *) echo '  (use "git add <file>..." to update what will be committed)' ;; esac
echo '  (use "git restore <file>..." to discard changes in working directory)'; echo "$pas" | nome
fi
if [ -n "$nov" ]; then
seguinte; echo "Untracked files:"; echo '  (use "git add <file>..." to include in what will be committed)'
echo "$nov" | while IFS= read -r f; do
case $f in */*) d=\${f%%/*}; [ -z "$(lista $I | grep "^$d/")" ] && f=$d/ ;; esac; printf '\\t%s\\n' "$f"
done | sort -u
fi
if [ -z "$idx" ] && { [ ! -f $G/MERGE_HEAD ] || [ -n "$conf" ]; }; then
if [ -n "$pas$conf" ]; then echo; echo 'no changes added to commit (use "git add" and/or "git commit -a")'
elif [ -n "$nov" ]; then echo; echo 'nothing added to commit but untracked files present (use "git add" to track)'
else echo "nothing to commit, working tree clean"; fi
elif [ -n "$tem" ]; then echo; fi ;;
add)
case $1 in -p|--patch|-i) aqui "O \\\`git add -p\\\` pergunta trecho por trecho e não roda aqui. Escolha arquivo por arquivo: git add <arquivo>." ;; esac
forca=; [ "$1" = -f ] || [ "$1" = --force ] && { forca=1; shift; }
case $1 in -A|--all|-u) [ $# -eq 1 ] && { prefixo=; set -- .; } || shift ;; esac
[ "$1" = -- ] && shift
[ $# -eq 0 ] && { echo "Nothing specified, nothing added."; echo "hint: Maybe you wanted to say 'git add .'?"; exit 0; }
for a in "$@"; do
fs=$(arquivos "$a"); [ -n "$fs" ] || fatal "pathspec '$a' did not match any files"
alvo=$(realpath -m --relative-to=. "$prefixo$a")
if [ -z "$forca" ] && [ -f "$alvo" ] && [ ! -e "$I/$alvo" ] && ignorado "$alvo"; then
echo "The following paths are ignored by one of your .gitignore files:" >&2; echo "$alvo" >&2; echo "hint: Use -f if you really want to add them." >&2; exit 1
fi
echo "$fs" | while IFS= read -r f; do
if [ ! -e "$f" ]; then apaga "$I/$f"
elif [ -e "$I/$f" ] || [ -n "$forca" ] || ! ignorado "$f"; then grava "$f" "$I/$f"; fi
em_conflito "$f" && { grep -vxF -- "$f" $G/CONFLITOS > $G/c2; mv $G/c2 $G/CONFLITOS; }
done
done
[ -s $G/CONFLITOS ] || rm -f $G/CONFLITOS ;;
restore|rm)
st=; wt=; de=; [ "$cmd" = rm ] && { tirar=1; [ "$1" = --cached ] && { tirar=2; shift; }; }
while :; do case $1 in --staged|-S) st=1 ;; --worktree|-W) wt=1 ;; --source=*) de=\${1#*=} ;; -s|--source) de=$2; shift ;; --) shift; break ;; -*) aqui "Não conheço a opção $1. $ajuda" ;; *) break ;; esac; shift; done
[ $# -gt 0 ] || fatal "you must specify path(s) to $cmd"
for a in "$@"; do
fs=$(arquivos "$a")
if [ -n "$de" ]; then src=$(exige "$de") || exit 128; src=$(arvore "$src"); elif [ -n "$st" ]; then src=$(arvore "$(ponta)"); else src=$I; fi
[ -n "$de$st" ] && fs=$(printf '%s\\n%s\\n' "$fs" "$(lista "$src" | grep -xF -- "$(realpath -m --relative-to=. "$prefixo$a")")" | sort -u | sed '/^$/d')
ok=; for f in $fs; do
if [ -n "$tirar" ]; then [ -e "$I/$f" ] && { ok=1; apaga "$I/$f"; echo "rm '$f'"; [ $tirar = 1 ] && apaga "$f"; }; continue; fi
[ -e "$src/$f" ] || [ -e "$I/$f" ] || continue; ok=1
if [ -n "$st" ]; then if [ -e "$src/$f" ]; then grava "$src/$f" "$I/$f"; else apaga "$I/$f"; fi; fi
if [ -z "$st" ] || [ -n "$wt" ]; then if [ -e "$src/$f" ]; then grava "$src/$f" "$f"; else apaga "$f"; fi; fi
done
[ -n "$ok" ] || erro "error: pathspec '$a' did not match any file(s) known to git"
done ;;
commit)
msg=; tudo=; emenda=; igual=
while [ $# -gt 0 ]; do case $1 in
-m|--message) [ $# -gt 1 ] || fatal "option \\\`message' requires a value"; msg="\${msg:+$msg

}$2"; shift ;;
-am|-a\\ m) tudo=1; msg=$2; shift ;; -m*) msg=\${1#-m} ;; --message=*) msg=\${1#*=} ;; -a|--all) tudo=1 ;;
--amend) emenda=1 ;; --no-edit) igual=1 ;; -v|-q) ;; *) aqui "Não conheço \\\`git commit $1\\\`. Use -m, -a, --amend e --no-edit." ;; esac; shift; done
[ -n "$tudo" ] && rm -f $G/CONFLITOS
[ -f $G/CONFLITOS ] && { echo "error: Committing is not possible because you have unmerged files." >&2
echo "hint: Fix them up in the work tree, and then use 'git add/rm <file>'" >&2; echo "hint: as appropriate to mark resolution and make a commit." >&2
for f in $(conflitos); do echo "U	$f"; done >&2; fatal "Exiting because of an unresolved conflict."; }
[ -n "$tudo" ] && na_pasta | while read -r l f; do if [ "$l" = D ]; then apaga "$I/$f"; else grava "$f" "$I/$f"; fi; done
if [ -f $G/MERGE_HEAD ]; then
msg=\${msg:-$(cat $G/MERGE_MSG)}; op=$(cat $G/OPERACAO); pais=$(ponta); [ "$op" = merge ] && pais="$pais $(cat $G/MERGE_HEAD)"
limpa_operacao; fecha "$msg" "$pais" "commit ($op)" | head -n 1; exit 0
fi
velho=$(ponta)
if [ -n "$emenda" ]; then
[ -n "$velho" ] || fatal "You have nothing to amend."
[ -n "$msg$igual" ] || aqui "Aqui não abre editor. Use git commit --amend --no-edit, ou --amend -m \\"mensagem\\"."
fecha "\${msg:-$(cat "$O/$velho/msg")}" "$(cat "$O/$velho/pais")" "commit (amend)"; exit 0
fi
[ -n "$(no_index)" ] || { bash "$0" status; exit 1; }
[ -n "$msg" ] || aqui "Aqui não abre editor. Escreva a mensagem no comando: git commit -m \\"mensagem\\"."
fecha "$msg" "$velho" commit$([ -n "$velho" ] || echo ' (initial)') ;;
log|show)
curto=; graf=; todos=; max=; revs=; arqs=; sem=
while [ $# -gt 0 ]; do case $1 in
--oneline) curto=1 ;; --graph) graf=1 ;; --all) todos=1 ;; --decorate) ;; -p|--patch) comp=1 ;; --stat) ;; -s|--no-patch) sem=1 ;; -n) max=$2; shift ;; -[0-9]*) max=\${1#-} ;; -n[0-9]*) max=\${1#-n} ;; --) shift; arqs=$*; break ;;
-*) aqui "Não conheço \\\`git $cmd $1\\\`. Use --oneline, --graph, --all, -p e -n." ;;
*) if [ -e "$prefixo$1" ] && ! commit_de "$1" > /dev/null; then arqs=$prefixo$1; else revs="$revs $1"; fi ;; esac; shift; done
[ -n "$(ponta)" ] || fatal "your current branch '$(ramo)' does not have any commits yet"
if [ "$cmd" = show ]; then
set -- $revs; id=$(exige "\${1:-HEAD}") || exit 128; [ -n "$curto" ] && echo "$id$(enfeite "$id") $(titulo "$id")" || { mostra "$id"; echo; }
case $(cat "$O/$id/pais") in *' '*) ;; *) [ -n "$sem" ] || compara "$(arvore "$(pai "$id")")" "$O/$id/tree" ;; esac; exit 0
fi
de=; fora=; [ -n "$todos" ] && revs="$revs $({ ls $G/refs/heads; remotas; } | tr '\\n' ' ') HEAD"
for r in \${revs:-HEAD}; do case $r in
*..*) x=$(exige "$(echo "\${r%%..*}" | sed 's/^$/HEAD/')") || exit 128; fora="$fora $(alcanca $x)"; r=\${r##*..}; r=\${r:-HEAD} ;; ^*) x=$(exige "\${r#^}") || exit 128; fora="$fora $(alcanca $x)"; continue ;; esac
x=$(exige "$r") || exit 128; de="$de $x"; done
ids=$(alcanca $(for x in $de; do echo $x; done | sort -u) | grep -vxF "$(echo $fora | tr ' ' '\\n' | sed 's/^$/-/')")
[ -n "$arqs" ] && ids=$(for id in $ids; do [ -n "$(mudancas "$(arvore "$(pai "$id")")" "$O/$id/tree" | grep -F " $arqs")" ] && echo $id; done)
[ -n "$ids" ] || exit 0
if [ -n "$graf" ]; then [ -n "$curto" ] || echo "[git de treino] O --graph sai sempre com --oneline." >&2; grafo $ids | head -n \${max:-999}; exit 0; fi
p=; for id in $(echo "$ids" | head -n \${max:-999}); do
if [ -n "$curto" ]; then echo "$id$(enfeite "$id") $(titulo "$id")"; else [ -n "$p" ] && echo; p=1; mostra "$id"; fi
[ -n "$comp" ] && { [ -n "$curto" ] || echo; compara "$(arvore "$(pai "$id")")" "$O/$id/tree"; }
done ;;
diff)
st=; revs=; arqs=
while [ $# -gt 0 ]; do case $1 in --staged|--cached) st=1 ;; --) shift; for a in "$@"; do arqs="$arqs $prefixo$a"; done; break ;; -*) aqui "Não conheço \\\`git diff $1\\\`. Use --staged, dois commits ou um arquivo." ;;
*) if [ -e "$prefixo$1" ] && [ ! -f "$G/refs/heads/$1" ]; then arqs="$arqs $prefixo$1"; else revs="$revs $1"; fi ;; esac; shift; done
case $revs in *...*) aqui "Use dois pontos (a..b) ou dois commits separados por espaço." ;; *..*) revs=$(echo "$revs" | sed 's/\\.\\./ /') ;; esac
set -- $revs
if [ $# -ge 2 ]; then a=$(exige "$1") && b=$(exige "$2") || exit 128; compara "$O/$a/tree" "$O/$b/tree" $arqs
else a=\${1:-HEAD}; if [ -n "$st" ]; then a=$(exige "$a") || exit 128; compara "$O/$a/tree" $I $arqs
else pasta_seguida; if [ -n "$1" ]; then a=$(exige "$1") || exit 128; compara "$O/$a/tree" $G/pasta $arqs; else compara $I $G/pasta $arqs; fi; rm -rf $G/pasta; fi; fi ;;
branch)
case $1 in
''|-a|--list|-v|-vv) r=$(ramo); [ -n "$r" ] || echo "* (HEAD detached at $(ponta))"
for b in $(ls $G/refs/heads); do [ "$b" = "$r" ] && s='*' || s=' '; if [ "\${1#-v}" != "$1" ]; then x=$(cat "$G/refs/heads/$b"); echo "$s $b $x $(titulo "$x")"; else echo "$s $b"; fi; done ;;
--show-current) ramo ;;
-d|-D|--delete) for b in "\${@:2}"; do
[ -f "$G/refs/heads/$b" ] || erro "error: branch '$b' not found"
[ "$b" = "$(ramo)" ] && erro "error: cannot delete branch '$b' used by worktree at '$raiz'"
x=$(cat "$G/refs/heads/$b")
[ "$1" = -D ] || alcanca "$(ponta)" | grep -qx "$x" || { echo "error: the branch '$b' is not fully merged" >&2; echo "hint: If you are sure you want to delete it, run 'git branch -D $b'" >&2; exit 1; }
rm "$G/refs/heads/$b"; echo "Deleted branch $b (was $x)."; done ;;
-m|-M) [ -n "$3" ] && { a=$2; n=$3; } || { a=$(ramo); n=$2; }; [ -f "$G/refs/heads/$a" ] || fatal "no branch named '$a'"; mv "$G/refs/heads/$a" "$G/refs/heads/$n"; [ "$(ramo)" = "$a" ] && echo "ref: refs/heads/$n" > $G/HEAD ;;
-f|--force) [ "$2" = "$(ramo)" ] && fatal "cannot force update the branch '$2' used by worktree at '$raiz'"; x=$(exige "\${3:-HEAD}") || exit 128; echo "$x" > "$G/refs/heads/$2" ;;
-*) aqui "Não conheço \\\`git branch $1\\\`. Use git branch <nome> [commit], -d, -D, -m ou -f." ;;
*) [ -f "$G/refs/heads/$1" ] && fatal "a branch named '$1' already exists"; x=$(commit_de "\${2:-HEAD}") || fatal "not a valid object name: '\${2:-HEAD}'"; echo "$x" > "$G/refs/heads/$1" ;;
esac ;;
switch|checkout)
novo=; solto=
if [ "$cmd" = checkout ] && { [ "$1" = -- ] || { [ -e "$prefixo$1" ] && ! commit_de "$1" > /dev/null; }; }; then [ "$1" = -- ] && shift; cd "$raiz/$prefixo"; exec bash "$0" restore "$@"; fi
if [ "$cmd" = checkout ] && [ "$2" = -- ]; then x=$1; shift 2; cd "$raiz/$prefixo"; exec bash "$0" restore --staged --worktree --source="$x" "$@"; fi
while :; do case $1 in -c|--create|-b) novo=1; shift ;; -C|-B) novo=2; shift ;; --detach|-d) solto=1; shift ;; -) set -- "$(cat $G/ANTES 2>/dev/null)" ;; -*) aqui "Não conheço \\\`git $cmd $1\\\`." ;; *) break ;; esac; done
[ -n "$1" ] || fatal "missing branch or commit argument"
ocupado "$cmd"; de=$(ramo); de=\${de:-$(ponta)}
if [ -n "$novo" ]; then
[ $novo = 1 ] && [ -f "$G/refs/heads/$1" ] && fatal "a branch named '$1' already exists"
x=$(commit_de "\${2:-HEAD}") || fatal "invalid reference: $2"
troca "$x" checkout "switch branches" || exit 1
echo "$x" > "$G/refs/heads/$1"; echo "ref: refs/heads/$1" > $G/HEAD; echo "Switched to a new branch '$1'"
elif [ -f "$G/refs/heads/$1" ] && [ -z "$solto" ]; then
[ "$(ramo)" = "$1" ] && { echo "Already on '$1'"; exit 0; }
x=$(cat "$G/refs/heads/$1"); troca "$x" checkout "switch branches" || exit 1
echo "ref: refs/heads/$1" > $G/HEAD; na_pasta | tr ' ' '\\t'; echo "Switched to branch '$1'"
else
x=$(commit_de "$1") || { [ "$cmd" = switch ] && fatal "invalid reference: $1"; erro "error: pathspec '$1' did not match any file(s) known to git"; }
[ "$cmd" = switch ] && [ -z "$solto" ] && { echo "fatal: a branch is expected, got commit '$1'" >&2; echo "hint: If you want to detach HEAD at the commit, try again with the --detach option." >&2; exit 128; }
troca "$x" checkout "switch branches" || exit 1; echo "$x" > $G/HEAD; echo "HEAD is now at $x $(titulo "$x")"; echo "[git de treino] Você saiu das branches (detached HEAD). Para voltar: git switch -"
fi
echo "$de" > $G/ANTES; anota "$(ponta)" "checkout: moving from $de to $1" ;;
merge)
ff=1; msg=
while :; do case $1 in --abort) aborta merge ;; --continue) exec bash "$0" commit ;; --no-ff) ff=; shift ;; --ff-only) ff=2; shift ;; --no-edit|--ff) shift ;; -m) msg=$2; shift 2 ;; -*) aqui "Não conheço \\\`git merge $1\\\`." ;; *) break ;; esac; done
[ -n "$1" ] || fatal "No remote for the current branch."
ocupado "Merging"; x=$(commit_de "$1") || { echo "merge: $1 - not something we can merge" >&2; exit 1; }
p=$(ponta); b=$(base_comum "$p" "$x"); r=$(ramo)
[ "$b" = "$x" ] && { echo "Already up to date."; exit 0; }
if [ "$b" = "$p" ] && [ -n "$ff" ]; then
troca "$x" merge merge || exit 1; echo "$p" > $G/ORIG_HEAD; aponta "$x" "merge $1: Fast-forward"
echo "Updating $p..$x"; echo "Fast-forward"; resumo "$O/$p/tree" "$O/$x/tree"; exit 0
fi
[ "$ff" = 2 ] && fatal "Not possible to fast-forward, aborting."
choque=$({ no_index; na_pasta; } | cut -c3- | sort -u | while IFS= read -r f; do mudancas "$(arvore "$b")" "$O/$x/tree" | cut -c3- | grep -xF -- "$f"; done | sed 's/^/\\t/')
[ -n "$choque$(no_index)" ] && { echo "error: Your local changes to the following files would be overwritten by merge:" >&2; echo "\${choque:-$(no_index | sed 's/^../\\t/')}" >&2; echo "Please commit your changes or stash them before you merge." >&2; echo "Aborting" >&2; exit 1; }
msg=\${msg:-Merge branch \\'$1\\'$([ "$r" = main ] || echo " into $r")}; echo "$p" > $G/ORIG_HEAD
if junta "$(arvore "$b")" "$O/$x/tree" "$1"; then
fecha "$msg" "$p $x" "merge $1" > /dev/null; sed -i "\\$s/merge $1: .*/merge $1: Merge made by the 'ort' strategy./" $G/reflog 2>/dev/null
echo "Merge made by the 'ort' strategy."; resumo "$O/$p/tree" "$O/$(ponta)/tree"
else
echo "$x" > $G/MERGE_HEAD; echo merge > $G/OPERACAO; echo "$msg" > $G/MERGE_MSG
echo "Automatic merge failed; fix conflicts and then commit the result."; exit 1
fi ;;
reset)
modo=--mixed; case $1 in --soft|--mixed|--hard) modo=$1; shift ;; --keep|--merge|-p) aqui "Use --soft, --mixed ou --hard." ;; esac
alvo=HEAD; if [ -n "$1" ] && [ "$1" != -- ] && commit_de "$1" > /dev/null; then alvo=$1; shift; fi
[ "$1" = -- ] && shift
if [ $# -gt 0 ]; then [ -e "$prefixo$1" ] || [ -e "$I/$prefixo$1" ] || { exige "$1"; exit 128; }; cd "$raiz/$prefixo"; exec bash "$0" restore --staged "$@"; fi
x=$(exige "$alvo") || exit 128; [ -n "$(ponta)" ] && ponta > $G/ORIG_HEAD
case $modo in --hard) para_pasta "$O/$x/tree" ;; --mixed) para_index "$O/$x/tree" ;; esac
[ "$modo" = --soft ] || limpa_operacao
aponta "$x" "reset: moving to $alvo"
if [ $modo = --hard ]; then echo "HEAD is now at $x $(titulo "$x")"
elif [ $modo = --mixed ] && [ -n "$(na_pasta)" ]; then echo "Unstaged changes after reset:"; na_pasta | tr ' ' '\\t'; fi ;;
revert|cherry-pick)
[ "$1" = --abort ] && aborta $cmd; [ "$1" = --continue ] && exec bash "$0" commit
m=; while :; do case $1 in --no-edit|-e|--edit|-x) shift ;; -m) m=$2; shift 2 ;; -*) aqui "Não conheço \\\`git $cmd $1\\\`." ;; *) break ;; esac; done
[ -n "$1" ] || { echo "usage: git $cmd [--no-edit] <commit>" >&2; exit 129; }
ocupado "$cmd"; x=$(commit_de "$1") || fatal "bad revision '$1'"
case $(cat "$O/$x/pais") in *' '*) [ -n "$m" ] || { echo "error: commit $x is a merge but no -m option was given." >&2; echo "fatal: $cmd failed" >&2; exit 128; } ;; esac
y=$(pai "$x" "\${m:-1}")
if [ $cmd = revert ]; then aplica revert "$O/$x/tree" "$(arvore "$y")" "$x... $(titulo "$x")" "Revert \\"$(titulo "$x")\\"

This reverts commit $x."
else aplica cherry-pick "$(arvore "$y")" "$O/$x/tree" "$x... $(titulo "$x")" "$(cat "$O/$x/msg")"; fi ;;
reflog) case $1 in -n) max=$2 ;; -[0-9]*) max=\${1#-} ;; -n*) max=\${1#-n} ;; esac; n=0; tac $G/reflog | head -n \${max:-999} | while read -r x t; do echo "$x$(enfeite "$x") HEAD@{$n}: $t"; n=$((n + 1)); done ;;
stash)
case \${1:-push} in
push|-u|save) sujo || { echo "No local changes to save"; exit 0; }; n=$(ls $G/guardados 2>/dev/null | wc -l); d=$G/guardados/$((n + 1)); mkdir -p "$d"
pasta_seguida; mv $G/pasta "$d/tree"; ponta > "$d/base"; para_pasta "$(arvore "$(ponta)")"; echo "Saved working directory and index state WIP on $(ramo): $(ponta) $(titulo "$(ponta)")" ;;
list) n=$(ls $G/guardados 2>/dev/null | wc -l); for ((k = n; k > 0; k--)); do x=$(cat $G/guardados/$k/base); echo "stash@{$((n - k))}: WIP: $x $(titulo "$x")"; done ;;
pop|apply) n=$(ls $G/guardados 2>/dev/null | wc -l); [ "$n" -gt 0 ] || erro "No stash entries found."; d=$G/guardados/$n
sujo && erro "error: Your local changes would be overwritten by merge."
cp -r $I $G/idx; junta "$O/$(cat $d/base)/tree" "$d/tree" "Stashed changes"; k=$?; rm -rf $I; mv $G/idx $I; rm -f $G/CONFLITOS
[ $k -eq 0 ] && { [ "$1" = pop ] && rm -rf "$d"; bash "$0" status; exit 0; }; echo "The stash entry is kept in case you need it again."; exit 1 ;;
*) aqui "Use git stash, git stash list e git stash pop." ;;
esac ;;
rev-parse) case $1 in --abbrev-ref) r=$(ramo); echo "\${r:-HEAD}" ;; --show-toplevel) echo "$raiz" ;; *) exige "\${2:-$1}" || exit 128 ;; esac ;;
ls-files) lista $I ;;
init) echo "Reinitialized existing Git repository in $raiz/.git/" ;;
config|remote|fetch|pull|push|clone|rebase|bisect|blame|tag|clean|grep|worktree|submodule|format-patch|am|describe)
aqui "O \\\`git $cmd\\\` existe, mas esta versão não traz. $ajuda" ;;
*) echo "git: '$cmd' is not a git command. See 'git --help'." >&2; exit 1 ;;
esac
exit 0
`;

const LOJA = "/home/ana/loja";

interface Commit {
  id: string;
  pais?: string;
  data: string;
  autor?: string;
  msg: string;
  arvore: Record<string, string>;
}

/** Arquivos de um repositório pronto, no formato do Git de treino. */
function repositorio(r: {
  commits: Commit[];
  refs: Record<string, string>;
  reflog: string[];
  /** O que está diferente na pasta em relação ao último commit da `main`. */
  pasta?: Record<string, string>;
}): Record<string, ShellFile> {
  const files: Record<string, ShellFile> = {
    "/usr/local/bin/git": { content: GIT, mode: "0755" },
    [`${LOJA}/.git/HEAD`]: "ref: refs/heads/main\n",
    [`${LOJA}/.git/reflog`]: `${r.reflog.join("\n")}\n`,
  };
  for (const [nome, id] of Object.entries(r.refs)) files[`${LOJA}/.git/refs/${nome}`] = `${id}\n`;
  r.commits.forEach((c, i) => {
    const base = `${LOJA}/.git/objetos/${c.id}`;
    files[`${base}/pais`] = `${c.pais ?? ""}\n`;
    files[`${base}/ordem`] = `${i + 1}\n`;
    files[`${base}/data`] = `${c.data}\n`;
    files[`${base}/msg`] = `${c.msg}\n`;
    if (c.autor) files[`${base}/autor`] = `${c.autor}\n`;
    for (const [nome, texto] of Object.entries(c.arvore)) files[`${base}/tree/${nome}`] = texto;
  });
  const atual = r.commits.find((c) => c.id === r.refs["heads/main"])?.arvore ?? {};
  for (const [nome, texto] of Object.entries(atual)) {
    files[`${LOJA}/.git/index/${nome}`] = texto;
    files[`${LOJA}/${nome}`] = texto;
  }
  for (const [nome, texto] of Object.entries(r.pasta ?? {})) files[`${LOJA}/${nome}`] = texto;
  return files;
}

/** Deixa em `$v` todos os commits que uma branch alcança. */
const alcanca = (branch: string) =>
  `cd ${LOJA}/.git/objetos || exit 1; f=$(cat ../refs/heads/${branch}) || exit 1; v=' '; while [ -n "$f" ]; do set -- $f; c=$1; shift; f="$*"; case "$v" in *" $c "*) continue ;; esac; v="$v$c "; f=$(echo $f $(cat $c/pais)); done`;
const tem = (id: string) => `case "$v" in *" ${id} "*) ;; *) exit 1 ;; esac`;
const naoTem = (id: string) => `case "$v" in *" ${id} "*) exit 1 ;; esac`;
/** Passa se algum commit novo da main mudou só este arquivo, com este conteúdo. */
const commitSo = (arquivo: string, trecho: string) =>
  `${alcanca("main")}; for c in $v; do [ $c = 9a6c2f3 ] || [ $c = 4b1d0e7 ] && continue; p=$(cut -d' ' -f1 $c/pais); m=$(diff -rq $p/tree $c/tree); [ "$(echo "$m" | wc -l)" = 1 ] && echo "$m" | grep -q '${arquivo}' && grep -q -- '${trecho}' $c/tree/${arquivo} && exit 0; done; exit 1`;

const FRETE = `#!/bin/bash
valor=$1
frete=20
if [ "$valor" -gt 150 ]; then frete=0; fi
echo "$frete"
`;
const LEIAME = "Calculadora da loja\nDúvidas: ramal 12\n";

const TESTES = `#!/bin/bash
erro=0
for t in testes/*.sh; do
  if bash "$t"; then echo "passou: $t"; else echo "falhou: $t"; erro=1; fi
done
exit $erro
`;

const DESCONTO = "#!/bin/bash\nvalor=$1\necho $((valor - valor / 10))\n";
const COM_DEFEITO = "#!/bin/bash\nvalor=$1\necho $((valor / 10))\n";
const COMO_RODAR = `${LEIAME}Rode: bash desconto.sh 100\n`;
const LISTA = "#!/bin/bash\nsort vendas.txt\n";

/** Título que é só palavra genérica, com ou sem o tipo na frente. O resto passa. */
const GENERICO =
  "^([a-z]+(\\([^)]*\\))?: *)?((fiz|mudei|arrumei|ajustei|corrigi) )?((os|as|uns|umas|alguns|algumas|v.ri[ao]s|pequen[ao]s) )*(ajustes?|coisas?|mudan.as?|altera..es|corre..es|commit|update|wip)[ .!]*$";

export const lesson: Lesson = {
  topicId: "be-git-e-fluxo-de-trabalho",
  opening:
    "Sexta, seis da tarde. Você quer jogar fora um teste e digita `git reset --hard HEAD~1`. O terminal responde com uma linha só. Aí você percebe que o commit descartado era o relatório em que trabalhou por dois dias. A pasta não tem mais o arquivo, e o `git log` não mostra nada. O trabalho ainda está no seu disco, a um comando de distância. Onde?",
  goal: "No fim você separa mudanças em commits que se explicam, junta duas alterações da mesma linha sem perder nenhuma, escolhe como desfazer em cada situação e recupera um commit que parecia apagado.",
  chapters: [
    {
      id: "tres-lugares-e-um-ponteiro",
      title: "Três lugares e um ponteiro",
      covers: ["be-git-e-fluxo-de-trabalho--modelo-mental"],
      blocks: [
        {
          k: "texto",
          text: "O Git trabalha com três lugares: a pasta em que você edita, o stage, onde você separa o que vai entrar, e o repositório, guardado em `.git`, onde ficam os commits. `git add` copia da pasta para o stage. `git commit` fotografa o que está no stage, e só isso.",
        },
        {
          k: "diagrama",
          caption: "O caminho de uma mudança",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "pasta", label: "Pasta", hint: "você edita aqui" },
              { id: "stage", label: "Stage", hint: "o próximo commit", accent: true },
              { id: "repo", label: "Repositório", hint: "os commits" },
            ],
            edges: [
              { from: "pasta", to: "stage", label: "git add" },
              { from: "stage", to: "repo", label: "git commit" },
            ],
          },
        },
        {
          k: "terminal",
          title: "O `M` muda de coluna: à direita, só na pasta; à esquerda, no stage",
          lines: [
            { cmd: "git status -s" },
            { out: " M frete.sh" },
            { cmd: "git add frete.sh" },
            { cmd: "git status -s" },
            { out: "M  frete.sh" },
            { cmd: "git commit -m 'fix(frete): inclui o pedido de 150 no frete grátis'" },
            {
              out: "[main 88df78d] fix(frete): inclui o pedido de 150 no frete grátis\n 1 file changed, 1 insertion(+), 1 deletion(-)",
            },
            { cmd: "git log --oneline" },
            {
              out: "88df78d (HEAD -> main) fix(frete): inclui o pedido de 150 no frete grátis\n6f1b9e1 feat(frete): calcula o frete pelo valor",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            lang: "bash",
            id: "o-que-entrou-na-foto",
            title: "O que entrou na foto?",
            level: "aquecimento",
            prompt:
              "O arquivo mudou depois do `git add`. `git show HEAD:nota.txt` mostra o arquivo como ficou no último commit. Escreva o que essa última linha imprime.",
            code: "echo 'versão 1' > nota.txt\ngit add nota.txt\necho 'versão 2' > nota.txt\ngit commit -q -m 'docs: adiciona a nota'\ngit show HEAD:nota.txt",
            accept: ["versão 1"],
            hints: [
              "Em que momento o arquivo foi copiado para o stage?",
              "O commit fotografa o stage. A segunda escrita só chegou à pasta.",
            ],
            explain:
              "Acontece toda semana: a pessoa edita mais um pouco depois do `add`, commita, e o colega recebe a versão antiga. `git status` avisa, mostrando o mesmo arquivo nas duas colunas. Olhe para ele antes de cada commit.",
          },
        },
        {
          k: "texto",
          text: "Cada commit guarda a foto de todos os arquivos, o autor, a data, a mensagem e o número do commit anterior, o pai dele. O número, como `88df78d`, é calculado a partir desse conteúdo. Mude uma letra da mensagem e nasce outro commit, com outro número. O antigo fica como estava.",
        },
        {
          k: "texto",
          text: "E a branch? É um nome que aponta para um commit. Quando você commita, o nome passa a apontar para o novo. `HEAD` diz em que branch você está. Guarde isto: quase todo susto no Git é um ponteiro que mudou de lugar, com os commits intactos.",
        },
      ],
    },
    {
      id: "o-que-entra",
      title: "O que entra, e o que nunca entra",
      covers: [
        "be-git-e-fluxo-de-trabalho--commits-que-contam-historia",
        "be-git-e-fluxo-de-trabalho--segredos-e-gitignore",
      ],
      blocks: [
        {
          k: "texto",
          text: "Você acha o commit que quebrou a loja. Ele se chama `ajustes`, tem onze arquivos e três assuntos. Se desfizer, perde junto o que estava certo. Um assunto por commit evita isso: cada um pode ser lido, testado e desfeito sozinho. Quando dois assuntos caem no mesmo arquivo, `git add -p` pergunta, trecho por trecho, o que vai para o stage.",
        },
        {
          k: "texto",
          text: "A mensagem tem um título curto, uma linha em branco e um corpo. O diff já mostra o que mudou. O corpo conta o que o diff não sabe: o motivo, a alternativa descartada, o que pode quebrar. No título, muitos times usam o padrão Conventional Commits, `tipo(escopo): descrição`. A especificação define dois tipos, `feat` para comportamento novo e `fix` para correção, e aceita outros, como `docs`, `refactor` e `test`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "a-mensagem-que-explica",
            title: "A mensagem que explica",
            level: "pratica",
            prompt:
              "Escreva a mensagem deste commit. A mudança: em `frete.sh`, `-gt` (maior que) virou `-ge` (maior ou igual). O motivo: a loja anuncia frete grátis a partir de 150 reais, e quem fechava o pedido em exatos 150 pagava frete. Uma cliente reclamou no chamado 57.\n- Título no padrão Conventional Commits, com até 72 caracteres.\n- Uma linha em branco.\n- Um corpo que diga por que a mudança existe.",
            starter: "ajustes no frete",
            rules: [
              {
                name: "O título começa pelo tipo da mudança",
                must: ["(?<![\\s\\S])\\s*fix(?:\\([^)\\n]+\\))?!?:[^\\n]{8,}"],
                fix: "É uma correção: comece com `fix:` ou `fix(frete):` e diga o que passou a funcionar.",
              },
              {
                name: "O título cabe em 72 caracteres",
                must: ["(?<![\\s\\S])[^\\n]{1,72}(?:\\n|(?![\\s\\S]))"],
                fix: "Encurte a primeira linha. O que sobrar vai para o corpo.",
              },
              {
                name: "Há uma linha em branco e um corpo",
                must: ["(?<![\\s\\S])[^\\n]+\\n[ \\t]*\\n[\\s\\S]{20,}"],
                fix: "Pule uma linha depois do título e escreva uma ou duas frases.",
              },
              {
                name: "O corpo conta o motivo",
                must: [
                  "\\n[ \\t]*\\n[\\s\\S]*(?:pag|cobr|reclam|client|compr|anunci|an[úu]ncio|promet|promess|divulg|chamado|regra|loja|site)",
                ],
                fix: "Quem era prejudicado, e em que valor? Escreva para alguém que vai ler isto daqui a um ano.",
              },
            ],
            model:
              "fix(frete): inclui o pedido de 150 no frete grátis\n\nA loja anuncia frete grátis a partir de 150 reais, mas a conta usava\n`-gt` e cobrava 20 de quem fechava o pedido em exatos 150.\n\nChamado: 57",
            hints: [
              "Título: `fix(frete):` e o que passou a funcionar, sem citar `-ge`. Isso o diff mostra.",
              "Corpo: o que a loja promete, o que a conta fazia e quem foi afetado.",
            ],
            explain:
              "A plataforma confere só a forma. Faça o teste de verdade: cubra o diff e leia a mensagem. Dá para decidir se este commit pode ser desfeito amanhã? O número do chamado ajuda quem quiser a história inteira.",
          },
        },
        {
          k: "texto",
          text: "Parte do que está na pasta não deve ir para o histórico. O arquivo `.gitignore` lista esses nomes: o que a máquina refaz sozinha, como `target/` e `build/`, e o que é segredo, como `.env`. Ele só vale para arquivos que o Git ainda não acompanha. Se o `.env` já entrou, `git rm --cached .env` o tira do próximo commit e o deixa na pasta.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O Git destes exercícios",
          text: "Os terminais desta aula usam um Git de treino, com os comandos da aula e as mensagens em inglês do original. Ele não abre editor, então escreva a mensagem com `-m`, e não faz `rebase`, `push` nem `add -p`. Rode `git help` para ver a lista.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Na sua máquina, antes do primeiro commit",
          code: 'git config --global user.name "Seu Nome"\ngit config --global user.email "voce@exemplo.example"\ngit config --global core.editor nano',
          notes: [
            {
              from: 1,
              to: 2,
              text: "Sem os dois, o primeiro `git commit` para com `Author identity unknown`. Eles ficam escritos em cada commit, e quem recebe a cópia os lê.",
            },
            {
              from: 3,
              text: "Sem `-m`, o Git abre um editor para a mensagem. Ele também abre no `git revert` e no commit que fecha um merge. Salve e saia, ou acrescente `--no-edit` para aceitar a mensagem pronta.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "dois-assuntos-dois-commits",
            title: "Dois assuntos, dois commits",
            level: "pratica",
            prompt:
              "Em `~/loja` há duas mudanças soltas e um arquivo com senha. Veja com `git status` e `git diff`, e deixe a `main` assim:\n- um commit só com a correção de `frete.sh`;\n- um commit só com o ramal novo em `LEIAME.txt`;\n- o `.env` ignorado por um `.gitignore` que também foi commitado, e fora de todos os commits.\nCada título diz o que mudou. Um título só com palavra genérica, como `ajustes`, não vale.",
            setup: {
              cwd: LOJA,
              files: repositorio({
                commits: [
                  {
                    id: "4b1d0e7",
                    data: "Mon Mar 9 10:02:11 2026 +0000",
                    msg: "feat(frete): calcula o frete pelo valor",
                    arvore: { "frete.sh": FRETE },
                  },
                  {
                    id: "9a6c2f3",
                    pais: "4b1d0e7",
                    data: "Mon Mar 9 10:40:35 2026 +0000",
                    msg: "docs: diz com quem falar",
                    arvore: { "frete.sh": FRETE, "LEIAME.txt": LEIAME },
                  },
                ],
                refs: { "heads/main": "9a6c2f3" },
                reflog: [
                  "4b1d0e7 commit (initial): feat(frete): calcula o frete pelo valor",
                  "9a6c2f3 commit: docs: diz com quem falar",
                ],
                pasta: {
                  "frete.sh": FRETE.replace("-gt", "-ge"),
                  "LEIAME.txt": LEIAME.replace("12", "21"),
                  ".env": "BANCO_SENHA=inventada\n",
                },
              }),
            },
            goals: [
              {
                name: "Um commit só com a correção do frete",
                check: commitSo("frete.sh", "-ge 150"),
                hint: "`git add frete.sh` põe só ele no stage. Confira com `git status` antes do commit.",
              },
              {
                name: "Um commit só com o ramal novo",
                check: commitSo("LEIAME.txt", "ramal 21"),
                hint: "Repita com `LEIAME.txt`. Se os dois foram juntos, `git reset HEAD~1` desfaz o commit e mantém as edições.",
              },
              {
                name: "O `.env` está ignorado, e nenhum commit da `main` o contém",
                check: `${alcanca("main")}; for c in $v; do [ -e $c/tree/.env ] && exit 1; done; [ -f ${LOJA}/.env ] && grep -qE '^/?(\\.env|\\.env\\*|\\*\\.env)[[:space:]]*$' $(cat ../refs/heads/main)/tree/.gitignore`,
                hint: "`echo .env > .gitignore` cria a regra. O `.gitignore` também precisa de `add` e `commit`.",
              },
              {
                name: "Nada ficou de fora",
                check: `cd ${LOJA} && t=.git/objetos/$(cat .git/refs/heads/main)/tree && cmp -s frete.sh $t/frete.sh && cmp -s LEIAME.txt $t/LEIAME.txt && cmp -s .gitignore $t/.gitignore && grep -q 'ramal 21' LEIAME.txt && grep -q -- '-ge 150' frete.sh`,
                hint: "`git status` precisa terminar com `nothing to commit, working tree clean`.",
              },
              {
                name: "Os títulos dizem o que mudou",
                check: `${alcanca("main")}; n=0; for c in $v; do t=$(head -n 1 $c/msg); echo "$t" | grep -qiE '${GENERICO}' && exit 1; n=$((n + 1)); done; [ $n -ge 4 ]`,
                hint: 'Um título como `ajustes` ou `umas coisas` não ajuda ninguém. `git commit --amend -m "…"` troca o do último commit.',
              },
            ],
            solution: [
              "git status",
              "git diff",
              "git add frete.sh",
              "git commit -m 'fix(frete): inclui o pedido de 150 no frete grátis'",
              "git add LEIAME.txt",
              "git commit -m 'docs: atualiza o ramal do suporte'",
              "echo .env > .gitignore",
              "git add .gitignore",
              "git commit -m 'chore: ignora o arquivo de senhas'",
              "git log --oneline",
            ],
            hints: [
              "Um arquivo por vez: `git add` com o nome dele, `git status` para conferir, `git commit -m`.",
              "`echo .env > .gitignore`, e depois `add` e `commit` do `.gitignore`. Evite `git add .` enquanto o `.env` não estiver ignorado.",
            ],
            explain:
              "Se o frete der problema amanhã, dá para desfazer só ele, e o ramal continua certo. O `.gitignore` mora no repositório porque protege também quem clonar depois. Um modelo sem valores, chamado `.env.example`, conta ao time que variáveis existem.",
          },
        },
        {
          k: "texto",
          text: "E se a senha já foi enviada? Apagar o arquivo no commit seguinte não resolve: quem clonou tem o histórico inteiro, com ela dentro. Reescrever o histórico também não alcança as cópias. A senha que vazou deixou de ser segredo, e a saída é fazer com que ela não abra mais nada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "a-senha-foi-junto",
            title: "A senha foi junto",
            level: "pratica",
            prompt:
              "Um commit com a senha do banco está no repositório da empresa desde ontem. Ponha as ações em ordem, da que mais reduz o estrago para a arrumação.",
            items: [
              "Trocar a senha no banco, para que a que vazou pare de funcionar",
              "Pôr a senha nova no ambiente da aplicação, fora do repositório",
              "Subir a aplicação de novo e confirmar que ela entra no banco com a senha nova",
              "Com o serviço de pé, ler os acessos ao banco desde ontem à procura de estranhos",
              "Terminada a investigação, tirar o arquivo do repositório e avaliar se vale reescrever o histórico",
            ],
            hints: [
              "Enquanto a senha antiga abrir a porta, todo o resto é secundário.",
              "Depois da troca, a aplicação está sem acesso. O que vem antes de investigar?",
            ],
            explain:
              "Muita gente começa pela limpeza, porque é o que dá vergonha. Nesse meio tempo a senha segue valendo. Um verificador como o Gitleaks, rodando antes de cada commit, pega a maioria desses casos quando ainda estão só na sua máquina.",
          },
        },
      ],
    },
    {
      id: "duas-linhas-que-se-encontram",
      title: "Duas linhas que se encontram",
      covers: ["be-git-e-fluxo-de-trabalho--branches-e-integracao"],
      blocks: [
        {
          k: "texto",
          text: "Numa branch você trabalha sem mexer no que os outros usam. Quanto menos tempo ela vive, melhor: enquanto você não integra, a `main` anda, e a distância cresce. `git switch -c cupom` cria a branch e entra nela. Para trazer as novidades da `main`, há dois caminhos:",
        },
        {
          k: "comparacao",
          left: {
            title: "`git merge main`",
            verdict: "neutro",
            text: "Cria um commit com dois pais. A história fica como aconteceu, e nenhum número muda.",
            code: {
              lang: "texto",
              code: "A---B-------C     main\n     \\       \\\n      D---E---M   cupom",
            },
          },
          right: {
            title: "`git rebase main`",
            verdict: "neutro",
            text: "Refaz os seus commits a partir da ponta da `main`. A história fica reta, com commits novos no lugar dos seus.",
            code: {
              lang: "texto",
              code: "A---B---C      main\n         \\\n          D'---E'   cupom",
            },
          },
        },
        {
          k: "texto",
          text: "Há um terceiro caso, o mais simples. Se a `main` não andou desde que você criou a branch, o merge só avança o nome até o seu último commit. O Git chama isso de fast-forward, e nenhum commit novo aparece.",
        },
        {
          k: "texto",
          text: "`D'` tem o conteúdo de `D`, mas outro pai, e por isso outro número. Se um colega já baixou `D`, agora existem duas versões do mesmo trabalho, e juntar as duas dá confusão. Daí a regra: use `rebase` no que é só seu. O que outras pessoas já baixaram, junte com `merge`.",
        },
        {
          k: "texto",
          text: "Como saber o que os outros já têm? O nome `origin/main` guarda onde estava a `main` do servidor na última vez em que vocês conversaram. `git fetch` atualiza esse nome sem tocar nos seus arquivos, `git pull` faz o `fetch` e já junta, e `git push` envia os seus commits. O que está acima de `origin/main` no log ainda é só seu.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Um servidor de treino e dois clones, na sua máquina",
          code: "git init --bare -b main loja.git\ngit clone loja.git ana\ngit clone loja.git bruno",
          notes: [
            {
              from: 1,
              text: "`git init` cria um repositório. Com `--bare` ele não tem pasta de trabalho e faz o papel do servidor. Para um projeto só seu, basta `git init -b main loja`.",
            },
            {
              from: 2,
              to: 3,
              text: "`git clone` copia o histórico inteiro e chama a fonte de `origin`. O aviso de repositório vazio é esperado. Faça um commit em `ana`, envie com `git push` e receba em `bruno` com `git pull`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-branch-de-dois",
            title: "A branch de dois",
            level: "pratica",
            prompt:
              "Você e o Bruno trabalham juntos na branch `cupom`, já enviada. Ele tem dois commits que ainda não mandou. A `main` recebeu uma correção de que vocês precisam. O que você faz na `cupom`?",
            options: [
              {
                text: "`git rebase main` e envio forçado, para o histórico ficar reto",
                correct: false,
                feedback:
                  "Os commits que o Bruno tem mudam de número. Quando ele tentar enviar os dois dele, vai encontrar outra história no lugar.",
              },
              {
                text: "`git merge main` e envio normal, com um commit de merge a mais",
                correct: true,
                feedback:
                  "Nenhum commit que o Bruno já tem é trocado. Ele baixa, junta os dois dele e segue.",
              },
              {
                text: "`git reset --hard main`, para começar da versão corrigida",
                correct: false,
                feedback:
                  "Isso faz a `cupom` apontar para a `main` e abandona o trabalho de vocês dois.",
              },
              {
                text: "Copiar os arquivos da `main` por cima e commitar tudo junto",
                correct: false,
                feedback:
                  "Os arquivos ficam certos hoje, mas o Git não sabe que a correção veio da `main`. Na hora de juntar, ele vai mostrar conflitos que não existiriam.",
              },
            ],
            hints: [
              "Quem mais já baixou os commits dessa branch?",
              "Procure a opção que acrescenta sem trocar o número de nenhum commit que já existe.",
            ],
            explain:
              "Se a branch fosse só sua, o `rebase` seria uma boa escolha, e muitos times o preferem para ler o histórico em linha reta. O que decide é quem já tem os commits.",
          },
        },
      ],
    },
    {
      id: "a-mesma-linha",
      title: "A mesma linha, duas intenções",
      covers: ["be-git-e-fluxo-de-trabalho--conflitos"],
      blocks: [
        {
          k: "texto",
          text: "O Git junta sozinho mudanças em lugares diferentes. Quando as duas branches mexem no mesmo trecho, ele para e pergunta, porque só uma pessoa sabe o que as duas queriam. O arquivo fica com as duas versões, entre marcadores:",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "`total.sh` depois de `git merge desconto`",
          code: `valor=$1
<<<<<<< HEAD
frete=20
if [ "$valor" -ge 150 ]; then frete=0; fi
total=$((valor + frete))
=======
desconto=\${2:-0}
total=$((valor - desconto + 20))
>>>>>>> desconto
echo "$total"`,
          notes: [
            { from: 2, to: 5, text: "De `HEAD`: como está na branch em que você está, a `main`." },
            {
              from: 7,
              to: 8,
              text: "Da branch que está chegando. `desconto` recebe o segundo argumento, ou 0 se ele faltar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Antes de editar, diga em voz alta o que cada lado queria: um deu frete grátis, o outro criou o desconto. Depois escreva o trecho que atende aos dois, apague os três marcadores e rode os testes. Escolher um lado inteiro é rápido e costuma apagar o trabalho de um colega. Apagar só os marcadores também engana: as duas linhas de `total` ficariam lá, e a segunda venceria.",
        },
        {
          k: "texto",
          text: "Com o arquivo certo, `git add` avisa que o conflito foi resolvido, e `git commit` conclui o merge. Perdeu o fio? `git merge --abort` devolve tudo ao ponto de antes, e você recomeça com a cabeça fria.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "as-duas-regras",
            title: "As duas regras valem",
            level: "pratica",
            prompt:
              "Você está na `main`, que acaba de ganhar o frete grátis. Traga a branch do Bruno com `git merge desconto` e resolva o conflito em `total.sh` com `nano total.sh` (Ctrl+O grava, Ctrl+X sai). As duas regras precisam valer:\n- o desconto, segundo argumento, sai do valor;\n- o frete é grátis quando o valor, antes do desconto, chega a 150.\nConfira com `bash testes.sh` e conclua o merge.",
            setup: {
              cwd: LOJA,
              files: repositorio({
                commits: [
                  {
                    id: "b7e1a90",
                    data: "Thu Mar 5 09:12:40 2026 +0000",
                    msg: "feat: soma o frete ao total",
                    arvore: {
                      "total.sh": '#!/bin/bash\nvalor=$1\ntotal=$((valor + 20))\necho "$total"\n',
                      "testes.sh": TESTES,
                    },
                  },
                  {
                    id: "5af2c61",
                    pais: "b7e1a90",
                    data: "Fri Mar 6 14:30:02 2026 +0000",
                    autor: "Bruno <bruno@loja.example>",
                    msg: "feat(desconto): aceita desconto no segundo argumento",
                    arvore: {
                      "total.sh": `#!/bin/bash
valor=$1
desconto=\${2:-0}
total=$((valor - desconto + 20))
echo "$total"
`,
                      "testes.sh": TESTES,
                      "testes/desconto.sh": '[ "$(bash total.sh 100 10)" = 110 ]\n',
                    },
                  },
                  {
                    id: "e03c5d8",
                    pais: "b7e1a90",
                    data: "Mon Mar 9 11:05:19 2026 +0000",
                    msg: "feat(frete): dá frete grátis a partir de 150",
                    arvore: {
                      "total.sh":
                        '#!/bin/bash\nvalor=$1\nfrete=20\nif [ "$valor" -ge 150 ]; then frete=0; fi\ntotal=$((valor + frete))\necho "$total"\n',
                      "testes.sh": TESTES,
                      "testes/frete.sh":
                        '[ "$(bash total.sh 100)" = 120 ] && [ "$(bash total.sh 150)" = 150 ]\n',
                    },
                  },
                ],
                refs: { "heads/main": "e03c5d8", "heads/desconto": "5af2c61" },
                reflog: [
                  "b7e1a90 commit (initial): feat: soma o frete ao total",
                  "e03c5d8 commit: feat(frete): dá frete grátis a partir de 150",
                ],
              }),
            },
            goals: [
              {
                name: "A `main` tem os commits das duas branches, e o merge terminou",
                check: `[ ! -e ${LOJA}/.git/MERGE_HEAD ] && { ${alcanca("main")}; ${tem("e03c5d8")}; ${tem("5af2c61")}; }`,
                hint: "Depois de resolver: `git add total.sh` e `git commit`. O `git status` diz em que passo você está.",
              },
              {
                name: "O arquivo commitado não tem marcadores",
                check: `cd ${LOJA}/.git && t=objetos/$(cat refs/heads/main)/tree/total.sh && cmp -s $t ../total.sh && ! grep -qE '^(<<<<<<<|=======|>>>>>>>)' $t`,
                hint: "Apague as linhas com `<<<<<<<`, `=======` e `>>>>>>>`, e commite o arquivo como está na pasta.",
              },
              {
                name: "O frete grátis continua valendo",
                check: `t=${LOJA}/.git/objetos/$(cat ${LOJA}/.git/refs/heads/main)/tree/total.sh; [ "$(bash $t 150 2>/dev/null)" = 150 ] && [ "$(bash $t 149 2>/dev/null)" = 169 ]`,
                hint: "Rode `bash total.sh 150`: tem que dar 150. Se deu 170, sobrou uma linha de `total` com o 20 fixo.",
              },
              {
                name: "O desconto vale, inclusive junto com o frete grátis",
                check: `t=${LOJA}/.git/objetos/$(cat ${LOJA}/.git/refs/heads/main)/tree/total.sh; [ "$(bash $t 100 10 2>/dev/null)" = 110 ] && [ "$(bash $t 200 50 2>/dev/null)" = 150 ] && [ "$(bash $t 160 20 2>/dev/null)" = 140 ]`,
                hint: "Teste `bash total.sh 160 20`. O valor chega a 150 antes do desconto, então o frete é 0 e o total é 140.",
              },
            ],
            solution: [
              "git merge desconto",
              "cat > total.sh <<'FIM'",
              "#!/bin/bash",
              "valor=$1",
              `desconto=\${2:-0}`,
              "frete=20",
              'if [ "$valor" -ge 150 ]; then frete=0; fi',
              "total=$((valor - desconto + frete))",
              'echo "$total"',
              "FIM",
              "bash testes.sh",
              "git add total.sh",
              "git commit",
            ],
            hints: [
              "O resultado precisa das três variáveis, `desconto`, `frete` e `total`, e de uma única linha que calcula `total`.",
              "A linha final é `total=$((valor - desconto + frete))`. Depois: `bash testes.sh`, `git add total.sh`, `git commit`.",
            ],
            explain:
              "Cada branch passava nos próprios testes, e nenhuma delas dizia o que fazer com desconto e frete grátis juntos. Essa resposta estava na regra do pedido, fora do código. Quando a regra não estiver clara, pergunte a quem escreveu o outro lado antes de resolver.",
          },
        },
      ],
    },
    {
      id: "o-pedido-de-leitura",
      title: "O pedido de leitura",
      covers: ["be-git-e-fluxo-de-trabalho--pull-request-e-revisao"],
      blocks: [
        {
          k: "texto",
          text: "Um pull request é um pedido: leia isto antes que entre na `main`. Quem vai ler não esteve na sua cabeça e tem o próprio trabalho esperando. Uma mudança pequena, com um assunto só, é lida de verdade. Uma enorme é aprovada por cansaço. Se ficou grande, divida: primeiro a arrumação que não muda comportamento, depois a novidade.",
        },
        {
          k: "texto",
          text: "Na descrição, quatro respostas poupam uma tarde de perguntas:",
        },
        {
          k: "lista",
          items: [
            "O que muda para quem usa, e por que agora.",
            "Como testar: o comando exato e o resultado esperado.",
            "O que ficou de fora de propósito.",
            "Onde você quer mais atenção, ou não tem certeza.",
          ],
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma descrição que responde aos quatro",
          code: "Pedido de exatos 150 reais pagava frete, e o anúncio diz a partir de 150.\nCorrige a comparação e acrescenta o teste do limite.\n\nComo testar: bash frete.sh 150 deve mostrar 0, e bash frete.sh 149, 20.\n\nFora deste PR: o valor 20 continua fixo no código (chamado 61).\nDúvida: alguém depende do comportamento antigo no relatório mensal?",
        },
        {
          k: "texto",
          text: "Todo comentário de quem revisa merece resposta: uma mudança no código ou o motivo de não mudar. Discordar é normal, com um caso concreto na mão. E a `main` fica protegida pela plataforma: exige revisão aprovada e testes verdes, e recusa envio forçado. Vale para todos, inclusive para quem tem pressa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            lang: "texto",
            id: "o-que-nao-e-daqui",
            title: "O que não é daqui",
            level: "pratica",
            prompt:
              "O PR se chama `fix(frete): inclui o pedido de 150 no frete grátis`. Linhas com `+` entram e com `-` saem. Marque as duas linhas com `+` que não pertencem a este PR.",
            code: '--- a/frete.sh\n+++ b/frete.sh\n valor=$1\n frete=20\n+echo "passei aqui: $valor"\n-if [ "$valor" -gt 150 ]; then frete=0; fi\n+if [ "$valor" -ge 150 ]; then frete=0; fi\n echo "$frete"\n--- a/testes/frete.sh\n+++ b/testes/frete.sh\n+[ "$(bash frete.sh 150)" = 0 ] || exit 1\n--- a/LEIAME.txt\n+++ b/LEIAME.txt\n-Dúvidas: ramal 12\n+Dúvidas: ramal 21',
            lines: [5, 15],
            hints: [
              "Releia o título do PR e pergunte, a cada `+`: isto faz parte?",
              "Uma é sobra de investigação e estraga a saída. A outra está certa, mas é outro assunto.",
            ],
            explain:
              "O `echo` esquecido faria o script imprimir duas linhas, e quem usa a saída dele quebraria. O ramal merece um PR próprio, que será aprovado em um minuto. O teste da linha 11 fica: é a prova de que a correção funciona. Leia o seu diff inteiro antes de pedir revisão, e metade dos comentários nem nasce.",
          },
        },
      ],
    },
    {
      id: "desfazer-sem-medo",
      title: "Desfazer sem medo",
      covers: ["be-git-e-fluxo-de-trabalho--desfazer-com-seguranca"],
      blocks: [
        {
          k: "texto",
          text: "Antes de desfazer, responda: alguém além de mim já tem este commit? Se tem, a saída é `revert`, que cria um commit com a mudança contrária e não mexe no passado de ninguém. Se é só seu, `reset` move a branch para outro commit, como se o último não tivesse existido.",
        },
        {
          k: "tabela",
          caption: "O que você quer desfazer",
          head: ["Situação", "Comando", "Suas edições"],
          rows: [
            ["Edição na pasta, sem `add`", "`git restore frete.sh`", "Perdidas de vez"],
            ["`add` no arquivo errado", "`git restore --staged frete.sh`", "Continuam na pasta"],
            ["Último commit, só seu", "`git reset --soft HEAD~1`", "Ficam no stage"],
            ["Último commit, só seu", "`git reset HEAD~1`", "Ficam na pasta, fora do stage"],
            [
              "Último commit, para descartar",
              "`git reset --hard HEAD~1`",
              "Somem da pasta e do stage",
            ],
            ["Commit que já foi enviado", "`git revert 88df78d`", "Um commit novo desfaz o antigo"],
          ],
        },
        {
          k: "texto",
          text: "Agora a sexta-feira do começo. O `reset --hard` moveu o ponteiro, e o commit do relatório ficou sem nome que aponte para ele. O Git anota cada passo do `HEAD` num diário local, o `reflog`:",
        },
        {
          k: "terminal",
          title: "O commit nunca saiu do disco",
          lines: [
            { cmd: "git reflog -3" },
            {
              out: "3335b6d (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1\ncd0493c HEAD@{1}: commit: feat(relatorio): soma as vendas do dia\n3335b6d (HEAD -> main) HEAD@{2}: commit: docs: adiciona a nota",
            },
            { cmd: "git branch relatorio cd0493c" },
            { cmd: "git log --oneline -2 relatorio" },
            {
              out: "cd0493c (relatorio) feat(relatorio): soma as vendas do dia\n3335b6d (HEAD -> main) docs: adiciona a nota",
            },
          ],
        },
        {
          k: "texto",
          text: "Dar um nome ao commit basta para trazê-lo de volta. O diário tem limites: existe só na sua máquina, e por padrão esquece os commits sem dono depois de 30 dias. E só recupera o que foi commitado. Edição que nunca passou por um commit, o `reset --hard` leva embora. Na dúvida, commite antes de mexer.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            lang: "bash",
            id: "qual-comando-desfaz",
            title: "Qual comando desfaz?",
            level: "pratica",
            prompt: "Complete cada comando para a situação descrita no comentário acima dele.",
            template:
              "# Editei frete.sh sem dar add. Quero a versão do último commit.\ngit {{1}} frete.sh\n\n# Dei add em notas.txt por engano. Quero manter a edição.\ngit restore {{2}} notas.txt\n\n# O último commit é só meu. Quero refazê-lo, com tudo ainda no stage.\ngit reset {{3}} HEAD~1\n\n# O commit 8e40b16 já está na main de todos, com defeito.\ngit {{4}} 8e40b16\n\n# Um commit sumiu do log. Quero ver por onde o HEAD passou.\ngit {{5}}",
            blanks: [
              { accept: ["restore", "checkout --", "checkout"] },
              { accept: ["--staged", "-S"] },
              { accept: ["--soft"] },
              { accept: ["revert"] },
              { accept: ["reflog", "reflog show", "log -g"] },
            ],
            hints: [
              "Duas das situações usam o mesmo verbo, com e sem opção. Procure na tabela.",
              "Commit que os outros já têm se desfaz com um commit novo. Commit perdido se procura no diário.",
            ],
            explain:
              "Repare no risco de cada um. O primeiro joga fora edições sem volta, e os outros quatro têm retorno. É por isso que vale rodar `git diff` antes de um `restore`.",
          },
        },
      ],
    },
    {
      id: "a-linha-e-a-razao",
      title: "Quem mudou esta linha, e por quê",
      covers: ["be-git-e-fluxo-de-trabalho--investigar-o-historico"],
      blocks: [
        {
          k: "texto",
          text: "O histórico responde perguntas que o código não responde. `git blame frete.sh` diz em que commit cada linha entrou, e `git show` nesse commit traz a mensagem com o motivo. `git log --oneline -- frete.sh` lista só os commits que tocaram o arquivo. `git diff main..cupom` mostra o que separa as duas branches.",
        },
        {
          k: "terminal",
          title: "De onde veio o `-ge`?",
          lines: [
            { cmd: "git blame -s frete.sh" },
            {
              out: '^6f1b9e1 1) valor=$1\n^6f1b9e1 2) frete=20\n88df78d0 3) if [ "$valor" -ge 150 ]; then frete=0; fi\n^6f1b9e1 4) echo "$frete"',
            },
          ],
        },
        {
          k: "texto",
          text: "Quando você sabe que funcionava na versão antiga e quebrou em algum ponto, use `git bisect`. Você marca um commit bom e um ruim, ele escolhe o do meio, você testa e diz qual é o caso. Metade dos suspeitos sai a cada resposta. Com um script que devolve 0 ou 1, `git bisect run bash testes.sh` faz tudo sozinho. Aqui se vê a vantagem de commits pequenos: o culpado aparece com dez linhas para ler.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-respostas",
            title: "Quantas respostas até o culpado?",
            level: "pratica",
            prompt:
              "Entre a versão que funcionava e a de hoje há 1000 commits, e um deles trouxe o defeito. Cada teste do `git bisect` elimina metade dos suspeitos. No pior caso, quantos testes você faz até sobrar um?",
            answer: 10,
            tolerance: 0,
            unit: "testes",
            hints: [
              "Divida 1000 por 2, e de novo, contando as divisões, até sobrar um suspeito.",
              "1000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1. Conte os passos entre eles.",
            ],
            explain:
              "Com 2000 commits seriam 11, um a mais. É a busca pela metade que você vai estudar na Fase 1, em estruturas de dados. Ela só funciona se cada commit puder ser testado, mais um motivo para não commitar código que nem roda.",
          },
        },
        {
          k: "texto",
          text: "Por fim, marque as versões. `git tag -a v1.4.0 -m 'cupom de aniversário'` dá um nome fixo a um commit. A branch anda, a tag fica. Quando alguém disser que quebrou na 1.4.0, vocês dois olham para o mesmo código.",
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "tres-acidentes",
    title: "Três acidentes",
    level: "desafio",
    prompt:
      "Este repositório sofreu três acidentes. O que já foi enviado é o que está em `origin/main`. Comece por `git log --oneline --graph --all` e `git reflog`, e conserte:\n1. O commit do cupom foi feito na `main` por engano e não foi enviado. Leve-o para uma branch nova, `cupom`, e tire-o da `main`.\n2. Na branch `relatorio`, um `reset --hard` descartou o commit que somava o total. Faça a branch voltar a tê-lo.\n3. O commit `8e40b16` já foi enviado, e com ele `bash desconto.sh 100` mostra 10 em vez de 90. Desfaça o efeito dele na `main` sem tirar dela nada que já foi enviado.",
    setup: {
      cwd: LOJA,
      files: repositorio({
        commits: [
          {
            id: "1c7d3a2",
            data: "Wed Mar 4 09:20:10 2026 +0000",
            msg: "feat(desconto): dá 10% de desconto no pedido",
            arvore: { "desconto.sh": DESCONTO, "LEIAME.txt": LEIAME },
          },
          {
            id: "8e40b16",
            pais: "1c7d3a2",
            data: "Thu Mar 5 16:44:52 2026 +0000",
            autor: "Bruno <bruno@loja.example>",
            msg: "refactor(desconto): simplifica a conta",
            arvore: { "desconto.sh": COM_DEFEITO, "LEIAME.txt": LEIAME },
          },
          {
            id: "f25a9c0",
            pais: "8e40b16",
            data: "Fri Mar 6 10:15:33 2026 +0000",
            msg: "docs: diz como rodar o desconto",
            arvore: { "desconto.sh": COM_DEFEITO, "LEIAME.txt": COMO_RODAR },
          },
          {
            id: "6a18c5f",
            pais: "f25a9c0",
            data: "Mon Mar 9 09:30:00 2026 +0000",
            msg: "feat(relatorio): lista as vendas do dia",
            arvore: {
              "desconto.sh": COM_DEFEITO,
              "LEIAME.txt": COMO_RODAR,
              "relatorio.sh": LISTA,
            },
          },
          {
            id: "b90e2d7",
            pais: "6a18c5f",
            data: "Mon Mar 9 17:52:08 2026 +0000",
            msg: "feat(relatorio): soma o total do dia",
            arvore: {
              "desconto.sh": COM_DEFEITO,
              "LEIAME.txt": COMO_RODAR,
              "relatorio.sh": `${LISTA}awk '{ t += $2 } END { print "total", t }' vendas.txt\n`,
            },
          },
          {
            id: "3d9b7e4",
            pais: "f25a9c0",
            data: "Tue Mar 10 11:08:47 2026 +0000",
            msg: "feat(cupom): aceita o cupom de aniversário",
            arvore: {
              "desconto.sh": COM_DEFEITO,
              "LEIAME.txt": COMO_RODAR,
              "cupom.sh":
                '#!/bin/bash\n[ "$1" = ANIVERSARIO ] && echo "vale 15" || echo "cupom inválido"\n',
            },
          },
        ],
        refs: {
          "heads/main": "3d9b7e4",
          "heads/relatorio": "6a18c5f",
          "remotes/origin/main": "f25a9c0",
        },
        reflog: [
          "1c7d3a2 commit (initial): feat(desconto): dá 10% de desconto no pedido",
          "f25a9c0 commit: docs: diz como rodar o desconto",
          "f25a9c0 checkout: moving from main to relatorio",
          "6a18c5f commit: feat(relatorio): lista as vendas do dia",
          "b90e2d7 commit: feat(relatorio): soma o total do dia",
          "6a18c5f reset: moving to HEAD~1",
          "f25a9c0 checkout: moving from relatorio to main",
          "3d9b7e4 commit: feat(cupom): aceita o cupom de aniversário",
        ],
      }),
    },
    goals: [
      {
        name: "A branch `cupom` existe e tem o commit do cupom",
        check: `cd ${LOJA}/.git && c=$(cat refs/heads/cupom) && cmp -s objetos/$c/tree/cupom.sh objetos/3d9b7e4/tree/cupom.sh`,
        hint: "`git branch cupom` cria uma branch apontando para o commit em que você está.",
      },
      {
        name: "A `main` não tem mais o commit do cupom",
        check: `${alcanca("main")}; ${naoTem("3d9b7e4")}; [ ! -e $(cat ../refs/heads/main)/tree/cupom.sh ]`,
        hint: "Depois de criar a `cupom`, mova a `main` um commit para trás com `git reset`. O commit continua na outra branch.",
      },
      {
        name: "A branch `relatorio` tem de novo a soma do total",
        check: `cd ${LOJA}/.git && c=$(cat refs/heads/relatorio) && cmp -s objetos/$c/tree/relatorio.sh objetos/b90e2d7/tree/relatorio.sh`,
        hint: "O `git reflog` mostra o número do commit que somava o total. `git branch -f relatorio` com esse número move a branch.",
      },
      {
        name: "Tudo o que já foi enviado continua na `main`",
        check: `${alcanca("main")}; ${tem("f25a9c0")}; ${tem("8e40b16")}; ${tem("1c7d3a2")}`,
        hint: "O `reset` na `main` pode ir até `origin/main`, e nem um commit além. Se passou, o `reflog` ajuda a voltar.",
      },
      {
        name: "Na `main`, o desconto de 100 volta a dar 90, e o resto não mudou",
        check: `cd ${LOJA}/.git && t=objetos/$(cat refs/heads/main)/tree && [ "$(bash $t/desconto.sh 100)" = 90 ] && cmp -s $t/LEIAME.txt objetos/f25a9c0/tree/LEIAME.txt`,
        hint: "`git revert` com o número do commit cria um novo com a mudança contrária. Faça isso estando na `main`.",
      },
      {
        name: "Nada ficou pela metade na pasta",
        check: `cd ${LOJA} && r=$(sed -n 's|^ref: refs/heads/||p' .git/HEAD) && [ -n "$r" ] && [ ! -e .git/MERGE_HEAD ] && t=.git/objetos/$(cat .git/refs/heads/$r)/tree && [ -z "$(diff -rq --exclude=.git $t . | grep -v '^Only in \\.')" ]`,
        hint: "Você precisa estar numa branch, com o `git status` limpo.",
      },
    ],
    solution: [
      "git log --oneline --graph --all",
      "git reflog",
      "git branch cupom",
      "git reset --hard HEAD~1",
      "git branch -f relatorio b90e2d7",
      "git revert 8e40b16",
      "bash desconto.sh 100",
      "git log --oneline --graph --all",
    ],
    hints: [
      "Para cada acidente, pergunte: este commit já foi enviado? A resposta decide entre `reset` e `revert`.",
      "Acidente 1: primeiro dê um nome ao commit, `git branch cupom`. Só depois mova a `main`, com `git reset --hard HEAD~1`.",
      "Acidente 2: ache no `git reflog` a linha `soma o total do dia` e use o número dela em `git branch -f relatorio b90e2d7`. Acidente 3: na `main`, `git revert 8e40b16`.",
    ],
    explain:
      "Nenhum dos três perdeu trabalho, porque os commits estavam todos no disco. Mudou só quem apontava para eles. Agora faça na sua máquina o desafio deste tópico: os dois clones do capítulo 3, um conflito de verdade e os mesmos três acidentes, com um `RECUPERACAO.md` que explique cada comando. Provocar o acidente de propósito é o que tira o medo do dia em que ele for real.",
  },
  recap: [
    "`git add` copia para o stage, e o commit fotografa o stage. O que você editou depois fica de fora.",
    "Branch é um nome que aponta para um commit. Commits não mudam, os ponteiros é que andam.",
    "Um assunto por commit, com o motivo no corpo da mensagem.",
    "Segredo que vazou se troca primeiro. O `.gitignore` só protege o que ainda não entrou.",
    "Commit que os outros já têm se desfaz com `revert` e se junta com `merge`. `reset` e `rebase` ficam para o que é só seu.",
    "Commit sumido se procura no `git reflog`. Edição que nunca foi commitada não tem volta.",
  ],
};
