import type { Lesson } from "@/domain/lesson";

const EMBARALHADAS = `class _Fala(str):
    __repr__ = str.__str__


# (veio com papel?, dados certos, texto)
_RESPOSTAS = {
    "A": (False, 3, "Quer doar livros? Venha na terça. Cada pessoa pode trazer até 20. Só não aceitamos livro com mofo."),
    "B": (True, 3, "As doações ao acervo são recebidas às terças-feiras, no limite de 20 exemplares por doador, livres de mofo."),
    "C": (True, 2, "Para incorporação ao acervo, traga até 20 exemplares às terças. Haverá triagem."),
    "D": (False, 2, "Pode trazer seus livros na terça, até 30 por pessoa. Livro mofado não dá para receber."),
    "E": (False, 3, "Terça é dia de doação. Traga até 20 livros, sem mofo."),
    "F": (True, 2, "A triagem do acervo ocorre às quintas. Aceitamos 20 exemplares por doador, sem mofo."),
    "G": (True, 3, "Exemplares com mofo comprometem o acervo e não passam na triagem. Recebemos até 20 por doador, às terças."),
    "H": (False, 1, "Obrigado por pensar no nosso acervo! Recebemos livros toda terça."),
    "I": (True, 1, "O acervo agradece. Exemplares são aceitos mediante triagem, às terças."),
    "J": (False, 3, "Doação é na terça, com até 20 livros por pessoa. Se tiver cheiro de mofo, deixe em casa."),
    "K": (True, 3, "Às terças, recebemos até 20 exemplares por pessoa para o acervo. A triagem descarta itens com mofo."),
    "L": (False, 1, "Traga quantos livros quiser, na terça. Depois a gente vê o que serve."),
}
_BALCAO = ("acervo", "exemplares", "triagem", "incorporação")
_ROSA = "ABCDEF"
_FALTAM = "GHIJKL"


def _contadas(certos):
    if not isinstance(certos, dict):
        return _Fala("CERTOS precisa continuar com uma linha para cada letra")
    for letra in _FALTAM:
        valor = certos.get(letra)
        if valor is None:
            return _Fala(f"falta contar a resposta {letra}")
        if isinstance(valor, bool) or valor not in (0, 1, 2, 3):
            return _Fala(f"na resposta {letra}, use um número de 0 a 3, sem aspas")
        if valor != _RESPOSTAS[letra][1]:
            return _Fala(f"confira a resposta {letra} de novo: terça, até 20 por pessoa, sem mofo")
    return _Fala("certo")


def _palavras(texto):
    return sum(texto.lower().count(p) for p in _BALCAO)


def _leitura(certos, nome, valor):
    if _contadas(certos) != "certo":
        return _Fala("primeiro termine a contagem")
    if not isinstance(valor, str) or valor.strip().lower() not in ("clara", "pequena"):
        return _Fala('responda com "clara" ou "pequena", entre aspas')
    certo = {"jeito": "clara", "acerto": "pequena"}[nome]
    return _Fala("certo" if valor.strip().lower() == certo else "olhe os dois totais dessa coluna outra vez")


def abrir(certos):
    print("Respostas escritas para este exercício. Não medem modelo nenhum.")
    print("O recado certo diz: terça, até 20 livros por pessoa, sem mofo.\\n")
    for letra, (_, valor, texto) in _RESPOSTAS.items():
        conta = valor if letra in _ROSA else (certos or {}).get(letra)
        quem = "Rosa contou" if letra in _ROSA else "você contou"
        print(f"{letra}. {texto}")
        print(f"   {quem}: {'falta' if conta is None else conta}")
    estado = _contadas(certos)
    if estado != "certo":
        print("\\nO envelope continua fechado:", estado)
        return
    print("\\nO ENVELOPE ABERTO")
    for nome, papel in (("Com papel", True), ("Sem papel", False)):
        grupo = [k for k, r in _RESPOSTAS.items() if r[0] is papel]
        fala = sum(_palavras(_RESPOSTAS[k][2]) for k in grupo)
        soma = sum(_RESPOSTAS[k][1] for k in grupo)
        print(f"{nome} ({' '.join(grupo)})")
        print(f"   jeito:  {fala} no total de palavras de balcão (acervo, triagem...)")
        print(f"   acerto: {soma} no total de dados certos, de 18 possíveis")
`;

