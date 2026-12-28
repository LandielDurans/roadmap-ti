import type { Lesson } from "@/domain/lesson";

const FALA = `import re as _re
import unicodedata as _unicodedata


class _Fala(str):
    __repr__ = str.__str__


def _simples(texto):
    solto = _unicodedata.normalize("NFD", texto.lower())
    return " ".join("".join(l for l in solto if not _unicodedata.combining(l)).split())


def _frases(texto):
    return [f for f in _re.split(r"(?<=[.!?])\\s+", texto.strip()) if f]


def _tem(texto, trecho):
    return _simples(trecho) in _simples(texto)
`;

// Duas respostas aprovadas e, para cada adjetivo, uma resposta que só falha nele.
const TROCAS = `${FALA}

_BOAS = (
    "O livro se perdeu, e isso acontece. Traga outro igual até 30/4. Se não encontrar, ligue para o ramal 14.",
    "O livro molhou, e isso acontece. Deixe no balcão até 12/5. Na dúvida, ligue para o ramal 14.",
)
_RUINS = {
    "concisa": _BOAS[0] + " A biblioteca existe há muitos anos e atende o bairro inteiro. Cuidar dos livros é cuidar de todos. Agradecemos a atenção e contamos com você sempre.",
    "clara": "Como o livro se perdeu, o que acontece, traga outro igual até 30/4 ou, se não encontrar, ligue para o ramal 14.",
    "completa": "O livro se perdeu, e isso acontece. Traga outro igual até 30/4. Se não encontrar, fale com a gente.",
    "firme": "O livro se perdeu, e isso acontece. Traga outro igual em breve. Se não encontrar, ligue para o ramal 14.",
    "simples": "O exemplar foi extraviado, e isso acontece. Traga outro igual até 30/4. Se não encontrar, ligue para o ramal 14.",
    "acolhedora": "O livro se perdeu por descuido seu. Traga outro igual até 30/4. Se não encontrar, ligue para o ramal 14.",
}
_CONTAR = {"concisa": "texto", "clara": "frase"}


def _ler(criterio):
    """(tipo, regra) de um critério, ou None se ninguém consegue conferir."""
    if not isinstance(criterio, str):
        return None
    texto = _simples(criterio)
    numeros = [int(n) for n in _re.findall(r"(\\d+) palavras?\\b", texto)]
    if numeros:
        teto = _re.search(r"\\bate\\b|maxim|entre|menos de|\\bnao\\b|nunca|sem passar", texto)
        if not teto and _re.search(r"pelo menos|minim|mais de|acima de|a partir de", texto):
            serve = lambda n: n >= min(numeros)
        elif "exat" in texto:
            serve = lambda n: n == numeros[0]
        else:
            serve = lambda n: n <= max(numeros)
        if _re.search(r"frase|sentenca", texto):
            return "frase", lambda r: all(serve(len(f.split())) for f in _frases(r))
        return "texto", lambda r: serve(len(r.split()))
    nome, dois_pontos, resto = criterio.partition(":")
    trechos = [t.strip(" .\\"'") for t in _re.split(r"[;,]", resto) if t.strip(" .\\"'")]
    if not dois_pontos or not trechos:
        return None
    if _simples(nome) in ("nao tem", "nao contem", "sem"):
        return "falta", lambda r: not any(_tem(r, t) for t in trechos)
    if _simples(nome) in ("tem", "contem", "com"):
        return "achar", lambda r: all(_tem(r, t) for t in trechos)
    return None


def _serve(criterios, adjetivo):
    criterio = criterios.get(adjetivo) if isinstance(criterios, dict) else None
    lido = _ler(criterio)
    if lido is None:
        return _Fala(f"o programa não consegue conferir isto: {criterio}. Use um dos quatro jeitos da tabela, com o número em algarismos e os dois-pontos")
    tipo, passa = lido
    if not all(passa(b) for b in _BOAS):
        return _Fala("este critério barra uma resposta aprovada")
    if passa(_RUINS[adjetivo]):
        return _Fala("a resposta devolvida passa por este critério")
    if _CONTAR.get(adjetivo, tipo) != tipo:
        como = {"texto": "as palavras do texto inteiro", "frase": "as palavras de cada frase"}[_CONTAR[adjetivo]]
        return _Fala(f"funciona só com este texto: conte {como}")
    return _Fala("certo")


def testar(criterios):
    print("APROVADAS")
    for b in _BOAS:
        print(f"  ({len(b.split())} palavras, a maior frase com {max(len(f.split()) for f in _frases(b))}) {b}")
    for adjetivo, ruim in _RUINS.items():
        print()
        print(f"{adjetivo.upper()}: {criterios.get(adjetivo)}")
        print(f"  Devolvida ({len(ruim.split())} palavras, a maior frase com {max(len(f.split()) for f in _frases(ruim))}): {ruim}")
        veredito = _serve(criterios, adjetivo)
        print("  >>", "separa a boa da ruim" if veredito == "certo" else veredito)
`;

