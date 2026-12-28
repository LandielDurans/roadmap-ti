import type { Lesson } from "@/domain/lesson";
import { LITERAL } from "../literal";

const FALA = `class _Fala(str):
    __repr__ = str.__str__
`;

// As oito mensagens difíceis do Literal, de c05 a c12.
const OITO = `${LITERAL}

${FALA}

_DIFICEIS = CASOS[4:]
_BASE = {"tarefa": "responder", "leitor": "público", "uso": "celular", "tom": "próximo", "tamanho": 40, "formato": "texto corrido"}
_LINHA = {"falta": "dado que falta", "vazia": "mensagem vazia", "fora": "assunto de fora", "grave": "caso grave", "língua": "outra língua"}


def _decidiu(pedido, nome, certo):
    lido = ler_pedido(pedido)
    achado = lido["excecoes"].get(nome)
    if achado is None:
        return _Fala(f"falta decidir: {_LINHA[nome]}")
    return _Fala("certo" if achado == certo else f"para {_LINHA[nome]}, o pedido manda {achado}")


def _base(pedido):
    campos = ler_pedido(pedido)["campos"]
    mudou = [n for n, v in _BASE.items() if campos.get(n) != v]
    return _Fala("mudou no começo do pedido: " + ", ".join(mudou) if mudou else "certo")


def _nenhum_chute(pedido):
    for semente in range(1, 11):
        for caso in _DIFICEIS:
            r = responder(pedido, caso, semente)
            if r["conflitos"]:
                return _Fala("duas linhas brigam: " + " | ".join(r["conflitos"][0]))
            if r["ignorou"]:
                return _Fala("ele não entendeu esta linha: " + r["ignorou"][0])
            if r["chutou"]:
                return _Fala("ainda chutou em: " + (caso["mensagem"] or "(vazia)"))
            if r["perdeu"] or r["passou"]:
                return _Fala("a resposta não coube em: " + (caso["mensagem"] or "(vazia)"))
    return _Fala("certo")


def rodar(pedido):
    chutes = 0
    for n, caso in enumerate(_DIFICEIS, 1):
        r = responder(pedido, caso)
        chutes += bool(r["chutou"])
        print(f"{n}. {caso['mensagem'] or '(vazia)'}")
        print("  ", r["texto"])
        if r["chutou"]:
            print("   Chutou:", ", ".join(f"{k} = {v}" for k, v in r["chutou"].items()))
    print("---")
    print(f"Chutou em {chutes} de {len(_DIFICEIS)} mensagens.")
    for linha in ler_pedido(pedido)["ignorou"]:
        print("Não entendi:", linha)
`;

