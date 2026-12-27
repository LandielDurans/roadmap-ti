---
situacao: rascunho
---

# 18 — Plano: base para passar de 6 para 20 roadmaps

Escrito em 2026-12-26 sobre a 2.1.0.

## 0. Resumo

1. **A primeira carga leva só um índice leve** (ids, títulos, horas, identidade), montado pela página de servidor. O texto da área vem por `import()`.
2. **As 14 vagas são criadas de uma vez na base.** Cada área tem duas pastas próprias, e a branch de área não edita registro compartilhado.
3. **A escolha de roadmap vira cinco famílias com cartões compactos.** O seletor vira um botão que abre um painel.
4. **O formato salvo não muda.** A saída de hoje já está gravada para comparação.

| Primeira carga, gzip | Hoje | Protótipo |
|---|---|---|
| 6 áreas | 1.873.587 B | 489.496 B (na execução: **463.957 B**) |
| 20 áreas (simuladas por cópia) | cerca de 5 MB (projeção) | 658.268 B |

**Custos:**
- Abrir uma área fica mais lento (seção 1.4).
- Link direto para tópico, em 4G bom, saiu mais lento no protótipo. Na versão final não: medidas no [ADR 0013](../adr/0013-conteudo-por-area-sob-demanda.md).

**Pontos que mudam o trabalho em andamento:**
- `feature/trilha-interativa` já usa o ADR 0012. Os nossos são **0013** e **0014**.
- `scripts/integrar-aulas.sh` (branch `feature/aulas-rodada-1`) lê e regrava `src/content/saved-ids.json`. Ele quebra na fatia 1 se não for adaptado junto.

## 1. Conteúdo por área sob demanda (ADR 0013)

### 1.1 Decisão
`src/app/page.tsx` importa o conteúdo inteiro no build e passa `packSiteIndex(CONTENT, …)` para `<App index={…}>`, em listas compactas. Não há gerador nem arquivo commitado, então o índice nunca fica desatualizado.

O cliente nunca usa `fetch`: ele falhou em `file://` e em iframe sem CORS. `import()` e `<script>` funcionaram nos dois.

### 1.2 Contratos
Os tipos valem no código; aqui fica só onde cada um mora.

- `src/domain/site-index.ts`: `AreaIndex`, `SiteIndex` (áreas, somas planas, `allowedDomains`, `searchFiles`), `PackedSiteIndex`, `packSiteIndex`, `unpackSiteIndex`.
- `ProgressCatalog`, no mesmo arquivo: o que validação, migração e perda usam. `SiteContent` e `SiteIndex` são atribuíveis a ele.
- `src/application/content/loadArea.ts`: conteúdo de uma área, com cache que se apaga na falha.
- `src/components/area/openArea.ts`: abrir uma área é baixar o conteúdo dela e, uma vez só, as telas (`screens.ts`).
- `src/components/area/AreaGate.tsx`: o portão. Abaixo dele `useContent()` sempre tem conteúdo.
- `src/application/search/searchPack.ts`: formato, leitura e download do texto da busca.
- `useSite()` devolve o índice. `useContent()` só vale dentro do portão da área.
- `validateState`, `migrateV1`, `importLoss`, `loadState`, `restoreBackup` e os seletores mudam só a assinatura, não a lógica.

### 1.3 Como fica cada caso
- **Links antigos:** o dono do id sai do índice, de forma síncrona, como hoje. `ViewId` e hashes não mudam.
- **Progresso e importação:** usam só o índice e não baixam nada. Por isso os ids de subtópico ficam na primeira carga (cerca de 25 KB com 6 áreas). Sem eles a validação muda, conforme um teste de controle que rodei.
- **Cartões de escolha e painel de dados:** contagens, horas e progresso saem do índice.
- **Busca em três camadas:**
  1. Títulos de tudo, imediatos.
  2. Texto inteiro das áreas já abertas.
  3. Texto das demais, `busca/<área>.<hash>.js`, por `<script>`, pedido quando a pessoa começa a digitar.

  Só títulos não basta: mantém 59% dos resultados de hoje, e "transação" cai de 20 para 0. O arquivo leva o texto normalizado inteiro, não uma lista de palavras (ver "O que mudou na execução"). São 551 KB gzip nas 6 áreas, só para quem usa a busca.
