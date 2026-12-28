import type { Lesson } from "@/domain/lesson";
import { LITERAL } from "../literal";

const FALA = `class _Fala(str):
    __repr__ = str.__str__
`;

// As respostas da Rosa precisam virar linhas do pedido. Data e hora valem escritas de qualquer jeito.
const REUNIR = `${LITERAL}

${FALA}

_QUANDO_E = {
    "o dia, 16 de maio": r"\\b16 ?([/.-]|do) ?0?5\\b|\\b(16|dezesseis)\\b\\D{0,12}\\bmaio?\\b|\\bmaio\\b\\D{0,30}\\b16\\b",
    "a hora em que começa, 9h": r"\\b0?9 ?(h|:00)|\\bnove\\b|\\b(das|de|as|entre) 0?9\\b|\\b0?9\\b\\D{0,15}(\\b12(?!\\d)|doze|meio|quebrada)|\\b(inicio|comeco)\\W+0?9\\b",
    "a hora em que acaba, meio-dia": r"meio[ -]?dia|\\b12 ?(h|:00)|\\bdoze\\b|\\b(as|a|ate|e) 12\\b|[-–] ?12\\b|\\b(fim|termino)\\W+12\\b",
}
# "9h30" e "nove e meia" não são nove horas: saem do texto antes da busca.
_QUEBRADA = r"\\b(\\d{1,2}|nove|doze|meio[ -]?dia)(( ?h(oras?)?)? e meia\\b|[h:](0[1-9]|[1-5]\\d)\\b)"


def _respostas(pedido):
    lido = ler_pedido(pedido)
    if lido["conflitos"]:
        return _Fala("duas linhas brigam: " + " | ".join(lido["conflitos"][0]))
    for campo, rotulo, certo in (("leitor", "Leitor", "público"), ("uso", "Uso", "cartaz")):
        achado = lido["campos"].get(campo)
        if achado is None:
            return _Fala(f"falta a linha {rotulo}, ou ela usa uma palavra fora da tabela")
        if achado != certo:
            return _Fala(f"a linha {rotulo} está dizendo: {achado}")
    return _Fala("certo")


def _quando(pedido):
    dentro, tudo = (
        _re.sub(_QUEBRADA, " quebrada ", _simples(t)) for t in (" ".join(ler_pedido(pedido)["material"]), pedido)
    )
    for nome, regra in _QUANDO_E.items():
        if not _re.search(regra, dentro):
            if _re.search(regra, tudo):
                return _Fala(f"está fora do material: {nome}. Ponha entre <material> e </material>")
            return _Fala(f"o material ficou sem {nome}")
    return _Fala("certo")


def _ficou(pedido):
    lido = ler_pedido(pedido)
    for campo, rotulo, certo in (("tarefa", "Tarefa", "avisar"), ("formato", "Formato", "lista"), ("tamanho", "Tamanho", 40)):
        if lido["campos"].get(campo) != certo:
            return _Fala(f"a linha {rotulo} mudou, e ninguém pediu isso")
    if not _re.search(r"\\b(3|tres) livros", _simples(" ".join(lido["material"]))):
        return _Fala("o limite de três livros sumiu do material")
    return _Fala("certo")


def _firme(pedido):
    for semente in range(1, 11):
        r = responder(pedido, None, semente)
        if r["ignorou"]:
            return _Fala("ele não entendeu esta linha: " + r["ignorou"][0])
        if r["conflitos"]:
            return _Fala("duas linhas brigam: " + " | ".join(r["conflitos"][0]))
        if r["chutou"]:
            return _Fala("ele ainda chutou: " + ", ".join(r["chutou"]))
        fora = [p for p in r["perdeu"] if p != "a abertura para o leitor"]
        if fora:
            return _Fala("não coube: " + " / ".join(fora))
    return _Fala("certo")
`;

