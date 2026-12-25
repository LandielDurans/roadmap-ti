# Auditoria de conteúdo: área Back-end (Java e IA)

## 1. Escopo auditado

Li por inteiro todos os arquivos de `src/content/areas/backend/`: blueprint, phases, tracks, area, categories, domains, index, `topics/be-fase-00` a `09`, projects, questions, glossary, roles e checklist. Li também os docs 09 e 10 do pipeline. Não alterei nada no projeto.

Os caminhos abaixo são relativos a essa pasta. "Fonte" é a documentação oficial que abri em 25/12/2026. "Repo" é o que se confirma lendo os próprios arquivos.

## 2. Achados

### 🔴 Ensina errado

| # | Onde | Problema | Evidência | Correção sugerida |
|---|---|---|---|---|
| 1 | `topics/be-fase-07.ts:28` | "regra `deny` (como `Read(./.env)`), hook e proteção de branch **valem sempre**". É falso para `Read(...)`, e o item ensina justamente o que é garantia. O aluno conclui que o segredo está protegido. | Fonte, code.claude.com/docs/en/permissions, aviso em "Read and Edit": a regra vale para as ferramentas de arquivo e para comandos Bash reconhecidos (`cat`, `head`, `sed`). `grep -r` na pasta, ou um script Python/Node que abre o arquivo, ainda lê o conteúdo negado. | "...o modelo costuma seguir a linha do `CLAUDE.md`; regra `deny`, hook e proteção de branch são aplicados pela ferramenta. Mesmo assim, `Read(./.env)` não cobre um `grep -r` nem um script que abra o arquivo: para segredo, ligue o sandbox e não deixe credencial real na pasta do projeto." Em `:111`, diga também que a regra `deny` cobre as ferramentas de edição, não todo processo iniciado pelo Bash. |

O nº 1 é 🔴 por ser uma garantia de segurança falsa. A correção é de uma frase.

### 🟡 Impreciso ou lacuna, confirmado em fonte oficial