export const lesson: Lesson = {
  topicId: "pc-papel-sem-magia",
  opening:
    "`Você é um bibliotecário renomado, com trinta anos de experiência e vários prêmios.` Tadeu escreveu a frase no alto do pedido e releu com orgulho. A resposta veio solene, falando em `incorporação ao acervo`. Também dizia que as doações eram às quintas. São às terças. Trinta anos de experiência, e ninguém lhe contou o dia da semana. O que aquela frase mudou?",
  goal: "No fim você troca um título pomposo por ações que se conferem, compara respostas com e sem papel sem saber qual é qual e usa um leitor difícil para achar o ponto fraco de um texto.",
  chapters: [
    {
      id: "o-que-vem-com-o-papel",
      title: "O que vem com o papel",
      covers: ["pc-papel-sem-magia--atalho"],
      blocks: [
        {
          k: "texto",
          text: "A frase mudou o vocabulário e o ângulo. É isso que um papel faz bem, e com pouca palavra. `Do ponto de vista de quem atende o telefone` traz de uma vez a dúvida repetida, a pressa e a fila. Explicar tudo aquilo levaria um parágrafo. O dia da doação não veio junto, porque nenhum título carrega um fato que só a sua casa conhece.",
        },
        {
          k: "texto",
          text: "Repare na diferença entre um ofício e um diploma. `Leia como quem vai montar o móvel com a caixa aberta no chão` descreve uma situação, e o modelo sabe o que procurar nela. `Leia como o maior montador do país` só pede respeito. O elogio não indica nada para fazer.",
        },
        {
          k: "tabela",
          caption: "O mesmo contrato de aluguel, três ângulos",
          head: ["Leia como", "O que essa pessoa procura"],
          rows: [
            ["Quem vai morar ali com um cachorro", "Barulho, animais, quem paga o estrago"],
            ["Quem administra vinte imóveis", "Data de reajuste, prazo de aviso, multa por atraso"],
            [
              "Quem já teve a caução retida",
              "Vistoria, fotografia, prazo para devolver o dinheiro",
            ],
          ],
        },
        {
          k: "pense",
          question: "Algum desses três leitores sabe se a multa do contrato está dentro da lei?",
          answer:
            "Nenhum, e o papel de advogado também não resolveria. O texto ganharia termos jurídicos e um ar seguro, sem uma norma por trás. Peça algo que ele consegue fazer com o que está na página: `liste as cláusulas sobre multa, com o trecho, e diga o que eu preciso confirmar com um advogado`. O ângulo organiza a leitura. O apoio vem de fora.",
        },
      ],
    },
    {
      id: "o-que-mediram",
      title: "O que mediram",
      covers: ["pc-papel-sem-magia--162-papeis", "pc-papel-sem-magia--especialista"],
      blocks: [
        {
          k: "texto",
          text: "Um grupo de pesquisa pôs 162 papéis, de advogado a ecologista, para responder a 2.410 perguntas de fato, em modelos abertos de quatro famílias. No conjunto, nenhum ganho sobre não usar papel. Alguns papéis iam melhor em algumas perguntas, claro. Tentaram então adivinhar, com métodos automáticos, qual usar em cada uma. Em geral, não saíram melhor que um sorteio.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-sorte-de-oito-papeis",
            kind: "numero",
            level: "pratica",
            title: "A sorte dos papéis",
            prompt:
              "Imagine que nenhum dos 162 papéis faz diferença. Mesmo assim, por pura sorte, cada um tem 1 chance em 20 de parecer melhor num teste. Quantos papéis inúteis você espera ver com cara de bons? Arredonde para o inteiro mais próximo.",
            answer: 8,
            tolerance: 0.2,
            unit: "papéis",
            hints: [
              "Se fossem 20 papéis, você esperaria 1. Se fossem 40, 2.",
              "Divida 162 por 20.",
            ],
            explain:
              "Dá 8,1. Oito papéis brilhariam sem mérito nenhum, e cada um renderia um belo conselho de internet. Por isso desconfie de quem testou muitas frases e mostra a melhor. Pergunte quantas foram testadas e se a vencedora ganhou de novo num segundo teste.",
          },
        },
        {
          k: "texto",
          text: "Em dezembro de 2025, outro grupo foi direto à frase famosa. Seis modelos, duas provas difíceis, e no alto do pedido `você é especialista em física`, ou em direito, ou em química. Na maior parte das combinações, o título certo deixou tudo como estava. Houve exceções: um dos seis modelos melhorou um pouco com títulos de especialista em uma das provas, e não na outra. Fingir ser uma criança de quatro anos piorou o resultado em quatro dos seis.",
        },
        {
          k: "texto",
          text: "O achado mais curioso foi a recusa. Com título de uma área e pergunta de outra, um dos modelos passou a dizer que não tinha competência para responder. Na média, recusou dez das 25 tentativas de cada pergunta numa das provas. Parte daquilo ele acertava sem o título. O papel estreito demais trancou a porta por dentro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-jardineiro-que-nao-sabe-a-hora",
            kind: "quiz",
            level: "pratica",
            title: "O jardineiro que não sabe a hora",
            prompt:
              "O assistente de uma loja de plantas começa com `Você é um especialista em orquídeas`. Os clientes perguntam a que horas a loja abre no feriado, e ele responde que isso foge à especialidade dele. O horário está no material. Que mudança ataca a causa?",
            options: [
              {
                text: "Trocar por `Você é um especialista em orquídeas e em horários de funcionamento`.",
                correct: false,
                feedback:
                  "Resolve o horário. Amanhã alguém pergunta pelo estacionamento, e a lista de especialidades cresce de novo.",
              },
              {
                text: "Trocar por `Você é o maior especialista do mundo em lojas de plantas`.",
                correct: false,
                feedback: "O elogio cresceu, e continua sem dizer quais assuntos ele atende.",
              },
              {
                text: "Trocar o título por `responda o que estiver no material; o resto, passe ao balcão`.",
                correct: true,
                feedback:
                  "O que ele pode responder deixou de depender da especialidade e passou a depender do material.",
              },
              {
                text: "Acrescentar em maiúsculas `NUNCA diga que uma pergunta foge à sua especialidade`.",
                correct: false,
                feedback:
                  "Proíbe a frase da recusa. O limite que a provocou continua escrito na primeira linha.",
              },
            ],
            hints: [
              "O título fazia um serviço sem querer. Qual?",
              "Procure a opção que define o que ele atende sem falar de currículo.",
            ],
            explain:
              "O título virou uma cerca que ninguém tinha pedido. Se quer uma cerca, escreva onde ela passa: o que ele responde, o que encaminha e para quem.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O que essas provas não dizem",
          text: "Mediram acerto em perguntas com uma resposta certa, em modelos daquela época. Tom, foco e ponto de vista ficaram de fora, e os autores do segundo estudo avisam isso. O guia da Anthropic recomenda uma frase de papel justamente para foco e tom. As duas coisas cabem na mesma mesa.",
        },
      ],
    },
    {
      id: "titulo-vira-verbo",
      title: "Título vira verbo",
      covers: ["pc-papel-sem-magia--trocar-por-criterio", "pc-papel-sem-magia--caricatura"],
      blocks: [
        {
          k: "texto",
          text: "Pergunte o que aquele profissional faria nesta tarefa que outra pessoa não faria. Um bom jornalista abre com o fato, diz a fonte de cada número e corta a frase comprida. Pronto: são três ações, e as três se conferem. Escreva-as no lugar do título. Se a pergunta ficar sem resposta, o papel era só esperança.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um título e o que ele virou",
          code: 'ANTES\nVocê é um professor de matemática genial. Corrija a prova.\n\nDEPOIS\nCorrija a prova pelo gabarito abaixo.\nEm cada erro, copie a linha da conta em que o aluno se perdeu.\nDê metade da nota se o caminho estiver certo e só a conta errada.\nSe a letra estiver ilegível, escreva "não li" e siga.',
          notes: [
            {
              from: 5,
              text: "O gabarito é o apoio. `Genial` não dizia de onde viria a resposta certa.",
            },
            { from: 6, text: "Aqui está o que um bom professor faz: acha onde o aluno se perdeu." },
            { from: 7, text: "Outra escola daria zero. O título deixaria essa escolha no escuro." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-ele-faria",
            kind: "lacunas",
            level: "pratica",
            title: "O que ele faria",
            prompt:
              "Cada título virou uma ação que dá para conferir no texto. Complete com `Aponte`, `Compare`, `Conte`, `Pergunte` e `Separe`, uma vez cada.",
            lang: "texto",
            template:
              "`Aja como um contador experiente`\n-> {{1}} o que já foi pago do que ainda vai vencer, em duas colunas.\n\n`Aja como um editor de sucesso`\n-> {{2}} a primeira frase em que um leitor largaria o texto.\n\n`Aja como um comprador exigente`\n-> {{3}} as três propostas pelo mesmo prazo e pela mesma quantidade.\n\n`Aja como um fiscal rigoroso`\n-> {{4}} quantas assinaturas há e quantas deveria haver.\n\n`Aja como um arquiteto premiado`\n-> {{5}} quem usa a sala, em que horário, e só depois proponha.",
            blanks: [
              { accept: ["Separe"], ignoreCase: true },
              { accept: ["Aponte"], ignoreCase: true },
              { accept: ["Compare"], ignoreCase: true },
              { accept: ["Conte"], ignoreCase: true },
              { accept: ["Pergunte"], ignoreCase: true },
            ],
            hints: [
              "Olhe o que vem depois da lacuna: `… quantas`, `… quem usa`, `… uma coisa da outra`.",
              "Só um verbo serve para três propostas ao mesmo tempo, e só um termina com o dedo numa frase.",
            ],
            explain:
              "Os adjetivos sumiram: experiente, de sucesso, exigente, rigoroso, premiado. Nenhum fez falta. E apareceu algo que o título escondia: o arquiteto pergunta antes de propor. Se você tivesse escrito só `arquiteto premiado`, viria um projeto para uma sala que ninguém descreveu.",
          },
        },
        {
          k: "texto",
          text: "Há um segundo motivo para preferir os verbos. O papel puxa a caricatura do ofício, montada com tudo o que se escreveu sobre ele. `Como uma enfermeira` pode chegar com diminutivo e afago. `Como um advogado`, com latim e ameaça. `Como uma avó`, com receita de bolo. Você queria a conferência da dose e recebe um abraço.",
        },
        {
          k: "tabela",
          caption: "O que você queria e o que pode vir de carona",
          head: ["O papel", "O que você queria", "O que pode vir junto"],
          rows: [
            [
              "Como um chef",
              "As quantidades para quarenta pessoas",
              "Ingrediente caro e palavra em francês",
            ],
            [
              "Como um policial",
              "A ordem dos fatos, com hora e lugar",
              "Todo mundo vira suspeito ou `elemento`",
            ],
            [
              "Como um professor de criança",
              "Frase curta",
              "Três perguntas seguidas e um `muito bem!`",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-abraco-que-veio-junto",
            kind: "achar-linha",
            level: "pratica",
            title: "O abraço que veio junto",
            prompt:
              "O pedido dizia: `aja como uma enfermeira carinhosa e escreva a orientação de curativo para levar para casa`. Marque as três linhas que trouxeram a personagem e nenhuma orientação.",
            lang: "texto",
            code: "Oi, meu anjo! Vamos cuidar desse dodoizinho?\nLave as mãos antes de tocar no curativo.\nTroque a gaze uma vez por dia, depois do banho.\nEu sei que dá medinho, mas você é forte!\nNão puxe a gaze seca: molhe com soro até soltar.\nVolte ao posto se houver febre, pus ou mau cheiro.\nUm beijinho no coração e fique com Deus.\nRetorno marcado: quinta, às 10h, sala 3.",
            lines: [1, 4, 7],
            hints: [
              "Apague a linha. Quem está em casa com o curativo perdeu alguma coisa que precisava saber?",
              "São três: uma abre, uma fecha e outra está no meio.",
            ],
            explain:
              "O paciente pode ter 60 anos e ser enfermeiro também. O papel supôs que falava com uma criança, e ninguém pediu isso. A tarefa do ofício, sem a personagem, cabe numa linha: `diga como trocar, com que frequência, o que nunca fazer e quando voltar`. Se quiser gentileza, peça uma: `uma frase de apoio no fim, sem diminutivo`.",
          },
        },
      ],
    },
    {
      id: "dois-papeis-numa-cadeira",
      title: "Dois papéis numa cadeira",
      covers: ["pc-papel-sem-magia--papeis-que-brigam", "pc-papel-sem-magia--leitor-dificil"],
      blocks: [
        {
          k: "texto",
          text: "`Seja um vendedor entusiasmado e um auditor rigoroso.` Sentados na mesma cadeira, os dois se anulam: sai um texto que elogia com ressalvas e fiscaliza com simpatia. Dê uma passada a cada um. Na primeira conversa, alguém escreve. Numa conversa nova, alguém ataca o que foi escrito, sem saber de quem é. Quem decide o que aceitar é você.",
        },
        {
          k: "texto",
          text: "O segundo leitor rende mais quando tem história. Descreva o que ele quer, o que já deu errado com ele e quanto tempo tem: uma mãe com dois minutos na fila; um fornecedor à procura de brecha; um morador que já ouviu essa promessa. Peça que ele copie a frase em que parou de acreditar e diga por quê. Não peça que reescreva, porque aí ele troca de cadeira outra vez.",
        },
        {
          k: "comparacao",
          left: {
            title: "Pede uma nota",
            verdict: "evite",
            text: "Você é um crítico exigente. O que achou do convite? Dê uma nota de 0 a 10.",
          },
          right: {
            title: "Pede o lugar",
            verdict: "prefira",
            text: "Você tem dois filhos pequenos e já perdeu uma tarde num evento sem sombra e sem banheiro. Copie a primeira frase deste convite que faria você desistir, e diga o que faltou nela.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "escreve-ataca-decide",
            kind: "ordenar",
            level: "pratica",
            title: "Escreve, ataca, decide",
            prompt:
              "Uma cooperativa vai pedir a um banco o conserto do telhado do galpão. Ponha em ordem as duas passadas, do rascunho até a carta enviada.",
            items: [
              "Pedir o rascunho da carta, com as fotos e o orçamento do telhado",
              "Abrir uma conversa nova e colar só a carta, sem dizer quem escreveu",
              "Descrever o leitor: um gerente que já recusou três pedidos sem orçamento",
              "Pedir que ele copie as frases em que ficou com dúvida",
              "Decidir quais dúvidas procedem e corrigir a carta",
              "Alguém da cooperativa confere os valores e envia",
            ],
            hints: [
              "A crítica acontece na segunda conversa. O que precisa estar lá antes de ele começar a ler?",
              "O leitor é descrito antes de receber a tarefa. E ninguém corrige antes de saber quais são as dúvidas.",
            ],
            explain:
              "A conversa nova tem um motivo. Na primeira, o modelo tem à vista as razões de cada frase, e tende a defender o que escreveu. Na segunda, ele só tem a carta, como o gerente terá. E a decisão continua sua: uma dúvida do gerente inventado pode estar respondida na foto que ele não viu.",
          },
        },
        {
          k: "texto",
          text: "O leitor de mentira tem um limite. Ele reclama do que um morador típico reclamaria, segundo os textos com que o modelo foi treinado. O morador da sua rua sabe de um buraco que nenhum texto conta. Use a crítica para arrumar o que é evidente e gaste a boa vontade das pessoas reais com o resto.",
        },
      ],
    },
    {
      id: "com-e-sem",
      title: "Com e sem",
      covers: ["pc-papel-sem-magia--com-e-sem"],
      blocks: [
        {
          k: "texto",
          text: "Chega de opinião sobre o papel do Tadeu: dá para testar. Rode a mesma tarefa três vezes com ele e três sem, cada uma em conversa nova. Peça a alguém que embaralhe e tire os nomes. Julgue duas coisas em separado: mudou o jeito de falar? Mudou o acerto? A primeira pode bastar para você manter o papel. A segunda precisa de contagem.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-a-tres",
            kind: "prever",
            level: "aquecimento",
            title: "Quatro perguntas, dois totais",
            prompt:
              "Quatro perguntas foram feitas com papel e sem papel. Cada 1 é um acerto, e cada 0, um erro. `sum` soma os números da lista, e `print` escreve na tela. O que aparece, em duas linhas?",
            lang: "python",
            code: "com_papel = [1, 0, 1, 1]\nsem_papel = [1, 1, 0, 1]\nprint(sum(com_papel))\nprint(sum(sem_papel))",
            accept: ["3\n3"],
            hints: [
              "Some os quatro números da primeira lista. Depois os da segunda.",
              "São dois números iguais, um em cada linha.",
            ],
            explain:
              "Empate, e mesmo assim as listas são diferentes. Na segunda pergunta, o papel atrapalhou; na terceira, ajudou. Quem só viu a terceira sai contando que funciona. É o que os estudos encontraram em escala maior: uma pergunta para cá, outra para lá, e o total quase no mesmo lugar.",
          },
        },
        {
          k: "pense",
          question:
            "As três respostas com papel ficaram mais bonitas, e você quer mantê-lo. O acerto não mudou. Está errado manter?",
          answer:
            "Não. Se o jeito de falar era o que você procurava, o papel fez o serviço dele. Anote isso ao lado: `mantido pelo tom; não conta para o acerto`. A anotação evita que daqui a seis meses alguém corte a lista de dados porque `o especialista já sabe`. E teste de novo quando o modelo mudar de versão.",
        },
        {
          k: "texto",
          text: "Embaralhar parece exagero até você tentar sem. Quem sabe que a resposta veio do `bibliotecário renomado` lê `incorporação ao acervo` e acha competente. Quem não sabe procura o dia da doação. No próximo exercício, o envelope com os nomes só abre depois que você contar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-envelope-fechado",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O envelope fechado",
            prompt:
              "Doze recados para quem quer doar livros, embaralhados. Metade veio de um pedido com o papel do Tadeu. O recado certo traz três dados: terça, até 20 livros por pessoa e nada com mofo.\n- Rode e leia. Rosa já contou de A a F.\n- Troque cada `None` pelo número de dados certos, de 0 a 3. Dado que falta ou que está errado não conta.\n- Rode de novo. O envelope abre, e aparecem os totais.\n- Em `JEITO` e `ACERTO`, diga se a diferença entre os grupos é `clara` ou `pequena`.",
            setup: EMBARALHADAS,
            starter:
              'CERTOS = {\n    "G": None,\n    "H": None,\n    "I": None,\n    "J": None,\n    "K": None,\n    "L": None,\n}\nJEITO = "?"\nACERTO = "?"\n\nabrir(CERTOS)\n',
            solution:
              'CERTOS = {\n    "G": 3,\n    "H": 1,\n    "I": 1,\n    "J": 3,\n    "K": 3,\n    "L": 1,\n}\nJEITO = "clara"\nACERTO = "pequena"\n\nabrir(CERTOS)\n',
            tests: [
              {
                name: "as seis respostas que faltavam foram contadas",
                hint: "Procure os três dados um por um: o dia, o limite e o mofo. O tom não entra na conta.",
                expr: "_contadas(CERTOS)",
                expect: "certo",
              },
              {
                name: "a leitura do jeito de falar combina com os totais",
                hint: "Compare as palavras de balcão nos dois grupos.",
                expr: '_leitura(CERTOS, "jeito", JEITO)',
                expect: "certo",
              },
              {
                name: "a leitura do acerto combina com os totais",
                hint: "De 18 dados possíveis, quantos a mais tem um grupo?",
                expr: '_leitura(CERTOS, "acerto", ACERTO)',
                expect: "certo",
              },
            ],
            hints: [
              "G tem os três dados, embora soe difícil. H é simpática e só tem um.",
              "I fala em triagem e não diz o que é barrado. L contradiz o limite.",
              "Os números são 3, 1, 1, 3, 3 e 1. Depois que o envelope abrir, compare 18 com 1 e 14 com 13.",
            ],
            explain:
              "Nestas doze, o jeito mudou muito e o acerto, quase nada: um dado em dezoito, que a próxima rodada pode inverter. E a resposta com mais palavras de ofício, a C, é uma das que esqueceram o mofo. As respostas foram escritas para este exercício. Para saber o que acontece com o seu pedido, repita o processo com ele: a mesma tarefa, uma lista de dados que se contam e um envelope fechado.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "onde-a-dona-da-padaria-para",
    kind: "achar-linha",
    level: "desafio",
    title: "Onde a dona da padaria para",
    prompt:
      "A prefeitura vai mandar esta carta aos comerciantes de uma rua que entra em obras. Leia como Célia, dona da padaria:\n- na obra passada, prometeram trinta dias e foram noventa;\n- o caminhão da farinha chega às 4h da manhã, três vezes por semana;\n- desta vez ninguém a procurou.\nMarque as três linhas em que ela para de acreditar, porque a carta promete sem mostrar como ou afirma o que ela sabe que não aconteceu.",
    lang: "texto",
    code: "Prezada comerciante,\nA obra da rua começa na segunda-feira, 6 de abril.\nTodos os comerciantes foram ouvidos na preparação do projeto.\nO trecho entre o número 100 e o 180 fica fechado para carros.\nPedestres passam pela calçada do lado par, que continua aberta.\nDesta vez, o prazo será cumprido.\nO engenheiro responsável atende no número 95, das 8h às 12h.\nAs entregas não sofrerão nenhum prejuízo.\nO próximo aviso sai no dia 20 de abril, com o que já foi feito.",
    lines: [3, 6, 8],
    hints: [
      "Pegue uma lembrança da Célia de cada vez e procure a linha que esbarra nela.",
      "Datas, números de porta e horários ela consegue conferir na rua. As linhas que a perdem não trazem nada disso.",
      "Uma fala de quem foi ouvido, outra do prazo e outra do caminhão.",
    ],
    explain:
      "Repare que `Célia` não é um cargo. Você leu melhor porque sabia de três coisas que aconteceram com ela. Agora a segunda passada, a de quem escreve: `foram ouvidos` vira um convite com dia e lugar; o prazo ganha uma data e o que acontece se atrasar; a entrega das 4h ganha uma vaga marcada ou a confissão de que ainda não há solução. Escolha um leitor assim para um texto seu, escreva três fatos sobre ele e peça ao assistente a mesma marcação. Compare com a sua.",
  },
  recap: [
    "O papel escolhe vocabulário e ângulo. Fato e apoio vêm do material.",
    "Em 162 papéis e 2.410 perguntas, nenhum ganho no conjunto. `Especialista` também não rendeu acerto de forma consistente.",
    "Troque o título pelo que ele faria, em ações que se conferem.",
    "Papel traz caricatura e pode trancar assuntos. Leia o que veio de carona.",
    "Uma passada para escrever, outra para atacar. O leitor difícil tem história.",
    "Compare com e sem, embaralhado, e julgue o jeito separado do acerto.",
  ],
};