// Oitenta fichas, nove com dúvida de verdade. A terceira já é uma delas.
const PILHA = `import re as _re
import unicodedata as _unicodedata

${FALA}

_ACOES = {"suponha": r"supo|provavel", "pule": r"\\bpul", "pergunte": r"pergunt|\\bpare\\b"}
_NOTAS = {"motivo": r"motivo|por ?que", "sim": r"\\bsim\\b", "nada": r"\\bnada\\b"}
_SITUACOES = {
    "dois assuntos": r"\\bdois\\b|\\b2 assuntos",
    "não dá para ler": r"\\bler\\b|ilegiv|borrad",
    "sem assunto": r"sem assunto|nenhum assunto",
    "texto longo": r"\\blong|comprid",
    "elogio": r"elogi",
}
_DUVIDAS = {
    3: ("dois assuntos", "livros", "gibis e lâmpada queimada"),
    11: ("não dá para ler", "horário", "borrado depois de 'abrir'"),
    19: ("dois assuntos", "atendimento", "elogia e reclama da hora"),
    27: ("sem assunto", "atendimento", "só diz 'pensem nisso'"),
    36: ("dois assuntos", "prédio", "goteira e livro molhado"),
    44: ("não dá para ler", "livros", "letra ilegível no título"),
    58: ("dois assuntos", "horário", "sábado e ventilador"),
    66: ("não dá para ler", "prédio", "metade rasgada"),
    73: ("dois assuntos", "livros", "renovação e fila"),
}
_CLARAS = [n for n in range(4, 81) if n not in _DUVIDAS]
_LONGAS, _ELOGIOS = set(_CLARAS[::3][:22]), set(_CLARAS[1::3][:14])


def _chao(texto):
    solto = _unicodedata.normalize("NFD", str(texto).lower())
    return " ".join("".join(l for l in solto if not _unicodedata.combining(l)).split())


def _quais(texto, opcoes):
    return [nome for nome, pista in opcoes.items() if _re.search(pista, _chao(texto))]


def _ler(lote):
    """Devolve (ação, situações, nota) ou uma frase que diz o que não deu para ler."""
    if not isinstance(lote, dict):
        return _Fala("LOTE precisa das três linhas entre { e }")
    for chave in ("ao_duvidar", "duvida_quando", "escreva"):
        if chave not in lote:
            return _Fala(f"falta a linha {chave}")
    # "não pergunte, suponha": o que vem depois do "não" é o que a pessoa não quer.
    acoes = _quais(_re.sub(r"\\bnao\\b[^,;.]*", "", _chao(lote["ao_duvidar"])), _ACOES)
    notas = _quais(lote["escreva"], _NOTAS)
    if not acoes:
        return _Fala(f"em ao_duvidar, não conheço: {lote['ao_duvidar']}")
    if not notas:
        return _Fala(f"em escreva, não conheço: {lote['escreva']}")
    lista = lote["duvida_quando"]
    if isinstance(lista, str):
        lista = [p for p in lista.split(",") if p.strip()]
    if not isinstance(lista, (list, tuple, set)):
        return _Fala("em duvida_quando, ponha as situações entre [ e ]")
    quando = set()
    for item in lista:
        achadas = _quais(item, _SITUACOES)
        if not achadas:
            return _Fala(f"em duvida_quando, não conheço: {item}")
        if len(achadas) > 1:
            return _Fala("em duvida_quando, falta uma vírgula entre " + " e ".join(achadas))
        quando.add(achadas[0])
    return acoes[0], quando, notas[0]


def _situacao(n):
    if n in _DUVIDAS:
        return _DUVIDAS[n][0]
    return "texto longo" if n in _LONGAS else "elogio" if n in _ELOGIOS else ""


def _separar(regra):
    """Devolve as linhas prontas, {ficha: anotação}, e a ficha em que a pilha parou."""
    acao, quando, nota = regra
    linhas = {}
    for n in range(1, 81):
        situacao = _situacao(n)
        if situacao not in quando:
            linhas[n] = ""
        elif acao == "pergunte":
            return linhas, n
        elif acao == "suponha":
            motivo = _DUVIDAS[n][2] if n in _DUVIDAS else situacao
            linhas[n] = {"motivo": motivo, "sim": "sim", "nada": ""}[nota]
    return linhas, None


def _chegou(lote):
    regra = _ler(lote)
    if isinstance(regra, str):
        return regra
    linhas, parou = _separar(regra)
    if parou:
        return _Fala(f"parou na ficha {parou} e deixou {80 - parou} na fila")
    return _Fala("certo" if len(linhas) == 80 else f"entraram 80 fichas e saíram {len(linhas)} linhas")


def _caladas(lote):
    if _chegou(lote) != "certo":
        return _chegou(lote)
    linhas, _ = _separar(_ler(lote))
    mudas = [n for n in _DUVIDAS if not linhas[n]]
    if not mudas:
        return _Fala("certo")
    return _Fala(f"{len(mudas)} com dúvida e sem nenhuma anotação. A primeira é a ficha {mudas[0]}: {_DUVIDAS[mudas[0]][2]}")


def _demais(lote):
    if _chegou(lote) != "certo":
        return _chegou(lote)
    linhas, _ = _separar(_ler(lote))
    sobra = [n for n, nota in linhas.items() if nota and n not in _DUVIDAS]
    if not sobra:
        return _Fala("certo")
    return _Fala(f"há {len(sobra)} fichas claras anotadas como dúvida, por serem: " + ", ".join(sorted({_situacao(n) for n in sobra})))


def _diz_por_que(lote):
    regra = _ler(lote)
    if isinstance(regra, str):
        return regra
    if regra[2] == "motivo":
        return _Fala("certo")
    return _Fala("a coluna só diz sim: para resolver, é preciso reler cada ficha" if regra[2] == "sim" else "a coluna fica vazia, mesmo quando houve dúvida")


def separar(lote):
    regra = _ler(lote)
    if isinstance(regra, str):
        print("Atenção:", regra)
        return
    linhas, parou = _separar(regra)
    print("Fichas na pilha: 80")
    print("Linhas prontas:", len(linhas))
    if parou:
        print(f"Parou na ficha {parou}, esperando você. Na fila: {80 - parou}")
        return
    anotadas = {n: nota for n, nota in linhas.items() if nota}
    print("Com anotação na coluna dúvida:", len(anotadas))
    for n, nota in list(anotadas.items())[:9]:
        assunto = _DUVIDAS[n][1] if n in _DUVIDAS else "elogio" if n in _ELOGIOS else "livros"
        print(f"  ficha {n:>2} | {assunto:<11} | {nota}")
    if len(anotadas) > 9:
        print(f"  e mais {len(anotadas) - 9}")
    print("Dúvidas que ninguém vai ver:", sum(1 for n in _DUVIDAS if not linhas.get(n)))
`;

