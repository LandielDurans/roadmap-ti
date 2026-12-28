import type { Lesson } from "@/domain/lesson";

const RECUSAS = `

def _recusa(linha, dados):
    try:
        de_dict(linha, dados)
    except RegistroInvalido as erro:
        return erro.linha, erro.campo, erro.valor
    except Exception as erro:
        return type(erro).__name__
    return "aceitou"


def _causa(linha, dados):
    try:
        de_dict(linha, dados)
    except RegistroInvalido as erro:
        return type(erro.__cause__).__name__
`;

const TIPOS_PRONTOS = `from dataclasses import dataclass
from enum import Enum


class Motivo(Enum):
    FIM = "fim"
    CORTE = "corte"
    RECUSA = "recusa"
    FERRAMENTA = "ferramenta"
    OUTRO = "outro"


@dataclass(frozen=True)
class Chamada:
    motivo: Motivo
    ms: int
    saida: int | None = None


class RegistroInvalido(Exception):
    def __init__(self, linha: int, campo: str, valor: object) -> None:
        super().__init__(f"linha {linha}: {campo} veio como {valor!r}")
        self.linha = linha
        self.campo = campo
        self.valor = valor
`;

const IDS = `IDS = [f"c{n:02}" for n in range(1, 41)]
`;

export const lesson: Lesson = {
  topicId: "ae-python-tipos-e-modulos",
  opening:
    "O projeto cresceu para três arquivos e três pessoas. Uma grava a demora em segundos, num campo que todo mundo chama de `tempo`. Outra lê esse campo e compara com 5.000, o limite em milissegundos. O programa roda, os testes de cada um passam, e o alerta de lentidão fica mudo. Um mês depois alguém estranha tanto sossego.",
  goal: "No fim você dá forma fixa aos registros, escreve a porta que recusa dado torto dizendo a linha e o campo, tira a data e o sorteio de dentro de uma função para poder testá-la e aponta, num arquivo, o que um verificador de tipos pega e o que passa por ele.",
  chapters: [
    {
      id: "um-recado-no-codigo",
      title: "Um recado no código",
      covers: ["ae-python-tipos-e-modulos--recado-que-nao-confere"],
      blocks: [
        {
          k: "texto",
          text: "Uma função pode dizer o que espera e o que devolve. Em `def em_segundos(ms: int) -> float`, o que vem depois dos dois-pontos é o tipo do parâmetro, e o que vem depois da seta é o tipo do resultado. Isso se chama anotação de tipo. Quem lê entende sem abrir a função, e o editor completa os nomes.",
        },
        {
          k: "tabela",
          caption: "Anotações que aparecem o tempo todo",
          head: ["Escrita", "Leia assim"],
          rows: [
            ["`list[int]`", "Lista de números inteiros"],
            ["`dict[str, int]`", "Dicionário de texto para número, como a contagem por motivo"],
            ["`int | None`", "Número inteiro, ou nada"],
            ["`-> None`", "Função que não devolve valor"],
          ],
        },
        {
          k: "texto",
          text: "O que a anotação faz quando o programa roda? Nada. O manual do Python diz com todas as letras que a execução não obriga ninguém a respeitar o tipo escrito. É um recado. Preveja o que acontece quando alguém ignora o recado:",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-maior-demora",
            title: "A maior das duas demoras",
            level: "aquecimento",
            prompt:
              "`max` devolve o maior dos valores, e `min`, o menor. A função pede números inteiros, e na segunda chamada as demoras vieram de um CSV, como texto. O que o programa escreve?",
            lang: "python",
            code: `def mais_lenta(a: int, b: int) -> int:
    return max(a, b)


print(mais_lenta(812, 2140))
print(mais_lenta("812", "2140"))`,
            accept: ["2140\n812"],
            hints: [
              "A anotação não impede a segunda chamada. Ela roda.",
              "Texto se compara letra por letra, como em ordem alfabética, e os algarismos também entram na ordem. Quem vem depois: `8` ou `2`?",
            ],
            explain:
              "Com texto, `8` vem depois de `2`, e a demora de 812 ganha de 2.140. Nenhum erro, nenhum aviso, e o relatório aponta a chamada errada. Existe uma ferramenta que lê este arquivo e reclama da última linha sem rodar nada: o verificador de tipos, que fecha esta aula.",
          },
        },
        {
          k: "texto",
          text: "Guarde a divisão de trabalho. A anotação descreve, o verificador confere antes de rodar, e o dado que chega de fora, por arquivo ou rede, nenhum dos dois enxerga. Para esse, você escreve a conferência. O resto da aula monta as três coisas.",
        },
      ],
    },
    {
      id: "um-registro-com-forma",
      title: "Um registro com forma",
      covers: [
        "ae-python-tipos-e-modulos--dataclass",
        "ae-python-tipos-e-modulos--ausencia-tem-tipo",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Num dicionário, `chamada["motvo"] = "fim"` cria um campo novo com o nome errado e segue em frente. Uma classe de dados fecha a lista de campos. Você escreve os nomes e os tipos, e `@dataclass` cria o resto: o jeito de construir, de comparar e de mostrar.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "A chamada vira uma classe de dados",
          code: `from dataclasses import dataclass


@dataclass(frozen=True)
class Chamada:
    motivo: str
    ms: int
    saida: int | None = None


a = Chamada("fim", 812, 38)
b = Chamada(motivo="recusa", ms=390)
print(b)
print(a.ms, a == Chamada("fim", 812, 38))
Chamada(motvo="fim", ms=812)`,
          notes: [
            { from: 4, text: "`frozen=True` impede mudar o registro depois de criado." },
            {
              from: 8,
              text: "Número inteiro ou `None`. Quem não informar fica com `None`.",
            },
            { from: 14, text: "O valor se pega com ponto. Dois registros iguais são iguais." },
            { from: 15, text: "O nome errado para o programa aqui, na linha em que nasceu." },
          ],
          output: `Chamada(motivo='recusa', ms=390, saida=None)
812 True
Traceback (most recent call last):
  File "programa.py", line 15, in <module>
    Chamada(motvo="fim", ms=812)
    ~~~~~~~^^^^^^^^^^^^^^^^^^^^^
TypeError: Chamada.__init__() got an unexpected keyword argument 'motvo'. Did you mean 'motivo'?`,
        },
        {
          k: "texto",
          text: "O nome `ms` já diz a unidade. Se o campo se chamasse `tempo`, cada pessoa escolheria a sua, como na abertura. Ponha a unidade no nome de tudo que é tempo, tamanho ou dinheiro: nenhuma ferramenta confere isso por você.",
        },
        {
          k: "texto",
          text: "`saida: int | None` obriga uma conversa. A contagem de tokens pode ser desconhecida, e desconhecida é diferente de zero. A recusa que não escreveu nada tem 0 token. A chamada que caiu antes de contar tem `None`. Somar as duas como zero puxa a média para baixo; com o tipo escrito, o verificador reclama de quem somar sem antes perguntar se há número.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "A média de quem tem número",
          code: `from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Chamada:
    motivo: str
    saida: int | None = None


lote = [Chamada("fim", 40), Chamada("recusa", 0), Chamada("outro")]
conhecidas = [c.saida for c in lote if c.saida is not None]
print(sum(conhecidas) / len(conhecidas), "em", len(conhecidas), "de", len(lote))

corrigida = replace(lote[2], saida=20)
print(lote[2].saida, corrigida.saida)`,
          notes: [
            {
              from: 11,
              text: "Depois do filtro, a lista só tem números, e o verificador sabe disso.",
            },
            {
              from: 14,
              text: "Registro congelado não muda. `replace` cria outro com o campo trocado.",
            },
          ],
          output: `20.0 em 2 de 3
None 20`,
        },
        {
          k: "texto",
          text: "Congelar parece capricho até o dia em que uma função de relatório arredonda a demora no próprio registro, e a função seguinte calcula o percentil com o número arredondado. Com `frozen=True`, a tentativa levanta `FrozenInstanceError` na linha culpada.",
        },
        {
          k: "texto",
          text: "Um cuidado com valor padrão. `avisos: list = []` faria todos os registros dividirem a mesma lista, e o `@dataclass` recusa com `ValueError`. Peça uma lista nova para cada um com `field(default_factory=list)`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-triagem-em-campos",
            title: "A triagem em campos",
            level: "pratica",
            prompt:
              "Complete a classe que guarda o resultado de uma triagem:\n- depois de criada, ninguém muda;\n- a confiança é um número com casas decimais, ou `None` quando o modelo não informou;\n- cada triagem nasce com a sua própria lista de avisos, vazia.",
            lang: "python",
            template: `from dataclasses import dataclass, field


@dataclass({{1}}=True)
class Triagem:
    assunto: str
    urgente: bool
    confianca: {{2}} = None
    avisos: list[str] = field({{3}}={{4}})`,
            blanks: [
              { accept: ["frozen"] },
              {
                accept: [
                  "float | None",
                  "float|None",
                  "None | float",
                  "None|float",
                  "Optional[float]",
                ],
              },
              { accept: ["default_factory"] },
              { accept: ["list", "list[str]", "lambda: []"] },
            ],
            hints: [
              "O tipo de número com casas decimais é `float`. A barra `|` quer dizer ou.",
              "O nome do parâmetro está no parágrafo acima do exercício. O valor é a função que cria a lista, sem parênteses.",
            ],
            explain:
              "`default_factory` recebe a função `list`, e não uma lista pronta: ela é chamada a cada registro novo. Com `list()` você passaria uma lista já feita, e o Python reclamaria que ela não pode ser chamada. Um detalhe do `frozen`: ele impede trocar a lista por outra, mas não impede `append` nela.",
          },
        },
      ],
    },
    {
      id: "a-lista-fechada",
      title: "A lista fechada de motivos",
      covers: ["ae-python-tipos-e-modulos--enum-de-motivos"],
      blocks: [
        {
          k: "texto",
          text: 'O motivo ainda é um texto qualquer. Quem escreve `if c.motivo == "cote"` por engano recebe sempre `False`, e a contagem de cortes fica em zero para sempre. Um `Enum` fecha a lista: só existem os nomes que você declarou.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Só existem estes motivos",
          code: `from enum import Enum


class Motivo(Enum):
    FIM = "fim"
    CORTE = "corte"
    RECUSA = "recusa"
    FERRAMENTA = "ferramenta"
    OUTRO = "outro"


print(Motivo("corte"))
print(Motivo.CORTE.value)
print(Motivo("cortado"))`,
          notes: [
            { from: 12, text: "Do texto para o membro, na entrada." },
            { from: 13, text: "Do membro para o texto, na hora de gravar em JSON." },
          ],
          output: `Motivo.CORTE
corte
Traceback (most recent call last):
  File "programa.py", line 14, in <module>
    print(Motivo("cortado"))
          ~~~~~~^^^^^^^^^^^
ValueError: 'cortado' is not a valid Motivo`,
        },
        {
          k: "texto",
          text: "O valor estranho para na porta, com o nome dele na mensagem. Na sua máquina aparecem também linhas do `enum.py`, um arquivo do próprio Python: a que interessa é a última do seu programa. E `Motivo.COTE` nem espera o dado chegar: o verificador aponta que o nome não existe. A lista fechada também conta a quem chega ao projeto quais finais uma chamada pode ter.",
        },
        {
          k: "texto",
          text: "E se o fornecedor do modelo criar um motivo novo? Depende de quem escreveu o dado. Num arquivo seu, um motivo desconhecido é defeito, e recusar é certo. Na resposta de um serviço alheio, o novo vai aparecer um dia, e parar o sistema por causa dele custa caro: traduza para `Motivo.OUTRO`, guarde o texto original ao lado e conte quantos caíram ali. Decida isso de propósito, em um lugar só. Um tropeço comum fica no meio do caminho:",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "contar-membros",
            title: "Contar membros ou textos?",
            level: "pratica",
            prompt:
              "`count` diz quantas vezes um valor aparece na lista. O que este programa escreve?",
            lang: "python",
            code: `from enum import Enum


class Motivo(Enum):
    FIM = "fim"
    CORTE = "corte"


motivos = [Motivo("corte"), Motivo("fim"), Motivo("corte")]
print(motivos.count(Motivo.CORTE))
print(motivos.count("corte"))`,
            accept: ["2\n0"],
            hints: [
              "O que está guardado na lista: textos ou membros de `Motivo`?",
              "Um membro de `Enum` não é igual ao texto que ele carrega.",
            ],
            explain:
              "Converta na porta e, dali para dentro, use só `Motivo.CORTE`. Misturar os dois mundos dá zero sem avisar. Existe também o `StrEnum`, do Python 3.11 em diante, cujos membros são textos e aceitam a comparação; ele ajuda quando um sistema antigo já compara textos por toda parte.",
          },
        },
      ],
    },
    {
      id: "a-porta-de-entrada",
      title: "A porta de entrada",
      covers: ["ae-python-tipos-e-modulos--excecao-propria"],
      blocks: [
        {
          k: "texto",
          text: "O registro chega como dicionário, e em algum ponto ele vira `Chamada`. Faça isso numa função só, e recuse ali o que não serve. Depois dessa porta, o resto do programa confia no tipo. Quando a porta recusa, o erro precisa dizer aonde ir. `KeyError: 'ms'` num arquivo de dez mil linhas não diz.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um erro que diz a linha, o campo e o valor",
          code: `class RegistroInvalido(Exception):
    def __init__(self, linha: int, campo: str, valor: object) -> None:
        super().__init__(f"linha {linha}: {campo} veio como {valor!r}")
        self.linha = linha
        self.campo = campo
        self.valor = valor


try:
    raise RegistroInvalido(212, "ms", "abc")
except RegistroInvalido as erro:
    print(erro)
    print(erro.linha, erro.campo)`,
          notes: [
            {
              from: 1,
              text: "Uma classe nova, feita em cima de `Exception`, a base dos erros comuns.",
            },
            {
              from: 2,
              text: "`__init__` roda quando o objeto é criado, e `self` é o próprio objeto. `object` como tipo quer dizer qualquer valor.",
            },
            { from: 3, text: "Entrega a mensagem à base. `!r` mostra as aspas do valor." },
          ],
          output: `linha 212: ms veio como 'abc'
212 ms`,
        },
        {
          k: "codigo",
          lang: "python",
          title: "Quem lê o lote trata só esse caso",
          code: `class RegistroInvalido(Exception):
    def __init__(self, linha: int, campo: str) -> None:
        super().__init__(f"linha {linha}: {campo}")
        self.campo = campo


def ler(linha: int, dados: dict[str, int]) -> int:
    if "ms" not in dados:
        raise RegistroInvalido(linha, "ms")
    return dados["ms"]


demoras: list[int] = []
recusas: dict[str, int] = {}
for numero, dados in enumerate([{"ms": 812}, {}, {"ms": 640}, {}], start=1):
    try:
        demoras.append(ler(numero, dados))
    except RegistroInvalido as erro:
        recusas[erro.campo] = recusas.get(erro.campo, 0) + 1
print(demoras, recusas)`,
          output: "[812, 640] {'ms': 2}",
        },
        {
          k: "texto",
          text: "O laço segue e conta as recusas por campo. Um erro de digitação no seu código, que daria `NameError`, passa reto e aparece. Se você capturasse `Exception`, os dois cairiam no mesmo saco. E quando um erro nasce de outro, ligue os dois com `raise RegistroInvalido(...) from erro`. O traceback mostra a causa junto, e quem investiga não começa do zero.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Onde cabe capturar tudo",
          text: "`except Exception` tem um lugar: a borda do programa, no laço que processa itens independentes, onde você registra o que houve e passa ao próximo. No meio do código, capture só o erro que você sabe resolver ali.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "de-dicionario-a-chamada",
            title: "Do dicionário à chamada",
            level: "pratica",
            runtime: "python",
            prompt:
              'Escreva `de_dict(linha, dados)`, que devolve uma `Chamada` ou levanta `RegistroInvalido` com a linha, o nome do campo e o valor que veio (`None` se faltou):\n- `motivo` é um dos motivos do `Enum`. Se não for, o `ValueError` do `Enum` fica como causa, com `from`;\n- `ms` é um `int` de 0 para cima. O texto `"812"` é recusado, não convertido;\n- `saida` pode faltar ou vir `None`, e então fica `None`. Se vier, segue a regra do `ms`. Zero é um valor.\nSe houver mais de um campo errado, tanto faz qual deles você aponta.',
            setup: RECUSAS,
            starter: `${TIPOS_PRONTOS}

def de_dict(linha: int, dados: dict[str, object]) -> Chamada:
    return Chamada(dados["motivo"], dados["ms"])


print(de_dict(1, {"motivo": "corte", "ms": 2140, "saida": 19}))
`,
            solution: `${TIPOS_PRONTOS}

def inteiro(linha: int, campo: str, valor: object) -> int:
    if type(valor) is not int or valor < 0:
        raise RegistroInvalido(linha, campo, valor)
    return valor


def de_dict(linha: int, dados: dict[str, object]) -> Chamada:
    motivo_lido = dados.get("motivo")
    try:
        motivo = Motivo(motivo_lido)
    except ValueError as erro:
        raise RegistroInvalido(linha, "motivo", motivo_lido) from erro
    ms = inteiro(linha, "ms", dados.get("ms"))
    saida = dados.get("saida")
    if saida is not None:
        saida = inteiro(linha, "saida", saida)
    return Chamada(motivo, ms, saida)


print(de_dict(1, {"motivo": "corte", "ms": 2140, "saida": 19}))
`,
            tests: [
              {
                name: "registro bom vira uma Chamada com o motivo do Enum",
                hint: 'Converta com `Motivo(...)`. O texto "corte" sozinho não é igual a `Motivo.CORTE`.',
                expr: `de_dict(1, {"motivo": "corte", "ms": 2140, "saida": 19}) == Chamada(Motivo.CORTE, 2140, 19)`,
                expect: "True",
              },
              {
                name: "saida que falta ou vem None fica None, e zero fica zero",
                hint: '`dados.get("saida")` devolve `None` quando falta. Compare com `is None`: zero também é falso num `if`.',
                expr: `[de_dict(1, d).saida for d in ({"motivo": "fim", "ms": 5}, {"motivo": "fim", "ms": 5, "saida": None}, {"motivo": "fim", "ms": 0, "saida": 0})]`,
                expect: "[None, None, 0]",
              },
              {
                name: "motivo desconhecido aponta linha, campo e valor",
                hint: "Ponha `Motivo(...)` num `try` e levante `RegistroInvalido` no `except ValueError`.",
                expr: `_recusa(212, {"motivo": "cortado", "ms": 5})`,
                expect: "(212, 'motivo', 'cortado')",
              },
              {
                name: "a causa original vai junto",
                hint: "`raise RegistroInvalido(...) from erro` guarda o `ValueError`.",
                expr: `_causa(212, {"motivo": "cortado", "ms": 5})`,
                expect: "'ValueError'",
              },
              {
                name: "campo que falta é recusado com valor None",
                hint: '`dados["ms"]` levanta `KeyError`, que não diz a linha. Peça com `get` e confira.',
                expr: `[_recusa(7, {"motivo": "fim"}), _recusa(8, {"ms": 5})]`,
                expect: "[(7, 'ms', None), (8, 'motivo', None)]",
              },
              {
                name: "ms em texto ou negativo não passa",
                hint: "Confira o tipo antes de comparar com zero. Nada de `int(...)` para consertar.",
                expr: `[_recusa(3, {"motivo": "fim", "ms": v}) for v in ("812", -1, 8.5)]`,
                expect: "[(3, 'ms', '812'), (3, 'ms', -1), (3, 'ms', 8.5)]",
              },
              {
                name: "saida em texto, decimal ou negativa é recusada com o nome certo do campo",
                hint: "A regra é a mesma do `ms`, e só `None` fica livre dela: texto vazio também é texto. Uma função pequena, que recebe o nome do campo, serve aos dois.",
                expr: `[_recusa(4, {"motivo": "fim", "ms": 5, "saida": v}) for v in ("38", "", 8.5, -2)]`,
                expect:
                  "[(4, 'saida', '38'), (4, 'saida', ''), (4, 'saida', 8.5), (4, 'saida', -2)]",
              },
            ],
            hints: [
              "Trate um campo por vez. Para `motivo`, um `try` em volta de `Motivo(...)`.",
              "Para os números, uma função `inteiro(linha, campo, valor)` que devolve o valor ou levanta o erro.",
              "`if type(valor) is not int or valor < 0:` recusa texto, decimal, `None` e negativo.",
            ],
            explain:
              'A porta não conserta: um `"812"` aceito hoje esconde que alguém mudou o formato na origem. `type(valor) is not int` também recusa `True`, que o Python considera um inteiro. E como o erro guarda os campos separados, o leitor do lote consegue contar recusas por campo, em vez de reler mensagens.',
          },
        },
      ],
    },
    {
      id: "um-arquivo-por-assunto",
      title: "Um arquivo por assunto",
      covers: ["ae-python-tipos-e-modulos--modulos-sem-no"],
      blocks: [
        {
          k: "texto",
          text: "Cada arquivo `.py` é um módulo, e uma pasta deles é um pacote. `from triagem.tipos import Chamada` abre o arquivo `tipos.py` da pasta `triagem`, roda o que está lá e traz o nome `Chamada`. A linha roda na hora em que aparece, e daí nasce o nó mais comum: `registro.py` pede algo a `resumo.py`, que por sua vez pede algo a `registro.py`, que ainda não terminou.",
        },
        {
          k: "terminal",
          title: "O nó, na última linha do traceback",
          lines: [
            { cmd: "python programa.py" },
            { out: "ImportError: cannot import name 'Chamada' from partially initialized module" },
            { out: "'triagem.registro' (most likely due to a circular import)" },
          ],
        },
        {
          k: "diagrama",
          caption:
            "Depois do conserto: `tipos.py` não importa ninguém. As setas dizem quem importa quem, e nenhuma volta.",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "programa", label: "programa.py" },
              { id: "registro", label: "registro.py", hint: "lê o arquivo" },
              { id: "resumo", label: "resumo.py", hint: "faz as contas" },
              { id: "tipos", label: "tipos.py", hint: "Chamada, Motivo", accent: true },
            ],
            edges: [
              { from: "programa", to: "registro" },
              { from: "programa", to: "resumo" },
              { from: "registro", to: "tipos" },
              { from: "resumo", to: "tipos" },
            ],
          },
        },
        {
          k: "codigo",
          lang: "python",
          title: "Quatro arquivos, nenhuma volta",
          code: `# triagem/tipos.py
from dataclasses import dataclass

@dataclass(frozen=True)
class Chamada:
    motivo: str
    ms: int

# triagem/registro.py
from triagem.tipos import Chamada

def ler_lote() -> list[Chamada]:
    return [Chamada("fim", 812), Chamada("corte", 2140)]

# triagem/resumo.py
from triagem.tipos import Chamada

def falhas(lote: list[Chamada]) -> int:
    return len([c for c in lote if c.motivo != "fim"])

# programa.py
from triagem.registro import ler_lote
from triagem.resumo import falhas

if __name__ == "__main__":
    print(falhas(ler_lote()))`,
          notes: [
            { from: 1, to: 7, text: "Só importa a biblioteca do Python, nada do projeto." },
            { from: 9, to: 19, text: "Os dois apontam para `tipos.py`, e um não sabe do outro." },
            {
              from: 25,
              text: "Verdadeiro só no arquivo que você mandou rodar.",
            },
          ],
        },
        {
          k: "texto",
          text: 'Importar roda o arquivo inteiro. Se `resumo.py` termina com linhas que leem um arquivo e imprimem um quadro, quem só queria uma função de lá ganha a leitura e o quadro de brinde. Ponha essas linhas dentro de `if __name__ == "__main__":`, que só é verdadeiro no arquivo que você mandou rodar.',
        },
        {
          k: "texto",
          text: "Quando dois módulos precisam da mesma coisa, ela não pertence a nenhum dos dois. Mova para um terceiro, que fica embaixo e não importa ninguém do projeto. Há quem esconda o `import` dentro da função: o erro some, porque a linha só roda mais tarde, e o nó continua lá para a próxima pessoa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "desfaca-o-no",
            title: "Desfaça o nó",
            level: "pratica",
            prompt:
              "`leitura.py` importa `LIMITE_MS` de `alerta.py`, para marcar a chamada lenta. `alerta.py` importa `Chamada` de `leitura.py`, para saber o que recebe. O programa para com importação em círculo. Qual mudança resolve e deixa o próximo módulo fácil de escrever?",
            options: [
              {
                text: "Mover `Chamada` e `LIMITE_MS` para `tipos.py`, que não importa nenhum dos dois",
                correct: true,
                feedback:
                  "Os dois módulos passam a apontar para baixo, e um terceiro que precise do limite ou do tipo importa do mesmo lugar, sem trazer leitura nem alerta junto.",
              },
              {
                text: "Copiar o valor de `LIMITE_MS` para dentro de `leitura.py` e apagar a importação",
                correct: false,
                feedback:
                  "O programa roda, com dois limites. No dia em que alguém mudar um deles, a leitura marca uma coisa e o alerta avisa outra.",
              },
              {
                text: "Pôr `from leitura import Chamada` dentro da função de `alerta.py` que usa o tipo",
                correct: false,
                feedback:
                  "Só adia a importação. O círculo continua no desenho e volta quando alguém usar `Chamada` no topo do arquivo, por exemplo numa anotação.",
              },
              {
                text: "Juntar `leitura.py` e `alerta.py` num arquivo só, já que um depende do outro",
                correct: false,
                feedback:
                  "O erro some, e agora quem quer só ler o registro carrega o alerta inteiro. Repita isso três vezes e o projeto é um arquivo de duas mil linhas.",
              },
            ],
            hints: [
              "O que os dois arquivos querem um do outro é grande ou pequeno?",
              "Procure a opção em que nenhuma seta volta e nada fica repetido.",
            ],
            explain:
              "O que costuma dar nó são tipos e constantes, porque todo mundo precisa deles. Num arquivo que não importa ninguém do projeto, eles podem ser usados por qualquer um sem risco.",
          },
        },
      ],
    },
    {
      id: "o-mundo-do-lado-de-fora",
      title: "O mundo do lado de fora",
      covers: ["ae-python-tipos-e-modulos--protocol", "ae-python-tipos-e-modulos--puro-e-mundo"],
      blocks: [
        {
          k: "texto",
          text: "Função pura calcula só com o que recebeu: mesma entrada, mesma saída. A que fala com rede, disco, relógio ou sorteio depende do mundo, e o mundo muda entre dois testes. Separe as duas. O que for do mundo entra por parâmetro, e o teste entrega um mundo de mentira.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O relógio entra pela porta",
          code: `import time


def venceu(comeco, prazo_s, relogio=time.monotonic):
    return relogio() - comeco > prazo_s


print(venceu(comeco=100, prazo_s=30, relogio=lambda: 129))
print(venceu(comeco=100, prazo_s=30, relogio=lambda: 131))`,
          notes: [
            {
              from: 4,
              text: "Sem outro relógio, usa o de verdade. `time.monotonic` nunca anda para trás, mesmo se alguém acertar a hora da máquina.",
            },
            {
              from: 8,
              text: "`lambda: 129` é uma função sem nome que devolve 129. O teste passou 29 segundos adiante sem esperar.",
            },
          ],
          output: `False
True`,
        },
        {
          k: "tabela",
          caption: "O que vem do mundo e como entra",
          head: ["A função precisa de", "Ela recebe", "O teste entrega"],
          rows: [
            ["Que horas são", "Uma função relógio, ou a data pronta", "Uma hora escolhida"],
            ["Um sorteio", "Um `random.Random`", "`Random(7)`, sempre a mesma sequência"],
            ["O conteúdo de um arquivo", "As linhas já lidas", "Uma lista de três textos"],
            ["Uma resposta do modelo", "Um objeto que responde", "Um que devolve texto fixo"],
          ],
        },
        {
          k: "texto",
          text: "Com o modelo é igual. A função que faz a triagem não precisa saber se fala com o serviço pago ou com o simulado; precisa de algo que responda. `Protocol` escreve essa exigência: quem tiver o método, que é uma função escrita dentro da classe, com esses tipos, serve. Não é preciso declarar parentesco nenhum.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma tomada, qualquer modelo",
          code: `from typing import Protocol


class Modelo(Protocol):
    def responder(self, pergunta: str) -> str: ...


class SempreIgual:
    def __init__(self, texto: str) -> None:
        self.texto = texto

    def responder(self, pergunta: str) -> str:
        return self.texto


def assunto(modelo: Modelo, mensagem: str) -> str:
    resposta = modelo.responder(f"Qual é o assunto? {mensagem}")
    return resposta.strip().lower()


print(assunto(SempreIgual(" Troca\\n"), "O tênis não serviu"))`,
          notes: [
            {
              from: 5,
              text: "Só a assinatura: nome, parâmetros e tipos. Os três pontos dizem que não há corpo aqui.",
            },
            {
              from: 8,
              text: "Não cita `Modelo` em lugar nenhum e serve, porque tem o mesmo método.",
            },
          ],
          output: "troca",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "a-amostra-da-revisao",
            title: "A amostra da revisão",
            level: "pratica",
            runtime: "python",
            prompt:
              'Toda noite alguém revisa algumas respostas sorteadas. A função abaixo já recebe o sorteio e a data, mas ignora os dois e pergunta ao mundo. Conserte `amostra(ids, quantas, sorteio, hoje)`:\n- `sorteio` é um `random.Random`, e só ele decide a escolha: mesma semente, mesma amostra;\n- sorteia `quantas` ids sem repetir; se a lista tiver menos, leva todos;\n- `"data"` é a data recebida em `hoje`, no formato ISO, como texto;\n- a lista `ids` de quem chamou continua igual.\n`IDS`, com 40 identificadores inventados, já existe.',
            setup: IDS,
            starter: `import random
from datetime import date


def amostra(
    ids: list[str], quantas: int, sorteio: random.Random, hoje: date
) -> dict[str, object]:
    escolhidos = random.sample(ids, quantas)
    return {"data": date.today().isoformat(), "ids": escolhidos}


print(amostra(IDS, 3, random.Random(7), date(2026, 3, 20)))
`,
            solution: `import random
from datetime import date


def amostra(
    ids: list[str], quantas: int, sorteio: random.Random, hoje: date
) -> dict[str, object]:
    escolhidos = sorteio.sample(ids, min(quantas, len(ids)))
    return {"data": hoje.isoformat(), "ids": escolhidos}


print(amostra(IDS, 3, random.Random(7), date(2026, 3, 20)))
`,
            tests: [
              {
                name: "mesma semente, mesma amostra",
                hint: "O módulo `random` tem um sorteio próprio, que ninguém controla. Use o parâmetro `sorteio`.",
                expr: `(lambda R, D: amostra(IDS, 5, R(7), D)["ids"] == amostra(IDS, 5, R(7), D)["ids"])(__import__("random").Random, __import__("datetime").date(2026, 3, 20))`,
                expect: "True",
              },
              {
                name: "sementes diferentes trazem amostras diferentes",
                hint: "Pegar os primeiros da lista, ou um pedaço seguido dela, não é sortear um por um.",
                expr: `(lambda R, D: (lambda a: len(set(a)) > 15 and any(max(map(IDS.index, x)) - min(map(IDS.index, x)) > 4 for x in a))([tuple(amostra(IDS, 5, R(s), D)["ids"]) for s in range(20)]))(__import__("random").Random, __import__("datetime").date(2026, 3, 20))`,
                expect: "True",
              },
              {
                name: "a data é a que você entregou",
                hint: "`hoje` já é uma data. Peça a ela o texto com `isoformat()`.",
                expr: `(lambda R, d: [amostra(IDS, 1, R(1), d(2026, 3, 20))["data"], amostra(IDS, 1, R(1), d(2025, 12, 1))["data"]])(__import__("random").Random, __import__("datetime").date)`,
                expect: "['2026-03-20', '2025-12-01']",
              },
              {
                name: "sem repetir, e do tamanho pedido",
                hint: "`sample` sorteia sem repor. `choices` pode repetir o mesmo id.",
                expr: `(lambda r: (len(r), len(set(r)), set(r) <= set(IDS)))(amostra(IDS, 30, __import__("random").Random(3), __import__("datetime").date(2026, 3, 20))["ids"])`,
                expect: "(30, 30, True)",
              },
              {
                name: "lista menor que o pedido vai inteira",
                hint: "`sample` levanta `ValueError` quando se pede mais do que há. Use `min`.",
                expr: `(lambda R, D: [sorted(amostra(["c1", "c2"], 5, R(1), D)["ids"]), amostra([], 5, R(1), D)["ids"]])(__import__("random").Random, __import__("datetime").date(2026, 3, 20))`,
                expect: "[['c1', 'c2'], []]",
              },
              {
                name: "a lista de quem chamou não muda",
                hint: "`shuffle` embaralha a própria lista. Se for usá-lo, embaralhe uma cópia.",
                expr: `(lambda minha: (amostra(minha, 3, __import__("random").Random(2), __import__("datetime").date(2026, 3, 20)), minha == [f"c{n:02}" for n in range(1, 11)])[1])([f"c{n:02}" for n in range(1, 11)])`,
                expect: "True",
              },
            ],
            hints: [
              "Procure no corpo da função tudo que pergunta ao mundo. São dois pontos.",
              "`sorteio.sample(ids, n)` tem o mesmo jeito de `random.sample(ids, n)`.",
              "Para a lista curta, peça `min(quantas, len(ids))`.",
            ],
            explain:
              "Agora dá para repetir a amostra de terça passada, porque a semente e a data ficam no registro. Quando alguém discordar da revisão, as duas pessoas olham as mesmas respostas. Quem cria o `Random` e pergunta que dia é hoje é a borda do programa, num lugar só.",
          },
        },
      ],
    },
    {
      id: "duas-ferramentas",
      title: "Duas ferramentas antes de cada commit",
      covers: ["ae-python-tipos-e-modulos--duas-ferramentas"],
      blocks: [
        {
          k: "texto",
          text: "Falta quem leia os recados. O verificador de tipos segue cada valor de função em função e avisa quando um texto pode chegar aonde se espera número. O linter olha a escrita e aponta costume perigoso: importação sem uso, nome definido duas vezes. Nenhum dos dois roda o programa. Instale os dois no projeto, uma vez só, com `uv add --dev mypy ruff`, e rode com `uv run` na frente. Este é o arquivo `chamadas.py`:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "chamadas.py",
          code: `import csv
from dataclasses import dataclass


@dataclass
class Chamada:
    motivo: str
    ms: int
    saida: int | None = None


def total_de_tokens(lote: list[Chamada]) -> int:
    total = 0
    for c in lote:
        total += c.saida
    return total


lote = [Chamada("fim", 812, 38), Chamada("corte", "2140")]
print(lote[1])`,
          output: "Chamada(motivo='corte', ms='2140', saida=None)",
        },
        {
          k: "terminal",
          title: "O que cada ferramenta diz",
          lines: [
            { cmd: "uv run mypy chamadas.py" },
            {
              out: 'chamadas.py:15: error: Unsupported operand types for + ("int" and "None")  [operator]',
            },
            { out: 'chamadas.py:15: note: Right operand is of type "int | None"' },
            {
              out: 'chamadas.py:19: error: Argument 2 to "Chamada" has incompatible type "str"; expected "int"  [arg-type]',
            },
            { out: "Found 2 errors in 1 file (checked 1 source file)" },
            { cmd: "uv run ruff check --output-format concise chamadas.py" },
            { out: "chamadas.py:1:8: F401 [*] `csv` imported but unused" },
            { out: "Found 1 error." },
            { out: "[*] 1 fixable with `--fix`." },
          ],
        },
        {
          k: "texto",
          text: "O programa rodou e imprimiu, com o texto `'2140'` dentro de um campo `int`. O `mypy` achou isso e achou a soma que quebraria no primeiro `None`. O `ruff` achou a importação esquecida. Um não substitui o outro. Os dois se configuram no `pyproject.toml` do projeto, e as regras passam a valer para todo mundo:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "pyproject.toml",
          code: `[tool.mypy]
strict = true

[tool.ruff.lint]
select = ["E", "F", "B"]`,
          notes: [
            { from: 2, text: "Modo estrito: função sem anotação também vira aviso." },
            { from: 5, text: "Famílias de regras: estilo, erros prováveis e armadilhas comuns." },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Calar o aviso",
          text: "Quando o verificador reclama, a saída rápida é anotar com `Any`, que quer dizer qualquer coisa, ou pôr `# type: ignore` na linha. O aviso some e o defeito fica. Antes disso, pergunte por onde o valor errado entrou: quase sempre falta uma conferência na porta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quem-pega-o-engano",
            title: "Quem pega cada engano?",
            level: "pratica",
            prompt:
              "Quatro enganos num projeto que usa `Enum`, classe de dados, `mypy` e `ruff`. Ligue cada um a quem o acusa primeiro.",
            pairs: [
              {
                left: "Alguém escreveu `Motivo.COTE` no código",
                right: "O verificador de tipos, sem rodar nada",
              },
              {
                left: "Sobrou um `import csv` que ninguém usa",
                right: "O linter, só de olhar a escrita",
              },
              {
                left: "Uma linha do JSONL traz o motivo `cortado`",
                right: "A conversão na porta de entrada, com o programa no ar",
              },
              {
                left: "A demora de dois segundos entrou como `2` no campo `ms`",
                right:
                  "Nenhuma ferramenta: só um teste com resultado sabido, ou alguém desconfiado",
              },
            ],
            hints: [
              "O que está escrito no código se vê antes de rodar. O que chega de fora, só depois.",
              "`2` e `2000` são números inteiros. Para o tipo, os dois servem.",
            ],
            explain:
              "Cada camada pega um tipo de engano, e a última linha escapa de todas. Dois segundos escritos como `2` têm o tipo certo, passam pela porta e só aparecem quando alguém compara com um valor conhecido. É por isso que o nome do campo leva a unidade e que existem testes.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "o-que-o-verificador-acha",
    title: "O que o verificador acha?",
    level: "desafio",
    prompt:
      "Você é o verificador de tipos. Leia o arquivo sem rodar e marque as cinco linhas em que ele aponta erro. Há outros três defeitos que ele deixa passar: não marque esses, mas tente achá-los também.",
    lang: "python",
    code: `import csv
from dataclasses import dataclass
from enum import Enum


class Motivo(Enum):
    FIM = "fim"
    CORTE = "corte"
    RECUSA = "recusa"


@dataclass(frozen=True)
class Chamada:
    motivo: Motivo
    ms: int
    saida: int | None = None


def em_segundos(c: Chamada) -> float:
    return c.ms * 1000


def tokens(lote: list[Chamada]) -> int:
    return sum(c.saida for c in lote)


def cortadas(lote: list[Chamada]) -> int:
    return len([c for c in lote if c.motivo == Motivo.COTE])


def de_dict(dados: dict[str, str]) -> Chamada:
    return Chamada(Motivo(dados["motivo"]), dados["ms"])


lote = [Chamada(Motivo("cortado"), 812)]
lote[0].ms = 900
print(em_segundos(lote))`,
    lines: [24, 28, 32, 36, 37],
    hints: [
      "Para cada linha, pergunte só duas coisas: que tipo chega aqui e que tipo se espera?",
      "Um valor que pode ser `None`, um nome que não existe, um texto onde se quer número, um registro congelado e uma lista no lugar de um item.",
      "Conta errada com tipo certo ele não vê. Texto que não está no `Enum` ele também não vê: para ele, é só um texto.",
    ],
    explain:
      'As cinco: `saida` pode ser `None` na soma; `COTE` não existe; `dados["ms"]` é texto; `frozen=True` proíbe a atribuição; e `em_segundos` pede uma chamada e recebeu a lista. Os três que passaram têm outros donos. O `import csv` sem uso é do linter. `Motivo("cortado")` levanta `ValueError` quando a linha roda. E `c.ms * 1000`, que devia dividir, só cai com um teste: 2.000 milissegundos têm de dar 2 segundos. O `mypy` e o Pyright apontam estas mesmas cinco linhas.',
  },
  recap: [
    "Anotação de tipo é recado: quem confere é o verificador, antes de rodar.",
    "Classe de dados fecha os nomes, `Enum` fecha os valores, e `None` escrito no tipo obriga a tratar a ausência.",
    "Converta na porta, num lugar só, e recuse com um erro que diga linha, campo e valor.",
    "Importação em círculo se desfaz movendo o que os dois usam para um arquivo que não importa ninguém.",
    "Relógio, sorteio e modelo entram por parâmetro. O teste entrega os dele.",
    "Unidade trocada tem tipo certo. Ponha a unidade no nome e confira com um valor sabido.",
  ],
};
