import type { Lesson } from "@/domain/lesson";

const CADASTRO = `CREATE TABLE cadastro (id INT PRIMARY KEY, nome TEXT NOT NULL);
INSERT INTO cadastro VALUES
  (3, 'Zefa' || char(160)), (1, 'Zefa'), (5, 'Zefa Lima'), (2, 'zefa '),
  (6, 'Josefa'), (4, ' ZEFA'), (7, 'Ze fa');`;

const BALANCA = `CREATE TABLE leitura (id INTEGER PRIMARY KEY, peso TEXT);
INSERT INTO leitura VALUES (1, '102,5'), (2, '98.0'), (3, '9'), (4, 'erro'), (5, ''), (6, NULL), (7, '100,0'), (8, '1020');`;

export const lesson: Lesson = {
  topicId: "bd-comparacoes-que-enganam",
  opening:
    "A cooperativa importou a planilha antiga, e o primeiro relatório informa: o maior tambor do ano pesa 9 quilos. O segundo diz que Zefa não tem cadastro, embora o nome dela esteja na tela, logo abaixo da mensagem. O terceiro põe em abril uma entrega que o balcão recebeu na noite de 31 de março. Três consultas curtas, nenhum erro. O que cada uma comparou, já que não foi o que você está vendo?",
  goal: "No fim você prevê como texto se ordena, converte peso escrito à mão sem transformar ilegível em zero, acha a diferença que a tela esconde e recorta um mês inteiro sem perder a última noite.",
  chapters: [
    {
      id: "nove-maior-que-cem",
      title: "Nove maior que cem",
      covers: ["bd-comparacoes-que-enganam--numero-como-texto"],
      blocks: [
        {
          k: "texto",
          text: "A planilha entrou numa tabela só de texto, para nada ser recusado na chegada. É um bom começo e deixa uma armadilha armada. Texto se compara como no dicionário: primeiro caractere contra primeiro caractere, e só em caso de empate o segundo. O 9 vem depois do 1, e a comparação acaba ali. O tamanho do número não entra na conversa.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A mesma coluna, em duas ordens",
          code: `SELECT quilos FROM pesagem_antiga ORDER BY quilos;
SELECT quilos FROM pesagem_antiga ORDER BY quilos::numeric;`,
          notes: [
            { from: 1, text: "`quilos` é `text`: ordem de dicionário." },
            {
              from: 2,
              text: "`::numeric` converte antes de ordenar. É a escrita curta do PostgreSQL; `CAST(quilos AS numeric)` faz o mesmo em qualquer banco.",
            },
          ],
          output: ` quilos
--------
 100
 25
 9
(3 rows)

 quilos
--------
 9
 25
 100
(3 rows)`,
        },
        {
          k: "texto",
          text: "`max(quilos)` cai no mesmo buraco e responde 9. `quilos > '30'` também. Para reconhecer o defeito sem abrir o esquema, olhe o alinhamento: o `psql` encosta texto à esquerda e número à direita. Converter em cada consulta resolve hoje. O conserto que dura é guardar número em coluna de número, depois de limpar o que chegou, e é disso que trata o resto da aula.",
        },
        {
          k: "texto",
          text: "Data em texto sofre do mesmo jeito. `'02/04/2026' < '15/03/2026'` é verdadeiro, porque 0 vem antes de 1: o 2 de abril passa na frente do 15 de março. Escrita como `2026-04-02`, a data se ordena certo até como texto, já que o ano vem primeiro e o dia por último. É mais um motivo para pedir esse formato a quem exporta a planilha.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-fila-dos-textos",
            title: "A fila dos textos",
            level: "aquecimento",
            prompt:
              "A coluna `quilos` é do tipo texto. Escreva os cinco valores na ordem em que a consulta os devolve, um por linha.",
            lang: "sql",
            code: `-- valores guardados: '30', '205', '8', '1000', '28'

SELECT quilos FROM leitura_antiga ORDER BY quilos;`,
            accept: ["1000\n205\n28\n30\n8"],
            hints: [
              "Olhe só o primeiro caractere de cada um. Dois empatam.",
              "Entre 205 e 28, o segundo caractere decide: 0 vem antes de 8.",
            ],
            explain:
              "O maior peso abre a lista e o menor a fecha. Com números de mesmo tamanho, como 205, 310 e 150, a ordem de texto coincide com a certa, e é assim que o defeito passa meses sem ninguém notar.",
          },
        },
      ],
    },
    {
      id: "a-virgula-e-o-ponto",
      title: "A vírgula e o ponto",
      covers: ["bd-comparacoes-que-enganam--virgula-e-ponto"],
      blocks: [
        {
          k: "texto",
          text: "Escrito à brasileira, o peso traz vírgula, e a conversão para: `invalid input syntax for type numeric: \"42,5\"`. Trocar a vírgula por ponto resolve esse caso, com `replace(quilos, ',', '.')`. O perigo mora no caso que não reclama:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Uma tonelada vira um quilo e pouco",
          code: `SELECT replace('42,5', ',', '.')::numeric AS a,
       replace('1.250', ',', '.')::numeric AS b,
       replace(replace('1.250,5', '.', ''), ',', '.')::numeric AS c;`,
          notes: [
            {
              from: 2,
              text: "Mil duzentos e cinquenta, com ponto de milhar. Não há vírgula a trocar, e o ponto vira decimal.",
            },
            {
              from: 3,
              text: "Milhar e vírgula juntos: tire os pontos primeiro, troque a vírgula depois.",
            },
          ],
          output: `  a   |   b   |   c
------+-------+--------
 42.5 | 1.250 | 1250.5
(1 row)`,
        },
        {
          k: "texto",
          text: "A receita da terceira coluna, aplicada a uma fonte que escreve `42.5`, devolve 425. Nenhuma troca serve para as duas fontes. Descubra antes como cada uma escreve: pergunte a quem digitou, ou procure um valor que só tenha uma leitura possível, como `1.250,5`. Se a mesma coluna mistura os dois costumes, `1.250` pode ser qualquer dos dois pesos. Separe essas linhas e leve para alguém decidir.",
        },
        {
          k: "texto",
          text: "Antes de escolher a troca, conte os formatos. É uma consulta de um minuto, e ela diz com que fonte você está lidando:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Que jeitos de escrever existem aqui?",
          code: `SELECT count(*) AS total,
       count(*) FILTER (WHERE v LIKE '%.%' AND v LIKE '%,%') AS ponto_e_virgula,
       count(*) FILTER (WHERE v LIKE '%.%' AND v NOT LIKE '%,%') AS so_ponto,
       count(*) FILTER (WHERE v NOT LIKE '%.%' AND v LIKE '%,%') AS so_virgula
FROM fonte;`,
          output: ` total | ponto_e_virgula | so_ponto | so_virgula
-------+-----------------+----------+------------
     8 |               1 |        2 |          2
(1 row)`,
        },
        {
          k: "texto",
          text: "Um valor com ponto e vírgula mostra que esta fonte usa ponto de milhar, e então os dois “só ponto” são suspeitos de valer milhares. Olhe-os um por um. Se o primeiro contador desse zero, ninguém saberia ainda, e a resposta teria de vir de quem digita.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-ponto-que-comeu-o-milhar",
            title: "O ponto que comeu o milhar",
            level: "aquecimento",
            prompt:
              "Uma fonte escreve milhar com ponto e decimal com vírgula. Chegaram três cargas: `1.250`, `980` e `42,5`. Alguém converteu tudo só com `replace(v, ',', '.')::numeric` e somou. Quantos quilos faltam no total que saiu, comparado com o verdadeiro? Responda sem sinal.",
            answer: 1248.75,
            tolerance: 0.01,
            unit: "kg",
            hints: ["Só uma das três cargas foi lida errado.", "Entrou 1,25 no lugar de 1250."],
            explain:
              "O total saiu 1023,75, e o certo era 2272,5. Repare que 1023,75 parece um número normal. O que denuncia é outro caminho: contar quantos textos têm ponto seguido de três algarismos, antes de converter qualquer coisa.",
          },
        },
      ],
    },
    {
      id: "o-vazio-contamina",
      title: "O vazio contamina",
      covers: ["bd-comparacoes-que-enganam--vazio-em-tudo"],
      blocks: [
        {
          k: "texto",
          text: "Você já viu que vazio numa conta dá vazio e que `NULL = NULL` não é verdadeiro. Com texto acontece igual, e aparece em etiqueta. O `||` cola dois textos; se um deles é vazio, a etiqueta inteira some. Aqui, o segundo sítio não tem nome:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Três jeitos de montar a etiqueta",
          code: `SELECT id,
       sitio || ', ' || municipio AS com_barras,
       concat(sitio, ', ', municipio) AS com_concat,
       coalesce(sitio || ', ', '') || municipio AS com_coalesce
FROM lugar
ORDER BY id;`,
          output: ` id |  com_barras  |  com_concat  | com_coalesce
----+--------------+--------------+--------------
  1 | Brejo, Picos | Brejo, Picos | Brejo, Picos
  2 |              | , Crato      | Crato
(2 rows)`,
        },
        {
          k: "texto",
          text: "`concat` pula o vazio e deixa a vírgula órfã. A terceira aproveita a contaminação: `sitio || ', '` some inteiro quando não há sítio, e `coalesce`, que devolve o primeiro valor preenchido da lista, põe um texto sem nada no lugar. Repare que texto sem nada, `''`, é um valor. Vazio é a falta de valor.",
        },
        {
          k: "texto",
          text: "Com medida, `coalesce(quilos, 0)` é uma afirmação sobre o mundo: quem não tem peso anotado pesa zero. Pode ser verdade num total de entregas. Numa média ou numa comparação de estoque, é invenção. Para comparar duas colunas que podem estar vazias, `IS NOT DISTINCT FROM` é o igual que considera dois vazios iguais, sem inventar zero nenhum.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "tres-vazios-tres-decisoes",
            title: "Três vazios, três decisões",
            level: "pratica",
            prompt:
              "Complete as três consultas do PostgreSQL seguindo o comentário de cada uma. A primeira lacuna é o nome de uma função, a segunda é a comparação inteira e a terceira é o que vai dentro dos parênteses.",
            lang: "sql",
            template: `-- etiqueta: sem sítio, mostra só o município
SELECT {{1}}(sitio || ', ', '') || municipio FROM lugar;

-- quem mudou de sítio, contando quem ganhou ou perdeu o nome
SELECT n.id
FROM lugar_novo n
JOIN lugar_velho v ON v.id = n.id
WHERE n.sitio {{2}} v.sitio;

-- média dos pesos anotados; não anotado fica de fora
SELECT avg({{3}}) FROM entrega;`,
            blanks: [
              { accept: ["coalesce", "COALESCE"], ignoreCase: true },
              { accept: ["IS DISTINCT FROM"], ignoreCase: true },
              { accept: ["quilos", "entrega.quilos"], ignoreCase: true },
            ],
            hints: [
              "Na segunda, `<>` deixaria passar quem não tinha nome e agora tem.",
              "Na terceira, a função de média já sabe o que fazer com o vazio. Não a ajude.",
            ],
            explain:
              "O vazio recebeu três tratamentos: virou texto sem nada na etiqueta, contou como diferença na comparação e ficou de fora da média. Nenhum deles é o padrão certo para tudo. A pergunta é sempre a mesma: neste lugar, faltar quer dizer o quê?",
          },
        },
      ],
    },
    {
      id: "iguais-so-na-tela",
      title: "Iguais só na tela",
      covers: [
        "bd-comparacoes-que-enganam--maiusculas-e-ordem",
        "bd-comparacoes-que-enganam--acento-e-invisivel",
      ],
      blocks: [
        {
          k: "texto",
          text: "`'Zefa' = 'zefa'` é falso, e `lower()` nos dois lados resolve. Já a ordem alfabética depende de um conjunto de regras chamado colação, escolhido quando o banco é criado. A mesma lista, no PostgreSQL do laboratório, em duas colações:",
        },
        {
          k: "tabela",
          caption: "`ORDER BY nome`, de cima para baixo na mesma lista",
          head: ["Colação", "Ordem", "Como pensa"],
          rows: [
            [
              "a do laboratório (`en_US.utf8`)",
              "abelha, agua, Água, Bia, zé, Zeca",
              "Letra primeiro; acento e maiúscula só desempatam",
            ],
            [
              '`COLLATE "C"`',
              "Bia, Zeca, abelha, agua, zé, Água",
              "Compara os bytes: maiúsculas, minúsculas, depois as acentuadas",
            ],
          ],
        },
        {
          k: "texto",
          text: "Uma lista que sai diferente em dois servidores costuma ser isso. E quem procura “tudo antes de B” com `nome < 'B'` recebe gente diferente em cada um. O SQLite desta página se comporta como a segunda linha, e o `lower()` dele só conhece letra sem acento: `ÁGUA` vira `Água`.",
        },
        {
          k: "texto",
          text: "Agora, Zefa. O nome está na tela e `WHERE nome = 'Zefa'` não o acha. Não discuta com a tela, meça o texto. `length` conta caracteres e `octet_length` conta bytes:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O que a medida denuncia",
          code: `SELECT id, nome, length(nome) AS caracteres, octet_length(nome) AS bytes
FROM nomes
ORDER BY id;`,
          output: ` id | nome  | caracteres | bytes
----+-------+------------+-------
  1 | Zefa  |          4 |     4
  2 | Zefa  |          5 |     5
  3 | Zefa  |          5 |     6
  4 | João  |          4 |     5
  5 | João  |          5 |     6
(5 rows)`,
        },
        {
          k: "texto",
          text: "Letra sem acento ocupa um byte, e letra acentuada, dois. A linha 2 tem um espaço comum no fim. A 3 tem um espaço não separável, aquele que páginas e planilhas usam para não quebrar a linha: um caractere, dois bytes. O João da linha 4 é o normal. No da linha 5, o “ã” foi gravado em dois pedaços, um “a” e um til que se desenha por cima.",
        },
        {
          k: "texto",
          text: "Para os espaços, `trim(nome)` só tira o comum. Diga quais quer tirar: `btrim(nome, ' ' || chr(160) || chr(9))`, em que 160 é o não separável e 9 é a tabulação. No SQLite a mesma coisa se escreve `trim(nome, ' ' || char(160) || char(9))`. Para o til solto, `normalize(nome, NFC)` junta os pedaços num caractere só. O SQLite não tem essa função.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-a-medida-denuncia",
            title: "O que a medida denuncia",
            level: "pratica",
            prompt:
              "Cada nome aparece perfeito na tela. O par de números é `length` e `octet_length`. Ligue cada par a uma explicação que combine com ele. Cada explicação serve uma vez só.",
            pairs: [
              { left: "Iraci, 5 e 5", right: "Nada escondido: o problema está em outro lugar" },
              { left: "Iraci, 6 e 6", right: "Um espaço comum depois da última letra" },
              { left: "Iraci, 6 e 7", right: "Um espaço não separável, colado de uma página" },
              { left: "Inês, 4 e 5", right: "Tudo normal: a letra acentuada ocupa dois bytes" },
              { left: "Inês, 5 e 6", right: "O circunflexo foi gravado à parte, depois da letra" },
            ],
            hints: [
              "Conte as letras que você vê e compare com o primeiro número. Sobrou algum caractere?",
              "Um caractere a mais que ocupa um byte é diferente de um que ocupa dois.",
            ],
            explain:
              "Só um par tem duas leituras. Inês com um espaço comum no fim também daria 5 e 6, e aqui quem decide é a sobra: o espaço comum já foi para a Iraci de 6 e 6. Num caso real, meça de novo depois do `btrim`. Voltou para 4 e 5? Era espaço. Continuou 5 e 6? A letra foi gravada em dois pedaços, e quem junta é o `normalize`.",
          },
        },
        {
          k: "texto",
          text: "Guarde o texto original em algum lugar antes de limpar. Se a limpeza juntar duas pessoas por engano, é ele que permite voltar atrás. E limpe na entrada, uma vez, em vez de repetir `lower(btrim(…))` em cada consulta: basta uma esquecer para Zefa sumir de novo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "todas-as-zefas",
            title: "Todas as Zefas",
            level: "pratica",
            prompt:
              "A importação deixou o mesmo nome escrito de vários jeitos. Devolva só o `id` das linhas de `cadastro` cujo nome é Zefa depois de:\n- ignorar maiúscula e minúscula;\n- tirar das pontas o espaço comum e o não separável, `char(160)`.\n`Zefa Lima` e `Ze fa`, com espaço no meio, não são a mesma Zefa.",
            setup: CADASTRO,
            starter: "SELECT id\nFROM cadastro\nWHERE trim(nome) = 'Zefa';\n",
            solution:
              "SELECT id\nFROM cadastro\nWHERE lower(trim(nome, ' ' || char(160))) = 'zefa';\n",
            tests: [
              {
                name: "são quatro: 1, 2, 3 e 4",
                hint: "A linha 3 tem um espaço que o `trim` comum não tira.",
                rows: [[1], [2], [3], [4]],
              },
              {
                name: "com os dois espaços misturados e nas duas pontas",
                hint: "A lista de caracteres do `trim` vale para as duas pontas, em qualquer ordem.",
                stdin:
                  "INSERT INTO cadastro VALUES (8, char(160) || ' zEFA ' || char(160)), (9, 'Zefa' || char(160) || 'Lima'), (10, 'Ze' || char(160) || 'fa'), (11, 'Zefinha'), (12, ' ' || char(160) || ' ' || char(160) || 'Zefa')",
                rows: [[1], [2], [3], [4], [8], [12]],
              },
            ],
            hints: [
              "O segundo valor dentro do `trim` é a lista de caracteres a tirar, colados com `||`.",
              "`lower(trim(nome, ' ' || char(160)))`, comparado com `'zefa'` em minúsculas.",
            ],
            explain:
              "Trocar todo espaço por nada também acharia as quatro, e juntaria `Ze fa` de brinde. Limpe só o que você sabe que é sujeira. No PostgreSQL, troque `trim` por `btrim` e `char` por `chr`. E lembre que dois nomes iguais ainda podem ser duas pessoas: isto acha candidatos.",
          },
        },
      ],
    },
    {
      id: "a-noite-do-dia-31",
      title: "A noite do dia 31",
      covers: [
        "bd-comparacoes-que-enganam--dia-instante-fuso",
        "bd-comparacoes-que-enganam--fim-de-mes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um instante é o mesmo no mundo inteiro; o dia, não. Quando são 22h30 de 31 de março em Fortaleza, um relógio em UTC, a hora de referência que muitos servidores usam, já marca 1h30 de 1º de abril. O PostgreSQL guarda o instante em `timestamptz` e o mostra no fuso da sessão:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Numa sessão em UTC",
          code: `SELECT quando,
       quando::date AS dia_utc,
       (quando AT TIME ZONE 'America/Fortaleza')::date AS dia_no_balcao
FROM recebimento;`,
          notes: [
            { from: 2, text: "Tira a data no fuso da sessão." },
            { from: 3, text: "Primeiro olha o relógio de Fortaleza, depois tira a data." },
          ],
          output: `         quando         |  dia_utc   | dia_no_balcao
------------------------+------------+---------------
 2026-04-01 01:30:00+00 | 2026-04-01 | 2026-03-31
(1 row)`,
        },
        {
          k: "texto",
          text: "A gravação está certa. Errado foi perguntar o dia ao relógio de outro lugar. Use o nome da região, e não um `-03` fixo: se um governo adotar ou acabar com o horário de verão, o nome acompanha a mudança.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-carga-que-mudou-de-mes",
            title: "A carga que mudou de mês",
            level: "pratica",
            prompt:
              "O relatório mensal usa `quando::date`, e o servidor trabalha em UTC. Cargas recebidas depois das 21h do último dia aparecem no mês seguinte. A coluna `quando` é `timestamptz`. Qual conserto resolve sem criar outro problema?",
            options: [
              {
                text: "Tirar a data depois de `AT TIME ZONE 'America/Fortaleza'`",
                correct: true,
                feedback:
                  "O dado fica como está, e a pergunta passa a ser feita no relógio do balcão, em qualquer sessão.",
              },
              {
                text: "Subtrair três horas de `quando` com um `UPDATE` em todas as linhas",
                correct: false,
                feedback:
                  "O instante gravado estava certo. Depois disso ele aponta para outro momento, e quem consultar em Fortaleza verá 19h30.",
              },
              {
                text: "Pedir que o balcão pare de receber às 21h no último dia",
                correct: false,
                feedback:
                  "O mel não tem culpa. E nas outras noites o dia também sai trocado, só que dentro do mesmo mês, onde ninguém percebe.",
              },
              {
                text: "Trocar a coluna para texto, com a data escrita como no recibo de papel",
                correct: false,
                feedback:
                  "Perde a hora, a ordem e a conta entre datas. O problema era de leitura, não de armazenamento.",
              },
            ],
            hints: [
              "O instante guardado está errado, ou a pergunta feita a ele?",
              "Que relógio importa para dizer o dia de uma entrega no balcão?",
            ],
            explain:
              "O erro acontece todas as noites, e só aparece no fim do mês. Para conferir um relatório assim, conte as linhas em que `quando::date` difere da data no fuso do negócio.",
          },
        },
        {
          k: "texto",
          text: "O fim do mês tem outra perda, sem fuso nenhum. `quando BETWEEN '2026-03-01' AND '2026-03-31'` parece dizer “março inteiro”. Uma data sem hora vale como meia-noite, o instante em que o dia começa. Então o filtro para no primeiro segundo do dia 31, e a carga das 16h40 fica de fora. Em coluna `date` funciona; em coluna com hora, perde um dia.",
        },
        {
          k: "texto",
          text: "Escreva o mês como um intervalo que inclui o começo e exclui o fim: `quando >= '2026-03-01' AND quando < '2026-04-01'`. Serve para mês de 28, 30 ou 31 dias, com qualquer fração de segundo, e meses vizinhos encostam sem sobrar nem repetir. Também evita depender de conta de calendário: no PostgreSQL, 31 de janeiro mais um mês dá 28 de fevereiro, e mais um mês a partir dali dá 28 de março.",
        },
        {
          k: "texto",
          text: "Se a coluna for `timestamptz`, os dois cuidados andam juntos. Uma data escrita sozinha vale meia-noite no fuso da sessão. Numa sessão em UTC, `quando < '2026-04-01'` para às 21h do dia 31 em Fortaleza, e a carga das 22h30 vai para abril de novo. Compare o relógio do balcão: `quando AT TIME ZONE 'America/Fortaleza' >= '2026-03-01'`, e o mesmo do lado do fim.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "tres-marcos-diferentes",
            title: "Três marços diferentes",
            level: "pratica",
            prompt:
              "A coluna `quando` guarda dia e hora, já no fuso certo. Escreva o número que cada consulta devolve, um por linha. Só uma delas conta março direito.",
            lang: "sql",
            code: `-- 2026-02-28 23:59
-- 2026-03-01 00:00
-- 2026-03-15 09:20
-- 2026-03-31 00:00
-- 2026-03-31 16:40
-- 2026-04-01 00:00

SELECT count(*) FROM recebido
WHERE quando BETWEEN '2026-03-01' AND '2026-03-31';

SELECT count(*) FROM recebido
WHERE quando >= '2026-03-01' AND quando < '2026-04-01';

SELECT count(*) FROM recebido
WHERE quando BETWEEN '2026-03-01' AND '2026-04-01';`,
            accept: ["3\n4\n5"],
            hints: [
              "`BETWEEN` inclui as duas pontas, e a ponta sem hora é a meia-noite.",
              "Siga duas linhas: a de 31 de março às 16h40 e a da meia-noite de 1º de abril.",
            ],
            explain:
              "A primeira perde a tarde do dia 31. A terceira tenta consertar esticando o fim e engole a meia-noite de abril, que o relatório de abril também vai contar. Com início incluído e fim excluído, cada instante pertence a um mês só.",
          },
        },
      ],
    },
    {
      id: "ler-sem-inventar",
      title: "Ler sem inventar",
      covers: ["bd-comparacoes-que-enganam--converter-sem-inventar"],
      blocks: [
        {
          k: "texto",
          text: "Falta juntar as peças: a coluna tem `42,5`, `uns 40`, `0`, texto sem nada e vazio. Um único `uns 40` derruba a conversão da coluna inteira. `CASE` dá a saída, porque escolhe um valor conforme a condição: `CASE WHEN condição THEN valor ELSE outro END`. Sem o `ELSE`, o que não passou fica vazio, e é isso que se quer:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Número quando dá, vazio quando não dá",
          code: `WITH troca AS (
  SELECT id, peso, replace(peso, ',', '.') AS t
  FROM chegou
)
SELECT id, peso,
       CASE WHEN pg_input_is_valid(t, 'numeric')
            THEN t::numeric END AS quilos
FROM troca
ORDER BY id;`,
          notes: [
            {
              from: 6,
              text: "Pergunta ao PostgreSQL se o texto serviria como `numeric`, sem tentar e sem errar.",
            },
          ],
          output: ` id |  peso  | quilos
----+--------+--------
  1 | 42,5   |   42.5
  2 | uns 40 |
  3 | 0      |      0
  4 |        |
  5 |        |
  6 | 38     |     38
(6 rows)`,
        },
        {
          k: "texto",
          text: "O zero da linha 3 foi lido e continua zero: alguém pesou e deu nada. As linhas 2, 4 e 5 são outra coisa, e a coluna `peso` original continua ao lado para provar. Feche a conta: seis chegaram, três foram lidas, três recusadas. Se lidas mais recusadas não derem o total, a consulta perdeu alguém.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O SQLite inventa zeros",
          text: "Ele não tem `pg_input_is_valid`, e a conversão dele nunca recusa: `CAST('uns 40' AS REAL)` dá 0, e `CAST('42,5' AS REAL)` lê até a vírgula e devolve 42. No exemplo acima, a média das três lidas é 26,83. Com zero no lugar das recusadas, cairia para 13,42. Teste o texto antes de converter, por exemplo pelo primeiro caractere: `substr(peso, 1, 1) BETWEEN '0' AND '9'`.",
        },
        {
          k: "texto",
          text: "Os recusados não são lixo. Filtre com `WHERE quilos IS NULL AND peso IS NOT NULL` e entregue a lista a quem pesou, com o texto do jeito que veio: `uns 40` diz mais que um vazio. Também desconfie do que foi aceito. Para o PostgreSQL, `1e3` é um número válido, que vale mil, e `NaN`, que quer dizer “não é número”, também passa no teste; um só `NaN` faz a soma inteira virar `NaN`. Depois de converter, olhe o menor e o maior valor e pergunte se um tambor pode pesar aquilo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "peso-que-veio-como-texto",
            title: "O peso que veio como texto",
            level: "desafio",
            prompt:
              "A balança mandou o peso como texto, com vírgula ou ponto decimal, e às vezes sem número nenhum. Devolva três colunas, nesta ordem:\n- `id`;\n- o peso como número, ou vazio quando não dá para ler;\n- a situação: `acima` quando passa de 100, `dentro` quando não passa, `sem leitura` quando não há número.\nNesta fonte, todo peso começa por um algarismo, e o que não é peso não começa. Não há ponto de milhar.",
            setup: BALANCA,
            starter:
              "SELECT id, peso,\n       CASE WHEN peso > '100' THEN 'acima' ELSE 'dentro' END AS situacao\nFROM leitura;\n",
            solution:
              "WITH lida AS (\n  SELECT id,\n         CASE WHEN substr(peso, 1, 1) BETWEEN '0' AND '9'\n              THEN CAST(replace(peso, ',', '.') AS REAL) END AS kg\n  FROM leitura\n)\nSELECT id, kg,\n       CASE WHEN kg IS NULL THEN 'sem leitura'\n            WHEN kg > 100 THEN 'acima'\n            ELSE 'dentro' END AS situacao\nFROM lida;\n",
            tests: [
              {
                name: "9 é menor que 100, e o que não é número fica sem leitura",
                hint: "Como texto, '9' vem depois de '100'. E `CAST('erro' AS REAL)` dá 0 aqui, sem reclamar.",
                rows: [
                  [1, 102.5, "acima"],
                  [2, 98, "dentro"],
                  [3, 9, "dentro"],
                  [4, null, "sem leitura"],
                  [5, null, "sem leitura"],
                  [6, null, "sem leitura"],
                  [7, 100, "dentro"],
                  [8, 1020, "acima"],
                ],
              },
              {
                name: "zero lido é leitura; 100,1 já passa",
                hint: "Decida quem não tem leitura antes de olhar o tamanho do número. Zero é um número.",
                stdin:
                  "DELETE FROM leitura; INSERT INTO leitura VALUES (1, '0'), (2, '100,1'), (3, '0,0'), (4, '--')",
                rows: [
                  [1, 0, "dentro"],
                  [2, 100.1, "acima"],
                  [3, 0, "dentro"],
                  [4, null, "sem leitura"],
                ],
              },
            ],
            hints: [
              "Faça em duas etapas: a primeira só lê o peso, a segunda só classifica.",
              "Na primeira, `CASE WHEN substr(peso, 1, 1) BETWEEN '0' AND '9' THEN CAST(replace(…) AS REAL) END`.",
              "Na segunda, pergunte primeiro por `kg IS NULL`. O vazio não passa em `kg > 100` e cairia no `ELSE`.",
            ],
            explain:
              "Separar leitura de classificação deixa cada regra num lugar só. O caso que mais escapa é o `ELSE`: sem a linha do `IS NULL`, tudo o que não foi lido sairia como `dentro`, um tambor aprovado que ninguém pesou.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revise-a-importacao",
    title: "Revise a importação",
    level: "desafio",
    prompt:
      "Pedido: a média de quilos por apicultor em março, no fuso de Fortaleza, da maior para a menor. Peso ilegível fica fora da média, e o cadastro de treino, gravado como `Teste`, fica fora da lista. A fonte usa vírgula decimal, não tem ponto de milhar, e nela cada nome é de uma pessoa só. A consulta roda sem erro no PostgreSQL. Marque as quatro linhas que desobedecem ao pedido.",
    lang: "sql",
    code: `WITH limpa AS (
  SELECT lower(btrim(nome, ' ' || chr(160))) AS nome,
         replace(peso, ',', '.') AS peso,
         quando AT TIME ZONE 'America/Fortaleza' AS hora_local
  FROM importada
), lida AS (
  SELECT nome, hora_local,
         CASE WHEN pg_input_is_valid(peso, 'numeric')
              THEN peso::numeric
              ELSE 0 END AS quilos
  FROM limpa
)
SELECT nome, round(avg(quilos), 1) AS media
FROM lida
WHERE hora_local BETWEEN '2026-03-01' AND '2026-03-31'
  AND nome <> 'Teste'
GROUP BY nome
ORDER BY round(avg(quilos), 1)::text DESC;`,
    lines: [10, 15, 16, 18],
    hints: [
      "Siga um peso ilegível, uma carga da tarde do dia 31 e o cadastro de treino, cada um da primeira linha até a última.",
      "Depois da segunda linha, com que letras o nome do cadastro de treino está escrito?",
      "Na última linha, o que `::text` faz com 9.5 e 100.0?",
    ],
    explain:
      "A linha 10 põe zeros na média. A 15 para na meia-noite do dia 31. A 16 compara com maiúscula um nome que a etapa anterior passou para minúsculas, então nunca exclui ninguém. A 18 ordena números como texto. O fuso, a vírgula e o espaço invisível estavam bem resolvidos, e é isso que torna a revisão difícil: metade do cuidado já dá a impressão do cuidado inteiro.",
  },
  recap: [
    "Texto se compara caractere por caractere: 9 vem depois de 100. Converta antes de ordenar, comparar ou pedir o maior.",
    "Só troque ponto e vírgula depois de saber como a fonte escreve. `1.250` pode ser mil ou um e pouco.",
    "Texto que parece igual e compara diferente se mede: `length` e `octet_length`.",
    "Tire a data de um instante no fuso do negócio, com o nome da região.",
    "Mês em coluna com hora: começo incluído, fim excluído.",
    "Ilegível vira vazio, nunca zero. E lidas mais recusadas precisam dar o total.",
  ],
};