// Nove perguntas. Três buracos estragam o aviso: quando, quem lê e por onde chega.
const NOVE = `${LITERAL}

${FALA}

_BANCO = {
    1: ("Você quer um tom amigável?", "Tanto faz."),
    2: ("Em que dia é a Hora do Conto?", "No sábado, 25/4."),
    3: ("Quem vai ler: as crianças, os pais ou a equipe?", "Os pais."),
    4: ("Posso escrever um texto claro?", "Pode, ué."),
    5: ("Em que dia e a que horas é a Hora do Conto?", "No sábado, 25/4, às 10h."),
    6: ("Vai para o mural ou para o celular?", "Para o celular, no grupo."),
    7: ("Qual é o limite de palavras?", "Está no pedido: 40."),
    8: ("Ponho uma figurinha no fim?", "Tanto faz."),
    9: ("Por onde o aviso chega a quem vai ler?", "Por mensagem, no celular."),
}
_DETALHES = {1: "o tom", 8: "a figurinha"}


def _numeros(valor):
    """Aceita [5, 3], (5, 3), "5, 3" e ["5", "3"]. Devolve None se houver outra coisa."""
    if isinstance(valor, str):
        valor = _re.findall(r"\\d+", valor)
    elif isinstance(valor, int):
        valor = [valor]
    try:
        achados = [int(v) for v in valor]
    except (TypeError, ValueError):
        return None
    return achados if all(n in _BANCO for n in achados) else None


def _valida(perguntar):
    numeros = _numeros(perguntar)
    if numeros is None:
        return _Fala("em PERGUNTAR, use só números de 1 a 9, separados por vírgula")
    if len(set(numeros)) != len(numeros):
        return _Fala("há uma pergunta repetida em PERGUNTAR")
    if len(numeros) > 3:
        return _Fala(f"o teto é de três perguntas, e aqui há {len(numeros)}")
    return _Fala("certo")


def _reunir(numeros):
    linhas = ["Tarefa: avisar", "Tamanho: até 40 palavras", "Formato: texto corrido", "Não inclua: desculpas, telefone"]
    if 3 in numeros:
        linhas.append("Leitor: responsáveis")
    if 6 in numeros or 9 in numeros:
        linhas.append("Uso: celular")
    linhas += ["<material>", "A Hora do Conto é para crianças de 4 a 7 anos."]
    if 5 in numeros:
        linhas.append("Será no sábado, 25/4, às 10h.")
    elif 2 in numeros:
        linhas.append("Será no sábado, 25/4.")
    return "\\n".join(linhas + ["</material>"])


def _defeito(numeros, semente):
    """O primeiro motivo para a coordenadora devolver esta rodada, ou vazio."""
    r = responder(_reunir(numeros), None, semente)
    if r["chutou"].get("falta") == "perguntar":
        return "não saiu aviso, só uma pergunta sobre o dia"
    if "falta" in r["chutou"]:
        return "a data foi inventada"
    if 5 not in numeros:
        return "o aviso não diz a hora"
    if r["chutou"].get("leitor", "responsáveis") != "responsáveis":
        return "foi escrito para " + {"criança": "a criança", "equipe": "a equipe", "público": "o público em geral"}[r["chutou"]["leitor"]]
    if r["chutou"].get("uso", "celular") != "celular":
        return f"foi feito para {r['chutou']['uso']}, e vai por celular"
    return ""


def _caros(perguntar):
    if _valida(perguntar) != "certo":
        return _valida(perguntar)
    numeros = _numeros(perguntar)
    if 5 not in numeros:
        return _Fala("você tem o dia, e a hora ficou em aberto" if 2 in numeros else "ninguém perguntou quando é, e a data sai de um chute")
    if 3 not in numeros:
        return _Fala("ninguém perguntou quem vai ler. O pedido só diz a idade de quem vai à Hora do Conto, e o leitor sai de um chute")
    if 6 not in numeros and 9 not in numeros:
        return _Fala("ninguém perguntou por onde o aviso vai, e o lugar sai de um chute")
    return _Fala("certo")


def _dez(perguntar):
    if _valida(perguntar) != "certo":
        return _valida(perguntar)
    voltaram = [d for d in (_defeito(_numeros(perguntar), s) for s in range(1, 11)) if d]
    return _Fala(f"ela devolveria {len(voltaram)} das dez. Um dos motivos: {voltaram[0]}" if voltaram else "certo")


def _detalhes(supor, perguntar):
    numeros, feitas = _numeros(supor), _numeros(perguntar) or []
    if numeros is None:
        return _Fala("em SUPOR, use só números de 1 a 9, separados por vírgula")
    for n in numeros:
        if n == 4:
            return _Fala("a 4 não deixa nada para supor: ninguém pede um texto confuso")
        if n == 7:
            return _Fala("a 7 já está respondida no pedido: não há o que supor")
        if n in feitas:
            return _Fala(f"a {n} está nas duas listas: ou se pergunta, ou se supõe")
        if (n == 2 and 5 in feitas) or (n in (6, 9) and 15 - n in feitas):
            return _Fala(f"a {n} já ficou respondida por outra que você perguntou")
        if n not in _DETALHES:
            return _Fala(f"a {n} pesa demais para um palpite: errar ali estraga o aviso")
    faltam = [nome for n, nome in _DETALHES.items() if n not in numeros and n not in feitas]
    return _Fala("alguém vai decidir isto sem avisar: " + " e ".join(faltam) if faltam else "certo")


def entrevistar(perguntar, supor):
    print("AS NOVE PERGUNTAS")
    for n, (pergunta, _) in _BANCO.items():
        print(f"  {n}. {pergunta}")
    if _valida(perguntar) != "certo":
        print("\\nAtenção:", _valida(perguntar))
        return
    numeros = _numeros(perguntar)
    print("\\nA COORDENADORA RESPONDEU")
    for n in numeros:
        print(f"  {n}. {_BANCO[n][1]}")
    pedido = _reunir(numeros)
    print("\\nO PEDIDO REUNIDO\\n" + pedido)
    r = responder(pedido, None, 1)
    print("\\nUMA DAS DEZ RODADAS\\n" + r["texto"])
    declarados = _numeros(supor) or []
    frases = {1: f"Supus um tom {r['chutou'].get('tom', 'neutro')}. Se for outro, muda a abertura.", 8: "Supus que não vai figurinha. Se for, entra no fim."}
    for n in declarados:
        if n in frases:
            print(frases[n])
    contas = {}
    for semente in range(1, 11):
        motivo = _defeito(numeros, semente) or "aceita"
        contas[motivo] = contas.get(motivo, 0) + 1
    print("\\nO QUE A COORDENADORA FARIA COM AS DEZ")
    for motivo, vezes in sorted(contas.items(), key=lambda par: -par[1]):
        print(f"  {vezes:>2} | {motivo}")
`;

