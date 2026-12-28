import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

/** Mostra a grade e, embaixo, o que está escrito em cada célula: texto que parece número sai com apóstrofo. */
const VISTA = `
_so_grade = planilha
def planilha(texto):
    _so_grade(texto)
    p = _atual["plan"]
    cel = p.abas[p.aba]
    linha = lambda k: int(re.sub(r"\\D", "", k))
    print("\\nCom as fórmulas à mostra:")
    for l in range(2, max(map(linha, cel)) + 1):
        partes = []
        for k in sorted((k for k in cel if linha(k) == l and k[0] != "A" and cel[k] is not None), key=lambda k: (len(k), k)):
            v = cel[k]
            solto = isinstance(v, str) and re.fullmatch(r"[\\d.,]+", v)
            partes.append(f"{k}: " + ("'" + v if solto else v if isinstance(v, str) else mostrar(v)))
        if partes:
            print("   ".join(partes))
def perto(ends, certas, muda=None):
    """Como fracoes, e aceita também quem arredondou para duas casas."""
    v = [valor(e, muda) for e in ends.split()]
    for k in (1, 100):
        if all(_numero(x) and abs(x - k * c) <= 0.0051 * k for x, c in zip(v, certas)):
            return "; ".join(f"{e} = {mostrar(round(float(c), 2))}" for e, c in zip(ends.split(), certas))
    return ver(ends, muda)
`;

