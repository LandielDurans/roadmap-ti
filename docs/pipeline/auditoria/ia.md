# Auditoria de conteúdo: área IA e Claude

## 1. Escopo auditado

Li por inteiro, sem alterar nada, `src/content/areas/ia/**`. Só `topics/index.ts` não foi aberto. Comparei com `docs/pipeline/09-guia-conteudo-areas.md` e com IA-A/IA-B de `docs/pipeline/10-tarefas-executores.md`.

Conferi contra platform.claude.com, code.claude.com, support.claude.com, claude.com/docs, modelcontextprotocol.io e a skill `claude-api`. Também usei as docs do Neo4j, do GraphRAG (site e README), do PostgreSQL, OWASP 2026 e a ficha do PL 2338 na Câmara. As consultas foram feitas em 25/12/2026.

Caminhos abaixo relativos a `src/content/areas/ia/`.

**Nenhum 🔴 confirmado.** Os itens 1 e 2 são os mais próximos: o leitor sai achando que o Claude pede licença quando não pede. Eu os corrigiria primeiro.

## 2. Achados

### 🟡 Impreciso ou lacuna (confirmado na fonte, salvo indicação)

| # | Onde | Problema | Evidência | Correção sugerida |
|---|---|---|---|---|
| 1 | `topics/ia-fase-03.ts:28` | "manual (`default`, pergunta antes de agir)" faz crer que a sessão começa perguntando. Nada diz que ela começa em `auto`. `Shift+Tab` também não passa por todos os modos. | code.claude.com/docs/en/permission-modes: desde a v2.1.283, sessões no terminal e no VS Code começam em `auto`; `claude -p` e o SDK começam em `default`; `dontAsk` "never appears in the cycle". | "Modos de permissão: hoje a sessão interativa costuma começar em `auto` (um classificador avalia as ações, sem perguntar a você); o manual, cujo valor de configuração é `default`, pergunta antes de agir; `acceptEdits` aceita edições; `plan` pesquisa e propõe; `dontAsk` nega o que não foi liberado; `bypassPermissions` só em ambiente isolado. Veja o modo na barra de status, alterne com `Shift+Tab` (`dontAsk` só por `--permission-mode`) e fixe o inicial em `permissions.defaultMode`" |
| 2 | `topics/ia-fase-03.ts:173` | "Modo de plano (`/plan` ou `Shift+Tab`): pesquisa e propõe **sem editar arquivos até você aprovar**". Não vale sempre. | Mesma página, "Plan in a sidebar" (v2.1.346+, tela cheia, 110 colunas ou mais): `/plan` abre um painel e mantém o modo atual; "Claude can take any action your current mode allows, including edits, while it plans". No modo de plano, um comando de shell também pode alterar arquivos. | "Modo de plano (`claude --permission-mode plan` ou `Shift+Tab`): as ferramentas de edição ficam bloqueadas até você aprovar, mas um comando de terminal ainda pode alterar arquivo. Em terminal largo e tela cheia, `/plan` pode abrir só um painel lateral e manter o modo atual, inclusive `auto`: confira a barra de status" |
| 3 | `topics/ia-fase-02.ts:686` | Recomenda "aprovação manual" no Cowork sem dizer que ela não é o padrão. | claude.com/docs/cowork/safety: em Pro, Max, Ultra e Team, "new conversations usually start in Auto"; em Enterprise, Manual. | Acrescentar: "a conversa costuma começar no modo automático; troque para Manual antes de tarefa com arquivo sensível, envio ou compra" |
| 4 | `topics/ia-fase-02.ts:428` (e `:527`) | Chat anônimo serve "para testar um prompt **sem influência do que o Claude já sabe de você**". As instruções da conta continuam valendo, então o teste sai contaminado. | support.claude.com 12260368: Claude acessa "custom styles, personal preferences" no chat anônimo? "Yes". | "não usa a memória nem entra no histórico; as instruções da sua conta continuam valendo, então, para testar um prompt limpo, esvazie-as antes" |
| 5 | `topics/ia-fase-02.ts:424` | "Projetos têm memória própria" sugere isolamento. Por padrão há troca nos dois sentidos, o que importa para privacidade. | support 11817273: o projeto usa também a memória da conta, e a memória do projeto pode ser citada fora dele. Para separar, desligar "Use account memory". | "cada Projeto tem memória própria, mas por padrão ela conversa com a memória da conta nos dois sentidos; para isolar um cliente, desligue `Use account memory` na página do Projeto" |
| 6 | `topics/ia-fase-04.ts:165` | A lista de `stop_reason` omite `pause_turn`, `stop_sequence` e `schema_enforcement_failed` (este só aparece em `:309`). A linha 449 ensina ferramentas do servidor, que geram `pause_turn`. | "Handling stop reasons": tratar `pause_turn` "in any agent loop that uses server tools"; reenviar o conteúdo do assistente para continuar. | Acrescentar: "`pause_turn` pausou uma ferramenta do servidor (devolva o conteúdo e chame de novo); `stop_sequence` bateu na sequência que você definiu; `schema_enforcement_failed` não cumpriu o esquema (descarte)" |
| 7 | `topics/ia-fase-04.ts:157` e `:555` | "decida quando resumir ou cortar" e "devolver sem alteração" não avisam que, nos modelos atuais, cortar mensagem antiga ou mudar `system`/`tools` invalida o raciocínio posterior. O aluno segue a dica e recebe 400. | "Preserved thinking: prefix checks": 400 em Fable 5.2, Opus 5.6 e Sonnet 5.6; "possible 400" em Fable 5.1, Opus 5.5, Sonnet 5.5 e Haiku 5.5. Claude Code tratam isso sozinhos; o Agent SDK também, se o system prompt não mudar. | Em `:555`: "trate o histórico como só de acréscimo: nos modelos atuais, mudar `system`, ferramentas ou mensagem antiga invalida os blocos seguintes e pode dar erro 400; para encolher, use a compactação ou a edição de contexto da API, ou retire os blocos `thinking` das voltas mantidas". Em `:157`, apontar para esse tópico |
| 8 | `topics/ia-fase-00.ts:263`; `glossary.ts:25`, `:757` | "nem todo modelo aceita esses parâmetros" está aquém da realidade. | "Migrating to 2026-10-21": `temperature`, `top_p` ou `top_k` dá 400 em qualquer modelo, mesmo no valor padrão. É a versão enviada por padrão pelos SDKs atuais. | "na versão atual da API do Claude eles não são mais aceitos (a requisição dá erro), e o controle passou a ser o esforço; em modelos abertos e outros fornecedores ainda existem". Explicar também: "top-k limita o sorteio aos k mais prováveis; top-p, aos que somam a probabilidade p" |
| 9 | `topics/ia-fase-07.ts:360-401`; `projects.ts:311` | Falta o fato que mais pesa na escolha: a biblioteca `graphrag` está em manutenção. É grave para uma área cujo foco é GraphRAG. | README de github.com/microsoft/graphrag: "largely in maintenance mode, and won't be accepting new PRs or implementing new features"; seguem só correções e CVEs. | Em `tools` e em "Custo e variantes": "a Microsoft mantém a biblioteca só com correções; use-a para aprender o método e comparar, e pese isso antes de adotá-la em produção" |
| 10 | `topics/ia-fase-07.ts:393`; `questions.ts:442`, `:444` | Atualização incremental aparece só como vantagem do LightRAG. As perguntas cobram atualização do índice e efeito do nível de comunidade, que o tópico não ensina. | CLI do GraphRAG: comando `update` e métodos `standard-update`/`fast-update`. "Global search": níveis baixos dão resposta mais completa e gastam mais. | Novo subtópico: "Atualizar e escolher nível: `graphrag update` inclui documentos novos sem reindexar tudo, mas confira duplicatas e relatórios afetados; na busca global, nível mais detalhado cobre mais e custa mais, então meça dois níveis" |
| 11 | `topics/ia-fase-05.ts:259` | "o `ts_rank` do PostgreSQL ordena por frequência **e proximidade**". | PostgreSQL 12.3: `ts_rank` usa frequência; `ts_rank_cd` considera proximidade; nenhuma usa informação global. | "o `ts_rank` ordena pela frequência dos termos e o `ts_rank_cd` considera também a proximidade; nenhum é BM25, porque não levam em conta a raridade do termo no acervo" |
| 12 | `glossary.ts:354` | HNSW "Troca um pouco de **precisão**". A perda é de revocação; contradiz "Precisão" (`glossary.ts:578`) e o tópico, que fala em recall. | Contradição interna; é a definição de busca aproximada. | "Troca um pouco de revocação (pode deixar de achar um vizinho) e mais memória por muita velocidade." |
| 13 | `topics/ia-fase-03.ts:407`; `glossary.ts:740` | "ele não sabe nada do que foi conversado" / "só sabe o que veio no briefing". Há exceção, ligada por padrão. Isso afeta "revisão sem viés": uma bifurcação herda o viés. | cc/sub-agents: um fork herda a conversa inteira e o Claude pode iniciá-lo sozinho; os demais recebem também `CLAUDE.md` e estado do Git (Explore e Plan não). | "Começa sem o histórico: recebe o briefing e, em geral, o `CLAUDE.md`. A exceção é a bifurcação (fork), que herda toda a conversa; para revisão independente, peça um subagente comum" |
| 14 | `blueprint.ts:617-625`; `projects.ts:317-320` | O projeto `ia-p07` está na fase 8, mas exige `ia-seguranca-de-llms` e `ia-evals`, ambos da fase 9. | `blueprint.ts:469-485`. | Pôr `phaseIds: ["ia-fase-8", "ia-fase-9"]`, ou levar segurança para antes de MCP (seus pré-requisitos são das fases 4 e 6) |
| 15 | `topics/ia-fase-00.ts:283-284`, `:347`, `:351` | O desafio manda contar tokens, mas as ferramentas citadas exigem código (`count_tokens`, `transformers`). A fase 0 é para quem não programa. | Leitura do tópico. | Em `tools`: "Página de tokenizador sem código, como o Tokenizer Playground no Hugging Face (`https://huggingface.co/spaces/Xenova/the-tokenizer-playground`, abre com HTTP 200); a contagem vale para aquele modelo e serve de aproximação". Conferir a lista de domínios permitidos |
| 16 | `topics/ia-fase-06.ts:526` | Prompt do juiz: (a) aceita status `desconhecido`, mas o veredito não diz o que fazer com ele; (b) pede JSON só no texto, contra `ia-saidas-estruturadas`. | Leitura do prompt. | Acrescentar `inconclusivo`: "é `inconclusivo` se não houver falha, mas houver `desconhecido`; esses casos vão para revisão humana". Na estratégia: "na API, imponha o formato com `output_config.format`" |
| 17 | `ai.prompt` em geral | Só 5 dos 56 prompts têm critério de pronto explícito: `ia-fase-01.ts:76`, `ia-fase-02.ts:346`, `ia-fase-03.ts:92` e `:364`, `ia-fase-04.ts:231`. O próprio curso ensina isso em `ia-anatomia-de-um-prompt`. | Contagem por script e leitura. O resto é bom: entrada delimitada, regra contra invenção, formato. Não é defeito de cada prompt, é incoerência da vitrine. | Acrescentar uma linha verificável, ao menos nas fases 0 a 2 e 5 a 8. Ex. (`ia-fase-05.ts:95`): "Pronto quando: há 20 perguntas, cada uma com id e frase copiada, e as 4 sem resposta estão marcadas `nenhum`" |
| 18 | `questions.ts:139` | A resposta cita Haiku, Sonnet e Opus e diz "Podem existir outras linhas". Omite Fable, a mais capaz de acesso amplo, já ensinada em `ia-fase-02.ts:12`. | Models overview. | "...Opus atende trabalho complexo e longo; Fable é a linha mais capaz de acesso amplo, para quando o Opus não basta. Nomes, limites e preços mudam..." |