| # | Onde | Problema | Evidência | Correção sugerida |
|---|---|---|---|---|
| 2 | `topics/be-fase-03.ts:558` (também `:478`) | "esse script tem de ser configurado para rodar fora de transação". No Flyway, que o tópico cita como ferramenta, falta o ajuste que importa. | Fonte, Redgate: o Flyway detecta sozinho o comando não transacional. O que atrapalha `CREATE INDEX CONCURRENTLY` é a trava transacional do próprio Flyway, que pede `flyway.postgresql.transactional.lock=false`. No Spring Boot é `spring.flyway.postgresql.transactional-lock`. | "No Flyway, deixe o comando sozinho no arquivo e use `spring.flyway.postgresql.transactional-lock=false`, porque a trava padrão conflita com ele. No Liquibase, marque o changeset com `runInTransaction:false`." (Liquibase: de memória, conferir.) |
| 3 | `topics/be-fase-02.ts:691` (também `:711` e `topics/be-fase-06.ts:28`) | "G1 como padrão equilibrado", sem a exceção que atinge os contêineres de 512 MB usados no conteúdo. | Fonte, JEP 523 e guia de GC do JDK 25: até o Java 26, com menos de 2 CPUs ou menos de 1792 MB, a JVM escolhe o **Serial**. G1 em todo ambiente só a partir do Java 27. | Acrescentar: "Até o Java 26, com menos de 2 CPUs ou menos de 1792 MB a JVM escolhe o Serial; confira com `-Xlog:gc` e fixe o coletor de propósito." |
| 4 | `topics/be-fase-06.ts:546` | "campo inventado some calado ou falha só em produção". Não é o comportamento padrão do `kubectl apply`. | Fonte, referência do kubectl: `--validate` tem padrão `strict` e falha com campo desconhecido. Some calado só com `ignore`. Em chamada direta à API, o padrão é aviso (`Warn`). | "...`kubectl apply --dry-run=server` acusa campo inexistente antes de aplicar. Desconfie de ferramenta que envia com validação desligada ou que só mostra aviso." |
| 5 | `topics/be-fase-08.ts:16` e `:28` | Manda escolher o modelo por "dimensões" e criar HNSW ou IVFFlat, mas não diz que o índice tem limite. | Fonte, README do pgvector: índice de `vector` até 2.000 dimensões, `halfvec` até 4.000. A doc do Spring AI repete os 2.000. | Em `:28`: "Índice de `vector` vai até 2.000 dimensões; acima disso use `halfvec` (até 4.000) ou peça menos dimensões ao modelo." |
| 6 | `questions.ts:284-298` | "Explique os níveis de isolamento": a resposta traz três níveis. Faltam Read Uncommitted, leitura fantasma e o erro que o Repeatable Read dá em atualização concorrente. É a cobrança clássica da pergunta. | Fonte, PostgreSQL 13.2: Read Uncommitted se comporta como Read Committed. Repeatable Read impede fantasma e aborta com "could not serialize access due to concurrent update". | Abrir com: "O padrão SQL define quatro; no PostgreSQL, Read Uncommitted se comporta como Read Committed." No 2º parágrafo: "Também impede leitura fantasma e, se outra transação alterou a linha que eu quero atualizar, a minha é cancelada e precisa ser refeita." |
| 7 | `topics/be-fase-06.ts:207`, `projects.ts:240-243` | Pede que o pipeline implante em "um contêiner local" ou no kind, e lembra que repositório público tem CI incluída. Não explica que o runner hospedado não alcança a máquina do aluno. A saída óbvia, um runner próprio em repositório público, é insegura. O conteúdo não menciona runner próprio em lugar nenhum. | Fonte, GitHub "Secure use": runner próprio "should almost never be used for public repositories". | "O runner do GitHub não enxerga a sua máquina. Suba o kind dentro do próprio job, faça o ambiente buscar a imagem nova (pull) ou use runner próprio só em repositório privado." |
| 8 | `topics/be-fase-05.ts:376` e `:447`, `projects.ts:192-195` | O outbox com `SKIP LOCKED` em duas instâncias não avisa que a ordem por pedido se perde. O P04 afirma que a chave "mantém a ordem", mas ela só preserva a ordem de publicação. `questions.ts:433` avisa; o tópico e o projeto, não. | Repo, mais fonte: PostgreSQL diz que `SKIP LOCKED` dá visão inconsistente. A doc do Spring Kafka diz que tópico de retry perde a ordem, o que `be-fase-05.ts:151` já ensina. | Em `:376`: "duas instâncias com `SKIP LOCKED` podem publicar eventos do mesmo pedido fora de ordem; se a ordem importa, use um publicador só ou divida por agregado". No P04: "a chave mantém a ordem se o publicador respeitar a ordem do pedido e a nova tentativa bloquear a partição". |

### 🟡 Ordem pedagógica e lacunas, confirmado no repo

