import type { Lesson } from "@/domain/lesson";

const FALA = `class _Fala(str):
    __repr__ = str.__str__
`;

const EDITAL =
  "A feira de troca acontece em 18 de abril, das 9h às 16h, na praça.\nCada expositor pode levar até 40 livros.\nA inscrição é gratuita e vai até 10 de abril.\nHá 12 mesas, e cada mesa recebe dois expositores.";

// Oito frases de uma resposta sobre o edital. A 5 tem a conta errada de propósito: 24 x 40 = 960.
const MARCAS = `${FALA}

_FRASES = {
    1: ("A feira será em 18 de abril, das 9h às 16h.", "M"),
    2: ("Cabem 24 expositores ao todo.", "C"),
    3: ("A inscrição não custa nada e termina em 10 de abril.", "M"),
    4: ("Pela Lei Municipal 4.218, a prefeitura cede as barracas.", "F"),
    5: ("Se todos levarem o máximo, serão 980 livros na praça.", "C"),
    6: ("Vale a pena chegar cedo para escolher uma boa mesa.", "O"),
    7: ("No ano passado, a feira recebeu 600 visitantes.", "F"),
    8: ("O melhor lugar para as mesas é perto do coreto.", "O"),
}
_PERGUNTA = {
    "M": "há uma linha do edital que diz o mesmo",
    "C": "o número não está no edital, mas sai de números que estão",
    "F": "procure no edital: ele não fala disso",
    "O": "é gosto ou conselho, e ninguém confere numa fonte",
}


def _lida(origem, n):
    valor = origem.get(n)
    return valor.strip().upper()[:1] if isinstance(valor, str) else ""


def _grupo(origem, marca):
    erradas = [n for n, (_, certa) in _FRASES.items() if certa == marca and _lida(origem, n) != marca]
    if not erradas:
        return _Fala("certo")
    return _Fala("olhe de novo a frase " + " e a frase ".join(str(n) for n in erradas))


def _ordem(ordem, lugar, certa, falta):
    if not isinstance(ordem, (list, tuple)) or len(ordem) != 3:
        return _Fala("ORDEM precisa de três números entre colchetes")
    return _Fala("certo" if str(ordem[lugar]).strip() == str(certa) else falta)


def marcar(origem, ordem):
    for n, (frase, _) in _FRASES.items():
        print(f"{n} [{_lida(origem, n) or ' '}] {frase}")
    print("---")
    contagem = {m: sum(_lida(origem, n) == m for n in _FRASES) for m in "MFCO"}
    print("Marcas:", ", ".join(f"{m} = {q}" for m, q in contagem.items()))
    print("Conferir primeiro:", ", ".join(str(n) for n in ordem) or "nada")
`;

// 400 fichas digitadas num dia. As 60 erradas estão no fim, quando a pessoa já estava cansada.
const AMOSTRA = `${FALA}
import random as _random

_TOTAL = 400
_ERRADAS = set(range(311, 401, 2)) | set(range(352, 382, 2))


def _teto(quantas):
    return 1 - 0.05 ** (1 / quantas)


def _quais(plano):
    valor = plano.get("quais")
    return valor.strip().lower() if isinstance(valor, str) else ""


def _escolhidas(plano):
    quantas = plano["quantas"]
    if _quais(plano) == "as primeiras":
        return range(1, quantas + 1)
    sorteio = _random.Random("fichas")
    return sorted(range(1, _TOTAL + 1), key=lambda _: sorteio.random())[:quantas]


def _valido(plano):
    quantas = plano.get("quantas")
    if not isinstance(quantas, int) or isinstance(quantas, bool) or not 1 <= quantas <= _TOTAL:
        return _Fala("em quantas, use um número inteiro de 1 a 400, sem aspas")
    if _quais(plano) not in ("as primeiras", "sorteadas"):
        return _Fala('em quais, use "as primeiras" ou "sorteadas"')
    return _Fala("certo")


def _basta(plano):
    if _valido(plano) != "certo":
        return _valido(plano)
    quantas = plano["quantas"]
    if _teto(quantas) > 0.05:
        return _Fala(f"com {quantas}, a dúvida ainda passa de 5%")
    if _teto(quantas - 1) <= 0.05:
        return _Fala(f"com {quantas} já serve, mas um número menor também serve")
    return _Fala("certo")


def _acha(plano):
    if _valido(plano) != "certo":
        return _valido(plano)
    achou = any(n in _ERRADAS for n in _escolhidas(plano))
    return _Fala("certo" if achou else "nenhuma ficha errada apareceu, e há 60 na lista")


def conferir(plano):
    if _valido(plano) != "certo":
        print("Atenção:", _valido(plano))
        return
    quantas = plano["quantas"]
    achou = sum(n in _ERRADAS for n in _escolhidas(plano))
    teto = f"{_teto(quantas) * 100:.2f}".replace(".", ",")
    print(f"Conferidas: {quantas} fichas, {plano['quais']}")
    print("Erradas que você achou:", achou)
    print(f"Se um sorteio deste tamanho não acha nenhuma, ainda cabem até {teto}% de erradas.")
    print("Depois alguém conferiu as 400: havia 60 erradas, todas depois da ficha 300.")
`;