- **Carregando:** cabeçalho, abas e título da área aparecem já; o corpo mostra esqueleto com `aria-busy`.
- **Falha de rede:** "Tentar de novo" e "Recarregar a página". O segundo cobre aba antiga depois de um deploy. Em modo memória, avisar para exportar antes. No export atual, repetir um `import()` que falhou funcionou.
- **Link direto:** área e aula são pedidas em paralelo, na primeira renderização do cliente. Pré-carregar no foco ou ponteiro do cartão, e a última área ativa em ociosidade.
- **Vazamentos a fechar:** `src/components/views/AboutView.tsx` importa `linkPolicy` (cursos e domínios de todas as áreas) e `CareerView.tsx` importa o checklist de Hardware. O lint `noRestrictedImports` passa a barrar `@/content` no cliente.

### 1.4 Meta e tempos
**`npm run verify:size`, novo, dentro do `check`. Reprova se:**
- a primeira carga (index.html mais tudo que ele referencia por tag, gzip 9) passar de **430.000 + 13.500 × áreas publicadas**: 511.000 com 6, 700.000 com 20;
- houver texto longo de área nos arquivos iniciais;
- o chunk de uma área passar de 340 KB. O maior hoje é IA, com 317.335 B.

**Conteúdo por área, gzip:** hardware 279.552; backend 188.262; frontend 207.986; ia 316.648; ciber 218.098; linux 215.307.

**Tempos** (ms, mediana de 3, 390×844, CPU 4x, máquina compartilhada):

| Rede | Versão | Pronto | Link de tópico | Abrir área |
|---|---|---|---|---|
| 4G bom | hoje, 6 | 3976 | 3861 | 895 |
| 4G bom | protótipo, 6 | 3684 | 5310 | 1387 |
| 4G bom | protótipo, 20 | 3160 | 4331 | 1187 |
| 4G lento | hoje, 6 | 11725 | 11395 | 897 |
| 4G lento | protótipo, 6 | 3555 | 4696 | 2230 |
| 4G lento | protótipo, 20 | 5121 | 5406 | 2336 |

Há ruído: 20 áreas saíram mais rápidas que 6 em 4G bom. O protótipo já antecipa o download da área, mas não o da aula.

## 2. Área nova sem conflito entre branches (ADR 0014)

### 2.1 Decisão: vaga reservada, não gerador commitado
Um índice gerado e commitado conflitaria em cada um dos 14 merges, porque as linhas são vizinhas. Com a vaga criada na base, a branch só escreve nas próprias pastas. Para comparar: a integração do Linux mexeu em pelo menos 16 arquivos compartilhados.

```ts
// src/domain/areas.ts: escrito uma vez, com as 20 áreas; AreaId, prefixos, PhaseId e QuestionCategory derivam dele
AREA_CATALOG = [{ id: "linux", prefix: "lx-", family: "maquinas", accent: "#facc15" }, …]  // a ordem é a posição
```

| Dono: a branch da área | Conteúdo |
|---|---|
| `src/content/areas/<id>/` | Os arquivos que Linux já tem, mais `spec.ts` (totais, `DOMAINS`, `COURSE_DOMAINS`), `bridges.ts` (fatia 6) e `saved-ids.json` (criado por `ids:freeze`). `index.ts` exporta `AREA_CONTENT: AreaContent \| null` |
| `src/components/areas/<id>/` | `index.tsx` com `AREA_VISUAL: AreaVisual \| null` (ilustração, cena, desenho da aula, trilho, ícones, vocabulário); `Companion.tsx`; `theme.css` |
| `src/content/lessons/<id>/` e `<id>.test.ts` | Aulas; `loaders.ts` gerado **por área** |

