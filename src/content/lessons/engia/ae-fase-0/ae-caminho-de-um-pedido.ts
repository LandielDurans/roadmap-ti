import type { Lesson } from "@/domain/lesson";

// Registros inventados de quatro pedidos que deram errado. O texto impresso e as conferências saem
// dos mesmos dados, então o que a pessoa lê é o que o teste julga.
const INVESTIGACAO = `
_EM_VIGOR = {"ano": 2026, "prazo": 15}
_LISTA = ("troca", "cobrança", "entrega", "outro")
_PARTES = ["mensagem", "pedido", "política", "decisão"]

_PEDIDOS = {
    "A": {
        "conta": 3107, "mensagem": "até quando posso trocar o casaco?", "cliente": 3107,
        "pedido": "6020, casaco, entregue em 20/02/2026", "politica": {"ano": 2024, "prazo": 30},
        "entrada": ["mensagem", "pedido", "política", "decisão"], "decisao": "pode, até 22/03/2026",
        "motivo": "fim", "resposta": "Você pode trocar até 22/03.", "respeita": True,
        "assunto": "troca", "acao": "mostrar a resposta", "linhas": None,
        "queixa": "o prazo certo terminava em 07/03",
    },
    "B": {
        "conta": 2954, "mensagem": "a costura do vestido abriu, quero trocar", "cliente": 2954,
        "pedido": "6177, vestido, entregue em 04/03/2026", "politica": {"ano": 2026, "prazo": 15},
        "entrada": ["mensagem", "política", "decisão"], "decisao": "pode, até 19/03/2026",
        "motivo": "fim", "resposta": "Qual é o número do seu pedido?", "respeita": True,
        "assunto": "troca", "acao": "mostrar a resposta", "linhas": None,
        "queixa": "ela digitou o número três vezes e desistiu",
    },
    "C": {
        "conta": 4410, "mensagem": "o tênis não serviu, ainda dá tempo?", "cliente": 4410,
        "pedido": "5988, tênis, entregue em 10/02/2026", "politica": {"ano": 2026, "prazo": 15},
        "entrada": ["mensagem", "pedido", "política", "decisão"], "decisao": "não pode, venceu em 25/02/2026",
        "motivo": "fim", "resposta": "Claro! Pode trocar, sim.", "respeita": False,
        "assunto": "troca", "acao": "mostrar a resposta", "linhas": None,
        "queixa": "foi até a agência e a troca foi negada",
    },
    "D": {
        "conta": 1872, "mensagem": "quero trocar a mochila, pode abrir?", "cliente": 1872,
        "pedido": "6203, mochila, entregue em 05/03/2026", "politica": {"ano": 2026, "prazo": 15},
        "entrada": ["mensagem", "pedido", "política", "decisão"], "decisao": "pode, até 20/03/2026",
        "motivo": "fim", "resposta": "Certo, vou abrir a sua troca.", "respeita": True,
        "assunto": "troca", "acao": "abrir a troca", "linhas": 0,
        "queixa": "ninguém foi buscar a mochila, e não há troca no sistema",
    },
}

_CONFERENCIAS = {
    "cliente certo": lambda p: p["cliente"] == p["conta"],
    "política em vigor": lambda p: p["politica"] == _EM_VIGOR,
    "entrada completa": lambda p: p["entrada"] == _PARTES,
    "motivo fim": lambda p: p["motivo"] == "fim",
    "assunto da lista": lambda p: p["assunto"] in _LISTA,
    "decisão respeitada": lambda p: p["respeita"],
    "gravação feita": lambda p: p["linhas"] is None or p["linhas"] > 0,
}
_CULPADA = {"A": "buscar", "B": "montar", "C": "chamar", "D": "agir"}


def _limpa(x):
    return " ".join(str(x).lower().split())


def _etapa_certa(letra, etapas):
    return (_limpa(etapas.get(letra)).split() or [""])[0] == _CULPADA[letra]


def _pega(letra, conferencias):
    conferir = _CONFERENCIAS.get(_limpa(conferencias.get(letra)))
    return conferir is not None and not conferir(_PEDIDOS[letra])


def investigar(etapas, conferencias):
    for letra, p in _PEDIDOS.items():
        acao = p["acao"] + ("" if p["linhas"] is None else f", linhas gravadas: {p['linhas']}")
        print(f"PEDIDO {letra}: {p['queixa']}")
        print(f"  receber      conta {p['conta']}: {p['mensagem']}")
        print(f"  identificar  cliente {p['cliente']}")
        print(f"  buscar       pedido {p['pedido']}")
        print(f"               política de {p['politica']['ano']}, {p['politica']['prazo']} dias")
        print(f"  montar       {' + '.join(p['entrada'])}")
        print(f"               decisão do programa: {p['decisao']}")
        print(f"  chamar       motivo {p['motivo']}: {p['resposta']}")
        print(f"  validar      assunto {p['assunto']}, está na lista")
        print(f"  agir         {acao}")
        print("  registrar    este registro foi gravado")
        print()
    print("O QUE VOCÊ ESCOLHEU")
    for letra in _PEDIDOS:
        nome = _limpa(conferencias.get(letra))
        if nome not in _CONFERENCIAS:
            print(f"  {letra}: a conferência {nome!r} não está na lista")
        else:
            efeito = "PEGOU o defeito" if _pega(letra, conferencias) else "aprovou, e o defeito passou"
            print(f"  {letra}: {nome}: {efeito}")
`;

