import type { Lesson } from "@/domain/lesson";

/** Monta uma resposta do modelo com os cinco campos. Usada em dois exercícios. */
const RESPOSTA = `def resposta(texto='{"assunto": "troca"}', motivo="fim", ms=812):
    return {"texto": texto, "motivo": motivo, "entrada": 42, "saida": 31, "ms": ms}
`;

/** A função certa e seis cópias, cada uma com um defeito, para a pessoa derrubar com a tabela. */
const VERSOES = `${RESPOSTA}
import json as _json

_ASSUNTOS = ("troca", "cobrança", "entrega", "outro")


def _fazer(limite=False, recusa=False, corte=False, motivo=False, objeto=False, cru=False):
    def interpretar(r, prazo_ms=5000):
        if r["motivo"] == "recusa" and not (recusa and r["texto"].strip()):
            return "recusa", None
        if r["motivo"] == "corte":
            inteiro = False
            if corte:
                try:
                    inteiro = isinstance(_json.loads(r["texto"]), dict)
                except ValueError:
                    pass
            if not inteiro:
                return "corte", None
        if r["motivo"] not in ("fim", "recusa", "corte") and not motivo:
            return "desconhecido", None
        if r["ms"] > prazo_ms or (limite and r["ms"] == prazo_ms):
            return "prazo", None
        try:
            dados = _json.loads(r["texto"])
        except ValueError:
            return "formato", None
        if not isinstance(dados, dict):
            if objeto:
                return "ok", "outro"
            return "formato", None
        lido = dados.get("assunto")
        limpo = lido.strip().lower() if isinstance(lido, str) else None
        if limpo not in _ASSUNTOS:
            return "assunto", None
        return "ok", lido if cru else limpo

    return interpretar


interpretar = _fazer()
_VERSOES = [
    _fazer(limite=True),
    _fazer(corte=True),
    _fazer(cru=True),
    _fazer(motivo=True),
    _fazer(objeto=True),
    _fazer(recusa=True),
]


def _passa(versao, caso):
    _, entrada, esperado = caso
    try:
        return versao(dict(entrada)) == esperado
    except Exception:
        return False


def _caiu_em(n, casos):
    return [caso[0] for caso in casos if not _passa(_VERSOES[n - 1], caso)]


def comparar(casos):
    ruins = [caso[0] for caso in casos if not _passa(interpretar, caso)]
    print("versão certa:", f"reprovada por {ruins}" if ruins else f"passa nos {len(casos)} casos")
    for n in range(1, 7):
        caiu = _caiu_em(n, casos)
        print(f"versão {n}:", f"caiu em {caiu[0]!r}" if caiu else "sobreviveu")
`;

const REGRAS =
  '- `motivo` `recusa` devolve `("recusa", None)` e `corte` devolve `("corte", None)`, mesmo que o texto pareça bom. Qualquer outro que não seja `fim` devolve `("desconhecido", None)`;\n- `ms` maior que o prazo devolve `("prazo", None)`. Igual ao prazo ainda vale;\n- texto que não é JSON, ou é JSON sem ser um objeto, devolve `("formato", None)`;\n- assunto ausente ou fora da lista devolve `("assunto", None)`. Maiúscula e espaço nas pontas não contam;\n- no resto, `("ok", assunto)`, com o assunto já limpo. Campo a mais é ignorado.';

