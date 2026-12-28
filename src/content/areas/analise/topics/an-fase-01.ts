import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_01: Topic[] = [
  defineTopic("an-tabela-dinamica", {
    summary:
      "Resumir uma lista longa por casa, por mês e pelos dois ao mesmo tempo, escolhendo se o campo será contado, somado ou transformado em média, e sem contar a mesma pessoa duas vezes.",
    why: "A direção pede os empréstimos de cada casa, mês a mês. Fazer isso com contagens com condição dá dezenas de fórmulas, e um mês novo pede outra coluna. A tabela dinâmica monta o cruzamento arrastando nomes de colunas para quatro caixas. A facilidade tem um custo: ela sempre devolve um número, mesmo quando a conta escolhida não é a pergunta que foi feita.",
    subtopics: [
      {
        id: "an-tabela-dinamica--quatro-caixas",
        text: "Quatro caixas. Linhas: o que vira uma linha do resumo (casa). Colunas: o que se abre na horizontal (mês). Valores: o que se calcula no cruzamento (contar empréstimos). Filtro: o que nem entra (situação cancelada). A origem precisa ser uma tabela limpa: um cabeçalho por coluna, sem linhas vazias nem de total no meio. No Google Planilhas é em Inserir, Tabela dinâmica; no LibreOffice, em Inserir também; no Excel, idem",
      },
      {
        id: "an-tabela-dinamica--contar-somar-media",
        text: "O mesmo campo aceita contas diferentes. Sobre `dias_fora`, somar dá o total de dias emprestados, contar dá quantos empréstimos têm dias preenchidos e a média dá quanto dura um. O programa escolhe uma conta por conta própria, costumando somar número e contar texto, e uma coluna de códigos numéricos pode aparecer somada, sem sentido nenhum. Leia o título que ele deu à coluna de valores e confirme a operação antes de ler o resultado",
      },
      {
        id: "an-tabela-dinamica--porcentagem",
        text: "Porcentagem da linha, da coluna ou do total. Com Centro tendo 30 empréstimos em janeiro e 10 em fevereiro, e a Barra 20 e 40, a célula Centro em janeiro é 75% da linha do Centro (30 de 40), 60% da coluna de janeiro (30 de 50) e 30% do total (30 de 100). São três frases diferentes. Escolha pela pergunta: “que parte do movimento do Centro foi em janeiro?” pede a linha; “que parte de janeiro foi do Centro?”, a coluna",
      },
      {
        id: "an-tabela-dinamica--gente-distinta",
        text: "Contar pessoas não é contar linhas. Se Ana pega três ferramentas no Centro, a contagem comum do campo sócio dá 3; a pergunta “quantos sócios usaram a casa?” pede 1. Nem toda ferramenta oferece a contagem sem repetição no resumo: no Google Planilhas há `COUNTUNIQUE` entre as formas de resumir; onde não houver, liste sem repetir as colunas casa e sócio juntas (`ÚNICO`; no Google, `UNIQUE`) e conte essa lista por casa. Para o total da rede, repita só com a coluna do sócio: somar as casas conta Ana duas vezes. Confira com um nome que você sabe que aparece várias vezes",
      },
      {
        id: "an-tabela-dinamica--total-que-nao-soma",
        text: "O total de pessoas não é a soma das casas. Se o Centro tem Ana e Bento, e a Ilha tem Ana e Caio, são 2 em cada casa e 3 na rede, porque Ana usou as duas. Somar 2 e 2 conta Ana duas vezes. Com contagem de linhas, a soma das partes bate com o total; com pessoas distintas, média e porcentagem, em geral não bate, e está certo. Quando o total parecer errado, pergunte primeiro qual foi a conta",
      },
      {
        id: "an-tabela-dinamica--agrupar-data",
        text: 'Data por mês. Arrastada crua para as linhas, a data cria uma linha por dia. Agrupe por mês pela opção de agrupamento do próprio resumo ou crie na origem uma coluna de mês, como `=TEXTO(B2;"AAAA-MM")`, que mantém o ano junto e ordena certo. Agrupar só pelo nome do mês soma março de um ano com março de outro. E um mês que ainda não acabou aparece pequeno: marque-o ou deixe-o fora',
      },
      {
        id: "an-tabela-dinamica--abrir-a-celula",
        text: "Toda célula do resumo tem linhas por baixo. Clicando duas vezes numa delas, o Google Planilhas e o Excel criam uma aba com as linhas que formaram o número. É uma conferência rápida: abra o maior valor, o menor e um que surpreenda, e veja se há teste, repetido ou casa escrita de outro jeito. Um número que ninguém consegue abrir em casos não deve sair da mesa",
      },
      {
        id: "an-tabela-dinamica--atualizar",
        text: "Mudou a origem, o resumo acompanha? No Google Planilhas ele se refaz quando as células mudam. No LibreOffice é preciso mandar atualizar (botão direito sobre a tabela). No Excel depende da versão: as mais novas ganharam uma atualização automática, que pode estar desligada. E linhas acrescentadas depois do fim do intervalo escolhido podem ficar de fora sem aviso. Antes de enviar, atualize, confira o intervalo de origem e compare o total geral com um `CONT.VALORES` da coluna",
      },
    ],
    tools: ["Google Planilhas, LibreOffice Calc ou Excel", "Uma lista de empréstimos inventada"],
    resources: [
      {
        kind: "documentacao",
        title: "Google Planilhas: criar e usar tabelas dinâmicas",
        url: "https://support.google.com/docs/answer/1272900?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: tabela dinâmica no Calc",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/guide/datapilot.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Microsoft: criar uma Tabela Dinâmica",
        url: "https://support.microsoft.com/pt-br/excel/get-started/create-a-pivottable-to-analyze-worksheet-data",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que preveja o conteúdo de um resumo pequeno antes de você montá-lo, e use a divergência para achar quem entendeu a pergunta errada. Monte o resumo você mesmo e compare célula por célula.",
      prompt:
        "Vou colar dez linhas inventadas com casa, sócio (só letras), ferramenta, data e situação. Para a pergunta [sua pergunta], diga o que vai em linhas, colunas, valores e filtro, qual operação usar e por quê. Preveja à mão o conteúdo de cada célula e o total geral, e avise onde o total não será a soma das linhas. Não invente linhas que eu não mandei.\n[cole as linhas] Depois que eu montar o resumo de verdade, vou colar o que saiu: compare com a sua previsão e, onde diferir, pergunte o que escolhi em cada caixa antes de dizer quem errou.",
    },
    challenge:
      "Com pelo menos 40 empréstimos inventados de três casas em três meses, faça três resumos: empréstimos por casa e mês, sócios diferentes por casa e a porcentagem de cada ferramenta dentro da casa. Escreva ao lado de cada um a pergunta que ele responde e abra uma célula de cada para conferir as linhas. Explique em duas frases por que o total de sócios não é a soma das casas.",
    mastery: [
      "Escolhe linhas, colunas, valores e filtro a partir de uma pergunta escrita",
      "Troca a operação do campo de valor e explica o que cada uma responde",
      "Conta pessoas distintas e justifica um total que não soma",
      "Confere um número abrindo as linhas que o formaram",
    ],
    selfCheck: [
      {
        question:
          "O resumo mostra 45 para a Ilha, e a direção esperava “umas 20 pessoas”. O que verificar?",
        answer:
          "Se o valor está contando linhas em vez de sócios distintos, se o filtro de cancelados está ligado e qual é o período. Contar o campo sócio conta cada empréstimo que ele tem, e não a pessoa uma vez.",
      },
      {
        question: "Quando a soma das linhas deve bater com o total geral, e quando não?",
        answer:
          "Bate quando cada linha da origem cai em um grupo só e a conta é contagem ou soma. Não precisa bater com contagem de distintos (a mesma pessoa em dois grupos), com média nem com porcentagem, porque essas não se somam.",
      },
    ],
  }),

  defineTopic("an-buscar-em-outra-aba", {
    summary:
      "Trazer informação de uma tabela para outra por um código em comum, decidindo por escrito o que fazer quando não se acha, quando há mais de um e quando o valor cai numa faixa.",
    why: "A lista de saídas tem o código da ferramenta, e o nome e a multa estão no catálogo, em outra aba. Copiar à mão não se sustenta. A busca resolve, e traz três respostas que costumam ser escondidas: o código que não existe, o que aparece duas vezes e o que só parece igual por causa de um espaço. Esconder qualquer uma delas com um zero muda o total sem que ninguém saiba.",
    subtopics: [
      {
        id: "an-buscar-em-outra-aba--chave",
        text: "A busca precisa de uma chave: a mesma informação, escrita igual, nas duas tabelas. Código é melhor que nome, porque “furadeira de impacto” e “Furadeira Impacto” são duas coisas para o programa, mesmo sendo uma para você. Antes de buscar, confira que a chave não se repete na tabela de consulta: conte com `CONT.SE` quantas vezes cada código aparece no catálogo. Outra aba se escreve `Sócios!A2` no Excel e no Google, e `$Sócios.A2` no LibreOffice",
      },
      {
        id: "an-buscar-em-outra-aba--procx",
        text: '`=PROCX(B2;Sócios!$A$2:$A$200;Sócios!$B$2:$B$200;"não cadastrado")` procura o conteúdo de B2 na primeira faixa e devolve o da mesma linha da segunda. O quarto argumento é o que sai quando não acha; sem ele, sai `#N/D`. A busca é exata por padrão. No Google Planilhas o nome é `XLOOKUP`. As duas faixas precisam ter o mesmo tamanho e ficar presas com `$` antes de arrastar',
      },
      {
        id: "an-buscar-em-outra-aba--procv",
        text: "`=PROCV(B2;Sócios!$A$2:$C$200;3;FALSO)` procura na primeira coluna do bloco e devolve a coluna de número 3. Dois cuidados: o `FALSO` no fim pede correspondência exata, e sem ele a busca é aproximada, que com códigos fora de ordem devolve resposta errada sem erro; e o número da coluna é fixo, então inserir uma coluna no cadastro faz a fórmula passar a trazer outra coisa. Só olha para a direita da chave",
      },
      {
        id: "an-buscar-em-outra-aba--indice-corresp",
        text: "`=ÍNDICE(Sócios!$C$2:$C$200;CORRESP(B2;Sócios!$A$2:$A$200;0))` faz em dois passos: `CORRESP` diz em que posição está o código, e o zero pede exato; `ÍNDICE` busca essa posição na coluna desejada. Funciona em planilhas que não têm `PROCX`, olha para qualquer lado e não se quebra com coluna inserida. Para aprender, faça o `CORRESP` numa coluna auxiliar e veja os números antes de encaixar um no outro",
      },
      {
        id: "an-buscar-em-outra-aba--faixa-de-valor",
        text: "Faixa de valor: aqui a busca aproximada é a certa. Uma tabela com os limites inferiores em ordem crescente (0, 1, 8, 31) e o rótulo de cada faixa (no prazo, leve, médio, grave) permite `=PROCX(B2;Faixas!$A$2:$A$5;Faixas!$B$2:$B$5;;-1)`, em que `-1` pega o valor exato ou o imediatamente menor. Teste os limites exatos, 0, 1, 7, 8 e 31, e um negativo. Mudar a regra é mudar a tabela, sem tocar em fórmula",
      },
      {
        id: "an-buscar-em-outra-aba--espaco-e-maiuscula",
        text: "Quase iguais não são iguais. Espaço antes ou depois, dois espaços no meio, um código guardado como texto de um lado e como número do outro: a busca não acha. `ARRUMAR` tira espaços sobrando; `VALOR` e `TEXTO` convertem. Maiúscula e minúscula, em geral, não separam. Compare as duas células com `=B2=Sócios!A5`: se der falso para coisas que parecem iguais, use `NÚM.CARACT` para achar o caractere escondido",
      },
      {
        id: "an-buscar-em-outra-aba--o-primeiro-de-varios",
        text: "Com chave repetida, a busca devolve um só, normalmente o primeiro de cima para baixo, e não avisa que havia outros. Um catálogo com o código `F02` em duas linhas, uma antiga e uma nova, entrega a multa antiga para sempre. Conte as repetições antes. Se a repetição é legítima (várias devoluções do mesmo sócio), a pergunta é de soma ou contagem com condição, e não de busca. O `PROCX` aceita procurar de baixo para cima com um sexto argumento `-1`",
      },
      {
        id: "an-buscar-em-outra-aba--quem-nao-foi-achado",
        text: "A lista dos não achados é um resultado. Conte-os com `CONT.SE` sobre o texto de ausência, filtre e olhe um a um: código digitado errado, ferramenta comprada e não cadastrada, item que já saiu do catálogo. Cada causa pede uma providência diferente. Nunca troque ausência por zero: multa zero é um valor de verdade para quem tem, e somar zeros fabricados faz o total parecer completo. Informe junto: quantas linhas ficaram sem par",
      },
    ],
    tools: ["Google Planilhas, LibreOffice Calc ou Excel", "Duas abas: saídas e catálogo"],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft: função PROCX",
        url: "https://support.microsoft.com/pt-br/excel/functions/xlookup-function",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google Planilhas: função XLOOKUP",
        url: "https://support.google.com/docs/answer/12405947?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: função PROCX",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/01/func_xlookup.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Descreva as duas abas e os casos ruins (código ausente, repetido, com espaço) e peça o que cada fórmula faria em cada um. Só então escolha a fórmula. Plante um caso ruim de cada tipo e veja o que a planilha mostra.",
      prompt:
        "Tenho duas abas inventadas. Saídas: [colunas]. Catálogo: [colunas]. Quero trazer [o quê] pelo código. Compare `PROCX`, `PROCV` com `FALSO` e `ÍNDICE` com `CORRESP` para este caso e diga o que cada um devolveria quando o código não existe, quando aparece duas vezes no catálogo e quando tem um espaço no fim. Escreva a fórmula em português do Brasil, com ponto e vírgula, e diga quais faixas ficam presas com `$`. Termine com a lista de conferências que eu devo fazer no catálogo antes de confiar no resultado.",
    },
    challenge:
      "Monte um catálogo inventado de 15 ferramentas e 40 saídas, plantando de propósito um código inexistente, um repetido no catálogo e um com espaço. Traga nome e multa por busca, classifique os dias de atraso em faixas por tabela e produza a lista dos problemas com a causa de cada um. Acrescente uma coluna no catálogo e verifique quais fórmulas continuaram certas.",
    mastery: [
      "Confere se a chave é única na tabela consultada antes de buscar",
      "Escreve a busca exata com texto de ausência e referências presas",
      "Usa busca por faixa com os limites testados um a um",
      "Entrega a lista dos não achados com a causa provável",
    ],
    selfCheck: [
      {
        question: "Uma coluna de busca mostra zero onde o código não existe. Qual é o dano?",
        answer:
          "O total e a média passam a incluir zeros que ninguém mediu, e a falta de cadastro fica invisível. Devolva um texto de ausência, conte quantos são e resolva o cadastro; assim o zero continua significando multa zero de verdade.",
      },
      {
        question: "Por que `PROCV` sem o quarto argumento é perigoso com códigos?",
        answer:
          "Porque a busca fica aproximada e supõe a primeira coluna em ordem crescente. Com códigos fora de ordem ou inexistentes, ela devolve um valor de outra linha, sem mensagem de erro. O `FALSO` exige igualdade.",
      },
    ],
  }),

  defineTopic("an-abrir-arquivo-de-fora", {
    summary:
      "Importar um arquivo de texto de outra pessoa escolhendo separador, codificação, decimal, data e tipo de cada coluna, e conferir que nada se perdeu no caminho.",
    why: "A casa Mirante manda por mensagem a lista do mês. Aberta com um clique, ela mostra nomes com letras trocadas, valores que viraram texto, o dia 3 de abril lido como 4 de março e o código `007` reduzido a 7. Nada avisa. Cada sintoma tem uma causa conhecida e uma escolha na tela de importação que a resolve, desde que se saiba reconhecer e não se salve por cima do original.",
    subtopics: [
      {
        id: "an-abrir-arquivo-de-fora--texto-com-separador",
        text: "Um arquivo `.csv` é texto puro: uma linha por registro, campos separados por um caractere. Abra uma cópia num editor de texto simples antes de importar, para ver o que há de verdade. A primeira linha é o cabeçalho? O separador é vírgula, ponto e vírgula ou tabulação? Há aspas? Há linhas de título antes dos dados? O Bloco de Notas, o editor do LibreOffice ou qualquer editor de texto serve. Guarde o original intocado",
      },
      {
        id: "an-abrir-arquivo-de-fora--separador",
        text: "Separador. No Brasil, muitos sistemas exportam com ponto e vírgula, porque a vírgula é decimal; outros usam vírgula e põem os números entre aspas. Se tudo cai numa coluna só, o separador escolhido está errado; se o valor `12,50` vira duas colunas, a vírgula foi tratada como separador. No Google Planilhas escolha em Arquivo, Importar; no LibreOffice, a janela de importação de texto aparece ao abrir. A importação do Google só deixa escolher o separador e se converte ou não os valores. Para codificação, ordem da data e tipo de cada coluna, importe no LibreOffice e, se quiser, suba o resultado",
      },
      {
        id: "an-abrir-arquivo-de-fora--acentos",
        text: "Acento trocado é questão de codificação, a tabela que transforma letras em bytes. As duas que aparecem por aqui são UTF-8 e Windows-1252. Um arquivo UTF-8 lido como Windows-1252 mostra dois sinais, o primeiro deles `Ã`, onde devia haver um `é`; o contrário mostra um losango preto com interrogação no lugar da letra. Escolha a codificação na tela de importação até os acentos ficarem certos. Se o texto já foi salvo errado, peça o original de novo: consertar com substituição deixa restos",
      },
      {
        id: "an-abrir-arquivo-de-fora--decimal-e-milhar",
        text: "`1.250,50` é mil duzentos e cinquenta e meio por aqui, e `1,250.50` é o mesmo em inglês. Se a planilha espera um e recebe outro, o valor vira texto, encostado à esquerda, ou vira outro número: `1.250` pode ser lido como um vírgula vinte e cinco. Ajuste a configuração regional ou indique na importação. Depois confira o maior e o menor valor de cada coluna numérica e compare a soma com a que quem mandou informar",
      },
      {
        id: "an-abrir-arquivo-de-fora--dia-e-mes",
        text: "`03/04/2026` é 3 de abril aqui e 4 de março nos Estados Unidos. Quando o dia passa de 12, a inversão aparece como texto; quando não passa, vira outra data válida e passa despercebida. Procure na coluna um dia 13 ou maior para descobrir a ordem, e informe a ordem na importação. O formato `2026-04-03`, ano, mês e dia, não deixa dúvida e é o que se deve pedir a quem exporta",
      },
      {
        id: "an-abrir-arquivo-de-fora--zero-a-esquerda",
        text: "`007`, `012`, CEP, número de matrícula: ao adivinhar o tipo, a planilha os transforma em número e os zeros somem. Depois de salvar, não há como saber quantos havia. Na importação, marque essas colunas como texto (no LibreOffice, clicando na coluna da prévia; no Google, desligando a conversão automática, se a opção aparecer, ou aplicando formato de texto antes de colar). Também há números longos que viram notação científica, como `1,2E+15`",
      },
      {
        id: "an-abrir-arquivo-de-fora--aspas-e-quebra",
        text: 'Campo que contém o separador ou uma quebra de linha vai entre aspas: `"furadeira; com maleta"` é um campo só. Sintomas de leitura errada: colunas que escorregam a partir de certa linha, linhas a mais no fim, um texto enorme num único campo por causa de uma aspa que abriu e não fechou. Procure no editor a linha do primeiro escorregão. Não conserte apagando à mão sem anotar o que mudou',
      },
      {
        id: "an-abrir-arquivo-de-fora--conferir-com-quem-mandou",
        text: "Terminou de abrir? Confira três números com quem mandou: quantas linhas de dados há, qual a soma de uma coluna numérica e qual a primeira e a última data. Se baterem, o transporte provavelmente está certo; se não, algo se perdeu, somou ou virou texto. Anote no próprio arquivo de trabalho as escolhas usadas (codificação, separador, decimal, ordem da data, colunas de texto), para o mês que vem abrir igual",
      },
    ],
    tools: [
      "Editor de texto simples, para olhar o arquivo cru",
      "LibreOffice Calc, pela tela de importação; o Google Planilhas serve quando o arquivo já vem em UTF-8 e no formato daqui",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "LibreOffice: importar e exportar arquivos CSV",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/guide/csv_files.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google Planilhas: importar conjuntos de dados",
        url: "https://support.google.com/docs/answer/40608?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: o módulo `csv` e suas convenções",
        url: "https://docs.python.org/pt-br/3/library/csv.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Descreva o sintoma e cole duas linhas inventadas que o reproduzem. Peça a causa provável e o teste que a confirma, e faça o teste antes de mexer no arquivo. Reproduza o defeito num arquivo pequeno antes de aplicar o conserto.",
      prompt:
        "Importei um arquivo de texto numa planilha e vejo [descreva o sintoma: letra trocada, número encostado à esquerda, data estranha, código sem zero]. Estas linhas inventadas, no formato do arquivo, reproduzem o caso: [cole]. Diga a causa mais provável e uma segunda hipótese, como eu distinguo as duas olhando o arquivo num editor de texto e qual opção de importação mudar. Não peça o arquivo verdadeiro. No fim, escreva a receita de importação em passos curtos, para eu guardar junto do arquivo.",
    },
    challenge:
      "Crie num editor de texto um arquivo com ponto e vírgula, acentos, valores com vírgula, datas com dia até 12 e acima, códigos com zero à esquerda e um campo entre aspas com quebra de linha. Importe primeiro aceitando tudo e anote cada dano; depois importe certo. Escreva a receita de importação em cinco linhas e passe para alguém repetir com o seu arquivo.",
    mastery: [
      "Reconhece a causa pelo sintoma: letra, número, data, zero ou coluna escorregada",
      "Importa escolhendo codificação, separador, decimal, ordem de data e tipo de coluna",
      "Guarda o original e anota as escolhas usadas",
      "Confere contagem, soma e datas com quem enviou o arquivo",
    ],
    selfCheck: [
      {
        question:
          "As datas de um arquivo parecem certas, mas o mês de abril tem movimento demais. O que suspeitar?",
        answer:
          "Dia e mês trocados em datas com dia até 12, que passam como datas válidas. Procure um dia acima de 12 e veja como foi lido; se virou texto ou outra data, a ordem informada na importação está errada.",
      },
      {
        question: "Por que não basta formatar a coluna como texto depois que o zero sumiu?",
        answer:
          "Porque o valor guardado já é 7, e formatar não recupera o que foi perdido. É preciso importar de novo, a partir do original, marcando a coluna como texto antes.",
      },
    ],
  }),

  defineTopic("an-planilha-que-outro-abre", {
    summary:
      "Organizar uma planilha para que outra pessoa preencha, consulte e mude a regra sem perguntar nada e sem estragar a conta.",
    why: "Quem montou sabe que a célula `F1` guarda a multa e que a coluna H não deve ser tocada. Quem recebe não sabe, digita por cima de uma fórmula, escreve “centro” com minúscula e amanhã o total está errado. O arquivo precisa dizer onde se digita, onde se muda a regra, onde se lê o resultado e o que fazer quando falta alguma coisa. O teste é uma pessoa de fora usar sem falar com você.",
    subtopics: [
      {
        id: "an-planilha-que-outro-abre--abas-com-papel",
        text: "Quatro abas com papel definido: Entrada (só o que se digita), Regras (multa por dia, prazo, teto, cada uma com rótulo), Contas (fórmulas) e Saída (o que a direção lê). Fluxo num sentido só: a saída lê as contas, as contas leem a entrada e as regras, e nada lê de volta. Quem quiser conferir segue o caminho ao contrário. Numa planilha pequena podem ser quatro blocos separados e identificados na mesma aba",
      },
      {
        id: "an-planilha-que-outro-abre--numero-escondido",
        text: "Número escondido dentro de fórmula é a regra que ninguém acha. `=SE(B2>7;(B2-7)*1,5;0)` tem um prazo e uma multa dentro dele; quando a direção mudar o valor, alguma cópia vai ficar com o antigo. Procure com a busca, marcando a opção de procurar em fórmulas, por `*1` (no Excel, `~*1`, porque lá o `*` sozinho vale qualquer texto) ou pelo próprio número. Cada número de regra vai para uma célula rotulada, referida com `$`. Também vale para listas de casas e de situações",
      },
      {
        id: "an-planilha-que-outro-abre--lista-que-so-aceita",
        text: "Validação faz a célula aceitar só o que existe: lista suspensa das cinco casas, número inteiro a partir de zero em dias, data dentro do ano. No Google Planilhas e no LibreOffice, fica no menu Dados. Atenção ao limite dito pela própria ajuda do LibreOffice: valores já digitados, ou colados e arrastados, não são barrados. Depois de colar dados, peça para marcar os inválidos ou confira com uma contagem de valores fora da lista",
      },
      {
        id: "an-planilha-que-outro-abre--proteger",
        text: "Proteger é evitar o acidente, e não guardar segredo. Deixe livres só as células de entrada e tranque o resto pelo comando de proteger a aba; no LibreOffice e no Excel, todas as células nascem marcadas como protegidas, e é preciso desmarcar as de entrada antes. Anote a senha onde outra pessoa de confiança a encontre, ou não use: uma planilha que ninguém consegue corrigir morre na primeira mudança de regra. Quem tem cópia do arquivo pode ler tudo",
      },
      {
        id: "an-planilha-que-outro-abre--cor-e-comentario",
        text: "Cor e nota com função, sempre a mesma: um fundo para célula de digitar, outro para célula de regra, nada nas de fórmula. Explique a legenda na primeira aba e não confie só na cor, porque há quem não a distinga e há impressão sem cor. Comentário explica a decisão (“teto combinado na reunião de março”), e não repete a fórmula. Evite célula mesclada, que atrapalha filtro, ordenação e leitura em voz alta",
      },
      {
        id: "an-planilha-que-outro-abre--e-se",
        text: "“E se a multa fosse de 2 reais?” Com a regra numa célula, muda-se a célula e lê-se a saída. Anote o antes e o depois numa pequena tabela de cenários, com o que foi mudado. O LibreOffice e o Excel têm gerenciador de cenários, que guarda conjuntos de valores com nome. Lembre que o cenário calcula com o comportamento de hoje: multa mais cara pode mudar quantas pessoas atrasam, e a planilha não sabe disso",
      },
      {
        id: "an-planilha-que-outro-abre--entrada-vazia",
        text: 'O que acontece com a célula vazia? Uma conta pode tratá-la como zero e dar um resultado com cara de certo: zero dia de atraso, multa zero, média mais baixa. Faça a fórmula mostrar o vazio como vazio (`=SE(B2="";"";…)`) e uma célula à parte que avise, em palavras, quando houver menos preenchidos que linhas. Teste apagando uma entrada, pondo zero, pondo texto e um número absurdo',
      },
      {
        id: "an-planilha-que-outro-abre--instrucao",
        text: "A primeira aba tem cinco linhas: para que serve, onde digitar, onde mudar a regra, onde ler o resultado, quem procurar. Acrescente a data da última mudança de regra e o que mudou. Depois faça o teste de verdade: entregue a alguém, diga só “registre uma devolução atrasada” e olhe sem ajudar. Onde a pessoa hesitar, mude a planilha, e não a explicação dada de boca",
      },
    ],
    tools: ["Google Planilhas ou LibreOffice Calc", "Uma pessoa que nunca viu o arquivo"],
    resources: [
      {
        kind: "documentacao",
        title: "LibreOffice: validação do conteúdo de células",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/guide/validity.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google Planilhas: lista suspensa na célula",
        url: "https://support.google.com/docs/answer/186103?hl=pt-BR",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: cenários para perguntas do tipo “e se?”",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/guide/scenario.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Government Analysis Function: planilhas acessíveis",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/making-spreadsheets-accessible/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que se comporte como um usuário descuidado e liste como quebraria a sua planilha. Use a lista como roteiro de teste, um item por vez. Corrija uma falha de cada vez e repita o teste dela.",
      prompt:
        "Descrevo uma planilha minha, sem dados pessoais: abas [quais], o que se digita [campos], regras [quais e onde ficam], o que sai [resultados]. Liste dez maneiras como alguém com pressa poderia estragá-la ou ler errado, da mais provável à menos, e para cada uma diga o teste de um minuto que mostra se ela é vulnerável. Não redesenhe a planilha; quero primeiro descobrir as falhas. Comece perguntando o que você precisa saber e não descrevi. Depois da minha resposta, aponte qual das dez eu devo consertar primeiro e por quê.",
    },
    challenge:
      "Transforme uma das planilhas anteriores numa de quatro abas, com regra em célula, lista de casas, proteção do que não se digita, aviso de dado faltando e instrução de cinco linhas. Entregue a duas pessoas, sem falar nada, com a tarefa de lançar um empréstimo e descobrir a multa. Escreva o que cada uma errou e o que você mudou.",
    mastery: [
      "Separa entrada, regra, conta e saída, com o fluxo num só sentido",
      "Deixa cada número de regra em um único lugar rotulado",
      "Limita a entrada ao que existe e avisa quando falta dado",
      "Faz outra pessoa usar o arquivo sem explicação de boca",
    ],
    selfCheck: [
      {
        question:
          "A validação está ligada, e mesmo assim apareceu uma casa chamada “centro 2”. Como?",
        answer:
          "Valores colados, arrastados ou anteriores à regra podem passar sem checagem. Marque os inválidos ou conte, com fórmula, os nomes que não estão na lista oficial, e corrija na origem.",
      },
      {
        question: "Proteger a aba basta para guardar o CPF dos sócios?",
        answer:
          "Não. A proteção evita edição por acidente; quem recebe o arquivo consegue ler e copiar. Dado que não deve ser visto não deve ir no arquivo. Deixe essa coluna de fora antes de enviar.",
      },
    ],
  }),

  defineTopic("an-achar-o-erro-na-planilha", {
    summary:
      "Revisar uma planilha que não mostra mensagem de erro e mesmo assim está errada, com um roteiro de conferências que se faz antes de qualquer reunião.",
    why: "Erro que grita é o mais fácil: a célula fica vermelha e alguém vê. O que passa é o total que soma até a penúltima linha, a fórmula que um dia recebeu um número por cima, a casa cujo valor é texto e a linha escondida por um filtro esquecido. A planilha continua bonita. Quem usa o total sem revisar assina o erro, e o custo aparece depois, quando o caixa não fecha.",
    subtopics: [
      {
        id: "an-achar-o-erro-na-planilha--soma-que-parou",
        text: "Total que parou antes da última linha. Alguém acrescentou um dia abaixo do intervalo e o `=SOMA(D2:D31)` continuou em D31. Clique no total e veja se o retângulo colorido cobre tudo. Compare com uma contagem: `CONT.NÚM` do intervalo da soma contra o número de linhas que deveriam ter valor. Ao montar, insira linhas por dentro do intervalo, ou use uma coluna inteira quando ela só tiver dados daquele tipo",
      },
      {
        id: "an-achar-o-erro-na-planilha--valor-digitado",
        text: "Fórmula substituída por número digitado. Alguém “ajustou” uma célula para fechar o caixa, e ela nunca mais se refez. Numa coluna em que todas deveriam ser fórmula, ligue a exibição de fórmulas (no menu Exibir) e procure o número solto. O LibreOffice pode colorir de modo diferente número, texto e fórmula no realce de valores, também no menu Exibir. Mudar uma entrada e ver quem não se mexe encontra o mesmo",
      },
      {
        id: "an-achar-o-erro-na-planilha--celula-solta",
        text: "Referência que devia estar presa. Uma coluna de participação dividindo por `F40` na primeira linha, `F41` na segunda, `F42` na terceira: as demais dividem por célula vazia ou por outra coisa. Clique na segunda e na última célula de cada coluna calculada e leia os endereços. Sinal comum: a soma das porcentagens não dá 100. Outro: `#DIV/0!` apenas nas últimas linhas, que alguém depois escondeu com `SEERRO`",
      },
      {
        id: "an-achar-o-erro-na-planilha--texto-fora-da-soma",
        text: "Número guardado como texto fica fora da soma sem aviso. Alinhamento à esquerda, apóstrofo na barra de fórmulas e `CONT.VALORES` maior que `CONT.NÚM` na mesma faixa são os sinais. Um valor colado de uma mensagem é um caso típico. Converta a célula (`=VALOR(A2)` numa coluna auxiliar, ou reimportando com o tipo certo) e confira a soma antes e depois: a diferença é o valor que estava sumido",
      },
      {
        id: "an-achar-o-erro-na-planilha--oculta-e-filtro",
        text: "Linha oculta e filtro ligado. `SOMA` soma também o que está escondido; o total na tela não corresponde ao que se vê. Já `SUBTOTAL` deixa de fora o que o filtro escondeu, e o total muda conforme o filtro. Antes de ler um total, veja se os números das linhas pulam e se há ícone de filtro no cabeçalho. Ao entregar, limpe filtros ou diga no título que o total é só do que está visível",
      },
      {
        id: "an-achar-o-erro-na-planilha--duas-contas",
        text: "Duas contas para o mesmo total. A soma por casa deve dar a soma por mês, e as duas, a soma da coluna inteira. A contagem de empréstimos de um resumo deve ser a da lista. O caixa informado deve bater com a soma das multas. Ponha numa célula a diferença entre duas delas e olhe se é zero. Quando não for, a diferença costuma ser uma pista: o valor de uma linha, o dobro de um subtotal, um mês inteiro",
      },
      {
        id: "an-achar-o-erro-na-planilha--mexer-numa-entrada",
        text: "Teste por mudança: numa cópia, troque uma entrada por um número marcante, como 1000000, e veja o que se mexe. Totais, médias e porcentagens que dependem dela têm de acompanhar; o que não se move está digitado ou aponta para outro lugar. Depois desfaça. Repita com zero e com uma célula apagada, para achar divisões que quebram e somas que ignoram a falta",
      },
      {
        id: "an-achar-o-erro-na-planilha--relatar",
        text: "Relatar um erro pede três coisas: onde está (aba e célula), o tamanho (o total correto contra o mostrado) e a consequência (a decisão que se apoiou nele). “A soma de março parou na linha 40; faltam 3 empréstimos, 4% do mês; a compra decidida não muda” é útil. Sem julgar quem fez: a meta é consertar e criar a conferência que impede a volta. Se o erro é seu, conte primeiro, com a correção junto",
      },
    ],
    tools: [
      "Exibição de fórmulas e realce de valores do próprio programa",
      "Uma cópia do arquivo para testar sem risco",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft: detectar erros em fórmulas",
        url: "https://support.microsoft.com/pt-br/excel/detect-formula-errors-in-excel",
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
        title: "The AQuA Book: garantir a qualidade antes de entregar",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a descrição das fórmulas, célula por célula, e peça hipóteses de erro calado. Cada hipótese você confirma ou descarta mexendo num valor. Anote também as hipóteses que você descartou.",
      prompt:
        "Vou descrever as fórmulas de uma planilha inventada, célula por célula, com o que cada coluna deveria significar. Liste os defeitos possíveis que não geram mensagem de erro (soma curta, número digitado sobre fórmula, referência solta, texto no lugar de número, linha escondida), em ordem de gravidade. Para cada um, diga qual célula olhar e que mudança de entrada o revelaria. Não afirme que há erro sem indicar como verificar.\n[cole a descrição] Ordene do mais caro ao mais barato de conferir.",
    },
    challenge:
      "Peça a alguém que plante três defeitos silenciosos numa cópia da sua planilha de fechamento, sem contar quais. Ache-os usando o roteiro deste tópico, anote quanto tempo levou e como cada um apareceu, corrija e acrescente uma célula de conferência que teria acusado cada um. Escreva o relato do pior deles com local, tamanho e consequência.",
    mastery: [
      "Confere o alcance das somas e a presença de fórmula onde se espera",
      "Acha número em texto, referência solta e linha escondida",
      "Cria conferências que comparam duas contas do mesmo total",
      "Relata um erro com local, tamanho e efeito na decisão",
    ],
    selfCheck: [
      {
        question:
          "O total por casa e o total por mês diferem de um valor igual ao de um empréstimo. O que isso sugere?",
        answer:
          "Que uma linha entra em uma das somas e não na outra: fora do intervalo de um dos totais, com casa escrita de outro jeito ou sem data. Procure a linha com aquele valor e veja por que só um critério a alcança.",
      },
      {
        question: "Por que esconder um erro com `SEERRO` pode ser pior que deixá-lo aparecer?",
        answer:
          "Porque a mensagem apontava o lugar do defeito, como uma divisão por célula vazia. Trocada por zero ou vazio, o total continua errado e ninguém tem mais pista para achar a causa.",
      },
    ],
  }),
];