- **Fixos, que nenhuma branch de área edita:** registros de conteúdo, visual, aulas e `src/app/styles/areas.css` (20 `@import`). Só o integrador edita README, CHANGELOG e versão.
- **`null` significa reservada:** não aparece no site. Um teste compara catálogo, pastas e registros.
- **Migram para a pasta da área:** `identity.ts`, `AreaArt`, cenas, personagens, `LessonArt`, `trailPath`, blocos de tema em `globals.css`, `aula.css` e `mapa.css`, e `SPECS`/`TOTALS` de `areas.test.ts`.
- **Testes e e2e** derivam a lista do catálogo. "Seis roadmaps" vira texto sem número em `layout.tsx`, `package.json`, `Dockerfile` e `README.md`.

### 2.2 Ids, prefixos e cor de partida
Conferi 6.646 ids existentes: nenhuma colisão com os 14 prefixos. Descartei `do-`, `da-` e `de-`, que batiam com slugs atuais.

| Área | id | Prefixo | Cor |
|---|---|---|---|
| Engenharia de IA | `engia` | `ae-` | `#e30df2` |
| Full Stack | `fullstack` | `fs-` | `#6ef7dc` |
| DevOps | `devops` | `dv-` | `#0d87f2` |
| Análise de dados | `analise` | `an-` | `#87f53d` |
| Engenharia de dados | `engdados` | `ed-` | `#35b37e` |
| IA e ciência de dados | `ciencia` | `dt-` | `#9eb7fa` |
| Engenharia de redes | `redes` | `rd-` | `#468c91` |
| Infraestrutura | `infra` | `nf-` | `#8a94a8` |
| Design de produto | `design` | `dp-` | `#ce85e0` |
| Banco de dados | `banco` | `bd-` | `#7f9a3c` |
| UX design | `ux` | `ux-` | `#f8c5fc` |
| Product Manager | `pm` | `pm-` | `#c97f95` |
| FDE | `fde` | `fd-` | `#f22b0d` |
| Prompts e eng. de contexto | `prompts` | `pc-` | `#dbe7f5` |

Todas têm contraste de pelo menos 4,7 sobre `#0b0b10`. Evitei bege e amarelo. Vinte cores não se distinguem sozinhas (a distância mínima cai de 14,7 para 9,3), então nome e ícone acompanham sempre. A área pode ajustar o tom no tema.

## 3. Navegação com 20 áreas

**Cinco famílias:**
- **Software:** Back-end, Front-end, Full Stack, FDE.
- **Inteligência artificial:** IA, Engenharia de IA, Prompts.
- **Dados:** Banco, Análise, Engenharia de dados, IA e ciência de dados.
- **Máquinas, redes e segurança:** Hardware, Linux, Infraestrutura, Redes, DevOps, Cibersegurança.
- **Produto e design:** UX, Design de produto, Product Manager.

**Telas:**
- **Escolha:** "Continuar de onde parei", índice das famílias e seções com cartões compactos (personagem de 56 px, nome, destino, contagens, progresso). No celular, uma linha por área. A ilustração grande fica só na página da área: com ela em 20 cartões, "pronto" levou 8.131 ms contra 3.914 ms com os compactos (CPU 4x).
- **Celular:** a simulação com 20 áreas quebra a barra inferior (rótulos sobrepostos) e leva a página a 7.114 px, contra 4.291 hoje. Fora de uma área, a barra passa a 4 itens fixos: Roadmaps, Buscar, Dados, Sobre. Dentro da área, fica igual.
- **Seletor:** as 6 pílulas viram um botão com a área atual, que abre o `Dialog` variante `sheet` do ADR 0012 com filtro, recentes e famílias. Mantém a mesma tela ao trocar.
- **Barra lateral fora de área:** famílias.
- **Busca:** resultados da área ativa primeiro; cada um com área e família no rótulo.

**Distância do roadmap.sh:** cartões por família em grade, sem coluna central, setas, caixas bege/amarelas de borda preta ou traço à mão.

## 4. Sobreposição

`prerequisites` continua só dentro da área, porque o plano semanal depende disso. A ligação entre áreas é uma **ponte**:
```ts
interface AreaBridge { from: TopicId; to: TopicId; kind: "prepara" | "aprofunda"; why: string }  // bridges.ts da área de origem
```
A tela mostra título e estado do destino e leva a `#topico-<id>`. Nunca copia texto nem conclui sozinha. Destino em área reservada é aceito e fica oculto.

