import type { Lesson } from "@/domain/lesson";

const COOPERATIVA = `CREATE TABLE planilha (linha INTEGER PRIMARY KEY, apicultor TEXT, telefone TEXT, florada TEXT, quilos REAL);
INSERT INTO planilha VALUES
  (1, 'Zefa', '5550-1111', 'marmeleiro', 42.5), (2, 'Nonato', '5550-2222', 'cipó-uva', 30),
  (3, 'Zefa', '5550-1111', 'angico', 18), (4, 'Zefa', '5550-1110', 'cipó-uva', 25);
CREATE TABLE apicultor (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefone TEXT NOT NULL);
CREATE TABLE entrega (id INTEGER PRIMARY KEY, apicultor_id INTEGER NOT NULL REFERENCES apicultor(id), florada TEXT NOT NULL, quilos REAL NOT NULL);
INSERT INTO apicultor VALUES (1, 'Zefa', '5550-1111'), (2, 'Nonato', '5550-2222');
INSERT INTO entrega VALUES (1, 1, 'marmeleiro', 42.5), (2, 2, 'cipó-uva', 30), (3, 1, 'angico', 18), (4, 1, 'cipó-uva', 25);
CREATE VIEW relatorio AS SELECT e.id, a.nome, a.telefone, e.florada FROM entrega e JOIN apicultor a ON a.id = e.apicultor_id;`;

