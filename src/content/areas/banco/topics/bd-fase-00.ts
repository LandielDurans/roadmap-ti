import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_00: Topic[] = [
  defineTopic("bd-por-que-um-banco", {
    summary:
      "Entender o que um banco de dados resolve quando várias pessoas anotam, corrigem e consultam as mesmas informações: um lugar para cada fato, recusa do que está errado, uso ao mesmo tempo e volta depois de uma queda.",
    why: "Na cooperativa de mel que serve de exemplo nesta área (inventada, com nomes e números inventados), o telefone da Zefa está escrito em três linhas da planilha, e numa delas o último número mudou. Há um arquivo `entregas final.xlsx` e outro `entregas final 2.xlsx`, e cada entreposto jura que o seu vale. Ninguém mentiu nem trabalhou mal: a planilha deixa o mesmo fato morar em vários lugares, e quem corrige um deles não sabe dos outros. Antes de aprender comando, vale saber qual problema ele ataca, para reconhecer também quando a planilha basta.",
    subtopics: [
      {
        id: "bd-por-que-um-banco--fato-repetido",
        text: "Um fato é uma coisa que se afirma sobre o mundo, como “o telefone da Zefa é este”. Escrito em três linhas, vira três afirmações que podem discordar. O sinal de alerta não é o arquivo grande: é precisar corrigir a mesma coisa em mais de um lugar e torcer para não esquecer nenhum",
      },
      {
        id: "bd-por-que-um-banco--copias-do-arquivo",
        text: "Copiar o arquivo para mexer sem medo cria duas verdades. Cada cópia recebe entregas novas, e juntar depois vira conferência linha a linha, sem saber qual valor é o mais recente. Num banco, o normal é haver um só conjunto de dados, e todos perguntam a ele; cópia existe para recuperar o que se perdeu, e não para trabalhar em paralelo",
      },
      {
        id: "bd-por-que-um-banco--tabela-linha-coluna",
        text: "Tabela é uma grade com nome que guarda um tipo de coisa. Cada coluna é uma pergunta feita a todas as linhas (nome, município, telefone), e cada linha é uma coisa só (um apicultor, uma entrega). Separando em duas tabelas, a de apicultores guarda o telefone uma única vez, e a de entregas apenas aponta para quem entregou",
      },
      {
        id: "bd-por-que-um-banco--quatro-promessas",
        text: "Quatro promessas que a planilha não faz sozinha: cada fato pode ter um lugar certo; o que está errado é recusado na hora de gravar; muita gente grava ao mesmo tempo sem uma apagar o trabalho da outra; e o que foi confirmado continua lá depois de o computador desligar no meio. Elas dependem de como o banco é montado e cuidado, e esta área ensina as duas coisas",
      },
      {
        id: "bd-por-que-um-banco--recusa",
        text: "Numa planilha, `abc` entra na coluna de quilos e só aparece semanas depois, na soma que não fecha. Um banco pode recusar na entrada: quilos tem de ser número, entrega tem de apontar para um apicultor que existe, peso não pode ser negativo. A recusa não é teimosia do programa: é a regra da cooperativa escrita num lugar que ninguém pula",
      },
      {
        id: "bd-por-que-um-banco--servidor-e-programa",
        text: "Três peças: o banco é o conjunto de dados guardado; o servidor de banco é o programa que fica ligado, é o único que mexe nos arquivos e atende pedidos; e o cliente é o programa que pede, seja um terminal, uma tela de sistema ou um relatório. O pedido costuma ser escrito em SQL, a linguagem de perguntar e gravar. Há também bancos sem servidor, como o SQLite, que é um arquivo lido pelo próprio programa",
      },
      {
        id: "bd-por-que-um-banco--quando-a-planilha-basta",
        text: "A planilha basta quando uma pessoa cuida dela, o volume cabe na tela, um erro se percebe de olho e perder o último dia é chato, mas não grave: a lista de compras de um encontro, a conta de um fim de semana. O banco se paga quando várias pessoas gravam, o mesmo dado é usado em mais de um lugar ou alguém responde pelo número depois",
      },
      {
        id: "bd-por-que-um-banco--quem-cuida",
        text: "Quem cuida de banco decide como o dado é organizado, escreve e confere consultas, acha o que está lento, controla quem pode ver e mudar, faz cópia e prova que ela volta. Construir a tela e o programa é trabalho de desenvolvimento, instalar o sistema operacional é de infraestrutura, e desenhar painéis é de análise de dados. Em equipe pequena, uma pessoa faz vários desses papéis",
      },
      {
        id: "bd-por-que-um-banco--o-caso-da-area",
        text: "O caso que acompanha a área: apicultores cuidam de apiários com colmeias; o mel é colhido em lotes, vai para tambores, passa por laudos de análise e fica em dois entrepostos, Picos e Crato. Há duas pessoas chamadas Maria Alves, de cadastros diferentes. Guarde esse detalhe: nome não identifica ninguém sozinho",
      },
    ],
    tools: [
      "Uma planilha que você já usa ou conhece",
      "Papel e lápis, para separar fatos e desenhar duas grades",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: conceitos do tutorial",
        url: "https://www.postgresql.org/docs/current/tutorial-concepts.html",
        free: true,
        lang: "en",
        note: "Tabela, linha e coluna com os nomes formais.",
      },
      {
        kind: "documentacao",
        title: "SQLite: quando usar",
        url: "https://www.sqlite.org/whentouse.html",
        free: true,
        lang: "en",
        note: "Mostra quando um arquivo basta e quando pedir um servidor.",
      },
      {
        kind: "curso",
        title: "CS50: introdução a bancos de dados com SQL",
        url: "https://cs50.harvard.edu/sql/",
        free: true,
        lang: "en",
        note: "Curso aberto de Harvard; a primeira aula parte de planilhas.",
      },
    ],
    ai: {
      strategy:
        "Descreva uma planilha sua com dados inventados no lugar dos reais e peça que o assistente aponte fatos repetidos. Antes de aceitar, teste cada apontamento com a pergunta: se isto mudar, em quantas linhas tenho de mexer? Não cole dado de pessoa de verdade.",
      prompt:
        "Sou iniciante e nunca usei um banco de dados. Vou descrever uma planilha que serve a [quem usa e para quê]. Colunas: [lista]. Três linhas com dados inventados, sem nenhum dado pessoal: [linhas].\n\nPergunte antes o que não der para saber pela descrição. Depois liste cada fato que aparece repetido, o que pode dar errado quando alguém corrige só uma das cópias e se uma planilha ainda basta para este uso. Não mostre comandos nem nomes de produtos: quero entender o problema antes de escolher ferramenta.",
    },
    challenge:
      "Pegue uma lista que mais de uma pessoa mexe (escala, estoque de um grupo, controle de empréstimos), troque os dados reais por inventados e entregue uma página com: três fatos que se repetem; um exemplo de como dois deles podem passar a discordar; as duas grades que você criaria para que cada fato more num lugar só; e uma frase dizendo se, para esse uso, a planilha basta, com o motivo.",
    mastery: [
      "Aponta numa planilha um fato escrito em mais de um lugar e conta o que acontece ao corrigir só um.",
      "Explica tabela, linha e coluna com um exemplo próprio.",
      "Distingue banco, servidor de banco e programa cliente.",
      "Defende, num caso concreto, ficar na planilha ou passar para um banco.",
    ],
    selfCheck: [
      {
        question:
          "A cooperativa passa a planilha para um serviço na nuvem em que todos editam o mesmo arquivo ao mesmo tempo. O problema do telefone da Zefa acabou?",
        answer:
          "Não. O arquivo único resolve o “final” e o “final 2”, mas o telefone continua escrito em três linhas, e quem corrige uma pode esquecer as outras. O que resolve é o fato morar num lugar só, com as entregas apontando para ele.",
      },
      {
        question: "Um banco de dados impede que alguém grave um telefone errado?",
        answer:
          "Só o que dá para conferir por regra: formato, campo obrigatório, referência que existe. Um número bem escrito, mas de outra pessoa, passa. O ganho é que, ao descobrir o erro, há um lugar para corrigir.",
      },
    ],
  }),

  defineTopic("bd-primeira-tabela", {
    summary:
      "Passar um caderno de papel para a primeira tabela: decidir o que é uma linha, escolher o tipo de cada coluna, marcar a chave e o obrigatório, gravar linhas e ler o que o banco recusa.",
    why: "O caderno do entreposto aceita qualquer coisa: “42,5”, “uns quarenta”, um dia 30 de fevereiro, uma linha sem nome. Quem digita depois decide sozinho o que cada rabisco queria dizer, e decide diferente a cada vez. Criar uma tabela é escrever antes o que pode entrar. O tempo gasto nisso volta na primeira recusa: o erro aparece na frente de quem sabe a resposta certa, e não num relatório do mês seguinte.",
    subtopics: [
      {
        id: "bd-primeira-tabela--o-que-e-uma-linha",
        text: "Antes de qualquer comando, complete a frase “cada linha desta tabela é…”. Aqui: um recebimento, isto é, mel de uma florada que um apicultor deixou num dia. Se a frase precisar de “ou” (um apicultor ou uma entrega), são duas tabelas. Todas as colunas respondem sobre essa mesma coisa",
      },
      {
        id: "bd-primeira-tabela--nomes",
        text: "Nome que outra pessoa entende sem perguntar: `recebimento`, `quilos`, `recebido_em`. Use minúsculas, sem acento e sem espaço, com `_` entre palavras; com espaço ou sinal, o nome só entra entre aspas, e com acento todo mundo tem de digitá-lo igual. Escolha um padrão para a tabela (aqui, no singular) e mantenha. `dado1`, `info` e `obs2` são perguntas sem enunciado",
      },
      {
        id: "bd-primeira-tabela--tipos",
        text: "Cada coluna tem um tipo, que diz o que cabe nela: `text` para palavra, `int` para número inteiro, `numeric(6,1)` para número com uma casa depois da vírgula (até 99999,9), `date` para dia e `boolean` para sim ou não. Em SQL a casa decimal se escreve com ponto, `42.5`, e texto e data vão entre aspas simples, `'2026-03-02'`",
      },
      {
        id: "bd-primeira-tabela--criar",
        text: "`CREATE TABLE recebimento (id int PRIMARY KEY, apicultor text NOT NULL, florada text NOT NULL, quilos numeric(6,1) NOT NULL, umidade numeric(3,1), recebido_em date NOT NULL, pago boolean NOT NULL);` cria a tabela vazia. A vírgula separa colunas, e o ponto e vírgula encerra o comando. Umidade é a parte de água no mel, em por cento, e pode ser medida dias depois",
      },
      {
        id: "bd-primeira-tabela--vazio-e-zero",
        text: "Vazio, que o SQL chama de `NULL`, quer dizer “não sei” ou “ainda não existe”. Zero é uma medida: recebi e pesou zero. Umidade vazia é mel que ninguém mediu; umidade `0` seria mel sem água nenhuma. Texto vazio, `''`, também é outra coisa. Gravar zero para não deixar em branco estraga toda média feita depois",
      },
      {
        id: "bd-primeira-tabela--chave-e-obrigatorio",
        text: "`PRIMARY KEY` marca a chave primária: a coluna cujo valor não repete nem fica vazio e serve para apontar uma linha só, como o número de um recibo. `NOT NULL` torna o campo obrigatório. Marque como obrigatório o que sempre existe no momento de gravar; o que chega depois fica aberto, de propósito",
      },
      {
        id: "bd-primeira-tabela--gravar",
        text: "`INSERT INTO recebimento (id, apicultor, florada, quilos, umidade, recebido_em, pago) VALUES (1, 'Zefa', 'marmeleiro', 42.5, 18.2, '2026-03-02', true), (2, 'Nonato', 'cipó-uva', 30, NULL, '2026-03-02', false);` grava duas linhas. Escreva sempre os nomes das colunas: a lista diz o que é cada valor e continua valendo se a tabela ganhar coluna",
      },
      {
        id: "bd-primeira-tabela--ler-a-recusa",
        text: "A mensagem diz a regra e o culpado. No PostgreSQL 19, repetir o `id` 1 responde `duplicate key value violates unique constraint \"recebimento_pkey\"`; esquecer o nome, `null value in column \"apicultor\"`; `'42,5'`, `invalid input syntax for type numeric`; `'2026-02-30'`, `date/time field value out of range`. Leia o nome da coluna ou da regra antes de mexer no comando. Comando recusado não grava nada, nem as linhas boas dele",
      },
      {
        id: "bd-primeira-tabela--rascunho",
        text: "Enquanto a tabela só tem dado de teste, errou o desenho, apague e crie de novo: `DROP TABLE recebimento;` remove a tabela e tudo que há nela, sem pedir confirmação. Use só em rascunho seu. Guarde o `CREATE TABLE` e os `INSERT` num arquivo de texto, para repetir. Em banco com dado de verdade, o caminho é outro e vem mais adiante",
      },
    ],
    tools: [
      "SQLite Fiddle, no navegador, para praticar sem instalar nada",
      "O caderno ou a lista de papel que será passada a limpo",
      "Um arquivo de texto para guardar os comandos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: criar uma tabela (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-table.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o básico de tabelas",
        url: "https://www.postgresql.org/docs/current/ddl-basics.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: tabelas STRICT",
        url: "https://www.sqlite.org/stricttables.html",
        free: true,
        lang: "en",
        note: "Explica por que o SQLite, sem `STRICT`, aceita texto numa coluna de número.",
      },
      {
        kind: "ferramenta",
        title: "SQLite Fiddle",
        url: "https://sqlite.org/fiddle/",
        free: true,
        lang: "en",
        note: "Roda SQL no navegador. Não digite dado de pessoa de verdade.",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro a frase “cada linha é” e a sua lista de colunas. Depois peça ao assistente linhas que tentem quebrar o desenho, rode cada uma e veja com os olhos o que entrou. Ele propõe o ataque; quem decide se a linha devia entrar é você, que conhece o caderno.",
      prompt:
        "Desenhei uma tabela a partir de um caderno de papel. Cada linha é: [frase]. Comando:\n[cole o CREATE TABLE]\n\nEscreva oito comandos INSERT com dados inventados que um digitador distraído poderia fazer e que deveriam ser recusados ou causar dúvida. Para cada um, diga o que você espera que aconteça no PostgreSQL e no SQLite, e não corrija a minha tabela: eu vou rodar e te contar o que passou. Se faltar informação sobre o caderno, pergunte antes de supor. Os dados são todos inventados.",
    },
    challenge:
      "Escolha um caderno ou lista com pelo menos cinco informações por linha e passe a limpo no SQLite Fiddle, com dados inventados. Crie a tabela terminando o comando com `) STRICT;` e usando `int`, `real` e `text`: esse modo não conhece `date`, `boolean` nem `numeric` (dia vai como texto no formato ano-mês-dia, e sim ou não, como 1 ou 0). Grave dez linhas, uma delas com um campo vazio de propósito. Entregue o arquivo com os comandos e três tentativas recusadas, cada uma com a mensagem recebida e a regra que ela protegeu.",
    mastery: [
      "Declara em uma frase o que é cada linha antes de escrever o comando.",
      "Escolhe o tipo de cada coluna e justifica quais ficam obrigatórias.",
      "Grava várias linhas com um só `INSERT`, nomeando as colunas.",
      "Lê uma mensagem de recusa e diz qual coluna ou regra a causou.",
    ],
    selfCheck: [
      {
        question:
          "O digitador não sabe a umidade de um mel e grava `0` para a tabela aceitar. O que se perde?",
        answer:
          "Some a diferença entre “não medido” e “medido, deu zero”. Uma média passa a contar o zero e fica menor, e ninguém consegue listar o que falta medir. A coluna deve aceitar `NULL`, e o campo fica vazio até haver medida.",
      },
      {
        question:
          "Um `INSERT` grava três linhas de uma vez, e a terceira tem a data 30 de fevereiro. Quantas entram no PostgreSQL?",
        answer:
          "Nenhuma. O comando é uma unidade: se uma linha é recusada, as outras também não são gravadas. Corrija a data e rode de novo as três; não é preciso procurar quais passaram.",
      },
      {
        question: "Por que o nome do apicultor não serve de chave primária nesta tabela?",
        answer:
          "Porque repete: a mesma pessoa entrega várias vezes, e há duas Maria Alves. A chave precisa apontar uma linha só, e aqui cada linha é um recebimento, então o número do recebimento faz esse papel.",
      },
    ],
  }),

  defineTopic("bd-perguntar-a-uma-tabela", {
    summary:
      "Fazer perguntas exatas a uma tabela: escolher colunas, filtrar com várias condições, tratar o vazio, ordenar com desempate, cortar as primeiras linhas e entender em que ordem o banco lê a consulta.",
    why: "A pergunta da segunda-feira é “quais meles ainda não passaram de 20 de umidade?”. A resposta que sai rápido esquece o mel que ninguém mediu, mistura as floradas por falta de um parêntese e vem cada vez numa ordem. Nada disso dá mensagem de erro: a consulta roda e devolve linhas. Quem consulta precisa saber exatamente o que pediu, porque o resultado não avisa o que ficou de fora.",
    subtopics: [
      {
        id: "bd-perguntar-a-uma-tabela--colunas-e-apelido",
        text: "`SELECT apicultor AS quem, quilos FROM recebimento;` pede duas colunas e rebatiza uma no resultado; a tabela não muda. `SELECT *` traz todas, útil para espiar e ruim para relatório, porque o resultado muda quando a tabela ganha coluna",
      },
      {
        id: "bd-perguntar-a-uma-tabela--comparacoes",
        text: "`WHERE` mantém as linhas em que a condição é verdadeira. Comparações: `=`, `<>` (diferente), `<`, `<=`, `>`, `>=`. A borda se decide lendo o pedido: “até 20” inclui o 20 (`<= 20`), “abaixo de 20” não (`< 20`). `quilos BETWEEN 25 AND 30` inclui as duas pontas",
      },
      {
        id: "bd-perguntar-a-uma-tabela--lista-e-pedaco",
        text: "`florada IN ('angico', 'marmeleiro')` é uma lista de valores aceitos. `apicultor LIKE 'Maria%'` procura um pedaço: `%` vale por qualquer sequência e `_` por um caractere. No PostgreSQL, `LIKE 'maria%'` não acha “Maria Alves”, porque maiúscula importa; no SQLite, acha. Para ignorar a diferença no PostgreSQL existe `ILIKE`",
      },
      {
        id: "bd-perguntar-a-uma-tabela--e-ou-parenteses",
        text: "`AND` pede as duas condições e `OR` aceita uma delas, e `AND` é avaliado antes. `florada = 'angico' OR florada = 'marmeleiro' AND pago = false` quer dizer: todo angico, pago ou não, mais o marmeleiro não pago. Para o não pago das duas, escreva `(florada = 'angico' OR florada = 'marmeleiro') AND pago = false`. Com `OR` no meio, ponha o parêntese sempre",
      },
      {
        id: "bd-perguntar-a-uma-tabela--procurar-o-vazio",
        text: "`umidade = NULL` não acha nada, nem onde está vazio: comparar com o desconhecido não dá verdadeiro nem falso. Use `IS NULL` e `IS NOT NULL`. Numa tabela de seis recebimentos com dois sem medida, `umidade > 20` traz um, `umidade <= 20` traz três e os dois vazios não aparecem em nenhum: um filtro e o contrário dele não somam o todo",
      },
      {
        id: "bd-perguntar-a-uma-tabela--ordem-com-desempate",
        text: "Sem `ORDER BY`, o banco não promete ordem, e a que apareceu hoje pode mudar amanhã. `ORDER BY quilos DESC, id` põe o maior primeiro (`DESC`) e desempata pelo `id`. Vazios, em ordem crescente, vão para o fim no PostgreSQL e para o começo no SQLite; `ORDER BY umidade NULLS LAST, id` diz onde eles ficam nos dois",
      },
      {
        id: "bd-perguntar-a-uma-tabela--cortar",
        text: "`LIMIT 3` entrega só as três primeiras linhas. Sem `ORDER BY`, são três quaisquer; com ordem sem desempate, o empate no corte é decidido pelo acaso. `ORDER BY quilos DESC, id LIMIT 3` responde sempre igual sobre os mesmos dados",
      },
      {
        id: "bd-perguntar-a-uma-tabela--conta-e-repetidos",
        text: "Dá para calcular em cada linha: `SELECT id, quilos * 2 AS dobro FROM recebimento;`. `SELECT DISTINCT apicultor` tira linhas iguais do resultado, o que também esconde coisas: duas pessoas com o mesmo nome viram uma, e uma duplicata que deveria ser investigada desaparece. Se você precisou de `DISTINCT` sem saber por quê, descubra antes",
      },
      {
        id: "bd-perguntar-a-uma-tabela--ordem-de-leitura",
        text: 'Escreve-se `SELECT … FROM … WHERE … ORDER BY … LIMIT`, mas o sentido é: pegar a tabela (`FROM`), filtrar (`WHERE`), montar as colunas (`SELECT`), ordenar e cortar. Por isso o apelido criado no `SELECT` pode ser usado no `ORDER BY`, mas não no `WHERE`: o PostgreSQL responde `column "x" does not exist`. O SQLite deixa passar, então não conte com isso',
      },
    ],
    tools: [
      "SQLite Fiddle ou a aula interativa do site",
      "Uma tabela de rascunho com vazios e empates de propósito",
      "PostgreSQL Exercises, para praticar consultas prontas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: consultar uma tabela (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-select.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: ordenar linhas",
        url: "https://www.postgresql.org/docs/current/queries-order.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: comparações e `IS NULL`",
        url: "https://www.postgresql.org/docs/current/functions-comparison.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "PostgreSQL Exercises: consultas básicas",
        url: "https://pgexercises.com/questions/basic/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça perguntas em português, nunca a resposta. Escreva a consulta, diga antes quantas linhas espera e só então rode. Quando errar, mostre ao assistente a consulta e o resultado e peça uma pista sobre qual linha foi mal interpretada.",
      prompt:
        "Treine-me em consultas sobre uma tabela só, sem passar para duas. Estrutura e linhas inventadas:\n[cole o CREATE TABLE e os INSERT]\n\nFaça uma pergunta por vez, em português, aumentando a dificuldade: comparação com borda, lista, `AND` com `OR`, campo vazio, ordem com empate. Espere minha consulta. Se estiver errada, mostre uma linha dos dados que ela trata mal, sem escrever a consulta certa. Ao final de cinco perguntas, diga qual tipo de erro repeti.",
    },
    challenge:
      "Crie uma tabela com pelo menos vinte linhas inventadas, com vazios numa coluna de número, dois valores empatados e dois nomes iguais. Escreva dez perguntas em português e a consulta de cada uma, anotando antes de rodar quantas linhas espera. Entregue o arquivo com os pares e, para as previsões que falharam, uma frase sobre o motivo. Pelo menos uma pergunta precisa usar `IS NULL`, uma parênteses e uma `LIMIT` com desempate.",
    mastery: [
      "Prevê o número de linhas de um filtro antes de rodar.",
      "Põe os parênteses certos quando `AND` e `OR` se misturam.",
      "Explica por que o vazio não aparece nem no filtro nem no contrário dele.",
      "Devolve sempre a mesma ordem, com desempate.",
    ],
    selfCheck: [
      {
        question:
          "O pedido é “os meles que ainda não passaram na análise: umidade acima de 20 ou sem medida”. Como fica o filtro?",
        answer:
          "`WHERE umidade > 20 OR umidade IS NULL`. Só `umidade > 20` deixaria de fora o que ninguém mediu. Se houver outra condição, como a florada, o par precisa de parênteses: `(umidade > 20 OR umidade IS NULL) AND florada = 'angico'`.",
      },
      {
        question:
          "A consulta `SELECT apicultor FROM recebimento LIMIT 1;` devolveu Zefa dez vezes seguidas. Pode confiar que é o primeiro recebimento?",
        answer:
          "Não. Sem `ORDER BY`, o banco devolve a linha que for mais fácil. Ela pode mudar depois de alterações na tabela, ou se o banco escolher outro jeito de ler. Peça a ordem que define “primeiro”, com desempate: `ORDER BY recebido_em, id`.",
      },
      {
        question:
          "Por que `SELECT quilos * 2 AS dobro FROM recebimento WHERE dobro > 60` falha no PostgreSQL?",
        answer:
          "O `WHERE` é resolvido antes de o `SELECT` criar o nome `dobro`. Repita a conta no filtro: `WHERE quilos * 2 > 60`, ou compare direto `quilos > 30`.",
      },
    ],
  }),

  defineTopic("bd-mudar-com-cuidado", {
    summary:
      "Corrigir e apagar dado que existe sem estragar o resto: olhar as linhas com o mesmo filtro, prever quantas mudam, trabalhar dentro de uma transação e só confirmar depois de conferir.",
    why: "Uma balança do entreposto gravou em gramas, num dia, pesos que deviam estar em quilos. O conserto é uma linha de SQL, e a linha errada custa caro: sem o filtro do dia, converte pesos certos; dividindo inteiro por inteiro, joga fora os gramas; rodada duas vezes, divide de novo. O banco faz exatamente o que foi escrito e não pergunta se era isso. Quem muda dado à mão precisa de um método que funcione também num dia de pressa.",
    subtopics: [
      {
        id: "bd-mudar-com-cuidado--mesmo-filtro-antes",
        text: "Escreva primeiro um `SELECT` com o `WHERE` que pretende usar e leia as linhas: `SELECT id, quilos FROM leitura_balanca WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos >= 1000;`. Só depois troque o começo por `UPDATE` ou `DELETE`, sem redigitar o filtro. Aqui, o filtro tem três partes: a balança, o dia e o sinal do defeito (peso grande demais para quilos)",
      },
      {
        id: "bd-mudar-com-cuidado--numero-escrito-antes",
        text: "Anote quantas linhas devem mudar antes de rodar, a partir de algo que não seja a própria consulta: o papel do dia, a reclamação, a contagem de sacos. Depois compare com o que o banco responde (o PostgreSQL escreve `UPDATE 2`; no SQLite Fiddle, rode `SELECT changes();` logo depois). Se você esperava 2 e veio 40, o filtro está errado; se veio 0, também",
      },
      {
        id: "bd-mudar-com-cuidado--sem-where",
        text: "`UPDATE leitura_balanca SET quilos = 0;` e `DELETE FROM leitura_balanca;` valem para a tabela inteira, sem aviso. Um jeito de se proteger: digite o `WHERE` antes do resto, ou faça tudo dentro de uma transação. Teste comandos assim somente numa tabela de rascunho sua",
      },
      {
        id: "bd-mudar-com-cuidado--transacao",
        text: "`BEGIN;` abre uma transação: o que você mudar fica provisório. Confira com `SELECT` e encerre com `COMMIT;` para valer ou `ROLLBACK;` para desfazer tudo desde o `BEGIN`. Enquanto aberta, quem está conectado ao banco por outro programa não vê a mudança, e a linha alterada pode ficar presa para quem também quiser mudá-la: não vá almoçar com a transação aberta. No PostgreSQL, um erro no meio obriga a encerrar; até um `COMMIT` nesse estado desfaz",
      },
      {
        id: "bd-mudar-com-cuidado--returning",
        text: "`UPDATE … RETURNING id, quilos;` devolve as linhas que o comando mudou, já com o valor novo, na mesma resposta; com `DELETE`, devolve o que foi removido. É a prova de quais linhas foram atingidas, melhor que só a contagem. O PostgreSQL e o SQLite têm; outros bancos usam formas próprias",
      },
      {
        id: "bd-mudar-com-cuidado--divisao-inteira",
        text: "Com `quilos` inteiro, `25500 / 1000` dá `25`: a divisão entre inteiros corta a parte decimal, sem arredondar e sem avisar. Divida por `1000.0` e garanta que a coluna aceita casas, como `numeric(8,3)`, que guarda até o grama; numa coluna `int`, o `25.5` seria arredondado ao gravar. Faça a conta num `SELECT` antes e olhe o resultado",
      },
      {
        id: "bd-mudar-com-cuidado--segunda-execucao",
        text: "Pergunte: se o comando rodar de novo, o que acontece? `SET quilos = quilos / 1000.0` sem mais nada divide outra vez. Com `AND quilos >= 1000`, a segunda execução não acha as linhas já convertidas e responde `UPDATE 0`. Quando o filtro puder carregar o sintoma do defeito, o conserto fica seguro para repetir; quando não puder, registre numa coluna o que já foi convertido",
      },
      {
        id: "bd-mudar-com-cuidado--apagar-ou-marcar",
        text: "`DELETE` tira a linha. Marcar (`SET cancelado_em = '2026-04-12'`) guarda a história e permite voltar, mas obriga toda consulta a filtrar `cancelado_em IS NULL`, e quem esquecer conta o cancelado. Apague o que é lixo, como linha de teste; marque o que alguém pode precisar explicar depois. Dado pessoal que precisa ser eliminado não se resolve com marca",
      },
      {
        id: "bd-mudar-com-cuidado--primeiros-minutos",
        text: "Errou? Se a transação está aberta, `ROLLBACK;` resolve. Se já confirmou, pare de mexer: anote a hora, o comando exato e quantas linhas ele disse ter mudado, e avise quem cuida do banco e quem usa o dado. Um segundo conserto apressado costuma apagar a pista do primeiro. Recuperar o que foi confirmado depende de cópia, assunto de outra fase",
      },
    ],
    tools: [
      "SQLite Fiddle ou a aula interativa do site, numa tabela de rascunho",
      "Um bloco de notas para o número esperado e o comando usado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: atualizar dados",
        url: "https://www.postgresql.org/docs/current/dml-update.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: apagar dados",
        url: "https://www.postgresql.org/docs/current/dml-delete.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: devolver as linhas alteradas com `RETURNING`",
        url: "https://www.postgresql.org/docs/current/dml-returning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: transações (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-transactions.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de rodar um conserto, peça ao assistente que aja como quem quer provar que o filtro pega linha demais ou de menos. Ele não vê o seu banco: as linhas que ele imaginar, procure você com um `SELECT`.",
      prompt:
        "Vou corrigir dados à mão. O defeito: [o que aconteceu, quando e em que linhas]. Tabela: [colunas e tipos]. O comando que escrevi:\n[cole o UPDATE ou DELETE]\n\nNão reescreva ainda. Liste situações de linhas em que este filtro muda o que não devia ou deixa passar o que devia, e diga o que acontece se o comando rodar duas vezes. Para cada situação, dê o `SELECT` que me mostra se ela existe. Se faltar saber o tipo de alguma coluna ou quantas linhas eu esperava, pergunte antes.",
    },
    challenge:
      "Numa tabela de rascunho com pelo menos quinze leituras inventadas, misture pesos certos em quilos com alguns gravados em gramas, de dois dias e duas balanças. Corrija só os do defeito. Entregue: o número de linhas que você previu, o `SELECT` de ensaio, o `UPDATE` entre `BEGIN` e `COMMIT`, o que o `RETURNING` mostrou e a prova de que rodar o conserto uma segunda vez não muda nada. Faça antes uma rodada terminando em `ROLLBACK` e mostre que os valores voltaram.",
    mastery: [
      "Ensaia toda mudança com um `SELECT` de filtro igual e um número previsto.",
      "Usa `BEGIN`, confere e decide entre `COMMIT` e `ROLLBACK`.",
      "Reconhece a divisão inteira e o comando que não pode rodar duas vezes.",
      "Escolhe entre apagar e marcar, dizendo o custo de cada um.",
    ],
    selfCheck: [
      {
        question:
          "Depois de um `UPDATE` dentro de uma transação, o banco respondeu 40 linhas e você esperava 2. O que faz?",
        answer:
          "`ROLLBACK`, antes de qualquer outra coisa. Depois volte ao `SELECT` com o mesmo filtro e descubra qual condição falta ou está larga demais. Não tente desfazer com um segundo `UPDATE`: ele teria de adivinhar os valores antigos.",
      },
      {
        question: "Por que `quilos / 1000` pode gravar 31 no lugar de 31,75?",
        answer:
          "Porque os dois lados são inteiros, e a divisão descarta o que vem depois da vírgula. Escreva `quilos / 1000.0` e use uma coluna que aceite casas decimais. Confira antes com um `SELECT` que mostre a conta.",
      },
    ],
  }),

  defineTopic("bd-laboratorio-postgres", {
    summary:
      "Ter um PostgreSQL só seu, descartável e repetível: subir em contêiner preso à própria máquina, conversar com ele pelo `psql` e refazer o banco inteiro a partir de um roteiro guardado em arquivo.",
    why: "Praticar no banco de outra pessoa dá medo, e medo ensina pouco. Praticar num banco que você montou clicando e digitando dá outro problema: depois de uma semana, ninguém sabe como ele chegou àquele estado, e o que funciona ali não funciona em outro lugar. O laboratório bom se apaga sem dó, porque um arquivo o reconstrói em um comando. É nele que as próximas fases quebram coisas de propósito.",
    subtopics: [
      {
        id: "bd-laboratorio-postgres--subir",
        text: "Terminal é a janela em que se digita um comando e se lê a resposta: no Windows, abra o PowerShell; no macOS e no Linux, o Terminal. Contêiner é um programa que roda isolado, com os arquivos de que precisa; o Docker sobe um. Com o Docker instalado e aberto, numa linha só: `docker run --name mel-pg -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=mel -p 127.0.0.1:5432:5432 -v mel-dados:/var/lib/postgresql -d postgres:19`. `trust` deixa entrar sem senha e só serve porque `127.0.0.1` prende a porta à sua máquina; nunca use num computador que outros acessam. A pasta montada é essa a partir da imagem 18; guias antigos mostram `/var/lib/postgresql/data`. Instalar o pacote do seu sistema também serve",
      },
      {
        id: "bd-laboratorio-postgres--quem-fica-dentro-de-quem",
        text: "De fora para dentro: o servidor (um programa, numa porta) guarda vários bancos; cada banco tem esquemas, que são pastas de nomes, e a padrão se chama `public`; dentro do esquema ficam as tabelas. Papel é quem entra e o que pode, e vale para o servidor todo. O papel `postgres` é o superusuário: ótimo no laboratório, perigoso como hábito. Uma consulta não junta tabelas de dois bancos",
      },
      {
        id: "bd-laboratorio-postgres--psql",
        text: "`psql` é o cliente de terminal. `docker exec -it mel-pg psql -U postgres -d mel` entra; logo depois do primeiro `docker run`, o servidor leva alguns segundos para aceitar conexão, e um `No such file or directory` nessa hora só pede que você tente de novo. `\\l` lista bancos, `\\dt` tabelas, `\\d entrega` descreve uma, `\\timing on` mostra quanto cada comando demorou e `\\q` sai. Comando que começa com `\\` é do `psql` e não leva ponto e vírgula; SQL leva. Se o sinal mudar de `mel=#` para `mel-#`, falta o `;`",
      },
      {
        id: "bd-laboratorio-postgres--rodar-arquivo",
        text: "Para rodar um arquivo da sua pasta, copie para dentro do contêiner e execute: `docker cp mel.sql mel-pg:/tmp/mel.sql` e depois `docker exec mel-pg psql -U postgres -d mel -v ON_ERROR_STOP=1 -f /tmp/mel.sql`. Sem `ON_ERROR_STOP`, o `psql` mostra o erro, segue para o próximo comando e termina como se tudo tivesse dado certo. As duas linhas funcionam igual no PowerShell e no terminal do Linux e do macOS",
      },
      {
        id: "bd-laboratorio-postgres--roteiro-que-refaz",
        text: "O `mel.sql` começa com `DROP TABLE IF EXISTS entrega, apicultor;` e depois cria e preenche. Na tabela de entregas, a coluna `apicultor_id int REFERENCES apicultor` aponta para o `id` do apicultor e recusa um que não existe; por isso `apicultor` é criada e preenchida primeiro. Ele apaga somente as tabelas que ele mesmo cria, na ordem em que uma não segura a outra, e nunca o banco inteiro. `CREATE TABLE IF NOT EXISTS` parece cuidado, mas conserva a versão velha da tabela, e o roteiro passa a mentir sobre o que existe",
      },
      {
        id: "bd-laboratorio-postgres--dados-plausiveis",
        text: "`generate_series(1, 10000)` devolve os números de 1 a 10000, um por linha, e um `INSERT … SELECT` transforma cada número numa entrega: `INSERT INTO entrega (id, apicultor_id, florada, quilos, entregue_em) SELECT n, 1 + n % 200, (ARRAY['angico', 'marmeleiro', 'cipó-uva'])[1 + n % 3], 5 + (n % 400) / 10.0, DATE '2026-01-01' + (n % 180) FROM generate_series(1, 10000) AS n;`. `n % 200` é o resto da divisão, de 0 a 199; o `1 +` faz o apicultor ir de 1 a 200. O mesmo jeito cria antes os 200 apicultores. Inclua de propósito vazios e casos estranhos. Conta com o número dá o mesmo resultado em toda execução; `random()`, sozinho, sorteia outro a cada vez, e isso atrapalha quem quer comparar",
      },
      {
        id: "bd-laboratorio-postgres--historico",
        text: 'Guarde a pasta `mel/` no Git, ferramenta que registra cada versão dos arquivos: dentro dela, `git init`, `git add mel.sql`, `git commit -m "primeiro banco"`. Na primeira vez na máquina, o Git pede quem você é: `git config --global user.name "Seu nome"` e o mesmo com `user.email`. Assim dá para voltar ao roteiro que funcionava e ver o que mudou. No roteiro entram comandos e dados inventados; senha e dado de pessoa real, nunca',
      },
      {
        id: "bd-laboratorio-postgres--grafico-e-sqlite",
        text: "Um cliente gráfico como DBeaver ou pgAdmin é uma segunda janela para o mesmo servidor: bom para olhar, ruim como único registro do que foi feito. O SQLite das aulas do site não tem servidor, papel nem `generate_series`, aceita texto em coluna de número sem `STRICT` e compara `LIKE` sem ligar para maiúscula. O que passou lá, rode aqui antes de confiar",
      },
      {
        id: "bd-laboratorio-postgres--apagar-e-refazer",
        text: "O teste do laboratório é destruí-lo. `docker rm -f mel-pg` remove o contêiner, e os dados continuam no volume `mel-dados`. `docker volume rm mel-dados` apaga os dados, sem volta: confira o nome antes e faça isso apenas com o seu laboratório. Suba de novo, rode o roteiro e meça o tempo do zero até a primeira consulta",
      },
    ],
    tools: [
      "Docker, ou o pacote do PostgreSQL do seu sistema",
      "`psql`",
      "Git, para a pasta `mel/`",
      "DBeaver ou pgAdmin, opcional",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: começando (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-start.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o cliente psql",
        url: "https://www.postgresql.org/docs/current/app-psql.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: entrar num banco (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-accessdb.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: volumes",
        url: "https://docs.docker.com/engine/storage/volumes/",
        free: true,
        lang: "en",
        note: "O que sobrevive quando o contêiner é removido.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para explicar uma mensagem de erro do Docker ou do `psql`, colando o comando e a saída inteira. Comando que ele sugerir com `rm`, `prune`, `DROP` ou porta aberta para fora, leia antes e entenda o que apaga ou expõe.",
      prompt:
        "Estou montando um PostgreSQL de estudo, só para a minha máquina, no [sistema operacional]. Comando que rodei:\n[cole]\nSaída completa (sem dado pessoal):\n[cole]\n\nSe a saída não bastar, peça o que falta. Explique o que a mensagem quer dizer, qual comando de leitura confirma a sua hipótese e só depois o que mudar. Não proponha apagar volume, imagem ou pasta sem dizer exatamente o que se perde, e não proponha publicar a porta para fora da minha máquina.",
    },
    challenge:
      "Monte a pasta `mel/` com um `mel.sql` que cria duas tabelas relacionadas (apicultor e entrega), gera dez mil entregas plausíveis e termina com `SELECT count(*), sum(quilos) FROM entrega;`, que mostra quantas linhas há e a soma dos quilos. Entregue: o roteiro num repositório Git, a saída de duas execuções seguidas com os mesmos totais, e o registro de uma reconstrução do zero (contêiner e volume removidos), com o tempo que levou e o que você precisou fazer à mão.",
    mastery: [
      "Sobe o laboratório preso a `127.0.0.1` e explica o que `trust` permite.",
      "Diz o que é servidor, banco, esquema e papel.",
      "Roda um arquivo parando no primeiro erro.",
      "Refaz o banco inteiro com um roteiro que só apaga o que é dele.",
    ],
    selfCheck: [
      {
        question:
          "O roteiro terminou sem parar, mas uma tabela está vazia. Na saída há um `ERROR` no meio. O que aconteceu?",
        answer:
          "Sem `ON_ERROR_STOP=1`, o `psql` registra o erro e continua com os comandos seguintes. O `INSERT` daquela tabela falhou e o resto rodou. Ligue a opção, corrija o primeiro erro e rode o roteiro inteiro de novo.",
      },
      {
        question:
          "Você removeu o contêiner com `docker rm -f mel-pg`, subiu outro com o mesmo comando e as tabelas antigas estavam lá. É defeito?",
        answer:
          "Não. Os dados ficam no volume `mel-dados`, que sobrevive ao contêiner. Para começar vazio, é preciso remover também o volume, sabendo que isso não tem volta. No dia a dia, o roteiro que apaga e recria as tabelas já basta.",
      },
    ],
  }),
];