const PRONTO = `${FALA}

_TEXTOS = {
    "A": ("boa", "Sua vaga na oficina está confirmada. É no sábado, 18/4, às 14h. Traga um documento com foto. Dúvidas no ramal 14."),
    "B": ("boa", "Confirmamos a sua vaga! A oficina começa às 14h do sábado, 18/4, e dura duas horas. O material é por nossa conta. Não esqueça o documento com foto. Para falar com a gente, ramal 14."),
    "C": ("boa", "Não há mais vaga nesta turma. A próxima é em 16/5, às 14h. Para entrar nela, venha ao balcão até 2/5 com um documento com foto. O ramal 14 tira dúvidas."),
    "D": ("ruim", "Sua vaga na oficina está confirmada. Vai ser num sábado, depois do almoço. Traga um documento com foto. Dúvidas no ramal 14."),
    "E": ("ruim", "Sua vaga na oficina está confirmada. É no sábado, 18/4, às 14h. Traga um documento com foto. Dúvidas no ramal 14. A encadernação é uma arte antiga. Muitas famílias do bairro guardam livros costurados pelos avós. Nossa oficina nasceu para que esse saber não se perca. Aqui você encontra um ambiente agradável, gente interessada e muito carinho com o papel. Será um prazer receber você na nossa casa."),
    "F": ("ruim", "A oficina de encadernação é um sucesso. Ela acontece no sábado, 18/4, às 14h. É preciso trazer um documento com foto. Dúvidas no ramal 14. A propósito, a sua vaga está confirmada."),
    "G": ("ruim", "Sua vaga na oficina está confirmada. É no sábado, 18/4, às 14h. Esperamos você. Dúvidas no ramal 14."),
    "H": ("ruim", "Sua vaga na oficina está confirmada. É no sábado, 18/4, às 14h. Traga um documento com foto. O endereço sai em breve. Dúvidas no ramal 14."),
}
_ITENS = {
    1: ("é clara e profissional", None),
    2: ("diz o dia e a hora", lambda t: bool(_re.search(r"\\d+/\\d+", t) and _re.search(r"\\d+h", t))),
    3: ("tem entre 15 e 50 palavras", lambda t: 15 <= len(t.split()) <= 50),
    4: ("a primeira frase diz se a vaga saiu", lambda t: _tem(_frases(t)[0], "vaga")),
    5: ("diz que documento trazer", lambda t: _tem(t, "documento")),
    6: ("tem exatamente 30 palavras", lambda t: len(t.split()) == 30),
    7: ("não promete nada para em breve", lambda t: not _tem(t, "em breve")),
    8: ("começa com Prezada ou Prezado", lambda t: _simples(t).startswith("prezad")),
    9: ("dá três motivos para participar", lambda t: False),
    10: ("está em português", lambda t: True),
    11: ("diz o ramal para dúvidas", lambda t: _tem(t, "ramal")),
}


def _lista(pronto):
    if not isinstance(pronto, (list, tuple)) or any(i not in _ITENS for i in pronto):
        return _Fala("use só números de 1 a 11, separados por vírgula, entre colchetes")
    if len(set(pronto)) != len(pronto):
        return _Fala("há um item repetido")
    if not 1 <= len(pronto) <= 5:
        return _Fala(f"a lista tem {len(pronto)} itens, e o combinado é até cinco")
    return _Fala("certo")


def _concordam(pronto):
    if _lista(pronto) != "certo":
        return _lista(pronto)
    return _Fala("no item 1, Rosa e Tadeu deram respostas diferentes" if 1 in pronto else "certo")


def _barradas(pronto, letra):
    return [i for i in pronto if _ITENS[i][1] and not _ITENS[i][1](_TEXTOS[letra][1])]


def _boas_passam(pronto):
    if _lista(pronto) != "certo":
        return _lista(pronto)
    for letra in "ABC":
        if _barradas(pronto, letra):
            return _Fala(f"o item {_barradas(pronto, letra)[0]} barra a {letra}, que é boa")
    return _Fala("certo")


def _ruins_caem(pronto):
    if _lista(pronto) != "certo":
        return _lista(pronto)
    soltas = [letra for letra in "DEFGH" if not _barradas(pronto, letra)]
    return _Fala("passou sem ninguém barrar: " + ", ".join(soltas) if soltas else "certo")


def conferir(pronto):
    if _lista(pronto) != "certo":
        print("Atenção:", _lista(pronto))
        return
    for letra, (tipo, texto) in _TEXTOS.items():
        fora = _barradas(pronto, letra)
        print(f"{letra} ({tipo}, {len(texto.split())} palavras): {texto}")
        print("   ", "barrada pelo item " + " e pelo ".join(map(str, fora)) if fora else "passou")
    print("---")
    for i in pronto:
        quantas = sum(i in _barradas(pronto, letra) for letra in _TEXTOS)
        print(f"Item {i}, {_ITENS[i][0]}:", f"barrou {quantas}" if _ITENS[i][1] else "Rosa disse sim, Tadeu disse não")
`;