export const lesson: Lesson = {
  topicId: "an-achar-o-erro-na-planilha",
  opening:
    "A direção cancelou o mutirão de abril porque a participação caiu: 260 horas em fevereiro, 198 em março. Dias depois a Ilha perguntou pelas 62 horas dela. Estavam na planilha, na última linha, bem abaixo de onde o total parava de somar. Nenhuma célula vermelha, nenhum aviso. Março tinha empatado com fevereiro. Quantas outras planilhas da rede estão assim agora?",
  goal: "No fim você revisa uma planilha que não reclama de nada, acha o defeito pela pista que ele deixa, conserta sem digitar por cima e conta o que aconteceu com local, tamanho e consequência.",
  chapters: [
    {
      id: "duas-contas-para-o-mesmo-total",
      title: "Duas contas para o mesmo total",
      covers: ["an-achar-o-erro-na-planilha--duas-contas"],
      blocks: [
        {
          k: "texto",
          text: "Erro que grita é o mais barato: a célula mostra `#REF!`, alguém vê e conserta. O caro é o que devolve um número com cara de número. Olhar mais uma vez não adianta, porque não há nada para ver. É preciso uma segunda conta que chegue ao mesmo lugar por outro caminho.",
        },
        {
          k: "texto",
          text: "Numa tabela de casas por meses, some os totais das casas e some os totais dos meses. São as mesmas horas, juntadas de dois jeitos, e têm de dar igual. A contagem de empréstimos do resumo tem de ser a da lista. A soma das multas tem de ser o que entrou no caixa. Ponha a diferença numa célula, e a planilha passa a se conferir sozinha: zero quer dizer que os dois caminhos concordam.",
        },
        {
          k: "texto",
          text: "Quando não der zero, o valor da diferença é uma pista. Igual a um lançamento: falta uma linha, ou sobra. O dobro de um subtotal: ele foi somado junto com as partes. Um mês inteiro: o intervalo parou antes. Procure na lista o número que faltou, antes de sair abrindo fórmula por fórmula.",
        },
        {
          k: "texto",
          text: "Os dois caminhos precisam ser mesmo diferentes. Comparar `B7` com uma cópia de `B7` dá zero para sempre. Somar de novo o mesmo intervalo também, e o que ficou de fora numa conta fica de fora na outra. O melhor segundo caminho vem de fora da planilha: o extrato do caixa, o caderno da casa, a contagem de ferramentas na prateleira.",
        },
        {
          k: "texto",
          text: "Com centavos, a diferença às vezes não chega a zero exato: sobra uma poeira no fim das casas decimais, que a célula mostra como 0 e a comparação enxerga. Nesse caso, pergunte se a diferença é menor que meio centavo, com `=SE(ABS(G2)<0,005;…)`. `ABS` tira o sinal do número.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "a-diferenca-que-acusa",
            title: "A diferença que acusa",
            level: "pratica",
            prompt:
              "Três casas, três meses de horas de mutirão. A coluna E soma cada casa, e a linha 5 soma cada mês. Rode uma vez: além da grade, a saída mostra o que está escrito em cada célula.\n- Em `G2`, escreva a diferença: a soma dos totais das casas menos a soma dos totais dos meses.\n- Em `G3`, mostre `confere` se a diferença for zero e `não confere` se não for.\n- Conserte a célula que faz os dois lados discordarem, para que ela volte a acompanhar os dados.",
            setup: comDados(
              `${VISTA}ABAS = {"Horas": tabela(["casa", "jan", "fev", "mar", "total", None, "conferência"], ["Centro", 12, 15, 10, "=SOMA(B2:D2)"], ["Barra", 8, 9, 7, "=SOMA(B3:D3)"], ["Ilha", 10, 11, 12, 30], ["total", "=SOMA(B2:B4)", "=SOMA(C2:C4)", "=SOMA(D2:D4)"])}`,
            ),
            starter: formulas("G2: \nG3: "),
            solution: formulas(
              'G2: =SOMA(E2:E4)-SOMA(B5:D5)\nG3: =SE(G2=0;"confere";"não confere")\nE4: =SOMA(B4:D4)',
            ),
            tests: [
              {
                name: "depois do conserto, os dois lados concordam",
                hint: "Compare as três células da coluna E na parte das fórmulas. Uma não é como as outras.",
                expr: `ver("E4 G2 G3")`,
                expect: "'E4 = 33; G2 = 0; G3 = “confere”'",
              },
              {
                name: "se alguém digitar por cima do total de um mês, a conferência acusa",
                hint: "Aqui o total de janeiro foi trocado por 34, no lugar de 30. A diferença é casas menos meses, nessa ordem, e lê a linha 5.",
                expr: `ver("G2 G3", {"B5": 34})`,
                expect: "'G2 = -4; G3 = “não confere”'",
              },
              {
                name: "quando uma hora muda, tudo acompanha",
                hint: "Aqui a Ilha passa a ter 20 horas em fevereiro. O total dela precisa ser uma conta.",
                expr: `ver("E4 G2 G3", {"C4": 20})`,
                expect: "'E4 = 42; G2 = 0; G3 = “confere”'",
              },
            ],
            hints: [
              "`G2` é uma subtração de duas somas: a da coluna E e a da linha 5.",
              "Antes do conserto, a diferença é -3. Que total está 3 abaixo do que deveria?",
              "Em `E4`, escreva a mesma soma das outras linhas, com o número da linha trocado.",
            ],
            explain:
              "Alguém digitou 30 na soma da Ilha, e a planilha seguiu em frente. A conferência não diz onde está o erro, só que ele existe e de que tamanho é. Deixe-a na planilha: o próximo engano aparece no dia em que acontecer.",
          },
        },
      ],
    },
    {
      id: "o-que-ficou-fora-da-soma",
      title: "O que ficou fora da soma",
      covers: [
        "an-achar-o-erro-na-planilha--soma-que-parou",
        "an-achar-o-erro-na-planilha--texto-fora-da-soma",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma soma perde valores de dois jeitos. O primeiro é o da abertura: o intervalo parou, e a lista continuou. Dê dois cliques na célula do total, como se fosse editar. O programa desenha um contorno colorido em volta do que ela soma, e você vê se ele cobre a última linha. Saia com Esc, para não mudar nada. Numa lista comprida, conte: `CONT.NÚM` no mesmo intervalo da soma, ao lado de quantas linhas deveriam ter valor.",
        },
        {
          k: "texto",
          text: "Dá para montar a planilha de um jeito que evita isso. Insira linha nova no meio da lista, e não embaixo da última, porque inserir dentro do intervalo faz o intervalo crescer. Ou some a coluna inteira, quando ela só tiver dados, com o total em outra coluna ou em outra aba.",
        },
        {
          k: "texto",
          text: "O segundo jeito engana mais, porque a linha está dentro do contorno. O valor foi colado de uma mensagem e ficou guardado como texto. Você lê 18, o programa lê um nome feito de algarismos, e `SOMA` passa por cima. Três sinais: o conteúdo encosta à esquerda, a barra de fórmulas às vezes mostra um apóstrofo antes do número, e `CONT.VALORES`, que conta tudo, dá mais que `CONT.NÚM`, que conta só números.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-vale-a-outra",
            title: "Quanto vale a outra?",
            level: "pratica",
            prompt:
              "A coluna de custos de conserto tem o intervalo certo. `CONT.VALORES` dá 40 e `CONT.NÚM` dá 38. A soma mostra 286, e as notas de compra, somadas, dão 311,5. Uma das células guardadas como texto você já achou: vale 18. Quanto vale a outra?",
            answer: 7.5,
            tolerance: 0,
            unit: "reais",
            hints: [
              "Quanto falta, ao todo, para a soma chegar às notas?",
              "Faltam 25,5. As duas células explicam essa diferença inteira.",
            ],
            explain:
              "Com 40 menos 38 você sabe que são duas, e com a diferença sabe quanto procurar. Buscar 7,5 numa coluna de 40 linhas leva segundos. Reler as 40 procurando alguma coisa estranha leva a manhã.",
          },
        },
        {
          k: "texto",
          text: "Para consertar, digite o número de novo na célula, ou crie uma coluna ao lado com `=VALOR(C9)`, que transforma o texto em número. Se forem muitas, o defeito veio da importação, e é lá que se conserta. Anote a soma antes e depois. A diferença tem de ser exatamente o que estava sumido, nem um centavo a mais.",
        },
      ],
    },
    {
      id: "a-celula-que-nao-acompanha",
      title: "A célula que não acompanha",
      covers: [
        "an-achar-o-erro-na-planilha--valor-digitado",
        "an-achar-o-erro-na-planilha--celula-solta",
      ],
      blocks: [
        {
          k: "texto",
          text: "“Ajustei aqui para fechar o caixa.” A frase costuma ser dita sem maldade, e deixa um número digitado onde havia uma fórmula. Naquele dia o total fecha. Nunca mais se refaz. Para achar, mande a planilha mostrar as fórmulas em vez dos resultados: no Google Planilhas a opção fica no menu Ver, e no LibreOffice, no menu Exibir. Uma coluna inteira de `=` com um número no meio salta aos olhos. O LibreOffice tem também o realce de valores, que pinta número, texto e fórmula de cores diferentes.",
        },
        {
          k: "texto",
          text: "Com as fórmulas à mostra, leia a coluna de cima para baixo, comparando os endereços. O que deveria andar está andando? O que deveria estar preso está preso? Veja o caso de quem calculou a parte de cada casa e se esqueceu do cifrão:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Só a primeira divide pelo total",
          code: `C2 até C4: =B2/B5`,
          output: `  | A       | B     | C
1 | casa    | horas | parte
2 | Centro  | 40    | 0,4
3 | Ilha    | 35    | #DIV/0!
4 | Mirante | 25    | #DIV/0!
5 | total   | 100   |`,
        },
        {
          k: "texto",
          text: "Aqui o erro ainda grita, porque embaixo do total não há nada. Se alguém tivesse posto uma média na linha 6, a Ilha dividiria por ela e sairia um número qualquer, sem protesto. E há quem cale o grito com `SEERRO(…;0)`, que apaga a mensagem e deixa a conta errada. Um `SEERRO` numa planilha que você está revisando é um lugar para olhar, e não um lugar resolvido. O sinal que sobra é a soma: partes de um todo têm de dar 100%.",
        },
        {
          k: "texto",
          text: "Quando achar um número digitado, não apague na hora. Copie o valor para uma anotação, escreva a fórmula de volta e compare os dois. Se derem o mesmo, alguém só fixou o resultado. Se forem diferentes, a distância entre eles é o “ajuste”, e há uma história por trás: uma multa perdoada, um recibo que não entrou. Essa história merece uma linha própria, com nome e motivo, no lugar de um número disfarçado de conta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "param-quando-a-multa-muda",
            title: "Duas que não acompanham",
            level: "aquecimento",
            prompt:
              "A coluna D calcula a multa: dias de atraso vezes o valor por dia, que está em `G1`. Marque as linhas que vão dar um valor errado se a direção mudar o número de `G1`.",
            lang: "texto",
            code: `D2: =B2*$G$1
D3: =B3*$G$1
D4: 18
D5: =$G$1*B5
D6: =B6*G$1
D7: =B7*G3
D8: =SE(B8>0;B8*$G$1;0)`,
            lines: [3, 6],
            hints: [
              "Não é preciso que todas sejam iguais. É preciso que todas cheguem a `G1`.",
              "`G$1` prende a linha, e isso basta para arrastar para baixo.",
            ],
            explain:
              "`D4` recebeu um número por cima da fórmula. `D7` foi arrastada de uma versão sem cifrão e lê `G3`. As outras escrevem a mesma conta de jeitos diferentes, e estilo não é defeito: quem revisa procura o que muda o resultado.",
          },
        },
      ],
    },
    {
      id: "o-que-a-tela-esconde",
      title: "O que a tela esconde",
      covers: ["an-achar-o-erro-na-planilha--oculta-e-filtro"],
      blocks: [
        {
          k: "texto",
          text: "Você soma de cabeça as linhas que está vendo e dá 170. O total diz 480. Antes de culpar a fórmula, olhe os números das linhas, à esquerda. Se pulam de 14 para 19, há linhas escondidas. Procure também o ícone de filtro no cabeçalho: alguém filtrou a Barra na semana passada e fechou o arquivo assim.",
        },
        {
          k: "tabela",
          caption: "Quem entra na conta quando há linhas escondidas",
          head: ["Fórmula", "Escondida por filtro", "Escondida à mão"],
          rows: [
            ["`=SOMA(D2:D40)`", "Entra", "Entra"],
            ["`=SUBTOTAL(9;D2:D40)`", "Fica fora", "Entra"],
            ["`=SUBTOTAL(109;D2:D40)`", "Fica fora", "Fica fora"],
          ],
        },
        {
          k: "texto",
          text: "O primeiro número do `SUBTOTAL` escolhe a operação: 9 é soma. Nenhuma das três está errada. O que engana é não saber qual está na célula, porque com `SUBTOTAL` o mesmo total muda conforme o filtro que a última pessoa deixou. Antes de ler, limpe os filtros e mostre as linhas ocultas. Ao entregar, faça o mesmo, ou escreva no título que o total é só da Barra.",
        },
        {
          k: "texto",
          text: "Colunas e abas também se escondem. Se as letras pulam de C para F, há duas colunas fora da vista. Uma aba oculta não deixa buraco nenhum, e a fórmula que cita o nome dela é o que a denuncia: se aparece `Ajustes!B4` e você não vê a aba Ajustes, clique com o botão direito numa aba e procure a opção de mostrar as ocultas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-total-que-encolheu",
            title: "O total que encolheu",
            level: "pratica",
            prompt:
              "Ontem o total de multas era 455. Hoje, no mesmo arquivo, está em 130, e o histórico mostra que nenhuma célula de dado foi alterada. A célula do total tem `=SUBTOTAL(9;D2:D39)`. O que você faz primeiro?",
            options: [
              {
                text: "Trocar a fórmula por `=SOMA(D2:D39)`, que é mais confiável",
                correct: false,
                feedback:
                  "O 455 voltaria, e o filtro continuaria ligado: você passaria a ver poucas linhas e um total que não corresponde a elas.",
              },
              {
                text: "Limpar o filtro da lista e ler o total outra vez",
                correct: true,
                feedback:
                  "O código 9 deixa de fora o que o filtro escondeu. Se o total voltar a 455, está explicado sem mexer em nada.",
              },
              {
                text: "Digitar 455 na célula, porque esse era o valor conferido",
                correct: false,
                feedback: "É assim que nasce uma célula que nunca mais se refaz.",
              },
              {
                text: "Esticar o intervalo da fórmula até D60, para pegar o que falta",
                correct: false,
                feedback:
                  "O intervalo é o mesmo de ontem, e ontem ele dava 455. O que mudou não foi ele.",
              },
            ],
            hints: [
              "Nenhum dado mudou e a fórmula é a mesma. O que mais afeta um `SUBTOTAL`?",
              "Releia a segunda linha da tabela.",
            ],
            explain:
              "Comece pelo que não altera o arquivo. Limpar um filtro é reversível e testa uma hipótese. Trocar a fórmula ou digitar por cima muda a planilha antes de você entender o que houve.",
          },
        },
      ],
    },
    {
      id: "empurre-uma-entrada",
      title: "Empurre uma entrada e veja quem se mexe",
      covers: ["an-achar-o-erro-na-planilha--mexer-numa-entrada"],
      blocks: [
        {
          k: "texto",
          text: "Há um teste que serve até para planilha que você não entende. Faça uma cópia. Troque uma entrada por um número impossível de confundir, como 1000000. Tudo o que depende dela tem de se mexer: o total, a média, as porcentagens, a saída que a direção lê. O que ficou parado e não devia está digitado, ou lê outro lugar.",
        },
        {
          k: "texto",
          text: "Preste atenção no “não devia”. Uma contagem de sócios com multa não muda quando a multa de um deles cresce, e está certo. Antes de trocar a entrada, escreva quais células você espera que se mexam. Sem isso, você olha o resultado e arranja uma explicação para cada coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "quem-nao-se-mexeu",
            title: "Quem não se mexeu",
            level: "pratica",
            prompt:
              "Numa cópia, os dias de atraso de Ana passaram de 4 para 1000000. A multa é de 1,50 por dia. A lista mostra cada célula antes e depois. Marque as que deveriam ter mudado e ficaram paradas.",
            lang: "texto",
            code: `Contas, multa de Ana: de 6 para 1500000
Contas, total de multas: de 455 para 1500449
Contas, média por sócio: de 11,97 para 39485,5
Saída, total do mês: de 455 para 455
Saída, quantos sócios pagam multa: de 21 para 21
Saída, maior multa: de 30 para 1500000
Contas, parte de Bento no total: de 5,3% para 5,3%`,
            lines: [4, 7],
            hints: [
              "Ana já pagava multa antes. A quantidade de pagantes deveria mudar?",
              "Bento deve os mesmos 24, num total que ficou milhares de vezes maior. Que parte ele tem agora?",
            ],
            explain:
              "A saída que a direção lê é um número digitado: estava certo por coincidência, porque alguém o copiou em março. E a parte de Bento divide por outra coisa que não o total. A contagem de 21 está parada e correta.",
          },
        },
        {
          k: "texto",
          text: "Depois desfaça e repita com duas entradas diferentes: um zero e uma célula apagada. O zero revela divisões que quebram. A célula apagada revela contas que seguem em frente como se nada faltasse, assunto da aula anterior.",
        },
        {
          k: "texto",
          text: "Com tudo isso, uma revisão curta cabe em dez minutos: limpar filtros, comparar o total com algo de fora, contar números contra linhas, mostrar as fórmulas e empurrar uma entrada. Faça nessa ordem, porque as primeiras são as mais rápidas e já apontam onde olhar nas seguintes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "defeito-e-pista",
            title: "Defeito e pista",
            level: "pratica",
            prompt: "Cada defeito calado deixa um rastro. Ligue os dois.",
            pairs: [
              {
                left: "Entraram registros abaixo do fim do intervalo",
                right: "`CONT.NÚM` no trecho somado dá menos que as linhas da lista",
              },
              {
                left: "Uma quantia foi colada de uma mensagem",
                right: "`CONT.VALORES` e `CONT.NÚM` discordam na mesma faixa",
              },
              {
                left: "Alguém “ajustou” um resultado para fechar o caixa",
                right: "Uma célula fica parada no teste do milhão",
              },
              {
                left: "Faltou o cifrão no divisor",
                right: "As porcentagens, juntas, não chegam a 100",
              },
              {
                left: "A última pessoa deixou um filtro ligado",
                right: "A numeração ao lado pula de 14 para 19",
              },
            ],
            hints: [
              "Duas pistas usam `CONT.NÚM`. Uma compara com a quantidade de linhas, e a outra, com a contagem de tudo o que está preenchido.",
              "Um divisor que anda afeta uma coluna de partes.",
            ],
            explain:
              "Repare que nenhuma pista exige reler a planilha inteira. Com cinco conferências de um minuto você cobre os cinco defeitos, e sabe por onde começar quando uma delas acusa.",
          },
        },
      ],
    },
    {
      id: "conte-o-que-achou",
      title: "Conte o que achou",
      covers: ["an-achar-o-erro-na-planilha--relatar"],
      blocks: [
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "da-suspeita-ao-relato",
            title: "Da suspeita ao relato",
            level: "pratica",
            prompt:
              "O total de multas não bate com o caixa. Ponha em ordem o trabalho de quem vai descobrir por quê, sem estragar o arquivo que a casa usa.",
            items: [
              "Copiar o arquivo, para mexer sem risco",
              "Limpar filtros e mostrar linhas ocultas, para ver a lista inteira",
              "Anotar a diferença entre o total e o caixa",
              "Procurar na lista um valor igual a essa diferença",
              "Consertar a célula que a explica",
              "Comparar de novo com o caixa e ver a diferença sumir",
              "Avisar quem usou o número, com local, tamanho e consequência",
            ],
            hints: [
              "Um total lido com filtro ligado pode dar uma diferença que não existe.",
              "O conserto só está provado quando a comparação é refeita.",
            ],
            explain:
              "É tentador consertar assim que se acha uma fórmula feia. Se a diferença não sumir depois, você consertou outra coisa, e o defeito que procurava continua lá.",
          },
        },
        {
          k: "texto",
          text: "Um relato útil tem três partes. Onde: aba e célula, para quem quiser ver com os próprios olhos. Tamanho: o que estava escrito e o que é o certo. Consequência: que decisão se apoiou naquele número, e se ela muda. “A planilha tinha uns erros, já arrumei” não serve, porque quem leu o total antigo não sabe se precisa fazer alguma coisa.",
        },
        {
          k: "texto",
          text: "Deixe quem errou fora da frase. A pessoa que ouvir “você esqueceu de esticar a soma” vai conferir menos em público na próxima vez, e não mais. Se o erro foi seu, conte antes que achem, com a correção junto. E termine com a conferência que você deixou na planilha, para aquilo não voltar calado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "o-relato-do-erro",
            title: "O relato do erro",
            level: "pratica",
            prompt:
              "Você achou um defeito no fechamento e já consertou. Os fatos:\n- Na aba Contas, a célula D40 somava as multas só até a linha 36, e a lista vai até a 39.\n- O total mostrado era 412. O certo é 455.\n- Com o total de 412, a direção decidiu usar o dinheiro para uma lixadeira de 300 reais, que ainda não foi paga.\nEscreva o aviso para a direção em três ou quatro frases: onde estava, o tamanho e o que acontece com a decisão. A última parte é você quem conclui.",
            starter: "Achei um erro na planilha e já arrumei.",
            rules: [
              {
                name: "Diz onde: a aba e a célula",
                must: ["contas", "(?<![\\p{L}\\d])\\$?D\\s?\\$?40(?!\\d)|linha 40"],
                fix: "Dê a aba e a célula, para alguém poder abrir e ver.",
              },
              {
                name: "Diz o tamanho: o que mostrava e o que é o certo",
                must: [
                  "(?<!\\d)412(?!\\d)[\\s\\S]*(?<!\\d)(455|43)(?!\\d)|(?<!\\d)(455|43)(?!\\d)[\\s\\S]*(?<!\\d)412(?!\\d)|(?<!\\d)43(?!\\d)",
                ],
                fix: "Ponha os dois números, o mostrado e o certo, ou a diferença entre eles.",
              },
              {
                name: "Diz o que acontece com a decisão",
                must: [
                  "lixadeira|compra|decis[ãa]o|decid|plano",
                  "(?<!n[ãa]o (?:\\p{L}+ ){0,2})(?:continu|mant[ée]|mantid|mantemos|permanec|segue(?!m? as)|cabe(?!r)|vale(?!r|\\s+\\d)|est[áa] de p[ée]|fica de p[ée]|confirm|d[áa] (?:para|pra|pro)|o dinheiro d[áa]|sobra|cobre|garantid|liberad|vai ser (?:comprad|pag)|(?:pod|dev)(?:e|em|emos) (?:ser (?!cancel|rev|suspen)|fazer|compr|seguir|pagar|manter|ir\\b)|suficiente|basta)|n[ãa]o (?!sei|sabe)(?:\\p{L}+ ){0,3}(?:mud|alter|afet|atrapalh|imped|cancel|rever|revis|prejudic|desist|impact|suspen)|(?:em )?nada (?:muda|altera|se altera)|sem (?:mudan[çc]a|altera[çc][ãa]o|precisar|impacto)|mesma decis[ãa]o",
                ],
                mustNot: [
                  "(?<!(?:n[ãa]o|sem) (?:\\p{L}+ ){0,2})(?:precis|dev|t[êe]m? (?:que|de)|melhor|vamos|vai)\\p{L}* (?:ser )?(?:cancel|suspen|desist|rever|revis)",
                  "(?:decid(?:a|am|ir)|digam?|vejam?|avaliem?|n[ãa]o sei|falta saber)\\b[^.]{0,20}\\bse\\b[^.]{0,30}(?:compra|lixadeira|continu|mant|cancel|segue|d[áa] (?:para|pra))",
                  "(?:estou|estamos|fico|ficamos|segue|est[áa]) em d[úu]vida",
                ],
                fix: "Compare o total certo com o preço da lixadeira e diga se a compra muda ou não.",
              },
            ],
            model:
              "A soma de multas na aba Contas, célula D40, parava na linha 36 e deixava três sócios de fora. O total mostrado era 412, e o certo é 455, 43 a mais. A compra da lixadeira continua de pé: 455 também cobre os 300. Já corrigi a fórmula e deixei ao lado uma conferência com o caixa.",
            hints: [
              "Três perguntas: onde olho, de quanto foi, e o que eu faço com isso?",
              "O total certo é maior ou menor que o mostrado? A lixadeira de 300 ainda cabe?",
            ],
            explain:
              "Neste caso o erro não muda nada, e dizer isso é a parte mais útil do aviso: a direção lê e segue. Se o total certo fosse 280, a mesma frase viraria urgente. A plataforma procura as três partes; o tom, sem apontar culpado, fica por sua conta.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "tres-defeitos-calados",
    title: "Três defeitos calados",
    level: "desafio",
    prompt:
      "Esta planilha não mostra nenhuma mensagem de erro. Só que o caixa do mês registrou 1.500 reais de taxas, e o total dela diz outra coisa. São três defeitos de tipos diferentes. Rode, leia a grade e as fórmulas à mostra, e reescreva só as células com problema, até que:\n- `B7` seja a soma das taxas das cinco casas;\n- `C2` até `C6` sejam a parte de cada casa no total, e continuem certas se uma taxa mudar;\n- `B8` seja a média por casa.\nConserte a causa. Resultado digitado não vale.",
    setup: comDados(
      `${VISTA}ABAS = {"Taxas": tabela(["casa", "taxas", "parte"], ["Centro", 500, "=SEERRO(B2/B7;0)"], ["Barra", 300, "=SEERRO(B3/B8;0)"], ["Mirante", "400", "=SEERRO(B4/B9;0)"], ["Ilha", 100, "=SEERRO(B5/B10;0)"], ["Serra", 200, "=SEERRO(B6/B11;0)"]) | {"A7": "total", "B7": "=SOMA(B2:B5)", "A8": "média por casa", "B8": "=MÉDIA(B2:B6)"}}`,
    ),
    starter: formulas("B7: =SOMA(B2:B5)"),
    solution: formulas("B4: 400\nB7: =SOMA(B2:B6)\nC2 até C6: =B2/$B$7"),
    tests: [
      {
        name: "o total bate com o caixa",
        hint: "Se deu menos de 1500, a diferença é o que ficou de fora: uma casa ou a soma de mais de uma. Quais? E por que não entraram?",
        expr: `ver("B7")`,
        expect: "'B7 = 1500'",
      },
      {
        name: "as partes estão certas",
        hint: "Uma casa não pode ter mais que o total. Leia, nas fórmulas à mostra, por qual célula cada linha divide.",
        expr: `perto("C2 C3 C4 C5 C6", (1/3, 1/5, 4/15, 1/15, 2/15))`,
        expect: "'C2 = 0,33; C3 = 0,2; C4 = 0,27; C5 = 0,07; C6 = 0,13'",
      },
      {
        name: "a média conta as cinco casas",
        hint: "1500 dividido por cinco. Se deu 275, uma das casas não entrou nem na soma nem na contagem.",
        expr: `ver("B8")`,
        expect: "'B8 = 300'",
      },
      {
        name: "tudo acompanha quando uma taxa muda",
        hint: "Aqui a taxa da última casa passa de 200 para 700. Alguma célula ficou parada?",
        expr: `ver("B7 B8", {"B6": 700}) + "; " + perto("C2 C6", (1/4, 7/20), {"B6": 700})`,
        expect: "'B7 = 2000; B8 = 400; C2 = 0,25; C6 = 0,35'",
      },
    ],
    hints: [
      "Comece pelo total. Quanto falta para 1.500, e que casas, juntas, explicam essa falta?",
      "Faltam 600, e não é uma casa só. Uma ficou fora do intervalo, e a outra está dentro dele e mesmo assim não entra: olhe como o valor dela está escrito.",
      "Reescreva `B4` como número, estique a soma até `B6` e prenda o total nas partes: `=B2/$B$7`.",
    ],
    explain:
      "Consertar um defeito só não bastava: com a soma esticada, o total iria a 1.100 e ainda estaria errado. É por isso que a comparação com o caixa se refaz depois de cada conserto. E repare no `SEERRO`: três linhas da coluna de partes davam erro, e ele as mostrava como zero, com cara de casa que não pagou nada.",
  },
  recap: [
    "Faça duas contas chegarem ao mesmo total e deixe a diferença à vista: zero é o que se espera.",
    "O valor da diferença é pista. Procure-o na lista antes de abrir fórmulas.",
    "Soma perde o que está abaixo do intervalo e o que foi guardado como texto.",
    "Mostre as fórmulas e procure número digitado, endereço que andou e `SEERRO` que cala.",
    "Limpe filtros antes de ler um total, e empurre uma entrada para ver quem não se mexe.",
    "Relate com local, tamanho e consequência, sem apontar culpado.",
  ],
};
