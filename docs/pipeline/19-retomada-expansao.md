---
situacao: rascunho
---

# Retomada: aulas que faltam, trilha e 14 roadmaps novos

Pausado em 2026-12-26 à noite, com um commit `wip` nas branches que estavam no meio (não conferidos). A 2.1.0 está em `main` e em `develop`. Nada do que segue foi enviado ao GitHub; cada branch tem a própria worktree.

| Branch | Estado | Próximo passo |
|---|---|---|
| `feature/aulas-rodada-1` | 30 das 43 aulas dentro: Back-end 0 (menos Git) e 1, Cibersegurança 0 e 1, Linux 0 e 1. Também: texto livre com confirmação, consertos da tela da aula, motor Java, terminal até `1a00aec`, provas de lacunas conferidas | Receber os lotes abaixo |
| `feature/aulas-cs-fase-2` e `lx-fase-2` | 12 aulas auditadas, em correção | `scripts/integrar-aulas.sh` e commit |
| `feature/terminal-git` | Comando `git` no terminal, em construção | Conferir contra o Git real, auditar, juntar |
| `feature/aulas-be-git` | Aula de Git, separada; ainda usa um `git` por script | Trocar pelo comando, rodar as provas, copiar os dois arquivos para a rodada |
| `feature/terminal-ajustes` | Itens menores da lista de defeitos | Juntar quando entregar; não segura aula |
| `feature/trilha-interativa` | Auditada sem defeito grave; correções em andamento | Build, e2e, PR para `develop` |
| `feature/areas-sob-demanda` | Primeira carga de 1,87 MB para 464 KB; parte visual e fatias 5 a 7 em andamento | Juntar as correções da trilha, auditar, PR |

As 43 aulas passaram por auditoria: 38 defeitos graves, nenhum publicado.

## Ordem

1. Fechar a rodada (13 aulas), juntar a trilha, conferir tudo, PR para `develop` e versão 2.2.0 em `main`. Publicar antes de abrir a rodada seguinte.
2. Base para 20 áreas, com auditoria.
3. As outras 328 aulas dos roadmaps atuais, uma fase por autor, começando pela fase seguinte de cada área.
4. Os 14 roadmaps novos, uma branch para cada, com merge em `develop` e depois em `main`. Primeiros: Engenharia de IA e Prompts e engenharia de contexto.

## Medido nesta rodada

Quatro auditorias em 20 aulas acharam 23 defeitos graves. Um autor escreve um lote de 4 a 6 aulas em 40 a 95 minutos com dez agentes na máquina; a fila do build é o gargalo.
