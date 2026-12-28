import type { Lesson } from "@/domain/lesson";
import { LITERAL } from "../literal";

// Assistente de mentira que só sabe corrigir um texto. Campo vazio na correção vira chute dele.
const REVISOR = `import re as _re
import unicodedata as _uni


class _Fala(str):
    __repr__ = str.__str__


_ANTES = [
    "O seu armário saiu da oficina hoje.",
    "Ele chega na sexta-feira, sem falta.",
    "O prazo pode mudar por chuva forte ou estrada fechada.",
    "Deixe livre o caminho até o quarto.",
    "Em caso de dúvida, responda a esta mensagem.",
]
_ENFEITADAS = [
    "Boas notícias! O seu lindo armário já saiu da oficina.",
    "A sua entrega especial chega na sexta-feira, sem falta.",
    "Às vezes acontece um atrasinho.",
    "Que tal já ir abrindo espaço no quarto?",
    "Estamos sempre à disposição para ajudar.",
]
_NUMERO = [
    (1, r"primeir|\\b1\\b|1a|\\bum\\b"),
    (2, r"segunda|\\b2\\b|2a|\\bdois\\b"),
    (3, r"terceir|\\b3\\b|3a|\\btres\\b"),
    (4, r"quarta|\\b4\\b|4a|\\bquatro\\b"),
    (5, r"quinta|ultima|\\b5\\b|5a|\\bcinco\\b"),
]
_ASSUNTO = [
    (2, r"sexta|cheg|entrega|sem falta|promet"),
    (3, r"chuva|estrada|prazo"),
    (4, r"caminho|\\bquarto\\b"),
    (5, r"duvida|responda"),
    (1, r"armario|oficina"),
]
# Palavras que não dizem o que há de errado: "não ficou bom", "melhore".
_VAZIAS = set("a o e as os da do de na no um uma ela ele isso esta ta ficou nao gostei muito bom boa ruim feio feia errado errada melhorar melhore melhor frase".split())


def _chao(valor):
    solto = _uni.normalize("NFD", valor.lower()) if isinstance(valor, str) else ""
    return "".join(l for l in solto if not _uni.combining(l)).replace("ª", "a")


def _lugar(correcao):
    texto = _chao(correcao.get("lugar"))
    perto = " ".join(_re.findall(r"(?:frase|linha|item)\\s+(\\w+)", texto) + _re.findall(r"(\\w+)\\s+(?:frase|linha)", texto))
    # O número da frase vale mais que o assunto: "frase 2, a do armário" é a 2.
    for trecho, lista in ((perto, _NUMERO), (texto, _ASSUNTO), (texto, _NUMERO)):
        for n, regra in lista:
            if _re.search(regra, trecho):
                return n
    return None


def _refazer(correcao):
    depois = list(_ANTES)
    fica = _chao(correcao.get("fica"))
    protege = _re.search(r"rest|demais|outr|mais nada|nada mais|igua|mant|palavra por palavra|nao m|nao toq|nao alter|como est|tud|todas|aprovad|so (ess|est|troque|mude|mexa)|1.*3.*4.*5", fica)
    if not protege or _re.search(r"(?<!nao )podem? mudar|a vontade|mais (simpatic|leve|bonit|curt)|como (quiser|achar)", fica):
        depois = list(_ENFEITADAS)
    destino = _chao(correcao.get("destino"))
    if _re.search(r"e[- ]?mail", destino):
        nova = "O dia da entrega será informado por e-mail."
    elif destino.strip():
        nova = "O dia da entrega será informado em breve."
    else:
        nova = "Ele chega na segunda-feira, sem falta."
    defeito = _chao(correcao.get("defeito"))
    conteudo = [p for p in _re.findall(r"\\w+", defeito) if p not in _VAZIAS]
    if len(conteudo) < 3 and not _re.search(r"sexta|promet|garant|promessa|certeza|sem falta|nao sab|\\bdia|data|prazo|mentira|fals|invent", defeito):
        nova = "Ele chega na sexta-feira, sem falta. " + nova
    depois[(_lugar(correcao) or 5) - 1] = nova
    return depois


def corrigir(correcao):
    for n, (antes, depois) in enumerate(zip(_ANTES, _refazer(correcao)), 1):
        print(f"{n} {'igual' if antes == depois else 'MUDOU'}  {depois}")


def _achou(correcao):
    n = _lugar(correcao)
    if n is None:
        return _Fala("sem um lugar que ele reconheça, ele mexeu na frase 5")
    return _Fala("certo" if n == 2 else f"você apontou para a frase {n}")


def _promessa(correcao):
    return _Fala("a sexta-feira ainda está lá" if "sexta" in " ".join(_refazer(correcao)) else "certo")


def _novo(correcao):
    if "por e-mail" in " ".join(_refazer(correcao)):
        return _Fala("certo")
    return _Fala("falta dizer que o cliente será avisado por e-mail" if _chao(correcao.get("destino")).strip() else "sem destino, ele inventou outro dia")


def _parado(correcao):
    mexidas = [n for n, (a, d) in enumerate(zip(_ANTES, _refazer(correcao)), 1) if a != d and n != 2]
    if not mexidas:
        return _Fala("certo")
    return _Fala("mudou sem você pedir: frase " + ", frase ".join(str(n) for n in mexidas))
`;