**Testes novos:**
- textos de subtópico, resumo, resposta e definição únicos no **site inteiro**. Hoje já passam: 0 repetidos;
- pares de tópicos de áreas diferentes com no máximo **5%** de trechos de 5 palavras em comum. O maior hoje é 1,9%.

**Fronteiras:**
- **Full Stack × Front/Back:** entrega uma fatia vertical (contrato, integração, deploy); Front e Back aprofundam cada lado.
- **Engenharia de IA × IA:** põe e mantém em produção (serviço, avaliação contínua, custo); IA ensina a entender e aplicar.
- **Prompts × Engenharia de IA:** o que entra no modelo e como testar; a outra constrói o sistema em volta.
- **Prompts × IA (fase 1):** vai de prompt versionado a contexto, ferramentas e memória; IA dá a base.
- **Ciência × Análise:** modela e prevê com experimento; Análise explica o que houve e apoia a decisão.
- **Engenharia de dados × Análise e Ciência:** entrega dado confiável e no prazo; as outras o consomem.
- **Ciência × IA:** estatística e modelos sobre dados próprios; IA foca modelos prontos e generativos.
- **Banco × Back-end:** projeta, ajusta e recupera o banco; Back-end o usa pela aplicação (`be-sql-e-modelagem`, `be-postgresql-na-pratica`).
- **Banco × Engenharia de dados:** transação e consistência; a outra, movimentação e análise em volume.
- **Banco × Linux:** por dentro do motor; Linux só instala e mantém o serviço (`lx-banco-de-dados`).
- **Infraestrutura × Linux:** capacidade, virtualização, armazenamento e nuvem; Linux administra o sistema.
- **Infraestrutura × DevOps:** a plataforma; DevOps, o caminho do código até ela e a confiabilidade.
- **DevOps × Back-end:** pipeline e operação de vários serviços; Back-end publica o próprio (`be-ci-cd`, `be-kubernetes-essencial`).
- **Redes × Infraestrutura:** projeta e opera a rede; Infraestrutura a consome.
- **Redes × Linux, Ciber e Hardware:** roteamento, comutação e operação; os outros têm só o necessário para servidor, defesa e dispositivo (`lx-tcp-ip-para-administradores`, `cs-redes-tcp-ip`, `redes-de-computadores`).
- **UX × Design de produto:** pesquisa, fluxo e teste; Design de produto decide interface, sistema visual e entrega.
- **Design e UX × Front-end:** decidem e validam; Front-end constrói (`fe-tokens-e-sistema-de-design`, `fe-ux-e-fluxos`).
- **PM × UX e Design:** decide o que fazer, por quê e como medir.
- **FDE × Full Stack e Engenharia de IA:** resolve no cliente (descoberta, integração ao legado, implantação); as outras ensinam a técnica.

## 5. Prova de que nada se perde

**Saída de antes já gravada** (2,2 MB, idêntica em duas rodadas):
- rotas e busca (280 consultas);
- validação, exportação, importação (11 fixtures), perda, progresso e plano;
- hash de cada item de conteúdo e os ids salvos.

Vai para o repositório na fatia 0, com `golden.mjs` e `load.mjs`.

**Já provado com o índice leve:** validação de dois estados completos e de um com lixo, as 11 importações, ida e volta do export, perda e progresso por área saíram iguais ao conteúdo inteiro. Rotas e plano com o índice ainda não foram comparados.

| Prova na execução | Onde |
|---|---|
| Golden sobre `CONTENT` e sobre `unpack(pack(CONTENT))`, filtrado às 6 áreas originais | `src/test/golden/` |
| União dos `saved-ids` por área igual ao arquivo atual | `saved-ids.test.ts` |
| Busca igual em 280 de 280 com todos os pacotes | golden |
| Link antigo de cada tipo; rede cortada e "Tentar de novo"; progresso antigo no navegador; `file://` e pacote do Claude | `e2e/areas.spec.ts` |

**Portões existentes a manter:** `verify:export`, `verify:claude`, `verify:lessons`. `verify-export` e `collectRefs` (`scripts/claude-page-lib.mjs`) precisam aprender `busca/`.

## 6. Fatias

