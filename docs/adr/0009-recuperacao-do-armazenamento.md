# ADR 0009 — Gravação e recuperação do progresso no navegador

- Status: aceito · Data: 2026-12-18 · Autor: dev-concluido (pipeline, agente 8), registrando as correções da rodada 2 (04 "Rodada 2", achados #1, #2, #3 e #5 do 05)
- Complementa o [ADR 0008](0008-migracao-v1-v2.md)

## Contexto
A auditoria (05) achou dois riscos de perda silenciosa:
- **#1:** uma anotação digitada pouco antes de fechar a aba se perdia, porque ficava num debounce local fora do store.
- **#2/#3:** uma V2 corrompida podia ser sobrescrita mesmo quando a cópia de segurança tinha falhado, e essa cópia não tinha caminho na interface.

## Decisão
1. **O store é a única fonte de edição pendente.**
   - Todo texto digitado vai ao store na hora.
   - O único debounce é o do persister (400 ms). O flush em `pagehide`/`visibilitychange:hidden` grava tudo o que já está no store.
   - Nenhum componente guarda edição pendente fora do store. A regra está escrita no cabeçalho de `src/application/progress/ProgressProvider.tsx` e vale para qualquer campo futuro, como notas de projeto.
2. **Ações que substituem o estado** (importar, zerar, restaurar, e o evento `storage` de outra aba) passam por `adopt()`.
   - `adopt()` cancela a gravação pendente e define a nova linha de base por referência.
   - Não existe flag `skipSave`.
3. **Cópia danificada nunca é sobrescrita.** Ao achar uma V2 inválida, `preserveCorrupt` grava o bruto em `roadmap_ti_2026_state_v2_corrupt`, mas só se o slot estiver vazio ou já tiver o mesmo conteúdo.
4. **A cópia danificada bloqueia a gravação até ser liberada.**
   - Se não foi possível guardar a cópia, a carga não migra e não grava. O app hidrata com `holdWrites`, mostra o aviso `v2-corrompida-sem-copia` e o banner de erro de persistência.
   - A gravação só volta quando:
     - o usuário clica em **"Já copiei, liberar gravação"** (tela Sobre, depois de "Copiar cópia danificada");
     - o usuário importa, zera ou restaura (decisões explícitas; importar e zerar fazem backup antes);
     - chega uma V2 válida de outra aba.
5. **Os avisos de carga aparecem em qualquer tela.** São eles: migração concluída, v1 ilegível e v2 corrompida. Ficam em `src/components/layout/Notices.tsx`, no `Shell`, e não só na Início.

## Alternativas
- Debounce local por campo com flush próprio em `pagehide`: descartado. Espalha a responsabilidade e cada campo novo pode esquecer o flush.
- Slot `_corrupt` com data no nome: descartado por ora. Não sobrescrever o slot existente já impede a perda, sem acumular lixo no storage.

## Consequências
- Testes que provam: `src/components/views/views.test.tsx` (notas), `src/application/progress/ProgressProvider.test.tsx` (flush, cancelamento, gravação suspensa), `src/infrastructure/storage/persistence.test.ts` (cópia preservada, sem cópia → sem gravar) e o e2e `e2e/export.spec.ts` (digitar e fechar a aba na hora).
- Com a gravação suspensa, o usuário vê erro de persistência até agir. Isso é intencional: é melhor que sobrescrever a única cópia.
- Ressalvas abertas da revalidação (05, rodada 2, ambas ⚪):
  - **N2:** não há como descartar o slot `_corrupt`. O cartão "Cópia danificada encontrada" fica para sempre em Sobre, e uma corrupção futura com conteúdo diferente volta a suspender a gravação. A correção sugerida é "Descartar cópia danificada", com uma `removeKey` que tenha a mesma guarda anti-V1.
  - **N1:** `replace`/`reset`/`restore` cancelam a gravação pendente antes de gravar o backup. O backup pode ficar sem as edições dos últimos 400 ms ou menos. A correção sugerida é fazer flush em vez de cancelar, quando a gravação não estiver suspensa.