const REUNIDO = `${LITERAL}

class _Fala(str):
    __repr__ = str.__str__


_NOMES = {"tarefa": "Tarefa", "leitor": "Leitor", "uso": "Uso", "tom": "Tom", "tamanho": "Tamanho", "formato": "Formato"}


def _ultima(pedido, **esperado):
    lido = ler_pedido(pedido)
    if lido["conflitos"]:
        return _Fala("duas versões brigam: " + " | ".join(lido["conflitos"][0]))
    for campo, valor in esperado.items():
        achado = lido["campos"].get(campo)
        if achado is None:
            return _Fala(f"falta a linha {_NOMES[campo]}, ou ela usa uma palavra fora da tabela")
        if achado != valor:
            return _Fala(f"a linha {_NOMES[campo]} ainda está dizendo: {achado}")
    return _Fala("certo")


def _fatos(pedido, **trechos):
    material = " ".join(ler_pedido(pedido)["material"]).lower()
    sumiram = [nome.replace("_", " ") for nome, regra in trechos.items() if not _re.search(regra, material)]
    return _Fala("sumiu do material: " + ", ".join(sumiram) if sumiram else "certo")


def _sem_telefone(pedido):
    lido = ler_pedido(pedido)
    if "telefone" in lido["inclua"]:
        return _Fala("há uma linha pedindo o telefone")
    return _Fala("certo" if "telefone" in lido["não inclua"] else "falta a linha que deixa o telefone de fora")


def _dez_rodadas(pedido):
    for semente in range(1, 11):
        r = responder(pedido, None, semente)
        if r["conflitos"]:
            return _Fala("duas linhas brigam: " + " | ".join(r["conflitos"][0]))
        if r["ignorou"]:
            return _Fala("ele não entendeu esta linha: " + r["ignorou"][0])
        if r["chutou"]:
            return _Fala("ele ainda chutou: " + ", ".join(r["chutou"]))
    return _Fala("certo")
`;

