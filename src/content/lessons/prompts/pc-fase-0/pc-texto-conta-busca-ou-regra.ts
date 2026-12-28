import type { Lesson } from "@/domain/lesson";

const FALA = `import re as _re
import unicodedata as _uni


class _Fala(str):
    __repr__ = str.__str__


def _chao(valor):
    solto = _uni.normalize("NFD", valor.strip().lower()) if isinstance(valor, str) else ""
    return "".join(l for l in solto if not _uni.combining(l))
`;

// Planilha de mentira com duas abas. Fevereiro já foi conferido à mão e fecha em 47.
const PLANILHA = `${FALA}

_ABAS = {
    "fevereiro": [
        ("E01", "atrasado", 14, 9), ("E02", "devolvido", 14, 0), ("E03", "atrasado", 7, 12), ("E04", "devolvido", 14, 5),
        ("E05", "atrasado", 14, 8), ("E06", "no prazo", 7, 0), ("E07", "devolvido", 7, 3), ("E08", "atrasado", 14, 18),
    ],
    "março": [
        ("M01", "atrasado", 14, 38), ("M02", "devolvido", 14, 4), ("M03", "atrasado", 7, 45), ("M04", "no prazo", 14, 0),
        ("M05", "atrasado", 14, 17), ("M06", "devolvido", 7, 2), ("M07", "atrasado", 14, 61), ("M08", "no prazo", 14, 0),
        ("M09", "atrasado", 7, 29), ("M10", "devolvido", 14, 6), ("M11", "devolvido", 7, 1), ("M12", "atrasado", 14, 41),
    ],
}
_FECHADO = 47


def _faixa(texto):
    achado = _re.fullmatch(r"([a-d])(\\d*):([a-d])(\\d*)", texto.replace("$", "").replace(" ", ""))
    if not achado or achado[1] != achado[3] or bool(achado[2]) != bool(achado[4]):
        return None
    inicio, fim = int(achado[2] or 2), int(achado[4] or 1000)
    return ("abcd".index(achado[1]), inicio, fim) if 1 <= inicio <= fim else None


def _conta(formula, aba):
    lida = _re.fullmatch(r"=\\s*(somase|cont\\.se|soma)\\s*\\((.*)\\)", _chao(formula))
    if not lida:
        return None, "ela só entende SOMASE, CONT.SE e SOMA, começando com o sinal de igual"
    funcao, partes = lida[1], [p.strip() for p in lida[2].split(";")]
    esperadas = {"somase": 3, "cont.se": 2, "soma": 1}[funcao]
    if len(partes) != esperadas:
        return None, f"{funcao.upper()} leva {esperadas} parte(s), separadas por ponto e vírgula"
    faixas = [_faixa(p) for i, p in enumerate(partes) if i != 1]
    if None in faixas:
        return None, "um intervalo se escreve assim: B2:B9, na mesma coluna"
    if len({f[1:] for f in faixas}) > 1:
        return None, "os dois intervalos precisam começar e terminar nas mesmas linhas"
    linhas = [l for n, l in enumerate(_ABAS[aba], 2) if faixas[0][1] <= n <= faixas[0][2]]
    if funcao == "soma":
        return sum(l[faixas[0][0]] for l in linhas if isinstance(l[faixas[0][0]], int)), None
    criterio = _re.fullmatch(r'"(.*)"', partes[1])
    if not criterio:
        return None, "o texto procurado vai entre aspas, assim: \\"atrasado\\""
    acham = [l for l in linhas if _chao(str(l[faixas[0][0]])) == criterio[1].strip()]
    if funcao == "cont.se":
        return len(acham), None
    return sum(l[faixas[1][0]] for l in acham if isinstance(l[faixas[1][0]], int)), None


def calcular(formula):
    print(f"Fechamento de fevereiro, somado à mão: {_FECHADO}")
    print("A sua fórmula:")
    for aba in _ABAS:
        valor, problema = _conta(formula, aba)
        print(f"  {aba}: {problema or valor}")
    for aba, linhas in _ABAS.items():
        print("---")
        print(f"Aba {aba}")
        print("     A    B          C   D")
        for n, (a, b, c, d) in enumerate(linhas, 2):
            print(f"{n:>2}   {a}  {b:<9} {c:>2}  {d:>2}")


def _entende(formula):
    return _Fala(_conta(formula, "fevereiro")[1] or "certo")


def _bate(formula):
    valor, problema = _conta(formula, "fevereiro")
    if problema:
        return _Fala(problema)
    return _Fala("certo" if valor == _FECHADO else f"a fórmula dá {valor} em fevereiro, e o fechamento diz {_FECHADO}")


def _alcanca(formula):
    valor, problema = _conta(formula, "março")
    if problema:
        return _Fala(problema)
    certo = sum(l[3] for l in _ABAS["março"] if l[1] == "atrasado")
    return _Fala("certo" if valor == certo else f"em março ela dá {valor}, e há linhas que ficaram de fora ou entraram sem dever")
`;