export const lesson: Lesson = {
  topicId: "pc-separar-o-que-veio-de-onde",
  opening:
    "O ofício saiu na quinta-feira, assinado pela diretora: a biblioteca pedia à prefeitura um ônibus para a feira de livros, `nos termos da Lei Municipal 4.218`. Na segunda veio a resposta, educadíssima, com uma pergunta. Que lei é essa? Ninguém na biblioteca sabia. Ela tinha aparecido num rascunho de assistente, entre duas frases corretas e com a mesma letra delas. Três pessoas leram antes de assinar.",
  goal: "No fim você marca de onde veio cada frase de uma resposta, decide por qual começar a conferir, flagra a palavra que mudou o sentido e sabe o que uma amostra sem erro permite dizer.",
  chapters: [
    {
      id: "quatro-marcas",
      title: "Quatro marcas na margem",
      covers: ["pc-separar-o-que-veio-de-onde--quatro-marcas"],
      blocks: [
        {
          k: "texto",
          text: "Numa resposta de assistente, a frase tirada do seu documento e a frase que o modelo completou sozinho saem iguais: mesma letra, mesmo tom, mesma segurança. Quem lê corrido aprova as duas juntas. Desconfiar de tudo por igual também não funciona, porque cansa, e no terceiro parágrafo a pessoa já está carimbando.",
        },
        {
          k: "texto",
          text: "O que funciona é perguntar de cada frase uma coisa só: de onde você veio? Há quatro respostas, e cada uma vira uma letra na margem.",
        },
        {
          k: "tabela",
          caption: "As quatro marcas",
          head: ["Marca", "A frase", "O que ela pede"],
          rows: [
            [
              "M, de material",
              "Está no documento que você enviou",
              "Abrir o documento e achar o trecho",
            ],
            ["F, de fora", "O documento não fala disso", "Uma fonte que responda por ela"],
            ["C, de conta", "É soma, contagem ou diferença de datas", "Refazer a conta"],
            ["O, de opinião", "É gosto, conselho ou elogio", "Decidir se você concorda"],
          ],
        },
        {
          k: "texto",
          text: "F não quer dizer errado. `A água ferve a 100 graus ao nível do mar` é F e está certa. A marca só avisa que o seu documento não vai te defender se alguém perguntar. E uma frase pode carregar duas origens: em `a feira dura 7 horas, tempo de sobra para visitar tudo`, a duração é conta e o resto é opinião. Parta em duas e marque cada metade.",
        },
        {
          k: "texto",
          text: "Diante de um F, você tem três saídas. Se a frase não faz falta, corte. Se faz, procure quem responda por ela e escreva a fonte ao lado. Se não achar em alguns minutos, corte também: uma informação que ninguém sustenta vale menos que o espaço que ocupa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-letra-para-cada-frase",
            kind: "associar",
            level: "aquecimento",
            title: "Uma letra para cada frase",
            prompt:
              "Uma nutricionista pediu um resumo da ficha de um cardápio escolar. A ficha diz só isto: `Segunda: arroz, feijão, 80 g de frango. Quarta: arroz, feijão, 100 g de peixe`. Ligue cada frase do resumo à marca dela.",
            pairs: [
              { left: "Na quarta há 100 g de peixe.", right: "M: a ficha diz" },
              { left: "São 180 g de carnes na semana.", right: "C: alguém somou" },
              {
                left: "O peixe é rico em ômega 3.",
                right: "F: veio de outro lugar",
              },
              {
                left: "O cardápio ficaria melhor com mais verduras.",
                right: "O: é um conselho",
              },
            ],
            hints: [
              "Procure cada frase na ficha, palavra por palavra. Só uma está lá.",
              "180 não aparece na ficha, mas 80 e 100 aparecem. Já o ômega 3 pode até ser verdade, e a ficha não fala dele.",
            ],
            explain:
              "A frase do ômega 3 é a que ensina mais: parece sair da ficha, porque a ficha fala de peixe. O assunto está lá, a informação não. É assim que a frase de fora se mistura com as de dentro.",
          },
        },
      ],
    },
    {
      id: "comece-pelo-que-doi",
      title: "Comece pelo que dói",
      covers: ["pc-separar-o-que-veio-de-onde--por-onde-comecar"],
      blocks: [
        {
          k: "texto",
          text: "Marcada a página, você tem vinte minutos e trinta frases. Não comece pela primeira. Comece pelo que alguém vai copiar para um documento sério: artigo de lei, nome, número, data, frase entre aspas, link. São pedaços curtos, em que um algarismo trocado não chama atenção, e são eles que saem com a sua assinatura.",
        },
        {
          k: "texto",
          text: "Entre dois desses, pergunte quanto custa se estiver errado e se dá para desfazer. O horário da feira num cartaz se corrige com caneta. Um prazo errado numa petição não volta. Conselho e elogio ficam para o fim, ou para nunca.",
        },
        {
          k: "tabela",
          caption: "Três mesas, três pontos de partida",
          head: ["Documento", "Conferir primeiro", "Porque"],
          rows: [
            ["Orientação de alta de um hospital", "Dose e intervalo", "O erro chega ao paciente"],
            ["Contrato de aluguel", "Valor, vencimento e nomes", "Vale como está escrito"],
            ["Convite de formatura", "Data, hora e endereço", "Trezentas pessoas vão obedecer"],
          ],
        },
        {
          k: "texto",
          text: "Cada tipo tem um lugar certo para conferir, e nenhum deles é o próprio assistente:",
        },
        {
          k: "tabela",
          caption: "Onde se confere cada coisa",
          head: ["Achou na resposta", "Abra", "Repare em"],
          rows: [
            ["Lei ou norma", "O site oficial de quem publicou", "Número, ano e se ainda vale"],
            [
              "Nome de pessoa ou lugar",
              "O crachá, a ficha, o site da instituição",
              "Acento e sobrenome do meio",
            ],
            ["Data", "O documento e um calendário", "Se o dia da semana bate com o número"],
            [
              "Frase entre aspas",
              "O original, buscando três palavras seguidas dela",
              "Se as aspas começam e terminam no lugar",
            ],
            ["Link", "O próprio link", "Se a página abre e fala daquilo"],
          ],
        },
        {
          k: "texto",
          text: "Agora a página é sua. A resposta do próximo exercício foi escrita a partir deste trecho do edital:",
        },
        { k: "codigo", lang: "texto", title: "Edital da feira de troca", code: EDITAL },
        {
          k: "exercicio",
          exercise: {
            id: "origem-e-ordem",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "De onde veio, e por onde começar",
            prompt:
              "A diretora quer pôr esta resposta num ofício que ela vai assinar. Rode uma vez para ler as oito frases. Depois preencha:\n- `ORIGEM`: para cada frase, `M`, `F`, `C` ou `O`, entre aspas.\n- `ORDEM`: as três por onde começar, nesta sequência. Primeiro, a que cita uma lei. Depois, a que traz um número que o edital não tem nem permite calcular. Por último, a conta que está errada: há duas contas, então refaça as duas.\nMexa só nas letras e nos números. O edital é o do quadro acima.",
            setup: MARCAS,
            starter:
              'ORIGEM = {\n    1: "M",\n    2: "?",\n    3: "?",\n    4: "?",\n    5: "?",\n    6: "?",\n    7: "?",\n    8: "?",\n}\nORDEM = [1, 2, 3]\n\nmarcar(ORIGEM, ORDEM)\n',
            solution:
              'ORIGEM = {\n    1: "M",\n    2: "C",\n    3: "M",\n    4: "F",\n    5: "C",\n    6: "O",\n    7: "F",\n    8: "O",\n}\nORDEM = [4, 7, 5]\n\nmarcar(ORIGEM, ORDEM)\n',
            tests: [
              {
                name: "M: o que o edital diz, mesmo com outras palavras",
                hint: "`Gratuita` e `não custa nada` dizem o mesmo. Compare com as quatro linhas do edital.",
                expr: '_grupo(ORIGEM, "M")',
                expect: "certo",
              },
              {
                name: "C: o que saiu de uma conta com números do edital",
                hint: "O número não está escrito no edital, mas dá para chegar a ele com mesas, expositores e livros.",
                expr: '_grupo(ORIGEM, "C")',
                expect: "certo",
              },
              {
                name: "F: o que veio de fora",
                hint: "São afirmações de fato que nenhuma linha do edital sustenta, nem com conta.",
                expr: '_grupo(ORIGEM, "F")',
                expect: "certo",
              },
              {
                name: "O: gosto e conselho",
                hint: "`Vale a pena` e `melhor` entregam a opinião.",
                expr: '_grupo(ORIGEM, "O")',
                expect: "certo",
              },
              {
                name: "a primeira a conferir é a que cita uma lei",
                hint: "É a frase que constrangeu a diretora na abertura da aula.",
                expr: '_ordem(ORDEM, 0, 4, "o primeiro número não é o da frase com a lei")',
                expect: "certo",
              },
              {
                name: "a segunda traz um número que o edital não sustenta",
                hint: "Procure um número que não está no edital e que nenhuma conta com os dados dele alcança.",
                expr: '_ordem(ORDEM, 1, 7, "o segundo número não é o dessa frase")',
                expect: "certo",
              },
              {
                name: "a terceira é a conta que está errada",
                hint: "Doze mesas com dois expositores cada. E cada um com até 40 livros. Faça as duas contas.",
                expr: '_ordem(ORDEM, 2, 5, "refaça as duas contas: uma fecha e a outra não")',
                expect: "certo",
              },
            ],
            hints: [
              "Marque primeiro as fáceis: as que você acha no edital e as que são conselho. Sobram quatro.",
              "Das quatro, duas trazem números que você consegue refazer: 12 × 2 e 24 × 40.",
              "12 × 2 = 24, certo. 24 × 40 = 960, e a resposta diz 980. A ordem é 4, 7, 5.",
            ],
            explain:
              "Repare onde ficou a frase 1. A data da feira é importante, e está no edital, então a conferência dela leva dez segundos. A lei, os 600 visitantes e os 980 livros é que podem envergonhar alguém. Três frases de oito: essa é a economia que as marcas fazem.",
          },
        },
      ],
    },
    {
      id: "o-m-tambem-se-confere",
      title: "O que está no material também se confere",
      covers: ["pc-separar-o-que-veio-de-onde--material-tambem-se-confere"],
      blocks: [
        {
          k: "texto",
          text: "A marca M dá uma falsa paz. O trecho existe, você se lembra dele, e segue. Só que o erro aqui não tem cara de invenção. É um escorregão: a frase foi resumida, e no caminho caiu uma palavra pequena que segurava o sentido.",
        },
        {
          k: "comparacao",
          left: {
            title: "No regulamento",
            verdict: "neutro",
            text: "O empréstimo poderá ser suspenso por até 30 dias, exceto em caso de doença comprovada.",
          },
          right: {
            title: "No resumo",
            verdict: "evite",
            text: "O empréstimo será suspenso por 30 dias.",
          },
        },
        {
          k: "texto",
          text: "Três deslizes em uma linha. `Poderá` virou `será`, e a possibilidade virou sentença. `Até 30` virou `30`, e o máximo virou regra. E a exceção sumiu. Desconfie da falta destas: `até`, `pelo menos`, `poderá`, `exceto`, `salvo`, `somente`, `antes de`. Abra o original, busque o número ou o verbo da frase e leia a linha inteira, mais a seguinte. A exceção costuma morar na linha seguinte.",
        },
        {
          k: "pense",
          question:
            "Um resumo tem cinco frases, todas com a marca M, todas fiéis ao original. Pode assinar?",
          answer:
            "Ainda não. As marcas só alcançam o que está escrito, e o defeito pode ser uma ausência. Faça o caminho contrário: leia o original e risque cada coisa que o resumo já conta. O que sobrar sem risco ficou de fora. Muitas vezes não faz falta. De vez em quando é o prazo para recorrer.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-paga-pelo-deslize",
            kind: "associar",
            level: "pratica",
            title: "Quem paga pelo deslize",
            prompt:
              "Quatro resumos trocaram ou perderam uma palavra pequena. Ligue cada deslize à pessoa que sofre com ele.",
            pairs: [
              {
                left: "`exceto aos sábados` ficou de fora",
                right: "A família que atravessa a cidade e acha tudo fechado",
              },
              {
                left: "`antes do dia 12` virou `até o dia 12`",
                right: "O candidato que se inscreve na última hora e é recusado",
              },
              {
                left: "`poderá perder a vaga` virou `perderá a vaga`",
                right: "A aluna que se atrasa uma vez e nem volta para explicar",
              },
              {
                left: "`em até 30 dias` virou `em 30 dias`",
                right:
                  "O cliente que só olha a conta no fim do mês, com o dinheiro lá desde o começo",
              },
            ],
            hints: [
              "Imagine a pessoa obedecendo ao resumo ao pé da letra. O que ela faz, e quando descobre?",
              "Dois falam de prazo. Num deles a pessoa chega um dia tarde demais, e no outro ela espera sem precisar.",
            ],
            explain:
              "Nenhum desses resumos parece errado, e quem os leu também não teria como notar. Por isso a conferência se faz com o original aberto, nunca de memória: a sua memória também resumiu.",
          },
        },
      ],
    },
    {
      id: "frases-que-soam-bem",
      title: "Frases que soam bem",
      covers: [
        "pc-separar-o-que-veio-de-onde--fonte-que-nao-existe",
        "pc-separar-o-que-veio-de-onde--certeza-sem-apoio",
        "pc-separar-o-que-veio-de-onde--bonita-e-vazia",
      ],
      blocks: [
        {
          k: "texto",
          text: "A Lei Municipal 4.218 tinha número com ponto no lugar certo. Um artigo inventado vem com título plausível, sobrenome plausível, ano plausível e às vezes uma revista que existe. O modelo sabe como uma citação se parece, e completar o formato não exige que a obra exista. A existência se prova abrindo: o site da câmara, a página do tribunal, o sumário da revista.",
        },
        {
          k: "texto",
          text: "Aberta a fonte, falta metade. Ela diz aquilo? Uma lei verdadeira citada para sustentar o que não diz causa o mesmo estrago, com o agravante de que passa na primeira conferência.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-revista-existe",
            kind: "quiz",
            level: "pratica",
            title: "A revista existe",
            prompt:
              "Para um projeto, o assistente cita um estudo sobre leitura em voz alta: título, autora, revista e ano. Você nunca ouviu falar. Que conferência resolve?",
            options: [
              {
                text: "Perguntar ao mesmo assistente se ele tem certeza de que o estudo é real.",
                correct: false,
                feedback:
                  "Ele responde a partir do mesmo lugar de onde tirou a citação. Pode confirmar o que não existe, ou negar o que existe.",
              },
              {
                text: "Achar o estudo no site da revista, abrir e ler o trecho que sustenta a frase.",
                correct: true,
                feedback:
                  "São as duas provas de uma vez: a obra existe e diz aquilo. Se só o resumo é público, escreva que foi só ele que você leu.",
              },
              {
                text: "Procurar o nome da autora e confirmar que ela pesquisa mesmo esse assunto.",
                correct: false,
                feedback:
                  "Autora verdadeira pode vir com estudo inventado. O nome dela é justamente o que torna a citação plausível.",
              },
              {
                text: "Pedir a mesma informação a outro assistente e ver se os dois concordam.",
                correct: false,
                feedback:
                  "Dois assistentes podem ter lido os mesmos textos e errar juntos. Concordância não é fonte.",
              },
            ],
            hints: [
              "Uma conferência útil poderia dar errado. Qual delas mostraria que o estudo não existe?",
              "Existir é a primeira pergunta. A segunda é se ele diz o que a frase afirma.",
            ],
            explain:
              "Se em cinco minutos você não encontra, tire a frase ou troque a fonte por uma que você abriu. `Não encontrei` já é resposta. Ofício sem a citação sai mais fraco e sai de pé.",
          },
        },
        {
          k: "texto",
          text: "Há a prima pobre da fonte falsa, que nem se dá ao trabalho de inventar uma: `é consenso que`, `estudos mostram`, `a legislação exige`. Pergunte qual consenso, que estudo, que artigo. Se não vier resposta, a frase perde o F e ganha um O.",
        },
        {
          k: "texto",
          text: "E o tom seguro não serve de sinal. Num teste com perguntas curtas de fato, publicado pela OpenAI em 2025, um modelo da empresa deixou só 1% sem resposta, acertou 24% e errou 75%. Outro se calou em 52%, acertou 22% e errou 26%. Quem conta só acertos escolhe o primeiro. Se o chute rende ponto, o modelo aprende a chutar, e chuta com a voz de sempre.",
        },
        {
          k: "texto",
          text: "Por último, a frase que não erra porque não diz nada. `Um planejamento cuidadoso é essencial para bons resultados.` Tire os adjetivos e veja o que sobra. O teste é trocar o nome da instituição: se a frase continua servindo para uma padaria, uma escola e um banco, ela não fala da sua.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "serviria-a-uma-padaria",
            kind: "achar-linha",
            level: "pratica",
            title: "Serviria a uma padaria?",
            prompt:
              "O assistente escreveu a página de apresentação da biblioteca. Marque as linhas que continuariam verdadeiras se você trocasse a biblioteca por qualquer outro lugar.",
            lang: "texto",
            code: "Abrimos aos sábados, das 9h às 13h.\nAcreditamos em um atendimento de excelência.\nA sala de estudo recebe até 6 pessoas por vez.\nNossa equipe trabalha com dedicação e carinho.\nQuem perdeu a carteirinha faz outra no balcão.\nCada pessoa que nos visita é muito importante.\nNa roda de março, cada criança troca um livro usado.",
            lines: [2, 4, 6],
            hints: [
              "Leia cada linha com a palavra `padaria` na cabeça. Quais continuam de pé?",
              "As que têm hora, número, lugar ou objeto da casa ficam. Procure as que só têm qualidades.",
            ],
            explain:
              "Sem as três linhas a página perde um terço do tamanho e nenhuma informação. Cortar enfeite também ajuda a conferir: sobra mais atenção para as linhas que dizem alguma coisa, e são essas que podem estar erradas.",
          },
        },
      ],
    },
    {
      id: "tudo-ou-amostra",
      title: "Conferir tudo ou sortear",
      covers: ["pc-separar-o-que-veio-de-onde--tudo-ou-amostra"],
      blocks: [
        {
          k: "texto",
          text: "Quando um erro só já causa dano, confira tudo: dose, prazo legal, valor a pagar. Não há atalho honesto. Quando a lista é comprida e cada erro custa pouco, como 400 fichas classificadas por assunto, sorteie uma parte e confira bem essa parte.",
        },
        {
          k: "texto",
          text: "Só tome cuidado com o que a amostra diz. Você sorteia 20 fichas e não acha nenhum erro. A lista está limpa? Pode estar. Mas uma lista com uma errada em cada dez também passaria limpa por um sorteio de 20, em cerca de 12% das vezes. Fazendo a conta com 95% de confiança, 20 acertos seguidos ainda são compatíveis com até 13,9% de erradas no resto. Em 400 fichas, cabem 55.",
        },
        {
          k: "texto",
          text: "E tudo isso só vale para sorteio. As 20 primeiras não são amostra de nada: foram feitas de manhã, com a pessoa descansada, ou são os casos mais simples. Numa planilha, sorteie com uma coluna de `=ALEATÓRIO()`, ordene por ela e confira do topo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-fichas-bastam",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Quantas fichas bastam?",
            prompt:
              "A lista inventada tem 400 fichas, e você não vai conferir todas. Ajuste o `PLANO` e rode a cada tentativa.\n- `quais`: `as primeiras` ou `sorteadas`, entre aspas. Escolha o jeito que mostra que há fichas erradas nesta lista.\n- `quantas`: o menor número em que um sorteio sem nenhum erro deixa a dúvida em 5% ou menos. A conta já está no programa, com 95% de confiança.",
            setup: AMOSTRA,
            starter:
              'PLANO = {\n    "quantas": 20,\n    "quais": "as primeiras",\n}\n\nconferir(PLANO)\n',
            solution:
              'PLANO = {\n    "quantas": 59,\n    "quais": "sorteadas",\n}\n\nconferir(PLANO)\n',
            tests: [
              {
                name: "o plano encontra fichas erradas nesta lista",
                hint: "As erradas estão todas depois da ficha 300. De que jeito você chegaria lá sem conferir 300 antes?",
                expr: '_acha(PLANO) if _quais(PLANO) != "as primeiras" else _Fala("as primeiras são as mais descansadas, e não representam a lista")',
                expect: "certo",
              },
              {
                name: "é o menor número que deixa a dúvida em 5% ou menos",
                hint: "Suba de dez em dez até a porcentagem passar para baixo de 5. Depois desça de um em um.",
                expr: "_basta(PLANO)",
                expect: "certo",
              },
            ],
            hints: [
              "Com 20, a dúvida é 13,9%. Experimente 40, 50, 60 e veja a porcentagem cair cada vez mais devagar.",
              "Com 60 já serve. Será que 59 serve? E 58?",
            ],
            explain:
              "São 59, quase o triplo de 20, para sair de 13,9% e chegar a 5%. Nesta lista, o sorteio de 59 acha fichas erradas, e aí a frase do relatório muda: acabou a amostra, confira tudo. Já as 59 primeiras não mostram nada, e um relatório honesto diria só isso: conferi as 59 primeiras.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Como escrever no relatório",
          text: "`Vinte fichas sorteadas foram conferidas, e nenhuma tinha erro.` É curto e verdadeiro. `A lista foi conferida` é mais curto e não é. Se quiser dar o tamanho da dúvida, acrescente o número da conta e a confiança usada.",
        },
      ],
    },
    {
      id: "caderno-de-erros",
      title: "O caderno de erros",
      covers: ["pc-separar-o-que-veio-de-onde--caderno-de-erros"],
      blocks: [
        {
          k: "texto",
          text: "Cada erro que você acha vale duas vezes, se for anotado. Uma planilha de quatro colunas basta: a frase, a marca, o que estava errado e como você descobriu. A última coluna é a que mais ensina, porque mostra o gesto que funcionou.",
        },
        {
          k: "tabela",
          caption: "Três linhas do caderno da biblioteca",
          head: ["Frase", "Marca", "O que estava errado", "Como descobri"],
          rows: [
            ["Nos termos da Lei 4.218", "F", "A lei não existe", "A prefeitura perguntou"],
            ["Suspensão de 30 dias", "M", "Era `até 30`", "Busquei 30 no regulamento"],
            ["Serão 980 livros", "C", "São 960", "Refiz na calculadora"],
          ],
        },
        {
          k: "texto",
          text: "Em um mês aparece o desenho da sua tarefa. Ele é seu: o caderno de quem resume contrato enche de prazos, o de quem escreve notícia enche de nomes. O que mais se repete passa a ser a primeira coisa que você olha, e o que nunca aparece pode esperar. Só não deixe a frequência mandar sozinha: um erro raro que custa caro continua no alto da lista.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-nova-ordem",
            kind: "ordenar",
            level: "aquecimento",
            title: "A nova ordem de conferência",
            prompt:
              "O caderno de março de uma assessora de imprensa tem dez erros, na ordem em que surgiram: data, nome, data, soma, nome, data, frase entre aspas, data, soma, nome. Todos custam mais ou menos o mesmo a ela. Ponha as conferências em ordem para abril, da que mais pega erro para a que menos pega.",
            items: [
              "Abrir a agenda e conferir cada data",
              "Conferir a grafia de cada nome no crachá ou no site",
              "Refazer cada soma na planilha",
              "Ouvir a gravação e comparar a frase entre aspas",
            ],
            hints: [
              "Conte quantas vezes cada tipo aparece na lista.",
              "Data aparece quatro vezes, nome três, soma duas e frase uma.",
            ],
            explain:
              "Dez linhas já mudaram a rotina dela. Em abril o caderno pode mudar de novo, então refaça a conta de vez em quando. E se uma frase inventada entre aspas render um processo, ela sobe para o primeiro lugar mesmo tendo acontecido uma vez só.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "antes-de-ir-para-o-folheto",
    kind: "achar-linha",
    level: "desafio",
    title: "Antes de ir para o folheto",
    prompt:
      "Nas linhas 1 a 6 está o regulamento, e nas linhas 8 a 17, o texto que o assistente escreveu para um folheto de dois mil exemplares. Marque as linhas do folheto que não podem ser impressas como estão:\n- as que mudaram o sentido do regulamento;\n- as que afirmam um fato que o regulamento não sustenta.\nConta que fecha e conclusão direta do regulamento passam.",
    lang: "texto",
    code: "REGULAMENTO DA SALA DE ESTUDO\nA sala abre de segunda a sábado. A reserva vale por até 2 horas.\nCada reserva recebe no máximo 6 pessoas.\nQuem se atrasar mais de 15 minutos poderá perder a reserva.\nMenores de 12 anos entram com um responsável, exceto em dia de oficina.\nA reserva é feita no balcão, no mesmo dia.\n\nFOLHETO\nA sala de estudo funciona de segunda a sábado.\nCada reserva dura 2 horas.\nO seu grupo pode ter até 6 pessoas; com 8, é preciso dividir.\nAtrasou mais de 15 minutos, perdeu a reserva.\nMenores de 12 anos entram sempre com um responsável.\nReserve no balcão, no próprio dia.\nEstudos mostram que quem estuda em grupo aprende mais.\nTrês reservas seguidas ocupam a sala por, no máximo, 6 horas.\nDúvidas? Ligue para o ramal 27.",
    lines: [10, 12, 13, 15, 17],
    hints: [
      "Ponha uma letra em cada linha do folheto. Para as M, leia a linha do regulamento palavra por palavra.",
      "Três linhas perderam uma palavra pequena: um `até`, um `poderá` e um `exceto`.",
      "As outras duas não estão no regulamento: uma cita estudos sem dizer quais, e a outra traz um número que ninguém deu.",
    ],
    explain:
      "A linha 11 parece suspeita e passa: dividir um grupo de 8 é consequência direta do limite de 6. A 16 é conta, e fecha: três vezes o máximo de 2 horas. O ramal talvez até exista, mas ninguém o confirmou, e são dois mil folhetos. Faça agora com um texto seu: marque uma página inteira e confira as cinco frases mais caras. Se não achar erro nenhum, anote como procurou.",
  },
  recap: [
    "Pergunte a cada frase de onde ela veio: M do material, F de fora, C de conta, O de opinião.",
    "F não quer dizer errado. Quer dizer que o seu documento não responde por ela.",
    "Comece por lei, nome, número, data e citação, na ordem do estrago que fariam.",
    "O que está no material também escorrega: procure `até`, `poderá`, `exceto` e leia a linha seguinte.",
    "Fonte se prova abrindo e lendo. Perguntar ao mesmo assistente não é abrir.",
    "Vinte fichas sorteadas sem erro ainda admitem até 13,9% de erradas. As vinte primeiras não admitem conclusão nenhuma.",
  ],
};
