import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-claude-modelos-e-escolha",
  opening:
    "Quarta-feira, três da tarde, e o limite de uso da semana acabou. O Rafa, que cuida de uma loja de sementes, tinha passado a manhã separando 900 mensagens de clientes em quatro caixas, com o modelo mais capaz no esforço máximo. O contrato novo do fornecedor, de 30 páginas, vence amanhã e ninguém leu. Ele gastou a força toda onde ela não fazia falta.",
  goal: "No fim você lê a ficha oficial de um modelo, calcula o que cada escolha consome, reconhece se faltou informação, esforço ou capacidade e escolhe, com os seus casos, a combinação mais simples que passa.",
  chapters: [
    {
      id: "quatro-degraus",
      title: "Quatro degraus",
      covers: ["ia-claude-modelos-e-escolha--familias"],
      blocks: [
        {
          k: "texto",
          text: "Claude é uma família de modelos, e cada nome marca um degrau. Subir um degrau costuma trazer mais capacidade, mais espera e mais consumo. O número que vem depois do nome é a geração, e troca várias vezes por ano. O degrau dura mais que o número, então aprenda os degraus.",
        },
        {
          k: "tabela",
          caption:
            "As quatro famílias, pela página oficial lida em 27 de dezembro de 2026. Na coluna da direita, tarefas da loja de sementes.",
          head: ["Família", "Feita para", "Na loja"],
          rows: [
            [
              "Haiku",
              "Muito volume e pressa: classificar, extrair, encaminhar",
              "Separar 900 mensagens em quatro caixas",
            ],
            [
              "Sonnet",
              "Equilíbrio entre velocidade e inteligência, em tarefa bem delimitada",
              "Analisar a planilha de vendas do mês e escrever o boletim",
            ],
            [
              "Opus",
              "Trabalho longo de código e de escritório, com muitas partes",
              "Refazer o sistema de estoque, que tem quarenta arquivos",
            ],
            [
              "Fable",
              "O mais capaz aberto a todos: raciocínio exigente, tarefas de horas",
              "O que o Opus tentou com mais esforço e não resolveu",
            ],
          ],
        },
        {
          k: "texto",
          text: "Há também um modelo chamado Mythos, com acesso restrito a organizações verificadas. Se alguém recomendar esse, a primeira pergunta é se você consegue usar.",
        },
        {
          k: "texto",
          text: "Repare que a tabela fala de tarefas, e nenhuma linha diz `para gente importante`. O diretor que pede a lista de telefones precisa do Haiku. A estagiária que revisa o contrato talvez precise do Opus. O degrau segue o trabalho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-qual-degrau-comecar",
            kind: "lacunas",
            level: "aquecimento",
            title: "Por qual degrau começar",
            prompt:
              "Quatro tarefas de outra empresa, uma editora pequena. Com a tabela na mão, escreva em cada lacuna a família pela qual você começaria o teste. Cada família aparece uma vez.",
            lang: "texto",
            template:
              "Marcar 3 mil fichas de livro com um de seis gêneros,\numa resposta de uma palavra para cada.\nComeçar por {{1}}\n\nLer a planilha de devoluções do mês e escrever\numa página para a reunião de sexta.\nComeçar por {{2}}\n\nMigrar o site inteiro, com 60 arquivos de código,\nnum trabalho que dura a tarde.\nComeçar por {{3}}\n\nCruzar oito anos de contratos numa pesquisa de várias\netapas, em que o Opus com mais esforço já falhou.\nComeçar por {{4}}",
            blanks: [
              { accept: ["Haiku", "Claude Haiku"], ignoreCase: true },
              { accept: ["Sonnet", "Claude Sonnet"], ignoreCase: true },
              { accept: ["Opus", "Claude Opus"], ignoreCase: true },
              { accept: ["Fable", "Claude Fable"], ignoreCase: true },
            ],
            hints: [
              "Olhe duas coisas em cada tarefa: quantas vezes ela se repete e quantas partes precisam combinar entre si.",
              "Uma palavra por ficha é volume. Uma planilha e uma página é tarefa delimitada. Sessenta arquivos dependem uns dos outros.",
            ],
            explain:
              "O verbo é `começar`. A tabela dá a hipótese, e quem confirma são os seus casos. Pode acontecer de o Haiku escrever uma página que serve, ou de o Sonnet dar conta da migração. Descobrir isso leva menos tempo quando você parte do degrau provável.",
          },
        },
      ],
    },
    {
      id: "a-ficha-linha-por-linha",
      title: "A ficha, linha por linha",
      covers: ["ia-claude-modelos-e-escolha--ler-a-pagina-de-modelos"],
      blocks: [
        {
          k: "texto",
          text: "O Rafa perguntou ao próprio Claude qual modelo usar, e recebeu uma resposta segura e velha. Faz sentido: o que o modelo sabe vem do treino, e o treino tem data de corte. Modelo lançado depois disso não existe para ele. A página de modelos da documentação existe, e se lê em dois minutos quando você sabe o que cada linha promete.",
        },
        {
          k: "tabela",
          caption: "O que cada linha da ficha responde, e a confusão que ela costuma causar",
          head: ["Linha", "Responde", "Confusão comum"],
          rows: [
            [
              "Janela de contexto",
              "Quanto cabe na conversa inteira, com arquivos e resposta",
              "Achar que é o tamanho da resposta",
            ],
            [
              "Saída máxima",
              "O maior texto que sai de uma vez",
              "Pedir um livro num pedido só, porque a janela é grande",
            ],
            [
              "Corte de conhecimento",
              "Até quando o que ele sabe é confiável",
              "Confundir com a data de lançamento",
            ],
            [
              "Esforço padrão",
              "O nível usado quando você não escolhe nenhum",
              "Supor que é igual em todos",
            ],
            [
              "Preço por token",
              "Dois valores, por milhão: o que entra e o que sai",
              "Olhar só o de entrada",
            ],
            [
              "Data de retirada",
              "Até quando ele fica no ar, pelo menos",
              "Descobrir no dia em que parou",
            ],
          ],
        },
        {
          k: "texto",
          text: "O preço de saída merece atenção. Em 27 de dezembro de 2026, nas quatro famílias atuais, cada token que sai custava cinco vezes o que entra. E o raciocínio do modelo é cobrado como saída, mesmo quando você não o vê. Por isso um pedido curto pode sair caro: a conta está no que ele pensou.",
        },
        {
          k: "texto",
          text: "Duas linhas interessam a quem programa: os níveis de esforço que o modelo aceita, porque nem todo modelo tem todos, e o nome dele em cada plataforma de nuvem, que muda de uma para outra. Copie o nome dali. Escrito de memória, ele costuma apontar para um modelo antigo, ou para nenhum.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ficha-desmente",
            kind: "achar-linha",
            level: "pratica",
            title: "A ficha desmente",
            prompt:
              "Em cima está a ficha de um modelo inventado, o M. Embaixo, o que um colega concluiu dela. Marque as três conclusões que a ficha desmente.",
            lang: "texto",
            code: "FICHA DO MODELO M\nJanela de contexto: 200 mil tokens\nSaída máxima: 64 mil tokens\nConhecimento confiável até: março\nLançamento: julho\nEsforço padrão: médio\nPreço por milhão de tokens: entrada 2 créditos, saída 10 créditos\n\nCONCLUSÕES DO COLEGA\nUm relatório de 150 mil tokens cabe na conversa.\nEle escreve esses 150 mil tokens numa resposta só.\nComo saiu em julho, já conhece a lei aprovada em maio.\nSem escolher nada, ele trabalha no esforço médio.\nResponder 1 milhão de tokens custa o mesmo que ler 1 milhão.",
            lines: [11, 12, 14],
            hints: [
              "Compare cada conclusão com uma linha só da ficha. Qual limite vale para ler e qual vale para escrever?",
              "Maio fica entre março e julho. De qual das duas datas depende o que ele sabe?",
            ],
            explain:
              "Ler e escrever têm limites diferentes, e o conhecimento para no corte, meses antes do lançamento. Para a lei de maio, cole o texto dela ou use a busca na web. E responder custa cinco vezes mais que ler nesta ficha: pedir `responda em uma palavra` economiza mais do que encurtar a pergunta.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-conta-da-triagem",
            kind: "numero",
            level: "pratica",
            title: "A conta da triagem",
            prompt:
              "O Rafa quer passar as 900 mensagens da semana pelo modelo M. Cada pedido leva 1.000 tokens, entre as instruções e a mensagem, e volta com 100, contando o raciocínio. A ficha cobra 2 créditos por milhão que entra e 10 por milhão que sai. Quantos créditos a semana consome? Responda com uma casa decimal.",
            answer: 2.7,
            tolerance: 0.04,
            unit: "créditos",
            hints: [
              "Faça duas contas separadas: tudo o que entra e tudo o que sai.",
              "Entram 900 mil tokens, que é 0,9 milhão. Saem 90 mil, que é 0,09 milhão.",
            ],
            explain:
              "São 1,8 de entrada e 0,9 de saída. A saída é um décimo do que entra e um terço da conta. Os créditos aqui são inventados, e a conta é a mesma com os preços da página. No app você não paga por token, mas a lógica continua: modelo, esforço e tamanho da conversa gastam o limite do plano.",
          },
        },
      ],
    },
    {
      id: "o-botao-do-esforco",
      title: "O botão do esforço",
      covers: ["ia-claude-modelos-e-escolha--esforco", "ia-claude-modelos-e-escolha--no-app"],
      blocks: [
        {
          k: "texto",
          text: "Entre um degrau e outro há um botão que muita gente nunca tocou. O esforço diz quanto trabalho o modelo põe na resposta: quanto pensa, quantas ferramentas chama, quanto escreve. O mesmo modelo, com o esforço baixo, vai direto ao ponto. No máximo, ele examina alternativas, confere e explica.",
        },
        {
          k: "texto",
          text: "No app do Claude, clique no nome do modelo, ao lado do botão de enviar. Ali você troca o modelo e abre `Esforço`. O nível recomendado vem marcado como `Padrão`. A troca vale a partir da próxima resposta, no meio da conversa mesmo. O que aparece no menu depende do plano, do modelo e, em conta de empresa, do que o administrador liberou.",
        },
        {
          k: "tabela",
          caption: "Os níveis no app, segundo a ajuda oficial em dezembro de 2026",
          head: ["Nível", "Quando usar", "O que você paga por isso"],
          rows: [
            [
              "Baixo e médio",
              "Rotina: triagem, resumo curto, e-mail",
              "Pouco. O limite rende mais",
            ],
            ["Alto", "Equilíbrio para quase tudo que exige análise", "Espera e consumo maiores"],
            [
              "Muito alto",
              "Código e tarefas longas, de muitos passos",
              "Bem mais tokens que no alto",
            ],
            [
              "Máximo",
              "O problema mais difícil, em que errar custa caro",
              "O maior gasto e a maior espera",
            ],
          ],
        },
        {
          k: "texto",
          text: "Alguns modelos mostram ainda um botão `Pensamento`, que liga e desliga o raciocínio antes da resposta. Em outros ele não aparece, porque o raciocínio fica sempre ligado. Nesses, para gastar menos, baixe o esforço.",
        },
        {
          k: "texto",
          text: "O esforço é um sinal de comportamento, e não um teto. Você não compra mil tokens de raciocínio: você diz `capriche` ou `seja breve`, e o modelo decide quanto aquele pedido merece. Uma pergunta difícil no nível baixo ainda faz ele pensar, só que menos do que pensaria no alto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mesmo-nivel-gasto-diferente",
            kind: "quiz",
            level: "pratica",
            title: "Mesmo nível, gasto diferente",
            prompt:
              "O Rafa fixou o esforço em médio e mandou dois pedidos ao mesmo modelo. `Que horas abre a loja?` gastou 60 tokens. `Este contrato permite reajuste no meio do ano?` gastou 4 mil. Ele acha que o botão está com defeito. O que você diz?",
            options: [
              {
                text: "Está com defeito: o nível médio deveria gastar parecido nas duas",
                correct: false,
                feedback:
                  "Seria assim se médio fosse uma quantidade. Ele é uma orientação de quanto capricho pôr, e as duas perguntas pedem trabalhos muito diferentes.",
              },
              {
                text: "É normal: o nível orienta, e cada pedido puxa o trabalho que precisa",
                correct: true,
                feedback:
                  "Isso. Para prever o gasto, meça nos seus casos. O nome do nível sozinho não dá o número.",
              },
              {
                text: "O contrato passou do limite, e o app subiu sozinho para o máximo",
                correct: false,
                feedback:
                  "O nível continua o que você escolheu. O que cresceu foi o trabalho dentro dele.",
              },
              {
                text: "A primeira gastou pouco porque ele respondeu sem ler a pergunta",
                correct: false,
                feedback:
                  "Uma pergunta simples se resolve com pouco. Gasto baixo, sozinho, não indica resposta ruim.",
              },
            ],
            hints: [
              "Se o nível fosse um limite exato, as duas gastariam quase o mesmo. É isso que a documentação promete?",
              "Pense em pedir `capriche` a uma pessoa em duas tarefas de tamanhos diferentes.",
            ],
            explain:
              "Essa diferença aparece na fatura e no relógio. Dez perguntas simples no nível alto podem gastar menos que um contrato no baixo. Por isso a comparação entre níveis só vale com os mesmos pedidos nos dois.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Levar o nível de um modelo para outro",
          text: "O padrão muda de modelo para modelo: na API, em dezembro de 2026, era alto no Fable e médio nas outras três famílias. E o mesmo nome não rende o mesmo trabalho em dois modelos. Trocou de modelo, comece do padrão dele e teste de novo.",
        },
      ],
    },
    {
      id: "que-alavanca-puxar",
      title: "Que alavanca puxar",
      covers: ["ia-claude-modelos-e-escolha--modelo-esforco-ou-contexto"],
      blocks: [
        {
          k: "texto",
          text: "A resposta veio ruim. A mão vai para o menu e troca pelo modelo mais capaz. Às vezes resolve, e muitas vezes só deixa o erro mais bem escrito. Antes de trocar, olhe a resposta e pergunte o que faltou. São quatro faltas, e cada uma tem a sua alavanca.",
        },
        {
          k: "diagrama",
          caption: "Leia de cima para baixo e pare no primeiro sim",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "ruim", label: "Resposta ruim", accent: true },
              { id: "info", label: "Faltou informação?", hint: "Anexe ou cole" },
              {
                id: "formato",
                label: "Conteúdo certo, forma errada?",
                hint: "Instrução e exemplo",
              },
              { id: "raso", label: "Raciocínio raso ou pulou parte?", hint: "Suba o esforço" },
              { id: "capaz", label: "Com esforço alto ainda erra?", hint: "Suba de família" },
            ],
            edges: [
              { from: "ruim", to: "info" },
              { from: "info", to: "formato", label: "não" },
              { from: "formato", to: "raso", label: "não" },
              { from: "raso", to: "capaz", label: "já subiu" },
            ],
          },
        },
        {
          k: "texto",
          text: "A ordem tem motivo. Informação vem primeiro porque nenhum modelo adivinha a cláusula que você não mandou, e o mais capaz inventa uma cláusula mais convincente. O esforço vem antes da família porque muda uma coisa só: o modelo é o mesmo, o jeito de escrever é o mesmo, e você sabe o que fez efeito.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-faltou",
            kind: "associar",
            level: "pratica",
            title: "O que faltou?",
            prompt:
              "Cinco respostas ruins que o Rafa recebeu. Ligue cada uma ao primeiro conserto a tentar.",
            pairs: [
              {
                left: "Ele cita um prazo de entrega, e o anexo de prazos não foi enviado",
                right: "Mandar o documento que ficou de fora",
              },
              {
                left: "Achou as quatro multas certas, e as escreveu em parágrafo; o sistema lê tabela",
                right: "Mostrar um modelo de saída pronto",
              },
              {
                left: "Leu o contrato inteiro no nível baixo e comparou só duas das seis cláusulas",
                right: "Subir o esforço, no mesmo modelo",
              },
              {
                left: "Tudo enviado, nível máximo, e ainda se perde ao combinar oito tabelas",
                right: "Passar para a família de cima",
              },
              {
                left: "Somou uma coluna de 900 linhas e errou por pouco",
                right: "Tirar a conta dele e fazer na planilha",
              },
            ],
            hints: [
              "Comece por aquela em que a resposta era impossível com o que ele recebeu.",
              "Duas falam de trabalho mal feito. Numa delas o nível ainda pode subir; na outra, já está no topo.",
            ],
            explain:
              "Só uma das cinco pedia um modelo maior. A última lembra que existe a opção de não usar o modelo: soma exata é trabalho de planilha, ou de código que ele escreve e executa. Quando dois consertos parecem servir, tente o mais barato e mude uma coisa por vez.",
          },
        },
        {
          k: "pense",
          question:
            "O Claude errou a multa do contrato. Você sobe o esforço ao máximo, ele pensa por dois minutos e responde outra multa, com uma explicação ótima. Melhorou?",
          answer:
            "Você ainda não sabe. Abra o contrato e procure o trecho. Se a multa mora num anexo que não foi enviado, os dois minutos serviram para um palpite mais convincente. Peça a citação da página: quem não tem a página não consegue citar.",
        },
      ],
    },
    {
      id: "de-baixo-ou-de-cima",
      title: "De baixo para cima ou de cima para baixo",
      covers: ["ia-claude-modelos-e-escolha--duas-estrategias"],
      blocks: [
        {
          k: "texto",
          text: "Você tem uma tarefa e alguns casos com a resposta esperada, como na fase 1. Falta decidir por onde começar. A documentação descreve dois caminhos, e os dois terminam no mesmo lugar: a combinação mais simples que passa.",
        },
        {
          k: "comparacao",
          left: {
            title: "Começar econômico e subir",
            verdict: "neutro",
            text: "Bom para volume, pressa e tarefa fácil de conferir. Rode os casos no degrau de baixo e suba só se eles falharem por falta de capacidade. O risco é culpar o modelo por um pedido mal escrito.",
          },
          right: {
            title: "Começar capaz e descer",
            verdict: "neutro",
            text: "Bom para tarefa difícil, cara de errar ou ainda mal definida. Se nem o mais capaz acerta, o problema está no pedido ou no material. Quando acertar, baixe o esforço, depois a família, e pare antes de quebrar.",
          },
        },
        {
          k: "texto",
          text: "Mais simples que passa não quer dizer mais barato por pedido. Conte também o conserto. A documentação recomenda comparar o custo por tarefa concluída, porque um modelo que erra mais devolve trabalho para alguém: o cliente respondido errado, a ficha refeita, a sua manhã.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-barato-que-volta",
            kind: "numero",
            level: "pratica",
            title: "O barato que volta",
            prompt:
              "Nas 900 mensagens da semana, a combinação A manda 8% para a caixa errada, e a B manda 2%. Cada mensagem na caixa errada custa 3 minutos de alguém para achar e devolver. Quantos minutos por semana a A custa a mais que a B?",
            answer: 162,
            tolerance: 0,
            unit: "minutos",
            hints: [
              "Quantas mensagens erradas cada uma deixa por semana?",
              "São 72 contra 18. A diferença vezes 3 minutos.",
            ],
            explain:
              "Quase três horas de trabalho por semana. Compare isso com a diferença de consumo entre as duas, que na conta da triagem se media em poucos créditos. Às vezes o barato ganha mesmo assim, por exemplo quando ninguém precisa consertar o erro. O número decide, e não a fama do modelo.",
          },
        },
        {
          k: "texto",
          text: "Quando a resposta pode ser conferida por um programa, dá para juntar os dois caminhos: rode tudo no esforço baixo e repita no alto só o que falhou. Para isso a conferência precisa ser automática. Se é você quem relê as 900, a economia some no seu tempo.",
        },
      ],
    },
    {
      id: "um-nome-num-lugar-so",
      title: "Um nome, num lugar só",
      covers: ["ia-claude-modelos-e-escolha--reavaliar"],
      blocks: [
        {
          k: "texto",
          text: "A sua escolha tem prazo de validade. Três acontecimentos pedem uma nova rodada dos casos: saiu um modelo novo, o seu vai ser retirado, ou a tarefa mudou. A Anthropic avisa a retirada de um modelo público com pelo menos 60 dias. Parece muito, até você descobrir que o nome dele está em onze lugares e ninguém lembra quais.",
        },
        {
          k: "texto",
          text: "Trate o nome do modelo e o nível de esforço como uma configuração, escrita uma vez e lida por todos. Vale para programa, para a planilha do escritório e para o manual da equipe. `Use o modelo da linha 1 da aba Configuração` sobrevive à troca. O nome copiado em cada página, não.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-o-nome-vai-quebrar",
            kind: "achar-linha",
            level: "pratica",
            title: "Onde o nome vai quebrar",
            prompt:
              "O modelo M vai ser retirado e entra o N. Este é o material da loja, em quatro lugares. A linha 2 é a configuração, e é ali que a troca será feita. Marque as linhas que continuariam pedindo o M depois disso.",
            lang: "texto",
            code: "configuracao.txt\nmodelo = M\nesforco = medio\n\ntriagem.txt\nusar o modelo da configuracao\nresponder com uma palavra\n\nboletim.txt\nusar o modelo M no esforco alto\n\nmanual da equipe\nAbra o Claude e escolha M no menu.\nSe a resposta vier rasa, suba o esforco um nivel.\nEm marco o M errou datas. Conferir todas.",
            lines: [10, 13],
            hints: [
              "Imagine que a linha 2 já diz N. Quem ainda vai usar o M?",
              "Uma linha conta algo que aconteceu. Ela manda alguém usar o M?",
            ],
            explain:
              "O boletim pararia de funcionar, e a equipe procuraria no menu um nome que sumiu. A última linha fica como está: é história, e o histórico precisa do nome antigo para fazer sentido. Vale guardar ali também a data e o resultado dos casos, porque é com eles que o N vai ser comparado.",
          },
        },
        {
          k: "texto",
          text: "No dia da troca, rode os mesmos casos no modelo novo, no esforço padrão dele, antes de mexer no pedido. Se a nota cair, você vai saber que a causa foi o modelo. Se empatar, tente um degrau ou um nível abaixo: o que exigia o Opus no ano passado pode caber no Sonnet deste ano.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-regra-da-loja",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A regra da loja",
    prompt:
      "O Rafa testou cinco combinações na triagem (A a E) e cinco no contrato (F a J). Os resultados foram inventados para este exercício e já estão guardados. Rode, leia as duas tabelas e preencha as cinco primeiras linhas:\n- triagem: pelo menos 18 acertos em 20, em até 3 segundos por mensagem;\n- contrato: todas as perguntas que ele tinha como responder, em até 300 segundos;\n- uma pergunta do contrato falha em todas as combinações, porque o anexo dela não foi enviado. Ponha o código dela em `sem_documento`: ela sai da conta, e o total do contrato diminui;\n- em cada tarefa, escolha a combinação que passa e consome menos.",
    setup: `TRIAGEM = {
    "A": ("econômico, baixo", 15, 1, 1),
    "B": ("econômico, médio", 18, 2, 2),
    "C": ("intermediário, baixo", 19, 2, 5),
    "D": ("intermediário, médio", 20, 4, 8),
    "E": ("capaz, médio", 20, 9, 20),
}
PERGUNTAS = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"]
CONTRATO = {
    "F": ("econômico, médio", ["P3", "P5", "P6", "P8"], 20, 3),
    "G": ("intermediário, médio", ["P5", "P6"], 60, 9),
    "H": ("intermediário, alto", ["P6"], 150, 15),
    "I": ("capaz, médio", ["P6"], 140, 22),
    "J": ("capaz, alto", ["P6"], 400, 40),
}


def codigos(valor):
    itens = [valor] if isinstance(valor, str) else list(valor)
    return sorted({str(p).strip().upper() for p in itens if str(p).strip()})


def linha(letra, nome, acertos, total, segundos, creditos, meta):
    passa = acertos >= meta["acertos"] and segundos <= meta["segundos"]
    print(f"{letra} {nome:22}{acertos:>2}/{total}{segundos:>5} s{creditos:>4} créditos", "PASSA" if passa else "-")


def mostrar(meta_triagem, meta_contrato, fora):
    fora = codigos(fora)
    print("TRIAGEM")
    for letra, (nome, acertos, segundos, creditos) in TRIAGEM.items():
        linha(letra, nome, acertos, 20, segundos, creditos, meta_triagem)
    valem = [p for p in PERGUNTAS if p not in fora]
    print("CONTRATO, com", len(valem), "perguntas")
    for letra, (nome, erros, segundos, creditos) in CONTRATO.items():
        acertos = len([p for p in valem if p not in erros])
        linha(letra, nome, acertos, len(valem), segundos, creditos, meta_contrato)
        print("   errou:", *[p for p in erros if p in valem] or ["nenhuma"])
`,
    starter: `meta_triagem = {"acertos": 20, "segundos": 60}
meta_contrato = {"acertos": 8, "segundos": 600}
sem_documento = []
escolha_triagem = "E"
escolha_contrato = "J"

mostrar(meta_triagem, meta_contrato, sem_documento)
`,
    solution: `meta_triagem = {"acertos": 18, "segundos": 3}
meta_contrato = {"acertos": 7, "segundos": 300}
sem_documento = ["P6"]
escolha_triagem = "B"
escolha_contrato = "H"

mostrar(meta_triagem, meta_contrato, sem_documento)
`,
    tests: [
      {
        name: "a meta da triagem é a do enunciado",
        hint: "São dois números: o mínimo de acertos e o máximo de segundos.",
        expr: '(float(meta_triagem["acertos"]), float(meta_triagem["segundos"]))',
        expect: "(18.0, 3.0)",
      },
      {
        name: "a pergunta sem documento saiu da conta",
        hint: "Procure o código que aparece em `errou` nas cinco combinações do contrato.",
        expr: "codigos(sem_documento)",
        expect: "['P6']",
      },
      {
        name: "a meta do contrato cobra todas as perguntas que sobraram",
        hint: "Eram oito, e uma saiu. O tempo máximo está no enunciado.",
        expr: '(float(meta_contrato["acertos"]), float(meta_contrato["segundos"]))',
        expect: "(7.0, 300.0)",
      },
      {
        name: "a triagem fica com a que passa e consome menos",
        hint: "Olhe só as linhas com PASSA e compare os créditos.",
        expr: "str(escolha_triagem).strip().upper()",
        expect: "'B'",
      },
      {
        name: "o contrato fica com a que passa e consome menos",
        hint: "Depois de tirar a pergunta sem documento, três combinações acertam tudo. Uma delas demora demais.",
        expr: "str(escolha_contrato).strip().upper()",
        expect: "'H'",
      },
    ],
    hints: [
      "Comece por `sem_documento`. Enquanto a P6 estiver na conta, nenhuma combinação consegue 8 de 8.",
      'Use a lista com aspas, `["P6"]`, e lembre que a meta do contrato passa a ser 7.',
      "Com as metas certas, passam B e C na triagem, H e I no contrato. Escolha a de menor consumo em cada par.",
    ],
    explain:
      "A P6 falhou até no modelo mais capaz com esforço alto. Falha igual em todos os degraus aponta para o material, e o conserto é enviar o anexo. No contrato, o que resolveu foi subir o esforço do intermediário, com menos consumo que trocar de família. Na triagem, 18 de 20 já bastava, e os dois acertos a mais custariam pelo menos quatro vezes os créditos. Escreva a sua regra assim, com a meta ao lado do nome, e ela continua valendo quando os nomes mudarem.",
  },
  recap: [
    "O degrau segue a tarefa: volume e pressa embaixo, muitas partes que dependem umas das outras em cima.",
    "Fato sobre modelo se confere na página oficial, com data. O próprio modelo não conhece o que saiu depois do treino dele.",
    "O esforço orienta quanto trabalho ele põe na resposta. Para saber quanto gasta, meça com os seus pedidos.",
    "Resposta ruim: primeiro a informação que faltou, depois a forma, o esforço e, por último, a família.",
    "Falha igual em todas as combinações costuma ser do material ou do pedido.",
    "Nome do modelo e nível ficam num lugar só, com os casos prontos para o dia da troca.",
  ],
};
