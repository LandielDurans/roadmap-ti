// Lado Python do motor: executa o programa da pessoa num módulo `__main__` novo a cada vez.
// Recebe e devolve texto simples; a conversa com a plataforma é por `enviar`.
export const PYTHON_HOST = String.raw`
import asyncio, io, json, linecache, os, shutil, sys, time, traceback, types
from asyncio import events as _ev, runners as _runners

ARQUIVO = "programa.py"
MAX_SAIDA = 200_000
PASTA = "/tmp/trabalho"
_avanco = 0.0
_builtins = dict(__builtins__.__dict__ if hasattr(__builtins__, "__dict__") else __builtins__)
_recursao = sys.getrecursionlimit()


class _Saida(io.TextIOBase):
    encoding = "utf-8"
    errors = "strict"

    def __init__(self, enviar):
        self._enviar, self._resto, self._total, self.mudo = enviar, "", 0, False

    def writable(self):
        return True

    def write(self, texto):
        if not isinstance(texto, str):
            raise TypeError(f"write() argument must be str, not {type(texto).__name__}")
        if not self.mudo and self._total <= MAX_SAIDA:
            self._total += len(texto)
            self._resto += texto
            if self._total > MAX_SAIDA:
                self._resto += "\n(saída cortada: texto demais)\n"
            if "\n" in self._resto:
                self.flush()
        return len(texto)

    def flush(self):
        if self._resto:
            self._enviar(self._resto)
            self._resto = ""


# Relógio acelerado: sleep não faz a pessoa esperar, e o tempo medido inclui a espera.
def _acelerar(nome, unidade):
    real = getattr(time, nome)

    def relogio():
        return real() + (int(_avanco * 1e9) if unidade == "ns" else _avanco)

    relogio.__name__ = nome
    setattr(time, nome, relogio)


for _nome in ("time", "monotonic", "perf_counter"):
    _acelerar(_nome, "s")
    _acelerar(_nome + "_ns", "ns")


def sleep(segundos):
    global _avanco
    if segundos < 0:
        raise ValueError("sleep length must be non-negative")
    _avanco += segundos


time.sleep = sleep


class _Seletor:
    def select(self, timeout=None):
        global _avanco
        if timeout is None:
            raise RuntimeError("asyncio: todas as tarefas estão esperando por algo que nunca chega")
        if timeout > 0:
            _avanco += timeout
        return []

    def close(self):
        pass


class _Laco(asyncio.BaseEventLoop):
    """Laço de eventos sem rede, no relógio acelerado: a ordem é sempre a mesma."""

    def __init__(self):
        super().__init__()
        self._selector = _Seletor()

    def time(self):
        return _avanco

    def _process_events(self, eventos):
        pass

    def _write_to_self(self):
        pass


def _run(main, *, debug=None, loop_factory=None):
    antes = _ev._get_running_loop()
    _ev._set_running_loop(None)
    try:
        with _runners.Runner(debug=debug, loop_factory=_Laco) as corredor:
            return corredor.run(main)
    finally:
        _ev._set_running_loop(antes)


asyncio.run = _runners.run = _run


def _so_da_pessoa(te):
    vistos = set()
    while te is not None and id(te) not in vistos:
        vistos.add(id(te))
        if te.stack is not None:
            te.stack = traceback.StackSummary.from_list(
                [q for q in te.stack if q.filename == ARQUIVO]
            )
        _so_da_pessoa(te.__context__) if te.__context__ is not te.__cause__ else None
        te = te.__cause__


def _causa(e):
    """Num grupo de tarefas com uma falha só, quem explica o erro é ela."""
    while isinstance(e, BaseExceptionGroup) and len(e.exceptions) == 1:
        e = e.exceptions[0]
    return e


def _falha(original):
    e = _causa(original)
    tipo = type(e).__name__
    linha = coluna = None
    if isinstance(e, SyntaxError) and e.filename == ARQUIVO:
        linha, coluna = e.lineno, e.offset
        texto = "".join(traceback.format_exception_only(e))
    else:
        for erro in (e, original):
            for quadro, numero in traceback.walk_tb(erro.__traceback__):
                if quadro.f_code.co_filename == ARQUIVO:
                    linha = numero
            if linha is not None:
                break
        te = traceback.TracebackException.from_exception(original, compact=True)
        _so_da_pessoa(te)
        texto = "".join(te.format())
    return {
        "tipo": tipo,
        "mensagem": e.msg if isinstance(e, SyntaxError) and e.msg else str(e),
        "sintaxe": isinstance(e, SyntaxError) and e.filename == ARQUIVO,
        "modulo": getattr(e, "name", None) if isinstance(e, ImportError) else None,
        "linha": linha,
        "coluna": coluna,
        "texto": texto.rstrip(),
    }


def executar(codigo, preparo, entrada, testes, enviar):
    global _avanco
    _avanco = 0.0
    sys.setrecursionlimit(_recursao)
    shutil.rmtree(PASTA, ignore_errors=True)
    os.makedirs(PASTA, exist_ok=True)
    os.chdir(PASTA)
    alvo = __builtins__.__dict__ if hasattr(__builtins__, "__dict__") else __builtins__
    alvo.clear()
    alvo.update(_builtins)

    principal = types.ModuleType("__main__")
    principal.__builtins__ = __builtins__
    antes = sys.modules.get("__main__")
    sys.modules["__main__"] = principal
    linecache.cache[ARQUIVO] = (len(codigo), None, codigo.splitlines(True), ARQUIVO)
    saida = _Saida(enviar)
    padrao = sys.stdin, sys.stdout, sys.stderr
    sys.stdin, sys.stdout, sys.stderr = io.StringIO(entrada), saida, saida
    fim = {"erro": None, "codigo": 0, "valores": []}
    try:
        try:
            if preparo:
                exec(compile(preparo, "preparo.py", "exec"), principal.__dict__)
            exec(compile(codigo, ARQUIVO, "exec"), principal.__dict__)
        except SystemExit as e:
            if e.code not in (None, 0):
                fim["codigo"] = e.code if isinstance(e.code, int) else 1
                if not isinstance(e.code, int):
                    print(e.code)
        except BaseException as e:
            fim["erro"] = _falha(e)
        saida.flush()
        if fim["erro"] is None and fim["codigo"] == 0:
            saida.mudo = True
            for expressao in json.loads(testes):
                if expressao is None:
                    fim["valores"].append(None)
                    continue
                try:
                    caixa = {}
                    exec(compile(f"valor = (\n{expressao.strip()}\n)", "teste.py", "exec"), principal.__dict__, caixa)
                    valor = caixa["valor"]
                    if asyncio.iscoroutine(valor):
                        valor = asyncio.run(valor)
                    fim["valores"].append({"valor": repr(valor)})
                except BaseException as e:
                    fim["valores"].append({"erro": f"{type(e).__name__}: {e}"})
    finally:
        sys.stdin, sys.stdout, sys.stderr = padrao
        sys.modules["__main__"] = antes
    return json.dumps(fim)
`;
