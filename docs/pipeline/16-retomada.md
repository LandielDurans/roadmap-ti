---
situacao: rascunho
---

# Retomada: aulas interativas e Linux

Retomado em 2026-12-26. O GitHub tem `feature/aulas-interativas` até `70bbc26`; o que veio depois está
só nesta máquina, sem PR.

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
| Motor Java, conferido em 301 programas contra o JDK 21 | `feature/motor-java` |
| Lote piloto: 31 aulas de Hardware, Front-end e IA | `feature/aulas-*` |

Aulas integradas: 38 de 410 tópicos. As 31 do lote piloto passam por auditoria independente antes de
o resto ser escrito; as regras que saem dela vão para `15-guia-aulas.md`.

Última verificação (`f180818`): lint e tipos sem problemas, 1.931 testes, 101 de 101 exercícios de
código resolvidos no navegador por `npm run verify:lessons`. `verify:export`, `verify:claude` e os
testes em navegador não foram repetidos depois da retomada.

## Em andamento

- **`feature/motor-terminal`**: tela, manual e aula-piloto de Linux.
- **`feature/aulas-ia-fase-1`** e **`feature/aulas-ia-fase-5`**: correções da primeira auditoria.
- Auditoria das 9 aulas de Front-end e das 12 de Hardware.

## Ordem para continuar

1. Fechar o terminal e as correções do lote piloto. Depois de cada merge: `npm run lessons:index` e
   `npm run ids:freeze` (`loaders.ts` e `saved-ids.json` são gerados e conflitam).
2. Rodar `npm run check` inteiro, passar tempo e uso das outras aulas ao dono do projeto e só então
   escalar.
3. Escrever as outras 372 aulas em lotes por fase, seguindo `15-guia-aulas.md` e `17-aulas-lotes.md`.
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
