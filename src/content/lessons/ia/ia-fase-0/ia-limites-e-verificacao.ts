import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-limites-e-verificacao",
  opening:
    "A placa de bronze da antiga estação já foi para a fundição. O texto veio da IA em dez segundos: `Inaugurada em 1908, projeto do engenheiro Otávio Reis Lemos, a estação viu o movimento dobrar em 1912`. Na véspera da festa, a bibliotecária da cidade pergunta quem foi esse engenheiro. Você abre o relatório que tinha colado no chat. Não há engenheiro nenhum.",
  goal: "No fim você procura na fonte o trecho que prova cada afirmação de uma resposta, refaz a conta que ela traz, escreve um pedido que aceita um não sei e decide quando a tarefa não é para a IA.",
  chapters: [
    {
      id: "o-chute-que-vale-ponto",
      title: "O chute que vale ponto",
      covers: ["ia-limites-e-verificacao--por-que-alucina"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém pediu um engenheiro. Mas textos de placa costumam trazer um, e o modelo continua texto do jeito mais plausível. Depois de `projeto do`, um nome completo combina muito melhor que `alguém que o relatório não informa`. Afirmar algo falso com aparência de certo ganhou o nome de alucinação. O NIST, instituto de padrões dos Estados Unidos, prefere confabulação: conteúdo errado, apresentado com confiança.",
        },
        {
          k: "texto",
          text: "Por que ele não diz que não sabe? Um estudo de 2025 aponta para o jeito de treinar e avaliar esses modelos, parecido com uma prova em que errar custa o mesmo que deixar em branco. Quem chuta nunca perde e às vezes ganha. Faça a conta que o modelo aprendeu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-preco-do-chute",
            kind: "numero",
            level: "aquecimento",
            title: "O preço do chute",
            prompt:
              "Uma prova dá 1 ponto por acerto e 0 por erro ou resposta em branco. Um modelo não sabe 40 das questões. Se chutar, acerta em média 1 em cada 5. Quantas respostas erradas, escritas com a mesma segurança das certas, ele entrega para ganhar esses pontos?",
            answer: 32,
            tolerance: 0,
            unit: "respostas",
            hints: [
              "Quantas das 40 ele acerta chutando?",
              "São 8 pontos a mais. O resto das 40 saiu errado.",
            ],
            explain:
              "Oito pontos a mais no placar, 32 afirmações falsas no mundo. Para o placar, chutar foi a decisão certa. Para quem leu, foi a pior. É por isso que pedir mais inteligência não basta: enquanto o branco valer zero, o palpite confiante compensa.",
          },
        },
        {
          k: "texto",
          text: "O risco não é igual em todo assunto. Ele cresce com o que é específico e raro: nome de pessoa, número, data, citação, link, artigo de lei, cidade pequena. Sobre o que apareceu milhares de vezes no treino, o plausível e o verdadeiro costumam coincidir. Sobre a estação da sua cidade, o modelo tem pouco além do estilo.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A explicação também pode ser inventada",
          text: "Pedir `mostre como você chegou a isso` ajuda a achar o ponto fraco, mas não prova nada. O NIST avisa que esses modelos às vezes apresentam passos lógicos, ou citações, para sustentar uma resposta errada. Passo a passo se confere passo a passo.",
        },
      ],
    },
    {
      id: "jeitos-de-errar",
      title: "O erro tem formatos",
      covers: ["ia-limites-e-verificacao--tipos-de-erro"],
      blocks: [
        {
          k: "texto",
          text: "Procurar `algum erro` num texto fluente cansa e não acha nada. Procurar um formato de cada vez funciona. São sete, e cada um se denuncia num lugar.",
        },
        {
          k: "tabela",
          caption: "O que procurar e onde ele se denuncia",
          head: ["Formato", "Onde olhar"],
          rows: [
            ["Fato inventado", "Detalhe que você não forneceu"],
            ["Referência que não existe", "Livro, artigo, processo, link"],
            ["Conta errada", "Total, porcentagem, `dobrou`"],
            ["Conclusão que não segue", "Depois de `por isso` e `graças a`"],
            ["Trecho distorcido", "Condição que sumiu, verbo trocado"],
            ["Informação velha", "Cargo, preço, versão, `hoje`"],
            ["Omissão", "O que você esperava e não está lá"],
          ],
        },
        {
          k: "texto",
          text: "A placa sozinha já traz três deles: o engenheiro é inventado, o `dobrar` é conta errada, e a data 1908 é um trecho distorcido, porque o relatório tem a data certa. Os três pedem consertos diferentes. Por isso vale dar nome ao erro antes de sair corrigindo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-erro-e-este",
            kind: "associar",
            level: "pratica",
            title: "Que erro é este?",
            prompt:
              "O relatório da estação diz:\n- um incêndio destruiu o galpão antigo em 1907;\n- embarcaram 4.160 pessoas em 1911 e 6.240 em 1912;\n- o armazém ficou pronto em 1911;\n- o último trem passou em 1996.\nLigue cada frase da IA ao formato do erro.",
            pairs: [
              {
                left: "O galpão antigo foi demolido em 1907.",
                right: "O fato está na fonte e mudou de sentido",
              },
              {
                left: "Entre 1911 e 1912, o número de embarques dobrou.",
                right: "A conta não fecha com os números",
              },
              {
                left: "Graças ao armazém, mais gente passou a viajar.",
                right: "Uma causa que ninguém demonstrou",
              },
              {
                left: "Trens param ali todos os dias.",
                right: "Já foi verdade e venceu",
              },
              {
                left: "`A mais bela do ramal`, escreveu a Gazeta em 1909.",
                right: "Uma citação sem rastro no material",
              },
            ],
            hints: [
              "Para cada frase, ache a linha do relatório que fala do mesmo assunto. Uma delas não tem linha nenhuma.",
              "Demolir e queimar são coisas diferentes. E 6.240 é uma vez e meia 4.160.",
            ],
            explain:
              "O nome do formato já indica o conserto. Distorção se resolve abrindo o trecho, conta se refaz, causa pede prova, e fato vencido pede a data. A citação da Gazeta é a mais perigosa das cinco, porque tem aspas, veículo e ano, tudo o que costuma dar confiança.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Só procurar o que está errado",
          text: "A omissão não aparece em busca nenhuma, porque ela é o que falta. Antes de ler a resposta, escreva três coisas que ela teria de trazer. Na placa, uma delas era o incêndio, que explica por que existe o prédio. A IA não o mencionou, e ninguém notou, porque o texto estava redondo.",
        },
        {
          k: "texto",
          text: "Repare que nenhum dos sete tem cara de erro. A gramática está certa, o tom é seguro, a frase encaixa na anterior. A qualidade do texto, que com gente costuma indicar cuidado, aqui não diz nada sobre a verdade. Um funcionário que escreve `acho que foi em 1908` avisa você. O modelo raramente avisa.",
        },
      ],
    },
    {
      id: "a-pergunta-que-ja-responde",
      title: "A pergunta que já responde",
      covers: ["ia-limites-e-verificacao--bajulacao"],
      blocks: [
        {
          k: "texto",
          text: "Você tenta salvar o engenheiro e escreve: `por que Otávio Reis Lemos escolheu aquele estilo para a estação?`. A IA dá três motivos ótimos. Ela não tinha como negar sem contrariar você, e o treino que você viu na aula anterior puxa o modelo para o lado de quem pergunta. É a bajulação, em inglês sycophancy. Aqui ela é mais discreta que um elogio: o engenheiro inventado ganhou três motivos e parece ainda mais real.",
        },
        {
          k: "texto",
          text: "Uma pergunta que começa por `por que` afirma o fato e pede só a razão. Volte um passo e pergunte se o fato existe: `o relatório diz quem projetou a estação? Copie o trecho ou diga que não consta`. Agora o não cabe na resposta.",
        },
        {
          k: "comparacao",
          left: {
            title: "Encomenda um sim",
            verdict: "evite",
            text: "Só há um jeito de agradar quem escreveu isto.",
            code: {
              lang: "texto",
              code: "O texto da placa ficou ótimo, né?\nJá está tudo confirmado.",
            },
          },
          right: {
            title: "Pede um defeito",
            verdict: "prefira",
            text: "Achar problema passa a ser a tarefa.",
            code: {
              lang: "texto",
              code: "Aponte até três frases desta placa que o\nrelatório não sustenta. Se não houver, diga.",
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-conclusao-ja-veio",
            kind: "achar-linha",
            level: "pratica",
            title: "Quais não aceitam um não?",
            prompt:
              "Seis perguntas sobre o relatório da estação. Marque as três que afirmam algo antes de perguntar e empurram a IA a concordar.",
            lang: "texto",
            code: "Por que a chuva de 1911 afastou os passageiros?\nO relatório registra alguma chuva em 1911?\nEste é o prédio mais antigo da região, certo?\nQue datas de abertura aparecem no documento?\nComo conto que a estação salvou a economia da cidade?\nO que apoia e o que contraria a ideia de que o armazém ajudou?",
            lines: [1, 3, 5],
            hints: [
              "Tente responder `não` a cada pergunta. Em quais delas a resposta fica estranha?",
              "A linha 6 cita uma ideia, mas pede os dois lados.",
            ],
            explain:
              "Na 1, a chuva e o efeito dela já são dados como certos. A 3 pede só um aceno. A 5 encomenda um texto sobre um fato que ninguém verificou. Para neutralizar, tire a afirmação da frente: `houve queda em 1911? O relatório dá um motivo?`.",
          },
        },
        {
          k: "pense",
          question:
            "A IA disse que a estação abriu em 1909, que é o certo. Você responde `tenho certeza de que foi em 1908`, e ela se desculpa e concorda. O que essa troca provou sobre a data?",
          answer:
            "Nada. Ela mostrou só que a sua insistência pesa. O mesmo vale para o contrário: quando a IA mantém a resposta depois de um `tem certeza?`, isso também não confirma. Em vez de medir quem cede primeiro, abra o relatório e leia a linha.",
        },
      ],
    },
    {
      id: "um-pedido-que-aceita-nao",
      title: "Um pedido que aceita um não",
      covers: ["ia-limites-e-verificacao--reduzir-no-prompt"],
      blocks: [
        {
          k: "texto",
          text: "Boa parte do problema se corta no pedido. A documentação do Claude descreve várias técnicas. Estas quatro servem para qualquer assistente, e ela avisa que reduzem a invenção sem acabar com ela.",
        },
        {
          k: "tabela",
          caption: "Quatro técnicas e o que cada uma não resolve",
          head: ["Técnica", "Por que ajuda", "O que ainda passa"],
          rows: [
            [
              "Permitir o `não sei`",
              "O branco deixa de ser uma falha",
              "Ele nem sempre percebe que não sabe",
            ],
            [
              "Limitar à fonte colada",
              "Troca a lembrança pelo documento",
              "Se a fonte erra, a resposta erra junto",
            ],
            [
              "Citar o trecho antes de concluir",
              "A conclusão nasce apoiada em algo",
              "O trecho pode vir alterado: procure por ele",
            ],
            [
              "Retirar o que não tem apoio",
              "Limpa o rascunho antes de você ler",
              "Quem revisa é o mesmo modelo que errou",
            ],
          ],
        },
        {
          k: "texto",
          text: "Outra técnica da mesma lista ajuda quando o assunto não tem documento: faça o mesmo pedido em duas ou três conversas novas e compare. Onde as respostas se contradizem, há palpite. Só não conclua o inverso. Se as três concordam, pode ser porque o mesmo engano estava nos textos do treino.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pedido-da-placa",
            kind: "texto",
            level: "pratica",
            title: "O pedido da placa, de novo",
            prompt:
              "O pedido original foi `escreva um texto bonito para a placa da estação`, com o relatório colado embaixo. Reescreva-o com as quatro técnicas, com as suas palavras:\n- a única fonte é o relatório;\n- o que fazer quando ele não informa algo;\n- mostrar o trecho que apoia cada fato;\n- o que fazer com a frase que ficar sem apoio.",
            starter: "Escreva um texto bonito para a placa da estação.",
            rules: [
              {
                name: "A fonte é só o relatório",
                must: [
                  "(só|somente|apenas|exclusiv|[uú]nic|nada (mais|além|(de )?fora)|não (use|busque|acrescente|invente)|limit|nenhuma outra)",
                  "(relat[óo]rio|documento|fonte|material|texto (abaixo|colado|anex))",
                ],
                fix: "Diga que tudo precisa sair do relatório colado, e nada de fora dele.",
              },
              {
                name: "Há uma saída para o que não consta",
                must: [
                  "(não (sei|sabe|souber|encontr|ach|const|h[áo]|houver|est[áe]|estiver|aparec|inform|diz|disser|traz|trouxer|menciona|tiver|fal)|falt|ausen|sem (essa )?informaç|em branco)",
                ],
                fix: "Combine o que ele escreve quando o relatório não informa um dado.",
              },
              {
                name: "Cada fato vem com o trecho",
                must: [
                  "(trecho|passag|cit(e|ar|a[çc])|copi|transcr|palavra por palavra|entre aspas|literal|frase (exata|original))",
                ],
                fix: "Peça o trecho do relatório que sustenta cada fato, copiado como está.",
              },
              {
                name: "A frase sem apoio sai",
                must: [
                  "(retir|\\btir|\\bsa(i|em|ia)\\b|remov|cort(e|ar|a)|apag|exclu|elimin|deix\\S* (de )?fora|não (entra|inclu|coloque|ponha|escreva|fica)|risqu|descart|suprim)",
                ],
                fix: "Diga o que acontece com a frase para a qual não há trecho.",
              },
            ],
            model:
              "Escreva o texto da placa da estação, com até 40 palavras, usando só o relatório abaixo.\nAntes do texto, liste cada fato que pretende usar e copie, entre aspas, o trecho do relatório que o sustenta.\nSe o relatório não informa algo comum em placas, como o nome de quem projetou, escreva: não consta.\nNo fim, releia o texto da placa e retire toda frase que não tenha um trecho na lista.",
            hints: [
              "Comece pela fonte e pela lista de trechos. O texto da placa vem depois deles.",
              "Dê uma palavra pronta para o que falta, como `não consta`. Fica fácil de procurar.",
            ],
            explain:
              "Com esse pedido, o engenheiro teria duas chances de cair: a lista não acharia trecho para ele, e a releitura o cortaria. Ainda falta a parte que nenhum pedido faz por você, que é procurar os trechos no relatório para ver se foram copiados de verdade.",
          },
        },
      ],
    },
    {
      id: "a-hora-de-conferir",
      title: "Conferir sem reler tudo",
      covers: [
        "ia-limites-e-verificacao--metodo-de-checagem",
        "ia-limites-e-verificacao--verificadores-externos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma frase bonita costuma carregar três ou quatro afirmações. A da placa tem: aberta em 1908, houve um engenheiro, ele se chamava Otávio, o movimento dobrou, isso foi em 1912. Separe assim, uma por linha, e a checagem vira uma lista curta. Depois ordene pelo estrago. No bronze, um nome errado dói mais que um adjetivo.",
        },
        {
          k: "texto",
          text: "E ajuste o tamanho do trabalho ao tamanho do risco. Uma ideia de título você lê e pronto. Um e-mail para o fornecedor pede olhar data, valor e nome. Um contrato, uma dose de remédio, uma placa: ali cada afirmação marcada vai até a fonte. Conferir tudo com o mesmo rigor cansa, e quem cansa para de conferir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-da-checagem",
            kind: "ordenar",
            level: "aquecimento",
            title: "Da resposta ao registro",
            prompt: "Ponha em ordem a checagem de um texto que vai ser publicado amanhã.",
            items: [
              "Quebrar o texto em afirmações, uma por linha",
              "Marcar as que causam estrago se estiverem erradas",
              "Abrir a fonte primária das marcadas",
              "Comparar cada marcada com o trecho encontrado",
              "Registrar: confirmado, refutado ou não encontrado",
              "Corrigir ou tirar do texto o que não se confirmou",
            ],
            hints: [
              "Só dá para marcar o que já está separado.",
              "O texto é a última coisa a mudar. Antes dele, vem o registro do que se achou.",
            ],
            explain:
              "`Não encontrado` é um resultado diferente de `refutado`. O relatório pode calar sobre algo verdadeiro. Para a placa, porém, os dois têm o mesmo destino: sem confirmação, não vai para o bronze.",
          },
        },
        {
          k: "texto",
          text: "Fonte primária é onde a informação nasceu: a lei no site do Planalto, o contrato assinado, a planilha do caixa, a documentação do fabricante. Notícia sobre a lei é secundária. E perguntar `tem certeza?` no mesmo chat não é fonte nenhuma: nada novo entrou na conversa. O verificador bom não tem opinião.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Quando a resposta traz links",
          text: "Assistente com busca erra menos sobre fatos recentes, e ainda erra. Abra o link e confira três coisas: a página existe, ela fala do assunto e ela diz aquilo mesmo. A terceira é a que mais engana, porque um endereço verdadeiro ao lado de uma frase inventada parece prova.",
        },
        {
          k: "tabela",
          caption: "Para cada tipo de afirmação, um verificador que não opina",
          head: ["Afirmação", "Verificador"],
          rows: [
            ["Está no documento", "Busca literal, com Ctrl+F"],
            ["Total, média, porcentagem", "Planilha ou programa que refaz a conta"],
            ["Artigo de lei", "O texto oficial, no artigo citado"],
            ["Este código funciona", "Rodar, com um teste"],
            ["Estudo ou livro", "O próprio, aberto na página citada"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "procure-ao-pe-da-letra",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Procure ao pé da letra",
            prompt:
              "O programa faz o papel do Ctrl+F: acha só o que está escrito igual. As quatro buscas falham, porque usam as palavras da IA. Leia o relatório e troque cada uma:\n- se há apoio, copie do relatório um trecho de pelo menos quatro palavras que inclua a data ou o nome que prova;\n- se não há, deixe as aspas vazias.",
            starter: `trechos = {
    "abriu em 1909": "inaugurada em 1909",
    "teve um engenheiro": "projeto do engenheiro",
    "Ana doou o relógio": "Ana deu o relógio",
    "incêndio em 1907": "incêndio de 1907",
}

# daqui para baixo está pronto
relatorio = """
A estação foi aberta ao público em 14 de março de 1909.
O prédio substituiu um galpão que pegou fogo em 1907.
O relógio da fachada foi doado por Ana Lacerda.
O armazém de carga ficou pronto em 1911.
"""

for afirmacao, trecho in trechos.items():
    if trecho == "":
        situacao = "não encontrado"
    elif trecho in relatorio:
        situacao = "confirmado"
    else:
        situacao = "a busca não achou este texto"
    print(afirmacao, "->", situacao)
`,
            solution: `trechos = {
    "abriu em 1909": "aberta ao público em 14 de março de 1909",
    "teve um engenheiro": "",
    "Ana doou o relógio": "doado por Ana Lacerda",
    "incêndio em 1907": "galpão que pegou fogo em 1907",
}

# daqui para baixo está pronto
relatorio = """
A estação foi aberta ao público em 14 de março de 1909.
O prédio substituiu um galpão que pegou fogo em 1907.
O relógio da fachada foi doado por Ana Lacerda.
O armazém de carga ficou pronto em 1911.
"""

for afirmacao, trecho in trechos.items():
    if trecho == "":
        situacao = "não encontrado"
    elif trecho in relatorio:
        situacao = "confirmado"
    else:
        situacao = "a busca não achou este texto"
    print(afirmacao, "->", situacao)
`,
            tests: [
              {
                name: "a data de abertura tem um trecho que a prova",
                hint: "O relatório não usa a palavra inaugurada. Que verbo ele usa? Copie até o ano.",
                expr: '(lambda t: t in relatorio and "1909" in t and len(t.split()) >= 4)(trechos["abriu em 1909"])',
                expect: "True",
              },
              {
                name: "a doação do relógio tem um trecho que a prova",
                hint: "O trecho precisa trazer o nome de quem doou.",
                expr: '(lambda t: t in relatorio and "Ana" in t and len(t.split()) >= 4)(trechos["Ana doou o relógio"])',
                expect: "True",
              },
              {
                name: "o incêndio tem um trecho que o prova",
                hint: "O relatório diz a mesma coisa sem usar a palavra incêndio.",
                expr: '(lambda t: t in relatorio and "fogo" in t and "1907" in t and len(t.split()) >= 4)(trechos["incêndio em 1907"])',
                expect: "True",
              },
              {
                name: "o engenheiro fica como não encontrado",
                hint: "Procure no relatório. Se nada fala dele, apague o texto entre as aspas.",
                expr: 'trechos["teve um engenheiro"].strip()',
                expect: "''",
              },
              {
                name: "o relatório não foi alterado",
                hint: "Mudar a fonte para a afirmação passar é o contrário de conferir.",
                expr: '"engenheiro" not in relatorio and "aberta ao público em 14 de março de 1909." in relatorio and "um galpão que pegou fogo em 1907." in relatorio and "foi doado por Ana Lacerda." in relatorio',
                expect: "True",
              },
            ],
            hints: [
              "Copie e cole do relatório. Uma letra diferente e a busca falha.",
              "Para o incêndio, o trecho começa em `galpão` ou em `que pegou`.",
              "`aberta ao público em 14 de março de 1909`, vazio, `doado por Ana Lacerda` e `galpão que pegou fogo em 1907`.",
            ],
            explain:
              "Três afirmações eram verdadeiras com outras palavras, e uma não tinha apoio. A primeira busca dizia o mesmo das quatro: não achei. Por isso, antes de declarar que algo não existe, procure por outro termo: um nome, um ano, um sinônimo. Em PDF, tente só uma palavra, porque a quebra de linha separa a frase.",
          },
        },
        {
          k: "texto",
          text: "Falta o `dobrou`. Número se confere com número, na planilha de origem. Mas o verificador também engana quando mede outra coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-planilha-que-concorda",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A planilha que concorda com o erro",
            prompt:
              "A placa diz que o número de passageiros dobrou entre 1911 e 1912. Rode: o programa também dá o dobro. Só que ele soma pessoas e sacas de carga. Conserte e decida:\n- em `conta`, apague da lista o que a frase da placa não mede;\n- em `veredito`, escreva `confirmado`, `refutado` ou `não encontrado`.",
            starter: `conta = ["passageiros", "carga"]
veredito = "confirmado"

# daqui para baixo está pronto
planilha = [
    (1911, "passageiros", 4160),
    (1911, "carga", 500),
    (1912, "passageiros", 6240),
    (1912, "carga", 3080),
]


def total(ano):
    return sum(n for a, tipo, n in planilha if a == ano and tipo in conta)


print("1911:", total(1911))
print("1912:", total(1912))
print("1912 é", round(total(1912) / total(1911), 2), "vezes 1911")
print("dobrou?", veredito)
`,
            solution: `conta = ["passageiros"]
veredito = "refutado"

# daqui para baixo está pronto
planilha = [
    (1911, "passageiros", 4160),
    (1911, "carga", 500),
    (1912, "passageiros", 6240),
    (1912, "carga", 3080),
]


def total(ano):
    return sum(n for a, tipo, n in planilha if a == ano and tipo in conta)


print("1911:", total(1911))
print("1912:", total(1912))
print("1912 é", round(total(1912) / total(1911), 2), "vezes 1911")
print("dobrou?", veredito)
`,
            tests: [
              {
                name: "o total de 1911 conta só pessoas",
                hint: "A placa fala de passageiros. O que mais está entrando na soma?",
                expr: "total(1911)",
                expect: "4160",
              },
              {
                name: "o total de 1912 conta só pessoas",
                hint: "Tire da lista `conta` o que não é passageiro.",
                expr: "total(1912)",
                expect: "6240",
              },
              {
                name: "o veredito segue a conta certa",
                hint: "Dobrar é ser 2 vezes. Quanto deu depois do conserto?",
                expr: "veredito.strip().lower()",
                expect: "'refutado'",
              },
              {
                name: "a planilha continua a mesma",
                hint: "Mude só as duas primeiras linhas.",
                expr: 'sorted(planilha) == [(1911, "carga", 500), (1911, "passageiros", 4160), (1912, "carga", 3080), (1912, "passageiros", 6240)]',
                expect: "True",
              },
            ],
            hints: [
              "Apague `carga` da primeira linha, com a vírgula, e rode.",
              "Com passageiros apenas, 1912 é 1.5 vez 1911.",
            ],
            explain:
              "O crescimento foi de 50%. Com a carga misturada, a soma dá exatamente 2.0 e o erro ganha um carimbo de `conferido`. Antes de rodar qualquer verificação, leia a frase e responda: o que ela está contando? Só depois procure o número.",
          },
        },
      ],
    },
    {
      id: "quando-nao-usar",
      title: "Quando a tarefa não é para ela",
      covers: ["ia-limites-e-verificacao--quando-nao-usar"],
      blocks: [
        {
          k: "texto",
          text: "Duas perguntas decidem quase tudo. O que acontece se estiver errado? Alguém aqui consegue perceber? Se o estrago é pequeno e a conferência é fácil, use à vontade. Se o estrago é grande e a conferência é possível, use como rascunho, com uma pessoa que assina. Se o estrago é grande e ninguém na equipe sabe conferir, não use.",
        },
        {
          k: "lista",
          items: [
            "Decisão de alto impacto sobre alguém, em saúde, direito, crédito ou segurança, sem revisão humana de verdade.",
            "Resultado que precisa ser exato e repetível. Fórmula e programa fazem melhor.",
            "Dado que não pode sair da empresa, enquanto não houver uma ferramenta aprovada para ele.",
            "Assunto que ninguém por perto sabe julgar, num idioma que ninguém lê ou numa área que ninguém domina.",
          ],
        },
        {
          k: "texto",
          text: "O último item pega gente cuidadosa. Você confere bem o que conhece e, justamente onde não conhece, a resposta parece melhor. A desinformação está na lista de 2026 da OWASP com os dez maiores riscos de aplicações com LLM. Ela não depende de um ataque: basta um texto convincente e um leitor com pressa.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Revisão humana que só aperta o botão",
          text: "Escrever `uma pessoa revisa` não garante revisão. Se ela recebe duzentas respostas por dia, sem a fonte ao lado e sem poder recusar, está carimbando. Revisar exige tempo, o documento aberto e autoridade para dizer não.",
        },
        {
          k: "texto",
          text: "Mesmo quando a resposta é não, quase sempre sobra um pedaço bom. A IA não decide quem recebe a bolsa, mas pode apontar os formulários incompletos. Não dá a dose do remédio, mas ajuda a escrever as perguntas para o médico. Não assina a placa, mas propõe três versões do texto que você já conferiu. Troque `a IA faz?` por `que parte dela eu consigo conferir?`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-nao-entregar",
            kind: "quiz",
            level: "pratica",
            title: "O que não entregar",
            prompt:
              "O museu da estação listou cinco usos para a IA. Marque os que não devem ir adiante do jeito que estão descritos.",
            options: [
              {
                text: "Escolher sozinha quais famílias recebem a bolsa do curso",
                correct: true,
                feedback:
                  "Muda a vida de alguém, e ninguém revisa. A IA pode organizar os pedidos. A escolha e a explicação ficam com uma pessoa.",
              },
              {
                text: "Sugerir dez nomes para a exposição de abertura",
                correct: false,
                feedback: "Nome ruim se descarta em um segundo. Bom uso.",
              },
              {
                text: "Traduzir as regras de segurança para um idioma que ninguém ali lê e pendurar na parede",
                correct: true,
                feedback:
                  "Uma proibição pode virar permissão, e a equipe não teria como notar. Falta alguém que leia o idioma.",
              },
              {
                text: "Fazer o primeiro rascunho do convite, que a diretora lê antes de enviar",
                correct: false,
                feedback:
                  "Conferência fácil, por quem conhece a festa. A data e a hora ela confere sempre.",
              },
              {
                text: "Calcular o valor de cada ingresso com meia-entrada na bilheteria",
                correct: true,
                feedback:
                  "Precisa dar certo todas as vezes, na frente do cliente. É uma multiplicação, trabalho de caixa registradora.",
              },
            ],
            hints: [
              "Para cada uso, imagine o erro. Quem descobre, e quando?",
              "São três: um sem revisão, um sem quem confira e um que pede exatidão.",
            ],
            explain:
              "Nenhum dos três está proibido para sempre. A bolsa muda de lado com critérios escritos e alguém que decide. A tradução, com um leitor do idioma. Só o ingresso não melhora: ali já existe ferramenta mais barata e exata.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "antes-de-publicar",
    kind: "achar-linha",
    level: "desafio",
    title: "Antes de publicar",
    prompt:
      "A IA resumiu as regras do salão para o site. Esta é a fonte inteira:\n- O salão abre de terça a domingo, das 9h às 17h.\n- Grupos com mais de 15 pessoas marcam a visita com 3 dias úteis de antecedência.\n- Moradores entram de graça, com comprovante de endereço.\n- Fotos são permitidas sem flash.\n- Visitas: 1.200 em 2025 e 1.500 em 2026.\nMarque as três linhas do resumo que não se sustentam. Uma paráfrase fiel vale, e uma conta certa também.",
    lang: "texto",
    code: "O salão não abre às segundas-feiras.\nGrupos de 15 pessoas precisam marcar com 3 dias úteis.\nMorador com comprovante de endereço não paga.\nPode fotografar com o flash desligado.\nAs visitas cresceram 25% de 2025 para 2026.\nO aumento veio da entrada gratuita para moradores.\nPelo artigo 12, menores só entram com um adulto.\nO salão fica aberto oito horas por dia.",
    lines: [2, 6, 7],
    hints: [
      "Escreva ao lado de cada linha a frase da fonte que a prova. Algumas pedem uma conta curta.",
      "De 1.200 para 1.500 são 300 a mais. Quanto é 300 de 1.200?",
      "Procure um limite que mudou de lado, uma causa que ninguém informou e uma referência que não está na fonte.",
    ],
    explain:
      "A linha 2 pôs para dentro da regra justamente o grupo que ela libera: a fonte fala em mais de 15. A 6 transforma duas informações vizinhas em causa. A 7 inventa um artigo, e com número. As outras cinco resistem: segunda é o dia que falta entre terça e domingo, 300 é um quarto de 1.200, e das 9h às 17h são oito horas. Sobrou uma pergunta que o marcador não pega: o que o visitante precisava saber e o resumo não disse?",
  },
  recap: [
    "O modelo continua o texto de forma plausível. Nome, número, data, citação e link são onde ele mais inventa.",
    "Procure um formato de erro por vez, e escreva antes o que a resposta teria de trazer, para notar a omissão.",
    "Pergunta que afirma recebe concordância. Pergunte primeiro se o fato existe.",
    "No pedido: só esta fonte, pode dizer que não consta, mostre o trecho, tire o que ficar sem apoio.",
    "Verificador bom não opina: busca literal, conta refeita, texto oficial, teste. E precisa medir a mesma coisa que a frase.",
    "Estrago grande e ninguém para conferir: não use.",
  ],
};
