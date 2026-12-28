import type { Lesson } from "@/domain/lesson";

// Arquivos de teste, e um `open` que se comporta como num Windows com Python 3.14: sem `encoding`,
// vale a tabela do sistema. Sem isso, a página perdoaria quem esquece de escrever a codificação.
const ARQUIVOS = `import builtins as _b
import os as _os


def open(
    file, mode="r", buffering=-1, encoding=None, errors=None, newline=None, closefd=True, opener=None
):
    if encoding is None and "b" not in mode:
        encoding = "cp1252"
    return _b.open(file, mode, buffering, encoding, errors, newline, closefd, opener)


def _arquivo(texto, nome="teste.jsonl"):
    with _b.open(nome, "w", encoding="utf-8", newline="") as f:
        f.write(texto)
    return nome


def _conteudo(nome):
    if not _os.path.exists(nome):
        return None
    with _b.open(nome, encoding="utf-8", newline="") as f:
        return f.read()


def _tenta(funcao, *entradas):
    try:
        return funcao(*entradas)
    except Exception as erro:
        return type(erro).__name__
`;

const LINHAS_DE_TESTE = String.raw`
_BOA = '{"id": 1, "motivo": "fim", "mensagem": "cadê a cobrança?"}'
_CORTADA = '{"id": 2, "motivo": "corte", "mens'


def _resumo(texto):
    r = ler_jsonl(_arquivo(texto))
    return r["lidas"], len(r["bons"]), [t["linha"] for t in r["tortas"]], r["em_branco"]


with _b.open("chamadas.jsonl", "w", encoding="utf-8") as _f:
    _f.write(_BOA + "\n" + _CORTADA + "\n\n" + _BOA.replace("1", "4", 1) + "\n")
with _b.open("outra-tabela.jsonl", "w", encoding="cp1252") as _f:
    _f.write(_BOA + "\n")
`;

// Guarda como estavam os dois arquivos no instante em que a pessoa pede a troca.
const ESPIAO = String.raw`
_TROCAS = []
_troca_real = getattr(_os.replace, "_real", _os.replace)


def _replace(src, dst, **opcoes):
    pasta = lambda c: _os.path.dirname(_os.path.abspath(c))
    _TROCAS.append((pasta(src) == pasta(dst), _conteudo(dst), _conteudo(src)))
    return _troca_real(src, dst, **opcoes)


_replace._real = _troca_real
_os.replace = _replace


def _quebra_no_meio():
    yield {"id": 1}
    raise RuntimeError("caiu")


def _na_troca():
    _TROCAS.clear()
    _os.makedirs("relatorios", exist_ok=True)
    gravar_jsonl(_arquivo('{"id": 0}\n', "relatorios/saida.jsonl"), [{"id": 1}, {"id": 2}])
    if not _TROCAS:
        return "ninguém chamou os.replace"
    mesma_pasta, antigo, novo = _TROCAS[-1]
    if not mesma_pasta:
        return "o temporário está em outra pasta"
    if antigo != '{"id": 0}\n':
        return "o arquivo final já tinha sido mexido"
    if len(novo.splitlines()) != 2:
        return "o temporário ainda não estava completo"
    return "troca certa"
`;

