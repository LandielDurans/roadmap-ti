import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// Cada projeto termina com uma prova que outra pessoa consegue repetir. A rede de casas de
// ferramentas, os nomes e os números são inventados. Tudo se faz em casa, com ferramenta gratuita.
export const PROJECTS: Project[] = [
  defineProject("an-p01-tres-perguntas", {
    summary:
      "Três perguntas sobre os pedidos de um mês viram três frases montadas por fórmula. Trocando os dados pelos de outro mês, as três se reescrevem sozinhas, e uma pessoa de fora refaz uma delas.",
    extraTopicIds: ["an-ler-uma-tabela"],
    components: [
      "Google Planilhas (pede conta do Google) ou LibreOffice Calc",
      "Uma aba `dados` com as colunas `casa`, `ferramenta`, `dia` e `situacao`, e o nome do mês numa célula à parte",
      "Duas listas inventadas de 40 pedidos, uma de março e uma de abril",
      "Uma aba `resposta` com as contas, as conferências e as três frases",
    ],
    withoutHardware:
      "Qualquer computador que abra uma planilha no navegador ou no LibreOffice. Os 80 pedidos são digitados por você: invente à vontade, com pelo menos duas casas, três ferramentas, `atendido` e `recusado`.",
    architecture: [
      "Guarde os dois meses em abas próprias. Para trocar, apague as linhas antigas de `dados`, cole as do outro mês nas mesmas colunas e mude a célula do nome do mês.",
      "As perguntas: em quantos pedidos de furadeira a Barra ficou sem, comparada ao Centro; que parte de todos os pedidos foi recusada; e que parte das recusas foi de furadeira.",
      "Toda conta usa `CONT.SE` ou `CONT.SES` sobre um intervalo que vai além da última linha, como `A2:A200`, e cada frase junta texto e célula com `&`.",
      "Uma célula de conferência soma os pedidos por casa e subtrai `CONT.VALORES` da coluna inteira: zero quer dizer que nenhuma casa ficou de fora.",
    ],
    deliverables: [
      {
        id: "fichas",
        text: "As três perguntas com decisão, medida, grupo, período e comparação, escritas antes de calcular.",
      },
      {
        id: "planilha",
        text: "A planilha com a aba de dados, as contas com as contagens à vista e a conferência em zero.",
      },
      {
        id: "pagina",
        text: "Uma página com as três respostas: número e período na primeira frase, um limite que poderia mudar a decisão e o que fazer a seguir.",
      },
      {
        id: "troca",
        text: "A cópia da página antes e depois de colar os dados de abril por cima dos de março, sem editar fórmula nenhuma.",
      },
      {
        id: "outra-pessoa",
        text: "Alguém que não viu a planilha ser montada refaz uma das três contas só com o que está no arquivo; anote onde hesitou.",
      },
    ],
    proves:
      "Que a sua resposta sai dos dados, e não da sua memória: mudam as linhas, muda a frase, e outra pessoa chega ao mesmo número.",
    stretchGoals: [
      "Escrever a mesma resposta em “1 em cada” e em porcentagem e perguntar a duas pessoas qual entenderam melhor.",
      "Acrescentar uma casa sem nenhum pedido de furadeira e tratar o `#DIV/0!` com as palavras “sem casos”, e não com zero.",
    ],
  }),

  defineProject("an-p02-fechamento-do-mes", {
    summary:
      "Dois arquivos, de casas que anotam de jeitos diferentes, viram o fechamento do mês numa planilha de abas com papel definido, com multa calculada pela regra e uma aba que acusa o que veio errado.",
    extraTopicIds: ["an-abrir-arquivo-de-fora"],
    components: [
      "Google Planilhas ou LibreOffice Calc",
      "Um catálogo inventado com código e multa por dia",
      "Dois arquivos `.csv` de empréstimos, um com ponto e vírgula e outro com vírgula, feitos num editor de texto",
      "Duas pessoas que topem usar sem explicação",
    ],
    withoutHardware:
      "Um computador com planilha. Os dois arquivos, com umas 20 linhas cada, são escritos por você num editor de texto simples.",
    architecture: [
      "Abas `entrada`, `regras`, `contas`, `saida` e `conferencia`, com o fluxo num sentido só.",
      "Prazo, multa e data de referência ficam em células rotuladas na aba de regras, e as fórmulas apontam para elas com `$`.",
      "Importe cada arquivo declarando separador, ordem da data e código como texto, e anote a receita na primeira aba.",
      "A conferência tem uma linha por tipo de defeito, com a contagem de casos: tudo em zero é a condição para a saída valer.",
    ],
    deliverables: [
      {
        id: "fechamento",
        text: "A saída com empréstimos, atrasos e multa por casa, o total e a conferência entre a soma das casas e a soma das linhas.",
      },
      {
        id: "cinco-defeitos",
        text: "Cinco defeitos plantados numa cópia (código fora do catálogo, código repetido no catálogo, número como texto, volta antes da saída e casa escrita de outro jeito), cada um acusado na aba de conferência.",
      },
      {
        id: "mudar-regra",
        text: "Registro do total antes e depois de mudar a multa numa única célula.",
      },
      {
        id: "uso-sem-ajuda",
        text: "Duas pessoas lançam um empréstimo e descobrem a multa sem ouvir explicação; o que cada uma errou vira mudança na planilha.",
      },
    ],
    proves:
      "Que outra pessoa usa a sua planilha sem você do lado, e que um erro de entrada aparece antes de virar número de reunião.",
    stretchGoals: [
      "Refazer o resumo por casa com tabela dinâmica e explicar qualquer diferença em relação às fórmulas.",
      "Acrescentar um cenário com tolerância de um dia e mostrar as duas saídas lado a lado.",
    ],
  }),

  defineProject("an-p03-caderno-de-consultas", {
    summary:
      "Doze perguntas em português viram doze consultas, cada uma com um caso de resposta conhecida ao lado. A regra de atraso mora numa visão só, e mudá-la muda todas as respostas juntas.",
    extraTopicIds: ["an-da-dinamica-ao-sql", "an-participacao-e-acumulado"],
    components: [
      "SQLite (o programa `sqlite3`) ou DuckDB instalado na máquina",
      "Quatro arquivos `.csv` inventados: `emprestimo`, `pedido`, `socio` e `catalogo`, com as colunas usadas na área",
      "Um arquivo `preparar.sql`, um `caderno.sql` e um `gabarito.txt` calculado à mão",
    ],
    withoutHardware:
      "Um computador com o `sqlite3` ou o DuckDB. Trinta linhas por tabela, digitadas na planilha e salvas como `.csv` com vírgula entre os campos, bastam e podem ser conferidas à mão. Antes de importar, abra cada arquivo num editor de texto: datas têm de estar como `2026-03-05` e valores com ponto, como `1.5`; se a planilha gravou de outro jeito, mude o formato da célula e salve de novo.",
    architecture: [
      "`preparar.sql` importa os arquivos num banco novo, troca texto vazio por `NULL` e cria a visão `situacao_emprestimo`, com a data de referência e a tolerância num só lugar.",
      "No `sqlite3`, rode com `.read preparar.sql` e `.read caderno.sql`, comandos que valem no Windows, no macOS e no Linux. Para refazer, apague o banco e comece de novo. No DuckDB, troque `.import` por `CREATE TABLE emprestimo AS SELECT * FROM read_csv('emprestimo.csv')`; o vazio já chega `NULL`, a referência se escreve `DATE '2026-04-01'` e os dias saem de `voltou - prazo`, porque `julianday` não existe lá.",
      "Cada consulta do caderno traz acima a pergunta em português, o número de linhas esperado e quem entra em cima e embaixo quando há taxa.",
      "As doze cobrem contagem por casa, taxa com as duas contagens, casa sem movimento, quem nunca pediu, soma sem inflar, mesmo trecho de dois meses, dias parados, participação e acumulado.",
    ],
    deliverables: [
      {
        id: "doze",
        text: "Doze perguntas e doze consultas que rodam do começo ao fim num banco recém-criado, sem erro.",
      },
      {
        id: "gabarito",
        text: "Para cada consulta, a resposta calculada à mão antes de rodar e a explicação de cada diferença encontrada.",
      },
      {
        id: "planilha-confere",
        text: "Três das perguntas refeitas em tabela dinâmica sobre os mesmos dados, com os mesmos números.",
      },
      {
        id: "regra",
        text: "A tolerância trocada de zero para dois dias num único ponto, com a lista das respostas que mudaram e das que não mudaram.",
      },
      {
        id: "armadilha",
        text: "Uma consulta errada guardada de propósito (junção que dobra ou filtro no `WHERE` que some com alguém), com o número errado e o certo.",
      },
    ],
    proves:
      "Que você sabe o que cada consulta conta, tem como mostrar que está certa e muda uma regra sem caçar cópias dela.",
    stretchGoals: [
      "Rodar o caderno também no DuckDB e anotar o que precisou mudar.",
      "Pedir a uma pessoa que explique três consultas em voz alta e reescrever onde ela parou.",
    ],
  }),

  defineProject("an-p04-arquivo-sujo", {
    summary:
      "Um conjunto aberto de um órgão brasileiro passa de arquivo baixado a tabela limpa, com ficha de origem, perfil, diário de passos, descartes e contas que fecham.",
    extraTopicIds: ["an-vazio-tem-motivo", "an-nome-de-cinco-jeitos", "an-valor-estranho"],
    components: [
      "Um conjunto aberto sem dado de pessoa, com licença lida na página dele",
      "Planilha, SQLite ou DuckDB, o que aguentar o tamanho do arquivo",
      "Uma pasta com `original/`, `limpo/`, o diário, os descartes e a ficha",
    ],
    withoutHardware:
      "Um computador com acesso à internet para baixar o arquivo. Escolha a sua cidade; quem não achar dado dela usa o portal de dados abertos do Recife, lendo a licença do conjunto escolhido.",
    architecture: [
      "O original é guardado com data, endereço e soma de verificação, e nenhum passo grava por cima dele.",
      "O perfil vem antes da limpeza: linhas, vazios, distintos, extremos e combinações impossíveis.",
      "Cada passo é uma consulta ou um critério escrito, com motivo e linhas afetadas; o que sai vai para a tabela de descartes.",
      "A conferência final faz entrada menos retiradas menos unidas dar a saída.",
    ],
    deliverables: [
      {
        id: "ficha-de-origem",
        text: "Órgão, endereço, data do download, licença, quem registra, o que o vazio significa e a soma de verificação.",
      },
      {
        id: "diario",
        text: "Diário de passos com contagens e a marca das decisões que outra pessoa tomaria diferente.",
      },
      {
        id: "refazer",
        text: "Apagar a pasta `limpo/` e gerar de novo só pelo diário, chegando ao mesmo número de linhas e à mesma soma.",
      },
      {
        id: "atribuicao",
        text: "A tabela limpa com o aviso de origem e licença; sob ODbL, o mesmo aviso em cada gráfico e a base derivada sob a mesma licença.",
      },
      {
        id: "limites",
        text: "Três perguntas que o conjunto não responde e por quê.",
      },
    ],
    proves:
      "Que o caminho do dado bruto ao número está escrito, se repete e respeita quem publicou.",
    stretchGoals: [
      "Juntar o mesmo conjunto de outro ano e listar o que mudou de nome, de código ou de abrangência.",
      "Pedir pela Lei de Acesso à Informação uma coluna que falta e registrar a resposta.",
    ],
    safety:
      "Não use conjunto com nome, documento ou situação de pessoas, mesmo publicado. Se aparecer algum campo assim, troque de conjunto.",
  }),

  defineProject("an-p05-retrato-de-um-servico", {
    summary:
      "Cinco números sobre um serviço público da sua cidade ou de Recife, cada um com o período, o espalhamento, a base e o que ele não mostra, e um sexto que você abandonou com motivo escrito.",
    extraTopicIds: ["an-valor-tipico", "an-duas-medidas-juntas"],
    components: [
      "Um conjunto aberto com pelo menos dois anos de registros por data e lugar, sem dado de pessoa",
      "Planilha ou SQL",
      "Um documento de no máximo duas páginas",
    ],
    withoutHardware:
      "Um computador com planilha. Se o conjunto for grande demais para ela, use o SQLite ou o DuckDB. O Recife tem portal com licença declarada por conjunto.",
    architecture: [
      "Cada número começa como pergunta, com a decisão que um morador ou uma associação tomaria com ele.",
      "Ao menos um é mediana ou percentil, um é taxa com divisor justificado e um compara o mesmo mês de dois anos.",
      "Se precisar de população para dividir, anote de que ano ela é e de onde veio; se não achar, diga e use outro divisor.",
      "Quando o total e as partes discordarem, mostre os dois, com os pesos.",
    ],
    deliverables: [
      {
        id: "cinco-numeros",
        text: "Os cinco, cada um com quem é contado, o período, a contagem de casos e uma medida de variação quando houver média ou mediana.",
      },
      {
        id: "nao-mostra",
        text: "Para cada número, uma frase sobre o que ele não permite concluir.",
      },
      {
        id: "abandonado",
        text: "Um número que você calculou e tirou, com o motivo.",
      },
      {
        id: "refazivel",
        text: "Arquivo original, licença citada e a conta de cada número, para outra pessoa refazer.",
      },
    ],
    proves:
      "Que você resume sem esconder: diz sobre quem é o número, quanto ele varia e onde para.",
    stretchGoals: [
      "Trazer um valor em dinheiro para o mesmo mês por um índice de preços e mostrar nominal e real.",
      "Levar o texto a alguém que usa o serviço e anotar o que essa pessoa sabe que o dado não sabe.",
    ],
  }),

  defineProject("an-p06-graficos-reformados", {
    summary:
      "Seis gráficos já publicados são redesenhados a partir dos números deles, com o exagero medido e um teste de leitura com três pessoas em cada versão.",
    extraTopicIds: ["an-mapa-sem-armadilha"],
    components: [
      "Seis gráficos de relatórios públicos, notícias ou apresentações, com a fonte anotada",
      "Planilha para redesenhar",
      "Um verificador de contraste e a visualização em tons de cinza",
      "Seis pessoas de fora, três para cada versão",
    ],
    withoutHardware:
      "Um computador com planilha. Se o gráfico não trouxer os números, estime pela grade, diga que estimou e prefira outro quando a estimativa for frágil.",
    architecture: [
      "Guarde a imagem original com o endereço e a data em que foi vista, só para estudo, e redesenhe a partir da tabela.",
      "Meça o exagero dividindo os comprimentos desenhados e depois os valores.",
      "Três pessoas respondem à mesma pergunta só no antes e outras três só no depois, para ninguém responder de memória; anote resposta e segundos.",
      "Cada versão nova passa pela prova em cinza, pelo contraste e por uma descrição em texto com a tabela ao lado.",
    ],
    deliverables: [
      {
        id: "antes-depois",
        text: "Seis pares, cada um com a tabela dos valores, o exagero medido e o que mudou.",
      },
      {
        id: "teste",
        text: "A tabela de respostas e tempos, inclusive dos casos em que o original se saiu melhor.",
      },
      {
        id: "sem-cor",
        text: "As seis versões novas impressas ou convertidas em cinza, ainda legíveis.",
      },
      {
        id: "honestidade",
        text: "Ao menos uma frase por par dizendo se a conclusão muda; quando o original estiver certo, diga que está.",
      },
    ],
    proves: "Que você troca opinião sobre gráfico por medida de exagero e de leitura.",
    stretchGoals: [
      "Refazer um dos seis como pequenos múltiplos e testar de novo.",
      "Pedir a alguém que usa leitor de tela, se houver quem aceite, que conte o que entendeu do texto.",
    ],
  }),

  defineProject("an-p07-painel-de-uma-reuniao", {
    summary:
      "Um painel para a reunião de segunda da rede, com seis indicadores, uma ficha para cada um, a data do dado à vista, teste em silêncio com três pessoas e a data em que será revisto ou aposentado.",
    extraTopicIds: ["an-abrir-o-numero", "an-meta-e-faixa-normal"],
    components: [
      "Data Studio com uma planilha do Google de fonte, ou Metabase na sua máquina com Docker",
      "Seis meses inventados de pedidos e empréstimos, com casas, sócios, catálogo e calendário",
      "Um rascunho em papel e três pessoas para o teste",
    ],
    withoutHardware:
      "O caminho do Data Studio roda no navegador e leva os dados para a nuvem: só dado inventado. O Metabase roda em casa com Docker, em máquina com folga de memória.",
    architecture: [
      "Os seis indicadores aparecem em no máximo cinco blocos numa tela, com um filtro visível e um cartão que diz quando se preocupar.",
      "As tabelas de acontecimentos se ligam à casa e ao calendário; taxa se calcula na hora, sobre contagens.",
      "No Metabase, publique a porta só em `127.0.0.1`, guarde os painéis num volume para não sumirem com o contêiner e desligue o compartilhamento público, que vem ligado.",
      "A data do último registro vem da própria tabela e fica no alto.",
    ],
    deliverables: [
      {
        id: "fichas",
        text: "Seis fichas com conta, quem fica de fora, dono, o que não mede e contra-indicador.",
      },
      {
        id: "confere",
        text: "Cada número do painel igual ao de uma consulta feita à parte na origem.",
      },
      {
        id: "silencio",
        text: "Anotações de três testes em silêncio e o que mudou depois deles.",
      },
      {
        id: "quebra",
        text: "A atualização quebrada de propósito, com a tela mostrando que o dado parou.",
      },
      {
        id: "aposentadoria",
        text: "Data de revisão, critério para desligar e o aviso já escrito.",
      },
    ],
    proves: "Que o painel serve a uma decisão, bate com a origem e não finge estar atualizado.",
    stretchGoals: [
      "Acrescentar a faixa normal de um dos indicadores, calculada com semanas anteriores.",
      "Escrever a mesma taxa como medida em DAX, ao lado do SQL, só como leitura.",
    ],
    safety:
      "Não carregue dado real de pessoa em ferramenta na nuvem nem deixe link público de teste no ar.",
  }),

  defineProject("an-p08-relatorio-de-todo-mes", {
    summary:
      "Um programa lê os arquivos de empréstimo de três meses, confere antes de calcular e gera tabela, gráfico e texto do mês pedido. Com um defeito plantado, não gera nada e diz por quê.",
    extraTopicIds: ["an-caderno-que-roda-de-novo", "an-datas-e-periodos-em-pandas"],
    components: [
      "Python com um ambiente virtual e os pacotes `pandas` e `matplotlib`",
      "Uma pasta `entrada/` com três arquivos inventados, um por mês de saída, com datas como `05/03/2026`",
      "Um arquivo `relatorio.py` e um `requirements.txt`",
    ],
    withoutHardware:
      "Um computador com Python. O pandas não carrega no Python deste site, então instale no ambiente virtual ou use o Colab, onde o comando vira uma célula.",
    architecture: [
      "`python relatorio.py --mes 2026-03` lê tudo de `entrada/` como texto e grava só em `saida/2026-03/`.",
      "Antes de criar qualquer arquivo, confere colunas, `id` repetido, datas que não viraram data, prazo vazio, volta antes da saída e mês sem movimento; junta os problemas e sai com código diferente de zero.",
      "A taxa de atraso é sobre os devolvidos no mês, com os vencidos ainda fora no último dia dele como segundo número, ao lado.",
      "Saídas ordenadas, sem data de geração dentro, gráfico em PNG, para duas execuções darem os mesmos bytes.",
    ],
    deliverables: [
      {
        id: "um-comando",
        text: "Um comando que gera a tabela por casa, o gráfico e o texto com os números inseridos pelo programa.",
      },
      {
        id: "igual",
        text: "Duas execuções comparadas byte a byte, ou por soma de verificação, sem diferença.",
      },
      {
        id: "defeitos",
        text: "Cinco defeitos, um por vez (`id` repetido, volta antes da saída, data impossível, prazo vazio e coluna renomeada), cada um com a mensagem e a prova de que nada foi gravado.",
      },
      {
        id: "conferencia-fora",
        text: "A taxa de uma casa refeita na planilha, com o mesmo resultado.",
      },
      {
        id: "mes-fechado",
        text: "Gerar outro mês e mostrar que os arquivos do primeiro não mudaram.",
      },
    ],
    proves:
      "Que o relatório do mês que vem não depende de ninguém lembrar os passos, e que dado ruim não vira número.",
    stretchGoals: [
      "Juntar um catálogo com `validate` e listar os códigos sem cadastro.",
      "Gerar também um documento com Quarto, com o mês como parâmetro.",
    ],
  }),

  defineProject("an-p09-pesquisa-com-folga", {
    summary:
      "Uma pergunta que o registro não responde vira questionário, plano de sorteio, piloto de vinte respostas e um relato que diz quem não respondeu e o que ainda não se pode afirmar.",
    extraTopicIds: ["an-acaso-simulado"],
    components: [
      "Um formulário em papel ou numa ferramenta gratuita",
      "Uma lista de convidados com o sorteio feito na planilha ou em Python, com semente",
      "Vinte pessoas que aceitem responder sobre um serviço que conhecem",
    ],
    withoutHardware:
      "Papel, ou um formulário gratuito, e uma planilha. O público pode ser gente à sua volta sobre um serviço do bairro; se não houver lista para sortear, diga que as respostas são de voluntários e não calcule margem como se fosse sorteio.",
    architecture: [
      "Cada pergunta tem a decisão que alimenta escrita ao lado; a que não alimenta nenhuma sai.",
      "Antes do piloto, cinco pessoas leem em voz alta o que entenderam, e o texto é corrigido.",
      "O plano diz quem é a população, qual é a lista, como se sorteia e o que fazer com quem não responde.",
      "O relato traz convidados, respondentes, contagens, o intervalo quando houve sorteio e a lista dos limites.",
    ],
    deliverables: [
      {
        id: "questionario",
        text: "A versão antes e depois do teste com cinco pessoas, com o motivo de cada mudança.",
      },
      {
        id: "plano",
        text: "População, lista, sorteio com semente e texto de consentimento, datados antes da primeira resposta.",
      },
      {
        id: "ausentes",
        text: "Quantos foram convidados, quantos responderam e o que se sabe de quem não respondeu.",
      },
      {
        id: "relato",
        text: "Uma página com os números, a folga e o que o piloto não permite afirmar.",
      },
    ],
    proves: "Que você pergunta sem induzir e relata a incerteza do tamanho que ela é.",
    stretchGoals: [
      "Sortear metade para uma versão com redação indutora do mesmo item e mostrar o que mudou, sem concluir além da base.",
      "Simular quanto a taxa balançaria com 20, 100 e 400 respostas e pôr o desenho no anexo.",
    ],
    safety:
      "Não colete nome, documento, contato ou saúde nas respostas, não entreviste criança e apague as folhas ao terminar. O dado fica com você e não vai para assistente.",
  }),

  defineProject("an-p10-por-que-nao-voltam", {
    summary:
      "Sobre um registro gerado com semente, com uma causa de queda escondida dentro, você monta funil e tabela de turmas, descarta três explicações com número e acha a que foi plantada.",
    extraTopicIds: ["an-evento-e-plano-de-medicao", "an-segmentar-sem-rotular"],
    components: [
      "Python ou planilha para gerar os eventos, com semente",
      "SQL ou pandas para o funil e as turmas",
      "Um colega que escolha a causa sem contar, ou um gerador que a sorteie e grave num arquivo que você só abre no fim",
    ],
    withoutHardware:
      "Um computador com Python. São seis meses de eventos `viu`, `reservou` e `retirou` de algumas centenas de sócios inventados.",
    architecture: [
      "O gerador aceita quatro causas possíveis (uma casa que parou de registrar, um passo que ficou mais difícil, uma turma vinda de mutirão e um feriado) e aplica uma.",
      "O plano de medição define cada evento, o identificador e o relógio usado, antes de contar.",
      "O funil exige ordem e prazo; as turmas deixam vazio o mês que não terminou.",
      "O diário da investigação registra cada hipótese, o teste que a derrubaria e o resultado.",
    ],
    deliverables: [
      {
        id: "funil-e-turmas",
        text: "Funil com contagens e tabela de turmas em triângulo, com o tamanho de cada turma.",
      },
      {
        id: "descartes",
        text: "Três causas descartadas, cada uma com o número que a derrubou.",
      },
      {
        id: "causa",
        text: "A causa que sobrou, conferida com o arquivo do gerador; se errou, o relato de onde o raciocínio falhou.",
      },
      {
        id: "futuro-vazio",
        text: "Nenhuma célula de período que ainda não acabou preenchida com zero.",
      },
      {
        id: "mensagem",
        text: "Cinco linhas à direção com o que se sabe, o que se descartou e o número a vigiar.",
      },
    ],
    proves: "Que você investiga uma queda em ordem e separa o que achou do que só suspeita.",
    stretchGoals: [
      "Propor até quatro grupos de sócios, com uma ação para cada um.",
      "Rodar o gerador com outra semente e outra causa e ver se o mesmo roteiro a encontra.",
    ],
  }),

  defineProject("an-p11-experimento-do-lembrete", {
    summary:
      "O lembrete na véspera do prazo é testado em dados simulados: plano com data antes, sorteio conferido, leitura pela regra combinada e três cenários em que ele ganha, atrapalha ou não muda nada.",
    extraTopicIds: ["an-acaso-simulado", "an-intervalo"],
    components: [
      "Python, com a biblioteca padrão",
      "Uma lista inventada de cerca de 1.820 sócios elegíveis, com casa e empréstimos anteriores",
      "Um arquivo de plano com data, guardado no Git ou enviado por e-mail a você mesmo antes de qualquer resultado",
    ],
    withoutHardware:
      "Um computador com Python. Quem ainda não usa Git, ensinado mais adiante no tópico de análise que outra pessoa refaz, envia o plano por e-mail a si mesmo antes de rodar o programa. Nenhuma mensagem é enviada a sócios: o efeito é sorteado pelo programa, e o relatório diz que é simulação.",
    architecture: [
      "O plano fixa hipótese, público, número que decide, proteções, menor queda útil de 5 pontos, cerca de 906 por grupo e a tabela de decisão.",
      "O sorteio sai do resumo SHA-256 do código com o nome do experimento; a divisão é conferida com o corte de 0,001, escolha escrita no plano.",
      "Um programa à parte gera, com semente, o atraso de cada sócio e se ele pediu para sair da lista de mensagens, para os três cenários: 20% contra 15%, 20% contra 25% e 20% contra 20%. A proteção se lê contra o limite do plano.",
      "A leitura calcula a diferença, o intervalo e aplica a regra, na mesma ordem nos três.",
    ],
    deliverables: [
      {
        id: "plano-antes",
        text: "O plano com data anterior ao primeiro resultado, num `git log` ou no e-mail enviado, sem mudança depois; o que precisar mudar vira nota.",
      },
      {
        id: "divisao",
        text: "A contagem por grupo e por casa e a conta da conferência, antes de abrir os resultados, além de um sorteio quebrado de propósito, com 20% de um só grupo apagados, que ela acusa.",
      },
      {
        id: "tres-leituras",
        text: "Três relatórios com taxa dos dois grupos, diferença, intervalo, proteções e decisão. O empate é escrito como resposta. Mesmo com a queda real de 5 pontos, uma rodada pode mandar repetir: relate o que saiu, sem trocar a semente até agradar.",
      },
      {
        id: "simulacao-dita",
        text: "Cada relatório abre dizendo que os dados são simulados, com a semente.",
      },
    ],
    proves:
      "Que a regra foi escolhida antes do resultado e que você a cumpre também quando ele não agrada.",
    stretchGoals: [
      "Repetir o cenário do ganho 1.000 vezes e contar duas coisas: quantos intervalos ficam acima de zero, perto dos 80% do poder, e quantas rodadas publicam pela regra, cerca de metade, porque ela também exige queda medida de 5 pontos.",
      "Olhar em dez momentos o cenário sem efeito e mostrar quantas vezes alguém teria parado achando que ganhou.",
    ],
  }),

  defineProject("an-p12-analise-que-decide", {
    summary:
      "Uma pergunta de uma pessoa ou organização de verdade vai do pedido à decisão: página única, conversa de cinco minutos, repositório que outra pessoa refaz e registro do que foi decidido.",
    extraTopicIds: [
      "an-receber-um-pedido",
      "an-apresentar-ao-vivo",
      "an-lei-na-analise",
      "an-ia-como-ajudante",
    ],
    components: [
      "Alguém com uma decisão a tomar e um dado que se possa usar com permissão",
      "Git, com um repositório que não leve dado de pessoa",
      "Uma colega para refazer o número",
    ],
    withoutHardware:
      "Um computador com as ferramentas que você já usou. Quem não tiver a quem atender analisa um dado aberto para uma associação do bairro, com autorização para publicar.",
    architecture: [
      "O pedido é escrito em seis linhas e confirmado por quem pediu antes de abrir o dado.",
      "O repositório tem `README`, `.gitignore`, dicionário, dado falso de mesma forma quando o real não pode ir, e registros de decisão.",
      "A página abre pela recomendação e traz um gráfico, o método, o limite que mudaria a escolha e a data de revisão.",
      "Antes de publicar, o resumo passa pelo ataque de grupo pequeno e o uso de IA é anotado com o que foi conferido.",
    ],
    deliverables: [
      {
        id: "pagina",
        text: "A página única e a apresentação de cinco minutos, ensaiada.",
      },
      {
        id: "decisao",
        text: "Registro, com as palavras de quem pediu, da decisão tomada ou do motivo de não decidir.",
      },
      {
        id: "refeito",
        text: "Uma colega refaz o número principal numa pasta limpa e aponta o que precisou perguntar.",
      },
      {
        id: "sem-exposicao",
        text: "A regra de grupo pequeno escrita e aplicada, sem célula que alguém recupere por subtração.",
      },
      {
        id: "caso-publico",
        text: "Uma página de portfólio com pergunta, resposta, limite e um erro que você achou, publicada só com a permissão de quem pediu.",
      },
    ],
    proves:
      "Que você leva uma dúvida real até uma escolha, com a conta aberta e sem expor ninguém.",
    stretchGoals: [
      "Voltar na data de revisão e escrever se a recomendação fica, muda ou cai.",
      "Apresentar a mesma conclusão em dois minutos para quem chegou atrasado.",
    ],
    safety:
      "Dado de outra pessoa só com permissão escrita, o mínimo de colunas e data para apagar. Nada dele vai para assistente nem para repositório.",
  }),
];