export const lesson: Lesson = {
  topicId: "bd-por-que-um-banco",
  opening:
    "Zefa trocou de telefone em fevereiro e avisou na hora. Em abril, a cooperativa de mel ligou três vezes para combinar a retirada dos tambores, ninguém atendeu, e o caminhão saiu sem o mel dela. A moça do escritório jura que corrigiu o número. Corrigiu mesmo, em duas linhas da planilha. Quem ligou leu a terceira. Como guardar um telefone de um jeito que isso não possa acontecer?",
  goal: "No fim você aponta numa planilha o fato que está escrito mais de uma vez, separa esse fato numa tabela própria, corrige o dado num lugar só e decide se um caso pede banco ou se a planilha basta.",
  chapters: [
    {
      id: "o-mesmo-fato-tres-vezes",
      title: "O mesmo fato, três vezes",
      covers: ["bd-por-que-um-banco--o-caso-da-area", "bd-por-que-um-banco--fato-repetido"],
      blocks: [
        {
          k: "texto",
          text: "A cooperativa desta área é inventada, e os nomes, telefones e números também. Ela junta o mel de vários apicultores, as pessoas que criam abelhas. Cada um cuida de apiários, que são os lugares onde ficam as colmeias. O mel sai em lotes, vai para tambores, passa por análise e espera em um de dois depósitos, os entrepostos de Picos e do Crato. Florada é a planta que estava em flor quando as abelhas trabalharam: angico, marmeleiro, cipó-uva.",
        },
        {
          k: "texto",
          text: "Hoje tudo isso mora numa planilha, com uma linha para cada entrega de mel:",
        },
        {
          k: "tabela",
          caption: "A planilha de entregas da cooperativa",
          head: ["Linha", "Apicultor", "Telefone", "Florada", "Quilos"],
          rows: [
            ["1", "Zefa", "5550-1111", "marmeleiro", "42,5"],
            ["2", "Nonato", "5550-2222", "cipó-uva", "30"],
            ["3", "Zefa", "5550-1111", "angico", "18"],
            ["4", "Zefa", "5550-1110", "cipó-uva", "25"],
          ],
        },
        {
          k: "texto",
          text: "Chame de fato uma afirmação sobre o mundo que pode estar certa ou errada. “A entrega 3 teve 18 quilos” é um fato, e aparece uma vez. “O telefone da Zefa é este” é outro, e aparece três vezes. As linhas 1 e 3 dizem uma coisa, a 4 diz outra, e a planilha não tem como saber qual delas vale. Ninguém mentiu: alguém corrigiu, ou digitou errado, numa linha só.",
        },
        {
          k: "texto",
          text: "Para farejar o problema em qualquer planilha, escolha uma coluna e pergunte: se isto mudar no mundo, em quantas linhas preciso mexer? Quilos: uma. Telefone: tantas quantas forem as entregas da pessoa, e o número cresce a cada safra. Uma planilha de vinte linhas pode ter esse defeito, e uma de vinte mil pode não ter.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Mesmo nome, outra pessoa",
          text: "A cooperativa tem duas apicultoras chamadas Maria Alves, uma de Picos e outra do Crato. Por isso cada pessoa tem um número de cadastro. Telefones diferentes no mesmo cadastro são uma contradição; em cadastros diferentes, são duas pessoas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-linha-que-ficou-sozinha",
            title: "A linha que ficou sozinha",
            level: "aquecimento",
            prompt:
              "Esta cópia da planilha mostra só os dados das pessoas. Em cada cadastro, os dados deviam ser iguais em todas as linhas. Marque as linhas que contam uma história diferente das outras do mesmo cadastro.",
            lang: "texto",
            code: `cadastro | nome        | município | telefone
A-1      | Zefa        | Picos     | 5550-1111
A-2      | Nonato      | Oeiras    | 5550-2222
A-3      | Maria Alves | Picos     | 5550-6666
A-1      | Zefa        | Picos     | 5550-1111
A-2      | Nonato      | Picos     | 5550-2222
A-4      | Maria Alves | Crato     | 5550-7777
A-1      | Zefa        | Picos     | 5550-1110
A-2      | Nonato      | Oeiras    | 5550-2222
A-3      | Maria Alves | Picos     | 5550-6666`,
            lines: [6, 8],
            hints: [
              "Junte com os olhos as linhas de um cadastro por vez: primeiro as três do A-1, depois as três do A-2.",
              "Uma pessoa discorda no telefone e outra no município. As duas Marias têm cadastros diferentes, então podem ter telefones diferentes.",
            ],
            explain:
              "Repare que você só achou a linha estranha porque havia duas concordando. Com uma repetição só, seria um contra um, e nem isso. Contar votos também não prova nada: o número certo pode ser justamente o que está sozinho, porque foi o último a ser corrigido.",
          },
        },
      ],
    },
    {
      id: "final-e-final-2",
      title: "`final` e `final 2`",
      covers: ["bd-por-que-um-banco--copias-do-arquivo"],
      blocks: [
        {
          k: "texto",
          text: "A segunda forma de repetir um fato é copiar o arquivo inteiro. Picos trabalhava em `entregas final.xlsx`. Um dia alguém do Crato quis mexer sem estragar nada, salvou `entregas final 2.xlsx` e continuou anotando ali. Durante uma semana, cada entreposto escreveu na sua cópia:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Os dois arquivos, no fim da semana",
          code: `entregas final.xlsx (Picos)
recibo | apicultor   | quilos
101    | Zefa        | 42,5
102    | Nonato      | 30
103    | Zefa        | 18
104    | Maria Alves | 25

entregas final 2.xlsx (Crato)
recibo | apicultor   | quilos
101    | Zefa        | 42,5
102    | Nonato      | 31
103    | Zefa        | 18
105    | Maria Alves | 20
106    | Dito        | 12`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "juntar-os-dois-finais",
            title: "Quantas entregas houve?",
            level: "aquecimento",
            prompt:
              "Cada entrega recebe um recibo com número próprio, e o mesmo recibo nos dois arquivos é a mesma entrega. Quantas entregas aconteceram, somando o que está nos dois arquivos?",
            answer: 6,
            tolerance: 0,
            unit: "entregas",
            hints: [
              "Somar as linhas dos dois arquivos conta algumas entregas duas vezes.",
              "Liste os números de recibo sem repetir: 101, 102, 103…",
            ],
            explain:
              "São os recibos de 101 a 106. Quem cola um arquivo embaixo do outro fica com nove linhas, e quem apaga só as linhas idênticas fica com sete, porque a 102 difere em um quilo e escapa.",
          },
        },
        {
          k: "texto",
          text: "Contar foi a parte fácil. Falta a pergunta sem resposta: Nonato entregou 30 ou 31 quilos? Os arquivos não dizem quem mudou, nem qual valor veio depois. A data do arquivo também não ajuda, porque vale para o arquivo inteiro. Só o recibo de papel, ou a memória de alguém, resolve.",
        },
        {
          k: "texto",
          text: "Num banco de dados, o costume é outro: existe um só conjunto de dados, e os dois entrepostos perguntam a ele e gravam nele. Cópia continua existindo, mas com outra função. Ela fica guardada para o dia em que algo se perder, e ninguém trabalha em cima dela.",
        },
        {
          k: "pense",
          question:
            "A cooperativa põe a planilha num serviço de nuvem, em que Picos e Crato editam o mesmo arquivo. Qual dos dois problemas acabou: o das cópias ou o do telefone repetido?",
          answer:
            "O das cópias. Agora há um arquivo só, e a 102 teria um valor só. O telefone da Zefa continua escrito em três linhas, porque isso depende de como as informações foram separadas, e não de onde o arquivo mora.",
        },
      ],
    },
    {
      id: "duas-grades-e-uma-seta",
      title: "Duas grades e uma seta",
      covers: ["bd-por-que-um-banco--tabela-linha-coluna"],
      blocks: [
        {
          k: "texto",
          text: "O conserto é separar. O que se diz de uma pessoa vai para um lugar, o que se diz de uma entrega vai para outro. Cada lugar desses é uma tabela: uma grade com nome, que guarda um tipo de coisa só. Cada linha é uma coisa daquele tipo, e cada coluna é uma pergunta que se faz a todas as linhas.",
        },
        {
          k: "tabela",
          caption: "Tabela `apicultor`: cada linha é uma pessoa",
          head: ["id", "nome", "telefone"],
          rows: [
            ["1", "Zefa", "5550-1111"],
            ["2", "Nonato", "5550-2222"],
          ],
        },
        {
          k: "tabela",
          caption: "Tabela `entrega`: cada linha é uma entrega de mel",
          head: ["id", "apicultor_id", "florada", "quilos"],
          rows: [
            ["1", "1", "marmeleiro", "42,5"],
            ["2", "2", "cipó-uva", "30"],
            ["3", "1", "angico", "18"],
            ["4", "1", "cipó-uva", "25"],
          ],
        },
        {
          k: "texto",
          text: "A coluna `id` numera as linhas da tabela, e o número não se repete. Em `entrega`, a coluna `apicultor_id` funciona como uma seta: a entrega 3 aponta para a linha 1 de `apicultor`, que é Zefa. O telefone dela saiu das entregas. Quem precisa dele segue a seta e lê o único lugar em que está escrito.",
        },
        {
          k: "texto",
          text: "Agora mude um dado de verdade. O pedido a um banco se escreve em SQL, uma linguagem feita para perguntar e gravar. Você vai aprendê-la com calma a partir do próximo tópico; por enquanto, basta trocar palavras num comando pronto. Este troca um telefone:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Um pedido de mudança",
          code: "UPDATE apicultor\nSET telefone = '5550-2229'\nWHERE nome = 'Nonato';",
          notes: [
            { from: 1, text: "Mude linhas da tabela `apicultor`." },
            {
              from: 2,
              text: "Ponha este valor na coluna `telefone`. Texto vai entre aspas simples.",
            },
            { from: 3, text: "Só nas linhas em que o nome é Nonato. As outras ficam como estão." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "um-telefone-em-um-lugar",
            title: "Um telefone, um lugar",
            level: "pratica",
            prompt:
              "Zefa agora atende no `5550-3333`. O banco abaixo tem a planilha antiga e as duas tabelas novas. Ajuste o comando para que:\n- a tabela `apicultor` guarde o número novo de Zefa;\n- o telefone das outras pessoas não mude.\nO `relatorio` é uma lista pronta que segue a seta de cada entrega: ele tem de mostrar o número novo nas três entregas dela.",
            setup: COOPERATIVA,
            starter: "UPDATE apicultor\nSET telefone = '5550-1111'\nWHERE nome = 'Nonato';\n",
            solution: "UPDATE apicultor\nSET telefone = '5550-3333'\nWHERE nome = 'Zefa';\n",
            tests: [
              {
                name: "as três entregas de Zefa mostram o número novo",
                hint: "O relatório lê a tabela `apicultor`. Confira o nome da tabela, o número e o nome da pessoa.",
                expr: "SELECT id, telefone FROM relatorio WHERE nome = 'Zefa'",
                rows: [
                  [1, "5550-3333"],
                  [3, "5550-3333"],
                  [4, "5550-3333"],
                ],
              },
              {
                name: "o telefone de quem não mudou continua igual",
                hint: "O `WHERE` diz qual linha muda. Sem ele, mudam todas.",
                stdin:
                  "INSERT INTO apicultor VALUES (3, 'Iraci', '5550-4444'); INSERT INTO entrega VALUES (5, 3, 'angico', 9)",
                expr: "SELECT nome, telefone FROM apicultor WHERE nome <> 'Zefa'",
                rows: [
                  ["Nonato", "5550-2222"],
                  ["Iraci", "5550-4444"],
                ],
              },
            ],
            hints: [
              "Só dois pedaços do comando estão errados: o número e o nome.",
              "`SET telefone = '5550-3333'` e `WHERE nome = 'Zefa'`. As aspas simples ficam.",
            ],
            explain:
              "Você mudou uma linha, e as três entregas passaram a mostrar o número certo, porque nenhuma delas guarda telefone. Na planilha seriam três correções, e a próxima entrega de Zefa criaria a quarta. Escolher a linha pelo nome só serviu porque há uma Zefa; com as Marias Alves, seria preciso usar o `id`.",
          },
        },
      ],
    },
    {
      id: "o-que-o-banco-promete",
      title: "O que o banco promete, e o que ele recusa",
      covers: ["bd-por-que-um-banco--quatro-promessas", "bd-por-que-um-banco--recusa"],
      blocks: [
        {
          k: "texto",
          text: "Separar em duas grades dá para fazer até numa planilha. O que ela não faz é segurar a separação quando várias pessoas mexem. Um banco assume quatro compromissos:",
        },
        {
          k: "lista",
          items: [
            "Cada fato pode ter um endereço só, e as outras tabelas apontam para ele.",
            "O que quebra uma regra é barrado na hora de gravar.",
            "Várias pessoas gravam ao mesmo tempo, e o trabalho de uma não some debaixo do da outra.",
            "Quando ele responde que gravou, o dado continua lá mesmo que a luz caia no segundo seguinte.",
          ],
        },
        {
          k: "texto",
          text: "Nenhum dos quatro vem de graça. O primeiro depende de alguém separar bem as tabelas; o segundo, de escrever as regras; os outros dois, de instalar e cuidar do banco direito. O resto desta área é aprender a cumprir a parte que cabe a você.",
        },
        {
          k: "texto",
          text: "O segundo compromisso é o que mais estranha quem vem da planilha. Lá, `uns quarenta` entra na coluna de quilos sem protesto, e só aparece no fim do mês, na soma que não fecha. Num banco, a cooperativa pode escrever a regra uma vez: quilos é número, quilos não é negativo, toda entrega aponta para um apicultor cadastrado. Dali em diante, quem tentar gravar fora disso recebe uma mensagem de erro, e nada entra.",
        },
        {
          k: "texto",
          text: "Ele recusa o que uma regra consegue ver, e só. Um telefone bem escrito, mas de outra pessoa, passa. Regra nenhuma sabe para quem o telefone toca.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "a-entrega-sem-dono",
            title: "Uma entrega recusada",
            level: "pratica",
            prompt:
              "Nonato trouxe 12 quilos de angico. O comando grava a entrega 5, com os valores na ordem das colunas: `id`, `apicultor_id`, `florada`, `quilos`. Mas ele aponta para o apicultor 9, que não existe.\n1. Execute do jeito que está e leia a recusa.\n2. Abra as linhas das tabelas e ache o `id` de Nonato.\n3. Troque só o número errado. Não cadastre ninguém.",
            setup: COOPERATIVA,
            starter: "INSERT INTO entrega\nVALUES (5, 9, 'angico', 12);\n",
            solution: "INSERT INTO entrega\nVALUES (5, 2, 'angico', 12);\n",
            tests: [
              {
                name: "a entrega 5 é de Nonato: 12 quilos de angico",
                hint: "O segundo valor é a seta. Ele precisa ser o `id` da linha de Nonato em `apicultor`.",
                expr: "SELECT e.id, a.nome, e.florada, e.quilos FROM entrega e JOIN apicultor a ON a.id = e.apicultor_id WHERE e.id NOT IN (1, 2, 3, 4)",
                rows: [[5, "Nonato", "angico", 12]],
              },
              {
                name: "ninguém foi cadastrado e as outras entregas não mudaram",
                hint: "Nonato já está na tabela. Basta apontar para a linha dele.",
                expr: "SELECT (SELECT COUNT(*) FROM apicultor), (SELECT SUM(id * 10 + apicultor_id) FROM entrega WHERE id < 5)",
                rows: [[2, 105]],
              },
            ],
            hints: [
              "A mensagem fala em chave estrangeira. É o nome técnico da seta: ela aponta para uma linha que não existe.",
              "Na tabela `apicultor`, Nonato é a linha de `id` 2.",
            ],
            explain:
              "A recusa apareceu na frente de quem digitava, com o recibo na mão. Numa planilha, o 9 entraria, e no fechamento sobrariam 12 quilos sem ninguém para receber. Outra saída seria cadastrar um apicultor 9 só para o erro sumir, e aí Nonato viraria duas pessoas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-promessa-faltou",
            title: "Que promessa resolveria?",
            level: "aquecimento",
            prompt:
              "Ligue cada caso da cooperativa ao compromisso do banco que teria evitado o problema.",
            pairs: [
              {
                left: "O endereço de Dito está certo em maio e velho em junho",
                right: "Cada fato num lugar só, e o resto aponta para ele",
              },
              {
                left: "Alguém escreveu `uns quarenta` na coluna de peso",
                right: "O que foge da regra é barrado ao gravar",
              },
              {
                left: "Picos e Crato salvaram no mesmo minuto, e metade das linhas sumiu",
                right: "Muita gente trabalha junto sem se atropelar",
              },
              {
                left: "O computador desligou, e a entrega que ele disse ter guardado não estava lá",
                right: "O que foi confirmado sobrevive a uma queda",
              },
            ],
            hints: [
              "Um caso é de fato repetido, um é de valor sem sentido, um é de duas pessoas e um é de queda de luz.",
              "No caso de Dito, os dois meses guardam cada um o seu endereço: é o mesmo problema do telefone de Zefa.",
            ],
            explain:
              "Vale separar os quatro porque os remédios são diferentes. Uma planilha na nuvem melhora o terceiro caso e não muda nada no primeiro. Cópia de segurança ajuda depois de uma perda, mas não impede que o peso errado entre.",
          },
        },
      ],
    },
    {
      id: "quem-guarda-e-quem-pede",
      title: "Quem guarda, quem pede e quem cuida",
      covers: ["bd-por-que-um-banco--servidor-e-programa", "bd-por-que-um-banco--quem-cuida"],
      blocks: [
        {
          k: "texto",
          text: "A palavra banco costuma misturar três coisas. O banco de dados é o conjunto guardado: as tabelas e o que há nelas. O servidor de banco é o programa que fica ligado, cuida dos arquivos e atende pedidos. O cliente é qualquer programa que pede: a tela do entreposto, um relatório, a janela onde alguém digita SQL. PostgreSQL, o banco que esta área ensina, trabalha assim.",
        },
        {
          k: "diagrama",
          caption: "Os clientes pedem; só o servidor toca nos arquivos",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "tela", label: "Tela de Picos", hint: "cliente" },
              { id: "relatorio", label: "Relatório do Crato", hint: "cliente" },
              { id: "servidor", label: "Servidor de banco", hint: "programa ligado", accent: true },
              { id: "dados", label: "Tabelas", hint: "arquivos no disco" },
            ],
            edges: [
              { from: "tela", to: "servidor", label: "SQL" },
              { from: "relatorio", to: "servidor", label: "SQL" },
              { from: "servidor", to: "dados" },
            ],
          },
        },
        {
          k: "texto",
          text: "É esse porteiro único que permite cumprir as promessas. Todo pedido passa por ele, então a regra vale para a tela, para o relatório e para quem digita à mão. Existem bancos sem servidor: no SQLite, o banco inteiro é um arquivo, e o próprio programa que o usa faz o serviço. Os exercícios desta página rodam nele, dentro do seu navegador, sem instalar nada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-caminho-de-um-pedido",
            title: "O caminho de um pedido",
            level: "aquecimento",
            prompt:
              "No entreposto de Picos, alguém quer ver as entregas de Zefa. Ponha em ordem o que acontece até elas aparecerem na tela.",
            items: [
              "A pessoa clica em “Entregas de Zefa”",
              "O programa da tela escreve a pergunta em SQL",
              "O servidor de banco recebe a pergunta",
              "O servidor procura as linhas nos arquivos dele",
              "As linhas achadas voltam para o programa da tela",
              "A tela desenha a lista",
            ],
            hints: [
              "Quem está na frente da pessoa é o cliente. Ele aparece no começo e no fim.",
              "O programa da tela não abre arquivo nenhum: pergunta e espera.",
            ],
            explain:
              "O cliente não precisa saber em que arquivo a entrega está, nem se há mais gente perguntando. Por isso dá para trocar a tela sem mexer nos dados, e pôr um relatório novo ao lado da tela antiga.",
          },
        },
        {
          k: "texto",
          text: "Sobra a pergunta de quem faz esse conjunto funcionar. Quem cuida de banco decide que tabelas existem, escreve consultas e confere se respondem o que foi perguntado, acha a que ficou lenta, controla quem vê e quem muda, faz cópia e prova que ela volta. A tela é trabalho de quem desenvolve o programa, e o painel de vendas é de quem analisa. Numa cooperativa pequena, uma pessoa só pode fazer tudo isso numa mesma terça-feira.",
        },
      ],
    },
    {
      id: "quando-a-planilha-ganha",
      title: "Quando a planilha ganha",
      covers: ["bd-por-que-um-banco--quando-a-planilha-basta"],
      blocks: [
        {
          k: "texto",
          text: "Banco custa: alguém instala, atualiza, faz cópia e responde quando para. Trocar toda planilha por um seria trocar um problema pequeno por um serviço fixo. Quatro perguntas ajudam a decidir:",
        },
        {
          k: "tabela",
          caption: "Planilha ou banco?",
          head: ["Pergunta", "Planilha basta", "Banco se paga"],
          rows: [
            ["Quem grava?", "Uma pessoa cuida", "Várias, às vezes juntas"],
            ["Onde o dado é usado?", "Ali mesmo", "Em mais de um lugar"],
            ["Dá para ver um erro de olho?", "Sim, cabe na tela", "Não, são linhas demais"],
            ["E se o último dia se perder?", "Chato, refaz-se", "Alguém responde por isso"],
          ],
        },
        {
          k: "texto",
          text: "Uma resposta sozinha não decide. A folha que divide a conta de um churrasco tem dez pessoas mexendo e continua ótima como planilha: dura um dia, e um erro se resolve na conversa. As entregas da cooperativa marcam a coluna da direita de cima a baixo, e o número de quilos vira pagamento.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quem-precisa-de-banco",
            title: "Quem precisa de um banco?",
            level: "pratica",
            prompt:
              "Quatro grupos pediram a sua opinião. Marque todos os casos em que vale o custo de ter um banco.",
            options: [
              {
                text: "Um posto de vacinação: três atendentes registram doses, e outro posto consulta a mesma ficha",
                correct: true,
                feedback:
                  "Várias pessoas gravam, dois lugares usam o mesmo dado e uma dose anotada errada tem consequência.",
              },
              {
                text: "Um professor que anota as notas de uma turma de 30 alunos e as entrega no fim do bimestre",
                correct: false,
                feedback:
                  "Uma pessoa cuida, cabe na tela, e um engano se vê de olho. A planilha basta, com uma cópia guardada.",
              },
              {
                text: "Uma oficina em que o balcão, o mecânico e o caixa usam a mesma ordem de serviço o dia todo",
                correct: true,
                feedback:
                  "O mesmo dado serve a três pessoas, muda várias vezes por dia e termina em cobrança.",
              },
              {
                text: "Uma família que lista o que levar para um acampamento, com cinco parentes marcando itens",
                correct: false,
                feedback:
                  "Muita gente mexe, mas a lista dura uma semana e esquecer um item não machuca ninguém. Uma planilha compartilhada resolve.",
              },
            ],
            hints: [
              "Passe cada caso pelas quatro perguntas da tabela. A última é a que mais pesa.",
              "Número de pessoas não decide sozinho. Pergunte quem responde se o dado estiver errado.",
            ],
            explain:
              "Os dois casos que pedem banco têm em comum o dado usado por gente que não conversa entre si e um prejuízo quando ele falha. Tamanho não apareceu em nenhum: uma oficina pequena precisa mais de um banco que uma lista enorme que uma pessoa só consulta.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "a-biblioteca-em-duas-grades",
    title: "A biblioteca em duas grades",
    level: "desafio",
    prompt:
      "A biblioteca do bairro anota empréstimos numa planilha. Cada leitor tem uma ficha com número próprio, e há duas leitoras chamadas Iara.\n- Complete a tabela `leitor`, em que cada pessoa aparece uma vez.\n- Complete a tabela `emprestimo`: a coluna `ficha` é a seta para o leitor certo.\n- No fim, responda com números.",
    lang: "texto",
    template: `PLANILHA
ficha | nome | telefone  | livro     | saída
7     | Iara | 5550-8001 | Iracema   | 4 de maio
9     | Caio | 5550-8002 | O Cortiço | 4 de maio
7     | Iara | 5550-8001 | Senhora   | 11 de maio
12    | Iara | 5550-8003 | Iracema   | 12 de maio

TABELA leitor
ficha | nome | telefone
7     | Iara | {{1}}
9     | Caio | 5550-8002
{{2}} | Iara | 5550-8003

TABELA emprestimo
id | ficha | livro     | saída
1  | 7     | Iracema   | 4 de maio
2  | {{3}} | O Cortiço | 4 de maio
3  | {{4}} | Senhora   | 11 de maio
4  | {{5}} | Iracema   | 12 de maio

A Iara da ficha 7 trocou de telefone.
Linhas a corrigir na planilha: {{6}}
Linhas a corrigir nas duas tabelas: {{7}}`,
    blanks: [
      { accept: ["5550-8001"] },
      { accept: ["12"] },
      { accept: ["9"] },
      { accept: ["7"] },
      { accept: ["12"] },
      { accept: ["2", "duas", "02"], ignoreCase: true },
      { accept: ["1", "uma", "01"], ignoreCase: true },
    ],
    hints: [
      "Siga pela ficha, e não pelo nome: as duas Iaras pegaram livros.",
      "Na tabela `emprestimo`, copie o número da ficha que está na linha correspondente da planilha.",
      "O telefone da ficha 7 aparece em duas linhas da planilha. Nas tabelas, só na de leitores.",
    ],
    explain:
      "O nome do livro também se repete: `Iracema` saiu duas vezes. Se a biblioteca quiser guardar o autor ou o número de exemplares, aparece uma terceira tabela, a de livros, pelo mesmo motivo. A pergunta que revela isso é a do começo da aula: se mudar, em quantas linhas preciso mexer?",
  },
  recap: [
    "Fato escrito em mais de um lugar pode passar a discordar de si mesmo. Pergunte em quantas linhas você mexeria se ele mudasse.",
    "Copiar o arquivo para trabalhar cria duas verdades, e juntá-las depois não diz qual valor é o certo.",
    "Tabela guarda um tipo de coisa: a linha é uma coisa, a coluna é uma pergunta, e uma coluna pode apontar para a linha de outra tabela.",
    "Um banco barra o que quebra uma regra escrita. O que a regra não enxerga continua por conta de quem digita.",
    "O servidor é o único que toca nos arquivos; telas e relatórios são clientes que pedem em SQL.",
    "Planilha basta quando uma pessoa cuida e o erro se vê de olho. O banco se paga quando muita gente grava e alguém responde pelo número.",
  ],
};