| # | Onde | Problema | Correção sugerida |
|---|---|---|---|
| 9 | `topics/be-fase-03.ts:48,163,383,487,602`, `topics/be-fase-04.ts:515,626`, `topics/be-fase-05.ts:165` | Contêiner é ferramenta obrigatória da Fase 3 à 5, mas `be-docker-para-java` só vem na Fase 6 (`blueprint.ts:372`). Antes disso há só uma ferramenta citada em `be-fase-00.ts:263`. | Subtópico curto na Fase 0 ou no primeiro tópico da Fase 3: instalar, `docker run` do PostgreSQL com porta e volume, `docker compose up`, logs e remoção. Imagem e Dockerfile seguem na Fase 6. |
| 10 | `topics/be-fase-01.ts:277,318,391,424,768` | A Fase 1 exige testes com JUnit e `assertThrows`. Build e JUnit só chegam na Fase 2 (`be-fase-02.ts:232`). O aluno não tem como rodar os testes. | No primeiro tópico que pede teste: "crie o projeto pela IDE com JUnit incluído; o porquê do build vem na Fase 2", com um exemplo mínimo. Ou trocar por um `main` de verificação na Fase 1. |
| 11 | `phases.ts:31` e `:46`, `projects.ts:9-22,46` | P01 é marco das Fases 1 **e** 2, mas exige Maven/Gradle, JUnit e Jackson (Fase 2) e CI (Fase 6). Quem termina a Fase 1 não consegue fechá-lo. | Manter como marco só da Fase 2, ou dividir em etapa 1 (domínio e terminal) e etapa 2 (build, testes, JSON). Dar um workflow de CI pronto e mínimo. |
| 12 | `phases.ts:121`, `projects.ts:285-289,311-322` | P06 é marco da Fase 7, mas exige conjunto de avaliação, comparação de prompts e orçamento, que são da Fase 8 (`extraTopicIds` já aponta para lá). | Mover o marco para a Fase 8, ou deixar esses itens como segunda etapa. |
| 13 | `projects.ts:309` | A entrega expõe "confiança" sem dizer de onde ela sai. O caminho natural, pedir uma nota ao modelo, dá um número sem calibração, e o conteúdo não alerta. | "...expõe resultado, sinal de dúvida (regra sua: categoria `OUTRO`, trecho não encontrado no texto, campo não informado) e situação de revisão; se usar nota do modelo, compare com o acerto no conjunto rotulado." |
| 14 | `topics/be-fase-04.ts:98` e `:261` | O desafio pede container de DI por reflexão e o tópico seguinte pede anotação própria. Reflexão e criação de anotação não são ensinadas em nenhum tópico das Fases 0 a 4. | Subtópico em `be-java-moderno`: "Anotações e reflexão: `@Retention`, `@Target`, ler anotação e chamar construtor em tempo de execução; é assim que Spring, JPA e JUnit funcionam". |
| 15 | `projects.ts:118` e outbox (`be-fase-05.ts:447`) | O P02 exige tarefa agendada sem duplicidade em duas instâncias, e o outbox precisa de varredura periódica. `@Scheduled`, trava entre instâncias e Spring Batch não aparecem em nenhum tópico. | Subtópico na Fase 4 ou 5: "`@Scheduled` roda em todas as instâncias; use trava no banco (`FOR UPDATE SKIP LOCKED`, advisory lock ou ShedLock) e tarefa idempotente; Spring Batch para volume com reinício". |

### ⚪ Melhorias

