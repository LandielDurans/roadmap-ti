import type { Lesson } from "@/domain/lesson";

/** A API de mentira do desafio: segue um roteiro, anota cada pedido e finge o relógio. */
const API_FALSA = `
class _NaoPara(BaseException):
    pass


class _Api:
    def __init__(self, roteiro):
        self.roteiro = list(roteiro)
        self.pedidos = []
        self.relogio = 0

    def pedir(self, cursor, prazo=None):
        self.pedidos.append((cursor, prazo))
        if len(self.pedidos) > 40:
            raise _NaoPara()
        r = self.roteiro.pop(0) if self.roteiro else {"status": 503}
        if r == "silêncio":
            raise TimeoutError("o prazo venceu")
        return dict(r)

    def esperar(self, segundos):
        self.relogio = self.relogio + segundos


def _p(itens, proximo=None):
    return {"status": 200, "itens": itens, "proximo": proximo}


def _rodar(roteiro, listar):
    api = _Api(roteiro)
    try:
        valor = listar(api)
    except RuntimeError:
        valor = "desistiu com erro"
    except _NaoPara:
        valor = "não para de pedir"
    except Exception as erro:
        valor = f"quebrou com {type(erro).__name__}"
    return valor, api


def _itens(roteiro, listar):
    return _rodar(roteiro, listar)[0]


def _tudo(roteiro, listar):
    valor, api = _rodar(roteiro, listar)
    return [valor, [c for c, _ in api.pedidos], api.relogio]


def _prazos(roteiro, listar):
    _, api = _rodar(roteiro, listar)
    return bool(api.pedidos) and all(isinstance(p, (int, float)) and p > 0 for _, p in api.pedidos)
`;

