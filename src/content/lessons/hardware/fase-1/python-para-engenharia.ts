import type { Lesson } from "@/domain/lesson";

// Conferido em: docs.python.org (venv, struct, argparse, logging); pyserial 3.5; pytest 9; pandas 3 e NumPy 2;
// PyVISA. As saídas com essas bibliotecas vêm de execução real, com porta serial virtual e fonte simulada
// (pyvisa-sim). CRC-8 de polinômio 0x07: o valor de conferência de "123456789" é 0xF4.
const CRC8 = `def crc8(dados):
    crc = 0
    for b in dados:
        crc ^= b
        for _ in range(8):
            if crc & 0x80:
                crc = ((crc << 1) ^ 0x07) & 0xFF
            else:
                crc = crc << 1
    return crc
`;

const LE_LINHA = `import re


def le_linha(linha):
    corpo, _, crc = linha.strip().rpartition(b";CRC=")
    try:
        if int(crc, 16) != crc8(corpo):
            return None
        m = re.fullmatch(r"T=(-?\\d+\\.\\d);H=(\\d+)", corpo.decode("ascii"))
    except ValueError:
        return None
    return (float(m[1]), int(m[2])) if m else None
`;

const COM_CRC = `

def com_crc(texto):
    corpo = texto.encode("ascii")
    return corpo + b";CRC=%02X\\r\\n" % crc8(corpo)
`;