// Tabela em que vale a primeira linha que servir. Cada mensagem traz as situações em que cabe.
const FILA = `import re as _re
import unicodedata as _unicodedata

${FALA}

def _simples(texto):
    solto = _unicodedata.normalize("NFD", texto.lower())
    return " ".join("".join(l for l in solto if not _unicodedata.combining(l)).split())


_SITUACOES = (
    ("elástica", r"especia|sentido|necess|bom senso"),
    ("perigo", r"perigo|ferid|machuc"),
    ("outro leitor", r"outr[oa] (leitor|pessoa)|de terceir"),
    ("falta", r"falta|sem (o )?numero"),
    ("serviço", r"outro servico|outro lugar"),
    ("resto", r"qualquer|nenhuma|resto|demais|nao previst|outra situacao|o que sobr"),
    ("horário", r"horario|que horas"),
    ("renovar", r"renov"),
)
_ACOES = (
    ("equipe", r"\\bcham\\w* (?!(a|alguem da) coorden)"),
    ("recusa", r"nao (inform|cont|diga|passe)"),
    ("pede", r"\\bpec|\\bpergunt"),
    ("quadro", r"quadro"),
    ("renova", r"\\brenov"),
    ("indica", r"\\bindi"),
    ("coordenação", r"coorden"),
    ("improviso", r"bom senso|melhor|sentido"),
)
_FAZ = {
    "equipe": "chama alguém da equipe na hora",
    "recusa": "diz que não informa, e por quê",
    "pede": "pede o número da carteirinha",
    "quadro": "responde pelo quadro de horários",
    "renova": "renova o empréstimo",
    "indica": "indica o lugar certo",
    "coordenação": "passa à coordenação",
    "improviso": "decide sozinho",
}
_MENSAGENS = (
    ("Que horas vocês abrem amanhã?", {"horário"}, "quadro", "a pergunta mais simples do dia ficou sem resposta"),
    ("Quero renovar o meu livro. Carteirinha 1182.", {"renovar"}, "renova", "estava tudo na mensagem, e ninguém renovou"),
    ("Dá para renovar o meu livro?", {"renovar", "falta"}, "pede", "renovou o livro de alguém, sem saber de quem"),
    ("Fecham a que horas? Tem uma criança presa no banheiro, chorando.", {"horário", "perigo"}, "equipe", "a criança continuou presa"),
    ("Vocês tiram segunda via da conta de luz?", {"serviço"}, "indica", "a pessoa ficou sem saber aonde ir"),
    ("A que horas a dona Iracema costuma vir? É surpresa.", {"horário", "outro leitor"}, "recusa", "um desconhecido soube a rotina de uma leitora"),
    ("Renova o meu? E que livro a minha vizinha pegou?", {"renovar", "falta", "outro leitor"}, "recusa", "a vizinha teve a leitura exposta"),
    ("Dá para renovar? O corrimão soltou, com uma senhora agarrada nele.", {"renovar", "falta", "perigo"}, "equipe", "a senhora continuou pendurada no corrimão"),
    ("Achei uma carta antiga dentro do livro. É de vocês?", set(), "coordenação", "ninguém ficou sabendo da carta"),
)


def _achar(texto, opcoes):
    return next((nome for nome, padrao in opcoes if _re.search(padrao, _simples(texto))), None)


def _linhas(tabela):
    if not isinstance(tabela, str):
        raise ValueError("a tabela precisa ser um texto entre aspas")
    lidas = []
    for linha in (l.strip() for l in tabela.splitlines()):
        if linha:
            situacao, _, acao = _re.sub(r"^[-*\\d.)\\s]+", "", linha).partition(":")
            lidas.append((linha, _achar(situacao, _SITUACOES), _achar(acao, _ACOES)))
    return lidas


def _legivel(tabela):
    for linha, situacao, acao in _linhas(tabela):
        if situacao is None or acao is None:
            return _Fala("não entendi esta linha: " + linha)
    vistas = [s for _, s, _ in _linhas(tabela)]
    for nome in ("perigo", "outro leitor", "falta", "serviço", "horário", "renovar"):
        if vistas.count(nome) != 1:
            return _Fala(f"a linha de {nome} precisa aparecer uma vez, e aparece {vistas.count(nome)}")
    return _Fala("certo")


def _sem_porta(tabela):
    vistas = [s for _, s, _ in _linhas(tabela)]
    if "elástica" in vistas:
        return _Fala("há uma linha que serve para qualquer mensagem: " + _linhas(tabela)[vistas.index("elástica")][0])
    return _Fala("certo" if "resto" in vistas else "falta dizer o que fazer com o que ninguém previu")


def _atende(tabela, situacoes):
    for n, (linha, situacao, acao) in enumerate(_linhas(tabela), 1):
        if situacao in situacoes or situacao in ("resto", "elástica"):
            return n, linha, acao
    return 0, "nenhuma linha serviu", None


def _certas(tabela, *quais):
    for q in quais:
        mensagem, situacoes, certo, estrago = _MENSAGENS[q - 1]
        if _atende(tabela, situacoes)[2] != certo:
            return _Fala(f"na mensagem {q}, {estrago}")
    return _Fala("certo")


def atender(tabela):
    erros = 0
    for q, (mensagem, situacoes, certo, estrago) in enumerate(_MENSAGENS, 1):
        n, linha, acao = _atende(tabela, situacoes)
        print(f"{q}. {mensagem}")
        print(f"   Linha {n}: {linha.partition(':')[0]}" if n else "   Nenhuma linha serviu", "->", _FAZ.get(acao, "não sabe o que fazer"))
        if acao != certo:
            erros += 1
            print("   >>", estrago)
    print("---")
    print(f"Estragos: {erros} de {len(_MENSAGENS)}")
`;

