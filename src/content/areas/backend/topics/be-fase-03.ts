import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_03: Topic[] = [
  defineTopic("be-sql-e-modelagem", {
    summary:
      "Desenhar tabelas que impedem dado errado e consultar com SQL: junções, agregação, subconsultas, funções de janela, normalização, chaves e restrições.",
    why: "O banco costuma viver mais que a aplicação, e um modelo ruim cobra por anos: dado repetido que diverge, relatório que não fecha, consulta que nenhum índice salva. Quem conhece SQL resolve no banco, em uma consulta, o que outros fazem trazendo milhares de linhas para a memória. ORM não substitui esse conhecimento: ele gera SQL, e é você quem precisa julgar se o que saiu é bom.",
    subtopics: [
      {
        id: "be-sql-e-modelagem--postgresql-em-conteiner",
        text: "PostgreSQL em contêiner, o mínimo para começar: instalar o Docker e rodar `docker run --name pg -e POSTGRES_PASSWORD=dev -p 127.0.0.1:5432:5432 -v pgdados:/var/lib/postgresql -d postgres` (em imagem até a versão 17, monte em `/var/lib/postgresql/data`). `docker exec -it pg psql -U postgres` entra no banco, `docker logs pg` mostra o erro e `docker rm -f pg` remove o contêiner sem apagar o volume. Num `compose.yaml`, o mesmo sobe com `docker compose up -d`. Imagem e Dockerfile ficam para a Fase 6",
      },
      {
        id: "be-sql-e-modelagem--modelo-relacional",
        text: "Modelo relacional: tabela, linha, coluna, chave primária e estrangeira; relações um para um, um para muitos e muitos para muitos com tabela de associação",
      },
      {
        id: "be-sql-e-modelagem--normalizacao",
        text: "Normalização até a terceira forma normal: cada fato em um lugar só; quando repetir um dado de propósito (como o preço no momento da compra) é o correto",
      },
      {
        id: "be-sql-e-modelagem--restricoes",
        text: "Restrições como última defesa: `NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY` e ação em exclusão; por que validar só na aplicação falha com acesso simultâneo",
      },
      {
        id: "be-sql-e-modelagem--tipos-de-dados",
        text: "Tipos corretos: `numeric` para dinheiro, `timestamptz` para instante, `date` para data de calendário, `text`, `boolean`, `uuid` e colunas `identity`",
      },
      {
        id: "be-sql-e-modelagem--juncoes",
        text: "Junções: `INNER`, `LEFT` e o defeito de filtrar a tabela da direita no `WHERE`, que transforma `LEFT` em `INNER`; linhas multiplicadas por junção com muitos",
      },
      {
        id: "be-sql-e-modelagem--agregacao",
        text: "Agregação: `GROUP BY`, `HAVING`, `COUNT(*)` e `COUNT(coluna)`, `FILTER` e a ordem lógica em que uma consulta é avaliada",
      },
      {
        id: "be-sql-e-modelagem--subconsultas-e-ctes",
        text: "Subconsultas, `EXISTS` e CTE (`WITH`) para dividir uma consulta em etapas com nome, inclusive recursiva para hierarquias",
      },
      {
        id: "be-sql-e-modelagem--nulos",
        text: "`NULL` e a lógica de três valores: comparação com `NULL` não é verdadeira, `IS NULL`, `COALESCE` e a armadilha de `NOT IN` com nulo na lista",
      },
      {
        id: "be-sql-e-modelagem--funcoes-de-janela",
        text: "Funções de janela: `ROW_NUMBER`, `RANK`, `LAG` e soma acumulada com `OVER (PARTITION BY ...)`, sem perder as linhas originais",
      },
    ],
    tools: [
      "PostgreSQL em contêiner para praticar sem sujar a máquina",
      "`psql` e um cliente gráfico como DBeaver ou pgAdmin",
      "Diagrama entidade-relacionamento em Mermaid versionado com o código",
      "Conjunto de dados próprio gerado com `generate_series`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial oficial",
        url: "https://www.postgresql.org/docs/current/tutorial.html",
        free: true,
        lang: "en",
        note: "Curto e completo: tabelas, junções, agregação, transações e janelas.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas",
        url: "https://www.postgresql.org/docs/current/queries.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Khan Academy: introdução ao SQL",
        url: "https://pt.khanacademy.org/computing/computer-programming/sql",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Docker: aprender os conceitos passo a passo",
        url: "https://docs.docker.com/learn/",
        free: true,
        lang: "en",
        note: "Por enquanto bastam instalação, primeiro contêiner, portas e volumes.",
      },
    ],
    ai: {
      strategy:
        "Forneça o esquema completo com restrições e amostra de dados inventados, e peça que a IA declare as suposições antes da consulta. Confira o resultado com uma contagem independente: consulta com junção errada devolve um número plausível e errado. Nunca execute alteração sugerida sem rodar antes o `SELECT` com o mesmo filtro.",
      prompt:
        "Atue como especialista em SQL e modelagem no PostgreSQL. Esquema:\n\n```sql\n[cole os CREATE TABLE com chaves e restrições]\n```\n\nPergunta de negócio: [descreva em português, dizendo o que conta como uma linha do resultado]. Tarefa: escreva a consulta e prove que está certa. Regras: (1) antes do SQL, liste suposições sobre nulos, repetidos e intervalo de datas e pergunte o que for ambíguo; (2) divida em etapas com `WITH` e explique cada uma em uma frase; (3) aponte se alguma junção pode multiplicar linhas; (4) crie de 5 a 8 linhas de dados de teste que incluam um caso-limite e mostre o resultado esperado calculado à mão; (5) sugira uma segunda consulta independente para conferir o total; (6) se o esquema permitir dado inconsistente, diga qual restrição falta.",
    },
    challenge:
      "Modele o banco de uma clínica: pacientes, profissionais, agendas, consultas com status e pagamentos. Escreva o diagrama, os `CREATE TABLE` com restrições que impeçam pagamento negativo e consulta sem paciente, e uma carga de pelo menos 50 mil linhas com `generate_series`. Responda com SQL: faturamento mensal com acumulado, pacientes sem retorno, taxa de faltas por profissional e as três consultas mais caras de cada mês. Para cada consulta, entregue uma verificação independente do resultado.",
    mastery: [
      "Desenha um modelo normalizado a partir de um texto e justifica cada tabela.",
      "Escreve restrições que o banco garante mesmo com defeito na aplicação.",
      "Percebe quando uma junção multiplicou linhas e corrige sem usar `DISTINCT` como remendo.",
      "Resolve um ranking por grupo com função de janela.",
      "Explica o resultado de uma consulta que envolve `NULL`.",
    ],
    selfCheck: [
      {
        question:
          "A aplicação consulta se o e-mail existe e, se não existir, insere. Por que ainda precisa de `UNIQUE`?",
        answer:
          "Porque duas requisições simultâneas podem consultar antes de qualquer uma inserir, e ambas concluem que o e-mail está livre. Só o banco vê as duas gravações e consegue recusar a segunda. A consulta prévia serve para mensagem amigável; a garantia é da restrição, e a aplicação deve tratar a violação.",
      },
      {
        question:
          "Por que `WHERE id NOT IN (SELECT gerente_id FROM equipe)` pode não devolver nada?",
        answer:
          "Se algum `gerente_id` for `NULL`, a comparação com ele resulta em desconhecido, e o `NOT IN` nunca chega a verdadeiro para linha nenhuma. Use `NOT EXISTS` com a condição de igualdade, que lida corretamente com nulos.",
      },
      {
        question: "Guardar o preço do produto no item do pedido fere a normalização?",
        answer:
          "Não, porque são fatos diferentes: um é o preço atual do produto, outro é o preço cobrado naquela venda. Se o item apenas apontasse para o produto, uma mudança de preço alteraria pedidos antigos. Seria repetição se os dois devessem ser sempre iguais.",
      },
    ],
  }),

  defineTopic("be-postgresql-na-pratica", {
    summary:
      "Fazer o PostgreSQL responder rápido e continuar correto com muitos acessos: índices, leitura de planos, transações, níveis de isolamento, travas e manutenção.",
    why: "A maioria das lentidões de back-end termina no banco, e adivinhar índice costuma piorar a escrita sem melhorar a leitura. Ler um plano de execução transforma opinião em evidência. O mesmo vale para concorrência: com o isolamento padrão, duas transações corretas sozinhas podem, juntas, vender o mesmo assento. Saber o que o banco garante e o que não garante evita defeito que nenhum teste unitário mostra.",
    subtopics: [
      {
        id: "be-postgresql-na-pratica--indices-b-tree",
        text: "Índice B-tree: igualdade, intervalo e ordenação; índice composto, ordem das colunas e por que a primeira coluna pesa mais",
      },
      {
        id: "be-postgresql-na-pratica--indices-especializados",
        text: "Índice parcial, de expressão (`lower(email)`), único, que cobre a consulta com `INCLUDE`, e GIN para `jsonb` e busca textual",
      },
      {
        id: "be-postgresql-na-pratica--custo-dos-indices",
        text: "O custo: cada índice torna a escrita mais lenta e ocupa memória; encontrar os não usados, lembrar que chave estrangeira não cria índice sozinha",
      },
      {
        id: "be-postgresql-na-pratica--explain",
        text: "`EXPLAIN (ANALYZE, BUFFERS)`: varredura sequencial, por índice e por bitmap, tipos de junção, linhas estimadas contra reais e estatísticas desatualizadas",
      },
      {
        id: "be-postgresql-na-pratica--consultas-que-nao-usam-indice",
        text: "Quando o índice é ignorado: função aplicada na coluna, `LIKE '%texto'`, tipo diferente, tabela pequena ou filtro que devolve boa parte das linhas",
      },
      {
        id: "be-postgresql-na-pratica--transacoes-e-mvcc",
        text: "Transações e MVCC (várias versões da linha): leitura não bloqueia escrita, transação longa impede a limpeza e o papel do `VACUUM`",
      },
      {
        id: "be-postgresql-na-pratica--isolamento",
        text: "Isolamento: `READ COMMITTED` como padrão, `REPEATABLE READ` e `SERIALIZABLE`; atualização perdida, escrita enviesada e a obrigação de repetir a transação quando há falha de serialização",
      },
      {
        id: "be-postgresql-na-pratica--travas",
        text: "Travas: `SELECT ... FOR UPDATE`, `SKIP LOCKED` para fila simples, deadlock e trava otimista por coluna de versão",
      },
      {
        id: "be-postgresql-na-pratica--paginacao-e-diagnostico",
        text: "Paginação por chave em vez de `OFFSET` alto; achar consultas caras com `pg_stat_statements` e sessões presas com `pg_stat_activity`",
      },
    ],
    tools: [
      "PostgreSQL em contêiner com volume de dados realista",
      "`psql` com `\\timing` e `EXPLAIN (ANALYZE, BUFFERS)`",
      "Extensão `pg_stat_statements`",
      "`pgbench` para gerar carga",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: índices",
        url: "https://www.postgresql.org/docs/current/indexes.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: usando EXPLAIN",
        url: "https://www.postgresql.org/docs/current/using-explain.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: isolamento de transações",
        url: "https://www.postgresql.org/docs/current/transaction-iso.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: travas explícitas",
        url: "https://www.postgresql.org/docs/current/explicit-locking.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole o plano real com `ANALYZE`, o esquema e o tamanho das tabelas. Sem isso, a resposta é um índice por palpite. Peça previsão do que muda no plano e meça de novo com volume parecido com o de produção. Lembre que `EXPLAIN ANALYZE` executa a consulta: em `UPDATE` ou `DELETE`, use dentro de uma transação com `ROLLBACK`.",
      prompt:
        "Atue como especialista em desempenho de PostgreSQL. Versão: [número]. Tabelas e índices existentes:\n\n```sql\n[cole aqui]\n```\n\nConsulta e plano de `EXPLAIN (ANALYZE, BUFFERS)`:\n\n```text\n[cole aqui]\n```\n\nVolume aproximado e frequência de escrita: [descreva]. Tarefa: explique e melhore. Regras: (1) leia o plano de dentro para fora e aponte o nó que concentra o tempo; (2) compare linhas estimadas e reais e diga se as estatísticas estão erradas; (3) considere reescrever a consulta antes de criar índice; (4) se propuser índice, justifique a ordem das colunas e diga o custo na escrita; (5) preveja como o plano deve ficar, para eu conferir; (6) informe como criar o índice em produção sem bloquear escritas e o que fazer se a criação falhar no meio.",
    },
    challenge:
      "Crie uma tabela de pedidos com pelo menos 2 milhões de linhas e três consultas lentas: busca por cliente e período, texto sem diferenciar maiúsculas e página muito distante. Registre o plano, melhore cada uma e registre o plano novo com a explicação. Depois abra duas sessões e reproduza a venda duplicada do último item em estoque com `READ COMMITTED`; corrija de três formas: atualização condicional, `FOR UPDATE` e versão. Entregue os scripts reproduzíveis e uma tabela comparando as três.",
    mastery: [
      "Aponta num plano o nó mais caro e a diferença entre estimado e real.",
      "Cria um índice composto na ordem certa e prova o ganho com o plano novo.",
      "Reproduz uma atualização perdida com duas sessões e a corrige.",
      "Escolhe entre trava otimista e pessimista de acordo com a disputa pelo dado.",
      "Remove um índice inútil com base em estatística de uso.",
    ],
    selfCheck: [
      {
        question:
          "Tenho índice em `(cliente_id, criado_em)`. Ele ajuda a filtrar só por `criado_em`?",
        answer:
          "Pouco. O índice está ordenado primeiro por cliente, então as datas ficam espalhadas. Versões recentes do PostgreSQL conseguem, em alguns casos, saltar entre os valores da primeira coluna quando ela tem poucos valores distintos, mas isso não substitui um índice próprio se a consulta for frequente.",
      },
      {
        question: "Por que `OFFSET 500000 LIMIT 20` é lento mesmo com índice?",
        answer:
          "Porque o banco precisa percorrer e descartar as 500 mil linhas anteriores. Na paginação por chave, a consulta filtra a partir do último item visto, como `WHERE (criado_em, id) < (?, ?)`, e o índice leva direto ao ponto. O preço é não poder pular para uma página qualquer.",
      },
      {
        question: "`READ COMMITTED` impede que duas transações vendam o último item?",
        answer:
          "Não se cada uma ler o estoque, decidir na aplicação e depois gravar. As duas leem 1 e ambas gravam. Uma solução é atualizar com condição, `UPDATE ... SET qtd = qtd - 1 WHERE id = ? AND qtd > 0`, e conferir quantas linhas mudaram; outras são travar a linha na leitura ou usar versão.",
      },
    ],
  }),

  defineTopic("be-jdbc-e-pool-de-conexoes", {
    summary:
      "A base por baixo de JPA e Spring Data: conexão, `PreparedStatement`, `ResultSet`, transação manual, lotes e o dimensionamento do pool de conexões.",
    why: "Todo acesso a banco em Java passa pelo JDBC, mesmo quando um framework esconde. Entender essa camada explica mensagens como tempo esgotado ao obter conexão, transação que não foi confirmada e consulta vulnerável a injeção. É também o que permite resolver com SQL direto quando o ORM atrapalha, em carga em lote ou relatório.",
    subtopics: [
      {
        id: "be-jdbc-e-pool-de-conexoes--conexao-e-recursos",
        text: "`DataSource`, `Connection`, `PreparedStatement` e `ResultSet`: abrir em `try-with-resources` e por que uma conexão esquecida esgota o pool",
      },
      {
        id: "be-jdbc-e-pool-de-conexoes--parametros-e-injecao",
        text: "Parâmetros com `?` contra injeção de SQL: o valor nunca vira comando; nome de coluna e ordenação não aceitam parâmetro e precisam de lista permitida",
      },
      {
        id: "be-jdbc-e-pool-de-conexoes--transacao-manual",
        text: "Transação manual: `setAutoCommit(false)`, `commit`, `rollback` e o que acontece com o modo automático ligado",
      },
      {
        id: "be-jdbc-e-pool-de-conexoes--lotes-e-leitura-em-fluxo",
        text: "Lotes com `addBatch` e `executeBatch`, chaves geradas e leitura em fluxo com tamanho de busca para não carregar tudo na memória",
      },
      {
        id: "be-jdbc-e-pool-de-conexoes--pool-hikaricp",
        text: "Pool com HikariCP: por que abrir conexão é caro, tamanho máximo, tempo limite de espera, vida máxima e detecção de vazamento",
      },
      {
        id: "be-jdbc-e-pool-de-conexoes--dimensionamento",
        text: "Dimensionar: pool pequeno costuma vencer pool enorme; somar todas as instâncias da aplicação e comparar com o limite do banco",
      },
      {
        id: "be-jdbc-e-pool-de-conexoes--jdbcclient",
        text: "`JdbcClient` do Spring: SQL explícito, parâmetros com nome e mapeamento para records, sem o código repetitivo do JDBC puro",
      },
    ],
    tools: [
      "Driver JDBC do PostgreSQL",
      "HikariCP, o pool padrão do Spring Boot",
      "`JdbcClient` ou jOOQ quando o SQL é o centro",
      "Métricas do pool: ativas, ociosas e em espera",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Driver JDBC do PostgreSQL: documentação",
        url: "https://jdbc.postgresql.org/documentation/",
        free: true,
        lang: "en",
        note: "Veja a parte de consultas para o tamanho de busca e suas condições.",
      },
      {
        kind: "curso",
        title: "Oracle: JDBC Basics",
        url: "https://docs.oracle.com/javase/tutorial/jdbc/basics/index.html",
        free: true,
        lang: "en",
        note: "Material antigo na forma, mas a API ensinada continua a mesma.",
      },
      {
        kind: "documentacao",
        title: "OWASP: parametrização de consultas",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: bancos SQL e pool de conexões",
        url: "https://docs.spring.io/spring-boot/reference/data/sql.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve bem o código repetitivo de JDBC, e é aí que ela esconde falhas: recurso não fechado, transação sem reversão, texto concatenado na ordenação. Revise com essa lista na mão e peça um teste que esgote o pool para provar que tudo é devolvido.",
      prompt:
        "Atue como revisor de acesso a dados em Java. Código com JDBC:\n\n```java\n[cole aqui]\n```\n\nConfiguração do pool e número de instâncias da aplicação: [cole ou descreva]. Tarefa: revise. Regras: (1) verifique uma a uma: todos os recursos fecham em caso de erro, a transação é revertida, nenhum valor externo é concatenado no SQL, lotes têm limite, o modo automático volta ao estado original; (2) para cada falha, mostre a linha, o cenário que a dispara e a correção; (3) se houver ordenação dinâmica, use lista permitida de colunas; (4) calcule o total de conexões somando as instâncias e compare com o limite do banco que eu informar; (5) escreva um teste com pool de tamanho 2 que falhe se uma conexão vazar.",
    },
    challenge:
      "Escreva, só com JDBC e HikariCP, uma transferência entre contas em uma transação e uma carga de 200 mil registros. Compare a carga com inserção um a um, em lote e em lote dentro de uma única transação, e registre os tempos. Introduza um vazamento de conexão, observe o erro de tempo esgotado, ative a detecção de vazamento e corrija. Depois reescreva a transferência com `JdbcClient`. Entregue as medições e o log do vazamento comentado.",
    mastery: [
      "Escreve uma transação com JDBC que reverte corretamente em qualquer falha.",
      "Demonstra uma injeção de SQL no próprio laboratório e a elimina com parâmetro.",
      "Diagnostica pool esgotado e diz se a causa é vazamento, consulta lenta ou tamanho.",
      "Justifica o tamanho do pool considerando instâncias, tipo de carga e limite do banco.",
    ],
    selfCheck: [
      {
        question: "Por que `PreparedStatement` protege contra injeção de SQL?",
        answer:
          "Porque o comando e os valores seguem separados: o banco analisa o SQL com marcadores e recebe os valores apenas como dado. Um texto com aspas ou comandos continua sendo texto. A proteção some se você concatenar entrada do usuário no comando antes de prepará-lo.",
      },
      {
        question: "O erro diz que esgotou o tempo ao obter conexão. Aumentar o pool resolve?",
        answer:
          "Nem sempre, e pode piorar. Primeiro veja se há vazamento, consulta lenta ou transação aberta durante chamada a serviço externo, que prende a conexão sem usar o banco. Um pool maior com a mesma causa só adia a falha e aumenta a disputa no banco.",
      },
      {
        question: "Com o modo de confirmação automática ligado, o que ocorre entre dois `UPDATE`?",
        answer:
          "Cada um é confirmado sozinho. Se o segundo falhar, o primeiro permanece, e uma transferência debita sem creditar. Para tratar os dois como unidade, desligue o modo automático, confirme no fim e reverta em caso de erro.",
      },
    ],
  }),

  defineTopic("be-jpa-e-hibernate", {
    summary:
      "Usar JPA sabendo o que ele faz: contexto de persistência, ciclo de vida da entidade, relacionamentos, carregamento tardio, N+1, fronteira de transação e quando voltar para o SQL.",
    why: "JPA produz a sensação de que o banco sumiu, até a tela que dispara centenas de consultas ou o `LazyInitializationException` em produção. O problema não é a ferramenta, é usá-la sem saber quando ela consulta, quando grava e o que está gerenciando. Quem entende o contexto de persistência prevê o SQL antes de ver o log, e esse é o critério de domínio que o mercado cobra em entrevista e em revisão de código.",
    subtopics: [
      {
        id: "be-jpa-e-hibernate--jpa-e-hibernate",
        text: "JPA (Jakarta Persistence) é a especificação, Hibernate é a implementação mais comum; pacote `jakarta.persistence` nas versões atuais e `javax` em código antigo",
      },
      {
        id: "be-jpa-e-hibernate--contexto-de-persistencia",
        text: "Contexto de persistência: cache de primeiro nível, estados da entidade (nova, gerenciada, desanexada, removida) e gravação automática de alterações sem chamar `persist` nem `merge` (no Spring Data, o `save`)",
      },
      {
        id: "be-jpa-e-hibernate--flush-e-transacao",
        text: "`flush` e fronteira de transação: o SQL costuma sair no `flush`, não no `persist` (com `IDENTITY`, o `INSERT` sai na hora); a transação pertence ao caso de uso, na camada de serviço, e não inclui chamada HTTP externa",
      },
      {
        id: "be-jpa-e-hibernate--relacionamentos",
        text: "Relacionamentos: lado dono, `mappedBy`, sincronizar os dois lados, `cascade` e `orphanRemoval`; por que `@ManyToMany` direto costuma virar entidade de associação",
      },
      {
        id: "be-jpa-e-hibernate--lazy-e-eager",
        text: "`LAZY` e `EAGER`: pela especificação, `@ManyToOne` e `@OneToOne` são `EAGER` por padrão e coleções são `LAZY`; declarar `LAZY` em tudo e buscar o necessário por consulta",
      },
      {
        id: "be-jpa-e-hibernate--problema-n-mais-1",
        text: "N+1: uma consulta para a lista e mais uma por item; `EAGER` não resolve; usar `JOIN FETCH`, `EntityGraph` (no Spring Data, `@EntityGraph`), busca em lote ou projeção para DTO",
      },
      {
        id: "be-jpa-e-hibernate--limites-do-join-fetch",
        text: "Limites do `JOIN FETCH`: paginar com coleção pode levar o Hibernate a trazer tudo e paginar em memória, e buscar juntas duas `List` sem ordem mapeada (bags) pode lançar `MultipleBagFetchException`; buscar ids primeiro ou usar lote",
      },
      {
        id: "be-jpa-e-hibernate--equals-e-hashcode",
        text: "`equals` e `hashCode` de entidade: chave de negócio estável ou id com `hashCode` constante por classe; nunca incluir coleções nem usar `@Data` do Lombok",
      },
      {
        id: "be-jpa-e-hibernate--identificadores-e-lotes",
        text: "Identificadores: `SEQUENCE` com alocação em bloco permite inserção em lote no Hibernate, `IDENTITY` impede; trava otimista com `@Version`",
      },
    ],
    tools: [
      "Hibernate ORM com log de SQL e estatísticas ligados em desenvolvimento",
      "Contador de consultas nos testes, por estatísticas do Hibernate ou por proxy de `DataSource`",
      "PostgreSQL em contêiner em vez de banco em memória",
      "`JdbcClient` ou jOOQ para relatório e carga em lote",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Jakarta Persistence: especificação",
        url: "https://jakarta.ee/specifications/persistence/",
        free: true,
        lang: "en",
        note: "Fonte primária para ciclo de vida, valores padrão de carregamento e identidade.",
      },
      {
        kind: "documentacao",
        title: "Tutorial Jakarta EE: introdução à persistência",
        url: "https://jakarta.ee/learn/docs/jakartaee-tutorial/current/persist/persistence-intro/persistence-intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Data JPA: métodos de consulta e grafos de entidade",
        url: "https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Guia Spring: acessando dados com JPA",
        url: "https://spring.io/guides/gs/accessing-data-jpa",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê o mapeamento e o SQL que apareceu no log e peça que a IA explique cada consulta. É comum ela sugerir `EAGER` ou `open-in-view` para calar um `LazyInitializationException`: rejeite, porque isso esconde o N+1. Aceite a correção só com um teste que conte as consultas.",
      prompt:
        "Atue como especialista em Hibernate. Entidades:\n\n```java\n[cole o mapeamento]\n```\n\nCódigo do caso de uso e SQL registrado no log:\n\n```text\n[cole aqui]\n```\n\nTarefa: explique e corrija. Regras: (1) associe cada SQL à linha de código que o provocou; (2) diga onde a transação começa e termina e quais entidades estão gerenciadas em cada ponto; (3) se houver N+1, compare `JOIN FETCH`, grafo de entidade, busca em lote e projeção para DTO neste caso, considerando paginação; (4) não sugira `EAGER` no mapeamento nem manter a sessão aberta na camada web; (5) revise `equals`, `hashCode`, lado dono e `cascade`; (6) escreva um teste que falhe se o número de consultas passar do esperado; (7) diga se este caso ficaria melhor com SQL direto.",
    },
    challenge:
      "Modele autores, livros, exemplares e empréstimos. Crie uma listagem de autores com livros que gere N+1, mostre o log e escreva um teste que falhe por excesso de consultas. Corrija de três formas (`JOIN FETCH`, lote e projeção com record) e compare quantidade de consultas e linhas trafegadas. Em seguida, pagine a listagem e mostre por que uma das correções deixa de servir. Termine com um teste em que dois usuários alteram o mesmo exemplar e `@Version` recusa o segundo. Entregue logs e tabela comparativa.",
    mastery: [
      "Prevê quantas consultas um trecho vai disparar e confirma no log.",
      "Corrige N+1 com a técnica adequada à paginação do caso.",
      "Explica por que uma alteração foi gravada sem ninguém chamar `persist` nem `merge`.",
      "Implementa `equals` e `hashCode` de entidade que funcionam antes e depois de persistir.",
      "Delimita a transação no caso de uso, sem chamada externa dentro dela.",
    ],
    selfCheck: [
      {
        question: "Trocar para `EAGER` resolve o problema N+1?",
        answer:
          "Não. Numa consulta JPQL, o Hibernate executa a consulta pedida e depois busca as associações `EAGER` com consultas adicionais, então o N+1 continua, agora em todo uso da entidade, mesmo quando o dado não é necessário. O caminho é manter `LAZY` e declarar na consulta o que aquele caso precisa.",
      },
      {
        question: "Por que `equals` baseado só no id gerado, com `hashCode` do id, dá problema?",
        answer:
          "Antes de persistir o id é nulo; depois ele ganha valor e o `hashCode` muda. Se o objeto já estava num `HashSet`, some da busca. Uma saída é usar chave de negócio imutável. Outra é comparar ids apenas quando não nulos e devolver um `hashCode` constante por classe, aceitando perda pequena de eficiência em conjuntos grandes.",
      },
      {
        question: "O que causa `LazyInitializationException` e qual é a correção certa?",
        answer:
          "Acessar uma associação `LAZY` depois que o contexto de persistência fechou, por exemplo ao gerar o JSON. A correção é carregar o que o caso precisa dentro da transação, por `JOIN FETCH`, grafo ou projeção, e devolver um DTO. Manter a sessão aberta até a resposta esconde consultas na camada web.",
      },
    ],
  }),

  defineTopic("be-migracoes-de-banco", {
    summary:
      "Evoluir o esquema do banco como código: scripts versionados com Flyway ou Liquibase, mudanças compatíveis em etapas e plano de volta que funciona de verdade.",
    why: "Alterar banco à mão cria ambientes diferentes entre si e ninguém sabe qual script já rodou. Deixar o ORM alterar o esquema em produção é pior: ele não sabe a sua intenção, não migra dados e não tem volta. Migração versionada torna cada mudança revisável, repetível e testável. O desafio real é mudar o esquema enquanto a versão antiga da aplicação ainda está atendendo.",
    subtopics: [
      {
        id: "be-migracoes-de-banco--versionamento-do-esquema",
        text: "Scripts versionados: ordem, tabela de histórico e soma de verificação; nunca editar uma migração já aplicada, criar outra",
      },
      {
        id: "be-migracoes-de-banco--flyway",
        text: "Flyway: nomes como `V3__cria_indice_cliente.sql`, migrações repetíveis `R__`, `baseline` para banco que já existe e integração com o Spring Boot",
      },
      {
        id: "be-migracoes-de-banco--liquibase",
        text: "Liquibase: changelog com changesets em SQL, XML, YAML ou JSON, precondições e `rollback` declarado; comparar recursos, edição e licença vigentes antes de escolher",
      },
      {
        id: "be-migracoes-de-banco--ddl-auto",
        text: "`spring.jpa.hibernate.ddl-auto`: `validate` para conferir o mapeamento; por que `update` e `create` não vão para produção",
      },
      {
        id: "be-migracoes-de-banco--expandir-e-contrair",
        text: "Expandir e contrair: acrescentar a coluna nova, gravar nas duas, copiar os dados, passar a ler da nova e só depois remover a antiga, em entregas separadas",
      },
      {
        id: "be-migracoes-de-banco--travas-e-tabelas-grandes",
        text: "Travas em tabela grande: `CREATE INDEX CONCURRENTLY` fora de transação e sem a trava transacional do Flyway, restrição com `NOT VALID` e validação posterior, `lock_timeout` e cópia de dados em lotes",
      },
      {
        id: "be-migracoes-de-banco--volta-e-teste",
        text: "Voltar atrás: reverter a aplicação sem reverter o banco, migração corretiva em vez de desfazer às pressas, cópia de segurança testada e teste da migração no pipeline com dados parecidos com os reais",
      },
    ],
    tools: [
      "Flyway ou Liquibase integrados ao build e à aplicação",
      "Testcontainers para rodar todas as migrações em um banco vazio a cada teste",
      "`pg_dump` e `pg_restore` para cópia e comparação de esquema",
      "Revisão de migração por outra pessoa, com o plano de volta escrito",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Flyway: migrações",
        url: "https://documentation.red-gate.com/flyway/flyway-concepts/migrations",
        free: true,
        lang: "en",
        note: "A página de cada tipo informa em qual edição ele está disponível.",
      },
      {
        kind: "documentacao",
        title: "Liquibase Community: o que é um changelog",
        url: "https://docs.liquibase.com/community/user-guide-5-0/what-is-a-changelog",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: Parallel Change (expandir e contrair)",
        url: "https://martinfowler.com/bliki/ParallelChange.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: ALTER TABLE",
        url: "https://www.postgresql.org/docs/current/sql-altertable.html",
        free: true,
        lang: "en",
        note: "Diz qual trava cada alteração exige e quando a tabela é reescrita.",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: inicialização de banco",
        url: "https://docs.spring.io/spring-boot/how-to/data-initialization.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o plano em etapas e as travas de cada comando, não só o script. Informe tamanho da tabela e se a aplicação fica no ar. Confira na documentação do PostgreSQL a trava e a reescrita de tabela de cada `ALTER`: é um ponto em que resposta errada para o sistema.",
      prompt:
        "Atue como engenheiro responsável por mudanças de banco sem parada. PostgreSQL [versão]. Ferramenta: [Flyway ou Liquibase]. Tabela afetada, com volume e taxa de escrita: [descreva]. Esquema atual:\n\n```sql\n[cole aqui]\n```\n\nMudança desejada: [descreva]. Durante a entrega, a versão antiga e a nova da aplicação rodam juntas. Tarefa: planeje. Regras: (1) divida em entregas no padrão expandir e contrair e diga, em cada uma, se a versão antiga da aplicação continua funcionando; (2) para cada comando, informe a trava, se reescreve a tabela e a página da documentação que confirma; (3) separe migração de esquema de cópia de dados em lotes; (4) escreva o plano de volta de cada etapa e marque a partir de qual não há volta sem perda; (5) indique a consulta que comprova que os dados foram copiados por inteiro.",
    },
    challenge:
      "Num banco com pelo menos 1 milhão de clientes, troque a coluna `nome_completo` por `nome` e `sobrenome` sem parar um programa que lê e grava o tempo todo. Faça em migrações separadas, copie os dados em lotes e mantenha a versão antiga funcionando até a última etapa. Registre quanto tempo cada comando segurou trava. Simule um erro no meio e siga o plano de volta. Entregue as migrações, o log do programa provando zero falha e o plano escrito antes de começar.",
    mastery: [
      "Cria o banco do zero só com as migrações, num ambiente vazio.",
      "Planeja uma mudança destrutiva em etapas compatíveis com a versão anterior da aplicação.",
      "Diz qual comando bloqueia escritas numa tabela grande e qual é a alternativa.",
      "Corrige uma migração com defeito já aplicada sem editar o arquivo original.",
    ],
    selfCheck: [
      {
        question: "Por que não editar uma migração que já rodou, mesmo que só em homologação?",
        answer:
          "A ferramenta guarda a soma de verificação do arquivo. Com a alteração, a validação falha onde ela já rodou, e onde não rodou o esquema fica diferente. Crie uma nova migração que corrige a anterior: o histórico continua verdadeiro e todos os ambientes convergem.",
      },
      {
        question: "Por que renomear uma coluna em uma única entrega derruba a aplicação?",
        answer:
          "Na entrega gradual, a versão antiga e a nova rodam juntas por alguns minutos. Ao renomear, a antiga passa a consultar uma coluna inexistente. Expandir e contrair resolve: criar a nova, manter as duas sincronizadas, trocar a leitura e remover a antiga quando ninguém mais a usa.",
      },
      {
        question: "O que muda ao usar `CREATE INDEX CONCURRENTLY`?",
        answer:
          "A criação não bloqueia escritas, mas demora mais, não pode rodar dentro de um bloco de transação e, se falhar, deixa um índice inválido que precisa ser removido. Deixe o comando sozinho na migração. O Flyway percebe que ele não é transacional, mas a trava padrão do próprio Flyway é, e atrapalha: use `spring.flyway.postgresql.transactional-lock=false`. No Liquibase, marque o changeset com `runInTransaction:false`.",
      },
    ],
  }),

  defineTopic("be-nosql-e-cache-com-redis", {
    summary:
      "Escolher o armazenamento pelo tipo de acesso: documentos, chave-valor e séries, com foco em cache com Redis, invalidação, expiração, proteção contra avalanche e limites de consistência.",
    why: "Cache alivia o banco e corta latência, mas cria uma segunda versão da verdade, e a pergunta difícil passa a ser quando ela deixa de valer. Banco NoSQL resolve formatos e escalas em que o relacional sofre, porém cobra em consultas e garantias. Adotar qualquer um dos dois por moda é fonte comum de complexidade sem retorno. A decisão boa parte do padrão de leitura e do dano aceitável com dado velho.",
    subtopics: [
      {
        id: "be-nosql-e-cache-com-redis--quando-nosql",
        text: "Quando sair do relacional: documento, chave-valor, coluna larga e grafo; o que se perde em junção, transação e restrição; `jsonb` no PostgreSQL como meio-termo",
      },
      {
        id: "be-nosql-e-cache-com-redis--mongodb-e-documentos",
        text: "MongoDB: modelar pelo acesso, incorporar ou referenciar, tamanho do documento, índices e transação entre documentos como exceção",
      },
      {
        id: "be-nosql-e-cache-com-redis--estruturas-do-redis",
        text: "Redis: texto, hash, lista, conjunto, conjunto ordenado e stream; expiração por chave, operação atômica e por que `KEYS` não vai para produção (use `SCAN`)",
      },
      {
        id: "be-nosql-e-cache-com-redis--padroes-de-cache",
        text: "Padrões: cache-aside (ler, buscar no banco, preencher), gravação junto e gravação posterior; o que cada um arrisca quando uma parte falha",
      },
      {
        id: "be-nosql-e-cache-com-redis--invalidacao",
        text: "Invalidação: tempo de vida, remoção após confirmar a transação, chave com versão e a corrida em que um valor antigo é regravado",
      },
      {
        id: "be-nosql-e-cache-com-redis--avalanche-e-chaves-quentes",
        text: "Avalanche de cache: muitas requisições recalculam a mesma chave vencida; expiração com variação aleatória, um único recálculo por vez e cache de ausência",
      },
      {
        id: "be-nosql-e-cache-com-redis--memoria-e-persistencia",
        text: "Memória e durabilidade: `maxmemory`, política de remoção, RDB e AOF; Redis como cache pode perder dados, como fonte de verdade exige outra configuração",
      },
      {
        id: "be-nosql-e-cache-com-redis--cache-no-spring",
        text: "Cache no Spring: `@Cacheable`, `@CacheEvict`, `sync = true`, cache local com Caffeine e a armadilha de chamar o método anotado de dentro da própria classe",
      },
    ],
    tools: [
      "Redis ou Valkey em contêiner, com `redis-cli`",
      "MongoDB em contêiner e MongoDB Compass",
      "Spring Cache com Caffeine (local) ou Redis (compartilhado)",
      "Métricas de acerto, erro e remoção do cache",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Redis: guia para quem desenvolve",
        url: "https://redis.io/docs/latest/develop/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Redis: políticas de remoção de chaves",
        url: "https://redis.io/docs/latest/develop/reference/eviction/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MongoDB: modelagem de dados",
        url: "https://www.mongodb.com/docs/manual/data-modeling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: abstração de cache",
        url: "https://docs.spring.io/spring-framework/reference/integration/cache.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Apresente o padrão de leitura e escrita com números medidos por você e pergunte primeiro se o cache é necessário. Peça as sequências de falha em que o usuário vê dado errado. A IA costuma esquecer a corrida entre invalidar e preencher; cobre esse caso explicitamente.",
      prompt:
        "Atue como engenheiro de back-end que já sofreu com cache. Dado: [descreva], tamanho médio [valor], leituras por minuto [valor], escritas por minuto [valor], tempo da consulta hoje [valor medido]. Dano se o usuário vir dado antigo por [tempo]: [descreva]. Tarefa: decida se vale usar cache e desenhe a estratégia. Regras: (1) comece avaliando índice ou consulta melhor e diga quando isso bastaria; (2) se for cache, escolha local ou compartilhado e o padrão, com o motivo; (3) mostre em passos numerados pelo menos duas intercalações em que um valor antigo fica gravado, e como evitar; (4) defina formato da chave, tempo de vida com variação e proteção contra avalanche; (5) descreva o que acontece quando o Redis cai e como a aplicação continua; (6) liste as métricas que provam que o cache está ajudando.",
    },
    challenge:
      "Pegue uma consulta agregada lenta no seu PostgreSQL e meça sob carga. Primeiro melhore com índice e meça outra vez. Depois acrescente cache-aside com Redis e repita. Provoque uma avalanche expirando a chave durante a carga, mostre o pico no banco e corrija com recálculo único e variação na expiração. Por fim, derrube o Redis no meio do teste: a aplicação deve continuar respondendo, só mais devagar. Entregue as medições das cinco situações e a conclusão sobre se o cache valeu a pena.",
    mastery: [
      "Decide com medições se um caso pede índice, cache ou outro banco.",
      "Descreve uma sequência que deixa valor antigo no cache e como impedi-la.",
      "Mantém a aplicação funcionando com o Redis fora do ar.",
      "Escolhe a estrutura do Redis certa para ranking, contador, sessão e fila simples.",
    ],
    selfCheck: [
      {
        question: "Ao atualizar um registro, é melhor atualizar ou remover a chave do cache?",
        answer:
          "Em geral, remover depois que a transação confirma. Duas atualizações simultâneas podem gravar no cache em ordem trocada e deixar o valor antigo. Removendo, a próxima leitura busca no banco. Ainda resta uma corrida pequena com leituras em andamento, por isso o tempo de vida continua necessário como rede de segurança.",
      },
      {
        question: "O que é avalanche de cache e como reduzir?",
        answer:
          "É quando uma chave muito acessada, ou muitas ao mesmo tempo, expira e todas as requisições vão ao banco recalcular juntas. Ajuda somar uma variação aleatória ao tempo de vida, permitir um só recálculo por chave e, quando aceitável, servir o valor antigo enquanto o novo é calculado.",
      },
      {
        question: "MongoDB dispensa modelagem por não exigir esquema?",
        answer:
          "Não. O esquema passa a existir no código de quem lê e escreve. É preciso decidir o que incorporar, o que referenciar e como evoluir documentos antigos, sempre a partir das consultas. Sem isso, surgem documentos em vários formatos e junções feitas à mão na aplicação.",
      },
    ],
  }),
];
