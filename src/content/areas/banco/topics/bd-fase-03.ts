import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_03: Topic[] = [
  defineTopic("bd-janelas-vizinhas", {
    summary:
      "Fazer contas que olham as linhas vizinhas sem juntar nada em grupo: anterior e próxima, posição com empate, acumulado, média móvel e as primeiras de cada grupo, controlando a moldura de cada conta.",
    why: "“Quanto cada entrega representa do total” e “quanto o apicultor trouxe a mais que da vez anterior” precisam da linha e do conjunto ao mesmo tempo, e o `GROUP BY` apaga a linha. A janela resolve, e traz uma armadilha própria: duas entregas no mesmo dia recebem o mesmo acumulado, porque a moldura que vale quando nada é dito trata empates como um bloco. O resultado parece certo, menos justamente nos dias movimentados.",
    subtopics: [
      {
        id: "bd-janelas-vizinhas--sem-derrubar-linhas",
        text: "Uma função com `OVER` calcula sobre um conjunto de linhas e devolve o valor em cada uma, sem reduzir o resultado. `sum(quilos) OVER ()` é o total geral ao lado de cada entrega, e `round(100 * quilos / sum(quilos) OVER (), 1)` dá a participação: a entrega de 40 num total de 155 é 25,8 por cento. Os exemplos deste tópico usam seis entregas próprias, em março de 2026, nesta ordem de `id` (pessoa, quilos, dia): 1, 30, dia 1; 2, 20, dia 2; 1, 25, dia 2; 3, 25, dia 5; 2, 40, dia 9; 1, 15, dia 10",
      },
      {
        id: "bd-janelas-vizinhas--dividir-ordenar-olhar",
        text: "Dentro do `OVER`, `PARTITION BY apicultor_id` separa as linhas em partes que não se enxergam, e `ORDER BY entregue_em, id` dá a sequência dentro de cada parte. Essa ordem é da conta, e não do resultado: repita o `ORDER BY` no fim da consulta. Uma cláusula `WINDOW w AS (…)` dá nome à janela usada várias vezes",
      },
      {
        id: "bd-janelas-vizinhas--anterior-e-proxima",
        text: "`lag(quilos) OVER w` traz o valor da linha anterior e `lead`, o da próxima. Na primeira de cada parte não há anterior: vem vazio, a não ser que se dê o padrão no terceiro argumento, `lag(quilos, 1, 0)`. Zero como padrão afirma que houve uma entrega de zero, e isso raramente é o que se quer dizer",
      },
      {
        id: "bd-janelas-vizinhas--tres-posicoes",
        text: "Com 40, 30, 25, 25, 20: `row_number` dá 1, 2, 3, 4, 5 e precisa de desempate (`ORDER BY quilos DESC, id`) para repetir o resultado; `rank` dá 1, 2, 3, 3, 5, pulando depois do empate; `dense_rank` dá 1, 2, 3, 3, 4, sem pular. “Os três primeiros” muda de tamanho conforme a escolha",
      },
      {
        id: "bd-janelas-vizinhas--moldura",
        text: "A moldura é o trecho da parte que a conta enxerga. Com `ORDER BY` e nada mais, vai do começo até a linha atual e todas as empatadas com ela: no dia 2 de março, as duas entregas mostram acumulado 75. `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` conta linha a linha: 50 e 75. Para acumulado, escreva a moldura e o desempate",
      },
      {
        id: "bd-janelas-vizinhas--linha-valor-grupo",
        text: "`ROWS 6 PRECEDING` são as sete últimas linhas, não sete dias. `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` é o dia atual e os seis anteriores, mesmo que faltem datas; no exemplo, em 9 de março soma 65. `GROUPS 1 PRECEDING` toma o dia atual e o dia anterior que teve entrega. Média móvel sobre dias sem registro ignora os zeros que faltam",
      },
      {
        id: "bd-janelas-vizinhas--ultimo-preenchido",
        text: "`last_value` com a moldura padrão devolve a própria linha (ou o empate), não o fim da parte: peça `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`. Para repetir a última medida sobre os vazios, `last_value(quilos) IGNORE NULLS OVER (ORDER BY dia)` (desde a 19). Antes dela, conta-se `count(quilos) OVER (ORDER BY dia)` para formar blocos e pega-se o `max` de cada bloco",
      },
      {
        id: "bd-janelas-vizinhas--primeiras-de-cada-grupo",
        text: "Três jeitos para as duas maiores de cada apicultor: numerar com `row_number` numa subconsulta e filtrar `n <= 2`; `CROSS JOIN LATERAL` com uma subconsulta que ordena e usa `LIMIT 2` para cada apicultor; e, quando é só a primeira, `SELECT DISTINCT ON (apicultor_id) … ORDER BY apicultor_id, quilos DESC, id`, que é do PostgreSQL",
      },
      {
        id: "bd-janelas-vizinhas--nao-entra-no-where",
        text: "`WHERE row_number() OVER () = 1` responde `window functions are not allowed in WHERE`: a janela é calculada depois do filtro e do agrupamento. Calcule numa etapa `WITH` e filtre na seguinte. Pela mesma ordem, o `WHERE` da consulta reduz o que a janela enxerga: filtrar o mês antes muda o total e o acumulado",
      },
    ],
    tools: ["`psql` no laboratório", "Uma tabela pequena com datas repetidas e datas faltando"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de janela (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-window.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: lista das funções de janela",
        url: "https://www.postgresql.org/docs/current/functions-window.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: sintaxe da janela e da moldura",
        url: "https://www.postgresql.org/docs/current/sql-expressions.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente linhas com empate e data faltando e calcule à mão a coluna esperada antes de rodar. Janela com moldura errada devolve número plausível, e só a comparação linha a linha com a sua conta mostra o desvio.",
      prompt:
        "Preciso de uma conta por linha no PostgreSQL: [acumulado, média dos últimos dias, posição, primeiras de cada grupo]. Regra para empate: [diga]. Dias sem registro contam como: [zero ou não entram]. Tabela e linhas inventadas:\n[cole]\n\nAntes do SQL, mostre numa tabela o valor esperado para cada linha e marque onde empate ou dia faltando mudam o resultado. Depois escreva a consulta com a moldura explícita, explique cada palavra dela e diga o que mudaria no resultado se eu a tirasse.",
    },
    challenge:
      "Numa tabela inventada de entregas com pelo menos quinze linhas, datas repetidas e dias sem registro, produza: participação no total, diferença para a anterior de cada pessoa, acumulado, média dos últimos sete dias de calendário e as duas maiores de cada um. Entregue a tabela calculada à mão de pelo menos seis linhas, a consulta e a demonstração de duas molduras que dão resultados diferentes, com a explicação.",
    mastery: [
      "Calcula sobre o conjunto mantendo cada linha.",
      "Escolhe entre os três tipos de posição dizendo o que o empate faz.",
      "Escreve a moldura e prevê a diferença entre linha, valor e grupo.",
      "Pega as primeiras de cada grupo com desempate.",
    ],
    selfCheck: [
      {
        question:
          "O acumulado mostra o mesmo valor nas duas entregas de um dia. É defeito do banco?",
        answer:
          "Não. A moldura padrão com `ORDER BY` inclui todas as linhas empatadas com a atual, e as duas têm a mesma data. Acrescente o `id` à ordem e declare `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` para somar uma a uma.",
      },
      {
        question: "Como listar os apicultores cuja última entrega foi menor que a anterior?",
        answer:
          "Numa etapa, calcule `lag(quilos)` por apicultor e numere de trás para frente com `row_number() OVER (PARTITION BY apicultor_id ORDER BY entregue_em DESC, id DESC)`. Na seguinte, filtre a linha número 1 em que `quilos < anterior`. Quem só tem uma entrega fica de fora, porque o anterior é vazio.",
      },
    ],
  }),

  defineTopic("bd-buracos-e-sequencias", {
    summary:
      "Trabalhar com o que não está na tabela e com o que vem em sequência: dias faltando, numeração com saltos, períodos contínuos, intervalos que se tocam e quantos estavam abertos ao mesmo tempo.",
    why: "A coordenação pergunta em que dias ninguém registrou visita ao apiário da Serra. Nenhuma consulta sobre a tabela de visitas responde, porque o dia sem visita não tem linha. Pergunta também quantas vezes o entreposto foi aberto, e a tabela traz chegadas e saídas que se sobrepõem, com três pessoas juntas contando como três. São perguntas sobre o que falta e sobre continuidade, e pedem técnica própria.",
    subtopics: [
      {
        id: "bd-buracos-e-sequencias--lista-completa",
        text: "Para achar o ausente, crie o que deveria existir e compare. `generate_series(date '2026-04-01', date '2026-04-10', interval '1 day')` gera os dias; um `LEFT JOIN` com as visitas e `WHERE v.dia IS NULL` devolve 4, 5, 6 e 9 de abril no exemplo. Os limites vêm da pergunta, não dos dados: se o primeiro dia faltou, `min(dia)` não o conhece",
      },
      {
        id: "bd-buracos-e-sequencias--numero-que-pulou",
        text: "Com recibos 101, 102, 105, 106, 110, `lead(numero) OVER (ORDER BY numero)` traz o seguinte; onde a diferença passa de 1, o buraco vai de `numero + 1` a `proximo - 1`: 103 a 104 e 107 a 109. Salto em `id` gerado pelo banco é esperado; salto em numeração de documento pede explicação",
      },
      {
        id: "bd-buracos-e-sequencias--agrupar-dias-seguidos",
        text: "Em dias consecutivos, a data e a posição (`row_number`) crescem juntas, então `dia - posição` fica constante no bloco e muda quando há salto. Escreva `dia - (row_number() OVER (ORDER BY dia))::int AS grupo`: sem o `::int`, o banco recusa tirar da data um `bigint`, o inteiro grande que `row_number` devolve. Agrupe por essa diferença e peça `min`, `max` e `count`: três períodos, de 3, 2 e 1 dia. Tire dias repetidos antes, senão a diferença se desloca",
      },
      {
        id: "bd-buracos-e-sequencias--inicio-e-fim",
        text: "Outro caminho, que serve a qualquer critério: marcar com 1 a linha que começa um período (porque a anterior está longe) e somar as marcas com `count(*) FILTER (…) OVER (ORDER BY …)`. A soma acumulada vira o número do período, e o agrupamento devolve começo e fim de cada um",
      },
      {
        id: "bd-buracos-e-sequencias--juntar-intervalos",
        text: "Estadas são intervalos `[chegou, saiu)`. `range_agg(tstzrange(chegou, saiu))` une os que se cruzam ou se encostam e devolve um conjunto de intervalos; `unnest` abre em linhas. Cinco estadas (8:00 a 9:00, 8:30 a 10:00, 10:00 a 10:30, 10:45 a 11:00 e 12:00 a 13:00) viram três períodos: 8:00 a 10:30, 10:45 a 11:00 e 12:00 a 13:00",
      },
      {
        id: "bd-buracos-e-sequencias--abertos-ao-mesmo-tempo",
        text: "Transforme cada estada em dois eventos, +1 na chegada e -1 na saída, com `UNION ALL`, e some com janela: `sum(delta) OVER (ORDER BY quando, delta)`. O `delta` na ordem faz a saída das 10:00 vir antes da chegada das 10:00, coerente com o fim excluído. O máximo da soma é o pico",
      },
      {
        id: "bd-buracos-e-sequencias--tolerancia",
        text: "“Até 20 minutos de intervalo é a mesma visita”: compare cada chegada com o maior fim visto antes, `max(saiu) OVER (ORDER BY chegou, id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)`, e marque começo novo se passar do limite. Use o maior fim, e não o da linha anterior, porque uma estada longa pode cobrir várias curtas. Nas cinco estadas do exemplo, ficam duas visitas, a primeira das 8:00 às 11:00",
      },
      {
        id: "bd-buracos-e-sequencias--borda-do-periodo",
        text: "Relatório das 9:30 às 10:15 não pode somar a estada inteira de quem só passou pela borda. Filtre por sobreposição (`chegou < fim AND saiu > inicio`) e recorte com `greatest(chegou, inicio)` e `least(saiu, fim)`. Filtrar por `chegou` dentro do período perde quem já estava lá",
      },
    ],
    tools: [
      "`psql` no laboratório",
      "Papel quadriculado para desenhar os intervalos antes de juntar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: funções que devolvem várias linhas",
        url: "https://www.postgresql.org/docs/current/functions-srf.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos de intervalo",
        url: "https://www.postgresql.org/docs/current/rangetypes.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de janela",
        url: "https://www.postgresql.org/docs/current/functions-window.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe os intervalos numa linha do tempo e peça ao assistente os casos que faltam no desenho: um dentro do outro, encostados, sem fim. Só depois peça a consulta e confira cada período contra o desenho.",
      prompt:
        "Tenho registros com começo e fim (ou só datas), inventados:\n[cole]\nQuero saber: [períodos contínuos, dias faltando, pico de simultâneos]. Regras: intervalo encostado conta como [um ou dois], tolerância de [valor], período pedido de [início] a [fim].\n\nPrimeiro liste os casos de borda que meus dados não têm e acrescente linhas para eles. Depois escreva a consulta em etapas `WITH`, dizendo o que conferir em cada uma. Se uma regra minha for ambígua, pergunte antes.",
    },
    challenge:
      "Invente um mês de registros de entrada e saída de um lugar, com sobreposições, um intervalo dentro de outro, dois encostados e dias vazios. Entregue: os dias sem registro, os períodos de dias seguidos, os intervalos unidos, o pico de presenças e as visitas com tolerância escolhida por você, mais o desenho em papel que confere dois desses resultados.",
    mastery: [
      "Gera a lista esperada para achar o que falta.",
      "Agrupa sequências e explica por que a diferença fica constante.",
      "Une intervalos e calcula quantos estavam abertos.",
      "Recorta as bordas do período pedido.",
    ],
    selfCheck: [
      {
        question: "Por que um `GROUP BY dia` com `count(*)` nunca mostra um dia com zero visitas?",
        answer:
          "Porque o grupo nasce das linhas existentes. Um dia sem linha não forma grupo. É preciso gerar os dias e juntar as visitas à esquerda, contando uma coluna da visita, que dá zero onde não houve.",
      },
      {
        question: "Duas estadas, 8 às 9 e 9 às 10, devem contar como um período?",
        answer:
          "Depende da regra, que precisa ser dita. Com fim excluído elas não se cruzam, mas se encostam, e `range_agg` as une num só. Para contar separadas, inicie um período novo quando `chegou >= ate_agora`, e não só quando for maior.",
      },
    ],
  }),

  defineTopic("bd-arvore-e-rede", {
    summary:
      "Percorrer relações que se encadeiam, como lotes de mel feitos de outros lotes: recursão em SQL, proporção ao longo do caminho, ciclos, busca para trás e para frente e formas de guardar o caminho.",
    why: "Um pote deu resultado ruim na análise. De que colmeias veio, e em que proporção? O lote dele foi misturado a partir de outro, que já era mistura. E no sentido contrário: se a colmeia 11 teve problema, que lotes precisam ser recolhidos? Uma junção resolve um nível, duas resolvem dois, e ninguém sabe quantos níveis há. A pergunta pede uma consulta que continue até acabar, e que não rode para sempre se alguém registrou um círculo.",
    subtopics: [
      {
        id: "bd-arvore-e-rede--pai-unico-ou-varios",
        text: "Se cada item tem no máximo um pai, basta a coluna `pai_id` na própria tabela, e o desenho é uma árvore. Se pode ter vários, como um lote feito de dois, a relação vai para uma tabela: `mistura(lote_id, parte_id, quilos)`, o que saiu e o que entrou. O lote tirado direto das colmeias fica em `colheita(lote_id, colmeia_id, quilos)`",
      },
      {
        id: "bd-arvore-e-rede--comeco-e-passo",
        text: "`WITH RECURSIVE atingido(lote) AS (SELECT 1 UNION SELECT m.lote_id FROM atingido a JOIN mistura m ON m.parte_id = a.lote) SELECT lote FROM atingido;`. A primeira parte é o começo; a segunda roda sobre as linhas recém-achadas até não aparecer nenhuma nova. A resposta aqui é 1, 4, 5 e 6: tudo que recebeu mel do lote 1",
      },
      {
        id: "bd-arvore-e-rede--proporcao",
        text: "Para trás, cada passo multiplica a fração do caminho pela parte: se o lote 5 tem 60 de 80 quilos do lote 3 e 20 do 4, e o 4 tem 30 do 1 e 10 do 2, então o lote 6, feito só do 5, é 75 por cento do 3, 18,75 do 1 e 6,25 do 2. Some por colmeia no fim, porque a mesma origem pode chegar por dois caminhos",
      },
      {
        id: "bd-arvore-e-rede--caminho-e-profundidade",
        text: "Leve na recursão um contador de nível e um vetor com o caminho: `ARRAY[lote_id, parte_id]` no começo e `caminho || m.parte_id` no passo. O caminho explica o resultado (“6, 5, 4, 1”) e ordena a lista como árvore. Em recursão use `UNION ALL` quando cada caminho importa: `UNION` juntaria linhas iguais de caminhos diferentes e erraria a soma",
      },
      {
        id: "bd-arvore-e-rede--ciclo",
        text: "Se alguém registrar que o lote 1 recebeu mel do 6, a recursão com `UNION ALL` não termina. Barre com `WHERE m.parte_id <> ALL (caminho)` ou declare `CYCLE lote SET ciclou USING caminho`, que marca a linha em que o círculo fechou. O certo é listar esses casos e corrigir o dado. `UNION` para sozinho na busca simples, mas esconde o círculo",
      },
      {
        id: "bd-arvore-e-rede--tras-e-frente",
        text: "Rastrear a origem sobe da mistura para as partes; recolher um produto desce das partes para o que foi feito com elas. A tabela é a mesma e a condição se inverte: `m.lote_id = a.lote` de um lado, `m.parte_id = a.lote` do outro. Índices nas duas colunas importam quando o volume cresce",
      },
      {
        id: "bd-arvore-e-rede--caminho-guardado",
        text: "Para árvore de pai único consultada muito, dá para gravar o caminho: a extensão `ltree` guarda `coop.picos.prateleira1` e acha tudo abaixo com `caminho <@ 'coop.picos'`. Outra forma é uma tabela com todos os pares (antepassado, descendente, distância): leitura simples e gravação mais trabalhosa, porque cada mudança altera muitos pares",
      },
      {
        id: "bd-arvore-e-rede--mover-um-galho",
        text: "Mover uma prateleira para o Crato, com `ltree`, é um `UPDATE` em todos os descendentes: `SET caminho = 'coop.crato' || subpath(caminho, nlevel('coop.picos')) WHERE caminho <@ 'coop.picos.prateleira1'`. Ensaie com `SELECT` antes. Com `pai_id`, muda-se uma linha só; o preço se paga nas leituras",
      },
      {
        id: "bd-arvore-e-rede--quando-e-grafo",
        text: "Recursão resolve bem hierarquia e rastreio com poucos níveis. Quando as perguntas passam a ser o menor caminho entre dois pontos, comunidades ou relações de muitos tipos em rede densa, o assunto é grafo, e há bancos feitos para isso, vistos mais à frente. O SQLite também tem `WITH RECURSIVE`",
      },
    ],
    tools: [
      "`psql` no laboratório",
      "A extensão `ltree`",
      "Papel para desenhar a árvore antes de consultar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas recursivas com `WITH`",
        url: "https://www.postgresql.org/docs/current/queries-with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: a extensão `ltree`",
        url: "https://www.postgresql.org/docs/current/ltree.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: a cláusula `WITH`",
        url: "https://www.sqlite.org/lang_with.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe a árvore de um caso pequeno e calcule as frações no papel. Depois peça a consulta e compare. Peça também um dado que quebre a recursão, e acrescente a proteção antes de usar em dado de verdade.",
      prompt:
        "Tenho relações encadeadas no PostgreSQL:\n[cole as tabelas e linhas inventadas, ou descreva]\nQuero: [origem, destino ou proporção] a partir de [item].\n\nExplique, em português, qual é o começo e qual é o passo da recursão antes do SQL. Mostre como evita ciclo, onde usa `UNION` ou `UNION ALL` e por quê, e calcule à mão o resultado esperado para os meus dados. Se a proporção depender de perda no caminho ou de datas, pergunte antes de escrever o SQL, e não suponha.",
    },
    challenge:
      "Monte um rastreio com pelo menos quatro níveis e um item que chega à mesma origem por dois caminhos (receitas, peças ou lotes). Entregue a consulta para trás com frações que somam um, a consulta para frente, a demonstração de um ciclo plantado e detectado, e a mesma hierarquia de pai único guardada com `ltree`, com um galho movido e conferido.",
    mastery: [
      "Separa começo e passo de uma recursão.",
      "Acumula proporção e soma caminhos que chegam à mesma origem.",
      "Protege a consulta contra ciclo e o relata.",
      "Escolhe entre coluna de pai, caminho guardado e tabela de pares.",
    ],
    selfCheck: [
      {
        question: "Por que `UNION` no lugar de `UNION ALL` pode estragar o cálculo de proporção?",
        answer:
          "Porque dois caminhos diferentes podem produzir a mesma linha (mesma parte e mesma fração), e `UNION` guarda uma só. A soma fica menor que um. Use `UNION ALL`, leve o caminho na linha e cuide do ciclo com uma condição própria.",
      },
      {
        question:
          "Uma junção simples entre `mistura` e `colheita` achou a origem de alguns lotes e não de outros. Por quê?",
        answer:
          "Ela anda um único passo. Lotes cujas partes também são misturas não têm colheita direta, e somem do resultado. A recursão continua descendo até chegar aos lotes que vieram de colmeias.",
      },
    ],
  }),

  defineTopic("bd-gravar-em-conjunto", {
    summary:
      "Gravar muitas linhas de uma vez e de forma que se possa repetir: carregar arquivo por uma tabela de passagem, separar o que é ruim, inserir ou atualizar, sincronizar com a origem e saber o que aconteceu.",
    why: "Todo fim de semana chega a planilha do Crato com os tambores. Gravada linha a linha por um programa, demora e para no meio quando uma vem errada, e ninguém sabe o que entrou. Rodada de novo, duplica. A carga precisa aceitar o arquivo como ele vem, mostrar o que não dá para ler, gravar o resto numa instrução e dar o mesmo resultado na segunda vez.",
    subtopics: [
      {
        id: "bd-gravar-em-conjunto--um-comando-muitas-linhas",
        text: "Um `INSERT … SELECT` ou um `UPDATE … FROM` trata dez mil linhas numa instrução, numa transação: menos idas ao servidor e tudo ou nada. Um laço no programa que grava uma a uma, confirmando cada uma, deixa metade da carga no banco quando falha no meio",
      },
      {
        id: "bd-gravar-em-conjunto--tabela-de-passagem",
        text: "Carregue o arquivo numa tabela só de texto, sem restrições: `\\copy passagem (numero, entreposto, safra, quilos) FROM '/tmp/tambores.csv' WITH (FORMAT csv, HEADER true)`, depois de `docker cp tambores.csv mel-pg:/tmp/tambores.csv`. `\\copy` lê um arquivo de onde o `psql` roda (no contêiner, o copiado para dentro); `COPY` sem a barra lê do servidor e exige permissão. Uma coluna de identidade guarda o número da linha",
      },
      {
        id: "bd-gravar-em-conjunto--recusar-sem-perder",
        text: "Separe com consultas: `pg_input_is_valid(replace(quilos, ',', '.'), 'numeric(6,1)')` diz o que converte e cabe na coluna; só com `'numeric'`, um `1234567` passaria e derrubaria a carga inteira. Confira do mesmo jeito `numero` e `safra`, com `'int'`, e depois a faixa, porque `-3` e `NaN` também são números válidos. Campo vazio não dá nem sim nem não: liste as ruins com `IS NOT TRUE`. As boas seguem para a tabela final; as ruins ficam na passagem, com o motivo, para alguém corrigir. Também há `COPY … ON_ERROR ignore`, que pula linha com erro de conversão; sem um registro do que pulou, é fácil perder dado sem notar",
      },
      {
        id: "bd-gravar-em-conjunto--atualizar-de-outra-tabela",
        text: "`UPDATE tambor t SET quilos = c.quilos FROM correcao c WHERE c.numero = t.numero AND …`. Se a tabela de correção tem duas linhas para o mesmo tambor, o banco usa uma delas, sem aviso e sem promessa de qual. Antes, agrupe pela chave com `HAVING count(*) > 1`, e junte pela chave inteira",
      },
      {
        id: "bd-gravar-em-conjunto--inserir-ou-atualizar",
        text: "`INSERT … ON CONFLICT (entreposto, safra, numero) DO UPDATE SET quilos = excluded.quilos`: `excluded` é a linha que ia entrar. A mesma chave duas vezes na carga derruba o comando (`cannot affect row a second time`); deixe uma com `DISTINCT ON`, pela ordem que diz qual vale. Exige uma restrição única sobre as colunas do conflito",
      },
      {
        id: "bd-gravar-em-conjunto--merge",
        text: "`MERGE` compara origem e destino e age por caso: `WHEN MATCHED`, `WHEN NOT MATCHED` e, desde a 17, `WHEN NOT MATCHED BY SOURCE`, que permite apagar o que sumiu. Com gente inserindo a mesma chave ao mesmo tempo, o `MERGE` não dá a garantia que o `ON CONFLICT` dá, de inserir ou atualizar; a documentação avisa que os dois não são intercambiáveis",
      },
      {
        id: "bd-gravar-em-conjunto--apagar-o-que-sumiu",
        text: "“Sumiu da origem” só vale se o arquivo é o retrato completo. Com um arquivo só do Crato, `NOT MATCHED BY SOURCE THEN DELETE` apagaria os tambores de Picos. Restrinja com `WHEN NOT MATCHED BY SOURCE AND t.entreposto = 'Crato'`, rode antes dentro de `BEGIN` e confira o que seria apagado",
      },
      {
        id: "bd-gravar-em-conjunto--saber-o-que-aconteceu",
        text: "`RETURNING` mostra as linhas gravadas; desde a 18, `old.quilos` e `new.quilos` dão o antes e o depois. Para saber se a linha é nova, olhe a chave, `old.id IS NULL`: um peso antigo vazio pode ser só um tambor que já existia sem pesar. No `MERGE`, `merge_action()` diz se foi inclusão, mudança ou exclusão. `ON CONFLICT DO NOTHING` não devolve a linha que já existia; `DO SELECT` devolve (desde a 19)",
      },
      {
        id: "bd-gravar-em-conjunto--repetir-da-no-mesmo",
        text: "A carga deve poder rodar duas vezes. Chave declarada, conflito tratado e `WHERE tambor.quilos IS DISTINCT FROM excluded.quilos` fazem a segunda execução não regravar o que está igual. Teste assim: rode, anote contagem e somas, rode de novo e compare. Soma que dobra revela inserção sem chave",
      },
    ],
    tools: ["`psql`, com `\\copy`", "Um arquivo CSV inventado com linhas boas, ruins e repetidas"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: `INSERT` e `ON CONFLICT`",
        url: "https://www.postgresql.org/docs/current/sql-insert.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `MERGE`",
        url: "https://www.postgresql.org/docs/current/sql-merge.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `COPY`",
        url: "https://www.postgresql.org/docs/current/sql-copy.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: como carregar muito dado",
        url: "https://www.postgresql.org/docs/current/populate.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva o arquivo, a chave e o que deve acontecer em cada caso: linha nova, igual, diferente, repetida no próprio arquivo e ausente. Peça o teste que roda duas vezes antes de pedir a carga. Os dados que você colar devem ser inventados.",
      prompt:
        "Vou carregar um arquivo CSV no PostgreSQL. Colunas e exemplos inventados:\n[cole]\nChave que identifica a linha: [colunas]. Linha nova: [o que fazer]. Igual: [o que fazer]. Ausente do arquivo: [o que fazer]. O arquivo é o retrato completo ou parcial: [diga].\n\nEscreva a tabela de passagem, a separação das linhas ruins, a gravação final e as consultas de conferência antes e depois. Aponte o que acontece se rodar duas vezes e se duas pessoas carregarem juntas.",
    },
    challenge:
      "Crie um CSV inventado com cinquenta linhas, incluindo texto em coluna de número, vírgula decimal, chave repetida e linhas que já existem no banco com outro valor. Entregue o roteiro que carrega por tabela de passagem, a lista das recusadas, o resultado com o antes e o depois de cada linha e a prova de que a segunda execução não muda contagem nem soma. Faça a versão com `MERGE` numa transação desfeita e compare.",
    mastery: [
      "Carrega um arquivo sem perder nem esconder linhas ruins.",
      "Grava com inserir ou atualizar, tratando a repetição dentro da carga.",
      "Sabe o que o `MERGE` faz e o que ele não garante.",
      "Prova que rodar de novo dá no mesmo.",
    ],
    selfCheck: [
      {
        question:
          "Um `UPDATE … FROM` atualizou uma linha com um valor e, noutro dia, com outro, usando a mesma tabela de origem. Por quê?",
        answer:
          "Há mais de uma linha de origem para a mesma linha de destino, e o banco usa uma qualquer. Elimine a repetição antes, escolhendo explicitamente qual vale, por data ou número de linha.",
      },
      {
        question: "Quando `ON CONFLICT` é preferível a `MERGE`?",
        answer:
          "Quando pode haver gente inserindo a mesma chave ao mesmo tempo e o que se quer é inserir ou atualizar, sem erro de duplicidade: o `ON CONFLICT DO UPDATE` garante um dos dois resultados. O `MERGE` vale quando há vários casos, inclusive apagar, numa sincronização que roda sozinha.",
      },
    ],
  }),

  defineTopic("bd-json-na-tabela", {
    summary:
      "Consultar e conferir documentos JSON guardados numa coluna: chegar aos valores e seus tipos, abrir listas em linhas, montar respostas, indexar o que se procura e promover a coluna o que virou regra.",
    why: 'O laboratório manda o laudo de pólen como um documento, e ele foi para uma coluna `jsonb`. Um dia o relatório pergunta a porcentagem média e descobre `61` em um, `"40"` entre aspas em outro, a chave ausente num terceiro e texto vazio no quarto. O documento aceita tudo. Saber consultar, conferir e, quando for o caso, tirar o campo de dentro é o que separa flexibilidade de bagunça.',
    subtopics: [
      {
        id: "bd-json-na-tabela--chegar-ao-valor",
        text: "`dados -> 'pct'` devolve JSON e `dados ->> 'pct'`, texto; para número, converta: `(dados ->> 'pct')::int`. `dados #>> '{analista,nome}'` desce vários níveis, e `dados['outros'][0]` usa colchetes. Chave escrita errada devolve vazio, sem erro, então confira o total de linhas com e sem valor",
      },
      {
        id: "bd-json-na-tabela--o-tipo-de-la",
        text: "`jsonb_typeof(dados -> 'pct')` diz `number`, `string`, `null`, `object` ou `array`. No exemplo, o laudo 1 tem `number`, o 2 tem `string`, e a conversão para `int` funciona nos dois, o que esconde a mistura. Ordenar e comparar `->>` é ordenar texto",
      },
      {
        id: "bd-json-na-tabela--ausente-nulo-vazio",
        text: "Três coisas diferentes: chave ausente (`dados ? 'principal'` é falso), chave com `null` (`jsonb_typeof` diz `null`) e texto vazio `\"\"`. `->>` devolve vazio do SQL tanto para ausente quanto para `null`. Decida o que cada uma significa no laudo (não analisado, sem planta predominante, erro) e trate",
      },
      {
        id: "bd-json-na-tabela--lista-em-linhas",
        text: "`jsonb_to_recordset(dados -> 'outros') AS o(planta text, pct int)` abre uma lista de objetos em linhas, usada com `CROSS JOIN LATERAL`, que roda a função para cada laudo. Laudo sem a lista some; para mantê-lo, use `LEFT JOIN LATERAL … ON true`. Depois de abrir, somas contam linhas de item, não laudos",
      },
      {
        id: "bd-json-na-tabela--montar-json",
        text: "`jsonb_build_object` monta um objeto com chaves escolhidas, e `jsonb_agg(… ORDER BY …)` junta várias linhas numa lista: dá para devolver um lote com seus laudos numa linha só. Peça apenas as colunas que o destino precisa; serializar a tabela inteira leva junto o que não devia sair",
      },
      {
        id: "bd-json-na-tabela--json-e-jsonb",
        text: "`json` guarda o texto como veio, com espaços e chaves repetidas, e reinterpreta a cada leitura. `jsonb` guarda decomposto, sem preservar ordem nem repetição (vale a última), aceita índice e tem mais operadores. Use `jsonb`, salvo quando precisar do texto exato recebido, como prova",
      },
      {
        id: "bd-json-na-tabela--conferir-a-forma",
        text: "`CHECK (jsonb_typeof(dados) = 'object')` e `CHECK (NOT dados ? 'pct' OR jsonb_typeof(dados -> 'pct') = 'number')` recusam forma errada na entrada. Criar a restrição em tabela com dado ruim falha (`is violated by some row`): liste as linhas, conserte e então crie. Para mudar um campo, `jsonb_set` ou `dados['analista']['nome'] = '\"Rui\"'`; `-` remove chave e `||` junta",
      },
      {
        id: "bd-json-na-tabela--reescreve-inteiro-e-indice",
        text: "Qualquer mudança num campo grava uma versão nova do documento inteiro e trava a linha toda: documento grande atualizado a toda hora custa caro. Um índice é uma estrutura à parte que acha linhas sem ler todas: um índice GIN em `dados` atende `@>` (contém); para uma chave comparada com `=`, um índice sobre `(dados ->> 'principal')`. O índice só ajuda a consulta escrita do mesmo jeito",
      },
      {
        id: "bd-json-na-tabela--promover-a-coluna",
        text: "Campo obrigatório, somado, filtrado sempre ou que aponta para outra tabela merece coluna. Passagem: `ADD COLUMN principal text`, preencher com `nullif(dados ->> 'principal', '')`, listar o que ficou sem valor, fazer os programas gravarem na coluna, depois restringir. Uma coluna gerada, `GENERATED ALWAYS AS (…)`, acompanha o documento sozinha",
      },
    ],
    tools: ["PostgreSQL no laboratório", "Documentos inventados com defeitos de propósito"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos JSON",
        url: "https://www.postgresql.org/docs/current/datatype-json.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: funções e operadores JSON",
        url: "https://www.postgresql.org/docs/current/functions-json.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: funções JSON",
        url: "https://www.sqlite.org/json1.html",
        free: true,
        lang: "en",
        note: "Parecidas no nome, com diferenças nos operadores; confira antes de copiar.",
      },
    ],
    ai: {
      strategy:
        "Cole um documento inventado com a mesma estrutura do real e peça consultas junto de documentos que as quebrem: chave ausente, tipo trocado, lista vazia. Rode os dois lados e decida o que vira restrição.",
      prompt:
        "Tenho uma coluna `jsonb` no PostgreSQL. Exemplo inventado de um documento:\n[cole]\nPreciso responder: [perguntas].\n\nPara cada pergunta, escreva a consulta e três documentos inventados que fariam o resultado sair errado sem erro (ausente, `null`, vazio, tipo diferente, lista vazia). Diga que `CHECK` impediria cada um e que campos você tiraria do documento para virar coluna, com o motivo. Rodarei cada consulta e cada `CHECK` no meu banco antes de aceitar.",
    },
    challenge:
      "Guarde vinte documentos inventados com listas aninhadas e defeitos plantados. Entregue: um relatório que separa ausente, nulo e vazio; a lista aberta em linhas mantendo quem não tem item; as restrições de forma, com o erro ao criá-las e o conserto; um índice com a consulta que o usa, mostrando o nome dele na resposta de `EXPLAIN` posto antes da consulta (em tabela pequena, o banco prefere ler tudo: para este teste, `SET enable_seqscan = off`; ler planos vem na fase 5); e a promoção de um campo a coluna.",
    mastery: [
      "Extrai valores com o tipo certo e detecta o que veio errado.",
      "Distingue ausente, nulo e texto vazio.",
      "Abre listas sem perder linhas.",
      "Decide o que continua no documento e o que vira coluna.",
    ],
    selfCheck: [
      {
        question: "`dados ->> 'principal' IS NULL` é verdadeiro. A chave existe?",
        answer:
          "Não dá para saber por essa condição: ela vale tanto para chave ausente quanto para chave com `null`. Use `dados ? 'principal'` para a existência e `jsonb_typeof` para o tipo.",
      },
      {
        question: "Por que um índice GIN em `dados` não ajudou `WHERE dados ->> 'pct' = '40'`?",
        answer:
          "O índice GIN padrão atende operadores como `@>` e `?`, sobre o documento. A comparação sobre o texto extraído precisa de um índice de expressão igual, `((dados ->> 'pct'))`, ou de a consulta ser reescrita com `@>`, que distingue o número `40` do texto `\"40\"`.",
      },
    ],
  }),

  defineTopic("bd-busca-em-portugues", {
    summary:
      "Montar uma caixa de busca decente dentro do banco: radical das palavras em português, palavras que não contam, acentos, peso de título, frase e exclusão, ordem por relevância e erro de digitação.",
    why: "Quem procura “mel” nas anotações com `LIKE '%mel%'` recebe a melancia plantada ao lado do apiário e perde “méis cristalizados”. Quem procura “analise” sem acento não acha “análise”. O usuário conclui que o registro não existe e cadastra de novo. A busca por palavra precisa entender a língua o bastante para não ser burra, e o PostgreSQL já traz a maior parte disso.",
    subtopics: [
      {
        id: "bd-busca-em-portugues--por-que-like-falha",
        text: "`corpo ILIKE '%mel%'` procura letras, não palavras: acha “melancia” e ignora plural. `LIKE` serve para código, prefixo e pedaço exato. Para palavra, o PostgreSQL tem busca textual: o texto vira `tsvector` (palavras reduzidas, com posições), a pergunta vira `tsquery`, e `@@` diz se casam",
      },
      {
        id: "bd-busca-em-portugues--radical-e-palavra-vazia",
        text: "`to_tsvector('portuguese', 'Os tambores chegaram amassados de Picos')` dá `'amass':4 'cheg':3 'pic':6 'tambor':2`: os radicais de tambores e amassados, sem “os” e “de”, que são palavras vazias. Uma pergunta só de palavras vazias não acha nada. O radical é mecânico: “mel” e “méis” saem diferentes, e é preciso saber disso",
      },
      {
        id: "bd-busca-em-portugues--acento",
        text: "Na configuração `portuguese`, “analise” vira `analis` e “análise”, `anális`: não se encontram. A extensão `unaccent` resolve numa configuração própria: `CREATE TEXT SEARCH CONFIGURATION pt_sem_acento (COPY = portuguese)` e `ALTER … MAPPING FOR hword, hword_part, word WITH unaccent, portuguese_stem`. Use a mesma configuração no texto e na pergunta",
      },
      {
        id: "bd-busca-em-portugues--peso-titulo-corpo",
        text: "Achar no título vale mais que no meio do texto: `setweight(to_tsvector('pt_sem_acento', coalesce(titulo, '')), 'A') || setweight(to_tsvector('pt_sem_acento', coalesce(corpo, '')), 'B')`. Sem o `coalesce`, uma nota de corpo vazio fica com a busca vazia e some até pelo título. Os pesos vão de A a D, e a função de relevância os leva em conta. No exemplo, “Mel cristalizado” fica acima da nota de umidade que cita mel",
      },
      {
        id: "bd-busca-em-portugues--frase-e-exclusao",
        text: '`websearch_to_tsquery` entende o que a pessoa digita numa caixa de busca: palavras soltas exigem todas, `"tambor chegou"` exige a frase, `or` aceita qualquer uma e `-venda` exclui. Não levanta erro de sintaxe, ao contrário de `to_tsquery`, que serve para consultas montadas pelo programa, como `(colmeia | caixa)`',
      },
      {
        id: "bd-busca-em-portugues--relevancia",
        text: "`ts_rank(busca, q)` dá uma nota para ordenar: `ORDER BY ts_rank(busca, q) DESC, id`. A nota serve para comparar resultados da mesma pergunta, não entre perguntas. Desempate é obrigatório, senão a paginação repete e pula. Se “mais recente primeiro” é o que as pessoas querem, a nota é o desempate, e não o contrário",
      },
      {
        id: "bd-busca-em-portugues--erro-de-digitacao",
        text: "A extensão `pg_trgm` compara pedaços de três letras. `similarity(titulo, 'tambor amasado')` dá 0,82 para “Tambor amassado”; para uma palavra dentro de texto maior, `'cristalisado' <% titulo` usa a semelhança por palavra. Use como segunda tentativa, quando a busca exata não achar, e mostre que o resultado é aproximado",
      },
      {
        id: "bd-busca-em-portugues--sinonimo-e-atualizar",
        text: "Sinônimo do ramo (caixa e colmeia) se trata ampliando a pergunta, ou com um dicionário de sinônimos configurado no servidor. Para não recalcular a cada busca, grave `busca` como coluna gerada `STORED` e crie índice GIN sobre ela: ela se atualiza junto com título e corpo. Mudar a configuração exige recalcular",
      },
      {
        id: "bd-busca-em-portugues--quando-basta",
        text: "Fica bom dentro do banco para listas de um sistema comum: uma língua, filtros junto, dado sempre em dia. Um motor de busca separado se justifica por necessidades que se mostram, como várias línguas, relevância afinada, sugestões enquanto digita ou volume que o banco não atende, e custa manter duas cópias em dia",
      },
    ],
    tools: [
      "PostgreSQL com as extensões `unaccent` e `pg_trgm`",
      "Uma lista de vinte buscas reais e o que cada uma deveria achar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: introdução à busca textual",
        url: "https://www.postgresql.org/docs/current/textsearch-intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas, peso e relevância",
        url: "https://www.postgresql.org/docs/current/textsearch-controls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: a extensão `unaccent`",
        url: "https://www.postgresql.org/docs/current/unaccent.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: a extensão `pg_trgm`",
        url: "https://www.postgresql.org/docs/current/pgtrgm.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Monte com o assistente a lista de buscas que as pessoas fariam, com erro, sem acento e no plural, e o resultado esperado de cada uma. Essa lista é o teste; qualquer mudança de configuração precisa passar por ela de novo.",
      prompt:
        "Vou fazer a busca de um sistema no PostgreSQL, em português. O que se guarda: [descreva campos e dê três textos inventados]. Quem busca e o que digita: [descreva].\n\nEscreva vinte buscas de teste com o resultado esperado, incluindo plural irregular, falta de acento, erro de digitação, sinônimo do ramo, frase e exclusão. Depois proponha a configuração e diga quais das vinte ela provavelmente não atende. Não afirme o que um dicionário faz sem eu rodar `to_tsvector`.",
    },
    challenge:
      "Carregue pelo menos quarenta textos inventados e monte a busca com coluna gerada, pesos e índice. Entregue a lista de quinze buscas com o esperado e o obtido, incluindo as que falharam e o motivo, a comparação com `ILIKE` para três delas, uma segunda tentativa por semelhança e a resposta de `EXPLAIN` citando o índice (em tabela pequena, o banco prefere ler tudo: para este teste, `SET enable_seqscan = off`).",
    mastery: [
      "Explica o que o radical e a palavra vazia fazem com um texto.",
      "Trata acento nos dois lados com a mesma configuração.",
      "Ordena por relevância com pesos e desempate.",
      "Sabe quando recorrer à semelhança e quando a um motor de busca.",
    ],
    selfCheck: [
      {
        question:
          "Por que procurar “análise” achou pouco, se o texto tem “analise” escrito sem acento?",
        answer:
          "Os radicais gerados diferem com e sem acento. É preciso uma configuração que passe `unaccent` antes do radical, usada tanto na coluna de busca quanto na pergunta, e recalcular o que já foi gravado.",
      },
      {
        question: "A busca não acha “méis” quando se digita “mel”. O que fazer?",
        answer:
          "Conferir com `to_tsvector` que os radicais são diferentes e tratar o caso: ampliar a pergunta com as duas formas ou configurar um dicionário de sinônimos. Teste os plurais irregulares do seu assunto em vez de supor que o radical resolve.",
      },
    ],
  }),

  defineTopic("bd-codigo-dentro-do-banco", {
    summary:
      "Escrever visões, funções, gatilhos e procedimentos no banco, saber o que cada um promete, testar e versionar esse código e decidir o que deve ficar no programa.",
    why: "A regra “tambor vendido não volta a cheio” precisa valer para o sistema, para o conserto manual e para a importação. Ela cabe num gatilho. O mesmo poder cria o pior tipo de surpresa: um `UPDATE` que grava em outra tabela, recusa com mensagem que ninguém reconhece ou demora, sem que nada no comando avise. Código no banco é código: precisa de nome, teste, versão e de alguém que saiba que ele existe.",
    subtopics: [
      {
        id: "bd-codigo-dentro-do-banco--visao",
        text: "`CREATE VIEW tambor_cheio AS SELECT * FROM tambor WHERE situacao = 'cheio';` dá nome a uma pergunta; não guarda dado, a consulta roda a cada uso. O `*` é expandido na criação: coluna acrescentada depois não aparece até recriar. Visão simples aceita `UPDATE`, o que surpreende quem a achava só de leitura",
      },
      {
        id: "bd-codigo-dentro-do-banco--funcao",
        text: "Função em SQL: `CREATE FUNCTION saldo_kg(p_entreposto text) RETURNS numeric LANGUAGE sql STABLE AS $$ SELECT coalesce(sum(quilos), 0) FROM tambor WHERE entreposto = p_entreposto AND situacao = 'cheio' $$;`. Os `$$` delimitam o corpo. PL/pgSQL acrescenta variáveis, condição e laço; use quando SQL puro não basta",
      },
      {
        id: "bd-codigo-dentro-do-banco--volatilidade",
        text: "`VOLATILE` (o padrão) pode mudar o banco e responder diferente; `STABLE` não muda e responde igual dentro de um comando; `IMMUTABLE` depende só dos argumentos, para sempre. É promessa sua, que o banco usa. Uma função `IMMUTABLE` que lê uma tabela (para testar, escreva `public.tabela` nela, senão o índice nem é criado) e entra num índice deixa o índice mentir: depois de mudar a tabela, a mesma busca dá resultados diferentes com e sem ele",
      },
      {
        id: "bd-codigo-dentro-do-banco--gatilho",
        text: "Gatilho é uma função que o banco chama sozinho. `BEFORE UPDATE … FOR EACH ROW` pode alterar ou barrar a linha com `RAISE EXCEPTION`; `AFTER` vê o resultado e serve para anotar. `NEW` e `OLD` são a linha depois e antes. Num `BEFORE`, `RETURN NULL` descarta a linha em silêncio: a gravação “funciona” e nada entra",
      },
      {
        id: "bd-codigo-dentro-do-banco--por-linha-ou-comando",
        text: "`FOR EACH ROW` roda uma vez por linha; `FOR EACH STATEMENT`, uma por comando, e, se for `AFTER`, com `REFERENCING NEW TABLE AS novas` enxerga o conjunto, muito mais barato em carga grande. No gatilho por linha, `WHEN (OLD.situacao IS DISTINCT FROM NEW.situacao)` evita chamar quando nada mudou. Gatilho que grava em outra tabela deve estar documentado onde quem faz o `UPDATE` vai procurar",
      },
      {
        id: "bd-codigo-dentro-do-banco--erro-sem-engolir",
        text: "`EXCEPTION WHEN unique_violation THEN …` trata um erro previsto, pelo nome. `WHEN OTHERS THEN NULL` engole tudo, inclusive falta de espaço e coluna inexistente, e devolve sucesso. Trate o que sabe o que fazer e deixe o resto subir; mensagem de `RAISE` deve dizer qual regra e qual registro",
      },
      {
        id: "bd-codigo-dentro-do-banco--procedimento",
        text: "Procedimento, chamado por `CALL`, pode fazer `COMMIT` no meio, útil para processar em partes; função não pode. Só funciona se o `CALL` estiver fora de uma transação aberta: dentro de um `BEGIN`, o `COMMIT` interno falha com `invalid transaction termination`. O que já foi confirmado não volta se uma parte posterior falhar",
      },
      {
        id: "bd-codigo-dentro-do-banco--testar-e-versionar",
        text: "pgTAP são funções de teste em SQL (`plan`, `throws_ok`, `is`, `finish`), rodadas entre `BEGIN` e `ROLLBACK` para não deixar rastro; não vem na imagem oficial: no laboratório, rode `apt-get update` e `apt-get install -y postgresql-19-pgtap` dentro do contêiner, e depois `CREATE EXTENSION pgtap`. O código vive em arquivos no repositório, aplicado por roteiro. Mudança feita só no servidor se perde na próxima recriação",
      },
      {
        id: "bd-codigo-dentro-do-banco--banco-ou-programa",
        text: "Fica no banco a regra de integridade que vale para qualquer caminho e precisa olhar o dado na hora de gravar. Fica no programa o que fala com o mundo (enviar mensagem, chamar outro serviço), muda com frequência ou precisa de biblioteca. Restrição declarativa vem antes de gatilho: se o `CHECK` resolve, não escreva função",
      },
    ],
    tools: [
      "PL/pgSQL",
      "pgTAP, instalado no laboratório",
      "`psql`, com `\\df` para listar funções",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: PL/pgSQL",
        url: "https://www.postgresql.org/docs/current/plpgsql.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de gatilho",
        url: "https://www.postgresql.org/docs/current/plpgsql-trigger.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `CREATE VIEW`",
        url: "https://www.postgresql.org/docs/current/sql-createview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pgTAP: testes em SQL",
        url: "https://pgtap.org/documentation.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça primeiro a alternativa declarativa e só depois o gatilho, com os testes. Leia linha a linha o que foi gerado, sobretudo tratamento de erro e valor devolvido, que são os pontos onde código plausível apaga gravações.",
      prompt:
        "Quero pôr no PostgreSQL esta regra: [frase]. Tabelas:\n[cole]\n\nPrimeiro diga se uma restrição declarativa resolve. Se não, escreva a função e o gatilho, explique o que devolvem em cada caso, o que acontece num `UPDATE` de mil linhas e com duas sessões ao mesmo tempo, e escreva testes pgTAP para o caso permitido, o proibido e o que não muda nada. Não use `WHEN OTHERS`. Se a regra for ambígua, pergunte. Diga também o que um conserto manual continuaria conseguindo fazer.",
    },
    challenge:
      "Implemente uma regra de mudança de estado com gatilho e registro em outra tabela, uma visão usada por um relatório e uma função `STABLE`. Entregue o roteiro que cria tudo do zero, testes pgTAP que passam e um que falha quando você quebra o gatilho de propósito, a demonstração da coluna nova que a visão não vê e meia página dizendo o que você deixou no programa e por quê.",
    mastery: [
      "Escolhe entre restrição, visão, função, gatilho e procedimento.",
      "Declara a volatilidade verdadeira e explica o que a mentira quebra.",
      "Escreve gatilho que não descarta linha nem engole erro sem querer.",
      "Testa e versiona o código do banco.",
    ],
    selfCheck: [
      {
        question: "Um `INSERT` responde sucesso, mas a linha não aparece. Onde procurar?",
        answer:
          "Nos gatilhos `BEFORE INSERT` da tabela: um que devolve vazio descarta a linha sem erro. Veja com `\\d` na tabela. Procure também políticas de linha e se a consulta está numa visão que filtra o que acabou de entrar.",
      },
      {
        question: "Por que não enviar o e-mail de aviso de venda de dentro de um gatilho?",
        answer:
          "A transação pode ser desfeita depois, e o e-mail já teria saído; e a gravação passaria a depender de um serviço externo, lento ou fora do ar. O gatilho grava o pedido numa tabela, e um programa envia depois do `COMMIT`.",
      },
    ],
  }),
];
