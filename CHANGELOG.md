# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e versionamento
[SemVer](https://semver.org/lang/pt-BR/).

## [2.0.0] - 2026-12-18

Reescrita completa do roadmap em Next.js, substituindo o HTML único da v1.

### Adicionado

- Conteúdo: 11 fases, 77 tópicos, 699 subtópicos marcáveis (cerca de 1.484 h), 12 projetos de
  portfólio, 60 perguntas de entrevista, 198 termos de glossário, cargos, checklist e plano semanal.
- App de rota única com navegação por `#hash`, busca, filtros e drawer de tópico acessível.
- Progresso salvo no navegador, com importação validada, exportação com Copiar, backup e
  restauração.
- Migração automática do progresso da v1 (23 tópicos e 120 subtópicos mapeados por id estável).
- Export estático relativo, que funciona em qualquer subcaminho.
- Container Docker (nginx sem root) acessível por localhost e pela rede local.
- README, RUNBOOK e ADRs.

### Corrigido

- Importar um JSON inválido não quebra mais o app a cada recarga.
- Subtópicos guardados por id estável em vez da posição na lista.
- Cards de tópico acessíveis pelo teclado.
- Correções técnicas no conteúdo da v1 (por exemplo, `volatile` e taxa de amostragem de vibração).

[2.0.0]: https://github.com/LandielDurans/roadmap-ti/releases/tag/v2.0.0