export const lesson: Lesson = {
  topicId: "pc-perguntar-antes-de-fazer",
  opening:
    "Tadeu pediu ao assistente o convite da noite de poesia. Veio um texto lindo, para um evento on-line. A noite é no salão da Biblioteca do Largo, com café e cadeira. Ele tentou de novo e acrescentou: `pergunte tudo o que precisar`. Vieram quinze perguntas. A sétima queria saber se ele gostaria de um texto envolvente. Quantas das quinze mereciam resposta?",
  goal: "No fim você escolhe as poucas perguntas que mudam o resultado, acha o que foi suposto sem aviso, junta as respostas num pedido só e monta a regra de dúvida para uma pilha de fichas.",
  chapters: [
    {
      id: "a-pergunta-que-muda",
      title: "A pergunta que muda o texto",
      covers: ["pc-perguntar-antes-de-fazer--pergunta-que-muda"],
      blocks: [
        {
          k: "texto",
          text: "Quando falta um dado, o assistente tem duas saídas: perguntar ou escolher por você. A segunda é discreta. Ele decidiu que a noite de poesia era on-line, escreveu um parágrafo sobre o link, e o parágrafo ficou bom. Só percebe o palpite quem já sabe a resposta.",
        },
        {
          k: "texto",
          text: "Mandar perguntar tudo troca um problema por outro. Para peneirar, imagine duas respostas opostas e compare os textos que sairiam. `É presencial ou on-line?` dá dois convites diferentes. `Gostaria de um texto envolvente?` dá um só, porque ninguém encomenda um texto chato. A primeira pergunta merece o seu minuto. A segunda é cortesia.",
        },
        {
          k: "tabela",
          caption: "O mesmo teste em três profissões",
          head: ["Pergunta", "Se a resposta for uma", "Se for a outra"],
          rows: [
            [
              "Contadora: o cliente já foi multado?",
              "Já: a carta explica como pagar ou contestar",
              "Ainda não: a carta avisa do prazo",
            ],
            [
              "Cozinheiro: a festa é sentada ou em pé?",
              "Sentada: prato, garfo e faca",
              "Em pé: tudo cabe em uma mão",
            ],
            [
              "Costureira: quer um vestido bonito?",
              "Quero: um vestido bonito",
              "Não quero: ninguém nunca disse isso",
            ],
          ],
        },
        {
          k: "texto",
          text: "Peça que a consequência venha junto: `para cada pergunta, diga o que muda no texto conforme a resposta`. A pergunta de cortesia costuma travar nessa frase. E você ganha também, porque às vezes só descobre que um detalhe importa quando vê os dois caminhos lado a lado.",
        },
        {
          k: "texto",
          text: "Há ainda a pergunta já respondida. Ele quer saber o tamanho, e o tamanho está na segunda linha do pedido. Aponte a linha e siga. Se acontecer de novo com a mesma linha, reescreva-a: ela pode estar escondida no meio de outra coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "perguntas-de-enfeite",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Perguntas para jogar fora",
            prompt:
              "A dona de uma pousada pediu: `escreva um papel para o hóspede, explicando como usar a cafeteira do quarto`. Vieram sete perguntas. Marque as que dá para jogar fora: as que não mudam nada no papel e as que o pedido já responde.",
            lang: "texto",
            code: "O hóspede lê português ou vem gente de outros países?\nVocê quer que o texto seja fácil de entender?\nA cafeteira funciona com cápsula ou com pó?\nO papel é para o hóspede ou para a arrumadeira?\nQuem ele chama se a cafeteira não ligar?\nPosso caprichar na escrita?\nO pó ou a cápsula já está na diária, ou é cobrado à parte?",
            lines: [2, 4, 6],
            hints: [
              "Responda `sim` e depois `não` a cada uma. O papel sairia diferente?",
              "Duas são de cortesia. A terceira faz sentido, e a resposta está na frase da dona da pousada.",
            ],
            explain:
              "Sobraram quatro, e cada uma mexe em alguma coisa: a língua, os passos, o ramal, o aviso de cobrança. Repare que a pergunta 4 seria ótima se o pedido fosse só `escreva sobre a cafeteira`. Pergunta boa depende do que já foi dito.",
          },
        },
      ],
    },
    {
      id: "tres-de-uma-vez",
      title: "Três, e de uma vez",
      covers: ["pc-perguntar-antes-de-fazer--teto-e-de-uma-vez"],
      blocks: [
        {
          k: "texto",
          text: "Peneirar dá trabalho, e esse trabalho pode ser do assistente. Dê um teto: `no máximo três perguntas`. Com quinze vagas cabe qualquer uma. Com três, ele tem de escolher. Peça também a ordem, da que mais muda o texto para a que menos muda. Se você só tiver tempo para uma, será a primeira.",
        },
        {
          k: "texto",
          text: "E peça todas na mesma mensagem. Quando elas chegam uma a uma, você fica de plantão esperando a próxima. Juntas, dá para ver o conjunto e notar a que ele esqueceu. Cada uma já deve trazer a resposta mais provável, para você só confirmar ou corrigir.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A entrevista da noite de poesia, que coube em meio minuto",
          code: "ASSISTENTE\n1. É presencial? Suponho que sim. Se for on-line, entra o link e sai o endereço.\n2. Quem lê já veio a outra noite? Suponho que sim. Se não, explico como funciona.\n3. Chamo de noite ou de sarau? Suponho noite. Muda só o título.\n\nTADEU\n1 sim. 2 não, é a primeira. 3 tanto faz.",
          notes: [
            { from: 2, text: "A pergunta, o palpite e o que muda. Cabe em uma linha." },
            {
              from: 7,
              text: "`Tanto faz` também é resposta: quer dizer que o palpite dele pode ficar.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O palpite dele empurra",
          text: "Responder `1 sim, 2 sim, 3 sim` em dois segundos é fácil demais. Antes de abrir a mensagem, anote as duas perguntas que você faria no lugar dele. Se uma delas não apareceu, responda assim mesmo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-maior-para-a-menor",
            kind: "ordenar",
            level: "pratica",
            title: "Da que mais muda para a que menos muda",
            prompt:
              "Uma floricultura pediu `o texto da entrega`. O assistente tem quatro perguntas. Ponha em primeiro a que obriga a escrever outro texto inteiro, depois a que muda um parágrafo, a que muda uma frase e, por último, a que muda uma palavra.",
            items: [
              "O texto é para o motorista ou para quem recebe as flores?",
              "Explico como cuidar das flores, ou isso já vai num folheto?",
              "Termino pedindo uma foto do vaso?",
              "Escrevo `buquê` ou `arranjo`?",
            ],
            hints: [
              "Imagine o texto pronto e risque o que cada resposta jogaria fora.",
              "Cuidar das flores pede várias frases. Pedir a foto pede uma.",
            ],
            explain:
              "Com teto de três, a última cai, e deve cair mesmo: ele escolhe `buquê` e avisa. A primeira é o contrário. Quem erra o leitor escreve sobre portaria e telefone para alguém que só queria saber quem mandou as flores.",
          },
        },
      ],
    },
    {
      id: "antes-da-hora",
      title: "A resposta que chega cedo",
      covers: ["pc-perguntar-antes-de-fazer--respostas-antes-da-hora"],
      blocks: [
        {
          k: "texto",
          text: "Você pede perguntas, e vêm as perguntas com o convite pronto embaixo, para adiantar. Pode ser de propósito. A especificação que a OpenAI publica para os modelos dela, na versão de outubro de 2026, recomenda que, quando der, a pergunta e um começo de trabalho andem juntos, para não atrasar a pessoa.",
        },
        {
          k: "texto",
          text: "O adiantamento pode sair caro. Um estudo de 2025 entregou tarefas em pedaços a quinze modelos, um pedaço por mensagem, e olhou quando vinha a primeira tentativa de resposta completa. Em código e matemática, as conversas em que ela vinha logo no primeiro quinto fizeram, em média, 30,9 pontos de 100. Quando ela só vinha no último quinto, 64,4.",
        },
        {
          k: "texto",
          text: "A comparação é entre conversas simuladas por programa, e não prova que esperar causa a nota maior. A hipótese dos autores é que o palpite do começo fica na conversa: quando o dado certo chega, o modelo continua apoiado no que já escreveu. Por isso vale fechar o pedido com uma frase seca: `Não comece antes de eu responder.`",
        },
        {
          k: "texto",
          text: "O verbo também conta. O guia da Anthropic, que faz o Claude, avisa que `pode sugerir mudanças?` às vezes rende só sugestões, mesmo quando a pessoa queria a mudança feita. Diga em que etapa vocês estão: `por enquanto, só pergunte`; depois, `agora escreva`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-frase-que-segura",
            kind: "lacunas",
            level: "pratica",
            title: "O pedido de perguntas",
            prompt:
              "Uma professora quer ser entrevistada antes de receber o folheto. Complete o pedido dela com `antes`, `mesma`, `muda`, `provável` e `três`, uma vez cada.",
            lang: "texto",
            template:
              "Preciso de um folheto para a feira de ciências.\nPor enquanto, só pergunte. Faça no máximo {{1}} perguntas,\ntodas na {{2}} mensagem.\nEm cada uma, diga o que {{3}} no folheto conforme a resposta\ne qual resposta você acha mais {{4}}.\nNão comece {{5}} de eu responder.",
            blanks: [
              { accept: ["três", "tres", "3"], ignoreCase: true },
              { accept: ["mesma"], ignoreCase: true },
              { accept: ["muda"], ignoreCase: true },
              { accept: ["provável", "provavel"], ignoreCase: true },
              { accept: ["antes"], ignoreCase: true },
            ],
            hints: [
              "O teto é um número. A última linha é a que segura a pressa.",
              "`Mais provável` é o palpite. `O que muda` é a consequência.",
            ],
            explain:
              "Este pedido serve para qualquer encomenda: troque a primeira linha e guarde o resto. Se um dia ele responder que não tem nenhuma pergunta que mude o resultado, melhor ainda. Peça a lista do que ele está supondo e mande começar.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "ja-veio-pronto",
            kind: "quiz",
            level: "pratica",
            title: "Já veio pronto",
            prompt:
              "Você pediu só perguntas. Vieram três, muito boas, e embaixo delas um folheto inteiro, feito com os palpites dele. As suas respostas derrubam dois dos três palpites. O que fazer?",
            options: [
              {
                text: "Responder às três e pedir que ele acerte o folheto que já está ali.",
                correct: false,
                feedback:
                  "Funciona quando o palpite errado é pequeno. Com dois derrubados, o folheto antigo continua na conversa e puxa o novo para perto dele.",
              },
              {
                text: "Pôr o pedido e as respostas num texto só e abrir outra conversa.",
                correct: true,
                feedback:
                  "O modelo recebe a encomenda inteira e nenhum palpite velho. As perguntas foram úteis; o folheto pode ficar para trás.",
              },
              {
                text: "Aproveitar o folheto e trocar à mão os dois pontos errados que você viu.",
                correct: false,
                feedback:
                  "Você viu dois. Um palpite sobre quem lê se espalha pelo texto: na ordem, nas palavras, no que ficou de fora.",
              },
              {
                text: "Pedir mais três perguntas, para ele entender melhor antes de refazer.",
                correct: false,
                feedback:
                  "O que faltava saber já foi respondido. Mais perguntas só aumentam a conversa, com o folheto errado no meio dela.",
              },
            ],
            hints: [
              "O que continua diante do modelo quando você responde na mesma conversa?",
              "As respostas valem ouro, e o rascunho atrapalha. Que caminho leva só as respostas?",
            ],
            explain:
              "Os próprios autores do estudo de 2025 aconselham isso a quem usa assistente: reunir tudo o que foi dito e recomeçar em outra conversa. O capítulo sobre o pedido reunido mostra como juntar sem perder nada.",
          },
        },
      ],
    },
    {
      id: "supor-em-voz-alta",
      title: "Supor em voz alta",
      covers: [
        "pc-perguntar-antes-de-fazer--suposicao-declarada",
        "pc-perguntar-antes-de-fazer--perguntar-ou-supor",
      ],
      blocks: [
        {
          k: "texto",
          text: "Às vezes não há a quem perguntar: a coordenadora está em reunião, e o texto é para agora. Então suponha, e escreva que supôs. A declaração útil tem duas metades, o que foi suposto e o que muda se estiver errado.",
        },
        {
          k: "comparacao",
          left: {
            title: "Uma ressalva",
            verdict: "evite",
            text: "Algumas informações podem precisar de ajuste.",
          },
          right: {
            title: "Uma suposição declarada",
            verdict: "prefira",
            text: "Supus evento presencial. Se for on-line, mudam o segundo e o quarto parágrafo.",
          },
        },
        {
          k: "texto",
          text: "A segunda diz o que conferir e o tamanho do conserto. Peça no fim de todo rascunho: `liste o que você supôs e onde isso aparece`. A lista ajuda, mas pode vir incompleta, porque um palpite que pareceu óbvio não entra nela. Então procure também você, com o pedido ao lado. O palpite gosta de pegar carona numa frase que, no resto, está certa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "decidiu-sozinho",
            kind: "achar-linha",
            level: "pratica",
            title: "Ele decidiu sozinho",
            prompt:
              "Um agente de saúde pediu um aviso e recebeu o texto abaixo, sem nenhuma suposição declarada. Marque as linhas da resposta que afirmam algo que o pedido não disse.",
            lang: "texto",
            code: "PEDIDO\nEscreva um aviso para o bairro: vacinação de cães no dia 9,\ndas 8h às 12h, na praça da igreja.\n\nRESPOSTA\nVacinação de cães no bairro\nÉ no dia 9, das 8h às 12h.\nO atendimento é gratuito, na praça da igreja.\nLeve a carteira de vacinação do cão.\nQuem estiver na fila ao meio-dia será atendido.\nAnote: dia 9, na praça da igreja.",
            lines: [8, 9, 10],
            hints: [
              "Para cada pedaço da resposta, ponha o dedo no pedido. Onde o dedo fica no ar?",
              "Uma das linhas está metade certa: o lugar confere, e a outra informação não veio de ninguém.",
            ],
            explain:
              "Talvez seja mesmo gratuito, e talvez atendam a fila toda. O agente é que precisa saber, antes que o bairro cobre. Cada linha marcada vira uma pergunta para a secretaria ou uma suposição declarada. A do meio-dia é a mais cara, porque é uma promessa.",
          },
        },
        {
          k: "texto",
          text: "Entre perguntar e supor, compare preços. A especificação da OpenAI pede essa conta aos modelos: a pergunta banal gasta o tempo da pessoa e fica melhor como suposição que ela possa corrigir; a suposição errada pode ter efeito sem volta, como uma mensagem enviada a quem não devia. Um exemplo de lá: há mais de uma cidade chamada Rochester. A quem pede as faculdades de Rochester, o modelo responde sobre uma delas e avisa que pode ser outra.",
        },
        {
          k: "tabela",
          caption: "Quanto custa se o palpite estiver errado",
          head: ["Situação", "Preço do engano", "Decisão"],
          rows: [
            ["Rascunho que só você vai ler", "Um minuto para refazer", "Supor e avisar"],
            ["Mensagem para mil clientes", "Mil explicações, e não dá para desfazer", "Perguntar"],
            ["Prazo ou valor numa cobrança", "Alguém paga a mais", "Perguntar"],
            ["Título de uma lista de ideias", "Uma palavra", "Supor e avisar"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-preco-do-engano",
            kind: "numero",
            level: "pratica",
            title: "O preço do engano",
            prompt:
              "Uma gráfica recebe 20 encomendas de convite por mês com algum dado faltando. Ligar para o cliente custa 3 minutos. Quando a gráfica supõe em vez de ligar, erra 4 das 20, e cada erro custa 45 minutos para refazer. Quantos minutos por mês ela economiza se ligar para todos?",
            answer: 120,
            tolerance: 0,
            unit: "minutos",
            hints: [
              "Faça duas contas: o que custam as 20 ligações e o que custam os 4 erros.",
              "São 60 minutos de telefone contra 180 de retrabalho.",
            ],
            explain:
              "Ligar compensa, mesmo que 16 das 20 ligações só confirmem o palpite. Agora mude um número: se refazer levasse 5 minutos, os 4 erros custariam 20, e as ligações, 60. Aí a gráfica faria melhor em supor e mandar a prova para o cliente aprovar.",
          },
        },
        {
          k: "pense",
          question:
            "Falta o nome da pessoa homenageada no convite. Ninguém atende o telefone, e supor um nome está fora de questão. O que você entrega?",
          answer:
            "O convite com o buraco à vista: `Homenagem a [CONFIRMAR NOME]`. Em maiúsculas e entre colchetes, ninguém imprime sem ver. Serve para nome, valor e data, quando o palpite seria perigoso e o resto do texto pode andar.",
        },
      ],
    },
    {
      id: "tudo-num-pedido",
      title: "Tudo num pedido",
      covers: ["pc-perguntar-antes-de-fazer--juntar-e-reescrever"],
      blocks: [
        {
          k: "texto",
          text: "Depois das respostas falta um passo. O que você quer está espalhado: metade no pedido, metade em `1 sim, 2 não`. Peça ao assistente: `escreva o pedido inteiro, com as minhas respostas no lugar, e marque com [supus] o que não veio de mim`. Leia, corrija e mande numa conversa nova.",
        },
        {
          k: "texto",
          text: "Ler o pedido reunido mostra o que as respostas soltas escondiam. Quarenta convidados, e o salão tem vinte cadeiras. E ele fica guardado: na próxima noite de poesia, Tadeu troca a data e pula a entrevista.",
        },
        {
          k: "texto",
          text: 'Para praticar, você vai juntar as respostas à mão. Quem executa é o Literal, o leitor de mentira desta área. O Literal cumpre regras escritas e sorteia o resto. Um modelo de verdade entende mais, erra de outro jeito, varia mesmo com pedido completo e muda com a versão. O pedido fica entre `"""` e `"""`, três aspas que marcam onde o texto começa e termina.',
        },
        {
          k: "tabela",
          caption: "As linhas que o Literal entende. Um modelo de verdade lê frase comum",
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
            id: "junte-as-respostas",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Junte as respostas",
            prompt:
              "O assistente supôs três coisas sobre o aviso da troca de livros e perguntou:\n1. É para quem usa a biblioteca? Suponho que sim.\n2. Vai por e-mail? Suponho que sim.\n3. O tom é formal? Suponho que sim.\nRosa respondeu: `1 sim. 2 não, é cartaz. 3 tanto faz. E você não perguntou quando é: sábado, 16 de maio, das 9h ao meio-dia.`\nMude o pedido:\n- as três respostas viram linhas da tabela; a primeira ainda não tem linha;\n- o dia e as duas horas entram no material;\n- o resto fica como está.",
            setup: REUNIR,
            starter:
              'PEDIDO = """\nTarefa: avisar\nUso: e-mail\nTom: formal\nFormato: lista\nTamanho: até 40 palavras\nNão inclua: emoji\n<material>\nCada pessoa traz até três livros para trocar.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            solution:
              'PEDIDO = """\nTarefa: avisar\nLeitor: público\nUso: cartaz\nTom: formal\nFormato: lista\nTamanho: até 40 palavras\nNão inclua: emoji\n<material>\nA troca é no sábado, 16 de maio, das 9h ao meio-dia.\nCada pessoa traz até três livros para trocar.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            tests: [
              {
                name: "as respostas 1 e 2 viraram linhas do pedido",
                hint: "Quem usa a biblioteca é o `público`. A linha `Uso:` já existe e precisa mudar.",
                expr: "_respostas(PEDIDO)",
                expect: "certo",
              },
              {
                name: "o dia, o começo e o fim estão no material",
                hint: "Escreva uma frase com os três, entre `<material>` e `</material>`.",
                expr: "_quando(PEDIDO)",
                expect: "certo",
              },
              {
                name: "o que ninguém mudou continua igual",
                hint: "Tarefa, formato, tamanho e o limite de livros já estavam certos.",
                expr: "_ficou(PEDIDO)",
                expect: "certo",
              },
              {
                name: "em dez rodadas, ele não chuta nem estranha nada",
                hint: "Leia `Chutou` e `Não entendi`. Resposta solta, como `1 sim`, não é linha da tabela.",
                expr: "_firme(PEDIDO)",
                expect: "certo",
              },
            ],
            hints: [
              "Se aparecer um erro de aspas, confira se as três aspas do começo e as do fim continuam lá.",
              "`1 sim` vira `Leitor: público`. `2 não, é cartaz` vira `Uso: cartaz`. Com `tanto faz`, a linha `Tom:` pode ficar como está.",
              "No material, acrescente: `A troca é no sábado, 16 de maio, das 9h ao meio-dia.`",
            ],
            explain:
              "Na versão antiga, o Literal parou e perguntou o dia por sorteio. Em outra rodada, ele inventaria uma data. Das três perguntas do assistente, nenhuma falava disso, e foi Rosa quem notou. Quem encomenda responde ao que foi perguntado e também ao que devia ter sido.",
          },
        },
      ],
    },
    {
      id: "a-pilha-nao-para",
      title: "Oitenta fichas e ninguém para responder",
      covers: ["pc-perguntar-antes-de-fazer--em-lote-nao-pergunte"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui havia alguém do outro lado. Agora são oitenta fichas da caixa de sugestões, para separar por assunto, e Rosa saiu para almoçar. A dúvida aparece na terceira. Se a ordem era `pergunte`, as outras 77 esperam por ela.",
        },
        {
          k: "texto",
          text: "Em lote, troque a pergunta por uma regra de suposição e uma coluna para a dúvida: `Se a ficha tiver dois assuntos, use o primeiro. Na coluna dúvida, escreva o motivo em até cinco palavras. Se não houve dúvida, deixe vazia.` No fim, filtre a coluna na planilha e resolva todas de uma vez. Fichas com o mesmo motivo costumam se resolver com a mesma decisão.",
        },
        {
          k: "texto",
          text: "Diga também o que conta como dúvida. Sem isso, ele pode anotar demais, e uma coluna com quarenta anotações dá o mesmo trabalho de reler a pilha. E peça o motivo, porque um `sim` na coluna só informa que algo aconteceu: para saber o quê, você volta à ficha.",
        },
        {
          k: "tabela",
          caption: "O que você pode escrever na regra do próximo exercício",
          head: ["Linha", "Valores"],
          rows: [
            [
              "`ao_duvidar`",
              "`pergunte` (para e espera), `pule` (deixa a ficha de fora), `suponha` (escolhe o mais provável e segue)",
            ],
            [
              "`duvida_quando`",
              "`dois assuntos`, `não dá para ler`, `sem assunto`, `texto longo`, `elogio`; quantas quiser",
            ],
            ["`escreva`", "`nada`, `sim`, `motivo`"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "oitenta-fichas",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Oitenta fichas até a volta do almoço",
            prompt:
              "Rode e veja onde a pilha para. Quem separa é um programa de mentira, que segue a regra ao pé da letra. Troque só os valores entre aspas até que:\n- saiam 80 linhas, uma por ficha;\n- toda ficha que deixa mesmo em dúvida sobre o assunto tenha anotação;\n- nenhuma ficha clara apareça como dúvida;\n- Rosa entenda cada dúvida sem reler a ficha.\nEm `duvida_quando`, cada situação vai entre aspas, com vírgula entre uma e outra.",
            setup: PILHA,
            starter:
              'LOTE = {\n    "ao_duvidar": "pergunte",\n    "duvida_quando": ["dois assuntos", "texto longo"],\n    "escreva": "sim",\n}\n\nseparar(LOTE)\n',
            solution:
              'LOTE = {\n    "ao_duvidar": "suponha",\n    "duvida_quando": ["dois assuntos", "não dá para ler", "sem assunto"],\n    "escreva": "motivo",\n}\n\nseparar(LOTE)\n',
            tests: [
              {
                name: "entraram 80 fichas e saíram 80 linhas",
                hint: "Quem pergunta para, e quem pula perde a ficha. Sobra um jeito de seguir com todas.",
                expr: "_chegou(LOTE)",
                expect: "certo",
              },
              {
                name: "nenhuma dúvida passou calada",
                hint: "Olhe a última linha da tela. Que situação deixa alguém sem saber o assunto e não está na sua lista?",
                expr: "_caladas(LOTE)",
                expect: "certo",
              },
              {
                name: "a coluna só tem dúvida de verdade",
                hint: "Uma ficha comprida pode ser claríssima. Um elogio também.",
                expr: "_demais(LOTE)",
                expect: "certo",
              },
              {
                name: "a anotação diz por que houve dúvida",
                hint: "`sim` avisa que houve dúvida e não diz qual.",
                expr: "_diz_por_que(LOTE)",
                expect: "certo",
              },
            ],
            hints: [
              "Comece por `ao_duvidar`, para a pilha chegar ao fim. Depois arrume a lista.",
              "São três situações que impedem de saber o assunto: há dois, não há nenhum, ou não dá para ler.",
              'Os valores são `"suponha"`, `["dois assuntos", "não dá para ler", "sem assunto"]` e `"motivo"`.',
            ],
            explain:
              "Nove anotações em oitenta, e cinco são de fichas com dois assuntos. Rosa decide uma vez, por exemplo contar a ficha nos dois, e resolve as cinco. Este programa percebe sempre que tem dúvida. Um modelo de verdade pode errar com a coluna vazia, então sorteie também algumas fichas sem anotação e confira.",
          },
        },
      ],
    },
    {
      id: "quem-encomendou",
      title: "Entreviste quem encomendou",
      covers: ["pc-perguntar-antes-de-fazer--entrevistar-quem-pediu"],
      blocks: [
        {
          k: "texto",
          text: "Há lacuna que o assistente não tem como fechar, porque você também não sabe. O chefe mandou por mensagem `faz um levantamento dos computadores`, e as três perguntas do assistente deixam você olhando para o teto. Leve a entrevista a quem encomendou. Quatro perguntas cabem em cinco minutos:",
        },
        {
          k: "lista",
          items: [
            "O que acontece se isso não for feito? Mostra para que serve e com que pressa.",
            "Quem vai reclamar do resultado? Mostra o leitor mais exigente.",
            "Tem um antigo que ficou bom? Mostra o formato que a pessoa imagina.",
            "O que não pode aparecer de jeito nenhum? Mostra o limite que ela esqueceu de contar.",
          ],
        },
        {
          k: "texto",
          text: "Anote com as palavras da pessoa e feche repetindo: `então entrego uma folha, para o contador, até o dia 30`. É a sua vez de declarar a suposição. Se ela corrigir, a correção custou uma frase. E, se as respostas forem `ainda não sei`, a tarefa não está decidida, e nenhum pedido bem escrito decide por ela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-ela-descobre",
            kind: "associar",
            level: "aquecimento",
            title: "Que pergunta trouxe isto?",
            prompt:
              "Um técnico entrevistou a diretora de uma escola sobre o levantamento dos computadores. Ligue cada anotação dele à pergunta que a trouxe.",
            pairs: [
              {
                left: "Perdemos a verba de máquinas novas no dia 30",
                right: "O que acontece se isso não for feito?",
              },
              {
                left: "O contador, que confere cada número de série",
                right: "Quem vai reclamar do resultado?",
              },
              {
                left: "O de 2024, que cabia numa folha",
                right: "Tem um antigo que ficou bom?",
              },
              {
                left: "O nome do aluno que usava cada máquina",
                right: "O que não pode aparecer de jeito nenhum?",
              },
            ],
            hints: [
              "Uma anotação fala de uma consequência, com data. Outra fala de uma pessoa que examina.",
              "Só uma das quatro mostra um trabalho já feito. E dado de aluno lembra um limite.",
            ],
            explain:
              "Veja o que mudou na encomenda. Era `um levantamento`. Agora é uma folha, com número de série, sem nome de aluno, antes do dia 30. Sem a entrevista, o técnico poderia entregar um gráfico bonito com a idade das máquinas, e o contador devolveria.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "tres-de-nove",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Três perguntas entre nove",
    prompt:
      "A coordenadora pediu: `aviso em texto corrido, até 40 palavras, sem desculpas nem telefone, sobre a Hora do Conto, que recebe crianças de 4 a 7 anos`. Ela pode responder a três perguntas, e o assistente preparou nove. Rode para ver as nove, o pedido reunido e o que ela faria com dez rodadas do Literal. Troque só os números:\n- `PERGUNTAR`: no máximo três, escolhidas para que nenhum chute que estrague o aviso continue em aberto;\n- `SUPOR`: todas as que mudam só um detalhe, que ele decide sozinho e declara no fim.\nAs outras ficam fora das duas listas: não mudam nada, já estão respondidas no pedido ou perguntam a mesma coisa que uma das suas.",
    setup: NOVE,
    starter: "PERGUNTAR = [1, 2, 4]\nSUPOR = [7]\n\nentrevistar(PERGUNTAR, SUPOR)\n",
    solution: "PERGUNTAR = [5, 3, 6]\nSUPOR = [1, 8]\n\nentrevistar(PERGUNTAR, SUPOR)\n",
    tests: [
      {
        name: "são no máximo três perguntas da lista",
        hint: "Use os números das perguntas, de 1 a 9, sem repetir.",
        expr: "_valida(PERGUNTAR)",
        expect: "certo",
      },
      {
        name: "nenhum chute que estrague o aviso ficou em aberto",
        hint: "Para vir à Hora do Conto, o que a família precisa saber? E quem escreve, o que precisa saber da família?",
        expr: "_caros(PERGUNTAR)",
        expect: "certo",
      },
      {
        name: "a coordenadora aceita as dez rodadas",
        hint: "Leia a conta no fim da tela: cada motivo de devolução aponta uma pergunta que faltou.",
        expr: "_dez(PERGUNTAR)",
        expect: "certo",
      },
      {
        name: "os detalhes foram supostos e declarados",
        hint: "Procure as que mexem na aparência do aviso, e não no que ele informa, a quem ou por onde.",
        expr: "_detalhes(SUPOR, PERGUNTAR)",
        expect: "certo",
      },
    ],
    hints: [
      "Comece pelas que se parecem. A 2 e a 5 falam da data, e uma delas traz mais. A 6 e a 9 pedem a mesma coisa: escolha uma.",
      "São três buracos caros: quando é, quem lê e por onde o aviso chega.",
      "Pergunte a 5, a 3 e a 6 (ou a 9). Suponha a 1 e a 8.",
    ],
    explain:
      "Três respostas curtas fecharam o que doía, e o resto virou duas linhas de suposição. Trocar a 2 pela 5 foi de graça: a mesma vaga, com a hora junto. Agora faça com um pedido de verdade. Rode uma vez sem perguntas e outra com o teto de três, em conversas novas, e mostre os dois textos a quem encomendou, sem dizer qual é qual.",
  },
  recap: [
    "Pergunta boa dá dois textos diferentes conforme a resposta. As outras são cortesia.",
    "Até três, na mesma mensagem, da que mais muda para a que menos muda, cada uma com o palpite.",
    "`Não comece antes de eu responder.` O rascunho adiantado fica na conversa e pode puxar o próximo.",
    "Engano barato se supõe e se declara. Engano caro se pergunta, ou fica um buraco à vista.",
    "Junte pedido e respostas num texto só, leia e mande em conversa nova.",
    "Em lote, dê a regra de suposição, a coluna da dúvida e o motivo.",
  ],
};
