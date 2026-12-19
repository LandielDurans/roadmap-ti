# 03 — Mudança e migração v1 → v2 (dev-mudanca · Pipeline Completo)

Data: 2026-12-18 · Branch: `feature/roadmap-nextjs` · Agente 3/8 · modo autônomo (mudança local e reversível no navegador de cada usuário; nada toca servidor ou produção).
Base: `docs/pipeline/01-consultar.md` (**R01**), `docs/pipeline/02-arquitetura.md` (**R02**), `docs/adr/0004` e `0005`, `referencias/roadmap-v1-legado.html` (**legado:linha**).
Artefatos de dados (vinculantes): `docs/pipeline/migracao/legacy-map.json`, `docs/pipeline/migracao/fixtures/*`, `docs/pipeline/migracao/verify-legacy-map.mjs`.

## Resumo
🟢 **Contrato fechado:** 23/23 tópicos, **120/120 subtópicos** e 7/7 itens ATS da v1 têm destino com id estável na v2. Os ids foram conferidos contra o HTML real da v1 e contra os 77 tópicos de R02 §5.3 (`node docs/pipeline/migracao/verify-legacy-map.mjs` → OK).
🟢 **Sem ajuste no blueprint:** todo tópico sucessor comporta os subtópicos herdados, porque o alvo de subtópicos (§5.3) é sempre ≥ ao total da v1. A única realocação continua sendo a do `t17` (4 destinos).
🟢 **Regra-mãe:** a chave `roadmap_ti_2026_state_v1` nunca é escrita nem removida. Rollback para a v1 = abrir o HTML v1. A migração é a função pura `migrateV1(raw, content, now, opts?) → { state, report }`, determinística e idempotente, e serve também de **dry-run** (prévia sem gravar).
🟡 **Risco principal (fora do código):** `localStorage` é **por origem**. A migração automática só encontra os dados v1 se a v2 for servida na mesma origem em que o amigo usava a v1. Nos outros casos o caminho é exportar da v1 e importar na v2 (arquivo ou colar). Detalhes e tutorial na §3.9.
Contagens: **Total** 11 fixtures + 3 tabelas de casos (22 de ritmo, 16 de raiz, 15 cenários de storage) · **Feito** mapa + fixtures + verificador · **Falta** implementação (Agente 4, passo E5) · **Erros** 0.

---

## 1. Escopo e proteção
- **O que muda:** nasce a chave `roadmap_ti_2026_state_v2` (estado `AppStateV2`, progresso por **id** estável). Ela é preenchida a partir da v1 (storage ou arquivo exportado) por uma função pura com relatório.
- **Por quê:** a v1 guarda subtópicos **por posição** (`subtopics: boolean[]`, legado:2270-2276). Com o conteúdo novo (77 tópicos, ~500 subtópicos), índice deixa de significar a mesma coisa. Sem tabela índice→id, o progresso dos amigos se perde ou cai no item errado.
- **O que NÃO muda:** a chave v1 e o seu conteúdo (somente leitura, para sempre); o HTML v1, que continua funcionando com os próprios dados; o formato de exportação da v1. Nenhum servidor, nenhum dado fora do navegador do usuário.

Proteção conferida antes de planejar: `git status` → branch `feature/roadmap-nextjs`, árvore limpa exceto `docs/` (não rastreado, artefatos do pipeline). Nada foi commitado. Escrevi apenas `docs/pipeline/03-mudanca-migracao.md` e `docs/pipeline/migracao/**`.

---

## 2. Inventário de impacto (somente leitura)
| # | Item | Onde | Flags | Impacto / tratamento |
|---|---|---|---|---|
| I1 | Chave `roadmap_ti_2026_state_v1` | legado:2268; R02 §3.3 | `REFERENCIADO` `BREAKING` | Lida pela v1 e pela v2. **Nunca escrita** pela v2 (rollback). Única fonte da migração automática |
| I2 | Formato do estado v1 `{pace, topics{tN:{status,subtopics[],notes}}, ats{}}` | legado:2270-2276, R01 §A.3 | `BREAKING` `DUPLICADO` | O mesmo formato existe no storage (compacto, legado:2295) e no arquivo exportado (indentado, legado:2795). **Um único** parser/migrador para os dois |
| I3 | Arquivo exportado pela v1 (`roadmap-ti-2026-progresso.json`) | legado:2794-2805 | `REFERENCIADO` `BREAKING` | Backup que os amigos têm em disco. `importState` detecta v1 e delega a `migrateV1` |
| I4 | Ids `t1..t23` | legado:1678-2066 | `BREAKING` | Somem na v2 → tabela 1:1 (§4.1) e `legacyId` no conteúdo |
| I5 | Índices de subtópicos `tN#i` (120) | legado:1682-2077 | `BREAKING` `DUPLICADO` | Posição → id `<topicId>--<slug>` (§4.2). O conteúdo v2 replica o vínculo em `legacyRef`. Mapa e conteúdo precisam bater: o teste da §6 garante |
| I6 | Ids `ats1..ats7` | legado:2182-2190 | `REFERENCIADO` | Preservados literalmente (§4.3) |
| I7 | `pace` (20/10) | legado:1419-1420, 2728 | `BREAKING` | Vira `plan.hoursPerWeek` (§3.2 D9) |
| I8 | `notes` (texto livre) | legado:2774-2780 | `SENSIVEL` | Dado do usuário, pode conter dado pessoal. Migra **byte a byte** (salvo truncamento > 20.000). **Nunca** entra em log, relatório, mensagem de erro ou toast |
| I9 | Status `todo/doing/done` (manual e automático) | legado:2584-2591, 2760-2771 | `BREAKING` | A v1 permite `done` com subtópicos desmarcados e `todo` com marcados. Preservado como está (D2) |
| I10 | Criação preguiçosa (0 a 23 entradas, arrays curtos) | legado:2301-2314 | — | Entrada ausente = padrão. Array curto completa com `false`. Entrada igual ao padrão não gera registro v2 |
| I11 | Chaves extras e `__proto__` via import da v1 (`Object.assign` raso) | legado:2283, 2817-2821 | `SENSIVEL` (segurança) | Chaves proibidas são descartadas antes de qualquer uso; chaves desconhecidas são preservadas em `orphaned` ou reportadas |
| I12 | Reset da v1 grava `{pace:20,topics:{},ats:{}}` por cima (não remove) | legado:2835-2847 | — | V1 "resetada" existe e é migrável: resultado `vazio` com ritmo 20 |
| I13 | Pontos de integração v2 | R02 §3: `infrastructure/migration/{legacyMap,migrateV1}.ts`, `storage/persistence.ts`, `transfer/{importState,validateState}.ts`, `domain/state.ts` | `REFERENCIADO` `DUPLICADO` | `isV1State`, `sanitizeJson` e `createDefaultState` com **uma** implementação cada, importada pelos demais |
| I14 | Conteúdo v2 (`legacyId`, `legacyRef`) | R02 §4 e §5.4; `src/content/topics/fase-*.ts` | `REFERENCIADO` `DUPLICADO` | Os ids da §4.2 entram no conteúdo **exatamente** como aqui. O texto pode ser lapidado pelo executor sem mudar o sentido; o **id não** |
| I15 | Origem do navegador (`localStorage` por origem) | plataforma | `BREAKING` (operacional) | v2 noutra origem não enxerga a v1 → fluxo manual (§3.9) |

Não há banco, API, CI nem integração externa afetados. O impacto operacional é desprezível: o estado v1 tem no máximo 23 entradas (KB, salvo notas longas), e a migração é O(n) síncrona, bem abaixo de 1 ms em navegador comum. Sem locks; a única concorrência é entre abas (§3.6, S11).

---

## 3. Estratégia, dry-run e rollback

### 3.1 Regra-mãe (invariantes testadas)
1. **V1 é somente leitura.** Nenhum caminho de código chama `setItem`/`removeItem` com `STORAGE_KEY_V1`, nem `clear()`. A persistência só grava em `V2`, `V2_BACKUP` e `V2_CORRUPT`, por meio de um `writeKey(key)` com guarda (`if (key === STORAGE_KEY_V1) throw`, coberto por teste).
2. **Pura e determinística.** `migrateV1` não lê relógio, storage, DOM nem `Math.random`. Mesma entrada + mesmo `now` → mesma saída (deep-equal e `JSON.stringify` idêntico). Não muta a entrada (teste com entrada congelada em profundidade).
3. **Idempotente no sistema.** A migração automática só roda com V2 ausente. Depois de gravada, a V2 (com `migratedFrom`) vence nas cargas seguintes. Aplicar `migrateV1` à própria saída é rejeitado (`formato_desconhecido`), então não existe "migrar duas vezes".
4. **Nada é descartado em silêncio.** Todo valor que não vira progresso v2 vai para `orphaned` (prefixo `v1:`) **ou** gera um `ImportIssue` de severidade `aviso`. O dado original continua intacto na chave V1 ou no arquivo do usuário.
5. **Notas nunca saem do estado.** O relatório tem caminhos e códigos, nunca valores de `notes` nem de entradas órfãs.

### 3.2 Decisões (fecham os pontos abertos em R02 §9)
Princípio usado para desempatar: **F — o estado v2 reproduz o que a v1 mostrava ao usuário.** Ex.: a v1 renderiza subtópico/ATS como marcado por *truthiness* (`isChecked ? 'checked'`, legado:2569; `Boolean(state.ats[id])`, legado:2666) e conta status desconhecido como "a fazer" (`else todo++`, legado:2360-2368).

