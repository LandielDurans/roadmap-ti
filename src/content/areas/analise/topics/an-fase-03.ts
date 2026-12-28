import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_03: Topic[] = [
  defineTopic("an-dados-abertos", {
    summary:
      "Encontrar um conjunto de dados públicos brasileiro, verificar o que a licença permite, descobrir quem registrou, quando e para quê, e guardar o arquivo de modo que outra pessoa confira que é o mesmo.",
    why: "Baixar um arquivo leva um minuto, e os problemas chegam depois: descobrir que a coluna mudou de significado no ano passado, que a licença não permite redistribuir a versão alterada, que o portal trocou o arquivo sem avisar ou que a base só conta quem foi atendido. Uma ficha de origem escrita antes de abrir a primeira linha evita que a conclusão fique sem dono.",
    subtopics: [
      {
        id: "an-dados-abertos--onde-procurar",
        text: "Onde procurar. O portal nacional `dados.gov.br` reúne conjuntos de vários órgãos; o Banco Central mantém o próprio portal; INEP, ANP e Polícia Rodoviária Federal publicam em páginas próprias; algumas prefeituras, como a do Recife, têm portal com atendimentos e serviços da cidade. Para população, malha de municípios e inflação, a fonte natural é o IBGE. Comece pela pergunta, depois ache o órgão que registra aquilo no seu dia a dia",
      },
      {
        id: "an-dados-abertos--licenca",
        text: "Licença diz o que se pode fazer. A ODbL (Open Database License) permite usar e adaptar. Pede aviso com a origem até no gráfico, como “feito com a base X, do órgão Y, sob ODbL”, e que a base derivada fique sob a mesma licença, inclusive quando você só publica o gráfico feito dela: ofereça a base limpa ou o arquivo com as mudanças. A CC BY pede atribuição. A CC BY-ND não permite distribuir obra derivada. Na consulta feita em dezembro de 2026, a licença aparecia no conjunto do Banco Central e do Recife, e em alguns órgãos só havia o rodapé do site. Leia a licença do próprio conjunto",
      },
      {
        id: "an-dados-abertos--sem-licenca",
        text: "Quando o conjunto não traz licença, o rodapé do site fala do site, e talvez não da base. Isso não torna o dado proibido nem livre: fica em dúvida. Você pode citar a fonte e publicar a sua análise, e evitar redistribuir o arquivo alterado, até confirmar com o órgão. Anote a dúvida na ficha e pergunte pelo canal de atendimento. Não copie a licença de um conjunto vizinho como se valesse para o seu",
      },
      {
        id: "an-dados-abertos--dicionario",
        text: "Dicionário de dados e nota técnica dizem o que cada coluna é, em que unidade, que códigos aceita e o que significa vazio. Procure-os antes de olhar os números. Se não existirem, monte o seu, com a pergunta que ficou sem resposta ao lado de cada coluna duvidosa. Uma coluna chamada `situacao` com valores `1`, `2` e `9` não se adivinha: o 9 costuma querer dizer ignorado em muitos cadastros, mas confirme",
      },
      {
        id: "an-dados-abertos--quem-contou",
        text: "Quem contou, quando e para quê. Um registro de atendimentos mede quem chegou ao serviço, e não quem precisava. Uma base feita para pagar um benefício conta o que o pagamento exige. Uma mudança de sistema ou de formulário cria degraus que parecem tendência. Escreva três linhas sobre quem registra, em que momento e com que incentivo; elas ajudam a explicar as estranhezas que aparecem depois",
      },
      {
        id: "an-dados-abertos--mudou-de-um-ano-para-outro",
        text: "Compare as versões anuais antes de juntá-las: nomes de coluna, códigos, unidades, abrangência (o município entrou na coleta?) e data de corte. Um campo que dobra em um ano pode ser o critério que mudou. Liste as diferenças numa tabela pequena e decida o que alinhar e o que deixar separado. Quando não der para alinhar, apresente os períodos lado a lado, sem somar, e diga o motivo",
      },
      {
        id: "an-dados-abertos--guardar-com-prova",
        text: "Guarde o arquivo original sem abrir e salvar por cima, com a data do download e o endereço, e calcule uma soma de verificação (um código que muda se um único byte mudar). No Linux, `sha256sum arquivo.csv`; no macOS, `shasum -a 256 arquivo.csv`; no PowerShell do Windows, `Get-FileHash arquivo.csv`. Anote o resultado na ficha. Se o órgão publicar outra versão com o mesmo nome, a soma acusa que você está com outro arquivo",
      },
      {
        id: "an-dados-abertos--pedir-o-que-falta",
        text: "Se o que precisa não está publicado, peça. A Lei de Acesso à Informação (Lei 12.527, de 2011) manda dar acesso imediato ao que estiver disponível; quando não for possível, o órgão responde em até 20 dias, prorrogáveis por mais 10 com justificativa. Peça o recorte exato (período, colunas, formato) e não dado pessoal de terceiros. Registre o número do pedido. O prazo é o da lei, consultada em dezembro de 2026",
      },
    ],
    tools: [
      "Um portal de dados abertos e o seu navegador",
      "Ferramenta de soma de verificação do sistema (`sha256sum`, `shasum` ou `Get-FileHash`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Governo Digital: a política de dados abertos",
        url: "https://www.gov.br/governodigital/pt-br/dados-abertos",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Portal Brasileiro de Dados Abertos",
        url: "https://dados.gov.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Banco Central: portal de dados abertos",
        url: "https://dadosabertos.bcb.gov.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Open Data Commons: licença ODbL",
        url: "https://opendatacommons.org/licenses/odbl/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Câmara: Lei de Acesso à Informação, texto atualizado",
        url: "https://www2.camara.leg.br/legin/fed/lei/2011/lei-12527-18-novembro-2011-611802-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para levantar o que perguntar sobre uma base, e não para saber o que há nela. Licença, datas e significado de coluna você confirma na página do órgão.",
      prompt:
        "Encontrei um conjunto de dados público sobre [assunto], publicado por [órgão]. Vou colar o texto da página, o dicionário (se houver) e o trecho da licença; nada de dado pessoal. Liste o que já está respondido e o que falta sobre quem registrou, quando, para quê, o que mudou entre anos e o que a licença permite. Marque como dúvida tudo que você não achar no texto que eu colei, em vez de completar de memória. Depois que eu responder às dúvidas com o que achei na página, escreva a minha ficha de origem em cinco linhas, sem acrescentar nada que eu não tenha confirmado.",
    },
    challenge:
      "Escolha um conjunto de um órgão brasileiro, escreva a ficha de origem (órgão, endereço, data, licença, quem registra, o que o vazio significa, soma de verificação) e só então abra o arquivo. Depois, registre pelo menos duas coisas do conteúdo que contradizem ou completam a ficha. Não use conjuntos com dado de pessoas.",
    mastery: [
      "Acha a licença do próprio conjunto e diz o que ela permite e o que não",
      "Escreve quem registrou o dado, quando e com que finalidade",
      "Guarda o original com data e soma de verificação",
      "Separa o que confirmou na fonte do que supôs",
    ],
    selfCheck: [
      {
        question: "O site de um órgão traz uma licença no rodapé. Ela vale para o arquivo?",
        answer:
          "Não dá para afirmar. O rodapé pode falar do conteúdo do site. Procure a licença do conjunto; sem ela, cite a fonte, não redistribua o arquivo alterado e pergunte ao órgão.",
      },
      {
        question: "Para que serve a soma de verificação do arquivo baixado?",
        answer:
          "Para provar depois que a análise usou exatamente aquele arquivo e para notar que o órgão o substituiu, ainda que com o mesmo nome. Um byte diferente muda o código.",
      },
    ],
  }),

  defineTopic("an-perfil-da-tabela", {
    summary:
      "Olhar uma tabela antes de calcular qualquer resultado: quantas linhas, o que está vazio, quantos valores diferentes há, os extremos, os mais frequentes e o que não podia existir.",
    why: "O total de empréstimos de março pode estar certo na conta e errado na origem: uma casa enviou o arquivo duas vezes, outra pôs a devolução antes da saída, uma terceira deixou a coluna de ferramenta em branco. Quem começa pela pergunta de negócio descobre isso com o número já na mesa. O perfil é a primeira página, e responde se os dados dão para o que se quer.",
    subtopics: [
      {
        id: "an-perfil-da-tabela--contagem-esperada",
        text: "Antes de tudo, quantas linhas deveriam existir? Pergunte a quem enviou, compare com o mês anterior ou some os pedaços por casa. Depois conte com `SELECT COUNT(*) FROM emprestimo;`. Linhas a menos apontam filtro ou arquivo cortado; a mais, envio repetido ou linha de total. Sem expectativa nenhuma, anote o número e use-o como referência da próxima vez",
      },
      {
        id: "an-perfil-da-tabela--vazio-por-coluna",
        text: "Vazio por coluna: `SELECT COUNT(*) - COUNT(voltou) AS sem_volta FROM emprestimo;` ou `SUM(casa IS NULL OR casa = '')`, porque um texto vazio não é o mesmo que nulo e os dois podem aparecer: num `.csv` importado no SQLite, o vazio de qualquer coluna chega como texto vazio, e `COUNT(voltou)` o conta como preenchido. Faça para cada coluna e ponha numa tabela. Vazio esperado (quem não voltou) e vazio suspeito (empréstimo sem ferramenta) pedem respostas diferentes. Calcule também a parte vazia de cada casa",
      },
      {
        id: "an-perfil-da-tabela--distintos",
        text: "Distintos por coluna: `SELECT COUNT(DISTINCT casa), COUNT(DISTINCT ferramenta), COUNT(DISTINCT id) FROM emprestimo;`. Se há cinco casas na rede e a coluna mostra oito valores, há grafias diferentes. Se o identificador tem menos distintos que linhas, há linha repetida. Coluna com um só valor não separa nada; coluna com um valor por linha é identificador, e não categoria",
      },
      {
        id: "an-perfil-da-tabela--faixa",
        text: "Menor e maior: `SELECT MIN(saiu), MAX(saiu) FROM emprestimo;` e, para números, também a quantidade abaixo de zero. Uma data mínima de 1900, um prazo de 3000 dias ou um valor de multa negativo saltam aos olhos. Cuidado: em texto, `MIN` e `MAX` seguem a ordem das letras, e `'10'` vem antes de `'9'`. Datas em `AAAA-MM-DD` ordenam certo como texto; `DD/MM/AAAA` não. Num `.csv` importado no SQLite, número também é texto: use `MAX(CAST(multa AS REAL))`",
      },
      {
        id: "an-perfil-da-tabela--mais-frequentes",
        text: "Os mais frequentes: `SELECT ferramenta, COUNT(*) AS n FROM emprestimo GROUP BY ferramenta ORDER BY n DESC, ferramenta LIMIT 10;`. Valor que aparece demais costuma ser preenchimento padrão (`SEM INFORMAÇÃO`, a data 01/01, o primeiro item da lista suspensa). Olhe também o fim da lista, onde moram os erros de digitação, um de cada. A lista toda cabe em uma tela se a coluna for categoria",
      },
      {
        id: "an-perfil-da-tabela--futuro-e-ordem",
        text: "Datas impossíveis em relação a outras: `SELECT id, saiu, voltou FROM emprestimo WHERE voltou < saiu;` e `WHERE saiu > '2026-04-01'` (a data em que os dados foram extraídos). Devolver antes de sair é erro de digitação ou de sistema. Em arquivo importado no SQLite, troque antes o vazio por `NULL`, ou todo empréstimo em aberto aparece nessa lista. Conte quantos há e olhe cada um se forem poucos. Não apague: anote, pergunte a quem registrou e decida depois",
      },
      {
        id: "an-perfil-da-tabela--combinacoes",
        text: "Combinações que não podiam existir: a betoneira emprestada por uma casa que não tem betoneira no catálogo, o sócio que entrou depois do primeiro empréstimo dele, a mesma ferramenta única emprestada a duas pessoas no mesmo período. Cada regra é uma consulta que deve voltar vazia. Escreva a regra em português ao lado. Uma consulta que devolve zero linhas é o resultado que se quer",
      },
      {
        id: "an-perfil-da-tabela--guardar-e-comparar",
        text: "Guarde o perfil em uma tabela com data: linhas, vazios, distintos, extremos. No mês seguinte, rode o mesmo conjunto de consultas e compare. Um salto de linhas, um vazio que dobrou ou uma ferramenta nova mostra problema de origem antes de o número do relatório parecer estranho. O perfil vira a primeira página da análise: diz ao leitor com que material a resposta foi feita",
      },
    ],
    tools: [
      "SQL do site, SQLite ou DuckDB na máquina",
      "Uma planilha para guardar o perfil de cada mês",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: funções de agregação",
        url: "https://www.sqlite.org/lang_aggfunc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: estrutura de qualidade de dados",
        url: "https://www.gov.uk/government/publications/the-government-data-quality-framework/the-government-data-quality-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: primeiros passos para olhar uma tabela",
        url: "https://pandas.pydata.org/docs/user_guide/10min.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a lista de regras que deveriam valer, a partir só dos nomes das colunas, e depois escolha as que fazem sentido no seu caso. A regra é sua; a ideia, emprestada.",
      prompt:
        "Uma tabela tem estas colunas e significados, sem dados reais: [liste]. Escreva as consultas SQLite de um perfil: linhas, vazios (nulo e texto vazio), distintos, extremos, dez valores mais frequentes e cinco regras do tipo “não pode existir”, cada uma com a frase em português e o resultado esperado de zero linhas. Diga qual dessas regras você supôs sem base no que escrevi, para eu confirmar. Quando eu colar o resultado, ajude a ordenar os achados pelo quanto cada um mudaria a resposta que eu quero dar.",
    },
    challenge:
      "Monte uma tabela inventada com 200 linhas e plante seis problemas de tipos diferentes (envio repetido, data fora de ordem, texto no lugar de número, grafia nova, valor padrão, linha de total). Escreva o perfil em consultas, encontre os seis e produza a página de perfil com o que você pode e o que não pode calcular com esses dados.",
    mastery: [
      "Compara o total de linhas com uma expectativa antes de calcular",
      "Mede vazio, distintos e extremos de cada coluna",
      "Escreve regras de impossibilidade como consultas que devem voltar vazias",
      "Guarda o perfil e compara com o do período seguinte",
    ],
    selfCheck: [
      {
        question: "Uma coluna de identificador tem 980 distintos em 1000 linhas. O que significa?",
        answer:
          "Que há 20 linhas além dos identificadores diferentes: repetição ou identificador reaproveitado. Liste os que aparecem mais de uma vez e compare as linhas antes de decidir se são a mesma coisa.",
      },
      {
        question:
          "`MAX` de uma coluna de datas gravadas como `31/01/2026` mostra um dia de janeiro, mesmo havendo março. Por quê?",
        answer:
          "Porque o texto é comparado letra a letra, começando pelo dia. Guarde a data no formato ano, mês e dia, ou converta antes de comparar. Depois disso, `MIN` e `MAX` passam a mostrar o começo e o fim de verdade.",
      },
    ],
  }),

  defineTopic("an-vazio-tem-motivo", {
    summary:
      "Separar o vazio em três causas diferentes (não houve, não se sabe, não se aplica) e decidir, deixando marca, se a linha sai, fica vazia ou recebe um valor.",
    why: "Uma média ignora células vazias sem perguntar por que estavam vazias. Se o que falta são as devoluções que ainda não aconteceram, o prazo médio sai menor que o real; se são as feitas no balcão sem anotação, sai maior. O mesmo buraco aponta para lados diferentes, e quem decide sobre a média precisa saber qual dos casos está na mão.",
    subtopics: [
      {
        id: "an-vazio-tem-motivo--tres-causas",
        text: "Três causas. Não houve: a ferramenta ainda não voltou, então a data de volta não existe. Não se sabe: voltou, e ninguém anotou. Não se aplica: um pedido recusado nunca terá data de devolução. No arquivo, as três aparecem como célula vazia. Quando possível, acrescente uma coluna de situação que as separe (`fora`, `devolvido sem data`, `recusado`); é o que permite tratar cada uma do seu jeito",
      },
      {
        id: "an-vazio-tem-motivo--vazio-zero-traco",
        text: "Vazio, zero, traço, `999`, `N/A` e `sem informação` são coisas diferentes para o programa. Zero entra nas contas; `999` entra e estraga a média; traço vira texto e é ignorado. Ao abrir um arquivo, liste os valores diferentes de cada coluna numérica e descubra qual foi usado como marca de ausência. Converta todos para vazio, registrando quantos, e nunca transforme ausência em zero sem prova",
      },
      {
        id: "an-vazio-tem-motivo--media-muda-de-grupo",
        text: "A média ignora o vazio e muda de grupo sem avisar. Cinco empréstimos devolvidos ficaram 3, 5, 7, 7 e 9 dias: média 6,2. Há mais três sem data. Se são ferramentas fora há 20, 25 e 30 dias, a média das oito sobe para 13,25; se foram devolvidas no mesmo dia e não anotadas, cai para 3,9. Descreva o que está fora da conta e calcule as duas hipóteses para ver se a decisão muda",
      },
      {
        id: "an-vazio-tem-motivo--quem-deixa-de-responder",
        text: "Quem deixa de responder não é sorteado. Numa pergunta aos sócios sobre satisfação, quem parou de usar a rede por irritação costuma nem abrir a mensagem, e a média dos que responderam fica melhor que a realidade. Compare quem respondeu com o total em algo que você sabe (casa, tempo de sócio). Grande diferença de perfil é sinal de que o vazio tem direção",
      },
      {
        id: "an-vazio-tem-motivo--tres-saidas",
        text: "Três saídas. Deixar vazio e contar quantos ficaram fora: serve quando o vazio é pequeno ou não afeta a pergunta. Tirar a linha: só se a causa não tiver relação com o que se mede, e dizendo quantas. Preencher: com o que e por quê (a média, o valor anterior, um valor perguntado). Preencher com a média encolhe o espalhamento e faz parecer mais certo do que é",
      },
      {
        id: "an-vazio-tem-motivo--deixar-a-marca",
        text: "Se preencher, deixe marca: uma coluna `dias_origem` com `registrado`, `estimado` ou `perguntado`. A marca permite recalcular sem os estimados e mostrar as duas respostas. Nunca escreva por cima do original; o preenchimento vive numa coluna nova ou no arquivo de saída. Um número inventado que se mistura com os medidos não se distingue mais, e na terceira análise já virou fato",
      },
      {
        id: "an-vazio-tem-motivo--contar-no-resultado",
        text: "Conte o vazio no resultado: “prazo médio de 6,2 dias em 5 devoluções; 3 sem data ficaram de fora”. Na tabela, uma coluna ao lado com o número de linhas sem valor. Se o vazio difere por casa (a Barra com um décimo, a Ilha com metade), compare-as com cuidado, porque a Ilha mostra só o que anotou. O tamanho do buraco faz parte da resposta",
      },
      {
        id: "an-vazio-tem-motivo--perguntar-a-quem-digitou",
        text: "Pergunte a quem registra: o que você escreve quando não sabe? Quando deixa em branco? O sistema preenche sozinho algum campo? Em cinco minutos costuma aparecer a causa que nenhuma consulta descobriria, como a devolução feita na sexta à noite que só se anota na segunda. Se der, mude o formulário: um campo `motivo da falta` com três opções evita adivinhação no mês que vem",
      },
    ],
    tools: [
      "Planilha ou SQL, para contar vazios por grupo",
      "Uma conversa com quem preenche o registro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pandas: trabalhar com dados ausentes",
        url: "https://pandas.pydata.org/docs/user_guide/missing_data.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Catalog of Bias: vieses que vêm de quem falta",
        url: "https://catalogofbias.org/biases/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo britânico: completude e outras dimensões de qualidade",
        url: "https://www.gov.uk/government/publications/the-government-data-quality-framework/the-government-data-quality-framework",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva a coluna e o processo que a preenche e peça hipóteses de causa para o vazio, cada uma com o jeito de testá-la. Fique com as que puder verificar com alguém.",
      prompt:
        "Numa tabela inventada, a coluna [nome] fica vazia em parte das linhas. Quem preenche é [quem] no momento [quando]. Liste as causas possíveis para o vazio, separadas em “não houve”, “não se sabe” e “não se aplica”, diga em que direção cada uma empurraria a média de [medida] se as linhas saíssem, e proponha um teste simples, com os dados que existem, para distinguir as duas hipóteses mais prováveis. Escreva ainda a frase que eu colocaria no relatório para avisar o tamanho do buraco, sem adivinhar a causa.",
    },
    challenge:
      "Pegue uma tabela inventada de 60 empréstimos com três causas de vazio misturadas. Classifique cada linha vazia, calcule o prazo médio de três jeitos (ignorando, supondo o pior caso e supondo o melhor) e escreva a resposta com o intervalo entre eles. Acrescente a coluna que evitaria a dúvida no futuro.",
    mastery: [
      "Separa as três causas e não as mistura numa só contagem",
      "Encontra e converte marcas de ausência como `999` e traço",
      "Mostra em que direção o vazio empurra o resultado",
      "Marca o que foi estimado e informa quantos ficaram de fora",
    ],
    selfCheck: [
      {
        question: "Quando é razoável apagar as linhas com vazio antes de calcular uma média?",
        answer:
          "Quando a razão do vazio não tem relação com o que se mede, o que é difícil de garantir. Se quem falta tende a ser de um tipo, a média fica torta; informe quantas saíram e compare o perfil delas com o das que ficaram.",
      },
      {
        question: "Uma coluna de dias tem vários `999`. O que fazer?",
        answer:
          "Perguntar o que significa. Costuma marcar ignorado ou não se aplica; converta para vazio, registre quantos eram e confira se algum é um número real antes de calcular.",
      },
    ],
  }),

  defineTopic("an-nome-de-cinco-jeitos", {
    summary:
      "Juntar grafias diferentes da mesma coisa por uma tabela de equivalência que se lê, se data e se revisa, sem alterar o que veio na origem.",
    why: "“Furadeira de impacto”, “furad. impacto”, “FURADEIRA DE IMPACTO ” e “furadeira c/ impacto” são uma ferramenta para quem lê e quatro para o programa. A contagem sai dividida, a ferramenta que mais sai some do topo e ninguém percebe que o problema é de texto. Trocar na mão resolve este arquivo e não o próximo; uma tabela de correspondência resolve os dois.",
    subtopics: [
      {
        id: "an-nome-de-cinco-jeitos--distintos-com-contagem",
        text: "Liste tudo que aparece, com quantas vezes: `SELECT ferramenta, COUNT(*) AS n FROM emprestimo GROUP BY ferramenta ORDER BY ferramenta;`. A ordem alfabética põe variantes vizinhas lado a lado. Olhe também as raras, de uma ou duas linhas, que costumam ser digitação. Essa lista é a matéria-prima da tabela de equivalência; guarde-a antes de mexer em qualquer coisa",
      },
      {
        id: "an-nome-de-cinco-jeitos--espaco-acento-caixa",
        text: "O que se normaliza sem pensar: espaço nas pontas, espaços duplos, maiúscula. No SQLite, `trim` tira as pontas e `lower` baixa só as letras sem acento: `lower('ÁGUA')` devolve `Água`, e `upper('mármore')` devolve `MáRMORE`. Para nomes com acento, faça a comparação na planilha, no Python ou na tabela de equivalência. Trocar dois espaços por um com `replace` uma vez não resolve três seguidos",
      },
      {
        id: "an-nome-de-cinco-jeitos--abreviacao-e-apelido",
        text: "Abreviação, erro e apelido pedem gente. `furad.`, `furadera`, `maquina de furar` e `a amarela` são a mesma peça só se alguém que conhece o acervo disser. Regra automática que corta depois de um ponto junta `serra c.` e `serra circ.`, que são coisas distintas. Leve a lista a quem usa e anote quem respondeu. O que ninguém souber fica como `a confirmar`, e não como palpite",
      },
      {
        id: "an-nome-de-cinco-jeitos--tabela-de-equivalencia",
        text: "A tabela de equivalência tem, no mínimo: texto como veio, já sem espaços nas pontas e uma vez só cada, nome oficial, quem decidiu, quando e observação. Junte-a aos dados pelo texto aparado, use o nome oficial na conta e conte as linhas antes e depois: se subiu, há texto repetido na tabela. O original não muda, e a decisão fica registrada e reversível. Para o que não tem par na tabela, a consulta mostra o texto cru e a contagem, para você decidir",
      },
      {
        id: "an-nome-de-cinco-jeitos--maquina-sugere",
        text: "O programa pode sugerir pares: o OpenRefine agrupa textos parecidos para você confirmar, e a planilha ordenada mostra vizinhos. Semelhança de letras não é identidade: `serra` e `serrote` se parecem e são outras ferramentas; `lixadeira` e `politriz` não se parecem e, numa casa, podem ser o mesmo objeto. Trate a sugestão como lista de perguntas, e nunca aceite em bloco",
      },
      {
        id: "an-nome-de-cinco-jeitos--nome-novo",
        text: "Todo mês chega grafia nova. Uma consulta que lista o que não tem par na tabela deve voltar vazia antes de o relatório sair; se voltar com linhas, você acrescenta as correspondências e roda de novo. Guarde essa consulta junto da tabela. Melhor ainda, resolva na origem, trocando o campo livre por uma lista que só aceita os nomes oficiais, e registre quando isso começou",
      },
      {
        id: "an-nome-de-cinco-jeitos--categoria-outros",
        text: "Categoria `outros` que cresce é aviso: ou faltam correspondências, ou surgiu uma coisa nova que merece nome. Liste o que caiu ali a cada mês com contagem. Se passar a ser um dos maiores grupos, o relatório está escondendo a notícia. Não jogue o não reconhecido em `outros` por padrão: mantenha-o em `sem classificação`, à vista, até alguém decidir",
      },
      {
        id: "an-nome-de-cinco-jeitos--duas-coisas",
        text: "Às vezes dois nomes são duas coisas, ou um nome são duas. `Escada` na Barra pode ser de 3 metros e na Ilha de 6, com multas diferentes; `betoneira` 1 e 2 são unidades distintas. Antes de fundir, pergunte se a resposta ao negócio mudaria separando. Fundir é fácil de desfazer numa tabela de equivalência e impossível depois de sobrescrever o dado",
      },
    ],
    tools: [
      "Uma planilha para a tabela de equivalência",
      "OpenRefine, para sugerir grupos parecidos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenRefine: editar células e agrupar parecidos",
        url: "https://openrefine.org/docs/manual/cellediting",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: filtrar intervalos de células",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/guide/database_filter.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "pandas: juntar tabelas por uma chave",
        url: "https://pandas.pydata.org/docs/user_guide/merging.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que proponha grupos com grau de dúvida e trate cada grupo incerto como pergunta para quem conhece as coisas. Ele sugere, você e o dono do acervo decidem.",
      prompt:
        "Esta é uma lista inventada de grafias de ferramentas com a contagem de cada uma: [cole]. Proponha grupos e, para cada grupo, diga se é certeza (só espaço, maiúscula ou acento), provável ou incerto, e que pergunta eu faria a quem cuida do acervo para decidir os incertos. Nunca funda dois nomes que possam ser modelos ou tamanhos diferentes. Entregue como tabela: texto original, nome oficial proposto, certeza, pergunta. Liste também o que você não tem como saber por não conhecer o acervo.",
    },
    challenge:
      "Gere uma lista de 60 lançamentos com quinze grafias de seis ferramentas, incluindo duas que parecem iguais e não são. Construa a tabela de equivalência, conte antes e depois, e crie a verificação que acusa um nome sem correspondência. Explique uma decisão que outra pessoa poderia tomar diferente.",
    mastery: [
      "Levanta todas as grafias com contagem antes de alterar algo",
      "Normaliza espaço e caixa sabendo os limites do SQLite com acento",
      "Mantém uma tabela de equivalência com responsável e data",
      "Detecta grafia nova antes de o relatório sair",
    ],
    selfCheck: [
      {
        question: "Por que não usar localizar e substituir nas células originais?",
        answer:
          "Porque apaga o que veio, não deixa registro de quem decidiu e não vale para o próximo arquivo. Uma tabela de equivalência preserva o original, é reaplicável e pode ser revista.",
      },
      {
        question: "Uma busca por `lower(nome) = 'água'` não acha `ÁGUA` no SQLite. Por quê?",
        answer:
          "Porque o `lower` do SQLite, sem extensão, só converte letras sem acento; o `Á` permanece maiúsculo. Padronize fora do banco ou pela tabela de equivalência.",
      },
    ],
  }),

  defineTopic("an-registro-repetido", {
    summary:
      "Decidir, antes de apagar, o que torna duas linhas a mesma coisa; escolher a versão que fica com um critério escrito e informar quantas saíram.",
    why: "O arquivo da casa Barra foi enviado duas vezes. Também há um sócio cadastrado com e-mail novo e antigo e duas saídas de escada no mesmo dia para a mesma pessoa, porque ela levou duas. Tirar repetidos sem regra resolve o primeiro caso, ignora o segundo e apaga o terceiro, que era movimento de verdade. Errar para os dois lados custa: um conta demais, o outro apaga o que aconteceu.",
    subtopics: [
      {
        id: "an-registro-repetido--identica-ou-pessoa-repetida",
        text: "Há dois problemas com o mesmo nome. Linha idêntica: todas as colunas iguais, típico de arquivo colado duas vezes. Pessoa repetida: mesmo sócio com cadastros parecidos (e-mail diferente, grafia do nome). O primeiro se acha agrupando todas as colunas e filtrando `HAVING COUNT(*) > 1`; o segundo pede uma regra de identidade, que é uma decisão, e não um comando. Separe os dois antes de agir",
      },
      {
        id: "an-registro-repetido--o-que-e-a-mesma-coisa",
        text: "Defina a chave de igualdade em palavras: “é o mesmo empréstimo se casa, ferramenta, sócio e horário de saída coincidem”. Cada coluna a menos na chave junta mais linhas; cada uma a mais junta menos. Teste a chave listando os grupos com mais de uma linha e lendo alguns. Nome sozinho não identifica pessoa; documento, quando há, ajuda, mas não é infalível. Impedir a repetição ao gravar é assunto de `bd-chave-e-identidade`",
      },
      {
        id: "an-registro-repetido--duas-que-sao-duas",
        text: "Duas linhas iguais podem ser dois fatos. Duas escadas, mesma pessoa, mesmo dia: se cada unidade tem número, a chave deve incluí-lo. Se o registro não separa unidades, o dado não tem como dizer se foram duas retiradas ou uma digitada duas vezes. Pergunte a quem registra e olhe o estoque: com uma escada só na casa, duas saídas simultâneas são repetição; com três, pode ser verdade",
      },
      {
        id: "an-registro-repetido--versao-mais-recente",
        text: "Cadastro com versões: fica a mais recente, com desempate escrito. `SELECT * FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY documento ORDER BY mudou DESC, id DESC) AS r FROM cadastro) WHERE r = 1 OR TRIM(COALESCE(documento, '')) = '';`. O `OR` mantém quem não tem documento, seja `NULL` ou texto vazio, e que de outro modo seria fundido numa linha só, já que todos os vazios caem na mesma partição. O desempate por `id` torna o resultado igual a cada execução. Antes, liste os documentos que mais se repetem: um `não informado` ou `000` também funde todo mundo",
      },
      {
        id: "an-registro-repetido--juntar-o-melhor",
        text: "A versão mais nova nem sempre é a mais completa: o telefone está no cadastro antigo e o e-mail no novo. Dá para montar um registro pegando, campo a campo, o último preenchido, e anotando de qual versão veio cada um. Só faça isso se tiver certeza de que são a mesma pessoa; juntar duas pessoas é pior que manter duas fichas, porque mistura informação e não se desfaz sem o original",
      },
      {
        id: "an-registro-repetido--o-que-se-perde",
        text: "Meça o que tirar. Antes e depois: contagem de linhas, soma de multas, número de sócios. Se a soma cai muito, você tirou movimento. `SELECT DISTINCT` no resultado esconde o problema, porque elimina linhas iguais sem dizer quantas e sem olhar a causa. Uma linha eliminada continua guardada numa tabela de descartes, com o motivo, para quem quiser conferir ou reverter",
      },
      {
        id: "an-registro-repetido--quantas-sairam",
        text: "Relate: “1.240 linhas recebidas; 62 idênticas removidas; 9 cadastros unidos em 4 pessoas; 3 pares em dúvida mantidos”. As contas têm de fechar entre si e com o total de saída. Mostre alguns exemplos de cada caso, sem nomes. O número de repetidos é também uma informação sobre o processo: um salto de um mês para outro indica envio duplicado",
      },
      {
        id: "an-registro-repetido--de-onde-vem",
        text: "Pergunte por que repete. Arquivo mandado de novo, formulário sem trava, sincronização que reenvia, pessoa que cadastra quem não achou pela busca. Cada origem pede um remédio diferente, e tratar o sintoma no arquivo para sempre é trabalho sem fim. Leve à pessoa responsável um exemplo concreto e a contagem. A limpeza do mês conserta os dados; a mudança na origem acaba com o problema",
      },
    ],
    tools: ["SQL do site, SQLite ou DuckDB na máquina", "Uma tabela de descartes com motivo"],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: funções de janela, como `ROW_NUMBER`",
        url: "https://www.sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: rótulos repetidos e como tratá-los",
        url: "https://pandas.pydata.org/docs/user_guide/duplicates.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Data Carpentry: controle de qualidade em planilha",
        url: "https://datacarpentry.github.io/spreadsheet-ecology-lesson/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente pares difíceis, que só o contexto resolve, e exercite a decisão. Depois peça a regra em consulta e teste se ela respeita as suas decisões. Anote em que você discordou dele.",
      prompt:
        "Crie oito pares de registros inventados de sócios e empréstimos: alguns são a mesma coisa digitada duas vezes, outros são fatos diferentes que parecem iguais, outros não dá para saber. Não diga qual é qual. Depois que eu classificar cada par e justificar, comente onde a minha chave de igualdade falharia e escreva a consulta SQLite que aplica a chave que eu escolhi, mantendo os duvidosos separados numa lista. Diga também o que eu perderia se trocasse a chave por uma mais estreita.",
    },
    challenge:
      "Numa tabela inventada com arquivo colado duas vezes, três pessoas com cadastros duplicados e dois empréstimos legítimos iguais, escreva a regra de igualdade, rode a remoção, guarde os descartados com o motivo e feche as contas. Depois use uma regra errada de propósito e mostre quanto ela apagaria.",
    mastery: [
      "Escreve a chave de igualdade em palavras antes de remover",
      "Escolhe a versão que fica por critério e desempate explícitos",
      "Guarda o que saiu e fecha a conta de linhas",
      "Mostra o efeito de uma regra errada nos dois sentidos",
    ],
    selfCheck: [
      {
        question: "Duas linhas idênticas de retirada de escada. Posso apagar uma?",
        answer:
          "Depende: se a escada tem número próprio e o registro não traz, pode haver duas unidades. Confira o estoque da casa e pergunte; se não der para saber, mantenha e registre a dúvida.",
      },
      {
        question:
          "Por que todos os cadastros sem documento viram um só numa partição por documento?",
        answer:
          "Porque os valores vazios caem na mesma partição, como um grupo. A regra precisa tratar o vazio à parte, por exemplo mantendo essas linhas todas ou usando outra chave.",
      },
    ],
  }),

  defineTopic("an-valor-estranho", {
    summary:
      "Separar valor impossível, improvável e apenas raro; usar os quartis como alerta, olhar a linha inteira e calcular com e sem antes de decidir o que fazer.",
    why: "Noventa e cinco dias fora pode ser um erro de digitação ou a ferramenta que a rede está procurando. Apagar o número deixa a média bonita e perde o caso que interessava; mantê-lo sem olhar faz um dado errado puxar todo o resultado. A decisão pede saber de onde veio aquele número, e não só o quanto ele destoa.",
    subtopics: [
      {
        id: "an-valor-estranho--impossivel-improvavel-raro",
        text: "Três categorias. Impossível: devolução antes da saída, dias negativos, 30 de fevereiro. Improvável: 500 dias fora numa rede que existe há um ano. Raro: 95 dias, que acontece. O impossível se corrige na origem ou sai, com registro; o improvável se investiga; o raro fica e é explicado. A fronteira entre improvável e raro vem do conhecimento do assunto, e não de uma fórmula",
      },
      {
        id: "an-valor-estranho--unidade-e-virgula",
        text: "Erros comuns de digitar ou importar: metros no lugar de centímetros, vírgula engolida (`1,5` virou `15`), zero a mais, dia e mês trocados. O sintoma é um valor cem ou dez vezes maior que os vizinhos, ou um grupo inteiro deslocado. Compare com o mês anterior e com a mesma casa. Se várias linhas do mesmo dia ou da mesma pessoa estão deslocadas, o problema é de origem",
      },
      {
        id: "an-valor-estranho--quartis",
        text: "Uma regra que acompanha o gráfico de caixa: calcule o primeiro e o terceiro quartil (o valor abaixo do qual estão um quarto e três quartos dos dados), a distância entre eles, e marque o que passar de 1,5 vez essa distância abaixo do primeiro ou acima do terceiro. Com os dias 1, 2, 3, 3, 4, 4, 5, 6, 7, 7, 8, 9 e 95, os quartis são 3 e 7 pelo `QUARTIL` da planilha, e o limite de cima fica em 13",
      },
      {
        id: "an-valor-estranho--o-que-a-regra-nao-sabe",
        text: "A regra não sabe nada do caso. Com dados assimétricos, como dias fora (muitos curtos e alguns longos), ela marca muita coisa que é normal; com poucos dados, os quartis dançam. O limite de 1,5 é convenção de quem desenhou o gráfico de caixa. Use-o para listar o que olhar, e não para apagar. Um valor dentro do limite também pode estar errado",
      },
      {
        id: "an-valor-estranho--a-linha-inteira",
        text: "Olhe a linha toda antes de julgar o número: quem, onde, que ferramenta, quando, quem registrou. 95 dias numa betoneira de obra emprestada para um mutirão é diferente de 95 dias numa trena. Outra pista: a mesma casa com vários valores estranhos na mesma semana. A comparação é com o que é parecido, e não com a tabela inteira",
      },
      {
        id: "an-valor-estranho--perguntar-antes",
        text: "Pergunte antes de tirar. Quem registrou lembra; o caderno de papel pode confirmar; o sócio pode ter avisado por mensagem. Anote a resposta e a data dela ao lado da linha. Se ninguém souber, diga isso: “valor sem confirmação”. Corrigir de cabeça, mudando 95 para 9 porque “deve ser”, é inventar dado; guarde o original e a correção em colunas diferentes",
      },
      {
        id: "an-valor-estranho--com-e-sem",
        text: "Calcule com e sem. Com os treze valores acima, a média é 11,8 dias com o 95 e 4,9 sem ele; a mediana (o valor do meio) é 5 com ele e 4,5 sem. Se as duas versões levam à mesma decisão, diga e siga; se levam a decisões diferentes, o relatório mostra as duas e explica o caso. Escolher em silêncio a versão que agrada é um erro caro para quem assina",
      },
      {
        id: "an-valor-estranho--o-raro-e-o-assunto",
        text: "Às vezes o valor raro é a pergunta. A direção quer saber de ferramentas que somem: os 95 dias são a resposta, e tirá-los como estranhos apaga o problema. Marque em uma coluna (`situacao_do_valor`: confirmado, suspeito, erro) em vez de excluir. Assim a mesma tabela serve ao cálculo do comportamento típico, filtrando os marcados, e à lista de casos a tratar, olhando só eles",
      },
    ],
    tools: [
      "Planilha, com `QUARTIL`, `MED` e `MÉDIA`",
      "Acesso a quem registrou ou ao caderno original",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NIST: detecção de valores atípicos",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: o gráfico de caixa e suas cercas",
        url: "https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: validação do conteúdo de células",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/guide/validity.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente um valor suspeito com a linha inteira e peça hipóteses concorrentes, cada uma com o que a confirmaria. Não aceite a hipótese que só soa bem. Uma por uma, sem pressa.",
      prompt:
        "Nesta linha inventada de um registro de empréstimo, o valor [qual] parece estranho: [cole a linha e cinco linhas vizinhas, sem dado pessoal]. Liste hipóteses (erro de unidade, de digitação, data trocada, caso raro legítimo, problema de sistema), ordene por plausibilidade e, para cada uma, diga que documento ou pergunta confirmaria. Não sugira corrigir o número sem essa confirmação. Depois diga como eu informaria o valor não confirmado no relatório.",
    },
    challenge:
      "Numa série inventada de 40 durações, plante um valor impossível, um erro de vírgula e um raro verdadeiro. Marque-os com a regra dos quartis, explique quais a regra pegou e quais deixou passar, e apresente média e mediana com e sem cada um. Termine dizendo o que perguntaria, e a quem, para os dois que não dá para resolver sozinho.",
    mastery: [
      "Classifica um valor como impossível, improvável ou raro, com argumento",
      "Aplica a cerca pelos quartis e diz o que ela não sabe",
      "Investiga a linha e confirma antes de corrigir",
      "Apresenta o resultado com e sem o valor quando a decisão depende dele",
    ],
    selfCheck: [
      {
        question: "Um valor passa da cerca dos quartis. Devo excluí-lo?",
        answer:
          "Não por isso. A cerca só indica o que olhar. Verifique a linha, pergunte a quem registrou e exclua apenas o que se provar errado ou impossível, registrando o que foi feito.",
      },
      {
        question: "Por que guardar o valor original ao corrigir?",
        answer:
          "Para que a correção possa ser conferida ou desfeita e para distinguir dado registrado de dado ajustado. Sem o original, uma correção errada passa a ser o dado.",
      },
    ],
  }),

  defineTopic("an-diario-de-limpeza", {
    summary:
      "Registrar cada passo da limpeza com motivo, quantidade de linhas e efeito, preservar o original e conseguir refazer do zero o mesmo resultado.",
    why: "Três semanas depois, alguém pergunta por que o total caiu de 248 para 227 empréstimos. Sem registro, a resposta é uma lembrança. Com um diário, cada linha que saiu tem um motivo, cada motivo tem uma contagem, e quem discordar de uma decisão pode refazer só aquela. Limpar sem deixar rastro é mudar o dado e chamar de organização.",
    subtopics: [
      {
        id: "an-diario-de-limpeza--original-intocado",
        text: "O original fica numa pasta própria, com nome, data e soma de verificação, e ninguém o abre para editar. Toda limpeza lê dele e escreve em outro arquivo. Se precisar abrir no programa de planilha, abra uma cópia, porque salvar pode trocar datas, apagar zeros à esquerda e mudar a codificação sem avisar. Quando chegar uma versão nova, ela entra como arquivo novo, ao lado",
      },
      {
        id: "an-diario-de-limpeza--passo-motivo-contagem",
        text: "Cada passo tem quatro campos: o que foi feito, por quê, quantas linhas afetou e quanto mudou o resultado. “Removidas 6 linhas de teste (casa `TESTE`); total de multas não muda.” “Unidos 11 envios repetidos; 11 empréstimos a menos.” “Excluídas 4 datas impossíveis (volta antes da saída), em confirmação.” Uma linha por passo, numa tabela ou num arquivo de texto ao lado do resultado",
      },
      {
        id: "an-diario-de-limpeza--ordem",
        text: "A ordem importa. Padronizar a grafia antes de tirar repetidos acha mais pares do que depois; filtrar por período antes de corrigir datas trocadas pode jogar fora o que era do período. Escreva a ordem e não a mude sem anotar. Para saber se dois passos comutam, rode nas duas ordens e compare as contagens. Se diferirem, o diário precisa dizer por que essa foi a escolhida",
      },
      {
        id: "an-diario-de-limpeza--contas-que-fecham",
        text: "As contas fecham: linhas de entrada menos as removidas menos as unidas igual às de saída. No exemplo, 248 − 6 − 11 − 4 = 227. Faça o mesmo com uma soma, como o total de multas. Se sobrar ou faltar, há um passo não registrado. Coloque essa conferência como célula ou consulta que mostra a diferença, e não siga adiante enquanto não for zero",
      },
      {
        id: "an-diario-de-limpeza--decisao-discutivel",
        text: "Marque as decisões que outra pessoa poderia tomar diferente: tirar quem não tinha data, tratar `999` como vazio, unir duas grafias. Ao lado de cada uma, escreva o que aconteceria com a escolha contrária. Se uma delas muda a conclusão, ela sobe para o relatório. Um diário que só tem certezas é um diário que não mostrou onde houve julgamento",
      },
      {
        id: "an-diario-de-limpeza--refazer-do-zero",
        text: "O teste: apague o resultado e gere de novo a partir do original seguindo só o diário. O arquivo final tem as mesmas linhas e a mesma soma? Se o passo foi feito à mão, na planilha, o diário precisa dizer célula e critério; melhor ainda é passar o passo para uma consulta ou um programa. O que não se consegue repetir não está registrado, mesmo que esteja escrito",
      },
      {
        id: "an-diario-de-limpeza--o-que-fica-fora",
        text: "O que saiu não desaparece: fica numa tabela de descartes, com o número da linha original, o motivo e o passo. Assim alguém pode reintroduzir um caso confirmado depois sem refazer tudo. A tabela também é útil para quem cuida da origem, porque mostra de onde vêm os problemas. Descartes com dado pessoal seguem as mesmas regras de acesso e prazo que o restante",
      },
      {
        id: "an-diario-de-limpeza--paragrafo-no-relatorio",
        text: "No relatório, um parágrafo curto: de que arquivo vieram os dados, quantas linhas entraram, o que saiu e por quê, quantas ficaram e a decisão que mais pesa no resultado. “Dos 248 registros de março, 21 foram retirados (6 de teste, 11 repetidos, 4 com datas impossíveis); os 4 aguardam confirmação da casa Barra.” Quem quiser o detalhe abre o diário",
      },
    ],
    tools: [
      "Planilha ou arquivo de texto para o diário",
      "SQL ou um programa, para os passos que se repetem",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "The Turing Way: pesquisa que se refaz",
        url: "https://book.the-turing-way.org/reproducible-research/reproducible-research/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Data Carpentry: dado bruto e dado trabalhado",
        url: "https://datacarpentry.github.io/spreadsheet-ecology-lesson/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "The AQuA Book: registrar o que foi feito",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole o seu diário e peça ao assistente que tente refazer os passos só com o texto. Onde ele precisar supor algo, o diário está incompleto. Faça o mesmo pedido a um colega, se houver um.",
      prompt:
        "Aqui está o diário de limpeza de uma tabela inventada, sem dado pessoal: [cole]. Finja que precisa reproduzir o resultado só com ele e o arquivo original. Aponte cada passo em que você teria de adivinhar (critério, ordem, coluna, valor), verifique se as contagens fecham e diga qual decisão mereceria uma análise com a escolha contrária. Não reescreva o diário sem me perguntar o que falta. Se uma contagem não bater, mostre a conta que você fez e não preencha a lacuna com suposição.",
    },
    challenge:
      "Limpe um arquivo inventado ou um dado aberto sem pessoas, registrando cada passo em um diário com contagens. Entregue o original, o diário, os descartes e o resultado a outra pessoa, que deve refazer o resultado sem sua ajuda. Anote os pontos em que ela travou e corrija o diário.",
    mastery: [
      "Mantém o original intacto e gera o resultado a partir dele",
      "Registra motivo e quantidade em cada passo, na ordem",
      "Fecha as contas de entrada, saída e descartes",
      "Faz outra pessoa refazer o resultado só pelo diário",
    ],
    selfCheck: [
      {
        question:
          "248 linhas viraram 227, mas o diário soma 19 removidas. O que fazer antes de publicar?",
        answer:
          "Achar as duas que faltam. A diferença indica passo não registrado ou contagem errada; compare as chaves do original com as do resultado e com os descartes até fechar em zero.",
      },
      {
        question: "Por que registrar as decisões que poderiam ser diferentes?",
        answer:
          "Porque é onde o resultado depende de julgamento. Quem lê pode avaliar, refazer com outra escolha e ver se a conclusão se mantém, em vez de receber um número sem saber o que o moldou.",
      },
    ],
  }),
];
