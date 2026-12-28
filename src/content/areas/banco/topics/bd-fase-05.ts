import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_05: Topic[] = [
  defineTopic("bd-indice-por-dentro", {
    summary:
      "A árvore B de um índice vista por dentro: lista ordenada que aponta para a linha, raiz, páginas do meio e folhas, busca passo a passo, o que acontece quando uma página enche e como conferir a altura num banco de verdade.",
    why: '"Cria um índice" é o conselho mais repetido sobre lentidão, e quem não sabe o que ele é não sabe quando não vai ajudar. Vendo a árvore, fica claro por que achar uma linha entre um milhão custa poucas páginas, por que pedir metade da tabela não ganha nada e por que chave sorteada engorda o índice.',
    subtopics: [
      {
        id: "bd-indice-por-dentro--lista-ordenada",
        text: "Um índice é uma cópia ordenada de uma ou mais colunas em que cada entrada guarda o endereço da linha (o `ctid`). Ordenado, o banco não precisa ler tudo para achar um valor. É uma estrutura à parte, com arquivo próprio, e a tabela continua como estava, sem ordem garantida",
      },
      {
        id: "bd-indice-por-dentro--raiz-meio-folha",
        text: "A árvore B tem páginas de 8 kB em três papéis: a raiz aponta para páginas do meio, que apontam para folhas, onde estão as chaves e os endereços. Para `id = 500000` em um milhão de linhas, aqui foram 4 páginas: raiz, meio, folha e a página da tabela",
      },
      {
        id: "bd-indice-por-dentro--por-que-rasa",
        text: "A árvore é baixa porque cada página guarda centenas de entradas: numa folha deste índice há 367 chaves. Cada nível multiplica o alcance por esse fator, então três níveis cobrem dezenas de milhões e um nível a mais cobre bilhões. Dobrar a tabela quase nunca muda o custo de uma busca",
      },
      {
        id: "bd-indice-por-dentro--faixa",
        text: "Para uma faixa, o banco desce uma vez até o primeiro valor e depois anda de folha em folha, porque cada uma aponta para a vizinha. Por isso o mesmo índice serve a `=`, `<`, `>`, `BETWEEN` e `ORDER BY`. O custo cresce com o tamanho da faixa: muitas linhas espalhadas saem mais caras que varrer a tabela",
      },
      {
        id: "bd-indice-por-dentro--pagina-cheia",
        text: "Folha cheia e chega mais uma chave: a página se divide em duas e o pai ganha um ponteiro, às vezes em cascata até nascer uma raiz nova. A árvore cresce por cima, e por isso todas as folhas ficam à mesma distância. Cada divisão custa escrita e registro",
      },
      {
        id: "bd-indice-por-dentro--ordem-de-chegada",
        text: "Chave que só cresce enche a ponta direita e deixa páginas compactas; chave sorteada cai em qualquer folha e divide páginas pela metade. Numa medida feita aqui, 500 mil UUIDs em ordem de tempo (versão 7) deram 15 MB de índice com folhas 90% cheias; sorteados (versão 4), 19 MB com 73%",
      },
      {
        id: "bd-indice-por-dentro--o-indice-tambem-pesa",
        text: "O índice de `id` sobre um milhão de linhas ocupou 21 MB, contra 57 MB da tabela. Ele também guarda entradas de versões mortas até a faxina passar, e pode inchar sozinho. `pg_relation_size` diz quanto ocupa, `pgstatindex` mostra a densidade das folhas e `REINDEX CONCURRENTLY` reconstrói",
      },
      {
        id: "bd-indice-por-dentro--tabela-dentro-do-indice",
        text: "Nem todo banco separa os dois. O InnoDB, do MySQL, guarda as linhas nas folhas da chave primária, e o SQLite faz o mesmo em tabela `WITHOUT ROWID`: buscar pela chave economiza um salto, mas os outros índices passam pela chave para chegar à linha. No PostgreSQL a tabela fica fora de todos",
      },
      {
        id: "bd-indice-por-dentro--conferir-a-altura",
        text: "Depois de `CREATE INDEX pesagem_id ON pesagem (id)`, e com `pageinspect`, `SELECT level, fastroot FROM bt_metap('pesagem_id')` dá a altura (2 quer dizer folha mais dois andares) e o número da raiz; `bt_page_stats` diz o tipo de cada página e quantas entradas tem. `bt_index_check`, da extensão `amcheck`, confere se a ordem interna está íntegra",
      },
    ],
    tools: ["`psql`", "Extensões `pageinspect`, `pgstattuple` e `amcheck`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: índices B-tree",
        url: "https://www.postgresql.org/docs/current/btree.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Use The Index, Luke: livro sobre índices",
        url: "https://use-the-index-luke.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "SQLite: formato do arquivo e das árvores",
        url: "https://www.sqlite.org/fileformat2.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: extensão pageinspect",
        url: "https://www.postgresql.org/docs/current/pageinspect.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente uma árvore pequena desenhada em texto e insira chaves nela à mão, uma a uma. Depois compare o seu desenho com o dele e confira a parte real com `bt_metap`.",
      prompt:
        "Vamos simular uma árvore B com no máximo quatro chaves por página, só para estudo. Vou inserir estas chaves, nesta ordem: [lista de números].\n\nNão desenhe o resultado. A cada inserção, pergunte onde a chave cai e se alguma página divide; só depois da minha resposta mostre o desenho em texto. No fim, peça que eu conte quantas páginas uma busca por [chave] visita e diga o que muda se as chaves tivessem chegado já ordenadas. Lembre que o PostgreSQL tem centenas de entradas por página.",
    },
    challenge:
      "Crie duas tabelas com 500 mil linhas, uma com chave `uuidv7()` (desde a 18) e outra com `gen_random_uuid()`, e compare tamanho do índice e densidade das folhas. Em seguida, ache a altura de um índice de um milhão de inteiros e conte as páginas de uma busca. Entregue o roteiro, os números e o desenho da descida.",
    mastery: [
      "Descreve a descida de uma busca e conta as páginas no plano.",
      "Explica por que a árvore quase não cresce em altura quando a tabela dobra.",
      "Mede o efeito da ordem de chegada das chaves no tamanho do índice.",
      "Consulta a altura e a integridade de um índice num servidor.",
    ],
    selfCheck: [
      {
        question: "Uma busca por um valor desce três níveis. O banco leu a linha?",
        answer:
          "Ainda não. A folha devolve o endereço, e é preciso mais uma leitura na tabela, salvo quando o índice já tem todas as colunas pedidas e o mapa de visibilidade permite confiar nele.",
      },
      {
        question:
          "Por que um índice pode não ser usado para buscar 60% das linhas, mesmo existindo?",
        answer:
          "Porque ir e voltar entre índice e tabela, em ordem espalhada, lê mais páginas do que varrer a tabela uma vez. O planejador compara os custos e escolhe a varredura; isso é acerto, não defeito.",
      },
      {
        question: "O que muda quando a chave é sorteada em vez de crescente?",
        answer:
          "As inserções caem em folhas do meio, que se dividem e ficam parcialmente vazias, e o conjunto de páginas tocadas é maior, o que também pesa na memória e no registro. Um identificador ordenado por tempo mantém as inserções na ponta.",
      },
    ],
  }),
  defineTopic("bd-indice-para-a-pergunta", {
    summary:
      "Desenhar índices a partir das consultas: que coluna vem primeiro, o que o índice entrega já ordenado, quando ele dispensa a tabela, índice de parte das linhas, de expressão e para começo de texto, sempre com plano antes e depois.",
    why: "Um índice em cada coluna não faz um banco rápido: faz um banco lento para gravar e que ainda varre a tabela. O ganho vem de casar a ordem das colunas com o filtro e a ordem que a consulta pede, e de saber quais detalhes, como uma função em volta da coluna, fazem o índice deixar de valer.",
    subtopics: [
      {
        id: "bd-indice-para-a-pergunta--partir-da-consulta",
        text: 'Comece listando as consultas reais, com quem pede e com que frequência: filtro, ordem, colunas devolvidas e quantas linhas voltam. "Peso da colmeia 42 nos últimos dias, do mais novo ao mais antigo" já diz o índice: `colmeia`, depois `lido_em`. Partir da tabela gera índice que ninguém usa',
      },
      {
        id: "bd-indice-para-a-pergunta--igualdade-antes-de-faixa",
        text: "Num índice composto, coloque antes as colunas comparadas com `=` e depois a de faixa. `(colmeia, lido_em)` salta direto ao trecho de uma colmeia e anda nas datas. Aqui, `colmeia = 42 AND lido_em >= '2026-08-01'` trouxe 77 linhas lendo 4 páginas de índice e 71 da tabela",
      },
      {
        id: "bd-indice-para-a-pergunta--a-segunda-coluna",
        text: "O mesmo índice serve mal para `lido_em` sozinho, porque as datas se repetem dentro de cada colmeia. Desde a 18 o banco pode saltar de valor em valor da primeira coluna: aqui fez 1001 buscas e leu cerca de 3 mil páginas para achar uma linha. Bem melhor que varrer, bem pior que um índice próprio, e só compensa com poucos valores na frente",
      },
      {
        id: "bd-indice-para-a-pergunta--ja-ordenado",
        text: "Se o índice já está na ordem pedida, não há ordenação e o `LIMIT` para cedo. A última leitura da colmeia 42 saiu em 4 páginas, lendo o índice de trás para a frente. Quando a consulta mistura direções (`ORDER BY a ASC, b DESC`), o índice precisa declarar a mesma mistura",
      },
      {
        id: "bd-indice-para-a-pergunta--trazer-junto",
        text: "`INCLUDE (gramas)` carrega a coluna nas folhas sem usá-la para ordenar, e a consulta que só pede `lido_em` e `gramas` não visita a tabela (`Index Only Scan`): 4 páginas no total, contra 75. Custa espaço (30 MB viraram 39 MB) e depende da faxina manter o mapa de visibilidade",
      },
      {
        id: "bd-indice-para-a-pergunta--so-as-que-interessam",
        text: "Índice parcial tem `WHERE`: `ON pesagem (lido_em) WHERE gramas > 29900` ocupou 240 kB. Só serve a consulta cujo filtro implica o do índice: `gramas > 29950` usou, `gramas > 29000` não. Bom para a fatia pequena e muito consultada, como pedidos em aberto",
      },
      {
        id: "bd-indice-para-a-pergunta--expressao-e-funcao",
        text: "Função em volta da coluna esconde o índice: `date_trunc('day', lido_em) = ...` varre tudo. Reescreva como faixa (`>= dia AND < dia seguinte`) ou, se a função for necessária, indexe a própria expressão, como `ON cod (lower(c))`, e escreva a consulta igual ao índice",
      },
      {
        id: "bd-indice-para-a-pergunta--like-com-comeco",
        text: "`LIKE 'PIC-0001%'` pode usar B-tree porque o começo é fixo; `LIKE '%0001'` não. Em banco cuja colação não é `C`, o índice comum não serve a `LIKE`: crie com `text_pattern_ops`. Aqui, com `en_US.utf8`, a consulta só passou a usar índice depois disso",
      },
      {
        id: "bd-indice-para-a-pergunta--um-para-tres",
        text: "Procure o índice que atende várias consultas: `(colmeia, lido_em)` serve a `colmeia = ?`, a `colmeia = ?` com faixa e à ordem por data. Depois prove cada uma com `EXPLAIN (ANALYZE, BUFFERS)` antes e depois, guardando as páginas lidas, e volte para medir o efeito na gravação",
      },
    ],
    tools: ["`psql` com `EXPLAIN (ANALYZE, BUFFERS)`", "`pg_relation_size`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: índices de várias colunas",
        url: "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas só no índice",
        url: "https://www.postgresql.org/docs/current/indexes-index-only-scans.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: índices parciais",
        url: "https://www.postgresql.org/docs/current/indexes-partial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: índices sobre expressões",
        url: "https://www.postgresql.org/docs/current/indexes-expressional.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente o conjunto inteiro de consultas, e não uma por vez, para que proponha índices que se sobreponham. Aceite cada índice só depois de ver o plano mudar.",
      prompt:
        "Desenhe índices para este conjunto de consultas de uma cooperativa de mel (dados inventados). Tabelas:\n\n```sql\n[esquema]\n```\n\nConsultas, com execuções por dia e linhas devolvidas:\n\n```sql\n[consultas]\n```\n\nProponha o menor número de índices que atenda ao grupo, justificando a ordem das colunas. Para cada um, diga qual consulta ele não ajuda, o que encarece na gravação e qual linha do plano eu devo ver para confirmar. Não sugira índice por coluna isolada sem consulta que o peça.",
    },
    challenge:
      "Sobre `pesagem` com um milhão de linhas, escreva cinco consultas (igualdade, faixa, última leitura, peso acima de um limite raro e busca por dia). Proponha no máximo três índices que atendam às cinco. Entregue o plano de cada consulta antes e depois, as páginas lidas, o tamanho de cada índice e o que você descartou.",
    mastery: [
      "Ordena as colunas de um índice composto a partir do filtro e da ordem.",
      "Reconhece a condição que impede o uso do índice e a reescreve.",
      "Decide entre índice completo, parcial, de expressão e com colunas incluídas.",
      "Prova cada índice comparando páginas lidas antes e depois.",
    ],
    selfCheck: [
      {
        question:
          "Há um índice em `(entreposto, safra)`. Ele ajuda uma consulta que filtra só por `safra`?",
        answer:
          "Pouco ou muito, conforme quantos entrepostos existem. Com poucos valores, o banco pode saltar de um em um (desde a 18); com muitos, sai quase como ler o índice todo. Se a consulta é frequente, ela merece um índice que comece por `safra`.",
      },
      {
        question: "Por que `lower(nome) = 'zefa'` ignora o índice em `nome`?",
        answer:
          "Porque o índice guarda os valores de `nome`, não os de `lower(nome)`. É preciso indexar a expressão ou gravar o dado já normalizado. A consulta tem de usar a mesma expressão do índice.",
      },
      {
        question: "Um índice com `INCLUDE` ainda visita a tabela. Por quê?",
        answer:
          "Porque as páginas não estão marcadas como visíveis para todos, por causa de mudanças recentes, e o banco precisa conferir a versão. O plano mostra `Heap Fetches` maior que zero; depois da faxina o número cai.",
      },
    ],
  }),
  defineTopic("bd-quando-a-arvore-nao-serve", {
    summary:
      "Os outros formatos de índice do PostgreSQL e o que cada um resolve: GIN para muitos valores por linha, GiST para sobreposição e proximidade, BRIN para tabela enorme gravada em ordem, hash só para igualdade, e como o banco combina índices.",
    why: "Perguntar quais laudos contêm resíduo, quais reservas se cruzam ou quanto pesou uma balança num dia não cabe bem numa lista ordenada de um valor por linha. Escolher o formato certo troca uma varredura por poucas páginas, ou um índice de 21 MB por um de 24 kB.",
    subtopics: [
      {
        id: "bd-quando-a-arvore-nao-serve--lista-pede-gin",
        text: "Array, `jsonb` e texto em palavras têm vários valores numa linha. O GIN é um índice invertido: para cada valor, a lista das linhas que o contêm. Aqui, achar os 200 laudos com `analises @> ARRAY['resíduo']` em 100 mil consultou 2 páginas do índice e 200 da tabela",
      },
      {
        id: "bd-quando-a-arvore-nao-serve--jsonb",
        text: 'Para `jsonb`, a classe `jsonb_path_ops` gera índice menor que a padrão e atende à contenção `@>` e às consultas de caminho, mas não à pergunta "essa chave existe?" (`?`). Escolha pela consulta: indexar o documento inteiro custa escrita mesmo que se procure um único campo',
      },
      {
        id: "bd-quando-a-arvore-nao-serve--gist",
        text: 'GiST organiza por envelopes que podem se cruzar, e atende a `&&` em intervalos, a proximidade em geometria e à restrição de exclusão. Buscar os laudos cuja vigência toca seis horas de março leu 6 páginas aqui. Uma B-tree não sabe responder "cruza com este intervalo?"',
      },
      {
        id: "bd-quando-a-arvore-nao-serve--brin",
        text: "BRIN guarda só o mínimo e o máximo de cada trecho de 128 páginas. Em `lido_em`, gravado em ordem, ocupou 24 kB contra 21 MB da B-tree, e um dia de leituras saiu com 261 páginas. Os trechos vêm inteiros: o plano mostra `lossy` e as linhas descartadas na reconferência",
      },
      {
        id: "bd-quando-a-arvore-nao-serve--brin-sem-sentido",
        text: "O BRIN depende de o valor acompanhar a posição no arquivo. Numa cópia embaralhada da mesma tabela, a correlação ficou em 0,0009 e a mesma consulta leu todas as páginas da tabela, descartando 995 mil linhas. Confira `correlation` em `pg_stats` antes de criar, e lembre que atualização e exclusão bagunçam a ordem",
      },
      {
        id: "bd-quando-a-arvore-nao-serve--hash",
        text: "Índice hash só responde a `=`: não ordena, não faz faixa, não serve a restrição única nem a várias colunas. Aqui o de `id` ficou com 32 MB, maior que a B-tree de 21 MB. Ganha em chave muito longa consultada só por igualdade, o que se confirma medindo, não supondo",
      },
      {
        id: "bd-quando-a-arvore-nao-serve--custo-de-gravar",
        text: "Cada formato cobra diferente. O GIN é caro de atualizar, porque uma linha gera muitas entradas, e por isso acumula pendências que um lote processa depois (`fastupdate`); o BRIN custa quase nada; o GiST fica no meio. Meça a carga com e sem o índice antes de decidir",
      },
      {
        id: "bd-quando-a-arvore-nao-serve--combinar",
        text: "Com dois índices simples, o banco pode cruzar os resultados num mapa de bits: aqui, `colmeia = 42 AND gramas = 25000` virou um `BitmapAnd` de 1020 e 108 endereços lendo 7 páginas. Um índice composto costuma ser melhor para a consulta fixa; a combinação atende filtros que variam",
      },
      {
        id: "bd-quando-a-arvore-nao-serve--ler-o-que-sobrou",
        text: "No plano, três pistas dizem se o índice está afinado: o nome dele, a diferença entre as linhas que o índice devolveu e as que sobraram (`Rows Removed by Index Recheck` e `Filter`) e os blocos `exact` ou `lossy`. Muita linha jogada fora pede outro formato ou outra ordem",
      },
    ],
    tools: ["`psql`", "Visões `pg_stats` e `pg_indexes`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos de índice",
        url: "https://www.postgresql.org/docs/current/indexes-types.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: índices GIN",
        url: "https://www.postgresql.org/docs/current/gin.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: índices GiST",
        url: "https://www.postgresql.org/docs/current/gist.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: índices BRIN",
        url: "https://www.postgresql.org/docs/current/brin.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva a forma do dado e a pergunta, sem citar o tipo de índice, e peça candidatos com o teste que descarta cada um. A escolha sai da sua medida de leitura e de gravação.",
      prompt:
        "Tenho uma coluna com este formato: [array, documento, intervalo, data de chegada ou outro]. A pergunta que faço a ela é: [descreva]. Volume de linhas e gravações por hora: [números]. A ordem física acompanha o valor? [sim, não ou não sei].\n\nListe os formatos de índice do PostgreSQL que poderiam atender, o operador que cada um entende e o experimento de cinco minutos que eliminaria cada candidato. Diga onde você não tem certeza de que a classe de operadores suporta o que eu pedi.",
    },
    challenge:
      "Monte três casos: laudos com lista de análises, períodos de floração que se cruzam e um milhão de pesagens em ordem de tempo. Para cada um, meça páginas lidas e tamanho com o índice adequado e sem índice. Depois embaralhe as pesagens e repita o BRIN. Entregue tabela comparativa e uma recomendação por caso.",
    mastery: [
      "Associa a pergunta ao formato de índice pelo operador que ela usa.",
      "Verifica a correlação antes de propor BRIN.",
      "Mede o custo de gravação de um índice invertido numa carga.",
      "Lê no plano quantas linhas o índice trouxe a mais.",
    ],
    selfCheck: [
      {
        question: "Por que um BRIN pequeno pode ser inútil numa coluna de data?",
        answer:
          "Porque só ajuda se linhas com datas próximas estiverem em páginas próximas. Se a ordem física é aleatória, todo trecho cobre quase todo o período, nada é descartado e o banco lê a tabela inteira.",
      },
      {
        question: "Que pergunta um GIN de `jsonb_path_ops` deixa de atender em relação ao padrão?",
        answer:
          "Os operadores de existência de chave, como `?`. Ele indexa caminhos com valores, o que dá índice menor e boa contenção `@>`, mas não responde se uma chave apenas existe.",
      },
      {
        question: "Quando dois índices simples são preferíveis a um composto?",
        answer:
          "Quando as consultas filtram ora por um, ora por outro, ora pelos dois: o mapa de bits combina-os quando preciso. Se os dois filtros andam sempre juntos, o composto lê menos.",
      },
    ],
  }),
  defineTopic("bd-ler-um-plano", {
    summary:
      "Ler um plano de execução de dentro para fora: os passos, o custo previsto, o que aconteceu de fato, as voltas que multiplicam, as páginas lidas, as linhas jogadas fora e o nó culpado num plano longo.",
    why: "Sem o plano, toda conversa sobre lentidão é palpite. O plano diz o caminho que o banco escolheu, quanto ele achava que ia custar e quanto custou. Quem o lê bem deixa de criar índice por tentativa e aponta, numa árvore de vinte linhas, o passo que gasta o tempo.",
    subtopics: [
      {
        id: "bd-ler-um-plano--arvore-de-passos",
        text: "O plano é uma árvore: cada `->` é um passo que entrega linhas ao de cima. Leia do mais recuado para fora, porque é lá que os dados nascem. Num laço aninhado, o primeiro filho dirige e o segundo se repete para cada linha dele. A primeira linha é o resultado final, não o começo",
      },
      {
        id: "bd-ler-um-plano--quatro-jeitos-de-ler",
        text: "`Seq Scan` lê a tabela toda; `Index Scan` desce o índice e busca cada linha; `Bitmap Index Scan` com `Bitmap Heap Scan` junta os endereços e visita cada página uma vez, em ordem; `Index Only Scan` responde pelo índice. Nenhum é ruim por si: depende de quantas linhas voltam",
      },
      {
        id: "bd-ler-um-plano--custo-nao-e-tempo",
        text: "`cost=0.42..6.10` é uma nota em unidades arbitrárias, do começo até a última linha, usada para comparar caminhos. Não é milissegundo. `rows` é a previsão de linhas e `width` o tamanho médio em bytes. Sem `ANALYZE`, o comando só planeja e não executa nada",
      },
      {
        id: "bd-ler-um-plano--previsto-contra-real",
        text: "Com `ANALYZE`, cada passo mostra o `actual time`, as `rows` reais e os `loops`. Linhas e tempo são a média por volta: `rows=84.16 loops=25` são 2104 linhas. Compare o previsto com o real de baixo para cima e marque onde a diferença passa de dez vezes; é ali que o plano começou a errar",
      },
      {
        id: "bd-ler-um-plano--paginas",
        text: "`Buffers: shared hit=34 read=52` conta páginas, e aparece sozinho no `EXPLAIN ANALYZE` (desde a 18). O número de cada passo inclui o dos filhos. Páginas variam pouco entre máquinas e entre execuções, e por isso servem para dizer se uma mudança ajudou quando o relógio oscila",
      },
      {
        id: "bd-ler-um-plano--linhas-jogadas-fora",
        text: "`Rows Removed by Filter: 331893` quer dizer que o banco buscou e depois descartou. Muito descarte com pouca linha devolvida indica que o filtro podia estar no índice. `Heap Fetches` alto num `Index Only Scan` indica faxina atrasada, e `Sort Method: external merge` indica ordenação em disco",
      },
      {
        id: "bd-ler-um-plano--analyze-executa",
        text: "`EXPLAIN ANALYZE` executa de verdade: um `DELETE` apaga. Envolva em `BEGIN` e `ROLLBACK`, como aqui, em que o plano mostrou 1026 linhas e, depois de desfazer, elas continuavam lá. Sequência consumida, gatilho com efeito externo e trava segurada não voltam atrás da mesma forma",
      },
      {
        id: "bd-ler-um-plano--o-que-nao-aparece",
        text: "O plano mede o executor. O tempo de rede até o programa, a espera por uma trava antes de começar e a fila no agrupador de conexões ficam fora ou somem dentro de um passo sem explicação. Se o plano é rápido e a queixa continua, o problema está em outro lugar, e é preciso medir lá",
      },
      {
        id: "bd-ler-um-plano--guardar-e-achar-o-culpado",
        text: "Guarde o plano em arquivo (`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`) com data, parâmetros e volume. Num plano longo, ache o culpado subtraindo dos filhos o tempo e as páginas de cada nó: o que sobra é o gasto próprio. Um nó barato com 25 mil voltas pode somar mais que o nó de aparência cara",
      },
    ],
    tools: [
      "`psql` com `EXPLAIN`",
      "Arquivos de plano em JSON",
      "`EXPLAIN QUERY PLAN` do SQLite, para comparar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: usando EXPLAIN",
        url: "https://www.postgresql.org/docs/current/using-explain.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: comando EXPLAIN",
        url: "https://www.postgresql.org/docs/current/sql-explain.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: o plano de consulta",
        url: "https://www.sqlite.org/eqp.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leia o plano primeiro e escreva o seu palpite do nó culpado com o número que o sustenta. Só então cole no assistente e compare, exigindo que ele cite a linha do plano em cada afirmação.",
      prompt:
        "Atue como revisor da minha leitura de um plano. Plano (sem dado pessoal nos filtros):\n\n```text\n[cole o EXPLAIN (ANALYZE, BUFFERS)]\n```\n\nMeu diagnóstico: o nó culpado é [qual], porque [número].\n\nConfirme ou refute citando linhas do plano. Calcule o gasto próprio dos três nós mais caros, considerando `loops`, e aponte onde a previsão de linhas erra por mais de dez vezes. Não proponha índice nem reescrita nesta rodada: primeiro quero acertar a leitura.",
    },
    challenge:
      "Produza dez planos diferentes sobre o laboratório (varredura, índice, bitmap, só índice, laço, dispersão, ordenação em disco, agregação, `DELETE` desfeito e um com muito descarte). Para cada um, escreva em duas linhas o caminho e o número que mostra o custo. Entregue os planos e as anotações.",
    mastery: [
      "Lê um plano de baixo para cima e diz o que cada nó entrega.",
      "Multiplica linhas e tempo pelas voltas sem errar.",
      "Compara duas versões de uma consulta por páginas lidas.",
      "Usa `ANALYZE` em comando que grava sem perder dados.",
      "Aponta o nó culpado de um plano longo e justifica.",
    ],
    selfCheck: [
      {
        question: "O plano mostra um nó com `actual time=0.042` e `loops=25000`. É barato?",
        answer:
          "Não necessariamente. O tempo é por volta: 25 mil voltas de 0,042 ms dão cerca de um segundo. Multiplique antes de julgar, e pergunte se o lado de fora precisava devolver tantas linhas.",
      },
      {
        question: "Previsto `rows=1`, real `rows=50000`. O que isso provoca?",
        answer:
          "O planejador pode escolher laço aninhado e índice achando que vai tocar uma linha, e acaba repetindo o trabalho dezenas de milhares de vezes. O conserto começa na estimativa, não no plano.",
      },
      {
        question: "Como medir um `UPDATE` com `EXPLAIN ANALYZE` sem alterar o banco?",
        answer:
          "Abrindo uma transação, rodando o comando e terminando com `ROLLBACK`. Os dados voltam, mas o número de sequência gasto não volta, e efeitos externos de gatilho podem não voltar.",
      },
    ],
  }),
  defineTopic("bd-estimativa-e-estatistica", {
    summary:
      "De onde o planejador tira os números que decidem o plano: a amostra, os valores mais comuns, as faixas e os distintos; por que colunas que andam juntas o enganam, o que o dado novo e o plano guardado fazem, e quando intervir.",
    why: "Quase todo plano estranho nasce de uma conta errada de quantas linhas vão voltar. O banco não vê os dados na hora de planejar, vê um resumo deles. Saber o que o resumo guarda e o que ele supõe permite consertar a causa, em vez de forçar o caminho e colher outra surpresa no mês seguinte.",
    subtopics: [
      {
        id: "bd-estimativa-e-estatistica--decide-antes-de-ver",
        text: "`ANALYZE` lê uma amostra e guarda por coluna, em `pg_stats`: fração de vazios, número de distintos, valores mais comuns com frequência, limites das faixas e correlação com a ordem física. `default_statistics_target` (100) define o detalhe; dá para subir só numa coluna com `ALTER TABLE ... SET STATISTICS`",
      },
      {
        id: "bd-estimativa-e-estatistica--independencia",
        text: "Com dois filtros, o planejador multiplica as frações como se uma coluna não dissesse nada sobre a outra. Cem municípios e dez estados dariam 1 em 1000; mas município já define o estado. Aqui ele previu 91 linhas e vieram 1000, um erro de dez vezes que cresce a cada filtro somado",
      },
      {
        id: "bd-estimativa-e-estatistica--colunas-combinadas",
        text: "`CREATE STATISTICS lugar_dep (dependencies) ON municipio, uf FROM lugar` seguido de `ANALYZE` corrigiu a previsão para 1013. Há também `ndistinct`, para `GROUP BY` de várias colunas, e `mcv`, para combinações frequentes. Crie para pares que aparecem juntos em filtros, não para todos",
      },
      {
        id: "bd-estimativa-e-estatistica--dado-novo",
        text: "Valor que a amostra não viu vira previsão mínima: depois de carregar a safra 2026 sem analisar, o banco previu 1 linha onde havia 50 mil. Após `ANALYZE`, previu 49 600. Termine toda carga grande com `ANALYZE`, sem esperar a automática",
      },
      {
        id: "bd-estimativa-e-estatistica--plano-guardado",
        text: "Comando preparado pode usar um plano genérico, feito sem o valor. Numa coluna com 99,9% `fechado`, o plano específico para `aberto` previa 207 linhas; o genérico, 100 mil, a média dos dois valores. `plan_cache_mode` decide (`auto` compara os custos das primeiras execuções) e serve para testar o caso raro",
      },
      {
        id: "bd-estimativa-e-estatistica--custo-do-disco",
        text: "A nota de cada caminho usa preços: `seq_page_cost` 1 e `random_page_cost` 4, herança de disco que gira. Em armazenamento rápido ou com tudo em cache, baixar o segundo faz o índice parecer mais barato. Mude em uma sessão, compare planos e tempos, e só então no banco, no tablespace ou no servidor",
      },
      {
        id: "bd-estimativa-e-estatistica--expressao",
        text: "Sobre uma expressão sem estatística, como `lower(nome)` ou um campo de `jsonb`, o banco chuta uma fração fixa. Um índice na expressão ou `CREATE STATISTICS` sobre ela passa a coletar. Desconfie de previsões redondas que não mudam quando o valor procurado muda",
      },
      {
        id: "bd-estimativa-e-estatistica--conselho-de-plano",
        text: "`pg_plan_advice` (desde a 19) é um módulo carregado com `LOAD`: `EXPLAIN (PLAN_ADVICE)` descreve a ordem e os métodos escolhidos, e a mesma descrição pode ser imposta. É o último recurso, porque congela uma decisão que podia se ajustar quando os dados mudassem. Antes, conserte estatística, índice ou consulta",
      },
      {
        id: "bd-estimativa-e-estatistica--investigar",
        text: "Roteiro: ache o primeiro nó, de baixo para cima, com previsão muito diferente do real; veja em `pg_stats` o que o banco sabe daquela coluna e a data do último `ANALYZE` em `pg_stat_user_tables`; reproduza o filtro sozinho e depois combinado. Assim se sabe se o erro é de amostra, correlação ou expressão",
      },
    ],
    tools: [
      "Visões `pg_stats` e `pg_stat_user_tables`",
      "`CREATE STATISTICS`",
      "Módulo `pg_plan_advice`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: estatísticas usadas pelo planejador",
        url: "https://www.postgresql.org/docs/current/planner-stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: como as linhas são estimadas",
        url: "https://www.postgresql.org/docs/current/planner-stats-details.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE STATISTICS",
        url: "https://www.postgresql.org/docs/current/sql-createstatistics.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: conselho de plano",
        url: "https://www.postgresql.org/docs/current/pgplanadvice.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a conta que o planejador faria a partir das estatísticas que você colar, e confira cada passo com o `rows` do plano. Divergência entre os dois é o que se investiga.",
      prompt:
        "Quero entender por que o PostgreSQL previu [N] linhas e vieram [M]. Consulta:\n\n```sql\n[consulta]\n```\n\nLinhas de `pg_stats` das colunas filtradas (troque valores pessoais por rótulos):\n\n```text\n[cole aqui]\n```\n\nTotal de linhas e data do último ANALYZE: [dados].\n\nRefaça a estimativa passo a passo, diga qual suposição falhou (amostra velha, valores correlacionados, expressão sem estatística ou plano genérico) e proponha a correção mais barata com o teste que a confirmaria.",
    },
    challenge:
      "Crie um caso de duas colunas que andam juntas e outro de dado carregado sem `ANALYZE`. Registre previsto e real, aplique a correção e registre de novo. Depois reproduza o plano genérico ruim com `PREPARE` e `plan_cache_mode`. Entregue o roteiro e uma frase sobre a causa de cada erro.",
    mastery: [
      "Lê em `pg_stats` o que o planejador sabe de uma coluna.",
      "Explica por que filtros correlacionados são subestimados.",
      "Corrige uma estimativa com estatística combinada e prova.",
      "Reconhece o sintoma de plano genérico num valor raro.",
    ],
    selfCheck: [
      {
        question: "Por que o planejador errou para menos em `municipio = 'M37' AND uf = 'U3'`?",
        answer:
          "Porque tratou os filtros como independentes e multiplicou as frações. Como o município já determina o estado, o segundo filtro não elimina nada. Estatística de dependência entre as colunas informa isso.",
      },
      {
        question:
          "Uma consulta ficou lenta logo depois de uma carga grande. O que checar primeiro?",
        answer:
          "Se a tabela foi analisada depois da carga. Sem isso o banco planeja com o retrato antigo e pode achar que o valor novo quase não existe. Rodar `ANALYZE` é barato e é o primeiro teste.",
      },
      {
        question: "Por que forçar o plano é o último recurso?",
        answer:
          "Porque prende a escolha mesmo quando o volume ou a distribuição mudam, e esconde a causa. Corrigir a estatística, o índice ou a escrita da consulta deixa o planejador continuar se adaptando.",
      },
    ],
  }),
  defineTopic("bd-juntar-e-ordenar-por-dentro", {
    summary:
      "Os algoritmos por trás de juntar, ordenar e resumir: laço aninhado, tabela de dispersão, intercalação, ordenação em memória e em disco, ordenação só dos primeiros, agregação e execução em paralelo.",
    why: "Duas consultas com o mesmo resultado podem diferir em mil vezes porque o banco escolheu um algoritmo para um volume que não era o real. Conhecer os três jeitos de juntar e o que cada um gasta permite entender o plano, prever quando ele vai desandar e saber se a saída é memória, índice ou estimativa.",
    subtopics: [
      {
        id: "bd-juntar-e-ordenar-por-dentro--laco-aninhado",
        text: "Laço aninhado: para cada linha de fora, procurar as de dentro, normalmente por índice. Com 1 linha fora, é imbatível; com 1 milhão, são 1 milhão de buscas. É o único que junta por condição que não seja igualdade. É o que mais sofre quando a estimativa prevê poucas linhas e vêm muitas",
      },
      {
        id: "bd-juntar-e-ordenar-por-dentro--dispersao",
        text: "Junção por dispersão (hash): lê o lado menor, monta uma tabela na memória pela chave e passa o lado maior consultando-a. Só vale para igualdade. No laboratório, `colmeia` com `apiario` usou 11 kB; se não couber em `work_mem` vezes `hash_mem_multiplier`, divide em lotes (`Batches` acima de 1) e usa disco",
      },
      {
        id: "bd-juntar-e-ordenar-por-dentro--intercalacao",
        text: "Intercalação (merge): com os dois lados ordenados pela chave, anda nas duas listas ao mesmo tempo, uma passada em cada. Compensa em volumes grandes quando a ordem já vem de um índice. Se for preciso ordenar antes, o custo da ordenação entra na conta. Para ver o plano alternativo, desligue um método só na sessão (`SET enable_hashjoin = off`)",
      },
      {
        id: "bd-juntar-e-ordenar-por-dentro--ordenar-em-disco",
        text: "Ordenação que não cabe vai para arquivo temporário. Com `work_mem = '1MB'`, ordenar um milhão de pesagens por `gramas` mostrou `external merge Disk: 37216kB`; com 256 MB, `quicksort Memory: 71452kB`. A memória necessária é maior que o arquivo em disco, e o limite vale por nó",
      },
      {
        id: "bd-juntar-e-ordenar-por-dentro--so-os-primeiros",
        text: "Com `ORDER BY ... LIMIT 10`, não é preciso ordenar tudo: o `top-N heapsort` mantém só os dez melhores, em 26 kB aqui, mesmo lendo o milhão. Se um índice já entrega a primeira coluna da ordem, o `Incremental Sort` ordena só dentro de cada grupo e para cedo",
      },
      {
        id: "bd-juntar-e-ordenar-por-dentro--resumir",
        text: "`GROUP BY` tem dois caminhos: tabela de dispersão com um acumulador por grupo (mil colmeias gastaram 241 kB) ou ordenar e somar na passagem. Muitos grupos fazem a dispersão transbordar: uma agregação por colmeia e dia, com 4 MB, gravou 31 MB em disco aqui",
      },
      {
        id: "bd-juntar-e-ordenar-por-dentro--paralelo",
        text: "Em consultas grandes, processos auxiliares dividem a varredura e um `Gather` junta os pedaços. O plano mostra `Workers Launched` e `loops=3` (o líder e dois). Cada processo tem o próprio `work_mem`, e o limite padrão por consulta é `max_parallel_workers_per_gather = 2`. Nem toda consulta se divide",
      },
      {
        id: "bd-juntar-e-ordenar-por-dentro--ordem-das-tabelas",
        text: "A ordem escrita no `FROM` não manda: o planejador testa combinações de ordem e método. Acima de `join_collapse_limit` (8) itens explícitos, passa a respeitar mais a sua ordem para não demorar planejando. Em junção grande, comece filtrando o lado que elimina mais linhas e confira no plano se foi essa a escolha",
      },
    ],
    tools: ["`psql` com `EXPLAIN (ANALYZE)`", "Parâmetros `enable_*`, só na sessão de estudo"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: o planejador e os métodos de junção",
        url: "https://www.postgresql.org/docs/current/planner-optimizer.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: memória e recursos por operação",
        url: "https://www.postgresql.org/docs/current/runtime-config-resource.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consulta em paralelo",
        url: "https://www.postgresql.org/docs/current/parallel-query.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que aposte qual método de junção o banco vai escolher e por quê, antes de você rodar. A aposta errada mostra qual volume ou índice ele supôs sem saber.",
      prompt:
        "Vou descrever duas tabelas e uma junção. Aposte qual método o PostgreSQL vai escolher (laço aninhado, dispersão ou intercalação) e justifique em três frases.\n\nTabela A: [linhas, índices]. Tabela B: [linhas, índices]. Condição e filtros: [descreva]. `work_mem`: [valor].\n\nDepois diga com que número de linhas a escolha mudaria e qual sinal no plano mostraria que a sua aposta falhou. Não peça para eu confiar: indique o `SET enable_...` de sessão que me deixa comparar os três planos.",
    },
    challenge:
      "Rode a mesma junção de três tabelas forçando cada um dos três métodos, um por vez, e registre tempo, memória e páginas. Depois ordene um milhão de linhas com 1 MB, 4 MB e 256 MB de `work_mem`, com e sem `LIMIT 10`. Entregue as medidas, o gráfico ou tabela e a regra que você tirou.",
    mastery: [
      "Explica o gasto dos três métodos de junção e quando cada um ganha.",
      "Reconhece ordenação e agregação que transbordaram para o disco.",
      "Calcula o pior caso de memória de um plano com vários nós.",
      "Compara planos alternativos desligando um método só na sessão.",
    ],
    selfCheck: [
      {
        question:
          "Por que um laço aninhado desanda quando a previsão era de uma linha e vêm cem mil?",
        answer:
          "Porque o lado de dentro se repete para cada linha de fora. O plano foi escolhido para uma busca e executa cem mil, enquanto uma dispersão teria lido cada tabela uma vez.",
      },
      {
        question:
          "Aumentar `work_mem` eliminou o arquivo temporário. Por que não fazer isso para todos?",
        answer:
          "Porque o limite se multiplica por nó, por processo paralelo e por sessão. O que ajuda uma consulta de relatório pode esgotar a memória quando muitas rodam juntas. Ajuste na sessão ou no papel que faz o relatório.",
      },
      {
        question: "O que o `LIMIT 10` muda numa ordenação de um milhão de linhas?",
        answer:
          "A leitura continua sendo das linhas necessárias, mas a memória guarda só os dez melhores até o momento. Com índice na coluna da ordem, nem a leitura completa é preciso.",
      },
    ],
  }),
  defineTopic("bd-consulta-lenta", {
    summary:
      'Sair de "está devagar" e chegar à causa provada: achar qual consulta pesa no total, reproduzir, separar espera de trabalho, mudar uma coisa por vez, reescrever o que precisa e conferir quem piorou.',
    why: "A reclamação chega sem endereço: o sistema está lento. Sem método, sobram reinício, mais máquina e índice por palpite. Com as estatísticas do próprio banco dá para saber qual forma de consulta consome o tempo, prová-la em laboratório e deixar escrito o que era e como não voltar.",
    subtopics: [
      {
        id: "bd-consulta-lenta--qual-para-quem-desde-quando",
        text: "Antes de abrir o banco, pergunte: qual tela ou rotina, para quem, desde que horas, sempre ou às vezes, e o que mudou (versão, volume, carga). Uma lentidão que começou às 9h de segunda aponta para outra causa que uma que cresce há três meses. Anote as respostas antes de medir",
      },
      {
        id: "bd-consulta-lenta--somar-o-tempo",
        text: "A extensão `pg_stat_statements` agrupa consultas por forma, com os valores trocados por `$1`, e soma chamadas, tempo e linhas. Ordene por `total_exec_time`: uma de 2 ms chamada um milhão de vezes pesa mais que uma de 3 s chamada uma vez. Exige `shared_preload_libraries` e reinício: no laboratório, `ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements'`, `docker restart mel-pg` e `CREATE EXTENSION pg_stat_statements`; se a lista já tiver outros nomes, acrescente, não a substitua",
      },
      {
        id: "bd-consulta-lenta--reproduzir",
        text: "Reproduza com os mesmos valores, volume parecido e o mesmo papel. O registro de consultas lentas (`log_min_duration_statement`) e o módulo `auto_explain` guardam o caso com o plano da hora, para quando o problema é intermitente. Atenção: esses registros podem conter dado pessoal nos valores",
      },
      {
        id: "bd-consulta-lenta--esperando-ou-trabalhando",
        text: "Olhe `pg_stat_activity` na hora: `wait_event_type` `Lock` quer dizer fila atrás de outra sessão, e nenhum índice resolve; `IO` é leitura; sem espera e `active` é processamento. O plano explica o trabalho, não a fila. Misturar os dois leva a otimizar a consulta que só estava parada",
      },
      {
        id: "bd-consulta-lenta--hipotese-antes-de-mexer",
        text: 'Escreva a hipótese antes: "varre 7 mil páginas porque o filtro aplica função na coluna; com faixa e índice, lê menos de 200". Depois mude uma coisa só e compare com o previsto. Se a previsão errou, a causa era outra, e desfaça a mudança antes de tentar a próxima',
      },
      {
        id: "bd-consulta-lenta--tirar-funcao-e-subconsulta",
        text: "Duas reescritas que mudam o jogo: trocar `date_trunc('day', lido_em) = '2026-03-01'` por `lido_em >= '2026-03-01' AND lido_em < '2026-03-02'` (aqui, de 7427 páginas para 131, com índice na data) e trocar subconsulta que roda por linha por uma junção com o resumo calculado uma vez",
      },
      {
        id: "bd-consulta-lenta--contar-e-paginar",
        text: "Para saber se existe, use `EXISTS`, que para na primeira; `count(*)` percorre tudo. E pagine por posição: `OFFSET 900000` fez 26 816 acessos a página para devolver 10 linhas (cerca de 9 mil numa tabela recém-carregada), enquanto `WHERE id > 900000 ORDER BY id LIMIT 10` leu 4. O preço é não saltar para uma página qualquer",
      },
      {
        id: "bd-consulta-lenta--tamanho-real-e-quem-piorou",
        text: "Teste com dado do tamanho e da distribuição reais: em mil linhas tudo é rápido e o plano é outro. Depois da mudança, confira as outras consultas da mesma tabela e a gravação, porque índice novo pode trocar o plano de quem ia bem. Zere ou compare as estatísticas com data",
      },
      {
        id: "bd-consulta-lenta--escrever-a-causa",
        text: "Feche com cinco linhas: sintoma, consulta, causa, mudança com a medida de antes e depois e como perceber se voltar. Sem isso, o mesmo problema é investigado do zero no ano seguinte, e a correção corre o risco de ser apagada por quem não sabe para que servia",
      },
    ],
    tools: [
      "Extensão `pg_stat_statements`",
      "Módulo `auto_explain`",
      "Visão `pg_stat_activity`",
      "`EXPLAIN (ANALYZE, BUFFERS)`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_stat_statements",
        url: "https://www.postgresql.org/docs/current/pgstatstatements.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: auto_explain",
        url: "https://www.postgresql.org/docs/current/auto-explain.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL Wiki: como relatar consulta lenta",
        url: "https://wiki.postgresql.org/wiki/Slow_Query_Questions",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Use The Index, Luke",
        url: "https://use-the-index-luke.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para montar o roteiro de investigação e para cobrar a evidência de cada hipótese. Não cole registro com dado de pessoa; troque os valores por rótulos.",
      prompt:
        'Recebi a reclamação: "[frase de quem usa]". Seja meu parceiro de investigação em um PostgreSQL.\n\nTenho: as dez consultas com maior tempo somado [cole, sem valores pessoais], o que estava esperando no momento [cole] e o que mudou na semana [descreva].\n\nFaça uma pergunta por vez. Para cada hipótese, peça a medida que a confirma e a que a derruba. Não sugira reinício, aumento de máquina nem índice antes de haver plano. Ao fim, me ajude a redigir a causa em cinco linhas.',
    },
    challenge:
      "Peça a alguém (ou a um assistente) que plante três lentidões no laboratório sem contar quais: função na coluna, `OFFSET` alto e subconsulta por linha, por exemplo. Ache cada uma pelas estatísticas, prove a causa e corrija. Entregue para cada uma a hipótese escrita antes, o antes e depois em páginas e a ficha de cinco linhas.",
    mastery: [
      "Ordena consultas pelo tempo somado e escolhe qual atacar.",
      "Distingue espera de trabalho antes de propor mudança.",
      "Muda uma coisa por vez e compara com a previsão escrita.",
      "Reescreve filtro, existência e paginação e mede a diferença.",
      "Registra causa e sinal de recaída de forma curta.",
    ],
    selfCheck: [
      {
        question:
          "Uma consulta de 3 segundos roda uma vez por dia; outra de 4 ms, 2 milhões de vezes. Qual primeiro?",
        answer:
          "Pelo tempo somado, a segunda gasta cerca de 8 mil segundos por dia, contra 3 da primeira. A urgência também depende de quem espera: se a de 3 segundos trava uma pessoa num balcão, isso entra na decisão.",
      },
      {
        question:
          "A consulta é rápida no `EXPLAIN ANALYZE` e lenta em produção. O que pode explicar?",
        answer:
          "Espera por trava, parâmetros diferentes (plano genérico), cache frio, fila de conexões ou rede. O plano de laboratório não vê a fila; é preciso olhar as esperas no momento ou registrar o plano real.",
      },
      {
        question: "Por que mudar uma coisa por vez?",
        answer:
          "Porque, com várias mudanças juntas, não se sabe qual ajudou e qual piorou, e sobram índices e ajustes que depois ninguém tem coragem de remover.",
      },
    ],
  }),
  defineTopic("bd-indice-demais", {
    summary:
      "O custo de cada índice em toda gravação, como achar os que ninguém usa sem se enganar, o índice contido em outro, a chave estrangeira sem índice, como desligar antes de apagar e o índice que ficou inválido.",
    why: "Índice é fácil de criar e difícil de ter coragem de apagar, então o banco acumula. Cada um deixa a gravação mais lenta, ocupa memória e gera registro. Remover com prova é tão parte do trabalho quanto criar, e remover sem prova derruba o relatório que só roda em dezembro.",
    subtopics: [
      {
        id: "bd-indice-demais--o-preco-de-cada-um",
        text: "Inserir 500 mil pesagens numa tabela com 2 índices levou 2,7 s e gerou 115 MB de registro; com 5 índices, 4,5 s e 214 MB, numa medida feita aqui. Os índices somavam 32 e 51 MB. A atualização que mexe em coluna indexada também perde o caminho HOT",
      },
      {
        id: "bd-indice-demais--quem-ninguem-usa",
        text: "`pg_stat_user_indexes` conta `idx_scan` e guarda `last_idx_scan`. Zero não basta: a estatística pode ter sido zerada ontem, a consulta pode ser anual e as leituras podem acontecer numa réplica, que conta à parte. Índice único e de chave primária trabalham mesmo sem nunca serem lidos",
      },
      {
        id: "bd-indice-demais--um-dentro-do-outro",
        text: "O que um índice em `(colmeia)` atende, o de `(colmeia, lido_em)` também atende, porque o começo é igual. Há um porém: o menor cabe melhor na memória e pode vencer em consultas pesadas só por colmeia. Compare antes os `idx_scan` e o plano sem ele; índices idênticos, esses, sobram",
      },
      {
        id: "bd-indice-demais--chave-estrangeira",
        text: "O banco não cria índice na coluna que referencia. Aqui, apagar 100 linhas de uma tabela pai sem filhos levou 2,1 s com 500 mil linhas na filha, porque cada exclusão procurava referências varrendo; com o índice, 3 ms. A trava dura o tempo todo. É um índice que parece sem uso e não é",
      },
      {
        id: "bd-indice-demais--desligar-antes-de-apagar",
        text: "A extensão HypoPG (não vem na imagem oficial; instale o pacote) tem `hypopg_hide_index`, que esconde o índice do planejador só na sua sessão: rode os planos importantes e veja o que muda. Ela também cria índice imaginário para prever o plano. `DROP INDEX` dentro de transação trava a tabela: não use isso como teste em produção",
      },
      {
        id: "bd-indice-demais--sem-parar",
        text: "`CREATE INDEX CONCURRENTLY` e `DROP INDEX CONCURRENTLY` deixam a tabela aceitar gravações, ao custo de durar mais, esperar transações antigas e não poder rodar dentro de uma transação. `CREATE INDEX` comum bloqueia gravação do começo ao fim. Antes de apagar, guarde o comando de criar (`pg_get_indexdef`)",
      },
      {
        id: "bd-indice-demais--invalido",
        text: "Se a criação concorrente falha (valor repetido em índice único, por exemplo), sobra um índice marcado inválido: não serve a consulta e, conforme o ponto da falha, continua sendo atualizado a cada gravação. Ache com `SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid`, apague, resolva a causa e crie de novo",
      },
    ],
    tools: ["Visão `pg_stat_user_indexes`", "Extensão HypoPG", "`pg_get_indexdef`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: estatísticas de uso",
        url: "https://www.postgresql.org/docs/current/monitoring-stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE INDEX e o modo concorrente",
        url: "https://www.postgresql.org/docs/current/sql-createindex.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "HypoPG: índices hipotéticos e escondidos",
        url: "https://github.com/HypoPG/hypopg",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a lista de razões para NÃO apagar cada índice candidato. O que sobrar sem defesa vai para o teste de esconder, com o comando de recriar já salvo.",
      prompt:
        "Sou responsável por um PostgreSQL e quero remover índices sem quebrar nada. Saída de `pg_stat_user_indexes` com tamanhos e definições:\n\n```text\n[cole aqui]\n```\n\nIdade das estatísticas: [data]. Existe réplica que recebe leituras? [sim ou não]. Rotinas raras: [liste].\n\nClassifique cada índice em manter, testar escondido ou candidato a remover, sempre com o motivo. Considere unicidade, chave estrangeira e sobreposição. Não classifique como removível o que você não puder justificar com esses dados.",
    },
    challenge:
      "Numa tabela com seis índices, dois deles redundantes e um sustentando chave estrangeira, meça a carga, decida quais saem, esconda-os com HypoPG, rode as consultas, apague com `CONCURRENTLY` e meça de novo. Entregue o roteiro de volta (os comandos de recriar) e o relatório com os números.",
    mastery: [
      "Mede o custo de gravação antes e depois de remover índices.",
      "Contesta um `idx_scan` zerado antes de acreditar nele.",
      "Identifica índice contido em outro e chave estrangeira desprotegida.",
      "Remove e recria índice sem bloquear a gravação.",
    ],
    selfCheck: [
      {
        question: "`idx_scan = 0` há um mês. Posso apagar?",
        answer:
          "Ainda não. Confira se as estatísticas não foram zeradas, se a réplica usa o índice, se há rotina anual e se ele sustenta unicidade ou chave estrangeira. Depois esconda e observe antes de apagar.",
      },
      {
        question: "Por que a exclusão de uma linha pai pode demorar numa tabela pequena de pais?",
        answer:
          "Porque o banco precisa conferir se há filhos, e sem índice na coluna que referencia ele varre a tabela filha inteira a cada linha apagada, segurando travas enquanto isso.",
      },
      {
        question: "O que um índice inválido faz?",
        answer:
          "Não é usado em consulta e pode continuar custando em cada gravação. Aparece em `pg_index` com `indisvalid` falso e deve ser apagado ou reconstruído.",
      },
    ],
  }),
  defineTopic("bd-repetir-de-proposito", {
    summary:
      "Guardar um resultado já calculado dentro do banco quando a consulta não basta: coluna gerada, contador, tabela de resumo e visão materializada, com quem mantém a cópia em dia, quanto atraso se aceita e a conferência com a origem.",
    why: "Há relatório que soma milhões de linhas para mostrar trinta. Repetir o dado resolve a lentidão e cria um problema novo: a cópia pode discordar do original sem ninguém notar. A decisão só presta se vier com dono, prazo de atraso combinado e uma consulta que acusa a divergência.",
    subtopics: [
      {
        id: "bd-repetir-de-proposito--provar-que-precisa",
        text: "Antes de repetir, mostre que índice e reescrita não bastam, com o plano. Repetir custa gravação, espaço e uma regra a mais para manter. Se a consulta roda uma vez por semana e leva dois segundos, o melhor é não fazer nada",
      },
      {
        id: "bd-repetir-de-proposito--quatro-jeitos",
        text: "Coluna gerada calcula a partir da própria linha (desde a 18, virtual por padrão: calculada na leitura; `STORED` grava). Contador ou tabela de resumo é mantido por você ou por gatilho. Visão materializada guarda o resultado de uma consulta. Só a coluna gerada não tem como divergir",
      },
      {
        id: "bd-repetir-de-proposito--quem-mantem",
        text: "Gatilho mantém na mesma transação, sem atraso, e cobra em cada gravação. Um trabalho agendado recalcula de tempos em tempos e tem atraso. O programa atualizar os dois é o jeito mais frágil, porque um `UPDATE` feito à mão pula a regra. Escolha e registre quem é o responsável",
      },
      {
        id: "bd-repetir-de-proposito--atualizar-tudo",
        text: "`REFRESH MATERIALIZED VIEW` refaz tudo e bloqueia a leitura enquanto troca. O resumo por colmeia e dia deste laboratório tem 229 mil linhas e 14 MB, e foi refeito em 0,8 s. Não há atualização incremental embutida: para somar só o que mudou, mantenha uma tabela própria",
      },
      {
        id: "bd-repetir-de-proposito--ler-enquanto-atualiza",
        text: "`REFRESH ... CONCURRENTLY` deixa ler durante a troca e exige índice único sem `WHERE`; sem ele, o comando recusa. Aqui levou 3,2 s, quatro vezes o comum, porque compara o novo com o antigo. Vale quando há leitores o tempo todo, não por hábito",
      },
      {
        id: "bd-repetir-de-proposito--contador-disputado",
        text: "Um total numa linha só vira fila: toda gravação precisa travá-la. Com 50 clientes incrementando, uma linha deu cerca de 580 transações por segundo; espalhando por 16 linhas sorteadas, 2600. O total passa a ser `SUM` das partes, barato para 16 linhas",
      },
      {
        id: "bd-repetir-de-proposito--atraso-combinado",
        text: 'Escreva o atraso aceitável com quem usa: "o painel da colheita pode ficar até uma hora atrás; o saldo de entregas, nunca". Mostre na tela a hora do último recálculo, guardada junto do resumo. Sem isso, a diferença vira chamado, e cada um responde de um jeito',
      },
      {
        id: "bd-repetir-de-proposito--conferir",
        text: "Faça a consulta que refaz a conta na origem e devolve só o que difere, comparando com `IS DISTINCT FROM`. Aqui, inserir uma leitura depois do recálculo fez a consulta acusar o dia: resumo 29639, origem 33333. Rode depois de cada atualização e alarme quando voltar linha",
      },
      {
        id: "bd-repetir-de-proposito--desfazer",
        text: "Guarde o caminho de volta: a consulta original, os gatilhos criados e quem lê a cópia. Quando o volume cair, o índice novo resolver ou ninguém usar o relatório, remova a repetição. Cópia sem leitor continua custando e, pior, continua parecendo verdade",
      },
    ],
    tools: ["Visões materializadas", "Colunas geradas", "Gatilhos ou trabalho agendado"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE MATERIALIZED VIEW",
        url: "https://www.postgresql.org/docs/current/sql-creatematerializedview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: REFRESH MATERIALIZED VIEW",
        url: "https://www.postgresql.org/docs/current/sql-refreshmaterializedview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: colunas geradas",
        url: "https://www.postgresql.org/docs/current/ddl-generated-columns.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de pedir a solução, peça ao assistente que tente convencer você a não repetir nada. Se a consulta original sobreviver à defesa, aí sim escolham o mecanismo juntos.",
      prompt:
        "Quero guardar um resultado calculado e você vai me contestar primeiro.\n\nConsulta atual e plano:\n\n```text\n[cole]\n```\n\nFrequência de leitura e de gravação: [números]. Atraso tolerado por quem usa: [frase].\n\nDê os argumentos contra repetir e o que tentar antes. Se ainda fizer sentido, compare coluna gerada, gatilho, tabela recalculada e visão materializada para este caso, e escreva a consulta que acusaria divergência entre a cópia e a origem, dizendo quando rodá-la.",
    },
    challenge:
      "Implemente o total de leituras e o maior peso por colmeia e dia de dois jeitos (visão materializada e tabela mantida por gatilho). Meça leitura e gravação em cada um, plante uma divergência e mostre a consulta que a acusa. Entregue o roteiro, as medidas e o atraso que você combinaria.",
    mastery: [
      "Justifica a repetição com plano e frequência, ou a recusa.",
      "Escolhe o mecanismo pelo atraso aceitável e por quem grava.",
      "Escreve a conferência que compara cópia e origem.",
      "Reconhece um contador que virou fila e o divide.",
    ],
    selfCheck: [
      {
        question: "Uma visão materializada mostra um valor antigo. É defeito?",
        answer:
          "Não: ela guarda o resultado do último recálculo. É defeito se o atraso passou do combinado ou se ninguém sabe qual é. Mostrar a hora do recálculo resolve boa parte da confusão.",
      },
      {
        question: "Por que um gatilho que soma num total pode travar o sistema?",
        answer:
          "Porque toda gravação passa a disputar a mesma linha do total até o fim da transação. Dividir o contador em várias linhas, ou recalcular depois, tira a fila.",
      },
      {
        question: "Qual das formas de repetição não pode divergir da origem?",
        answer:
          "A coluna gerada, porque o banco a calcula da própria linha e não aceita gravação nela. As outras dependem de alguém atualizar e pedem conferência.",
      },
    ],
  }),
];
