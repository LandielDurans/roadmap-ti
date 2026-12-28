import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_01: Topic[] = [
  defineTopic("bd-juntar-tabelas", {
    summary:
      "Juntar duas ou mais tabelas sabendo, antes de rodar, quantas linhas vão voltar: o que acontece com quem não tem par, com quem tem vários e com a condição posta no lugar errado.",
    why: "A cooperativa passou a ter o apicultor numa tabela e as entregas em outra. Juntar as duas para um relatório parece trivial, e o resultado vem com cara de certo mesmo quando sumiu quem nunca entregou, quando a mesma entrega apareceu duas vezes ou quando um cadastro virou o par de outro. Nenhum desses casos gera erro. A defesa é uma conta feita antes: de cada linha deste lado, quantas do outro lado combinam?",
    subtopics: [
      {
        id: "bd-juntar-tabelas--zero-uma-varias",
        text: "Para cada linha de um lado, o outro tem zero, uma ou várias. Nos dados do exemplo, inventados, há cinco apicultores e sete entregas: Zefa tem três, Nonato e cada Maria Alves têm uma, Dito não tem nenhuma, e uma entrega foi anotada sem dono. A coluna `apicultor_id` de `entrega` guarda o `id` de quem entregou. Diga o caso antes de escrever a junção. Para repetir os números de apicultores e entregas sem tocar no `mel`, crie outro banco e entre nele: `CREATE DATABASE treino;` e `\\c treino`. Depois: `CREATE TABLE apicultor (id int PRIMARY KEY, nome text NOT NULL, municipio text NOT NULL, telefone text); CREATE TABLE entrega (id int PRIMARY KEY, apicultor_id int REFERENCES apicultor, florada text NOT NULL, quilos numeric(6,1), entregue_em date NOT NULL); INSERT INTO apicultor (id, nome, municipio) VALUES (1, 'Zefa', 'Picos'), (2, 'Nonato', 'Oeiras'), (3, 'Maria Alves', 'Picos'), (4, 'Maria Alves', 'Crato'), (5, 'Dito', 'Crato'); INSERT INTO entrega (id, apicultor_id, florada, quilos, entregue_em) VALUES (1, 1, 'marmeleiro', 42.5, '2026-03-02'), (2, 2, 'cipó-uva', 30, '2026-03-02'), (3, 1, 'angico', 18, '2026-03-09'), (4, 3, 'angico', 25, '2026-03-09'), (5, 1, 'marmeleiro', NULL, '2026-03-11'), (6, 4, 'cipó-uva', 20, '2026-03-11'), (7, NULL, 'angico', 12, '2026-03-12');`",
      },
      {
        id: "bd-juntar-tabelas--juncao-comum",
        text: "`SELECT a.nome, e.id, e.quilos FROM apicultor a JOIN entrega e ON e.apicultor_id = a.id;` entrega uma linha por par que combina: seis. `a` e `e` são apelidos das tabelas. Dito some, porque não tem par, e a entrega sem dono também, porque vazio não é igual a nada. A pessoa com três entregas aparece três vezes: a junção repete o lado de um para acompanhar o lado de muitos",
      },
      {
        id: "bd-juntar-tabelas--manter-quem-nao-tem-par",
        text: "`LEFT JOIN` mantém toda linha da tabela da esquerda e preenche com vazio o que faltar: sete linhas, as seis de antes mais Dito. `RIGHT JOIN` é o espelho, e `FULL JOIN` mantém os dois lados: oito, com a entrega sem dono. Para achar quem nunca entregou, junte à esquerda e filtre `WHERE e.id IS NULL`, testando uma coluna que nunca é vazia numa entrega de verdade",
      },
      {
        id: "bd-juntar-tabelas--on-ou-where",
        text: "No `LEFT JOIN`, a condição no `ON` decide quem serve de par; no `WHERE`, decide quais linhas sobram depois. Com `ON … AND e.florada = 'angico'` vêm cinco linhas, todos os apicultores, com ou sem angico. Com `WHERE e.florada = 'angico'` vêm duas: o vazio de quem não tinha par é reprovado, e a junção passa a agir como a comum",
      },
      {
        id: "bd-juntar-tabelas--chave-de-duas-colunas",
        text: "O tambor é reconhecido por entreposto, safra e número pintado, e o número recomeça a cada safra. Casar anotações de avaria só pelo número gruda a nota do tambor 1 de Picos 2026 também no 1 de Picos 2025 e no 1 do Crato. A condição leva as três colunas: `ON a.entreposto = t.entreposto AND a.safra = t.safra AND a.numero = t.numero`, ou `USING (entreposto, safra, numero)`",
      },
      {
        id: "bd-juntar-tabelas--consigo-mesma",
        text: "A tabela pode ser juntada com ela própria, com dois apelidos, para achar pares: `JOIN apicultor b ON b.municipio = a.municipio AND a.id < b.id` traz cada dupla de vizinhos uma vez. Sem a última condição vêm também cada um consigo mesmo e a dupla nos dois sentidos: nove linhas em vez de duas no exemplo. Com `<>` somem os auto-pares, mas ficam quatro",
      },
      {
        id: "bd-juntar-tabelas--tres-em-sequencia",
        text: "Três tabelas se juntam duas a duas, da esquerda para a direita. Depois de um `LEFT JOIN`, um `JOIN` comum que usa a tabela da direita volta a descartar quem não tinha par. E duas listas do mesmo apicultor se multiplicam: Zefa com três entregas e dois apiários gera seis linhas, e a soma dos quilos dobra, de 60,5 para 121",
      },
      {
        id: "bd-juntar-tabelas--todas-as-combinacoes",
        text: "`CROSS JOIN` combina cada linha de um lado com cada linha do outro: cinco apicultores e sete entregas dão 35. De propósito, monta grades, como cada entreposto com cada mês. Por descuido, nasce de `FROM apicultor, entrega` sem condição, e o sinal é um total que é o produto dos tamanhos",
      },
      {
        id: "bd-juntar-tabelas--conferir-o-total",
        text: "Junte uma tabela por vez e conte a cada passo com `SELECT count(*)`. Partindo das sete entregas com `LEFT JOIN apicultor`, o total tem de continuar sete, porque cada entrega tem no máximo um dono. Se subiu, o lado juntado tem mais de uma linha por chave. Com `LEFT JOIN` ele nunca cai, então sete não prova que todas acharam par: conte também as linhas com `a.id IS NULL`. Se caiu, a junção era a comum, ou um filtro no `WHERE` tirou linhas",
      },
    ],
    tools: [
      "`psql` no laboratório, ou SQLite Fiddle",
      "Papel, para desenhar quem combina com quem antes de rodar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: junções (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-join.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: expressões de tabela, `JOIN`, `ON` e `USING`",
        url: "https://www.postgresql.org/docs/current/queries-table-expressions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PostgreSQL Exercises: junções",
        url: "https://pgexercises.com/questions/joins/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente tabelas pequenas com casos ruins e perguntas de contagem. Responda o número antes de rodar. Quando a sua previsão e o banco discordarem, desenhe os pares no papel antes de perguntar o motivo.",
      prompt:
        "Quero treinar a prever o número de linhas de uma junção no PostgreSQL. Crie duas tabelas inventadas de até dez linhas cada, com pelo menos: uma linha sem par de cada lado, uma com três pares e uma chave vazia. Dê os comandos de criação e inserção.\n\nDepois faça uma pergunta por vez, do tipo “quantas linhas volta esta consulta?”, variando `JOIN`, `LEFT JOIN`, condição no `ON` e no `WHERE`. Não dê a resposta antes de eu dar o meu número e o raciocínio.",
    },
    challenge:
      "Crie três tabelas pequenas sobre um assunto seu, ligadas em sequência, com pelo menos uma linha sem par e uma com vários pares. Escreva oito consultas com junção e, ao lado de cada uma, a contagem que você previu antes de rodar. Inclua uma com condição no `ON` e a mesma no `WHERE`, uma de pares da mesma tabela sem repetição e uma que multiplica linhas de propósito. Entregue previsões, resultados e a explicação de cada diferença.",
    mastery: [
      "Diz quantas linhas uma junção devolve antes de executá-la.",
      "Mantém no resultado quem não tem par e explica quando o `WHERE` desfaz isso.",
      "Junta pela chave inteira, sem esquecer colunas.",
      "Encontra uma multiplicação de linhas contando depois de cada junção.",
    ],
    selfCheck: [
      {
        question:
          "O relatório deve listar todos os apicultores com as entregas de março, inclusive quem não entregou nada no mês. Onde vai o filtro de data?",
        answer:
          "No `ON` do `LEFT JOIN`. No `WHERE`, as linhas sem entrega teriam data vazia, seriam reprovadas e o apicultor desapareceria justamente do relatório que deveria mostrá-lo.",
      },
      {
        question:
          "Uma junção de `entrega` com uma tabela de laudos aumentou o total de quilos. O que aconteceu?",
        answer:
          "Alguma entrega combinou com mais de uma linha do outro lado e passou a ser somada mais de uma vez. Conte as linhas por chave na tabela juntada; se forem várias, resuma esse lado antes de juntar ou escolha qual delas vale.",
      },
      {
        question: "Numa tabela de vizinhança, por que `a.id < b.id` em vez de `a.id <> b.id`?",
        answer:
          "`<>` tira cada um consigo mesmo, mas deixa o par duas vezes, (1, 3) e (3, 1). `<` fica com uma das duas ordens. Vale quando a relação não tem direção; se “A indicou B” for diferente de “B indicou A”, as duas linhas são fatos distintos.",
      },
    ],
  }),

  defineTopic("bd-resumir-em-grupos", {
    summary:
      "Transformar muitas linhas em poucas dizendo, antes, o que cada linha do resultado representa: contagens, somas e médias que tratam o vazio e não misturam o que é diferente.",
    why: "“Quanto entrou de marmeleiro por entrega?” tem duas respostas nos mesmos dados: 42,5 quilos, se a média considera só as entregas pesadas, ou 21,25, se divide pelo número de entregas, contando a que ainda não foi pesada. As duas consultas rodam. Um resumo esconde as linhas que o formaram, e por isso erro de resumo passa direto para a reunião. O antídoto é escrever, antes da consulta, o que é uma linha do resultado e quem entra na conta.",
    subtopics: [
      {
        id: "bd-resumir-em-grupos--o-grao",
        text: "O grão é o que uma linha do resultado representa. “Uma linha por florada”, “por apicultor”, “por apicultor e mês” são três resumos diferentes dos mesmos dados. Diga a frase primeiro; as colunas do `GROUP BY` são exatamente as palavras que vêm depois do “por”, e tudo mais precisa ser uma conta sobre o grupo",
      },
      {
        id: "bd-resumir-em-grupos--tres-contagens",
        text: "`count(*)` conta linhas; `count(quilos)` conta as linhas em que `quilos` está preenchido; `count(DISTINCT apicultor_id)` conta valores diferentes. No angico do exemplo são três entregas, três pesadas e duas pessoas. Quando usar `LEFT JOIN`, conte uma coluna do lado que pode faltar: `count(e.id)` dá zero para Dito, e `count(*)` daria um",
      },
      {
        id: "bd-resumir-em-grupos--media-e-vazio",
        text: "`sum`, `avg`, `min` e `max` ignoram o vazio. No marmeleiro, `avg(quilos)` dá 42,5, e `sum(quilos) / count(*)` dá 21,25, porque a entrega sem peso entra no divisor. Escolha a que responde a pergunta e mostre ao lado quantas entregas ficaram de fora. Grupo sem nenhuma linha preenchida soma vazio, e não zero: `coalesce(sum(quilos), 0)` troca, se zero for mesmo o sentido",
      },
      {
        id: "bd-resumir-em-grupos--antes-e-depois-do-grupo",
        text: "`WHERE` escolhe as linhas que entram na conta; `HAVING` escolhe os grupos que saem. `SELECT florada, sum(quilos) FROM entrega WHERE entregue_em < '2026-03-10' GROUP BY florada HAVING sum(quilos) > 30;` primeiro corta as entregas tardias e só então descarta as floradas que somaram pouco",
      },
      {
        id: "bd-resumir-em-grupos--nomes-iguais",
        text: "Agrupar por nome funde quem tem o mesmo nome: as duas Maria Alves viram uma, com duas entregas. Vale para pessoa, produto e município, porque há municípios homônimos em estados diferentes. Agrupe pelo identificador, `GROUP BY a.id`, e leve o nome junto só para exibir",
      },
      {
        id: "bd-resumir-em-grupos--coluna-fora-do-grupo",
        text: "`SELECT florada, entregue_em, count(*) … GROUP BY florada` pergunta qual data, entre várias. O PostgreSQL recusa; ele só aceita colunas soltas quando dependem da chave agrupada, como `a.nome` com `GROUP BY a.id`. O SQLite aceita e devolve a data de uma linha qualquer do grupo. No MySQL depende do modo `ONLY_FULL_GROUP_BY`, ligado por padrão. Quer a primeira data? Peça `min(entregue_em)`",
      },
      {
        id: "bd-resumir-em-grupos--varias-contas",
        text: "`FILTER` restringe uma conta sem restringir as outras: `count(*) FILTER (WHERE florada = 'angico') AS angico, count(*) FILTER (WHERE quilos IS NULL) AS sem_peso, count(*) AS todas` lê a tabela uma vez e devolve 3, 1 e 7. É a forma de montar colunas por categoria. O SQLite também tem; onde faltar, `sum(CASE WHEN … THEN 1 ELSE 0 END)` faz o mesmo",
      },
      {
        id: "bd-resumir-em-grupos--subtotais",
        text: "`GROUP BY ROLLUP (a.municipio, e.florada)` devolve o detalhe, um subtotal por município e o total geral na mesma resposta. Nas linhas de subtotal, a coluna somada aparece vazia; `grouping(e.florada)` vale 1 nessas linhas e separa o subtotal de um dado realmente vazio. O SQLite não tem `ROLLUP`",
      },
      {
        id: "bd-resumir-em-grupos--resumir-antes-de-juntar",
        text: "Somar depois de uma junção que multiplica infla o total: os 60,5 quilos de Zefa viram 121 ao juntar com os dois apiários dela. Resuma cada lista no seu grão, uma linha por apicultor, e junte os resumos. `sum(DISTINCT quilos)` não conserta: duas entregas de mesmo peso contariam uma vez",
      },
    ],
    tools: [
      "`psql` no laboratório, ou SQLite Fiddle",
      "Uma calculadora, para refazer à mão o grupo menor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de agregação (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-agg.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: lista das funções de agregação",
        url: "https://www.postgresql.org/docs/current/functions-aggregate.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `GROUP BY`, `HAVING` e `ROLLUP`",
        url: "https://www.postgresql.org/docs/current/queries-table-expressions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MySQL 8.4: como o `GROUP BY` trata colunas soltas",
        url: "https://dev.mysql.com/doc/refman/8.4/en/group-by-handling.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a pergunta do jeito que alguém a faria, e peça de volta as ambiguidades, não a consulta. Decidir se a entrega sem peso conta é decisão de quem usa o número, e ela precisa estar escrita ao lado dele.",
      prompt:
        "Alguém me pediu este número: “[a pergunta como foi feita]”. Tabelas e colunas, sem dados reais: [descreva].\n\nAntes de qualquer SQL, escreva as leituras diferentes que a frase permite: o que é uma linha do resultado, quem entra na conta, o que fazer com vazio e com cancelado. Para cada leitura, diga a pergunta curta que eu devo levar a quem pediu. Só escreva a consulta depois que eu responder. Se alguma leitura mudar muito o número, avise qual e por quê.",
    },
    challenge:
      "Monte uma tabela inventada de pelo menos trinta linhas com vazios, dois nomes repetidos com identificadores diferentes e três categorias. Entregue cinco resumos, cada um precedido da frase que declara o grão, e um deles com três contagens por `FILTER`. Para o menor grupo, refaça a conta à mão e mostre que bate. Mostre também uma consulta errada que roda, com o número que ela daria e o motivo.",
    mastery: [
      "Declara o grão antes de escrever o `GROUP BY`.",
      "Escolhe entre os três tipos de contagem e prevê a diferença.",
      "Diz quem ficou de fora de uma média.",
      "Resume um lado antes de juntar quando a junção multiplica.",
    ],
    selfCheck: [
      {
        question:
          "O painel mostra zero apicultores sem entrega, mas você sabe que Dito não entregou. A consulta usa `LEFT JOIN` e `count(*)`. Por quê?",
        answer:
          "Dito aparece na junção como uma linha com as colunas da entrega vazias, e `count(*)` conta essa linha: ele fica com 1. Conte `count(e.id)`, que ignora o vazio, e ele passa a ter 0.",
      },
      {
        question: "Qual a diferença entre filtrar a florada no `WHERE` e no `HAVING`?",
        answer:
          "No `WHERE`, as outras floradas nem entram na conta, o que é mais direto. `HAVING florada = 'angico'` soma todos os grupos para depois jogar fora. Deixe no `HAVING` só o que depende do resultado da agregação, como `sum(quilos) > 30`.",
      },
    ],
  }),

  defineTopic("bd-perguntar-em-etapas", {
    summary:
      "Quebrar uma pergunta grande em passos com nome e usar as operações de conjunto: quem existe, quem falta, o que está nos dois lados e o que só está em um.",
    why: "A contagem de tambores de março não bate com a de abril, e a pergunta é o que sumiu, o que apareceu e o que mudou de peso. Uma consulta só, com junções e filtros empilhados, responde algo que ninguém consegue conferir. Pior: a forma mais intuitiva de perguntar “quem não está na lista” devolve resposta vazia, sem erro, quando a lista tem um único campo em branco. Perguntar em etapas permite olhar cada resultado intermediário.",
    subtopics: [
      {
        id: "bd-perguntar-em-etapas--rascunho-com-nome",
        text: "`WITH por_pessoa AS (SELECT apicultor_id, sum(quilos) AS quilos FROM entrega GROUP BY apicultor_id) SELECT * FROM por_pessoa WHERE quilos > 25;` dá nome a um resultado e o usa como tabela. Várias etapas se separam por vírgula, e cada uma pode ler as anteriores. Para conferir, troque o final por `SELECT * FROM por_pessoa` e olhe o passo sozinho",
      },
      {
        id: "bd-perguntar-em-etapas--existe",
        text: "`EXISTS` pergunta se há ao menos uma linha: `SELECT nome FROM apicultor a WHERE EXISTS (SELECT 1 FROM entrega e WHERE e.apicultor_id = a.id AND e.florada = 'angico');`. A consulta de dentro usa `a.id`, da linha de fora. Diferente da junção, cada apicultor sai no máximo uma vez, tenha ele uma entrega de angico ou dez",
      },
      {
        id: "bd-perguntar-em-etapas--nao-existe",
        text: "`NOT EXISTS` é a pergunta “quem não tem nenhuma”: no exemplo, só Dito. Escreva a ligação entre dentro e fora (`e.apicultor_id = a.id`); sem ela, a condição vale para todos ao mesmo tempo, e o resultado é a lista inteira ou nada. É a alternativa ao `LEFT JOIN … IS NULL`, e diz a intenção com as palavras certas",
      },
      {
        id: "bd-perguntar-em-etapas--not-in-com-vazio",
        text: "`WHERE id NOT IN (SELECT apicultor_id FROM entrega)` devolve zero linhas, porque há uma entrega sem dono. `3 NOT IN (1, 2, NULL)` não é verdadeiro: o vazio poderia ser 3, e o banco não afirma o que não sabe. Use `NOT EXISTS`, ou tire os vazios na subconsulta com `WHERE apicultor_id IS NOT NULL`",
      },
      {
        id: "bd-perguntar-em-etapas--um-valor-so",
        text: "Uma subconsulta entre parênteses pode valer como um valor: `WHERE quilos > (SELECT avg(quilos) FROM entrega)`. Se não achar linha, vale vazio, e a comparação não aprova nada. Se achar duas, o PostgreSQL para com `more than one row returned by a subquery used as an expression`. O SQLite pega a primeira e segue, o que esconde o problema",
      },
      {
        id: "bd-perguntar-em-etapas--uniao",
        text: "`UNION ALL` empilha dois resultados com o mesmo número de colunas e tipos compatíveis; `UNION` faz o mesmo e depois tira linhas repetidas. Os municípios de duas turmas dão quatro linhas com `ALL` e três sem. Somar valores sobre um `UNION` pode apagar lançamentos iguais e legítimos: na dúvida, `ALL`",
      },
      {
        id: "bd-perguntar-em-etapas--em-comum-e-diferenca",
        text: "`INTERSECT` traz o que está nos dois resultados, e `EXCEPT`, o que está no primeiro e não no segundo. `EXCEPT` tem direção: março menos abril e abril menos março são perguntas diferentes, e é preciso fazer as duas. Essas operações consideram dois vazios iguais entre si, ao contrário do `=`, e também tiram repetidos",
      },
      {
        id: "bd-perguntar-em-etapas--duas-contagens",
        text: "Com `contagem_marco` e `contagem_abril` (tambor, quilos): sumiu quem `SELECT tambor FROM contagem_marco EXCEPT SELECT tambor FROM contagem_abril` devolve; apareceu o inverso; mudou quem está nas duas e tem `m.quilos IS DISTINCT FROM a.quilos`. `IS DISTINCT FROM` é o diferente que enxerga o vazio: `<>` deixaria passar o peso que era vazio e agora existe",
      },
      {
        id: "bd-perguntar-em-etapas--tres-jeitos",
        text: "A mesma pergunta costuma ter três escritas: `EXISTS`, junção com `DISTINCT` e `IN`. Rode as três e compare com `EXCEPT` nos dois sentidos, que precisa voltar vazio; compare também as contagens, porque `EXCEPT` ignora linha repetida. Quando diferem, a diferença aponta o caso que uma delas tratou mal",
      },
    ],
    tools: [
      "`psql` no laboratório, ou SQLite Fiddle",
      "Duas listas pequenas com diferenças plantadas de propósito",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas com `WITH`",
        url: "https://www.postgresql.org/docs/current/queries-with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `UNION`, `INTERSECT` e `EXCEPT`",
        url: "https://www.postgresql.org/docs/current/queries-union.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: subconsultas, `EXISTS` e `IN`",
        url: "https://www.postgresql.org/docs/current/functions-subquery.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PostgreSQL Exercises: consultas básicas, com subconsulta e `UNION`",
        url: "https://pgexercises.com/questions/basic/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva o problema em frases e peça só a divisão em etapas, cada uma com o que uma linha representa. Escreva o SQL você, etapa por etapa, conferindo o resultado de cada uma antes da próxima.",
      prompt:
        "Preciso responder: [pergunta]. Tabelas e colunas: [descreva, sem dados reais].\n\nDivida a pergunta em etapas que virariam um `WITH`. Para cada etapa, dê um nome, diga o que uma linha representa e quantas linhas eu deveria esperar em relação à anterior. Aponte onde um campo vazio mudaria o resultado. Não escreva o SQL: eu escrevo e depois colo para você criticar, etapa por etapa. Se faltar saber se uma coluna aceita vazio ou se um identificador repete, pergunte antes.",
    },
    challenge:
      "Crie duas listas inventadas do mesmo estoque em datas diferentes, com itens que sumiram, itens novos, quantidades alteradas e pelo menos um campo vazio de cada lado. Entregue um `WITH` que produza três resultados (sumiu, apareceu, mudou), a saída de cada etapa intermediária e uma demonstração de `NOT IN` devolvendo vazio, seguida da versão corrigida. Prove uma das respostas escrevendo-a de outra forma e comparando.",
    mastery: [
      "Divide uma pergunta em etapas que rodam sozinhas.",
      "Escolhe entre junção, `EXISTS` e operação de conjunto e diz por quê.",
      "Explica por que um vazio na lista esvazia o `NOT IN`.",
      "Compara dois resultados nos dois sentidos.",
    ],
    selfCheck: [
      {
        question:
          "Quer a lista de apicultores que entregaram angico, sem repetição. Junção com `DISTINCT` ou `EXISTS`?",
        answer:
          "Os dois dão a lista, mas `EXISTS` diz o que se quer: há alguma entrega? O `DISTINCT` sobre nomes ainda fundiria duas pessoas homônimas, a menos que o identificador também esteja no `SELECT`.",
      },
      {
        question: "`EXCEPT` entre março e abril voltou vazio. As duas listas são iguais?",
        answer:
          "Não necessariamente. Falta o sentido contrário, porque abril pode ter itens a mais. E linhas repetidas são reduzidas a uma: compare também as contagens.",
      },
    ],
  }),

  defineTopic("bd-comparacoes-que-enganam", {
    summary:
      "Reconhecer as comparações que dão resposta errada sem erro: número guardado como texto, vírgula, vazio, maiúscula, acento, espaço invisível, fuso e o último dia do mês.",
    why: "A planilha antiga da cooperativa foi importada com os pesos como texto, e o maior tambor do relatório é o de 9 quilos, porque em ordem de texto “9” vem depois de “100”. Há uma Zefa que não casa com Zefa por causa de um espaço que ninguém vê, e a entrega da noite de 31 caiu no mês seguinte. O dado já está dentro, sujo como chegou, e a consulta precisa lidar com ele sem inventar valor e sem esconder o que não entendeu.",
    subtopics: [
      {
        id: "bd-comparacoes-que-enganam--numero-como-texto",
        text: "Texto se compara caractere por caractere: `'9' > '100'` é verdadeiro, e ordenar `'9'`, `'100'`, `'25'` devolve 100, 25, 9. `max` sofre igual e responde `'9'`. Converta antes de comparar, `ORDER BY quilos_texto::numeric` (o `::` é a conversão do PostgreSQL; `CAST(x AS numeric)` é a forma padrão). O conserto de verdade é guardar número como número",
      },
      {
        id: "bd-comparacoes-que-enganam--virgula-e-ponto",
        text: "`'42,5'::numeric` dá erro, e `replace(v, ',', '.')` resolve. O ponto de milhar é o perigo calado: `'1.250'` vira 1,25 sem reclamar. Só troque depois de saber como a fonte escreve; para `1.250,5`, tire primeiro os pontos e depois troque a vírgula. Se a mesma coluna mistura os dois costumes, não há regra que adivinhe",
      },
      {
        id: "bd-comparacoes-que-enganam--vazio-em-tudo",
        text: "Vazio contamina: `NULL + 1` é vazio, `'sítio ' || NULL` é vazio e `NULL = NULL` não é verdadeiro. `concat('sítio ', NULL)` ignora o vazio, `IS NOT DISTINCT FROM` compara tratando dois vazios como iguais, e `coalesce(a, b)` pega o primeiro preenchido. `coalesce(quilos, 0)` é uma decisão: só use quando ausência quer dizer zero",
      },
      {
        id: "bd-comparacoes-que-enganam--maiusculas-e-ordem",
        text: "`'Zefa' = 'zefa'` é falso no PostgreSQL; `lower()` nos dois lados iguala. A colação é o conjunto de regras de comparar e ordenar texto. Na imagem de laboratório, `abelha, agua, Água, Bia, zé, Zeca`; com `COLLATE \"C\"`, que compara bytes, `Bia, Zeca, abelha, agua, zé, Água`. A ordem vista numa máquina pode não ser a da outra",
      },
      {
        id: "bd-comparacoes-que-enganam--acento-e-invisivel",
        text: "Um “ã” pode ser um caractere só ou um “a” seguido do til combinante: aparecem iguais, comparam diferente e têm comprimentos diferentes. `normalize(nome, NFC)` junta. Espaço não separável (`chr(160)`) vem de página e planilha, e `trim` comum não o remove: `btrim(nome, ' ' || chr(160) || chr(9))` remove. `length` e `octet_length` denunciam o que a tela esconde",
      },
      {
        id: "bd-comparacoes-que-enganam--dia-instante-fuso",
        text: "Instante é um ponto no tempo; dia depende de onde se olha. `timestamptz '2026-03-01 22:30-03'` numa sessão em UTC aparece como dia 2, 01:30. O dia da cooperativa é `(quando AT TIME ZONE 'America/Fortaleza')::date`, que dá dia 1. O `AT TIME ZONE` com nome de região respeita mudanças de horário; número fixo não",
      },
      {
        id: "bd-comparacoes-que-enganam--fim-de-mes",
        text: "`quando BETWEEN '2026-03-01' AND '2026-03-31'`, com data e hora, perde quase todo o dia 31, porque o limite é a meia-noite em que ele começa. Use começo incluído e fim excluído: `quando >= '2026-03-01' AND quando < '2026-04-01'`. Somar um mês também surpreende: 31 de janeiro mais um mês dá 28 de fevereiro, e mais um mês dá 28 de março, e não 31",
      },
      {
        id: "bd-comparacoes-que-enganam--converter-sem-inventar",
        text: "Separe o que dá para ler do que não dá: `CASE WHEN pg_input_is_valid(replace(v, ',', '.'), 'numeric') THEN replace(v, ',', '.')::numeric END` devolve número ou vazio. `'0'` vira 0, e `'uns 40'` e texto vazio viram vazio. Liste os recusados com o texto original para alguém decidir. Nunca troque ilegível por zero: ele entra em soma e média como se fosse medida",
      },
    ],
    tools: [
      "`psql` no laboratório",
      "Uma cópia do dado sujo em tabela só de texto, sem tocar no original",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: procurar padrões em texto",
        url: "https://www.postgresql.org/docs/current/functions-matching.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: colação",
        url: "https://www.postgresql.org/docs/current/collation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de data e hora",
        url: "https://www.postgresql.org/docs/current/functions-datetime.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Unicode: algoritmo de ordenação de texto",
        url: "https://www.unicode.org/reports/tr10/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole amostras inventadas com os mesmos defeitos do seu dado e peça hipóteses de leitura, cada uma com um teste. A regra de conversão só vale depois de você contar, no banco, quantas linhas ela lê, quantas recusa e conferir algumas à mão.",
      prompt:
        "Uma coluna de texto deveria conter [número, data ou nome]. Amostra inventada, imitando os defeitos: [valores entre aspas, mantendo espaços].\n\nListe os formatos diferentes que você enxerga e, para cada um, uma consulta PostgreSQL que conte quantas linhas são daquele tipo. Marque os valores ambíguos, que poderiam significar duas coisas, e não escolha por mim. Só depois proponha a conversão, devolvendo vazio, e nunca zero, para o que não der para ler.",
    },
    challenge:
      "Crie uma tabela só de texto com trinta valores inventados que imitem uma importação ruim: vírgula, ponto de milhar, unidade escrita junto, texto vazio, zero, espaço nas pontas, dois jeitos de escrever o mesmo nome e uma data impossível. Entregue a consulta que converte o que dá, a lista do que ficou de fora com o motivo, a prova de que linhas lidas mais recusadas somam trinta e um `ORDER BY` errado ao lado do certo.",
    mastery: [
      "Prevê a ordem de números guardados como texto.",
      "Converte sem transformar o ilegível em zero e sem perder o zero verdadeiro.",
      "Filtra um mês inteiro em coluna com hora, sem perder o último dia.",
      "Acha diferença invisível entre dois textos comparando comprimentos.",
    ],
    selfCheck: [
      {
        question:
          "`WHERE nome = 'Zefa'` não acha um registro que na tela mostra Zefa. Como investigar?",
        answer:
          "Peça `length(nome)` e `octet_length(nome)` das linhas suspeitas. Quatro letras sem acento têm de dar 4 e 4. Um valor maior indica espaço no fim, caractere invisível ou acento decomposto. Depois trate a causa com `btrim` incluindo o espaço não separável, ou `normalize`.",
      },
      {
        question:
          "Uma venda feita às 22h30 do dia 31, no fuso de Fortaleza, aparece no mês seguinte. Por quê?",
        answer:
          "O instante está certo, mas o dia foi extraído num fuso à frente, como UTC, onde já era dia 1. Converta para o fuso do negócio antes de tirar a data ou defina os limites do mês como instantes nesse fuso.",
      },
    ],
  }),

  defineTopic("bd-conferir-a-consulta", {
    summary:
      "Tratar a própria consulta como suspeita: montar um banco pequeno com os casos ruins, refazer o número por outro caminho e listar só o que não fecha.",
    why: "O relatório da cooperativa somou 135,5 quilos, e a soma direta das entregas com dono também dá 135,5. Mesmo assim ele está errado: trinta quilos de uma pessoa foram parar em outra. Total que bate é a prova mais fraca, porque erros se compensam. Quem entrega um número precisa de uma segunda conta, independente da primeira, que aponte linha por linha onde as duas discordam, e que possa ser repetida no mês que vem.",
    subtopics: [
      {
        id: "bd-conferir-a-consulta--rodar-nao-e-acertar",
        text: "Mensagem de erro só aparece quando o banco não entende o comando. Junção que duplica, filtro que esquece o vazio e grupo por nome rodam e devolvem número plausível. Antes de enviar, pergunte: que linha deste banco faria a minha consulta errar, e o que eu veria se ela existisse?",
      },
      {
        id: "bd-conferir-a-consulta--banco-de-dez-linhas",
        text: "Faça um banco de estudo com cerca de dez linhas e a resposta calculada à mão, antes da consulta. Plante o caso feio: alguém sem entrega, alguém com três, dois nomes iguais, um peso vazio, uma entrega sem dono, dois pesos idênticos, uma data na borda do período. Se o resultado bate com a sua conta nesse banco, o raciocínio passou pelos casos; se não, o erro é fácil de seguir",
      },
      {
        id: "bd-conferir-a-consulta--total-que-se-anula",
        text: "Compare no grão do relatório, e não só no total. No exemplo, o relatório dá 30,5 à pessoa 1 e 60 à pessoa 2; a origem diz 60,5 e 30. A soma é idêntica. O mesmo acontece quando uma linha duplicada compensa outra omitida",
      },
      {
        id: "bd-conferir-a-consulta--outro-caminho",
        text: "A segunda conta precisa ser feita de outro jeito: sobre a tabela de origem, sem as junções do relatório, com o resumo mais simples possível. Copiar a consulta e trocar um nome repete o mesmo engano. Se o relatório nasce de cinco junções, a conferência soma a entrega sozinha por apicultor",
      },
      {
        id: "bd-conferir-a-consulta--listar-o-que-nao-fecha",
        text: "`SELECT apicultor_id, o.quilos, r.quilos FROM origem o FULL JOIN relatorio r USING (apicultor_id) WHERE o.quilos IS DISTINCT FROM r.quilos;`, com `origem` numa etapa `WITH` que soma as entregas com `WHERE apicultor_id IS NOT NULL`. As sem dono se conferem à parte: o `USING` não casa vazio com vazio, e um grupo sem dono nos dois lados apareceria como diferença que não existe. `FULL JOIN` acusa quem falta em qualquer lado, e `IS DISTINCT FROM` acusa vazio contra número. Zero linhas quer dizer que fechou; cada linha é um caso para investigar",
      },
      {
        id: "bd-conferir-a-consulta--contar-nas-juncoes",
        text: "Anote o `count(*)` antes e depois de cada junção. Entrega juntada com apicultor deve manter sete linhas; se virar nove, há chave repetida do outro lado; se virar seis, há entrega sem par, e o relatório precisa dizer o que fez com ela. Uma etapa por vez no `WITH` mostra onde o número mudou",
      },
      {
        id: "bd-conferir-a-consulta--tres-perguntas-prontas",
        text: "Há duplicata? Agrupe pelas colunas que deveriam identificar e peça `HAVING count(*) > 1`. Há órfão, isto é, entrega que aponta para um apicultor que não existe? `LEFT JOIN` e `WHERE a.id IS NULL AND e.apicultor_id IS NOT NULL`. Há vazio onde a conta precisa de valor? `WHERE quilos IS NULL OR apicultor_id IS NULL`. Rode as três na origem antes de acreditar num total; no exemplo, a última devolve as entregas 5 e 7",
      },
      {
        id: "bd-conferir-a-consulta--guardar-junto",
        text: "Salve a consulta de conferência no mesmo arquivo ou pasta do relatório, com um comentário (`--`) dizendo o que ela deve devolver. Rode as duas em seguida, sobre os mesmos dados. Se outra pessoa estiver gravando no intervalo, a diferença pode vir daí; como congelar o que as duas leem é assunto da fase de concorrência",
      },
      {
        id: "bd-conferir-a-consulta--diferenca-esperada",
        text: "Às vezes a conta não deve fechar: o relatório exclui entrega sem dono de propósito. Então a conferência lista essa parte separada, com quantidade e peso, e o relatório diz: “há 1 entrega sem apicultor, 12 quilos, fora deste total”. Diferença conhecida e escrita é informação; diferença silenciosa é defeito",
      },
    ],
    tools: [
      "`psql` no laboratório",
      "Um arquivo `.sql` com o relatório e a conferência lado a lado",
      "pgTAP, para quem quiser transformar a conferência em teste (assunto adiante)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: diferença entre resultados com `EXCEPT`",
        url: "https://www.postgresql.org/docs/current/queries-union.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `IS DISTINCT FROM`",
        url: "https://www.postgresql.org/docs/current/functions-comparison.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pgTAP: testes escritos em SQL",
        url: "https://pgtap.org/documentation.html",
        free: true,
        lang: "en",
        note: "Leitura opcional, para depois.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente como o colega que quer derrubar o seu número: peça dados que quebrem a consulta, e não uma consulta nova. A conta de referência faça você, à mão, porque se as duas vierem do mesmo lugar elas concordam no erro.",
      prompt:
        "Esta consulta deveria responder: [pergunta, incluindo quem entra e quem fica de fora]. Tabelas: [colunas, sem dados reais]. Consulta:\n[cole]\n\nNão reescreva. Invente no máximo dez linhas que façam esta consulta dar resposta errada sem gerar erro, diga qual seria o número certo nesses dados e qual ela devolveria. Vou rodar para conferir se você acertou. Se não conseguir quebrar a consulta, diga o que precisaria saber sobre as tabelas para continuar tentando.",
    },
    challenge:
      "Pegue um dos resumos que você fez nos tópicos anteriores e escreva a conferência dele: um banco de dez linhas com pelo menos quatro casos feios, a resposta calculada à mão, a segunda conta por outro caminho e a consulta que lista só as divergências. Plante de propósito dois erros que mantêm o total igual e mostre que a sua conferência os acusa. Entregue o arquivo e um parágrafo com o que ela não seria capaz de pegar.",
    mastery: [
      "Calcula a resposta esperada antes de olhar o resultado.",
      "Escreve uma conferência que usa caminho diferente do relatório.",
      "Lista divergências por item, e não só pelo total.",
      "Declara por escrito o que ficou fora do número.",
    ],
    selfCheck: [
      {
        question: "Por que uma conferência que nunca devolve linhas pode ser inútil?",
        answer:
          "Porque pode estar incapaz de acusar: junção que descarta quem falta, `<>` que ignora vazio ou comparação da consulta com ela mesma. Teste-a com um erro plantado. Se ela continuar vazia, o defeito é da conferência.",
      },
      {
        question:
          "O relatório soma por apicultor e a conferência soma a tabela de entregas inteira. Basta?",
        answer:
          "Só pega diferença no total. Trocas entre pessoas e erros que se compensam passam. Compare no mesmo grão do relatório, com junção completa, e também o total como segunda checagem.",
      },
    ],
  }),
];
