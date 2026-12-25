# Auditoria: estado salvo, rotas, plano semanal e importação

**Veredito: 🔴 bloqueado até corrigir o item 1.** Um clique numa aba antiga, ou um rollback temporário, esconde o progresso das três áreas novas, e a versão nova não o traz de volta. O progresso de Hardware está íntegro.

## 1. Escopo auditado
- Li `src/domain`, `src/application`, `src/infrastructure`, `content/index.ts`, `linkPolicy.ts`, `blueprintKit.ts`, `areas.test.ts`, `areas/hardware`, `check-links.mjs` e os ADRs 0004 e 0006 a 0010.
- Em `src/components`, li só os trechos que chamam esse código.
- Comparei com o código real da 2.0.0 (`git archive HEAD`), em cópias fora do projeto. Não editei nada no projeto.
- Na cópia mais recente (com `ciber/questions.ts` já escrito, 41 perguntas), os testes de domain, application, infrastructure e content passam: 175 de 175. O `tsc` não acusou erro.

## 2. Achados

### Reproduzidos

| # | Sev. | Onde | Problema e cenário | Evidência | Correção sugerida |
|---|---|---|---|---|---|
| 1 | 🔴 | `src/infrastructure/transfer/validateState.ts:147-198` (e 200-258) | **O que vai para `orphaned` nunca volta.** Cenário A: a pessoa tem uma aba aberta com a 2.0.0, estuda Back-end na aba nova e depois marca qualquer item na antiga. Cenário B: rollback para 2.0.0 e nova publicação. Cenário C: exportar no site novo, importar na 2.0.0 e trazer de volta. | Provider novo real + validador e reducer da 2.0.0. Antes: 10 tópicos concluídos, nota e ritmo 25. Depois: 0 concluídos, sem nota, ritmo 10, 10 itens em `orphaned`. Recarregar não resolve, e a validação não emite aviso. Vale para tópicos, projetos, perguntas e checklist. Se a pessoa refaz o tópico e passa de novo pela 2.0.0, o órfão é sobrescrito e **a nota original some de vez**. | Ao validar, devolver ao lugar o órfão cujo id existe hoje (`<id>`, `projeto:<id>`, `pergunta:<id>`, checklist). Regras: só se o valor for válido, sem passar por cima de entrada existente, e removendo-o de `orphaned`. Prototipei isso: os 134 testes de application e infrastructure continuam passando e os cenários A e B recuperam tudo, menos o ritmo. Meu protótipo não cobre `orphaned.subtopics` (subtópicos e entregáveis); inclua. Falta teste de ida e volta. |
| 2 | 🟡 | `validateState.ts:139-144`, `issues.ts:33` | **Plano de área desconhecida é descartado, com aviso dizendo o contrário.** Com `areaPlans.redes`, o plano some do estado. Contraria o ADR 0004 e vai morder na próxima área nova após rollback. | Mensagem exibida: "foi guardado à parte, sem se perder". O valor não existe mais no estado. O teste `importState.test.ts:194-219` só confere o caminho do aviso, não o código nem a mensagem. | Guardar em `orphaned.topics["plano:<área>"]` e restaurar como no item 1, ou criar código de aviso próprio que diga "descartado". |
| 3 | 🟡 | `persistence.ts:89-95` e `193-195`, `safeJson.ts:4` | **Estado acima de 1 MB grava, mas não abre.** A carga usa o limite da importação. **Já existia na 2.0.0.** As áreas tornam mais provável: com tudo marcado, a nota média que estoura caiu de cerca de 13 KB (77 tópicos) para 3,4 KB (260 tópicos). | 1.088.385 bytes: gravou sem erro; ao recarregar, 0 tópicos e aviso `v2-corrompida`. A importação do próprio export também é recusada (`muito_grande`). Perde dado, mas exige perto de 1 MB de anotações; por isso 🟡. | Na carga, no backup e no evento `storage`, usar limite maior que o da importação (`parseJsonSafe` já aceita `maxBytes`). Subir também o da importação. |
| 4 | 🟡 | `weeklyPlan.test.ts` | **Nenhum teste cobre a mudança feita em `weeklyPlan.ts` (ordem por fase com prefixo) nem o foco por trilha.** | Reintroduzi o `phaseNum` antigo, que dá `NaN` em `be-fase-3`. Todos os planos das três áreas mudaram (33 de 33 em cada) e houve 42 a 49 inversões de fase por área; **52 de 52 testes passaram**. Ignorar `trackFocus` também passa 52 de 52. | Por área: sem foco, a fase nunca diminui ao longo do plano. Com foco numa trilha tardia, ela aparece antes do que sem foco. |
| 5 | 🟡 | `areas.test.ts:17-18` e `28-31` | **As variáveis de ambiente mascaram falha.** Basta `AREA_PARTIAL=1` herdado do shell. | Com `ciber` sem nenhuma pergunta: estrito falha; com `AREA_PARTIAL=1`, 23 de 23 passam. `AREA=ciberr` (erro de digitação) roda só 2 testes e fica verde. | Falhar se `AREA` não for área válida e se `AREA_PARTIAL` vier sem `AREA`. Limpar as duas (e `CONTENT_PARTIAL`) no script `check`. |
| 6 | 🟡 | `areas.test.ts:133-156`, `189-191`, `211` | **Mínimos fáceis de burlar.** Texto só precisa ter mais de 0 caractere, e os números são menores que os do guia 09 (33/2/70 contra 36/3/75). Nada fixa o total de tópicos ou horas das áreas novas; Hardware fixa 77 e 1484 h. | Troquei resumo, porquê, desafio, prompt, domínio, autoavaliação e subtópicos por `"x"` em todas as áreas novas: os testes de tópicos passaram. | Tamanho mínimo por campo, subtópicos sem texto repetido, números do guia e totais por área fixados. |
| 7 | 🟡 | `validateState.ts:77` | **Foco em trilha inexistente (`be-inexistente`) não tem teste.** O código está certo; falta a prova. | Removi `trackIds.has(v)`: 134 de 134 passam. | Um caso com trilha de prefixo certo que não existe. |
| 8 | 🟡 | `importState.ts:28-36`, `DataPanel.tsx:54-91` (tela fora do escopo) | **Importar um arquivo só de Hardware ou "Trazer progresso da versão anterior" apaga as outras três áreas sem dizer isso.** A regra de substituir é do ADR 0008, mas o impacto cresceu e o ADR 0010 não trata. Há backup de um nível. | v1 importada: 0 tópicos das áreas novas, nenhum aviso sobre isso, e o resumo não separa por área. | Na prévia, listar o que se perde por área. A tela de zerar já diz "Em todos os roadmaps". |
| 9 | ⚪ | `scripts/check-links.mjs:23-25` e `81` | Caminho errado dá falso sucesso. | `src/content/areas/nao-existe`: "0 URLs", saída 0. | Sair com erro quando houver alvo e 0 URLs. |
| 10 | ⚪ | `hashRoute.ts:48-50` | `#hardware-inicio` e `#backend-inicio` caem na escolha de roadmap. | `parseHash` devolve `escolha`. | Aceitar como sinônimo de `#<área>`. |
| 11 | ⚪ | ADR 0010, linha 18 | "Criar a pasta, registrar e definir o tema" não basta para uma área nova. | Também exige `domain/ids.ts`, o tipo `QuestionCategory`, `SPECS` do teste, `linkPolicy.ts`, `HomeView.tsx`, `identity.ts` e `AreaArt.tsx`. | Completar a lista. |
| 12 | ⚪ | ADR 0010, linha 20; `docs/RUNBOOK.md` §6 | O ADR diz que o progresso "não some", mas não que ele não reaparece (item 1). O RUNBOOK trata rollback como neutro para o progresso. | Leitura e item 1. | Atualizar ambos depois da correção. |

