import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_02: Topic[] = [
  defineTopic("an-da-dinamica-ao-sql", {
    summary:
      "Escrever como consulta SQL o resumo que você já fez arrastando campos: o que era filtro, linha e valor vira cláusula, e o resultado é conferido contra a planilha.",
    why: "A tabela dinâmica guarda os cliques dentro do arquivo, onde quase não se leem: na semana seguinte é preciso abrir cada caixa para saber qual filtro estava ligado. SQL (linguagem para fazer perguntas a tabelas guardadas em um banco de dados) deixa a pergunta escrita: dá para reler, mandar para outra pessoa e rodar de novo quando os dados mudam. Aqui ela entra como tradução, e não como linguagem a aprender do zero.",
    subtopics: [
      {
        id: "an-da-dinamica-ao-sql--por-que-escrever",
        text: "Consulta é um texto que pede um resultado a um banco. Vantagens sobre o clique: fica registrada, pode ser revisada por outra pessoa, roda igual amanhã e mostra, em palavras, o que entrou. Custo: erro de digitação impede a resposta, e é preciso saber o nome de cada coluna. Aqui só se lê. A única exceção é arrumar a sua cópia de um arquivo importado, mais adiante, com `UPDATE`, que altera valores. A planilha continua útil, inclusive para conferir a consulta",
      },
      {
        id: "an-da-dinamica-ao-sql--lado-a-lado",
        text: "Lado a lado. Pergunta: “quantos empréstimos cada casa fez em março?”. Na dinâmica: filtro no mês, `casa` em linhas, contagem em valores. Escrito: `SELECT casa, COUNT(*) AS saidas FROM emprestimo WHERE saiu >= '2026-03-01' AND saiu < '2026-04-01' GROUP BY casa ORDER BY saidas DESC, casa;`. Os nomes são os das colunas da tabela `emprestimo`: `id`, `casa`, `ferramenta`, `saiu`, `prazo` e `voltou`. Datas vão como texto no formato ano, mês e dia",
      },
      {
        id: "an-da-dinamica-ao-sql--cada-caixa-uma-clausula",
        text: "Cada caixa vira uma parte da consulta. Origem da dinâmica: `FROM emprestimo`. Filtro: `WHERE`, que escolhe as linhas antes de contar. Linhas: `GROUP BY casa`, e a mesma `casa` repetida no `SELECT`. Valores: `COUNT(*)`, `SUM(…)` ou `AVG(…)` (contar, somar, média), com um nome dado por `AS`. Campo em colunas não tem tradução direta: usa-se uma conta por coluna, como `COUNT(*) FILTER (WHERE ferramenta = 'escada') AS escada`",
      },
      {
        id: "an-da-dinamica-ao-sql--filtrar-grupo",
        text: "Filtrar o resumo. “Só as casas com três empréstimos ou mais” não é filtro de linha, porque a contagem ainda não existe quando o `WHERE` age. Vai em `HAVING`, depois do `GROUP BY`: `GROUP BY casa HAVING COUNT(*) >= 3`. Na planilha, é o filtro aplicado sobre os valores da dinâmica. Use `WHERE` para o que se decide olhando uma linha e `HAVING` para o que se decide olhando o grupo",
      },
      {
        id: "an-da-dinamica-ao-sql--ordem-e-desempate",
        text: "Sem `ORDER BY`, a ordem das linhas não é prometida. `ORDER BY saidas DESC, casa` põe o maior primeiro e, no empate, segue o nome. Com Barra e Centro empatadas em 4 saídas e a Ilha com 2, o desempate decide que Barra vem antes em toda execução. A segunda coluna de ordem parece detalhe até um relatório mudar de cara sem ter mudado de dado",
      },
      {
        id: "an-da-dinamica-ao-sql--tres-contagens",
        text: "Três contagens que a dinâmica mistura. `COUNT(*)` conta linhas; `COUNT(voltou)` conta as linhas em que `voltou` está preenchido; `COUNT(DISTINCT casa)` conta valores diferentes. Numa tabela de dez empréstimos, com duas ferramentas ainda fora, em três casas, saem 10, 8 e 3. A pergunta “quantos” precisa dizer quantos o quê. Quem não souber o que cada uma faz volta a `bd-resumir-em-grupos`",
      },
      {
        id: "an-da-dinamica-ao-sql--a-mesma-resposta",
        text: "Conferir é obrigatório na primeira vez: monte a dinâmica e rode a consulta sobre os mesmos dados. Compare número de linhas, total geral e duas células escolhidas. Se divergir, procure nesta ordem: filtro diferente (borda de data, cancelados), contagem de linhas contra distintos, vazios, número ou data que entrou como texto, origem que não é a mesma. A divergência costuma estar na pergunta ou no dado que entrou, e não no banco, e achar a causa ensina mais que ver os dois iguais",
      },
      {
        id: "an-da-dinamica-ao-sql--onde-praticar",
        text: "Para praticar, o próprio site roda SQL sobre tabelas pequenas, e o SQLite ou o DuckDB instalados na máquina leem um arquivo `.csv`. Se travar em filtro, junção ou grupo, o caminho é `bd-perguntar-a-uma-tabela`, `bd-juntar-tabelas` e `bd-resumir-em-grupos`, na área de Banco de dados, que ensinam a linguagem por inteiro. Aqui o alvo é ler e escrever a pergunta de quem analisa, e não administrar banco. Antes de calcular sobre um arquivo seu, leia o item seguinte",
      },
      {
        id: "an-da-dinamica-ao-sql--arquivo-importado",
        text: "Arquivo importado engana calado. No SQLite, `.import --csv emprestimo.csv emprestimo` cria a tabela com toda coluna como texto (se o arquivo separa por ponto e vírgula, acrescente `--colsep ';'` depois de `--csv`), e a célula vazia como `''`, não como `NULL`. Com multas 9, 10.5 e 100, `multa > 10` traz as três, `MAX(multa)` responde 9 e a ordem sai 10.5, 100, 9. Na sua cópia, antes de qualquer conta, rode `UPDATE emprestimo SET voltou = NULL WHERE TRIM(voltou) = '';`, repetindo em cada coluna que pode faltar, e escreva `CAST(multa AS REAL)` onde compara, ordena ou calcula. Para o menor valor, `CAST(NULLIF(TRIM(multa), '') AS REAL)`, senão o vazio conta como zero. Código se compara com aspas: `id = '3'`",
      },
      {
        id: "an-da-dinamica-ao-sql--data-e-virgula-do-arquivo",
        text: "O arquivo de uma planilha brasileira traz mais duas armadilhas. Data gravada como `05/03/2026` se compara errado com `'2026-04-01'`, sem erro nenhum: antes de exportar, mude o formato das colunas de data na planilha para `AAAA-MM-DD`, e confira com `SELECT MIN(saiu), MAX(saiu) FROM emprestimo;`. Vírgula decimal corta o número: `CAST('10,5' AS REAL)` dá 10, e `CAST(REPLACE(multa, ',', '.') AS REAL)` dá 10,5. Com ponto de milhar, como em `1.250,50`, tire o ponto antes, com outro `REPLACE`, ou o valor vira 1,25. O DuckDB lê a data brasileira e já traz `NULL`; para o número, avise na leitura: `read_csv('arquivo.csv', decimal_separator = ',', thousands = '.')`",
      },
      {
        id: "an-da-dinamica-ao-sql--o-que-muda-entre-bancos",
        text: "Os bancos diferem em detalhes. No SQLite, um nome criado com `AS` pode ser usado no `HAVING`; no PostgreSQL, não, e repete-se a conta. Datas: o SQLite usa `strftime('%Y-%m', saiu)`, o PostgreSQL e o BigQuery têm `date_trunc`, com argumentos em ordens diferentes. `FILTER` existe no SQLite e no PostgreSQL; no BigQuery usa-se `COUNTIF`. Ao copiar consulta de outro lugar, confira em qual banco ela foi escrita",
      },
    ],
    tools: [
      "O SQL do próprio site, com SQLite",
      "SQLite ou DuckDB na máquina, para um arquivo seu",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: o comando SELECT",
        url: "https://www.sqlite.org/lang_select.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: funções de agregação",
        url: "https://www.sqlite.org/lang_aggfunc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: expressões de tabela e agrupamento",
        url: "https://www.postgresql.org/docs/current/queries-table-expressions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: comparação com SQL",
        url: "https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sql.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a dinâmica descrita em palavras e peça a tradução comentada linha a linha; depois mude um requisito e reescreva sozinho. Rode tudo e compare com a planilha.",
      prompt:
        "Montei uma tabela dinâmica assim: origem com as colunas [nomes], filtro [qual], linhas [campo], colunas [campo ou nenhum], valores [conta e campo]. Traduza para uma consulta SQL que rode em SQLite, explicando qual parte veio de qual caixa, sem usar nada que eu não precise. Diga depois duas situações em que a consulta e a dinâmica dariam números diferentes, para eu testar. Não use dado pessoal. Depois que eu rodar, vou colar o resultado dos dois lados: se diferirem, faça uma pergunta de cada vez até acharmos o filtro ou a contagem que mudou.",
    },
    challenge:
      "Escolha três perguntas que você já respondeu com tabela dinâmica e escreva as três consultas. Rode sobre os mesmos dados (no site, no SQLite ou no DuckDB; se importar um `.csv` no SQLite, trate antes o vazio, o número e a data que entraram como texto), ponha o resultado ao lado do resumo da planilha e, onde diferirem, escreva a causa. Inclua uma consulta com filtro de grupo e uma com desempate que importe.",
    mastery: [
      "Traduz filtro, linha, valor e ordem de uma dinâmica para as partes da consulta",
      "Escolhe entre contar linhas, preenchidos e distintos a partir da pergunta",
      "Separa o que vai em `WHERE` do que vai em `HAVING`",
      "Confere a consulta contra a planilha e explica cada diferença",
    ],
    selfCheck: [
      {
        question: "“Casas com mais de 10 empréstimos em março” usa `WHERE`, `HAVING` ou os dois?",
        answer:
          "Os dois. O mês é uma condição de linha e vai no `WHERE`; o limite de 10 é sobre a contagem de cada casa, que só existe depois de agrupar, e vai no `HAVING`.",
      },
      {
        question: "Por que pedir `ORDER BY saidas DESC, casa` em vez de só `saidas DESC`?",
        answer:
          "Porque casas empatadas podem sair em qualquer ordem, e o relatório mudaria de uma execução para outra sem mudança nos dados. A segunda coluna fixa o desempate.",
      },
    ],
  }),

  defineTopic("an-fracao-em-sql", {
    summary:
      "Escrever uma taxa em SQL começando pela definição, em português, de quem conta em cima, quem conta embaixo e quem fica fora, e cuidar da divisão de inteiros, do grupo vazio e do prazo que ainda não venceu.",
    why: "“Que parte dos empréstimos atrasa?” parece uma conta só, e tem pelo menos quatro decisões escondidas: se quem não devolveu entra, se o prazo de hoje já venceu, se a devolução no dia conta como atraso e se o banco vai cortar as casas decimais sem avisar. Cada uma produz um número plausível. A consulta certa é a que repete a definição que alguém aceitou.",
    subtopics: [
      {
        id: "an-fracao-em-sql--em-portugues-primeiro",
        text: "Escreva antes em duas frases. Em cima: “empréstimos que voltaram depois do prazo ou que ainda não voltaram”. Embaixo: “empréstimos cujo prazo já venceu”. Todo de cima tem de estar embaixo; se não estiver, a taxa passa de 100%. Depois leve cada frase para a consulta: a de baixo costuma virar `WHERE`, e a de cima, uma condição dentro da conta. Se não consegue escrever as frases, ainda não há o que calcular",
      },
      {
        id: "an-fracao-em-sql--taxa-como-media",
        text: "Uma taxa é a média de zeros e uns. Para a parte dos pedidos que foi recusada, `AVG(CASE WHEN situacao = 'recusado' THEN 1.0 ELSE 0 END)` marca cada pedido com 1 se foi recusado e 0 se não, e tira a média; multiplicado por 100 vira porcentagem. Equivale a somar os uns e dividir pela contagem. A forma com `CASE` escreve o critério por extenso, e é fácil trocar a regra num lugar só. Com a condição dentro da conta, o total de embaixo continua todo lá",
      },
      {
        id: "an-fracao-em-sql--condicao-dentro-ou-fora",
        text: "Condição dentro da conta ou no `WHERE` muda quem é contado. Se o `WHERE` pede `voltou > prazo`, sobram só atrasados e a taxa dá 100%. Se pede `voltou IS NOT NULL`, quem nunca devolveu some das duas pontas, e a casa com mais gente fora parece a melhor. Regra: o `WHERE` define o universo (o de baixo); o que é o “sim” vai dentro da conta. Releia o `WHERE` perguntando quem ele deixou de fora. Há quem calcule só sobre os devolvidos, e a fase de indicador faz isso; aí os vencidos ainda fora têm de aparecer num segundo número ao lado. Diga no nome da coluna qual das duas é",
      },
      {
        id: "an-fracao-em-sql--divisao-de-inteiros",
        text: "Divisão de inteiros corta. No SQLite, `7/2` dá 3 e `3/9` dá 0; no PostgreSQL também. Some `SUM(…)/COUNT(*)` e a taxa sai 0 para quase todo grupo. Escreva `1.0 * SUM(…) / COUNT(*)` ou `100.0 * …`, com o ponto, ou use `AVG` com `1.0`. Zero em todas as linhas de uma taxa é o sintoma. No BigQuery, `/` devolve número com casas; não conte com isso ao levar a consulta de um banco a outro",
      },
      {
        id: "an-fracao-em-sql--ninguem-embaixo",
        text: "Grupo sem ninguém embaixo. Se a Serra não tem empréstimo vencido, o `GROUP BY` sobre os empréstimos nem a mostra, e quem lê pode supor que ela vai bem. Numa consulta sem grupo, o divisor `COUNT(*)` pode ser zero. Dividir um número por zero devolve vazio no SQLite e dá erro no PostgreSQL, como em `COUNT(*) FILTER (…) / COUNT(*)`; escrever `NULLIF(COUNT(*), 0)` no divisor devolve vazio nos dois. Vazio quer dizer “sem caso”, e não zero por cento. Mostre a Serra a partir de uma lista de casas, como no tópico seguinte",
      },
      {
        id: "an-fracao-em-sql--prazo-de-hoje",
        text: "O prazo de hoje ainda não venceu. Fixe a data de referência, como `'2026-04-01'`, e pergunte `prazo < '2026-04-01'`. Com `<=`, quem vence hoje entra embaixo sem ter tido o dia para devolver. Com `voltou >= prazo` em cima, devolver no dia vira atraso, o contrário da regra da casa. Uma data escrita na consulta deixa o resultado repetível; `date('now')` muda o número a cada dia",
      },
      {
        id: "an-fracao-em-sql--grupo-de-tres",
        text: "Taxa de grupo pequeno salta. Uma casa com 3 vencidos e 1 atraso mostra 33%; com um atraso a mais, 67%. Outra com 300 vencidos quase não se mexe com um caso. Comparar as duas pela porcentagem é comparar o acaso de uma com o hábito da outra. Filtrar os grupos com poucos casos pode, desde que você diga quais saíram e com que corte; o corte é escolha sua, e não uma lei",
      },
      {
        id: "an-fracao-em-sql--contagem-junto",
        text: "Mostre sempre os dois números com a taxa: `COUNT(*) FILTER (WHERE situacao = 'recusado') AS recusados, COUNT(*) AS pedidos, ROUND(100.0 * COUNT(*) FILTER (WHERE situacao = 'recusado') / COUNT(*), 1) AS taxa`. Quem lê decide o peso, e quem confere refaz a conta. Arredonde no fim, com `ROUND(…, 1)`; somar taxas já arredondadas ou tirar a média delas dá outro número. Para a taxa da rede toda, faça a consulta sem `GROUP BY`, e não a média das casas",
      },
    ],
    tools: ["O SQL do próprio site, com SQLite", "Papel, para as duas frases de cima e de baixo"],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: expressões, `CASE` e comparações com vazio",
        url: "https://www.sqlite.org/lang_expr.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: funções de agregação",
        url: "https://www.sqlite.org/lang_aggfunc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de agregação",
        url: "https://www.postgresql.org/docs/current/functions-aggregate.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes da consulta, escreva a definição e peça ao assistente que invente linhas capazes de separar duas leituras dela. Rode as linhas e veja qual leitura a sua consulta segue.",
      prompt:
        "Minha definição de taxa: em cima [quem conta], embaixo [quem conta], data de referência [qual]. Antes de escrever SQL, dê seis linhas inventadas, cada uma testando uma borda (devolveu no dia, prazo é hoje, não devolveu, sem caso no grupo), e diga para cada uma se entra em cima, embaixo, ambos ou nenhum. Depois escreva a consulta para SQLite, com as contagens ao lado da taxa. Termine dizendo qual borda a minha definição não resolve e a pergunta que eu preciso levar a quem pediu a taxa.",
    },
    challenge:
      "Calcule a taxa de recusa de pedidos por casa numa tabela inventada com pelo menos 30 linhas, em que há pedidos cancelados e uma casa sem nenhum pedido no período. Escreva antes as duas frases. Entregue a consulta com contagens ao lado, a taxa da rede, o que acontece com a casa vazia e uma linha de teste para cada borda.",
    mastery: [
      "Define em palavras o que conta em cima, embaixo e fora antes de escrever",
      "Calcula a taxa sem perder casas decimais nem dividir por zero",
      "Testa as bordas: no dia do prazo, prazo de hoje, não devolvido",
      "Mostra as contagens junto e avisa quando a base é pequena",
    ],
    selfCheck: [
      {
        question: "Uma consulta mostra taxa zero em todas as casas. O que olhar primeiro?",
        answer:
          "Se a divisão é entre dois inteiros. `SUM(…)/COUNT(*)` corta as casas e dá zero sempre que o de cima é menor que o de baixo. Multiplique por `1.0` ou `100.0` antes de dividir.",
      },
      {
        question: "Por que filtrar `voltou IS NOT NULL` antes de calcular a taxa de atraso engana?",
        answer:
          "Porque, sozinha, a conta tira justamente quem está com a ferramenta fora e já passou do prazo, e a casa com mais casos assim sai melhorada. Esses entram em cima e embaixo ou, se a taxa for só sobre devolvidos, aparecem num segundo número ao lado.",
      },
    ],
  }),

  defineTopic("an-quem-ficou-de-fora", {
    summary:
      "Responder a perguntas sobre quem não aparece: partir da lista completa, juntar o movimento sem perder ninguém e distinguir zero de ausência, sem deixar a junção inflar as somas.",
    why: "A direção quer saber que sócios não pegaram nada desde o começo do ano. A tabela de empréstimos não tem como responder sozinha, porque quem não pegou não está lá. É preciso começar por quem existe (o cadastro) e trazer o movimento depois. Feito pela metade, o resultado perde justamente as pessoas procuradas, ou multiplica linhas e dobra o total das multas.",
    subtopics: [
      {
        id: "an-quem-ficou-de-fora--comecar-pela-lista-completa",
        text: "Comece pela tabela que tem todo mundo. Para sócios sem pedido, `FROM socio`; para ferramentas que nunca saíram, o catálogo; para dias sem movimento, um calendário. A pergunta “quem não” só se responde a partir da lista de quem existe. Antes, confirme que ela está em dia: um cadastro com quem já saiu da rede fabrica ausentes. A lista completa é a referência, e a outra tabela apenas anota o que houve",
      },
      {
        id: "an-quem-ficou-de-fora--juncao-que-preserva",
        text: "A junção que preserva a lista é `LEFT JOIN`: `SELECT s.nome, COUNT(p.id) AS pedidos FROM socio s LEFT JOIN pedido p ON p.socio_id = s.id GROUP BY s.id, s.nome;`. Quem não tem par continua, com as colunas do outro lado vazias. Conte `p.id`, e não `*`: `COUNT(*)` daria 1 para quem não pediu nada. Com quatro sócios inventados, sai 0 para Dora, 1 para Bento e 3 para Ana e Caio. A mecânica está em `bd-juntar-tabelas`",
      },
      {
        id: "an-quem-ficou-de-fora--on-ou-where",
        text: "Para contar só recusas de cada sócio, a condição vai no `ON`: `ON p.socio_id = s.id AND p.situacao = 'recusado'`. Todos continuam, com zero onde não houve. Se ela for para o `WHERE`, as linhas sem par são descartadas depois da junção, e sobra só quem teve recusa, como se os outros não existissem. Nenhum erro aparece. Confira o número de linhas contra o tamanho do cadastro",
      },
      {
        id: "an-quem-ficou-de-fora--zero-e-ausencia",
        text: "Zero de verdade e ausência de registro são coisas diferentes. Dora sem nenhum pedido pode ter entrado ontem, ou o caderno da casa dela pode não ter sido digitado. Zero pedidos é um fato só se a fonte cobre o período e a pessoa estava lá. Traga junto a data de entrada e a cobertura da fonte, e marque quem chegou há pouco. Um `NOT EXISTS` acha os sem par, mas não diz por quê",
      },
      {
        id: "an-quem-ficou-de-fora--calendario",
        text: "Dia sem movimento não tem linha. Para contar por dia, crie a lista de dias e junte: `WITH RECURSIVE d(dia) AS (SELECT '2026-03-01' UNION ALL SELECT date(dia, '+1 day') FROM d WHERE dia < '2026-03-07') SELECT d.dia, COUNT(e.id) FROM d LEFT JOIN emprestimo e ON e.saiu = d.dia GROUP BY d.dia;`. Dias parados aparecem com zero. Sem o calendário, a média por dia é calculada só sobre os dias com movimento, e sobe",
      },
      {
        id: "an-quem-ficou-de-fora--soma-que-dobra",
        text: "Juntar duas listas do mesmo empréstimo multiplica linhas. Se o empréstimo 6 tem duas multas (4,50 e 1,50) e dois avisos, juntar tudo dá quatro linhas para ele, e a soma das multas sai em dobro. No exemplo, as multas somam 9,00 e a consulta com as duas junções mostra 15,00. O total é o primeiro a ficar errado, e continua plausível. Compare sempre a soma depois da junção com a soma da tabela de origem",
      },
      {
        id: "an-quem-ficou-de-fora--resumir-antes",
        text: "A saída é resumir cada lista no nível do empréstimo antes de juntar: `WITH m AS (SELECT emprestimo_id, SUM(valor) v FROM multa GROUP BY emprestimo_id), a AS (SELECT emprestimo_id, COUNT(*) n FROM aviso GROUP BY emprestimo_id) SELECT SUM(m.v), SUM(a.n) FROM emprestimo e LEFT JOIN m ON m.emprestimo_id = e.id LEFT JOIN a ON a.emprestimo_id = e.id;`. Cada empréstimo ocupa uma linha, e os totais voltam a ser 9,00 e 3. O porquê está em `bd-resumir-em-grupos`, e a conferência passo a passo, em `bd-conferir-a-consulta`",
      },
      {
        id: "an-quem-ficou-de-fora--contar-linhas",
        text: "Conte linhas a cada passo. Comece com o tamanho da lista completa; depois de cada junção, `COUNT(*)` e `COUNT(DISTINCT s.id)`. Se o segundo caiu, alguém foi perdido; se o primeiro cresceu além do esperado, há mais de um par por linha. Escreva o esperado antes de rodar: “quatro sócios, sete pedidos, um sem pedido, portanto oito linhas na junção”. A conta feita antes é o que acusa o erro",
      },
    ],
    tools: [
      "O SQL do próprio site, com SQLite",
      "Uma tabela pequena com casos sem par de propósito",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: junções dentro do SELECT",
        url: "https://www.sqlite.org/lang_select.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: a cláusula WITH, inclusive recursiva",
        url: "https://www.sqlite.org/lang_with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tabelas juntadas e suas condições",
        url: "https://www.postgresql.org/docs/current/queries-table-expressions.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que preveja a quantidade de linhas antes de mostrar a consulta. A previsão é o que você testa; a consulta sem previsão não se confia. Guarde a previsão ao lado do resultado.",
      prompt:
        "Tenho as tabelas inventadas [liste colunas e quantas linhas]. A pergunta é: quais [itens] não tiveram [evento] no período [datas]. Antes do SQL, diga qual tabela deve ser o ponto de partida e quantas linhas a junção terá, com o raciocínio. Depois escreva a consulta para SQLite e uma segunda, com `NOT EXISTS`, que deve dar a mesma lista. Aponte o que faria as duas discordarem. Acrescente, para cada ausente, o que eu precisaria saber para chamar aquilo de zero de verdade em vez de falta de registro.",
    },
    challenge:
      "Numa rede inventada com 8 sócios, 20 pedidos e 6 multas, responda: quem não pediu nada em março, quantos pedidos recusados teve cada sócio (inclusive zero), quantos pedidos houve por dia incluindo os dias parados, e o total de multas por casa sem inflar. Para cada consulta, escreva antes o número de linhas esperado e compare.",
    mastery: [
      "Parte da lista completa quando a pergunta é sobre quem não aparece",
      "Põe a condição no `ON` ou no `WHERE` sabendo o que cada lugar faz",
      "Distingue zero de ausência de dado e diz o que falta saber",
      "Resume antes de juntar e confere contagens e somas",
    ],
    selfCheck: [
      {
        question:
          "Depois de juntar multas, o total geral ficou maior que a soma da tabela de multas. Por quê?",
        answer:
          "A junção repetiu linhas de multa: cada uma apareceu tantas vezes quantos pares existiam na outra tabela juntada. Resuma cada lista por empréstimo antes de juntar, ou some a multa sem a outra junção.",
      },
      {
        question: "Por que `COUNT(*)` dá 1 para quem não pediu nada após um `LEFT JOIN`?",
        answer:
          "Porque a pessoa continua com uma linha, de colunas vazias, e `*` conta linhas. Contar uma coluna do outro lado, como `p.id`, ignora o vazio e dá zero.",
      },
    ],
  }),

  defineTopic("an-comparar-periodos", {
    summary:
      "Comparar um período com outro sem se enganar: mês incompleto, mesmo trecho, mês do ano anterior, meses sem movimento e variação sobre base pequena.",
    why: "No dia 18 de março, a soma do mês é 57 contra 96 em fevereiro inteiro: uma queda de dois quintos que não existe. Fevereiro até o dia 18 também dá 57. A consulta estava certa e a comparação, não. Toda comparação de períodos carrega escolhas sobre o que é comparável, e quem pergunta raramente diz quais.",
    subtopics: [
      {
        id: "an-comparar-periodos--mes-que-nao-acabou",
        text: "Comece perguntando até quando vão os dados: `SELECT MAX(saiu) FROM emprestimo;`. Se o último dia é 18 de março, o mês de março tem 18 dias de informação, e não 31. O mês incompleto aparece como queda em qualquer resumo mensal. Três saídas: comparar o mesmo trecho dos dois meses, tirar o mês incompleto ou mostrá-lo marcado como parcial. Escolha e escreva, antes de alguém ler o gráfico sozinho",
      },
      {
        id: "an-comparar-periodos--mesmo-trecho",
        text: "Mesmo trecho: filtre cada mês até o mesmo dia. Numa tabela `saida`, com a data em `dia` e a quantidade em `n`, a conta é: `SUM(n) FILTER (WHERE CAST(strftime('%d', dia) AS INT) <= 18)`, agrupando por `strftime('%Y-%m', dia)`. Ou limite com o dia do último registro, para acompanhar sozinho: `(SELECT CAST(strftime('%d', MAX(dia)) AS INT) FROM saida)`. No dia 31, meses menores entram inteiros; diga que a comparação é até o dia 18, na legenda",
      },
      {
        id: "an-comparar-periodos--dias-uteis",
        text: "Meses não têm os mesmos dias úteis nem os mesmos sábados. Numa casa inventada em que sábado move três vezes mais que um dia de semana, março do ano passado somou 63 até o dia 18, com três sábados, e este, 57, com dois: a diferença vem quase toda do calendário. Conte os sábados e os feriados de cada lado, ou compare por dia aberto, dividindo pelo número de dias com casa funcionando",
      },
      {
        id: "an-comparar-periodos--ano-anterior",
        text: "Mesmo mês do ano anterior compara estação com estação: março contra março. Calcule com `date('2026-03-18', '-1 year')` e filtre o intervalo correspondente. Cuidado: a rede pode ter mudado em um ano (casa nova, acervo maior), e aí a comparação mistura crescimento e comportamento. Quando faltar um ano de dados, diga, em vez de usar o mês anterior como se fosse a mesma coisa",
      },
      {
        id: "an-comparar-periodos--linha-anterior",
        text: "`LAG` traz o valor da linha anterior: `SELECT mes, total, LAG(total) OVER (ORDER BY mes) AS anterior FROM por_mes;`. Aqui `por_mes` tem uma linha por mês, com `mes` e `total`. A primeira não tem anterior e sai vazia. A variação é `100.0 * (total - anterior) / anterior`, calculada numa etapa seguinte, porque o apelido `anterior` não vale no mesmo `SELECT`. `LAG` olha a linha de cima, não o mês de calendário anterior. Janelas, molduras e empates estão em `bd-janelas-vizinhas`; aqui basta saber o que a linha anterior significa nesta consulta",
      },
      {
        id: "an-comparar-periodos--mes-sem-movimento",
        text: "Se um mês não teve nenhuma linha, ele não aparece, e o `LAG` de abril compara com fevereiro achando que é março. Monte a lista de meses e junte o movimento a partir dela, com `COALESCE(SUM(…), 0)`. Antes, confirme que zero é verdade: mês sem registro por falta de digitação não deve virar zero. A diferença entre “não houve” e “não temos” precisa aparecer na saída",
      },
      {
        id: "an-comparar-periodos--base-pequena",
        text: "Variação sobre base pequena assusta: de 2 para 5 é 150%, e são três empréstimos. Quando o valor anterior é zero, não há variação percentual a calcular; `NULLIF(anterior, 0)` devolve vazio e você escreve “passou de 0 a 3”. Ponha a diferença em quantidade ao lado da porcentagem e não ordene um ranking de variação sem olhar o tamanho de cada linha",
      },
      {
        id: "an-comparar-periodos--data-do-corte",
        text: "Diga a data do corte em toda saída: “dados até 18 de março, mês parcial, comparado com 1 a 18 de fevereiro”. Guarde o corte numa coluna ou numa variável da consulta em vez de escrevê-lo em cinco lugares. Somar meses com o `'-1 month'` do SQLite tem uma armadilha: `date('2026-03-31', '-1 month')` dá `2026-03-03`, porque fevereiro não tem dia 31. Para achar o mês anterior, parta do primeiro dia: `date(x, 'start of month', '-1 month')`",
      },
    ],
    tools: ["O SQL do próprio site, com SQLite", "Um calendário, para contar sábados e feriados"],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: funções de janela",
        url: "https://www.sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: funções de data e hora",
        url: "https://www.sqlite.org/lang_datefunc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Metabase Learn: comparar períodos em séries",
        url: "https://www.metabase.com/learn/metabase-basics/querying-and-dashboards/time-series/time-series-comparisons",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre ao assistente a série resumida e peça que liste o que torna dois pontos não comparáveis antes de calcular qualquer variação. Cada item vira um teste na sua consulta.",
      prompt:
        "Tenho totais por mês inventados: [cole]. Os dados vão até [data]. A rede [mudou ou não mudou] no período. Antes de calcular variação, liste tudo que pode tornar um mês incomparável com o outro (dias incompletos, sábados, feriados, mês sem registro, base pequena) e como verificar cada um com SQL no SQLite. Só então proponha a comparação e a frase que eu escreveria ao lado dela. Se faltar informação para decidir se um mês é comparável, pergunte a mim em vez de supor, e não complete meses que eu não mandei.",
    },
    challenge:
      "Gere (à mão ou com um programa) movimento diário inventado de catorze meses, com um mês sem registro e o último mês pela metade. Entregue três comparações do último mês: com o mês anterior inteiro, com o mesmo trecho dele e com o mesmo trecho do ano anterior. Explique qual você mostraria e o que a primeira faria alguém concluir por engano.",
    mastery: [
      "Descobre até quando vão os dados antes de comparar",
      "Compara o mesmo trecho e considera sábados, feriados e dias abertos",
      "Usa a linha anterior sem deixar um mês ausente distorcer a conta",
      "Escreve a data do corte e a base junto da variação",
    ],
    selfCheck: [
      {
        question:
          "O painel mostra queda de 40% no mês corrente, no dia 18. Qual é a primeira pergunta?",
        answer:
          "Se o mês atual está sendo comparado, incompleto, com um mês inteiro. Refaça com o mesmo trecho do mês anterior e diga até que dia vai a informação.",
      },
      {
        question: "Abril compara com fevereiro em vez de março numa consulta com `LAG`. Por quê?",
        answer:
          "Março não tem linhas, então não existe na série, e a linha anterior a abril é fevereiro. Parta de uma lista de meses e junte o movimento, ou calcule o mês anterior por data.",
      },
    ],
  }),

  defineTopic("an-participacao-e-acumulado", {
    summary:
      "Mostrar quanto cada item pesa no total, somar em ordem até um corte e reunir a cauda sem esconder o que há nela, sabendo de qual total se fala.",
    why: "A direção quer investir nas ferramentas que mais saem. A lista por participação mostra que quatro itens fazem 80 de cada 100 saídas, e é tentador cortar o resto. Mas participação depende do que se chama de total, do período e da ordem no empate, e a ferramenta rara pode ser a única que justifica a ida de alguém à casa. A conta informa a escolha; não a faz.",
    subtopics: [
      {
        id: "an-participacao-e-acumulado--parte-em-cada-linha",
        text: "Parte do total em cada linha, sem perder as linhas: `SELECT ferramenta, saidas, ROUND(100.0 * saidas / SUM(saidas) OVER (), 1) AS parte FROM uso;`. A tabela `uso` tem uma linha por item, com `ferramenta` e `saidas`, e `OVER ()` diz “some a tabela toda e repita o valor em cada linha”. Com furadeira 120, escada 60, serra 30, lixadeira 30, plaina 24, trena 18, serrote 12 e alicate 6 (300 no total), a furadeira pesa 40%. O `100.0` evita a divisão de inteiros",
      },
      {
        id: "an-participacao-e-acumulado--acumulado-em-ordem",
        text: "Acumulado é a soma até aqui, na ordem escolhida: `SUM(saidas) OVER (ORDER BY saidas DESC, ferramenta)`. Dividido pelo total vira porcentagem acumulada: 40, 60, 70, 80, 88, 94, 98, 100. A ordem do `OVER` e a do `ORDER BY` final precisam combinar, ou a coluna parece errada. O que se lê é “as três primeiras fazem 70% das saídas”",
      },
      {
        id: "an-participacao-e-acumulado--empate",
        text: "Empate na ordem. Sem a segunda coluna, `SUM(saidas) OVER (ORDER BY saidas DESC)` trata lixadeira e serra, ambas com 30, como um bloco só e mostra 240 nas duas. Com o desempate por nome, mostra 210 e 240. Nenhum dos dois está errado, mas respondem a coisas diferentes; e o corte de 70% muda de item conforme a escolha. Decida o desempate, e diga se o corte cai no meio de um empate",
      },
      {
        id: "an-participacao-e-acumulado--quantos-fazem-oitenta",
        text: "“Quantos itens fazem 80 de cada 100 saídas?” Aqui, quatro de oito. Conte as linhas com acumulado menor que 80 e some uma, a que cruza o limite. O número 80 é convenção que alguém escolheu; teste 70 e 90 e veja se a conclusão muda. E não transforme a regra em lei: se os itens forem parecidos, o corte não separa nada. Olhe o desenho antes de falar em poucos e muitos",
      },
      {
        id: "an-participacao-e-acumulado--cauda",
        text: "A cauda, os muitos itens pequenos, merece uma olhada. Um alicate que sai pouco pode ser barato de manter e a razão de alguém se associar; um serrote que quebra muito custa caro apesar da pouca participação. Participação mede frequência, não custo, receita nem importância. Antes de propor cortar, traga outra medida (custo de manutenção, pedidos recusados) e pergunte a quem usa",
      },
      {
        id: "an-participacao-e-acumulado--o-total-caiu",
        text: "Participação sobe quando o total cai. Se a furadeira foi de 120 saídas em 300 para 110 em 220, ela passou de 40% para 50% saindo menos. Quem ler só a porcentagem concluirá que cresceu. Ponha a quantidade ao lado e compare os totais dos dois períodos. A mesma coisa vale para uma casa “ganhar peso” porque outra fechou por uma semana",
      },
      {
        id: "an-participacao-e-acumulado--outros",
        text: "Agrupar a cauda em “outros” deixa a tabela legível: `CASE WHEN saidas < 30 THEN 'outros' ELSE ferramenta END`, com `GROUP BY` sobre essa expressão. Diga quantos itens entraram (quatro, somando 60, ou 20%) e permita abrir. “Outros” maior que o segundo item indica corte mal escolhido. Ponha-o no fim da lista mesmo quando for grande, com `ORDER BY nome = 'outros', n DESC`, para não passar por um item",
      },
      {
        id: "an-participacao-e-acumulado--totais-diferentes",
        text: "Duas participações só se comparam com o mesmo total. “40% das saídas” e “40% do valor do acervo” falam de somas diferentes; “40% na Barra” e “40% na rede”, de universos diferentes. Na mesma tabela, escreva o total no cabeçalho ou no título da coluna. Para participação dentro de cada casa, o total é o da casa: `SUM(saidas) OVER (PARTITION BY casa)`, e as partes de cada casa somam 100",
      },
    ],
    tools: ["O SQL do próprio site, com SQLite", "Uma planilha, para desenhar a lista ordenada"],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: funções de janela",
        url: "https://www.sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial de funções de janela",
        url: "https://www.postgresql.org/docs/current/tutorial-window.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: agrupar, transformar e acumular",
        url: "https://pandas.pydata.org/docs/user_guide/groupby.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente duas recomendações opostas a partir da mesma lista e identifique qual total e qual período cada uma usou. Depois escolha, com um dado que não está na lista.",
      prompt:
        "Esta é uma lista inventada de itens com quantidade de saídas: [cole]. Escreva a consulta SQLite com participação, acumulado e desempate explícito. Depois defenda duas decisões opostas a partir dela, cada uma com a frase numérica que a sustenta, e diga que informação que não está na tabela resolveria a disputa. Não recomende sem essa informação. Use só os itens que eu colar. Se houver empate na ordem, diga como o corte muda com o desempate, e não esconda nenhum item dentro de “outros” sem listar quais são.",
    },
    challenge:
      "Monte o uso de doze ferramentas inventadas em dois meses. Entregue a tabela com parte e acumulado de cada mês, a lista das que fazem 80 de cada 100, o grupo “outros” aberto e um parágrafo apontando um item cuja participação subiu com a quantidade caindo. Inclua a medida que faltaria para decidir o que cortar.",
    mastery: [
      "Calcula parte e acumulado com desempate e total declarado",
      "Mostra quantidade ao lado da participação e compara totais entre períodos",
      "Reúne a cauda em um grupo visível e que se pode abrir",
      "Diz o que a participação não mede antes de recomendar",
    ],
    selfCheck: [
      {
        question: "A participação de um item subiu. Ele cresceu?",
        answer:
          "Não necessariamente. Participação é razão: sobe se o item cresce ou se o resto encolhe. Compare a quantidade do item e o total nos dois períodos antes de afirmar.",
      },
      {
        question: "Por que o desempate muda o acumulado numa janela ordenada?",
        answer:
          "Sem desempate, linhas com o mesmo valor entram juntas na soma e mostram o mesmo acumulado. Com uma segunda coluna na ordem, cada uma soma na sua vez, e o corte pode passar entre elas.",
      },
    ],
  }),

  defineTopic("an-regra-num-lugar-so", {
    summary:
      "Escrever a regra de negócio uma vez, com nome, testá-la com casos conhecidos e deixar a consulta legível para outra pessoa conferir e mudar.",
    why: "A palavra atraso aparece na consulta do relatório, na da lista de cobrança, na do painel e na do fechamento. A direção passa a tolerar dois dias, alguém muda três e esquece uma, e duas telas mostram números diferentes para a mesma coisa. O problema não é a consulta: é a regra copiada. Uma regra num lugar só muda num lugar só e se testa uma vez.",
    subtopics: [
      {
        id: "an-regra-num-lugar-so--quatro-copias",
        text: "Procure as cópias. Quantas consultas e planilhas têm `voltou > prazo`? Cada uma é uma chance de divergir, e costumam divergir em detalhe: uma inclui o dia do prazo, outra ignora quem não devolveu. Faça uma lista com o nome de cada saída e a sua versão da regra. A lista já é um resultado: mostra por que dois números do mesmo assunto não batem, e qual é o combinado",
      },
      {
        id: "an-regra-num-lugar-so--etapas-com-nome",
        text: "`WITH` dá nome a um passo, e o passo seguinte usa o nome: `WITH vencidos AS (SELECT * FROM emprestimo WHERE prazo < '2026-04-01'), avaliado AS (SELECT casa, voltou IS NULL OR voltou > prazo AS atrasou FROM vencidos) SELECT casa, AVG(atrasou) FROM avaliado GROUP BY casa;`. Cada etapa faz uma coisa e pode ser rodada sozinha para conferir. Nomes que dizem o conteúdo (`vencidos`, `avaliado`) valem mais que `t1` e `t2`",
      },
      {
        id: "an-regra-num-lugar-so--visao",
        text: "Uma visão guarda a consulta no banco com um nome: `CREATE VIEW situacao_emprestimo AS SELECT *, CASE WHEN prazo >= '2026-04-01' THEN NULL WHEN voltou IS NULL OR voltou > prazo THEN 1 ELSE 0 END AS atrasado FROM emprestimo;`. Quem consulta usa `situacao_emprestimo` como tabela. A regra fica num lugar; criar visão exige permissão no banco, e quem só lê pede a quem administra. Visões e funções estão em `bd-codigo-dentro-do-banco`",
      },
      {
        id: "an-regra-num-lugar-so--nome-com-unidade",
        text: "Nome de coluna diz o que é e em que unidade: `dias_de_atraso`, `multa_em_reais`, `taxa_de_atraso_pct`. `valor`, `total` e `x` obrigam o leitor a abrir a consulta. Uma coluna de 0 e 1 com nome de pergunta (`atrasado`) soma contagem de atrasos e tira média de taxa sem explicação. Se a mesma coluna aparece em várias saídas, mantenha o mesmo nome em todas",
      },
      {
        id: "an-regra-num-lugar-so--comentario-de-decisao",
        text: "Comentário explica a decisão, não o comando. `-- conta linhas` não ajuda; `-- prazo de hoje ainda não venceu; combinado com a direção em março` diz quem decidiu e quando. Uma linha no topo com a pergunta respondida, a fonte e o período evita que a consulta seja reaproveitada para outra coisa. Comentário desatualizado mente: quando mudar a regra, mude o texto junto",
      },
      {
        id: "an-regra-num-lugar-so--que-se-le",
        text: "Formate para ler: cada cláusula em sua linha, uma coluna por linha quando forem várias, recuo dentro do `CASE`, apelidos curtos e iguais em todo o arquivo. Evite `SELECT *` em relatório, porque o resultado muda se a tabela ganhar coluna. Peça a outra pessoa que explique a consulta em voz alta: onde ela parar, falta uma etapa nomeada ou um comentário de decisão",
      },
      {
        id: "an-regra-num-lugar-so--caso-de-teste",
        text: "Caso de teste com resposta conhecida: uma tabela pequena inventada, com um empréstimo de cada tipo (no prazo, no dia, um dia depois, fora e vencido, fora e não vencido), e o resultado que você calculou à mão. Rode a consulta sobre ela antes de rodar sobre os dados de verdade, e de novo quando mudar a regra. O teste é o que diz se a mudança fez o que você queria, e mais nada",
      },
      {
        id: "an-regra-num-lugar-so--mudar-a-regra",
        text: "Meça o custo de mudar. Guarde a tolerância em um só ponto, por exemplo `WITH regra(tolerancia) AS (VALUES (2))`, e compare `julianday(COALESCE(voltou, '2026-04-01')) - julianday(prazo) > tolerancia`. Na tabela dos exercícios desta fase, sem tolerância a casa Barra tem 2 atrasos em 4 vencidos; com dois dias, 1 em 4. Mudou um número em um lugar, e todas as saídas acompanharam. Compare com quantos lugares você teria de editar antes",
      },
    ],
    tools: [
      "O SQL do próprio site, com SQLite",
      "Um arquivo `.sql` versionado ou datado, com a pergunta no topo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: a cláusula WITH",
        url: "https://www.sqlite.org/lang_with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas com WITH",
        url: "https://www.postgresql.org/docs/current/queries-with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt: métricas definidas num lugar só",
        url: "https://docs.getdbt.com/docs/build/metrics-overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que reescreva uma consulta sua em etapas nomeadas sem mudar o resultado, e prove com o caso de teste que nada mudou. Se mudou, volte e entenda onde.",
      prompt:
        "Aqui está uma consulta SQLite que responde [pergunta]: [cole]. Reescreva em etapas com `WITH`, deixando a regra de atraso em um único lugar, sem alterar o resultado. Liste o que mudou de fato na lógica, se algo mudou. Proponha um caso de teste com linhas inventadas e o resultado esperado calculado à mão, incluindo a borda do prazo. Não invente colunas que não existam. Se você notar que a regra está ambígua, pergunte antes de reescrever, e mostre as duas leituras possíveis.",
    },
    challenge:
      "Pegue três consultas suas que usam a mesma regra, liste as diferenças entre as versões e reescreva-as sobre uma etapa ou visão comum. Crie a tabela de teste com resposta conhecida, rode antes e depois e então mude a tolerância de um para dois dias, anotando quantos lugares você tocou e quais números mudaram.",
    mastery: [
      "Localiza as cópias de uma regra e compara o que cada uma faz",
      "Organiza a consulta em etapas nomeadas que se conferem sozinhas",
      "Testa a regra com uma tabela pequena de resposta conhecida",
      "Muda a regra num único ponto e prova o efeito",
    ],
    selfCheck: [
      {
        question: "Duas telas mostram números de atraso diferentes. Por onde começar?",
        answer:
          "Pela definição que cada uma usa: procure a regra em cada consulta (dia do prazo, quem não devolveu, data de corte). Depois leve a regra combinada para um lugar só e faça as duas telas usarem-na.",
      },
      {
        question: "Para que serve um caso de teste numa consulta que só lê dados?",
        answer:
          "Para saber se a regra faz o que se quer antes de confiar no total: com linhas conhecidas, o resultado esperado é calculado à mão, e uma mudança que quebre algo aparece na hora.",
      },
    ],
  }),
];
