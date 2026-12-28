import type { Lesson } from "@/domain/lesson";

/** Uma `escolher` certa e quatro com defeito. Os testes da pessoa rodam contra as cinco. */
const DEFEITOS = `
def _chave(v):
    return tuple(int(p) for p in v.split("."))


def _certa(versoes, no_ar, manter):
    o = sorted(versoes, key=_chave)
    return [v for v in o if v not in o[-manter:] and v != no_ar]


def _alfabetica(versoes, no_ar, manter):
    o = sorted(versoes)
    return [v for v in o if v not in o[-manter:] and v != no_ar]


def _esquece_o_ar(versoes, no_ar, manter):
    o = sorted(versoes, key=_chave)
    return o[:-manter]


def _mantem_uma_a_mais(versoes, no_ar, manter):
    return _certa(versoes, no_ar, manter + 1)


def _conta_ao_contrario(versoes, no_ar, manter):
    o = sorted(versoes, key=_chave)
    return [v for v in o[: len(o) - manter] if v != no_ar]


escolher = _certa


def _rodar_testes(qual):
    g = globals()
    testes = [f for n, f in list(g.items()) if n.startswith("test_") and callable(f)]
    if not testes:
        return "nenhuma função test_"
    antes = g["escolher"]
    g["escolher"] = qual
    falharam = 0
    for t in testes:
        try:
            t()
        except Exception:
            falharam = falharam + 1
    g["escolher"] = antes
    return "acusou" if falharam else "passou"
`;

const DISCO = `
class _Disco:
    def __init__(self, nomes, travada=None):
        self.nomes = list(nomes)
        self.apagadas = []
        self.travada = travada

    def listar(self):
        return list(self.nomes)

    def apagar(self, nome):
        if nome not in self.nomes:
            raise KeyError(nome)
        if nome == self.travada:
            raise OSError("sem permissão para apagar " + nome)
        self.nomes.remove(nome)
        self.apagadas.append(nome)


def _rodar(args, nomes, no_ar, travada=None):
    import contextlib
    import io

    disco = _Disco(nomes, travada)
    saida, erro = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(saida), contextlib.redirect_stderr(erro):
        try:
            codigo = main(list(args), disco, no_ar)
        except SystemExit as fim:
            codigo = fim.code
        except Exception as problema:
            codigo = f"quebrou com {type(problema).__name__}"
    linhas = [linha.strip() for linha in saida.getvalue().splitlines() if linha.strip()]
    return [codigo, disco.apagadas, linhas, bool(erro.getvalue().strip())]
`;

