import type { Topic } from "@/domain/content";

// Esqueleto: os textos entram na próxima onda, com `defineTopic` de "../blueprint", nesta ordem.
// Escopo combinado de cada tópico; os códigos são os objetivos oficiais que ele precisa cobrir.
// - lx-fluxos-pipes-e-filtros: descritores 0, 1 e 2, `>`, `>>`, `2>&1`, here-doc, `tee`, `xargs`;
//   `cat`, `less`, `head`, `tail`, `sort`, `uniq`, `cut`, `tr`, `wc`, `paste`, `nl`, `split`,
//   `od`. LPIC 103.2 e 103.4.
// - lx-busca-e-regex: `grep` básico e estendido, âncoras, classes, grupos; `find` por nome, tipo,
//   tamanho, data e dono, `-exec`; `locate`. LPIC 103.7 e 104.7.
// - lx-sed-awk-e-jq: substituição e endereço no `sed`, campos, condição e soma no `awk`, filtros
//   do `jq`; quando parar e usar outra linguagem.
// - lx-ambiente-do-shell: `export`, `env`, `PATH`, alias, função, arquivos de login e de shell
//   interativo, `/etc/profile.d`; `LANG`, `LC_ALL`, UTF-8, `iconv` e como o idioma muda o `sort`.
//   LPIC 105.1 e 107.3.
// - lx-shell-script: shebang, permissão, `$1`, `$@`, `$?`, `if`, `test`, `[[ ]]`, `for`, `while
//   read`, `case`, substituição de comando. LPIC 105.2; RHCSA: scripts simples.
// - lx-scripts-robustos: `set -euo pipefail` e seus limites, aspas, funções, `trap`, `mktemp`,
//   trava com `flock`, `--dry-run`, log, rodar duas vezes, ShellCheck.
export const LX_FASE_02: Topic[] = [];