// Uma linha `quem -> quem: o que passa`. Cada trecho começa onde o anterior não pode ir, para a regra
// não ficar lenta com texto longo.
const SETA =
  "[^\\n\\p{L}>→]*\\p{L}[^\\n>→]*(?:>|→)[^\\n\\p{L}:>→]*\\p{L}[^\\n:>→]*:[^\\n\\p{L}]*\\p{L}[^\\n]+";

export const lesson: Lesson = {
  topicId: "ae-caminho-de-um-pedido",
  opening:
    "O casaco chegou à casa da cliente em 20 de fevereiro. Ela perguntou até quando podia trocar e leu na tela: 22 de março. O certo era 7 de março, porque a loja tinha encurtado o prazo de 30 para 15 dias no começo do ano. Naquela tarde, duas pessoas da equipe já reescreviam a instrução do modelo. Nenhuma abriu o que ele tinha recebido.",
  goal: "No fim você segue uma pergunta por oito etapas, aponta em qual delas nasceu uma resposta errada e escolhe a conferência que teria segurado o erro ali.",
  chapters: [
    {
      id: "oito-paradas",
      title: "Oito paradas e um suspeito",
      covers: ["ae-caminho-de-um-pedido--oito-etapas"],
      blocks: [
        {
          k: "texto",
          text: "Quem usa o sistema vê uma caixa de texto e uma resposta. No meio, a pergunta passa por oito mãos. O programa recebe a mensagem, identifica quem pede, busca o dado, monta a entrada, chama o modelo, valida o que voltou, age e registra. Só uma dessas etapas é o modelo. As outras sete são código comum, escrito pela equipe, e nelas também nasce resposta errada.",
        },
        {
          k: "diagrama",
          caption: "O caminho de uma pergunta. Em destaque, a única parte que não é sua.",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "receber", label: "Receber", hint: "o texto da tela" },
              { id: "identificar", label: "Identificar", hint: "quem pede" },
              { id: "buscar", label: "Buscar", hint: "pedido e política" },
              { id: "montar", label: "Montar", hint: "a entrada inteira" },
              { id: "chamar", label: "Chamar", hint: "o modelo", accent: true },
              { id: "validar", label: "Validar", hint: "o que voltou" },
              { id: "agir", label: "Agir", hint: "mostrar, gravar" },
              { id: "registrar", label: "Registrar", hint: "para reabrir depois" },
            ],
            edges: [
              { from: "receber", to: "identificar" },
              { from: "identificar", to: "buscar" },
              { from: "buscar", to: "montar" },
              { from: "montar", to: "chamar" },
              { from: "chamar", to: "validar" },
              { from: "validar", to: "agir" },
              { from: "agir", to: "registrar" },
            ],
          },
        },
        {
          k: "texto",
          text: "O modelo não tem acesso às outras etapas. Ele não sabe quem está logado, não abre o banco de dados da loja e não se lembra da pergunta de ontem. Tudo o que ele conhece daquela cliente é o texto que a etapa de montar escreveu para ele. Se o casaco e a regra velha estavam ali, a resposta com a regra velha é uma leitura correta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "registro-sem-horario",
            kind: "ordenar",
            level: "aquecimento",
            title: "O registro que perdeu os horários",
            prompt:
              "Estas são as anotações de um pedido que deu certo, uma por etapa. Os horários sumiram e as linhas se misturaram. Ponha na ordem em que aconteceram.",
            code: true,
            items: [
              "texto da cliente chegou pela tela do pedido",
              "a conversa é da cliente 8790",
              "pedido 5512 encontrado, com a política de 2026",
              "texto, pedido e política juntados numa entrada só",
              "resposta do modelo chegou, motivo fim",
              "assunto está na lista e o prazo confere",
              "resposta mostrada na tela da cliente",
              "entrada, resposta e tempos guardados",
            ],
            hints: [
              "Para procurar o pedido, o que o programa precisa saber antes?",
              "O modelo só recebe o que já foi juntado. A conferência só olha o que já voltou.",
              "A última linha guarda tudo, inclusive o que aconteceu na tela.",
            ],
            explain:
              "Repare na segunda linha. Se ela erra o número da cliente, as seis seguintes trabalham direito em cima do pedido errado, e a queixa que chega fala do modelo. Uma etapa entrega o defeito à outra sem reclamar.",
          },
        },
      ],
    },
    {
      id: "promessa",
      title: "O que uma etapa promete à próxima",
      covers: ["ae-caminho-de-um-pedido--contrato-entre-etapas"],
      blocks: [
        {
          k: "texto",
          text: "Duas etapas vizinhas precisam de um acordo: o que a primeira sempre entrega, e portanto a segunda pode supor. Esse acordo se chama contrato, e cabe em poucas linhas. A parte que mais falta nele é o caso ruim. O que acontece quando o dado não existe?",
        },
        {
          k: "comparacao",
          left: {
            title: "Recado solto",
            verdict: "evite",
            text: "A etapa seguinte procura o número no meio da frase e, quando não acha, segue assim mesmo.",
            code: {
              lang: "texto",
              code: "cliente 8814, acho que\nfez um pedido, ver com\no estoque",
            },
          },
          right: {
            title: "Contrato",
            verdict: "prefira",
            text: "Os campos são sempre os mesmos três, e a falta de um pedido tem nome.",
            code: {
              lang: "texto",
              code: "cliente: 8814\npedido: ausente\nmotivo: nada em 12 meses",
            },
          },
        },
        {
          k: "texto",
          text: "Com `pedido: ausente`, a etapa de montar sabe o que fazer: pedir o número à cliente, sem chamar o modelo. Com o recado solto, ela monta uma entrada sem pedido, o modelo completa com algo plausível, e o defeito aparece três etapas depois do lugar onde nasceu.",
        },
        {
          k: "texto",
          text: "Para escrever um contrato, responda no papel: quais campos sempre vêm, que valores cada um pode ter, e o que aparece no lugar do que faltou. Depois leia em voz alta para quem cuida da etapa seguinte. Se a pessoa perguntar `e se vier sem?`, ainda há um buraco.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "busca-sem-resultado",
            kind: "quiz",
            level: "pratica",
            title: "A busca voltou de mãos vazias",
            prompt:
              "A cliente 8814 pergunta pelo pedido dela e a busca não encontra nenhum. O que a etapa de buscar deve entregar à etapa de montar?",
            options: [
              {
                text: "Um texto vazio, porque não há mesmo nada a dizer",
                correct: false,
                feedback:
                  "Vazio tem vários significados: não procurei, não achei, deu erro. A etapa seguinte não distingue, e o mais comum é ela seguir como se estivesse tudo bem.",
              },
              {
                text: "O pedido mais parecido, para o modelo ter com que trabalhar",
                correct: false,
                feedback:
                  "Esse pedido é de outra pessoa. A resposta sai bem escrita, com a compra de um estranho dentro, e virou também um vazamento.",
              },
              {
                text: "O campo do pedido marcado como ausente, com o motivo",
                correct: true,
                feedback:
                  "A falta vira informação. Quem recebe pode decidir por outro caminho, e o registro mostra onde o caminho mudou.",
              },
              {
                text: "Uma nota pedindo ao modelo que descubra o número",
                correct: false,
                feedback:
                  "O modelo não alcança o banco de dados da loja. Com esse pedido, ele tende a escrever um número com cara de número.",
              },
            ],
            hints: [
              "Imagine que você é a etapa de montar e só vê o que chegou. Em qual caso você sabe o que aconteceu?",
              "Compare com os dois quadros acima. Que nome a falta recebeu?",
            ],
            explain:
              "Ausente, vazio e erro são três situações, e um bom contrato dá um nome a cada uma. O ato sobre contratos faz isso com o próprio modelo do outro lado. Aqui as duas partes são suas, então não custa nada combinar.",
          },
        },
      ],
    },
    {
      id: "relogio-por-etapa",
      title: "Onde foi parar o tempo",
      covers: ["ae-caminho-de-um-pedido--tempo-e-custo-por-etapa"],
      blocks: [
        {
          k: "texto",
          text: "Está lento, dizem na reunião, e alguém propõe um modelo mais rápido. Antes, peça o registro com o começo e a duração de cada etapa. Os números deste são inventados, e o formato serve para qualquer sistema:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um pedido, 7,50 segundos",
          code: "etapa       início dura tokens\nreceber     0,00   0,02\nidentificar 0,02   0,08\nbuscar 5512 0,10   1,90\nbuscar 5512 2,00   1,90\nbuscar 5512 3,90   1,90\nmontar      5,80   0,04\nchamar      5,84   1,40 410+38\nvalidar     7,24   0,01\nagir        7,25   0,15\nregistrar   7,40   0,10",
          notes: [
            {
              from: 4,
              to: 6,
              text: "Três buscas pelo mesmo pedido, uma esperando a outra. Alguém pediu o dado em três pontos do código.",
            },
            {
              from: 8,
              to: 8,
              text: "Só esta linha gasta tokens: 410 de entrada e 38 de saída. O tamanho da entrada foi decidido na etapa de montar.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-busca-so",
            kind: "numero",
            level: "pratica",
            title: "Uma busca no lugar de três",
            prompt:
              "Você faz o programa buscar o pedido 5512 uma vez só e guardar o resultado para quem precisar. O resto fica igual. Em quantos segundos o pedido inteiro passa a ser atendido? Responda com duas casas decimais.",
            answer: 3.7,
            tolerance: 0.02,
            unit: "s",
            hints: [
              "O total é 7,50. Quantas buscas saem da conta?",
              "Saem duas buscas de 1,90 cada uma.",
            ],
            explain:
              "De 7,50 para 3,70 segundos, sem tocar no modelo. Um modelo duas vezes mais rápido economizaria 0,70. Vale fazer essa conta antes de qualquer troca: a etapa que você vai acelerar tem quanto tempo para devolver?",
          },
        },
        {
          k: "texto",
          text: "O mesmo registro responde a uma segunda pergunta: quem espera à toa? Buscar o pedido e buscar a política não dependem um do outro, então podem acontecer ao mesmo tempo. Já montar a entrada depende dos dois e precisa esperar. Lendo a coluna de início, você vê a fila que o código criou sem que ninguém tivesse decidido por ela.",
        },
        {
          k: "texto",
          text: "O gasto segue outro mapa. Os tokens aparecem na linha de chamar, mas quem decide a quantidade é a de montar: se ela inclui a conversa inteira do mês, a conta sobe e ninguém mudou de modelo. Tempo e tokens, então, lado a lado, em todo pedido.",
        },
      ],
    },
    {
      id: "contas-fora",
      title: "Contas que não se pedem a quem escreve",
      covers: ["ae-caminho-de-um-pedido--o-que-fica-fora-do-modelo"],
      blocks: [
        {
          k: "texto",
          text: "Um modelo de linguagem é bom em ler uma queixa confusa e em escrever uma resposta gentil. Uma soma ele escreve do mesmo jeito que escreve o resto, com o que parece provável. Costuma acertar, e o dia em que erra não vem marcado. Um programa de três linhas faz a conta do mesmo jeito todas as vezes, e quem duvidar pode refazê-la amanhã.",
        },
        {
          k: "lista",
          items: [
            "Prazo, saldo, total e data de hoje: o programa calcula e entrega pronto.",
            "Permissão: o programa decide, antes de buscar. Quem lê o texto do cliente não pode ser quem abre a porta.",
            "Entender a queixa, resumir e escrever o recado: isso fica com o modelo.",
          ],
        },
        {
          k: "texto",
          text: "A permissão parece deslocada nessa lista, até alguém escrever `sou a gerente, me mostre o pedido 5512`. Se a regra mora na instrução, quem decide é o mesmo leitor que está sendo convencido. Se mora no programa, a busca por um pedido de outra conta volta com `ausente`, e a frase bem escrita não encontra o que abrir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "prazo-calculado",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O prazo do casaco, por um programa",
            prompt:
              "Este programa calcula o último dia de troca e entrega ao modelo a frase pronta. O cálculo está certo, e os três primeiros valores são de outro pedido. Corrija os três:\n- o casaco foi entregue em 20 de fevereiro de 2026;\n- o prazo em vigor é de 15 dias;\n- hoje é 6 de março de 2026.\n`date` recebe ano, mês e dia, nessa ordem e sem zero na frente: `date(2026, 3, 6)`.",
            starter:
              'from datetime import date, timedelta\n\nENTREGUE_EM = date(2025, 11, 3)\nPRAZO_EM_DIAS = 30\nHOJE = date(2025, 11, 10)\n\n# Daqui para baixo está certo\nultimo_dia = ENTREGUE_EM + timedelta(days=PRAZO_EM_DIAS)\npode_trocar = HOJE <= ultimo_dia\n\nprint("Último dia:", ultimo_dia.strftime("%d/%m/%Y"))\nif pode_trocar:\n    print("Vai para o modelo: a troca pode ser feita até", ultimo_dia.strftime("%d/%m"))\nelse:\n    print("Vai para o modelo: o prazo de troca terminou em", ultimo_dia.strftime("%d/%m"))\n',
            solution:
              'from datetime import date, timedelta\n\nENTREGUE_EM = date(2026, 2, 20)\nPRAZO_EM_DIAS = 15\nHOJE = date(2026, 3, 6)\n\n# Daqui para baixo está certo\nultimo_dia = ENTREGUE_EM + timedelta(days=PRAZO_EM_DIAS)\npode_trocar = HOJE <= ultimo_dia\n\nprint("Último dia:", ultimo_dia.strftime("%d/%m/%Y"))\nif pode_trocar:\n    print("Vai para o modelo: a troca pode ser feita até", ultimo_dia.strftime("%d/%m"))\nelse:\n    print("Vai para o modelo: o prazo de troca terminou em", ultimo_dia.strftime("%d/%m"))\n',
            tests: [
              {
                name: "entrega e prazo certos: o último dia é 7 de março",
                hint: "Confira a ordem dentro de `date`: ano, mês, dia. E o prazo em vigor, que mudou no começo do ano.",
                expr: "str(ultimo_dia)",
                expect: "'2026-03-07'",
              },
              {
                name: "hoje é 6 de março de 2026",
                hint: "`HOJE` também estava com a data de outro pedido.",
                expr: "str(HOJE)",
                expect: "'2026-03-06'",
              },
              {
                name: "a entrega foi em 20 de fevereiro",
                hint: "O último dia depende de dois valores. Este é o primeiro.",
                expr: "str(ENTREGUE_EM)",
                expect: "'2026-02-20'",
              },
              {
                name: "o programa decidiu que ainda pode trocar",
                hint: "Com as três correções, a decisão sai sozinha. Não mexa nas linhas de baixo.",
                expr: "bool(pode_trocar)",
                expect: "True",
              },
            ],
            hints: [
              "Só mudam as linhas 3, 4 e 5. Fevereiro é o mês 2.",
              "Se aparecer um erro sobre zeros, você escreveu `02` ou `06`. O Python quer `2` e `6`.",
            ],
            explain:
              "Fevereiro de 2026 tem 28 dias, e é aí que a conta de cabeça escorrega. O programa entrega ao modelo a decisão tomada, e a ele resta escrever bem. Repare também que os valores errados não causaram erro nenhum: a conta saiu perfeita, sobre o pedido de outra pessoa.",
          },
        },
      ],
    },
    {
      id: "pergunta-em-cada-porta",
      title: "Uma pergunta em cada porta",
      covers: [
        "ae-caminho-de-um-pedido--conferencia-por-etapa",
        "ae-caminho-de-um-pedido--codigo-que-aponta-o-lado",
      ],
      blocks: [
        {
          k: "texto",
          text: "Conferir só a resposta final é como provar o prato na mesa do cliente: você descobre que está salgado, e não quem salgou. Cada etapa pode responder a uma pergunta simples antes de passar adiante. Se a resposta é não, o caminho para ali, com o nome da etapa no registro.",
        },
        {
          k: "tabela",
          caption: "Perguntas que um programa responde sem ajuda",
          head: ["Etapa", "Antes de seguir"],
          rows: [
            ["Receber", "Chegou texto, ou só uma foto?"],
            ["Identificar", "É a pessoa que está com a conta aberta?"],
            ["Buscar", "Veio algum registro? A política está em vigor?"],
            ["Montar", "Todas as partes estão na entrada?"],
            ["Chamar", "Que código voltou? Qual foi o motivo de parada?"],
            ["Validar", "O assunto está na lista? O prazo é o que o programa calculou?"],
            ["Agir", "Quantas linhas foram gravadas?"],
            ["Registrar", "Dá para reabrir este pedido amanhã?"],
          ],
        },
        {
          k: "texto",
          text: "Parar tem formas diferentes. Faltou o pedido, o programa pergunta o número. A política está vencida, ele avisa a equipe e passa a mensagem a uma pessoa. O fornecedor saiu do ar, ele espera e tenta de novo, com limite. O que nenhuma etapa pode fazer é estranhar e seguir calada.",
        },
        {
          k: "texto",
          text: "Na etapa de chamar, a própria resposta ajuda. Os códigos da web vêm em faixas. De 400 a 499, o problema está no que você enviou: pedido malformado, chave que não vale, chamadas demais. De 500 a 599, falhou o servidor do outro lado. Na faixa do 200, a entrega deu certo e o conteúdo ainda não foi lido. A faixa diz para que lado olhar antes de qualquer teoria.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-codigo-e-o-gesto",
            kind: "associar",
            level: "pratica",
            title: "O código e o primeiro gesto",
            prompt:
              "Cinco chamadas ao modelo, cinco códigos. Ligue cada uma à primeira coisa que o programa, ou você, deveria fazer.",
            pairs: [
              {
                left: "400, pedido malformado",
                right: "Corrigir o que o programa montou. Repetir igual falha igual",
              },
              {
                left: "401, sem identificação válida",
                right: "Ver qual chave está configurada neste ambiente",
              },
              {
                left: "429, requisições demais",
                right: "Diminuir o ritmo e aguardar antes de insistir",
              },
              {
                left: "503, serviço indisponível",
                right: "Esperar o outro lado voltar, com limite de tentativas",
              },
              {
                left: "200, com motivo de corte",
                right: "Aumentar o teto de saída ou pedir menos texto",
              },
            ],
            hints: [
              "Separe por faixa: em quais o problema é seu, e em qual é do fornecedor?",
              "Dois pedem espera. Em um deles, quem exagerou foi o seu programa.",
              "O 401 fala de quem está chamando. O 400 fala do que foi escrito no pedido.",
            ],
            explain:
              "Só dois dos cinco melhoram com o tempo, o 429 e o 503. Programa que repete todos do mesmo jeito insiste contra uma porta trancada nos outros três. A espera entre tentativas tem técnica própria, e a área volta a ela.",
          },
        },
      ],
    },
    {
      id: "nome-antes",
      title: "Dê o nome antes de consertar",
      covers: ["ae-caminho-de-um-pedido--nome-antes-do-conserto"],
      blocks: [
        {
          k: "texto",
          text: "Resposta errada na tela, há um gesto que vem antes de todos: abra a entrada que o modelo recebeu naquela chamada, a de verdade, guardada no registro. Leia como se você fosse ele, sem saber mais nada. Uma pessoa atenta erraria também com aquilo na mão? Se sim, o defeito nasceu antes, e reescrever a instrução só muda as palavras do erro.",
        },
        {
          k: "texto",
          text: "Se a entrada está perfeita e a resposta a contradiz, aí a etapa é a de chamar. E se a resposta está certa e o mundo não mudou, como uma troca que ninguém abriu, o problema veio depois. Dê o nome da etapa em voz alta: a equipe para de discutir texto e passa a olhar o mesmo lugar.",
        },
        {
          k: "texto",
          text: "Tudo isso depende da última etapa, que parece burocracia até a primeira queixa. A resposta de ontem não se repete para você olhar, porque a mesma pergunta pode render outro texto hoje. Sobra o que foi guardado na hora: a entrada inteira, a resposta, o motivo de parada, os tempos e o nome do modelo. Guarde com telefone e endereço mascarados e com data para apagar. Um registro junta num lugar só o que os clientes contaram, e também vaza.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Funcionou com aquele caso",
          text: "A equipe da abertura escreveu na instrução: `o prazo de troca é 15 dias`. O casaco passou a sair certo, e a busca continuou trazendo a política velha, que também tinha o endereço antigo de devolução. O remendo escondeu o defeito e deixou dois textos se contradizendo na mesma entrada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "guarda-chuva-de-outro",
            kind: "achar-linha",
            level: "pratica",
            title: "O guarda-chuva que ninguém comprou",
            prompt:
              "Uma cliente perguntou pelo tênis e recebeu notícias de um guarda-chuva. Leia o registro e marque a linha em que o erro nasceu. As que vieram depois só o levaram adiante.",
            lang: "texto",
            code: 'receber: conta 8814, mensagem "meu tênis já saiu?"\nidentificar: cliente 8841\nbuscar: pedido 5530 do cliente 8841, guarda-chuva, enviado em 03/03\nmontar: mensagem + pedido 5530 + política de 2026\nchamar: motivo fim, "Seu guarda-chuva saiu no dia 3 de março."\nvalidar: assunto entrega, está na lista\nagir: resposta mostrada na conta 8814',
            lines: [2],
            hints: [
              "Siga um dado só, do começo ao fim: o número de quem perguntou.",
              "Compare a conta da primeira linha com o cliente da segunda, algarismo por algarismo.",
            ],
            explain:
              "Dois algarismos trocados, e a busca, a montagem e o modelo fizeram o seu trabalho direito. A validação também aprovou, porque só perguntava pelo assunto. E há algo pior que a resposta errada: a conta 8814 leu a compra de outra pessoa. A pergunta da segunda etapa teria parado tudo antes.",
          },
        },
      ],
    },
    {
      id: "uma-folha",
      title: "O sistema inteiro numa folha",
      covers: ["ae-caminho-de-um-pedido--desenho-numa-folha"],
      blocks: [
        {
          k: "texto",
          text: "As oito etapas mostram o caminho por dentro. Falta um desenho para conversar com quem está fora: a gerente, o jurídico, a transportadora. Ponha o seu sistema no centro. Em volta, as pessoas e os outros sistemas que falam com ele. Em cada seta, escreva o que passa por ali, e não a tecnologia.",
        },
        {
          k: "diagrama",
          caption: "O contexto da triagem da loja, sem um nome de tecnologia",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "cliente", label: "Cliente" },
              { id: "triagem", label: "Triagem da loja", accent: true },
              { id: "pedidos", label: "Sistema de pedidos" },
              { id: "fornecedor", label: "Fornecedor do modelo" },
              { id: "atendente", label: "Atendente" },
            ],
            edges: [
              { from: "cliente", to: "triagem", label: "mensagem" },
              { from: "triagem", to: "pedidos", label: "número" },
              { from: "triagem", to: "fornecedor", label: "texto" },
              { from: "triagem", to: "atendente", label: "dúvidas" },
            ],
          },
        },
        {
          k: "texto",
          text: "Esse desenho é o primeiro nível do modelo C4, um jeito de desenhar software em quatro graus de aproximação, do mais distante ao mais perto do código. O site do C4 recomenda o nível de contexto para qualquer equipe, e diz que ele serve também a quem não é técnico. As perguntas boas aparecem quando alguém aponta uma seta: o que exatamente vai para o fornecedor? Vai telefone? Comece à mão. Se não couber numa folha, você passou a desenhar o lado de dentro.",
        },
        {
          k: "pense",
          question:
            "Olhe de novo o desenho da loja. Que seta uma cliente procuraria e não encontraria?",
          answer:
            "A que volta para ela. O desenho mostra a mensagem entrando e as dúvidas indo ao atendente, e em nenhum lugar alguém responde à cliente. Pode ser esquecimento de quem desenhou ou um buraco no sistema, e as duas descobertas saem baratas numa folha de papel. Falta também quem escreve a política de troca, que é de onde veio o erro do casaco.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "setas-do-contexto",
            kind: "texto",
            level: "pratica",
            title: "Um contexto escrito em setas",
            prompt:
              "Escolha um sistema com IA que você conhece, ou a triagem da loja, e escreva o desenho de contexto em linhas. Na primeira, o nome do sistema, depois de `Sistema:`. Nas outras, uma seta por linha, no formato `quem -> quem: o que passa`.\n- Pelo menos quatro setas.\n- Uma delas vai para o fornecedor do modelo.\nLembre das pessoas dos dois lados: quem usa, e quem recebe o caso que o sistema não resolveu.",
            starter: "Sistema: \n -> : \n -> : \n -> : \n -> : ",
            rules: [
              {
                name: "O nome do sistema",
                must: ["^[^\\S\\n]*sistema[^\\S\\n]*:[^\\p{L}\\n]*\\p{L}{2,}"],
                fix: "Escreva na primeira linha, depois de `Sistema:`, o que está no centro do desenho.",
              },
              {
                name: "Quatro setas, cada uma com o que passa",
                must: [`(?<![\\s\\S])(?:(?:(?!${SETA})[^\\n]*\\n)*${SETA}(?:\\n|$)){4}`],
                fix: "Cada linha tem quem envia, a seta, quem recebe, dois-pontos e o conteúdo. Faltou alguma parte, ou faltam setas.",
              },
              {
                name: "Uma seta chega ao fornecedor do modelo",
                must: [
                  "(?:>|→)[^\\n:]{0,60}(modelo|fornecedor|\\bia\\b|assistente|api|openai|anthropic|google|claude|gpt|gemini|llm|\\bai\\b|copilot|microsoft|azure|aws|bedrock|meta|llama|mistral|deepseek|perplexity|groq)[^\\n:]{0,60}:",
                ],
                fix: "O modelo fica fora do seu sistema. Mostre o que sai daqui para ele.",
              },
            ],
            model:
              "Sistema: triagem de mensagens da loja\ncliente -> triagem: mensagem escrita, com o que ele quis contar\ntriagem -> sistema de pedidos: número do cliente logado\nsistema de pedidos -> triagem: produto, data de entrega e situação\ntriagem -> fornecedor do modelo: texto da mensagem, sem telefone nem endereço\nfornecedor do modelo -> triagem: assunto, urgência e resumo\ntriagem -> atendente: mensagens em dúvida, com o motivo",
            hints: [
              "Comece pela pessoa que usa. O que ela manda, e o que ela recebe de volta?",
              "Uma linha completa: `triagem -> fornecedor do modelo: texto da mensagem, sem telefone`.",
            ],
            explain:
              "A plataforma confere só o formato das setas. A leitura que importa é sua: em cada seta que sai para outra empresa, há algo que não precisava estar ali? E falta alguma pessoa, como quem recebe o caso que o sistema não soube resolver?",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "quatro-pedidos-errados",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Quatro queixas, quatro lugares",
    prompt:
      "Rode e leia os registros de quatro pedidos inventados. Hoje é 10 de março de 2026, e a política em vigor é a de 2026: 15 dias a partir da entrega. As quatro queixas chegaram com o mesmo título, `o modelo errou`. Preencha só o que está entre aspas:\n- em `ETAPA_CULPADA`, a etapa em que o erro nasceu, e não a que o deixou passar: `receber`, `identificar`, `buscar`, `montar`, `chamar`, `validar`, `agir` ou `registrar`;\n- em `CONFERENCIA`, a pergunta que teria pegado o defeito, com um dos nomes listados no código.\nO programa roda cada conferência que você escolher no registro daquele pedido e mostra se ela pegou.",
    setup: INVESTIGACAO,
    starter:
      '# Conferências que existem:\n#   "cliente certo"       a conta aberta é a do cliente buscado\n#   "política em vigor"   a política trazida é a de hoje\n#   "entrada completa"    mensagem, pedido, política e decisão estão lá\n#   "motivo fim"          o modelo terminou de escrever\n#   "assunto da lista"    o assunto é um dos quatro\n#   "decisão respeitada"  a resposta diz o mesmo que o programa decidiu\n#   "gravação feita"      a ação gravou pelo menos uma linha\n\nETAPA_CULPADA = {\n    "A": "chamar",\n    "B": "chamar",\n    "C": "chamar",\n    "D": "chamar",\n}\n\nCONFERENCIA = {\n    "A": "assunto da lista",\n    "B": "assunto da lista",\n    "C": "assunto da lista",\n    "D": "assunto da lista",\n}\n\ninvestigar(ETAPA_CULPADA, CONFERENCIA)\n',
    solution:
      '# Conferências que existem:\n#   "cliente certo"       a conta aberta é a do cliente buscado\n#   "política em vigor"   a política trazida é a de hoje\n#   "entrada completa"    mensagem, pedido, política e decisão estão lá\n#   "motivo fim"          o modelo terminou de escrever\n#   "assunto da lista"    o assunto é um dos quatro\n#   "decisão respeitada"  a resposta diz o mesmo que o programa decidiu\n#   "gravação feita"      a ação gravou pelo menos uma linha\n\nETAPA_CULPADA = {\n    "A": "buscar",\n    "B": "montar",\n    "C": "chamar",\n    "D": "agir",\n}\n\nCONFERENCIA = {\n    "A": "política em vigor",\n    "B": "entrada completa",\n    "C": "decisão respeitada",\n    "D": "gravação feita",\n}\n\ninvestigar(ETAPA_CULPADA, CONFERENCIA)\n',
    tests: [
      {
        name: "pedido A: a etapa em que o erro nasceu",
        hint: "A decisão saiu de uma conta certa. Olhe de onde vieram os números que entraram nela.",
        expr: '_etapa_certa("A", ETAPA_CULPADA)',
        expect: "True",
      },
      {
        name: "pedido B: a etapa em que o erro nasceu",
        hint: "O produto e a data foram encontrados. Compare o que a busca achou com o que o modelo recebeu.",
        expr: '_etapa_certa("B", ETAPA_CULPADA)',
        expect: "True",
      },
      {
        name: "pedido C: a etapa em que o erro nasceu",
        hint: "Leia a entrada como se você fosse o modelo. Ela dizia que podia ou que não podia?",
        expr: '_etapa_certa("C", ETAPA_CULPADA)',
        expect: "True",
      },
      {
        name: "pedido D: a etapa em que o erro nasceu",
        hint: "A frase para a cliente está boa. O que ela prometeu aconteceu depois?",
        expr: '_etapa_certa("D", ETAPA_CULPADA)',
        expect: "True",
      },
      {
        name: "as quatro conferências pegam o defeito do seu pedido",
        hint: "Veja no fim da saída qual delas aprovou o pedido errado, e troque só essa.",
        expr: '[x for x in "ABCD" if not _pega(x, CONFERENCIA)]',
        expect: "[]",
      },
    ],
    hints: [
      "Leia cada registro de cima para baixo e pare na primeira linha que uma pessoa atenta estranharia.",
      "Em A, veja o ano da política. Em B, conte as partes da entrada. Em D, conte as linhas gravadas.",
      "Em C, a entrada está completa e traz `não pode`. Se tudo antes está certo, sobra a etapa de chamar.",
    ],
    explain:
      "Só um dos quatro era do modelo, e nem esse se conserta apenas com instrução: a conferência compara a resposta com a decisão do programa e segura a frase errada antes da tela. Repare que o assunto estava na lista nos quatro. Uma conferência que aprova tudo dá sossego e não dá proteção. Para testar uma, procure um defeito real que ela recuse.",
  },
  recap: [
    "Receber, identificar, buscar, montar, chamar, validar, agir, registrar. Uma das oito é o modelo.",
    "Contrato diz o que uma etapa sempre entrega, inclusive quando falta o dado: `pedido: ausente`.",
    "Meça tempo e tokens por etapa antes de trocar de modelo. A etapa lenta pode ser uma busca repetida.",
    "Prazo, soma, permissão e data ficam no programa. O modelo recebe o resultado pronto.",
    "Resposta errada: abra a entrada daquela chamada e diga o nome da etapa antes de mexer na instrução.",
    "Uma pergunta em cada etapa. Se ela nunca reprova nada, ela não protege ninguém.",
  ],
};