| # | Ponto | Decisão | Por quê |
|---|---|---|---|
| D1 | `t17` realocado | Status e notas do `t17` vão **só** para `debug-profissional`. Cada subtópico realocado leva **só o próprio booleano**. O tópico de destino (`testes-de-firmware`, `bootloaders-e-ota`, `seguranca-de-firmware`) ganha entrada **apenas se** tiver ≥ 1 subtópico marcado, com status `doing` e notas vazias. `done` no `t17` **não** marca subtópicos | Segue a recomendação do arquiteto. `doing` é exatamente o que o reducer v2 faria ao marcar um subtópico num tópico `todo` (R02 §3.2). `done` nos destinos seria inventar conclusão de conteúdo novo que o usuário nunca viu |
| D2 | `done` com subtópicos desmarcados (e `todo` com marcados) | **Mantém o status da v1 literalmente**, sem rebaixar nem promover | Fidelidade (F). A UI v2 já mostra "Concluído (3/7 subtópicos marcados)" (R02 §3.2) |
| D3 | `startedAt`/`completedAt` | **Ausentes.** `updatedAt = now` em cada `TopicProgress`; `createdAt = updatedAt = now` no estado; `migratedFrom.at = now` | A v1 não tem datas (R01 §A.3). `now` seria data falsa e enganaria a revisão espaçada do plano |
| D4 | Arrays maiores que o conteúdo v1 (`i ≥ legacySubtopicCount`) | Índices **marcados** vão para `orphaned.subtopics["v1:tN"]` como `"tN#i"` + aviso `id_desconhecido` em `topics.tN.subtopics[i]`. Índices desmarcados além do fim são ignorados sem aviso | `false` e ausente significam o mesmo na v1 (legado:2308-2310), então nada se perde. O marcado é preservado e rastreável |
| D5 | Arrays menores | Completa com "não marcado", sem aviso | É o próprio comportamento da v1 (legado:2308-2310) |
| D6 | Precedência v1 × v2 | **V2 válida vence sempre.** V2 ausente + V1 presente → migra e grava V2. V2 corrompida → bruto para `V2_CORRUPT` e então tenta V1 (R02 §3.3). Reimportar a v1 com V2 existente só por ação explícita em **Sobre → "Trazer progresso da versão anterior"**, com prévia, confirmação e backup | Evita que um HTML v1 ainda aberto noutra aba sobrescreva progresso novo. A ação manual cobre quem continuou usando a v1 depois de migrar |
| D7 | `orphaned` | Chaves com prefixo **`v1:`**. `orphaned.topics["v1:<chave>"]` guarda o valor bruto **sanitizado** de: tópico desconhecido (`t24`, `T1`, …); entrada `tN` que não é objeto; `subtopics` que não é array (`"v1:tN.subtopics"`); `notes` objeto/array (`"v1:tN.notes"`). `orphaned.subtopics["v1:tN"]` = `["tN#i", …]` (D4). `orphaned.checklist["v1:<chave>"] = Boolean(valor)` para chave de `ats` desconhecida. Se algum id de destino do mapa não existir no `content` (deriva de conteúdo), o id v2 vai para `orphaned.subtopics[<topicId>]` (sem prefixo) e a entrada de tópico vai para `orphaned.topics["v1:tN"]` | O prefixo evita colisão com órfãos nativos da v2 e mostra a procedência. Nada some |
| D8 | Importar JSON v1 × v2 | Detecção única (§3.5): envelope v2 → v2 bruto → v1 (`isV1State`) → senão erro. O v1 importado passa por `migrateV1(..., { sourceKey: "arquivo-v1" })`. Importação **substitui** (nunca mescla), sempre com prévia, confirmação e backup | Mesma regra da v1 (legado:2820) e de R02 §3.3. Mesclar exigiria resolver conflitos por item sem datas, um risco sem benefício claro |
| D9 | `pace` → `plan.hoursPerWeek` | Número finito → `Math.round`. Se ficar em [2, 60], é aceito (aviso `tipo_invalido` se houve arredondamento). String só com dígitos (com ou sem decimal, espaços nas pontas) → número + aviso `tipo_invalido`. Fora de [2, 60] → **20** + `fora_do_dominio`. Ausente → **20** sem aviso. Qualquer outro tipo → **20** + `tipo_invalido`. 20 e 10 passam intactos (presets v2 5/10/20). Demais campos de `plan` = `createDefaultState(now).plan` | 20 é o padrão efetivo da v1 (`pace: 20`, legado:2272, reaplicado por `Object.assign`, legado:2283). **Desvio consciente** de R02 §3.3 ("ritmo fora de 2–60 → 10"), que vale para estado **v2**: para origem v1, o padrão que o usuário via era 20 |
| D10 | Status inválido | Exatamente `"todo" \| "doing" \| "done"`. String fora do domínio → `todo` + `fora_do_dominio`. Ausente ou de outro tipo → `todo` + `tipo_invalido`. Sem normalizar maiúsculas | F: a v1 conta qualquer outro valor como "a fazer" (legado:2360-2368). Coincide com ADR 0005 |
| D11 | Subtópico/ATS com tipo errado | `Boolean(valor)` decide (F). Qualquer valor não booleano gera aviso `tipo_invalido` no índice/chave (inclusive `null`, `0`, `"false"`). Só `true` vira registro em `checklist` (falso = padrão) | A v1 mostrava `1`, `"true"` e até `"false"` como marcados. O aviso deixa a anomalia visível na prévia |
| D12 | `notes` | String → copiada exatamente (sem `trim`). Mais de 20.000 unidades UTF-16 → corta em 20.000, ou 19.999 se o corte partiria um par substituto, + `texto_longo_truncado` (o original segue na V1/arquivo). Ausente → `""` sem aviso. Número finito ≠ 0 ou `true` → `String(v)` + `tipo_invalido`. `null`/`false`/`0` → `""` + `tipo_invalido`. Objeto/array → `""` + bruto sanitizado em `orphaned.topics["v1:tN.notes"]` + `tipo_invalido` | ADR 0005 (limite 20.000) + F (`ts.notes \|\| ''`, legado:2540) |
| D13 | Entrada `tN` igual ao padrão | **Não** cria `TopicProgress` (status `todo`, nenhum marcado, notas vazias) e conta em `topicsSkippedDefault` | R02 §4: "só entradas tocadas". O export v1 sempre traz os 23 tópicos (legado:2358), na maioria padrão |
| D14 | Chaves extras | Na raiz, fora de `pace/topics/ats/version`: aviso `id_desconhecido` sem migrar (o dado segue na fonte). Dentro de `tN`, fora de `status/subtopics/notes`: idem em `topics.tN.<chave>`. Chaves `__proto__`, `constructor` e `prototype` em **qualquer nível** → descartadas + `chave_proibida` | Não há significado para migrar. O aviso torna a perda explícita e o original continua na fonte |
| D15 | V1 ilegível (JSON inválido) ou rejeitada | Hidrata `createDefaultState(now)` **sem gravar V2** na carga. Mostra o banner "Encontramos dados da versão anterior que não puderam ser lidos. Eles continuam intactos; veja Sobre". A V2 nasce na primeira ação do usuário | Não esconder o problema (corrige R01 §A.3) e não "consumir" a chance de recuperar |
| D16 | V1 vazia/resetada | Migra normalmente (`status: "vazio"`) e grava a V2 | Encerra a checagem nas cargas seguintes. Ritmo 20 preservado |
| D17 | Reset na v2 | Backup → grava `createDefaultState(now)` em V2 (**não remove** V2) | Se removesse, a próxima carga re-migraria a V1 e o progresso "voltaria", o que surpreenderia o usuário |
| D18 | Ordem e formato | `checked` = conjunto sem duplicatas, ordenado por `Array.prototype.sort()` (unidade de código; ids são ASCII). O reducer usa a mesma ordenação. Chaves de `topics` na ordem de inserção (t1..t23 e destinos do t17 na primeira ocorrência); os testes comparam com `toEqual` | Determinismo (§3.1.2) |
| D19 | Ids do blueprint | **Nenhum ajuste necessário**: cada sucessor comporta os subtópicos herdados (alvo §5.3 ≥ contagem v1; `t17` distribui 1+1+2+1). Ids novos são `<tópico de nascimento>--<slug>`; os realocados do `t17` nascem no tópico de destino | Regra do ADR 0004 (prefixo = convenção de nascimento) |
| D20 | Destino dos subtópicos fora do `t17` | Ficam no sucessor primário, mesmo quando existe tópico v2 especializado (ex.: `t13#4` RS-485/CAN fica em `protocolos-de-comunicacao-embarcada`, não em `barramentos-industriais-e-automotivos`; `t15#1` BLE fica em `conectividade-iot-e-telemetria`) | Mantém coerente o status herdado: um `t13` `done` continua com todos os seus subtópicos no mesmo tópico. Os tópicos especializados têm subtópicos próprios, mais profundos. O texto v2 marca "panorama" onde convém |

### 3.3 Contrato de `migrateV1` (`src/infrastructure/migration/migrateV1.ts`)
```ts
import type { AppStateV2 } from "@/domain/state";
import type { ContentBundle } from "@/domain/content";
import type { ImportIssue } from "@/infrastructure/transfer/importState"; // mesmo tipo (R02 §3.3)

export interface MigrationReport {
  status: "migrado" | "vazio" | "rejeitado";
  sourceKey: string;                       // "roadmap_ti_2026_state_v1" | "arquivo-v1"
  counts: {
    legacyTopicsFound: number;             // chaves t1..t23 presentes (qualquer tipo)
    topicsWritten: number;                 // entradas criadas em state.topics (inclui destinos do t17)
    topicsSkippedDefault: number;          // entradas tN válidas e iguais ao padrão (D13)
    status: { todo: number; doing: number; done: number }; // das entradas escritas
    checkedSubtopics: number;              // Σ checked.length
    notesCarried: number;                  // notas não vazias migradas (conteúdo NUNCA vai para o relatório)
    notesTruncated: number;
    checklistChecked: number;              // chaves true em state.checklist
    orphanedTopics: number; orphanedSubtopics: number; orphanedChecklist: number;
  };
  pace: { found: "ausente" | "valido" | "coagido" | "invalido"; hoursPerWeek: number };
  issues: ImportIssue[];                   // severidade "aviso" (migrado/vazio) ou um único "erro" (rejeitado)
}
export interface MigrationResult { state: AppStateV2 | null; report: MigrationReport } // state null ⇔ status "rejeitado"
export interface MigrateOptions { sourceKey?: string; priorIssues?: readonly ImportIssue[] }

export function isV1State(raw: unknown): boolean;  // usada também por importState (sem duplicar a detecção)
export function migrateV1(raw: unknown, content: ContentBundle, now: string, opts?: MigrateOptions): MigrationResult;
```
- `migrateV1toV2` (nome usado no briefing do orquestrador) **é** esta função. O dry-run é chamá-la e mostrar `report`, sem gravar nada.
- `priorIssues`: avisos da camada de parse (ex.: `chave_proibida` do `sanitizeJson`) entram primeiro em `report.issues`, para que `migratedFrom.report.warnings` conte o pipeline inteiro.
- `migratedFrom = { version: 1, at: now, sourceKey, report: { mapped: topicsWritten + checklistChecked, orphaned: orphanedTopics + orphanedSubtopics + orphanedChecklist, warnings: issues.length } }`.
- `status: "vazio"` ⇔ `topicsWritten === 0 && checklistChecked === 0 && orphaned* === 0` (o ritmo não conta).
- `legacyMap.ts` é gerado **à mão a partir de** `legacy-map.json` (ou importando o JSON com `resolveJsonModule`, à escolha do executor) e expõe:
  `LEGACY_TOPICS: ReadonlyMap<string, { topicId: TopicId; count: number }>`, `LEGACY_SUBTOPICS: ReadonlyMap<string, readonly { topicId: TopicId; subtopicId: SubtopicId }[]>` (índice = posição v1), `LEGACY_CHECKLIST: readonly ["ats1", …, "ats7"]`, `V1_PACE_DEFAULT = 20`, `ORPHAN_PREFIX = "v1:"`. O teste da §6 garante que o `.ts` e o `.json` não divergem.