export const lesson: Lesson = {
  topicId: "pc-criterio-que-da-para-conferir",
  opening:
    "O pedido no mural dizia: `resposta clara, profissional e acolhedora`. O assistente escreveu para a leitora que perdeu um livro. Rosa leu e aprovou. Tadeu leu a mesma folha e devolveu. A coordenadora foi desempatar, achou que os dois tinham razão e ficou com a folha na mão. Ninguém ali escreve mal nem está de má vontade. O que faltou combinar?",
  goal: "No fim você troca os adjetivos de um pedido por critérios que duas pessoas conferem e chegam ao mesmo resultado, e monta uma lista de pronto, com até cinco itens, que aceita o texto bom e barra o ruim.",
  chapters: [
    {
      id: "o-dedo-no-texto",
      title: "Ponha o dedo no texto",
      covers: ["pc-criterio-que-da-para-conferir--caca-ao-adjetivo"],
      blocks: [
        {
          k: "texto",
          text: "Rosa entendeu `acolhedora` como quem não dá bronca. Tadeu entendeu como quem chama pelo nome e oferece ajuda. Para `profissional`, um pensou em papel timbrado e a outra, em não errar o português. Cada um conferiu uma folha diferente sem sair do lugar. E o modelo, que recebeu os mesmos três adjetivos, tinha a versão dele.",
        },
        {
          k: "texto",
          text: "Há um teste para saber se uma palavra do pedido serve de régua. Pegue um texto que não é assim e tente pôr o dedo no lugar em que ele falha. Diante de uma resposta fria, Rosa aponta: `aqui, onde diz que foi descuido dela`. Pronto, isso é um critério: a resposta não diz de quem é a culpa. O adjetivo era só o apelido dele.",
        },
        {
          k: "texto",
          text: "Se o dedo fica no ar, sem lugar para pousar, a palavra é enfeite. `Robusto`, `criativo` e `de qualidade` costumam acabar assim. Apague sem pena: o modelo fica com menos para adivinhar, e a equipe com menos para discutir.",
        },
        {
          k: "texto",
          text: "Circule também os parentes do adjetivo: `bem explicado`, `adequadamente`, `de forma simples`, `com carinho`. E desconfie do que parece medida e não é. `Curto` tem cara de número. Para quem escreve parecer, duas páginas são curtas; para quem lê na fila, quatro linhas já são compridas.",
        },
        {
          k: "tabela",
          caption: "O adjetivo, e onde o dedo pousou",
          head: ["No pedido", "O que a pessoa apontou num texto ruim", "O critério"],
          rows: [
            [
              "Ata objetiva",
              "Três linhas contando quem chegou atrasado",
              "Só decisão, responsável e prazo",
            ],
            [
              "Orientação humana",
              "`O paciente deverá aguardar`, sem dizer quanto",
              "Diz o tempo de espera e quem avisar",
            ],
            ["Proposta robusta", "Nada, ninguém soube apontar", "Apagar a palavra"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-o-dedo-nao-pousa",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Onde o dedo não pousa",
            prompt:
              "Um restaurante pediu a descrição de um prato para o cardápio. Marque as linhas em que duas pessoas da cozinha dariam respostas diferentes ao conferir.",
            lang: "texto",
            code: "Escreva a descrição da moqueca para o cardápio.\nNo máximo 30 palavras.\nUse uma linguagem envolvente.\nDiga se leva camarão.\nCite o acompanhamento: arroz e pirão.\nCapriche no toque sofisticado.\nNão use a palavra delicioso.\nDeixe bem apetitoso, mas sem exagerar.",
            lines: [3, 6, 8],
            hints: [
              "Para cada linha, imagine os dois com a descrição pronta na mão. Dá para responder sim ou não sem conversar?",
              "Proibir uma palavra é fácil de conferir, mesmo que a palavra seja um adjetivo. Procure as três linhas que pedem uma sensação.",
            ],
            explain:
              "A linha 7 engana: fala de `delicioso`, que é adjetivo, e se confere com a busca do editor. O problema nunca foi a palavra. É não haver o que apontar. As linhas 3, 6 e 8 podem virar uma só: `diga o que se sente primeiro na boca`.",
          },
        },
      ],
    },
    {
      id: "contar-e-achar",
      title: "Contar e achar",
      covers: [
        "pc-criterio-que-da-para-conferir--contar",
        "pc-criterio-que-da-para-conferir--achar",
      ],
      blocks: [
        {
          k: "texto",
          text: "O dedo pousou. Agora escreva o critério de um jeito que não precise de você para funcionar. O mais simples é o que se conta: até 120 palavras, três opções, uma ação por parágrafo. Quem confere é o contador do editor de texto, e contador não tem opinião.",
        },
        {
          k: "tabela",
          caption: "Dá para contar mais do que palavras",
          head: ["Trabalho", "O que contar", "O que isso evita"],
          rows: [
            [
              "Ata de reunião",
              "Uma decisão por linha",
              "Duas decisões na mesma frase, e uma delas esquecida",
            ],
            [
              "Relatório de vendas",
              "No máximo um número por frase",
              "O leitor perder qual número é de quê",
            ],
            ["Roteiro de ligação", "Até três perguntas ao cliente", "A pessoa desligar na quinta"],
          ],
        },
        {
          k: "texto",
          text: "O segundo é o que se acha. `Traz o número do protocolo.` `Diz quem responde e até quando.` `A decisão está na primeira frase.` Está ou não está, e dez segundos resolvem. Também vale pelo avesso: `não contém em breve nem o mais rápido possível`. Essas duas expressões parecem prazo, soam bem e deixam a pessoa esperando sem saber até que dia.",
        },
        {
          k: "texto",
          text: "Repare que achar pode incluir o lugar. `Traz o prazo` aceita um prazo perdido no último parágrafo. `Traz o prazo na primeira frase` não aceita. Se a sua equipe vive perguntando algo que estava escrito, o que falta no critério é o endereço.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-apelido-ao-criterio",
            kind: "associar",
            level: "aquecimento",
            title: "Do apelido ao critério",
            prompt:
              "Quatro equipes disseram o que quiseram dizer com o adjetivo do pedido. Ligue cada adjetivo ao critério que ele virou.",
            pairs: [
              {
                left: "Ágil, no recado da oficina mecânica",
                right: "O valor e o dia da retirada estão na primeira linha",
              },
              {
                left: "Transparente, no contrato da academia",
                right: "A multa aparece em número, junto do mês em que vale",
              },
              {
                left: "Acessível, no folheto do posto de saúde",
                right: "Nenhum termo da lista que a enfermeira fez",
              },
              {
                left: "Respeitoso, no aviso de atraso da escola",
                right: "Não diz de quem é a culpa nem usa ponto de exclamação",
              },
            ],
            hints: [
              "Pergunte de quem é a queixa que cada critério evita: quem tem pressa, quem se sentiu enganado, quem não entendeu, quem levou bronca.",
              "Dois falam de dinheiro. Num deles o que importa é onde a informação está, e no outro é ela existir.",
            ],
            explain:
              "Outra oficina daria a `ágil` outro critério, e tudo bem. O critério não sai do dicionário, sai do que já deu errado ali. Por isso, antes de escrever o seu, lembre a última resposta que você devolveu.",
          },
        },
        {
          k: "texto",
          text: "Um critério só presta se separar. Precisa aceitar um texto que você aprovou e barrar um que você devolveu. Se aceita os dois, não mede nada. Se barra os dois, você não descreveu o que queria. Guarde sempre um exemplar de cada, porque é com eles que se testa a régua.",
        },
        {
          k: "texto",
          text: "Faça isso agora com seis adjetivos do mural. O corretor do exercício é um programa pequeno, que só entende estes quatro jeitos de escrever um critério:",
        },
        {
          k: "tabela",
          caption: "Os quatro jeitos que o programa entende",
          head: ["Escreva", "Ele confere"],
          rows: [
            ["`até 90 palavras`", "O tamanho do texto inteiro"],
            ["`frases de até 20 palavras`", "O tamanho de cada frase"],
            ["`tem: protocolo`", "Se o trecho aparece"],
            [
              "`não tem: talvez; quem sabe`",
              "Se nenhum dos trechos aparece. Separe com ponto e vírgula",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "seis-adjetivos",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Seis adjetivos, seis réguas",
            prompt:
              "Rode uma vez. Aparecem duas respostas que a coordenadora aprovou e, para cada adjetivo, uma que ela devolveu e que só falha naquilo. Troque o texto à direita de cada adjetivo por um critério que aceite as duas aprovadas e barre a devolvida:\n- `concisa` se conta no texto inteiro;\n- `clara` se conta frase a frase;\n- as outras quatro se acham, com `tem:` ou `não tem:`.\nMexa só no que está entre aspas depois dos dois-pontos.",
            setup: TROCAS,
            starter:
              'CRITERIOS = {\n    "concisa": "curta",\n    "clara": "fácil de entender",\n    "completa": "com tudo o que importa",\n    "firme": "sem enrolar no prazo",\n    "simples": "sem palavra difícil",\n    "acolhedora": "simpática",\n}\n\ntestar(CRITERIOS)\n',
            solution:
              'CRITERIOS = {\n    "concisa": "até 25 palavras",\n    "clara": "frases de até 12 palavras",\n    "completa": "tem: ramal 14",\n    "firme": "não tem: em breve",\n    "simples": "não tem: exemplar; extraviado",\n    "acolhedora": "não tem: descuido",\n}\n\ntestar(CRITERIOS)\n',
            tests: [
              {
                name: "concisa: um limite para o texto inteiro",
                hint: "Compare o número de palavras das aprovadas com o da devolvida. Qualquer limite entre os dois serve.",
                expr: '_serve(CRITERIOS, "concisa")',
                expect: "certo",
              },
              {
                name: "clara: um limite para cada frase",
                hint: "A devolvida disse tudo num fôlego só. Veja o tamanho da maior frase de cada uma.",
                expr: '_serve(CRITERIOS, "clara")',
                expect: "certo",
              },
              {
                name: "completa: o que as aprovadas têm e ela não",
                hint: "`Fale com a gente` por onde?",
                expr: '_serve(CRITERIOS, "completa")',
                expect: "certo",
              },
              {
                name: "firme: o prazo que não é prazo",
                hint: "Procure na devolvida a expressão que ocupou o lugar da data.",
                expr: '_serve(CRITERIOS, "firme")',
                expect: "certo",
              },
              {
                name: "simples: as palavras que ninguém fala no balcão",
                hint: "São duas, na primeira frase da devolvida.",
                expr: '_serve(CRITERIOS, "simples")',
                expect: "certo",
              },
              {
                name: "acolhedora: a bronca",
                hint: "Ponha o dedo na palavra que aponta um culpado.",
                expr: '_serve(CRITERIOS, "acolhedora")',
                expect: "certo",
              },
            ],
            hints: [
              "Faça um adjetivo por vez e rode. Embaixo de cada um aparece se ele separa a boa da ruim.",
              "Copie da tela o trecho exato que incomoda na devolvida e ponha depois de `não tem:`. Em `completa` é o contrário: copie das aprovadas.",
              "`até 25 palavras`, `frases de até 12 palavras`, `tem: ramal`, `não tem: em breve`. As duas últimas seguem o mesmo jeito.",
            ],
            explain:
              "`Não tem: descuido` parece pouco para uma palavra bonita como `acolhedora`, e é. Amanhã alguém escreve `por falta de atenção sua`, e ela passa. Quando acontecer, acrescente a expressão à lista. Uma régua pequena que cresce com os casos vale mais que uma palavra grande que cada um lê do seu jeito.",
          },
        },
      ],
    },
    {
      id: "lado-a-lado",
      title: "Lado a lado",
      covers: ["pc-criterio-que-da-para-conferir--comparar"],
      blocks: [
        {
          k: "texto",
          text: "Sobra o que não se conta nem se acha. Quão formal é uma carta? Aqui a saída é a comparação: `tão formal quanto esta, que o diretor assinou em março`, com a carta colada embaixo. Agora existe uma peça ao lado, e a pergunta muda. Em vez de `está formal?`, você pergunta a um colega qual das duas é mais formal.",
        },
        {
          k: "texto",
          text: "Sem a peça, volta a ser adjetivo. `No nível das cartas da diretoria` não ajuda quem nunca viu uma. E diga em que comparar, senão o modelo copia também o assunto: `imite o tratamento e o fechamento; os dados são os de baixo`.",
        },
        {
          k: "tabela",
          caption: "Três comparações, cada uma com a sua peça",
          head: ["O adjetivo", "A peça colada ao lado", "A pergunta para o colega"],
          rows: [
            ["Formal", "A carta que o diretor assinou", "Qual das duas é mais formal?"],
            ["Didático", "A explicação que a turma entendeu", "Qual você entendeu mais rápido?"],
            [
              "Acolhedor",
              "Uma resposta que recebeu agradecimento",
              "Qual você preferiria receber?",
            ],
          ],
        },
        {
          k: "texto",
          text: "Faça a pergunta sem contar qual texto é o novo. Quem sabe que está avaliando o assistente procura defeito nele, ou quer agradar você. Se o colega fica em dúvida entre os dois, melhor ainda: a resposta nova chegou aonde devia.",
        },
        {
          k: "pense",
          question:
            "Você quer que o convite da festa junina seja `animado como o do ano passado`. Cola o convite antigo e pede. O que mais precisa estar no pedido?",
          answer:
            "O que imitar e o que não imitar. O jeito de chamar as pessoas, sim. A data, o preço da ficha e o nome da banda são do ano passado, e um deles pode reaparecer com cara de novo. Uma linha resolve: `do convite antigo, aproveite só o tom e o tamanho`.",
        },
      ],
    },
    {
      id: "piso-e-teto",
      title: "Piso, teto e balança torta",
      covers: [
        "pc-criterio-que-da-para-conferir--piso-e-teto",
        "pc-criterio-que-da-para-conferir--o-que-sai-aproximado",
      ],
      blocks: [
        {
          k: "texto",
          text: "Número sozinho puxa para um lado só. Com teto e sem piso, `até 80 palavras`, o texto pode chegar com 20, sem o endereço. Com piso e sem teto, `pelo menos 80`, vem recheio. Combine os dois e diga o que não pode faltar: `entre 60 e 80 palavras, com prazo, local e documento`. Se algo tiver de sair, quem sai é a saudação.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-menor-teto",
            kind: "numero",
            level: "pratica",
            title: "O menor teto possível",
            prompt:
              "Um laboratório quer encurtar a mensagem de preparo do exame. Tadeu contou as palavras de cada parte da mensagem atual:\n- saudação: 9\n- jejum: 14\n- horário e endereço: 17\n- documento a levar: 11\n- elogio à equipe: 22\nJejum, horário com endereço e documento não podem faltar. Qual é o menor limite de palavras que não obriga ninguém a cortar uma dessas três partes?",
            answer: 42,
            tolerance: 0,
            unit: "palavras",
            hints: [
              "Some só as partes que não podem faltar. A saudação e o elogio ficam fora da conta.",
              "14 mais 17 mais 11.",
            ],
            explain:
              "Abaixo de 42, o pedido manda cortar algo essencial, e quem escolhe o quê é o modelo. Dá para dizer o mesmo com menos palavras, claro. Só que aí o trabalho é reescrever as três partes, e isso se pede com essas palavras. Entre 42 e 55 já sobra espaço para um bom-dia.",
          },
        },
        {
          k: "texto",
          text: "E não peça número exato. O modelo escreve em pedaços de palavra, um depois do outro, sem um contador rodando ao lado, então `exatamente 60` vira uma estimativa. Pesquisadores do Google montaram em 2023 uma prova com 25 tipos de instrução que um programa consegue conferir, como número de palavras, de parágrafos ou de vezes que um termo aparece. O melhor dos dois modelos testados cumpriu cerca de 84% das instruções. De lá para cá os modelos mudaram, e conferir continua sendo de graça.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "seis-a-mais",
            kind: "quiz",
            level: "pratica",
            title: "Pediu sessenta, vieram sessenta e seis",
            prompt:
              "O campo do formulário aceita 60 palavras e recusa a seguinte. Você pediu `exatamente 60` e vieram 66. O texto está bom. O que fazer?",
            options: [
              {
                text: "Repetir o pedido com `exatamente` em maiúsculas até que o número saia certo.",
                correct: false,
                feedback:
                  "Cada rodada é uma estimativa nova. Pode acertar por acaso, e o texto bom que você já tinha vira outro.",
              },
              {
                text: "Perguntar ao assistente quantas palavras o texto tem e pedir que ele acerte.",
                correct: false,
                feedback:
                  "A contagem dele também é uma estimativa. Quem conta de verdade é o editor, no canto da tela.",
              },
              {
                text: "Cortar você mesmo as seis palavras e, da próxima vez, pedir de 45 a 55.",
                correct: true,
                feedback:
                  "O texto já serve, e seis palavras saem em um minuto. A faixa deixa folga para o erro dele antes do limite do campo.",
              },
              {
                text: "Dividir o texto em dois campos, porque um modelo não consegue obedecer a limite.",
                correct: false,
                feedback:
                  "Ele obedece a limite de forma aproximada, o que basta para uma faixa. O campo é que é rígido.",
              },
            ],
            hints: [
              "O que é rígido aqui, o campo ou o seu gosto? E quem conta sem errar?",
              "Uma faixa que termina antes do limite aguenta um erro para cima.",
            ],
            explain:
              "Pergunte sempre se o número importa. No formulário, importa, e quem garante é o contador. Se 60 era só um jeito de dizer curto, 66 já estava bom, e a exigência estaria melhor em outra coisa, como o prazo na primeira frase.",
          },
        },
      ],
    },
    {
      id: "a-regua-que-fabrica",
      title: "A régua que fabrica",
      covers: ["pc-criterio-que-da-para-conferir--criterio-que-faz-inventar"],
      blocks: [
        {
          k: "texto",
          text: "Existe um critério perfeito de conferir e perigoso de pedir. `Aponte cinco falhas neste contrato.` O contrato tem duas. O modelo entrega cinco, porque a conta foi pedida, e as três últimas são fabricadas com o mesmo tom das primeiras. Você confere, encontra cinco, e o item passa.",
        },
        {
          k: "tabela",
          caption: "A exigência, o que ela fabrica e o conserto",
          head: ["No pedido", "O que pode voltar", "Troque por"],
          rows: [
            [
              "Cite três estudos",
              "Um estudo que não existe",
              "Cite os estudos do material, até três",
            ],
            [
              "Preencha todos os campos da ficha",
              "Um telefone inventado",
              "Campo sem dado no material: escreva `não consta`",
            ],
            [
              "Dê um exemplo real para cada item",
              "Um caso com nome e cidade de ninguém",
              "Use só os casos colados abaixo",
            ],
          ],
        },
        {
          k: "texto",
          text: "O defeito está na quantidade obrigatória de algo que talvez não exista. Troque por `até cinco; se houver menos, diga quantas encontrou`. O teto continua lá, para não vir uma lista de trinta, e o vazio ganhou uma resposta honesta. Quando a quantidade depende de você, como três opções de título, pode exigir à vontade: título se inventa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-conta-que-fabrica",
            kind: "achar-linha",
            level: "pratica",
            title: "Que linha fabrica resposta?",
            prompt:
              "Uma associação de moradores pediu ajuda com as respostas de uma pesquisa e colou os 40 formulários. Marque as linhas que obrigam o assistente a completar com algo que pode não estar neles.",
            lang: "texto",
            code: "Leia as respostas coladas abaixo.\nListe as queixas que mais se repetem, no máximo três, com a contagem de cada uma.\nCopie duas frases de moradores para cada queixa.\nDê cinco sugestões de título para o cartaz.\nExplique por que os jovens não participaram.\nEscreva no máximo uma página.\nCite até quatro elogios; se houver menos, diga quantos achou.\nInforme a porcentagem de moradores satisfeitos em cada rua.",
            lines: [3, 5, 8],
            hints: [
              "Para cada linha, pergunte: e se os formulários não trouxerem isso? O pedido aceita um `não achei`?",
              "Título se cria, e contar o que está escrito também não inventa nada. Fique com a frase de morador, com o motivo e com a porcentagem.",
            ],
            explain:
              "Uma das queixas pode ter só uma frase aproveitável, e a segunda sairia fabricada, entre aspas, na boca de um vizinho. Ninguém perguntou aos jovens por que não vieram. E o formulário talvez nem pergunte a rua. As três linhas se salvam com o mesmo remendo: diga o que escrever quando não houver.",
          },
        },
      ],
    },
    {
      id: "cinco-itens",
      title: "Pronto em cinco itens",
      covers: ["pc-criterio-que-da-para-conferir--pronto-em-cinco"],
      blocks: [
        {
          k: "texto",
          text: "Depois de aprender a fazer régua, dá vontade de medir tudo. A lista cresce para vinte itens, e na terça-feira cheia ninguém confere vinte. A pessoa passa o olho, marca tudo, e o item que evitaria o processo estava na linha 14. Fique com cinco, no máximo, do que causa mais dano ao que causa menos. Se a pressa cortar a conferência no meio, corta o que importa menos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-que-doi-mais",
            kind: "ordenar",
            level: "pratica",
            title: "Do que dói mais ao que dói menos",
            prompt:
              "Uma clínica conta o que aconteceu cada vez que um lembrete de exame saiu com um defeito. Ponha as conferências em ordem, da que evita o dano maior para a que evita o menor.",
            items: [
              "O remédio a suspender está certo: errado, o paciente corre risco",
              "O jejum está escrito: sem ele, o exame é perdido e remarcado",
              "O endereço está completo: sem ele, a pessoa chega atrasada",
              "O nome está sem erro de letra: com erro, alguém se chateia",
              "Não há ponto de exclamação: com ele, só a gerente repara",
            ],
            hints: [
              "Leia o fim de cada linha, depois dos dois-pontos. É ali que está o dano.",
              "Risco para o corpo vem antes de exame perdido, e exame perdido vem antes de atraso.",
            ],
            explain:
              "O ponto de exclamação é o defeito mais fácil de ver, e por isso costuma ser o primeiro que alguém comenta. A ordem por dano corrige essa tentação. Se você só tiver tempo para dois itens, já sabe quais são.",
          },
        },
        {
          k: "texto",
          text: "Ao lado de cada item, escreva quem confere e com quê. Item sem dono é conferido por todos, ou seja, por ninguém. E `com quê` mostra se a régua existe mesmo: se não houver contador, busca, planilha ou colega que responda, sobrou um adjetivo na lista.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-confere-e-com-que",
            kind: "lacunas",
            level: "pratica",
            title: "Quem confere, e com quê",
            prompt:
              "A ficha de pronto do boletim da escola está sem a ferramenta. Complete com `busca`, `contador`, `planilha` e `colega`, uma vez cada.",
            lang: "texto",
            template:
              "ITEM                                         QUEM      COM QUÊ\nEntre 200 e 250 palavras                     Lia       {{1}} do editor\nNenhum nome de aluno                         Lia       {{2}} pela lista de chamada\nO total arrecadado bate com as barracas      Jonas     {{3}} da festa\nTão formal quanto o boletim de março         Jonas     {{4}} lendo os dois",
            blanks: [
              { accept: ["contador"], ignoreCase: true },
              { accept: ["busca"], ignoreCase: true },
              { accept: ["planilha"], ignoreCase: true },
              { accept: ["colega"], ignoreCase: true },
            ],
            hints: [
              "Um item se conta, um se acha, um se soma e um se compara.",
              "Comparar dois textos pede olhos. Somar barracas, não.",
            ],
            explain:
              "Três dos quatro itens nem precisam de gente opinando. Sobra atenção humana para o quarto, que é onde ela faz falta. Uma boa lista de pronto economiza justamente isso.",
          },
        },
        {
          k: "texto",
          text: "A prova final da lista é humana. Dê seis textos a duas pessoas, três que você aprovaria e três que devolveria, e peça que cada uma marque os cinco itens sem conversar com a outra. Onde as marcas coincidem, a régua funciona. Onde discordam, nenhuma das duas está errada: o item ainda tem um adjetivo escondido, e é ele que você reescreve.",
        },
        {
          k: "pense",
          question:
            "Rosa e Tadeu conferiram seis textos e só discordaram no item `diz o próximo passo`. Num dos textos está escrito `procure a coordenação`. O que fazer com o item?",
          answer:
            "Perguntar a cada um o que procurou. Rosa aceitou porque há um passo. Tadeu recusou porque não diz onde nem quando. Os dois leram direito, e o item é que ficou largo. Ele vira `diz o próximo passo, com lugar e horário`, e os seis textos passam de novo pela conferência.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Ponha a lista no pedido",
          text: "Os cinco itens servem duas vezes. Escritos no fim do pedido, dizem ao modelo onde mirar. Na sua mesa, servem para conferir o que voltou. E quando algo falhar, a sua correção já vem pronta: `falta o item 2, o dia e a hora`, no lugar de `mais capricho`.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-lista-de-pronto",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A lista de pronto",
    prompt:
      "A biblioteca responde a quem se inscreveu na oficina. Há oito respostas guardadas: três boas e cinco devolvidas. Monte em `PRONTO` uma lista de até cinco itens que deixe passar as três boas e barre as cinco ruins. Os candidatos:\n1. é clara e profissional\n2. diz o dia e a hora\n3. tem entre 15 e 50 palavras\n4. a primeira frase diz se a vaga saiu\n5. diz que documento trazer\n6. tem exatamente 30 palavras\n7. não promete nada para em breve\n8. começa com Prezada ou Prezado\n9. dá três motivos para participar\n10. está em português\n11. diz o ramal para dúvidas\nRode para ler as respostas e ver o que cada item barrou. Mexa só nos números entre colchetes.",
    setup: PRONTO,
    starter: "PRONTO = [1, 8, 10]\n\nconferir(PRONTO)\n",
    solution: "PRONTO = [4, 2, 5, 7, 3]\n\nconferir(PRONTO)\n",
    tests: [
      {
        name: "são até cinco itens, sem repetição",
        hint: "Escreva como `[2, 9, 6]`: números de 1 a 11, separados por vírgula.",
        expr: "_lista(PRONTO)",
        expect: "certo",
      },
      {
        name: "duas pessoas conferem e concordam",
        hint: "Há um item em que o dedo não pousa em lugar nenhum.",
        expr: "_concordam(PRONTO)",
        expect: "certo",
      },
      {
        name: "as três boas passam",
        hint: "Veja qual item barrou uma boa. Ele pede algo que nenhum leitor precisa.",
        expr: "_boas_passam(PRONTO)",
        expect: "certo",
      },
      {
        name: "as cinco ruins são barradas",
        hint: "Leia a que passou e ponha o dedo no defeito. Depois procure o candidato que fala dele.",
        expr: "_ruins_caem(PRONTO)",
        expect: "certo",
      },
    ],
    hints: [
      "Leia só as ruins, de D a H, e escreva num papel o defeito de cada uma. São cinco defeitos diferentes.",
      "Item que não barra nenhuma ruim ocupa lugar à toa. O 10 e o 11 são assim, nesta pilha.",
      "A resposta D não tem dia, a E é comprida, a F esconde a notícia no fim, a G esquece o documento e a H promete para depois.",
    ],
    explain:
      "O item 11 é bom e ficou de fora: todas as oito já traziam o ramal. Se um dia uma resposta sair sem ele, ele entra e outro sai. Para fechar, tente enganar a própria lista: escreva uma resposta que cumpra os cinco itens e seja inútil, como uma que confirma a vaga na oficina errada. O item que faltou para barrá-la talvez valha mais que um dos cinco.",
  },
  recap: [
    "Adjetivo é apelido. Ponha o dedo no lugar em que um texto ruim falha e escreva o que achou.",
    "Critério se conta, se acha ou se compara com uma peça colada ao lado.",
    "Teste a régua com um texto aprovado e um devolvido. Se não separa os dois, ela não mede.",
    "Dê faixa em vez de número exato, diga o que não pode faltar e deixe a contagem com o editor.",
    "Quantidade obrigatória do que talvez não exista fabrica resposta. Escreva `até`, e o que dizer se houver menos.",
    "Cinco itens no máximo, do maior dano ao menor, com quem confere e com quê.",
  ],
};
