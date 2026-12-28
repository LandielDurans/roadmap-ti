// O leitor de YAML das aulas de DevOps, em Python puro: o Python do site só tem a biblioteca padrão,
// e nela não há leitor de YAML. É conteúdo, e não motor: vai no `setup` dos exercícios.
//
//   setup: LER_YAML             ler_yaml, ler_yaml_antigo e mostrar
//   setup: CONFERIR_ESQUEMA     conferir_esquema(esquema_em_json, dado)
//
// ler_yaml(texto)          regra da YAML 1.2, a mesma do `yq`: `no` é texto e `010` é dez
// ler_yaml_antigo(texto)   regra da 1.1, a do PyYAML: `no` é falso, `010` é oito, `12:30` é 750
// mostrar(texto)           escreve caminho, valor e tipo, e avisa onde o leitor antigo discorda
//
// Lê pares, listas, grupos por recuo ou numa linha só ([a, b] e {a: 1}), aspas, comentário e textos
// de várias linhas com `|`, `>`, `|-` e `>-`. O que não lê vira ErroDeYaml com a linha e o motivo,
// nunca um valor trocado: apelido (& e *), tipo (!), junção (<<), mais de um documento, colchete ou
// aspas em várias linhas, texto solto continuado embaixo, linha mais recuada dentro de `>`, data com
// hora no leitor antigo. Recusa de propósito o que muitos leitores aceitam: nome repetido, tabulação
// e um arquivo que é só um texto.
//
// Comparado em 2026-12-28 com PyYAML 6.0.5 (1.1), ruamel.yaml 0.19.1 e yq 4.4.5 (1.2): 98 valores,
// 39 documentos, 51 arquivos ruins e 50 mil textos sorteados. A lista que ficou está em
// yaml.test.ts. O ruamel lê `1_000`, `0b101` e datas como número e data mesmo na 1.2; aqui vale o
// `yq`, que os deixa como texto, porque é ele que a aula ensina.
export const LER_YAML = String.raw`import datetime as _dt
import re as _re


class ErroDeYaml(ValueError):
    pass


def _erro(n, texto):
    raise ErroDeYaml(f"linha {n}: {texto}")


# Valor solto, na regra nova (YAML 1.2) e na antiga (1.1, como o PyYAML).
_SIM_NAO = _re.compile(r"(true|True|TRUE|false|False|FALSE)$")
_SIM_NAO_ANTIGO = _re.compile(
    r"(yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$"
)
_NADA = _re.compile(r"(null|Null|NULL|~|)$")
_INFINITO = _re.compile(r"[-+]?\.(inf|Inf|INF)$")
_NAO_NUMERO = _re.compile(r"\.(nan|NaN|NAN)$")


def _novo(t, n):
    if _NADA.match(t):
        return None
    if _SIM_NAO.match(t):
        return t.lower() == "true"
    if _re.match(r"[-+]?[0-9]+$", t):
        return int(t)
    if _re.match(r"0o[0-7]+$", t):
        return int(t[2:], 8)
    if _re.match(r"0x[0-9a-fA-F]+$", t):
        return int(t[2:], 16)
    if _re.match(r"[-+]?(\.[0-9]+|[0-9]+(\.[0-9]*)?)([eE][-+]?[0-9]+)?$", t):
        return float(t)
    if _INFINITO.match(t):
        return float(t.replace(".", ""))
    if _NAO_NUMERO.match(t):
        return float("nan")
    return t


def _antigo(t, n):
    if _NADA.match(t):
        return None
    if _SIM_NAO_ANTIGO.match(t):
        return t.lower() in ("yes", "true", "on")
    sinal = -1 if t[:1] == "-" else 1
    corpo = t[1:] if t[:1] in ("-", "+") else t
    limpo = corpo.replace("_", "")
    if _re.match(r"0b[01_]+$", corpo) and limpo != "0b":
        return sinal * int(limpo[2:], 2)
    if _re.match(r"0x[0-9a-fA-F_]+$", corpo) and limpo != "0x":
        return sinal * int(limpo[2:], 16)
    if _re.match(r"0[0-7_]+$", corpo):
        return sinal * int(limpo, 8)
    if _re.match(r"(0|[1-9][0-9_]*)$", corpo):
        return sinal * int(limpo)
    if _re.match(r"[1-9][0-9_]*(:[0-5]?[0-9])+$", corpo):
        total = 0
        for parte in limpo.split(":"):
            total = total * 60 + int(parte)
        return sinal * total
    if _re.match(r"[0-9][0-9_]*(:[0-5]?[0-9])+\.[0-9_]*$", corpo):
        _erro(n, f"o leitor antigo faria uma conta com {t}; ponha entre aspas")
    if _re.match(r"[0-9][0-9_]*\.[0-9_]*([eE][-+][0-9]+)?$", corpo):
        return sinal * float(limpo)
    if _re.match(r"\.[0-9][0-9_]*([eE][-+][0-9]+)?$", t):
        return float(limpo)
    if _INFINITO.match(t):
        return float(t.replace(".", ""))
    if _NAO_NUMERO.match(t):
        return float("nan")
    if _re.match(r"[0-9]{4}-[0-9]{2}-[0-9]{2}$", t):
        try:
            return _dt.date.fromisoformat(t)
        except ValueError:
            _erro(n, f"o leitor antigo tenta ler {t} como data, e ela não existe")
    if _re.match(r"[0-9]{4}-[0-9]{1,2}-[0-9]{1,2}([Tt]|[ \t]+)[0-9]{1,2}:[0-9]{2}:[0-9]{2}", t):
        _erro(n, f"o leitor antigo tenta ler {t} como data com hora; ponha entre aspas")
    return t


_FUGAS = {"n": "\n", "t": "\t", "r": "\r", "0": "\0", '"': '"', "\\": "\\", "/": "/"}


class _Leitor:
    def __init__(self, texto, solto):
        texto = texto.replace("\r\n", "\n").replace("\r", "\n")
        if texto[:1] == "\ufeff":
            texto = texto[1:]
        self.linhas = texto.split("\n")
        for i, linha in enumerate(self.linhas):
            # Para o Python é espaço; para a YAML é letra. Vem em texto colado e com AltGr+espaço.
            if _re.search(r"[^\S \t]", linha):
                _erro(i + 1, "há um espaço especial, que não é o da barra; apague-o e digite de novo")
        self.solto = solto

    # --- andar pelas linhas ---
    def recuo(self, i):
        s = self.linhas[i]
        tira = s.lstrip(" \t")
        if "\t" in s[: len(s) - len(tira)]:
            _erro(i + 1, "há tabulação no recuo; use espaços")
        return len(s) - len(tira)

    def proxima(self, i):
        while i < len(self.linhas):
            s = self.linhas[i].strip()
            if s and not s.startswith("#"):
                return i
            self.recuo(i)
            i += 1
        return i

    def tudo(self):
        i = self.proxima(0)
        if i < len(self.linhas) and self.linhas[i][:1] == "%":
            _erro(i + 1, "linha de diretiva, com %, não é lida aqui")
        if i < len(self.linhas) and _re.match(r"---(\s+#.*|\s*)$", self.linhas[i]):
            i = self.proxima(i + 1)
        for j in range(i, len(self.linhas)):
            if _re.match(r"(---|\.\.\.)(\s|$)", self.linhas[j]):
                _erro(j + 1, "aqui começa outro documento, e este leitor só lê um por vez")
        if i >= len(self.linhas):
            return None
        rec = self.recuo(i)
        t = self.linhas[i][rec:]
        if not self.traco(i, rec) and t[0] not in "[{" and self.chave(t, i + 1) is None:
            _erro(i + 1, "faltou o par nome: valor, com espaço depois dos dois-pontos")
        valor, j = self.no(i, rec)
        if j < len(self.linhas):
            self.recuo(j)
            _erro(j + 1, "o recuo desta linha não combina com o das de cima")
        return valor

    # --- estrutura ---
    def traco(self, i, rec):
        t = self.linhas[i][rec:]
        return t[:2] in ("- ", "-\t") or t.strip() == "-"

    def no(self, i, rec):
        t = self.linhas[i][rec:]
        if self.traco(i, rec):
            return self.lista(i, rec)
        if t[0] not in "[{" and self.chave(t, i + 1) is not None:
            return self.mapa(i, rec)
        return self.valor(t, i + 1), self.proxima(i + 1)

    def lista(self, i, rec):
        itens = []
        while i < len(self.linhas) and self.recuo(i) == rec and self.traco(i, rec):
            resto = self.linhas[i][rec + 1 :]
            limpo = resto.strip()
            if limpo == "" or limpo.startswith("#"):
                j = self.proxima(i + 1)
                if j < len(self.linhas) and self.recuo(j) > rec:
                    v, i = self.no(j, self.recuo(j))
                else:
                    v, i = None, j
            elif limpo[0] in "|>":
                v, i = self.bloco_de_texto(i, limpo, rec)
            else:
                self.linhas[i] = " " * (rec + 1) + resto
                v, i = self.no(i, self.recuo(i))
            itens.append(v)
        self.nada_mais_fundo(i, rec)
        return itens, i

    def mapa(self, i, rec):
        pares, onde = {}, {}
        while i < len(self.linhas) and self.recuo(i) == rec:
            n = i + 1
            t = self.linhas[i][rec:]
            if self.traco(i, rec):
                _erro(n, "apareceu um traço de lista no meio dos pares; confira o recuo")
            achou = None if t[0] in "[{" else self.chave(t, n)
            if achou is None:
                _erro(n, "faltou o par nome: valor, com espaço depois dos dois-pontos")
            nome, resto = achou
            if nome in onde:
                _erro(n, f"o nome {nome} já apareceu na linha {onde[nome]}")
            onde[nome] = n
            limpo = resto.strip()
            if limpo == "" or limpo.startswith("#"):
                j = self.proxima(i + 1)
                fundo = self.recuo(j) if j < len(self.linhas) else -1
                if fundo > rec or (fundo == rec and self.traco(j, rec)):
                    pares[nome], i = self.no(j, fundo)
                else:
                    pares[nome], i = None, j
            elif limpo[0] in "|>":
                pares[nome], i = self.bloco_de_texto(i, limpo, rec)
            else:
                pares[nome] = self.valor(resto, n)
                i = self.proxima(i + 1)
        self.nada_mais_fundo(i, rec)
        return pares, i

    def nada_mais_fundo(self, i, rec):
        if i < len(self.linhas) and self.recuo(i) > rec:
            _erro(i + 1, "esta linha está recuada, mas a de cima não abriu nada para ela ficar dentro")

    # --- textos de várias linhas ---
    def bloco_de_texto(self, i, cabeca, rec):
        n = i + 1
        m = _re.match(r"([|>])(-?)(\s+#.*)?$", cabeca)
        if not m:
            _erro(n, "depois de | ou > o texto vai nas linhas de baixo; aqui também valem |- e >-")
        i += 1
        corpo, fundo, fim, maior = [], None, i - 1, 0
        while i < len(self.linhas):
            s = self.linhas[i]
            if s.strip(" ") == "":
                corpo.append("")
                if fundo is None:
                    maior = max(maior, len(s))
                elif len(s) > fundo:
                    _erro(i + 1, "linha só com espaços no meio do texto; deixe-a vazia")
                i += 1
                continue
            r = self.recuo(i)
            if r <= rec:
                break
            if fundo is None:
                fundo = r
                if maior > r:
                    _erro(i + 1, "há acima uma linha vazia com mais espaços que esta")
            if r < fundo:
                _erro(i + 1, "esta linha do texto está menos recuada que a primeira")
            if m[1] == ">" and r > fundo:
                _erro(i + 1, "linha mais recuada dentro de > não é lida aqui; use |")
            corpo.append(s[fundo:])
            fim = i
            i += 1
        while corpo and corpo[-1].strip(" ") == "":
            corpo.pop()
        i = self.proxima(i)
        if not corpo:
            return "", i
        if m[1] == "|":
            texto = "\n".join(corpo)
        else:
            texto, vazias, comecou = "", 0, False
            for linha in corpo:
                if linha == "":
                    vazias += 1
                    continue
                if not comecou:
                    texto = "\n" * vazias + linha
                else:
                    texto += ("\n" * vazias or " ") + linha
                vazias, comecou = 0, True
        tem_quebra = fim < len(self.linhas) - 1
        return texto + ("\n" if m[2] == "" and tem_quebra else ""), i

    # --- uma linha ---
    def chave(self, t, n):
        """(nome, resto da linha) ou None quando a linha não é um par."""
        if t[0] in "\"'":
            try:
                nome, p = self.aspas(t, 0, n)
            except ErroDeYaml:
                return None
            resto = t[p:].lstrip(" ")
            if resto[:1] == ":" and resto[1:2] in ("", " ", "\t"):
                return nome, self.sem_tab(resto[1:], n)
            return None
        m = _re.search(r":(?=\s|$)", t)
        cerca = _re.search(r"\s#", t)
        if not m or (cerca and cerca.start() < m.start()):
            return None
        if t[: m.start()].strip() == "<<":
            _erro(n, "a junção com << não é lida aqui")
        nome = self.resolver(t[: m.start()].strip(), n)
        if nome is None:
            _erro(n, "faltou o nome antes dos dois-pontos")
        return nome, self.sem_tab(t[m.end() :], n)

    def sem_tab(self, resto, n):
        if resto[:1] == "\t" or resto.lstrip(" ")[:1] == "\t":
            _erro(n, "há tabulação depois dos dois-pontos; use espaço")
        return resto

    def valor(self, t, n):
        t = t.strip()
        if t[0] in "\"'":
            v, p = self.aspas(t, 0, n)
            self.fim(t[p:], n, "depois das aspas que fecham")
            return v
        if t[0] in "[{":
            v, p = self.em_linha(t, 0, n)
            self.fim(t[p:], n, "depois do fechamento")
            return v
        cerca = _re.search(r"\s#", t)
        return self.resolver((t[: cerca.start()] if cerca else t).strip(), n)

    def fim(self, resto, n, onde):
        if resto.strip() and not _re.match(r"\s+#", resto):
            _erro(n, f"sobrou texto {onde}: {resto.strip()}")

    def resolver(self, t, n):
        if t == "":
            return None
        c = t[0]
        if c == "&" or c == "*":
            _erro(n, "apelido com & ou * não é lido aqui")
        if c == "!":
            _erro(n, "tipo escrito com ! não é lido aqui")
        if c in "@%" or c == chr(96):
            _erro(n, f"um valor não pode começar com {c}; ponha entre aspas")
        if c in ",]}|>":
            _erro(n, f"não entendi o {c} neste lugar")
        if c in "-?" and (t == c or t[1:2] in (" ", "\t")):
            _erro(n, f"não entendi o {c} neste lugar")
        if _re.search(r":(\s|$)", t):
            _erro(n, "dois-pontos seguidos de espaço no meio do valor; ponha entre aspas")
        if t in ("=", "<<"):
            _erro(n, f"{t} sozinho tem sentido especial; ponha entre aspas")
        if "\t" in t:
            _erro(n, "há tabulação no meio do valor; ponha entre aspas")
        return self.solto(t, n)

    def aspas(self, t, p, n):
        q, saida, p = t[p], "", p + 1
        while p < len(t):
            c = t[p]
            if q == "'" and t[p : p + 2] == "''":
                saida, p = saida + "'", p + 2
            elif c == q:
                return saida, p + 1
            elif q == '"' and c == "\\":
                f = t[p + 1 : p + 2]
                if f == "u" and _re.match(r"[0-9a-fA-F]{4}", t[p + 2 : p + 6]):
                    codigo = int(t[p + 2 : p + 6], 16)
                    if 0xD800 <= codigo <= 0xDFFF:
                        _erro(n, "este código de letra vem em par e não é lido aqui")
                    saida, p = saida + chr(codigo), p + 6
                elif f in _FUGAS and f:
                    saida, p = saida + _FUGAS[f], p + 2
                else:
                    _erro(n, f"não conheço \\{f} entre aspas duplas; use aspas simples")
            else:
                saida, p = saida + c, p + 1
        _erro(n, "as aspas não fecham nesta linha")

    def em_linha(self, t, p, n):
        """Lista [a, b] ou grupo {a: 1} escritos numa linha só."""

        def pula(p):
            while p < len(t) and t[p] == " ":
                p += 1
            if p >= len(t) or t[p] == "#":
                _erro(n, "colchete ou chave sem fechar; feche na mesma linha")
            return p

        def solto(p):
            ini = p
            while p < len(t) and t[p] not in ",[]{}":
                if t[p] == ":" and (t[p + 1 : p + 2] in ("", " ", ",", "[", "]", "{", "}")):
                    break
                if t[p] == "#" and t[p - 1] == " ":
                    break
                p += 1
            return t[ini:p].strip(), p

        def item(p):
            if t[p] in "[{":
                return self.em_linha(t, p, n)
            if t[p] in "\"'":
                return self.aspas(t, p, n)
            bruto, fim = solto(p)
            if bruto == "":
                _erro(n, f"faltou um valor antes de {t[p]}")
            if bruto[0] in "?:#":
                _erro(n, f"um valor aqui dentro não pode começar com {bruto[0]}; ponha entre aspas")
            return self.resolver(bruto, n), fim

        abre, p = t[p], p + 1
        fecha = "]" if abre == "[" else "}"
        lista, pares = [], {}
        while True:
            p = pula(p)
            if t[p] == fecha:
                return (lista if abre == "[" else pares), p + 1
            if abre == "[":
                v, p = item(p)
                lista.append(v)
            else:
                citado = t[p] in "\"'"
                if t[p] in "[{":
                    _erro(n, "o nome de um par precisa ser um texto simples")
                nome, p = item(p)
                p = pula(p)
                if t[p] != ":" or not (citado or t[p + 1 : p + 2] == " "):
                    _erro(n, "faltou o par nome: valor, com espaço depois dos dois-pontos")
                if nome is None or nome == "<<":
                    _erro(n, "não entendi o nome deste par")
                if nome in pares:
                    _erro(n, f"o nome {nome} já apareceu")
                p = pula(p + 1)
                pares[nome], p = item(p)
            p = pula(p)
            if t[p] == ",":
                p += 1
            elif t[p] != fecha:
                _erro(n, f"esperava uma vírgula ou {fecha}, e veio {t[p]}")


def ler_yaml(texto):
    """Lê como a YAML 1.2: a regra do yq."""
    return _Leitor(texto, _novo).tudo()


def ler_yaml_antigo(texto):
    """Lê como a YAML 1.1: a regra do PyYAML."""
    return _Leitor(texto, _antigo).tudo()


def _folhas(valor, caminho=""):
    if isinstance(valor, dict) and valor:
        for nome, v in valor.items():
            yield from _folhas(v, f"{caminho}.{nome}" if caminho else str(nome))
    elif isinstance(valor, list) and valor:
        for i, v in enumerate(valor):
            yield from _folhas(v, f"{caminho}[{i}]")
    else:
        yield caminho or "(tudo)", valor


def _com_tipo(v):
    if v is None:
        return "null, que é nada"
    if isinstance(v, bool):
        return ("true" if v else "false") + ", verdadeiro ou falso"
    if isinstance(v, (int, float)):
        return f"{v}, número"
    if isinstance(v, str):
        return '"' + v.replace("\n", "\\n") + '", texto'
    if isinstance(v, _dt.date):
        return f"{v.isoformat()}, data"
    return "[], lista vazia" if isinstance(v, list) else "{}, grupo vazio"


def mostrar(texto):
    """Escreve cada valor com o caminho e o tipo, e avisa quando o leitor antigo lê outra coisa."""
    try:
        novas = list(_folhas(ler_yaml(texto)))
    except ErroDeYaml as erro:
        print("recusado:", erro)
        return
    try:
        antigas = list(_folhas(ler_yaml_antigo(texto)))
    except ErroDeYaml as erro:
        antigas = None
        print("o leitor antigo recusa:", erro)
    for i, (caminho, v) in enumerate(novas):
        print(f"{caminho} = {_com_tipo(v)}")
        if antigas and _com_tipo(antigas[i][1]) != _com_tipo(v):
            print(f"    no leitor antigo: {_com_tipo(antigas[i][1])}")
`;