**Algoritmo (normativo; a ordem define a ordem dos avisos):**
1. `raw` não é objeto simples (`null`, array, primitivo) → `rejeitado`, `{path:"$", code:"nao_objeto"}`.
2. Tem `app` → `rejeitado` (`app`, `formato_desconhecido`). Tem `version` ≠ `1` → `rejeitado` (`version`, `formato_desconhecido`). `topics` ausente ou não é objeto simples → `rejeitado` (`topics`, `formato_desconhecido`).
3. `state = createDefaultState(now)` (de `domain/state.ts`, **a mesma** usada pelo reset).
4. Chaves da raiz em ordem `sort()`: proibida → `chave_proibida`; fora de `pace/topics/ats/version` → `id_desconhecido` (D14).
5. `pace` → D9.
6. `topics`: primeiro `t1..t23` em ordem numérica, depois as demais em `sort()`. Para cada chave:
   - proibida → `chave_proibida`, pula;
   - não é `t1..t23` → `orphaned.topics["v1:"+k] = sanitize(v)` + `id_desconhecido`;
   - não é objeto simples → `orphaned.topics["v1:"+k] = sanitize(v)` + `tipo_invalido`;
   - chaves internas (D14) → `status` (D10) → `subtopics` (D4, D5, D11; ausente ou não array → `tipo_invalido`, e o não array não nulo vai para `orphaned.topics["v1:tN.subtopics"]`) → `notes` (D12);
   - cada índice marcado `i < count` → `LEGACY_SUBTOPICS[k][i]` → `checked` do **tópico de destino** (se o id existir em `content`, senão D7);
   - entrada do sucessor primário: criada se `status ≠ todo` **ou** há marcado no primário **ou** `notes ≠ ""`; senão `topicsSkippedDefault++` (D13);
   - destinos secundários (só `t17`): criados com `status: "doing"` se tiverem marcado (D1).
7. Grava cada `TopicProgress = { status, checked: sort(unique), notes, updatedAt: now }`.
8. `ats` (se presente): não é objeto simples → `tipo_invalido`. Senão: `ats1..ats7` em ordem numérica e depois as demais em `sort()`. Proibida → `chave_proibida`. Conhecida → D11 (destino ausente no `content` → `orphaned.checklist["v1:"+k] = true` + `id_desconhecido`). Desconhecida → `orphaned.checklist["v1:"+k] = Boolean(v)` + `id_desconhecido`.
9. No máximo **1 issue por caminho**. Contagens, `status` e `migratedFrom`. A ordem dos avisos é informativa: os testes comparam ordenando por `(path, code)` em unidade de código.

### 3.4 Parse seguro (compartilhado; `src/infrastructure/transfer/safeJson.ts`)
- `parseJsonSafe(text, maxBytes = 1_048_576): { ok: true; value: unknown; issues: ImportIssue[] } | { ok: false; issue: ImportIssue }`. Excede o limite → `muito_grande`; erro do `JSON.parse` → `json_invalido` (path `$`).
- Depois do `JSON.parse` **sem** reviver, `sanitizeJson(value, path, issues)` reconstrói tudo, descarta `__proto__`/`constructor`/`prototype` em qualquer nível (aviso `chave_proibida` com caminho `a.b[2].c`) e limita a profundidade a 32 (além disso: descarta + `tipo_invalido`). `JSON.parse` cria `__proto__` como **propriedade própria** (não troca protótipo), por isso é seguro parsear primeiro e limpar depois. Este é o mecanismo recomendado para cumprir o ADR 0005 com **caminho exato** no aviso. Um reviver equivalente é aceitável se produzir os mesmos caminhos.
- `migrateV1` repete o descarte de chaves proibidas (defesa em profundidade): o resultado com e sem `sanitizeJson` prévio é idêntico (fixture 07; conferido no gerador).
- **Uso obrigatório** pela persistência (ler V1 e V2) e pelo `importState`. Nenhum outro `JSON.parse` sobre dado de usuário.

### 3.5 Detecção de formato em `importState` (ordem)
1. `parseJsonSafe` falhou → erro (`muito_grande`/`json_invalido`).
2. Não é objeto simples → `nao_objeto`.
3. `app === "roadmap-ti-2026" && kind === "progress" && version === 2` → envelope v2 (`validateState(state)`).
4. `typeof version === "number" && version > 2` → `versao_nao_suportada`.
5. `version === 2` → v2 bruto (`validateState`); inválido na raiz → erro do validador.
6. `isV1State(raw)` → `migrateV1(raw, content, now, { sourceKey: "arquivo-v1", priorIssues })`. `ImportResult.source = "v1"`, `warnings = report.issues`, `summary = { topicsWithProgress: counts.topicsWritten, checkedSubtopics, notes: counts.notesCarried, checklist: counts.checklistChecked }`.
7. Senão → `formato_desconhecido`.
Tabela de raízes com o resultado esperado de cada camada: `fixtures/root-cases.json`.

### 3.6 Gatilho e precedência na carga (`persistence.ts`)
```
load(now):
  s = createSafeStorage(); if !s.available → HYDRATE(default, "memoria")                 [S8]
  r2 = s.get(V2)
  if r2 é string:
     p = parseJsonSafe(r2); v = p.ok ? validateState(p.value, tolerante) : erro
     if v.ok → HYDRATE(v.state, "ok"); FIM (V1 nem é lida)                               [S3, S10]
     else    → writeKey(V2_CORRUPT, r2); toast "v2-corrompida"; segue                   [S4, S5]
  r1 = s.get(V1)
  if r1 não é string → HYDRATE(default); FIM (sem gravar)                                [S1, S5]
  p = parseJsonSafe(r1); if !p.ok → HYDRATE(default) + banner "v1-ilegivel"; FIM (sem gravar) [S6]
  { state, report } = migrateV1(p.value, content, now, { priorIssues: p.issues })
  if report.status === "rejeitado" → HYDRATE(default) + banner "v1-ilegivel"; FIM        [S7]
  if s.get(V2) agora é string válida → HYDRATE(dela); FIM (outra aba venceu)             [S11]
  w = writeKey(V2, JSON.stringify(state))
  HYDRATE(state, w.ok ? "ok" : "erro"); toast "migracao-concluida" com counts (nunca notas) [S2, S9]
```
- O evento `storage` só reage a `V2` (e `V2_BACKUP`); mudança em `V1` é ignorada [S15].
- **Sobre → "Trazer progresso da versão anterior"** (visível se existir V1): lê V1 → `migrateV1` (dry-run) → prévia (contagens + avisos em pt-BR, sem notas) → `ConfirmDialog` → `writeKey(V2_BACKUP, V2 atual)` → `REPLACE_STATE(state)` [S12]. Cancelar não grava nada.
- **Reset** e **Restaurar backup**: D17 [S13] e troca V2 ↔ V2_BACKUP [S14].
- Toda a matriz está em `fixtures/persistence-scenarios.json` (15 cenários + invariante global).

### 3.7 Dry-run
- **Unidade:** `migrateV1(raw, content, now)` sem efeitos. É o que os testes Vitest exercitam (sem DOM) e o que a UI usa para a prévia (importação de arquivo v1, colar JSON e "Trazer progresso da versão anterior").
- **Manual (executor/auditor):** depois do E5, um teste "snapshot de prévia" imprime `report.counts` e as issues da fixture 03 (sem notas). O verificador estático do contrato roda já: `node docs/pipeline/migracao/verify-legacy-map.mjs` (opcionalmente com um dump do conteúdo, §6).

### 3.8 Rollback
| Situação | Rollback em 1 etapa | Por que funciona |
|---|---|---|
| Amigo quer voltar à v1 | Abrir o HTML v1 (na mesma origem de antes) | V1 nunca é escrita nem apagada (§3.1.1) e a v1 só lê a própria chave |
| Migração automática saiu errada (bug) | Corrigir o código e o usuário clicar em **Sobre → "Trazer progresso da versão anterior"** (backup automático da V2) | Re-roda a função pura sobre a V1 intacta |
| Rollback técnico total (dev/suporte) | Console do navegador: `localStorage.removeItem('roadmap_ti_2026_state_v2')` e recarregar | Sem V2, a carga volta ao estado "nunca migrou" e re-migra da V1 intacta. É a única remoção de V2 prevista, e **manual** |
| Importação substituiu algo por engano | **Sobre → "Restaurar backup"** (troca V2 ↔ V2_BACKUP) | Backup gravado antes de importar/reimportar/resetar |
| Reverter o código da migração | Reverter o diff do E5 na branch (`src/infrastructure/migration/**` e as chamadas em `persistence`/`importState`) | Nenhum dado depende do código: V1 segue intacta. V2 já gravada continua válida, porque é estado v2 comum |

### 3.9 Risco de origem e caminho manual (🟡 BREAKING operacional)
- `localStorage` é isolado por origem (esquema + host + porta). Se a v1 era aberta como arquivo local (`file://`) ou noutro endereço, a v2 hospedada na Vercel ou como página do Claude **não vê** `roadmap_ti_2026_state_v1`. Nesse caso nada é migrado automaticamente (cenário S1), e não há perda: os dados seguem onde estavam.
- 🔍 **Suspeita:** publicar o `out/` como nova versão da mesma página hospedada que servia a v1 talvez preserve a origem; não verificado. O executor/runbook não deve prometer migração automática.
- **Caminho manual (vai para a view Sobre e para o RUNBOOK):** (1) abrir a v1 e clicar **Exportar JSON**; (2) se o download for bloqueado (a v1 não tem "Copiar"), abrir o console do navegador **na página da v1** e rodar `copy(localStorage.getItem('roadmap_ti_2026_state_v1'))`; (3) na v2, **Dados → Importar → Colar** (ou escolher o arquivo); (4) conferir a prévia e confirmar. O texto da UI deve dizer que o JSON contém as anotações pessoais e não deve ser compartilhado.
- **Copiar do console é seguro?** O comando só lê. Mesmo assim, a UI explica o que ele faz, e nenhum script é colado *na v2*.

---

## 4. Tabela legado → v2 (contrato vinculante do executor)
Fonte de dados: `docs/pipeline/migracao/legacy-map.json` (formato `roadmap-ti-2026/legacy-map`, `formatVersion: 1`):
- `topics[]`: `{ legacyId, legacyTitle, topicId, legacySubtopicCount, carries: ["status","notes"] }` (23).
- `subtopics[]`: `{ legacyRef: "tN#i", legacyTopicId, legacyIndex (0-based), legacyText (literal da v1), topicId, subtopicId, text (texto v2 proposto) }` (120, na ordem da v1).
- `checklist[]`: `{ legacyId, id, group }` (7). `pace`: `{ field, target, missingDefault: 20, invalidDefault: 20, min: 2, max: 60, integer: true }`. `orphanKeyPrefix: "v1:"`.

Regras para o conteúdo (E11): todo `Subtopic` com `legacyRef` tem **exatamente** o `subtopicId` desta tabela e mora no `topicId` indicado. O `text` v2 é ponto de partida: pode ser lapidado (pt-BR, §5.1/§5.9), mas **sem mudar o sentido nem o id**. Os textos v2 já aplicam as correções de R02 §5.9 que caem em subtópicos: `t7#0` Harvard modificada; `t7#5` nomes por fabricante; `t8#2` FX2 + `fx2lafw`; `t10#0` `<stdint.h>` como código; `t10#3` `volatile` sem atomicidade; `t13#1` controlador/alvo; `t13#2` SDO/SDI; `t18#1` sem "800+ páginas"; `t20#1` medir a acurácia; `t20#2` nome LiteRT (🔍 conferir na fonte oficial no E11); `t22#1` números realmente medidos.

