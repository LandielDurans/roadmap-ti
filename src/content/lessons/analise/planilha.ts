// A planilha das aulas de Análise de dados, em Python puro (ADR 0015). É conteúdo, e não motor: vai no
// `setup` do exercício. A pessoa escreve só fórmula, campo ou escolha, entre as aspas triplas.
//
//   setup: comDados(`ABAS = {"Planilha": tabela(["casa", "dias"], ["Barra", 3])}`)
//   starter: formulas("C2 até C6: =B2*$F$1\nC7: ")
//
// planilha(texto)   fórmulas sobre ABAS {aba: {célula: valor}}; no teste, valor(célula, muda), ver(células, muda)
//                   e fracoes(células, certas, muda), que aceita 0,1 ou 10 para dez por cento
// dinamica(texto)   tabela dinâmica por campos sobre DADOS (lista de dicionários); no teste, resumo(mais, so)
// importar(texto)   escolhas de leitura sobre ARQUIVO (bytes); no teste, lido(outro_arquivo)
// _campos(texto, nomes) e _atual servem a uma ficha própria da aula.
//
// `muda` é {"B2": 5} ou {"Regras!B2": 5}: refaz a conta da pessoa com outros números, e resposta
// digitada cai. Nome de função vale em português e em inglês, sem acento e em minúscula. O que não se
// lê vira ErroDeEscrita, com a linha do editor e o motivo; erro de conta aparece na célula (#DIV/0!).
//
// Comparada em 2026-12-28 com o LibreOffice Calc 26.8 em português: 139 fórmulas e 9 arrastadas, com 5
// diferenças que são do Calc contra o Excel (#N/DISP, Erro:502 e maiúscula que conta na igualdade).
// A lista está em planilha.test.ts. Não lê: conta com faixa inteira (A2:A9*B2:B9), aba separada por
// ponto (Regras.B2), nome de intervalo e função fora da lista em _ALIAS, que dá #NOME?.
export const PLANILHA = String.raw`import copy, csv, datetime as _dt, io, math, re, statistics, unicodedata


class ErroDeEscrita(Exception):
    """A pessoa escreveu algo que não se lê. A mensagem diz a linha e o motivo."""


class ErroPlanilha(Exception):
    """Erro que aparece dentro da célula, como #DIV/0!."""


def _c(x):
    return chr(96) + str(x) + chr(96)


def _simples(s):
    """Sem acento, sem maiúscula e sem espaço nas pontas: para comparar nomes."""
    s = unicodedata.normalize("NFD", str(s))
    return "".join(c for c in s if not unicodedata.combining(c)).lower().strip()


def _limpo(texto):
    return texto.replace("\u00a0", " ")


# ---------------------------------------------------------------- valores
_ZERO = _dt.date(1899, 12, 30)


def _erro(v):
    return isinstance(v, str) and v.startswith("#") and v.endswith(("!", "?", "/D"))


def _numero(v):
    return isinstance(v, (int, float, _dt.date)) and not isinstance(v, bool)


def _num(v):
    """Número de um valor usado em conta. Texto que parece número vale; vazio é zero."""
    if v is None:
        return 0
    if isinstance(v, bool):
        return int(v)
    if isinstance(v, (int, float)):
        return v
    if isinstance(v, _dt.date):
        return (v - _ZERO).days
    if _erro(v):
        raise ErroPlanilha(v)
    t = str(v).strip()
    if re.fullmatch(r"[-+]?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?", t):
        n = float(t.rstrip("%").replace(".", "").replace(",", "."))
        n = n / 100 if t.endswith("%") else n
        return int(n) if n == int(n) else n
    raise ErroPlanilha("#VALOR!")


def _texto(v):
    if v is None:
        return ""
    if isinstance(v, bool):
        return "VERDADEIRO" if v else "FALSO"
    if isinstance(v, _dt.date):
        return str(_num(v))
    if isinstance(v, float):
        if v == int(v) and abs(v) < 1e15:
            return str(int(v))
        return format(v, ".15g").replace(".", ",")
    return str(v)


def mostrar(v):
    """Como a célula aparece: data em dia/mês/ano e até quatro casas decimais."""
    if isinstance(v, _dt.date):
        return v.strftime("%d/%m/%Y")
    return _texto(round(v, 4) if isinstance(v, float) else v)


def _arred(n, casas=0):
    f = 10**casas
    r = math.floor(abs(n) * f + 0.5 + 1e-9) / f * (1 if n >= 0 else -1)
    return int(r) if casas <= 0 else r


def _formatar(n, f):
    m = re.fullmatch(r"(#\.##)?0(?:,(0+))?(%?)", f)
    if not m:
        raise ErroDeEscrita(f"o formato {_c(f)} não é lido aqui; use um como {_c('0')}, {_c('0,0')}, {_c('0,0%')} ou {_c('#.##0,00')}")
    casas = len(m[2] or "")
    t = f"{_arred(n * 100 if m[3] else n, casas):,.{casas}f}".translate({44: "." if m[1] else None, 46: ","})
    return t + m[3]


# ---------------------------------------------------------------- leitura da fórmula
_ABA = r"(?:(?:'[^']+'|[^\W\d]\w*)!)?"
_TOK = re.compile(
    r"""\s*(?:
  (?P<txt>"(?:[^"]|"")*")|
  (?P<ref>""" + _ABA + r"""\$?[A-Za-z]{1,2}\$?\d+(?:\s*:\s*\$?[A-Za-z]{1,2}\$?\d+)?(?![\w(.!]))|
  (?P<col>""" + _ABA + r"""\$?[A-Za-z]{1,2}\s*:\s*\$?[A-Za-z]{1,2}(?![\w(.]))|
  (?P<num>\d+(?:,\d+)?)|
  (?P<nome>[^\W\d][\w.]*)|
  (?P<op><>|<=|>=|[-+*/^&=<>%();])
)""",
    re.X,
)
_DICA = {
    ",": "separe com ponto e vírgula; a vírgula é só para casa decimal",
    ".": "use vírgula na casa decimal",
    '"': "as aspas abriram e não fecharam",
    "'": "texto vai entre aspas duplas",
    "“": "use as aspas retas do teclado",
    "”": "use as aspas retas do teclado",
    "$": "o cifrão vem antes da letra ou do número que ele prende, e a outra aba se escreve com exclamação, como " + _c("Sócios!$A$2"),
    "#": "comentário fica numa linha só dele",
    "×": "a multiplicação é o asterisco",
    "÷": "a divisão é a barra",
}


def _ref(t):
    """Endereço sem espaço e em maiúscula; o nome da aba fica como foi escrito."""
    aba, sep, end = t.rpartition("!")
    return aba + sep + re.sub(r"\s", "", end).upper()


def _fichas(s):
    i, out = 0, []
    while s[i:].strip():
        m = _TOK.match(s, i)
        if not m:
            c = s[i:].strip()[0]
            raise ErroDeEscrita(f"não entendi {_c(c)} em {_c('=' + s)}: {_DICA.get(chr(34) if s.count(chr(34)) % 2 else c, 'é um sinal que a planilha não conhece')}")
        k = m.lastgroup
        out.append((k, _ref(m[k]) if k in ("ref", "col") else m[k]))
        i = m.end()
    return out


def _col(c):
    n = 0
    for x in c:
        n = n * 26 + ord(x) - 64
    return n


def _letra(n):
    s = ""
    while n:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


class _Faixa(list):
    """Lista de linhas; cada linha é uma lista de valores."""

    def plana(self):
        return [v for l in self for v in l]


_ALIAS = {"countunique": "COUNTUNIQUE"}
for _par in (
    "SOMA=SUM MÉDIA=AVERAGE MED=MEDIAN MÍNIMO=MIN MÁXIMO=MAX MULT=PRODUCT CONT.NÚM=COUNT CONT.VALORES=COUNTA "
    "CONTAR.VAZIO=COUNTBLANK CONT.SE=COUNTIF CONT.SES=COUNTIFS SOMASE=SUMIF SOMASES=SUMIFS "
    "MÉDIASE=AVERAGEIF MÉDIASES=AVERAGEIFS SE=IF SEERRO=IFERROR E=AND OU=OR NÃO=NOT "
    "ARRED=ROUND INT=INT ABS=ABS PROCX=XLOOKUP PROCV=VLOOKUP ÍNDICE=INDEX CORRESP=MATCH ÚNICO=UNIQUE "
    "DATA=DATE ANO=YEAR MÊS=MONTH DIA=DAY DIA.DA.SEMANA=WEEKDAY ARRUMAR=TRIM MAIÚSCULA=UPPER "
    "MINÚSCULA=LOWER ESQUERDA=LEFT DIREITA=RIGHT NÚM.CARACT=LEN SUBSTITUIR=SUBSTITUTE "
    "ÉCÉL.VAZIA=ISBLANK CONCATENAR=CONCATENATE TEXTO=TEXT SOMARPRODUTO=SUMPRODUCT VALOR=VALUE"
).split():
    _pt, _en = _par.split("=")
    _ALIAS[_simples(_pt)] = _ALIAS[_simples(_en)] = _pt


def _plano(args):
    for a in args:
        if isinstance(a, _Faixa):
            yield from a.plana()
        else:
            yield a


def _numeros(args):
    """Como a planilha: dentro de faixa, texto e vazio são ignorados; erro contamina."""
    out = []
    for a in args:
        if isinstance(a, _Faixa):
            for v in a.plana():
                if _erro(v):
                    raise ErroPlanilha(v)
                if _numero(v):
                    out.append(_num(v))
        else:
            out.append(_num(a))
    return out


def _criterio(c):
    """Transforma ">=10", "Centro", "<>" ou 10 numa função que testa um valor."""
    op, alvo = "=", c
    if isinstance(c, str):
        m = re.match(r"(<>|<=|>=|=|<|>)(.*)$", c, re.S)
        if m:
            op, alvo = m[1], m[2]
    explicito = isinstance(c, str) and c != alvo
    if alvo in ("", None):
        # "=" procura vazio, "<>" procura preenchido; "" sozinho também conta texto vazio.
        if op == "<>":
            return lambda v: v is not None
        if op == "=":
            return (lambda v: v is None) if explicito else (lambda v: v in (None, ""))
        return lambda v: False
    try:
        n = _num(alvo)
    except ErroPlanilha:
        n = None
        d = re.fullmatch(r"\s*(\d{1,2})/(\d{1,2})/(\d{4})\s*", str(alvo))
        try:
            n = d and _num(_dt.date(int(d[3]), int(d[2]), int(d[1])))
        except ValueError:
            pass
    compara = {"<": lambda a, b: a < b, ">": lambda a, b: a > b, "<=": lambda a, b: a <= b, ">=": lambda a, b: a >= b}.get(op)
    if n is not None:
        # Número guardado como texto não entra na contagem (conferido no LibreOffice).
        if compara:
            return lambda v: _numero(v) and compara(_num(v), n)
        return lambda v: (_numero(v) and _num(v) == n) == (op == "=")
    if compara:
        return lambda v: isinstance(v, str) and compara(v.lower(), str(alvo).lower())
    padrao = re.compile("".join({"*": ".*", "?": "."}.get(x, re.escape(x)) for x in str(alvo)), re.I | re.S)
    return lambda v: (isinstance(v, str) and bool(padrao.fullmatch(v))) == (op == "=")


def _marcadas(pares):
    if len(pares) < 2 or len(pares) % 2:
        raise IndexError
    ok = None
    for f, c in zip(pares[::2], pares[1::2]):
        if not isinstance(f, _Faixa):
            raise ErroPlanilha("#VALOR!")
        t, v = _criterio(c), f.plana()
        if ok is not None and len(ok) != len(v):
            raise ErroPlanilha("#VALOR!")
        ok = [t(x) and (ok is None or ok[i]) for i, x in enumerate(v)]
    return ok


def _media(v):
    if not v:
        raise ErroPlanilha("#DIV/0!")
    return sum(v) / len(v)


def _igual(a, b):
    if isinstance(a, str) or isinstance(b, str):
        return isinstance(a, str) and isinstance(b, str) and a.lower() == b.lower()
    return a is not None and b is not None and _num(a) == _num(b)


_AGREGA = ("SOMA", "MÉDIA", "MED", "MÍNIMO", "MÁXIMO", "MULT")


def _comparavel(k, x):
    return k is not None and isinstance(k, str) == isinstance(x, str)


def _ordem(v):
    return v.lower() if isinstance(v, str) else _num(v)


def _perto(chaves, x, modo):
    """Posição do igual; com -1, do maior que não chega a x; com 1, do menor que passa de x."""
    achou = None
    for i, k in enumerate(chaves):
        if _igual(k, x):
            return i
        if modo and _comparavel(k, x) and (_ordem(k) - _ordem(x) if not isinstance(x, str) else (_ordem(k) > _ordem(x)) - (_ordem(k) < _ordem(x))) * modo > 0:
            if achou is None or ((_ordem(k) > _ordem(chaves[achou])) if modo < 0 else (_ordem(k) < _ordem(chaves[achou]))):
                achou = i
    return achou


def _chama(nome, a):
    if nome in _AGREGA:
        if not a:
            raise IndexError
        v = _numeros(a)
        if nome == "SOMA":
            return sum(v)
        if nome == "MÉDIA":
            return _media(v)
        if nome == "MULT":
            return math.prod(v) if v else 0
        if nome == "MED":
            if not v:
                raise ErroPlanilha("#NÚM!")
            return statistics.median(v)
        return (min if nome == "MÍNIMO" else max)(v or [0])
    if nome == "CONT.NÚM":
        return sum(1 for v in _plano(a) if _numero(v))
    if nome == "CONT.VALORES":
        return sum(1 for v in _plano(a) if v is not None)
    if nome == "CONTAR.VAZIO":
        return sum(1 for v in _plano(a) if v in (None, ""))
    if nome in ("CONT.SE", "CONT.SES"):
        return sum(_marcadas(a))
    if nome in ("SOMASES", "MÉDIASES", "SOMASE", "MÉDIASE"):
        if nome.endswith("SES"):
            alvo, ok = a[0], _marcadas(a[1:])
        else:
            alvo, ok = (a[2] if len(a) > 2 else a[0]), _marcadas(a[:2])
        if not isinstance(alvo, _Faixa) or len(alvo.plana()) != len(ok):
            raise ErroPlanilha("#VALOR!")
        v = _numeros([_Faixa([[x for x, m in zip(alvo.plana(), ok) if m]])])
        return sum(v) if nome[0] == "S" else _media(v)
    if nome in ("E", "OU"):
        v = [bool(_num(x)) for x in _plano(a) if x is not None and not isinstance(x, str)]
        return all(v) if nome == "E" else any(v)
    if nome == "NÃO":
        return not _num(a[0])
    if nome == "ARRED":
        return _arred(_num(a[0]), int(_num(a[1])) if len(a) > 1 else 0)
    if nome == "INT":
        return math.floor(_num(a[0]))
    if nome == "ABS":
        return abs(_num(a[0]))
    if nome == "ÉCÉL.VAZIA":
        return a[0] is None
    if nome == "PROCX":
        chaves, volta = a[1].plana(), a[2].plana()
        if len(chaves) != len(volta):
            raise ErroPlanilha("#VALOR!")
        modo, pares = (int(_num(x)) for x in (*a[4:6], *(None, None)[len(a[4:6]) :]))
        if modo not in (-1, 0, 1):
            raise ErroDeEscrita(f"a quinta parte de {_c(nome)} aqui é 0, -1 ou 1")
        achou = _perto(chaves[::-1] if pares < 0 else chaves, a[0], modo)
        if achou is not None:
            v = volta[len(volta) - 1 - achou if pares < 0 else achou]
            return 0 if v is None else v
        if len(a) > 3 and a[3] is not None:
            return a[3]
        raise ErroPlanilha("#N/D")
    if nome == "PROCV":
        c, perto = int(_num(a[2])), (len(a) < 4 or bool(_num(a[3])))
        if c < 1 or c > len(a[1][0]):
            raise ErroPlanilha("#REF!")
        achou = None
        for l in a[1]:
            if perto:
                # Busca aproximada: supõe a coluna em ordem e para no primeiro maior.
                if l[0] is not None and isinstance(l[0], str) == isinstance(a[0], str):
                    x, y = (l[0].lower(), a[0].lower()) if isinstance(l[0], str) else (_num(l[0]), _num(a[0]))
                    if x > y:
                        break
                    achou = l
            elif _igual(l[0], a[0]):
                achou = l
                break
        if achou is None:
            raise ErroPlanilha("#N/D")
        return 0 if achou[c - 1] is None else achou[c - 1]
    if nome == "CORRESP":
        # Sem a terceira parte vale 1: supõe a lista em ordem e para no primeiro maior, como o PROCV.
        tipo, achou = (_num(a[2]) if len(a) > 2 else 1), None
        for i, k in enumerate(a[1].plana(), 1):
            if not tipo and _igual(k, a[0]):
                return i
            if tipo and _comparavel(k, a[0]):
                if (_ordem(k) > _ordem(a[0])) if tipo > 0 else (_ordem(k) < _ordem(a[0])):
                    break
                achou = i
        if achou is None:
            raise ErroPlanilha("#N/D")
        return achou
    if nome == "ÍNDICE":
        l, c = int(_num(a[1])), int(_num(a[2])) if len(a) > 2 else 1
        if len(a) == 2 and len(a[0]) == 1:
            l, c = 1, l
        if l < 1 or c < 1 or l > len(a[0]) or c > len(a[0][0]):
            raise ErroPlanilha("#REF!")
        v = a[0][l - 1][c - 1]
        return 0 if v is None else v
    if nome in ("ÚNICO", "COUNTUNIQUE"):
        vistos = []
        for v in _plano(a):
            if not any((v is None and x is None) or _igual(x, v) for x in vistos):
                vistos.append(v)
        if nome == "COUNTUNIQUE":
            return sum(1 for v in vistos if v is not None)
        return _Faixa([[v] for v in vistos])
    if nome == "DATA":
        a, m, d = (int(_num(x)) for x in (a[0], a[1], a[2]))
        a, m = a + (m - 1) // 12, (m - 1) % 12 + 1
        return _dt.date(a, m, 1) + _dt.timedelta(days=d - 1)
    if nome in ("ANO", "MÊS", "DIA", "DIA.DA.SEMANA"):
        d = a[0] if isinstance(a[0], _dt.date) else _ZERO + _dt.timedelta(days=int(_num(a[0])))
        return {"ANO": d.year, "MÊS": d.month, "DIA": d.day, "DIA.DA.SEMANA": d.isoweekday() % 7 + 1}[nome]
    if nome == "ARRUMAR":
        return re.sub(" +", " ", _texto(a[0])).strip(" ")
    if nome == "MAIÚSCULA":
        return _texto(a[0]).upper()
    if nome == "MINÚSCULA":
        return _texto(a[0]).lower()
    if nome == "ESQUERDA":
        return _texto(a[0])[: int(_num(a[1])) if len(a) > 1 else 1]
    if nome == "DIREITA":
        n = int(_num(a[1])) if len(a) > 1 else 1
        return _texto(a[0])[-n:] if n else ""
    if nome == "NÚM.CARACT":
        return len(_texto(a[0]))
    if nome == "SUBSTITUIR":
        return _texto(a[0]).replace(_texto(a[1]), _texto(a[2]))
    if nome == "CONCATENAR":
        return "".join(_texto(v) for v in _plano(a))
    if nome == "TEXTO":
        return _formatar(_num(a[0]), _texto(a[1]))
    if nome == "VALOR":
        return _num(a[0])
    if nome == "SOMARPRODUTO":
        cols = [[_num(v) if _numero(v) else 0 for v in f.plana()] for f in a]
        if len({len(c) for c in cols}) != 1:
            raise ErroPlanilha("#VALOR!")
        return sum(math.prod(t) for t in zip(*cols))
    raise ErroPlanilha("#NOME?")


class Planilha:
    def __init__(self, abas, aba=None):
        self.abas = {n: dict(c) for n, c in abas.items()}
        self.aba = aba or next(iter(abas))
        self._feito, self._fila = {}, []

    def _dono(self, ref, padrao):
        if "!" not in ref:
            return padrao, ref
        n, ref = ref.rsplit("!", 1)
        for aba in self.abas:
            if aba.lower() == n.strip("'").lower():
                return aba, ref
        raise ErroPlanilha("#REF!")

    def celula(self, end, aba=None):
        aba, end = self._dono(end, aba or self.aba)
        ch = (aba, end.replace("$", ""))
        if ch in self._feito:
            return self._feito[ch]
        if ch in self._fila:
            return "#CIRCULAR!"
        v = self.abas[aba].get(ch[1])
        if isinstance(v, str) and v.startswith("="):
            self._fila.append(ch)
            try:
                v = self.conta(v[1:], aba)
                if isinstance(v, _Faixa):
                    v = v[0][0]
                v = 0 if v is None else v
            except ErroPlanilha as e:
                v = str(e)
            except ZeroDivisionError:
                v = "#DIV/0!"
            except ErroDeEscrita as e:
                if str(e).startswith("em "):
                    raise
                raise ErroDeEscrita(f"em {_c(ch[1])}, {e}") from None
            finally:
                self._fila.pop()
        self._feito[ch] = v
        return v

    def faixa(self, ref, aba):
        aba, ref = self._dono(ref, aba)
        a, b = ref.replace("$", "").split(":")
        ma, mb = re.match(r"([A-Z]+)(\d*)", a), re.match(r"([A-Z]+)(\d*)", b)
        ult = max([int(re.sub(r"\D", "", k)) for k in self.abas[aba]] or [1])
        c1, c2 = sorted((_col(ma[1]), _col(mb[1])))
        l1, l2 = sorted((int(ma[2] or 1), int(mb[2] or ult)))
        return _Faixa([[self.celula(f"{_letra(c)}{l}", aba) for c in range(c1, c2 + 1)] for l in range(l1, l2 + 1)])

    def conta(self, s, aba=None):
        aba, f, p = aba or self.aba, _fichas(s), [0]
        dita = _c("=" + s)

        def ve():
            return f[p[0]] if p[0] < len(f) else (None, None)

        def pega(x=None):
            t = ve()
            if x and t[1] != x:
                raise ErroDeEscrita(f"faltou {_c(x)} em {dita}")
            p[0] += 1
            return t

        def escalar(v):
            if isinstance(v, _Faixa):
                if len(v) == 1 and len(v[0]) == 1:
                    v = v[0][0]
                else:
                    raise ErroPlanilha("#VALOR!")
            if _erro(v):
                raise ErroPlanilha(v)
            return v

        def compara():
            a = junta()
            while ve()[0] == "op" and ve()[1] in ("=", "<>", "<", ">", "<=", ">="):
                op = pega()[1]
                a, b = escalar(a), escalar(junta())
                if a is None:
                    a = "" if isinstance(b, str) else 0
                if b is None:
                    b = "" if isinstance(a, str) else 0
                ta, tb = isinstance(a, str), isinstance(b, str)
                x, y = (a.lower(), b.lower()) if ta and tb else (_num(a), _num(b)) if not ta and not tb else (int(ta), int(tb))
                if isinstance(x, float) and isinstance(y, (int, float)) and math.isclose(x, y, rel_tol=1e-14):
                    x = y
                a = {"=": x == y, "<>": x != y, "<": x < y, ">": x > y, "<=": x <= y, ">=": x >= y}[op]
            return a

        def junta():
            a = soma()
            while ve() == ("op", "&"):
                pega()
                a = _texto(escalar(a)) + _texto(escalar(soma()))
            return a

        def soma():
            a = mult()
            while ve() in (("op", "+"), ("op", "-")):
                op = pega()[1]
                a, b = _num(escalar(a)), _num(escalar(mult()))
                a = a + b if op == "+" else a - b
            return a

        def mult():
            a = pot()
            while ve() in (("op", "*"), ("op", "/")):
                op = pega()[1]
                a, b = _num(escalar(a)), _num(escalar(pot()))
                a = a * b if op == "*" else a / b
            return a

        def pot():
            a = sinal()
            while ve() == ("op", "^"):
                pega()
                a = _num(escalar(a)) ** _num(escalar(sinal()))
            return a

        def sinal():
            if ve() in (("op", "-"), ("op", "+")):
                op = pega()[1]
                v = _num(escalar(sinal()))
                return -v if op == "-" else v
            v = atomo()
            while ve() == ("op", "%"):
                pega()
                v = _num(escalar(v)) / 100
            return v

        def funcao(bruto):
            n = _ALIAS.get(_simples(bruto))
            pega("(")

            def pula():
                prof = 0
                while p[0] < len(f):
                    t = ve()[1] if ve()[0] == "op" else None
                    if prof == 0 and t in (";", ")"):
                        return
                    prof += {"(": 1, ")": -1}.get(t, 0)
                    p[0] += 1

            if n is None:
                raise ErroPlanilha("#NOME?")
            faltou = ErroDeEscrita(f"a função {_c(n)} pede outra quantidade de partes entre os parênteses em {dita}")
            if n in ("SE", "SEERRO"):
                # Só calcula o lado escolhido.
                partes = []
                while True:
                    i = p[0]
                    pula()
                    partes.append((i, p[0]))
                    if ve()[1] != ";":
                        break
                    pega()
                pega(")")
                if not (2 <= len(partes) <= 3 if n == "SE" else 1 <= len(partes) <= 2):
                    raise faltou
                fim = p[0]

                def faz(i):
                    if i >= len(partes) or partes[i][0] == partes[i][1]:
                        v = None
                    else:
                        p[0] = partes[i][0]
                        v = escalar(compara())
                        if p[0] != partes[i][1]:
                            raise ErroDeEscrita(f"sobrou {_c(ve()[1])} em {dita}")
                    p[0] = fim
                    return v

                if n == "SE":
                    return faz(1) if _num(faz(0)) else (faz(2) if len(partes) > 2 else False)
                try:
                    return faz(0)
                except (ErroPlanilha, ZeroDivisionError):
                    p[0] = fim
                    return faz(1)
            args = []
            while ve() != ("op", ")"):
                if ve() == ("op", ";"):
                    args.append(None)
                    pega()
                    continue
                i, v = p[0], compara()
                # Célula sozinha é referência, como a faixa: vazio e texto ficam de fora da conta.
                if n in _AGREGA and p[0] == i + 1 and f[i][0] == "ref" and not isinstance(v, _Faixa):
                    v = _Faixa([[v]])
                args.append(v)
                if ve() == ("op", ";"):
                    pega()
                    if ve() == ("op", ")"):
                        args.append(None)
                elif ve() != ("op", ")"):
                    sobra = ve()[1]
                    raise ErroDeEscrita(f"faltou fechar o parêntese em {dita}" if sobra is None else f"não entendi {_c(sobra)} em {dita}: as partes se separam com ponto e vírgula")
            pega(")")
            for a in args:
                if _erro(a):
                    raise ErroPlanilha(a)
            try:
                return _chama(n, args)
            except (IndexError, TypeError, AttributeError):
                raise faltou from None

        def atomo():
            k, t = pega()
            if k == "num":
                return float(t.replace(",", ".")) if "," in t else int(t)
            if k == "txt":
                return t[1:-1].replace('""', '"')
            if k == "ref":
                return self.faixa(t, aba) if ":" in t else self.celula(t, aba)
            if k == "col":
                return self.faixa(t, aba)
            if k == "nome":
                if ve() == ("op", "("):
                    return funcao(t)
                if t.upper() in ("VERDADEIRO", "FALSO", "TRUE", "FALSE"):
                    return t.upper() in ("VERDADEIRO", "TRUE")
                raise ErroPlanilha("#NOME?")
            if t == "(":
                v = compara()
                pega(")")
                return v
            raise ErroDeEscrita(f"a fórmula {dita} parou no meio" if t is None else f"não esperava {_c(t)} neste ponto de {dita}" + (f"; falta o que comparar antes do sinal ou, se for um critério, as aspas em volta, como {_c(chr(34) + '>7' + chr(34))}" if t in ("<", ">", "<=", ">=", "<>") else ""))

        v = compara()
        if p[0] < len(f):
            raise ErroDeEscrita(f"sobrou {_c(ve()[1])} em {dita}")
        return v


def _desloca(formula, dl, dc):
    """O que acontece ao arrastar: anda tudo o que não está preso com $."""

    def anda(m):
        aba, pc, c, pl, l = m[1] or "", m[2], m[3].upper(), m[4], m[5]
        c2 = c if pc else _letra(_col(c) + dc)
        l2 = l if pl else str(int(l) + dl)
        return f"{aba}{pc}{c2}{pl}{l2}"

    pad = r"((?:'[^']+'|[^\W\d]\w*)!)?(\$?)\b([A-Za-z]{1,2})(\$?)(\d+)\b(?![(!])"
    partes = re.split(r'("(?:[^"]|"")*")', formula)
    return "".join(x if i % 2 else re.sub(pad, anda, x) for i, x in enumerate(partes))


_atual = {}
_LINHA = re.compile(
    r"(?:(?P<aba>'[^']+'|\w+)!)?(?P<c>[A-Za-z]{1,2}[1-9]\d*)\s*(?:até|ate|a|:)?\s*(?P<ate>[A-Za-z]{1,2}[1-9]\d*)?\s*(?::|(?==))\s*(?P<v>.*)",
    re.I,
)


def _aplica(texto, abas, aba=None):
    p = Planilha(abas, aba)
    for n, l in enumerate(_limpo(texto).split("\n"), 1):
        l = l.strip()
        if not l or l.startswith("#"):
            continue
        m = _LINHA.fullmatch(l)
        if not m:
            raise ErroDeEscrita(f"linha {n}: escreva o endereço, dois-pontos e o conteúdo, como {_c('D2: =B2*C2')}")
        v = m["v"].strip()
        if not v:
            continue
        if not v.startswith("="):
            try:
                v = _num(v)
            except ErroPlanilha:
                pass
        elif '"' not in v:
            v = re.sub("[“”]", '"', v)
        try:
            onde = p._dono(f"{m['aba'] or p.aba}!", None)[0]
        except ErroPlanilha:
            raise ErroDeEscrita(f"linha {n}: não existe a aba {_c(m['aba'])}; existem: {', '.join(p.abas)}") from None
        ini, fim = m["c"].upper(), (m["ate"] or m["c"]).upper()
        a, b = re.match(r"([A-Z]+)(\d+)", ini), re.match(r"([A-Z]+)(\d+)", fim)
        if int(b[2]) < int(a[2]) or _col(b[1]) < _col(a[1]):
            raise ErroDeEscrita(f"linha {n}: o arraste vai de cima para baixo ou da esquerda para a direita; {_c(fim)} vem antes de {_c(ini)}")
        for i in range(int(b[2]) - int(a[2]) + 1):
            for j in range(_col(b[1]) - _col(a[1]) + 1):
                x = _desloca(v, i, j) if isinstance(v, str) and v.startswith("=") else v
                p.abas[onde][f"{_letra(_col(a[1]) + j)}{int(a[2]) + i}"] = x
    return p


def grade(p, aba=None):
    """A aba como tabela de texto. Célula comprida sai cortada e aparece inteira embaixo."""
    aba = aba or p.aba
    c = p.abas[aba]
    cols = range(1, max([_col(re.match("[A-Z]+", k)[0]) for k in c] or [1]) + 1)
    lins = range(1, max([int(re.sub(r"\D", "", k)) for k in c] or [1]) + 1)
    t, longas = [[""] + [_letra(x) for x in cols]], []
    for l in lins:
        linha = [str(l)]
        for x in cols:
            s = mostrar(p.celula(f"{_letra(x)}{l}", aba))
            if len(s) > 32:
                longas.append(f"{_letra(x)}{l}: {s}")
                s = s[:20] + "…"
            linha.append(s)
        t.append(linha)
    larg = [max(len(l[i]) for l in t) for i in range(len(t[0]))]
    if sum(larg) + 3 * len(larg) - 3 <= 56:
        partes = [[*range(1, len(larg))]]
    else:
        # Larga demais para a tela: continua embaixo, como folha impressa, sem as colunas vazias.
        partes, soma = [[]], larg[0]
        for i in (i for i in range(1, len(larg)) if any(l[i] for l in t[1:])):
            if partes[-1] and soma + 3 + larg[i] > 56:
                partes.append([])
                soma = larg[0]
            partes[-1].append(i)
            soma += 3 + larg[i]
    out = []
    for q in partes:
        n = max([k for k, l in enumerate(t) if q is partes[0] or any(l[i] for i in q)], default=0)
        out.append("\n".join(" | ".join(l[i].ljust(larg[i]) for i in [0, *q]).rstrip() for l in t[: n + 1]))
    return "\n\n".join(out) + "".join("\n" + x for x in longas)


def planilha(texto):
    """Escreve as fórmulas da pessoa sobre a planilha do exercício e mostra o resultado."""
    _atual["texto"] = texto
    p = _atual["plan"] = _aplica(texto, ABAS)
    print(grade(p))


def valor(end, muda=None):
    """Para o teste: o valor de uma célula, com outros dados se muda disser quais."""
    if not muda:
        v = _atual["plan"].celula(end)
    else:
        abas = copy.deepcopy(ABAS)
        for k, x in muda.items():
            aba, c = k.split("!") if "!" in k else (next(iter(abas)), k)
            abas[aba][c] = x
        v = _aplica(_atual["texto"], abas).celula(end)
    if isinstance(v, float):
        v = round(v, 4)
        return int(v) if v == int(v) else v  # 15 e 15,0 são o mesmo resultado na planilha
    return v


def ver(ends, muda=None):
    """Para o teste: várias células numa frase que se lê, com texto entre aspas curvas."""
    out = []
    for e in ends.split():
        v = valor(e, muda)
        out.append(f"{e} vazia" if v is None else f"{e} = “{v}”" if isinstance(v, str) and not _erro(v) else f"{e} = {mostrar(v)}")
    return "; ".join(out)


def fracoes(ends, certas, muda=None):
    """Como ver, para parte de um todo: 0,1 e 10 (de 10%) valem o mesmo, se todas vierem assim."""
    v = [valor(e, muda) for e in ends.split()]
    if all(_numero(x) and abs(x - 100 * c) < 1e-3 for x, c in zip(v, certas)):
        return "; ".join(f"{e} = {mostrar(float(c))}" for e, c in zip(ends.split(), certas))
    return ver(ends, muda)


def tabela(cab, *linhas):
    """Monta as células de uma aba a partir de uma lista."""
    return {f"{_letra(j)}{i}": v for i, l in enumerate([cab, *linhas], 1) for j, v in enumerate(l, 1) if v is not None}


# ---------------------------------------------------------------- campos: ficha, tabela dinâmica e arquivo
def _campos(texto, conhecidos):
    """Linhas "campo: valor". O nome do campo vale sem acento e com maiúscula."""
    nomes, out = {_simples(k): k for k in conhecidos}, {}
    for n, l in enumerate(_limpo(texto).split("\n"), 1):
        if not l.strip():
            continue
        k, sep, v = l.partition(":")
        k = nomes.get(_simples(k))
        if not sep or not k:
            raise ErroDeEscrita(f"linha {n}: use um destes campos, seguido de dois-pontos: {', '.join(conhecidos)}")
        if k in out:
            raise ErroDeEscrita(f"linha {n}: o campo {_c(k)} já foi preenchido antes")
        out[k] = v.strip()
    return out


_RESUMOS = {
    "contar": len,
    "somar": sum,
    "media": lambda v: sum(v) / len(v) if v else None,
    "mediana": lambda v: statistics.median(v) if v else None,
    "maior": lambda v: max(v) if v else None,
    "menor": lambda v: min(v) if v else None,
}


def _resumir(texto, dados):
    c = _campos(texto, ("linhas", "colunas", "valores", "filtro"))
    nomes = {_simples(k): k for k in dados[0]}

    def coluna(x):
        if _simples(x) not in nomes:
            raise ErroDeEscrita(f"a coluna {_c(x)} não existe; existem: {', '.join(nomes.values())}")
        return nomes[_simples(x)]

    filtros = []
    for f in filter(None, (x.strip() for x in c.get("filtro", "").split(" e "))):
        m = re.fullmatch(r"(.+?)\s*(<>|!=|>=|<=|=|>|<)\s*(.*)", f)
        if not m:
            raise ErroDeEscrita(f"filtro {_c(f)}: escreva coluna, sinal e valor, como {_c('casa = Centro')}")
        k, alvos = coluna(m[1]), re.split(r"\s+ou\s+", m[3], flags=re.I)
        for i, x in enumerate(alvos):
            outra = re.fullmatch(r"(.+?)\s*=\s*(.*)", x)
            if i and (m[2] != "=" or (outra and coluna(outra[1]) != k)):
                raise ErroDeEscrita(f"filtro {_c(f)}: {_c('ou')} só junta valores da mesma coluna, como {_c('casa = Centro ou Barra')}")
            alvos[i] = (outra[2] if i and outra else x).strip('"“” ')
        filtros.append((k, m[2].replace("!=", "<>"), alvos))

    def passa(l):
        return all(any(serve(k, op, alvo, l[k]) for alvo in alvos) for k, op, alvos in filtros)

    def serve(k, op, alvo, v):
        if alvo.lower() in ("vazio", "") or v is None:
            return (v is None) == (op == "=") if alvo.lower() in ("vazio", "") else op == "<>"
        a, b = str(v).lower(), alvo.lower()
        if isinstance(v, (int, float)):
            try:
                a, b = v, float(alvo.replace(",", "."))
            except ValueError:
                raise ErroDeEscrita(f"filtro: a coluna {_c(k)} tem números, e {_c(alvo)} não é um") from None
        return {"=": a == b, "<>": a != b, "<": a < b, ">": a > b, "<=": a <= b, ">=": a >= b}[op]

    # Na planilha se marca o valor numa lista; aqui, valor que não existe avisa em vez de zerar a conta.
    for k, op, alvos in filtros if dados is DADOS else ():
        tem = sorted({l[k] for l in dados if isinstance(l[k], str)})
        for alvo in alvos:
            if op in ("=", "<>") and tem and alvo.lower() not in ("vazio", "", *(x.lower() for x in tem)):
                raise ErroDeEscrita(f"filtro: a coluna {_c(k)} não tem {_c(alvo)}; tem: {', '.join(tem)}")

    m = re.fullmatch(r"(\S+)\s+(?:d[eao]s?\s+)?(.+?)(\s+sem\s+repeti(?:r|ção|cao))?", c.get("valores", "").strip(), re.I)
    conta = {"contagem": "contar", "soma": "somar"}.get(_simples(m[1]), _simples(m[1])) if m else None
    if conta not in _RESUMOS:
        raise ErroDeEscrita(f"em {_c('valores')}, diga a conta e a coluna, como {_c('somar dias')} ou {_c('contar sócio sem repetir')}")
    col, unico = coluna(m[2]), bool(m[3])

    def resume(ls):
        v = [l[col] for l in ls if l[col] is not None]
        if unico:
            v = list(dict.fromkeys(v))
        if conta != "contar" and any(isinstance(x, str) for x in v):
            raise ErroDeEscrita(f"a coluna {_c(col)} é texto; com ela só dá para {_c('contar')}")
        r = _RESUMOS[conta](v)
        return round(r, 4) if isinstance(r, float) else r

    ls = [l for l in dados if passa(l)]
    lin = coluna(c["linhas"]) if c.get("linhas") else None
    cl = coluna(c["colunas"]) if c.get("colunas") else None

    def eixo(k):
        return sorted({l[k] for l in ls}, key=lambda x: (x is None, str(x))) if k else [None]

    out = {}
    for a in eixo(lin):
        for b in eixo(cl):
            grupo = [l for l in ls if (not lin or l[lin] == a) and (not cl or l[cl] == b)]
            chave = tuple("(vazio)" if x is None else x for x, k in ((a, lin), (b, cl)) if k)
            out[chave[0] if len(chave) == 1 else chave] = resume(grupo)
    if lin or cl:
        out["total"] = resume(ls)
    return out


def dinamica(texto):
    _atual["dinamica"] = texto
    for k, v in _resumir(texto, DADOS).items():
        nome = " / ".join(map(str, k)) if isinstance(k, tuple) else k
        print(f"{nome or 'resultado'}: {mostrar(v) or '(nada)'}")


def resumo(mais=(), so=None):
    """Para o teste: o resumo da pessoa, com linhas a mais ou só com as dadas."""
    return _resumir(_atual["dinamica"], list(so) if so is not None else list(DADOS) + list(mais))


# ---------------------------------------------------------------- abrir arquivo de texto
_NOMES = {
    "codificação": {"utf-8": "utf-8-sig", "utf8": "utf-8-sig", "utf 8": "utf-8-sig", "windows-1252": "cp1252", "windows 1252": "cp1252", "windows1252": "cp1252", "cp1252": "cp1252", "ansi": "cp1252", "iso-8859-1": "latin-1", "latin1": "latin-1", "latin-1": "latin-1"},
    "separador": {";": ";", "ponto e virgula": ";", "ponto-e-virgula": ";", ",": ",", "virgula": ",", "tabulacao": "\t", "|": "|"},
    "decimal": {"virgula": ",", ",": ",", "ponto": ".", ".": "."},
    "milhar": {"ponto": ".", ".": ".", "virgula": ",", ",": ",", "nenhum": "", "": ""},
    "datas": {"dia/mes/ano": "%d/%m/%Y", "mes/dia/ano": "%m/%d/%Y", "ano-mes-dia": "%Y-%m-%d", "dd/mm/aaaa": "%d/%m/%Y", "mm/dd/aaaa": "%m/%d/%Y", "aaaa-mm-dd": "%Y-%m-%d", "dma": "%d/%m/%Y", "mda": "%m/%d/%Y", "amd": "%Y-%m-%d"},
}
_USE = {
    "codificação": "utf-8, windows-1252 ou latin1",
    "separador": "; ou vírgula, tabulação ou |",
    "decimal": "ponto ou vírgula",
    "milhar": "ponto, vírgula ou nenhum",
    "datas": "dia/mês/ano, mês/dia/ano ou ano-mês-dia",
}


def _abrir(texto, bruto):
    c = _campos(texto, (*_NOMES, "texto"))
    e = {}
    for k, padrao in zip(_NOMES, ("utf-8", ",", "ponto", "nenhum", "ano-mes-dia")):
        e[k] = _NOMES[k].get(_simples(c.get(k) or padrao).strip('"“” '))
        if e[k] is None:
            raise ErroDeEscrita(f"{k}: use {_USE[k]}")
    sep, dec, mil, fmt = e["separador"], e["decimal"], e["milhar"], e["datas"]
    if dec == mil:
        raise ErroDeEscrita("decimal e milhar não podem ser o mesmo sinal")
    try:
        t = bruto.decode(e["codificação"])
    except UnicodeDecodeError:
        t = bruto.decode("utf-8", "replace")
    linhas = [l for l in csv.reader(io.StringIO(t, newline=""), delimiter=sep) if l]
    cab, out = linhas[0], []
    como_texto = {_simples(x) for x in re.split(r"[,;]|\se\s", c.get("texto", "")) if x.strip()}
    sobra = como_texto - {_simples(x) for x in cab}
    if sobra and len(cab) > 1 and "\ufffd" not in t:
        raise ErroDeEscrita(f"texto: a coluna {_c(sorted(sobra)[0])} não existe; existem: {', '.join(cab)}")
    num = re.compile(rf"-?(\d{{1,3}}({re.escape(mil)}\d{{3}})+|\d+)({re.escape(dec)}\d+)?" if mil else rf"-?\d+({re.escape(dec)}\d+)?")
    for l in linhas[1:]:
        d = {}
        for k, v in zip(cab, l):
            if _simples(k) in como_texto:
                pass
            elif v == "":
                v = None
            elif num.fullmatch(v):
                v = v.replace(mil, "") if mil else v
                v = float(v.replace(dec, ".")) if dec in v else int(v)
            else:
                try:
                    v = _dt.datetime.strptime(v, fmt).date()
                except ValueError:
                    pass
            d[k] = v
        out.append(d)
    return out


def importar(texto):
    _atual["importar"] = texto
    t = _atual["tabela"] = _abrir(texto, ARQUIVO)
    print(" | ".join(t[0]))
    for l in t:
        print(" | ".join("(vazio)" if v is None else v.isoformat() if isinstance(v, _dt.date) else repr(v) for v in l.values()))


def lido(bruto=None):
    """Para o teste: a tabela lida, com o arquivo do exercício ou com outro."""
    t = _abrir(_atual["importar"], bruto) if bruto is not None else _atual["tabela"]
    return [[v.isoformat() if isinstance(v, _dt.date) else v for v in l.values()] for l in t]
`;

/** O `setup` do exercício: a peça e, depois, os dados em Python. */
export const comDados = (dados: string) => `${PLANILHA}\n${dados}`;

/** O que a pessoa vê e escreve no editor. */
export const formulas = (linhas: string) => `planilha("""\n${linhas}\n""")\n`;
export const campos = (linhas: string) => `dinamica("""\n${linhas}\n""")\n`;
export const escolhas = (linhas: string) => `importar("""\n${linhas}\n""")\n`;
