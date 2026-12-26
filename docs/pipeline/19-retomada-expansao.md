---
situacao: rascunho
---

# Retomada: aulas que faltam, trilha e 14 roadmaps novos

Parado em 2026-12-26 por limite de uso. A 2.1.0 está em `main` e em `develop`. Nada do que segue foi enviado ao GitHub; cada branch tem a própria worktree.

| Branch | Estado | Próximo passo |
|---|---|---|
| `feature/aulas-rodada-1` | Texto livre com confirmação, guia com armadilhas, `integrar-aulas.sh` | Recebe os lotes abaixo |
| `feature/trilha-interativa` | Pronta; lint, tipos e 2.610 testes passam depois do merge da 2.1.0 | Auditoria (interrompida), build e e2e, PR para `develop` |
| `feature/aulas-lx-fase-0` | 4 aulas, auditadas e corrigidas | Integrar depois do terminal |
| `feature/aulas-lx-fase-1` | 6 aulas auditadas; correção pela metade | O autor perdeu edições ao restaurar a pasta; o script para reaplicar foi guardado |
| `feature/aulas-cs-fase-0` | 4 aulas auditadas; correção quase no fim | Conferir achado por achado e rodar o portão |
| `feature/aulas-cs-fase-1` | 6 aulas auditadas; correção quase no fim | Idem |
| `feature/aulas-be-fase-0` e `be-fase-1` | 5 e 6 aulas escritas | Auditoria (interrompida) |
| `feature/aulas-lx-fase-2` e `cs-fase-2` | 6 e 6 aulas escritas | Portão do lote e auditoria |
| `feature/terminal-ajustes` | Commit `wip`, não conferido | Rodar as provas de todas as aulas; terminar a lista |
| `feature/areas-sob-demanda` | Fatias 0 a 2 e parte da 3 e da 4, último commit `wip`; ver `18-base-20-areas.md` nela | Conferir, juntar a trilha, parte visual da fatia 1, fatias 5 a 7 |

## Ordem

1. Terminal, porque três aulas de Linux dependem dele. Depois, `git` como parte do terminal: a aula `be-git-e-fluxo-de-trabalho` usa um script no lugar.
2. Fechar os oito lotes (43 aulas), integrar com `scripts/integrar-aulas.sh`, trilha junto, PR para `develop`, versão 2.2.0 em `main`.
3. Base para 20 áreas.
4. As outras 328 aulas dos roadmaps atuais.
5. Os 14 roadmaps novos, uma branch para cada, com merge em `develop` e depois em `main`. Primeiros: Engenharia de IA e Prompts e engenharia de contexto.

## Medido nesta rodada

Quatro auditorias em 20 aulas acharam 23 defeitos graves. Um autor escreve um lote de 4 a 6 aulas em 40 a 95 minutos com dez agentes na máquina; a fila do build é o gargalo.