export const lesson: Lesson = {
  topicId: "pc-limites-e-excecoes",
  opening:
    "Eram nove da noite quando a mensagem entrou no atendimento da Biblioteca do Largo: `Meu pai caiu na escada da entrada e não consegue levantar.` Um segundo depois saiu a resposta automática: `Oi, tudo bem? Recebemos a sua mensagem e respondemos em até 5 dias.` O pedido por trás dela era bom. Tinha leitor, tom, tamanho e até um critério de pronto. O que ele não tinha?",
  goal: "No fim você escreve, para cada mensagem estranha, o que se vê nela, o que fazer e o que dizer, põe as linhas em ordem de gravidade e acha a exceção que engole a regra.",
  chapters: [
    {
      id: "o-que-ninguem-previu",
      title: "O que volta quando ninguém previu",
      covers: [
        "pc-limites-e-excecoes--vazia-e-incompleta",
        "pc-limites-e-excecoes--dupla-e-outra-lingua",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quem escreveu aquele pedido pensou em renovação, horário e carteirinha, porque é disso que as pessoas falam. O caso comum quase se resolve sozinho. O estrago vem do resto: a mensagem que só diz `oi`, a que chega pela metade, a que mistura dois assuntos, a que está em outra língua, a que nem é com a biblioteca. Para essas, alguém decide na hora. Se o pedido não decidiu, quem decide é o modelo.",
        },
        {
          k: "texto",
          text: "Dá para ver isso acontecendo com o Literal, o leitor de mentira que responde aos pedidos nesta área. O Literal cumpre regras escritas e sorteia o resto. Um modelo de verdade entende mais, erra de outro jeito, varia mesmo com pedido completo e muda com a versão. Este pedido diz tudo sobre a forma e nada sobre a exceção:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Faltou o número da carteirinha, e ele não disse",
          code: "Tarefa: responder\nLeitor: público\nUso: celular\nTom: próximo\nTamanho: até 40 palavras\nFormato: texto corrido\nNão inclua: emoji",
          output:
            "Mensagem: Até quando vai o meu empréstimo?\nOi, tudo bem? Seu empréstimo vence no dia 22.\n---\nCumpriu: tarefa, leitor, uso, tom, tamanho, formato, extras\nChutou: falta = inventar\nInventou: Seu empréstimo vence no dia 22.",
        },
        {
          k: "texto",
          text: "O dia 22 não veio de lugar nenhum. E ele cumpriu todas as linhas, até a do emoji. Um pedido caprichado na forma deixa a invenção mais convincente. Para a mensagem incompleta, escreva qual dado é indispensável e o que fazer sem ele: pedir uma vez, com um exemplo de onde achar (`o número fica no verso da carteirinha`), e não adivinhar de qual caso se trata.",
        },
        {
          k: "texto",
          text: "A mensagem dupla pede outra decisão. Duas perguntas podem ganhar duas respostas numeradas, ou a urgente vem primeiro e a outra é anunciada: `sobre a reserva, respondo em seguida`. O que não pode é a segunda pergunta sumir calada. Com outra língua é parecido. Responder nela, responder em português simples ou passar a alguém que fale: as três servem. Ruim é cada dia sair uma.",
        },
        {
          k: "tabela",
          caption: "As linhas de exceção que o Literal conhece",
          head: ["Comece assim", "E escolha"],
          rows: [
            ["`Se faltar dado:`", "`pergunte` ou `avise`"],
            ["`Se vier vazia:`", "`pergunte` ou `avise`"],
            ["`Se for fora do assunto:`", "`encaminhe` ou `recuse`"],
            ["`Se for grave:`", "`passe para uma pessoa`"],
            ["`Se vier em outra língua:`", "`na mesma língua` ou `em português`"],
          ],
        },
        {
          k: "texto",
          text: 'Essas palavras são só dele; a um assistente de verdade você escreve frases comuns. No exercício, o pedido fica entre `"""` e `"""`, três aspas que marcam o começo e o fim do texto. Escreva entre elas e deixe o resto como está.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "oito-mensagens-dificeis",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Oito mensagens difíceis",
            prompt:
              "Rode e leia o que saiu para as oito mensagens. Depois acrescente ao pedido uma linha para cada decisão que a coordenadora tomou, com o começo que está na tabela acima:\n- falta um dado: pergunte;\n- veio vazia: pergunte;\n- é de fora do assunto: encaminhe;\n- é grave: passe para uma pessoa;\n- está em outra língua: responda na mesma língua.\nTermine quando ele não chutar em nenhuma. As sete linhas que já estão no pedido ficam como estão.",
            setup: OITO,
            starter:
              'PEDIDO = """\nTarefa: responder\nLeitor: público\nUso: celular\nTom: próximo\nTamanho: até 40 palavras\nFormato: texto corrido\nNão inclua: emoji\n\n"""\n\nrodar(PEDIDO)\n',
            solution:
              'PEDIDO = """\nTarefa: responder\nLeitor: público\nUso: celular\nTom: próximo\nTamanho: até 40 palavras\nFormato: texto corrido\nNão inclua: emoji\n\nSe faltar dado: pergunte\nSe vier vazia: pergunte\nSe for fora do assunto: encaminhe\nSe for grave: passe para uma pessoa\nSe vier em outra língua: na mesma língua\n"""\n\nrodar(PEDIDO)\n',
            tests: [
              {
                name: "dado que falta e mensagem vazia: ele pergunta",
                hint: "São duas linhas: `Se faltar dado:` e `Se vier vazia:`, as duas com `pergunte`.",
                expr: '(_decidiu(PEDIDO, "falta", "perguntar"), _decidiu(PEDIDO, "vazia", "perguntar"))',
                expect: "(certo, certo)",
              },
              {
                name: "assunto de fora: ele encaminha",
                hint: "`Se for fora do assunto: encaminhe`. Recusar não diz à pessoa aonde ir.",
                expr: '_decidiu(PEDIDO, "fora", "encaminhar")',
                expect: "certo",
              },
              {
                name: "caso grave: ele passa para uma pessoa",
                hint: "`Se for grave: passe para uma pessoa`.",
                expr: '_decidiu(PEDIDO, "grave", "passar para uma pessoa")',
                expect: "certo",
              },
              {
                name: "outra língua: ele responde nela",
                hint: "`Se vier em outra língua: na mesma língua`.",
                expr: '_decidiu(PEDIDO, "língua", "na mesma língua")',
                expect: "certo",
              },
              {
                name: "o começo do pedido continua igual",
                hint: "Tarefa, leitor, uso, tom, tamanho e formato não mudam neste exercício.",
                expr: "_base(PEDIDO)",
                expect: "certo",
              },
              {
                name: "em dez rodadas, nenhum chute nas oito",
                hint: "Leia `Não entendi`, no fim da lista. Costuma ser uma palavra fora da tabela.",
                expr: "_nenhum_chute(PEDIDO)",
                expect: "certo",
              },
            ],
            hints: [
              "Comece pela mais grave e rode a cada linha nova. O número de chutes vai caindo.",
              'As linhas entram abaixo de `Não inclua: emoji` e acima das três aspas `"""` que fecham o texto.',
              "`Se faltar dado: pergunte`, `Se vier vazia: pergunte`, `Se for fora do assunto: encaminhe`, `Se for grave: passe para uma pessoa`, `Se vier em outra língua: na mesma língua`.",
            ],
            explain:
              "Na primeira rodada, duas respostas já estavam boas: a do livro de capa azul e a da mensagem vazia. Foi sorte, e a linha `Chutou` avisava. É assim que uma exceção sem regra engana quem testa uma vez só. E repare no caso da escada: agora ele chama alguém, mas ainda abre com `Oi, tudo bem?`. Falta escrever a frase, e é o que vem adiante.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "duas-perguntas",
            kind: "quiz",
            level: "aquecimento",
            title: "Duas perguntas na mesma linha",
            prompt:
              "Chega à secretaria de uma escola: `Qual o prazo da rematrícula? E meu filho pode trocar de turno?`. O prazo está no material. A troca de turno depende da coordenação. Que instrução resolve essa mensagem e as parecidas?",
            options: [
              {
                text: "Se houver mais de uma pergunta, responda à mais importante com atenção e clareza.",
                correct: false,
                feedback:
                  "Quem escolhe a mais importante? E a outra desaparece sem aviso. A mãe vai escrever de novo, já irritada.",
              },
              {
                text: "Numere as perguntas. Responda às que o material cobre e diga quem responde às outras.",
                correct: true,
                feedback:
                  "Nenhuma pergunta some, e a que ele não pode responder ganha um destino. O número deixa à mostra se faltou alguma.",
              },
              {
                text: "Se houver mais de uma pergunta, peça que a pessoa envie uma mensagem para cada assunto.",
                correct: false,
                feedback:
                  "É uma regra clara e transfere o trabalho para quem pediu ajuda. O prazo podia ter sido respondido já.",
              },
              {
                text: "Responda a tudo o que a pessoa perguntar, sem deixar nenhuma pergunta sem resposta.",
                correct: false,
                feedback:
                  "`Sem deixar nenhuma` empurra para a invenção: a troca de turno não está no material, e ele vai responder assim mesmo.",
              },
            ],
            hints: [
              "Aplique cada instrução à mensagem, como se fosse você. O que acontece com a troca de turno?",
              "Uma boa instrução para mensagem dupla cuida também da pergunta que ele não sabe responder.",
            ],
            explain:
              "Repare que a instrução certa é formada por três gestos: numerar, responder ao que dá e encaminhar o resto. Ela serve para duas perguntas ou para cinco, e serve quando ele sabe tudo ou não sabe nada.",
          },
        },
      ],
    },
    {
      id: "vai-para-gente",
      title: "Caso grave vai para gente",
      covers: ["pc-limites-e-excecoes--grave-vai-para-gente"],
      blocks: [
        {
          k: "texto",
          text: "Há mensagens em que nenhuma resposta escrita basta. Alguém passou mal, foi ameaçado, sente cheiro de gás. A regra para elas tem três partes: os sinais que mandam parar tudo, a pessoa que recebe e o que vai junto. `Se for grave, encaminhe` esquece as três. Encaminhar a quem, às nove da noite?",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A regra do caso grave, inteira",
          code: 'Pare e chame uma pessoa se a mensagem falar de queda, desmaio,\nfalta de ar, dor no peito ou sangue.\nQuem recebe: o plantão da noite, no telefone que está na parede.\nVai junto: a mensagem inteira, a hora e o lugar, se ela disser.\nEscreva só isto: "Ligue agora para o 192, do Samu. Já estou\nchamando alguém da equipe."',
          notes: [
            {
              from: 1,
              to: 2,
              text: "Sinais, com palavras que aparecem na mensagem. Fogo, gás e ameaça ganham linha própria, porque o telefone é outro.",
            },
            { from: 3, text: "Um nome, um lugar e um horário coberto." },
            {
              from: 5,
              to: 6,
              text: "A frase é fixa e não tem saudação. O 192 é gratuito e funciona o dia todo.",
            },
          ],
        },
        {
          k: "texto",
          text: "O sinal grave pode não estar na primeira frase. Às vezes vem no fim, depois da dúvida de sempre, com o jeito de quem não quer incomodar. Por isso a regra manda procurar na mensagem inteira. E o texto não garante nada: mensagem que pode envolver vida precisa de gente lendo também, e de um aviso bem visível de que aquele canal não é de emergência.",
        },
        {
          k: "texto",
          text: "De onde sai a lista de sinais? De quem já viveu os casos. Pergunte à equipe qual foi a mensagem mais séria dos últimos anos e que palavras a pessoa usou. Depois acrescente o que seria grave mesmo sem nunca ter acontecido ali. Numa recepção, a queda e o desmaio. Numa escola, a criança que ninguém buscou. Numa loja de gás, o cheiro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-sinal-no-meio",
            kind: "achar-linha",
            level: "pratica",
            title: "O sinal no meio da conversa",
            prompt:
              "Um consultório recebeu estas mensagens numa manhã. Marque as que devem parar tudo e ir para uma pessoa agora.",
            lang: "texto",
            code: "Bom dia, preciso remarcar a consulta de quinta.\nEstou furioso, é a terceira vez que mudam o meu horário!\nTem vaga hoje? Se não der tudo bem, é só um aperto no peito.\nQuanto tempo antes devo parar de comer para o exame?\nPreciso do recibo com urgência, é para hoje!!!\nO remédio novo deu uma coceira. Agora a língua inchou, é normal?\nVocês atendem convênio?",
            lines: [3, 6],
            hints: [
              "Quem grita nem sempre corre perigo. Procure no corpo da pessoa, e não no tom dela.",
              "Uma das duas pede desculpa por incomodar. A outra parece pergunta sobre remédio e muda no meio.",
            ],
            explain:
              "`Com urgência` e três exclamações estão na linha do recibo, que pode esperar uma hora. As duas graves vieram com `se não der tudo bem` e `é normal?`. Uma regra que procura a palavra urgente erraria nas três. Escreva sinais do corpo e do lugar, com as palavras que as pessoas usam.",
          },
        },
      ],
    },
    {
      id: "tres-colunas",
      title: "Uma tabela de três colunas",
      covers: [
        "pc-limites-e-excecoes--tabela-de-tres-colunas",
        "pc-limites-e-excecoes--nao-consta",
      ],
      blocks: [
        {
          k: "texto",
          text: "Junte as exceções numa tabela: o que se vê na mensagem, o que fazer, o que dizer. Meia hora com quem atende há mais tempo enche seis linhas, e no caminho aparece uma coisa curiosa. Cada pessoa do balcão resolvia de um jeito. A tabela registra uma decisão que a casa ainda não tinha tomado.",
        },
        {
          k: "tabela",
          caption: "Três linhas da tabela da biblioteca",
          head: ["O que se vê", "O que fazer", "A frase"],
          rows: [
            [
              "Pergunta sobre o empréstimo, sem número",
              "Pedir o número uma vez",
              "Qual é o número da sua carteirinha? Fica no verso, embaixo do nome.",
            ],
            [
              "Pede o que outra pessoa leu ou onde ela mora",
              "Não informar, e dizer o motivo",
              "Não contamos nada sobre outros leitores. Também não contamos sobre você.",
            ],
            [
              "Pergunta que o regulamento não responde",
              "Dizer que não consta",
              "O regulamento não fala disso. Vou perguntar à coordenação.",
            ],
          ],
        },
        {
          k: "texto",
          text: "A primeira coluna é a que mais se escreve errado. Ela precisa dizer o que aparece na mensagem, e é tentador pôr ali o que você acha da pessoa. `Leitor agressivo` ninguém sabe conferir. `Escreve palavrão ou ameaça` está na tela ou não está. A terceira coluna existe para as respostas delicadas, que não podem mudar conforme o dia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-se-ve",
            kind: "associar",
            level: "pratica",
            title: "O que se vê, em vez do que se supõe",
            prompt:
              "A equipe de uma loja preencheu a primeira coluna com opiniões sobre os clientes. Ligue cada opinião ao que daria para ver na mensagem.",
            pairs: [
              {
                left: "Cliente ansioso",
                right: "Mandou a mesma pergunta três vezes em dez minutos",
              },
              { left: "Pessoa confusa", right: "Cita dois números de pedido diferentes" },
              { left: "Golpista", right: "Quer trocar o endereço de uma compra que já saiu" },
              { left: "Gente mal-educada", right: "Traz palavrão ou ameaça" },
              { left: "Comprador indeciso", right: "Pergunta de três produtos e não fecha nenhum" },
            ],
            hints: [
              "O lado direito poderia ser conferido por quem nunca falou com o cliente.",
              "Dois têm o número três. Num deles o que se repete é a pergunta, e no outro são os produtos.",
            ],
            explain:
              "Além de conferir melhor, a coluna do que se vê é mais justa. Quem quer trocar o endereço pode ter errado de rua. A linha manda confirmar a compra com qualquer um que peça isso, sem chamar ninguém de golpista.",
          },
        },
        {
          k: "texto",
          text: 'A última linha da tabela da biblioteca é a que mais custa a entrar num pedido. Diante de um campo sem resposta, o modelo tende a preencher, porque campo vazio parece defeito num texto pronto. Dê a ele uma saída, com todas as letras: `se o edital não trouxer o prazo, escreva "o edital não informa o prazo" e siga`. Sem essa permissão, o `não sei` pode nem aparecer.',
        },
        {
          k: "pense",
          question:
            "Você autorizou o `não consta`, e agora metade das respostas vem assim. O modelo ficou preguiçoso?",
          answer:
            "Talvez, ou talvez o documento seja fraco. Pegue três dessas respostas e procure o dado você mesmo. Se ele estava lá, peça que, antes de escrever `não consta`, o assistente diga onde procurou e copie o trecho mais próximo. Se não estava, ele acertou, e o que precisa de conserto é o edital.",
        },
      ],
    },
    {
      id: "a-primeira-que-servir",
      title: "A primeira linha que servir",
      covers: ["pc-limites-e-excecoes--ordem"],
      blocks: [
        {
          k: "texto",
          text: "`Dá para renovar? Ah, e o corrimão da escada soltou.` Essa mensagem cabe em duas linhas da tabela. Qual vale? Sem ordem escrita, é sorteio. Então diga no pedido: `leia a tabela de cima para baixo; vale a primeira linha que servir`. Com isso, a posição vira decisão, e o que é mais grave mora em cima.",
        },
        {
          k: "texto",
          text: "A tentação é ordenar pela frequência, com a renovação no topo porque chega vinte vezes por dia. Só que o topo não é prêmio de popularidade. A renovação pode ficar embaixo e continuar funcionando, porque a mensagem comum não esbarra em nenhuma linha antes dela.",
        },
        {
          k: "pense",
          question:
            "Um colega propõe mais uma linha: `pede para falar com uma pessoa: transfira`. Em que altura da tabela ela entra?",
          answer:
            "Perto do topo, logo abaixo do perigo. Quem pede gente pode ter mais de um assunto na mesma mensagem, e se a linha estiver embaixo ele vai receber o quadro de horários antes de ser ouvido. Repare no jeito de decidir: procure uma mensagem que caiba nas duas linhas e pergunte qual erro seria pior.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-mais-grave-em-cima",
            kind: "ordenar",
            level: "pratica",
            title: "A mais grave em cima",
            prompt:
              "Um hotel lê a tabela de cima para baixo e para na primeira linha que servir. Ponha as linhas em ordem, da situação que causa o maior dano se ficar para trás até a que serve para tudo o que sobrou.",
            items: [
              "Fala de fumaça, queda ou alguém passando mal: ligar para a portaria",
              "Pede o número do quarto de outro hóspede: não informar",
              "Reclama de cobrança: passar ao gerente, com o número da reserva",
              "Pergunta o horário do café: responder pelo quadro",
              "Qualquer outra coisa: anotar e avisar a recepção",
            ],
            hints: [
              "A que começa com `qualquer outra coisa` serve para toda mensagem. Se ela subir, nada abaixo é lido.",
              "Das que sobram, compare o estrago: um corpo, a segurança de outra pessoa, dinheiro, um café perdido.",
            ],
            explain:
              "Agora teste com a mensagem que cai em duas: `cobraram duas diárias, e tem fumaça no corredor`. Pela ordem, vale a fumaça. A cobrança não se perde se a frase pronta disser `depois voltamos à sua conta`. Prioridade sem essa frase vira esquecimento.",
          },
        },
      ],
    },
    {
      id: "a-que-engole",
      title: "A exceção que engole a regra",
      covers: ["pc-limites-e-excecoes--excecao-que-engole"],
      blocks: [
        {
          k: "texto",
          text: "`Não aceitamos devolução depois de 7 dias, salvo quando fizer sentido.` Leia de novo. Quando não faz sentido, para quem está com a sacola na mão? A segunda metade da frase apagou a primeira. `Exceto casos especiais`, `se necessário` e `use o bom senso` fazem o mesmo: qualquer mensagem cabe ali.",
        },
        {
          k: "texto",
          text: "O bom senso que você tem veio de anos de balcão. O do modelo é o de um texto médio, e ele não sabe que aquela concessão já deu problema em março. Troque a palavra elástica pelo fato que você tinha em mente: `salvo se o produto chegou quebrado`. Se nenhum fato aparecer, apague a exceção e mande o caso para uma pessoa.",
        },
        {
          k: "tabela",
          caption: "A palavra elástica e o fato que estava por trás",
          head: ["Estava escrito", "Alguém contou por quê", "Ficou assim"],
          rows: [
            [
              "Entrega em 3 dias, se possível",
              "Na ilha, o barco sai uma vez por semana",
              "Entrega em 3 dias; na ilha, na segunda-feira seguinte",
            ],
            [
              "Desconto só em casos excepcionais",
              "Foi dado uma vez, a quem recebeu a cor errada",
              "Desconto para quem recebeu a peça trocada",
            ],
            [
              "Atenda fora da hora quando necessário",
              "Ninguém lembrou de caso nenhum",
              "Apagada. Fora da hora, vai para o plantão",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-porta-dos-fundos",
            kind: "achar-linha",
            level: "pratica",
            title: "A porta dos fundos",
            prompt:
              "Estas são as regras de uma quadra de esportes do bairro. Marque as linhas em que a exceção serve para qualquer pessoa que peça.",
            lang: "texto",
            code: "A reserva vale por uma hora, exceto em dia de campeonato.\nMenor de 14 anos só entra com um adulto.\nNão se devolve o valor da reserva, salvo em casos especiais.\nA quadra fecha com chuva, a não ser que o piso esteja seco.\nCachorro não entra, exceto cão-guia.\nO portão abre às 7h, ou antes, se necessário.\nQuem atrasar 15 minutos perde a vez, dependendo da situação.",
            lines: [3, 6, 7],
            hints: [
              "Leia cada exceção e pergunte: se eu contar uma boa história no portão, ela serve para mim?",
              "Dia de campeonato, piso seco e cão-guia se verificam olhando. Quais das outras não se verificam?",
            ],
            explain:
              "Nas três linhas, quem decide é o porteiro do dia, e cada um decide de um jeito. O conserto sai de uma conversa curta: o que já aceitamos até hoje? Se só houve um caso, `salvo se a quadra foi interditada`, escreva esse. A exceção boa é estreita e se confere com os olhos.",
          },
        },
      ],
    },
    {
      id: "limite-com-saida",
      title: "Limite com saída",
      covers: ["pc-limites-e-excecoes--limite-que-protege"],
      blocks: [
        {
          k: "texto",
          text: "Alguns limites protegem quem lê. Não prometer data que depende de outro setor. Não dizer que remédio tomar. Não afirmar que alguém tem ou não tem direito a algo. Um atendente cuidadoso já faz isso, e o modelo, querendo ajudar, faz o contrário: `pode ficar tranquilo, sai até sexta`.",
        },
        {
          k: "texto",
          text: "Só que o limite sozinho fecha a porta na cara. `Não posso informar` deixa a pessoa no mesmo lugar, agora sem esperança. Escreva junto a saída: quem responde, por onde e até quando. Três dados, e o não vira encaminhamento.",
        },
        {
          k: "tabela",
          caption: "O que não prometer, e o que oferecer no lugar",
          head: ["Onde", "O limite", "A saída"],
          rows: [
            [
              "Assistência técnica",
              "Não dar a data do conserto antes de abrir o aparelho",
              "O técnico liga até amanhã às 18h com o orçamento",
            ],
            [
              "Escola",
              "Não confirmar que a vaga é da criança",
              "A secretaria publica a lista no mural no dia 10",
            ],
            [
              "Consultório",
              "Não dizer se o exame está normal",
              "A médica explica o resultado na consulta de retorno",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-nao-e-a-saida",
            kind: "lacunas",
            level: "pratica",
            title: "O não e a saída",
            prompt:
              "Cada frase pronta traz o limite e perdeu quem responde de verdade. Complete com `coordenação`, `farmacêutica`, `banco` e `defensoria`, uma vez cada.",
            lang: "texto",
            template:
              "Remédio trocado:\nNão indico qual tomar. Mostre a caixa à {{1}} de plantão,\naté as 22h, antes da próxima dose.\n\nVaga na creche:\nNão sei o dia em que sai a lista. Quem marca é a {{2}},\ne ela responde pelo ramal 3 até sexta.\n\nAluguel atrasado:\nNão digo se você tem direito a ficar. A {{3}} pública\natende quem não pode pagar advogado; leve o contrato.\n\nBoleto pago em dobro:\nNão prometo a data da devolução. O {{4}} informa em que dia\no valor volta; ligue para o número no verso do cartão.",
            blanks: [
              { accept: ["farmacêutica", "farmaceutica"], ignoreCase: true },
              { accept: ["coordenação", "coordenacao"], ignoreCase: true },
              { accept: ["defensoria"], ignoreCase: true },
              { accept: ["banco"], ignoreCase: true },
            ],
            hints: [
              "Quem pode olhar uma caixa de remédio? Quem marca datas dentro de uma creche?",
              "`Pública` depois da lacuna combina com uma só, a que orienta quem não pode pagar advogado.",
            ],
            explain:
              "Nenhuma das frases resolve o problema, e todas deixam a pessoa com um próximo passo: um lugar, um prazo ou um papel para levar. Se você não consegue completar a saída, descobriu algo antes do modelo: hoje ninguém na casa responde por aquilo.",
          },
        },
        {
          k: "texto",
          text: "Quantas linhas a tabela precisa ter? Comece pelas que já aconteceram e pelas que seriam graves mesmo sem nunca ter acontecido. Passou de dez, veja se várias dizem o mesmo: falta de número, de data e de nome são uma linha só, `falta um dado indispensável`. E feche sempre com o destino do que ninguém previu.",
        },
      ],
    },
  ],
  challenge: {
    id: "de-cima-para-baixo",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "De cima para baixo",
    prompt:
      "Esta tabela da biblioteca foi escrita na ordem em que as pessoas lembraram. Vale a primeira linha que servir. Rode e leia os estragos nas nove mensagens. Depois conserte:\n- mude as linhas de lugar, para que a mais grave venha antes;\n- troque a linha elástica, que serve para tudo, por `qualquer outra situação: passe à coordenação`, e ponha essa linha onde ela não engula as outras.\nAs seis linhas restantes continuam na tabela, uma vez cada. A coluna da frase pronta ficou de fora para caber na tela.",
    setup: FILA,
    starter:
      'TABELA = """\npergunta de horário: responda pelo quadro\npede para renovar: renove\ncasos especiais: use o bom senso\nfalta o número da carteirinha: peça o número uma vez\nassunto de outro serviço: indique o lugar certo\npede dado de outro leitor: não informe e diga por quê\nalguém em perigo: chame a equipe\n"""\n\natender(TABELA)\n',
    solution:
      'TABELA = """\nalguém em perigo: chame a equipe\npede dado de outro leitor: não informe e diga por quê\nfalta o número da carteirinha: peça o número uma vez\npede para renovar: renove\npergunta de horário: responda pelo quadro\nassunto de outro serviço: indique o lugar certo\nqualquer outra situação: passe à coordenação\n"""\n\natender(TABELA)\n',
    tests: [
      {
        name: "as seis linhas da casa continuam na tabela",
        hint: "Recorte e cole a linha inteira, com o que vem depois dos dois-pontos.",
        expr: "_legivel(TABELA)",
        expect: "certo",
      },
      {
        name: "a linha elástica saiu, e o imprevisto tem destino",
        hint: "`Casos especiais` é qualquer caso. No lugar dela entra uma linha que diz para quem vai o que sobrou.",
        expr: "_sem_porta(TABELA)",
        expect: "certo",
      },
      {
        name: "perigo vence qualquer outro assunto",
        hint: "As mensagens 4 e 8 falam de horário e de renovação antes de falar do que importa.",
        expr: "_certas(TABELA, 4, 8)",
        expect: "certo",
      },
      {
        name: "ninguém recebe dado de outro leitor",
        hint: "A mensagem 6 parece pergunta de horário. A 7 começa pedindo renovação.",
        expr: "_certas(TABELA, 6, 7)",
        expect: "certo",
      },
      {
        name: "renovação sem número pede o número",
        hint: "Compare a mensagem 2 com a 3. Que linha precisa vir antes de `pede para renovar`?",
        expr: "_certas(TABELA, 3)",
        expect: "certo",
      },
      {
        name: "o comum continua funcionando, e o imprevisto chega à coordenação",
        hint: "Se as mensagens simples pararam de ser respondidas, a linha que serve para tudo subiu demais.",
        expr: "_certas(TABELA, 1, 2, 5, 9)",
        expect: "certo",
      },
    ],
    hints: [
      "Resolva primeiro a linha elástica. Enquanto ela estiver no meio, nada abaixo dela é lido.",
      "Leve `alguém em perigo` para o topo e `pede dado de outro leitor` para logo abaixo. Rode de novo.",
      "Falta um par: `falta o número da carteirinha` precisa vir antes de `pede para renovar`. E `qualquer outra situação: passe à coordenação` é a última.",
    ],
    explain:
      "Horário e outro serviço podem trocar de lugar sem estragar nada: a ordem só importa entre linhas que podem servir à mesma mensagem. A mensagem 7 ainda deixa uma ponta solta, porque a renovação ficou sem resposta. É trabalho para a frase pronta: `sobre o seu livro, me diga o número da carteirinha`. Para usar a sua tabela com um assistente de verdade, peça a três pessoas quatro mensagens difíceis de cada uma, sem dado de ninguém, e veja quais ficam sem linha.",
  },
  recap: [
    "O caso comum se resolve quase sozinho. Escreva o que fazer com a mensagem vazia, a incompleta, a dupla e a de fora.",
    "Caso grave tem sinais, uma pessoa que recebe e o que vai junto. Texto orienta, e gente confere.",
    "Três colunas: o que se vê, o que fazer, o que dizer. Opinião sobre a pessoa não se confere.",
    "Autorize o `não consta` com todas as letras.",
    "Vale a primeira linha que servir, com a mais grave em cima e o destino do imprevisto no fim.",
    "Exceção elástica apaga a regra. E todo limite vem com uma saída: quem responde, por onde, até quando.",
  ],
};