export const lesson: Lesson = {
  topicId: "dv-conversar-com-api",
  opening:
    "O relatório do trimestre diz que a balsa publicou 40 versões. O Davi risca um traço no quadro a cada publicação e conta 90. O programa do relatório rodou sem erro, os 40 itens são verdadeiros, e ninguém desconfiou porque 40 é um número redondo e plausível. Onde estão as outras cinquenta?",
  goal: "No fim você escreve um programa que busca todas as páginas de uma API com prazo, espera e limite de tentativas, e que prefere sair com erro a entregar uma parte como se fosse tudo.",
  chapters: [
    {
      id: "veja-uma-resposta-antes",
      title: "Veja uma resposta de verdade antes",
      covers: ["dv-conversar-com-api--menor-pedido"],
      blocks: [
        {
          k: "texto",
          text: "API é a parte de um sistema feita para outros programas usarem. Você manda um pedido para um endereço e recebe uma resposta, quase sempre em JSON. A da nossa história guarda o histórico de publicações, em `/publicacoes`. Antes de abrir o editor, faça o menor pedido que existe, com o `curl`. A opção `-i` mostra também a parte que o navegador esconde.",
        },
        {
          k: "terminal",
          title: "Uma API de treino, na própria máquina (sem as linhas de data e de programa)",
          lines: [
            { cmd: "curl -i http://127.0.0.1:8099/publicacoes" },
            {
              out: 'HTTP/1.0 401 Unauthorized\nContent-Type: application/json\nContent-Length: 25\n\n{"erro": "falta a ficha"}',
            },
          ],
        },
        {
          k: "texto",
          text: "A primeira linha traz o código. Depois vêm os cabeçalhos, linhas de informação sobre a resposta, cada uma com nome e valor. Uma linha vazia, e então o conteúdo. Aqui, 401 quer dizer que o servidor não sabe quem você é. Com a credencial certa, a mesma pergunta devolve isto:",
        },
        {
          k: "codigo",
          lang: "json",
          code: '{\n  "itens": [{ "versao": "1.4.0" }, { "versao": "1.4.1" }],\n  "proximo": "b"\n}',
          notes: [
            { from: 3, text: "Guarde esta linha. É nela que moram as cinquenta que faltam." },
          ],
        },
        {
          k: "texto",
          text: "Em Python, esse JSON vira o que você já conhece: as chaves viram dicionário, os colchetes viram lista, `null` vira `None`. Para chegar a um valor de dentro, desça um passo por vez, do lado de fora para o de dentro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "descer-ate-o-valor",
            kind: "prever",
            lang: "python",
            level: "aquecimento",
            title: "Descer até o valor",
            prompt:
              "`json.loads` transforma um texto em JSON em valores do Python. Escreva as quatro linhas que este programa mostra.",
            code: 'import json\n\ntexto = \'{"itens": [{"versao": "1.4.0"}, {"versao": "1.4.1"}], "proximo": null}\'\npagina = json.loads(texto)\nprint(len(pagina["itens"]))\nprint(pagina["itens"][1]["versao"])\nprint(pagina["proximo"])\nprint(pagina.get("total"))',
            accept: ["2\n1.4.1\nNone\nNone"],
            hints: [
              '`pagina["itens"]` é uma lista, e a posição 1 é a do segundo item.',
              "`null` em JSON é o nada. E `get` não quebra quando o nome falta.",
            ],
            explain:
              "As duas últimas linhas saem iguais por motivos diferentes: `proximo` veio e está vazio, `total` nunca veio. Se essa diferença importa para o seu programa, use colchetes no campo que a API promete. Assim, no dia em que ele mudar de nome, você recebe um `KeyError`, e não um relatório pela metade.",
          },
        },
        {
          k: "texto",
          text: "Só escreva o programa depois de ver uma resposta assim, com os seus olhos. A documentação diz o que a API deveria devolver no dia em que alguém escreveu a página, e o exemplo pode estar velho.",
        },
      ],
    },
    {
      id: "a-credencial-fora-do-codigo",
      title: "Mostrar a credencial sem deixá-la por aí",
      covers: ["dv-conversar-com-api--credencial-fora", "dv-conversar-com-api--pedido-em-python"],
      blocks: [
        {
          k: "texto",
          text: 'Token é a senha que um programa apresenta. Quem o tem pode fazer o que ele permite, então peça um que só leia publicações e que tenha data para vencer. Ele não fica escrito no código, porque o código vai para o Git. Chega por uma variável de ambiente, um valor que o terminal entrega ao programa quando o inicia, e o Python a lê com `os.environ.get("BALSA_API_TOKEN")`. Se vier `None`, saia com 2 e uma frase que diga o nome da variável que falta.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "O pedido inteiro, só com o que já vem no Python",
          code: 'import json\nimport os\nimport sys\nimport urllib.request\n\ntoken = os.environ.get("BALSA_API_TOKEN")\nif not token:\n    print("falta a variável BALSA_API_TOKEN", file=sys.stderr)\n    sys.exit(2)\n\npedido = urllib.request.Request("http://127.0.0.1:8099/publicacoes")\npedido.add_unredirected_header("Authorization", "Bearer " + token)\nwith urllib.request.urlopen(pedido, timeout=5) as resposta:\n    pagina = json.load(resposta)\nprint(len(pagina["itens"]), pagina["proximo"])',
          notes: [
            { from: 11, text: "Monta o pedido. Nada saiu da máquina ainda." },
            {
              from: 12,
              text: "O token vai num cabeçalho. `unredirected` quer dizer: se o servidor mandar você para outro endereço, o token não vai junto.",
            },
            { from: 13, text: "Faz o pedido e espera no máximo 5 segundos por dados." },
            { from: 14, text: "Transforma o JSON em dicionários e listas." },
          ],
        },
        {
          k: "texto",
          text: "Ele não vai no endereço porque endereço é escrito em todo canto: no registro do servidor, no de cada máquina no caminho, no histórico do terminal. E não vai para o `print` de conferência, que um dia aparece colado num chamado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-onde-o-token-vaza",
            kind: "achar-linha",
            lang: "python",
            level: "pratica",
            title: "Por onde o token vaza?",
            prompt:
              "O programa funciona. Só que, depois de uma semana, o token aparece em dois lugares onde qualquer pessoa da equipe consegue ler. Marque as duas linhas responsáveis.",
            code: 'import os\nimport urllib.request\n\ntoken = os.environ.get("BALSA_API_TOKEN")\nurl = "http://127.0.0.1:8099/publicacoes?acesso=" + token\npedido = urllib.request.Request(url)\npedido.add_unredirected_header("Authorization", "Bearer " + token)\nprint("pedido montado:", pedido.unredirected_hdrs)\nresposta = urllib.request.urlopen(pedido, timeout=5)\nprint("código:", resposta.status)',
            lines: [5, 8],
            hints: [
              "O servidor anota o endereço de cada pedido que recebe.",
              "Que linha mostra os cabeçalhos na tela, inclusive o `Authorization`?",
            ],
            explain:
              "A linha 7 é a certa e basta sozinha: o cabeçalho não costuma ir para o registro. Se um token já vazou, apagar a linha não resolve. Cancele-o no sistema que o criou e peça outro, porque você não sabe quem já copiou.",
          },
        },
      ],
    },
    {
      id: "ate-ela-dizer-que-acabou",
      title: "Até a API dizer que acabou",
      covers: ["dv-conversar-com-api--todas-as-paginas"],
      blocks: [
        {
          k: "texto",
          text: 'Uma API não entrega noventa mil itens de uma vez. Ela corta em páginas e, em cada resposta, diz como pedir a seguinte. Pode ser um número, um endereço no cabeçalho `Link` ou um marcador, chamado cursor, como o `"proximo": "b"` que você viu. O programa do relatório leu a primeira página, de 40 itens, e nem olhou para o marcador.',
        },
        {
          k: "texto",
          text: "Quem manda no fim é a API. Página vazia não é fim: quando há um filtro, uma página pode chegar sem nenhum item e com outra depois dela. Repita enquanto `proximo` trouxer alguma coisa. Só há um caso para desconfiar: se voltar um cursor que você já usou, o programa ficaria dando voltas para sempre, e deve parar com erro.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Repetir enquanto houver próxima",
          code: 'paginas = {None: ([1, 2], "b"), "b": ([], "c"), "c": ([3], None)}\n\ntodos = []\ncursor = None\nwhile True:\n    itens, proximo = paginas[cursor]\n    todos.extend(itens)\n    if proximo is None:\n        break\n    cursor = proximo\nprint(todos)',
          output: "[1, 2, 3]",
          notes: [
            {
              from: 1,
              text: "Uma API de mentira: cada cursor leva aos itens e ao próximo cursor.",
            },
            {
              from: 5,
              text: "`while True` repete sem parar, até um `break`, um `return` ou um erro.",
            },
            { from: 7, text: "`extend` junta todos os itens de uma lista ao fim da outra." },
          ],
        },
        {
          k: "texto",
          text: "Quando a próxima página vem como endereço completo, apareceu uma porta para golpe e para engano: quem controla a resposta escolhe para onde vai o seu próximo pedido, com token e tudo. Antes de mandar a credencial, confira se o protocolo e o servidor são os mesmos do começo. `urlsplit(endereco)[:2]` devolve esses dois pedaços.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-token-pode-ir",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O token pode ir junto?",
            prompt:
              "Escreva `pode_mandar(primeiro, proximo)`, que recebe dois endereços completos e devolve `True` só quando o protocolo e o servidor, com a porta, são os mesmos. O caminho e o que vem depois podem ser outros.",
            starter: `from urllib.parse import urlsplit


def pode_mandar(primeiro, proximo):
    return proximo.startswith("https://api.balsa.example")


print(urlsplit("https://api.balsa.example/publicacoes?cursor=b"))
`,
            solution: `from urllib.parse import urlsplit


def pode_mandar(primeiro, proximo):
    return urlsplit(primeiro)[:2] == urlsplit(proximo)[:2]


print(urlsplit("https://api.balsa.example/publicacoes?cursor=b"))
`,
            tests: [
              {
                name: "mesmo servidor, outra página ou outro caminho: pode",
                expr: '[pode_mandar("https://api.balsa.example/publicacoes", "https://api.balsa.example/publicacoes?cursor=b"), pode_mandar("http://127.0.0.1:8099/a", "http://127.0.0.1:8099/b/c")]',
                expect: "[True, True]",
              },
              {
                name: "servidor cujo nome só começa igual: não pode",
                hint: "`api.balsa.example.golpe.example` começa com o nome certo e é outra máquina.",
                expr: 'pode_mandar("https://api.balsa.example/publicacoes", "https://api.balsa.example.golpe.example/publicacoes")',
                expect: "False",
              },
              {
                name: "o nome certo no lugar errado do endereço: não pode",
                expr: 'pode_mandar("https://api.balsa.example/publicacoes", "https://golpe.example/api.balsa.example/publicacoes")',
                expect: "False",
              },
              {
                name: "mesmo servidor sem a proteção do https: não pode",
                hint: "O protocolo é o primeiro pedaço de `urlsplit`.",
                expr: 'pode_mandar("https://api.balsa.example/publicacoes", "http://api.balsa.example/publicacoes?cursor=b")',
                expect: "False",
              },
              {
                name: "mesma máquina, outra porta: não pode",
                hint: "Na outra porta atende outro programa.",
                expr: 'pode_mandar("http://127.0.0.1:8099/publicacoes", "http://127.0.0.1:8080/publicacoes")',
                expect: "False",
              },
            ],
            hints: [
              "Rode o ponto de partida e olhe os pedaços que `urlsplit` devolve. Os dois primeiros são o protocolo e o servidor.",
              "Corte os dois endereços do mesmo jeito e compare com `==`.",
            ],
            explain:
              "Comparar o começo do texto parece a mesma coisa e deixa passar um nome mais comprido. Compare pedaços inteiros, já separados por quem conhece as regras de um endereço.",
          },
        },
      ],
    },
    {
      id: "um-prazo-em-todo-pedido",
      title: "Um prazo em todo pedido",
      covers: ["dv-conversar-com-api--prazo"],
      blocks: [
        {
          k: "texto",
          text: "Um pedido sem prazo pode esperar para sempre. O programa não dá erro, não sai e não aparece em lugar nenhum: ele só está parado, e a tarefa das cinco da manhã não terminou às oito. Passe `timeout` sempre, mesmo na versão de teste, porque é ela que acaba indo para o ar. O número sai do que você conhece do outro lado: se ele costuma responder em meio segundo, cinco segundos já são dez vezes o normal, e esperar mais não traz notícia melhor.",
        },
        {
          k: "texto",
          text: "Saiba o que esse prazo mede. No `urllib`, ele limita cada espera por dados, e não o total. Um servidor que manda uma letra a cada quatro segundos nunca estoura um prazo de cinco. Quando o total importa, limite por fora, no comando: `timeout 60 python3 publicacoes.py` encerra o programa depois de um minuto, esteja ele onde estiver.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quanto-tempo-no-pior-caso",
            kind: "numero",
            level: "pratica",
            title: "Quanto tempo, no pior caso?",
            prompt:
              "O servidor aceita o pedido e não responde nada. O seu programa usa `timeout=5`, faz três tentativas e espera 2 segundos depois da primeira falha e 4 depois da segunda. Depois da terceira, desiste. Quantos segundos passam do primeiro pedido até a desistência?",
            answer: 21,
            tolerance: 0,
            unit: "s",
            hints: [
              "Cada tentativa gasta o prazo inteiro, porque não chega nada.",
              "São três prazos e duas esperas.",
            ],
            explain:
              "15 segundos de prazo e 6 de espera, para uma página só. Se quem chama o seu programa desiste em 20, ele nunca verá a sua mensagem de erro. Faça essa conta antes de escolher os números, e lembre que cada página nova pode gastar tudo isso outra vez.",
          },
        },
      ],
    },
    {
      id: "insistir-esperar-ou-parar",
      title: "Insistir, esperar ou parar",
      covers: ["dv-conversar-com-api--o-que-repetir", "dv-conversar-com-api--retry-after"],
      blocks: [
        {
          k: "texto",
          text: "Alguns problemas passam sozinhos: o prazo venceu, a conexão caiu, o servidor respondeu 500, 502, 503 ou 504. O 429 quer dizer que você pediu demais em pouco tempo, e também passa. Já 400, 401, 403 e 404 falam do seu pedido: está malfeito, sem credencial, sem permissão, no endereço errado. Ele continuará assim na segunda vez, e insistir com um token recusado pode até bloquear a conta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-fazer-com-esta-resposta",
            kind: "associar",
            level: "pratica",
            title: "O que fazer com esta resposta?",
            prompt:
              "Cinco respostas chegaram ao programa durante a noite. Ligue cada uma à atitude certa.",
            pairs: [
              {
                left: "`429`, com `Retry-After: 30`",
                right: "Aguardar meio minuto e pedir de novo",
              },
              { left: "`401`", right: "Parar e avisar que a credencial falta ou venceu" },
              { left: "`503`, sem mais nada", right: "Tentar outra vez depois de 2 segundos" },
              { left: "`404`", right: "Parar e conferir o endereço" },
              {
                left: "`200`, com a lista vazia e `proximo`",
                right: "Continuar no cursor que veio",
              },
            ],
            hints: [
              "Separe primeiro as que falam do pedido das que falam do momento.",
              "Uma delas não é falha nenhuma.",
            ],
            explain:
              "Duas pedem que você pare, duas pedem que espere, e a última pede que siga em frente. Um programa que trata tudo como “deu erro, tenta de novo” acerta as duas do meio e piora as outras.",
          },
        },
        {
          k: "texto",
          text: "Quanto esperar? Se veio o cabeçalho `Retry-After`, obedeça. O valor pode ser uma quantidade de segundos ou uma data completa; para a data, uma espera padrão resolve. Sem ele, dobre a cada falha: 2, 4, 8 segundos. Dobrar dá ao outro lado tempo de respirar, em vez de martelar quem já está no chão. E tenha um teto: se pedirem mais do que você aceita, desista com erro, e não fique uma hora parado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quanto-esperar",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Quanto esperar?",
            prompt:
              'Escreva `quanto_esperar(cabecalho, falha, teto)`, que devolve os segundos de espera.\n- `cabecalho` é o texto do `Retry-After`, como `"30"`, ou `None` se ele não veio;\n- se for só algarismos, vale esse número;\n- se não veio, ou se é uma data, espere 2 segundos na falha 1, 4 na falha 2, 8 na falha 3, e assim por diante, dobrando;\n- se o resultado passar do teto, devolva `None`, que quer dizer: desista.',
            starter: `def quanto_esperar(cabecalho, falha, teto):
    return int(cabecalho)


print(quanto_esperar("30", 1, 60))
`,
            solution: `def quanto_esperar(cabecalho, falha, teto):
    if cabecalho is not None and cabecalho.isdecimal():
        espera = int(cabecalho)
    else:
        espera = 2 ** falha
    if espera > teto:
        return None
    return espera


print(quanto_esperar("30", 1, 60))
`,
            tests: [
              {
                name: "obedece ao servidor, qualquer que seja a falha",
                expr: '[quanto_esperar("30", 1, 60), quanto_esperar("7", 3, 60), quanto_esperar("0", 2, 60)]',
                expect: "[30, 7, 0]",
              },
              {
                name: "sem cabeçalho, dobra a cada falha",
                hint: "`2 ** falha` é 2 multiplicado por ele mesmo: 2, 4, 8.",
                expr: "[quanto_esperar(None, f, 60) for f in (1, 2, 3, 4)]",
                expect: "[2, 4, 8, 16]",
              },
              {
                name: "com data, usa a espera padrão em vez de quebrar",
                hint: "`int` de uma data para o programa. Confira se são só algarismos antes.",
                expr: '[quanto_esperar("Wed, 03 Jun 2026 07:01:03 GMT", f, 60) for f in (1, 3)]',
                expect: "[2, 8]",
              },
              {
                name: "acima do teto, None; no teto exato, espera",
                expr: '[quanto_esperar("3600", 1, 60), quanto_esperar("60", 1, 60), quanto_esperar("61", 1, 60), quanto_esperar(None, 3, 5)]',
                expect: "[None, 60, None, None]",
              },
            ],
            hints: [
              "São duas perguntas, uma depois da outra: qual é a espera, e ela cabe no teto?",
              "Para o dobro, `2 ** falha`. Para saber se é número, `cabecalho.isdecimal()`, depois de conferir que não é `None`.",
            ],
            explain:
              "Devolver `None` para “desista” deixa a decisão com quem chamou, que sabe em que página estava e escreve uma mensagem melhor. Cuidado do outro lado: `0` é uma espera válida, e um `if espera:` a confundiria com desistência.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Ler pode repetir; criar e cobrar, não",
          text: "Ler duas vezes não muda nada. Agora imagine um pedido que cobra a passagem: o servidor cobrou, e a conexão caiu antes de a resposta chegar. Para você, foi falha. Se o programa repetir, o passageiro paga duas vezes. Só repita sozinho um pedido que cria ou cobra se a API tiver um jeito declarado de reconhecer a repetição.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-aviso-que-nao-respondeu",
            kind: "quiz",
            level: "pratica",
            title: "O aviso que não respondeu",
            prompt:
              "O seu programa pediu ao `aviso` que mandasse “embarque atrasado” a 200 passageiros. Depois de 5 segundos, `TimeoutError`. O que você sabe, e o que faz?",
            options: [
              {
                text: "Que a resposta não chegou a tempo; olho se as mensagens saíram antes de repetir",
                correct: true,
                feedback:
                  "O prazo fala da resposta, e não do trabalho. As 200 mensagens podem ter saído no quarto segundo.",
              },
              {
                text: "Que o envio falhou; repito em 2 segundos, porque prazo vencido é falha passageira",
                correct: false,
                feedback:
                  "Essa regra vale para leitura. Aqui a segunda tentativa pode mandar outras 200 mensagens aos mesmos passageiros.",
              },
              {
                text: "Que o prazo era curto; aumento para 60 segundos e mando de novo para confirmar",
                correct: false,
                feedback:
                  "Um prazo maior ajuda da próxima vez. Mandar de novo para confirmar já é o envio em dobro.",
              },
            ],
            hints: ["Quem ficou sem saber o que aconteceu: o servidor ou você?"],
            explain:
              "Prazo vencido quer dizer “não sei”. Para uma leitura, não saber custa pouco: pergunte de novo. Para uma ação, descubra antes: procure no registro do `aviso` ou numa rota que diga o estado do envio.",
          },
        },
      ],
    },
    {
      id: "metade-nunca-parece-inteiro",
      title: "Metade não pode parecer inteiro",
      covers: ["dv-conversar-com-api--desistir", "dv-conversar-com-api--api-falsa"],
      blocks: [
        {
          k: "texto",
          text: 'Decida antes quantas falhas seguidas bastam. Três é um bom começo. Na terceira, pare com erro e diga a última resposta que recebeu. Quando uma página chega, a conta volta a zero, porque o que interessa é a sequência. Para interromper uma função com erro, use `raise RuntimeError("desisti: 503")`: ela para ali mesmo, e quem a chamou decide o que fazer, inclusive sair com código 1.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-pagina-que-tropecou",
            kind: "ordenar",
            level: "pratica",
            title: "Uma página que tropeçou",
            prompt:
              "O programa pediu a página do cursor `b` e, na primeira vez, ela falhou. Ponha os acontecimentos na ordem. O limite de falhas é conferido antes de qualquer espera.",
            items: [
              "Pedir a página do cursor `b`, com prazo",
              "Receber 429 com `Retry-After: 2`",
              "Somar uma falha seguida e ver que ainda não são três",
              "Esperar dois segundos",
              "Pedir de novo a página do mesmo cursor",
              "Receber 200 e juntar os itens",
              "Zerar a conta e trocar o cursor pelo `proximo` que veio",
            ],
            hints: [
              "Depois da espera, o cursor ainda é o mesmo: aquela página não chegou.",
              "Não faz sentido esperar para só então descobrir que já era hora de desistir.",
            ],
            explain:
              "Dois erros comuns moram nesta lista. Trocar o cursor antes de a página chegar pula itens sem avisar. E esquecer de zerar a conta faz um relatório de noventa páginas desistir por três tropeços espalhados ao longo de uma hora.",
          },
        },
        {
          k: "pense",
          question:
            "O programa desistiu na página 4 de 9. As três primeiras estão na memória. Você grava o que já tem no `publicacoes.json`?",
          answer:
            "Não com esse nome. Quem abrir o arquivo amanhã vai somar três páginas achando que são nove, e nada ali o avisa. Junte tudo na memória, grave só no fim e, se falhar antes, saia com erro: o arquivo de ontem continua no lugar, velho e verdadeiro. Se a parte for útil, use outro nome e escreva dentro até onde chegou.",
        },
        {
          k: "texto",
          text: "Treinar isso contra a API verdadeira é ruim: você gasta o limite, depende da internet e não consegue pedir um 503 na hora certa. Construa uma API falsa, um programa pequeno na sua máquina que responde o que você combinou, inclusive o que é raro: 429 com espera, página vazia no meio, silêncio. Faça-a anotar cada pedido, com rota, código e demora, e nunca o cabeçalho do token. O registro dela é a sua prova de que o programa esperou e de que não repetiu o 401.",
        },
        {
          k: "texto",
          text: "Esta página não abre conexão de rede, então o desafio usa uma imitação ainda menor: um objeto chamado `api`, com duas ordens, que segue um roteiro e finge o relógio. Na sua máquina, o lugar de `api.pedir` é do `urlopen`. A diferença que importa está na falha: lá, um 503 não volta como resposta, e sim como a exceção `HTTPError`, com o número em `erro.code` e o `Retry-After` em `erro.headers`. Trate-a antes de `OSError`, que cobre nome errado, conexão recusada e prazo vencido. Na ordem inversa, `OSError` engole as duas, porque `HTTPError` também é uma delas.",
        },
      ],
    },
  ],
  challenge: {
    id: "todas-as-paginas",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Todas as páginas, ou um erro",
    prompt:
      "Escreva `listar(api)`, que devolve uma lista com os itens de todas as páginas, na ordem.\n\n`api.pedir(cursor, prazo=5)` pede uma página; na primeira, o cursor é `None`. Devolve um dicionário com `status`. Quando é 200, traz também `itens` e `proximo`, que é `None` na última. Nos outros, pode trazer `espera`, em segundos. Se o prazo vence, ela levanta `TimeoutError`. `api.esperar(segundos)` faz a pausa.\n\nRegras:\n- todo pedido leva prazo;\n- 429, 500, 502, 503, 504 e prazo vencido são falhas que se repetem; qualquer outro status diferente de 200 para na hora;\n- antes de repetir, espere o que veio em `espera` ou, sem isso, 2 segundos na primeira falha seguida e 4 na segunda;\n- na terceira falha seguida, pare sem esperar;\n- se pedirem mais de 60 segundos, pare sem esperar;\n- página que chega zera a conta de falhas;\n- se vier um `proximo` que já apareceu, pare.\n\nParar é sempre `raise RuntimeError(...)`, com uma frase que diga o motivo.",
    setup: API_FALSA,
    starter: `def listar(api):
    resposta = api.pedir(None, prazo=5)
    return resposta["itens"]


# Um roteiro para você testar: duas páginas e uma falha no meio.
api = _Api([_p(["1.4.0", "1.4.1"], "b"), {"status": 429, "espera": 2}, _p(["1.5.0"])])
print(listar(api))
print("pedidos:", api.pedidos)
print("segundos de espera:", api.relogio)
`,
    solution: `def listar(api):
    itens = []
    cursor = None
    vistos = []
    falhas = 0
    while True:
        try:
            resposta = api.pedir(cursor, prazo=5)
        except TimeoutError:
            resposta = {"status": "prazo vencido"}
        status = resposta["status"]

        if status == 200:
            falhas = 0
            itens.extend(resposta["itens"])
            proximo = resposta["proximo"]
            if proximo is None:
                return itens
            if proximo in vistos:
                raise RuntimeError(f"o cursor {proximo} voltou")
            vistos.append(proximo)
            cursor = proximo
        elif status in [429, 500, 502, 503, 504, "prazo vencido"]:
            falhas = falhas + 1
            if falhas == 3:
                raise RuntimeError(f"desisti na terceira falha: {status}")
            espera = resposta.get("espera", 2 * falhas)
            if espera > 60:
                raise RuntimeError(f"pediram {espera} segundos de espera")
            api.esperar(espera)
        else:
            raise RuntimeError(f"pedido recusado: {status}")


# Um roteiro para você testar: duas páginas e uma falha no meio.
api = _Api([_p(["1.4.0", "1.4.1"], "b"), {"status": 429, "espera": 2}, _p(["1.5.0"])])
print(listar(api))
print("pedidos:", api.pedidos)
print("segundos de espera:", api.relogio)
`,
    tests: [
      {
        name: "junta três páginas, na ordem",
        hint: "Repita enquanto `proximo` não for None, usando-o como cursor do pedido seguinte.",
        expr: '_tudo([_p([1, 2], "b"), _p([3], "k"), _p([4])], listar)',
        expect: "[[1, 2, 3, 4], [None, 'b', 'k'], 0]",
      },
      {
        name: "página vazia no meio não é o fim",
        hint: "O fim é `proximo` valer None.",
        expr: '_itens([_p([], "b"), _p([], "c"), _p([9])], listar)',
        expect: "[9]",
      },
      {
        name: "todo pedido leva prazo, inclusive o repetido",
        expr: '_prazos([_p([1], "b"), {"status": 503}, _p([2])], listar)',
        expect: "True",
      },
      {
        name: "espera o tempo pedido e repete a mesma página",
        hint: "O cursor só muda quando a página chega.",
        expr: '_tudo([_p([1], "b"), {"status": 429, "espera": 7}, _p([2])], listar)',
        expect: "[[1, 2], [None, 'b', 'b'], 7]",
      },
      {
        name: "`espera` igual a 0 é um pedido do servidor: repete sem esperar",
        hint: "0 conta como falso. Pergunte se `espera` veio, e não se ela é verdadeira.",
        expr: '_tudo([{"status": 429, "espera": 0}, _p([1])], listar)',
        expect: "[[1], [None, None], 0]",
      },
      {
        name: "sem tempo pedido, espera 2 e depois 4",
        expr: '_tudo([{"status": 500}, {"status": 504}, _p([1])], listar)',
        expect: "[[1], [None, None, None], 6]",
      },
      {
        name: "prazo vencido é falha que se repete",
        hint: "Ponha só o pedido dentro do `try`, com `except TimeoutError`.",
        expr: '_tudo(["silêncio", _p([1])], listar)',
        expect: "[[1], [None, None], 2]",
      },
      {
        name: "na terceira falha seguida, para com erro e sem esperar de novo",
        hint: "Confira a conta antes de esperar. Devolver uma lista aqui seria entregar parte como tudo.",
        expr: '[_tudo([_p([1], "b"), {"status": 503}, "silêncio", {"status": 502}, _p([2])], listar), _tudo([{"status": 503}] * 9, listar)]',
        expect:
          "[['desistiu com erro', [None, 'b', 'b', 'b'], 6], ['desistiu com erro', [None, None, None], 6]]",
      },
      {
        name: "página que chega zera a conta de falhas",
        expr: '_tudo([{"status": 503}, {"status": 503}, _p([1], "b"), {"status": 503}, {"status": 503}, _p([2])], listar)',
        expect: "[[1, 2], [None, None, None, 'b', 'b', 'b'], 12]",
      },
      {
        name: "400, 401, 403, 404 e 501 param no primeiro pedido",
        hint: "Repita só os códigos da lista. O resto é recusado.",
        expr: '[_tudo([{"status": s}, _p([1])], listar) for s in (400, 401, 403, 404, 501)] == [["desistiu com erro", [None], 0]] * 5',
        expect: "True",
      },
      {
        name: "mais de 60 segundos é demais; 60 ainda serve",
        expr: '[_tudo([{"status": 429, "espera": 61}, _p([1])], listar), _tudo([{"status": 429, "espera": 60}, _p([1])], listar)]',
        expect: "[['desistiu com erro', [None], 0], [[1], [None, None], 60]]",
      },
      {
        name: "cursor que volta para com erro, em vez de dar voltas",
        hint: "Guarde os cursores que já apareceram, e não só o último.",
        expr: '[_itens([_p([1], "b")] * 45, listar), _itens([_p([1], "b"), _p([2], "c")] * 22, listar)]',
        expect: "['desistiu com erro', 'desistiu com erro']",
      },
    ],
    hints: [
      "Comece pelo laço das páginas, sem falha nenhuma, e veja os dois primeiros testes passarem. Só depois acrescente as falhas, uma por vez.",
      "Dentro do `while True` são três caminhos: `if status == 200`, `elif status in [429, 500, 502, 503, 504]` e `else`, que levanta o erro. Para o prazo, deixe o `except TimeoutError` pôr em `resposta` um dicionário com um status seu, e trate-o no segundo caminho.",
      'No caminho das falhas, a ordem é: somar, desistir se forem três, descobrir a espera com `resposta.get("espera", 2 * falhas)`, desistir se passar de 60, esperar.',
    ],
    explain:
      "As cinquenta publicações estavam atrás do primeiro teste. Os outros onze existem para o dia ruim, que não aparece quando você experimenta com a API saudável. Na sua máquina, embrulhe a função: `try` em volta de `listar`, mensagem em `sys.stderr` e saída 1 na desistência, e o `publicacoes.json` escrito só depois que ela devolver a lista inteira.",
  },
  recap: [
    "Primeiro o `curl -i`, depois o programa. Olhe código, cabeçalhos e conteúdo de uma resposta real.",
    "O token chega por variável de ambiente e vai no cabeçalho, só para o servidor do começo. Nunca no endereço nem na tela.",
    "Siga as páginas até a API dizer que acabou. Página vazia não é fim, e cursor repetido é erro.",
    "Todo pedido tem prazo, e o prazo mede cada espera, não o total.",
    "Repita o que passa sozinho, no ritmo que o servidor pedir. 400, 401, 403 e 404 não se repetem.",
    "Na terceira falha seguida, pare com erro. Uma parte nunca é entregue como se fosse tudo.",
  ],
};
