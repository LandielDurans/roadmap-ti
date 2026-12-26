---
situacao: rascunho
---

# Retomada: aulas interativas e Linux

Pausado em 2026-12-25. `feature/aulas-interativas` está no GitHub, sem PR. `feature/motor-java` e
`feature/motor-terminal` ficam só locais até serem terminadas.

## Pronto e integrado em `feature/aulas-interativas`

| Parte | Branch de origem |
|---|---|
| Área de Linux: 11 fases, 64 tópicos, tema e mapa | `feature/linux` |
| Mapas ilustrados das seis áreas | `feature/mapas` |
| Página dedicada por tópico, no lugar do painel lateral | `feature/aula-pagina` |
| 8 exercícios de resposta, moldura e progresso das aulas | `feature/aula-exercicios` |
| Bancada: circuito, sinal e registrador | `feature/bancada` |
| Editor e motores de Python, SQL, JavaScript e web | `feature/motor-web` |
| Motor C com placa simulada | `feature/motor-c` |

Aulas completas: 6 de 410 tópicos (`fe-como-usar-este-roadmap`, `fe-layout-flex-e-grid`,
`be-sql-e-modelagem`, `ia-embeddings`, `c-para-embarcados`, `protocolos-de-comunicacao-embarcada`).

Última verificação: lint sem problemas, 1.194 testes, `verify:web` 49/49, `verify:export` 284/284,
`verify:claude` 442/442 e 55/55 testes em navegador.

## Pausado no meio (cada branch tem um commit `wip` no topo)

- **`feature/motor-java`**: compilador, máquina e biblioteca do subconjunto de Java 21, mais a
  aula-piloto `be-colecoes-e-generics`. 384 de 385 testes; a falha é a regra antiga do juiz, que lia
  "método" como "TODO" e já foi corrigida na integração. Falta `docs/motores/java.md`, rever a aula e
  integrar.
- **`feature/motor-terminal`**: máquina Linux simulada e parte da tela (`practice/terminal/`).
  85 testes passam. Falta `TerminalLab.tsx` (ainda é o esqueleto), estilos, `docs/motores/terminal.md`,
  uma aula-piloto de Linux e integrar.
- As duas foram interrompidas sem relatório final: ler o código antes de integrar.

## Ordem para continuar

1. Terminar e integrar Java e terminal. Depois de cada merge: `npm run lessons:index` e
   `npm run ids:freeze` (`loaders.ts` e `saved-ids.json` são gerados e conflitam).
2. Refazer o script que resolve os exercícios de código no site exportado (código inicial reprova,
   solução passa). Existia só como temporário e pegou erros reais; vale entrar em `scripts/`.
3. Escrever as aulas dos outros 404 tópicos, por área e fase, seguindo `15-guia-aulas.md` e os
   manuais em `docs/motores/`. A pasta da aula tem o id exato da fase.
4. Auditoria independente e correções.
5. Documentação: README, CHANGELOG e RUNBOOK ainda falam em cinco roadmaps e no painel lateral;
   ADR 0006 e 0010 precisam da nota de substituição; ADR 0011, do formato do estado; `DataPanel` não
   cita os exercícios no texto de exportação.
6. Avaliar dividir o conteúdo base por área: a página inicial passa de 1,5 MB comprimidos.

## A conferir

- **Linux, família Red Hat:** o site oficial recusa leitura automática. Confirmar em outra fonte
  `rd.break`, `grubby`, reinstalação do GRUB, `authselect` com faillock e `postgresql-setup`.
- **7 links de `docs.redhat.com`** respondem, mas caem na capa; 2 de `brendangregg.com` oscilam.
  Abrir num navegador.
- **Ordem dos tópicos de Linux:** permissões usa `sudo -u` antes do tópico de sudo; serviços, backup e
  firewall usam servidor web ou PostgreSQL antes da fase deles. A aula precisa de uma frase explicando.
- Firefox, Safari, celular de verdade e leitor de tela ainda não foram testados.

## Depende de decisão

Abrir PR para `develop` e `main`, e fechar a versão 2.1.0.