export const lesson: Lesson = {
  topicId: "python-para-engenharia",
  opening:
    "Às dez da noite você deixa um script lendo o sensor e vai dormir. De manhã, o arquivo tem 11 minutos de leituras. Às 22h11 um motor ligou na oficina, uma linha chegou como `T=2#.5`, e o programa morreu ali. O que um programa que passa a noite sozinho faz de diferente?",
  goal: "No fim você decodifica um quadro binário com CRC, acha o que trava um script de serial, testa um leitor sem ligar a placa, tira de uma noite de dados o gráfico e a frequência de um ruído, põe uma medida automática em ordem segura e escreve o coletor que aguenta até de manhã.",
  chapters: [
    {
      id: "python-em-dez-minutos",
      title: "O Python que a bancada usa",
      covers: [
        "python-para-engenharia--fundamentos-da-linguagem",
        "python-para-engenharia--ambientes-virtuais",
      ],
      blocks: [
        {
          k: "codigo",
          lang: "python",
          title: "Quase tudo de que você precisa",
          code: `def media(valores):
    if not valores:
        return None
    return sum(valores) / len(valores)


sensor = {"nome": "estufa", "porta": "/dev/estufa"}
graus = [24.5, 24.7, 25.1]
graus.append(25.3)
altos = [g for g in graus if g > 25]

print(f"{sensor['nome']}: {media(graus):.2f}")
print(altos, graus[0], graus[-1], len(graus))
print(media([]))`,
          notes: [
            {
              from: 1,
              to: 4,
              text: "O recuo marca o que está dentro. Lista vazia conta como falso.",
            },
            { from: 7, text: "Dicionário: acha o valor por um nome." },
            { from: 8, to: 9, text: "Lista: cresce, e guarda a ordem." },
            { from: 10, text: "Compreensão: uma lista nova, com um filtro." },
            { from: 12, text: "`:.2f` escreve com duas casas. O separador é o ponto." },
            { from: 13, text: "A posição começa em 0, e `-1` é a última." },
          ],
          output: "estufa: 24.90\n[25.1, 25.3] 24.5 25.3 4\nNone",
        },
        {
          k: "texto",
          text: 'Quem vem do C estranha três coisas. A variável não tem tipo declarado: quem tem tipo é o valor. O inteiro não enche, cresce o quanto precisar. E o programa roda direto, sem compilar, então o erro da linha 40 só aparece quando a linha 40 roda. Um arquivo `.py` pode ser usado por outro, com `import`. O que só deve rodar quando ele é o programa principal fica dentro de `if __name__ == "__main__":`.',
        },
        {
          k: "texto",
          text: 'Quando algo dá errado, o Python lança uma exceção, e quem não a trata morre. `float("2#.5")` lança `ValueError`. Com `try` e `except ValueError`, você diz o que fazer naquele caso, e só naquele. Um `except:` sem nome engole tudo, inclusive o seu erro de digitação. Se a mensagem parar o programa, leia de baixo para cima: a última linha diz o que houve, e a de cima, onde.',
        },
        {
          k: "texto",
          text: "As bibliotecas vão numa pasta do projeto, o ambiente virtual. `python3 -m venv .venv` cria, `source .venv/bin/activate` entra, e `pip install pyserial` instala ali dentro. No Python do sistema não: o próprio Linux depende dele. Anote as versões em `requirements.txt`, com `pip freeze > requirements.txt`, e outra pessoa refaz tudo com `pip install -r requirements.txt`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-que-sobra-das-leituras",
            title: "O que sobra das leituras",
            level: "aquecimento",
            prompt:
              "O programa separa leituras boas de ruins. Escreva as três linhas que ele mostra. Número com casa decimal sai com ponto.",
            lang: "python",
            code: `leituras = ["24.5", "", "25.0", "2#.5", "23.5"]
boas = []
ruins = 0
for texto in leituras:
    try:
        boas.append(float(texto))
    except ValueError:
        ruins += 1

print(boas[-1], ruins)
print(len([g for g in boas if g > 24]))
print(f"{sum(boas) / len(boas):.2f}")`,
            accept: ["23.5 2\n2\n24.33", "23,5 2\n2\n24,33"],
            hints: [
              '`float("")` também lança `ValueError`.',
              "Sobram três leituras em `boas`. Some e divida, com duas casas.",
            ],
            explain:
              "O `try` está dentro do laço: uma leitura ruim custa uma leitura, e a coleta segue. Com o `try` por fora do `for`, a primeira ruim encerraria tudo, que foi o que aconteceu às 22h11.",
          },
        },
      ],
    },
    {
      id: "bytes-e-assinatura",
      title: "Bytes e assinatura",
      covers: ["python-para-engenharia--bytes-e-struct"],
      blocks: [
        {
          k: "texto",
          text: 'Da serial chegam `bytes`, e não texto. Você os escreve com um `b` na frente: `b"T=24.5"`. Cada posição é um número de 0 a 255. `bytes` não muda depois de criado. Para juntar pedaços que vão chegando, use `bytearray`: `fila += porta.read(64)` acrescenta no fim, e `del fila[:6]` tira do começo os seis que você já usou. Para montar inteiros a partir deles, o módulo `struct` recebe uma receita: `<` é byte menos importante primeiro, `>` é o contrário, `B` é 1 byte, `H` são 2 sem sinal, `h` são 2 com sinal e `I` são 4 sem sinal.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Ida e volta com struct",
          code: `import struct

quadro = struct.pack("<HhI", 7, -150, 60000)
print(quadro.hex(" "))
print(struct.unpack("<HhI", quadro))
print(quadro[0], len(quadro[:4]))`,
          output: "07 00 6a ff 60 ea 00 00\n(7, -150, 60000)\n7 4",
        },
        {
          k: "texto",
          text: "Mas como saber que os bytes chegaram inteiros? Quem envia faz uma conta com todos eles e manda o resultado junto. Quem recebe refaz e compara. Somar é a conta mais simples, e deixa passar dois bytes trocados de lugar. O CRC embaralha a cada bit e pega isso quase sempre: com 8 bits de assinatura, cerca de 1 em cada 256 quadros estragados ainda passa. Com 16 ou 32, quase nenhum. Só não confunda com senha: ele acusa ruído, e não alguém mal-intencionado, que refaz a conta e manda junto.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "CRC-8, polinômio 0x07",
          code: `${CRC8}

print(hex(crc8(b"123456789")))
print(hex(crc8(b"T=24.5;H=61")), hex(crc8(b"T=24.6;H=61")))`,
          notes: [
            { from: 4, text: "`^` é ou exclusivo: 1 quando os dois bits são diferentes." },
            {
              from: 13,
              text: "Todo CRC tem um valor de conferência, o desta frase. Aqui é `0xf4`. Se o seu não der isso, a receita é outra.",
            },
          ],
          output: "0xf4\n0xb 0x70",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-quadro-assinado",
            title: "O quadro assinado",
            level: "pratica",
            prompt:
              "A placa manda quadros de 9 bytes, com o byte menos importante primeiro: contador (2 bytes sem sinal), temperatura em centésimos de grau (2 com sinal), milissegundos ligada (4 sem sinal) e o CRC-8 dos 8 anteriores. Escreva `le_quadro(q)`, que devolve `(contador, graus, ms)`, com os graus já divididos por 100, ou `None` se o tamanho ou o CRC estiver errado. A função `crc8` já existe.",
            setup: `${CRC8}
import struct as _s


def _quadro(c, t, ms):
    q = _s.pack("<HhI", c, t, ms)
    return q + bytes([crc8(q)])


def _estraga(q, i):
    return q[:i] + bytes([q[i] ^ 0x10]) + q[i + 1 :]
`,
            starter: `import struct


def le_quadro(q):
    contador = q[0]
    return contador, 0, 0
`,
            solution: `import struct


def le_quadro(q):
    if len(q) != 9 or crc8(q[:8]) != q[8]:
        return None
    contador, centesimos, ms = struct.unpack("<HhI", q[:8])
    return contador, centesimos / 100, ms
`,
            tests: [
              {
                name: "um quadro bom, com temperatura negativa",
                hint: "A receita do `struct` para os três campos é `<HhI`.",
                expr: "le_quadro(_quadro(7, -150, 60000))",
                expect: "(7, -1.5, 60000)",
              },
              {
                name: "contador e tempo perto do fim da faixa",
                hint: "Esses dois não têm sinal: letras maiúsculas.",
                expr: "le_quadro(_quadro(65000, 2450, 4000000000))",
                expect: "(65000, 24.5, 4000000000)",
              },
              {
                name: "um bit trocado em qualquer byte: None",
                hint: "Confira o CRC antes de decodificar.",
                expr: "[le_quadro(_estraga(_quadro(7, 2450, 60000), i)) for i in range(9)]",
                expect: "[None, None, None, None, None, None, None, None, None]",
              },
              {
                name: "quadro cortado ou comprido: None, sem estourar",
                hint: "Olhe o tamanho antes de ler `q[8]`.",
                expr: "[le_quadro(b''), le_quadro(_quadro(7, 2450, 1)[:5]), le_quadro(_quadro(7, 2450, 1) + b'x')]",
                expect: "[None, None, None]",
              },
            ],
            hints: [
              "Primeiro as recusas: tamanho diferente de 9, depois `crc8(q[:8])` diferente de `q[8]`.",
              '`struct.unpack` devolve três valores de uma vez: `a, b, c = struct.unpack("<HhI", q[:8])`.',
            ],
            explain:
              "A ordem importa: tamanho, assinatura, conteúdo. Com um `>` no lugar do `<`, o CRC passaria do mesmo jeito e os números sairiam absurdos, porque o CRC só diz que os bytes são os mesmos que saíram. O sentido deles está na sua receita.",
          },
        },
      ],
    },
    {
      id: "a-porta-serial",
      title: "A porta que pode calar",
      covers: ["python-para-engenharia--pyserial"],
      blocks: [
        {
          k: "codigo",
          lang: "python",
          title: "Uma porta com prazo",
          code: `import serial

porta = serial.Serial("/dev/estufa", 115200, timeout=1)
print(porta.readline())
print(porta.readline())
print(porta.readline())
print(porta.readline())`,
          notes: [
            { from: 3, text: "Velocidade igual à da placa. `timeout` é em segundos." },
            {
              from: 4,
              text: "`readline` espera até chegar um fim de linha ou até o prazo vencer.",
            },
          ],
        },
        {
          k: "terminal",
          title: "A placa mandou uma linha e meia",
          lines: [{ cmd: "python le.py" }, { out: "b'T=24.5\\r\\n'\nb''\nb'T=24.'\nb'6\\r\\n'" }],
        },
        {
          k: "texto",
          text: "Quatro leituras, três situações. A primeira veio inteira. A segunda é o prazo vencido sem nada: `b''`, que não é erro. Na terceira o prazo venceu no meio da linha, e o resto veio depois: por isso linha pela metade é coisa normal, e quem recebe precisa saber recusar. Sem `timeout`, o padrão é esperar para sempre.",
        },
        {
          k: "texto",
          text: "A primeira linha depois de abrir merece desconfiança especial. A placa já estava falando, e você entrou no meio da frase. E muita placa reinicia quando a porta abre, porque o adaptador puxa o reset dela: as primeiras linhas são a mensagem de partida. Quem recusa linha estranha sem drama nem percebe.",
        },
        {
          k: "texto",
          text: "Onde uma mensagem acaba? Em texto, no fim de linha. Em quadro binário não há esse sinal, porque qualquer byte pode aparecer no meio. Aí se combina um começo fixo, como `AA 55`, e um tamanho. Se o CRC não bater, ande um byte e procure o começo outra vez.",
        },
        {
          k: "texto",
          text: "Se alguém puxa o cabo, a leitura lança `serial.SerialException`, que é um tipo de `OSError`. A saída é fechar, esperar um pouco e abrir de novo, até conseguir. Para achar as portas que existem, `python -m serial.tools.list_ports -v` lista cada uma com fabricante e número de série.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-script-que-dorme-no-ponto",
            title: "O script que dorme no ponto",
            level: "pratica",
            prompt:
              "Este script vai passar a noite sozinho, e tem três defeitos. Um o faz parar para sempre se a placa calar, outro derruba na primeira linha, e o terceiro esconde qualquer problema, até o `Ctrl+C`. Marque as três linhas.",
            lang: "python",
            code: `import serial

porta = serial.Serial("/dev/estufa", 115200)
with open("noite.csv", "a", buffering=1) as saida:
    while True:
        linha = porta.readline()
        if linha.startswith("T="):
            try:
                graus = float(linha[2:])
                saida.write(f"{graus}\\n")
            except:
                pass`,
            lines: [3, 7, 11],
            hints: [
              "O que falta na abertura da porta?",
              "`readline` devolve `bytes`. O que o `startswith` está recebendo?",
              "Que exceção o `float` lança? O `except` diz isso?",
            ],
            explain:
              'Na linha 7, o Python responde `startswith first arg must be bytes`: troque por `b"T="`. Na 11, escreva `except ValueError` e conte as recusadas: se de manhã forem 3 em 20 mil, tudo bem; se forem 9 mil, há um cabo ruim. O `"a"` e o `buffering=1` estão certos: acrescentam ao arquivo e gravam a cada linha.',
          },
        },
      ],
    },
    {
      id: "testar-sem-a-placa",
      title: "Testar sem a placa",
      covers: ["python-para-engenharia--pytest", "python-para-engenharia--qualidade-de-codigo"],
      blocks: [
        {
          k: "texto",
          text: "Separe o programa em duas partes. Uma conversa com a porta. A outra recebe bytes e devolve a leitura, ou `None`. A segunda não precisa de placa nenhuma, e é nela que moram os casos estranhos. Este é o leitor das linhas da estufa, que chegam como `T=24.5;H=61;CRC=0B`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "leitor.py",
          code: `${LE_LINHA}`,
          notes: [
            { from: 5, text: "`rpartition` corta no último `;CRC=`. Sem ele, o corpo sai vazio." },
            { from: 7, text: "O CRC cobre tudo o que vem antes de `;CRC=`." },
            {
              from: 9,
              text: "`fullmatch` exige a linha toda. `-?` é sinal opcional, e `\\d+`, um ou mais algarismos.",
            },
            { from: 10, text: "Vale para o `int` e para o `decode`: os dois lançam `ValueError`." },
          ],
        },
        {
          k: "texto",
          text: "O `pytest` procura arquivos `test_*.py` e roda as funções `test_*`. Dentro, um `assert` diz o que tem de ser verdade. Com `@pytest.mark.parametrize`, a mesma função roda uma vez para cada caso da lista. E, no lugar da porta, os testes usam um objeto falso, com um `readline` que devolve o que você mandar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "casos-que-pegam-os-errados",
            title: "Casos que pegam os errados",
            level: "desafio",
            prompt:
              "Agora você escreve os testes. `casos` é uma lista de pares: a linha que chega e o que o leitor deve devolver. Os seus casos vão rodar contra o leitor certo, que precisa passar em todos, e contra cinco leitores com defeito, que precisam ser apanhados. A temperatura pode ser negativa, a umidade vai de 0 a 100, a serial pode entregar lixo, e `com_crc(texto)` devolve a linha com o CRC correto.",
            setup: `${CRC8}

${LE_LINHA}${COM_CRC}

def _sem_crc(linha):
    corpo = linha.strip().rpartition(b";CRC=")[0]
    try:
        m = re.fullmatch(r"T=(-?\\d+\\.\\d);H=(\\d+)", corpo.decode("ascii"))
    except ValueError:
        return None
    return (float(m[1]), int(m[2])) if m else None


def _sem_sinal(linha):
    r = le_linha(linha)
    return None if r and r[0] < 0 else r


def _dois_algarismos(linha):
    r = le_linha(linha)
    return None if r and not 10 <= r[1] <= 99 else r


def _so_ascii(linha):
    linha.decode("ascii")
    return le_linha(linha)


def _espera_crc(linha):
    linha.split(b";CRC=")[1]
    return le_linha(linha)


def _certo(casos):
    for entrada, esperado in casos:
        r = le_linha(entrada)
        if r != esperado:
            return f"para {entrada!r} o certo é {r!r}"
    return "passou em todos"


def _pega(casos, leitor):
    for entrada, esperado in casos:
        try:
            if leitor(entrada) != esperado:
                return "apanhado"
        except Exception:
            return "apanhado"
    return "escapou"
`,
            starter: `casos = [
    (com_crc("T=24.5;H=61"), (24.5, 61)),
]
`,
            solution: `casos = [
    (com_crc("T=24.5;H=61"), (24.5, 61)),
    (com_crc("T=-1.5;H=70"), (-1.5, 70)),
    (com_crc("T=30.0;H=100"), (30.0, 100)),
    (b"T=24.6;H=61;CRC=0B\\r\\n", None),
    (b"T=\\xff.5;H=61;CRC=0B\\r\\n", None),
    (b"", None),
]
`,
            tests: [
              {
                name: "o leitor certo passa em todos os seus casos",
                hint: "Se você inventou o CRC, o certo é `None`. Para uma linha boa, use `com_crc`.",
                expr: "_certo(casos)",
                expect: "'passou em todos'",
              },
              {
                name: "pega o leitor que não confere o CRC",
                hint: "Uma linha bem formada, com o CRC de outra.",
                expr: "_pega(casos, _sem_crc)",
                expect: "'apanhado'",
              },
              {
                name: "pega o leitor que não aceita frio",
                hint: "Que temperatura uma câmara fria mede?",
                expr: "_pega(casos, _sem_sinal)",
                expect: "'apanhado'",
              },
              {
                name: "pega o leitor que só aceita umidade de dois algarismos",
                hint: "Vá às pontas da faixa: 0 e 100.",
                expr: "_pega(casos, _dois_algarismos)",
                expect: "'apanhado'",
              },
              {
                name: "pega o leitor que morre com byte estranho",
                hint: 'Escreva um byte fora do texto comum com `\\xff`, dentro de `b"…"`.',
                expr: "_pega(casos, _so_ascii)",
                expect: "'apanhado'",
              },
              {
                name: "pega o leitor que morre com linha sem CRC",
                hint: "O que o `readline` devolve quando o prazo vence?",
                expr: "_pega(casos, _espera_crc)",
                expect: "'apanhado'",
              },
            ],
            hints: [
              "Um caso para cada frase do enunciado: frio, pontas da umidade, CRC trocado, lixo, nada.",
              'Linha recusada é um par com `None`: `(b"T=2", None)`.',
              'Para o CRC errado, escreva a linha à mão: `b"T=24.6;H=61;CRC=0B\\r\\n"`. O `0B` é da 24.5.',
            ],
            explain:
              "Teste bom é o que falha quando o código está errado. Só com o caso feliz, os cinco defeitos iriam para a bancada. No projeto, esta lista vai inteira para o `parametrize`, e cada linha estranha que aparecer na coleta vira mais um caso.",
          },
        },
        {
          k: "texto",
          text: 'Três ferramentas leem o código sem rodar. O `ruff` arruma o formato e aponta descuidos, como o `except:` sem nome. As anotações de tipo, como em `def soma(a: int, b: int) -> int`, dizem o que cada função espera, e o `mypy` confere: chame com `"24.5"` e ele responde `incompatible type "str"; expected "int"`. Num projeto, o código mora em `src/`, e os testes, em `tests/`.',
        },
      ],
    },
    {
      id: "da-noite-ao-grafico",
      title: "Da noite ao gráfico",
      covers: [
        "python-para-engenharia--dados-com-pandas",
        "python-para-engenharia--numpy-e-matplotlib",
        "python-para-engenharia--jupyter",
      ],
      blocks: [
        {
          k: "texto",
          text: 'A coleta deu um CSV de duas colunas, `quando` e `graus`, com uma leitura a cada 5 segundos por seis horas. O `pandas` lê a tabela inteira de uma vez e trabalha por coluna. Para montar o caminho do arquivo, use o `pathlib`: `Path("coletas") / "noite.csv"` funciona no Linux e no Windows, e `Path("coletas").glob("*.csv")` acha todas as noites.',
        },
        {
          k: "texto",
          text: "O CSV abre em qualquer lugar, e tem um preço: tudo vira texto, e a data precisa ser reconhecida outra vez a cada leitura. O JSON serve para o que tem partes dentro de partes, como a configuração do ensaio. O Parquet guarda o tipo de cada coluna e ocupa menos: uma noite de teste com 4.320 leituras caiu de 108 para 36 KB. Em troca, não se lê num editor de texto. Colete em CSV, que sobrevive a uma queda de luz com as linhas já gravadas, e converta depois. O resumo abaixo descarta os buracos, agrupa por hora e desenha.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-noite-em-seis-pontos",
            title: "A noite em seis pontos",
            level: "pratica",
            prompt:
              "Complete para que `quando` seja lido como data, e não como texto, para que cada ponto seja a média de uma hora e para que o eixo diga a unidade. No fim estão as três primeiras linhas que ele escreveu.",
            lang: "python",
            template: `import pandas as pd

dados = pd.read_csv("leituras.csv", parse_dates=["{{1}}"])
dados = dados.dropna().set_index("quando")
por_hora = dados["graus"].resample("{{2}}").{{3}}().round(1)
print(por_hora)

eixo = por_hora.plot(marker="o")
eixo.set_xlabel("Hora")
eixo.set_ylabel("Temperatura ({{4}})")
eixo.figure.savefig("noite.png", dpi=150)

# 2026-03-09 22:00:00    23.6
# 2026-03-09 23:00:00    22.9
# 2026-03-10 00:00:00    22.2`,
            blanks: [
              { accept: ["quando"] },
              { accept: ["1h", "h", "60min"] },
              { accept: ["mean"] },
              {
                accept: ["°C", "ºC", "graus Celsius", "Celsius", "graus C"],
                ignoreCase: true,
              },
            ],
            hints: [
              "O nome da coluna de data aparece de novo na linha seguinte.",
              "`resample` recebe o tamanho do grupo: um número e a letra da unidade, em inglês.",
              "Média, em inglês, é `mean`.",
            ],
            explain:
              "Sem `parse_dates`, a coluna fica como texto, e o `resample` recusa. O `dropna` joga fora os vazios; conte-os antes, com `isna().sum()`, para saber se a noite presta. Para arquivo grande, o formato Parquet guarda o tipo de cada coluna e ocupa menos que o CSV.",
          },
        },
        {
          k: "texto",
          text: "O `numpy` faz conta com o vetor inteiro: `sinal - sinal.mean()` tira a média de todos os pontos, sem laço. E tem a FFT, que responde que frequências há num sinal. Cada posição do resultado vale uma frequência: posição vezes amostras por segundo, dividido pelo número de amostras. O resultado para na metade da taxa de amostragem. Ruído mais rápido que isso não some: aparece disfarçado de lento, e só um filtro antes do ADC resolve.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Que ruído é esse?",
          code: `import numpy as np

# sinal: 500 leituras de um ADC, feitas a 1000 por segundo
espectro = np.abs(np.fft.rfft(sinal - sinal.mean()))
print(len(espectro), espectro.argmax())`,
          notes: [
            { from: 4, text: "Sem tirar a média, o maior pico seria o da posição 0." },
            { from: 5, text: "`argmax` diz em que posição está o maior valor." },
          ],
        },
        {
          k: "terminal",
          title: "O tamanho do espectro e a posição do pico",
          lines: [{ cmd: "python ruido.py" }, { out: "251 30" }],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-pico-na-posicao-30",
            title: "O pico na posição 30",
            level: "pratica",
            prompt:
              "São 500 amostras, feitas a 1000 por segundo, e o maior pico do espectro está na posição 30. Que frequência está suja no sinal?",
            answer: 60,
            tolerance: 0,
            unit: "Hz",
            hints: [
              "Quanto tempo duram as 500 amostras? A posição 1 é uma volta completa nesse tempo.",
              "Meio segundo: a posição 1 vale 2 Hz.",
            ],
            explain:
              "60 Hz é a rede elétrica entrando pelo fio do sensor. Para ver com mais detalhe, colete por mais tempo: o passo entre posições é 1 dividido pela duração. Com 5 segundos, ele cai de 2 para 0,2 Hz.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Jupyter para explorar, arquivo para repetir",
          text: "No caderno você roda uma célula, olha o gráfico e muda. É ótimo para descobrir. O perigo é a ordem: uma célula apagada continua valendo na memória. Antes de confiar, use Restart e Run All. O que for usado duas vezes sai do caderno e vira função num `.py`, com teste.",
        },
      ],
    },
    {
      id: "a-bancada-automatica",
      title: "A bancada que mede sozinha",
      covers: [
        "python-para-engenharia--scripts-de-bancada",
        "python-para-engenharia--controle-de-instrumentos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Script com a porta escrita no meio do código só serve para você, hoje. O `argparse` recebe a porta e o número de leituras pela linha de comando, confere e ainda escreve o `--help`. O `logging` troca o `print`: cada mensagem sai com hora e nível, e vai para um arquivo se você quiser. O que quase nunca muda fica num arquivo de configuração. E uma medida só não diz nada: colete várias, guarde todas e publique a média com o desvio, a data, o número de série da placa e a versão do firmware. Sem isso, o gráfico de hoje não se compara com o do mês que vem.",
        },
        {
          k: "terminal",
          title: "O próprio programa explica como se usa",
          lines: [
            { cmd: "python mede.py" },
            {
              out: "usage: mede.py [-h] --porta PORTA [--quantas QUANTAS]\nmede.py: error: the following arguments are required: --porta",
            },
            { cmd: "python mede.py --porta /dev/estufa --quantas 5" },
            { out: "2026-03-10 09:14:02,120 INFO lendo 5 linhas de /dev/estufa" },
          ],
        },
        {
          k: "texto",
          text: "Fonte, multímetro e osciloscópio de bancada também obedecem a texto. A linguagem se chama SCPI: `*IDN?` pergunta quem é, `VOLT 3.3` ajusta, `MEAS:CURR?` mede. O que termina em `?` devolve resposta. Os nomes mudam de um modelo para outro, e o manual de programação do aparelho é quem manda. O `PyVISA` leva as mensagens por USB, rede ou serial.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Medir o consumo da placa, com uma fonte simulada",
          code: `fonte = rm.open_resource("ASRL1::INSTR")
print(fonte.query("*IDN?"))
fonte.write("CURR 0.2")
fonte.write("VOLT 3.3")
fonte.write("OUTP ON")
try:
    time.sleep(0.5)
    print(float(fonte.query("MEAS:CURR?")))
finally:
    fonte.write("OUTP OFF")`,
          notes: [
            { from: 1, text: "`rm` é o `pyvisa.ResourceManager()`, que acha os aparelhos." },
            { from: 9, text: "O `finally` roda sempre, mesmo se a medida lançar uma exceção." },
          ],
        },
        {
          k: "terminal",
          title: "Quem respondeu, e a corrente em ampères",
          lines: [{ cmd: "python consumo.py" }, { out: "ACME,FONTE-30,0001,1.0\n0.0421" }],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "a-medida-que-nao-queima",
            title: "A medida que não queima",
            level: "pratica",
            prompt:
              "Um script vai medir o consumo de uma placa em quatro tensões. Ponha os passos na ordem que protege a placa, mesmo se ela estiver em curto.",
            items: [
              "Perguntar `*IDN?` e conferir que é a fonte certa",
              "Com a saída desligada, limitar a corrente em 0,2 A e ajustar a menor tensão",
              "Ligar a saída",
              "Esperar meio segundo e medir a corrente",
              "Subir para as outras tensões, esperando e medindo em cada uma",
              "Desligar a saída, no `finally`",
              "Gerar o gráfico e o relatório",
            ],
            hints: [
              "O que precisa estar decidido antes de a saída ligar?",
              "O que pode falhar no fim sem deixar a placa energizada?",
            ],
            explain:
              "Com o limite já posto, um curto só faz a fonte segurar em 0,2 A. A espera deixa a tensão assentar antes de medir. E a saída desliga antes do relatório: se o gráfico der erro, a placa não fica energizada até alguém notar.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "o-coletor-que-passa-a-noite",
    title: "O coletor que passa a noite",
    level: "desafio",
    prompt:
      'Escreva `coleta(abre, espera, quantas)`. `abre()` abre a porta e devolve um objeto com `readline()`; as duas chamadas lançam `OSError` se o cabo estiver fora. `le_linha` é a da aula: devolve a leitura ou `None`. A função devolve um dicionário com `boas`, a lista das leituras, `ruins` e `falhas`, dois contadores.\n- para assim que juntar `quantas` boas;\n- `b""` é só o prazo vencido: não conta em lugar nenhum;\n- linha recusada soma em `ruins`;\n- a cada `OSError`, soma em `falhas`, chama `espera()` e abre de novo, sem perder o que já juntou;\n- qualquer outra exceção, como a do `Ctrl+C`, passa direto.',
    setup: `${CRC8}

${LE_LINHA}${COM_CRC}

class _Basta(BaseException):
    pass


class _Defeito(ArithmeticError, ValueError, TypeError, LookupError, AttributeError):
    pass


class _Banca:
    def __init__(self, sessoes):
        self.sessoes = [None if s is None else list(s) for s in sessoes]
        self.esperas = 0
        self.passos = 0

    def passa(self):
        self.passos += 1
        if self.passos > 400:
            raise _Basta("a função não parou depois de 400 chamadas")

    def abre(self):
        self.passa()
        if not self.sessoes:
            raise _Basta("a função pediu mais do que precisava")
        s = self.sessoes.pop(0)
        if s is None:
            raise OSError("porta não encontrada")
        return _Porta(self, s)

    def espera(self):
        self.passa()
        self.esperas += 1


class _Porta:
    def __init__(self, banca, linhas):
        self.banca = banca
        self.linhas = linhas

    def readline(self):
        self.banca.passa()
        if not self.linhas:
            raise OSError("cabo fora")
        x = self.linhas.pop(0)
        if isinstance(x, type):
            raise x()
        return x

    def close(self):
        pass


def _roda(quantas, *sessoes):
    banca = _Banca(sessoes)
    try:
        r = coleta(banca.abre, banca.espera, quantas)
    except _Basta as e:
        return str(e)
    except KeyboardInterrupt:
        return "parou com Ctrl+C"
    except _Defeito:
        return "a exceção passou direto"
    return r["boas"], r["ruins"], r["falhas"], banca.esperas


_A = com_crc("T=24.5;H=61")
_B = com_crc("T=24.6;H=60")
_C = com_crc("T=-1.0;H=70")
_LIXO = b"T=2#.5;H=61;CRC=0B\\r\\n"
`,
    starter: `def coleta(abre, espera, quantas):
    boas = []
    porta = abre()
    while len(boas) < quantas:
        linha = porta.readline()
        boas.append(le_linha(linha))
    return {"boas": boas, "ruins": 0, "falhas": 0}
`,
    solution: `def coleta(abre, espera, quantas):
    boas = []
    ruins = 0
    falhas = 0
    porta = None
    while len(boas) < quantas:
        try:
            if porta is None:
                porta = abre()
            linha = porta.readline()
        except OSError:
            falhas += 1
            porta = None
            espera()
            continue
        if linha == b"":
            continue
        leitura = le_linha(linha)
        if leitura is None:
            ruins += 1
        else:
            boas.append(leitura)
    return {"boas": boas, "ruins": ruins, "falhas": falhas}
`,
    tests: [
      {
        name: "tudo certo: junta as duas primeiras e para",
        expr: "_roda(2, [_A, _B, _C])",
        expect: "([(24.5, 61), (24.6, 60)], 0, 0, 0)",
      },
      {
        name: "linha ruim é contada, e a coleta segue",
        hint: "`le_linha` devolve `None`. Isso não entra em `boas`.",
        expr: "_roda(2, [_A, _LIXO, b'T=2', _B])",
        expect: "([(24.5, 61), (24.6, 60)], 2, 0, 0)",
      },
      {
        name: "prazo vencido não é linha ruim",
        hint: 'Trate `b""` antes de chamar `le_linha`.',
        expr: "_roda(2, [b'', _A, b'', b'', _B])",
        expect: "([(24.5, 61), (24.6, 60)], 0, 0, 0)",
      },
      {
        name: "o cabo sai e volta: nada do que foi lido se perde",
        hint: "Depois do `OSError`, a porta antiga não serve mais. Abra outra.",
        expr: "_roda(3, [_A], [_B, _C])",
        expect: "([(24.5, 61), (24.6, 60), (-1.0, 70)], 0, 1, 1)",
      },
      {
        name: "a porta demora a voltar: tenta de novo, esperando entre uma e outra",
        hint: "`abre()` também lança `OSError`. Ela está dentro do `try`?",
        expr: "_roda(2, [_A], None, None, [_B])",
        expect: "([(24.5, 61), (24.6, 60)], 0, 3, 3)",
      },
      {
        name: "a porta não existe quando o programa começa",
        hint: "A primeira abertura também pode falhar.",
        expr: "_roda(1, None, [_C])",
        expect: "([(-1.0, 70)], 0, 1, 1)",
      },
      {
        name: "Ctrl+C continua parando o programa",
        hint: "Trate só `OSError`. Um `except:` sem nome engole o Ctrl+C.",
        expr: "_roda(2, [_A, KeyboardInterrupt, _B])",
        expect: "'parou com Ctrl+C'",
      },
      {
        name: "um defeito do programa não vira cabo solto",
        hint: "`except Exception` pega também o seu erro de conta. Diga só `OSError`.",
        expr: "_roda(2, [_A, _Defeito, _B], [_B])",
        expect: "'a exceção passou direto'",
      },
    ],
    hints: [
      "Guarde a porta numa variável que pode valer `None`. No começo do laço: se é `None`, abra.",
      "Ponha `abre()` e `readline()` dentro do mesmo `try`, com um `except OSError` só. Lá: some, volte a porta a `None`, espere e `continue`.",
      'Fora do `try`, três caminhos: `b""` volta ao laço, `None` soma em `ruins`, e o resto vai para `boas`.',
    ],
    explain:
      'A linha das 22h11 agora custa uma leitura, e um cabo solto, alguns segundos. Para usar de verdade, `abre` é `lambda: serial.Serial("/dev/estufa", 115200, timeout=1)`, e `espera` é `lambda: time.sleep(2)`. Sem placa, `socat -d -d pty,raw,echo=0 pty,raw,echo=0` cria duas portas ligadas uma na outra: escreva numa ponta e colete na outra.',
  },
  recap: [
    "Um ambiente virtual por projeto, com as versões anotadas. O Python do sistema fica em paz.",
    "A serial entrega `bytes`. `struct` monta os números, e o CRC acusa quase todo estrago do caminho.",
    "Abra a porta sempre com `timeout`. Vazio, linha cortada e cabo solto fazem parte.",
    "Trate a exceção que você conhece, pelo nome. O resto precisa aparecer.",
    "Separe quem lê a porta de quem entende a linha, e teste o segundo com casos que pegam erro.",
    "Em instrumento, limite de corrente antes de ligar a saída, e saída desligada no `finally`.",
  ],
};