export const lesson: Lesson = {
  topicId: "dv-ferramenta-da-equipe",
  opening:
    "É a folga do Leo. O disco do servidor encheu, a Bia acha `faxina.py` na pasta dele e lembra que serve para isso. Ela roda sem nada depois do nome, para ver a ajuda, e o programa apaga. O Leo sabia que era preciso passar um número. O programa também sabia, e escolheu um por conta própria. O que faltou para que a primeira tentativa da Bia fosse inofensiva?",
  goal: "No fim você entrega uma ferramenta que recusa chamada errada, mostra o plano antes de agir, nunca apaga a versão no ar e vem com testes que acusam os acidentes que você teme.",
  chapters: [
    {
      id: "a-ajuda-responde-antes",
      title: "A ajuda responde antes de você",
      covers: ["dv-ferramenta-da-equipe--argumento-e-ajuda"],
      blocks: [
        {
          k: "texto",
          text: "A faxina apaga versões antigas de `/srv/bilhete/versoes` e deixa as mais novas. Quantas ficam é uma decisão de quem chama, então vem como argumento. `argparse`, que já está no Python, lê os argumentos, confere o tipo de cada um e escreve a ajuda sozinho. Veja-o numa ferramenta menor, que mostra as últimas linhas de um registro.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "ultimas.py",
          code: 'import argparse\n\nleitor = argparse.ArgumentParser(\n    description="Mostra as últimas linhas do registro de um serviço.",\n    epilog="exemplo: ultimas.py 20 --so-falhas",\n)\nleitor.add_argument("linhas", type=int, help="quantas linhas mostrar")\nleitor.add_argument("--so-falhas", action="store_true", help="esconde o que deu certo")\nopcoes = leitor.parse_args()\nif opcoes.linhas < 1:\n    leitor.error("linhas precisa ser 1 ou mais")',
          notes: [
            {
              from: 7,
              text: "Sem traços na frente: é obrigatório. `type=int` recusa o que não for número inteiro.",
            },
            {
              from: 8,
              text: "Com traços: é opcional. `store_true` quer dizer que basta aparecer para valer `True`. Fica em `opcoes.so_falhas`.",
            },
            { from: 9, text: "Lê o que veio no comando. Se estiver errado, explica e sai com 2." },
            { from: 11, text: "Recusa sua, com a mesma cara das recusas dele." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-porta-da-faxina",
            kind: "lacunas",
            lang: "python",
            level: "aquecimento",
            title: "A porta de entrada da faxina",
            prompt:
              "Complete a leitura dos argumentos de `faxina.py MANTER [--ensaio]`. `MANTER` é quantas versões ficam, e zero deixaria o servidor sem nenhuma.",
            template:
              'leitor = argparse.ArgumentParser(description="Apaga versões antigas do bilhete.")\nleitor.add_argument("manter", type={{1}}, help="quantas das mais novas ficam")\nleitor.add_argument("--ensaio", action="{{2}}", help="só mostra o que sairia")\nopcoes = leitor.{{3}}()\nif opcoes.manter < {{4}}:\n    leitor.error("manter precisa ser 1 ou mais")',
            blanks: [
              { accept: ["int"] },
              { accept: ["store_true"] },
              { accept: ["parse_args"] },
              { accept: ["1"] },
            ],
            hints: [
              "Todas as respostas têm um par no programa `ultimas.py`.",
              "A última é o menor valor aceitável, porque a comparação recusa o que está abaixo dele.",
            ],
            explain:
              "Com `manter` obrigatório, a Bia teria recebido o modo de usar e nada seria apagado. Um valor padrão ali parece gentileza e é a origem do acidente: quem chama sem argumento ainda não decidiu nada.",
          },
        },
        {
          k: "terminal",
          title: "O que a Bia deveria ter visto",
          lines: [
            { cmd: "python3 faxina.py --help" },
            {
              out: "usage: faxina.py [-h] [--ensaio] manter\n\nApaga versões antigas do bilhete. Nunca apaga a que está no ar.\n\npositional arguments:\n  manter      quantas das mais novas ficam\n\noptions:\n  -h, --help  show this help message and exit\n  --ensaio    só mostra o que seria apagado\n\nexemplo: faxina.py 3 --ensaio",
            },
            { cmd: "python3 faxina.py tres" },
            {
              out: "usage: faxina.py [-h] [--ensaio] manter\nfaxina.py: error: argument manter: invalid int value: 'tres'",
            },
          ],
        },
        {
          k: "texto",
          text: "Escreva a ajuda para quem nunca viu o programa e está com pressa: o que ele apaga, de onde, o que ele nunca faz, e um exemplo que dá para copiar. O texto em inglês em volta é do próprio `argparse`, e tudo bem. O que decide se a ferramenta será usada direito são as suas três ou quatro frases.",
        },
        {
          k: "texto",
          text: "Repare no que aconteceu com `tres`: o programa nem chegou à primeira linha da faxina. Recusar cedo é barato. Se a conferência viesse no meio do trabalho, a mensagem de erro apareceria com metade das pastas já apagadas.",
        },
      ],
    },
    {
      id: "mostrar-antes-de-fazer",
      title: "Mostrar antes de fazer",
      covers: ["dv-ferramenta-da-equipe--ensaio", "dv-ferramenta-da-equipe--decidir-e-executar"],
      blocks: [
        {
          k: "texto",
          text: "Ensaio é percorrer o caminho inteiro e trocar só o último ato. Lê os argumentos, pergunta a versão ao serviço, lista as pastas, decide. Na hora de apagar, escreve `apagaria 1.2.0`. Quem lê o ensaio decide se quer aquilo, e isso só vale se a execução fizer exatamente o que foi mostrado.",
        },
        {
          k: "texto",
          text: "Por isso a decisão mora num lugar só. Uma função, `escolher(versoes, no_ar, manter)`, recebe listas e devolve a lista do que sai. Ela não abre pasta nem chama rede. O resto do programa pega essa lista e, para cada item, mostra ou apaga. É a separação que você já fez em `decidir.py`: a regra difícil fica onde se testa num piscar de olhos, e a parte perigosa fica tão curta que se confere lendo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-ensaio-que-mentiu",
            kind: "achar-linha",
            lang: "python",
            level: "pratica",
            title: "O ensaio que mentiu",
            prompt:
              "A 1.4.0 está no ar, depois de uma volta. O ensaio desta ferramenta disse `apagaria 1.4.0`, e a Bia passou a tarde investigando um perigo que não existia: a execução de verdade não apaga a 1.4.0. Marque a linha que fez o ensaio discordar da execução.",
            code: 'def faxina(disco, no_ar, manter, ensaio):\n    if ensaio:\n        for v in sorted(disco.listar())[:-manter]:\n            print("apagaria", v)\n        return 0\n    for v in escolher(disco.listar(), no_ar, manter):\n        disco.apagar(v)\n        print("apagou", v)\n    return 0',
            lines: [3],
            hints: [
              "Há dois laços. Cada um tira a lista de onde?",
              "Que linha decide o que sai sem consultar `no_ar`?",
            ],
            explain:
              "São duas contas para a mesma pergunta, e só uma foi corrigida quando alguém lembrou da versão no ar. Desta vez o ensaio assustou à toa. Se fosse a execução a esquecida, ele teria acalmado à toa. O conserto é chamar `escolher` uma vez, antes, e deixar o `if ensaio` dentro do laço, em volta de `apagar`.",
          },
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um cálculo, dois finais",
          code: 'plano = escolher(disco.listar(), no_ar, manter)\nfor v in plano:\n    if ensaio:\n        print("apagaria", v)\n    else:\n        disco.apagar(v)\n        print("apagou", v)',
          notes: [
            {
              from: 1,
              text: "A única linha que decide. Quem mexer na regra mexe nos dois ao mesmo tempo.",
            },
            {
              from: 7,
              text: "Depois de apagar, e não antes: a mensagem conta o que já aconteceu.",
            },
          ],
        },
        {
          k: "texto",
          text: "Mesmo assim, entre o ensaio e a execução o mundo anda. Se alguém publicar uma versão nova nesse intervalo, uma pasta que ficava passa a sair. Rode um logo depois do outro e, quando o plano for grande, confira de novo.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Qual é o padrão?",
          text: "Em ferramenta que destrói, vale inverter: sem opção nenhuma ela só mostra, e apagar exige escrever `--apagar`. Esta aula usa `--ensaio`, e as duas formas servem. O que não serve é cada ferramenta da equipe ter a sua, porque a mão aprende uma e usa nas outras.",
        },
      ],
    },
    {
      id: "quais-podem-sair",
      title: "Quais versões podem sair",
      covers: [
        "dv-ferramenta-da-equipe--ordem-de-versao",
        "dv-ferramenta-da-equipe--nunca-a-do-ar",
      ],
      blocks: [
        {
          k: "texto",
          text: "“As mais novas ficam” parece fácil até a versão 1.10.0 aparecer. Para o Python, nome de pasta é texto, e texto se compara letra por letra. Para ordenar como gente, transforme cada versão em números antes: `1.10.0` vira o grupo (1, 10, 0). `sorted` aceita uma função no lugar de `key` e ordena pelo que ela devolver.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "dez-vem-depois-de-nove",
            kind: "prever",
            lang: "python",
            level: "pratica",
            title: "Dez vem depois de nove?",
            prompt:
              "`tuple(...)` faz um grupo de valores que se compara do primeiro para o último, e `[-2:]` pega os dois últimos de uma lista. Escreva as três linhas, com os colchetes e as aspas simples que o Python usa.",
            code: 'def chave(v):\n    return tuple(int(p) for p in v.split("."))\n\n\nversoes = ["1.9.0", "1.10.0", "1.2.0"]\nprint(sorted(versoes))\nprint(sorted(versoes, key=chave))\nprint(sorted(versoes, key=chave)[-2:])',
            accept: [
              "['1.10.0', '1.2.0', '1.9.0']\n['1.2.0', '1.9.0', '1.10.0']\n['1.9.0', '1.10.0']",
            ],
            hints: [
              "Na primeira linha, compare os textos depois de `1.`: começam por `9`, por `1` e por `2`.",
              "Com a chave, comparam-se (1, 9, 0), (1, 10, 0) e (1, 2, 0).",
            ],
            explain:
              "Na ordem de texto, uma faxina que mantém duas apagaria a 1.10.0, a mais nova de todas. E o defeito dorme durante nove versões: tudo funciona até o dia em que a décima sai.",
          },
        },
        {
          k: "texto",
          text: "A segunda regra é absoluta: a versão no ar nunca sai, mesmo que seja a mais velha da pasta. É o caso comum depois de uma volta. Pergunte ao serviço, em `/versao`, porque a configuração pode ter sido trocada sem reinício. E se ele não responder? Você não sabe qual está no ar, e isso é diferente de saber que nenhuma está. Pare com 1 e não apague nada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-sai-da-pasta",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Quem sai da pasta",
            prompt:
              "Escreva `escolher(versoes, no_ar, manter)`, que devolve a lista das versões que saem, da mais antiga para a mais nova:\n- as `manter` mais novas ficam;\n- a que está em `no_ar` fica sempre, além daquelas;\n- se `manter` é maior que o total, ninguém sai;\n- a lista recebida não é alterada.\nTodas têm a forma de três números, e `manter` é 1 ou mais.",
            starter: `def escolher(versoes, no_ar, manter):
    ordenadas = sorted(versoes)
    return ordenadas[:-manter]


print(escolher(["1.10.0", "1.9.0", "1.2.0"], "1.10.0", 2))
`,
            solution: `def chave(v):
    return tuple(int(p) for p in v.split("."))


def escolher(versoes, no_ar, manter):
    ordenadas = sorted(versoes, key=chave)
    ficam = ordenadas[-manter:]
    return [v for v in ordenadas if v not in ficam and v != no_ar]


print(escolher(["1.10.0", "1.9.0", "1.2.0"], "1.10.0", 2))
`,
            tests: [
              {
                name: "1.10.0 é mais nova que 1.9.0",
                hint: "Ordene com `key=`, transformando cada versão em números.",
                expr: 'escolher(["1.10.0", "1.9.0", "1.2.0"], "1.10.0", 2)',
                expect: "['1.2.0']",
              },
              {
                name: "vale para qualquer das três partes, e a saída vai da mais antiga para a mais nova",
                expr: 'escolher(["2.0.10", "2.0.9", "10.0.0", "9.12.0", "2.0.1"], "10.0.0", 1)',
                expect: "['2.0.1', '2.0.9', '2.0.10', '9.12.0']",
              },
              {
                name: "a do ar fica, mesmo sendo a mais antiga",
                hint: "Ela fica além das `manter` mais novas, e não no lugar de uma delas.",
                expr: 'escolher(["1.4.0", "1.9.0", "1.10.0", "1.8.0"], "1.4.0", 2)',
                expect: "['1.8.0']",
              },
              {
                name: "se há menos versões do que `manter`, ninguém sai",
                hint: "`ordenadas[: len(ordenadas) - manter]` com número negativo corta a partir do fim, e apaga quando não devia.",
                expr: '[escolher(["1.4.0", "1.5.0"], "1.5.0", 3), escolher(["1.4.0", "1.5.0"], "1.5.0", 2), escolher([], "1.5.0", 1)]',
                expect: "[[], [], []]",
              },
              {
                name: "não altera a lista recebida",
                hint: "`sorted` devolve uma lista nova. `.sort()` mexe na de quem chamou.",
                expr: '(lambda l: (escolher(l, "1.3.0", 1), l)[1])(["1.3.0", "1.10.0", "1.2.0"])',
                expect: "['1.3.0', '1.10.0', '1.2.0']",
              },
            ],
            hints: [
              "Três passos: ordenar com a função `chave` do exercício anterior, separar as que ficam, devolver o resto.",
              "As que ficam são `ordenadas[-manter:]`, que não reclama se houver menos.",
              "`[v for v in ordenadas if v not in ficam and v != no_ar]` monta a lista com quem passa nas duas condições.",
            ],
            explain:
              "Nenhuma pasta foi aberta, e você testou cinco situações que levariam uma tarde para montar num servidor. Guarde esta função: o desafio precisa dela.",
          },
        },
        {
          k: "texto",
          text: "Em pasta de verdade sempre há um intruso: `backup`, `1.9.0-velha`, algo que alguém deixou ali numa sexta. Tentar transformar isso em número derruba o programa, e tratar como versão pode apagar o que não é seu. O que não tem a forma de três números não é versão: ignore e avise, para que alguém decida o destino daquilo.",
        },
        {
          k: "texto",
          text: "Há ainda a corrida: alguém publica no momento em que a faxina roda, e a pasta que está entrando some. A publicação já usa uma trava, então use a mesma: `sudo flock -n /srv/bilhete/versoes python3 /opt/balsa/faxina.py 3`. E instale o programa em `/opt/balsa`, onde só o administrador grava. Rodar com `sudo` um arquivo que qualquer um pode editar é dar o `sudo` a qualquer um.",
        },
      ],
    },
    {
      id: "gente-le-frase-programa-le-campo",
      title: "Quem lê a resposta",
      covers: [
        "dv-ferramenta-da-equipe--saida-para-gente-e-programa",
        "dv-ferramenta-da-equipe--codigos-e-confirmacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "A sua ferramenta terá dois leitores. Gente quer uma frase; programa quer um campo. Escreva uma linha por item na saída comum e ofereça `--json` para quem vai processar. O resultado vai para a saída padrão, e o aviso, como “ignorei a pasta `backup`”, vai para o canal de erro, com `file=sys.stderr`. Misture os dois, e o aviso cai no meio do JSON.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O mesmo plano, para os dois leitores",
          code: 'import json\n\nplano = ["1.2.0", "1.8.0"]\nfor v in plano:\n    print("apagaria", v)\nprint(json.dumps({"apagaria": plano, "no_ar": "1.4.0"}))',
          output:
            'apagaria 1.2.0\napagaria 1.8.0\n{"apagaria": ["1.2.0", "1.8.0"], "no_ar": "1.4.0"}',
          notes: [
            {
              from: 6,
              text: "`json.dumps` escreve o JSON. No dia em que alguém ler este campo por programa, o nome `apagaria` vira um compromisso seu.",
            },
          ],
        },
        {
          k: "texto",
          text: "Três códigos de saída bastam. 0: o pedido foi cumprido. 1: tentou e não conseguiu, ou não teve como saber. 2: foi chamada do jeito errado e nem começou. “Nada para apagar” é 0, porque o disco já está como você queria. Se fosse erro, o agendador avisaria alguém toda noite por nada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "como-ela-termina",
            kind: "associar",
            level: "pratica",
            title: "Como ela termina?",
            prompt:
              "Cinco noites da faxina, todas com `MANTER` igual a 3 quando não se diz outra coisa. Ligue cada situação ao desfecho.",
            pairs: [
              { left: "Só existem três pastas no disco", right: "Não apaga e sai com 0" },
              { left: "O bilhete não respondeu qual versão roda", right: "Não apaga e sai com 1" },
              { left: "Digitaram `faxina.py tres`", right: "Mostra o modo de usar e sai com 2" },
              {
                left: "Digitaram `faxina.py 3 --ensaio`, com uma sobrando",
                right: "Escreve `apagaria` e sai com 0",
              },
              {
                left: "A segunda das duas antigas está protegida contra escrita",
                right: "Remove uma, avisa do problema e sai com 1",
              },
            ],
            hints: [
              "Duas delas não apagam nada por razões opostas: numa não havia o que fazer, na outra não havia como saber.",
              "2 é só para quem errou o comando.",
            ],
            explain:
              "As duas primeiras parecem iguais para quem só olha o disco: nada mudou. O código é o que separa “está tudo em ordem” de “hoje não deu para cuidar disso”. Sem ele, o disco enche em silêncio.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "tem-certeza",
            kind: "quiz",
            level: "pratica",
            title: "Tem certeza?",
            prompt:
              "Depois do susto, alguém propõe que a faxina pergunte “tem certeza? (s/n)” antes de cada pasta. Ela roda toda madrugada pelo agendador e, de vez em quando, à mão. O que você propõe?",
            options: [
              {
                text: "Mostrar o plano e pedir o número a quem roda à mão, com uma opção que dispense isso",
                correct: true,
                feedback:
                  "Digitar a versão obriga a ler. E a opção, escrita no agendamento, deixa claro que ali ninguém vai responder.",
              },
              {
                text: "Aceitar a ideia, porque mais uma pergunta nunca é demais quando o programa apaga",
                correct: false,
                feedback:
                  "De madrugada ninguém responde e a faxina trava. De dia, a mão aprende a apertar `s` sem ler, e a pergunta para de proteger.",
              },
              {
                text: "Recusar a ideia, porque quem usa o ensaio antes não precisa de mais nenhuma pergunta",
                correct: false,
                feedback:
                  "O ensaio é a melhor defesa, e a pressa pula o ensaio. Para o que não tem volta, uma parada a mais se paga.",
              },
            ],
            hints: [
              "Pense em quem está lendo a tela às três da manhã. E no que a mão faz na décima pergunta igual.",
            ],
            explain:
              "Confirmação é um remédio que perde efeito com o uso. Guarde-a para o que não volta e faça com que a resposta certa exija ter lido: o número da versão, e não uma letra.",
          },
        },
      ],
    },
    {
      id: "um-teste-para-cada-medo",
      title: "Um teste para cada medo",
      covers: ["dv-ferramenta-da-equipe--teste"],
      blocks: [
        {
          k: "texto",
          text: "Você testou `escolher` olhando a tela. Daqui a três meses, alguém vai mexer nela para atender um pedido novo e não vai repetir essas conferências. Um teste escrito repete por você. É uma função com nome começado por `test_`, e dentro dela uma frase: `assert`, que não faz nada se a comparação for verdadeira e levanta um erro se for falsa.",
        },
        {
          k: "terminal",
          title:
            "Na sua máquina, dentro do ambiente virtual, com a ordenação trocada por alfabética",
          lines: [
            { cmd: "pytest -q" },
            {
              out: 'FF                                                                       [100%]\n(...)\n    def test_1_10_e_mais_nova_que_1_9():\n>       assert escolher(["1.10.0", "1.9.0", "1.2.0"], "1.10.0", 2) == ["1.2.0"]\nE       AssertionError: assert [] == [\'1.2.0\']\n(...)\n2 failed in 0.07s',
            },
          ],
        },
        {
          k: "texto",
          text: "`pytest` procura os arquivos `test_*.py` e roda o que achar. Dê ao teste o nome do medo, porque é o nome que aparece quando ele falha. E faça a prova ao contrário: estrague a função de propósito e veja o teste ficar vermelho. Teste que nunca falhou não provou nada ainda.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "testes-que-acusam",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Testes que acusam",
            prompt:
              "Aqui os papéis se invertem: `escolher(versoes, no_ar, manter)` já está pronta e certa, com as regras do exercício anterior, e você escreve os testes. A página vai rodá-los contra ela e contra quatro cópias com defeito. Escreva pelo menos uma função `test_` para cada medo:\n- 1.10.0 tratada como mais velha que 1.9.0;\n- a versão no ar apagada quando é antiga;\n- uma versão a mais sobrando no disco;\n- alguém apagado quando `manter` é maior que o total.\nTodos passam com a certa, e cada defeito precisa ser acusado.",
            setup: DEFEITOS,
            starter: `def test_uma_versao_so_nao_sai():
    assert escolher(["1.4.0"], "1.4.0", 1) == []


test_uma_versao_so_nao_sai()
print("passou")
`,
            solution: `def test_1_10_e_mais_nova_que_1_9():
    assert escolher(["1.10.0", "1.9.0"], "1.10.0", 1) == ["1.9.0"]


def test_a_do_ar_fica_mesmo_antiga():
    assert escolher(["1.2.0", "1.3.0", "1.4.0"], "1.2.0", 1) == ["1.3.0"]


def test_mantem_so_o_que_pediram():
    assert escolher(["1.2.0", "1.3.0", "1.4.0"], "1.4.0", 2) == ["1.2.0"]


def test_manter_maior_que_o_total():
    assert escolher(["1.4.0", "1.5.0"], "1.5.0", 3) == []


print("quatro testes escritos")
`,
            tests: [
              {
                name: "com a função certa, todos os testes passam",
                hint: "Um teste seu espera um resultado que a regra não dá. Chame a função com `print` e compare.",
                expr: "_rodar_testes(_certa)",
                expect: "'passou'",
              },
              {
                name: "acusam a ordem alfabética",
                hint: "O caso precisa ter 1.9 e 1.10 juntas, com `manter` separando uma da outra.",
                expr: "_rodar_testes(_alfabetica)",
                expect: "'acusou'",
              },
              {
                name: "acusam quem apaga a versão no ar",
                hint: "A do ar precisa ser antiga o bastante para estar fora das `manter` mais novas.",
                expr: "_rodar_testes(_esquece_o_ar)",
                expect: "'acusou'",
              },
              {
                name: "acusam quem mantém uma a mais",
                hint: "Escolha um caso em que alguém deva sair e que não seja a do ar.",
                expr: "_rodar_testes(_mantem_uma_a_mais)",
                expect: "'acusou'",
              },
              {
                name: "acusam quem apaga quando `manter` passa do total",
                hint: "Duas versões e `manter` igual a 3. Quem deveria sair? Deixe no ar a mais nova.",
                expr: "_rodar_testes(_conta_ao_contrario)",
                expect: "'acusou'",
              },
            ],
            hints: [
              'Cada teste é uma linha: `assert escolher([...], "...", n) == [...]`. Monte o menor caso em que o defeito mudaria a resposta.',
              "Pergunte a cada caso: se a função tivesse este defeito, o que ela devolveria aqui? Se for igual ao certo, o caso não serve.",
              'Para o medo do total: `assert escolher(["1.4.0", "1.5.0"], "1.5.0", 3) == []`. Com o defeito, sairia a 1.4.0.',
            ],
            explain:
              "Repare que o teste do ponto de partida passa com as cinco funções. Ele está certo e não protege de nada. O valor de um teste está no defeito que ele derruba, e agora os seus têm quatro no currículo.",
          },
        },
        {
          k: "texto",
          text: "Que medos merecem teste? A regra no caso comum, o limite exato e o acidente que você já imaginou de madrugada. Três ou quatro bem escolhidos valem mais que trinta parecidos. E quando um defeito aparecer em uso, escreva primeiro o teste que o acusa, veja-o falhar e só então conserte: assim ele não volta sem avisar.",
        },
        {
          k: "texto",
          text: "Para a parte que apaga, não use a pasta de verdade. O `pytest` entrega uma temporária a cada teste, se a função tiver um argumento chamado `tmp_path`. O endereço do serviço vira opção da ferramenta, e o teste aponta para um falso.",
        },
      ],
    },
    {
      id: "de-script-seu-a-ferramenta-de-todos",
      title: "De script seu a ferramenta de todos",
      covers: ["dv-ferramenta-da-equipe--entregar-com-versao"],
      blocks: [
        {
          k: "texto",
          text: "Mandar o arquivo no chat cria uma cópia por pessoa, cada uma de um mês diferente, e o conserto de hoje não chega a nenhuma. Ponha a ferramenta no repositório da equipe, com uma página de uso, o nome de quem cuida e `--version`, que diz de qual cópia se está falando. A cada número novo, uma linha sobre o que mudou para quem usa.",
        },
        {
          k: "lista",
          items: [
            "Onde ela mora: um endereço no repositório, e nenhuma cópia em pasta pessoal.",
            "Quem cuida: um nome, e quem responde na folga dessa pessoa.",
            "Como se usa: a ajuda, um ensaio de exemplo e o que fazer com cada código de saída.",
            "O que mudou: uma linha por versão, escrita para quem usa. “`--json` agora traz `no_ar`” serve; “melhorias internas” não.",
          ],
        },
        {
          k: "pense",
          question:
            "Você pede à Nair, que nunca viu a ferramenta, que mantenha as três versões mais novas usando só a ajuda. Você fica ao lado, calado. Ela para e pergunta: “três contando com a que está no ar?”. O que você faz com essa pergunta?",
          answer:
            "Escreve a resposta na ajuda, e não na conversa. Ela acabou de achar o que faltava: a versão no ar fica além das três. Responder em voz alta resolve para ela hoje e deixa o próximo colega com a mesma dúvida, talvez numa hora em que você não esteja ao lado. Só anuncie a ferramenta quando alguém conseguir usá-la sem perguntar nada.",
        },
      ],
    },
  ],
  challenge: {
    id: "faxina-com-ensaio",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A faxina que a Bia pode rodar",
    prompt:
      "Escreva `main(args, disco, no_ar)`, que devolve o código de saída. Traga a sua `escolher`.\n- `args` é a lista do que veio no comando: `MANTER` e, em qualquer posição, `--ensaio`;\n- `disco.listar()` devolve os nomes das pastas, e `disco.apagar(nome)` apaga uma ou levanta `OSError`;\n- `no_ar` é a versão que o serviço respondeu, ou `None` se ele não respondeu.\n\nRegras:\n- devolve 2, sem apagar nada, se `MANTER` falta, sobra, não é número inteiro ou é menor que 1, ou se veio opção desconhecida. Isto se confere antes do resto;\n- com `no_ar` igual a `None`, avisa e devolve 1, sem apagar nada, mesmo no ensaio;\n- pasta com nome que não é de três números, como `backup`, é ignorada, com aviso;\n- na saída comum, uma linha por versão, da mais antiga para a mais nova: `apagou 1.2.0` ou, no ensaio, `apagaria 1.2.0`. Nada além disso. Avisos vão para `sys.stderr`;\n- se uma pasta não puder ser apagada, avisa, para ali e devolve 1;\n- no mais, 0, inclusive quando não há nada para apagar.",
    setup: DISCO,
    starter: `import sys


def main(args, disco, no_ar):
    manter = int(args[0])
    for v in sorted(disco.listar())[:-manter]:
        disco.apagar(v)
        print("apagou", v)
    return 0


# Um disco de mentira para você experimentar.
disco = _Disco(["1.9.0", "1.10.0", "1.2.0", "1.4.0", "backup"])
print("saída:", main(["2", "--ensaio"], disco, "1.4.0"))
print("sobrou:", disco.listar())
`,
    solution: `import sys


def chave(v):
    return tuple(int(p) for p in v.split("."))


def escolher(versoes, no_ar, manter):
    ordenadas = sorted(versoes, key=chave)
    ficam = ordenadas[-manter:]
    return [v for v in ordenadas if v not in ficam and v != no_ar]


def parece_versao(nome):
    partes = nome.split(".")
    if len(partes) != 3:
        return False
    for p in partes:
        if not p.isdecimal():
            return False
    return True


def main(args, disco, no_ar):
    ensaio = "--ensaio" in args
    resto = [a for a in args if a != "--ensaio"]
    if len(resto) != 1 or not resto[0].isdecimal() or int(resto[0]) < 1:
        print("uso: faxina.py MANTER [--ensaio], com MANTER de 1 em diante", file=sys.stderr)
        return 2
    manter = int(resto[0])

    if no_ar is None:
        print("o serviço não disse que versão roda; nada foi apagado", file=sys.stderr)
        return 1

    versoes = []
    for nome in disco.listar():
        if parece_versao(nome):
            versoes.append(nome)
        else:
            print(f"ignorei {nome}: não é versão", file=sys.stderr)

    for v in escolher(versoes, no_ar, manter):
        if ensaio:
            print("apagaria", v)
            continue
        try:
            disco.apagar(v)
        except OSError as erro:
            print(f"não apaguei {v}: {erro}", file=sys.stderr)
            return 1
        print("apagou", v)
    return 0


# Um disco de mentira para você experimentar.
disco = _Disco(["1.9.0", "1.10.0", "1.2.0", "1.4.0", "backup"])
print("saída:", main(["2", "--ensaio"], disco, "1.4.0"))
print("sobrou:", disco.listar())
`,
    tests: [
      {
        name: "apaga as antigas, em ordem, e conta o que fez",
        hint: "Ordem de números, e a do ar entre as que ficam.",
        expr: '_rodar(["2"], ["1.9.0", "1.10.0", "1.2.0", "1.8.0"], "1.10.0")[:3]',
        expect: "[0, ['1.2.0', '1.8.0'], ['apagou 1.2.0', 'apagou 1.8.0']]",
      },
      {
        name: "o ensaio mostra o mesmo plano e não apaga nada, com a opção em qualquer posição",
        hint: "O `if ensaio` fica dentro do laço, em volta de `apagar`.",
        expr: '[_rodar(a, ["1.9.0", "1.10.0", "1.2.0", "1.8.0"], "1.10.0")[:3] for a in (["2", "--ensaio"], ["--ensaio", "2"])]',
        expect:
          "[[0, [], ['apagaria 1.2.0', 'apagaria 1.8.0']], [0, [], ['apagaria 1.2.0', 'apagaria 1.8.0']]]",
      },
      {
        name: "a versão no ar fica, mesmo sendo a mais antiga",
        expr: '_rodar(["1"], ["1.4.0", "1.9.0", "1.10.0"], "1.4.0")[:2]',
        expect: "[0, ['1.9.0']]",
      },
      {
        name: "chamada errada dá 2, explica no canal de erro e não apaga",
        hint: "Separe o `--ensaio` do resto. O que sobrar precisa ser um item só, feito de algarismos, de 1 em diante.",
        expr: '[_rodar(a, ["1.0.0", "1.1.0", "1.2.0"], "1.2.0") for a in ([], ["tres"], ["0"], ["-1"], ["1", "2"], ["1.5"], ["--ensaio"])] == [[2, [], [], True]] * 7',
        expect: "True",
      },
      {
        name: "opção escrita errada não vira execução de verdade",
        hint: "`--ensiao` não é `--ensaio`. Quem digitou queria só olhar.",
        expr: '_rodar(["1", "--ensiao"], ["1.0.0", "1.1.0"], "1.1.0")[:2]',
        expect: "[2, []]",
      },
      {
        name: "serviço mudo: 1, com aviso, sem apagar e sem plano",
        hint: "Confira `no_ar is None` antes de montar a lista.",
        expr: '[_rodar(a, ["1.0.0", "1.1.0", "1.2.0"], None) for a in (["1"], ["1", "--ensaio"])]',
        expect: "[[1, [], [], True], [1, [], [], True]]",
      },
      {
        name: "chamada errada com o serviço mudo ainda é 2",
        expr: '_rodar(["tres"], ["1.0.0"], None)[0]',
        expect: "2",
      },
      {
        name: "ignora o que não é versão, avisa, e isso não conta no total",
        hint: "Filtre os nomes antes de chamar `escolher`. O aviso vai para `sys.stderr`.",
        expr: '_rodar(["2"], ["backup", "1.9.0", "1.10", "1.2.0", "1.x.0", "1.10.0", ".versoes"], "1.10.0")',
        expect: "[0, ['1.2.0'], ['apagou 1.2.0'], True]",
      },
      {
        name: "nada para apagar é 0, sem linha nenhuma na saída comum",
        expr: '[_rodar(["3"], ["1.4.0", "1.5.0"], "1.5.0")[:3], _rodar(["1"], [], "1.5.0")[:3]]',
        expect: "[[0, [], []], [0, [], []]]",
      },
      {
        name: "se uma pasta não sai, avisa, para ali e devolve 1",
        hint: "Escreva `apagou` só depois que `disco.apagar` voltou sem erro.",
        expr: '_rodar(["1"], ["1.1.0", "1.2.0", "1.3.0", "1.4.0"], "1.4.0", "1.2.0")',
        expect: "[1, ['1.1.0'], ['apagou 1.1.0'], True]",
      },
    ],
    hints: [
      "Quatro blocos, nesta ordem: conferir os argumentos, conferir `no_ar`, separar as versões do resto, percorrer o plano. Teste cada um antes de passar ao seguinte.",
      'Para os argumentos: `ensaio = "--ensaio" in args` e `resto = [a for a in args if a != "--ensaio"]`. Sobrou exatamente um, com `isdecimal()` e de 1 em diante? Qualquer opção desconhecida cai nessa mesma recusa.',
      "No laço: se é ensaio, mostre e `continue`. Se não, `try` em volta de `disco.apagar(v)`, com `except OSError` que avisa e devolve 1, e só depois o `print` de `apagou`.",
    ],
    explain:
      "A Bia chama sem argumento e recebe uma explicação. Digita o ensaio errado e nada acontece. Roda com o serviço fora do ar e a ferramenta admite que não sabe. Na sua máquina, falta a casca: `argparse` no lugar da conferência manual, a pergunta a `/versao` com prazo, o disco de verdade e `sys.exit(main(...))` no fim. Este miolo não muda, e os testes vão junto com ele.",
  },
  recap: [
    "Argumento obrigatório, conferido antes de agir, e uma ajuda com exemplo. Quem chama sem nada não pode causar nada.",
    "Ensaio e execução saem do mesmo cálculo. Só o último ato muda.",
    "A função que decide recebe listas. Versão se compara número com número: 1.10.0 vem depois de 1.9.0.",
    "A versão no ar nunca sai. Se o serviço não responde, pare com 1 e não apague.",
    "Resultado na saída comum, aviso no canal de erro, e 0, 1 ou 2 no fim. Nada para fazer é 0.",
    "Um teste por medo, com o nome do medo, e visto falhar uma vez. Depois, repositório, versão e alguém usando sem perguntar.",
  ],
};