### Só suspeita
- 🟡 **Teste intermitente:** `migrateV1.test.ts:255` e `importState.test.ts:119` importam `@/content` dentro do teste, com limite de 5 s. Na primeira execução (cache frio, máquina carregada) os dois estouraram, com 5,06 s e 5,08 s. Não se repetiu em 3 execuções seguintes. O mesmo padrão está em `weeklyPlan.test.ts:118`, `search.test.ts:77` e `importState.test.ts:155`. Um import estático no topo resolve.
- ⚪ **Prefixo não identifica a área com segurança:** o tópico de Hardware `ia-como-copiloto-de-engenharia` começa com `ia-`. Hoje nada quebra, porque a rota usa o dono do id. Vale um comentário em `AREA_PREFIX`.
- ⚪ **Ids publicados das áreas novas não estão congelados:** renomear um depois de publicar manda progresso para `orphaned`. Uma lista versionada dos ids publicados evitaria isso.

## O `weeklyPlan.test.ts` novo prova o que diz?
**Em parte.** Os 8 testes passam na minha cópia.
- **Prova:** o conjunto exato de tópicos do escopo essencial e as horas. Deixar de puxar pré-requisito derruba 3 testes.
- **Pré-requisito antes:** retirar a ordenação topológica derruba só Hardware. Nas áreas novas a ordem do blueprint já garante isso, então ali a checagem não exercita o algoritmo.
- **Não prova:** ordem por fase nem foco (item 4). O conteúdo real só é testado no escopo essencial, sem progresso.
- `if (lastWeek.has(pre))` na linha 136 pode virar asserção direta, já que a igualdade da linha 149 garante a presença.

## Conferido e certo
- **Links antigos:** dos 355 hashes da 2.0.0, só `#inicio` muda de destino, como o ADR prevê. Os 962 links de detalhe atuais abrem a área certa e voltam iguais; o maior tem 52 caracteres (limite 120).
- **Ids:** os de Hardware são idênticos aos da 2.0.0, e nenhum id se repete entre áreas.
- **Migração da v1:** igual à 2.0.0 nas 10 fixtures com JSON válido.
- **Plano de Hardware:** igual à 2.0.0 em 162 combinações de escopo, foco, ritmo e progresso.
- **Plano nas quatro áreas:** nenhuma violação de pré-requisito, e o progresso de uma área não altera o plano de outra.
- **Foco salvo:** toda trilha de toda área sobrevive à recarga.
- **`areaPlans` malicioso:** `__proto__` e `constructor` são descartados sem poluir o protótipo; array, `null` e tipos errados viram padrão com aviso.
- **Contagens:** início da área e plano usam só a área ativa; "Continuar" na escolha considera o site inteiro, de propósito.

## 4. Não conferido
- Navegador real: o cenário das duas abas foi simulado em jsdom, com a aba antiga reproduzida pelo código da 2.0.0.
- `npm run build`, e2e, iframe e subcaminho; lint (`biome`).
- Links na rede e correção técnica dos textos.
- `verify-legacy-map.mjs`: não rodou na minha cópia porque faltou a pasta `referencias/`.
- `src/components` e `src/app`: só os trechos que usam este escopo, e podem ter mudado desde então.
- Contraste das cores: vi que o teste percorre todas as áreas, mas não avaliei a qualidade dele.