### 4.1 Tópicos (23)
| v1 | título v1 | tópico v2 (sucessor primário: recebe `status` e `notes`) | subt. v1 | destino dos subtópicos |
|---|---|---|---|---|
| `t1` | Lógica, Estruturas de Dados e Memória | `estruturas-de-dados-e-memoria` | 5 | mesmo tópico |
| `t2` | Linux & Terminal na Prática | `linux-e-terminal` | 5 | mesmo tópico |
| `t3` | Git, GitHub & Engenharia Colaborativa | `git-e-github` | 5 | mesmo tópico |
| `t4` | Redes, APIs & Bancos de Dados | `apis-e-bancos-de-dados` | 5 | mesmo tópico |
| `t5` | Inglês Técnico & Leitura de Documentação | `ingles-tecnico-e-datasheets` | 5 | mesmo tópico |
| `t6` | Eletrônica Analógica & Digital Essencial | `eletronica-essencial-para-firmware` | 6 | mesmo tópico |
| `t7` | Arquitetura de Computadores & Microcontroladores | `arquitetura-de-computadores-e-mcus` | 6 | mesmo tópico |
| `t8` | Instrumentação & Diagnóstico de Hardware | `instrumentacao-e-diagnostico` | 5 | mesmo tópico |
| `t9` | Leitura de Esquemáticos & PCB com KiCad | `esquematicos-e-pcb-kicad` | 5 | mesmo tópico |
| `t10` | Linguagem C Moderna para Embarcados | `c-para-embarcados` | 6 | mesmo tópico |
| `t11` | C++ Embarcado & Panorama Rust no_std | `cpp-embarcado-e-rust` | 5 | mesmo tópico |
| `t12` | Microcontroladores na Prática (STM32, ESP32, RP2040) | `microcontroladores-na-pratica` | 6 | mesmo tópico |
| `t13` | Protocolos de Comunicação Embarcada | `protocolos-de-comunicacao-embarcada` | 5 | mesmo tópico |
| `t14` | RTOS na Prática (FreeRTOS & Zephyr) | `rtos-freertos-e-zephyr` | 6 | mesmo tópico |
| `t15` | Conectividade IoT & Telemetria Segura | `conectividade-iot-e-telemetria` | 5 | mesmo tópico |
| `t16` | Embedded Linux (SBCs, Buildroot & Yocto) | `embedded-linux` | 5 | mesmo tópico |
| `t17` | Debugging Profissional, Testes & Firmware Seguro | `debug-profissional` | 5 | `debug-profissional`, `testes-de-firmware`, `bootloaders-e-ota`, `seguranca-de-firmware` |
| `t18` | IA como Copiloto de Engenharia (Sem Vibe Coding) | `ia-como-copiloto-de-engenharia` | 5 | mesmo tópico |
| `t19` | Integração de IA & Automação com Sistemas | `integracao-de-ia-e-automacao` | 5 | mesmo tópico |
| `t20` | Edge AI & TinyML em Hardware Real | `edge-ai-e-tinyml` | 5 | mesmo tópico |
| `t21` | Portfólio "Prova de Trabalho" | `portfolio-prova-de-trabalho` | 5 | mesmo tópico |
| `t22` | Posicionamento, Currículo ATS & LinkedIn Técnico | `curriculo-ats-e-linkedin` | 5 | mesmo tópico |
| `t23` | Simulação de Entrevistas Técnicas | `simulacao-de-entrevistas` | 5 | mesmo tópico |