// Um conferidor pequeno de JSON Schema. Entende type, required, properties, additionalProperties,
// minimum, maximum, pattern, enum e items; palavra fora disso é erro, e não regra ignorada.
// Comparado com a biblioteca jsonschema 4.26 em 4.092 pares de esquema e dado, sem diferença.
export const CONFERIR_ESQUEMA = `import json as _json
import re as _re


_ENTENDE = {"type", "required", "properties", "additionalProperties", "minimum", "maximum", "pattern", "enum", "items"}
_IGNORA = {"$schema", "title", "description"}
_TIPOS = {
    "string": lambda v: isinstance(v, str),
    "boolean": lambda v: isinstance(v, bool),
    "null": lambda v: v is None,
    "object": lambda v: isinstance(v, dict),
    "array": lambda v: isinstance(v, list),
    "number": lambda v: isinstance(v, (int, float)) and not isinstance(v, bool),
    "integer": lambda v: not isinstance(v, bool)
    and (isinstance(v, int) or (isinstance(v, float) and v.is_integer())),
}


class ErroDeEsquema(ValueError):
    pass


def _exige(certo, texto):
    if not certo:
        raise ErroDeEsquema(texto)


def _confere_forma(e, onde):
    _exige(isinstance(e, dict), f"{onde}: um esquema é um objeto, entre chaves")
    for palavra in e:
        _exige(palavra in _ENTENDE | _IGNORA, f"{onde}: o conferidor desta página não entende {palavra}")
    if "type" in e:
        _exige(isinstance(e["type"], str) and e["type"] in _TIPOS, f"{onde}: type {e['type']} não existe")
    if "required" in e:
        r = e["required"]
        _exige(isinstance(r, list) and all(isinstance(x, str) for x in r), f"{onde}: required é uma lista de nomes")
    for palavra in ("minimum", "maximum"):
        _exige(palavra not in e or _TIPOS["number"](e[palavra]), f"{onde}: {palavra} é um número, sem aspas")
    _exige("pattern" not in e or isinstance(e["pattern"], str), f"{onde}: pattern é um texto")
    _exige("enum" not in e or isinstance(e["enum"], list), f"{onde}: enum é uma lista")
    _exige(isinstance(e.get("additionalProperties", True), bool), f"{onde}: additionalProperties é true ou false")
    _exige(isinstance(e.get("properties", {}), dict), f"{onde}: properties é um objeto")
    for nome, filho in e.get("properties", {}).items():
        _confere_forma(filho, f"{onde}.{nome}")
    if "items" in e:
        _confere_forma(e["items"], f"{onde}[]")


def _igual(a, b):
    return a == b and isinstance(a, bool) == isinstance(b, bool)


def _falhas(e, v, onde):
    if "type" in e and not _TIPOS[e["type"]](v):
        yield f"{onde}: esperava {e['type']}"
    if "enum" in e and not any(_igual(v, x) for x in e["enum"]):
        yield f"{onde}: valor fora da lista"
    if _TIPOS["number"](v):
        if "minimum" in e and v < e["minimum"]:
            yield f"{onde}: abaixo de {e['minimum']}"
        if "maximum" in e and v > e["maximum"]:
            yield f"{onde}: acima de {e['maximum']}"
    if isinstance(v, str) and "pattern" in e and not _re.search(e["pattern"], v):
        yield f"{onde}: não segue o formato"
    if isinstance(v, dict):
        for nome in e.get("required", []):
            if nome not in v:
                yield f"{onde}: falta {nome}"
        for nome, filho in v.items():
            if nome in e.get("properties", {}):
                yield from _falhas(e["properties"][nome], filho, f"{onde}.{nome}")
            elif not e.get("additionalProperties", True):
                yield f"{onde}: campo desconhecido, {nome}"
    if isinstance(v, list) and "items" in e:
        for i, x in enumerate(v):
            yield from _falhas(e["items"], x, f"{onde}[{i}]")


def conferir_esquema(esquema, dado):
    """Lista de defeitos de dado pelo esquema, um texto em JSON. Lista vazia: passou."""
    try:
        e = _json.loads(esquema)
    except _json.JSONDecodeError as erro:
        raise ErroDeEsquema(f"o esquema não é JSON: linha {erro.lineno}, coluna {erro.colno}") from None
    _confere_forma(e, "arquivo")
    return list(_falhas(e, dado, "arquivo"))
`;