const TABELA = `${FALA}

_CASOS = [
    ("Ana, 3 dias de atraso", 3, False, "renovar"),
    ("Bento, 7 dias de atraso", 7, False, "renovar"),
    ("Célia, 8 dias de atraso", 8, False, "falar com o balcão"),
    ("Davi, 20 dias de atraso", 20, False, "falar com o balcão"),
    ("Elisa, 2 dias, livro reservado", 2, True, "devolver"),
    ("Fábio, 8 dias, livro reservado", 8, True, "devolver"),
]


def _decidir(regra, dias, reservado):
    if reservado:
        return regra.get("se outra pessoa reservou")
    limite = regra.get("renova até")
    if not isinstance(limite, int) or isinstance(limite, bool):
        return None
    return "renovar" if dias <= limite else regra.get("acima disso")


def aplicar(regra):
    for nome, dias, reservado, _ in _CASOS:
        print(f"{nome}: {_decidir(regra, dias, reservado) or 'a tabela não diz'}")


def _casos(regra, *quais):
    limite = regra.get("renova até")
    if not isinstance(limite, int) or isinstance(limite, bool):
        return _Fala("em renova até, use só o número, sem aspas")
    for i in quais:
        nome, dias, reservado, certo = _CASOS[i]
        saiu = _decidir(regra, dias, reservado)
        if _chao(saiu) != _chao(certo):
            return _Fala(f"{nome}: a tabela respondeu {saiu or 'nada'}")
    return _Fala("certo")
`;

const SEMANA = `${FALA}

_CERTO = {
    1: "texto", 2: "conta", 3: "busca", 4: "regra", 5: "texto", 6: "conta",
    7: "busca", 8: "conta", 9: "regra", 10: "texto", 11: "busca", 12: "regra",
}


def _monte(montes, nome):
    erradas = [n for n, certo in _CERTO.items() if certo == nome and _chao(montes.get(n)) != nome]
    if not erradas:
        return _Fala("certo")
    return _Fala("olhe de novo a tarefa " + " e a tarefa ".join(str(n) for n in erradas))


def separar(montes, sem_modelo):
    for nome in ("texto", "conta", "busca", "regra"):
        print(f"{nome}:", ", ".join(str(n) for n in montes if _chao(montes[n]) == nome) or "vazio")
    sobra = [str(n) for n in montes if _chao(montes[n]) not in ("texto", "conta", "busca", "regra")]
    print("sem monte:", ", ".join(sobra) or "nenhuma")
    print("mais rápida sem modelo:", sem_modelo or "falta escolher")
`;

