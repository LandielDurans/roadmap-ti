# ADR 0010 — Múltiplos roadmaps (áreas) no mesmo site

- Status: aceito (rascunho até a validação humana) · Data: 2026-12-25 · Substituído em parte pelo [ADR 0011](0011-aulas-sob-demanda-e-pratica.md): aulas e motores saem do pacote único

## Contexto
O site nasceu com um roadmap só (Hardware, Embarcados & Edge AI). Entram mais quatro, completos: Back-end Java & IA, Front-end com IA, IA na prática (Claude, RAG, GraphRAG, agentes e modelos do zero) e Cibersegurança. Quem já estuda não pode perder progresso, e cada roadmap precisa ter identidade própria.

## Decisão
- **Área** é a unidade: `hardware`, `backend`, `frontend`, `ia`, `ciber` e, desde 2026-12-25, `linux` (`src/domain/ids.ts`). Cada uma tem fases, trilhas, tópicos, projetos, perguntas, glossário, cargos e checklist próprios em `src/content/areas/<área>/`. Hardware só tem ali a identidade; o conteúdo dele continua direto em `src/content/`.
- **`CONTENT.areas`** alimenta as telas (uma área por vez, no mesmo formato de antes). Os campos somados de `CONTENT` servem a busca, a validação e a importação.
- **Ids novos têm prefixo da área** (`be-`, `fe-`, `ia-`, `cs-`, `lx-`). Hardware continua sem prefixo: id salvo nunca muda (ADR 0004). O prefixo evita colisão, mas não identifica a área: Hardware tem um tópico antigo que começa com `ia-`. O dono de um id se descobre em `CONTENT.areas`.
- **Estado continua `version: 2`, com um campo opcional novo** (`areaPlans`): o plano de Hardware fica em `plan`, os outros em `areaPlans[área]`. Só existe quando a pessoa mexe no plano. É *expand-and-contract*: arquivo antigo abre no site novo sem conversão.
- **O que é guardado à parte volta sozinho.** Um id desconhecido vai para `orphaned`, como antes. Agora a validação devolve ao lugar o que está em `orphaned` quando o id passa a existir (tópicos, subtópicos, projetos, entregáveis, perguntas, checklist e planos), sem passar por cima de valor atual.
- **Importar mostra a perda por roadmap.** Importar substitui tudo (ADR 0008); a prévia lista o que sai de cada área quando o arquivo tem menos progresso que o atual.
- **Cursos** (`courses`) são recomendação, não progresso: nada é salvo. O site de quem oferece entra em `COURSE_DOMAINS`, que vale só para cursos; a política de links dos tópicos (ADR 0007) não afrouxa.
- **Rotas:** `#inicio` é a escolha de roadmap, `#<área>` a página inicial da área e `#<área>-<tela>` as demais. Os links antigos (`#roadmap`, `#plano` etc.) continuam valendo e abrem a área Hardware. `#topico-<id>`, `#projeto-<id>`, `#termo-<id>` e `#pergunta-<id>` não mudam: a área sai do id.
- **Identidade:** textos e abas em `areas/<área>/area.ts`; cores por variáveis CSS em `[data-area="<área>"]`, com contraste testado por área.
- **IA em três camadas:** Usar (fases 0 a 3), Construir (4 a 10) e Modelos por dentro (11 a 13). É só agrupamento visual (`PHASE_LAYERS` em `src/components/area/identity.ts`), sem campo novo no conteúdo. As fases 11 a 13 são todas `avancado` e ficam fora do escopo essencial do plano.
- **Pacote único:** o conteúdo continua num só bundle, sem carregamento sob demanda, porque chunks dinâmicos quebram no subcaminho e no iframe (ADR 0001 e 0006).

## Consequências
- Para acrescentar uma área:
  1. `src/domain/ids.ts`: `AreaId`, `AREA_IDS`, `AREA_PREFIX`, `NewAreaPrefix`; e `QuestionCategory` em `src/domain/content.ts`.
  2. `src/content/areas/<área>/` completa, registrada em `src/content/index.ts` e `src/content/linkPolicy.ts`.
  3. `SPECS` e `TOTALS` em `src/content/areas/areas.test.ts`.
  4. `src/components/area/identity.ts`, `src/components/area/AreaArt.tsx`, a ilustração e os ícones em `src/components/ui/icons.tsx`.
  5. Tema `[data-area="<área>"]` em `src/app/globals.css`, com contraste conferido por `a11y-tokens.test.ts`.
  6. Textos que citam os roadmaps pelo nome: `APP_SUBTITLE` em `src/content/meta.ts` e as descrições em `src/app/layout.tsx`.

  O TypeScript acusa o que faltar no item 3 e nos mapas do item 4. O item 6 nenhum teste confere.
- **Primeira carga lenta em rede ruim: custo conhecido do pacote único.** O conteúdo dos cinco roadmaps vai num só arquivo JavaScript, de 1,27 MB comprimido. Medição de 2026-12-25, em simulação no Chromium (exportação comprimida, mediana de 3 rodadas, CPU 4 vezes mais lenta nos perfis de celular):

  | Perfil | Texto na tela | Pronto |
  |---|---|---|
  | Computador, sem limite | 0,3 s | 0,7 s |
  | Celular, 4G bom | 0,7 s | 3,6 s |
  | Celular, 4G lento | 1,9 s | 10,2 s |

  Melhoria sugerida, ainda não decidida: dividir o conteúdo por roadmap e baixar só o que a pessoa abrir, de um jeito que continue funcionando em subcaminho, em iframe e na página única do Claude (`dist-claude/`). Um arquivo JSON por área é um caminho. Exige rever os ADRs 0001 e 0006 e o que hoje lê o `CONTENT` inteiro: busca, validação e importação.
- Voltar para a versão 2.0.0 preserva o progresso de Hardware. O progresso das áreas novas vai para `orphaned` naquela versão e volta sozinho quando a versão nova abrir de novo. Duas perdas ficam: `areaPlans` (ritmo e opções do plano) é descartado no primeiro salvamento da 2.0.0, e a 2.0.0 não abre um estado acima de 1 MB.