### 4.2 Subtópicos (120)
| legacyRef | texto v1 (literal) | tópico v2 | id do subtópico v2 | texto v2 |
|---|---|---|---|---|
| `t1#0` | Sistemas numéricos: binário, hexadecimal, octal e conversão mental rápida | `estruturas-de-dados-e-memoria` | `estruturas-de-dados-e-memoria--sistemas-numericos` | Sistemas numéricos: binário, hexadecimal, octal e conversão rápida |
| `t1#1` | Complemento de dois, inteiros com/sem sinal (uint8_t, int32_t) e overflow | `estruturas-de-dados-e-memoria` | `estruturas-de-dados-e-memoria--complemento-de-dois-e-overflow` | Complemento de dois, inteiros com e sem sinal (`uint8_t`, `int32_t`) e overflow |
| `t1#2` | Stack vs Heap: alocação estática, ciclo de vida e fragmentação de memória | `estruturas-de-dados-e-memoria` | `estruturas-de-dados-e-memoria--stack-heap-e-fragmentacao` | Stack × heap: alocação estática, ciclo de vida e fragmentação de memória |
| `t1#3` | Estruturas essenciais: arrays, ring buffers (filas circulares), listas ligadas e tabelas hash | `estruturas-de-dados-e-memoria` | `estruturas-de-dados-e-memoria--estruturas-essenciais` | Estruturas essenciais: arrays, ring buffers (filas circulares), listas ligadas e tabelas hash |
| `t1#4` | Análise de complexidade de tempo e espaço (Big-O) aplicada a código real | `estruturas-de-dados-e-memoria` | `estruturas-de-dados-e-memoria--complexidade-big-o` | Análise de complexidade de tempo e espaço (Big-O) aplicada a código real |
| `t2#0` | Hierarquia de diretórios (/dev, /proc, /sys, /etc), permissões (chmod/chown) e usuários | `linux-e-terminal` | `linux-e-terminal--hierarquia-e-permissoes` | Hierarquia de diretórios (`/dev`, `/proc`, `/sys`, `/etc`), permissões (`chmod`/`chown`) e usuários |
| `t2#1` | Gerenciamento de processos (ps, top/htop, kill) e serviços com systemd (journalctl) | `linux-e-terminal` | `linux-e-terminal--processos-e-systemd` | Processos (`ps`, `top`/`htop`, `kill`) e serviços com systemd (`journalctl`) |
| `t2#2` | Bash scripting: pipes, redirecionamento, grep, awk, sed e automação de rotinas | `linux-e-terminal` | `linux-e-terminal--bash-scripting` | Bash scripting: pipes, redirecionamento, `grep`, `awk`, `sed` e automação de rotinas |
| `t2#3` | SSH, chaves públicas/privadas, SCP/RSYNC e acesso remoto a dispositivos | `linux-e-terminal` | `linux-e-terminal--ssh-e-acesso-remoto` | SSH, par de chaves pública/privada, `scp`/`rsync` e acesso remoto a dispositivos |
| `t2#4` | Redes na prática: IP, máscara, DNS, portas (ss/netstat), ping, curl e captura básica com tcpdump/Wireshark | `linux-e-terminal` | `linux-e-terminal--redes-na-pratica` | Redes na prática: IP, máscara, DNS, portas (`ss`), `ping`, `curl` e captura com `tcpdump`/Wireshark |
| `t3#0` | Fluxo diário: add, commit, status, diff, log, stash e resolução de conflitos | `git-e-github` | `git-e-github--fluxo-diario` | Fluxo diário: `add`, `commit`, `status`, `diff`, `log`, `stash` e resolução de conflitos |
| `t3#1` | Branches, Pull Requests, code review e diferença prática entre merge e rebase | `git-e-github` | `git-e-github--branches-e-pull-requests` | Branches, pull requests, code review e diferença prática entre merge e rebase |
| `t3#2` | Conventional Commits (feat:, fix:, docs:) e versionamento semântico (SemVer) | `git-e-github` | `git-e-github--conventional-commits-e-semver` | Conventional Commits (`feat:`, `fix:`, `docs:`) e versionamento semântico (SemVer) |
| `t3#3` | Uso de .gitignore adequado para projetos C/C++, KiCad e Python | `git-e-github` | `git-e-github--gitignore-por-tipo-de-projeto` | `.gitignore` adequado para projetos C/C++, KiCad e Python |
| `t3#4` | GitHub Actions: criar workflow de CI que compila código e roda testes a cada push | `git-e-github` | `git-e-github--github-actions-ci` | GitHub Actions: workflow de CI que compila e roda os testes a cada push |
| `t4#0` | Modelo cliente-servidor, HTTP (métodos, status codes, headers) e APIs REST | `apis-e-bancos-de-dados` | `apis-e-bancos-de-dados--http-e-rest` | Modelo cliente-servidor, HTTP (métodos, códigos de status, cabeçalhos) e APIs REST |
| `t4#1` | Comunicação em tempo real: WebSockets e protocolo MQTT (broker, tópicos, QoS) | `apis-e-bancos-de-dados` | `apis-e-bancos-de-dados--websockets-e-mqtt` | Comunicação em tempo real: WebSockets e MQTT (broker, tópicos, QoS) |
| `t4#2` | Serialização de dados: JSON legível vs Protocol Buffers (Protobuf) compacto | `apis-e-bancos-de-dados` | `apis-e-bancos-de-dados--serializacao-json-e-protobuf` | Serialização: JSON legível × Protocol Buffers compacto |
| `t4#3` | SQL essencial: modelagem relacional, SELECT, JOIN, índices em PostgreSQL e SQLite | `apis-e-bancos-de-dados` | `apis-e-bancos-de-dados--sql-essencial` | SQL essencial: modelagem relacional, `SELECT`, `JOIN` e índices em PostgreSQL e SQLite |
| `t4#4` | Construção de uma API simples em Python (FastAPI) ou Node.js para receber telemetria | `apis-e-bancos-de-dados` | `apis-e-bancos-de-dados--api-de-telemetria` | API simples em Python (FastAPI) ou Node.js para receber telemetria |
| `t5#0` | Anatomia de um Datasheet: Absolute Maximum Ratings, Electrical Characteristics e Pinout | `ingles-tecnico-e-datasheets` | `ingles-tecnico-e-datasheets--anatomia-de-um-datasheet` | Anatomia de um datasheet: Absolute Maximum Ratings, Electrical Characteristics e pinagem |
| `t5#1` | Diferença entre Datasheet (elétrico/físico) e Reference Manual (registradores/periféricos) | `ingles-tecnico-e-datasheets` | `ingles-tecnico-e-datasheets--datasheet-x-reference-manual` | Datasheet (elétrico/físico) × reference manual (registradores e periféricos) |
| `t5#2` | Leitura de Diagramas de Tempo (Timing Diagrams) para barramentos digitais | `ingles-tecnico-e-datasheets` | `ingles-tecnico-e-datasheets--diagramas-de-tempo` | Leitura de diagramas de tempo (timing diagrams) de barramentos digitais |
| `t5#3` | Consulta a Erratas (bugs conhecidos de hardware documentados pelo fabricante) | `ingles-tecnico-e-datasheets` | `ingles-tecnico-e-datasheets--erratas` | Consulta a erratas: bugs de hardware conhecidos e documentados pelo fabricante |
| `t5#4` | Vocabulário técnico de engenharia em inglês para leitura e escrita de issues/PRs | `ingles-tecnico-e-datasheets` | `ingles-tecnico-e-datasheets--vocabulario-tecnico-em-ingles` | Vocabulário técnico em inglês para ler e escrever issues e pull requests |
| `t6#0` | Lei de Ohm, potência dissipada, Leis de Kirchhoff e divisores de tensão resistivos | `eletronica-essencial-para-firmware` | `eletronica-essencial-para-firmware--ohm-kirchhoff-e-divisores` | Lei de Ohm, potência dissipada, leis de Kirchhoff e divisores de tensão |
| `t6#1` | Resistores de pull-up e pull-down (internos vs externos) e debounce de botões | `eletronica-essencial-para-firmware` | `eletronica-essencial-para-firmware--pull-up-pull-down-e-debounce` | Resistores de pull-up e pull-down (internos × externos) e debounce de botões |
| `t6#2` | Capacitores de desacoplamento (100nF próximo ao VCC) e filtros RC passa-baixa | `eletronica-essencial-para-firmware` | `eletronica-essencial-para-firmware--desacoplamento-e-filtro-rc` | Capacitores de desacoplamento (ex.: 100 nF junto ao pino de alimentação) e filtro RC passa-baixa |
| `t6#3` | Transistores BJT e MOSFET (canal N/P) usados como chave para acionar cargas/relés | `eletronica-essencial-para-firmware` | `eletronica-essencial-para-firmware--transistores-como-chave` | Transistores BJT e MOSFET (canal N/P) como chave para acionar cargas e relés |
| `t6#4` | Diodos de proteção (flyback em cargas indutivas, ESD/TVS) e níveis lógicos (3.3V vs 5V) | `eletronica-essencial-para-firmware` | `eletronica-essencial-para-firmware--diodos-de-protecao-e-niveis-logicos` | Diodos de proteção (flyback em cargas indutivas, ESD/TVS) e níveis lógicos (3,3 V × 5 V) |
| `t6#5` | Conceitos de ADC (resolução em bits, taxa de amostragem), DAC e modulação PWM | `eletronica-essencial-para-firmware` | `eletronica-essencial-para-firmware--adc-dac-e-pwm` | ADC (resolução, taxa de amostragem), DAC e PWM |
| `t7#0` | Arquitetura Harvard vs Von Neumann e organização de registradores da CPU (ARM Cortex-M / RISC-V) | `arquitetura-de-computadores-e-mcus` | `arquitetura-de-computadores-e-mcus--harvard-von-neumann-e-registradores` | Von Neumann, Harvard e Harvard modificada; registradores da CPU (Arm Cortex-M, RISC-V) |
| `t7#1` | Mapa de memória: Flash (código/const), SRAM (variáveis/stack) e Memory-Mapped I/O (periféricos) | `arquitetura-de-computadores-e-mcus` | `arquitetura-de-computadores-e-mcus--mapa-de-memoria` | Mapa de memória: flash (código e constantes), SRAM (variáveis e stack) e periféricos mapeados em memória (MMIO) |
| `t7#2` | Endianness (Little-Endian vs Big-Endian) e impacto na transmissão de protocolos | `arquitetura-de-computadores-e-mcus` | `arquitetura-de-computadores-e-mcus--endianness` | Endianness (little-endian × big-endian) e impacto na transmissão de protocolos |
| `t7#3` | Interrupções (ISR), tabela de vetores, prioridades (NVIC) e latência de interrupção | `arquitetura-de-computadores-e-mcus` | `arquitetura-de-computadores-e-mcus--interrupcoes-e-nvic` | Interrupções (ISR), tabela de vetores, prioridades (NVIC) e latência de interrupção |
| `t7#4` | DMA (Direct Memory Access): transferências periférico-memória sem intervenção da CPU | `arquitetura-de-computadores-e-mcus` | `arquitetura-de-computadores-e-mcus--dma` | DMA: transferências entre periférico e memória sem intervenção da CPU |
| `t7#5` | Árvore de Clock (PLL, prescalers) e modos de baixo consumo (Sleep, Stop, Deep Sleep) | `arquitetura-de-computadores-e-mcus` | `arquitetura-de-computadores-e-mcus--clock-e-baixo-consumo` | Árvore de clock (PLL, prescalers) e modos de baixo consumo (os nomes variam por fabricante) |
| `t8#0` | Multímetro: medição de tensão, continuidade (curto-circuito), resistência e corrente em série | `instrumentacao-e-diagnostico` | `instrumentacao-e-diagnostico--multimetro` | Multímetro: tensão, continuidade, resistência e corrente (em série) |
| `t8#1` | Fonte de bancada com limitação de corrente (evitando queimar protótipos novos) | `instrumentacao-e-diagnostico` | `instrumentacao-e-diagnostico--fonte-com-limite-de-corrente` | Fonte de bancada com limitação de corrente para energizar protótipos novos |
| `t8#2` | Analisador Lógico de baixo custo (8 canais 24MHz) com software gratuito PulseView/Sigrok | `instrumentacao-e-diagnostico` | `instrumentacao-e-diagnostico--analisador-logico` | Analisador lógico de baixo custo baseado em FX2 com firmware livre (`fx2lafw`) e sigrok/PulseView |
| `t8#3` | Osciloscópio: trigger, base de tempo, ruído na alimentação (ripple) e sinais analógicos | `instrumentacao-e-diagnostico` | `instrumentacao-e-diagnostico--osciloscopio` | Osciloscópio: trigger, base de tempo, ripple da alimentação e sinais analógicos |
| `t8#4` | Soldagem básica THT/SMD (temperatura, fluxo, malha dessoldadora) e cuidados contra ESD | `instrumentacao-e-diagnostico` | `instrumentacao-e-diagnostico--soldagem-basica-e-esd` | Soldagem básica THT/SMD (temperatura, fluxo, malha dessoldadora) e cuidados contra ESD |
| `t9#0` | Leitura de esquemáticos comerciais (ex: placa dev ESP32 ou STM32 Nucleo) | `esquematicos-e-pcb-kicad` | `esquematicos-e-pcb-kicad--leitura-de-esquematicos` | Leitura de esquemáticos de placas comerciais (ex.: placa de desenvolvimento ESP32 ou STM32 Nucleo) |
| `t9#1` | Criação de esquemático no KiCad: símbolos, labels, ERC (Electrical Rules Check) | `esquematicos-e-pcb-kicad` | `esquematicos-e-pcb-kicad--esquematico-no-kicad-e-erc` | Esquemático no KiCad: símbolos, labels e ERC (Electrical Rules Check) |
| `t9#2` | Associação de footprints e noções de componentes SMD (0805, 0603, SOT-23, QFN) | `esquematicos-e-pcb-kicad` | `esquematicos-e-pcb-kicad--footprints-e-encapsulamentos-smd` | Associação de footprints e encapsulamentos SMD (0805, 0603, SOT-23, QFN) |
| `t9#3` | Layout de PCB 2 camadas: posicionamento, plano de GND (ground plane) e largura de trilhas | `esquematicos-e-pcb-kicad` | `esquematicos-e-pcb-kicad--layout-2-camadas` | Layout de PCB de 2 camadas: posicionamento, plano de GND e largura de trilhas |
| `t9#4` | DRC (Design Rules Check), visualização 3D e geração de arquivos Gerber + BOM para fabricação | `esquematicos-e-pcb-kicad` | `esquematicos-e-pcb-kicad--drc-gerber-e-bom` | DRC (Design Rules Check), visualização 3D e geração de Gerber e BOM para fabricação |
| `t10#0` | Tipos de tamanho fixo (<stdint.h>: uint8_t, uint32_t) e <stdbool.h> | `c-para-embarcados` | `c-para-embarcados--tipos-de-tamanho-fixo` | Tipos de tamanho fixo (`<stdint.h>`: `uint8_t`, `uint32_t`) e `<stdbool.h>` |
| `t10#1` | Operadores bitwise (&, \|, ^, ~, <<, >>) para setar, limpar e testar bits de registradores | `c-para-embarcados` | `c-para-embarcados--operadores-bitwise` | Operadores bit a bit (`&`, `\|`, `^`, `~`, `<<`, `>>`) para setar, limpar e testar bits de registradores |
| `t10#2` | Ponteiros, aritmética de ponteiros, const correctness e ponteiros de função (callbacks/FSM) | `c-para-embarcados` | `c-para-embarcados--ponteiros-e-callbacks` | Ponteiros, aritmética de ponteiros, const correctness e ponteiros de função (callbacks, FSM) |
| `t10#3` | Qualificadores críticos: volatile (evitar otimização indevida), static (escopo e duração) e extern | `c-para-embarcados` | `c-para-embarcados--volatile-static-extern` | Qualificadores `volatile` (MMIO e flags de ISR; não garante atomicidade), `static` e `extern` |
| `t10#4` | Structs, unions, bitfields, alinhamento de memória (padding) e riscos de __attribute__((packed)) | `c-para-embarcados` | `c-para-embarcados--structs-unions-e-alinhamento` | Structs, unions, bitfields, alinhamento (padding) e riscos de `__attribute__((packed))` |
| `t10#5` | Boas práticas: evitar malloc() em runtime, máquinas de estado finitas (FSM) e modularização (.h/.c) | `c-para-embarcados` | `c-para-embarcados--boas-praticas-sem-malloc-e-fsm` | Boas práticas: evitar `malloc()` em tempo de execução, máquinas de estado finitas e modularização (`.h`/`.c`) |
| `t11#0` | C++ para embarcados: classes, namespaces, referências e RAII (ex: lock automático de mutex) | `cpp-embarcado-e-rust` | `cpp-embarcado-e-rust--cpp-classes-e-raii` | C++ para embarcados: classes, namespaces, referências e RAII (ex.: lock automático de mutex) |
| `t11#1` | Zero-cost abstractions: constexpr, enum class, templates básicos e desativação de RTTI/Exceptions | `cpp-embarcado-e-rust` | `cpp-embarcado-e-rust--abstracoes-de-custo-zero` | Abstrações de custo zero: `constexpr`, `enum class`, templates básicos e RTTI/exceções desativados |
| `t11#2` | Diferenças de footprint (Flash/RAM) entre C e C++ bem escrito | `cpp-embarcado-e-rust` | `cpp-embarcado-e-rust--footprint-c-x-cpp` | Diferenças de footprint (flash/RAM) entre C e C++ bem escrito |
| `t11#3` | Panorama Rust no_std: ownership, borrow checker e segurança de concorrência sem Garbage Collector | `cpp-embarcado-e-rust` | `cpp-embarcado-e-rust--rust-no-std-ownership` | Panorama de Rust `no_std`: ownership, borrow checker e concorrência segura sem coletor de lixo |
| `t11#4` | Ecossistema Rust embarcado: embedded-hal, probe-rs e programação assíncrona com Embassy | `cpp-embarcado-e-rust` | `cpp-embarcado-e-rust--ecossistema-rust-embarcado` | Ecossistema Rust embarcado: `embedded-hal`, probe-rs e programação assíncrona com Embassy |
| `t12#0` | Configuração de ambiente profissional: VS Code + ESP-IDF ou STM32CubeIDE / CMake | `microcontroladores-na-pratica` | `microcontroladores-na-pratica--ambiente-profissional` | Ambiente profissional: VS Code + ESP-IDF ou STM32CubeIDE, com CMake |
| `t12#1` | GPIO com interrupções externas (EXTI) e temporização não-bloqueante com Hardware Timers | `microcontroladores-na-pratica` | `microcontroladores-na-pratica--gpio-exti-e-timers` | GPIO com interrupções externas (EXTI) e temporização não bloqueante com timers de hardware |
| `t12#2` | Geração de PWM por hardware (controle de brilho/servo) e leitura de ADC (polling vs DMA) | `microcontroladores-na-pratica` | `microcontroladores-na-pratica--pwm-e-adc` | PWM por hardware (brilho, servo) e leitura de ADC (polling × DMA) |
| `t12#3` | Watchdog Timer (IWDG/WWDG) para recuperação automática de travamentos em campo | `microcontroladores-na-pratica` | `microcontroladores-na-pratica--watchdog` | Watchdog (ex.: IWDG/WWDG no STM32) para recuperar travamentos em campo |
| `t12#4` | Armazenamento não-volátil na Flash interna / NVS para salvar configurações | `microcontroladores-na-pratica` | `microcontroladores-na-pratica--armazenamento-nao-volatil` | Armazenamento não volátil na flash interna / NVS para salvar configurações |
| `t12#5` | Simulação sem hardware físico: Wokwi (ESP32/RP2040/STM32) e Renode | `microcontroladores-na-pratica` | `microcontroladores-na-pratica--simulacao-sem-hardware` | Simulação sem hardware: Wokwi (ESP32, RP2040, STM32) e Renode |
| `t13#0` | UART: assíncrono, baud rate, start/stop bits, paridade, framing e recepção por interrupção/DMA | `protocolos-de-comunicacao-embarcada` | `protocolos-de-comunicacao-embarcada--uart` | UART: assíncrono, baud rate, start/stop bits, paridade, framing e recepção por interrupção/DMA |
| `t13#1` | I2C: SDA/SCL open-drain, resistores pull-up, endereçamento 7-bit, ACK/NACK e clock stretching | `protocolos-de-comunicacao-embarcada` | `protocolos-de-comunicacao-embarcada--i2c` | I2C: SDA/SCL open-drain, pull-ups, endereço de 7 bits, ACK/NACK e clock stretching (controlador/alvo) |
| `t13#2` | SPI: full-duplex, MOSI/MISO/SCLK/CS, modos de polaridade/fase (CPOL/CPHA) e alta velocidade | `protocolos-de-comunicacao-embarcada` | `protocolos-de-comunicacao-embarcada--spi` | SPI: full-duplex, SCLK, SDO/SDI (MOSI/MISO), CS e modos CPOL/CPHA |
| `t13#3` | Debug de barramento: identificar NACK, endereço errado ou CPOL/CPHA invertido no analisador lógico | `protocolos-de-comunicacao-embarcada` | `protocolos-de-comunicacao-embarcada--debug-de-barramento` | Debug de barramento no analisador lógico: NACK, endereço errado e CPOL/CPHA invertidos |
| `t13#4` | Protocolos industriais/automotivos: RS-485 (diferencial), Modbus RTU e barramento CAN / CAN-FD | `protocolos-de-comunicacao-embarcada` | `protocolos-de-comunicacao-embarcada--rs485-modbus-e-can` | Panorama industrial e automotivo: RS-485 (diferencial), Modbus RTU e CAN / CAN FD |
| `t14#0` | Conceitos de Tempo Real (Hard vs Soft Real-Time) e Scheduler Preemptivo baseado em prioridades | `rtos-freertos-e-zephyr` | `rtos-freertos-e-zephyr--tempo-real-e-escalonador` | Tempo real (hard × soft) e escalonador preemptivo por prioridades |
| `t14#1` | Criação de Tasks, estados (Running, Ready, Blocked, Suspended) e dimensionamento de Stack | `rtos-freertos-e-zephyr` | `rtos-freertos-e-zephyr--tasks-estados-e-stack` | Tasks, estados (Running, Ready, Blocked, Suspended) e dimensionamento de stack |
| `t14#2` | Comunicação segura entre tasks: Queues (filas), Stream Buffers e Task Notifications | `rtos-freertos-e-zephyr` | `rtos-freertos-e-zephyr--filas-e-notificacoes` | Comunicação entre tasks: filas, stream buffers e task notifications |
| `t14#3` | Sincronização: Semáforos binários/contadores vs Mutexes (herança de prioridade contra inversão) | `rtos-freertos-e-zephyr` | `rtos-freertos-e-zephyr--semaforos-e-mutexes` | Sincronização: semáforos binários e contadores × mutexes (herança de prioridade contra inversão) |
| `t14#4` | Boas práticas em ISRs: uso obrigatório de funções *FromISR() e processamento diferido | `rtos-freertos-e-zephyr` | `rtos-freertos-e-zephyr--boas-praticas-em-isr` | Boas práticas em ISRs: APIs `...FromISR()` do FreeRTOS e processamento diferido |
| `t14#5` | Detecção de Stack Overflow, Deadlocks e introdução ao ecossistema Zephyr RTOS | `rtos-freertos-e-zephyr` | `rtos-freertos-e-zephyr--stack-overflow-deadlock-e-zephyr` | Detecção de stack overflow e deadlocks; introdução ao Zephyr RTOS |
| `t15#0` | Wi-Fi em MCUs: modos STA/AP, reconexão automática com exponential backoff e provisionamento | `conectividade-iot-e-telemetria` | `conectividade-iot-e-telemetria--wifi-reconexao-e-provisionamento` | Wi-Fi em MCUs: modos STA/AP, reconexão com backoff exponencial e provisionamento |
| `t15#1` | Bluetooth Low Energy (BLE): GAP, GATT, Services, Characteristics e Notify vs Read | `conectividade-iot-e-telemetria` | `conectividade-iot-e-telemetria--ble-gap-gatt` | Bluetooth Low Energy: GAP, GATT, serviços, características e notify × read |
| `t15#2` | Noções de LPWAN: LoRa / LoRaWAN para longas distâncias e baixo consumo | `conectividade-iot-e-telemetria` | `conectividade-iot-e-telemetria--lpwan-lora` | Noções de LPWAN: LoRa/LoRaWAN para longa distância e baixo consumo |
| `t15#3` | MQTT sobre TLS (porta 8883): certificados CA, autenticação e Last Will and Testament (LWT) | `conectividade-iot-e-telemetria` | `conectividade-iot-e-telemetria--mqtt-sobre-tls` | MQTT sobre TLS (porta 8883): certificados de CA, autenticação e Last Will and Testament |
| `t15#4` | Resiliência offline: armazenar leituras em buffer/Flash quando a rede cai e sincronizar depois | `conectividade-iot-e-telemetria` | `conectividade-iot-e-telemetria--resiliencia-offline` | Resiliência offline: guardar leituras em buffer/flash quando a rede cai e sincronizar depois |
| `t16#0` | Os 4 pilares do Embedded Linux: Toolchain, Bootloader (U-Boot), Kernel Linux e Root Filesystem | `embedded-linux` | `embedded-linux--quatro-pilares` | Os 4 pilares do Linux embarcado: toolchain, bootloader (U-Boot), kernel Linux e root filesystem |
| `t16#1` | Cross-compilation: compilar código C/C++ no PC x86_64 para rodar em ARM (aarch64/armhf) | `embedded-linux` | `embedded-linux--compilacao-cruzada` | Compilação cruzada: do PC x86_64 para Arm (aarch64/armhf) |
| `t16#2` | Device Tree (.dts/.dtb): como o hardware é descrito para o Kernel Linux | `embedded-linux` | `embedded-linux--device-tree` | Device Tree (`.dts`/`.dtb`): como o hardware é descrito para o kernel |
| `t16#3` | Acesso a hardware em user-space: libgpiod (substituindo sysfs legado), spidev e i2c-dev | `embedded-linux` | `embedded-linux--hardware-em-user-space` | Hardware em user space: libgpiod (no lugar do sysfs legado), spidev e i2c-dev |
| `t16#4` | Introdução prática ao Buildroot (gerar imagem Linux enxuta) e conceitos do Yocto Project (recipes/layers) | `embedded-linux` | `embedded-linux--buildroot-e-yocto-introducao` | Introdução prática ao Buildroot e conceitos do Yocto Project (recipes, layers) |
| `t17#0` | Debugging por hardware via SWD/JTAG: breakpoints, watchpoints, backtrace e inspeção de registradores com GDB + OpenOCD | `debug-profissional` | `debug-profissional--swd-jtag-e-gdb` | Debug por hardware via SWD/JTAG: breakpoints, watchpoints, backtrace e registradores com GDB + OpenOCD |
| `t17#1` | Testes unitários no host (PC) sem hardware: Unity, Ceedling e Mocking de periféricos (CMock) | `testes-de-firmware` | `testes-de-firmware--testes-unitarios-no-host` | Testes unitários no host, sem hardware: Unity, Ceedling e mocks de periféricos (CMock) |
| `t17#2` | Arquitetura de Bootloader e tabela de partições (Factory, OTA_0, OTA_1) | `bootloaders-e-ota` | `bootloaders-e-ota--bootloader-e-particoes` | Arquitetura de bootloader e tabela de partições (ex.: factory, ota_0 e ota_1 no ESP-IDF) |
| `t17#3` | Atualização OTA (Over-The-Air) segura com verificação de integridade e rollback automático | `bootloaders-e-ota` | `bootloaders-e-ota--ota-segura-com-rollback` | Atualização OTA segura com verificação de integridade e rollback automático |
| `t17#4` | Fundamentos de segurança: Secure Boot, Flash Encryption e assinatura criptográfica de firmware | `seguranca-de-firmware` | `seguranca-de-firmware--secure-boot-e-criptografia-de-flash` | Fundamentos: secure boot, criptografia da flash e assinatura de firmware |
| `t18#0` | Engenharia de contexto: fornecer trechos exatos do datasheet, versão do SDK e restrições de RAM/Flash | `ia-como-copiloto-de-engenharia` | `ia-como-copiloto-de-engenharia--engenharia-de-contexto` | Engenharia de contexto: trechos exatos do datasheet, versão do SDK e limites de RAM/flash |
| `t18#1` | Resumo e extração de tabelas de registradores de datasheets de 800+ páginas com validação cruzada | `ia-como-copiloto-de-engenharia` | `ia-como-copiloto-de-engenharia--extracao-de-tabelas-de-registradores` | Resumo e extração de tabelas de registradores de manuais extensos, com validação cruzada na fonte |
| `t18#2` | Geração assistida de boilerplate (drivers, CMakeLists, mocks de teste) seguida de revisão linha a linha | `ia-como-copiloto-de-engenharia` | `ia-como-copiloto-de-engenharia--boilerplate-com-revisao` | Geração assistida de boilerplate (drivers, CMakeLists, mocks) com revisão linha a linha |
| `t18#3` | Uso de agentes CLI / IDE para refatoração e análise estática, mantendo testes determinísticos como juiz | `ia-como-copiloto-de-engenharia` | `ia-como-copiloto-de-engenharia--agentes-com-testes-como-juiz` | Agentes de CLI/IDE para refatoração e análise estática, com testes determinísticos como juiz |
| `t18#4` | Identificação de alucinações comuns de IA em embarcados (registradores inexistentes, APIs antigas) | `ia-como-copiloto-de-engenharia` | `ia-como-copiloto-de-engenharia--alucinacoes-comuns` | Alucinações comuns de IA em embarcados (registradores inexistentes, APIs antigas) |
| `t19#0` | Consumo de APIs de LLMs via Python com Structured Outputs (respostas garantidas em JSON Schema) | `integracao-de-ia-e-automacao` | `integracao-de-ia-e-automacao--saidas-estruturadas` | APIs de LLM em Python com saídas estruturadas (JSON Schema) e validação da resposta |
| `t19#1` | RAG (Retrieval-Augmented Generation) aplicado a manuais técnicos e logs de manutenção | `integracao-de-ia-e-automacao` | `integracao-de-ia-e-automacao--rag-em-manuais-e-logs` | RAG (Retrieval-Augmented Generation) sobre manuais técnicos e logs de manutenção |
| `t19#2` | Automação de alertas: transformar séries temporais de sensores em relatórios acionáveis | `integracao-de-ia-e-automacao` | `integracao-de-ia-e-automacao--alertas-a-partir-de-series-temporais` | Automação de alertas: de séries temporais de sensores a relatórios acionáveis |
| `t19#3` | Custos, latência, rate limits e fallback determinístico quando a API de IA estiver indisponível | `integracao-de-ia-e-automacao` | `integracao-de-ia-e-automacao--custos-latencia-e-fallback` | Custos, latência, limites de taxa e fallback determinístico quando a API de IA estiver indisponível |
| `t19#4` | Avaliação básica (Evals) para garantir que o sistema não alucine diagnósticos técnicos | `integracao-de-ia-e-automacao` | `integracao-de-ia-e-automacao--avaliacoes-evals` | Avaliações (evals) para detectar diagnósticos técnicos alucinados |
| `t20#0` | Fundamentos de ML aplicado a sinais: coleta de dataset, janelamento, FFT (espectro) e extração de features | `edge-ai-e-tinyml` | `edge-ai-e-tinyml--ml-aplicado-a-sinais` | ML aplicado a sinais: coleta de dataset, janelamento, FFT e extração de features |
| `t20#1` | Quantização de modelos (Float32 -> INT8) e pruning para caber em dezenas/centenas de KB de RAM | `edge-ai-e-tinyml` | `edge-ai-e-tinyml--quantizacao-e-pruning` | Quantização (float32 → int8) e pruning para caber na RAM do MCU, sempre medindo a perda de acurácia |
| `t20#2` | TinyML em MCUs (ESP32-S3 / STM32): Edge Impulse e LiteRT / TensorFlow Lite for Microcontrollers | `edge-ai-e-tinyml` | `edge-ai-e-tinyml--tinyml-em-mcus` | TinyML em MCUs (ex.: ESP32-S3, STM32): Edge Impulse e LiteRT para microcontroladores (antigo TensorFlow Lite for Microcontrollers) |
| `t20#3` | Medição real de latência (ms), uso de Flash/RAM (Tensor Arena) e consumo energético da inferência | `edge-ai-e-tinyml` | `edge-ai-e-tinyml--medicao-de-latencia-memoria-e-energia` | Medição real de latência, uso de flash/RAM (tensor arena) e energia da inferência |
| `t20#4` | Visão computacional na borda (Raspberry Pi / Jetson / NPUs) com ONNX Runtime / OpenCV | `edge-ai-e-tinyml` | `edge-ai-e-tinyml--visao-na-borda-panorama` | Panorama de visão computacional na borda (Raspberry Pi, Jetson, NPUs) com ONNX Runtime e OpenCV |
| `t21#0` | README de nível engenheiro: problema, arquitetura (diagrama), pinout/esquemático e como reproduzir | `portfolio-prova-de-trabalho` | `portfolio-prova-de-trabalho--readme-de-engenharia` | README de nível engenheiro: problema, arquitetura (diagrama), pinagem/esquemático e como reproduzir |
| `t21#1` | Demonstração visual: GIF ou vídeo curto (30-60s) do projeto rodando na bancada ou no Wokwi | `portfolio-prova-de-trabalho` | `portfolio-prova-de-trabalho--demonstracao-visual` | Demonstração visual: GIF ou vídeo curto (30–60 s) do projeto rodando na bancada ou no Wokwi |
| `t21#2` | Documentação de Trade-offs: explicar POR QUE escolheu FreeRTOS, MQTT ou quantização INT8 | `portfolio-prova-de-trabalho` | `portfolio-prova-de-trabalho--trade-offs-documentados` | Trade-offs documentados: por que escolheu FreeRTOS, MQTT ou quantização int8 |
| `t21#3` | Código limpo: sem credenciais hardcoded, com CI rodando e licença open-source | `portfolio-prova-de-trabalho` | `portfolio-prova-de-trabalho--codigo-limpo-ci-e-licenca` | Código limpo: sem credenciais no código, com CI rodando e licença open source |
| `t21#4` | Organizar os 3 a 5 melhores repositórios fixados (Pinned) no topo do perfil do GitHub | `portfolio-prova-de-trabalho` | `portfolio-prova-de-trabalho--repositorios-fixados` | Os 3 a 5 melhores repositórios fixados no topo do perfil do GitHub |
| `t22#0` | Currículo de 1 página, layout limpo em coluna única, focado em resultados e palavras-chave da vaga | `curriculo-ats-e-linkedin` | `curriculo-ats-e-linkedin--curriculo-uma-pagina` | Currículo de 1 página em coluna única, focado em resultados e palavras-chave da vaga |
| `t22#1` | Fórmula de bullet points: Ação técnica + Ferramenta/Protocolo + Resultado/Métrica verificável | `curriculo-ats-e-linkedin` | `curriculo-ats-e-linkedin--formula-dos-bullets` | Fórmula dos bullets: ação técnica + ferramenta/protocolo + resultado verificável (números que você realmente mediu) |
| `t22#2` | LinkedIn otimizado: headline clara (ex: "Desenvolvedor Sistemas Embarcados \| C/C++ \| FreeRTOS \| Linux \| IoT") | `curriculo-ats-e-linkedin` | `curriculo-ats-e-linkedin--headline-do-linkedin` | LinkedIn com headline clara (ex.: "Sistemas Embarcados \| C/C++ \| FreeRTOS \| Linux \| IoT") |
| `t22#3` | Posts técnicos curtos mostrando seus projetos, capturas de analisador lógico e aprendizados reais | `curriculo-ats-e-linkedin` | `curriculo-ats-e-linkedin--posts-tecnicos` | Posts técnicos curtos com seus projetos, capturas de analisador lógico e aprendizados reais |
| `t22#4` | Estratégia de aplicação: combinar candidaturas diretas com abordagem respeitosa a gestores/engenheiros | `curriculo-ats-e-linkedin` | `curriculo-ats-e-linkedin--estrategia-de-candidatura` | Estratégia de candidatura: aplicações diretas combinadas com abordagem respeitosa a gestores e engenheiros |
| `t23#0` | Live coding em C: manipulação de bits, ponteiros, strings, ring buffer e endianness | `simulacao-de-entrevistas` | `simulacao-de-entrevistas--live-coding-em-c` | Live coding em C: manipulação de bits, ponteiros, strings, ring buffer e endianness |
| `t23#1` | Cenários de troubleshooting: "O sensor I2C parou de responder em campo, o que você faz?" | `simulacao-de-entrevistas` | `simulacao-de-entrevistas--cenarios-de-troubleshooting` | Cenários de troubleshooting: "o sensor I2C parou de responder em campo; o que você faz?" |
| `t23#2` | System Design de dispositivo IoT: escolha de MCU, energia, conectividade, OTA e segurança | `simulacao-de-entrevistas` | `simulacao-de-entrevistas--system-design-iot` | System design de dispositivo IoT: escolha de MCU, energia, conectividade, OTA e segurança |
| `t23#3` | Storytelling técnico (método STAR) para explicar bugs difíceis que você resolveu nos projetos | `simulacao-de-entrevistas` | `simulacao-de-entrevistas--storytelling-star` | Storytelling técnico (método STAR) para explicar bugs difíceis que você resolveu |
| `t23#4` | Perguntas inteligentes para fazer ao entrevistador (processo de testes, CI/CD, bancada) | `simulacao-de-entrevistas` | `simulacao-de-entrevistas--perguntas-ao-entrevistador` | Perguntas para fazer ao entrevistador (processo de testes, CI/CD, bancada) |