### ⚪ Melhoria

| # | Onde | Sugestão |
|---|---|---|
| 19 | `topics/ia-fase-03.ts:313` | Citar `--bare` para CI. Sem ele, `claude -p` roda os hooks e conecta os MCP do repositório sem pedir confiança (cc/headless). |
| 20 | `topics/ia-fase-03.ts:36` | Avisar que `/rewind` em geral não desfaz o que um subagente editou (cc/checkpointing). |
| 21 | `topics/ia-fase-03.ts:153` | Dizer que, sem `CLAUDE.md`, o Claude Code lê `AGENTS.md` (v2.1.277+). |
| 22 | `topics/ia-fase-02.ts:146` | Descrever a versão nova de Projetos (beta): uma conversa única que se divide em tarefas paralelas na nuvem. Contas Pro, Max e Ultra já estão sendo migradas. |
| 23 | `topics/ia-fase-02.ts:534-545` | Faltam os passos de quem não programa: escrever `skill.md`, compactar a pasta em ZIP, enviar, ativar e testar. Hoje só há "envio em ZIP" numa nota de link. |
| 24 | `topics/ia-fase-07.ts:143` | Dar versões: `SEARCH` exige Cypher 25, com índice vetorial desde o Neo4j 2026.01 e textual desde 2026.09. Antes disso, os procedimentos são o caminho certo. |
| 25 | `topics/ia-fase-07.ts:139` | Nomear a sintaxe `SHORTEST`, que substitui `shortestPath()`. |
| 26 | `topics/ia-fase-08.ts:149` | "escopos pessoal e de projeto": são três (local, projeto, usuário), como em `ia-fase-03.ts`. Usar os mesmos nomes. |
| 27 | `topics/ia-fase-04.ts:157`; `questions.ts:45` | "Sem estado" segue certo como padrão; mencionar as threads de mensagens (beta), que guardam a conversa por minutos. |
| 28 | `topics/ia-fase-00.ts:255`; `questions.ts:12` | "os outros tokens": em LLM que gera texto, cada token olha os anteriores. Trocar por "os tokens anteriores". |
| 29 | `topics/ia-fase-00.ts:12` | "Graph RAG" vira "GraphRAG"; explicar API, RAG e agente em poucas palavras na primeira menção. |
| 30 | `topics/ia-fase-06.ts:315` | O prompt pede até 80 palavras; a linha 236 fala em 50 a 100 tokens. Em português, 80 palavras devem passar disso (estimativa minha). Usar "até 50 palavras". |

