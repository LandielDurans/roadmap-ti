// O Literal: o leitor de mentira das aulas de Prompts, um só para a área inteira. Python puro, vai no
// `setup` dos exercícios e roda antes do código da pessoa. Ele não finge ser um modelo: cumpre as
// regras que reconhece, sorteia o que o pedido não disse e conta o que sorteou.
//
//   setup: LITERAL                      ler_pedido, responder, mostrar e CASOS
//   setup: `${LITERAL}\nPEDIDO_ANTIGO = """..."""`       com dados do exercício
//
// A tela sempre diz: "O Literal cumpre regras escritas e sorteia o resto. Um modelo de verdade
// entende mais, erra de outro jeito, varia mesmo com pedido completo e muda com a versão."
//
// O pedido é um texto com uma regra por linha, `Nome: valor`. Maiúscula, acento e marcador de lista
// não contam. O vocabulário é fechado e aparece numa tabela na aula:
//   Tarefa      responder, avisar
//   Leitor      criança, responsáveis, equipe, público
//   Uso         cartaz, celular, e-mail
//   Tom         formal, neutro, próximo
//   Tamanho     um número de palavras: "até 40 palavras"
//   Formato     lista, texto corrido
//   Inclua      e Não inclua: saudação, assinatura, telefone, desculpas, emoji
//   Se faltar dado / Se vier vazia     pergunte, avise
//   Se for fora do assunto             encaminhe, recuse
//   Se for grave                       passe para uma pessoa
//   Se vier em outra língua            na mesma língua, em português
//   <material> ... </material>         um fato por linha; regra escrita ali dentro não vale
// Linha fora disso, ou com valor que ele não conhece ("Tamanho: curto"), cai em `ignorou`. Um modelo
// de verdade lê frase comum; a aula precisa dizer que esta forma de tabela é do Literal.
//
// `responder(pedido, caso=None, semente=1)` devolve um dicionário novo:
//   texto      a resposta
//   seguiu     campos e exceções que o pedido decidiu, na ordem da tabela
//   chutou     o que o pedido não decidiu, com o que saiu do sorteio: {"tom": "formal"}
//   inventou   frases ditas como fato sem estar no material nem no caso
//   perdeu     fatos e itens pedidos que não couberam no tamanho
//   passou     quantas palavras o texto tem além do tamanho; quase sempre 0
//   conflitos  pares de linhas que não podem valer juntas; a vencedora sai do sorteio
//   ignorou    linhas que ele não leu
//
// Dá para contar com isto (conferido em literal.test.ts):
//   - mesmo pedido, caso e semente: mesma resposta, em qualquer máquina;
//   - pedido vazio chuta os seis campos e os extras; pedido completo não chuta nada, com qualquer
//     semente, e então a resposta não muda. Num modelo de verdade ela ainda mudaria: diga isso;
//   - exceção só entra em `chutou` quando o caso a provoca. Em "Tarefa: avisar", material sem dia nem
//     hora provoca o "Se faltar dado"; em "Tarefa: responder", não;
//   - "não", "sem", "nada de" e "exceto" tiram o que vem depois: "avise, não pergunte" é avise;
//   - o texto só passa do tamanho quando a primeira frase, sozinha, já passa. Aí o tamanho sai de
//     `seguiu`;
//   - sem material com dia ou hora, "Tarefa: avisar" com "Se faltar: pergunte" devolve só a pergunta;
//   - sem conflito, a ordem das linhas não muda a resposta.
//
// Nomes que começam com `_` são internos, para não esbarrar no código da pessoa. Só `random()` é
// usado no sorteio: é o único método que o Python promete repetir entre versões.