export const lesson: Lesson = {
  topicId: "ae-testes-do-que-e-seu",
  opening:
    "A suíte tinha quarenta testes e reprovava dia sim, dia não. Num dos dias o modelo respondeu `Assunto: Troca.`, com maiúscula e ponto, e o teste esperava `Assunto: troca`. A resposta estava certa. Cansada, a equipe apagou tudo. Na semana seguinte, uma mudança pequena passou a tratar recusa como sucesso, e quem contou foi uma cliente.",
  goal: "No fim você confere o que varia sem comparar a frase do modelo, ensaia corte, recusa, prazo e JSON torto sem rede nem gasto, e escreve uma tabela de casos que derruba seis versões defeituosas do seu código sem reprovar a certa.",
  chapters: [
    {
      id: "o-que-tem-resposta-certa",
      title: "O que tem uma resposta certa",
      covers: ["ae-testes-do-que-e-seu--o-que-pede-igualdade"],
      blocks: [
        {
          k: "texto",
          text: "Um teste chama a sua função com uma entrada conhecida e reclama se o resultado não for o esperado. Em Python, a reclamação é o `assert`: se a comparação dá falso, ele levanta `AssertionError`. O conjunto dos testes de um projeto se chama suíte. O erro daquela equipe foi comparar a frase do modelo. A frase não é dela. A função que lê a frase é.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O teste é da sua leitura",
          code: `def assunto_de(texto):
    limpo = texto.strip().rstrip(".").lower()
    return limpo.removeprefix("assunto:").strip()


assert assunto_de("Assunto: troca") == "troca"
assert assunto_de(" Assunto: Troca. ") == "troca"
print("os dois passaram")
assert assunto_de("troca, eu acho") == "troca"`,
          notes: [
            { from: 6, text: "Passou: nada aparece. Teste bom fica quieto." },
            { from: 9, text: "Um jeito de responder que a função ainda não trata." },
          ],
          output: `os dois passaram
Traceback (most recent call last):
  File "programa.py", line 9, in <module>
    assert assunto_de("troca, eu acho") == "troca"
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
AssertionError`,
        },
        {
          k: "texto",
          text: "Muita coisa em volta do modelo tem uma resposta só: montar a entrada, ler o que voltou, somar o custo, escolher o caminho. Nada disso muda de um dia para o outro, e pede igualdade exata. Se um teste desses oscila, há relógio, sorteio ou rede escondidos na função, e o conserto é tirá-los de lá. Repetir o teste até passar esconde o defeito e ensina a equipe a repetir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-prova-cabe",
            title: "Que prova cabe a cada parte?",
            level: "aquecimento",
            prompt:
              "Quatro partes do sistema da loja, quatro jeitos de conferir. Ligue cada parte ao jeito que não quebra à toa nem deixa passar defeito.",
            pairs: [
              {
                left: "Somar o custo de três chamadas com preços dados",
                right: "Comparar com o número exato",
              },
              {
                left: "O trecho da mensagem que o modelo escolheu citar",
                right: "Conferir que ele existe no original, seja qual for",
              },
              {
                left: "Quantas vezes o modelo escolhe o assunto certo",
                right: "Medir numa coleção de exemplos, fora da suíte",
              },
              {
                left: "Ainda chega o campo `motivo` do serviço real",
                right: "Uma verificação rara e paga, que olha só a forma",
              },
            ],
            hints: [
              "Pergunte de quem é a decisão: da sua função, do modelo ou do fornecedor?",
              "Contar acertos dá uma porcentagem, e porcentagem não cabe num sim ou não.",
            ],
            explain:
              "A conta é sua e tem um valor só. A citação varia, mas toda citação honesta tem algo em comum: está na mensagem. A taxa de acerto é medida de qualidade. E a forma da resposta real só o serviço real mostra, por isso existe um teste para ela, separado dos outros.",
          },
        },
      ],
    },
    {
      id: "uma-propriedade",
      title: "Uma propriedade para o que varia",
      covers: ["ae-testes-do-que-e-seu--propriedade-para-o-que-varia"],
      blocks: [
        {
          k: "texto",
          text: "Quando a resposta pode sair de vários jeitos certos, procure o que todos eles têm em comum. Isso é uma propriedade. Um bolo pode ser de laranja ou de milho; em qualquer caso, o palito sai seco.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Três respostas certas para a mesma mensagem",
          code: `mensagem = "Quero trocar o tênis que chegou ontem"
respostas = [
    {"assunto": "troca", "trecho": "trocar o tênis"},
    {"assunto": "troca", "trecho": "Quero trocar"},
    {"assunto": "troca", "trecho": "Quero trocar o tênis"},
]
esperada = {"assunto": "troca", "trecho": "trocar o tênis"}

print([r == esperada for r in respostas])
print([r["trecho"] in mensagem for r in respostas])`,
          output: `[True, False, False]
[True, True, True]`,
        },
        {
          k: "texto",
          text: "A igualdade reprova duas respostas boas. A propriedade aceita as três e ainda pega a pior falha, que é o modelo citar uma frase que ninguém escreveu. Ela não diz se o trecho foi bem escolhido. Diz que não foi inventado, e isso já vale para toda mensagem, inclusive as que você nunca viu: a mesma conferência pode rodar em produção.",
        },
        {
          k: "tabela",
          caption: "Propriedades que cabem na triagem da loja",
          head: ["Saída", "O que vale para toda resposta certa", "O que ela pega"],
          rows: [
            ["Assunto", "Está na lista dos quatro", "Categoria inventada"],
            ["Trecho citado", "Aparece na mensagem", "Citação que ninguém escreveu"],
            [
              "Número de pedido",
              "Está na mensagem, ou veio vazio",
              "Número parecido, de outro pedido",
            ],
            [
              "Custo do lote",
              "É a soma das chamadas, e nunca negativo",
              "Chamada contada duas vezes",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-que-esta-quebrado",
            title: "O que está quebrado?",
            level: "pratica",
            runtime: "python",
            prompt:
              'Escreva `conferir(mensagem, triagem)`, que devolve uma lista com o nome de cada propriedade quebrada, em qualquer ordem. Nada quebrado, lista vazia:\n- `"assunto"`: o valor está em `ASSUNTOS`;\n- `"urgente"`: o valor é `True` ou `False`. O texto `"sim"` não serve;\n- `"trecho"`: é um texto que aparece na mensagem exatamente como foi escrito. Trecho vazio não cita nada e conta como quebrado.\nCampo que falta é propriedade quebrada, e não erro no programa.',
            starter: `ASSUNTOS = ("troca", "cobrança", "entrega", "outro")


def conferir(mensagem, triagem):
    quebradas = []
    if triagem["trecho"] not in mensagem:
        quebradas.append("trecho")
    return quebradas


mensagem = "Fui cobrada duas vezes pela mesma bota"
print(conferir(mensagem, {"assunto": "cobrança", "urgente": True, "trecho": "duas vezes"}))
print(conferir(mensagem, {"assunto": "dinheiro", "urgente": "sim", "trecho": "três vezes"}))
`,
            solution: `ASSUNTOS = ("troca", "cobrança", "entrega", "outro")


def conferir(mensagem, triagem):
    quebradas = []
    if triagem.get("assunto") not in ASSUNTOS:
        quebradas.append("assunto")
    if not isinstance(triagem.get("urgente"), bool):
        quebradas.append("urgente")
    trecho = triagem.get("trecho")
    if not isinstance(trecho, str) or not trecho.strip() or trecho not in mensagem:
        quebradas.append("trecho")
    return quebradas


mensagem = "Fui cobrada duas vezes pela mesma bota"
print(conferir(mensagem, {"assunto": "cobrança", "urgente": True, "trecho": "duas vezes"}))
print(conferir(mensagem, {"assunto": "dinheiro", "urgente": "sim", "trecho": "três vezes"}))
`,
            tests: [
              {
                name: "triagens boas não quebram nada",
                hint: "`False` é um valor aceito para `urgente`. Confira o tipo, e não se ele é verdadeiro.",
                expr: `[list(conferir("Meu pedido não chegou", {"assunto": "entrega", "urgente": u, "trecho": t})) for u, t in ((True, "não chegou"), (False, "Meu pedido não chegou"))]`,
                expect: "[[], []]",
              },
              {
                name: "trecho inventado é apontado",
                hint: "`trecho not in mensagem` diz se o texto não aparece.",
                expr: `list(conferir("Meu pedido não chegou", {"assunto": "entrega", "urgente": True, "trecho": "chegou quebrado"}))`,
                expect: "['trecho']",
              },
              {
                name: "trecho mudado não conta como citação",
                hint: "Vale só o pedaço igual ao da mensagem, com as mesmas maiúsculas e as palavras na mesma ordem. Não passe nada para minúscula.",
                expr: `[list(conferir("Meu pedido não chegou", {"assunto": "entrega", "urgente": True, "trecho": t})) for t in ("meu pedido", "chegou pedido")]`,
                expect: "[['trecho'], ['trecho']]",
              },
              {
                name: "assunto fora da lista e urgência em texto",
                hint: "Junte as duas conferências. `isinstance(valor, bool)` diz se é `True` ou `False`.",
                expr: `[list(conferir("Meu pedido não chegou", {"assunto": "atraso", "urgente": True, "trecho": "pedido"})), list(conferir("Meu pedido não chegou", {"assunto": "entrega", "urgente": "sim", "trecho": "pedido"}))]`,
                expect: "[['assunto'], ['urgente']]",
              },
              {
                name: "trecho vazio conta como quebrado",
                hint: 'O Python acha que `"" in mensagem` é verdadeiro. Trate o vazio à parte.',
                expr: `list(conferir("Meu pedido não chegou", {"assunto": "entrega", "urgente": True, "trecho": ""}))`,
                expect: "['trecho']",
              },
              {
                name: "campo que falta, ou vem None, não derruba a conferência",
                hint: "`triagem.get(campo)` devolve `None` quando falta. Cuidado: `None in mensagem` levanta erro.",
                expr: `[sorted(conferir("oi", {})), sorted(conferir("oi", {"assunto": None, "urgente": None, "trecho": None}))]`,
                expect: "[['assunto', 'trecho', 'urgente'], ['assunto', 'trecho', 'urgente']]",
              },
            ],
            hints: [
              "Uma conferência por vez, cada uma com o seu `if` e o seu `append`.",
              'Troque `triagem["trecho"]` por `triagem.get("trecho")` e trate o que não é texto antes de procurar na mensagem.',
            ],
            explain:
              "Repare no trecho vazio: a propriedade ingênua aprova uma citação que não cita nada. Toda propriedade merece esse ataque. Pergunte qual é a resposta mais preguiçosa que passaria por ela. Devolver os nomes, em vez de só sim ou não, deixa contar depois qual delas quebra mais.",
          },
        },
      ],
    },
    {
      id: "tres-substitutos",
      title: "Três substitutos para o modelo",
      covers: ["ae-testes-do-que-e-seu--tres-substitutos"],
      blocks: [
        {
          k: "texto",
          text: "Nenhum teste do dia a dia chama o modelo de verdade: custa, demora e varia. No lugar dele entra um substituto, e há três. O mais simples é o dublê. Ele devolve exatamente o que você mandou e anota o que perguntaram.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um dublê com duas respostas na manga",
          code: `class Duble:
    def __init__(self, *respostas):
        self.respostas = list(respostas)
        self.perguntas = []

    def __call__(self, pergunta):
        self.perguntas.append(pergunta)
        return self.respostas.pop(0)


def triar(mensagem, perguntar):
    resposta = perguntar(f"Classifique: {mensagem}")
    if resposta["motivo"] == "corte":
        resposta = perguntar(f"Responda em uma palavra. Classifique: {mensagem}")
    return resposta["motivo"]


duble = Duble({"motivo": "corte"}, {"motivo": "fim"})
assert triar("Quero trocar", duble) == "fim"
assert len(duble.perguntas) == 2
print(duble.perguntas[1])`,
          notes: [
            { from: 2, text: "O asterisco junta todas as respostas recebidas numa sequência." },
            { from: 6, text: "`__call__` deixa usar o objeto como se fosse uma função." },
            { from: 11, text: "Quem chama entrega o modelo. O teste entrega o dublê." },
          ],
          output: "Responda em uma palavra. Classifique: Quero trocar",
        },
        {
          k: "tabela",
          caption: "O que cada substituto faz e o que ele esconde",
          head: ["Substituto", "O que faz", "O que não prova"],
          rows: [
            ["Dublê", "Devolve o que você mandou, uma vez", "Que o serviço real responde assim"],
            [
              "Gravação",
              "Repete uma resposta real, guardada em arquivo",
              "Que o serviço ainda responde como naquele dia",
            ],
            [
              "Simulado",
              "Responde a qualquer pergunta e falha sob semente",
              "Que o modelo de verdade acerta tanto quanto ele",
            ],
          ],
        },
        {
          k: "texto",
          text: "Use o dublê para provar uma decisão do seu código, a gravação para provar que você lê o formato verdadeiro, e o simulado para rodar um lote de duzentas mensagens com falhas no meio. A gravação envelhece. Guarde junto a data e o nome do modelo, e tire dela o que for dado de cliente antes de pôr no projeto. Com a data ali, um teste avisa quando ela passou da idade:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma gravação com etiqueta",
          code: `import json
from datetime import date

gravada = json.loads("""{
  "gravada_em": "2026-03-20",
  "modelo": "modelo-a",
  "resposta": {"texto": "Assunto: Troca.", "motivo": "fim", "ms": 812}
}""")


def velha(gravada, hoje, limite=90):
    return (hoje - date.fromisoformat(gravada["gravada_em"])).days > limite


print(gravada["resposta"]["texto"])
print(velha(gravada, hoje=date(2026, 5, 4)), velha(gravada, hoje=date(2026, 7, 1)))`,
          notes: [
            { from: 4, text: "No projeto, este texto fica num arquivo dentro de `tests`." },
            { from: 11, text: "O dia de hoje entra por parâmetro, e o teste escolhe a data." },
          ],
          output: `Assunto: Troca.
False True`,
        },
        {
          k: "texto",
          text: "Há código que não recebe o modelo por parâmetro: chama direto, lá no meio. O `unittest.mock`, que já vem no Python, troca essa peça enquanto dura um teste, com `patch`. É a saída para o que você não pode mudar. No que é seu, prefira o parâmetro: quem lê vê a dependência, e o teste não precisa saber em que arquivo ela mora.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "A peça trocada só dentro do `with`",
          code: `import time
from unittest.mock import patch


def avisar_depois():
    time.sleep(30)
    return "avisei"


with patch("time.sleep") as falsa:
    print(avisar_depois())
    falsa.assert_called_once_with(30)`,
          notes: [
            { from: 10, text: "Enquanto o bloco dura, `time.sleep` é um dublê que volta na hora." },
            { from: 12, text: "Reprova se a espera não foi pedida, ou se não foi de 30." },
          ],
          output: "avisei",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-substituto",
            title: "Qual substituto?",
            level: "pratica",
            prompt:
              "Você quer provar que, quando o modelo recusa, a mensagem vai para a fila de uma pessoa e nenhuma segunda pergunta é feita. Com o que você testa?",
            options: [
              {
                text: "Um dublê que devolve uma recusa e anota as perguntas",
                correct: true,
                feedback:
                  "Você escolhe a falha, e a lista de perguntas prova que houve uma só. O teste roda em instantes e dá sempre o mesmo resultado.",
              },
              {
                text: "O modelo real, com uma pergunta que ele costuma recusar",
                correct: false,
                feedback:
                  "Costuma não é sempre. No dia em que ele responder, o teste reprova o seu código, que está certo, e você ainda pagou por isso.",
              },
              {
                text: "Um dublê que devolve sempre uma resposta certa e completa",
                correct: false,
                feedback:
                  "O caminho da recusa nunca roda. A suíte fica verde e não disse nada sobre a fila.",
              },
              {
                text: "O simulado, com cem sementes, à espera de uma recusa",
                correct: false,
                feedback:
                  "O simulado das aulas só recusa pedidos de dado alheio, ou quando você manda. Esperar que a falha apareça é sorteio: provoque-a.",
              },
            ],
            hints: [
              "A prova pede duas coisas: provocar a recusa e contar as perguntas.",
              "Qual deles faz exatamente o que você mandou?",
            ],
            explain:
              "Para uma decisão do seu código, quanto menos o substituto fizer, melhor: se o teste falhar, só há um suspeito. O simulado brilha no lote grande, em que a combinação de finais é o que importa.",
          },
        },
      ],
    },
    {
      id: "uma-tabela-de-casos",
      title: "Uma tabela de casos",
      covers: ["ae-testes-do-que-e-seu--preparo-e-tabela"],
      blocks: [
        {
          k: "texto",
          text: "O `pytest` procura arquivos `test_*.py`, roda as funções `test_*` e conta o que falhou. Dois recursos dele poupam repetição. Uma `fixture` prepara algo que vários testes usam: o teste pede pelo nome, como parâmetro. E `parametrize` roda a mesma conferência para cada linha de uma tabela.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "tests/test_triagem.py",
          code: `import pytest

from triagem import interpretar


@pytest.fixture
def boa():
    return {"texto": '{"assunto": "troca"}', "motivo": "fim", "ms": 812}


@pytest.mark.parametrize(
    ("mudanca", "esperado"),
    [
        pytest.param({}, ("ok", "troca"), id="caso-comum"),
        pytest.param({"motivo": "recusa", "texto": ""}, ("recusa", None), id="recusa-vazia"),
        pytest.param({"ms": 5000}, ("ok", "troca"), id="no-limite-do-prazo"),
    ],
)
def test_interpretar(boa, mudanca, esperado):
    assert interpretar({**boa, **mudanca}) == esperado`,
          notes: [
            { from: 6, text: "Cada teste recebe uma resposta boa novinha." },
            { from: 14, text: "Uma linha por caso. O `id` diz o que ela prova." },
            { from: 20, text: "Copia a resposta boa e troca só os campos da linha." },
          ],
        },
        {
          k: "terminal",
          title: "Uma linha reprova, e o nome já conta o motivo",
          lines: [
            { cmd: "uv run pytest -q --tb=no" },
            { out: "..F                     [100%]" },
            { out: "FAILED tests/test_triagem.py::test_interpretar[no-limite-do-prazo]" },
            { out: "1 failed, 2 passed in 0.01s" },
          ],
        },
        {
          k: "texto",
          text: "A função usava `>=` onde devia usar `>`, e a chamada que levou exatamente 5.000 ms foi descartada. Sem o `id`, você leria um número de linha. Quando aparecer um defeito novo, o reparo começa por uma linha nova nesta tabela, que reprova antes do conserto e passa depois. O `pytest` não roda nesta página. Na sua máquina ele já está no projeto da oficina, e `uv run` o encontra; sem o `uv`, ative a `.venv` e digite só `pytest`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "complete-a-suite",
            title: "Complete a suíte",
            level: "pratica",
            prompt:
              "Complete o arquivo de testes de duas funções dos capítulos anteriores: `assunto_de`, que limpa a frase, e `triar`, que pergunta de novo depois de um corte. Os testes pedem o dublê pelo nome do preparo.",
            lang: "python",
            template: `import pytest

from triagem import Duble, assunto_de, triar


@pytest.{{1}}
def modelo():
    return Duble({"motivo": "corte"}, {"motivo": "fim"})


@pytest.mark.{{2}}(
    ("texto", "esperado"),
    [
        pytest.param("Assunto: troca", "troca", id="simples"),
        pytest.param(" Assunto: Troca. ", "troca", {{3}}="maiuscula-e-ponto"),
    ],
)
def test_assunto_de(texto, {{4}}):
    assert assunto_de(texto) == esperado


def test_depois_do_corte_pergunta_de_novo({{5}}):
    triar("Quero trocar", modelo)
    assert len(modelo.perguntas) == 2`,
            blanks: [
              { accept: ["fixture", "fixture()"] },
              { accept: ["parametrize"] },
              { accept: ["id"] },
              { accept: ["esperado"] },
              { accept: ["modelo"] },
            ],
            hints: [
              "O que prepara chama-se `fixture`. O que repete sobre a tabela vem depois de `mark`.",
              "O teste recebe cada coluna da tabela, e cada preparo, como parâmetro de mesmo nome.",
            ],
            explain:
              "O nome liga tudo: a coluna `esperado` vira o parâmetro `esperado`, e o preparo `modelo` vira o parâmetro `modelo`. O dublê é criado de novo para cada teste que o pede, então as perguntas de um não aparecem na conta do outro.",
          },
        },
      ],
    },
    {
      id: "comece-pela-falha",
      title: "Comece pela falha",
      covers: ["ae-testes-do-que-e-seu--falha-primeiro"],
      blocks: [
        {
          k: "texto",
          text: "O caso comum você testa sem querer, toda vez que usa o sistema. A falha só aparece no dia ruim. Por isso ela vem primeiro na tabela: JSON cortado no meio, recusa com texto vazio, motivo que não existia ontem, campo a mais, acento quebrado como em `cobranÃ§a`, prazo vencido. Para cada uma, decida antes o que o programa devolve. Escrever o esperado é onde aparecem as perguntas que ninguém fez.",
        },
        {
          k: "pense",
          question:
            "O modelo cortou a resposta no teto de tokens, mas o pedaço que chegou é um JSON inteiro e legível. Você aproveita ou descarta?",
          answer:
            "Descarte, a menos que alguém decida o contrário por escrito. O corte diz que havia mais por vir. O que faltou pode ser um texto depois do JSON, inofensivo, ou o campo que mudava o sentido. Quem só olha se o JSON abre nunca fica sabendo. O teste desse caso é o que segura a decisão no lugar quando outra pessoa mexer na função.",
        },
        {
          k: "texto",
          text: "Algumas falhas devem virar erro, e não valor de retorno. Para essas, `pytest.raises` exige que o erro certo aconteça. Se nada for levantado, o teste reprova:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O erro também é um resultado",
          code: `def test_ms_em_texto_diz_a_linha_e_o_campo():
    with pytest.raises(RegistroInvalido) as pego:
        de_dict(212, {"motivo": "fim", "ms": "812"})
    assert (pego.value.linha, pego.value.campo) == (212, "ms")`,
          notes: [
            {
              from: 2,
              text: "Peça o erro exato. `Exception` aqui aceitaria até um erro de digitação do teste.",
            },
            { from: 4, text: "`pego.value` é o erro levantado, com os campos que você deu a ele." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "interpretar-a-resposta",
            title: "Interpretar a resposta",
            level: "pratica",
            runtime: "python",
            prompt: `Os testes já existem, e começam pelas falhas. Escreva \`interpretar(resposta, prazo_ms=5000)\`, que devolve um par: o final e o assunto. Confira nesta ordem, e a primeira regra que valer decide:\n${REGRAS}\nOs assuntos aceitos estão em \`ASSUNTOS\`. \`resposta(texto, motivo, ms)\`, já pronta, monta uma resposta de mentira.`,
            setup: RESPOSTA,
            starter: `import json

ASSUNTOS = ("troca", "cobrança", "entrega", "outro")


def interpretar(resposta, prazo_ms=5000):
    dados = json.loads(resposta["texto"])
    return "ok", dados["assunto"]


print(interpretar(resposta('{"assunto": "entrega"}')))
print(interpretar(resposta("", motivo="recusa")))
`,
            solution: `import json

ASSUNTOS = ("troca", "cobrança", "entrega", "outro")


def interpretar(resposta, prazo_ms=5000):
    motivo = resposta["motivo"]
    if motivo in ("recusa", "corte"):
        return motivo, None
    if motivo != "fim":
        return "desconhecido", None
    if resposta["ms"] > prazo_ms:
        return "prazo", None
    try:
        dados = json.loads(resposta["texto"])
    except json.JSONDecodeError:
        return "formato", None
    if not isinstance(dados, dict):
        return "formato", None
    assunto = dados.get("assunto")
    if not isinstance(assunto, str) or assunto.strip().lower() not in ASSUNTOS:
        return "assunto", None
    return "ok", assunto.strip().lower()


print(interpretar(resposta('{"assunto": "entrega"}')))
print(interpretar(resposta("", motivo="recusa")))
`,
            tests: [
              {
                name: "recusa e corte, com texto vazio, partido ou inteiro",
                hint: "Olhe o `motivo` antes de tocar no texto.",
                expr: `[interpretar(resposta(t, motivo=m)) for m in ("recusa", "corte") for t in ("", '{"assunto": "tro', '{"assunto": "troca"}')]`,
                expect:
                  "[('recusa', None), ('recusa', None), ('recusa', None), ('corte', None), ('corte', None), ('corte', None)]",
              },
              {
                name: "motivo que esta função não trata, conhecido ou novo",
                hint: "Compare com `fim`: tudo que não é `fim`, recusa ou corte cai aqui, inclusive `ferramenta`, que está na lista da área.",
                expr: `[interpretar(resposta(motivo=m)) for m in ("ferramenta", "pausa")]`,
                expect: "[('desconhecido', None), ('desconhecido', None)]",
              },
              {
                name: "prazo: no limite vale, um a mais não",
                hint: "Maior que o prazo, e não maior ou igual. E use o parâmetro, não o número 5.000.",
                expr: `[interpretar(resposta(ms=5000)), interpretar(resposta(ms=5001)), interpretar(resposta(ms=901), 900)]`,
                expect: "[('ok', 'troca'), ('prazo', None), ('prazo', None)]",
              },
              {
                name: "quando duas regras valem, a primeira decide",
                hint: "Motivo, depois prazo, depois o texto. Uma recusa que demorou demais ainda é recusa, e um texto vazio que passou do prazo é prazo.",
                expr: `[interpretar(resposta(t, motivo=m, ms=9000)) for t, m in (("", "recusa"), ("", "corte"), ("", "pausa"), ("", "fim"), ('{"assunto": "atraso"}', "fim"))]`,
                expect:
                  "[('recusa', None), ('corte', None), ('desconhecido', None), ('prazo', None), ('prazo', None)]",
              },
              {
                name: "texto que não é JSON, e JSON que não é objeto",
                hint: 'Uma lista, um número e `"troca"` entre aspas são JSON válido. Confira com `isinstance(dados, dict)`.',
                expr: `[interpretar(resposta(t)) for t in ("", "troca", '{"assunto": "troca"', '["troca"]', "3", "null")]`,
                expect:
                  "[('formato', None), ('formato', None), ('formato', None), ('formato', None), ('formato', None), ('formato', None)]",
              },
              {
                name: "assunto ausente, fora da lista ou que nem é texto",
                hint: '`dados.get("assunto")` pode trazer `None` ou um número. Confira se é texto antes de limpar.',
                expr: `[interpretar(resposta(t)) for t in ("{}", '{"assunto": "atraso"}', '{"assunto": null}', '{"assunto": 3}')]`,
                expect:
                  "[('assunto', None), ('assunto', None), ('assunto', None), ('assunto', None)]",
              },
              {
                name: "o caso comum, com maiúscula, espaço e campo a mais",
                hint: "Devolva o assunto limpo, e não como veio.",
                expr: `[interpretar(resposta(t)) for t in ('{"assunto": "entrega"}', '{"assunto": " Cobrança "}', '{"assunto": "outro", "nota": "x"}')]`,
                expect: "[('ok', 'entrega'), ('ok', 'cobrança'), ('ok', 'outro')]",
              },
            ],
            hints: [
              "Siga a ordem do enunciado. Cada regra é um `if` que devolve e encerra.",
              "`json.loads` levanta `json.JSONDecodeError`. Ponha só essa linha no `try`.",
              "Limpe com `strip().lower()` antes de procurar em `ASSUNTOS`, e devolva o valor limpo.",
            ],
            explain:
              "Seis finais de falha e um de sucesso: código que fala com um modelo costuma ter essa cara. Cada saída tem nome próprio porque cada uma pede uma ação diferente. Corte pede teto maior; recusa pede uma pessoa; formato pede olhar o que mudou.",
          },
        },
      ],
    },
    {
      id: "relogio-e-sorteio-de-fora",
      title: "O relógio nas suas mãos",
      covers: ["ae-testes-do-que-e-seu--relogio-e-sorteio-de-fora"],
      blocks: [
        {
          k: "texto",
          text: "Como provar que o programa desiste depois de 30 segundos? Esperar 30 segundos a cada teste ninguém aguenta. Se o relógio e a espera entram por parâmetro, o teste entrega um relógio que ele mesmo adianta.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Trinta segundos em nenhum",
          code: `class Relogio:
    def __init__(self):
        self.agora = 0

    def __call__(self):
        return self.agora

    def avancar(self, segundos):
        self.agora += segundos


def insistir(perguntar, prazo_s, relogio, dormir):
    comeco = relogio()
    tentativas = 0
    while relogio() - comeco < prazo_s:
        tentativas += 1
        if perguntar():
            return "respondeu", tentativas
        dormir(10)
    return "desistiu", tentativas


relogio = Relogio()
print(insistir(lambda: False, 30, relogio, relogio.avancar))
print("passaram", relogio.agora, "segundos no relógio de mentira")`,
          notes: [
            {
              from: 12,
              text: "No programa de verdade entram `time.monotonic` e `time.sleep`.",
            },
            { from: 24, text: "Dormir, aqui, é só adiantar o ponteiro." },
          ],
          output: `('desistiu', 3)
passaram 30 segundos no relógio de mentira`,
        },
        {
          k: "texto",
          text: "Com sorteio é igual: quem chama entrega um `random.Random(7)`, e a mesma semente traz a mesma sequência. O teste que dorme de verdade tem ainda um segundo defeito, além da lentidão. Numa máquina ocupada, a pausa de 1 segundo vira 1,4, a conferência passa do limite, e ele reprova sem que ninguém tenha mexido em nada. Depois da terceira vez, as pessoas param de ler o vermelho.",
        },
        {
          k: "texto",
          text: "Outra fonte de oscilação é o que um teste deixa para trás: um arquivo gravado, uma lista de módulo, uma variável de ambiente. O seguinte encontra a sujeira e passa ou falha conforme a ordem. Quando um teste passa sozinho e falha junto com os outros, procure ali primeiro. Preparo novo para cada teste, como o da `fixture`, evita boa parte disso. O `pytest` já traz duas prontas: quem pede `tmp_path` recebe uma pasta vazia só sua, e `monkeypatch.setenv` muda uma variável de ambiente e a devolve no fim do teste.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-suite-que-oscila",
            title: "A suíte que oscila",
            level: "pratica",
            prompt:
              "Esta suíte leva mais de dois segundos e, às vezes, reprova sem motivo. Três linhas são as culpadas: uma espera de verdade, uma depende da sorte e uma cobra velocidade da máquina. Marque as três.",
            lang: "python",
            code: `import random
import time
from datetime import date

from triagem import amostra, interpretar, resumo, venceu


def test_prazo_vencido():
    comeco = time.monotonic()
    time.sleep(2)
    assert venceu(comeco, prazo_s=1)


def test_amostra_tem_cinco():
    sorteio = random.Random(7)
    assert len(amostra(range(40), 5, sorteio)) == 5


def test_amostra_varia():
    primeira = amostra(range(40), 1, random.Random())
    assert primeira != amostra(range(40), 1, random.Random(7))


def test_resumo_traz_a_data():
    assert resumo(hoje=date(2026, 3, 20)).startswith("2026-03-20")


def test_leitura_rapida(boa):
    comeco = time.perf_counter()
    assert interpretar(boa) == ("ok", "troca")
    assert time.perf_counter() - comeco < 0.001`,
            lines: [10, 20, 31],
            hints: [
              "`random.Random(7)` repete sempre a mesma sequência. E `random.Random()`?",
              "Ler o relógio não faz mal. Procure a linha que reprova se o relógio andar mais do que o previsto.",
            ],
            explain:
              "A linha 10 custa dois segundos por rodada; com um relógio entregue de fora, custaria zero. Na 20, falta a semente, e uma vez em quarenta os dois sorteios coincidem. A 31 mede a máquina: se velocidade importa, meça à parte, com muitas repetições. Data e sorteio com valor escolhido, como na 15 e na 25, não oscilam.",
          },
        },
      ],
    },
    {
      id: "sabote-o-proprio-codigo",
      title: "Sabote o próprio código",
      covers: ["ae-testes-do-que-e-seu--teste-que-reprova"],
      blocks: [
        {
          k: "texto",
          text: "Uma suíte verde pode estar verde porque o código está certo ou porque ninguém olhou o lugar errado. As duas parecem iguais. Para saber qual é a sua, estrague o código de propósito: troque `<=` por `<`, apague um `if`, devolva um valor fixo. Rode. Se nada reprovar, falta um caso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-derruba-a-sabotada",
            title: "Quem derruba a sabotada?",
            level: "pratica",
            prompt:
              "`sabotada` descarta a chamada que levou exatamente o prazo. A tabela começa com dois casos e depois ganha um terceiro. O que o programa escreve?",
            lang: "python",
            code: `def certa(ms, prazo):
    return ms <= prazo


def sabotada(ms, prazo):
    return ms < prazo


def passa(versao, casos):
    return all(versao(ms, prazo) == esperado for ms, prazo, esperado in casos)


casos = [(812, 5000, True), (9000, 5000, False)]
print(passa(certa, casos), passa(sabotada, casos))
casos.append((5000, 5000, True))
print(passa(certa, casos), passa(sabotada, casos))`,
            accept: ["True True\nTrue False"],
            hints: [
              "`all` só dá verdadeiro se todos os casos derem o esperado.",
              "Com 812 e com 9.000, `<` e `<=` respondem diferente?",
            ],
            explain:
              "Os dois primeiros casos cobrem todas as linhas da função e não separam uma versão da outra. Passar por uma linha é pouco: o caso precisa estar onde a versão certa e a errada discordam. Para um limite, isso quer dizer o próprio valor e os seus vizinhos.",
          },
        },
        {
          k: "texto",
          text: "Escolha defeitos pequenos, daqueles que uma pessoa cansada comete: o limite trocado, a recusa tratada como sucesso, o erro engolido, a unidade errada, duas conferências em ordem invertida. Defeito gritante qualquer teste derruba, e não ensina nada. Um assistente de código ajuda bastante aqui: peça as cópias sabotadas, sem dizer onde está o defeito, e deixe a sua suíte procurar.",
        },
        {
          k: "texto",
          text: "E o contrário também vale. Se um teste reprova uma mudança que não quebrou promessa nenhuma, ele está amarrado ao jeito como o código foi escrito. Foi o que aconteceu com `Assunto: Troca.` na abertura. Bom caso reprova a versão errada e aceita qualquer versão certa.",
        },
      ],
    },
    {
      id: "onde-o-teste-termina",
      title: "Onde o teste termina",
      covers: [
        "ae-testes-do-que-e-seu--onde-o-teste-termina",
        "ae-testes-do-que-e-seu--lento-e-pago-separados",
      ],
      blocks: [
        {
          k: "texto",
          text: "Falta o que nenhum substituto prova: que o serviço real ainda responde na forma que você espera. Escreva um ou dois testes que o chamam e conferem só os campos e os tipos. Eles custam, então ganham uma marca, têm hora para rodar e um teto de gasto. No dia a dia, ficam de fora.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "pyproject.toml",
          code: `[tool.pytest.ini_options]
strict_markers = true
markers = ["pago: chama o modelo de verdade e gasta"]`,
          notes: [
            {
              from: 2,
              text: "Do pytest 9 em diante, marca que não está na lista vira erro. Sem isso, um `pgo` digitado errado só dá um aviso, e o teste pago roda todo dia.",
            },
          ],
        },
        {
          k: "codigo",
          lang: "python",
          title: "tests/test_servico.py",
          code: `import pytest

from triagem import perguntar


@pytest.mark.pago
def test_a_forma_continua_a_mesma():
    r = perguntar("Quero trocar o tênis", teto=60)
    campos = ("texto", "motivo", "entrada", "saida", "ms")
    assert [c for c in campos if c not in r] == []
    assert isinstance(r["texto"], str) and isinstance(r["saida"], int)`,
          notes: [
            {
              from: 8,
              text: "A única chamada de verdade, com teto de saída para limitar o gasto.",
            },
            { from: 10, text: "Se faltar um campo, o nome dele aparece na reprovação." },
            { from: 11, text: "Só os tipos. O que o modelo respondeu não entra na conta." },
          ],
        },
        {
          k: "terminal",
          title: "O teste marcado com `@pytest.mark.pago` fica de fora",
          lines: [
            { cmd: 'uv run pytest -q -m "not pago"' },
            { out: "...                     [100%]" },
            { out: "3 passed, 1 deselected in 0.01s" },
          ],
        },
        {
          k: "texto",
          text: "E a pergunta que sobra, se o modelo acerta o assunto? Essa não cabe em teste. Teste responde sim ou não sobre o seu código. O acerto é uma proporção, e proporção medida em poucos exemplos balança. Suponha um sistema que acerta 90% das vezes, e um teste noturno que sorteia 20 mensagens e exige pelo menos 18 certas:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um alarme que toca por sorteio",
          code: `from math import comb


def chance_de_reprovar(n, acerto, minimo):
    return sum(comb(n, k) * acerto**k * (1 - acerto) ** (n - k) for k in range(minimo))


print(f"{chance_de_reprovar(20, 0.90, 18):.0%}")`,
          notes: [
            {
              from: 4,
              text: "Soma a chance de cada quantidade de acertos abaixo do mínimo.",
            },
          ],
          output: "32%",
        },
        {
          k: "texto",
          text: "Uma noite em cada três o alarme toca, e nada mudou. Medir acerto exige uma coleção de exemplos, uma margem e a comparação com a versão anterior. Isso se chama avaliação e tem um ato inteiro deste roteiro. Na suíte, fique com o que tem resposta única.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "noites-de-alarme",
            title: "Noites de alarme",
            level: "pratica",
            prompt:
              "Outra equipe exige que o modelo acerte 3 mensagens de 3 toda noite. O sistema acerta 90% das vezes, uma mensagem não influi na outra, e nada muda no código. De cada 100 noites, em cerca de quantas o teste reprova?",
            answer: 27,
            tolerance: 1,
            unit: "noites",
            hints: [
              "Calcule primeiro a chance de as três darem certo.",
              "São três acertos seguidos: 0,9 vezes 0,9 vezes 0,9. O resto é reprovação.",
            ],
            explain:
              "0,9 × 0,9 × 0,9 dá 0,729: em cerca de 73 noites passa, em 27 reprova. Diminuir a amostra não acalmou o alarme. E a equipe vai fazer o que a da abertura fez, porque um teste que reprova código certo ensina as pessoas a ignorá-lo.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "derrube-as-seis",
    title: "Derrube as seis",
    level: "desafio",
    runtime: "python",
    prompt: `Existem sete cópias de \`interpretar\`, a do capítulo 5: uma certa e seis com um defeito cada. A sua entrega é a tabela \`CASOS\`, em que cada linha é \`(nome, resposta, esperado)\`. Acrescente casos até derrubar as seis sem reprovar a certa. As quatro linhas iniciais não derrubam nenhuma.\nO que a função promete, na ordem em que confere:\n${REGRAS}\nO prazo é 5.000 ms. \`resposta(texto, motivo, ms)\` monta a entrada, e \`comparar(CASOS)\` mostra quem sobreviveu.`,
    setup: VERSOES,
    starter: `CASOS = [
    ("caso comum", resposta('{"assunto": "troca"}'), ("ok", "troca")),
    ("recusa vazia", resposta("", motivo="recusa"), ("recusa", None)),
    ("corte no meio", resposta('{"assunto": "tro', motivo="corte"), ("corte", None)),
    ("JSON quebrado", resposta('{"assunto": '), ("formato", None)),
]

comparar(CASOS)
`,
    solution: `CASOS = [
    ("caso comum", resposta('{"assunto": "troca"}'), ("ok", "troca")),
    ("recusa vazia", resposta("", motivo="recusa"), ("recusa", None)),
    ("corte no meio", resposta('{"assunto": "tro', motivo="corte"), ("corte", None)),
    ("JSON quebrado", resposta('{"assunto": '), ("formato", None)),
    ("no limite do prazo", resposta(ms=5000), ("ok", "troca")),
    ("um a mais que o prazo", resposta(ms=5001), ("prazo", None)),
    ("corte com JSON inteiro", resposta('{"assunto": "troca"}', motivo="corte"), ("corte", None)),
    ("maiúscula e espaço", resposta('{"assunto": " Troca "}'), ("ok", "troca")),
    ("motivo fora dos três", resposta(motivo="ferramenta"), ("desconhecido", None)),
    ("lista no lugar do objeto", resposta('["troca"]'), ("formato", None)),
    ("recusa com texto bom", resposta('{"assunto": "troca"}', motivo="recusa"), ("recusa", None)),
    ("assunto fora da lista", resposta('{"assunto": "atraso"}'), ("assunto", None)),
]

comparar(CASOS)
`,
    tests: [
      {
        name: "nenhum caso reprova a versão certa",
        hint: "Se a certa cai, o `esperado` daquela linha contradiz uma das promessas. Releia a ordem.",
        expr: "[caso[0] for caso in CASOS if not _passa(interpretar, caso)]",
        expect: "[]",
      },
      {
        name: "a versão 1 cai",
        hint: "Um número da lista de promessas separa o que vale do que não vale. Teste em cima dele.",
        expr: "len(_caiu_em(1, CASOS)) > 0",
        expect: "True",
      },
      {
        name: "a versão 2 cai",
        hint: "A tabela só tem um corte com o texto partido. E se o texto cortado abrir sem erro?",
        expr: "len(_caiu_em(2, CASOS)) > 0",
        expect: "True",
      },
      {
        name: "a versão 3 cai",
        hint: "Todos os assuntos da tabela inicial já vêm limpos.",
        expr: "len(_caiu_em(3, CASOS)) > 0",
        expect: "True",
      },
      {
        name: "a versão 4 cai",
        hint: "A lista de motivos do fornecedor pode crescer amanhã.",
        expr: "len(_caiu_em(4, CASOS)) > 0",
        expect: "True",
      },
      {
        name: "a versão 5 cai",
        hint: "Nem todo JSON válido é um objeto entre chaves.",
        expr: "len(_caiu_em(5, CASOS)) > 0",
        expect: "True",
      },
      {
        name: "a versão 6 cai",
        hint: "Uma recusa pode vir acompanhada de texto.",
        expr: "len(_caiu_em(6, CASOS)) > 0",
        expect: "True",
      },
    ],
    hints: [
      "Vá promessa por promessa e pergunte: que cópia preguiçosa passaria pelos casos que já tenho?",
      "`resposta(ms=5000)` muda só a demora. O texto e o motivo ficam bons.",
      "Combine o que parece não combinar: texto perfeito com motivo ruim, JSON válido com forma errada.",
    ],
    explain:
      "Os casos que derrubam têm algo em comum: neles, só uma coisa está errada, e o resto parece perfeito. Um corte com o texto partido não derruba nenhuma das seis: até a versão que aproveita cortes desiste quando o JSON não abre. Só o corte com o texto inteiro separa as duas. Faça o mesmo com o seu projeto: peça seis cópias sabotadas de uma função sua e veja quantas a suíte percebe. Tudo isto rodou sem rede e em menos de um segundo.",
  },
  recap: [
    "O que é seu tem resposta única e pede igualdade. O que o modelo escolhe pede uma propriedade.",
    "Dublê para uma decisão, gravação para o formato, simulado para o lote. Nenhum prova o serviço real.",
    "Comece a tabela pelas falhas, com um nome em cada caso.",
    "Relógio, espera e sorteio entram por parâmetro. Teste que dorme é lento e oscila.",
    "Suíte que nunca reprovou não provou nada: sabote o código e veja quem percebe.",
    "Taxa de acerto é avaliação. Num teste comum, ela vira alarme por sorteio.",
  ],
};