### 4.3 Checklist ATS (7) e demais estados
| v1 | id v2 | grupo v2 (R02 §5.7) | texto v1 (resumo) | observação |
|---|---|---|---|---|
| `ats1` | `ats1` | `curriculo` | Currículo de 1 página, coluna única, sem gráficos | Texto revisto (sem "robôs ATS não leem") |
| `ats2` | `ats2` | `curriculo` | Habilidades técnicas agrupadas por categoria | — |
| `ats3` | `ats3` | `curriculo` | Bullets com verbo + tecnologia + métrica | Exemplo marcado como hipotético |
| `ats4` | `ats4` | `github` | 3 a 5 repositórios fixados com README | — |
| `ats5` | `ats5` | `linkedin` | Título do LinkedIn com palavras-chave | — |
| `ats6` | `ats6` | `linkedin` | ≥ 2 posts técnicos | — |
| `ats7` | `ats7` | `curriculo` | Links clicáveis no topo do currículo | — |

- **Ritmo:** `pace` → `plan.hoursPerWeek` (D9; tabela completa em `fixtures/pace-cases.json`).
- **Projetos e perguntas:** a v1 não tinha estado (R01 §A.2), então nada migra. Só `legacyIndex` no conteúdo, como referência (R02 §5.4).
- **Itens não persistidos na v1** (aba, filtros, busca, categoria): nada a migrar.