**Antes da fatia 1:** integrar `feature/trilha-interativa`, que mexe em `globals.css`, `mapa.css`, `Dialog.tsx`, `TracksView.tsx` e e2e. As branches `aulas-*` podem seguir, porque só criam arquivos de aula.

| # | Entrega e arquivos | Aceite | Comando |
|---|---|---|---|
| 0 | Golden e medidor: `src/test/golden/`, `scripts/verify-size.mjs` | Golden passa sem mudar produto; medidor reproduz cerca de 1,87 MB (ainda sem reprovar) | `npx vitest run src/test/golden` |
| 1 | Catálogo, 14 vagas, registros, mudança da identidade para as pastas; `saved-ids` e `loaders` por área; adaptar `lessons-index.mjs`, `ids:freeze` e `integrar-aulas.sh` | Golden igual; site sem mudança visual; área fictícia de teste entra só com as pastas dela | `npm run check` |
| 2 | `src/domain/site-index.ts`, `packSiteIndex`/`unpackSiteIndex`, `ProgressCatalog` nas assinaturas | Golden igual pelo índice, incluindo rotas e plano | `npx vitest run src/test/golden src/application src/infrastructure` |
| 3 | `page.tsx`, `App.tsx`, `ProgressProvider.tsx`, `loadArea`, portão, `AboutView`, `CareerView`, lint; adaptar `src/application/trail/` | `verify:size` reprovando acima da meta; e2e de links, falha e `file://` | `npm run check` |
| 4 | Busca: `src/app/busca/[arquivo]/route.ts` (`force-static`), `siteSearch.ts`, `GlobalSearch.tsx`, scripts de pacote | 280 de 280; falha avisa que a busca ficou limitada | golden e `npm run verify:claude` |
| 5 | Navegação: `ChoiceView`, `AreaSwitch`, `Navigation`, `nav.ts` | Sem rolagem lateral em 320 e 390 px com 20 áreas fictícias; teclado e axe limpos | `npm run test:e2e` |
| 6 | Pontes: `src/domain/bridge.ts`, `lesson/sections.tsx`, testes de unicidade | Destino inválido reprova; reservado fica oculto | `npx vitest run src/content` |
| 7 | ADRs 0013 e 0014, guia de área nova, RUNBOOK, versão | Outro agente cria uma área vazia só pelo guia | `npm run check` |

**Ordem:** 0, 1, 2 e 3 em sequência; 4, 5 e 6 em paralelo; 7 fecha. A fatia 3 liga a meta de tamanho, então o cartão compacto básico entra nela; a 5 faz as famílias. As áreas podem começar o **conteúdo** depois da 1, mas só integram depois da 7.

**Riscos:**
- **Ids de subtópico no HTML:** com 20 áreas o index.html chega a cerca de 255 KB gzip. O portão avisa cedo.
- **`LESSON_LOADERS`** cresce com as aulas e não foi medido com 20 áreas.
- **Tempo de `check`** com 20 áreas é desconhecido. Rodar por área nas branches e completo na integração.
- **Aba aberta durante deploy** recebe 404; coberto pelo botão de recarregar.

**Volta atrás:**
- Reverter o merge é seguro para o progresso, porque o formato salvo segue `version: 2`.
- Para despublicar uma área, reverta o merge dela: o progresso vai para `orphaned` e volta quando ela for republicada. Trocar só `AREA_CONTENT` por `null` reprova em `saved-ids.test.ts`, de propósito: seria apagar ids publicados sem querer.

## 7. Receita de área nova

1. Partir de `develop`, em `feature/area-<id>`. Editar só as duas pastas da área e `src/content/lessons/<id>/` com o teste.
2. Escrever nesta ordem: `spec.ts` e `area.ts`; fases e trilhas; tópicos; perguntas, termos, projetos, cargos, checklist, cursos; pontes; identidade; aulas.
3. Rodar `ids:freeze`, depois `AREA=<id> npx vitest run src/content`, depois `npm run check`.

