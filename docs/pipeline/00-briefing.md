# Briefing do Pipeline — Roadmap TI 2026 (Next.js)

Criado: 2026-12-18 · Orquestração: Pipeline Completo da biblioteca `modos-dev` (8 agentes, 1 modo cada).

## Pedido do humano
"Quero criar um roadmap **absurdamente completo** para que meus amigos consigam usar e aprender com ele."
Mensagem posterior: **"Faça em Next.js."**

Ponto de partida: `referencias/roadmap-v1-legado.html` (HTML único colado pelo humano: "Roadmap TI 2026:
Hardware, Sistemas Embarcados & IA" — 6 fases, 23 tópicos, 5 projetos, cargos, checklist ATS, 14 perguntas
de entrevista, progresso em `localStorage` na chave `roadmap_ti_2026_state_v1`).
Inspiração visual: `referencias/inspiracao-1-landing-roadmap.png` e `referencias/inspiracao-2-dashboard.png`
(UI escura, roxo/azul/magenta, vidro fosco, cantos generosos, brilho difuso, tipografia geométrica, dashboard
com timeline, anéis de progresso e tabela de tarefas). É **inspiração de estilo**: não copiar marca ("Brainwave"),
ilustração nem layout literal.

## Biblioteca de modos (ler o seu modo + o contrato antes de agir)
Pasta: `<vault>/03 - Recursos/Modos-Dev/`
- `00 - Orquestrador - Modos de Engenharia e Aplicacoes.md`
- `Contrato Operacional - Agentes de Desenvolvimento.md` (obrigatório para todos)
- `Modo - Dev <Nome>.md` (o seu modo)

## Ordem do pipeline e artefatos
| # | Agente (modo) | Saída obrigatória |
|---|---|---|
| 1 | dev-consultar | `docs/pipeline/01-consultar.md` |
| 2 | dev-arquiteto | `docs/pipeline/02-arquitetura.md` (+ `docs/adr/`) |
| 3 | dev-mudanca | `docs/pipeline/03-mudanca-migracao.md` |
| 4 | dev-executor | código em `<raiz do repositório>` + `docs/pipeline/04-execucao.md` |
| 5 | dev-auditor | `docs/pipeline/05-auditoria.md` (somente leitura) |
| 6 | dev-runbook | `docs/RUNBOOK.md` |
| 7 | dev-colheita | Livro de Ocorrências (vault) + `docs/pipeline/07-colheita.md` |
| 8 | dev-concluido | README/ADRs + nota do projeto no vault (`situacao: rascunho`) + `docs/pipeline/08-fechamento.md` |

Cada agente lê os artefatos anteriores antes de agir. Não pergunte nada ao humano: decisões técnicas são suas
(registre-as). Só pare em ação destrutiva/externa ou bloqueio externo real — e aí registre no seu artefato e
encerre devolvendo o bloqueio ao orquestrador.

## Restrições fixas (valem para todos)
- **Stack:** Next.js (App Router) + TypeScript estrito. App 100% estático (`output: 'export'`), sem backend.
- **Dois destinos de hospedagem:** (a) Vercel (o deploy é decisão do humano: **nenhum agente faz deploy**);
  (b) a pasta `out/` publicada como página estática hospedada pelo Claude, que:
  - é servida num subcaminho desconhecido → assets precisam funcionar com **caminhos relativos**;
  - roda sob CSP: scripts inline e arquivos próprios OK; fontes só como arquivos próprios (ex.: `next/font`
    self-hosted) ou Google Fonts; **fetch para outros hosts bloqueado**; imagens remotas não carregam;
  - roda em iframe sandbox: `window.print`, `alert/confirm/prompt`, downloads por `<a download>` são
    bloqueados → toda exportação precisa também de botão **Copiar** (clipboard só em handler de clique, com
    `try/catch`); importação por `<input type="file">` funciona;
  - rotas só por `#hash` simples (ex.: `#roadmap`, `#projetos`, `#topico-c-embarcado`), nunca `#/path` nem query;
  - `localStorage` pode faltar ou lançar erro → `try/catch` e render normal sem ele;
  - largura mínima 360–400px sem rolagem horizontal; também a ~700px (painel ao lado do chat).
- **Progresso existente dos amigos:** quem já usa o HTML v1 tem dados em `roadmap_ti_2026_state_v1`. Esses dados
  **não podem se perder** → migração v1→v2 (responsabilidade do dev-mudanca planejar e do executor aplicar).
- **Porta de dev:** a 3000 local está ocupada por outro serviço → usar outra (ex.: 3210). A 5432 também.
- **Git:** gitflow. Repo já iniciado: `main` (commit de referências) → `develop` → `feature/roadmap-nextjs`
  (branch atual). Commits convencionais em pt-BR **só quando o humano pedir**; nenhum agente faz commit,
  push, merge ou deploy. **Nunca** criar pastas `.claude/` ou `.agents/` no projeto. Sem trailer de coautoria.
- **Conteúdo para aprender de verdade:** português do Brasil, preciso, sem inventar. Links externos apenas para
  fontes canônicas e estáveis (documentação oficial, sites dos fabricantes/projetos). Nada de preços inventados,
  estatísticas sem fonte, depoimentos ou credenciais falsas.
- **Zero segredos e zero dados pessoais** em código, logs, docs ou notas.
- **Design:** seguir a inspiração (escuro, roxo/azul/magenta, vidro). Fonte do Google via `next/font` com
  fallback. Corpo 16–17px, nada abaixo de 13px. Alvos de toque de 44px, foco visível, `prefers-reduced-motion`.
  Sem emojis como ícones (usar SVG). A primeira tela precisa de uma imagem forte, feita do próprio tema
  (ilustração SVG original: placa/MCU/chip/osciloscópio etc.).