export const lesson: Lesson = {
  topicId: "ae-python-arquivos-e-formatos",
  opening:
    "O relatório da semana comemora: as respostas cortadas caíram de 8% para menos de 6%. Ninguém mexeu no limite de tamanho. O arquivo de registros tem 1.000 linhas e o relatório usou 970. As outras 30 foram gravadas pela metade no dia em que o disco encheu, e quase todas eram de respostas longas, justamente as que mais cortam. O leitor passou por cima delas sem dizer uma palavra.",
  goal: "No fim você lê um arquivo estragado prestando conta de cada linha, grava sem nunca deixar metade no lugar do bom, converte o número que veio da planilha e acha, no programa de outra pessoa, a linha em que o dado some.",
  chapters: [
    {
      id: "o-acento-trocado",
      title: "O acento trocado",
      covers: ["ae-python-arquivos-e-formatos--codificacao-escrita"],
      blocks: [
        {
          k: "texto",
          text: "Um arquivo guarda bytes, números de 0 a 255. Quem transforma bytes em letras é uma tabela, a codificação. Grave com uma tabela, leia com outra, e o texto muda sem erro nenhum:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O mesmo arquivo, duas leituras",
          code: `with open("motivo.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("cobrança")

with open("motivo.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())

with open("motivo.txt", encoding="cp1252") as arquivo:
    print(arquivo.read())`,
          notes: [
            {
              from: 1,
              text: '`"w"` abre para escrever e apaga o que havia. Sem essa letra, `open` só lê.',
            },
            {
              from: 2,
              text: "O que está recuado usa o arquivo. Quando o recuo termina, o `with` fecha.",
            },
            { from: 7, text: "`cp1252` é a tabela comum do Windows em português." },
          ],
          output: `cobrança
cobranÃ§a`,
        },
        {
          k: "texto",
          text: 'Em UTF-8, o `ç` ocupa dois bytes. A outra tabela lê cada byte como uma letra, e aparecem `Ã` e `§`. Escreva sempre `encoding="utf-8"`, ao ler e ao gravar. O Python 3.15 passou a usar UTF-8 quando você não diz nada; até o 3.14, valia a tabela do sistema, e o mesmo programa lia certo no Linux e errado no Windows. Escrever a codificação dá o mesmo resultado nos dois casos. Nos exercícios de código desta aula, o `open` imita o Windows com Python 3.14.',
        },
        {
          k: "texto",
          text: 'O caminho contrário faz barulho: ler como UTF-8 um arquivo gravado em `cp1252` levanta `UnicodeDecodeError`, e isso é bom. O perigo é calar a queixa. Com `errors="replace"`, o byte que não se entende vira `�`. Com `errors="ignore"`, ele some, e `cobrança` chega como `cobrana`. Nos dois casos a letra se perde na leitura, e quem grava por cima perde o original.',
        },
        {
          k: "texto",
          text: 'Para descobrir onde a troca aconteceu, olhe os bytes. `open(caminho, "rb")` abre sem tabela nenhuma, e o que sai na tela não passou por interpretação:',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Quem gravou o quê",
          code: `for tabela in ["utf-8", "cp1252"]:
    with open("motivo.txt", "w", encoding=tabela) as arquivo:
        arquivo.write("cobrança")
    with open("motivo.txt", "rb") as arquivo:
        print(tabela, arquivo.read())`,
          notes: [
            {
              from: 5,
              text: "O `b` antes das aspas quer dizer bytes, e `\\x` mostra o que não é letra comum.",
            },
          ],
          output: `utf-8 b'cobran\\xc3\\xa7a'
cp1252 b'cobran\\xe7a'`,
        },
        {
          k: "texto",
          text: "Dois bytes no lugar do `ç`: o arquivo está em UTF-8, e o engano é de quem lê. Um byte só: quem gravou fugiu do combinado. Quatro bytes, `\\xc3\\x83\\xc2\\xa7`: alguém leu com a tabela errada e gravou o resultado em UTF-8. Agora o estrago está dentro do arquivo, e corrigir a leitura já não basta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "de-onde-veio-o-estrago",
            title: "De onde veio o estrago?",
            level: "aquecimento",
            prompt:
              "Quatro jeitos de um acento aparecer num sistema. Ligue o que está na tela ao que aconteceu. Um deles nem é estrago.",
            pairs: [
              {
                left: "`cobranÃ§a`",
                right: "Gravaram em UTF-8 e leram com a tabela do Windows",
              },
              {
                left: "`cobran�a`",
                right: "Leram como UTF-8 um byte que não é, e mandaram trocar o que falhasse",
              },
              {
                left: "O programa parou com `UnicodeDecodeError`",
                right: "O arquivo não era UTF-8, e ninguém mandou esconder isso",
              },
              {
                left: "`cobran\\u00e7a` dentro de um JSON",
                right: "Escreveram a letra pelo código dela; qualquer leitor de JSON desfaz",
              },
            ],
            hints: [
              "Duas letras estranhas no lugar de uma: cada byte virou uma letra.",
              "O losango com interrogação entra no lugar do que não se conseguiu ler. A letra original não volta mais.",
            ],
            explain:
              "O primeiro caso ainda tem conserto, porque os bytes continuam certos: basta ler de novo com a tabela correta. No segundo, se alguém gravar o resultado, a letra se perdeu. O erro que para o programa é o mais barato dos quatro, porque aparece no dia em que nasce.",
          },
        },
      ],
    },
    {
      id: "o-que-o-json-muda",
      title: "O que o JSON muda no caminho",
      covers: ["ae-python-arquivos-e-formatos--json-e-seus-tipos"],
      blocks: [
        {
          k: "texto",
          text: "JSON é um jeito de escrever dados como texto, e quase toda API de modelo fala nele. `json.dumps` transforma um valor do Python em texto; `json.loads` faz a volta. O formato só conhece texto, número, verdadeiro ou falso, nulo, lista e objeto, que no Python vira dicionário. O que não está nessa lista muda no caminho, e às vezes calado. Sem o `s` no fim, `json.dump` e `json.load` fazem o mesmo direto num arquivo aberto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ida-e-volta",
            title: "Ida e volta",
            level: "pratica",
            prompt:
              "`contagem` usa números como chave. `faixa` é uma tupla, um grupo de valores entre parênteses que não muda depois de criado. O que o programa escreve? São três linhas, e um dicionário impresso usa aspas simples, como `{'a': 1}`.",
            lang: "python",
            code: `import json

contagem = {429: 3, 500: 1}
faixa = (300, 900)
print(json.loads(json.dumps(contagem)))
print(json.loads(json.dumps(faixa)))
print(json.loads(json.dumps(contagem)) == contagem)`,
            accept: ["{'429': 3, '500': 1}\n[300, 900]\nFalse"],
            hints: [
              "Num objeto JSON, o nome do campo é sempre texto.",
              "JSON só tem um tipo de sequência, a lista. No Python ela aparece entre colchetes.",
            ],
            explain:
              "A chave `429` voltou como `'429'`. Se o programa seguinte procurar `contagem[429]`, recebe `KeyError`; se usar `get(429, 0)`, recebe zero e conclui que não houve erro de limite. Converta as chaves com `int` logo depois de ler, ou use texto dos dois lados.",
          },
        },
        {
          k: "tabela",
          caption: "O que vai e o que volta",
          head: ["No Python", "Escrito em JSON", "De volta no Python"],
          rows: [
            ["`None`", "`null`", "`None`"],
            ["`True`", "`true`", "`True`"],
            ["`{429: 3}`", '`{"429": 3}`', "A chave virou texto"],
            ["`(300, 900)`", "`[300, 900]`", "A tupla virou lista"],
            ["`datetime(2026, 3, 20)`", "Não sai: `TypeError`", "Nada volta"],
          ],
        },
        {
          k: "texto",
          text: "Data nem chega a sair: `json.dumps` para com `TypeError`, porque `datetime` não existe em JSON. Escolha um formato e escreva a conversão dos dois lados. O ISO 8601 serve bem, com o fuso escrito junto.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "A data vai como texto e volta como data",
          code: `import json
from datetime import datetime, timezone

quando = datetime(2026, 3, 20, 14, 30, tzinfo=timezone.utc)
registro = {"motivo": "recusa", "assunto": "cobrança", "quando": quando.isoformat()}
linha = json.dumps(registro, ensure_ascii=False)
print(linha)

volta = json.loads(linha)
print(datetime.fromisoformat(volta["quando"]) == quando)`,
          notes: [
            {
              from: 6,
              text: "Sem `ensure_ascii=False`, o `ç` sairia como `\\u00e7`: correto, e ruim de ler.",
            },
          ],
          output: `{"motivo": "recusa", "assunto": "cobrança", "quando": "2026-03-20T14:30:00+00:00"}
True`,
        },
      ],
    },
    {
      id: "um-registro-por-linha",
      title: "Um registro por linha",
      covers: [
        "ae-python-arquivos-e-formatos--um-registro-por-linha",
        "ae-python-arquivos-e-formatos--uma-linha-por-vez",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma lista de mil chamadas num JSON só tem um problema: o colchete que fecha está no fim. Se o disco enche antes dele, nenhum leitor abre o arquivo, e as 999 chamadas boas vão junto. O JSONL, ou JSON Lines, põe um JSON completo em cada linha. Uma linha estragada estraga só a si mesma, e acrescentar um registro é escrever mais uma linha no fim. Num `.json` comum isso não funciona: outro objeto escrito no fim deixa dois JSON colados, que `json.load` recusa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "mais-uma-linha",
            title: "Mais uma linha no diário",
            level: "aquecimento",
            prompt:
              'O serviço registra cada chamada assim que ela termina. Complete para acrescentar no fim sem apagar o que já existe. Os modos de `open` são `"r"` (ler), `"w"` (apagar e escrever) e `"a"` (acrescentar).',
            lang: "python",
            template: `import json

def registrar(chamada):
    with open("chamadas.jsonl", {{1}}, {{2}}="utf-8") as arquivo:
        texto = json.{{3}}(chamada, ensure_ascii=False)
        arquivo.write(texto + {{4}})`,
            blanks: [
              { accept: ['"a"', "'a'", '"at"', "'at'", '"a+"', "'a+'"] },
              { accept: ["encoding"] },
              { accept: ["dumps"] },
              { accept: ['"\\n"', "'\\n'"] },
            ],
            hints: [
              'Com `"w"`, o diário teria sempre uma linha: a última.',
              "`write` não pula linha sozinho. O sinal de fim de linha é `\\n`, entre aspas.",
            ],
            explain:
              "Sem o `\\n`, a segunda chamada sai grudada na primeira, e a linha deixa de ser um JSON válido. O `json.dumps` nunca escreve uma quebra de linha de verdade dentro do texto: a que vier na mensagem do cliente sai como `\\n` escrito. É isso que garante um registro por linha.",
          },
        },
        {
          k: "texto",
          text: "Para ler, percorra o arquivo com `for`. Ele entrega uma linha por volta, e a anterior sai da memória. Já `arquivo.read()` traz tudo de uma vez: com um arquivo maior que a memória livre, a máquina trava antes da primeira conta. Há um segundo motivo para preferir o `for`:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um registro que vira dois",
          code: `import json

mensagem = {"id": 7, "mensagem": "Oi\\u2028quero trocar"}
with open("um.jsonl", "w", encoding="utf-8") as arquivo:
    arquivo.write(json.dumps(mensagem, ensure_ascii=False) + "\\n")

with open("um.jsonl", encoding="utf-8") as arquivo:
    print("com splitlines:", len(arquivo.read().splitlines()))

with open("um.jsonl", encoding="utf-8") as arquivo:
    for linha in arquivo:
        print("com for:", json.loads(linha) == mensagem)`,
          notes: [
            {
              from: 3,
              text: "`\\u2028` é um separador de linha invisível, que às vezes vem em texto colado de outro programa.",
            },
          ],
          output: `com splitlines: 2
com for: True`,
        },
        {
          k: "texto",
          text: "`splitlines()` corta em todo separador que o Unicode conhece, e não só em `\\n`. A mensagem do cliente é válida, e metade dela vira duas linhas tortas. O `for` sobre o arquivo só para no fim de linha de verdade.",
        },
      ],
    },
    {
      id: "a-linha-torta",
      title: "A linha torta e a conta que fecha",
      covers: [
        "ae-python-arquivos-e-formatos--linha-torta-separada",
        "ae-python-arquivos-e-formatos--conta-que-fecha",
      ],
      blocks: [
        {
          k: "texto",
          text: "Arquivo de verdade traz linha cortada, linha em branco e lixo. Quando `json.loads` recebe um texto quebrado, levanta `JSONDecodeError`. Para tratar o erro e seguir, use `try`: o Python tenta o bloco e, se der aquele erro, pula para o `except`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O erro diz onde o texto quebrou",
          code: `import json

for texto in ['{"id": 8}', '{"id": 8, "motivo": "co', "{'id': 8}"]:
    try:
        print("bom:", json.loads(texto))
    except json.JSONDecodeError as erro:
        print("torto:", erro)`,
          output: `bom: {'id': 8}
torto: Unterminated string starting at: line 1 column 21 (char 20)
torto: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)`,
        },
        {
          k: "texto",
          text: 'O leitor da abertura tinha um `except` com `continue`, que quer dizer: passe à próxima volta. Foi assim que 30 registros sumiram. A linha torta precisa ir para uma lista própria, com o número dela e o motivo. Para numerar, `enumerate(arquivo, start=1)` entrega o número junto com a linha, contando a partir de 1, como o editor de texto. E a linha em branco não chega vazia, porque traz o `\\n` e às vezes espaços. `linha.strip()` devolve o texto sem o espaço das pontas: se sobrar `""`, a linha está em branco.',
        },
        {
          k: "pense",
          question:
            "Eram 1.000 linhas, com 80 cortes de verdade. Sumiram 30 linhas, 25 delas de cortes. Que taxa de corte o relatório mostrou, e qual era a certa?",
          answer:
            "Mostrou 55 em 970, perto de 5,7%. A certa era 80 em 1.000, ou 8%. Três por cento de linhas perdidas esconderam quase um terço dos cortes, porque a perda não foi por sorteio: ela atingiu as respostas longas. Perda silenciosa costuma ter preferência, e quase sempre pelo que você mais queria ver.",
        },
        {
          k: "diagrama",
          caption:
            "Cada linha lida sai por uma das três portas. Se a soma das três não der o total lido, existe uma quarta porta que ninguém viu.",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "lida", label: "Linha lida", hint: "conta 1" },
              { id: "branco", label: "Em branco", hint: "conta 1" },
              { id: "torta", label: "Torta", hint: "número e motivo" },
              { id: "bom", label: "Registro bom", accent: true },
            ],
            edges: [
              { from: "lida", to: "branco", label: "só espaços" },
              { from: "lida", to: "torta", label: "não é um objeto JSON" },
              { from: "lida", to: "bom", label: "é um dicionário" },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-sumiram",
            title: "Quantas sumiram?",
            level: "aquecimento",
            prompt:
              "O leitor de um colega terminou sem erro e mostrou: 2.400 linhas lidas, 2.311 registros bons, 52 linhas tortas, 18 em branco. Quantas linhas saíram por uma porta que ele não contou?",
            answer: 19,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Some os três destinos e compare com o total lido.",
              "2.311 + 52 + 18 dá 2.381.",
            ],
            explain:
              "Faltam 19. Num caso assim, procure um `if` que descarta registro sem avisar, como um filtro por motivo ou por data no meio da leitura. A conta não diz qual é o defeito, só que ele existe. Sem ela, 19 linhas a menos em 2.400 passam despercebidas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "leitor-que-presta-conta",
            title: "O leitor que presta conta",
            level: "pratica",
            runtime: "python",
            prompt:
              'Escreva `ler_jsonl(caminho)`. O arquivo está em UTF-8. Ela devolve um dicionário com:\n- `"lidas"`: o total de linhas do arquivo;\n- `"bons"`: a lista dos registros, como dicionários;\n- `"tortas"`: uma lista de dicionários com `"linha"` (o número, a partir de 1) e `"motivo"` (um texto seu ou o do erro);\n- `"em_branco"`: quantas linhas só têm espaço ou nada.\nA última linha conta mesmo que o arquivo não termine com `\\n`. Byte que não é UTF-8 não some calado: deixe o erro aparecer ou ponha a linha nas tortas. Linha que é JSON válido mas não é um objeto, como `42` ou `null`, também é torta. `isinstance(x, dict)` diz se `x` é um dicionário.',
            setup: ARQUIVOS + LINHAS_DE_TESTE,
            starter: `import json


def ler_jsonl(caminho):
    bons = []
    with open(caminho) as arquivo:
        for linha in arquivo:
            try:
                bons.append(json.loads(linha))
            except json.JSONDecodeError:
                continue
    return {"lidas": len(bons), "bons": bons, "tortas": [], "em_branco": 0}


print(ler_jsonl("chamadas.jsonl"))
`,
            solution: `import json


def ler_jsonl(caminho):
    lidas = 0
    em_branco = 0
    bons = []
    tortas = []
    with open(caminho, encoding="utf-8") as arquivo:
        for numero, linha in enumerate(arquivo, start=1):
            lidas += 1
            if linha.strip() == "":
                em_branco += 1
                continue
            try:
                registro = json.loads(linha)
            except json.JSONDecodeError as erro:
                tortas.append({"linha": numero, "motivo": str(erro)})
                continue
            if isinstance(registro, dict):
                bons.append(registro)
            else:
                tortas.append({"linha": numero, "motivo": "não é um objeto"})
    return {"lidas": lidas, "bons": bons, "tortas": tortas, "em_branco": em_branco}


print(ler_jsonl("chamadas.jsonl"))
`,
            tests: [
              {
                name: "a conta fecha: 5 lidas, 3 boas, a 2 torta, 1 em branco",
                hint: "Conte `lidas` antes de decidir o destino da linha.",
                expr: `_resumo(_BOA + "\\n" + _CORTADA + "\\n\\n" + _BOA + "\\n" + _BOA + "\\n")`,
                expect: "(5, 3, [2], 1)",
              },
              {
                name: "o número da linha conta também as em branco",
                hint: "Use `enumerate(arquivo, start=1)`, e não o tamanho de uma lista.",
                expr: `_resumo("\\n   \\n" + _BOA + "\\n" + _CORTADA + "\\n" + _CORTADA + "\\n")`,
                expect: "(5, 1, [4, 5], 2)",
              },
              {
                name: "toda linha torta tem um motivo escrito",
                hint: "`str(erro)` transforma o erro em texto.",
                expr: `[isinstance(t["motivo"], str) and t["motivo"].strip() != "" for t in ler_jsonl(_arquivo(_CORTADA + "\\nnull\\n"))["tortas"]]`,
                expect: "[True, True]",
              },
              {
                name: "42, null e lista não são registro",
                hint: "`json.loads` aceita os três. Confira com `isinstance(registro, dict)`.",
                expr: `_resumo("42\\n" + _BOA + "\\nnull\\n[1, 2]\\n")`,
                expect: "(4, 1, [1, 3, 4], 0)",
              },
              {
                name: "o acento chega inteiro",
                hint: 'Aqui o `open` sem `encoding` lê com a tabela do Windows. Escreva `encoding="utf-8"`.',
                expr: `ler_jsonl(_arquivo(_BOA + "\\n"))["bons"][0]["mensagem"]`,
                expect: "'cadê a cobrança?'",
              },
              {
                name: "a última linha conta mesmo sem fim de linha",
                hint: "Quando a gravação cai, a linha cortada é a última e não tem `\\n`. Conte linhas, e não sinais de fim de linha.",
                expr: `_resumo(_BOA + "\\n" + _CORTADA)`,
                expect: "(2, 1, [2], 0)",
              },
              {
                name: "arquivo em outra tabela não passa calado",
                hint: "`errors` com `ignore` ou `replace` estraga a letra sem avisar. Sem ele, a leitura para com `UnicodeDecodeError`.",
                expr: `(lambda r: r == "UnicodeDecodeError" or [t["linha"] for t in r["tortas"]] == [1])(_tenta(ler_jsonl, "outra-tabela.jsonl"))`,
                expect: "True",
              },
              {
                name: "mensagem com separador raro continua sendo uma linha",
                hint: "Percorra o arquivo com `for`. `splitlines()` corta demais.",
                expr: `_resumo('{"mensagem": "Oi\\u2028quero trocar"}\\n')`,
                expect: "(1, 1, [], 0)",
              },
              {
                name: "arquivo vazio devolve tudo zerado",
                hint: "Os contadores precisam existir antes do `for`.",
                expr: `_resumo("")`,
                expect: "(0, 0, [], 0)",
              },
            ],
            hints: [
              "Dentro do `for`, resolva um destino por vez: primeiro a linha em branco, depois a torta, por fim a boa.",
              '`linha.strip() == ""` reconhece a linha em branco, porque `strip` tira espaços e o fim de linha.',
              "No `except json.JSONDecodeError as erro`, acrescente o número e `str(erro)` à lista `tortas` antes do `continue`.",
            ],
            explain:
              "O `continue` voltou, e agora ele só roda depois que a linha foi anotada. O `except` cita um erro só: se um byte não for UTF-8 ou o arquivo não existir, o programa para com barulho, que é o que você quer. Repare que a função não decide se dá para seguir: ela entrega os números, e quem chamou decide.",
          },
        },
        {
          k: "texto",
          text: "A conta mostra a perda; um limite impede que ela vire relatório. Escolha quanto de linha torta você aceita, por exemplo 1 em cada 100, e pare o programa acima disso. `raise` levanta um erro seu, com a mensagem que você quiser:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Acima do limite, o programa para",
          code: `def exigir_pouca_perda(lidas, tortas, limite=0.01):
    if tortas > limite * lidas:
        raise ValueError(f"{tortas} linhas tortas em {lidas}: confira o arquivo")


exigir_pouca_perda(lidas=1000, tortas=4)
print("4 em 1000: segue")
exigir_pouca_perda(lidas=1000, tortas=30)
print("esta linha nunca roda")`,
          notes: [
            {
              from: 1,
              text: "`limite=0.01` é um valor padrão: vale quando quem chama não diz outro.",
            },
          ],
          output: `4 em 1000: segue
Traceback (most recent call last):
  File "programa.py", line 8, in <module>
    exigir_pouca_perda(lidas=1000, tortas=30)
    ~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "programa.py", line 3, in exigir_pouca_perda
    raise ValueError(f"{tortas} linhas tortas em {lidas}: confira o arquivo")
ValueError: 30 linhas tortas em 1000: confira o arquivo`,
        },
        {
          k: "texto",
          text: "Um relatório que não saiu incomoda alguém hoje. Um relatório errado incomoda meses depois, quando a decisão já foi tomada. O número do limite é escolha da equipe e fica escrito no código, à vista.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Uma segunda opinião",
          text: "No terminal, `wc -l chamadas.jsonl` conta as linhas sem passar pelo seu programa. Ele conta os sinais de fim de linha: se o arquivo não termina com um, a última linha fica de fora, e o número vem um a menos que o seu.",
        },
      ],
    },
    {
      id: "gravar-por-troca",
      title: "Gravar sem deixar metade",
      covers: ["ae-python-arquivos-e-formatos--gravar-por-troca"],
      blocks: [
        {
          k: "texto",
          text: 'Abrir com `"w"` apaga o arquivo antigo na hora, antes de escrever a primeira letra do novo. Se o programa cair no registro 400 de 1.000, o resultado de ontem já não existe e o de hoje está pela metade. Quem abrir o arquivo nessa hora, uma pessoa ou outro programa, lê 400 registros e acredita neles. A saída é escrever em outro nome, ao lado, e trocar no fim com `os.replace(temporario, final)`.',
        },
        {
          k: "tabela",
          caption: "O que encontra quem abre o arquivo final",
          head: ["O programa caiu…", 'Gravando direto com "w"', "Gravando por troca"],
          rows: [
            ["antes de abrir", "O antigo", "O antigo"],
            ["no meio da escrita", "Metade do novo", "O antigo, inteiro"],
            ["depois do fim", "O novo", "O novo"],
          ],
        },
        {
          k: "texto",
          text: "A troca acontece de uma vez só: quem lê vê o antigo ou o novo, nunca uma mistura. Isso vale quando os dois nomes estão no mesmo sistema de arquivos, e por isso o temporário fica na mesma pasta. A troca também só pode vir depois que o arquivo fechou. Enquanto ele está aberto, parte do texto ainda espera na memória.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "gravar-sem-medo",
            title: "Grave sem medo de cair",
            level: "pratica",
            runtime: "python",
            prompt:
              "Escreva `gravar_jsonl(caminho, registros)`:\n- um JSON por linha, em UTF-8, com os acentos legíveis e `\\n` no fim de cada linha;\n- primeiro num arquivo temporário da mesma pasta;\n- só depois de ele fechar, `os.replace` põe o temporário no lugar do final.\nSe um erro acontecer no meio, o arquivo antigo continua inteiro e o erro segue para quem chamou. A gravação seguinte não aproveita nada do temporário que sobrou.",
            setup: ARQUIVOS + ESPIAO,
            starter: `import json
import os


def gravar_jsonl(caminho, registros):
    with open(caminho, "w", encoding="utf-8") as arquivo:
        for registro in registros:
            arquivo.write(json.dumps(registro) + "\\n")


gravar_jsonl("saida.jsonl", [{"id": 1, "assunto": "cobrança"}])
with open("saida.jsonl", encoding="utf-8") as arquivo:
    print(arquivo.read())
`,
            solution: `import json
import os


def gravar_jsonl(caminho, registros):
    temporario = f"{caminho}.tmp"
    with open(temporario, "w", encoding="utf-8") as arquivo:
        for registro in registros:
            arquivo.write(json.dumps(registro, ensure_ascii=False) + "\\n")
    os.replace(temporario, caminho)


gravar_jsonl("saida.jsonl", [{"id": 1, "assunto": "cobrança"}])
with open("saida.jsonl", encoding="utf-8") as arquivo:
    print(arquivo.read())
`,
            tests: [
              {
                name: "se um erro acontece no meio, o arquivo antigo continua inteiro",
                hint: 'Abrir o caminho final com `"w"` já apaga o antigo.',
                expr: `(gravar_jsonl(_arquivo('{"id": 0}\\n', "velho.jsonl"), [{"id": 0}]), _tenta(gravar_jsonl, "velho.jsonl", _quebra_no_meio()), _conteudo("velho.jsonl"))[1:]`,
                expect: `('RuntimeError', '{"id": 0}\\n')`,
              },
              {
                name: "na hora da troca, o temporário está completo e na mesma pasta",
                hint: "O nome do temporário sai do caminho inteiro, com a pasta. E `os.replace` vem depois do `with`, sem recuo: antes disso o arquivo ainda está aberto.",
                expr: "_na_troca()",
                expect: "'troca certa'",
              },
              {
                name: "um registro por linha, na ordem, com fim de linha em todos",
                hint: '`write` não pula linha: some `"\\n"` a cada registro.',
                expr: `(gravar_jsonl("a.jsonl", [{"id": 2}, {"id": 1}]), [__import__("json").loads(x) for x in _conteudo("a.jsonl").split("\\n")[:-1]], _conteudo("a.jsonl").endswith("\\n"))[1:]`,
                expect: "([{'id': 2}, {'id': 1}], True)",
              },
              {
                name: "o acento fica legível no arquivo",
                hint: "`json.dumps` troca o acento por um código, a menos que receba `ensure_ascii=False`.",
                expr: `(gravar_jsonl("b.jsonl", [{"assunto": "cobrança"}]), "cobrança" in _conteudo("b.jsonl"))[1]`,
                expect: "True",
              },
              {
                name: "depois de uma queda, a gravação seguinte sai limpa",
                hint: 'O temporário sobrou com um pedaço. Abra com `"w"`, que apaga, e não com `"a"`.',
                expr: `(_tenta(gravar_jsonl, "d.jsonl", _quebra_no_meio()), gravar_jsonl("d.jsonl", [{"id": 5}]), __import__("json").loads(_conteudo("d.jsonl")))[2]`,
                expect: "{'id': 5}",
              },
              {
                name: "gravar de novo troca o conteúdo, sem acumular",
                hint: "O arquivo final tem só o que veio na última chamada, mesmo que seja nada.",
                expr: `(gravar_jsonl("c.jsonl", [{"id": 1}]), gravar_jsonl("c.jsonl", []), _conteudo("c.jsonl"))[2]`,
                expect: "''",
              },
            ],
            hints: [
              'Crie o nome do temporário a partir do final: `f"{caminho}.tmp"` já fica na mesma pasta.',
              "A linha do `os.replace` fica no recuo do `with`, e não dentro dele.",
            ],
            explain:
              "Quando a gravação cai, sobra um `.tmp` pela metade. Ninguém lê esse nome, e a próxima execução escreve por cima. Dois limites: se dois programas gravarem o mesmo arquivo ao mesmo tempo, cada um precisa do seu temporário; e contra falta de energia ainda falta pedir ao sistema que leve os dados ao disco, com `arquivo.flush()` e `os.fsync(arquivo.fileno())` antes de fechar.",
          },
        },
      ],
    },
    {
      id: "csv-tudo-e-texto",
      title: "No CSV, tudo é texto",
      covers: ["ae-python-arquivos-e-formatos--csv-sem-surpresa"],
      blocks: [
        {
          k: "texto",
          text: "O CSV é a língua das planilhas: uma linha por registro, valores separados por um sinal. Ele não guarda tipo nenhum. Mande um registro e leia de volta:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O que sobra do registro",
          code: `import csv

registro = {"id": 7, "ms": 812, "saida": None, "urgente": True, "resumo": ""}
with open("um.csv", "w", encoding="utf-8", newline="") as arquivo:
    escritor = csv.DictWriter(arquivo, registro.keys(), delimiter=";")
    escritor.writeheader()
    escritor.writerow(registro)

with open("um.csv", encoding="utf-8", newline="") as arquivo:
    for linha in csv.DictReader(arquivo, delimiter=";"):
        print(linha)`,
          notes: [
            {
              from: 4,
              text: '`newline=""` deixa o módulo `csv` cuidar do fim de linha. Sem ele, no Windows aparecem linhas vazias entre os registros.',
            },
            { from: 5, text: "Planilha em português costuma usar `;`. Olhe o arquivo antes." },
          ],
          output: "{'id': '7', 'ms': '812', 'saida': '', 'urgente': 'True', 'resumo': ''}",
        },
        {
          k: "texto",
          text: '`saida` era `None`, uma contagem que ninguém fez. `resumo` era um texto vazio de verdade. Voltaram iguais, e não há como separar. E `"False"`, com aspas, conta como verdadeiro num `if`, porque é um texto com letras dentro. Quem lê CSV precisa de uma regra escrita para cada coluna. E precisa do módulo `csv`: separar com `split(";")` quebra na primeira mensagem que tiver ponto e vírgula dentro. O módulo põe aspas em volta dela ao gravar e desfaz ao ler.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma marca no começo, uma coluna a menos",
          code: `import csv

with open("planilha.csv", "w", encoding="utf-8-sig", newline="") as arquivo:
    arquivo.write("id;ms\\n7;812\\n8\\n")

for tabela in ["utf-8", "utf-8-sig"]:
    with open("planilha.csv", encoding=tabela, newline="") as arquivo:
        for linha in csv.DictReader(arquivo, delimiter=";"):
            print(tabela, linha)`,
          notes: [
            {
              from: 3,
              text: "`utf-8-sig` grava três bytes antes do texto, uma marca que alguns programas do Windows põem.",
            },
            { from: 4, text: "A segunda linha de dados tem só o `id`." },
          ],
          output: `utf-8 {'\\ufeffid': '7', 'ms': '812'}
utf-8 {'\\ufeffid': '8', 'ms': None}
utf-8-sig {'id': '7', 'ms': '812'}
utf-8-sig {'id': '8', 'ms': None}`,
        },
        {
          k: "texto",
          text: 'Lida como `utf-8`, a marca gruda no nome da primeira coluna, e `linha["id"]` dá `KeyError` num arquivo que parece certo. Para CSV de planilha, leia com `utf-8-sig`: ele tira a marca quando ela existe e lê igual quando não existe. E repare no `8`: coluna que nem veio na linha chega como `None`, e não como texto vazio.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma regra por coluna",
          code: `def logico(texto):
    return {"True": True, "False": False}[texto]


REGRAS = {"id": int, "ms": int, "urgente": logico, "resumo": str}
linha = {"id": "7", "ms": "812", "urgente": "False", "resumo": ""}
print({coluna: REGRAS[coluna](valor) for coluna, valor in linha.items()})`,
          notes: [
            {
              from: 2,
              text: "Só dois textos são aceitos. Um `sim` inesperado dá `KeyError` em vez de virar verdadeiro.",
            },
            { from: 5, text: "Função também é um valor: aqui ela fica guardada no dicionário." },
            { from: 7, text: "`items()` entrega nome e valor a cada volta." },
          ],
          output: "{'id': 7, 'ms': 812, 'urgente': False, 'resumo': ''}",
        },
        {
          k: "texto",
          text: "Com as regras na mão, dá para fazer a prova da volta: grave, leia, converta e compare com o registro original, campo por campo. O que não bater é o que o CSV perdeu. Se a lista incomodar, guarde em JSONL e use CSV só na última etapa, para a planilha.",
        },
        {
          k: "pense",
          question:
            'Na planilha está escrito `1.234`. São mil duzentos e trinta e quatro ou um vírgula dois? O que `float("1.234")` responde?',
          answer:
            "Responde 1,234, porque o Python usa o ponto como separador decimal. Numa planilha brasileira é mil e tanto. O texto sozinho não decide: quem decide é a origem do arquivo. Por isso a regra é sua e fica escrita, em vez de tentar um jeito e, se falhar, o outro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "numero-da-planilha",
            title: "O número da planilha",
            level: "pratica",
            runtime: "python",
            prompt:
              'Escreva `numero_br(texto)`, para uma coluna no padrão brasileiro:\n- `1.234,56` devolve o número `1234.56`, do tipo `float`;\n- vazio ou só espaços devolve `None`: ninguém informou;\n- qualquer coisa fora do padrão, como `1,234.56`, `1.5` ou `abc`, levanta `ValueError`.\nO padrão já vem pronto em `NUMERO_BR`: `NUMERO_BR.fullmatch(texto)` devolve `None` quando o texto não combina com ele. Para levantar o erro, escreva `raise ValueError("explicação")`.',
            setup: ARQUIVOS,
            starter: `import re

# combina com 812, 1.234 e -1.234,56; não combina com 1.5 nem com 1,234.56
NUMERO_BR = re.compile(r"-?(\\d{1,3}(\\.\\d{3})+|\\d+)(,\\d+)?")


def numero_br(texto):
    return float(texto.replace(".", "").replace(",", "."))


print(numero_br("1.234,56"))
try:
    print("aceitou", numero_br("1,234.56"))
except ValueError as erro:
    print("recusou:", erro)
`,
            solution: `import re

# combina com 812, 1.234 e -1.234,56; não combina com 1.5 nem com 1,234.56
NUMERO_BR = re.compile(r"-?(\\d{1,3}(\\.\\d{3})+|\\d+)(,\\d+)?")


def numero_br(texto):
    texto = texto.strip()
    if texto == "":
        return None
    if NUMERO_BR.fullmatch(texto) is None:
        raise ValueError(f"esperava algo como 1.234,56 e veio {texto!r}")
    return float(texto.replace(".", "").replace(",", "."))


print(numero_br("1.234,56"))
try:
    print("aceitou", numero_br("1,234.56"))
except ValueError as erro:
    print("recusou:", erro)
`,
            tests: [
              {
                name: "milhar com ponto e decimal com vírgula",
                hint: "Tire os pontos primeiro; depois troque a vírgula por ponto.",
                expr: `[numero_br(x) for x in ("1.234,56", "1.234.567", "812", "-3,5", " 0,75 ")]`,
                expect: "[1234.56, 1234567.0, 812.0, -3.5, 0.75]",
              },
              {
                name: "vazio é ausência, e zero é zero",
                hint: "Trate o texto vazio antes de converter. Zero informado continua zero.",
                expr: `[numero_br(""), numero_br("  "), numero_br("0"), numero_br("0,00")]`,
                expect: "[None, None, 0.0, 0.0]",
              },
              {
                name: "número no padrão americano é recusado, não adivinhado",
                hint: "`1,234.56` viraria 1.23456 sem aviso. Confira o padrão antes de converter.",
                expr: `[_tenta(numero_br, x) for x in ("1,234.56", "1.5", "12.34")]`,
                expect: "['ValueError', 'ValueError', 'ValueError']",
              },
              {
                name: "texto que não é número é recusado",
                hint: "Levante `ValueError`. Devolver `None` diria que ninguém informou.",
                expr: `[_tenta(numero_br, x) for x in ("abc", "812 ms", "-")]`,
                expect: "['ValueError', 'ValueError', 'ValueError']",
              },
            ],
            hints: [
              "São três perguntas em ordem: está vazio? combina com o padrão? então converta.",
              "Use `if NUMERO_BR.fullmatch(texto) is None:` e, dentro dele, o `raise`.",
            ],
            explain:
              "O ponto de partida transforma `1,234.56` em `1.23456`: mil e tantos viram um e pouco, e nenhuma linha reclama. Recusar com `ValueError` manda o registro para a lista das tortas, onde alguém vê. E o vazio volta como `None`, porque zero seria uma afirmação que ninguém fez. Se a coluna nem veio, o `DictReader` entrega `None`, e o `strip` para com `AttributeError`: trate esse caso antes de chamar a função.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "cinco-perdas-num-importador",
    title: "Cinco perdas num importador",
    level: "desafio",
    prompt:
      "Um assistente de IA escreveu este importador. Ele roda, não dá erro e mostra os totais. Em uma semana de uso, apareceram cinco queixas, e cada uma nasce em uma linha só:\n1. Algumas mensagens vieram de outro programa, em `cp1252`. No painel, `cobrança` aparece como `cobrana`, sem aviso.\n2. Uma mensagem válida, com o separador `\\u2028` no meio, virou duas linhas estragadas.\n3. Somando bons e em branco, faltam 30 linhas, e ninguém sabe quais são.\n4. A demora média despencou no dia em que o serviço caiu antes de medir.\n5. O programa parou durante a gravação, e o CSV bom da véspera ficou pela metade.\nMarque as cinco linhas. Na terceira queixa, marque a linha que descarta o registro, e não a que captura o erro.",
    lang: "python",
    code: `import csv
import json


def importar(origem, destino):
    bons = []
    em_branco = 0
    with open(origem, encoding="utf-8", errors="ignore") as arquivo:
        texto = arquivo.read()
    for linha in texto.splitlines():
        if linha.strip() == "":
            em_branco += 1
            continue
        try:
            registro = json.loads(linha)
        except json.JSONDecodeError:
            continue
        registro["ms"] = registro.get("ms", 0)
        bons.append(registro)
    with open(destino, "w", encoding="utf-8", newline="") as arquivo:
        colunas = ["id", "motivo", "ms", "mensagem"]
        escritor = csv.DictWriter(arquivo, colunas)
        escritor.writeheader()
        escritor.writerows(bons)
    print(len(bons), "bons,", em_branco, "em branco")`,
    lines: [8, 10, 17, 18, 20],
    hints: [
      "Leia uma queixa por vez e percorra o caminho do dado: abrir, separar em linhas, interpretar, completar, gravar.",
      "Para a terceira, veja o que acontece com a linha torta: há dois `continue`, e só um deles contou antes de seguir.",
      "A quarta está no valor que entra no lugar da demora que faltou. A quinta, no arquivo que é aberto para escrever.",
    ],
    explain:
      "As correções, na ordem: tirar o `errors` e deixar a leitura reclamar; percorrer o arquivo com `for`; anotar número e motivo antes do `continue`; deixar `ms` ausente e contar quantos são; gravar num `.tmp` e trocar no fim. O último `print` também engana, porque mostra dois números que não fecham com o total lido. Ao revisar código gerado, procure primeiro o `except` que só segue adiante e o `get` com zero: os dois fazem o erro sumir da tela e ficar no relatório.",
  },
  recap: [
    'Escreva `encoding="utf-8"` ao ler e ao gravar, em qualquer versão do Python, e não cale o erro de leitura.',
    "JSON muda chave numérica para texto, tupla para lista, e recusa data. Decida a conversão dos dois lados.",
    'Em JSONL, percorra o arquivo com `for` e acrescente com o modo `"a"` e um `\\n` no fim.',
    "Lidas = boas + tortas + em branco. Linha torta guarda número e motivo.",
    "Grave num temporário da mesma pasta e troque com `os.replace` depois de fechar.",
    "No CSV tudo volta como texto, e vazio não distingue ausência. Converta com uma regra e recuse o resto.",
  ],
};
