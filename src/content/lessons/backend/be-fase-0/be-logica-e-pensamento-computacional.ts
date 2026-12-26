import type { Lesson } from "@/domain/lesson";

/** Quatro jeitos errados de achar o segundo maior, e o certo. A pessoa não vê este código. */
const PROGRAMAS = `def _certo(lista):
    valores = sorted(set(lista))
    return valores[-2] if len(valores) > 1 else None


def _programa_a(lista):
    primeiro = 0
    segundo = 0
    for x in lista:
        if x > primeiro:
            segundo = primeiro
            primeiro = x
        elif x > segundo and x != primeiro:
            segundo = x
    return segundo if len(set(lista)) > 1 else None


def _programa_b(lista):
    fila = sorted(lista, reverse=True)
    return fila[1] if len(fila) > 1 else None


def _programa_c(lista):
    primeiro = None
    segundo = None
    for x in lista:
        if primeiro is None or x > primeiro:
            segundo = primeiro
            primeiro = x
    return segundo


def _programa_d(lista):
    valores = sorted(set(lista))
    if not valores:
        return None
    return valores[-2] if len(valores) > 1 else valores[0]


def _derruba(programa, casos):
    return any(programa(list(lista)) != resposta for lista, resposta in casos)


def _sem_erro(casos):
    return [lista for lista, resposta in casos if _certo(list(lista)) != resposta]
`;