### Suspeitas verificadas e descartadas

Estes pontos estão corretos:
- a nota da OWASP em `ia-fase-00.ts:443` e a lista de 2026 em `ia-fase-09.ts:159`;
- tool runner em beta, citações incompatíveis com saída estruturada, isolamento da Files API e lotes;
- semântica de `allowed_tools` no Agent SDK e MCP 2026-07-28;
- Neo4j em modo leitura não é controle de acesso;
- "PL 2338 ainda não é lei": a Câmara mostra "Aguardando Deliberação no Plenário", em urgência.

### A área cumpre o pedido do dono?

**Sim, com ajustes.** Uso do Claude e RAG estão bem cobertos: app, Claude Code, API, recuperação híbrida, citações, avaliação. Os erros se concentram em comportamento recente do produto, não em conceito. GraphRAG está bem explicado e honesto sobre quando não usar, mas precisa dos itens 9 e 10. Lacunas aceitáveis: imagem pela API, uso do computador, Claude no Chrome e busca de ferramentas.

## 3. Veredito

🟡 **Aprovado com ressalvas.** Antes de publicar, corrigir 1 a 11 (fato ou comportamento) e 14 (ordem). Os itens 12, 13 e 15 a 18 vêm em seguida; os ⚪ são opcionais.

## 4. Não conferido

- **Nada foi executado:** app do Claude, Claude Code, API, Cypher, GraphRAG e testes do projeto. Tudo vem da documentação.
- **Só de memória, sem reabrir a fonte:** números de artigos (contextual retrieval, multiagentes, "Quando usar grafos em RAG", CaMeL), BM25 no Elasticsearch e SQLite, LightRAG, HippoRAG, fine-tuning e modelos locais.
- **Direito:** artigos da LGPD, Lei 9.610 e AI Act não foram comparados com o texto oficial.
- **Páginas em português:** usei as versões em inglês; as `pt` e `pt-BR` indicadas ao aluno podem estar defasadas.
- **OpenTelemetry GenAI** (`ia-fase-09.ts:305`) não foi verificado.
- **Variação por conta:** itens 1 a 5 dependem de versão, plano e migração gradual.
- **Linhas:** valem para o estado lido hoje; nada está commitado e podem mudar.
