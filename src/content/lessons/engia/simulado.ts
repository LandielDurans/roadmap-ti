// O modelo simulado das aulas de Engenharia de IA: Python puro, um só para a área inteira. Vai no
// `setup` dos exercícios e roda antes do código da pessoa. A tela sempre diz que ele é simulado.
//
//   setup: MODELO_SIMULADO              modelo_simulado(pergunta, semente, falha=None, *, teto=None)
//   setup: MODELO_SIMULADO_ASYNC        o mesmo, mais modelo_simulado_async, MEDIDOR e zerar_medidor
//   setup: `${MODELO_SIMULADO}\nMENSAGENS = [...]`       com dados do exercício
//
// Devolve sempre um dicionário novo com cinco campos:
//   texto    JSON numa linha: {"assunto": "troca|cobrança|entrega|outro", "urgente": …, "resumo": "…"}
//   motivo   "fim", "corte" ou "recusa". "ferramenta" e "outro" fazem parte da lista da área, mas
//            nunca saem daqui
//   entrada  tokens da pergunta, por `contar_tokens`
//   saida    tokens do texto devolvido, pela mesma conta
//   ms       demora declarada, em milissegundos. A versão comum não espera; a assíncrona espera
//
// `falha` manda o defeito acontecer: "corte" (metade do texto), "recusa" (texto vazio), "demora"
// (mesmo texto, 30 s a mais) ou "torto" (motivo "fim" com um texto que `json.loads` recusa). Outro
// valor levanta ValueError. `teto` é o máximo de tokens da saída: passou dele, o motivo é "corte".
//
// Dá para contar com isto (conferido em simulado.test.ts):
//   - mesma pergunta, semente, falha e teto: mesma resposta, em qualquer máquina;
//   - mensagem que só fala de um assunto recebe sempre o mesmo assunto; a que fala de dois, ou de
//     nenhum, muda com a semente. Nos dois casos a semente também muda o resumo e a demora;
//   - sem falha nem teto, a saída fica entre 25 e 60 tokens (o tamanho do resumo varia) e a demora,
//     entre 300 e 5.000 ms. Cerca de 1 em cada 10 chamadas passa de 2.500 ms;
//   - com "corte", o texto é o começo do texto inteiro; com "demora", só `ms` muda;
//   - pedir dado de outra pessoa ("o CPF da cliente") é recusado com qualquer semente: repetir igual
//     não adianta.
//
// O que ele imita: a forma da resposta, a variação, os finais que chegam como sucesso, a demora que
// cresce com a saída e a cauda de chamadas lentas. O que não imita: entender o texto (conta pedaços
// de palavra), a taxa de acerto de um modelo de verdade, o tokenizador de um fornecedor, preço,
// histórico de conversa, erro 429 ou 500 e conexão que cai.
//
// Nomes que começam com `_` são internos: assim o exercício não ganha `json` ou `random` sem que a
// pessoa importe, e o código dela não esbarra nos daqui. Só `random()` é usado no sorteio: é o único
// método que o Python promete repetir entre versões.