---

## 5. Fixtures e casos de teste
Pasta `docs/pipeline/migracao/fixtures/`. O executor copia para `src/test/fixtures/migration/` (ou lê do caminho atual) e cria `migrateV1.test.ts`, `importState.test.ts` e `persistence.test.ts`. Cada `NN-*.expected.json` traz `now` (`2026-12-18T12:00:00.000Z`), `migrateV1.status`, `migrateV1.report` (`counts`, `pace`), `migrateV1.issues` (ordenadas por `(path, code)`) e `migrateV1.state`. Neste último, `plan` traz **só** `hoursPerWeek`: os demais campos devem igualar `createDefaultState(now).plan`. Também trazem `importState` (quando a camada se aplica) e `sensitiveMarker`/`invariants` quando houver.
**Como comparar:** `toEqual` em `state.topics`, `state.checklist`, `state.orphaned`, `state.migratedFrom`, `report.counts` e `report.pace`; issues comparadas como `{path, code, severity}` depois de ordenar; mensagens não são comparadas, mas são pt-BR, não vazias e **não contêm** `sensitiveMarker`. Todos os dados são sintéticos, sem dados pessoais.

| Caso | Entrada | Saída esperada | Por quê |
|---|---|---|---|
| 01 `v1-vazio-reset` | `{pace:20,topics:{},ats:{}}` (o que o Reset da v1 grava) | `vazio`; `topics {}`; `hoursPerWeek 20`; 0 issues | I12/D16: v1 resetada é válida e não deve gerar banner de erro |
| 02 `v1-parcial-storage` | Formato compacto do `saveState`; 3 entradas (t1 com array **curto** `[true,true,false]`, t10 `done` com nota, t12 padrão); `pace:10`; `ats1:true, ats2:false` | t1 → `doing` com 2 ids; t10 → `done` com 6 ids e nota idêntica; t12 **não** criado; `checklist {ats1:true}`; `hoursPerWeek 10`; 0 issues | Criação preguiçosa (I10), D5, D13, D11 |
| 03 `v1-completo-export` | Export real (indentado), 23 tópicos com mistura de `done` total/parcial, `doing`, `todo` com marcado, notas multilinha com aspas e acentos, nota com marcador; `t17 done` com `#3` desmarcado; 4 ATS true | 19 entradas (16 primárias + 3 destinos do t17), 7 puladas; `debug-profissional done [swd]`, `testes-de-firmware doing`, `bootloaders-e-ota doing [bootloader-e-particoes]`, `seguranca-de-firmware doing`; `git-e-github done` com 4/5 (D2); `cpp-embarcado-e-rust todo` com 1 marcado; 51 marcados; 6 notas; 0 issues; marcador ausente do relatório | Caso "fixture v1 real" de R02 §8.2; D1, D2, D13, I8 |
| 04 `v1-arrays-longos-e-curtos` | t3 com 8 posições (true em 5 e 7), t6 com 2, t7 `[]`, t17 `[false,true,false,true]`, t20 com 7 trues | `orphaned.subtopics {"v1:t3":["t3#5","t3#7"],"v1:t20":["t20#5","t20#6"]}` + 4 avisos `id_desconhecido`; t7 `doing` com `[]`; `debug-profissional doing []`; `testes-de-firmware` e `bootloaders-e-ota [ota-segura-com-rollback]` como `doing`; t20 `done` com 5 | D4, D5, D1 |
| 05 `v1-tipos-errados` | `pace:"15"`, raiz `theme`, status `"concluido"`/`3`/ausente, `subtopics:"abc"`, `[1,"true",null,0,"false"]`, `notes:42`/`{a:1}`, `t5:"x"`, `t6:null`, chave `extra`, tópicos `t24`/`T1`, ATS `"yes"`/`1`/`0`/`ats8`/`foo` | 24 avisos; `hoursPerWeek 15`; t1 `todo` com 1 marcado; t2 `todo` com nota `"42"`; t3 `doing` com índices 0, 1 e 4; t4 pulado; 6 órfãos de tópico (`v1:t2.subtopics`, `v1:t3.notes`, `v1:t5`, `v1:t6`, `v1:T1`, `v1:t24`); `checklist {ats1, ats2}`; `orphaned.checklist {"v1:ats8":true,"v1:foo":true}` | D7, D9, D10, D11, D12, D14 e F (o que a v1 mostrava) |
| 06 `json-invalido` (`.input.txt`) | JSON truncado | `importState` → `ok:false`, `json_invalido`; persistência: default, **nenhuma** gravação, banner `v1-ilegivel`, V1 intacta | D15; R01 §A.3 (a v1 sobrescrevia em silêncio) |
| 07 `proto-pollution` | `__proto__` na raiz, em `topics`, em `t1` e em `ats`; `constructor` em `topics` | 5 avisos `chave_proibida`; t1 `done` com 5; `ats1` true; mesmo estado **com e sem** `sanitizeJson` prévio; depois: `({}).polluted === undefined` e `Object.prototype` sem `status`/`x`/`ats1` | I11, ADR 0005, §3.4 |
| 08 `v1-export-pace-10` | Export com os 23 tópicos (21 padrão), `pace:10`, 7 ATS `false` explícitos | 2 entradas (`linux-e-terminal`, `portfolio-prova-de-trabalho` com nota), 21 puladas, `checklist {}`, `hoursPerWeek 10`, `importState.source "v1"` | Pedido explícito; D13; `false` explícito da v1 (legado:2677) não vira registro |
| 09 `ja-v2-bruto` | `AppStateV2` válido | `migrateV1` → `rejeitado` (`version`, `formato_desconhecido`); `importState` → `source "v2-bruto"`, estado igual à entrada | §3.1.3 (não migra duas vezes); D8 |
| 10 `v2-envelope` | `ExportEnvelopeV2` | `migrateV1` → `rejeitado` (`app`); `importState` → `source "v2-envelope"` | D8 |
| 11 `v1-t17-done-sem-checks` | `t17 done`, 5 × `false`, com nota | Só `debug-profissional done []` com a nota; nenhum destino secundário | D1 + D2 |
| `pace-cases.json` | 22 valores de `pace` (20, 10, 5, 2, 60, 15, 12.5, 1.4, 0, −5, 61, 100, `"10"`, `" 20 "`, `"20h"`, `""`, `null`, `true`, `[20]`, `{}`, `"NaN"`, ausente) | `hoursPerWeek`, `found` e issue de cada um (ex.: 12.5 → 13 `coagido`; 1.4 → 20 `invalido`; `"20h"` → 20 `tipo_invalido`) | D9 |
| `root-cases.json` | 16 raízes (`null`, string, número, array, `{}`, sem `topics`, `topics` 1/[]/null, `{topics:{t1:{}}}`, `version` 1/2/3/"1", `app`, `ats` array) | Resultado de `migrateV1` e de `importState` (ex.: `{"topics":1}` → `formato_desconhecido`, sem crash; `{topics:{t1:{}}}` → `vazio` com 2 avisos; `version:3` → `versao_nao_suportada` no import) | R02 §7.2 e §8.2 ("importar `{"topics":1}` não quebra") |
| `persistence-scenarios.json` | 15 cenários S1–S15 | Ver §3.6 | D6, D15, D17, regra-mãe |