| # | Onde | Ponto | Sugestão |
|---|---|---|---|
| 16 | `topics/be-fase-02.ts:592` e `:634` | Está certo hoje (JEP 533, prévia no Java 27). O JEP 543, já "Integrated", torna a API definitiva no Java 28. | "em prévia até o Java 27; definitiva no Java 28 (JEP 543)". Trocar o link quando a versão 28 sair. |
| 17 | `topics/be-fase-07.ts:257` × `:333` | O domínio pede "todos os motivos de parada", mas a lista omite `stop_sequence` e `schema_enforcement_failed` (este só aparece em `:372`). | Incluir os dois ou trocar "todos" por "os documentados". |
| 18 | `topics/be-fase-07.ts:487` | `requiresConfirmation` existe desde o Spring AI **2.1**. A frase só fala em "versão 2", e a linha 2.0.x segue ativa. | "`requiresConfirmation` (desde a 2.1)". |
| 19 | `topics/be-fase-05.ts:612` | No JDK 13 ou superior, o README do BlockHound manda usar `-XX:+AllowRedefinitionToAddDeleteMethods`. | Citar a opção no item. |
| 20 | `topics/be-fase-04.ts:169` | `spring-boot-starter-web` está descontinuado em favor de `spring-boot-starter-webmvc`. | Escrever o nome atual. |
| 21 | `topics/be-fase-04.ts:466` | "`Page` faz uma contagem total a cada página": o Spring Data omite a contagem quando deduz o total pelo tamanho do resultado. | "faz, em geral, uma contagem total por página". |
| 22 | `topics/be-fase-01.ts:485` | `ConcurrentModificationException` é "best-effort" no Javadoc; não é garantida. | "costuma lançar (não é garantido)". |
| 23 | `topics/be-fase-03.ts:349,365,428` | `save` e `@EntityGraph` são do Spring Data, que só vem na Fase 4. Em JPA puro são `persist`/`merge` e `EntityGraph`. | Trocar os nomes ou avisar "no Spring Data, `save`". |
| 24 | `phases.ts:59` | "migrações versionadas e reversíveis" conflita com `be-fase-03.ts:482`, que ensina migração corretiva em vez de desfazer. | "versionadas e compatíveis com a versão anterior da aplicação". |
| 25 | `topics/be-fase-01.ts:469,477,485` | Usa `Comparator.comparing`, `computeIfAbsent` e `removeIf` antes do tópico de lambdas. | Uma linha explicando `x -> ...` e apontando para o tópico seguinte. |
| 26 | `topics/be-fase-00.ts:152` | JShell na Fase 0, antes da instalação do JDK (Fase 1). | Citar a instalação ou mover. |
| 27 | `topics/be-fase-04.ts:219`, `topics/be-fase-05.ts:288,335,567,678`, `projects.ts:125,159` | Exigem assunto posterior: chave de idempotência antes do Spring Data; k6, Grafana e Micrometer antes da Fase 6; análise de ameaças no P03 (Fase 4) antes do tópico da Fase 6. | Marcar como "adiantado, com roteiro mínimo" ou reordenar. |
| 28 | Pares de selfCheck | Mesma pergunta em dois lugares: OFFSET (`03:221` / `05:581`), avalanche de cache (`03:658` / `05:586`), renomear coluna (`03:551` / `06:227`), segredo no Git (`00:428` / `09:104`), POST com timeout (`00:550` / `05:349`), saída 137 (`02:773` / `06:104` / `questions.ts:480`). | Na segunda ocorrência, trocar por um cenário que aprofunde. |

## 3. Veredito

🔴 **Bloqueado até corrigir o nº 1**, que é uma frase em `be-fase-07.ts:28` e um ajuste em `:111`. Com isso corrigido, passa a 🟡 **aprovado com ressalvas**.

Antes de publicar, eu priorizaria:
- **2, 3 e 7:** quem seguir o texto pode travar na prática ou abrir uma brecha.
- **9 a 12:** o aluno chega a um marco que ainda não consegue cumprir.

## 4. Não conferido

- **Afirmações sem fonte aberta:** conferi em fonte só o que me pareceu suspeito. O restante (HTTP, OAuth/JWT, CSRF, sondas do Kubernetes, algoritmos, trilhas, carreira) li e achei coerente pelo meu conhecimento, sem abrir a fonte de cada frase.
- **Execução:** não rodei desafios, projetos nem prompts. A única execução foi no rascunho: o SDK Java 3.27.0 deriva o esquema de um `record` como o texto diz, sem chamar a API.
- **Flyway com `CONCURRENTLY` (nº 2):** confirmado na documentação, não reproduzido num banco.
- **BlockHound (nº 19):** o README manda usar a opção; não testei em JDK recente.
- **LangChain4j, Resilience4j e DJL:** do Resilience4j conferi só a ordem dos decoradores, e do DJL só a segurança do `Predictor` entre threads. Não conferi o uso dos AI Services do LangChain4j.
- **Pontos só de memória:** a sintaxe do Liquibase (nº 2) e o ShedLock (nº 15).
- **Fora do escopo:** qualidade dos livros e cursos indicados, preços e carga horária estimada.