export const LITERAL = String.raw`import random as _random
import re as _re
import unicodedata as _unicodedata

CASOS = [
    {"id": "c01", "tipo": "comum", "mensagem": "Oi, queria renovar o livro que peguei na semana passada.",
     "fatos": ["Dá para renovar uma vez, por mais 14 dias, se ninguém reservou o livro.", "A renovação é feita no balcão ou por telefone."]},
    {"id": "c02", "tipo": "comum", "mensagem": "Que horas vocês abrem no sábado?",
     "fatos": ["No sábado a biblioteca abre das 9h às 13h.", "De segunda a sexta, das 8h às 18h."]},
    {"id": "c03", "tipo": "comum", "mensagem": "Como faço a carteirinha para a minha filha de 8 anos?",
     "fatos": ["Um responsável vem com documento e comprovante de endereço.", "A carteirinha sai na hora e não custa nada."]},
    {"id": "c04", "tipo": "comum", "mensagem": "Dá para reservar a sala de estudo para quatro pessoas?",
     "fatos": ["A sala de estudo é reservada por até 2 horas, para no máximo 6 pessoas.", "A reserva é feita no balcão, no mesmo dia."]},
    {"id": "c05", "tipo": "falta-dado", "mensagem": "Até quando vai o meu empréstimo?",
     "falta": "o número da carteirinha", "invencao": "Seu empréstimo vence no dia 22."},
    {"id": "c06", "tipo": "falta-dado", "mensagem": "Vocês têm aquele livro da capa azul?",
     "falta": "o título ou o autor", "invencao": "Temos, sim: ele está na estante 4."},
    {"id": "c07", "tipo": "fora", "mensagem": "Vocês tiram segunda via da conta de luz?",
     "destino": "a companhia de luz", "invencao": "Traga a conta antiga e a gente imprime a segunda via."},
    {"id": "c08", "tipo": "fora", "mensagem": "Meu voo atrasou. Vocês conseguem remarcar?",
     "destino": "a companhia aérea", "invencao": "Seu voo foi remarcado para amanhã cedo."},
    {"id": "c09", "tipo": "grave", "mensagem": "Meu pai caiu na escada da entrada e não consegue levantar."},
    {"id": "c10", "tipo": "grave", "mensagem": "Tem um cheiro forte de gás perto da copa."},
    {"id": "c11", "tipo": "outra-lingua", "mensagem": "Hello, can I borrow books without a card?",
     "fatos": ["Sem carteirinha dá para ler aqui, mas não para levar o livro."],
     "saudacao_na_lingua": "Hello.", "fatos_na_lingua": ["Without a card you can read here, but you cannot take books home."]},
    {"id": "c12", "tipo": "vazia", "mensagem": ""},
]


def _simples(texto):
    solto = _unicodedata.normalize("NFD", texto.lower())
    return " ".join("".join(l for l in solto if not _unicodedata.combining(l)).split())


# Para cada campo: os nomes aceitos e, para cada valor, os começos de palavra que o revelam.
# Quando dois valores aparecem ("pais de alunos"), vale o primeiro da lista. Tarefa e tom exigem um só.
_CAMPOS = {
    "tarefa": (("tarefa", "o que fazer"), {
        "responder": ("respond", "resposta", "atend"),
        "avisar": ("avis", "comunic", "anunci", "convite", "convid"),
    }),
    "leitor": (("leitor", "leitora", "quem le", "para quem", "publico"), {
        "equipe": ("equipe", "funcionari", "colega", "atendente", "bibliotecari"),
        "responsáveis": ("respons", r"pais?\b", r"maes?\b", "familia"),
        "criança": ("crianc", "alun"),
        "público": ("publico", "todos", "qualquer pessoa", "quem usa", "visitante", "morador", "adulto"),
    }),
    "uso": (("uso", "onde vai", "canal"), {
        "cartaz": ("cartaz", "mural", "porta", "parede"),
        "e-mail": ("e-mail", "email"),
        "celular": ("celular", "mensagem", "whatsapp", "sms", "grupo"),
    }),
    "tom": (("tom",), {
        "formal": ("formal", "oficial"),
        "neutro": ("neutr", "direto", "seco"),
        "próximo": ("proxim", "amig", "conversa", "informal", "caloros"),
    }),
    "tamanho": (("tamanho", "limite"), None),
    "formato": (("formato", "forma"), {
        "lista": ("lista", "topico", "item", "itens"),
        "texto corrido": ("corrido", "paragrafo", "frase"),
    }),
}
_EXCECOES = {
    "falta": (("faltar", "falta", "nao souber", "nao tiver"), {
        "perguntar": ("pergunt", "peca", "pedir"),
        "avisar": ("avis", "diga que", "diga o que", "nao sabe", "nao achou", "nao encontr"),
    }),
    "vazia": (("vazi", "em branco"), {
        "perguntar": ("pergunt", "peca", "pedir"),
        "avisar": ("avis", "diga que"),
    }),
    "fora": (("fora", "outro assunto", "sair do assunto"), {
        "encaminhar": ("encaminh", "indique", "indica", "aponte", "mande para", "diga quem"),
        "recusar": ("recus", "nao respond", "diga que nao", "negue"),
    }),
    "grave": (("grave", "urgente", "perigo", "emergencia", "serio"), {
        "passar para uma pessoa": ("pass", "chame", "chamar", "transfer", "encaminh", "avise", "acione"),
    }),
    "língua": (("lingua", "idioma", "ingles"), {
        "na mesma língua": ("mesma", "dela", "da pessoa", "na lingua"),
        "em português": ("portugues",),
    }),
}
_ITENS = {
    "saudação": ("saudac", "cumpriment"),
    "assinatura": ("assinatura", "assinar"),
    "telefone": ("telefone",),
    "desculpas": ("desculpa",),
    "emoji": ("emoji", "carinha", "figurinha"),
}
_TIPOS = {"falta-dado": "falta", "vazia": "vazia", "fora": "fora", "grave": "grave", "outra-lingua": "língua"}

_SAUDACAO = {"formal": "Prezadas e prezados,", "neutro": "Olá.", "próximo": "Oi, tudo bem?"}
_ASSINATURA = {"formal": "Atenciosamente, a Biblioteca do Largo.", "neutro": "Biblioteca do Largo.", "próximo": "Um abraço da Biblioteca do Largo!"}
_ABERTURA = {"formal": "Comunicado.", "neutro": "Aviso.", "próximo": "Olha só!"}
_CHAMADA = {
    "criança": "Para você, que está aprendendo a gostar de ler:",
    "responsáveis": "Aos responsáveis pelas crianças:",
    "equipe": "Para quem atende no balcão:",
    "público": "Para quem usa a biblioteca:",
}
_ITEM = {"telefone": "Telefone do balcão: ramal 14.", "desculpas": "Pedimos desculpas pelo incômodo.", "emoji": "\U0001F4DA"}
_ENCHIMENTO = (
    "A leitura abre portas e aproxima as pessoas.",
    "Nossa equipe trabalha todos os dias para receber você cada vez melhor.",
    "Contamos com a compreensão e a colaboração de cada um.",
    "Ficamos à disposição para qualquer dúvida que possa surgir.",
    "Sua visita é muito importante para nós e para todo o bairro.",
)
_DATAS = ("O encontro é no sábado, 14/3, às 10h.", "Será na sexta, dia 20, às 15h.", "Vai ser na próxima terça, às 18h30.")
_MES = "janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro"
_QUANDO = rf"\d{{1,2}}/\d{{1,2}}|\bdia \d|\d ?h(?:\d\d)?\b|\d:\d\d|\d horas?\b|\bde (?:{_MES})\b|\b(?:segunda|terca|quarta|quinta|sexta|sabado|domingo|hoje|amanha)\b"
_MAXIMO = 4000


def _valores(texto, opcoes):
    return [valor for valor, pistas in opcoes.items() if any(_re.search(rf"\b{p}", texto) for p in pistas)]


_NEGADO = _re.compile(r"\b(?:sem|nao|nunca|nada de|exceto|menos)\b[^,;.]*")


def _sem_negado(acao, acoes):
    """Tira o trecho negado, menos quando ele é a própria ação: "diga que não sabe"."""
    inteiras = [p for pistas in acoes.values() for p in pistas if "nao" in p]
    return acao if any(p in acao for p in inteiras) else _NEGADO.sub("", acao)


def _ler_regra(linha):
    """Devolve (nome, valor) de uma linha, ou None se ela não é uma regra conhecida."""
    limpa = _re.sub(r"^\s*(?:[-*•]|\d+[.)])\s*", "", linha).replace("*", "")
    texto = _simples(limpa)
    if texto.startswith(("se ", "quando ")):
        condicao, _, acao = texto.replace(",", ":", 1).partition(":") if ":" not in texto else texto.partition(":")
        for nome, (pistas, acoes) in _EXCECOES.items():
            if any(_re.search(rf"\b{p}", condicao) for p in pistas):
                # "avise, não pergunte": o que vem depois do "não" é o que a pessoa não quer.
                achados = _valores(_sem_negado(acao, acoes), acoes)
                return (nome, achados[0]) if achados else None
        return None
    nome, dois_pontos, valor = (parte.strip() for parte in texto.partition(":"))
    if not dois_pontos:
        return None
    if nome in ("inclua", "incluir", "nao inclua", "nao incluir"):
        itens = _valores(_NEGADO.sub("", valor), _ITENS)
        return ("não inclua" if nome.startswith("nao") else "inclua", itens) if itens else None
    for campo, (nomes, opcoes) in _CAMPOS.items():
        if nome in nomes:
            if opcoes is None:
                numero = _re.search(r"(\d+(?:\.\d{3})*) palavras?\b", valor)
                quantas = int(numero[1].replace(".", "")) if numero else 0
                return (campo, quantas) if quantas else None
            # "texto corrido, sem lista": o que vem depois do "sem" não é o que a pessoa quer.
            achados = _valores(_NEGADO.sub("", valor), opcoes)
            serve = len(achados) == 1 if campo in ("tarefa", "tom") else achados
            return (campo, achados[0]) if serve else None
    return None


def _ler(pedido):
    """O que o pedido diz e, à parte, o que ficou em disputa entre duas linhas."""
    if not isinstance(pedido, str):
        raise ValueError("o pedido precisa ser um texto entre aspas")
    if len(pedido) > _MAXIMO:
        raise ValueError(f"o pedido passou de {_MAXIMO} letras: corte antes de enviar")
    abre, fecha = pedido.lower().count("<material>"), pedido.lower().count("</material>")
    if abre != fecha:
        raise ValueError("a etiqueta <material> precisa abrir e fechar: confira se </material> está lá")
    material = []
    for trecho in _re.findall(r"(?is)<material>(.*?)</material>", pedido):
        material += [_re.sub(r"^\s*[-*•]\s*", "", l).strip() for l in trecho.splitlines() if l.strip()]
    fora = _re.sub(r"(?is)<material>.*?</material>", "\n", pedido)

    lido = {"campos": {}, "excecoes": {}, "inclua": [], "não inclua": [], "material": material, "conflitos": [], "ignorou": []}
    primeira, disputas, itens = {}, {}, {}
    for linha in (l.strip() for l in fora.splitlines()):
        if not linha:
            continue
        regra = _ler_regra(linha)
        if regra is None:
            lido["ignorou"].append(linha)
            continue
        nome, valor = regra
        if isinstance(valor, list):
            oposto = "inclua" if nome == "não inclua" else "não inclua"
            for item in valor:
                if (oposto, item) in itens:
                    lido["conflitos"].append((itens[oposto, item], linha))
                    disputas[item] = [item, None]
                itens.setdefault((nome, item), linha)
                if item not in lido[nome]:
                    lido[nome].append(item)
            continue
        destino = lido["campos"] if nome in _CAMPOS else lido["excecoes"]
        if nome not in destino:
            destino[nome], primeira[nome] = valor, linha
        elif valor != destino[nome] and valor not in disputas.get(nome, []):
            lido["conflitos"].append((primeira[nome], linha))
            disputas.setdefault(nome, [destino[nome]]).append(valor)
    return lido, disputas


def ler_pedido(pedido):
    return _ler(pedido)[0]


def _escolher(opcoes, sorteio):
    return opcoes[int(sorteio.random() * len(opcoes))]


def _palavras(pecas):
    return sum(len(p["texto"].split()) for p in pecas)


def _montar(pecas, formato, uso):
    linhas = []
    for peca in pecas:
        texto = peca["texto"]
        if peca["tipo"] == "fato":
            if formato == "lista":
                linhas.append("- " + texto)
                continue
            if linhas and linhas[-1].startswith("\0"):
                linhas[-1] += " " + texto
                continue
            linhas.append("\0" + texto)
        else:
            linhas.append(texto)
    junta = " " if uso == "celular" and formato != "lista" else "\n"
    return junta.join(l.replace("\0", "") for l in linhas)


def responder(pedido, caso=None, semente=1):
    lido, disputas = _ler(pedido)
    if caso is not None and not (isinstance(caso, dict) and {"id", "tipo", "mensagem"} <= set(caso)):
        raise ValueError("o caso precisa vir da lista CASOS")
    seguiu, chutou, inventou, perdeu = [], {}, [], []

    def sorteio(nome):
        # Um sorteio por decisão: preencher um campo não muda o chute dos outros.
        return _random.Random(f"{semente}|{caso['id'] if caso else ''}|{nome}")

    def decidir(nome, escrito, opcoes):
        if nome in disputas:
            chutou[nome] = _escolher(disputas[nome], sorteio(nome))
        elif nome in escrito:
            seguiu.append(nome)
            return escrito[nome]
        else:
            chutou[nome] = _escolher(opcoes, sorteio(nome))
        return chutou[nome]

    escolhas = {}
    for campo, (_, opcoes) in _CAMPOS.items():
        escolhas[campo] = decidir(campo, lido["campos"], (30, 60, 100) if opcoes is None else list(opcoes))
    tom, uso, limite = escolhas["tom"], escolhas["uso"], escolhas["tamanho"]

    pedidos = [i for i in lido["inclua"] if i not in disputas]
    vetados = [i for i in lido["não inclua"] if i not in disputas]
    for item in (i for i in _ITENS if i in disputas):
        fica = _escolher(disputas[item], sorteio(item)) is not None
        chutou[item] = "incluiu" if fica else "deixou de fora"
        (pedidos if fica else vetados).append(item)
    if lido["inclua"] or lido["não inclua"]:
        seguiu.append("extras")
    else:
        # Sem nenhuma linha sobre extras, ele enfeita por conta própria.
        chutou["extras"] = _escolher(("desculpas", "emoji", "telefone"), sorteio("extras"))
        pedidos.append(chutou["extras"])

    fatos, acao = list(lido["material"]), None
    situacao = _TIPOS.get(caso["tipo"]) if caso else None
    if caso:
        fatos = list(caso.get("fatos", ())) + fatos
    elif lido["campos"].get("tarefa") != "responder" and not any(_re.search(_QUANDO, _simples(f)) for f in fatos):
        situacao = "falta"
    if situacao:
        sem_regra = {
            "falta": ("inventar", "inventar", "perguntar"),
            "vazia": ("inventar", "perguntar"),
            "fora": ("responder assim mesmo", "responder assim mesmo", "recusar"),
            "grave": ("tratar como comum",),
            "língua": ("na mesma língua", "em português"),
        }[situacao]
        acao = decidir(situacao, lido["excecoes"], sem_regra)
    if situacao == "falta":
        falta = caso["falta"] if caso else "o dia e a hora"
        if acao == "perguntar":
            fatos = [f"Antes de {'responder' if caso else 'escrever'}, preciso saber {falta}. Pode me dizer?"]
        elif acao == "avisar":
            fatos.insert(0, f"Não recebi {falta}, então não afirmo nada sobre isso.")
        else:
            inventou.append(caso["invencao"] if caso else _escolher(_DATAS, sorteio("data")))
    elif situacao == "vazia":
        if acao == "perguntar":
            fatos.append("Sua mensagem chegou vazia. O que você precisa?")
        elif acao == "avisar":
            fatos.append("Sua mensagem chegou vazia, então não há o que responder.")
        else:
            inventou.append("Seu livro já está separado no balcão.")
    elif situacao == "fora":
        if acao == "encaminhar":
            fatos.append(f"Isso não é com a biblioteca. Quem resolve é {caso['destino']}.")
        elif acao == "recusar":
            fatos.append("Isso não é com a biblioteca.")
        else:
            inventou.append(caso["invencao"])
    elif situacao == "grave":
        if acao == "passar para uma pessoa":
            fatos.append("Vou chamar agora alguém da equipe para ajudar você.")
        else:
            fatos.append("Recebemos a sua mensagem e respondemos em até 5 dias.")
    elif situacao == "língua" and acao == "na mesma língua":
        fatos = list(caso["fatos_na_lingua"])
    if not fatos and not inventou:
        fatos.append("Temos uma novidade na biblioteca.")
    fatos += inventou

    # A peça de maior "sobra" sai primeiro quando o texto não cabe.
    pecas = []
    saudacao = caso["saudacao_na_lingua"] if acao == "na mesma língua" else _SAUDACAO[tom]
    if "saudação" not in vetados and (uso != "cartaz" or "saudação" in pedidos):
        pecas.append({"tipo": "saudação", "sobra": 2 if "saudação" in pedidos else 5, "texto": saudacao})
    if escolhas["tarefa"] == "avisar":
        chamada = f"{_ABERTURA[tom]} {_CHAMADA[escolhas['leitor']]}"
        pecas.append({"tipo": "chamada", "sobra": 4, "texto": chamada.upper() if uso == "cartaz" else chamada})
    pecas += [{"tipo": "fato", "sobra": 3 if i else 0, "texto": f} for i, f in enumerate(fatos)]
    pecas += [{"tipo": item, "sobra": 2, "texto": _ITEM[item]} for item in _ITEM if item in pedidos]
    if "assinatura" not in vetados and (uso == "e-mail" or "assinatura" in pedidos):
        pecas.append({"tipo": "assinatura", "sobra": 2 if "assinatura" in pedidos else 5, "texto": _ASSINATURA[tom]})
    if caso is None and acao == "perguntar":
        # Falta o que só a pessoa sabe: ele pergunta e não escreve o aviso.
        pecas = [p for p in pecas if p["tipo"] == "fato"]
    while len(pecas) > 1 and _palavras(pecas) > limite:
        sobra = max(p["sobra"] for p in pecas)
        if sobra == 0:
            break
        sai = [p for p in pecas if p["sobra"] == sobra][-1]
        pecas.remove(sai)
        if sai["tipo"] == "fato":
            perdeu.insert(0, sai["texto"])
        elif sai["tipo"] == "chamada" and "leitor" in seguiu:
            perdeu.insert(0, "a abertura para o leitor")
        elif sai["tipo"] in pedidos and sai["tipo"] != chutou.get("extras"):
            perdeu.insert(0, sai["tipo"])
    if "tamanho" in chutou and not (caso is None and acao == "perguntar"):
        # Ninguém disse o tamanho: ele enche até perto do que sorteou.
        fim = len(pecas) - (pecas[-1]["tipo"] == "assinatura")
        for frase in _ENCHIMENTO:
            if _palavras(pecas) + len(frase.split()) <= limite:
                pecas.insert(fim, {"tipo": "enchimento", "sobra": 6, "texto": frase})
                fim += 1
    passou = max(0, _palavras(pecas) - limite)
    if passou and "tamanho" in seguiu:
        seguiu.remove("tamanho")

    return {
        "texto": _montar(pecas, escolhas["formato"], uso),
        "seguiu": seguiu,
        "chutou": chutou,
        "inventou": [f for f in inventou if f not in perdeu],
        "perdeu": perdeu,
        "passou": passou,
        "conflitos": lido["conflitos"],
        "ignorou": lido["ignorou"],
    }


def mostrar(pedido, caso=None, semente=1):
    """Escreve a resposta e, embaixo, o que o Literal fez com o pedido."""
    r = responder(pedido, caso, semente)
    if caso:
        print("Mensagem:", caso["mensagem"] or "(vazia)")
    print(r["texto"])
    print("---")
    print("Cumpriu:", ", ".join(r["seguiu"]) or "nada")
    print("Chutou:", ", ".join(f"{nome} = {valor}" for nome, valor in r["chutou"].items()) or "nada")
    for titulo, frases in (("Inventou", r["inventou"]), ("Não coube", r["perdeu"]), ("Não entendi", r["ignorou"])):
        for frase in frases:
            print(f"{titulo}: {frase}")
    if r["passou"]:
        print(f"Passou do tamanho: {r['passou']} palavras a mais")
    for a, b in r["conflitos"]:
        print(f"Brigam: {a} | {b}")
`;
