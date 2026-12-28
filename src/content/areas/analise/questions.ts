import type { InterviewQuestion } from "@/domain/content";

// Primeiro parágrafo: a resposta de um minuto. Segundo: como decidir e o que faria mudar de ideia.
// A rede de casas de ferramentas e todos os números são inventados.
export const QUESTIONS: InterviewQuestion[] = [
  // ------------------------------------------------------------ an-pergunta-e-numero
  {
    id: "an-q-quantos-atrasam",
    category: "an-pergunta-e-numero",
    level: "junior",
    question:
      "A direção pergunta “quantos empréstimos atrasaram em março?”. Você tem a tabela na mão. O que faz antes de contar?",
    answer: [
      "Fecho três pontos: se quem ainda não devolveu e já venceu conta como atraso, se devolver no dia do prazo conta, e se o mês é o da saída, o do prazo ou o da devolução. Com 16 devolvidos, 5 depois do prazo, e 2 fora já vencidos, um há quatro dias e outro há um, “atrasado” pode dar 5 em 16 ou 7 em 18, e 4 em 18 se só contar quem passou mais de dois dias.",
      "Decido pela ação que vem depois: para cobrar, interessa quem está fora e vencido; para rever o prazo, como foram as devoluções. Se a direção não souber dizer o que fará, entrego os dois números com o nome de cada um e peço que escolham um para acompanhar.",
    ],
    followUps: ["Como você registraria a definição escolhida para o mês que vem sair igual?"],
    topicIds: ["an-pergunta-que-se-responde", "an-ficha-do-indicador"],
  },
  {
    id: "an-q-me-mostra-que-esta-pior",
    category: "an-pergunta-e-numero",
    level: "junior",
    question:
      "A gerente pede: “me mostra que a casa Barra está pior que as outras”. Como você responde ao pedido?",
    answer: [
      "Troco o pedido por uma pergunta que admite um não: “a Barra está pior?”. Pergunto pior em quê, em que período e contra quem, e combino antes qual resultado faria dizer que não está.",
      "Depois comparo por taxa, com as contagens ao lado, porque casa grande tem mais de tudo. Se a diferença couber no que o acaso faz com bases daquele tamanho, digo que os dados não separam as casas. Mudo de posição se a diferença se repetir por vários meses na mesma medida combinada.",
    ],
    followUps: ["E se ela insistir em escolher o período em que a Barra aparece pior?"],
    topicIds: ["an-pergunta-que-se-responde", "an-comparar-tamanhos-diferentes"],
  },
  {
    id: "an-q-dado-nao-existe",
    category: "an-pergunta-e-numero",
    level: "pleno",
    question:
      "Pedem quantas pessoas deixaram de pedir furadeira porque sabiam que não haveria. Ninguém registra isso. O que você entrega?",
    answer: [
      "Digo com clareza que o registro não alcança: quem não pediu não vira linha. Entrego o que dá hoje, como pedidos recusados e dias sem unidade disponível, avisando que esse número só tem quem chegou a pedir.",
      "Ofereço dois caminhos com custo: passar a anotar a procura no balcão, ou perguntar a sócios que pararam. Escolho conforme o que a resposta mudaria. Se a compra já se justifica só com as recusas registradas, não vale montar coleta nova.",
    ],
    followUps: ["Como você escreveria o limite na própria resposta, em uma frase?"],
    topicIds: ["an-o-que-faz-quem-analisa", "an-receber-um-pedido", "an-amostra-e-ausentes"],
  },
  {
    id: "an-q-porcentagem-da-manchete",
    category: "an-pergunta-e-numero",
    level: "junior",
    question:
      "Um relatório diz: “a recusa subiu 2,5%”. Foi de 5% para 7,5%. O que há de errado e como você reescreve?",
    answer: [
      "A diferença é de 2,5 pontos percentuais. Em relação ao que era, a recusa cresceu 50%. Escrever “subiu 2,5%” faria o leitor entender que foi para 5,125%.",
      "Reescrevo dizendo de onde para onde e com as quantidades: de 12 em 240 pedidos para 18 em 240. Escolho ponto percentual quando a conversa é sobre a taxa em si e variação relativa quando é sobre quanto cresceu o problema, sempre com a base à vista, porque 6 pedidos a mais podem não mudar decisão nenhuma.",
    ],
    followUps: ["Se a base fosse de 40 pedidos em vez de 240, o que mudaria no texto?"],
    topicIds: ["an-porcentagem-sem-tropeco", "an-primeira-resposta-escrita"],
  },
  {
    id: "an-q-pedido-que-nao-muda-nada",
    category: "an-pergunta-e-numero",
    level: "pleno",
    question:
      "Alguém pede uma análise de duas semanas sobre o horário de devolução. Ao perguntar o que fará com o resultado, ouve “é bom saber”. Como segue?",
    answer: [
      "Procuro a decisão escondida: pergunto o que faria se as devoluções se concentrassem no sábado, e se estivessem espalhadas. Se as duas respostas forem iguais, digo que a conta não vai mudar nada agora e proponho a versão barata, de uma hora, ou deixar na fila com o motivo à vista.",
      "Não recuso em silêncio. Passo à frente o que tem decisão e data. Mudo de ideia se surgir uma escolha real, como abrir mais um dia, e aí combino prazo e precisão com quem decide.",
    ],
    followUps: ["Que colunas teria a fila em que esse pedido fica esperando?"],
    topicIds: ["an-receber-um-pedido", "an-pergunta-que-se-responde"],
  },

  // ------------------------------------------------------------ an-planilha-na-mesa
  {
    id: "an-q-soma-que-nao-fecha",
    category: "an-planilha-na-mesa",
    level: "junior",
    question:
      "A aba de saída mostra Centro 18, Barra 11 e Ilha 6 empréstimos, total 40. A soma das casas dá 35. Por onde você começa?",
    answer: [
      "Faltam 5 linhas que o total enxerga e os critérios não. Listo os valores distintos da coluna de casa: costuma haver “Ilha ” com espaço, “Barra 2” ou uma casa que ninguém pôs no resumo. Também olho se há célula vazia.",
      "Conserto na origem ou numa tabela de equivalência, nunca somando o que falta à mão. E deixo uma célula com a diferença entre as duas contas, que deve ser zero antes de o número sair. Se a sobra fosse para o outro lado, procuraria critério com curinga ou linha de subtotal no meio dos dados.",
    ],
    followUps: ["Que validação impediria a grafia nova de entrar no mês que vem?"],
    topicIds: ["an-conta-com-condicao", "an-achar-o-erro-na-planilha"],
  },
  {
    id: "an-q-arquivo-abre-errado",
    category: "an-planilha-na-mesa",
    level: "junior",
    question:
      "Um `.csv` de outra casa abre na planilha com os códigos `007` virados em 7 e as datas com o mês trocado em parte das linhas. O que você faz?",
    answer: [
      "Fecho sem salvar e importo de novo a partir do original, declarando o tipo de cada coluna: código como texto e data com a ordem certa. Depois de salvo não dá para saber quantos zeros havia.",
      "Para descobrir a ordem da data, procuro um dia 13 ou maior. Confiro com quem mandou o número de linhas, uma soma e a primeira e a última data. Se todos os dias forem até 12, não adivinho: peço o formato ano, mês e dia, ou que confirmem um caso que conhecem.",
    ],
    followUps: ["O que você anotaria para a importação do mês que vem sair igual?"],
    topicIds: ["an-abrir-arquivo-de-fora"],
  },
  {
    id: "an-q-busca-traz-o-valor-velho",
    category: "an-planilha-na-mesa",
    level: "junior",
    question:
      "A multa trazida do catálogo por `PROCX` está desatualizada numa ferramenta só, e a fórmula está igual às outras. Qual é a suspeita?",
    answer: [
      "O código provavelmente está duas vezes no catálogo: a busca devolve o primeiro que acha de cima para baixo e não avisa que havia outro. Confirmo com `CONT.SE` do código sobre a coluna de códigos.",
      "Não basta apagar a linha de cima. Pergunto qual valor vale e desde quando, porque os meses fechados podem ter usado o antigo de propósito. Se houver histórico de preço, o desenho muda: a busca passa a considerar a data, ou o catálogo guarda só o vigente e o histórico fica em outra aba.",
    ],
    followUps: [
      "E se a busca devolvesse “não cadastrado” para um código que está visível no catálogo?",
    ],
    topicIds: ["an-buscar-em-outra-aba"],
  },
  {
    id: "an-q-planilha-herdada",
    category: "an-planilha-na-mesa",
    level: "pleno",
    question:
      "Você herda uma planilha de multas em que alguém escreveu `=SE(C2>7;(C2-7)*1,5;0)` em 200 linhas. A multa vai mudar. O que propõe?",
    answer: [
      "Prazo e valor vão para células rotuladas numa aba de regras, e a fórmula passa a apontar para elas com `$`. Antes de trocar, guardo o total atual, para provar que a mudança de estrutura não mudou o número.",
      "Procuro cópias com valor diferente e números digitados no lugar de fórmula. Se achar linhas que fogem, pergunto se são exceção combinada antes de padronizar. Só então altero o valor e mostro o antes e o depois. Se a regra nova valer só dali em diante, preciso de uma data de vigência, e não de uma célula só.",
    ],
    followUps: ["Como testaria que nenhuma linha ficou fora da regra nova?"],
    topicIds: ["an-planilha-que-outro-abre", "an-planilha-que-calcula"],
  },

  // ------------------------------------------------------------ an-sql-ao-vivo
  {
    id: "an-q-taxa-deu-zero",
    category: "an-sql-ao-vivo",
    level: "junior",
    question:
      "A consulta `SELECT casa, SUM(atrasado) / COUNT(*) FROM situacao GROUP BY casa` devolve 0 em todas as casas, e você sabe que há atraso. Por quê?",
    answer: [
      "No SQLite e no PostgreSQL, divisão de inteiros corta a parte decimal: 2 dividido por 4 dá 0. Escrevo `1.0 * SUM(atrasado) / COUNT(*)` ou uso `AVG`.",
      "Aproveito para olhar o universo. Se `atrasado` vem vazio para prazo que ainda não venceu, `COUNT(*)` põe essas linhas embaixo e a taxa sai menor que a real. Decido entre `COUNT(atrasado)` e um `WHERE` explícito conforme a definição combinada, e mostro as duas contagens ao lado.",
    ],
    followUps: ["O que acontece com uma casa que não tem nenhum prazo vencido?"],
    topicIds: ["an-fracao-em-sql"],
  },
  {
    id: "an-q-casa-mais-pontual",
    category: "an-sql-ao-vivo",
    level: "pleno",
    question:
      "A consulta de atraso tem `WHERE voltou IS NOT NULL`, e a casa com mais ferramentas sumidas aparece como a mais pontual. Explique e conserte.",
    answer: [
      "O filtro tirou dos dois lados da divisão quem não devolveu, que é justamente o pior caso. O `WHERE` deve definir o universo, como prazo já vencido, e a condição de atraso entra dentro da conta: sem volta ou volta depois do prazo.",
      "Há redes que calculam a taxa só sobre devolvidos, e isso é aceitável se os vencidos ainda fora aparecerem como segundo número ao lado. Escolho conforme a regra da casa e escrevo no nome da coluna qual das duas é. Confiro com cinco linhas de resposta conhecida, uma de cada tipo.",
    ],
    followUps: ["Por que fixar a data de referência em vez de usar a data de hoje?"],
    topicIds: ["an-fracao-em-sql", "an-regra-num-lugar-so"],
  },
  {
    id: "an-q-socio-sem-pedido",
    category: "an-sql-ao-vivo",
    level: "junior",
    question:
      "Sua consulta devolve 40 sócios sem nenhum pedido em março, e a direção quer ligar para todos. O que você confere antes de entregar a lista?",
    answer: [
      "Se zero é mesmo zero. Quem entrou no dia 28 quase não teve março, e a casa que não mandou o caderno transforma todos os seus sócios em ausentes. Trago a data de entrada e, por casa, o último dia com pedido registrado.",
      "Depois fecho a conta: 40 mais os que pediram tem de dar o total do cadastro, e quem já saiu da rede não entra. Separo sem pedido com registro completo, recém-chegado e casa sem registro. Só o primeiro grupo recebe a ligação; se o caderno chegar, refaço.",
    ],
    followUps: ["Que outro formato de consulta responderia só “quem nunca pediu”?"],
    topicIds: ["an-quem-ficou-de-fora"],
  },
  {
    id: "an-q-multa-em-dobro",
    category: "an-sql-ao-vivo",
    level: "pleno",
    question:
      "Somando a tabela `multa` dá 9,00. Depois de juntar multa e aviso ao empréstimo, o relatório mostra 15,00. Como explica a quem não lê SQL?",
    answer: [
      "Um empréstimo tem duas multas e dois avisos, e a junção cria uma linha para cada combinação: quatro linhas, e cada multa entra duas vezes. Nenhum valor está errado na origem, a soma é que repetiu.",
      "Resumo cada lista por empréstimo antes de juntar e comparo o total com o da tabela de origem. Não uso `SUM(DISTINCT valor)`, porque duas multas legítimas de mesmo valor virariam uma. Mudaria o desenho se a pergunta fosse por aviso, e não por empréstimo.",
    ],
    followUps: ["Que célula ou consulta de conferência ficaria permanente no relatório?"],
    topicIds: ["an-quem-ficou-de-fora", "an-regra-num-lugar-so"],
  },
  {
    id: "an-q-csv-no-sqlite",
    category: "an-sql-ao-vivo",
    level: "pleno",
    question:
      "Importado um `.csv` no SQLite, `MAX(multa)` responde 9, mas há uma multa de 100. E `voltou IS NULL` não acha nenhum empréstimo em aberto. O que aconteceu?",
    answer: [
      "O `.import --csv` numa tabela nova guarda tudo como texto, e célula vazia como `''`. Em texto, “9” vem depois de “100”, e `''` não é `NULL`. Nenhum dos dois dá erro.",
      "Na minha cópia, troco `''` por `NULL` nas colunas que podem faltar e converto com `CAST` onde comparo ou calculo, depois de trocar a vírgula decimal por ponto. O DuckDB descobre tipos sozinho, mas número com vírgula também chega como texto lá se eu não avisar com `decimal_separator`. Em qualquer dos dois, confiro o tipo e o maior valor antes da primeira conta.",
    ],
    followUps: ["Que três consultas você roda logo depois de importar um arquivo novo?"],
    topicIds: ["an-da-dinamica-ao-sql", "an-perfil-da-tabela"],
  },

  // ------------------------------------------------------------ an-dado-sujo
  {
    id: "an-q-vazio-na-media",
    category: "an-dado-sujo",
    level: "junior",
    question:
      "A média de dias emprestados é 6,2, calculada sobre 5 devoluções. Há 3 linhas sem data de volta. O número pode sair assim?",
    answer: [
      "Só com o aviso ao lado: a média pula o vazio e passa a falar de outro grupo. Primeiro descubro a causa: ferramenta ainda fora, devolução não anotada ou pedido que nunca teve empréstimo.",
      "Calculo as hipóteses. Com as três ainda fora há 20, 25 e 30 dias, a média das oito vai a 13,25; se voltaram no mesmo dia sem anotação, cai para 3,9. Se a decisão é a mesma nos dois extremos, sigo com o limite dito; se muda, vou atrás das três antes de responder.",
    ],
    followUps: ["Por que preencher com a média seria pior que deixar vazio?"],
    topicIds: ["an-vazio-tem-motivo"],
  },
  {
    id: "an-q-cinco-casas-oito-nomes",
    category: "an-dado-sujo",
    level: "junior",
    question:
      "A coluna de ferramenta tem `serra`, `Serra `, `serra c.`, `serra circ.` e `serrote`. Como decide o que juntar?",
    answer: [
      "Espaço e maiúscula normalizo sem perguntar. Abreviação e apelido vão para uma tabela de equivalência com quem decidiu e quando, porque só quem conhece o acervo sabe se `serra c.` é a circular.",
      "Não aceito sugestão de semelhança em bloco: `serra` e `serrote` se parecem e são coisas diferentes. O que ninguém souber fica como “a confirmar”, à vista, e não em “outros”. Mudo uma fusão se descobrir que separar mudaria a resposta, e isso é fácil porque o original não foi escrito por cima.",
    ],
    followUps: ["Como saberá no mês que vem que apareceu uma grafia sem correspondência?"],
    topicIds: ["an-nome-de-cinco-jeitos"],
  },
  {
    id: "an-q-tabela-com-total-no-meio",
    category: "an-dado-sujo",
    level: "junior",
    question:
      "Comente esta lista exportada: `Centro, 12`, `Barra, 8`, `TOTAL, 20`, `Centro, 9`, `Barra, 11`, `TOTAL, 20`, sem coluna de mês. O que está errado?",
    answer: [
      "Há três defeitos. As linhas de total não são casos, e somar a coluna dá 80 em vez de 40. O mês sumiu, então as duas linhas de cada casa não se distinguem. E não há frase para “cada linha é um…”.",
      "Peço a exportação sem totais e com o mês em coluna. Enquanto não vem, numa cópia tiro os totais e uso-os só como conferência dos blocos. Não atribuo meses pela ordem sem confirmação: se quem exportou mudar a ordem, o relatório inverte sem aviso.",
    ],
    followUps: ["Que formato comprido você pediria, coluna por coluna?"],
    topicIds: ["an-ler-uma-tabela", "an-achar-o-erro-na-planilha"],
  },
  {
    id: "an-q-repetido-ou-dois",
    category: "an-dado-sujo",
    level: "pleno",
    question: "Duas linhas idênticas: mesma pessoa, mesma escada, mesmo horário. Você remove uma?",
    answer: [
      "Depende do que identifica um empréstimo. Se cada unidade tem número e ele não está no registro, duas escadas levadas juntas são dois fatos. Olho o estoque da casa e pergunto a quem anota.",
      "Se a casa tem uma escada só, é repetição, e guardo a removida numa tabela de descartes com o motivo. Se há três, mantenho e marco como dúvida. A decisão pesa mais quando muda o total de multas ou a compra, e então ela vai escrita no relatório.",
    ],
    followUps: ["Por que `SELECT DISTINCT` no fim não resolve?"],
    topicIds: ["an-registro-repetido", "an-diario-de-limpeza"],
  },
  {
    id: "an-q-licenca-do-conjunto",
    category: "an-dado-sujo",
    level: "pleno",
    question:
      "Você baixou um conjunto aberto sob ODbL, limpou e vai publicar só um gráfico. Há alguma obrigação?",
    answer: [
      "Há. O gráfico precisa de um aviso com a origem e a licença, e a base derivada fica sob a mesma licença mesmo quando só o gráfico é publicado: ofereço a base limpa ou o arquivo com as mudanças.",
      "Leio a licença na página do próprio conjunto, porque o rodapé do site fala do site. Se não houver licença declarada, fico em dúvida e não em permissão: cito a fonte, evito redistribuir o arquivo alterado e pergunto ao órgão. Uma confirmação escrita mudaria o que publico.",
    ],
    followUps: ["O que entra na ficha de origem antes de abrir o arquivo?"],
    topicIds: ["an-dados-abertos"],
  },

  // ------------------------------------------------------------ an-estatistica-em-portugues
  {
    id: "an-q-media-ou-mediana",
    category: "an-estatistica-em-portugues",
    level: "junior",
    question:
      "Os dias de dez empréstimos são 2, 3, 3, 4, 5, 5, 5, 6, 7 e 90. A direção quer “o tempo típico”. O que você diz?",
    answer: [
      "A média é 13 e nenhum empréstimo durou isso; a mediana é 5. Para descrever o que costuma acontecer com um empréstimo, digo 5 e conto que houve um de 90 dias.",
      "Se a conta for quantas unidades são necessárias ou o total de dias ocupados, a média serve, porque multiplicada pela quantidade devolve o total. Não apago o 90: vou saber o que foi. Se fosse erro confirmado e a linha saísse, a média cairia para cerca de 4,4 e os dois resumos quase coincidiriam.",
    ],
    followUps: ["E se a lista tivesse dois grupos, um de um dia e outro de nove?"],
    topicIds: ["an-valor-tipico", "an-valor-estranho"],
  },
  {
    id: "an-q-casa-serra-em-primeiro",
    category: "an-estatistica-em-portugues",
    level: "junior",
    question:
      "O ranking de atraso diz: Serra 0% (0 de 8), Centro 5% (40 de 800), Ilha 15% (3 de 20). A direção quer premiar a Serra. Comente.",
    answer: [
      "Com 8 devoluções, um atraso a mais levaria a Serra de 0% a cerca de 11% e a mudaria de posição. Casas pequenas vão para as pontas só por dividirem por pouco.",
      "Mostro contagem junto da taxa e proponho juntar mais meses antes de premiar. Se precisar de um corte, como não ordenar com menos de 30 devoluções, escrevo que é escolha nossa e digo quem saiu. Mudaria de opinião se, com um ano de dados, a Serra continuasse baixa numa base grande o bastante.",
    ],
    followUps: ["Que frase substituiria o ranking no relatório deste mês?"],
    topicIds: ["an-comparar-tamanhos-diferentes", "an-intervalo"],
  },
  {
    id: "an-q-total-sobe-casas-caem",
    category: "an-estatistica-em-portugues",
    level: "pleno",
    question:
      "O Centro foi de 5,0% para 4,0% de atraso, o Mirante de 30,0% para 29,0%, e o total das duas subiu de 13,3% para 20,7%. Algum número está errado?",
    answer: [
      "Não. O total é a média das casas pesada pelo movimento. Em fevereiro o Centro fez dois terços dos empréstimos; em março, o Mirante. Como o Mirante atrasa muito mais, o total subiu só por pesar mais.",
      "Qual mostrar depende da pergunta: quantos atrasos a equipe vai tratar pede o total; se as casas pioraram, as partes. Apresento as duas com contagens e pesos. Se a mistura mudou por algo que a rede decidiu, como abrir o Mirante aos sábados, o total passa a ser o que importa.",
    ],
    followUps: ["Como separaria quanto veio do desempenho e quanto da mistura?"],
    topicIds: ["an-media-que-inverte", "an-abrir-o-numero"],
  },
  {
    id: "an-q-pior-casa-melhorou",
    category: "an-estatistica-em-portugues",
    level: "pleno",
    question:
      "Fizeram um mutirão na casa com mais atraso no mês, e no mês seguinte ela melhorou. Foi o mutirão?",
    answer: [
      "Não dá para saber assim. Quem é escolhido pelo pior mês tende a voltar para perto do costume sem ninguém fazer nada. Numa simulação com cinco casas iguais e 40 empréstimos cada, a pior marcava 33% e no mês seguinte 25%.",
      "Procuro um grupo parecido que não recebeu o mutirão, nos mesmos meses, e olho a série longa da casa. Se ela já era a pior havia vários meses e caiu enquanto as outras ficaram, a explicação ganha força. Para as próximas, proponho sortear a ordem.",
    ],
    followUps: ["Por que antes e depois sozinho também mistura a estação do ano?"],
    topicIds: ["an-causa-sem-pressa", "an-quando-nao-da-para-sortear"],
  },
  {
    id: "an-q-o-que-e-o-valor-p",
    category: "an-estatistica-em-portugues",
    level: "pleno",
    question:
      "Explique a alguém da direção o que quer dizer um valor-p de 0,015 na diferença de dias de conserto entre duas casas.",
    answer: [
      "Digo: se o nome da casa não fizesse diferença nenhuma, um resultado tão grande quanto o que vimos, ou maior, apareceria em cerca de 15 de cada mil repetições. Não é a chance de a diferença ser sorte, nem a de as casas serem iguais, e não mede o tamanho dela.",
      "Por isso começo pelo tamanho: 1,9 dia, com intervalo de cerca de 0,7 a 3,1, sobre 10 consertos de cada lado. A decisão depende de 1,9 dia valer alguma ação. Se tivessem feito vinte comparações até achar essa, eu daria bem menos peso ao número.",
    ],
    followUps: ["O que escreveria se o valor-p tivesse dado 0,13 com metade dos consertos?"],
    topicIds: ["an-diferenca-ou-sorte"],
  },
  {
    id: "an-q-intervalo-95",
    category: "an-estatistica-em-portugues",
    level: "junior",
    question:
      "“6 atrasos em 20, intervalo de 95% de 15% a 52%.” Um colega lê: “há 95% de chance de a taxa verdadeira estar aí”. Você corrige como?",
    answer: [
      "O 95 descreve o método: repetindo a coleta muitas vezes e montando o intervalo do mesmo jeito, cerca de 95 em cada 100 intervalos conteriam o valor verdadeiro. Sobre este em particular ele não dá probabilidade, e o próprio Wilson cobre um pouco menos ou mais que isso conforme o caso.",
      "Na prática, escrevo “30%, e com tão poucos casos algo entre 15% e 50% é compatível com o que vimos”. Aviso que a faixa só trata do sorteio, e não de registro errado ou de gente ausente. Se a decisão muda dentro da faixa, peço mais casos.",
    ],
    followUps: ["Quanto a faixa encolhe quando a base quadruplica?"],
    topicIds: ["an-intervalo"],
  },

  // ------------------------------------------------------------ an-grafico-e-painel
  {
    id: "an-q-eixo-a-partir-de-90",
    category: "an-grafico-e-painel",
    level: "junior",
    question:
      "Um gráfico de barras compara pedidos atendidos em cada 100: Mirante 96, Ilha 92, com o eixo começando em 90. O que você aponta?",
    answer: [
      "As barras têm comprimentos 6 e 2: o Mirante parece três vezes a Ilha, e o número é cerca de 4% maior. Em barra a leitura é por comprimento, então o eixo começa no zero.",
      "Se a diferença que importa some no zero, troco a forma: pontos com eixo recortado e avisado, ou a própria diferença em barras. Também pergunto pelas bases, porque 4 pontos sobre 25 pedidos é um pedido. Aceitaria o recorte numa linha no tempo, com o primeiro valor do eixo bem rotulado.",
    ],
    followUps: ["Como mediria o exagero para mostrar a quem fez o gráfico?"],
    topicIds: ["an-eixo-e-escala"],
  },
  {
    id: "an-q-pizza-de-nove",
    category: "an-grafico-e-painel",
    level: "junior",
    question:
      "O relatório traz uma pizza com nove ferramentas, cada uma de uma cor, e a legenda ao lado. Alguém pede sua opinião.",
    answer: [
      "Comparar nove ângulos parecidos indo e voltando à legenda é trabalho demais, e várias cores se confundem, mais ainda em cinza ou para quem tem daltonismo. Barras deitadas e ordenadas, com o nome ao lado de cada uma, respondem mais depressa.",
      "Pergunto antes qual é a pergunta. Se for “a furadeira pesa mais que todo o resto?”, uma pizza de duas fatias serve. Testo as duas versões com gente que não viu o dado e fico com a que dá resposta certa em menos tempo.",
    ],
    followUps: ["Que título você daria à versão em barras?"],
    topicIds: ["an-forma-que-responde", "an-cor-e-acesso"],
  },
  {
    id: "an-q-semaforo-vermelho",
    category: "an-grafico-e-painel",
    level: "pleno",
    question:
      "O painel fica vermelho quando os pedidos atendidos da semana caem abaixo da meta de 50. Houve quatro reuniões em dez semanas. O que propõe?",
    answer: [
      "Ponho a série no gráfico com a faixa que a própria história mostra. Com os valores entre 46 e 54 e a faixa de cerca de 39 a 61, os quatro vermelhos eram variação normal: quatro reuniões sobre o acaso.",
      "Mostro número, meta e faixa juntos e destaco só o que sai da faixa, ou uma sequência longa do mesmo lado. Se a meta está acima do topo da faixa, esperar não resolve, pede mudança no trabalho. Recalculo a faixa quando houver mudança real e conhecida, não toda semana.",
    ],
    followUps: ["De onde viria uma meta que alguém consiga defender?"],
    topicIds: ["an-meta-e-faixa-normal", "an-painel-de-uma-reuniao"],
  },
  {
    id: "an-q-painel-com-numero-velho",
    category: "an-grafico-e-painel",
    level: "pleno",
    question:
      "A reunião de segunda decidiu uma compra olhando o painel. Na quarta se descobre que o dado parava dez dias antes. Como evita a repetição?",
    answer: [
      "Mostro no alto a data do último registro, lida da própria tabela, e quando o dado era esperado. Recarregar a tela não traz arquivo que não chegou. Uma conferência de linhas novas avisa se a atualização falhar em silêncio.",
      "E trato o já decidido: meço o que os dez dias mudam e aviso quem decidiu. Se mudam a compra, peço para segurar; se não, registro e sigo. O painel só volta a ser fonte de decisão depois de um teste em que eu quebre a atualização de propósito e alguém perceba.",
    ],
    followUps: ["Quem deveria receber o aviso de falha, e por qual canal?"],
    topicIds: ["an-painel-no-ar"],
  },
  {
    id: "an-q-duas-definicoes-de-ativo",
    category: "an-grafico-e-painel",
    level: "pleno",
    question:
      "Dois painéis mostram “sócios ativos”: 74 num e 135 no outro, sobre a mesma base de 200. Qual está certo?",
    answer: [
      "Os dois podem estar: um conta quem abriu a tela em 30 dias, o outro quem retirou em 180. O erro é o mesmo nome para duas contas. Escrevo a ficha de cada uma, com ação, janela, data de corte e quem fica de fora.",
      "Para escolher a principal, olho o intervalo entre usos e a decisão que o número alimenta. Se a metade das retiradas seguintes leva até quatro meses, 30 dias chama de sumido quem está no ritmo. Dou nomes diferentes às duas e, se trocar a definição, recalculo o passado.",
    ],
    followUps: ["Que número ao lado avisaria se a definição ficou frouxa?"],
    topicIds: ["an-quem-e-ativo", "an-ficha-do-indicador"],
  },

  // ------------------------------------------------------------ an-python-na-pratica
  {
    id: "an-q-taxa-zero-no-pandas",
    category: "an-python-na-pratica",
    level: "pleno",
    question:
      "O relatório em pandas saiu com 0% de atraso no mês, sem nenhum erro. Uma linha do arquivo tem `31/02/2026` como prazo. Qual a relação?",
    answer: [
      "Uma data impossível faz a leitura deixar a coluna como texto, calada. A comparação entre volta e prazo deixa de ser entre datas: pode responder `False`, trocar mês e dia ou dar erro conforme a linha.",
      "Leio como texto, converto com formato dito e `errors='coerce'` e comparo os preenchidos antes e depois, além de conferir o tipo. Se diferirem, o programa para e mostra as linhas. Só seguiria sem elas com a decisão escrita no diário, porque descartar também muda a taxa.",
    ],
    followUps: ["Por que conferir só o tipo da coluna não basta depois do `errors='coerce'`?"],
    topicIds: ["an-tabela-em-pandas", "an-relatorio-que-se-refaz"],
  },
  {
    id: "an-q-linhas-que-somem-no-groupby",
    category: "an-python-na-pratica",
    level: "junior",
    question:
      "A tabela tem 6 pedidos, mas a soma dos grupos de `df.groupby('casa')` dá 5. Onde foi o sexto?",
    answer: [
      "Está com a casa vazia: o `groupby` deixa a chave vazia fora por padrão. Com `dropna=False` ela vira um grupo. O `GROUP BY` do SQL mantém esse grupo, então as duas contas podem diferir sem nenhum erro.",
      "Sempre somo os grupos e comparo com o total de linhas. Depois decido com quem conhece o dado: mostrar como “sem casa”, corrigir na origem ou tirar, dizendo quantos foram. Se o vazio se concentra numa casa que anota pior, comparar casas fica arriscado.",
    ],
    followUps: ["Qual a diferença entre `size` e `count` nessa mesma tabela?"],
    topicIds: ["an-agrupar-e-juntar-em-pandas"],
  },
  {
    id: "an-q-juncao-que-cresce",
    category: "an-python-na-pratica",
    level: "junior",
    question:
      "Depois de um `merge` de pedidos com o cadastro de sócios, a tabela passou de 6 para 8 linhas. O que faz?",
    answer: [
      "Há sócio repetido no cadastro, e cada pedido dele entrou duas vezes. Confiro com `socio['id'].is_unique` e passo `validate='many_to_one'`, que falha em vez de multiplicar.",
      "Não uso `drop_duplicates` no resultado: resolvo no cadastro, decidindo qual versão fica e por quê. Antes de juntar, escrevo quantas linhas espero. Se a repetição for legítima, como vários pagamentos, resumo para uma linha por chave antes da junção.",
    ],
    followUps: ["Como listar os pedidos que ficaram sem sócio no cadastro?"],
    topicIds: ["an-agrupar-e-juntar-em-pandas"],
  },
  {
    id: "an-q-funciona-so-na-minha-maquina",
    category: "an-python-na-pratica",
    level: "junior",
    question:
      "Seu caderno dá o número certo na sua tela e `NameError` na do colega. Por onde procura?",
    answer: [
      "Pela ordem de execução: uma célula usa algo criado mais abaixo e só funciona porque a memória lembra. Reinicio o kernel e rodo tudo de cima para baixo até passar limpo.",
      "Depois olho o que mais prende à minha máquina: caminho fixo, pacote não anotado, versão diferente, sorteio sem semente. Se o número mudar na execução limpa, o que mandei antes pode estar errado e eu aviso quem recebeu.",
    ],
    followUps: ["O que precisa ser apagado do caderno antes de enviá-lo?"],
    topicIds: ["an-caderno-que-roda-de-novo", "an-analise-que-outro-refaz"],
  },

  // ------------------------------------------------------------ an-produto-e-experimento
  {
    id: "an-q-funil-tres-numeros",
    category: "an-produto-e-experimento",
    level: "junior",
    question:
      "Com o mesmo registro de seis pessoas, um colega acha o funil 5, 4, 4 e outro 5, 3, 1. Quem errou?",
    answer: [
      "Talvez nenhum. O primeiro conta quem teve cada evento, sem ordem; o segundo exige a ordem e a retirada em até 7 dias depois de ver. São perguntas diferentes, e o texto precisa dizer qual usou.",
      "Para saber onde as pessoas desistem, exijo ordem e prazo igual para todos, e deixo de fora quem ainda não teve a semana inteira. Informo à parte quem reservou sem ver ou retirou no balcão. Mudaria a regra se o balcão fosse o caminho principal, abrindo um funil próprio.",
    ],
    followUps: ["Por que contar pessoas distintas e não linhas?"],
    topicIds: ["an-funil", "an-evento-e-plano-de-medicao"],
  },
  {
    id: "an-q-turma-de-marco-pior",
    category: "an-produto-e-experimento",
    level: "pleno",
    question:
      "A tabela mostra: janeiro 20 sócios, 45% voltam no mês 1; fevereiro 8 sócios, 37,5%; março 30 sócios, 0%. A direção diz que março foi um fracasso. Comente.",
    answer: [
      "Março só tem o mês 0: abril não acabou. Aquele zero deveria ser vazio, porque ninguém ainda teve o mês 1 inteiro. É o defeito mais grave da tabela.",
      "Ao fechar abril, comparo mês 1 com mês 1, mostrando o tamanho de cada turma. Em 8 pessoas, uma vale 12,5 pontos, e a distância entre janeiro e fevereiro não sustenta conclusão. Se março veio de um mutirão, é outro público e digo isso antes de chamar de piora.",
    ],
    followUps: ["Como a consulta distinguiria mês vazio de mês em que ninguém voltou?"],
    topicIds: ["an-retencao-por-turma"],
  },
  {
    id: "an-q-parar-quando-ganhou",
    category: "an-produto-e-experimento",
    level: "pleno",
    question:
      "No terceiro dia de um teste planejado para 906 por grupo, o valor-p está em 0,04. Pedem para publicar já. O que responde?",
    answer: [
      "Que o plano diz quando se lê. Parar na primeira olhada boa infla o alarme falso: numa simulação sem efeito, com dez olhadas, 19,6% “ganharam”, contra 5,4% olhando só no fim.",
      "Só paro antes por dano previsto no plano, ou se um método sequencial tiver sido escolhido desde o começo. Se a pressão for real, por custo de esperar, explico o risco por escrito e quem decide assume que é uma aposta, sem chamar de resultado do experimento.",
    ],
    followUps: ["O que você faria se a fatia de uma casa parecesse muito melhor que o total?"],
    topicIds: ["an-espiar-antes-da-hora", "an-hipotese-e-desenho"],
  },
  {
    id: "an-q-gente-pouca",
    category: "an-produto-e-experimento",
    level: "pleno",
    question:
      "A rede tem 300 sócios elegíveis e quer testar um lembrete para baixar o atraso de 20% para 15%. Dá?",
    answer: [
      "Não para essa diferença. São cerca de 906 por grupo para ter 80% de chance de enxergá-la com alfa de 5%. Com 150 por grupo, a chance fica perto de 20%: o mais provável é não achar nada mesmo que o lembrete funcione.",
      "Ofereço saídas: esperar mais gente entrar, testar uma mudança maior, ou enviar a todos se for barato e sem risco, acompanhando sem chamar de prova. Muda a resposta se o efeito esperado for muito grande, da ordem de 20% para 9%.",
    ],
    followUps: ["Por que sortear por casa pioraria esse teste?"],
    topicIds: ["an-tamanho-e-prazo", "an-sorteio-e-grupos"],
  },
  {
    id: "an-q-grupos-desiguais",
    category: "an-produto-e-experimento",
    level: "pleno",
    question:
      "O plano era meio a meio e saíram 5.000 pessoas num grupo e 4.500 no outro. O atraso caiu como se esperava. Você lê o resultado?",
    answer: [
      "Não ainda. A conta da divisão, 500 dividido pela raiz de 9.500, dá cerca de 5, muito além do que o acaso faz. Algo quebrou no sorteio, no envio ou na contagem, e o que sumiu pode ter sumido de um jeito que favorece o resultado.",
      "Procuro onde as linhas se perderam, por casa, data e canal. O corte que uso para desconfiar fica escrito no plano, como 0,001, escolha nossa. Se o defeito for achado e não depender do tratamento, refaço a leitura; se não for, repito o teste.",
    ],
    followUps: ["Para que serve rodar um teste com os dois grupos tratados de forma igual?"],
    topicIds: ["an-sorteio-e-grupos", "an-ler-o-resultado"],
  },
  {
    id: "an-q-efeito-certo-e-pequeno",
    category: "an-produto-e-experimento",
    level: "pleno",
    question:
      "O teste deu queda no atraso com intervalo de 0,2 a 1,1 ponto. O plano dizia que abaixo de 5 pontos o envio não paga o trabalho. Publica?",
    answer: [
      "Não pela regra combinada: o intervalo não inclui zero, mas fica todo abaixo da menor diferença útil. Certeza de que há efeito não é o mesmo que o efeito valer a pena.",
      "Relato os dois fatos e a decisão. Se o custo do envio for muito menor do que o suposto no plano, isso é uma mudança de premissa: reabro a regra por escrito, com o motivo e quem decidiu, em vez de trocar o critério calado depois de ver o número.",
    ],
    followUps: ["Como seria o relato se o intervalo fosse de menos 4,7 a 12,7?"],
    topicIds: ["an-ler-o-resultado"],
  },

  // ------------------------------------------------------------ an-caso
  {
    id: "an-q-retiradas-cairam-ontem",
    category: "an-caso",
    level: "junior",
    question:
      "Ontem houve 33 retiradas; o mesmo dia da semana passada teve 40. Perguntam o que aconteceu. Por onde você começa?",
    answer: [
      "Pelo dado: todas as casas enviaram, até que hora vai o registro, há duplicata ou atraso? Depois definição, calendário e variação normal. Só então parto o número por casa, ferramenta e canal.",
      "Digo a ordem em voz alta antes de levantar hipótese. Se 33 já aconteceu várias vezes nas últimas semanas sem motivo, respondo que está dentro da faixa e paro. Se a casa Mirante aparece com zero quando costuma ter 8, o caso muda para falha de envio antes de qualquer explicação sobre sócios.",
    ],
    followUps: ["Como testaria a hipótese de que foi o aviso novo sobre multa?"],
    topicIds: ["an-o-numero-caiu-ontem", "an-teste-tecnico-e-caso"],
  },
  {
    id: "an-q-retencao-caiu",
    category: "an-caso",
    level: "pleno",
    question: "“A retenção caiu.” É só isso que o pedido diz. Conduza os primeiros dez minutos.",
    answer: [
      "Pergunto qual número, em que tela, desde quando e quem vai decidir o quê. Confiro se a regra de ativo, a janela ou o registro mudaram. Depois monto a tabela por turma e comparo sempre na mesma coluna de mês.",
      "Se a queda está só nas turmas novas, olho como entraram; se atinge todas na mesma data, procuro algo que mudou para todos. Escrevo cada hipótese com o teste que a derrubaria. Se as turmas não caíram e o total caiu, é mistura: entraram mais sócios de um tipo que fica menos.",
    ],
    followUps: ["O que entregaria se, ao fim do prazo, a causa não tivesse aparecido?"],
    topicIds: ["an-retencao-por-turma", "an-o-numero-caiu-ontem", "an-media-que-inverte"],
  },
  {
    id: "an-q-comprar-betoneira",
    category: "an-caso",
    level: "pleno",
    question:
      "A Barra recusou 3 pedidos de betoneira em março; a Serra, nenhum. A direção pergunta se compra mais uma. O que recomenda?",
    answer: [
      "Antes de comprar, o passo reversível: emprestar a da Serra à Barra por dois meses, com o número que dirá se funcionou, recusas por mês na Barra, e data de revisão.",
      "Escrevo o custo de errar para os dois lados e quem perde na Serra. Um mês não mostra hábito, e não ter recusa não prova que sobre máquina lá. Compraria se as recusas seguissem em 2 ou mais por mês depois do empréstimo, ou se a Serra passasse a recusar.",
    ],
    followUps: ["O que muda na recomendação se sobrar máquina custar muito mais que recusar?"],
    topicIds: ["an-da-analise-a-recomendacao", "an-relatorio-de-uma-pagina"],
  },
  {
    id: "an-q-estimar-emprestimos",
    category: "an-caso",
    level: "junior",
    question: "Sem acesso a dados, estime quantos empréstimos a rede de cinco casas faz por mês.",
    answer: [
      "Decomponho com suposições ditas: casas vezes ferramentas por casa vezes empréstimos de cada uma no mês. Com 5, 60 e 2, dá 600. A suposição que mais mexe é a última, e dou a faixa de 1 a 3, ou seja, 300 a 900.",
      "Confiro por outro caminho, como sócios ativos vezes retiradas por sócio. Se os dois discordarem muito, digo qual suposição eu verificaria primeiro e com quem. Um único registro de uma semana de uma casa já substituiria a suposição mais fraca.",
    ],
    followUps: ["Para qual decisão essa estimativa grosseira já bastaria?"],
    topicIds: ["an-teste-tecnico-e-caso"],
  },

  // ------------------------------------------------------------ an-cuidado-e-ia
  {
    id: "an-q-tabela-que-entrega",
    category: "an-cuidado-e-ia",
    level: "pleno",
    question:
      "Comente: sócios com multa por casa e faixa de idade, `Centro 12, 9, menos de 5; total 24`. O número escondido está protegido?",
    answer: [
      "Não: 24 menos 12 e 9 devolve 3. Esconder uma segunda célula só ajuda se os totais das colunas também não devolverem nada, e com total nas duas direções isso falha fácil.",
      "Prefiro juntar faixas até não sobrar célula abaixo do corte e conferir contra o que já foi publicado, porque duas versões da mesma tabela se subtraem. O mínimo de 5 é escolha da casa, e não regra oficial. Se uma versão fina já circulou, juntar depois não desfaz o vazamento, e isso precisa ser dito a quem responde pelos dados.",
    ],
    followUps: ["O que acontece se a mesma tabela acumulada sai também no mês seguinte?"],
    topicIds: ["an-grupo-pequeno"],
  },
  {
    id: "an-q-exportar-com-cpf",
    category: "an-cuidado-e-ia",
    level: "junior",
    question:
      "Para calcular atraso por casa, o sistema oferece exportar o cadastro inteiro, com CPF, telefone e observações. O que você faz?",
    answer: [
      "Exporto só o que a conta usa: um código, a casa e as datas. A finalidade fica escrita antes, e a cópia ganha data para ser apagada, inclusive do anexo, da pasta de downloads e da lixeira.",
      "Se a exportação só vier completa, peço a quem administra uma versão reduzida e, enquanto não vem, corto as colunas logo ao receber, em local restrito. A hipótese legal quem decide é o controlador: pergunto, não presumo. Havendo dado de criança, falo com quem responde pelos dados antes de usar.",
    ],
    followUps: ["Como alcançaria todas as cópias diante de um pedido de eliminação?"],
    topicIds: ["an-lei-na-analise"],
  },
  {
    id: "an-q-ia-com-a-base",
    category: "an-cuidado-e-ia",
    level: "junior",
    question:
      "Um colega quer colar a planilha de sócios num assistente para “ele achar quem atrasa mais”. O que sugere no lugar?",
    answer: [
      "Mandar o dicionário das colunas e meia dúzia de linhas inventadas com os casos difíceis, pedir a consulta e rodá-la aqui. Dado real de pessoa não vai, e trocar só o nome não torna a linha inventada.",
      "Antes de confiar, testo a consulta em dez linhas com resposta feita à mão e comparo os nomes de coluna e os filtros com a definição. Um assistente embutido e aprovado pela organização muda o que pode ser lido, mas não muda a conferência.",
    ],
    followUps: ["Que linha inventada acusaria o erro no dia do prazo?"],
    topicIds: ["an-ia-como-ajudante", "an-conferir-a-ia"],
  },
  {
    id: "an-q-ia-taxa-bonita",
    category: "an-cuidado-e-ia",
    level: "pleno",
    question:
      "O assistente devolve “atraso de 23% em março, puxado pela multa nova”. O número parece razoável. Como decide se usa?",
    answer: [
      "Peço a consulta e leio o que está embaixo da divisão. Com 30 empréstimos, 20 devolvidos com 5 atrasos e 2 dos 10 fora já vencidos, dá para escrever 7 de 30, 7 de 22 ou 5 de 20, e a regra da casa escolhe uma.",
      "Refaço por um segundo caminho e corto a frase de causa: a conta não mostrou que a multa fez nada. Se não conseguir ver o dado ou o filtro, digo que o número não está verificado. Uma comparação com grupo sem a multa nova mudaria o que posso afirmar.",
    ],
    followUps: ["O que nenhuma conferência sua pegaria nesse caso?"],
    topicIds: ["an-conferir-a-ia", "an-fracao-em-sql"],
  },
  {
    id: "an-q-quem-paga-a-multa",
    category: "an-cuidado-e-ia",
    level: "pleno",
    question:
      "A direção quer dobrar a multa porque o atraso médio subiu. Que pergunta você faz antes?",
    answer: [
      "Quem vai pagar. Abro a multa por distância até a casa, horário e tempo de sócio: uma parte pequena pode concentrar quase tudo, por um motivo que a multa não resolve, como o ônibus que não passa no horário da casa.",
      "Converso com quem atrasa e com o balcão, e proponho alternativas como tolerância ou devolver em outra casa, mostrando quem ganha e quem perde em cada uma. Apoiaria o aumento se o atraso fosse espalhado e houvesse uma forma de medir depois se ele caiu.",
    ],
    followUps: ["Por que aumentar a multa pode piorar o registro em vez do atraso?"],
    topicIds: ["an-numero-que-prejudica"],
  },

  // ------------------------------------------------------------ an-comportamental
  {
    id: "an-q-erro-publicado",
    category: "an-comportamental",
    level: "junior",
    question:
      "Conte o que faria ao descobrir que um relatório seu, já enviado, diz 8 atrasos em cada 100 quando são 18.",
    answer: [
      "Confirmo o valor certo por um segundo caminho, vejo o que muda na conclusão e quem já decidiu com base nele. Aviso a mesma lista com uma nota: o que estava errado, o valor certo, o efeito e o que passo a conferir.",
      "Não troco o arquivo em silêncio nem espero ter a causa toda para avisar. Se a decisão tomada muda, procuro antes quem decidiu. Numa entrevista, uso um erro que de fato cometi, com o sintoma que o denunciou.",
    ],
    followUps: ["Que conferência você acrescentaria para esse erro não voltar?"],
    topicIds: ["an-numero-que-ninguem-quer", "an-teste-tecnico-e-caso"],
  },
  {
    id: "an-q-tirar-a-casa-ruim",
    category: "an-comportamental",
    level: "pleno",
    question:
      "Na véspera da reunião pedem para tirar uma casa da taxa “porque ela distorce”. Como reage?",
    answer: [
      "Pergunto a regra. Tirar uma casa fechada o mês todo é legítimo se vale para qualquer casa. Tirar quem atrasou para a taxa melhorar não é. No meio, mostro os dois números, com a nota do que mudou.",
      "Respondo por escrito o que posso fazer e o que não faço, sem acusar ninguém, e levo a quem decide nesses casos se a pressão continuar. O que me faria aceitar a retirada é um motivo que já valia antes de ver o resultado.",
    ],
    followUps: ["O que pode mudar no relatório sem precisar de aviso?"],
    topicIds: ["an-numero-que-ninguem-quer"],
  },
  {
    id: "an-q-nao-sei-na-sala",
    category: "an-comportamental",
    level: "junior",
    question:
      "Durante a apresentação, perguntam algo que você não olhou e a sala espera. O que faz?",
    answer: [
      "Repito a pergunta com minhas palavras, digo que não sei, de onde tiraria a resposta e até quando mando. Anoto à vista e cumpro. Chute dito com segurança entra na ata como fato.",
      "Se a resposta pode derrubar a recomendação, digo isso ali e peço para não decidir antes. Se não pode, explico por quê e sigo. Depois mando a decisão, as perguntas em aberto com dono e o material corrigido.",
    ],
    followUps: ["Como ensaiaria para as perguntas mais prováveis?"],
    topicIds: ["an-apresentar-ao-vivo"],
  },
  {
    id: "an-q-primeiras-semanas",
    category: "an-comportamental",
    level: "junior",
    question:
      "Você entra numa equipe com vários painéis que ninguém explica. O que faz no primeiro mês?",
    answer: [
      "Faço um mapa: qual número, quem olha, quando, o que decide e de onde sai, conversando com quem usa antes de ler o código. Refaço uma conta importante do zero e escolho uma entrega pequena que alguém sinta.",
      "Para cada painel decido adotar, consertar ou aposentar, com o motivo escrito e aviso prévio. A diferença que eu achar levo como pergunta, sem culpar quem fez. Se uma decisão urgente depender de um número errado, ela passa na frente do mapa.",
    ],
    followUps: ["O que deixaria escrito para quem vier depois de você?"],
    topicIds: ["an-primeiros-noventa-dias", "an-painel-no-ar"],
  },
];