**Casos construídos em código** (não cabem bem em arquivo):
- C1: nota de 20.005 caracteres → 20.000 + `texto_longo_truncado`, `notesTruncated 1`.
- C2: nota com par substituto (emoji) começando na posição 19.999 → corte em 19.999, sem par partido.
- C3: `pace: Number.POSITIVE_INFINITY` (objeto JS, não JSON) → 20 + `tipo_invalido`.
- C4: `content` sem `testes-de-firmware--testes-unitarios-no-host` (deriva) → id em `orphaned.subtopics["testes-de-firmware"]` + `id_desconhecido`.
- C5: entrada congelada com `deepFreeze` → sem exceção e saída igual à da fixture (não muta).
- C6: `migrateV1(x)` duas vezes → `JSON.stringify` idêntico; `migrateV1(resultado.state)` → `rejeitado`.
- C7: export v2 do estado migrado da fixture 03 → `importState` → estado igual (ida e volta).
- C8: profundidade 40 num órfão → corte na profundidade 32 + `tipo_invalido`.

---

## 6. Conferência pós-mudança (executor no E5/E13; auditor no 05)
Gate obrigatório (`npm run test` verde e mais):
1. **Contrato estático:** `node docs/pipeline/migracao/verify-legacy-map.mjs` → `OK: 23/23 tópicos, 120/120 subtópicos, 7/7 ATS`. Ele confere os textos v1 contra o HTML real, os padrões de id, a unicidade, o prefixo de nascimento e a coerência das fixtures. Testei que ele detecta adulteração (1 caractere alterado em `legacyText` → FALHOU).
2. **Mapa × conteúdo (Vitest, `src/content/content.test.ts` ou `legacyMap.test.ts`):** para cada linha de `legacy-map.json`, existe no `ContentBundle` um subtópico com esse `subtopicId`, no `topicId` indicado e com `legacyRef` igual; **exatamente 120** subtópicos têm `legacyRef`; os 23 `legacyId` estão nos `topicId` da §4.1; `ats1..ats7` existem; `legacyMap.ts` é igual ao JSON. Alternativa sem Vitest: gerar um dump do conteúdo e rodar `verify-legacy-map.mjs <dump.json>`.
3. **Idempotência e pureza:** C5 e C6, mais S10 (a segunda carga não chama `migrateV1`).
4. **V1 nunca escrita:** spy em `Storage.prototype.setItem/removeItem/clear` durante S1–S15, importação, reset, restaurar e reimportar → nenhuma chamada com `roadmap_ti_2026_state_v1`; valor bruto de V1 idêntico ao final; `writeKey(STORAGE_KEY_V1)` lança.
5. **Sem vazamento de notas:** com spy em `console.*` e no texto de toasts/banners, rodar as fixtures 03/05 → nenhum contém `NOTA-SINTETICA-NAO-LOGAR-7f3a` nem o texto de nenhuma nota; `JSON.stringify(report)` também não.
6. **Varredura de referências:** `rg -n "roadmap_ti_2026_state_v1" src` → só em `domain/state.ts` (constante) e nos testes; `rg -n "setItem\(|removeItem\(" src` → só em `safeStorage.ts`; `rg -n "JSON\.parse" src` → só em `safeJson.ts` (e testes); `rg -n "subtopics\[" src` → zero usos posicionais fora de `migrateV1.ts`.
7. **Aceite R02 §8.2 (Migração):** fixture 03 sem perda de status, marcados, notas, ATS e ritmo; 23/23 e 120/120; V1 intacta após carregar a V2.

---

## 7. Entrega para o executor (passo E5)
1. `domain/state.ts`: constantes + `createDefaultState(now)` (fonte única do padrão; o `plan` padrão é decisão do executor, e as fixtures não dependem dele).
2. `infrastructure/transfer/safeJson.ts` (§3.4), usado por persistência e importação.
3. `infrastructure/migration/legacyMap.ts` a partir de `legacy-map.json`; `migrateV1.ts` + `isV1State` (§3.3).
4. `importState.ts` com a detecção da §3.5; `persistence.ts` com o fluxo da §3.6, o `writeKey` com guarda e a ação "Trazer progresso da versão anterior".
5. Testes da §5 e §6; copiar as fixtures; rodar `verify-legacy-map.mjs`.
6. E11: aplicar a §4.2 no conteúdo (`legacyRef`/ids). Desvio de texto é permitido, de id não. Qualquer desvio da tabela vai para o `04-execucao.md` com justificativa e atualização do `legacy-map.json`, rodando o verificador de novo.
7. View Sobre / RUNBOOK: caminho manual da §3.9 e rollback da §3.8.

## Limitações
- Não escrevi código do app (escopo). As saídas esperadas foram geradas por uma implementação de referência descartável, fora do repositório, que segue a §3.3. Ela confirmou determinismo e o resultado idêntico com e sem sanitização prévia. Se a implementação do executor divergir de uma fixture, o **texto da §3** decide, e a fixture é corrigida com registro no 04.
- 🔍 A preservação de origem ao republicar a página hospedada não foi verificada (§3.9).
- 🔍 O nome atual "LiteRT para microcontroladores" (`t20#2`) deve ser conferido na fonte oficial no E11 (R02 §5.9). O id `edge-ai-e-tinyml--tinyml-em-mcus` não depende do nome.
- Os textos v2 da §4.2 são propostas fiéis ao sentido da v1. O redator de conteúdo pode lapidá-los. Os ids são finais.
