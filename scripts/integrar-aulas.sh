#!/usr/bin/env bash
# Junta a branch de um lote de aulas na branch atual e roda o portão do lote.
#   bash scripts/integrar-aulas.sh feature/aulas-<fase> <pasta da fase>…
# Os índices e os ids salvos são gerados de novo aqui: os lotes não os versionam.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
branch="${1:?uso: integrar-aulas.sh <branch> <pasta>…}"; shift
[ "$#" -gt 0 ] || { echo "diga a pasta da fase"; exit 1; }
git merge --no-ff "$branch" -m "merge: ${branch#feature/} em $(git branch --show-current | sed 's#feature/##')" || exit 1
# Parte da lista já publicada das áreas do lote: id que só existiu nele e mudou de nome não fica guardado.
saved=$(mktemp)
for area in $(for d in "$@"; do basename "$(dirname "$d")"; done | sort -u); do
  list="src/content/areas/$area/saved-ids.json"
  # Área que ainda não chegou à develop não tem lista publicada: a do lote fica como está.
  if git show "origin/develop:$list" > "$saved" 2> /dev/null; then cp "$saved" "$list"; fi
done
rm -f "$saved"
npm run -s lessons:index && npm run -s ids:freeze > /dev/null || exit 1
lint=$(npx biome check --write src/content 2>&1) || { echo "$lint" | tail -40; echo "FALHOU: biome"; exit 1; }
ids=$(for d in "$@"; do ls "$d"/*.proofs.ts; done | xargs -n1 basename | sed 's/\.proofs\.ts$//')
fail=$(mktemp)
(npx tsc --noEmit || echo tipos >> "$fail") &
(npx vitest run --maxWorkers=4 src/content || echo testes >> "$fail") 2>&1 | grep -E "FAIL|Tests  |Error:" | cut -c1-260 | sort -u &
# shellcheck disable=SC2086
(npm run -s build > /dev/null && node scripts/verify-lessons.mjs $ids || echo site >> "$fail") 2>&1 | tail -6 &
# shellcheck disable=SC2086
(node scripts/verify-web-lessons.mjs $ids || echo web >> "$fail") 2>&1 | tail -4 &
wait
if [ -s "$fail" ]; then echo "FALHOU: $(tr '\n' ' ' < "$fail")"; rm -f "$fail"; exit 1; fi
rm -f "$fail"; echo "lote conferido; falta commitar:"; git status --short
