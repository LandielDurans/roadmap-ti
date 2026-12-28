import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_02: Topic[] = [
  defineTopic("bd-da-conversa-ao-modelo", {
    summary:
      "Sair de uma conversa com quem faz o trabalho e chegar a tabelas, ligações e regras, conferindo o desenho com linhas de exemplo e lendo-o em voz alta antes de criar qualquer coisa.",
    why: "O presidente da cooperativa conta que cada apiário tem um responsável. Na terceira xícara de café, aparece que dois vizinhos cuidam juntos de um apiário na Serra, cada um com metade do mel, e que isso começou no ano passado. Um desenho com a coluna `responsavel` em `apiario` já nasce errado, e o conserto, com dado dentro, custa semanas. Modelar é descobrir esses fatos enquanto mudar o desenho ainda é apagar um risco no papel.",
    subtopics: [
      {
        id: "bd-da-conversa-ao-modelo--ouvir-e-anotar",
        text: "Peça para a pessoa contar um dia de trabalho e anote frases dela, inteiras: “o tambor ganha um número quando é cheio”, “safra nova, a numeração recomeça”. Não anote telas nem relatórios que ela imagina; eles mudam, e o fato fica. Marque palavras que se repetem e pergunte quando duas delas querem dizer a mesma coisa (colmeia e caixa)",
      },
      {
        id: "bd-da-conversa-ao-modelo--separar",
        text: "Separe as frases em quatro montes. Coisa existe e tem identidade: apicultor, apiário, colmeia, tambor. Ligação une coisas: quem cuida de qual apiário. Medida é um número ou estado que descreve: quilos, umidade. Acontecimento tem data e não se repete igual: uma entrega, uma pesagem. Coisa e acontecimento costumam virar tabela; medida, coluna",
      },
      {
        id: "bd-da-conversa-ao-modelo--pode-nenhum-pode-mais",
        text: "Para cada ligação, pergunte dos dois lados: “pode não ter nenhum?” e “pode ter mais de um?”. Um apiário pode ficar sem ninguém cuidando? Uma pessoa cuida de vários? As respostas definem se a referência é obrigatória e onde ela mora. Um para muitos vira uma coluna no lado dos muitos, como `colmeia.apiario_id`; muitos para muitos pede uma tabela própria",
      },
      {
        id: "bd-da-conversa-ao-modelo--ligacao-com-dado",
        text: "Quando a ligação tem o que contar, ela vira tabela com colunas próprias: `cuidado(apiario_id, apicultor_id, parte, desde)` diz quem cuida de quê, com que fatia do mel, em por cento, e a partir de quando. A parte não é do apicultor nem do apiário: só existe na dupla. Se a mesma dupla puder voltar em outro período, a data entra na chave",
      },
      {
        id: "bd-da-conversa-ao-modelo--linhas-de-exemplo",
        text: "Escreva três linhas de exemplo por tabela, com dados inventados, e faça uma delas estranha: apiário sem responsável, apicultor sem telefone, lote colhido em dois dias. Se a linha estranha não couber, ou só couber com um texto do tipo “ver observação”, o desenho está faltando coluna, tabela ou regra",
      },
      {
        id: "bd-da-conversa-ao-modelo--diagrama",
        text: "Desenhe caixas para as tabelas, linhas entre elas e, em cada ponta, se pode zero, um ou muitos. Na notação Mermaid, o texto começa com a linha `erDiagram`, e `apiario ||--o{ colmeia : tem` lê-se: cada colmeia está em exatamente um apiário, e um apiário tem zero ou mais colmeias. Poucos símbolos, sempre os mesmos, e o arquivo de texto entra no Git junto do resto",
      },
      {
        id: "bd-da-conversa-ao-modelo--o-que-responde",
        text: "Liste dez perguntas que o dono quer fazer e diga de quais tabelas sai cada uma. Liste também as que o modelo não responde, como “quem cuidava deste apiário há dois anos” se a tabela só guarda o atual. Dizer isso em voz alta é melhor que descobrir depois; a pessoa decide se precisa",
      },
      {
        id: "bd-da-conversa-ao-modelo--ler-em-voz-alta",
        text: "Volte a quem contou e leia o desenho como frases: “um apicultor pode cuidar de vários apiários, e um apiário pode ter mais de um cuidador, cada um com sua parte”. É aqui que ouvem “não é bem assim” e surge a exceção. Ninguém precisa entender diagrama para corrigir uma frase",
      },
    ],
    tools: [
      "Papel e caneta na conversa; gravação só com autorização de quem fala",
      "Mermaid, para o diagrama em texto",
      "Uma planilha com as linhas de exemplo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Mermaid: diagrama entidade-relacionamento",
        url: "https://mermaid.js.org/syntax/entityRelationshipDiagram.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: chaves estrangeiras (tutorial)",
        url: "https://www.postgresql.org/docs/current/tutorial-fk.html",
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
    ],
    ai: {
      strategy:
        "Use o assistente para preparar as perguntas da conversa e para achar o que ficou sem resposta, sem deixar que ele complete o que ninguém disse. Regra de negócio inventada com boa redação é a parte mais perigosa do resultado.",
      prompt:
        "Anotei frases de quem faz um trabalho, sem nomes reais nem dados pessoais:\n[cole as frases numeradas]\n\nSepare coisas, ligações, medidas e acontecimentos, citando o número da frase de cada um. Para cada ligação, escreva as perguntas que faltam sobre “pode nenhum?” e “pode mais de um?”. Não invente regra: o que não estiver nas frases vai para a lista de dúvidas. Não proponha tabelas ainda. No fim, diga quais três dúvidas mudariam mais o desenho se a resposta fosse diferente da que eu imagino.",
    },
    challenge:
      "Entreviste alguém sobre um trabalho ou hobby com pelo menos quatro tipos de coisa (biblioteca de um grupo, oficina, time). Entregue as frases anotadas, os quatro montes, um diagrama em Mermaid, três linhas de exemplo por tabela com uma estranha em cada, a lista do que o modelo não responde e o que mudou depois que você leu o desenho em voz alta para a pessoa.",
    mastery: [
      "Separa coisa, ligação, medida e acontecimento a partir de frases.",
      "Pergunta pelo zero e pelo mais de um em cada ligação.",
      "Cria a tabela de ligação quando ela tem dado próprio.",
      "Testa o desenho com linhas estranhas e valida lendo em voz alta.",
    ],
    selfCheck: [
      {
        question:
          "A cooperativa diz que cada apiário tem um responsável. Que pergunta fazer antes de criar a coluna `apiario.apicultor_id`?",
        answer:
          "“Algum apiário é cuidado por mais de uma pessoa, ou passou de uma para outra?” Se a resposta for sim, a ligação é de muitos para muitos, provavelmente com parte e data, e precisa de tabela própria. Pergunte também se pode ficar sem responsável.",
      },
      {
        question: "Onde guardar a fatia do mel que cabe a cada cuidador?",
        answer:
          "Na tabela de ligação, porque o número só faz sentido para a dupla apiário e apicultor. No apicultor, seria a mesma fatia em todos os apiários; no apiário, a mesma para todos os cuidadores.",
      },
    ],
  }),

  defineTopic("bd-chave-e-identidade", {
    summary:
      "Separar o número que o banco usa para apontar uma linha daquilo que as pessoas usam para reconhecer a coisa, garantir as duas e saber consertar quando a identidade falha.",
    why: "O digitador lança o tambor 1 de Picos duas vezes. A tabela tem `id` como chave primária, e o banco aceita os dois sem reclamar: são linhas com números diferentes. Para a cooperativa é o mesmo tambor, contado em dobro no estoque. Um número gerado serve para apontar, e não diz nada sobre ser a mesma coisa do mundo. Quem não declara o que identifica de verdade descobre a duplicata na hora de vender.",
    subtopics: [
      {
        id: "bd-chave-e-identidade--duas-perguntas",
        text: "“Como o banco aponta para esta linha?” é respondida pela chave primária. “Como a gente sabe que é o mesmo tambor?” é respondida por uma restrição de unicidade sobre o que se vê: entreposto, safra e número pintado. A primeira pode ser um número sem significado; a segunda é regra do negócio. Uma tabela boa costuma declarar as duas",
      },
      {
        id: "bd-chave-e-identidade--numero-sequencial",
        text: '`id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY` deixa o banco numerar. É pequeno e fácil de ler. `GENERATED ALWAYS` recusa um `id` escrito à mão (`cannot insert a non-DEFAULT value into column "id"`). A sequência pode pular números, por causa de comandos desfeitos ou recusados: `id` não é contagem nem numeração de documento',
      },
      {
        id: "bd-chave-e-identidade--uuid",
        text: "UUID é um identificador de 128 bits que se gera sem perguntar ao banco, útil quando registros nascem em vários lugares. `gen_random_uuid()` é aleatório; `uuidv7()`, disponível desde o PostgreSQL 18, começa pelo instante e cresce com o tempo, o que ajuda o índice. O preço: 16 bytes contra 4 ou 8, ruim de ditar ao telefone, e a versão 7 revela quando a linha nasceu",
      },
      {
        id: "bd-chave-e-identidade--chave-do-mundo",
        text: "Chave tirada do mundo (documento, placa, telefone, e-mail) repete, muda, é digitada errado ou falta. Se ela for a chave primária, a correção se espalha por todas as tabelas que apontam para ela. Guarde como coluna com `UNIQUE`, e aponte por um número interno. Exceção honesta: listas curtas e estáveis, como a sigla de um estado",
      },
      {
        id: "bd-chave-e-identidade--chave-composta",
        text: "Chave composta usa várias colunas juntas: `UNIQUE (entreposto, safra, numero)` aceita o tambor 1 em cada safra e em cada entreposto, e recusa o segundo “Picos 2026 1” com a mensagem que nomeia a regra. Em ligação, como `cuidado`, a dupla `(apiario_id, apicultor_id)` já é a chave primária. Toda parte da chave precisa ser `NOT NULL`, senão o vazio escapa da regra",
      },
      {
        id: "bd-chave-e-identidade--so-o-id-nao-basta",
        text: "Com só `id`, dois lançamentos iguais entram: o banco vê 1 e 2. Antes de criar a regra em tabela que já existe, ache as repetidas com `GROUP BY` das colunas e `HAVING count(*) > 1`; o `ALTER TABLE … ADD CONSTRAINT … UNIQUE` falha enquanto houver duplicata. Resolver qual linha fica é decisão de quem conhece o tambor",
      },
      {
        id: "bd-chave-e-identidade--numero-que-recomeca",
        text: "Numeração que recomeça todo ano (recibo, laudo, tambor) pede o ano dentro da chave. Ao anotar um movimento, a referência precisa levar as três colunas ou o `id` do tambor; o número pintado sozinho aponta para vários. Se o número pintado for trocado, o `id` permanece e o histórico não se perde",
      },
      {
        id: "bd-chave-e-identidade--fundir-cadastros",
        text: "Zefa e Josefa eram a mesma pessoa. Apagar o cadastro 6 é recusado enquanto houver entrega apontando para ele. Numa transação, mude `entrega.apicultor_id` de 6 para 1, confira a contagem e só então apague. Repita para cada tabela que referencia apicultor (em `cuidado`, se os dois já apareciam no mesmo apiário, junte as partes numa linha só antes), e guarde o registro de qual `id` virou qual. O nome igual não prova nada: confirme com a pessoa",
      },
      {
        id: "bd-chave-e-identidade--o-que-revela",
        text: "Número sequencial conta coisas para quem está fora: quem recebe o recibo 120 em março e o 180 em abril sabe quantos saíram no intervalo. Identificador aleatório dificulta adivinhar, mas não é permissão: quem não pode ver precisa ser barrado por regra de acesso, e isso é outra fase",
      },
    ],
    tools: ["`psql` no laboratório", "A lista das formas como as pessoas reconhecem cada coisa"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: chaves primárias e unicidade",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o tipo `uuid`",
        url: "https://www.postgresql.org/docs/current/datatype-uuid.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9562: identificadores UUID",
        url: "https://www.rfc-editor.org/rfc/rfc9562.html",
        free: true,
        lang: "en",
        note: "Descreve as versões, entre elas a 4 e a 7.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que invente situações em que a sua chave deixa entrar duas vezes a mesma coisa ou barra duas coisas diferentes. Cada situação vira um `INSERT` que você roda. O que é “a mesma coisa” quem decide é a cooperativa, não ele.",
      prompt:
        "Tabela e regras de identidade:\n[cole o CREATE TABLE]\nNo mundo real, duas linhas são a mesma coisa quando: [frase].\n\nListe casos em que esta definição de chave aceita duplicata e casos em que recusa algo legítimo, incluindo vazio, reinício de numeração, correção de digitação e cadastro feito em dois lugares. Para cada um, dê os comandos `INSERT` que demonstram o caso e a mensagem que você espera ver. Se a minha frase for ambígua, pergunte antes de responder.",
    },
    challenge:
      "Modele um cadastro com numeração que recomeça (recibos por ano, por exemplo), com `id` gerado e a unicidade do que se vê. Mostre o banco aceitando o mesmo número em anos diferentes e recusando no mesmo ano. Depois crie dois cadastros da mesma pessoa inventada, com registros em duas tabelas, e funda os dois numa transação, com as contagens antes e depois e a tabela que guarda qual identificador virou qual.",
    mastery: [
      "Declara separadamente a chave que aponta e a unicidade que identifica.",
      "Escolhe entre número sequencial e UUID dizendo o custo.",
      "Acha duplicatas antes de criar a restrição.",
      "Funde dois cadastros sem deixar referência solta.",
    ],
    selfCheck: [
      {
        question:
          "A tabela tem `id` como chave primária. Por que ainda precisa de `UNIQUE (entreposto, safra, numero)`?",
        answer:
          "Porque o `id` só distingue linhas, e o banco gera um novo a cada gravação. Sem a regra, o mesmo tambor entra duas vezes com `id` diferentes e é contado em dobro. A restrição é o que diz que aquelas três colunas descrevem um único objeto.",
      },
      {
        question: "Usar o número de um documento pessoal como chave primária é uma boa ideia?",
        answer:
          "Não. Ele pode faltar, ser digitado errado e precisar de correção, que teria de se propagar para todas as tabelas que apontam para ele, e espalha um dado pessoal por elas. Guarde-o numa coluna única na tabela da pessoa e aponte por um número interno.",
      },
    ],
  }),

  defineTopic("bd-dependencia-e-forma-normal", {
    summary:
      "Descobrir o que determina o quê, ver os estragos que o fato repetido causa e separar a tabela de modo que juntar de volta devolva exatamente o que havia.",
    why: "Alguém herdou a ficha de entregas com nome e município do apicultor em cada linha. Nonato muda de município, corrigem duas das linhas e esquecem a terceira: agora ele mora em dois lugares. Um apicultor novo que ainda não entregou não tem onde ser anotado, e apagar a única entrega de Maria apaga Maria junto. Os três estragos vêm da mesma causa, e há um jeito de achá-la e de separar sem perder informação.",
    subtopics: [
      {
        id: "bd-dependencia-e-forma-normal--dependencia-em-frase",
        text: "Dependência funcional é a frase “se eu sei isto, sei aquilo”: sabendo o número do apicultor, sei o nome e o município; sabendo o número da entrega, sei quem entregou e quantos quilos. O contrário não vale: sabendo o município, não sei quem. Escreva as frases antes de mexer em tabela; elas vêm das regras do trabalho, não dos dados",
      },
      {
        id: "bd-dependencia-e-forma-normal--tres-estragos",
        text: "Com o fato repetido: corrigir pela metade (dois municípios para a mesma pessoa), não ter onde gravar (apicultor sem entrega) e apagar junto (some a única entrega, some o cadastro). Cada estrago aponta um fato que está morando numa tabela cujo assunto é outro",
      },
      {
        id: "bd-dependencia-e-forma-normal--achar-nos-dados",
        text: "Para testar “apicultor determina nome e município”: `SELECT apicultor, count(DISTINCT nome), count(DISTINCT municipio) FROM ficha GROUP BY apicultor HAVING count(DISTINCT nome) > 1 OR count(DISTINCT municipio) > 1;`. Linha devolvida desmente a regra ou revela dado sujo. Zero linhas não prova nada: só que os dados de hoje não a contrariam. Por nome, a regra cai, porque há duas Maria Alves em municípios diferentes",
      },
      {
        id: "bd-dependencia-e-forma-normal--primeira-segunda-terceira",
        text: "Primeira forma: um valor por célula, sem “angico, marmeleiro” numa coluna. Segunda: nada que dependa de só um pedaço de uma chave composta (o nome do apicultor em `cuidado`). Terceira: nada que dependa de coluna que não é chave (município dependendo de `apicultor` dentro de `entrega`). Em resumo: cada coluna fala da chave, da chave inteira e de nada além dela",
      },
      {
        id: "bd-dependencia-e-forma-normal--bcnf",
        text: "A terceira forma ainda deixa passar um caso. Em `(lote_id, tipo_de_laudo, analista)`, com chave nos dois primeiros, e cada analista fazendo um tipo só, `analista` determina `tipo`, e o tipo se repete a cada laudo. A forma de Boyce e Codd (BCNF) exige que todo determinante seja chave. Separar resolve a repetição, mas a regra “um laudo de cada tipo por lote” deixa de caber numa só tabela: pese isso",
      },
      {
        id: "bd-dependencia-e-forma-normal--duas-listas",
        text: "Guardar numa mesma tabela os telefones e as floradas de um apicultor obriga a gravar todas as combinações: 2 telefones e 3 floradas viram 6 linhas, e acrescentar um telefone pede mais 3. São duas listas independentes, e a quarta forma normal manda separá-las em duas tabelas",
      },
      {
        id: "bd-dependencia-e-forma-normal--separar-com-sql",
        text: "`CREATE TABLE pessoa AS SELECT DISTINCT apicultor AS id, nome, municipio FROM ficha;` cria a tabela de um fato só; depois acrescente `ALTER TABLE pessoa ADD PRIMARY KEY (id)`, que falha se a dependência era falsa. A outra fica com o `entrega` original, a referência e o resto. Use `DISTINCT` só na tabela do fato: na de entregas, dois recibos iguais são dois acontecimentos",
      },
      {
        id: "bd-dependencia-e-forma-normal--provar-a-volta",
        text: "Junte as duas e compare com o original nos dois sentidos com `EXCEPT`, além das contagens. Separação certa devolve as mesmas seis linhas. Separar ligando pelo entreposto, em vez da chave, devolve dezesseis no exemplo: a junção inventa pares. A regra é que a coluna comum seja chave de um dos dois lados",
      },
      {
        id: "bd-dependencia-e-forma-normal--quando-parar",
        text: "Pare quando cada tabela responde a uma frase e nenhuma correção exige mexer em várias linhas. Valor que era verdade num momento, como o preço pago na entrega, não é repetição: é outro fato. E repetir de propósito, para ler mais rápido, é decisão que se toma depois de medir, com um responsável por manter igual",
      },
    ],
    tools: ["`psql` no laboratório", "A lista de frases “se eu sei isto, sei aquilo”"],
    resources: [
      {
        kind: "curso",
        title: "CS50: bancos de dados, aula de desenho",
        url: "https://cs50.harvard.edu/sql/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft: o que são as formas normais",
        url: "https://learn.microsoft.com/pt-br/office/troubleshoot/access/database-normalization-description",
        free: true,
        lang: "pt-BR",
        note: "Explica da primeira à terceira com exemplo; o produto citado é outro, a ideia é a mesma.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `EXCEPT` para comparar resultados",
        url: "https://www.postgresql.org/docs/current/queries-union.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente frases de dependência a partir das colunas e marque cada uma como verdadeira, falsa ou “depende” conforme quem trabalha com o dado. Ele tende a supor que nome e documento identificam; você sabe o que acontece no balcão.",
      prompt:
        "Tabela herdada, com colunas [lista] e linhas inventadas que imitam as reais:\n[cole]\n\nEscreva as dependências que os dados sugerem, cada uma como “se sei X, sei Y”, e para cada uma dê a pergunta que devo fazer a quem usa a tabela para confirmar ou derrubar. Não separe tabelas antes de eu responder. Separe o que os dados desmentem do que eles apenas não contrariam, e aponte colunas que parecem guardar o valor de um momento, e não um fato que se repete.",
    },
    challenge:
      "Crie uma tabela larga inventada, com pelo menos três fatos repetidos e doze linhas, incluindo duas pessoas homônimas e dois registros idênticos legítimos. Entregue: as dependências em frase, a consulta que testou cada uma, os três estragos reproduzidos, o SQL que separa e as duas consultas `EXCEPT` vazias que provam a volta. Mostre também uma separação errada e quantas linhas ela inventa.",
    mastery: [
      "Escreve dependências em frase e as testa nos dados.",
      "Reproduz os três estragos do fato repetido.",
      "Separa sem perder nem inventar linha e prova isso.",
      "Reconhece valor de momento, que não é repetição.",
    ],
    selfCheck: [
      {
        question:
          "A consulta mostrou que cada nome tem um único município. Já posso separar pelo nome?",
        answer:
          "Não. Os dados de hoje não contrariam a regra, o que não a torna verdadeira: amanhã chega outra pessoa com o mesmo nome. A dependência vem de como o mundo funciona, e a chave tem de ser algo que identifica, como o número do cadastro.",
      },
      {
        question:
          "Depois de separar, a junção devolve mais linhas que a tabela original. O que houve?",
        answer:
          "A coluna usada para ligar não é chave em nenhum dos dois lados, então cada linha de um casa com várias do outro. Refaça a separação levando para uma das tabelas a chave do fato que foi retirado.",
      },
    ],
  }),

  defineTopic("bd-tipo-certo", {
    summary:
      "Escolher o tipo de cada coluna pelo erro que ele evita: número exato ou aproximado, dinheiro, medida com unidade, instante, data, duração, texto e lista de opções.",
    why: "O rateio de um lote deu 100,00 reais para três apicultores, 33,33 para cada, e um centavo evaporou. A soma dos quilos, guardados em ponto flutuante, termina em `00000000004`. A situação do tambor tem `vendido`, `Vendido` e `vend.`. Cada um desses defeitos nasceu na linha do `CREATE TABLE` em que o tipo foi escolhido sem pensar, e trocar o tipo com milhões de linhas é trabalho de fim de semana.",
    subtopics: [
      {
        id: "bd-tipo-certo--primeira-regra",
        text: "O tipo decide o que entra, como se compara e que conta é possível. `int` recusa `'uns 40'`, `date` recusa 30 de fevereiro e ordena direito. Guardar tudo como `text` empurra cada conferência para cada consulta. Escolha perguntando: que valor errado eu quero que o banco barre sozinho?",
      },
      {
        id: "bd-tipo-certo--exato-ou-aproximado",
        text: "`numeric(p,s)` é decimal exato, com `p` algarismos ao todo e `s` depois da vírgula; `numeric(6,1)` vai até 99999,9 e arredonda `42.55` para `42.6`. `real` e `double precision` são binários aproximados: `0.1::float8 + 0.2::float8 = 0.3::float8` é falso. Use aproximado para medida de sensor que tolera o erro, e exato para o que se soma e se confere",
      },
      {
        id: "bd-tipo-certo--dinheiro",
        text: "Dinheiro em centavos inteiros (`int` ou `bigint`) ou em `numeric`, nunca em ponto flutuante. A divisão é regra de negócio: 10000 centavos para três dão 3333 e sobra 1. Para nada sumir, dê um centavo a mais às primeiras `10000 % 3` partes (3334, 3333, 3333), numa ordem declarada. `round(2.5)` dá 3 em `numeric` e 2 em `double precision`, outro motivo para não misturar",
      },
      {
        id: "bd-tipo-certo--unidade-no-nome",
        text: "O tipo não sabe se 40 é quilo, litro ou saca. Ponha a unidade no nome: `quilos`, `centavos`, `gramas`, `parte` explicada em comentário como por cento. Uma coluna `peso` acaba recebendo as duas unidades, e é o defeito do dia em que a balança gravou em gramas",
      },
      {
        id: "bd-tipo-certo--instante-data-duracao",
        text: "`timestamptz` guarda um instante e o mostra no fuso da sessão; `date` é dia de calendário (nascimento, safra); `interval` é duração. `timestamp` sem fuso descarta calado o `-03` que vier escrito, e dois servidores passam a discordar. Para “quando aconteceu”, `timestamptz`; para “que dia consta no papel”, `date`",
      },
      {
        id: "bd-tipo-certo--texto",
        text: "`text` não tem limite declarado; `varchar(n)` recusa o que passar de `n` (`value too long for type character varying(5)`). No PostgreSQL os dois são guardados do mesmo jeito. Ponha limite quando ele é regra (sigla de dois caracteres, com `CHECK`), e não por hábito: `varchar(50)` em nome barra a pessoa de nome comprido",
      },
      {
        id: "bd-tipo-certo--lista-de-opcoes",
        text: "Três jeitos: `CHECK (situacao IN ('cheio', 'analisado', 'vendido'))` é simples e muda com `ALTER TABLE`; um tipo enumerado (`CREATE TYPE … AS ENUM`) ordena na sequência declarada e aceita valor novo, mas não remove valor; uma tabela de opções serve quando as pessoas criam opções ou quando cada uma tem dados próprios",
      },
      {
        id: "bd-tipo-certo--dominio",
        text: "`CREATE DOMAIN peso_kg AS numeric(6,1) CHECK (VALUE > 0);` junta tipo e regra num nome que várias tabelas usam. Gravar `-3` responde `value for domain peso_kg violates check constraint`. Vale para medidas repetidas; para regra de uma tabela só, um `CHECK` nela é mais claro",
      },
      {
        id: "bd-tipo-certo--tamanho-e-troca",
        text: "`pg_column_size` mostra o tamanho: `int` 4 bytes, `bigint` 8, `timestamptz` 8, `uuid` 16, e o mesmo UUID gravado numa coluna de texto, 37. Em milhões de linhas e índices isso aparece. Trocar o tipo depois pode reescrever a tabela e travar quem a usa; o detalhe fica para a fase de mudança com o sistema no ar",
      },
    ],
    tools: ["PostgreSQL no laboratório", "`psql`, para provar cada recusa"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos numéricos",
        url: "https://www.postgresql.org/docs/current/datatype-numeric.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: data, hora e fuso",
        url: "https://www.postgresql.org/docs/current/datatype-datetime.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: domínios",
        url: "https://www.postgresql.org/docs/current/domains.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wiki do PostgreSQL: o que não fazer",
        url: "https://wiki.postgresql.org/wiki/Don%27t_Do_This",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre ao assistente os nomes das colunas e três exemplos de cada, e peça o tipo junto do valor errado que ele barraria. Rode a tentativa de cada valor no seu banco: a justificativa só vale se a recusa acontecer.",
      prompt:
        "Vou criar uma tabela no PostgreSQL. Colunas, o que significam e exemplos inventados:\n[liste]\n\nPara cada uma, proponha o tipo, a unidade no nome se faltar, se aceita vazio e um valor errado que o tipo recusaria e outro que ele deixaria passar. Onde a escolha depender de uma regra que eu não disse (arredondamento, fuso, opções novas), pergunte. Não use `money` nem ponto flutuante sem explicar. Escreva cada `INSERT` de teste para eu rodar e conferir.",
    },
    challenge:
      "Escreva uma tabela de entregas com dinheiro, peso, instante, data de calendário, situação e um domínio. Para cada coluna, entregue o `INSERT` errado que o banco recusa, com a mensagem. Depois reproduza três defeitos em colunas mal escolhidas (soma em ponto flutuante, ordem de número em texto e instante sem fuso em sessões diferentes) e faça o rateio de um valor entre três sem perder centavo.",
    mastery: [
      "Escolhe o tipo dizendo que erro ele barra.",
      "Divide dinheiro sem criar nem sumir centavo.",
      "Distingue instante, data e duração.",
      "Decide entre `CHECK`, tipo enumerado e tabela para uma lista de opções.",
    ],
    selfCheck: [
      {
        question:
          "Por que um total somado em `double precision` pode não bater com o mesmo total em `numeric`?",
        answer:
          "Porque muitos decimais não têm representação binária exata, e os pequenos erros se acumulam na soma, que ainda pode mudar com a ordem das parcelas. `numeric` faz a conta em decimal e dá o mesmo resultado sempre.",
      },
      {
        question:
          "Um valor de opção foi criado como tipo enumerado e precisa ser retirado. E agora?",
        answer:
          "O PostgreSQL não remove um valor de um tipo enumerado. Seria preciso criar outro tipo e converter as colunas. Quando as opções mudam com o tempo ou são geridas por usuários, uma tabela de opções evita isso.",
      },
    ],
  }),

  defineTopic("bd-regra-no-esquema", {
    summary:
      "Escrever no próprio esquema as regras que nenhum caminho pode furar: obrigatório, faixa, combinação de colunas, unicidade, referência e períodos que não se cruzam.",
    why: "O sistema da cooperativa confere o peso antes de gravar. Na sexta à noite, alguém corrige um tambor direto no `psql` e digita 2800 no lugar de 280. Semana que vem, um segundo programa importa uma planilha sem conferir nada. Regra que mora num programa vale para aquele programa. A que está na tabela vale para todos, inclusive para o conserto feito com pressa, e é isso que se testa: tentar gravar o errado e ver a recusa.",
    subtopics: [
      {
        id: "bd-regra-no-esquema--vale-para-todos",
        text: "O esquema é a última barreira: programa, importação, roteiro e comando manual passam por ela. A conferência na aplicação continua útil pela mensagem amigável, mas não substitui. O teste de um esquema é uma lista de linhas erradas que precisam ser todas recusadas, mais as certas que precisam todas entrar",
      },
      {
        id: "bd-regra-no-esquema--obrigatorio-faixa-combinacao",
        text: "`NOT NULL` exige valor; `CHECK (quilos > 0 AND quilos <= 330)` limita a faixa; um `CHECK` na tabela combina colunas da mesma linha: `CHECK ((situacao = 'vendido') = (vendido_em IS NOT NULL AND comprador IS NOT NULL))` recusa venda pela metade. Teste os dois lados: cheio com data de venda e comprador também precisa cair",
      },
      {
        id: "bd-regra-no-esquema--vazio-atravessa",
        text: "`CHECK` recusa só o que dá falso, e comparação com vazio não dá falso: o tambor com `quilos` vazio passa por `quilos > 0`. No exemplo de venda, `'cheio'` com data e sem comprador também passa, porque os dois lados dão falso. Some `NOT NULL` onde o valor é obrigatório (`situacao` também), e compare um campo por vez quando o par tem de andar junto: `CHECK ((situacao = 'vendido') = (vendido_em IS NOT NULL) AND (situacao = 'vendido') = (comprador IS NOT NULL))`",
      },
      {
        id: "bd-regra-no-esquema--unico-e-vazio",
        text: "`UNIQUE` impede repetição, mas, por padrão, dois vazios não são iguais: `UNIQUE (a, b)` aceita `(1, NULL)` duas vezes. Desde o PostgreSQL 15, `UNIQUE NULLS NOT DISTINCT` trata vazios como iguais. A escolha depende do sentido: vários apicultores sem telefone é normal; dois laudos sem número talvez não",
      },
      {
        id: "bd-regra-no-esquema--referencia-e-apagar",
        text: "`REFERENCES lote` impede tambor de lote inexistente. Ao apagar o lote, o padrão é recusar; `ON DELETE CASCADE` apaga os filhos junto, e `ON DELETE SET NULL` solta a ligação. Escolha pela frase do negócio: apagar um rascunho leva os itens; apagar um lote com tambores vendidos tem de falhar. A coluna que referencia não ganha índice sozinha",
      },
      {
        id: "bd-regra-no-esquema--conferida-no-fim",
        text: "Algumas regras precisam ser violadas no meio de uma troca: inverter duas posições. Declare `CONSTRAINT ordem_pos_unica UNIQUE (pos) DEFERRABLE INITIALLY IMMEDIATE` e, na transação, `SET CONSTRAINTS ordem_pos_unica DEFERRED`: a conferência fica para o `COMMIT`, que falha se o estado final violar. Vale para unicidade, chave, referência e exclusão; `CHECK` e `NOT NULL` não adiam",
      },
      {
        id: "bd-regra-no-esquema--intervalo-que-nao-cruza",
        text: "“A mesma balança não pode estar emprestada a dois apiários ao mesmo tempo” depende de outras linhas, e `CHECK` não vê outras linhas. Use uma restrição de exclusão: `EXCLUDE USING gist (balanca WITH =, periodo WITH &&)`, com a extensão `btree_gist`. O `&&` quer dizer “se cruzam”. Com períodos `[início, fim)`, 8 às 12 e 12 às 14 convivem, e 11 às 13 é recusado",
      },
      {
        id: "bd-regra-no-esquema--dar-nome",
        text: "`CONSTRAINT tambor_venda_completa CHECK (…)` faz a mensagem dizer qual regra caiu; sem nome, aparece um nome automático como `tb_check`. Use nome que leia como a frase da regra. A mensagem traz também a linha recusada, o que ajuda no terminal e pede cuidado antes de repassar a usuários",
      },
      {
        id: "bd-regra-no-esquema--o-que-nao-cabe",
        text: "Limite que depende de outras tabelas ou de somas (as partes de um apiário fecham 100), de tempo (não vender antes do laudo) ou de quem está pedindo não cabe em restrição declarativa. Vai para um gatilho, para uma função que é o único caminho de gravação ou para o programa, com a disputa entre sessões pensada. Anote onde cada regra ficou",
      },
    ],
    tools: [
      "PostgreSQL no laboratório, com a extensão `btree_gist`",
      "Um arquivo de linhas erradas para rodar depois de cada mudança",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições de tabela",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `CREATE TABLE`, com `DEFERRABLE` e `EXCLUDE`",
        url: "https://www.postgresql.org/docs/current/sql-createtable.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: a extensão `btree_gist`",
        url: "https://www.postgresql.org/docs/current/btree-gist.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue o esquema ao assistente como alvo: peça linhas que um digitador, um importador e um mal-intencionado gravariam e que não deveriam entrar. O que passar é buraco; decida se fecha no banco ou em outro lugar.",
      prompt:
        "Este é o meu esquema PostgreSQL:\n[cole]\nRegras do negócio em frases:\n[cole]\n\nEscreva trinta comandos `INSERT` ou `UPDATE` que violam alguma frase, agrupados por regra, incluindo campos vazios, valores na borda e apagamentos. Diga para cada um qual restrição deveria barrar, ou que nenhuma barra. Não altere o esquema: eu vou rodar e conferir. Se uma frase de regra for ambígua, pergunte antes; se uma violação precisar de duas sessões ao mesmo tempo para aparecer, diga isso.",
    },
    challenge:
      "Pegue o modelo do tópico de modelagem e entregue um esquema com nomes em todas as restrições, um arquivo com trinta gravações erradas que o banco recusa uma a uma e um arquivo com dez certas, inclusive as de borda, que entram. Para cada regra em frase, indique a restrição; para as que não couberam, escreva onde vão morar e que linha errada ainda passa hoje.",
    mastery: [
      "Traduz cada frase de regra em uma restrição nomeada.",
      "Prevê quando o vazio atravessa um `CHECK` ou um `UNIQUE`.",
      "Escolhe o que acontece ao apagar uma linha referenciada.",
      "Reconhece a regra que não cabe em restrição e diz onde ficará.",
    ],
    selfCheck: [
      {
        question: "`CHECK (quilos > 0)` está na tabela e há tambores com peso vazio. Por quê?",
        answer:
          "Porque a comparação de vazio com zero não dá falso, e `CHECK` só recusa o que é falso. Se o peso é obrigatório, declare também `NOT NULL`, depois de tratar as linhas que já estão vazias.",
      },
      {
        question:
          "“A soma das partes dos cuidadores de um apiário é 100.” Dá para escrever como `CHECK`?",
        answer:
          "Não. O `CHECK` enxerga uma linha por vez. A regra depende de várias, e precisa de gatilho ou de um único caminho de gravação que confira a soma dentro da transação, cuidando de duas sessões ao mesmo tempo.",
      },
    ],
  }),

  defineTopic("bd-valor-com-prazo", {
    summary:
      "Guardar valores que mudam com o tempo como períodos que não se cruzam, consultar o que valia numa data e separar o que era verdade do que se sabia.",
    why: "O preço do quilo do angico subiu em abril. A tabela tinha uma coluna `preco`, e o extrato de março passou a mostrar o valor novo. Meses depois, descobre-se que o reajuste combinado em assembleia valia desde março, com preço um pouco diferente. São três perguntas: quanto é hoje, quanto era naquele dia e o que a cooperativa sabia quando pagou. Uma coluna sobrescrita responde só a primeira.",
    subtopics: [
      {
        id: "bd-valor-com-prazo--tres-perguntas",
        text: "“Quanto é” pede o valor vigente; “quanto era em 31 de março” pede histórico; “que valor usamos ao pagar em abril” pede também a data em que se soube. Decida quais o negócio faz antes de desenhar. Guardar as três custa colunas, regras e consultas maiores",
      },
      {
        id: "bd-valor-com-prazo--intervalo",
        text: "Um período é uma coluna de intervalo: `vale daterange`, em `[2026-01-01,2026-04-01)`, inclui o começo e exclui o fim. Sem fim, `[2026-04-01,)`, é o que ainda vale. Com as pontas assim, o dia 1 de abril pertence a um só período, e não sobra brecha nem sobreposição na virada",
      },
      {
        id: "bd-valor-com-prazo--nao-se-cruzam",
        text: "`CONSTRAINT preco_sem_cruzar PRIMARY KEY (florada, vale WITHOUT OVERLAPS)`, disponível desde o PostgreSQL 18 com `btree_gist`, recusa dois preços da mesma florada em datas que se tocam por dentro. Também recusa intervalo vazio. Em versões anteriores, use `EXCLUDE USING gist (florada WITH =, vale WITH &&)` e, como ela aceita intervalo vazio, `CHECK (NOT isempty(vale))`",
      },
      {
        id: "bd-valor-com-prazo--encerrar-e-abrir",
        text: "Mudar o preço são dois comandos numa transação: `UPDATE preco SET vale = daterange(lower(vale), '2026-04-01') WHERE florada = 'angico' AND upper_inf(vale);` e o `INSERT` do novo a partir de `2026-04-01`. Um sem o outro deixa buraco ou é recusado. O `UPDATE` deve afetar exatamente uma linha; confira",
      },
      {
        id: "bd-valor-com-prazo--consultar-na-data",
        text: "`SELECT centavos FROM preco WHERE florada = 'angico' AND vale @> date '2026-03-31';` devolve 2100, e em 1 de abril, 2300 (centavos por quilo). `@>` lê-se “contém”. Para juntar entregas ao preço do dia: `ON p.florada = e.florada AND p.vale @> e.entregue_em`, e conte se cada entrega achou exatamente um preço",
      },
      {
        id: "bd-valor-com-prazo--buraco",
        text: "A restrição impede sobreposição, não falta. `datemultirange(daterange(min(lower(vale)), NULL)) - range_agg(vale)`, agrupado por florada, devolve os trechos sem preço desde o primeiro: vazio `{}` quando fecha, e `{[2026-02-01,2026-03-01)}` quando fevereiro ficou de fora. Rode como conferência junto das cargas",
      },
      {
        id: "bd-valor-com-prazo--correcao-retroativa",
        text: "Corrigir apagando perde o que se sabia. Acrescente `sabido tstzrange`, de quando a linha passou a ser a versão conhecida até quando deixou de ser, e troque a chave `preco_sem_cruzar`, que barraria a versão corrigida, por uma exclusão com as três colunas: `EXCLUDE USING gist (florada WITH =, vale WITH &&, sabido WITH &&)`, mais `CHECK (NOT isempty(vale))`. Para corrigir, numa transação, encerre o `sabido` das linhas atingidas e insira as certas. Se só o preço estava errado, o `vale` se repete; se o reajuste valia desde março, são duas linhas novas, uma até março e outra dali em diante. Nada é apagado",
      },
      {
        id: "bd-valor-com-prazo--fato-e-registro",
        text: "São duas datas: quando o fato vale no mundo (`vale`) e quando o banco soube (`sabido`). `WHERE vale @> date '2026-03-31' AND upper_inf(sabido)` responde o que hoje se considera certo; trocar por `sabido @> timestamptz '2026-04-05'` mostra o que se acreditava naquele dia. O nome comum dessa ideia é modelo bitemporal",
      },
      {
        id: "bd-valor-com-prazo--copiar",
        text: "Muitas vezes basta copiar o valor para o acontecimento: `entrega.centavos_por_quilo` gravado na hora. É simples, rápido de ler e responde o que foi pago. Não diz qual era a tabela de preços, nem permite recalcular um período. Use a cópia quando só importa o valor daquele registro",
      },
    ],
    tools: ["PostgreSQL 18 ou mais novo, com `btree_gist`", "`psql`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos de intervalo",
        url: "https://www.postgresql.org/docs/current/rangetypes.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: `CREATE TABLE` e `WITHOUT OVERLAPS`",
        url: "https://www.postgresql.org/docs/current/sql-createtable.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: a extensão `btree_gist`",
        url: "https://www.postgresql.org/docs/current/btree-gist.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça uma linha do tempo em texto com as mudanças e correções que podem acontecer e, para cada uma, o que as três perguntas deveriam responder. Essa tabela de respostas esperadas vira o seu teste antes de escrever o SQL.",
      prompt:
        "Preciso guardar [o valor] que muda com o tempo. Acontecimentos possíveis, em frases: [mudança programada, correção retroativa, cancelamento, período sem valor].\n\nMonte uma linha do tempo com datas inventadas e, para cinco consultas feitas em momentos diferentes, diga a resposta esperada e se ela exige saber apenas a data do fato ou também a data do registro. Se uma frase permitir duas interpretações, pergunte antes. Não escreva o esquema ainda: primeiro as respostas.",
    },
    challenge:
      "Crie a tabela de preços com período e restrição para duas floradas. Aplique três mudanças e uma correção retroativa, todas em transações, sem apagar linhas. Entregue o roteiro, as respostas a “quanto é”, “quanto era em tal data” e “o que se sabia em tal data”, a consulta que acha buracos e a prova de que um período sobreposto é recusado.",
    mastery: [
      "Modela período com começo incluído e fim excluído.",
      "Muda um valor sem deixar buraco nem sobreposição.",
      "Consulta o valor de uma data e junta acontecimentos ao valor certo.",
      "Distingue a data do fato da data do registro.",
    ],
    selfCheck: [
      {
        question: "Por que o fim do período fica fora do intervalo?",
        answer:
          "Para o fim de um ser exatamente o começo do outro sem que o dia da virada caia nos dois ou em nenhum. Com o fim incluído, seria preciso calcular o dia anterior, e com instantes não existe “o instante anterior” com que encerrar.",
      },
      {
        question: "A restrição de não cruzar garante que sempre existe um preço?",
        answer:
          "Não. Ela impede dois preços no mesmo dia, mas aceita um intervalo sem nenhum. É preciso conferir buracos, por consulta, ou fazer a mudança sempre por um caminho que encerra e abre juntos.",
      },
    ],
  }),

  defineTopic("bd-parecidos-mas-diferentes", {
    summary:
      "Comparar os quatro desenhos para coisas que têm parte em comum e parte própria, como laudos de água, de pólen e de resíduo, pelo custo de cada um nas mesmas perguntas.",
    why: "Todo laudo tem lote, data e resultado. O de água tem umidade; o de pólen, a planta predominante; o de resíduo, a lista de substâncias procuradas. Uma tabela só enche de colunas vazias; três tabelas separadas obrigam a somar em três lugares; uma tabela de “nome e valor” aceita tudo, inclusive `Umidade` e `umidade` com vírgula. Não há resposta única: há perguntas que ficam fáceis em um desenho e caras em outro.",
    subtopics: [
      {
        id: "bd-parecidos-mas-diferentes--o-comum",
        text: "Liste o que todos os tipos têm (lote, tipo, data) e o que só alguns têm. Depois liste dez perguntas reais: todos os laudos do lote, a média de umidade do mês, lotes sem laudo de resíduo. O desenho se julga por elas, e não pela elegância",
      },
      {
        id: "bd-parecidos-mas-diferentes--uma-tabela",
        text: "Uma tabela com todas as colunas: perguntas sobre o comum são triviais, e há uma só chave para referenciar. O custo são colunas vazias e a regra de quem pode o quê, que precisa ser escrita: `CHECK ((tipo = 'agua') = (umidade IS NOT NULL))` recusa água sem umidade e pólen com ela. Funciona bem com poucos tipos e poucas colunas próprias",
      },
      {
        id: "bd-parecidos-mas-diferentes--uma-por-tipo",
        text: "Uma tabela por tipo: cada uma tem só o seu e pode exigir tudo. “Todos os laudos do lote” vira `UNION ALL` de três, referenciar “um laudo” não tem alvo, e a numeração pode repetir entre elas. Herança de tabelas do PostgreSQL parece resolver, mas índice e unicidade não valem para os filhos: o mesmo `id` entra no pai e no filho",
      },
      {
        id: "bd-parecidos-mas-diferentes--comum-e-especificas",
        text: "Uma tabela comum `laudo` e uma por tipo, com a mesma chave. Para o laudo de pólen não ganhar linha de água, a comum declara `UNIQUE (id, tipo)` e a específica referencia o par, com `tipo` fixo por `CHECK`: a tentativa é recusada pela chave estrangeira. Ler um laudo completo pede junção, e gravar pede transação",
      },
      {
        id: "bd-parecidos-mas-diferentes--atributo-e-valor",
        text: "A tabela `(laudo_id, nome, valor)` aceita campo novo sem mudar nada, e perde tipo, obrigatoriedade e nome certo: `'19,2'`, `'alta'`, `Umidade`. Mostrar um laudo em uma linha exige um `max(valor) FILTER (WHERE nome = …)` por campo, e errar o nome devolve vazio, sem erro. Reserve para campos que o usuário inventa e o sistema só exibe",
      },
      {
        id: "bd-parecidos-mas-diferentes--jsonb",
        text: 'Meio-termo usado aqui: colunas para o comum e para o que é conferido (`umidade` só em `\'agua\'`), e `dados jsonb` para o que varia, como `{"principal": "angico", "pct": 61}`. O que o banco precisa garantir ou somar vira coluna. Chave digitada errada dentro do documento continua passando e devolvendo vazio',
      },
      {
        id: "bd-parecidos-mas-diferentes--referencia-a-qualquer",
        text: "Um `anexo(dono_tipo, dono_id)` que aponta “para qualquer tabela” não pode ter chave estrangeira: nada impede `dono_id` inexistente, e apagar o dono deixa órfão. Alternativas: uma coluna de referência por destino, com `CHECK` de que exatamente uma está preenchida, ou uma tabela de ligação por destino",
      },
      {
        id: "bd-parecidos-mas-diferentes--trocar-e-decidir",
        text: "Trocar depois é mover dado: criar o novo desenho, copiar convertendo, listar o que não converte e só então apontar os programas. Para decidir agora: quantos tipos virão, quanto difere um do outro, que perguntas cruzam todos e que regras o banco precisa impor. Escreva a decisão com o que foi descartado",
      },
    ],
    tools: ["`psql` no laboratório", "Uma lista de dez perguntas usada para comparar os desenhos"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: o tipo `jsonb`",
        url: "https://www.postgresql.org/docs/current/datatype-json.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: herança de tabelas e seus limites",
        url: "https://www.postgresql.org/docs/current/ddl-inherit.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições e referências",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça os quatro desenhos e as mesmas dez consultas em cada um, e rode. O assistente costuma recomendar um antes de saber as perguntas; recuse a recomendação até ter visto as consultas lado a lado.",
      prompt:
        "Tenho coisas parecidas: [descreva os tipos, o comum e o próprio de cada um, sem dados reais]. Dez perguntas que preciso responder:\n[liste]\n\nEscreva o esquema PostgreSQL em quatro desenhos (uma tabela, uma por tipo, comum mais específicas, comum mais `jsonb`) e a consulta de cada pergunta em cada um. Aponte, por desenho, que linha errada entra. Não escolha antes de eu comparar. Se uma pergunta for impossível ou muito cara em algum desenho, diga por quê.",
    },
    challenge:
      "Modele três variações de uma mesma coisa (laudos, pagamentos, equipamentos) em pelo menos três desenhos, com os mesmos vinte registros inventados em cada um. Entregue dez consultas por desenho com resultados iguais, a lista de linhas inválidas que cada um deixa entrar e uma decisão escrita de meia página, dizendo o que foi descartado e o que faria você mudar de ideia.",
    mastery: [
      "Compara desenhos pelas perguntas e pelas regras, e não por gosto.",
      "Impede que um tipo receba campo de outro.",
      "Explica o que a tabela de atributo e valor deixa de garantir.",
      "Decide o que vira coluna e o que fica em `jsonb`.",
    ],
    selfCheck: [
      {
        question: "Quando três tabelas separadas são melhores que uma tabela com colunas vazias?",
        answer:
          "Quando os tipos quase não compartilham colunas, quase nunca são consultados juntos e ninguém precisa referenciar “um laudo qualquer”. Se as perguntas cruzam os tipos, cada uma vira união, e a tabela comum fica melhor.",
      },
      {
        question:
          "Um campo dentro do `jsonb` passou a ser somado em relatório e precisa ser obrigatório. O que fazer?",
        answer:
          "Criar a coluna com o tipo certo, preenchê-la a partir do documento, listar o que não converter, fazer os programas gravarem na coluna e só então declarar a restrição e tirar o campo do documento.",
      },
    ],
  }),

  defineTopic("bd-desenho-em-revisao", {
    summary:
      "Revisar um esquema, novo ou herdado: nomes que se explicam, comentários dentro do banco, dicionário tirado do catálogo, diagrama do que importa e um roteiro de perguntas antes de aprovar.",
    why: "Chega um banco que ninguém documentou: a tabela `tb_ctrl2`, a coluna `flag`, três datas chamadas `data`, e a pessoa que criou mudou de cidade. Ou chega um desenho novo para aprovar numa sexta, e a revisão vira um “parece bom”. Nos dois casos ajuda ter um jeito de ler o que o próprio banco sabe sobre si e uma lista curta de perguntas que se fazem sempre, na mesma ordem.",
    subtopics: [
      {
        id: "bd-desenho-em-revisao--nomes",
        text: "Nome bom dispensa legenda: `colhido_em`, `quilos`, `apiario_id`. Evite abreviação que só o autor entende, `flag`, `tipo` sem dizer de quê e prefixo que repete o óbvio (`tb_`). Palavra reservada como `user` ou `order` obriga a usar aspas para sempre. Escreva o padrão combinado em meia página: idioma, singular ou plural, sufixo de data e de referência",
      },
      {
        id: "bd-desenho-em-revisao--padrao-por-ferramenta",
        text: 'Padrão que depende de memória se perde. O SQLFluff, um conferidor de SQL, acusa caractere especial em identificador (regra RF05) e palavra-chave usada como nome (RF04) no arquivo do esquema. A RF04 pede ajuste: sem ele, reclama até de uma coluna `data` e deixa passar `"user"` entre aspas, que só `quoted_identifiers_policy = all`, na seção `[sqlfluff:rules:references.keywords]` do arquivo `.sqlfluff`, alcança. O que ele não cobre, como `_em` para data, dá para conferir com uma consulta no catálogo',
      },
      {
        id: "bd-desenho-em-revisao--comentario",
        text: "`COMMENT ON TABLE colmeia IS 'Uma linha por caixa de abelhas instalada num apiário.';` e `COMMENT ON COLUMN apiario.entreposto IS '…';` guardam a explicação junto do objeto. `\\d+ colmeia` mostra. Comente o grão da tabela, a unidade e o significado de cada situação; não repita o nome da coluna com outras palavras",
      },
      {
        id: "bd-desenho-em-revisao--dicionario",
        text: "O catálogo é o conjunto de tabelas em que o banco descreve a si mesmo. `information_schema.columns` é a visão padrão, com nome, tipo e se aceita vazio; `pg_class`, `pg_attribute` e `col_description` trazem o que é do PostgreSQL. Uma consulta sobre eles gera o dicionário de dados sempre em dia, o que um documento à parte não consegue",
      },
      {
        id: "bd-desenho-em-revisao--diagrama",
        text: "Um diagrama com oitenta tabelas é papel de parede. Desenhe o assunto em discussão: as cinco a dez tabelas centrais, chaves e ligações, sem todas as colunas. Faça um por assunto (colheita, estoque, pagamento). Diga no rodapé o que ficou de fora e de quando é",
      },
      {
        id: "bd-desenho-em-revisao--roteiro",
        text: "Seis perguntas para cada tabela. Chave: o que identifica no mundo? Repetido: que fato mora em dois lugares? Vazio: cada coluna que aceita, por quê? Apagar: o que acontece com quem aponta? Prazo: este valor muda e o antigo importa? Dado pessoal: que colunas identificam alguém e quem precisa vê-las?",
      },
      {
        id: "bd-desenho-em-revisao--ler-sem-documentacao",
        text: "Comece pelo catálogo: liste tabelas e tamanhos com `\\dt+`, ache as sem chave primária (`pg_constraint` com `contype = 'p'`) e as referências declaradas (`contype = 'f'`). Depois conte linhas, veja valores distintos das colunas misteriosas e siga de onde vêm as datas mais recentes. Ligação que só existe no programa aparece como coluna `_id` sem referência",
      },
      {
        id: "bd-desenho-em-revisao--decisao-escrita",
        text: "Registre em um arquivo curto o problema, a escolha, a alternativa descartada, o motivo e o que faria rever. Daqui a um ano, a pergunta “por que não fizeram o óbvio?” tem resposta, e quem revisa não refaz a discussão. Guarde no mesmo repositório do esquema",
      },
      {
        id: "bd-desenho-em-revisao--quem-responde",
        text: "Cada tabela tem alguém que responde por ela: aprova mudança, diz o que o dado significa e decide quando pode ser apagado. Sem nome, a coluna estranha fica para sempre, porque ninguém se sente autorizado. Pode ser um papel ou uma equipe, anotado no comentário ou no dicionário",
      },
    ],
    tools: ["`psql`, com `\\d+` e `\\dt+`", "SQLFluff", "Mermaid, para os diagramas por assunto"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: `COMMENT`",
        url: "https://www.postgresql.org/docs/current/sql-comment.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o esquema `information_schema`",
        url: "https://www.postgresql.org/docs/current/information-schema.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: catálogos do sistema",
        url: "https://www.postgresql.org/docs/current/catalogs.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLFluff: documentação",
        url: "https://docs.sqlfluff.com/en/stable/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a saída do catálogo, sem dados de linha, e peça hipóteses sobre o que cada tabela guarda, marcadas como hipóteses. Confirme cada uma com consulta ou com uma pessoa antes de escrever no comentário: texto plausível errado vira verdade oficial.",
      prompt:
        "Segue a estrutura de um banco que herdei (nomes de tabelas, colunas, tipos, chaves e referências, sem dados):\n[cole]\n\nPara cada tabela, escreva o que você supõe que uma linha representa, o grau de confiança e a consulta de leitura que confirmaria ou derrubaria a suposição. Aponte colunas que parecem dado pessoal e referências que faltam. Não invente significado para nome que não dá pista: diga que não sabe. Não proponha alterar nada: é só leitura.",
    },
    challenge:
      "Pegue um esquema que você não escreveu (um banco de exemplo público ou o de um colega, sem dados reais) ou o seu depois de duas semanas. Entregue o dicionário gerado por consulta ao catálogo, comentários nas tabelas centrais, um diagrama por assunto, as seis perguntas respondidas para três tabelas, uma lista de problemas em ordem de risco e uma decisão escrita com a alternativa descartada.",
    mastery: [
      "Aplica um padrão de nomes e o confere por ferramenta ou consulta.",
      "Documenta dentro do banco e gera o dicionário do catálogo.",
      "Lê um esquema desconhecido achando chaves, referências e lacunas.",
      "Revisa um desenho pelas seis perguntas e registra a decisão.",
    ],
    selfCheck: [
      {
        question: "Por que comentário no banco em vez de um documento de texto à parte?",
        answer:
          "Porque viaja com o objeto, aparece para quem usa o `psql` ou uma ferramenta e sai na cópia do esquema. O documento separado envelhece sem ninguém notar. O comentário também envelhece, mas é mudado no mesmo roteiro que muda a coluna.",
      },
      {
        question:
          "Há colunas terminadas em `_id` sem chave estrangeira. O que investigar antes de criar a referência?",
        answer:
          "Se há valores que não existem do outro lado, com um `LEFT JOIN` filtrando o par ausente; se algum valor tem sentido especial, como zero; e se algum programa grava o filho antes do pai. A restrição só entra depois de tratar os órfãos.",
      },
    ],
  }),
];