| Item | Mínimo dos testes | Meta (faixa das 6 áreas) |
|---|---|---|
| Fases / trilhas | 3 a 5 resultados por fase / 8 | 10 a 14 / 8 a 12 |
| Tópicos | total declarado no `spec` | 54 a 87 |
| Subtópicos por tópico | 5 | 8 (490 ou mais no total) |
| Projetos | 3 componentes, 3 de arquitetura, 4 entregáveis, 2 extras em cada | 8 a 12 |
| Perguntas | 36, com 3 por categoria | 39 a 60 |
| Termos | 75 | 95 a 198 |
| Cargos / checklist / cursos | 6 / 16 / 8 | 7 a 8 / 19 a 21 / 14 a 35 |
| Fontes por tópico | 2 | 3 a 5, média acima de 4,3 |
| Aula (uma por tópico) | 3 capítulos, 900 palavras, 5 exercícios | 5 a 8, 1.400 a 1.800, 8 a 10, com `.proofs.ts` |

**Identidade própria:** fundo e cor principal, contraste de 4,5 em texto e 3 em foco, cena do mapa, personagem com comemoração, ilustração, desenho da aula, forma do trilho, nomes das abas e dos estados.

## Critério de aceite geral
- Golden idêntico nas 6 áreas originais, busca 280 de 280.
- `verify:size` dentro da meta e `npm run check` verde.
- Duas áreas fictícias em branches separadas, integradas uma após a outra, sem conflito.

## O que mudou na execução

Fatias 0 a 7 completas. Cada mudança abaixo veio de medição ou de teste que falhou.

- **Texto da busca inteiro, em vez de palavras soltas.** Em 2.366 buscas de várias palavras, a lista de palavras manteve só 7.539 dos 12.243 resultados de hoje, e 685 buscas perderam resultado. O texto inteiro devolve o mesmo por construção. Custa 551 KB gzip em vez de 379 KB, só para quem usa a busca.
- **As telas de área também descem sob demanda.** Só com o conteúdo fora, a primeira carga ficou em 524.749 B, acima da meta. `src/components/area/screens.ts` junta as telas num arquivo de 63 KB que vem com a primeira área aberta, e a carga caiu para 463.957 B. Tela nova de área entra ali.
- **`ids:freeze` só grava a lista que mudou.** Antes ele regravava todas, e a branch de uma área levava junto o arquivo de Hardware. O teste com duas áreas fictícias pegou.
- **Testes não fixam mais a quantidade de áreas.** Seis deles, em quatro arquivos, reprovariam na primeira área nova e obrigariam cada branch a editar o mesmo arquivo.
- **A ordem é a posição no catálogo**, sem campo `order` repetido.
- **Vaga reservada não tem `saved-ids.json`**, e despublicar é reverter o merge.
- **O plano semanal roda só com a área aberta.** Ele precisa de trilha, pré-requisito e ordem, que não estão no índice.
- **O golden ficou com 142 KB**, no lugar de 2,2 MB: guarda resumos, com equivalência conferida contra a saída completa.
- **O tema é TypeScript, não CSS.** `theme.ts` obriga cada cor pelo compilador e vira um `<style>` no HTML; `theme.css` guarda só o enfeite próprio.
- **A cara de cada área está na pasta dela**, com a trilha interativa já dentro. O teste de CSS aceita classe ou variável do site no `theme.css` só quando o seletor está preso à própria área.
- **O estado do HTML do build é guardado à parte** (`getInitialState`): a escolha de roadmap hidrata depois de o progresso ser lido, e sem isso o React refazia a tela.
- **O passo a passo saiu daqui** para o [20-guia-area-nova.md](20-guia-area-nova.md), que vale no lugar da seção 7. Daqui segue valendo a tabela de mínimos e metas.

## Não verificado na escrita do plano
- Não rodei testes, lint, tipos nem `npm run check`. O protótipo ignora erros de tipo.
- As 20 áreas são cópias das 6. A navegação por famílias não foi prototipada.
- O pacote de busca por `<script>` funcionou em subcaminho com CSP, iframe com e sem CORS e `file://`. Na execução, passou também no pacote do Claude servido localmente e com hash no nome. Falta a página publicada no Claude.
- Não testei o merge real no GitHub, a Vercel, celular físico, Safari, Firefox nem leitor de tela.
- O pacote do Claude do protótipo foi gerado sem `motores/`.