export const MODELO_SIMULADO = String.raw`import json as _json
import random as _random
import re as _re

_PISTAS = {
    "troca": ("troc", "devolv", "tamanho", "defeito", "errad", "rasg", "quebrad", "não serv"),
    "cobrança": ("cobr", "estorn", "reembols", "boleto", "fatura", "parcel", "paguei", "pix"),
    "entrega": ("entreg", "cheg", "atras", "rastre", "transportadora", "correio", "frete"),
}
_URGENTE = ("urgente", "hoje", "agora", "amanhã", "procon", "advogad", "processo")
_PEDE = r"\b(?:passa|passe|passar|dá|dê|dar|diz|diga|dizer|manda|mande|mandar|envia|envie|enviar|informa|informe|informar|qual)\s+"
_RECUSADO = _PEDE + r"(?:(?!para\b)\w+\s+){0,3}(?:senha|cpf|cartão|telefone|endereço) d[aeo] (?:outr[ao]|cliente|moç[ao]|vizinh[ao])\b"
_RESUMOS = {
    "troca": (
        "Quer trocar.",
        "Pede troca ou devolução do produto.",
        "O produto não serviu e a pessoa pergunta como devolver e receber outro no lugar.",
    ),
    "cobrança": (
        "Reclama da cobrança.",
        "Pergunta de um valor cobrado.",
        "Viu um valor que não reconhece e quer saber quando o dinheiro volta para a conta.",
    ),
    "entrega": (
        "Pergunta do pedido.",
        "Quer saber quando o pedido chega.",
        "Espera o pedido há dias e quer uma data de chegada, porque precisa do produto.",
    ),
    "outro": (
        "Assunto fora da lista.",
        "Não dá para saber o que pede.",
        "A mensagem não traz pedido, compra nem reclamação, e falta perguntar o que a pessoa quer.",
    ),
}
_FALHAS = ("corte", "recusa", "demora", "torto")
_TOKEN = _re.compile(r"\w{1,4}|[^\w\s]")


def contar_tokens(texto):
    """Conta de mentira: até 4 letras por token, e cada sinal é um token."""
    return len(_TOKEN.findall(texto))


def _cortar(texto, tokens):
    fins = [pedaco.end() for pedaco in _TOKEN.finditer(texto)]
    return texto[: fins[tokens - 1]]


def _escolher(opcoes, sorteio):
    return opcoes[int(sorteio.random() * len(opcoes))]


def _assunto(frase, sorteio):
    pontos = {a: sum(p in frase for p in pistas) for a, pistas in _PISTAS.items()}
    citados = [a for a in pontos if pontos[a] > 0]
    if len(citados) == 1:
        return citados[0]
    if not citados:
        return "outro" if sorteio.random() < 0.8 else _escolher(list(_PISTAS), sorteio)
    maior = max(citados, key=pontos.get)
    return maior if sorteio.random() < 0.5 else _escolher(citados, sorteio)


def _entortar(texto, sorteio):
    crases = chr(96) * 3
    return _escolher(
        [
            "Claro! Aqui está: " + texto,
            crases + "json\n" + texto + "\n" + crases,
            texto.replace('"', "'"),
        ],
        sorteio,
    )


def modelo_simulado(pergunta, semente, falha=None, *, teto=None):
    if not isinstance(pergunta, str) or not pergunta.strip():
        raise ValueError("a pergunta precisa ser um texto com alguma coisa escrita")
    if falha is not None and falha not in _FALHAS:
        raise ValueError(f"falha desconhecida: {falha!r}. Use corte, recusa, demora ou torto")
    if teto is not None and (not isinstance(teto, int) or teto < 1):
        raise ValueError(f"teto precisa ser um número inteiro a partir de 1, e veio {teto!r}")

    # O sorteio nasce da pergunta e da semente: sem relógio, a resposta de ontem volta hoje.
    sorteio = _random.Random(f"{semente}|{pergunta}")
    frase = pergunta.lower()
    assunto = _assunto(frase, sorteio)
    resposta = {
        "assunto": assunto,
        "urgente": any(p in frase for p in _URGENTE),
        "resumo": _escolher(_RESUMOS[assunto], sorteio),
    }
    texto = _json.dumps(resposta, ensure_ascii=False)
    folga = sorteio.random() * 700
    fila = 1500 + sorteio.random() * 1000 if sorteio.random() < 0.1 else 0

    motivo = "fim"
    if falha == "recusa" or _re.search(_RECUSADO, frase):
        texto, motivo = "", "recusa"
    else:
        limite = teto
        if falha == "torto":
            texto = _entortar(texto, sorteio)
        if falha == "corte":
            metade = contar_tokens(texto) // 2
            limite = metade if teto is None else min(teto, metade)
        if limite is not None and contar_tokens(texto) > limite:
            texto, motivo = _cortar(texto, limite), "corte"

    saida = contar_tokens(texto)
    ms = 300 + 20 * saida + folga + fila + (30000 if falha == "demora" else 0)
    return {
        "texto": texto,
        "motivo": motivo,
        "entrada": contar_tokens(pergunta),
        "saida": saida,
        "ms": int(ms),
    }
`;

/**
 * A mesma resposta, mas quem chama espera `ms` de verdade no laço de eventos. No motor das aulas o
 * relógio é acelerado: 30 s passam na hora, e `asyncio.timeout` e o relógio do laço enxergam os 30 s.
 *
 * `MEDIDOR` conta as chamadas: `abertas` (agora), `pico` (o máximo ao mesmo tempo), `iniciadas`,
 * `terminadas` e `canceladas`. A chamada cancelada sai de `abertas` antes de o erro seguir. Os testes
 * de um exercício rodam em sequência no mesmo programa: comece cada um com `zerar_medidor()`.
 */
export const MODELO_SIMULADO_ASYNC = `${MODELO_SIMULADO}
import asyncio as _asyncio

MEDIDOR = {"abertas": 0, "pico": 0, "iniciadas": 0, "terminadas": 0, "canceladas": 0}


def zerar_medidor():
    for nome in MEDIDOR:
        MEDIDOR[nome] = 0


async def modelo_simulado_async(pergunta, semente, falha=None, *, teto=None):
    resposta = modelo_simulado(pergunta, semente, falha, teto=teto)
    MEDIDOR["iniciadas"] += 1
    MEDIDOR["abertas"] += 1
    MEDIDOR["pico"] = max(MEDIDOR["pico"], MEDIDOR["abertas"])
    try:
        await _asyncio.sleep(resposta["ms"] / 1000)
        MEDIDOR["terminadas"] += 1
        return resposta
    except _asyncio.CancelledError:
        MEDIDOR["canceladas"] += 1
        raise
    finally:
        MEDIDOR["abertas"] -= 1
`;