export const lesson: Lesson = {
  topicId: "be-logica-e-pensamento-computacional",
  opening:
    "O relatório do freezer diz que a temperatura mais alta da semana foi 0 grau. As leituras foram -18, -21 e -17: ninguém mediu zero. O programa rodou até o fim sem reclamar, e o gerente já mandou jogar o sorvete fora. De onde saiu esse zero?",
  goal: "No fim você fecha o contrato de um problema antes de resolver, prevê passo a passo o que um código faz, conserta a condição errada e inventa os casos que derrubam um programa com defeito.",
  chapters: [
    {
      id: "antes-da-conta-o-contrato",
      title: "Antes da conta, o contrato",
      covers: ["be-logica-e-pensamento-computacional--entrada-processamento-saida"],
      blocks: [
        {
          k: "texto",
          text: "Todo programa recebe alguma coisa, faz algo com ela e devolve um resultado: entrada, processamento e saída. Quem trava costuma começar pelo meio. Comece pelas pontas, escrevendo três respostas curtas antes de pensar em como resolver.",
        },
        {
          k: "tabela",
          caption: "O contrato da temperatura mais alta",
          head: ["Pergunta", "Resposta para o freezer"],
          rows: [
            ["O que entra?", "Uma lista de temperaturas em graus, que podem ser negativas"],
            ["O que sai?", "A maior delas, que é sempre um dos valores da lista"],
            [
              "O que é inválido?",
              "Lista vazia: não existe maior. O programa devolve `nada`, e não um número",
            ],
          ],
        },
        {
          k: "texto",
          text: "Leia a segunda linha outra vez. O zero do relatório não estava na lista, então o programa quebrou o contrato. Ninguém percebeu porque ninguém tinha escrito um. Esta é a serventia dele: dizer que a resposta está errada sem abrir o código.",
        },
        {
          k: "texto",
          text: "Junte dois exemplos com a resposta feita à mão, um comum e um bem no limite da regra. O exemplo do limite força uma pergunta que o pedido quase nunca responde: exatamente no valor combinado, passa ou não passa?",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            lang: "texto",
            id: "quem-passou-de-ano",
            title: "Quem passou de ano?",
            level: "pratica",
            prompt:
              'Uma escola pede: "um programa que diga se o aluno passou". Você pergunta e descobre: são 4 notas de 0 a 10, passa quem tem média 6 ou mais, e o programa recusa a entrada quando falta uma prova ou a nota não existe. Feche o contrato. Depois da seta, escreva `passou`, `não passou` ou `recusa`.',
            template:
              "Entra: {{1}} notas, cada uma de 0 a {{2}}\nSai: passou, não passou ou recusa\n\nComum: 7 8 5 9 -> {{3}}\nNo limite: 6 6 6 6 -> {{4}}\nLogo abaixo: 6 6 6 5 -> {{5}}\nFalta uma prova: 9 9 9 -> {{6}}\nNota estranha: 7 8 5 11 -> {{7}}\n\nOutro caso no limite: 10 10 2 {{8}} -> passou",
            blanks: [
              { accept: ["4", "quatro"], ignoreCase: true },
              { accept: ["10", "dez"], ignoreCase: true },
              { accept: ["passou"], ignoreCase: true },
              { accept: ["passou"], ignoreCase: true },
              { accept: ["não passou", "nao passou"], ignoreCase: true },
              { accept: ["recusa"], ignoreCase: true },
              { accept: ["recusa"], ignoreCase: true },
              { accept: ["2", "dois"], ignoreCase: true },
            ],
            hints: [
              "Some as quatro notas e divida por 4. A regra diz 6 ou mais, então 6 exato já tem resposta.",
              "Média exatamente 6 com quatro notas pede soma 24. As três primeiras do último caso somam 22.",
            ],
            explain:
              "Média 9 com três provas parece aprovação, e o contrato manda recusar. Agora duas pessoas podem discutir a regra olhando para a mesma linha: a escola talvez prefira contar a falta como zero. Descobrir isso hoje custa uma pergunta. Depois do código pronto, custa refazer. Faça o mesmo com o próximo enunciado que você resolver, começando de uma folha em branco.",
          },
        },
      ],
    },
    {
      id: "o-que-muda-a-cada-linha",
      title: "O que muda a cada linha",
      covers: ["be-logica-e-pensamento-computacional--variaveis-e-estado"],
      blocks: [
        {
          k: "texto",
          text: "O código desta aula vem pronto, em Python, porque ele se lê quase como uma lista de instruções. Você vai ler, prever e consertar. A lógica é a mesma em Java, que começa na próxima fase, e muda só o jeito de escrever. Estes sinais bastam:",
        },
        {
          k: "tabela",
          caption: "Para ler o Python desta aula",
          head: ["Você vê", "Leia assim"],
          rows: [
            ["`x = 5`", "Guarde 5 com o nome `x`"],
            ["`x == 5`", "Pergunta: `x` vale 5?"],
            ["`if x > 3:`", "Se for verdade, faça as linhas recuadas abaixo"],
            ["`for t in leituras:`", "Para cada item da lista, repita as linhas recuadas"],
            ["`while x > 0:`", "Enquanto for verdade, repita"],
            ["`def maior(leituras):`", "Uma função chamada `maior`, que recebe uma lista"],
            ["`return x`", "Entregue `x` a quem chamou e saia da função"],
            ["`and`, `or`, `not`", "E, ou, não"],
            ["`x in lista`", "Pergunta: `x` está lá dentro?"],
          ],
        },
        {
          k: "texto",
          text: "Uma variável é um nome para um valor que pode mudar. O sinal `=` dá uma ordem, e não afirma uma igualdade como na matemática: calcule o lado direito e guarde no nome da esquerda. Por isso `x = x + 2` faz sentido. Pegue o valor atual, some 2, guarde de volta. O valor antigo se perde.",
        },
        {
          k: "texto",
          text: "O conjunto dos valores num dado momento é o estado do programa. Entender um código é conseguir dizer o estado depois de cada linha. Aqui está o do freezer, com os três números da semana:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O relatório que mandou jogar o sorvete fora",
          code: "leituras = [-18, -21, -17]\nmaior = 0\nfor t in leituras:\n    if t > maior:\n        maior = t\nprint(maior)",
          output: "0",
        },
        {
          k: "tabela",
          caption: "O teste de mesa: uma linha por volta do laço, feita a lápis",
          head: ["Volta", "`t`", "`t > maior`?", "`maior` depois"],
          rows: [
            ["Antes do laço", "", "", "0"],
            ["1", "-18", "-18 > 0? Não", "0"],
            ["2", "-21", "-21 > 0? Não", "0"],
            ["3", "-17", "-17 > 0? Não", "0"],
          ],
        },
        {
          k: "texto",
          text: "O zero estava lá desde a segunda linha. Alguém o escreveu como ponto de partida, e nenhuma temperatura negativa conseguiu ganhar dele. Com um freezer desligado, a 12 graus, o mesmo programa acertaria, e por isso passou nos testes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            lang: "python",
            id: "troca-de-lugar",
            title: "Quem ficou na frente?",
            level: "aquecimento",
            prompt:
              "O código quer trocar duas pessoas de lugar na fila. Siga linha por linha, anotando o valor dos dois nomes, e escreva o que aparece na tela.",
            code: 'frente = "Bia"\nfundo = "Caio"\nfrente = fundo\nfundo = frente\nprint(frente, fundo)',
            accept: ["Caio Caio"],
            hints: [
              "Faça duas colunas no papel, `frente` e `fundo`, e uma linha para cada instrução.",
              "Depois da terceira linha, onde está o nome Bia?",
            ],
            explain:
              "Quando `frente` recebe Caio, o valor Bia some, e a quarta linha copia Caio de volta. Para trocar é preciso guardar antes: `reserva = frente`, depois `frente = fundo`, depois `fundo = reserva`. O computador executa o que está escrito, uma linha por vez, sem saber a sua intenção.",
          },
        },
      ],
    },
    {
      id: "perguntas-de-sim-ou-nao",
      title: "Perguntas de sim ou não",
      covers: ["be-logica-e-pensamento-computacional--decisoes-e-logica-booleana"],
      blocks: [
        {
          k: "texto",
          text: "Uma condição é uma pergunta com duas respostas, verdadeiro ou falso. Combine perguntas com três palavras: com `and`, as duas partes precisam ser verdadeiras; com `or`, basta uma; `not` inverte.",
        },
        {
          k: "tabela",
          caption: "Tabela-verdade: todas as combinações de duas perguntas",
          head: ["`a`", "`b`", "`a and b`", "`a or b`"],
          rows: [
            ["sim", "sim", "sim", "sim"],
            ["sim", "não", "não", "sim"],
            ["não", "sim", "não", "sim"],
            ["não", "não", "não", "não"],
          ],
        },
        {
          k: "texto",
          text: "Repare que `or` aceita as duas juntas, enquanto o ou da conversa às vezes exclui uma: suco ou refrigerante. E quando os dois aparecem na mesma linha, `and` é avaliado antes de `or`. Ponha parênteses mesmo onde não precisa, para quem lê não ter que lembrar disso.",
        },
        {
          k: "texto",
          text: "Negar uma condição composta é onde mais se erra. Entra no brinquedo quem tem 10 anos ou mais e está acompanhado. Quem fica de fora? Basta falhar em uma exigência: menos de 10 anos, ou desacompanhado. A negação troca o `and` por `or` e inverte cada parte. Essa troca, que vale nos dois sentidos, se chama lei de De Morgan.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-contrario-de-cada-uma",
            title: "O contrário de cada uma",
            level: "aquecimento",
            prompt:
              "Ligue cada condição à sua negação: a que é verdadeira exatamente quando a primeira é falsa. `ok` já é uma resposta de sim ou não.",
            pairs: [
              { left: "`n > 3 and n < 9`", right: "`n <= 3 or n >= 9`" },
              { left: "`n >= 3 and n <= 9`", right: "`n < 3 or n > 9`" },
              { left: "`n > 3 or ok`", right: "`n <= 3 and not ok`" },
              { left: "`n >= 3 or ok`", right: "`n < 3 and not ok`" },
            ],
            hints: [
              "O contrário de maior é menor ou igual. Quem perde o igual de um lado ganha do outro.",
              "Teste com `n` valendo 3: se a primeira condição dá sim, a negação tem que dar não.",
            ],
            explain:
              "Dois erros aparecem sempre aqui: manter o conectivo e trocar `>` por `<`, esquecendo o igual. O valor exatamente no limite denuncia os dois. Por isso 3 e 9 são os melhores números para testar essas condições, e 5 não prova nada.",
          },
        },
        {
          k: "texto",
          text: "Decisões dentro de decisões escondem a regra. Quando você notar três níveis de recuo, tire da frente primeiro os casos que encerram a conversa e saia da função neles. O que sobra fica reto. É o retorno antecipado.",
        },
        {
          k: "comparacao",
          left: {
            title: "A regra no fundo",
            verdict: "evite",
            text: "Para saber quando dá não, você precisa achar o par de cada `if`.",
            code: {
              lang: "python",
              code: "def entra(idade, acompanhado, aberto):\n    if aberto:\n        if idade >= 10:\n            if acompanhado:\n                return True\n    return False",
            },
          },
          right: {
            title: "Um motivo por linha",
            verdict: "prefira",
            text: "Cada linha é um motivo para barrar. Quem passou por todas entra.",
            code: {
              lang: "python",
              code: "def entra(idade, acompanhado, aberto):\n    if not aberto:\n        return False\n    if idade < 10:\n        return False\n    return acompanhado",
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "quem-nao-paga-entrega",
            title: "Quem não paga entrega?",
            level: "pratica",
            prompt:
              "A regra da loja: a entrega é grátis quando o pedido é de 80 ou mais e o endereço fica a até 5 km. Assinante nunca paga entrega. A função está cobrando de quem não devia. Conserte só a condição do `if`.",
            starter: `def entrega_gratis(valor, distancia, assinante):
    if valor > 80 or distancia < 5 and assinante:
        return True
    return False


print(entrega_gratis(80, 5, False))
`,
            solution: `def entrega_gratis(valor, distancia, assinante):
    if (valor >= 80 and distancia <= 5) or assinante:
        return True
    return False


print(entrega_gratis(80, 5, False))
`,
            tests: [
              {
                name: "pedido grande e perto: grátis",
                expr: "entrega_gratis(100, 3, False)",
                expect: "True",
              },
              {
                name: "exatamente 80 e exatamente 5 km: grátis",
                hint: "80 ou mais inclui o 80. Até 5 inclui o 5. Que sinal inclui o próprio número?",
                expr: "entrega_gratis(80, 5, False)",
                expect: "True",
              },
              {
                name: "pedido grande e longe: paga",
                hint: "Sem ser assinante, as duas exigências precisam valer juntas.",
                expr: "entrega_gratis(200, 6, False)",
                expect: "False",
              },
              {
                name: "pedido pequeno e perto: paga",
                hint: "Sem ser assinante, as duas exigências precisam valer juntas.",
                expr: "entrega_gratis(79, 1, False)",
                expect: "False",
              },
              {
                name: "assinante com pedido pequeno e longe: grátis",
                hint: "Ser assinante basta sozinho. Qual palavra liga uma condição que basta?",
                expr: "entrega_gratis(10, 30, True)",
                expect: "True",
              },
            ],
            hints: [
              "Leia a regra trocando as palavras: 80 ou mais E até 5 km, OU assinante.",
              "São quatro mudanças: os dois sinais, a ordem do `and` e do `or`, e os parênteses que deixam isso claro.",
              "`(valor >= 80 and distancia <= 5) or assinante`",
            ],
            explain:
              "Os cinco testes cobrem o que a frase da regra promete: os dois limites exatos, cada exigência falhando sozinha e a exceção. Se você tivesse conferido só com um pedido de 100 a 3 km, a versão errada teria passado.",
          },
        },
      ],
    },
    {
      id: "repetir-e-saber-parar",
      title: "Repetir e saber parar",
      covers: ["be-logica-e-pensamento-computacional--repeticao-e-condicao-de-parada"],
      blocks: [
        {
          k: "texto",
          text: "Há dois jeitos de repetir. Quando você tem uma lista, `for` passa por cada item e termina sozinho. Quando você repete até algo acontecer, `while` faz a pergunta antes de cada volta. Nos dois casos quase sempre há um acumulador, a variável que junta o resultado: a soma, a contagem, o maior até agora.",
        },
        {
          k: "texto",
          text: "O valor inicial do acumulador é uma decisão. Soma e contagem começam em 0, porque 0 não muda uma soma. Maior e menor começam com o primeiro item da lista, que é um candidato de verdade. E a lista vazia sai antes, como manda o contrato:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O menor, começando por quem existe",
          code: "def menor(leituras):\n    if len(leituras) == 0:\n        return None\n    campeao = leituras[0]\n    for t in leituras:\n        if t < campeao:\n            campeao = t\n    return campeao\n\nprint(menor([-18, -21, -17]))\nprint(menor([]))",
          output: "-21\nNone",
          notes: [
            { from: 2, to: 3, text: "`len` conta os itens. `None` é o nada do Python." },
            { from: 4, text: "`leituras[0]` é o primeiro item: as posições começam em 0." },
          ],
        },
        {
          k: "diagrama",
          caption:
            "Sete leituras ocupam as posições 0 a 6. `len` responde 7, e a posição 7 não existe.",
          diagram: {
            type: "memoria",
            cells: [
              { label: "0", value: "seg" },
              { label: "1", value: "ter" },
              { label: "2", value: "qua" },
              { label: "3", value: "qui" },
              { label: "4", value: "sex" },
              { label: "5", value: "sáb" },
              { label: "6", value: "dom", accent: true },
            ],
          },
        },
        {
          k: "texto",
          text: "Contar a partir do zero produz o erro mais famoso da área, o de um a mais ou um a menos. `range(7)` gera 0, 1, 2, 3, 4, 5, 6: o último número fica de fora. `range(1, 7)` começa em 1 e também para no 6.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-leitura-que-sumiu",
            title: "A leitura que sumiu",
            level: "pratica",
            prompt:
              "`leituras` tem 7 temperaturas, de segunda a domingo. O laço `for i in range(1, len(leituras)):` soma `leituras[i]` a cada volta, e depois o programa divide a soma por 7. Quantas leituras entraram na soma?",
            answer: 6,
            tolerance: 0,
            unit: "leituras",
            hints: [
              "Escreva os valores que `i` assume: começa em 1 e para antes de 7.",
              "1, 2, 3, 4, 5, 6. Que dia está na posição 0?",
            ],
            explain:
              "Segunda-feira nunca é somada, e a divisão por 7 finge que foi. O resultado sai plausível e errado, sem nenhuma mensagem. Para passar por todos os itens, prefira `for t in leituras`: sem número de posição, não há como errar por um.",
          },
        },
        {
          k: "texto",
          text: "A busca é um laço com duas saídas: achou, ou a lista acabou. O `return` dentro do laço encerra na hora, sem olhar o resto. O `return` depois do laço só roda quando nenhuma volta achou nada, e por isso a resposta de não encontrado mora ali.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O primeiro dia em que passou do limite",
          code: "def primeiro_acima(leituras, limite):\n    for i in range(len(leituras)):\n        if leituras[i] > limite:\n            return i\n    return None\n\nprint(primeiro_acima([-21, -17, -10], -18))\nprint(primeiro_acima([-21, -20], -18))",
          output: "1\nNone",
          notes: [
            {
              from: 5,
              text: "Se esta linha estivesse recuada dentro do laço, a busca desistiria no primeiro dia. É um dos enganos mais comuns de quem começa.",
            },
          ],
        },
        {
          k: "texto",
          text: "No `while`, quem garante o fim é você. Alguma coisa dentro do laço precisa empurrar a condição para o falso, e a condição precisa aceitar que o valor passe do ponto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            lang: "python",
            id: "a-divida-que-nao-acaba",
            title: "A dívida que não acaba",
            level: "pratica",
            prompt:
              "O programa desconta parcelas até quitar a dívida. Com dívida de 90 ele funciona. Com 100 ele nunca termina, e a tela enche de números negativos. Marque a linha que precisa mudar para ele parar com qualquer valor.",
            code: 'divida = 100\nparcela = 30\nmeses = 0\nwhile divida != 0:\n    divida = divida - parcela\n    meses = meses + 1\n    print(meses, divida)\nprint("quitada em", meses, "meses")',
            lines: [4],
            hints: [
              "Faça o teste de mesa: 100, 70, 40, 10. E a próxima volta?",
              "A dívida diminui a cada volta, como deveria. Qual linha decide se há mais uma?",
            ],
            explain:
              "De 10 ela salta para -20 sem passar por 0, e a pergunta `divida != 0` responde sim para sempre. Trocar por `divida > 0` resolve, porque aceita passar do ponto. Prefira `>` e `<` a `!=` em condição de parada: um salto maior que o previsto não escapa.",
          },
        },
      ],
    },
    {
      id: "contar-com-um-mapa",
      title: "Contar com um mapa",
      covers: ["be-logica-e-pensamento-computacional--listas-e-mapas"],
      blocks: [
        {
          k: "texto",
          text: "A lista guarda itens em fila, e você chega a eles pela posição. O mapa guarda pares: uma chave e um valor, como na agenda, em que o nome leva ao telefone. Quando a pergunta é quantos de cada um, a resposta é um mapa, com o item como chave e a contagem como valor.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O estado do mapa a cada volta",
          code: 'pedidos = ["suco", "sopa", "suco"]\nvistos = {}\nfor prato in pedidos:\n    if prato in vistos:\n        print("repetido:", prato)\n    vistos[prato] = True\n    print(vistos)',
          output:
            "{'suco': True}\n{'suco': True, 'sopa': True}\nrepetido: suco\n{'suco': True, 'sopa': True}",
          notes: [
            { from: 2, text: "`{}` é um mapa vazio." },
            { from: 4, text: "Pergunta se a chave já existe." },
            { from: 6, text: "Cria a chave ou troca o valor. Chave não se repete." },
          ],
        },
        {
          k: "texto",
          text: "Este mapa lembra quem já passou, e acha repetidos numa passada só. Trocando `True` por um número que cresce, ele conta. O cuidado é com a primeira vez: não dá para somar 1 a uma chave que ainda não existe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "quantos-de-cada-prato",
            title: "Quantos de cada prato?",
            level: "pratica",
            prompt:
              "Monte a função `contar`: ela recebe a lista de pedidos e devolve um mapa com a quantidade de cada prato. Para `suco`, `sopa` e `suco`, devolve suco 2 e sopa 1. O recuo de cada linha já diz a que bloco ela pertence.",
            code: true,
            items: [
              "def contar(pedidos):",
              "    contagem = {}",
              "    for prato in pedidos:",
              "        if prato not in contagem:",
              "            contagem[prato] = 0",
              "        contagem[prato] = contagem[prato] + 1",
              "    return contagem",
            ],
            hints: [
              "O mapa vazio nasce antes do laço. Se nascesse dentro, a contagem recomeçaria a cada prato.",
              "Primeiro garanta que a chave existe, com 0. Depois some 1.",
            ],
            explain:
              "Faça o teste de mesa com os três pedidos e veja a primeira vez de cada prato entrar no `if`. Se o `return` estivesse recuado como as linhas do laço, a função entregaria o mapa depois do primeiro prato. Na Fase 1 você escreve isto em Java, com `Map`, e vai reconhecer cada passo.",
          },
        },
        {
          k: "texto",
          text: "Com a contagem pronta, achar o prato mais pedido é o laço do maior outra vez, agora percorrendo as chaves e comparando os valores. Aparece uma pergunta nova: e se dois pratos empatarem? O código sempre escolhe um, em geral o que apareceu primeiro, porque `>` não troca o campeão por um igual. Se a loja quer os dois, isso é outro contrato, e a função devolve uma lista.",
        },
      ],
    },
    {
      id: "pedacos-com-nome",
      title: "Pedaços com nome",
      covers: [
        "be-logica-e-pensamento-computacional--decomposicao",
        "be-logica-e-pensamento-computacional--funcoes-e-recursao",
      ],
      blocks: [
        {
          k: "texto",
          text: "O pedido real raramente vem do tamanho de um laço. Avise a loja quando o freezer estiver com problema é grande demais para começar. Divida até cada pedaço caber numa frase com um verbo só, e transforme cada frase numa função:",
        },
        {
          k: "diagrama",
          caption:
            "Comece pelas folhas: cada uma pode ser testada sozinha, com um exemplo feito à mão.",
          diagram: {
            type: "arvore",
            root: {
              label: "precisa_de_alerta",
              hint: "junta as respostas e decide",
              accent: true,
              children: [
                { label: "contar_acima", hint: "quantas leituras passaram do limite" },
                { label: "em_manutencao", hint: "o técnico está mexendo nele?" },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "Se o nome da função pede um e no meio, como `ler_e_calcular`, provavelmente são duas. E resolva primeiro a versão mais simples do problema, a de uma leitura só. Ela costuma mostrar o que falta para a de cem.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma data existe? Três perguntas, três funções",
          code: "def bissexto(ano):\n    return (ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0\n\ndef dias_do_mes(mes, ano):\n    if mes == 2:\n        if bissexto(ano):\n            return 29\n        return 28\n    if mes in [4, 6, 9, 11]:\n        return 30\n    return 31\n\ndef data_valida(dia, mes, ano):\n    if mes < 1 or mes > 12:\n        return False\n    return dia >= 1 and dia <= dias_do_mes(mes, ano)\n\nprint(data_valida(29, 2, 2024), data_valida(29, 2, 2023), data_valida(31, 4, 2024))",
          output: "True False False",
          notes: [
            {
              from: 2,
              text: "`%` dá o resto da divisão. Resto 0 por 4 quer dizer múltiplo de 4. Os anos terminados em 00 só contam se forem múltiplos de 400.",
            },
            {
              from: 13,
              to: 16,
              text: "Aqui não se fala em bissexto nem em abril. Cada função responde a uma pergunta e confia na de baixo.",
            },
          ],
        },
        {
          k: "texto",
          text: "Uma função recebe valores pelos parâmetros e entrega um com `return`. O que ela cria dentro existe só ali dentro: esse limite se chama escopo. Se além de devolver ela muda algo de fora, como gravar um arquivo, mostrar na tela ou alterar a lista que recebeu, isso é efeito colateral. Mantenha os cálculos sem efeito e junte os efeitos nas bordas, porque cálculo puro se testa com uma linha.",
        },
        {
          k: "texto",
          text: "Uma função também pode chamar a si mesma com um problema menor. Serve para coisas que contêm outras iguais: pastas dentro de pastas, comentários com respostas. Chama-se recursão, e precisa de duas partes: um caso base, que responde sem chamar ninguém, e um passo que sempre caminha até ele. Sem isso, as chamadas se empilham até o programa cair.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            lang: "python",
            id: "caixa-dentro-de-caixa",
            title: "Caixa dentro de caixa",
            level: "pratica",
            prompt:
              "A função abre uma caixa que tem outra dentro, até não haver mais. Escreva as cinco linhas que aparecem na tela, na ordem.",
            code: 'def abrir(caixas):\n    if caixas == 0:\n        print("vazio")\n        return\n    print("abre", caixas)\n    abrir(caixas - 1)\n    print("fecha", caixas)\n\nabrir(2)',
            accept: ["abre 2\nabre 1\nvazio\nfecha 1\nfecha 2"],
            hints: [
              "A linha que fecha só roda depois que a chamada de dentro terminou por completo.",
              "Escreva `abre 2`, entre em `abrir(1)`, siga até o vazio e volte fechando.",
            ],
            explain:
              "Cada chamada espera a de dentro terminar, e por isso as caixas fecham na ordem inversa. O caso base é `caixas == 0`. Tire essas linhas e a função tentaria abrir -1, -2 e assim por diante, até o Python desistir com `RecursionError`. Em Java, o nome do mesmo acidente é `StackOverflowError`.",
          },
        },
      ],
    },
    {
      id: "o-caso-que-derruba",
      title: "O caso que derruba",
      covers: ["be-logica-e-pensamento-computacional--teste-de-mesa-e-casos-limite"],
      blocks: [
        {
          k: "texto",
          text: "O programa do freezer passou nos testes porque alguém testou com números parecidos com os que tinha na cabeça. Procure a entrada que ninguém imaginou. Antes de rodar qualquer código, percorra esta lista:",
        },
        {
          k: "lista",
          items: [
            "Vazia: nenhum item. O resultado existe?",
            "Um só: o primeiro é também o último.",
            "Repetidos: dois iguais, inclusive empatados em primeiro.",
            "Negativos e zero: o ponto de partida aguenta?",
            "Posição: a resposta está no começo, no meio e no fim da lista.",
            "Exatamente no limite da regra, e um passo para cada lado.",
            "Grandes demais: em Java, um `int` que passa de 2147483647 volta para os negativos, sem avisar.",
          ],
        },
        {
          k: "tabela",
          caption: "A lista aplicada a `data_valida`",
          head: ["Caso", "Entrada", "Resposta certa"],
          rows: [
            ["Comum", "15/08/2024", "existe"],
            ["No limite do mês", "30/04 e 31/04 de 2024", "existe, não existe"],
            ["No limite do dia", "00/05/2024", "não existe"],
            ["A exceção da regra", "29/02/2024", "existe"],
            ["A exceção da exceção", "29/02/1900", "não existe"],
          ],
        },
        {
          k: "texto",
          text: "Para cada caso, escreva a resposta certa antes de rodar. Sem ela, você olha o que saiu e acha razoável, como o gerente achou o zero.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "derrube-quatro-programas",
            title: "Derrube quatro programas",
            level: "pratica",
            prompt:
              "O contrato: receber uma lista de números e devolver o segundo maior valor, sem contar repetidos. Em `[9, 9, 4]` é 4. Se não existir um segundo, devolver `None`. Quatro programas errados passam no caso que já está escrito:\n- O A começa os dois placares em 0.\n- O B põe a lista em ordem e pega o segundo da fila.\n- O C só atualiza o segundo quando aparece um novo primeiro.\n- O D, sem segundo valor, devolve o único que existe.\nAcrescente casos à lista `casos`, um por linha, no formato `(lista, resposta certa),`. Cada programa precisa errar em pelo menos um deles, e as suas respostas têm que seguir o contrato.",
            setup: PROGRAMAS,
            starter: `casos = [
    ([2, 5], 2),
]
`,
            solution: `casos = [
    ([2, 5], 2),
    ([-5, -2], -5),
    ([9, 9, 4], 4),
    ([9, 4], 4),
    ([7], None),
]
`,
            tests: [
              {
                name: "as respostas que você escreveu seguem o contrato",
                hint: "Refaça à mão: tire os repetidos, tire o maior e veja qual é o maior do que sobrou. A lista entre colchetes é o seu caso com resposta errada.",
                expr: "_sem_erro(casos)",
                expect: "[]",
              },
              {
                name: "algum caso derruba o programa A",
                hint: "Que números nunca ganham de zero?",
                expr: "_derruba(_programa_a, casos)",
                expect: "True",
              },
              {
                name: "algum caso derruba o programa B",
                hint: "Quando o segundo da fila não é o segundo valor?",
                expr: "_derruba(_programa_b, casos)",
                expect: "True",
              },
              {
                name: "algum caso derruba o programa C",
                hint: "Ponha o maior logo no começo da lista. Quem vem depois dele chega a ser notado?",
                expr: "_derruba(_programa_c, casos)",
                expect: "True",
              },
              {
                name: "algum caso derruba o programa D",
                hint: "Que lista não tem um segundo valor? A resposta certa para ela é `None`.",
                expr: "_derruba(_programa_d, casos)",
                expect: "True",
              },
            ],
            hints: [
              "Percorra a lista de casos deste capítulo e pergunte, para cada programa, qual item o incomoda.",
              "Negativos incomodam o A, repetidos incomodam o B, e o maior em primeiro lugar incomoda o C.",
              "Um caso com um número só, como `([7], None),`, derruba o D. Não esqueça a vírgula no fim da linha.",
            ],
            explain:
              "Você acabou de fazer o trabalho de um teste automatizado: entradas escolhidas para machucar e respostas decididas antes. Um caso esperto derruba mais de um programa, mas casos pequenos, com um motivo cada, contam melhor qual foi o defeito. Na Fase 2 esses pares viram testes em JUnit.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "o-relatorio-do-freezer",
    title: "O relatório do freezer, de novo",
    level: "desafio",
    prompt:
      "Este é o programa que condenou o sorvete. Cada função tem defeito, e o contrato é este:\n- `maior(leituras)` devolve a leitura mais alta. Com a lista vazia, devolve `None`.\n- `contar_acima(leituras, limite)` conta as leituras acima do limite. Uma leitura igual ao limite está dentro do permitido.\n- `precisa_de_alerta(leituras, limite, em_manutencao)` devolve `True` com 2 ou mais leituras acima do limite, desde que o freezer não esteja em manutenção.\nConserte as três sem mudar os nomes. Faça o teste de mesa antes de rodar.",
    starter: `def maior(leituras):
    campeao = 0
    for t in leituras:
        if t > campeao:
            campeao = t
    return campeao


def contar_acima(leituras, limite):
    total = 0
    for i in range(1, len(leituras)):
        if leituras[i] >= limite:
            total = total + 1
    return total


def precisa_de_alerta(leituras, limite, em_manutencao):
    if contar_acima(leituras, limite) > 2 or not em_manutencao:
        return True
    return False


semana = [-18, -21, -17]
print("mais alta:", maior(semana))
print("acima de -18:", contar_acima(semana, -18))
print("alerta:", precisa_de_alerta(semana, -18, False))
`,
    solution: `def maior(leituras):
    if len(leituras) == 0:
        return None
    campeao = leituras[0]
    for t in leituras:
        if t > campeao:
            campeao = t
    return campeao


def contar_acima(leituras, limite):
    total = 0
    for i in range(0, len(leituras)):
        if leituras[i] > limite:
            total = total + 1
    return total


def precisa_de_alerta(leituras, limite, em_manutencao):
    if contar_acima(leituras, limite) >= 2 and not em_manutencao:
        return True
    return False


semana = [-18, -21, -17]
print("mais alta:", maior(semana))
print("acima de -18:", contar_acima(semana, -18))
print("alerta:", precisa_de_alerta(semana, -18, False))
`,
    tests: [
      {
        name: "a mais alta de uma semana toda negativa é -17",
        hint: "Com que valor o campeão começa? Ele está na lista?",
        expr: "maior([-18, -21, -17])",
        expect: "-17",
      },
      {
        name: "a mais alta pode estar em qualquer posição, e pode ser positiva",
        hint: "Rode o teste de mesa com a maior no começo e depois no meio.",
        expr: "[maior([-2, -9, -5]), maior([-9, 12, -5]), maior([-4]), maior([-95, -80])]",
        expect: "[-2, 12, -4, -80]",
      },
      {
        name: "acerta até com um sensor quebrado, que manda números absurdos de tão baixos",
        hint: "Um começo inventado, como -100, sempre perde para alguma lista. Comece por um valor que está nela.",
        expr: "maior([-2000000000, -1000000000])",
        expect: "-1000000000",
      },
      {
        name: "sem leitura nenhuma, a resposta é None",
        hint: "A lista vazia precisa sair antes de você pegar o primeiro item.",
        expr: "maior([])",
        expect: "None",
      },
      {
        name: "a primeira leitura também conta",
        hint: "Que valores `i` assume? Qual posição fica de fora?",
        expr: "contar_acima([-10, -20, -20], -18)",
        expect: "1",
      },
      {
        name: "leitura igual ao limite não conta",
        hint: "Acima do limite exclui o próprio limite.",
        expr: "contar_acima([-20, -18, -17, -18], -18)",
        expect: "1",
      },
      {
        name: "duas leituras acima já pedem alerta, e uma só não",
        hint: "2 ou mais inclui o 2. E a ligação entre as duas partes é E ou OU?",
        expr: "[precisa_de_alerta([-10, -20, -10], -18, False), precisa_de_alerta([-10, -20, -20], -18, False)]",
        expect: "[True, False]",
      },
      {
        name: "em manutenção não há alerta, por mais quente que esteja",
        hint: "As duas exigências precisam valer juntas.",
        expr: "[precisa_de_alerta([5, 6, 7, 8], -18, True), precisa_de_alerta([-20, -20], -18, True)]",
        expect: "[False, False]",
      },
    ],
    hints: [
      "Trate uma função por vez, na ordem. A terceira depende da segunda, então não a julgue antes de consertar a de cima.",
      "`maior` tem o defeito da abertura e do capítulo dos laços: olhe como `menor` começa. `contar_acima` tem dois: a posição inicial e o sinal.",
      "Em `precisa_de_alerta`, são duas trocas na mesma linha: `>= 2` e `and`.",
    ],
    explain:
      "Eram cinco enganos pequenos, e nenhum gerava mensagem de erro. Todos apareceram com casos de limite: lista vazia, tudo negativo, a primeira posição, o valor igual ao limite. Agora faça no papel os outros problemas do desafio deste tópico, como o troco e os parênteses, escrevendo o contrato e quatro casos antes da solução. Java entra na próxima fase; o que você treinou aqui vai junto.",
  },
  recap: [
    "Escreva o que entra, o que sai e o que é inválido antes de pensar em como resolver.",
    "Entender um código é saber o valor de cada variável depois de cada linha. Papel e lápis resolvem.",
    "Negar uma condição composta troca `and` por `or` e inverte cada parte, sem esquecer o igual.",
    "Soma começa em 0. Maior e menor começam com o primeiro item, e a lista vazia sai antes.",
    "Um laço `while` termina porque algo dentro dele empurra a condição para o falso.",
    "Teste com vazio, um só, repetidos, negativos e o valor exato do limite, com a resposta decidida antes.",
  ],
};