export const lesson: Lesson = {
  topicId: "pc-corrigir-o-rumo",
  opening:
    "Cinco e meia da tarde, décima primeira mensagem na mesma conversa. O aviso está quase bom. Na terceira tentativa você pediu um título mais curto, e na sexta, um tom mais leve. Agora você relê o texto inteiro e procura a frase que o jurídico tinha aprovado de manhã. Ela não está lá. Em qual das onze ela sumiu?",
  goal: "No fim você corrige uma frase sem perder as outras, sabe a hora de largar a conversa e junta os recados de uma tarde num pedido só.",
  chapters: [
    {
      id: "tres-partes",
      title: "As três partes de uma correção",
      covers: ["pc-corrigir-o-rumo--lugar-defeito-destino"],
      blocks: [
        {
          k: "texto",
          text: "`Não gostei, tenta de novo` parece uma correção. Para quem recebe, é um sorteio: o modelo sabe que algo desagradou e não sabe o quê. Ele troca o que achar provável, e às vezes acerta. Junto, troca também o que estava bom.",
        },
        {
          k: "texto",
          text: "Pense num ajudante novo que recebe a folha de volta. Ele precisa saber onde mexer, o que há de errado ali e o que se esperava no lugar. São três partes: o lugar, o defeito e o destino.",
        },
        {
          k: "comparacao",
          left: {
            title: "Uma reclamação",
            verdict: "evite",
            text: "Está muito agressivo. Melhore, por favor.",
          },
          right: {
            title: "Uma correção",
            verdict: "prefira",
            text: "No segundo parágrafo, a frase `Você será cobrado` soa como ameaça. Troque por uma que diga o valor em aberto e ofereça o parcelamento.",
          },
        },
        {
          k: "texto",
          text: "Tire uma das três e o modelo adivinha. Sem o lugar, ele suaviza o parágrafo errado. Sem o defeito, muda as palavras e conserva a ameaça. O destino é a parte que mais se esquece, porque para quem escreve ele parece óbvio: se está agressivo, basta ficar gentil. Gentil como? Com desculpas, com prazo novo, com desconto? Só um desses a empresa autorizou.",
        },
        {
          k: "tabela",
          caption: "A mesma queixa, com as três partes",
          head: ["Quem corrige", "Lugar", "Defeito", "Destino"],
          rows: [
            [
              "Enfermeira, folheto de alta",
              "No item sobre o curativo",
              "`Troque com frequência` não diz quando",
              "Troque uma vez por dia, depois do banho",
            ],
            [
              "Confeiteiro, resposta a cliente",
              "Na última frase",
              "Oferece desconto que não existe",
              "Ofereça a entrega no sábado",
            ],
            [
              "Advogada, carta de cobrança",
              "No título",
              "Parece aviso de processo",
              "`Sobre a parcela de março`",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repare na coluna do destino: ela diz o que fazer. `Não use termos técnicos` ainda deixa mil saídas. `Escreva como explicaria a um vizinho` deixa poucas. E, se você não consegue preencher essa coluna, segure a mensagem: talvez ainda não saiba o que quer. Peça duas opções daquele trecho, escolha uma e aí sim corrija.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-parte-que-falta",
            kind: "associar",
            level: "aquecimento",
            title: "A parte que falta",
            prompt:
              "Uma professora corrige o texto de uma prova. Cada bilhete dela tem um buraco. Ligue o bilhete ao que falta nele.",
            pairs: [
              {
                left: "`Há uma questão com duas respostas certas. Deixe só a letra B como correta.`",
                right: "O lugar: ninguém sabe em qual mexer",
              },
              {
                left: "`Na questão 4, troque o enunciado por um mais curto, de duas linhas.`",
                right: "O defeito: por que ela está ruim assim?",
              },
              {
                left: "`Na questão 7, a conta usa fração, que a turma ainda não viu.`",
                right: "O destino: o que pôr ali?",
              },
              {
                left: "`Na questão 2, o rio citado fica em outro estado. Use o Tietê.`",
                right: "Nada: dá para corrigir agora",
              },
            ],
            hints: [
              "Leia cada bilhete e tente obedecer. Em que momento você precisaria perguntar?",
              "Só um deles diz onde, o que há de errado e o que entra no lugar.",
            ],
            explain:
              "O bilhete da questão 4 é o mais traiçoeiro, porque parece completo. Sem saber que o problema é o tamanho da leitura, ou uma palavra difícil, quem encurta pode cortar justamente o dado da conta.",
          },
        },
      ],
    },
    {
      id: "o-que-fica",
      title: "O que fica parado",
      covers: ["pc-corrigir-o-rumo--o-que-fica", "pc-corrigir-o-rumo--so-o-trecho"],
      blocks: [
        {
          k: "texto",
          text: "Você pede uma frase, e o modelo devolve a página. Ele não emendou a folha antiga: escreveu uma nova, do começo ao fim, e pode ter mudado qualquer coisa no caminho. Essas mudanças vêm sem aviso. É o tipo de sumiço que ninguém nota às cinco e meia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mudou-sem-pedir",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Mudou sem ninguém pedir",
            prompt:
              "Um síndico pediu um único conserto no aviso da reunião. Compare as duas versões e marque as linhas da segunda que mudaram sem que ele pedisse.",
            lang: "texto",
            code: "ANTES\nReunião de condomínio na terça, 7 de abril, às 19h.\nPauta: conserto do portão e pintura da fachada.\nQuem não puder vir manda procuração por escrito.\nO salão fecha às 21h.\n\nA CORREÇÃO: na primeira linha, a hora está errada. Troque 19h por 19h30.\n\nDEPOIS\nReunião de condomínio na terça, 7 de abril, às 19h30.\nPauta: conserto do portão e pintura do prédio.\nQuem não puder vir pode mandar uma procuração.\nO salão fecha às 21h.\nContamos com a presença de todos!",
            lines: [11, 12, 14],
            hints: [
              "Leia aos pares: a segunda linha do ANTES com a segunda do DEPOIS, e assim por diante.",
              "São três. Uma delas nem existia na primeira versão.",
            ],
            explain:
              "A fachada virou o prédio, e a obra ficou maior. A procuração perdeu o `por escrito`, e alguém vai mandar um áudio. A correção do síndico tinha lugar, defeito e destino. Faltou a quarta frase: `não mexa em mais nada`.",
          },
        },
        {
          k: "texto",
          text: "Então cerque o conserto. Diga o que não muda: `mantenha o resto palavra por palavra`. Ajuda bastante e não garante. Mais seguro é pedir de volta só o trecho, `devolva apenas a primeira linha`, e colar você mesmo. O que não voltou não foi reescrito.",
        },
        {
          k: "texto",
          text: "Três defeitos no mesmo texto? Numere-os numa mensagem só, cada um com as suas três partes, e peça os trechos de volta com os mesmos números. Fica fácil ver se algum foi esquecido. Se os consertos mexem no mesmo parágrafo, faça um de cada vez, senão um desmancha o outro.",
        },
        {
          k: "texto",
          text: "Quando precisar do documento inteiro, ponha as duas versões no recurso de comparar documentos do editor, que o LibreOffice Writer e o Word têm. Ele pinta o que mudou. A olho, trocar `poderá` por `deverá` no meio de duas páginas iguais é invisível, porque você lê o que lembra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "conserte-uma-frase",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Conserte uma frase e salve as outras",
            prompt:
              "Uma marcenaria vai avisar um cliente da entrega. O texto tem cinco frases:\n1. O seu armário saiu da oficina hoje.\n2. Ele chega na sexta-feira, sem falta.\n3. O prazo pode mudar por chuva forte ou estrada fechada.\n4. Deixe livre o caminho até o quarto.\n5. Em caso de dúvida, responda a esta mensagem.\nA frase 2 promete um dia que ninguém sabe. O certo é dizer que o dia será informado por e-mail. A frase 3 foi aprovada pelo jurídico. Escreva a correção nos quatro espaços entre aspas, sem usar outras aspas dentro deles. Quem obedece é um programa de mentira, mais teimoso que um assistente de verdade: ele procura palavras simples, e cada espaço vazio vira um chute dele.",
            setup: REVISOR,
            starter:
              'CORRECAO = {\n    "lugar": "",\n    "defeito": "não ficou bom",\n    "destino": "",\n    "fica": "",\n}\n\ncorrigir(CORRECAO)\n',
            solution:
              'CORRECAO = {\n    "lugar": "na segunda frase",\n    "defeito": "ela promete a entrega na sexta, e ninguém sabe o dia",\n    "destino": "diga que o dia será informado por e-mail",\n    "fica": "mantenha o resto palavra por palavra",\n}\n\ncorrigir(CORRECAO)\n',
            tests: [
              {
                name: "ele mexeu na frase certa",
                hint: "Em `lugar`, diga o número da frase ou uma palavra que só existe nela.",
                expr: "_achou(CORRECAO)",
                expect: "certo",
              },
              {
                name: "a promessa de sexta-feira saiu",
                hint: "Em `defeito`, diga o que há de errado. Sem isso, ele põe a frase nova e deixa a promessa ao lado.",
                expr: "_promessa(CORRECAO)",
                expect: "certo",
              },
              {
                name: "a frase nova diz como o cliente fica sabendo",
                hint: "Em `destino`, escreva o que entra no lugar. Vazio, ele inventa outro dia.",
                expr: "_novo(CORRECAO)",
                expect: "certo",
              },
              {
                name: "as outras quatro frases voltaram iguais",
                hint: "Em `fica`, diga que o resto não muda. Rode e procure a palavra `MUDOU`.",
                expr: "_parado(CORRECAO)",
                expect: "certo",
              },
            ],
            hints: [
              "Preencha um espaço por vez e rode com `Executar` a cada um. Dá para ver cada chute desaparecer.",
              "O espaço que salva a frase do jurídico é o último.",
              "Um exemplo para ele: `mantenha o resto palavra por palavra`.",
            ],
            explain:
              "Um assistente de verdade acharia a frase da sexta sem o número dela. A frase 3 é outra história: nada no texto diz que ela foi aprovada por alguém. Essa informação só existe na sua cabeça, e o lugar dela é o quarto espaço.",
          },
        },
      ],
    },
    {
      id: "a-pilha",
      title: "A pilha de tentativas",
      covers: ["pc-corrigir-o-rumo--editar-em-vez-de-empilhar"],
      blocks: [
        {
          k: "texto",
          text: "Lembre que o modelo relê a conversa a cada mensagem. Se você manda uma correção por cima, ele recebe o texto errado, a sua bronca e o conserto. A versão recusada continua diante dele, com o defeito que você queria apagar, e pesa na próxima resposta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-tamanho-da-pilha",
            kind: "numero",
            level: "pratica",
            title: "O tamanho da pilha",
            prompt:
              "Um pedido tem 100 palavras. Cada resposta tem 200, e cada correção, 20. Nada foi editado: cada correção entrou por cima da anterior, e o programa manda a conversa inteira toda vez. Quando a décima correção é enviada, quantas palavras chegam ao modelo, contando com ela?",
            answer: 2300,
            tolerance: 0,
            unit: "palavras",
            hints: [
              "Conte as mensagens primeiro: um pedido, algumas respostas, dez correções. Quantas respostas já existem nessa hora?",
              "Há uma resposta para o pedido e uma para cada uma das nove primeiras correções. São dez respostas.",
            ],
            explain:
              "São 100 do pedido, 2.000 de respostas e 200 de correções. As 2.000 são textos que você recusou. O que você quer de fato cabe nas outras 300, e parte delas já foi desmentida por uma correção mais nova.",
          },
        },
        {
          k: "texto",
          text: "Há aplicativos que deixam editar a mensagem já enviada. Se o seu deixa, prefira isso: a resposta ruim sai da frente, e o modelo responde ao pedido consertado como se fosse a primeira vez. Editar serve para o que faltava no pedido. A correção por cima serve para o texto que já está bom e precisa de um retoque.",
        },
        {
          k: "pense",
          question:
            "No seu aplicativo não dá para editar. Você precisa carregar a pilha até o fim?",
          answer:
            "Não. Copie o seu primeiro pedido, conserte a cópia e mande numa conversa nova. O efeito é o mesmo da edição, e a conversa antiga continua guardada se você quiser consultar. O trabalho é de meio minuto, menos que escrever a terceira bronca.",
        },
      ],
    },
    {
      id: "a-hora-de-parar",
      title: "A hora de parar",
      covers: ["pc-corrigir-o-rumo--limite-combinado"],
      blocks: [
        {
          k: "texto",
          text: "Cada mensagem parece ser a penúltima, e é assim que a tarde some. O remédio é combinar um limite antes de começar, com a cabeça fria. Duas correções no mesmo ponto, por exemplo. O número é seu, e a conta é por ponto: três defeitos diferentes consertados um a um são três correções boas.",
        },
        {
          k: "texto",
          text: "Quando o mesmo defeito volta pela segunda vez, a pergunta muda. Em vez de `como eu explico melhor o conserto?`, pergunte `o que o meu pedido está dizendo para isto acontecer?`. O defeito que volta tem uma causa parada em algum lugar da conversa: um exemplo que você colou, uma palavra do pedido, uma informação que falta e que ele preenche sempre do mesmo jeito.",
        },
        {
          k: "tabela",
          caption: "Continuar ou recomeçar",
          head: ["Sinal", "O que fazer"],
          rows: [
            [
              "O rumo está certo e falta trocar um termo",
              "Continuar: a conversa já tem o material",
            ],
            ["O mesmo defeito voltou depois do limite", "Parar e procurar a causa no pedido"],
            [
              "Você mudou de ideia sobre o leitor ou o uso",
              "Recomeçar: metade do que está lá deixou de valer",
            ],
            ["A resposta mistura pedaços de versões antigas", "Recomeçar com o pedido reunido"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-vista-para-o-mar",
            kind: "quiz",
            level: "pratica",
            title: "A vista para o mar",
            prompt:
              "Uma corretora vai usar o mesmo pedido em trinta apartamentos sem vista. Já corrigiu duas vezes `não prometa vista para o mar`, e nas duas a vista voltou com outras palavras. O limite dela era duas correções. E agora?",
            options: [
              {
                text: "Mandar a terceira correção em letra maiúscula, dizendo que isto é muito importante.",
                correct: false,
                feedback:
                  "É a mesma informação, mais alta. O que puxa a vista de volta continua no pedido e vai puxar de novo.",
              },
              {
                text: "Apagar a frase à mão neste anúncio e seguir com o pedido para os outros vinte e nove.",
                correct: false,
                feedback:
                  "Num texto só, seria a saída mais rápida. Com trinta, ela apaga trinta vezes, e um dia deixa passar.",
              },
              {
                text: "Reler o pedido atrás da linha que sugere a vista, consertar e testar em conversa nova.",
                correct: true,
                feedback:
                  "Talvez esteja lá `valorize a proximidade da praia`, ou um anúncio de exemplo com varanda e pôr do sol. Achada a causa, o conserto serve para os trinta.",
              },
              {
                text: "Levar o mesmo pedido, sem mudar uma palavra, para outro assistente e ver se lá dá certo.",
                correct: false,
                feedback:
                  "Se a causa está no pedido, ela viaja junto. Trocar de assistente faz sentido depois, com o pedido já arrumado.",
              },
            ],
            hints: [
              "O defeito voltou duas vezes com palavras diferentes. O que ficou igual o tempo todo?",
              "Ela tem trinta anúncios pela frente. Qual saída não precisa ser repetida em cada um?",
            ],
            explain:
              "O limite serve para trocar de pergunta. Até a segunda correção, o suspeito é a resposta. Da terceira em diante, o suspeito é o pedido.",
          },
        },
      ],
    },
    {
      id: "recomecar-com-tudo-junto",
      title: "Recomeçar com tudo junto",
      covers: ["pc-corrigir-o-rumo--recomecar-com-tudo-junto"],
      blocks: [
        {
          k: "texto",
          text: "Recomeçar dói porque parece jogar fora a tarde. Só que a tarde produziu uma coisa valiosa: agora você sabe o que quer. Junte tudo isso numa mensagem só e abra uma conversa nova.",
        },
        {
          k: "texto",
          text: "Um estudo de 2025 mediu essa diferença. Quinze modelos receberam as mesmas tarefas de dois jeitos: o pedido inteiro de uma vez ou em pedaços, um por mensagem. Em pedaços, o resultado caiu 39% na média. Com os mesmos pedaços reunidos numa mensagem, ficou em 95% do original. Eram seis tipos de tarefa, como código, conta e resumo, e quem mandava os pedaços era outro programa. O estudo não diz que conversar é perda de tempo. Conversar para descobrir o que você quer continua ótimo; o passo que falta é reunir o que descobriu.",
        },
        {
          k: "texto",
          text: "Ao juntar, use uma regra simples: de cada decisão, só a última versão. Se às duas o texto era formal e às quatro virou próximo, escreva `próximo` e não conte a história. Se duas decisões suas se contradizem e você ainda não escolheu, escolha agora, porque o modelo vai escolher se você não o fizer. As respostas antigas ficam para trás, com uma exceção: a frase aprovada entra como material, copiada letra por letra.",
        },
        {
          k: "texto",
          text: "Você pode pedir que o próprio assistente faça a lista do que foi combinado. Leia com cuidado, porque ele costuma misturar as suas decisões com as dele.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "isso-eu-nao-disse",
            kind: "achar-linha",
            level: "pratica",
            title: "Isso eu não disse",
            prompt:
              "A cozinheira de uma escola pediu ao assistente um resumo do que ela havia combinado. Marque as linhas do resumo que não saíram de nenhuma mensagem dela.",
            lang: "texto",
            code: "O QUE ELA ESCREVEU\nPreciso do almoço de cinco dias.\nNada com amendoim, tem criança alérgica.\nSó temos um forno.\nNa quarta tem que ser peixe.\n\nO RESUMO DELE\nAlmoço para cinco dias.\nPratos sem amendoim.\nReceitas leves, de preparo rápido.\nUm forno disponível.\nPeixe na quarta-feira.\nFruta de sobremesa todos os dias.\nPorções para 40 crianças.",
            lines: [10, 13, 14],
            hints: [
              "Para cada linha do resumo, ponha o dedo na linha dela que diz o mesmo.",
              "Três linhas ficam sem par. Uma delas traz um número.",
            ],
            explain:
              "As três são razoáveis, e por isso passam. Se ela levar a lista inteira para a conversa nova, as escolhas dele voltam com cara de exigência dela. O 40 é o pior: ninguém contou as crianças. Risque, ou transforme cada uma numa pergunta e responda.",
          },
        },
        {
          k: "texto",
          text: "Agora faça a reunião você. Quem responde é o Literal, o leitor de mentira desta área. O Literal cumpre regras escritas e sorteia o resto. Um modelo de verdade entende mais, erra de outro jeito, varia mesmo com pedido completo e muda com a versão. Ele só entende as linhas desta tabela, enquanto um modelo de verdade lê frase comum.",
        },
        {
          k: "tabela",
          caption: "As linhas que o Literal entende",
          head: ["Linha", "Valores"],
          rows: [
            ["`Tarefa:`", "responder, avisar"],
            ["`Leitor:`", "criança, responsáveis, equipe, público"],
            ["`Uso:`", "cartaz, celular, e-mail"],
            ["`Tom:`", "formal, neutro, próximo"],
            ["`Tamanho:`", "um número, como `até 40 palavras`"],
            ["`Formato:`", "lista, texto corrido"],
            ["`Inclua:` e `Não inclua:`", "saudação, assinatura, telefone, desculpas, emoji"],
            ["`<material>` e `</material>`", "os fatos, um por linha, entre as duas etiquetas"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "cinco-recados-um-pedido",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Cinco recados, um pedido",
            prompt:
              "O texto entre as três aspas é a tarde inteira, empilhada. Os recados foram estes:\n- Aviso para o cartaz da porta, para o público, formal, texto corrido, até 60 palavras.\n- A partir de 6/4, a biblioteca abre às 9h.\n- Ficou duro demais. Tom próximo.\n- Mudou: vai por celular, com até 30 palavras.\n- O horário de fechar continua às 18h. E sem o telefone.\nTransforme a pilha num pedido só: fica a última versão de cada decisão, os dois fatos continuam no material e a bronca sai. Rode antes de mexer e leia as linhas que começam com `Brigam`.",
            setup: REUNIDO,
            starter:
              'PEDIDO = """\nTarefa: avisar\nLeitor: público\nUso: cartaz\nTom: formal\nTamanho: até 60 palavras\nFormato: texto corrido\n<material>\nA partir de 6/4, a biblioteca abre às 9h.\n</material>\nFicou duro demais, refaça.\nTom: próximo\nUso: celular\nTamanho: até 30 palavras\n<material>\nO horário de fechar continua às 18h.\n</material>\nNão inclua: telefone\n"""\n\nmostrar(PEDIDO)\n',
            solution:
              'PEDIDO = """\nTarefa: avisar\nLeitor: público\nUso: celular\nTom: próximo\nTamanho: até 30 palavras\nFormato: texto corrido\nNão inclua: telefone\n<material>\nA partir de 6/4, a biblioteca abre às 9h.\nO horário de fechar continua às 18h.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            tests: [
              {
                name: "ficou só a última versão do uso, do tom e do tamanho",
                hint: "Onde há duas linhas com o mesmo nome, apague a de cima.",
                expr: '_ultima(PEDIDO, uso="celular", tom="próximo", tamanho=30)',
                expect: "certo",
              },
              {
                name: "o que nunca mudou continua no pedido",
                hint: "A tarefa, o leitor e o formato foram ditos uma vez e ainda valem.",
                expr: '_ultima(PEDIDO, tarefa="avisar", leitor="público", formato="texto corrido")',
                expect: "certo",
              },
              {
                name: "os dois horários estão no material",
                hint: "Um chegou no segundo recado e o outro no último. Os dois ficam entre `<material>` e `</material>`.",
                expr: '_fatos(PEDIDO, o_dia=r"0?6/0?4|6 de abril", a_hora_de_abrir=r"\\b0?9 ?(h|:00)", a_hora_de_fechar=r"\\b18 ?(h|:00)")',
                expect: "certo",
              },
              {
                name: "o telefone fica de fora",
                hint: "É a linha `Não inclua: telefone`, do último recado.",
                expr: "_sem_telefone(PEDIDO)",
                expect: "certo",
              },
              {
                name: "em dez rodadas, ele não chuta nem estranha nada",
                hint: "Tire a bronca: para ele, é uma linha que não diz nada.",
                expr: "_dez_rodadas(PEDIDO)",
                expect: "certo",
              },
            ],
            hints: [
              "Comece pelos pares: dois `Tom`, dois `Uso` e dois `Tamanho`. De cada par, sobra o de baixo.",
              "Depois junte os dois fatos num material só e apague `Ficou duro demais, refaça.`",
            ],
            explain:
              "O pedido que sobrou é menor que a pilha e diz mais. Compare com a primeira mensagem da tarde: três das decisões dela foram trocadas e duas nem existiam. Diante da pilha, um assistente de verdade pode seguir o recado mais novo ou misturar os dois, e você só descobre lendo tudo.",
          },
        },
      ],
    },
    {
      id: "guarde-a-boa",
      title: "Guarde a boa",
      covers: ["pc-corrigir-o-rumo--guardar-a-boa"],
      blocks: [
        {
          k: "texto",
          text: "A quinta tentativa pode ser pior que a segunda. Quando uma versão prestar, copie na hora para um arquivo seu, com a data e uma linha dizendo o que ela tem de bom. Rolar a conversa às cinco e meia, atrás de um parágrafo do começo da tarde, custa mais que salvar.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "aviso-horario.txt",
          code: "27/3, 14h10. Versão 2. A frase do prazo foi aprovada pelo jurídico. Falta encurtar o título.\n(texto da versão)\n\n27/3, 15h40. Versão 4. Título bom. A frase do prazo mudou: usar a da versão 2.\n(texto da versão)",
          notes: [
            {
              from: 4,
              text: "Com duas versões guardadas, a final pode ser montada à mão: o título de uma e a frase da outra.",
            },
          ],
        },
        {
          k: "texto",
          text: "A data e o motivo parecem burocracia até a semana seguinte, quando há quatro arquivos chamados `final`. Com a anotação, você sabe qual deles o jurídico leu. E, se alguém perguntar por que a frase está ali, a resposta está na primeira linha.",
        },
        {
          k: "texto",
          text: "Repare que a melhor versão às vezes não existe em nenhuma resposta. Ela é uma colagem, e quem cola é você.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-tarde-de-novo",
            kind: "ordenar",
            level: "pratica",
            title: "A mesma tarde, de outro jeito",
            prompt:
              "Refaça a tarde da abertura usando a aula inteira. O texto tinha dois defeitos: a data e o tom. O da data se resolveu na primeira correção, e o do tom insistiu em voltar. Ponha os passos em ordem.",
            items: [
              "Combinar o limite: duas correções por defeito",
              "Mandar o pedido e ler a resposta inteira",
              "Corrigir a data, dizendo o que não pode mudar",
              "Salvar essa versão, que ficou com a data certa",
              "Corrigir o tom duas vezes e vê-lo voltar",
              "Juntar num pedido só o que ficou decidido",
              "Mandar esse pedido numa conversa nova",
              "Comparar o resultado com a versão salva",
            ],
            hints: [
              "O limite só funciona se for combinado antes da irritação.",
              "Salve antes de arriscar o segundo defeito. E o pedido reunido nasce depois que o limite estoura.",
            ],
            explain:
              "São oito passos, contra onze mensagens e uma frase perdida. O mais barato deles é o quarto, e é ele que responde à pergunta da abertura: com a versão guardada, a frase do jurídico volta em dez segundos.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-mensagem-que-resolve",
    kind: "texto",
    level: "desafio",
    title: "A mensagem que resolve",
    prompt:
      "O assistente devolveu este aviso para o celular dos leitores:\n1. A Biblioteca do Largo tem novo horário.\n2. A partir de 6 de abril, abrimos às 9h.\n3. Quem tiver livro vencendo nesse dia não pagará multa.\n4. O horário de fechar continua às 18h.\nA frase 3 é invenção: ninguém falou em multa, e a biblioteca nem cobra. No lugar dela, o que os leitores precisam saber é que a data de devolução não muda. As frases 2 e 4 já foram aprovadas pela direção. Escreva a mensagem de correção, com frases comuns, numa só vez. A tela confere se as quatro partes estão lá, e não se o texto ficou elegante.",
    starter: "Não gostei. Refaça melhor.",
    rules: [
      {
        name: "diz o lugar",
        must: [
          "terceir[ao]|(?<!\\p{L})(a|frase|linha|item|n[úu]mero|parte)\\s*(3|tr[êe]s)(?!\\d)|(?<!\\d)3[ªaº.)]|(frase|linha|trecho|parte|item)[^.\\n]{0,40}(multa|vencendo)",
        ],
        fix: "Ele não sabe em qual frase mexer. Dê o número ou uma palavra que só existe nela.",
      },
      {
        name: "diz o defeito",
        must: [
          "multa[^\\n:]{0,120}(promet|inven[tç]|errad|fals|mentira|n[ãa]o (existe|cobra|tem|h[áa] |procede)|(?<!\\p{L})(nem|nunca|ningu[ée]m))|(promet|inven[tç]|errad|fals|mentira|n[ãa]o (existe|cobra|tem|h[áa] |procede)|(?<!\\p{L})(nem|nunca|ningu[ée]m))[^\\n:]{0,120}multa",
        ],
        fix: "Diga o que há de errado com a multa. Sem isso, ele pode trocar as palavras e manter a promessa.",
      },
      {
        name: "diz o destino",
        must: [
          "(devolu[çc]|devolver|prazo|entreg|vence)[^\\n]{0,80}(n[ãa]o (muda|mudou|mudam|mudar|altera|se altera|foi alterad)|mesm[ao]|continua|mant[ée]m|mantid|igual|permanece|segue|sem mudan[çc]a)|((?<!\\p{L})mesm[ao]|continua|mant[ée]m|permanece|segue|n[ãa]o (muda|mudou|mudam))[^\\n]{0,60}(devolu[çc]|devolver|prazo|entreg)",
        ],
        fix: "Falta o que entra no lugar: o que os leitores precisam saber sobre a data de devolução.",
      },
      {
        name: "diz o que fica parado",
        must: [
          "(mant(enha|er|[ée]m)|conserv|preserv|deix(e|ar)|n[ãa]o (mex|mud|alter|toq|troq)|sem (mex|mud|alter|toc|troc)|iguai?s?)[^\\n]{0,60}(resto|restante|demais|outr[ao]s|mais nada|nada mais|como est|frases? (1|2|4))|(resto|restante|demais|outr[ao]s|frases? (1|2|4))[^\\n]{0,60}(mant|igua|conserv|preserv|n[ãa]o (mex|mud|alter|toq|pode)|fica|intact|palavra por palavra|como est)|(devolva|mande|escreva|quero|traga|me[xc]|mud|troque|corrija|altere)[^\\n]{0,20}(s[óo]|somente|apenas)[^\\n]{0,40}(frase|linha|trecho|3|terceira|nel[ae]|ess[ae]|isso)",
        ],
        fix: "Duas frases já foram aprovadas. Diga que o resto não muda, ou peça de volta só a frase corrigida.",
      },
      {
        name: "não deixa um pedido vago no meio",
        mustNot: [
          "(?<!n[ãa]o )refa[çc]a (tudo|melhor|o texto|o aviso)|(?<!\\p{L}|n[ãa]o )melhore(?!\\p{L})|capriche|tente de novo|tenta de novo|do seu jeito",
        ],
        fix: "`Refaça` e `melhore` abrem o texto inteiro para mudança. Troque pelo conserto exato.",
      },
    ],
    model:
      "Na terceira frase, você diz que não haverá multa. Isso foi inventado: a biblioteca não cobra multa, e ninguém tratou do assunto.\n\nTroque essa frase por uma que diga que a data de devolução não muda.\n\nMantenha as outras três palavra por palavra. A segunda e a quarta já foram aprovadas. Devolva só a frase corrigida, que eu colo no aviso.",
    hints: [
      "Escreva quatro frases curtas, uma para cada parte: onde, o que está errado, o que entra, o que fica.",
      "O destino é a novidade: a data de devolução não muda. Se você só pedir para tirar a multa, o leitor continua sem saber.",
      "Um começo possível: `Na terceira frase, você diz que não haverá multa. Isso foi inventado…`",
    ],
    explain:
      "Compare a sua com o exemplo e veja a última linha dele: pedindo só a frase, as duas aprovadas nem passam pelo risco. Depois faça o teste com um texto seu, sem dado de ninguém, num assistente gratuito. Corrija uma vez com `não ficou bom, refaça` e, em outra conversa, com as quatro partes. Compare cada resultado com a primeira versão no editor e conte as frases que mudaram sem você pedir.",
  },
  recap: [
    "Correção tem lugar, defeito e destino. Com duas partes, o modelo adivinha a terceira.",
    "Diga o que fica parado, ou peça de volta só o trecho e cole você.",
    "Editar a mensagem tira a tentativa ruim da frente. Empilhar deixa todas lá.",
    "Combine o limite antes. Quando o mesmo defeito volta, o suspeito passa a ser o pedido.",
    "Para recomeçar, junte a última versão de cada decisão sua e abra conversa nova. Deixe as decisões dele de fora.",
    "Guarde a versão boa num arquivo seu, com data e uma linha sobre o que ela tem de bom.",
  ],
};
