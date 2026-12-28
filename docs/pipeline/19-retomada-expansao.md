---
situacao: rascunho
---

# Retomada: aulas que faltam, trilha e 14 roadmaps novos

A rodada 1 fechou em 2026-12-26 e saiu na 2.2.0: 81 aulas, 733 exercícios e a trilha interativa. A rodada 2 saiu na 2.5.0, com mais 18 aulas (IA & Claude fase 0, Hardware fase 0 e Front-end fase 2): 99 aulas nos seis roadmaps de então. O trabalho segue em duas frentes que não se misturam: as aulas dos seis roadmaps atuais e a base com os 14 roadmaps novos.

| Branch | Estado | Próximo passo |
|---|---|---|
| `feature/terminal-ajustes` | Serviços do systemd refeitos pelo código da versão 255, um teste por diretiva; auditado e corrigido | Conferência final, e entra na rodada 3, antes de Linux fase 3 |
| `feature/terminal-git` | Comando `git` no terminal: objetos, índice, branches, histórico, stash e merge | Faltam rebase, cherry-pick, revert e remotos; conferir contra o Git real e auditar |
| `feature/aulas-be-git` | Aula de Git, separada; ainda usa um `git` por script | Trocar pelo comando, rodar as provas e juntar |
| `feature/areas-sob-demanda` | Base para 20 áreas, integrada | Um roadmap por vez, cada um em `feature/area-<id>`, pelo [guia 20](20-guia-area-nova.md) |

## Ordem das aulas que faltam

São 329, com a de Git. Três fases por rodada, das iniciais para as avançadas, com uma versão publicada ao fim de cada uma. Rodada 2: IA fase 0, Hardware fase 0 e Front-end fase 2.

Cada lote passa por autor, auditor que não escreveu, correção e conferência final de quem não corrigiu. A conferência final não é formalidade: nas duas últimas fases da rodada 1 ela achou três defeitos graves criados pela própria correção.

## Medido nesta rodada

Quatro auditorias em 20 aulas acharam 23 defeitos graves. Um autor escreve um lote de 4 a 6 aulas em 40 a 95 minutos com dez agentes na máquina; a fila do build é o gargalo.
