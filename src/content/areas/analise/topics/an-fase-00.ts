import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_00: Topic[] = [
  defineTopic("an-o-que-faz-quem-analisa", {
    summary:
      "O caminho inteiro em tamanho pequeno: alguém tem uma decisão a tomar, a decisão vira pergunta, a pergunta pede um dado, o dado vira uma conta e a conta volta como resposta, com o que ela não alcança dito junto.",
    why: "A rede de casas de ferramentas deste curso é inventada, e os números dela também. Nela, vizinhos se associam e pegam emprestado furadeira, escada, serra e betoneira em cinco casas. A casa da Barra diz que falta furadeira e pede dinheiro para comprar mais uma. Quem decide pode acreditar, desconfiar ou olhar. Olhar é o trabalho desta área, e ele começa bem antes de qualquer programa: começa em saber o que seria preciso ver para dizer sim ou não.",
    subtopics: [
      {
        id: "an-o-que-faz-quem-analisa--caso-em-dez-linhas",
        text: "O caso em dez linhas. 1: a Barra reclama que falta furadeira. 2: a direção quer saber se compra. 3: a pergunta vira “em março, de cada pedido de furadeira, quantos ficaram sem ela?”. 4: procura-se o caderno de pedidos. 5: cada pedido diz casa, ferramenta, dia e se foi atendido. 6: contam-se 80 pedidos na Barra. 7: 20 ficaram sem. 8: é um em cada quatro; no Centro, 10 de 100, um em cada dez. 9: o caderno só tem quem chegou a pedir. 10: a resposta vai para a direção com o número, o período, a comparação e o que ficou de fora",
      },
      {
        id: "an-o-que-faz-quem-analisa--dado-numero-decisao",
        text: "Três palavras que se confundem. Dado é o registro de algo que aconteceu: “pedido 318, Barra, furadeira, 4 de março, recusado”. Número é o resultado de uma conta sobre muitos registros: 20 recusas em 80 pedidos. Decisão é o que alguém vai fazer com ele: comprar, emprestar uma do Centro ou esperar. O número não decide sozinho. A mesma conta sustenta comprar, se a furadeira é o que mais traz gente à casa, ou não comprar, se quem foi recusado voltou no dia seguinte e levou",
      },
      {
        id: "an-o-que-faz-quem-analisa--as-etapas",
        text: "As etapas e um tropeço de cada uma. Entender o pedido: responder outra pergunta. Achar o dado: usar o que está à mão, e não o que mede o assunto. Conferir: contar linha repetida ou de teste. Calcular: dividir pelo total errado. Comparar: casa grande contra casa pequena em quantidade bruta. Contar a resposta: omitir o período ou o que ficou de fora. Acompanhar: não voltar depois para ver se a compra resolveu. Um erro numa etapa passa para as seguintes sem avisar, porque a conta continua saindo",
      },
      {
        id: "an-o-que-faz-quem-analisa--quem-faz-o-que",
        text: "Quem faz o quê, numa organização com gente para tudo isso. Quem analisa responde a perguntas de outra pessoa com os dados que existem. Quem cuida do banco de dados (o programa que guarda os registros e deixa consultar) garante que eles não se percam. Quem faz engenharia de dados leva registros de um lugar para outro, em hora marcada. Quem faz ciência de dados tenta prever o que ainda não aconteceu. Numa rede de cinco casas, uma pessoa acumula vários papéis, e saber qual está usando ajuda a pedir a ajuda certa",
      },
      {
        id: "an-o-que-faz-quem-analisa--planilha-basta",
        text: "Muito se resolve numa planilha, que é a grade de linhas e colunas de programas como Google Planilhas e LibreOffice Calc. Para 80 pedidos, ela conta, separa as linhas que interessam e divide, e a direção consegue abrir e conferir. Passa a doer quando várias pessoas digitam ao mesmo tempo, quando a mesma limpeza se repete todo mês ou quando as linhas já não abrem com folga no computador. Trocar de ferramenta antes disso acrescenta trabalho e tira a resposta do alcance de quem decide",
      },
      {
        id: "an-o-que-faz-quem-analisa--o-que-o-dado-nao-responde",
        text: "O que o dado não responde. O caderno de pedidos não sabe quem desistiu de pedir porque na semana passada não havia furadeira, nem se o vizinho comprou a própria. Não diz por que a ferramenta estava fora, nem se a pessoa recusada ficou irritada. Para isso se pergunta a alguém, ou se passa a anotar daqui para a frente. Escreva essa lista junto com a resposta: ela impede que o número seja lido como se fosse o quadro inteiro",
      },
      {
        id: "an-o-que-faz-quem-analisa--a-rede-inventada",
        text: "O caso que acompanha a área: cinco casas (Centro, Barra, Mirante, Ilha e Serra), sócios, empréstimos com prazo de sete dias, multa por dia de atraso e um catálogo de ferramentas. Devolver no dia do prazo não é atraso. Atraso e multa vão pedir porcentagem; casas de tamanhos diferentes vão enganar a média; pedido recusado vira pergunta de compra. Tudo é inventado para que cada conta possa ser refeita por você sem depender de arquivo de ninguém",
      },
    ],
    tools: [
      "Papel e caneta",
      "Qualquer planilha, só para olhar: Google Planilhas ou LibreOffice Calc",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: livro aberto de estatística",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: medir se um serviço funciona",
        url: "https://www.gov.uk/service-manual/measuring-success",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "The AQuA Book: como produzir análise de qualidade",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente como alguém que faz o papel de quem pede: ele descreve uma situação, você diz o que olharia, e ele aponta o que faltou. Guarde para você a escolha do que olhar.",
      prompt:
        "Invente uma situação curta de uma organização pequena em que alguém quer gastar dinheiro por causa de uma reclamação (não use loja nem clínica). Não dê a solução. Depois que eu escrever, em dez linhas, o caminho da reclamação à resposta, aponte em qual linha eu pulei uma etapa, qual dado eu citei sem saber se existe e uma coisa que o dado não responderia. Se eu tiver trocado número por decisão, mostre o trecho. Faça uma observação por vez. Minha versão: [cole suas dez linhas]",
    },
    challenge:
      "Escolha uma reclamação que você ouviu de verdade (em casa, no trabalho, num grupo do bairro) e escreva o caso em dez linhas, como o da furadeira. Diga qual registro seria preciso, se ele existe hoje e, se não existe, o que passar a anotar. Não use dado pessoal de ninguém: troque nomes por letras.",
    mastery: [
      "Separa, num relato, o que é registro, o que é número calculado e o que é decisão",
      "Aponta em qual etapa um erro descrito aconteceu",
      "Lista ao menos duas coisas que o registro disponível não consegue responder",
      "Explica quando uma planilha basta e o sinal de que deixou de bastar",
    ],
    selfCheck: [
      {
        question:
          "A Barra teve 20 recusas em 80 pedidos de furadeira, e o Centro, 10 em 100. Já dá para dizer que a Barra deve comprar mais uma?",
        answer:
          "Ainda não. A conta mostra que na Barra a recusa é mais comum (um em cada quatro contra um em cada dez), mas a decisão depende de outras coisas: o que aconteceu com quem foi recusado, se dá para emprestar de outra casa e se março foi um mês comum. O número estreita a conversa e não a encerra.",
      },
      {
        question:
          "Por que o caderno de pedidos pode mostrar pouca falta justamente onde falta muito?",
        answer:
          "Porque quem já sabe que não vai achar deixa de pedir, e essa pessoa não aparece em linha nenhuma. O registro conta quem pediu, não quem precisava.",
      },
    ],
  }),

  defineTopic("an-pergunta-que-se-responde", {
    summary:
      "Transformar uma queixa numa pergunta que um registro consegue responder, com a medida, o grupo, o período e a comparação escritos antes de abrir qualquer arquivo.",
    why: "“A serra vive parada” pode querer dizer que ela sai pouco, que passa muito tempo em conserto ou que volta e fica dias na prateleira sem ninguém levar. Cada leitura pede outra conta e leva a outra providência: passar adiante, consertar ou divulgar. Quem começa calculando escolhe uma delas sem perceber e entrega um número certo para a pergunta de outra pessoa.",
    subtopics: [
      {
        id: "an-pergunta-que-se-responde--queixa-palpite-pergunta",
        text: "Queixa, palpite e pergunta. “Ninguém devolve no prazo” é queixa: traz um incômodo. “É porque sete dias é pouco” é palpite: já traz uma causa. Pergunta é o que um registro pode confirmar ou negar: “dos empréstimos com prazo vencido em março, quantos voltaram depois do dia marcado?”. Anote a queixa com as palavras de quem falou e o palpite separado; os dois servem, mas nenhum é a pergunta",
      },
      {
        id: "an-pergunta-que-se-responde--quatro-pecas",
        text: "Quatro peças. Medida: o que se conta ou mede (saídas, dias parada, recusas). Grupo: de quem ou de quê (a serra, todas as casas, sócios novos). Período: de que dia a que dia. Comparação: contra o que o resultado será lido (o mês anterior, outra casa, o combinado). “A serra saiu 3 vezes” não diz se é pouco; “saiu 3 vezes em março, e a furadeira da mesma casa, 14” já permite uma conversa",
      },
      {
        id: "an-pergunta-que-se-responde--o-que-o-dado-nao-alcanca",
        text: "Pergunta que o registro não alcança. “Os sócios gostam da serra nova?” não se tira de uma lista de empréstimos; pede conversa ou formulário. “Quanto tempo ela ficou quebrada?” só se responde se alguém anotou o dia em que quebrou. Antes de prometer prazo, liste as colunas que existem e risque as peças da pergunta que não têm onde se apoiar. Depois escolha: mudar a pergunta, passar a anotar ou dizer que não dá",
      },
      {
        id: "an-pergunta-que-se-responde--resposta-que-mudaria",
        text: "Escreva antes a resposta que mudaria a decisão. “Se a serra sair menos de uma vez por mês em cada uma das duas casas que a têm, passamos uma delas para a Ilha.” Com isso combinado, o resultado não vira discussão sobre o que é pouco depois de conhecido. Se nenhuma resposta possível mudaria o que se vai fazer, diga isso a quem pediu: talvez a conta não precise ser feita",
      },
      {
        id: "an-pergunta-que-se-responde--tres-definicoes",
        text: "Uma palavra, três números. Em março, numa casa inventada, voltaram 16 empréstimos, 5 deles depois do prazo; outros 2 seguem fora, um com o prazo vencido há quatro dias e outro há um. “Atrasado” como devolvido depois do dia dá 5 em 16. Contando também os que não voltaram, 7 em 18. Contando só quem passou mais de dois dias (3 dos devolvidos e 1 dos que seguem fora), 4 em 18. Os três respondem a coisas diferentes: como foram as devoluções, quanto do emprestado furou o combinado, quanto furou a sério",
      },
      {
        id: "an-pergunta-que-se-responde--como-esta-por-que-vai",
        text: "Três tipos de pergunta. Como está: “quantas recusas houve em março?”, respondida contando. Por que: “por que a Ilha recusa mais?”, que pede hipóteses, comparação e cuidado, porque duas coisas andarem juntas não mostra que uma causa a outra. O que vai acontecer: “quantas furadeiras faltarão em dezembro?”, que é previsão e fica com a ciência de dados. Diga a quem pede em qual das três a pergunta cai; o esforço muda muito de uma para outra",
      },
      {
        id: "an-pergunta-que-se-responde--ficha-em-cinco-linhas",
        text: "A ficha da pergunta, cinco linhas. Decisão: mudar ou não uma serra de casa. Medida: saídas por serra por mês. Grupo: as serras das duas casas que têm. Período: de janeiro a março. Comparação: o limite combinado de uma saída por mês. Mostre a ficha a quem pediu e espere o “é isso” antes de calcular. Cinco linhas custam minutos; refazer uma análise entregue custa a confiança de quem pediu",
      },
      {
        id: "an-pergunta-que-se-responde--ouvir-quem-pede",
        text: "Para chegar às peças, pergunte pelo acontecido, e não pela planilha desejada. “O que fez você notar isso?” traz o caso concreto. “O que faria se o número fosse alto? E se fosse baixo?” mostra a decisão. “Quando você diz parada, está pensando em quantos dias?” fixa a definição. Desconfie de pedido que já vem com a conclusão, como “me mostra que a Barra está pior”: troque por “a Barra está pior?” e combine que a resposta pode ser não",
      },
    ],
    tools: ["Papel ou um arquivo de texto para a ficha", "Uma conversa com quem fez o pedido"],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: como definir o que medir num serviço",
        url: "https://www.gov.uk/service-manual/measuring-success/how-to-set-performance-metrics-for-your-service",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "The AQuA Book: entender o pedido antes de analisar",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: como os dados são coletados",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que faça o papel de quem tem a queixa e responda só o que for perguntado. O treino é o seu interrogatório, e não o texto que ele produz. Anote depois qual pergunta sua destravou a conversa.",
      prompt:
        "Faça o papel de uma pessoa que coordena um espaço de empréstimo de ferramentas e está incomodada com algo vago sobre o uso de uma betoneira. Comece com uma frase de queixa e nada mais. Responda às minhas perguntas uma por vez, com informação incompleta como gente de verdade daria, e só revele a decisão que quer tomar se eu perguntar por ela. Quando eu escrever FICHA seguido de cinco linhas, diga qual peça está vaga e dê um exemplo de resultado que me deixaria sem saber o que recomendar.",
    },
    challenge:
      "Pegue três queixas, reais ou inventadas por outra pessoa, e escreva, para cada uma, a ficha de cinco linhas e a resposta que mudaria a decisão. Numa delas, escreva duas definições diferentes da palavra principal e mostre com cinco casos inventados que elas dão números diferentes.",
    mastery: [
      "Reescreve uma queixa como pergunta com medida, grupo, período e comparação",
      "Calcula a mesma palavra por duas definições e explica a diferença entre os números",
      "Recusa ou adapta uma pergunta que os registros existentes não alcançam",
      "Escreve, antes da conta, qual resultado mudaria a decisão",
    ],
    selfCheck: [
      {
        question: "“Quantos empréstimos a Ilha fez?” tem as quatro peças?",
        answer:
          "Não. Há medida (empréstimos) e grupo (a Ilha), mas falta o período e a comparação. Sem o período o número cresce para sempre; sem comparação ninguém sabe se é muito ou pouco.",
      },
      {
        question:
          "Duas pessoas acham taxas de atraso diferentes nos mesmos registros. Antes de procurar erro de conta, o que conferir?",
        answer:
          "A definição: se quem ainda não devolveu entrou, a partir de quantos dias conta como atraso, e se o período é pelo dia da saída ou pelo dia do prazo. Com definições diferentes, as duas contas podem estar certas.",
      },
    ],
  }),

  defineTopic("an-ler-uma-tabela", {
    summary:
      "Olhar uma tabela e dizer o que uma linha representa, que tipo de coisa há em cada coluna e o que ficou sem registro, antes de contar qualquer coisa.",
    why: "Seis linhas não são seis pessoas, nem seis ferramentas. Se cada linha é um pedido, quem pediu duas vezes aparece duas vezes; se há uma linha de total no fim, somar a coluna conta tudo em dobro; se o código `007` virou o número 7, ele deixa de combinar com o catálogo. Nada disso gera aviso. A leitura vem antes da conta porque é ela que diz o que a conta vai significar.",
    subtopics: [
      {
        id: "an-ler-uma-tabela--uma-linha-em-uma-frase",
        text: "Tabela é uma grade: cada coluna guarda um tipo de informação e cada linha, um caso. O quadradinho em que uma linha cruza uma coluna é a célula. A primeira linha costuma ser o cabeçalho, com os nomes das colunas. Antes de tudo, complete a frase “cada linha é um…”. Cada linha é um pedido? Um item emprestado? Um sócio? Um mês de uma casa? Se a frase não sai, olhe duas linhas parecidas e descubra o que as diferencia, ou pergunte a quem anota",
      },
      {
        id: "an-ler-uma-tabela--tipos-de-coluna",
        text: "Cinco tipos de coluna. Nome: identifica alguém para gente ler. Código: identifica sem ambiguidade, como `S-012`. Categoria: poucos valores que se repetem, como a casa ou a situação. Quantidade: faz sentido somar, como dias fora. Dia: faz sentido ordenar e subtrair, e não somar. O teste é perguntar o que a soma da coluna significaria; se não significa nada, não é quantidade, mesmo feita de algarismos",
      },
      {
        id: "an-ler-uma-tabela--codigo-que-parece-numero",
        text: "Código que parece número. A ferramenta `007`, o CEP que começa por zero, o número do sócio. Tratados como número, perdem os zeros da frente e passam a aceitar média, que não quer dizer nada. Na planilha, número costuma ficar encostado à direita da célula e texto à esquerda: é uma pista rápida, e não uma prova, porque o alinhamento pode ter sido trocado à mão. A ferramenta se chama `007`, e não sete",
      },
      {
        id: "an-ler-uma-tabela--linha-de-total",
        text: "Linha de total no meio dos dados. Quem monta um relatório escreve os empréstimos de janeiro, um subtotal, os de fevereiro, outro subtotal. Para gente, ajuda; para a conta, é uma linha que não é um caso. Somar a coluna inclui os subtotais, e o resultado sai dobrado. Sinais: célula com a palavra “total”, linhas vazias separando blocos, célula mesclada (várias juntadas numa só). Guarde a tabela só com casos e faça os totais em outro lugar",
      },
      {
        id: "an-ler-uma-tabela--larga-e-comprida",
        text: "Larga e comprida. Na larga, cada mês é uma coluna: `casa | jan | fev | mar`. É boa para ler. Na comprida, cada linha diz uma coisa só: `casa | mês | empréstimos`. É melhor para contar e separar, porque um mês novo é uma linha nova, e não uma coluna nova que todas as contas precisam passar a incluir. As duas guardam o mesmo; saiba qual está na mão e para qual lado converter",
      },
      {
        id: "an-ler-uma-tabela--unidade-no-nome",
        text: "Unidade no nome da coluna. `prazo` é um dia ou um número de dias? `multa` é em reais por dia ou o total cobrado? `tempo` é em horas? Nomes como `prazo_em_dias`, `multa_por_dia` e `valor_em_reais` evitam a pergunta. Se o arquivo não diz, procure o dicionário de dados (o texto que explica cada coluna) ou pergunte, e anote a resposta ao lado. Nunca deduza a unidade pelo tamanho do número",
      },
      {
        id: "an-ler-uma-tabela--o-que-nao-esta-ali",
        text: "O que não está ali. Uma tabela de empréstimos não tem os pedidos recusados, o estado em que a ferramenta voltou nem quem tentou ligar. Uma célula vazia pode significar que não aconteceu (ainda não voltou) ou que ninguém anotou. Também há o recorte: se o arquivo só traz março, ou só quatro das cinco casas, o total dele não é o total da rede. Pergunte de onde saiu e o que foi deixado de fora",
      },
      {
        id: "an-ler-uma-tabela--tres-contagens",
        text: "Três contagens, três números. Numa tabela com os pedidos P1 (Ana, escada), P2 (Ana, serra), P3 (Bento, escada), P4 (Caio, escada), P5 (Ana, escada) e P6 (Dora, serra), há 6 linhas, ou seja, 6 pedidos; há 4 pessoas; há 2 ferramentas pedidas. “Quanta gente usou a casa” é 4, e não 6. Decida o que se quer contar e conte a coluna que identifica isso, sem repetir o valor quando a pergunta é sobre quem ou o quê",
      },
    ],
    tools: [
      "Google Planilhas ou LibreOffice Calc",
      "Um dicionário de dados, mesmo que seja uma lista escrita por você",
    ],
    resources: [
      {
        kind: "curso",
        title: "Data Carpentry: organizar dados em planilha",
        url: "https://datacarpentry.github.io/spreadsheet-ecology-lesson/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Government Analysis Function: publicar estatística em planilha",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/releasing-statistics-in-spreadsheets/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas: tabela larga e tabela comprida",
        url: "https://pandas.pydata.org/docs/user_guide/reshaping.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva a tabela só pelo cabeçalho e por linhas inventadas, e peça ao assistente perguntas sobre ela. Quem responde é você ou quem anota os dados. Não cole o arquivo de verdade: nomes, documentos e endereços ficam com você.",
      prompt:
        "Vou colar o cabeçalho e quatro linhas inventadas de uma tabela, sem dado pessoal. Não calcule nada. Diga o que você acha que cada linha representa e com que certeza, o tipo de cada coluna, quais parecem código e não quantidade, e faça cinco perguntas que eu deveria levar a quem preenche. Separe o que está escrito do que você supôs. Se eu responder, refaça a lista só com o que continuar em dúvida. Se duas linhas parecerem casos de tipos diferentes, aponte quais e diga o que me faria ter certeza.\n[cole aqui]",
    },
    challenge:
      "Ache uma tabela qualquer (um extrato sem dados pessoais, uma tabela de campeonato, uma lista de preços de mercado) e escreva: a frase “cada linha é um…”, o tipo de cada coluna, a unidade das quantidades, três coisas que ela não registra e três contagens diferentes que ela permite.",
    mastery: [
      "Diz em uma frase o que é uma linha, e percebe quando duas linhas não são do mesmo tipo",
      "Classifica as colunas e não soma nem faz média de código",
      "Acha linha de total ou bloco que impede a conta",
      "Distingue número de linhas, de pessoas e de itens na mesma tabela",
    ],
    selfCheck: [
      {
        question: "Uma tabela tem 500 linhas de empréstimos. Ela mostra 500 sócios atendidos?",
        answer:
          "Não necessariamente. Ela mostra 500 empréstimos. Para saber quantos sócios, conte os valores diferentes da coluna que identifica o sócio, e não as linhas.",
      },
      {
        question: "Por que um código com zero à frente deve ficar como texto?",
        answer:
          "Porque como número o zero some, e `007` vira 7, que já não combina com o código do catálogo. Código identifica; ninguém soma nem tira média dele.",
      },
    ],
  }),

  defineTopic("an-planilha-que-calcula", {
    summary:
      "Escrever fórmulas que continuam certas quando são arrastadas e quando os dados mudam: endereço de célula, intervalo, o que se prende com `$`, regra em célula própria, funções básicas e leitura de mensagem de erro.",
    why: "Um número digitado à mão fica certo até o dia em que um dado muda, e ninguém percebe quando deixou de ficar. A fórmula guarda o caminho do resultado: quem abre vê de onde saiu e o valor se refaz. O preço é aprender uma coisa que surpreende quem começa: ao copiar a fórmula para baixo, os endereços andam junto, inclusive os que não deviam.",
    subtopics: [
      {
        id: "an-planilha-que-calcula--celula-intervalo-formula",
        text: "Para começar: abra `sheets.google.com` (pede conta do Google) e clique em Novo, ou abra o LibreOffice Calc. Clique numa célula, digite e aperte Enter; para marcar um bloco, arraste de um canto ao outro. O Google salva sozinho; no LibreOffice, use Ctrl+S",
      },
      {
        id: "an-planilha-que-calcula--endereco-e-formula",
        text: "Célula é o cruzamento de uma coluna (letra) com uma linha (número): `B3` é a coluna B na linha 3. Intervalo é um bloco, escrito com os dois cantos: `B2:B9`. Fórmula começa com `=` e usa endereços: `=B2*C2` multiplica o conteúdo das duas células, e refaz a conta se qualquer uma mudar. O que aparece na célula é o resultado; o que está escrito nela se vê na barra de fórmulas, a faixa acima da grade. Sem o `=`, é só texto",
      },
      {
        id: "an-planilha-que-calcula--ponto-e-virgula",
        text: "Função é uma conta pronta, com nome, e os argumentos são o que vai entre os parênteses dela. Em planilha configurada para o português do Brasil, a vírgula é decimal (`1,5`) e os argumentos se separam por ponto e vírgula: `=ARRED(B2/C2;3)` divide e arredonda para três casas. Numa configuração em inglês, é `1.5` e vírgula entre argumentos, e uma fórmula copiada de um tutorial pode dar erro só por isso. Confira a configuração regional (no Google, Arquivo, Configurações, Localidade; no LibreOffice, Ferramentas, Opções, Idiomas e localidades) antes de concluir que a fórmula está errada",
      },
      {
        id: "an-planilha-que-calcula--arrastar",
        text: "Arrastar pela alça (o quadradinho no canto da célula selecionada) copia a fórmula ajustando os endereços. `=B2*C2` em D2 vira `=B3*C3` em D3 e `=B4*C4` em D4. É referência relativa: o que a fórmula guarda é a posição vizinha, “duas células à esquerda”, e não o nome `B2`. Depois de arrastar, clique na última célula e leia o que ficou escrito; é um teste barato",
      },
      {
        id: "an-planilha-que-calcula--prender",
        text: "`$` prende. `$H$1` não anda para lado nenhum; `H$1` prende só a linha; `$H1` prende só a coluna. Uma taxa de manutenção por hora guardada em `H1`, usada por todas as linhas, se escreve `=B2*$H$1`: ao arrastar, B anda e a taxa fica. Sem prender, a segunda linha multiplica por `H2`, que está vazia e vale zero, sem erro nenhum na tela. No Google Planilhas, no LibreOffice e no Excel para Windows, a tecla `F4` alterna as formas enquanto se edita o endereço; em alguns teclados, `Fn` e `F4`",
      },
      {
        id: "an-planilha-que-calcula--regra-numa-celula",
        text: "Regra numa célula, e não dentro da fórmula. `=B2*4` funciona até o valor por hora mudar, e então alguém precisa achar todos os 4 escritos pela planilha, inclusive o que significava outra coisa. Com o valor numa célula rotulada (“reais por hora”), muda-se um lugar e tudo acompanha. Vale para multa, prazo, meta e limite. Número solto dentro de fórmula só quando é da natureza da conta, como multiplicar por 100",
      },
      {
        id: "an-planilha-que-calcula--cinco-funcoes",
        text: 'Cinco funções para começar: `=SOMA(B2:B9)` soma; `=MÉDIA(B2:B9)` divide a soma pela quantidade de números, sem contar célula vazia; `=MÍNIMO(B2:B9)` e `=MÁXIMO(B2:B9)` dão os extremos; `=SE(B2>10;"longo";"curto")` escolhe entre dois resultados conforme uma condição, e o texto vai entre aspas. Em `B2>10`, o 10 exato cai no “curto”: decida a borda lendo a regra, com `>` ou `>=`',
      },
      {
        id: "an-planilha-que-calcula--mensagens-de-erro",
        text: "Erro é informação. `#DIV/0!`: divisão por zero ou por célula vazia. `#NOME?`: função escrita errada ou de outra língua. `#REF!`: a fórmula apontava para uma célula apagada. `#VALOR!`: entrou texto onde se esperava número. `#N/D` (no LibreOffice em português, `#N/DISP`): valor não encontrado. `###` não é erro de conta, e sim coluna estreita. Referência circular é a fórmula que depende dela mesma. Leia a mensagem, abra a célula e siga os endereços um a um",
      },
      {
        id: "an-planilha-que-calcula--nomes-em-duas-linguas",
        text: "Os nomes mudam com o programa e o idioma: `SOMA`, `SE`, `MÉDIA`, `ARRED` e `MÁXIMO` são o que se escreve em português; em inglês, `SUM`, `IF`, `AVERAGE`, `ROUND` e `MAX`. No Google Planilhas, a lista oficial em português traz parte das funções só em inglês, e há uma opção para escolher o idioma dos nomes. Comece a digitar e aceite a sugestão do programa: ela mostra o nome que ele entende e a ordem dos argumentos",
      },
    ],
    tools: [
      "Google Planilhas, no navegador, ou LibreOffice Calc, instalado",
      "Calculadora, para conferir três linhas à mão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "LibreOffice: endereços e referências absolutas e relativas",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/guide/relativ_absolut_ref.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google Planilhas: lista de funções",
        url: "https://support.google.com/docs/table/25273?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: códigos de erro do Calc",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/05/02140000.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google Planilhas: criar a primeira planilha",
        url: "https://support.google.com/docs/answer/6000292?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Antes de pedir uma fórmula, escreva o que ela deve fazer e o resultado que você espera em duas linhas. Peça a explicação de cada endereço e teste mudando um valor.",
      prompt:
        "Uso [Google Planilhas ou LibreOffice Calc], configurado em português do Brasil. Quero uma fórmula em D2 que [descreva a regra com um exemplo e o resultado esperado], para arrastar até D20. Explique, endereço por endereço, o que anda e o que fica preso e por quê, e me dê uma mudança de dado que faria uma versão sem `$` mostrar resultado errado. Se a regra tiver um número, ponha-o em célula própria e diga que rótulo escrever ao lado dele. Não use dado pessoal nos exemplos.",
    },
    challenge:
      "Monte uma planilha de um mutirão inventado: nome em letras, horas de cada um e um valor de ajuda de custo por hora numa célula à parte. Calcule o valor de cada pessoa arrastando uma única fórmula, o total, a média, o maior e uma coluna que marque quem passou de um limite também guardado em célula. Mude o valor por hora e o limite e confira três linhas na calculadora.",
    mastery: [
      "Prevê o que a fórmula vira em cada linha antes de arrastar",
      "Prende linha, coluna ou as duas de acordo com o que precisa ficar parado",
      "Mantém todo número de regra em célula própria e rotulada",
      "Lê uma mensagem de erro e chega à célula que a causou",
    ],
    selfCheck: [
      {
        question:
          "`=A2*B1` em C2 dá certo, mas arrastada para C3 mostra zero. O que houve e como se corrige, sabendo que B1 guarda um valor único?",
        answer:
          "Ao descer uma linha, B1 virou B2, que está vazia e vale zero na multiplicação. Prenda a célula da regra: `=A2*$B$1` (ou `B$1`, já que o arraste é só para baixo).",
      },
      {
        question: "Por que um total digitado à mão é perigoso mesmo estando certo hoje?",
        answer:
          "Porque ele não se refaz quando um dado muda e não mostra de onde veio. Fica errado em silêncio, com a mesma cara de um total calculado. Só quem refizer a soma vai notar.",
      },
    ],
  }),

  defineTopic("an-conta-com-condicao", {
    summary:
      "Contar, somar e fazer média só das linhas que atendem a uma ou a várias condições, e conferir cada resultado por uma segunda conta que o acusaria se estivesse errado.",
    why: "“Quantas saídas de escada teve a Ilha em março?” obriga a escolher linhas antes de contar. Filtrar na tela (esconder as linhas que não interessam: menu Dados, Criar um filtro, ou Autofiltro no LibreOffice, e a seta que aparece no cabeçalho) e anotar o número funciona uma vez e não se refaz. As funções com condição refazem a conta sozinhas, mas erram caladas quando um critério está meio certo: uma casa com nome parecido, um dia a mais na borda, um número que chegou como texto.",
    subtopics: [
      {
        id: "an-conta-com-condicao--contar-se",
        text: '`=CONT.SE(B2:B40;"Ilha")` conta as células do intervalo iguais a “Ilha”. `=CONT.SES(B2:B40;"Ilha";C2:C40;"escada")` conta as linhas que cumprem as duas condições juntas. Os intervalos precisam ter o mesmo tamanho e começar na mesma linha, porque a conta anda linha a linha. No Google Planilhas, a de várias condições aparece na lista como `COUNTIFS`. A comparação não costuma diferenciar maiúscula de minúscula',
      },
      {
        id: "an-conta-com-condicao--somar-se",
        text: '`=SOMASE(B2:B40;"Ilha";D2:D40)` testa a coluna B e soma a D. Já `=SOMASES(D2:D40;B2:B40;"Ilha";C2:C40;"escada")` começa pelo que se soma e depois vêm os pares de intervalo e critério. A ordem é trocada entre as duas, e misturá-las pode dar zero ou um número sem sentido, sem mensagem. No Google Planilhas, a segunda aparece como `SUMIFS`',
      },
      {
        id: "an-conta-com-condicao--criterio-com-sinal",
        text: 'Critério com comparação vai entre aspas: `">10"`, `"<=3"`, `"<>Centro"` (diferente de Centro). Para comparar com o valor de uma célula, junte o sinal e o endereço com `&`: `">"&G1`. Escrever `">G1"` compara com as letras G1 e não acha o que se queria. Borda: “mais de 10” é `>10`; “10 ou mais”, `>=10`. Antes de escrever o sinal, ache uma linha com o valor exato e decida de que lado ela cai',
      },
      {
        id: "an-conta-com-condicao--vazio-e-nao-vazio",
        text: '`=CONTAR.VAZIO(E2:E40)` conta células vazias (pare na última linha com dado: as em branco abaixo também contam); `=CONT.VALORES(E2:E40)` conta as preenchidas; `=CONT.NÚM(E2:E40)` conta as que têm número. Vazio não é zero: quem ainda não devolveu tem a coluna de devolução vazia, e zero dia de atraso é outra coisa. Uma fórmula que devolve texto vazio (`""`) deixa a célula com cara de vazia, e as funções de contagem podem tratá-la de modos diferentes; teste no seu programa',
      },
      {
        id: "an-conta-com-condicao--datas-como-criterio",
        text: 'Período é começo e fim sobre a mesma coluna de data. Março: `=CONT.SES(A2:A40;">="&DATA(2026;3;1);A2:A40;"<"&DATA(2026;4;1))`. Usar “menor que o primeiro dia do mês seguinte” evita ter de saber se o mês acaba em 28, 30 ou 31 e não perde registro com hora no último dia. A data precisa ser data de verdade: digite uma com dia maior que 12, como `25/03/2026`; se ela encostar à esquerda da célula, entrou como texto, ou o arquivo está configurado para outro país',
      },
      {
        id: "an-conta-com-condicao--numero-como-texto",
        text: 'Número que chegou como texto fica de fora. `SOMA` ignora a célula que guarda o texto `"40"`, e um critério `">7"` também não a conta; nada avisa. Sinais: alinhamento à esquerda, apóstrofo na barra de fórmulas, `CONT.NÚM` menor que `CONT.VALORES` na mesma coluna. Essa última comparação é um teste de uma linha: se as duas contagens divergem, ache as células que não são número antes de confiar no total',
      },
      {
        id: "an-conta-com-condicao--media-sem-ninguem",
        text: '`=MÉDIASES(D2:D40;B2:B40;"Serra")` faz a média só das linhas da casa Serra (no Google Planilhas, `AVERAGEIFS`). Se nenhuma linha atende, não há o que dividir e sai `#DIV/0!`. Isso é resposta: não houve caso. Cobrir com `SEERRO(…;0)`, que troca um erro pelo que se puser depois do ponto e vírgula, transforma “ninguém” em “média zero”, que é uma afirmação sobre quem não existe. Se precisar esconder o erro, escreva o motivo, como “sem casos”',
      },
      {
        id: "an-conta-com-condicao--soma-das-partes",
        text: "Conferir pela soma das partes. Conte por casa, some as cinco contagens e compare com `=CONT.VALORES` da coluna inteira. Se faltar, há nome escrito de outro jeito (“ilha ” com espaço, “Ilha 2”) ou casa esquecida. Se sobrar, um critério pega mais de uma casa, o que pode acontecer com curinga, um sinal como `*` que vale por qualquer texto. Guarde a conferência numa célula que mostre a diferença: zero quer dizer que fechou",
      },
    ],
    tools: [
      "Google Planilhas ou LibreOffice Calc",
      "O filtro da própria planilha, como segunda conferência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "LibreOffice: função CONT.SES",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/01/func_countifs.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: função SOMASES",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/01/func_sumifs.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Microsoft: função SOMASES no Excel",
        url: "https://support.microsoft.com/pt-br/excel/functions/sumifs-function",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google Planilhas: lista de funções",
        url: "https://support.google.com/docs/table/25273?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente poucas linhas inventadas com as armadilhas dentro (borda, nome parecido, vazio) e peça o resultado linha a linha antes da fórmula. Confira na planilha.",
      prompt:
        "Tenho as colunas [nomes] numa planilha em português do Brasil. Quero [contar ou somar] apenas as linhas em que [condições]. Antes da fórmula, liste nestas linhas inventadas quais entram e quais não entram, e por quê. Depois dê a fórmula e uma segunda conta, feita por outro caminho, que daria diferente se a primeira estivesse errada. Aponte também o que muda se uma célula de número estiver guardada como texto.\n[cole linhas inventadas, sem dado pessoal]",
    },
    challenge:
      "Numa planilha inventada com pelo menos 30 empréstimos de três casas em dois meses, responda com fórmulas: saídas por casa em cada mês, dias fora somados de uma ferramenta, quantos ainda não voltaram e a média de dias de uma casa sem nenhum caso no período (o que aparece?). Ponha ao lado de cada resposta uma conferência e erre de propósito um nome de casa para ver a conferência acusar.",
    mastery: [
      "Escreve contagem e soma com duas ou mais condições e período com começo e fim",
      "Decide a borda pela regra e testa com uma linha no valor exato",
      "Separa vazio de zero e acha número guardado como texto",
      "Acompanha cada resultado de uma segunda conta que pode desmenti-lo",
    ],
    selfCheck: [
      {
        question:
          "As contagens por casa somam 38, mas a coluna tem 40 linhas preenchidas. Onde procurar?",
        answer:
          "Nas duas linhas que nenhum critério pegou: nome com espaço sobrando ou escrito de outro jeito, casa que não foi listada. Uma lista dos valores diferentes da coluna mostra quais são.",
      },
      {
        question: "Por que não trocar o `#DIV/0!` de uma média sem casos por zero?",
        answer:
          "Porque zero é um valor: diria que houve casos e que a média deles foi zero. Sem caso nenhum, a resposta certa é dizer que não há média. E contar quantos casos havia, que é zero.",
      },
    ],
  }),

  defineTopic("an-porcentagem-sem-tropeco", {
    summary:
      "Ler e escrever porcentagem dizendo sobre o que é a parte, e não confundir variação relativa com diferença em pontos percentuais.",
    why: "A casa da Ilha teve 12 pedidos recusados em 240, em um mês, e 18 em 240 no seguinte. Há quem escreva que as recusas subiram 2,5 por cento, 2,5 pontos ou 50 por cento. A primeira frase está errada, e as outras duas estão certas e soam muito diferentes. Quem escolhe a frase escolhe o tamanho do susto, e por isso é preciso saber o que cada uma afirma.",
    subtopics: [
      {
        id: "an-porcentagem-sem-tropeco--parte-de-que",
        text: "Toda porcentagem é parte de alguma coisa, e a frase só fica completa quando diz qual. “30% de atraso” pode ser 30% dos empréstimos, dos sócios ou dos dias. Se 6 de 20 empréstimos atrasaram e os 6 são de 4 sócios, num total de 16 sócios, são 30% dos empréstimos e 25% dos sócios. Escreva sempre “tantos por cento de quê”, e conte o de baixo com o mesmo cuidado do de cima",
      },
      {
        id: "an-porcentagem-sem-tropeco--tres-formas",
        text: "0,05, 5% e “5 em cada 100” são o mesmo número. Na planilha, `=12/240` mostra 0,05, e o formato de porcentagem só muda a aparência para 5%: não multiplique por 100 e formate como porcentagem ao mesmo tempo, ou aparecerá 500%. Para leitor que não lida com porcentagem, “1 em cada 20” diz mais. Para base pequena, prefira as quantidades: “2 de 4” é mais honesto que “50%”",
      },
      {
        id: "an-porcentagem-sem-tropeco--variacao",
        text: "Variação relativa é a diferença dividida pelo valor de partida: `(novo - antigo) / antigo`. Os pedidos de escada foram de 80 para 100: subiram 20 sobre 80, ou 25%. De 100 de volta para 80, a queda é de 20 sobre 100, ou 20%. A mesma quantidade dá porcentagens diferentes porque a base mudou. Sem o valor de partida a porcentagem não se refaz, então escreva os dois números junto",
      },
      {
        id: "an-porcentagem-sem-tropeco--ponto-percentual",
        text: "Quando o que varia já é uma porcentagem, há duas contas. A recusa foi de 5% para 7,5%: a diferença é de 2,5 pontos percentuais (7,5 menos 5). Em relação a onde estava, cresceu 50% (2,5 dividido por 5). Dizer que subiu 2,5% mistura as duas e quer dizer outra coisa: 2,5% de 5% levaria a 5,125%. Use “ponto percentual” para a subtração e “por cento” para a razão, e diga de onde para onde",
      },
      {
        id: "an-porcentagem-sem-tropeco--ida-e-volta",
        text: "Subir e cair a mesma porcentagem não devolve o começo. 100 empréstimos, mais 20%, dão 120; menos 20% de 120 dão 96. Para voltar de 120 a 100 é preciso cair cerca de 16,7%. No exemplo da recusa, voltar de 7,5% a 5% é uma queda de um terço, embora a subida tenha sido de metade. A regra prática: antes de escrever a porcentagem, circule qual é a base",
      },
      {
        id: "an-porcentagem-sem-tropeco--base-pequena",
        text: "De 2 para 4 pedidos recusados é o dobro, e continua sendo pouco: duas pessoas. “A recusa dobrou” faz manchete e não muda decisão. Quando a base é pequena, uma ou duas ocorrências mexem muito na porcentagem, e um mês alto depois de um baixo pode ser só acaso. Mostre quantidade e porcentagem juntas, como “4 de 30 pedidos, contra 2 de 28”, e deixe o leitor pesar",
      },
      {
        id: "an-porcentagem-sem-tropeco--nao-somar",
        text: "Porcentagens de grupos diferentes não se somam nem se fazem média direta. Centro: 10 atrasos em 100 (10%). Mirante: 6 em 20 (30%). Juntas: 16 em 120, cerca de 13%, e não 40% (soma) nem 20% (média das duas). A porcentagem do conjunto se calcula somando os de cima, somando os de baixo e só então dividindo. A média simples só tem essa garantia quando os grupos têm o mesmo tamanho",
      },
      {
        id: "an-porcentagem-sem-tropeco--arredondar-no-fim",
        text: "Arredonde só no fim. 1 de 3 é 33,3%; se você guarda 0,33 e multiplica por 600, sai 198 em vez de 200. Na planilha, formatar para mostrar menos casas não altera o valor guardado, mas `ARRED` altera de verdade. Três partes de um terço aparecem como 33% cada uma e somam 99% na tela: não é erro, e uma nota de rodapé basta. Uma casa decimal costuma bastar quando a base é de centenas",
      },
    ],
    tools: ["Google Planilhas ou LibreOffice Calc", "Calculadora"],
    resources: [
      {
        kind: "documentacao",
        title: "ONS: como escrever números",
        url: "https://service-manual.ons.gov.uk/content/numbers",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONS: porcentagens e pontos percentuais",
        url: "https://service-manual.ons.gov.uk/content/numbers/percentages",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics: proporções e tabelas",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para produzir frases, inclusive enganosas, sobre números que você escolheu, e classifique cada uma antes de ver a classificação dele. Refaça na calculadora a conta que der discussão.",
      prompt:
        "Os números inventados são: antes [a de b], depois [c de d]. Escreva seis manchetes sobre a mudança, algumas exatas, algumas exatas porém enganosas e algumas erradas, sem dizer qual é qual. Depois que eu classificar as seis e mostrar a conta de cada porcentagem, corrija a minha classificação e diga qual base cada manchete usou. Para a que soar mais alarmante, reescreva com a quantidade de casos ao lado, sem mudar os números que eu dei. Não invente causa para a mudança.",
    },
    challenge:
      "Escolha uma notícia ou um informe com porcentagem. Escreva: a parte, o total, o que o texto não informa, a mesma informação em pontos percentuais e em variação relativa (quando der) e uma reescrita que um vizinho entenda sem saber a palavra porcentagem. Se faltar a base, diga o que você pediria a quem publicou.",
    mastery: [
      "Diz sobre o que é cada porcentagem que escreve",
      "Calcula ponto percentual e variação relativa e usa o nome certo para cada",
      "Junta grupos somando contagens, e não porcentagens",
      "Mostra a quantidade ao lado quando a base é pequena",
    ],
    selfCheck: [
      {
        question: "Uma taxa foi de 40% para 30%. Quanto caiu?",
        answer:
          "Caiu 10 pontos percentuais, ou 25% em relação ao valor de partida (10 dividido por 40). Dizer apenas “caiu 10%” é ambíguo e, lido ao pé da letra, levaria a 36%.",
      },
      {
        question: "Uma casa tem 1 atraso em 2 empréstimos. É a pior casa da rede?",
        answer:
          "A porcentagem é 50%, mas com dois empréstimos um único caso decide tudo. Não dá para comparar com casas de centenas sem mostrar as quantidades e avisar que a base é pequena demais para concluir.",
      },
    ],
  }),

  defineTopic("an-primeira-resposta-escrita", {
    summary:
      "Entregar o resultado em um parágrafo que se sustenta sozinho: o número na primeira frase, o período e quem entrou, o limite, o que fazer e o caminho para refazer a conta.",
    why: "A planilha responde a quem a montou. A direção vai ler uma mensagem no telefone, entre outras coisas, e talvez repassar. Se o número chega sem período, parece valer para sempre; sem dizer quem ficou de fora, parece valer para todos; sem a conta ao lado, ninguém confere quando duvidar. Escrever a resposta é parte da análise, e costuma revelar uma pergunta que ainda não foi respondida.",
    subtopics: [
      {
        id: "an-primeira-resposta-escrita--primeira-frase",
        text: "A primeira frase traz a resposta com o número, e não o que você fez. Em vez de “Analisei os pedidos de março das cinco casas e…”, escreva “Em março, a Ilha ficou sem furadeira em 1 de cada 5 pedidos (8 de 40)”. Quem para na primeira linha leva o principal. O método vem depois, para quem quiser. Se a primeira frase não cabe porque há três respostas, provavelmente há três perguntas, e a mais importante vai primeiro",
      },
      {
        id: "an-primeira-resposta-escrita--periodo-e-quem-entrou",
        text: "Período e quem entrou, na segunda frase: “Conta os pedidos anotados de 1º a 31 de março; não inclui os cancelados pelo próprio sócio, e a Serra ficou de fora porque só começou a anotar no dia 20.” Sem isso, cada leitor completa a lacuna do seu jeito. Se o dado foi baixado num dia e o mês não tinha acabado, diga até que dia vai",
      },
      {
        id: "an-primeira-resposta-escrita--limite-sem-desculpa",
        text: "O limite é informação, e não pedido de desculpa. “Não sabemos quantos desistiram antes de pedir” diz ao leitor até onde o número vai. “Posso ter errado alguma coisa, são só dados preliminares” não diz nada e enfraquece o resto. Escolha os limites que poderiam mudar a decisão, um ou dois, e diga para que lado empurrariam o número quando você souber",
      },
      {
        id: "an-primeira-resposta-escrita--o-que-fazer",
        text: "O que fazer com isso. Uma recomendação (“emprestar uma furadeira do Centro em abril e contar de novo no fim do mês”), uma decisão que cabe a outra pessoa (“se a recusa de 1 em 5 é aceitável, não precisa mexer”) ou o próximo passo para saber mais. Diga o que olhar depois e quando, para que a resposta não morra na mensagem. Não invente certeza sobre efeito que ainda não foi observado",
      },
      {
        id: "an-primeira-resposta-escrita--a-conta-anexada",
        text: 'A conta vai junto: o arquivo, a aba (cada folha do arquivo) e a célula, ou as quatro linhas de como se chegou. Melhor ainda, monte a frase por fórmula, juntando texto e célula com `&`: `="Foram "&D2&" recusas em "&C2&" pedidos."`. Para o número não sair com uma fila de casas decimais dentro do texto, arredonde na própria fórmula com `ARRED(…;1)`. Quando o dado mudar, a frase muda junto, e ninguém precisa redigitar',
      },
      {
        id: "an-primeira-resposta-escrita--redondo-ou-exato",
        text: "Redondo ou exato: depende do que se vai fazer. Para decidir uma compra, “cerca de 1 em cada 5” serve; para acertar o caixa das multas, são 147 reais e 50 centavos, e arredondar é erro. Casas decimais demais (20,0000%) sugerem uma precisão que 40 pedidos não têm. Cortar: passos que não mudam a leitura, a história das suas tentativas, adjetivos como “preocupante” sem dizer em relação a quê",
      },
      {
        id: "an-primeira-resposta-escrita--ler-em-voz-alta",
        text: "Teste com quem não viu a planilha. Mande o parágrafo e peça que a pessoa diga, com as palavras dela, qual é o número, de quando, o que ficou de fora e o que se propõe. Onde ela hesitar, o texto está curto ou enrolado. Ler em voz alta também mostra frase que só se entende relendo. Frase com três vírgulas e dois números vira duas frases",
      },
    ],
    tools: ["Editor de texto", "A planilha com a conta"],
    resources: [
      {
        kind: "documentacao",
        title: "Analysis Function: escrever sobre dados",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/writing-about-data/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONS: linguagem simples",
        url: "https://service-manual.ons.gov.uk/content/writing-for-users/plain-language",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Government Analysis Function: comunicar qualidade e incerteza",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro. Depois peça ao assistente que leia como destinatário apressado e diga o que entendeu; reescreva você, e confira cada número contra a planilha. Guarde as duas versões.",
      prompt:
        "Leia a mensagem abaixo como alguém da direção que tem um minuto e não viu a planilha. Diga o que você entendeu que aconteceu, quando, o que ficou de fora e o que estou pedindo. Aponte frase que permite duas leituras. Não reescreva e não mude nenhum número. Liste depois uma pergunta que você faria antes de decidir alguma coisa com base nesse parágrafo, e diga onde ele deveria tê-la respondido. Não suponha nada que não esteja escrito. Os dados são inventados.\n[cole o parágrafo]",
    },
    challenge:
      "Responda por escrito, em no máximo seis frases, a uma pergunta sobre a planilha que você montou nos tópicos anteriores. Anexe a conta. Entregue a alguém que não viu o arquivo, peça que repita o número, o período e o limite, e registre o que mudou no texto depois disso.",
    mastery: [
      "Abre com o número e a base, e não com o método",
      "Declara período, quem entrou e o limite que poderia mudar a decisão",
      "Fecha com o que fazer ou o que observar em seguida",
      "Deixa a conta de um jeito que outra pessoa refaz sem perguntar",
    ],
    selfCheck: [
      {
        question: "O que falta em “A recusa de furadeira está alta, em 20%”?",
        answer:
          "O período, o grupo (qual casa), a base (20% de quantos pedidos), a comparação que justifica “alta” e o que se propõe fazer. Também não há como refazer a conta.",
      },
      {
        question: "Por que montar a frase com fórmula em vez de digitar o número?",
        answer:
          "Porque o texto passa a acompanhar os dados e a apontar de onde veio cada valor. Número redigitado envelhece sem aviso e pode ser copiado errado.",
      },
    ],
  }),
];