export const lesson: Lesson = {
  topicId: "pc-texto-conta-busca-ou-regra",
  opening:
    "Último dia do mês. A diretora quer um número: somando todos os livros que não voltaram, quantos dias de atraso há em março? Você colou a lista no assistente, e ele respondeu 214. Por desencargo, somou na planilha: 231. Nenhuma das duas telas ficou vermelha, nenhuma pediu desculpas. Qual dos dois números vai para o relatório, e onde foram parar os outros 17 dias?",
  goal: "No fim você parte uma tarefa em quatro montes, manda cada pedaço para quem acerta aquilo, tira do assistente uma fórmula que você sabe testar e reconhece o que sai mais rápido sem ele.",
  chapters: [
    {
      id: "quatro-montes",
      title: "Quatro montes na mesa",
      covers: ["pc-texto-conta-busca-ou-regra--quatro-montes"],
      blocks: [
        {
          k: "texto",
          text: "O assistente atende tudo na mesma caixa, e por isso tudo parece trabalho dele. Só que ele escreve o que é provável. Para uma carta, provável é ótimo. Para uma soma, provável é 214.",
        },
        {
          k: "texto",
          text: "Antes de abrir a conversa, ponha a tarefa na mesa e separe em montes. Cada monte tem uma pergunta e um dono.",
        },
        {
          k: "tabela",
          caption: "A pergunta que separa",
          head: ["Pergunta", "Monte", "Quem faz melhor"],
          rows: [
            ["Dá para ter duas respostas boas?", "Texto", "O modelo, e você revisa"],
            ["Há um único resultado certo a partir dos números?", "Conta", "A planilha"],
            ["A resposta mudou neste ano?", "Busca", "A fonte oficial"],
            ["Está escrito em algum lugar o que fazer?", "Regra", "A tabela ou o documento pronto"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-manha-do-restaurante",
            kind: "associar",
            level: "aquecimento",
            title: "A manhã do restaurante",
            prompt:
              "Antes de abrir, a dona de um restaurante tem quatro coisas a resolver. Faça a pergunta de cada monte e ligue.",
            pairs: [
              {
                left: "Responder com delicadeza a quem reclamou do sal",
                right: "Texto: cabem várias versões boas",
              },
              {
                left: "Saber quantos quilos de arroz saíram em março",
                right: "Conta: só um resultado está certo",
              },
              {
                left: "Ver se a feira da rua ainda é às quintas",
                right: "Busca: pode ter mudado",
              },
              {
                left: "Resolver se quem cancela na véspera recebe o sinal de volta",
                right: "Regra: já está no combinado da reserva",
              },
            ],
            hints: [
              "Imagine duas pessoas fazendo a mesma tarefa em salas separadas. Em qual delas as respostas podem ser diferentes e as duas prestar?",
              "A última parece pedir bom senso. Mas o cliente da semana passada recebeu uma resposta, e o de hoje merece a mesma.",
            ],
            explain:
              "A reclamação do sal é a única em que o modelo faz o trabalho principal. Nas outras três ele pode ajudar em volta: escrever a fórmula, dizer onde procurar, redigir a política de cancelamento uma vez. O resultado sai de outro lugar.",
          },
        },
        {
          k: "texto",
          text: "Tarefa de verdade cai em dois ou três montes ao mesmo tempo. Aí se usa a tesoura. `Responder a quem está com livro atrasado` tem conta, regra e texto, e cada pedaço vai para um lugar.",
        },
        {
          k: "tabela",
          caption: "Três tarefas cortadas",
          head: ["Tarefa inteira", "Conta", "Regra ou busca", "Texto"],
          rows: [
            [
              "Avisar um inquilino do reajuste",
              "Aplicar a porcentagem ao aluguel",
              "Busca: o índice publicado do mês",
              "A carta que explica o valor novo",
            ],
            [
              "Dar retorno a uma turma sobre a prova",
              "A média e quantos ficaram abaixo de 6",
              "Regra: quem faz recuperação",
              "O comentário sobre os erros",
            ],
            [
              "Convidar para a feira de livros",
              "Dias úteis até lá",
              "Busca: se a rua estará fechada",
              "O convite",
            ],
          ],
        },
        {
          k: "texto",
          text: "Na dúvida entre conta e texto, procure um número que alguém possa cobrar de você. Na dúvida entre regra e busca, veja quem escreveu a resposta: se foi a sua própria casa, é regra; se foi alguém de fora, é busca.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-tesoura",
            kind: "ordenar",
            level: "pratica",
            title: "A tesoura na mensagem",
            prompt:
              "Corte a tarefa `responder a quem está com livro atrasado` e ponha os pedaços na ordem em que devem acontecer.",
            items: [
              "A planilha calcula os dias entre o prazo e hoje",
              "A tabela de prazos diz o que vale para esse número de dias",
              "O modelo escreve a mensagem, já sabendo a decisão",
              "Você confere se o número da mensagem é o da planilha",
              "Você envia pelo canal da biblioteca",
            ],
            hints: [
              "O que a tabela precisa saber para responder? E o que o modelo precisa saber para escrever?",
              "Conta, regra, texto. A sua leitura vem logo antes de sair.",
            ],
            explain:
              "O modelo aparece uma vez, no meio, e não decidiu nada. Ele recebeu pronto o que não podia errar. Repare também na quarta linha: um número pode mudar enquanto a frase é escrita, então confira na saída.",
          },
        },
      ],
    },
    {
      id: "conta-na-planilha",
      title: "Conta tem dono",
      covers: [
        "pc-texto-conta-busca-ou-regra--conta-contagem-e-data",
        "pc-texto-conta-busca-ou-regra--calculadora-dele",
      ],
      blocks: [
        {
          k: "texto",
          text: "Soma, porcentagem, contagem, dias entre duas datas. Quando o modelo responde a isso direto na conversa, ele está escrevendo um número que combina com a frase. Pode acertar. O problema é que o acerto e o erro têm a mesma cara, e a planilha soma igual todo mês e mostra o que entrou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "os-dezessete-dias",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Os 17 dias perdidos",
            prompt:
              "Estes são os livros que não voltaram em março. A planilha soma 231. O assistente disse 214. Se ele pulou um único livro, qual foi? Marque a linha.",
            lang: "texto",
            code: "38 dias: Atlas do céu\n45 dias: Quintal de Rita\n17 dias: Contos de chuva\n61 dias: Bairro antigo\n29 dias: Pequenos motores\n41 dias: Cozinha da avó",
            lines: [3],
            hints: [
              "Comece pela diferença entre os dois totais.",
              "231 menos 214 dá 17. Que livro tem exatamente isso?",
            ],
            explain:
              "Desta vez o buraco tinha o tamanho de uma linha, e deu para achar. Podia ser uma linha pulada e outra lida duas vezes, e a diferença não apontaria para lugar nenhum. Quem procura a parcela perdida já gastou mais tempo do que somar levaria.",
          },
        },
        {
          k: "texto",
          text: "A contagem se disfarça de leitura. `Quantas das 200 mensagens reclamam de atraso?` parece pergunta de interpretação, e metade dela é. Corte ali: o modelo lê cada mensagem e devolve uma linha com o número dela e o assunto. A planilha conta as linhas. E, antes de contar, veja se voltaram 200, porque mensagem pulada também muda o total.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O que pedir ao modelo, e o que ele devolve",
          code: "Leia cada mensagem e devolva uma linha para cada uma, na mesma ordem:\nnúmero; assunto\nAssuntos possíveis: atraso, reserva, reclamação, outro.\n\n1; atraso\n2; reserva\n3; atraso\n4; outro",
          notes: [
            {
              from: 3,
              text: "A lista fechada evita que `atraso` e `atrasos` virem dois assuntos na contagem.",
            },
            {
              from: 5,
              to: 8,
              text: "Cada linha pode ser conferida contra a mensagem de mesmo número. Um total solto não pode.",
            },
          ],
        },
        {
          k: "pense",
          question: "De 16 a 23 de março são 7 dias ou 8?",
          answer:
            "Depende de contar ou não o primeiro dia, e é uma pergunta que se responde antes da conta. Para atraso, o costume da casa manda: subtraindo as datas dá 7. Já a função `DIATRABALHOTOTAL` conta as duas pontas, se forem dias úteis, e de segunda a segunda dá 6. Nenhuma está errada. Escreva qual delas vale e use sempre a mesma.",
        },
        {
          k: "texto",
          text: "Existe uma exceção que vale conhecer. Alguns assistentes escrevem um programinha, rodam e leem o resultado. Aí a conta foi feita por uma máquina de contar. A documentação do Gemini, consultada em dezembro de 2026, recomenda ligar esse recurso em qualquer aritmética ou contagem. O que você precisa é ver a execução na resposta. Sem ela, o número é texto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-onde-saiu-o-numero",
            kind: "quiz",
            level: "pratica",
            title: "De onde saiu o número?",
            prompt:
              "Um auxiliar de contabilidade colou 60 valores e pediu o total. Em qual destas respostas o número foi calculado, e não apenas escrito?",
            options: [
              {
                text: "`O total é 8.412,50. Somei com atenção e conferi duas vezes antes de responder.`",
                correct: false,
                feedback:
                  "Dizer que conferiu também é uma frase provável. Nada na tela mostra a conta acontecendo.",
              },
              {
                text: "O total vem igual em dois assistentes diferentes, sem que nenhum mostre a conta.",
                correct: false,
                feedback:
                  "É um bom sinal e não é uma conta. Os dois podem ter tropeçado no mesmo valor mal copiado.",
              },
              {
                text: "Há um bloco com o programa que rodou, os 60 valores dentro dele e o total embaixo.",
                correct: true,
                feedback:
                  "O programa soma certo o que recebe. Falta só ver se recebeu os 60, e isso você consegue contar.",
              },
              {
                text: "O total vem com os centavos, junto com a lista das cinco maiores notas do mês.",
                correct: false,
                feedback:
                  "Detalhe dá confiança e não dá prova. Centavos se escrevem com a mesma facilidade que o resto.",
              },
            ],
            hints: [
              "Em qual delas você consegue apontar o lugar onde a soma aconteceu?",
              "Desconfie das que só parecem cuidadosas. Procure a que deixa rastro.",
            ],
            explain:
              "Rastro é a palavra. Uma planilha tem, um programa executado tem, uma frase confiante não tem. Para um total que vai a um documento, escolha sempre uma das duas primeiras.",
          },
        },
      ],
    },
    {
      id: "a-formula",
      title: "Peça a fórmula, não o número",
      covers: [
        "pc-texto-conta-busca-ou-regra--formula-em-vez-de-numero",
        "pc-texto-conta-busca-ou-regra--total-conhecido",
      ],
      blocks: [
        {
          k: "texto",
          text: "Nem todo mundo sabe escrever fórmula de planilha, e aqui o modelo ajuda de verdade. Conte o que há em cada coluna e peça a fórmula: `a coluna B diz a situação, a D diz os dias de atraso; escreva a fórmula que soma a D só nas linhas em que a B diz atrasado`. Você cola, vê o resultado e guarda. No mês que vem ela trabalha de novo sem conversa.",
        },
        {
          k: "tabela",
          caption: "Quatro fórmulas que resolvem muita coisa",
          head: ["Você quer", "Função", "Exemplo"],
          rows: [
            ["Somar tudo", "`SOMA`", "`=SOMA(D2:D9)`"],
            ["Contar só algumas linhas", "`CONT.SE`", '`=CONT.SE(B2:B9;"atrasado")`'],
            ["Somar só algumas linhas", "`SOMASE`", '`=SOMASE(B2:B9;"atrasado";D2:D9)`'],
            [
              "Dias úteis entre duas datas",
              "`DIATRABALHOTOTAL`",
              "`=DIATRABALHOTOTAL(A2;B2;F2:F9)`, com os feriados na coluna F",
            ],
          ],
        },
        {
          k: "texto",
          text: "Peça junto uma linha explicando cada parte da fórmula. Serve para você entender e também para flagrar o mal-entendido: se a explicação diz `soma os dias de empréstimo`, e você queria os de atraso, o erro apareceu antes de colar.",
        },
        {
          k: "texto",
          text: "Leia `B2:B9` como `da linha 2 até a 9 da coluna B`. Nas planilhas em português do Brasil, as partes se separam com ponto e vírgula. No `SOMASE`, a primeira parte é onde procurar, a segunda é o que procurar e a terceira é o que somar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "complete-a-formula",
            kind: "lacunas",
            level: "aquecimento",
            title: "Complete a fórmula",
            prompt:
              "O modelo leu 200 mensagens e devolveu uma planilha. A coluna A tem o número da mensagem, a B tem o assunto e a C, os dias de atraso. Os dados vão da linha 2 à linha 201. Complete as duas fórmulas.",
            lang: "texto",
            template:
              'Quantas mensagens têm o assunto atraso?\n={{1}}(B2:B201;"atraso")\n\nQuantos dias de atraso essas mensagens somam?\n=SOMASE(B2:B201;"{{2}}";{{3}})',
            blanks: [
              { accept: ["CONT.SE"], ignoreCase: true },
              { accept: ["atraso"], ignoreCase: true },
              { accept: ["C2:C201", "$C$2:$C$201", "C$2:C$201"], ignoreCase: true },
            ],
            hints: [
              "A primeira pergunta é `quantas`. Veja na tabela qual função conta.",
              "Na segunda, procure a mesma palavra da primeira e some a coluna dos dias, com as mesmas linhas.",
            ],
            explain:
              "Repare que os dois intervalos começam e terminam juntos: 2 e 201. Se ambos parassem na linha 200, a planilha não reclamaria de nada, e a última mensagem ficaria de fora. Guarde isso para o próximo exercício.",
          },
        },
        {
          k: "texto",
          text: "Uma fórmula escrita pelo modelo também pode vir errada, e o erro típico é discreto: a coluna vizinha, uma linha a menos. Para pegar, leve um total que você já conhece. Serve o fechamento do mês passado, que alguém conferiu, ou cinco linhas somadas à mão. Se a fórmula acerta o que você sabe, dá para confiar mais no que você não sabe.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-total-conhecido",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O total que você já conhece",
            prompt:
              "O assistente escreveu a fórmula que está entre aspas simples. Ela devia somar os dias de atraso dos livros com situação `atrasado`. A planilha é de mentira e só entende `SOMASE`, `CONT.SE` e `SOMA`. As colunas são estas:\n- A: código do empréstimo\n- B: situação\n- C: dias que a pessoa podia ficar com o livro\n- D: dias de atraso\nFevereiro foi somado à mão e fecha em 47. Rode, compare e conserte a fórmula. Depois faça com que ela alcance também março, que tem linhas até a 13.",
            setup: PLANILHA,
            starter: "FORMULA = '=SOMASE(B2:B9;\"atrasado\";C2:C9)'\n\ncalcular(FORMULA)\n",
            solution: "FORMULA = '=SOMASE(B2:B13;\"atrasado\";D2:D13)'\n\ncalcular(FORMULA)\n",
            tests: [
              {
                name: "a planilha entende a fórmula",
                hint: 'Confira o sinal de igual, os dois pontos e vírgula e as aspas em volta de `"atrasado"`.',
                expr: "_entende(FORMULA)",
                expect: "certo",
              },
              {
                name: "ela acerta o fechamento de fevereiro, que é 47",
                hint: "Que coluna está sendo somada? Compare com a lista de colunas do enunciado.",
                expr: "_bate(FORMULA)",
                expect: "certo",
              },
              {
                name: "ela alcança todas as linhas de março",
                hint: "Março vai até a linha 13. Os dois intervalos precisam chegar lá.",
                expr: "_alcanca(FORMULA)",
                expect: "certo",
              },
            ],
            hints: [
              "A fórmula original dá 49 em fevereiro. Está perto de 47, e é por isso que ninguém estranharia.",
              "O que ela soma é a coluna C, dos dias permitidos. Os dias de atraso estão na D.",
              "Depois troque os dois 9 por 13. Sobrar linha vazia no intervalo não atrapalha.",
            ],
            explain:
              "Olhe o resultado de março: 231, o número da abertura. E olhe o que pegou o erro. Foi um 47 que alguém tinha conferido antes, porque 49 sozinho parece um total perfeitamente bom. Já o intervalo curto passaria no teste de fevereiro, então confira também se a última linha entrou.",
          },
        },
      ],
    },
    {
      id: "regra-escrita",
      title: "Regra não se reinventa",
      covers: ["pc-texto-conta-busca-ou-regra--regra-vira-documento"],
      blocks: [
        {
          k: "texto",
          text: "Dois leitores com 8 dias de atraso escrevem no mesmo dia. Um recebe `pode renovar`, o outro recebe `procure o balcão`. Se a decisão foi deixada para o modelo, isso pode acontecer, e os dois são vizinhos. Quando a resposta cabe em `se isto, então aquilo`, ela pertence a uma tabela, onde casos iguais recebem respostas iguais.",
        },
        {
          k: "texto",
          text: "O mesmo vale para o texto que nunca muda: o termo de empréstimo, o recibo, a lista do que conferir antes de fechar. Escreva uma vez, com lacunas para o nome e a data, e copie. O modelo ajuda no começo, a redigir, e no fim, a apontar situações que a regra esqueceu.",
        },
        {
          k: "tabela",
          caption: "Uma oficina mecânica pôs a regra na parede",
          head: ["Se", "Então"],
          rows: [
            ["O orçamento passar de 30 dias", "Refazer com os preços atuais das peças"],
            ["O cliente não responder em 5 dias úteis", "Ligar uma vez e anotar"],
            [
              "O carro ficar pronto depois das 17h",
              "Avisar por mensagem e entregar no dia seguinte",
            ],
          ],
        },
        {
          k: "texto",
          text: "Três linhas, e a discussão do balcão acabou. Note que cada uma tem um número ou um horário. `Se demorar muito` não é uma linha de tabela, porque cada pessoa mede `muito` com a sua paciência.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-regra-na-tabela",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passe a regra para a tabela",
            prompt:
              "O regulamento diz: `Livro com até 7 dias de atraso pode ser renovado. Com mais de 7, a pessoa precisa falar com o balcão. Livro que outra pessoa reservou deve ser devolvido, com qualquer atraso.` A suspensão, de 2 dias para cada dia de atraso, corre à parte e não entra aqui. Alguém começou a tabela e errou. Corrija os três valores:\n- `renova até`: um número, sem aspas;\n- `acima disso` e `se outra pessoa reservou`: `renovar`, `devolver` ou `falar com o balcão`, entre aspas.",
            setup: TABELA,
            starter:
              'REGRA = {\n    "renova até": 6,\n    "acima disso": "devolver",\n    "se outra pessoa reservou": "renovar",\n}\n\naplicar(REGRA)\n',
            solution:
              'REGRA = {\n    "renova até": 7,\n    "acima disso": "falar com o balcão",\n    "se outra pessoa reservou": "devolver",\n}\n\naplicar(REGRA)\n',
            tests: [
              {
                name: "quem tem 3 ou 7 dias pode renovar",
                hint: "`Até 7` inclui o 7. Olhe a linha do Bento.",
                expr: "_casos(REGRA, 0, 1)",
                expect: "certo",
              },
              {
                name: "quem tem 8 ou 20 dias fala com o balcão",
                hint: "`Mais de 7` começa no 8. Olhe a linha da Célia e o valor de `acima disso`.",
                expr: "_casos(REGRA, 2, 3)",
                expect: "certo",
              },
              {
                name: "livro reservado é devolvido, com qualquer atraso",
                hint: "A reserva manda mais que os dias. Olhe Elisa e Fábio.",
                expr: "_casos(REGRA, 4, 5)",
                expect: "certo",
              },
            ],
            hints: [
              "Rode e leia a decisão de cada pessoa. Compare com a frase do regulamento, uma por uma.",
              "Teste a fronteira: 7 e 8 dias precisam dar respostas diferentes.",
            ],
            explain:
              "Agora qualquer colega, com ou sem assistente, dá a mesma resposta à Célia. E a tabela mostra o próprio buraco: e se o livro foi perdido? O regulamento não diz. Leve essa pergunta a quem manda na regra e acrescente uma linha. O modelo preencheria o buraco sem contar a ninguém.",
          },
        },
      ],
    },
    {
      id: "fato-com-validade",
      title: "Fato com prazo de validade",
      covers: ["pc-texto-conta-busca-ou-regra--fato-recente-na-fonte"],
      blocks: [
        {
          k: "texto",
          text: "O que o modelo aprendeu tem um último dia. Depois dele, horários mudaram, cargos trocaram de dono, tabelas foram corrigidas. Ele responde com o que tem, na mesma voz, e pode não avisar que aquilo venceu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-pode-ter-vencido",
            kind: "achar-linha",
            level: "pratica",
            title: "O que pode ter vencido",
            prompt:
              "Uma agente de viagens recebeu este resumo de um assistente, sem pesquisa nenhuma. Marque as linhas que ela precisa abrir na fonte antes de mandar ao cliente, porque a resposta pode ter mudado.",
            lang: "texto",
            code: "A cidade fica no litoral.\nO museu abre de terça a domingo, das 10h às 17h.\nO centro antigo tem ruas de pedra.\nCriança de até 6 anos não paga o ônibus.\nO rio corta a cidade ao meio.\nA balsa sai a cada 40 minutos.\nO passaporte precisa ter 6 meses de validade.",
            lines: [2, 4, 6, 7],
            hints: [
              "Para cada linha, pergunte se alguém poderia mudar aquilo com uma reunião ou um decreto.",
              "Rio, litoral e rua de pedra ficam. Horário, tarifa, frequência e exigência de documento, alguém decide.",
            ],
            explain:
              "Três linhas são geografia, e quatro são decisões de alguém. A do passaporte é a mais cara: o cliente descobre no embarque. Para ela, a fonte é o site oficial do país de destino, e não um blog que copiou de outro.",
          },
        },
        {
          k: "tabela",
          caption: "Quem decide é quem informa",
          head: ["Fato", "Onde abrir"],
          rows: [
            ["Horário de um museu", "O site do próprio museu"],
            ["Texto de uma lei federal", "O portal da legislação do governo federal"],
            ["Nome de quem ocupa um cargo", "A página do órgão, com a data"],
            ["Feriado da cidade", "O calendário publicado pela prefeitura"],
          ],
        },
        {
          k: "texto",
          text: "Se o assistente pesquisa na internet, melhor. O serviço continua com você: abra o link, veja se é o site de quem decide e leia a data da página. Anote junto do fato o endereço e o dia em que consultou. Daqui a seis meses, essa anotação diz se é hora de olhar de novo.",
        },
      ],
    },
    {
      id: "mais-rapido-sem",
      title: "Mais rápido sem ele",
      covers: ["pc-texto-conta-busca-ou-regra--mais-rapido-sem"],
      blocks: [
        {
          k: "texto",
          text: "Sobra uma categoria que não é monte nenhum: o que você faria antes de terminar de explicar. Responder `sim, pode vir`. Trocar a data de um comunicado pronto. Achar um arquivo pelo nome. Some três tempos, o de explicar, o de esperar e o de conferir. Se passarem do tempo de fazer, faça.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-vez-que-compensa",
            kind: "numero",
            level: "pratica",
            title: "A vez em que compensa",
            prompt:
              "Escrever à mão a legenda de uma foto do acervo leva 5 minutos. Com o assistente, você gasta 12 minutos uma única vez, preparando o pedido, e depois 2 minutos em cada foto, entre colar e conferir. Com quantas fotos, no mínimo, o caminho do assistente fica mais rápido que fazer à mão?",
            answer: 5,
            tolerance: 0,
            unit: "fotos",
            hints: [
              "Monte duas colunas e vá somando: à mão, 5, 10, 15. Com ele, 14, 16, 18.",
              "Com 4 fotos dá empate: 20 minutos de cada lado. A pergunta é quando fica mais rápido.",
            ],
            explain:
              "Com 5 fotos são 25 minutos contra 22. Para uma foto só, você gastaria 14 no lugar de 5. O preparo se paga quando a tarefa se repete, e a conferência se paga toda vez. Se conferir levasse 5 minutos, ele nunca ganharia.",
          },
        },
        {
          k: "texto",
          text: "O tempo de conferir é o que se costuma esquecer, porque chega por último. E ele cresce com o risco: um convite se confere numa passada de olhos, e um contrato pede leitura palavra por palavra. Se a tarefa é curta e a conferência é longa, o assistente só acrescentou uma etapa.",
        },
        {
          k: "texto",
          text: "Há tarefas que você quer fazer mesmo sendo mais lentas, porque são suas: a carta para um amigo, a decisão sobre alguém da equipe. O relógio não é o único critério. Ele só serve para tirar da frente o hábito de abrir o assistente antes de pensar no que precisa.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-semana-em-quatro-montes",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A semana em quatro montes",
    prompt:
      "São doze pedaços da semana de uma biblioteca, já cortados. Ao lado de cada número, escreva entre aspas o monte dele: `texto`, `conta`, `busca` ou `regra`. O que vem depois do `#` é só a descrição da tarefa, não mexa.\nDepois preencha `SEM_MODELO` com o número da tarefa de texto que sai mais rápido se você mesmo escrever, sem chamar ninguém.",
    setup: SEMANA,
    starter:
      'MONTES = {\n    1: "",   # Reescrever em linguagem simples o aviso da obra\n    2: "",   # Achar o total de dias de atraso de abril\n    3: "",   # Saber quem é hoje o secretário de Cultura, para um ofício\n    4: "",   # Dizer se um livro com 9 dias de atraso pode ser renovado\n    5: "",   # Ler 200 mensagens e pôr um assunto em cada uma\n    6: "",   # Dizer quantas das 200 ficaram com o assunto atraso\n    7: "",   # Ver se a linha de ônibus da porta mudou de horário\n    8: "",   # Dizer quantos dias úteis faltam para a feira\n    9: "",   # Dizer se uma criança de 11 anos pode ficar sozinha na sala\n    10: "",  # Responder "sim, pode vir" a quem perguntou da roda\n    11: "",  # Ver se a lei que o ofício cita ainda está valendo\n    12: "",  # Fazer o recibo de doação, que é sempre igual\n}\nSEM_MODELO = 0\n\nseparar(MONTES, SEM_MODELO)\n',
    solution:
      'MONTES = {\n    1: "texto",   # Reescrever em linguagem simples o aviso da obra\n    2: "conta",   # Achar o total de dias de atraso de abril\n    3: "busca",   # Saber quem é hoje o secretário de Cultura, para um ofício\n    4: "regra",   # Dizer se um livro com 9 dias de atraso pode ser renovado\n    5: "texto",   # Ler 200 mensagens e pôr um assunto em cada uma\n    6: "conta",   # Dizer quantas das 200 ficaram com o assunto atraso\n    7: "busca",   # Ver se a linha de ônibus da porta mudou de horário\n    8: "conta",   # Dizer quantos dias úteis faltam para a feira\n    9: "regra",   # Dizer se uma criança de 11 anos pode ficar sozinha na sala\n    10: "texto",  # Responder "sim, pode vir" a quem perguntou da roda\n    11: "busca",  # Ver se a lei que o ofício cita ainda está valendo\n    12: "regra",  # Fazer o recibo de doação, que é sempre igual\n}\nSEM_MODELO = 10\n\nseparar(MONTES, SEM_MODELO)\n',
    tests: [
      {
        name: "texto: cabem duas respostas boas",
        hint: "São as três em que alguém lê ou escreve com as próprias palavras.",
        expr: '_monte(MONTES, "texto")',
        expect: "certo",
      },
      {
        name: "conta: um resultado só, tirado de números",
        hint: "Total, contagem e dias entre datas. Uma delas vem logo depois de uma tarefa de leitura.",
        expr: '_monte(MONTES, "conta")',
        expect: "certo",
      },
      {
        name: "busca: a resposta pode ter mudado",
        hint: "Pergunte quem poderia ter mudado aquilo no mês passado: uma nomeação, uma empresa, uma câmara.",
        expr: '_monte(MONTES, "busca")',
        expect: "certo",
      },
      {
        name: "regra: já está escrito em algum lugar",
        hint: "O regulamento da casa responde a duas. A terceira é um documento pronto, com lacunas.",
        expr: '_monte(MONTES, "regra")',
        expect: "certo",
      },
      {
        name: "a tarefa de texto que sai mais rápido sem modelo",
        hint: "Entre as três de texto, qual você termina antes de explicar?",
        expr: '_Fala("certo" if str(SEM_MODELO).strip() == "10" else "essa não é a mais rápida de fazer à mão")',
        expect: "certo",
      },
    ],
    hints: [
      "Faça as quatro perguntas em cada linha, na ordem da tabela do primeiro capítulo.",
      "As tarefas 5 e 6 são um corte: ler é uma coisa, contar o que foi lido é outra.",
      "A 4 e a 9 perguntam `pode?`, e o regulamento responde. A 11 parece regra, mas o que se quer saber é se a lei mudou.",
    ],
    explain:
      "Das doze, o modelo faz bem três, e uma delas nem compensa. As outras nove têm dono melhor, de graça e sem conferência demorada. Repita com doze tarefas da sua semana, num papel, e corte as que caem em dois montes. Depois escolha uma soma de umas trinta linhas inventadas e faça dos dois jeitos: o total pedido na conversa e a fórmula na planilha. Anote a diferença, mesmo que seja zero.",
  },
  recap: [
    "Quatro perguntas separam o trabalho: cabe mais de uma resposta boa, há um resultado só, mudou neste ano, já está escrito?",
    "Tarefa mista se corta. O modelo recebe pronto o que não pode errar.",
    "Número dito na conversa só vale se você vê a conta que rodou.",
    "Peça a fórmula e teste com um total que alguém já conferiu, inclusive até a última linha.",
    "Decisão que se repete vira tabela. Casos iguais merecem respostas iguais.",
    "Some explicar, esperar e conferir. Se passar do tempo de fazer, faça.",
  ],
};
