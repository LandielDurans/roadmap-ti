import type { Lesson } from "@/domain/lesson";
import { LITERAL } from "../literal";

// Três pedidos para o mesmo fato. A correção fala em frase comum: "certo" ou o que falta.
const TRES = `${LITERAL}

import re as _re


class _Fala(str):
    __repr__ = str.__str__


# Aceita a data e a hora escritas de outro jeito: 6 de abril, 06/04, "do dia 6 ao dia 11 de abril", 10:00.
_DATA = r"\\b(0?6|seis)(/0?4| de abril)? (a|ao|até|e)( o)?( dia)? (11|onze)(/0?4| de abril)"
_RECADO = {
    "devolução": (r"devol", r"caixa"),
    "oficina": (r"oficina", r"\\b(10 ?(h|:00)|dez (horas|da manh))"),
    "entrada da equipe": (r"lateral",),
}


def _acha(padrao, texto):
    return _re.search(padrao, " ".join(texto.split()), _re.IGNORECASE) is not None


def _dentro(pedido):
    return " ".join(ler_pedido(pedido)["material"])


def _quem(pedido, leitor, uso):
    campos = ler_pedido(pedido)["campos"]
    for nome, rotulo, certo in (("leitor", "Leitor", leitor), ("uso", "Uso", uso)):
        if nome not in campos:
            return _Fala(f"falta a linha {rotulo}, ou ela usa uma palavra fora da tabela")
        if campos[nome] != certo:
            return _Fala(f"a linha {rotulo} está dizendo: {campos[nome]}")
    return _Fala("certo")


def _data(*pedidos):
    for nome, pedido in zip(("da porta", "do grupo", "da equipe"), pedidos):
        if _acha(_DATA, _dentro(pedido)):
            continue
        if _acha(_DATA, pedido):
            return _Fala(f"no {nome}, a data está fora do material: ponha entre <material> e </material>")
        return _Fala(f"o {nome} ficou sem a data")
    return _Fala("certo")


def _recado(pedido, seu):
    material = _dentro(pedido)
    if not all(_acha(p, material) for p in _RECADO[seu]):
        if all(_acha(p, pedido) for p in _RECADO[seu]):
            return _Fala(f"o recado está fora do material: {seu}. Ponha entre <material> e </material>")
        return _Fala(f"este leitor ficou sem o recado dele: {seu}")
    sobra = [nome for nome, padroes in _RECADO.items() if nome != seu and any(_acha(p, material) for p in padroes)]
    return _Fala("sobrou recado de outra pessoa: " + ", ".join(sobra) if sobra else "certo")


def _firme(*pedidos):
    for nome, pedido in zip(("da porta", "do grupo", "da equipe"), pedidos):
        for semente in range(1, 11):
            r = responder(pedido, None, semente)
            if r["ignorou"]:
                return _Fala(f"no {nome}, ele não entendeu: " + r["ignorou"][0])
            if r["conflitos"]:
                return _Fala(f"no {nome}, duas linhas brigam: " + " | ".join(r["conflitos"][0]))
            if r["chutou"]:
                return _Fala(f"no {nome}, ele ainda chutou: " + ", ".join(r["chutou"]))
            # A abertura pode cair: com a data por extenso, ela é a primeira a passar do limite do cartaz.
            fora = [p for p in r["perdeu"] if p != "a abertura para o leitor"]
            if fora:
                return _Fala(f"no {nome}, não coube: " + " / ".join(fora))
    return _Fala("certo")


def lado_a_lado(porta, grupo, equipe):
    for nome, pedido in (("NA PORTA", porta), ("NO GRUPO DOS PAIS", grupo), ("NO E-MAIL DA EQUIPE", equipe)):
        print("=== " + nome)
        mostrar(pedido)
        print()
`;

const RADIO = `import re as _re


class _Fala(str):
    __repr__ = str.__str__


def _frases(fala):
    return [f for f in _re.split(r"(?<=[.!?])\\s+", " ".join(fala.split())) if f]


def _tem(texto, padrao):
    return _re.search(padrao, texto, _re.IGNORECASE) is not None


def _periodo(frase):
    return _tem(frase, r"\\b(0?6|seis)\\b") and _tem(frase, r"\\b(11|onze)\\b")


def _parenteses(fala):
    return _Fala("ainda há parênteses, e ninguém ouve um parêntese" if _tem(fala, r"[()\\[\\]]") else "certo")


def _folego(fala):
    for f in _frases(fala):
        if len(f.split()) > 15:
            return _Fala(f"{len(f.split())} palavras sem ponto: {f[:40]}...")
    return _Fala("certo")


def _sigla(fala):
    return _Fala("SMC continua lá, e quem ouve não sabe o que é" if _tem(fala, r"\\bS\\.?M\\.?C\\b") else "certo")


def _numeros(fala):
    if _tem(fala, r"1[. ]?987|oitenta e sete"):
        return _Fala("o número exato de livros ainda está lá: arredonde ou corte")
    if "/" in fala:
        return _Fala("há uma barra na data: escreva o mês com letras")
    return _Fala("certo" if _tem(fala, r"\\babril\\b") else "ninguém disse o mês")


def _duas_vezes(fala):
    onde = [i for i, f in enumerate(_frases(fala)) if _periodo(f)]
    if len(onde) < 2:
        return _Fala(f"o período inteiro, de 6 a 11, aparece em {len(onde)} frase" + ("s" if len(onde) != 1 else ""))
    return _Fala("certo" if onde[-1] == len(_frases(fala)) - 1 else "a última frase não repete o período")


def _recados(fala):
    for nome, padrao in (("que a biblioteca fecha", r"\\bfech|\\bn[ãa]o (vai |vamos )?(abr|funcion|atend)|sem (atendimento|expediente)"), ("o telhado", r"telhado"),
                         ("a devolução", r"\\b(devol|entreg|receb|deix|ponha|pôr|coloq|coloc|deposit)"), ("a caixa da entrada", r"\\bcaixa")):
        if not _tem(fala, padrao):
            return _Fala(f"sumiu do texto: {nome}")
    return _Fala("certo")


def ouvir(fala):
    for f in _frases(fala):
        print(f"{len(f.split()):>3} palavras | {f}")
    print("---")
    avisos = [v for v in (_parenteses(fala), _folego(fala), _sigla(fala), _numeros(fala), _duas_vezes(fala), _recados(fala)) if v != "certo"]
    print("\\n".join("Tropeço: " + a for a in avisos) or "Pode gravar.")
`;

export const lesson: Lesson = {
  topicId: "pc-leitor-e-uso",
  opening:
    "A Biblioteca do Largo ia fechar uma semana para trocar o telhado. Tadeu escreveu um aviso caprichado, de doze linhas, e o usou em três lugares: na porta, no grupo dos pais e no e-mail da equipe. Na segunda-feira, uma senhora puxava a porta trancada com um livro debaixo do braço e o aviso a um palmo do rosto. No grupo, alguém perguntou se a oficina de sábado estava de pé. Duas colegas esperavam na calçada para entrar. As três respostas estavam no aviso. Por que ninguém achou a sua?",
  goal: "No fim você descreve um leitor por traços que mudam o texto, diz onde ele lê e o que faz depois, e entrega o mesmo fato a leitores diferentes sem mexer na data.",
  chapters: [
    {
      id: "tres-tracos",
      title: "Três traços de uma pessoa",
      covers: ["pc-leitor-e-uso--sabe-teme-tem"],
      blocks: [
        {
          k: "texto",
          text: "O aviso não tinha nenhuma informação errada. Só que Tadeu escreveu sobre o telhado, e cada leitor queria saber de outra coisa: onde deixar o livro, para onde levar a criança, por qual porta entrar. As respostas estavam nas linhas 3, 7 e 10. Quem lê com pressa não procura. Vai até onde a paciência dura, e a da calçada durou uma linha e meia.",
        },
        {
          k: "texto",
          text: "Um assistente faz igual quando o pedido não conta quem lê. Escreve um texto correto, para ninguém em particular. `Para o público geral` ajuda pouco, porque junta quem vem todo dia e quem nunca entrou. Escolha uma pessoa, de preferência a que mais perde se não entender, e conte três coisas dela: o que já sabe, o que teme e o que tem na mão na hora de ler.",
        },
        {
          k: "comparacao",
          left: {
            title: "Um rótulo",
            verdict: "evite",
            text: "Escreva para leigos, em linguagem simples.",
          },
          right: {
            title: "Uma pessoa",
            verdict: "prefira",
            text: "Quem lê alugou o primeiro apartamento, nunca viu uma conta de condomínio e acha que cobraram duas vezes. Está com o boleto na mão.",
          },
        },
        {
          k: "texto",
          text: "Cada traço presta um serviço. O que ela sabe diz o que pode ficar sem explicação. O que ela teme diz por onde começar: enquanto o medo não é respondido, o resto passa em branco. E o que ela tem na mão diz para onde apontar. Se é o boleto, o texto pode falar em `a segunda linha do boleto`, e o dedo dela vai até lá.",
        },
        {
          k: "tabela",
          caption: "Três pessoas, e o que o texto ganha por conhecê-las",
          head: ["Quem lê", "O que muda no texto"],
          rows: [
            [
              "Paciente com exame amanhã. Já foi à clínica, teme ter comido fora da hora",
              "Abre pelo jejum e dispensa o mapa",
            ],
            [
              "Cozinheiro que recebe a receita nova com a mão suja de massa",
              "Um passo por linha, em letra que se lê do balcão",
            ],
            [
              "Dona de loja que já levou multa e desconfia de carta da prefeitura",
              "A primeira frase diz que aquilo é um convite",
            ],
          ],
        },
        {
          k: "texto",
          text: "Idade e escolaridade ficaram fora da tabela de propósito. `Para idosos` costuma trazer diminutivo, e `para jovens`, gíria. Escreva o efeito que você tinha em mente: lê com letra grande, nunca preencheu este formulário, vai ler em voz alta para outra pessoa. Isso o modelo sabe usar, e ninguém é tratado como incapaz.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-traco-um-servico",
            kind: "associar",
            level: "aquecimento",
            title: "Cada traço, uma decisão",
            prompt:
              "Uma clínica veterinária vai escrever a quem traz o cachorro para operar. Ligue o que se sabe da pessoa à decisão que isso provoca no texto.",
            pairs: [
              {
                left: "Já veio aqui três vezes",
                right: "Deixar de fora o mapa e o estacionamento",
              },
              {
                left: "Tem medo de que o bicho não acorde",
                right: "Abrir contando quem vigia a anestesia",
              },
              {
                left: "Está com a receita da última consulta",
                right: "Chamar o remédio pelo nome escrito no papel",
              },
              {
                left: "Nunca assinou um termo de autorização",
                right: "Mostrar o que a assinatura permite fazer",
              },
              {
                left: "Vai ler em voz alta para a mãe",
                right: "Trocar as abreviações por palavras inteiras",
              },
            ],
            hints: [
              "Separe os traços: um fala do que ela sabe, outro do que teme, outro do que tem na mão.",
              "Dois falam de papel. Num ela já conhece a folha e pode ser levada até a linha certa. No outro ela nunca viu a folha e precisa saber o que é.",
            ],
            explain:
              "Nenhuma dessas decisões está escrita na informação sobre o cachorro. Elas saem da pessoa. Por isso não adianta mandar mais dados da cirurgia ao assistente e esperar que o texto melhore para ela.",
          },
        },
      ],
    },
    {
      id: "o-gesto-depois",
      title: "O que ela faz quando termina",
      covers: ["pc-leitor-e-uso--acao-depois"],
      blocks: [
        {
          k: "texto",
          text: "Depois de ler, a pessoa assina, telefona, aparece, aprova ou só fica sabendo. Descubra qual dessas, porque o texto se arruma em volta dela: o gesto na frente, o prazo ao lado, o resto depois. Para os pais, o gesto era levar a criança a outro endereço no sábado. No aviso do Tadeu, ele vinha depois do nome da empresa que faz telhados.",
        },
        {
          k: "tabela",
          caption: "A ação, e o que ela puxa para a frente",
          head: ["Depois de ler, a pessoa…", "Precisa encontrar primeiro"],
          rows: [
            ["Assina e devolve", "A linha da assinatura e o dia da entrega"],
            ["Telefona", "O número, o horário e o que ter em mãos"],
            ["Aprova ou recusa", "O que está sendo pedido, o custo e até quando decidir"],
            ["Fica sabendo", "O que muda para ela, em uma linha"],
          ],
        },
        {
          k: "texto",
          text: "Escreva a ação no pedido com verbo e prazo, como `decidir até quinta se manda a criança`. E aproveite para fazer uma pergunta incômoda: se ninguém muda nada depois de ler, por que mandar? Às vezes há motivo, como deixar registrado que todos foram avisados. Às vezes não há, e duzentas pessoas ganham dois minutos cada uma.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-gesto-na-frente",
            kind: "ordenar",
            level: "aquecimento",
            title: "O gesto na frente",
            prompt:
              "A escola precisa que a família assine a autorização do passeio. Ponha as frases nesta ordem:\n1. o que a família tem de fazer, e até quando;\n2. o que acontece se não fizer;\n3. quando é o passeio;\n4. o que pôr na mochila;\n5. o que é bom saber e não muda nada.",
            items: [
              "Assine a folha amarela e devolva até quarta, dia 8.",
              "Quem não entregar fica na escola, com outra turma.",
              "A visita ao museu é na sexta, dia 10, das 8h ao meio-dia.",
              "Leve água e boné.",
              "O prédio é de 1962 e tem três andares.",
            ],
            hints: [
              "Duas frases têm data. Uma é a do passeio, a outra é a do papel assinado.",
              "Se a família parar de ler na primeira frase, o que ela precisa ter visto?",
            ],
            explain:
              "Leia de baixo para cima e veja o estrago: a família ficaria sabendo dos três andares antes de saber que precisa assinar. A história do prédio pode até sair. Se ficar, fica no fim, onde não custa nada a quem parou antes.",
          },
        },
      ],
    },
    {
      id: "o-lugar-manda",
      title: "O lugar também manda",
      covers: ["pc-leitor-e-uso--lugar-de-leitura"],
      blocks: [
        {
          k: "texto",
          text: "A mesma pessoa lê de um jeito na calçada e de outro na mesa do trabalho. Conte no pedido onde o texto vai parar, e em que tamanho de tela ou de papel. Sem isso, pode chegar uma tabela de seis colunas numa mensagem de celular, e cada linha dela se quebra em quatro.",
        },
        {
          k: "tabela",
          caption: "O que acontece em cada lugar",
          head: ["Lugar", "Como se lê ali", "O que pedir"],
          rows: [
            ["Cartaz", "Em pé, de longe, de passagem", "Uma ideia só, com o verbo no começo"],
            [
              "E-mail",
              "O assunto e as duas primeiras linhas decidem se alguém abre",
              "O prazo no assunto e a decisão na primeira frase",
            ],
            [
              "Celular",
              "Tela estreita, entre outras vinte mensagens",
              "Nada de tabela larga; uma informação por linha",
            ],
            [
              "Parecer ou relatório",
              "Alguém abre anos depois, sem você por perto",
              "Data, nomes completos e o motivo por escrito",
            ],
          ],
        },
        {
          k: "texto",
          text: "Quanto cabe num cartaz? Dá para medir em vez de palpitar. Fique perto da porta e conte quantos segundos as pessoas olham para ela antes de seguir. Depois leia um texto em voz alta, no seu ritmo, com o relógio na mão. Dois números simples, e o limite do pedido deixa de ser gosto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-cabe-num-olhar",
            kind: "numero",
            level: "pratica",
            title: "O que cabe num olhar",
            prompt:
              "Tadeu fez as duas medidas. Quem passa olha o cartaz por 6 segundos. Lendo em voz alta, ele gastou 24 segundos num texto de 60 palavras. Para caber num olhar, com quantas palavras o cartaz pode ficar, no máximo?",
            answer: 15,
            tolerance: 0,
            unit: "palavras",
            hints: [
              "Descubra primeiro quantas palavras ele lê por segundo.",
              "60 palavras em 24 segundos dão 2,5 por segundo. Agora multiplique pelos segundos do olhar.",
            ],
            explain:
              "2,5 vezes 6 dá 15 palavras. O aviso de doze linhas pedia um minuto de quem oferecia seis segundos. A conta é grosseira, porque ninguém lê cartaz em voz alta, mas já basta para trocar `curto` por um número no pedido.",
          },
        },
        {
          k: "texto",
          text: "Agora refaça o aviso do Tadeu. Quem responde é um leitor de mentira chamado Literal. O Literal cumpre regras escritas e sorteia o resto. Um modelo de verdade entende mais, erra de outro jeito, varia mesmo com pedido completo e muda com a versão. O Literal também só entende linhas no formato `Nome: valor`, com as palavras da tabela abaixo. A um assistente de verdade você conta quem lê com frases comuns, como as do começo da aula.",
        },
        {
          k: "tabela",
          caption: "As linhas que você vai usar com o Literal",
          head: ["Linha", "Valores que ele conhece"],
          rows: [
            ["`Leitor:`", "criança, responsáveis, equipe, público"],
            ["`Uso:`", "cartaz, celular, e-mail"],
            [
              "`<material>` e `</material>`",
              "os fatos, um por linha, entre a etiqueta que abre e a que fecha",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Onde mexer",
          text: 'São três pedidos, e cada um fica entre `"""` e `"""`: as três aspas marcam onde o texto começa e onde termina. Mude só o que está entre elas. `Executar` mostra os três avisos e, abaixo de cada um, o que o Literal cumpriu, o que chutou e o que não coube. `Verificar` corrige.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-lugares",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Um fechamento, três avisos",
            prompt:
              "Os três pedidos começam iguais, com os quatro fatos dentro. Rode uma vez e veja o que o cartaz perdeu. Depois, em cada pedido:\n- troque as duas interrogações por quem lê e onde lê: `PORTA` é para o público, em cartaz; `GRUPO` é para os responsáveis, no celular; `EQUIPE` é para a equipe, por e-mail;\n- deixe no material a data e só o recado daquele leitor, apagando os outros dois.\nQuem chega à porta quer devolver o livro. Os pais querem saber da oficina. A equipe quer saber por onde entra.",
            setup: TRES,
            starter:
              'PORTA = """\nTarefa: avisar\nLeitor: ?\nUso: ?\nTom: neutro\nFormato: lista\nTamanho: até 25 palavras\nNão inclua: emoji\n<material>\nA biblioteca fecha de 6/4 a 11/4 para a troca do telhado.\nA equipe trabalha no salão dos fundos, com entrada pela lateral.\nA oficina de sábado será na escola da praça, às 10h.\nA devolução continua na caixa da entrada.\n</material>\n"""\n\nGRUPO = """\nTarefa: avisar\nLeitor: ?\nUso: ?\nTom: próximo\nFormato: texto corrido\nTamanho: até 40 palavras\nNão inclua: emoji\n<material>\nA biblioteca fecha de 6/4 a 11/4 para a troca do telhado.\nA equipe trabalha no salão dos fundos, com entrada pela lateral.\nA oficina de sábado será na escola da praça, às 10h.\nA devolução continua na caixa da entrada.\n</material>\n"""\n\nEQUIPE = """\nTarefa: avisar\nLeitor: ?\nUso: ?\nTom: neutro\nFormato: texto corrido\nTamanho: até 40 palavras\nNão inclua: emoji\n<material>\nA biblioteca fecha de 6/4 a 11/4 para a troca do telhado.\nA equipe trabalha no salão dos fundos, com entrada pela lateral.\nA oficina de sábado será na escola da praça, às 10h.\nA devolução continua na caixa da entrada.\n</material>\n"""\n\nlado_a_lado(PORTA, GRUPO, EQUIPE)\n',
            solution:
              'PORTA = """\nTarefa: avisar\nLeitor: público\nUso: cartaz\nTom: neutro\nFormato: lista\nTamanho: até 25 palavras\nNão inclua: emoji\n<material>\nA biblioteca fecha de 6/4 a 11/4 para a troca do telhado.\nA devolução continua na caixa da entrada.\n</material>\n"""\n\nGRUPO = """\nTarefa: avisar\nLeitor: responsáveis\nUso: celular\nTom: próximo\nFormato: texto corrido\nTamanho: até 40 palavras\nNão inclua: emoji\n<material>\nA biblioteca fecha de 6/4 a 11/4 para a troca do telhado.\nA oficina de sábado será na escola da praça, às 10h.\n</material>\n"""\n\nEQUIPE = """\nTarefa: avisar\nLeitor: equipe\nUso: e-mail\nTom: neutro\nFormato: texto corrido\nTamanho: até 40 palavras\nNão inclua: emoji\n<material>\nA biblioteca fecha de 6/4 a 11/4 para a troca do telhado.\nA equipe trabalha no salão dos fundos, com entrada pela lateral.\n</material>\n"""\n\nlado_a_lado(PORTA, GRUPO, EQUIPE)\n',
            tests: [
              {
                name: "o da porta: quem lê, onde lê e o recado da devolução",
                hint: "`Leitor: público` e `Uso: cartaz`. No material ficam a data e a caixa da entrada.",
                expr: '(_quem(PORTA, "público", "cartaz"), _recado(PORTA, "devolução"))',
                expect: "(certo, certo)",
              },
              {
                name: "o do grupo: quem lê, onde lê e o recado da oficina",
                hint: "`Leitor: responsáveis` e `Uso: celular`. No material ficam a data e a oficina.",
                expr: '(_quem(GRUPO, "responsáveis", "celular"), _recado(GRUPO, "oficina"))',
                expect: "(certo, certo)",
              },
              {
                name: "o da equipe: quem lê, onde lê e o recado da entrada",
                hint: "`Leitor: equipe` e `Uso: e-mail`. No material ficam a data e a porta lateral.",
                expr: '(_quem(EQUIPE, "equipe", "e-mail"), _recado(EQUIPE, "entrada da equipe"))',
                expect: "(certo, certo)",
              },
              {
                name: "a mesma data nos três",
                hint: "A primeira linha do material fica igual nos três pedidos: de 6/4 a 11/4.",
                expr: "_data(PORTA, GRUPO, EQUIPE)",
                expect: "certo",
              },
              {
                name: "em dez rodadas, ele não chuta nada, e a data e o recado cabem",
                hint: "Leia `Chutou`, `Não coube` e `Não entendi` embaixo de cada aviso. Só a abertura do aviso pode ficar de fora.",
                expr: "_firme(PORTA, GRUPO, EQUIPE)",
                expect: "certo",
              },
            ],
            hints: [
              "Comece só pelo `PORTA` e rode. Quando ele estiver bom, passe ao seguinte.",
              'Apague a linha inteira do fato que não serve, sem tocar em `<material>`, em `</material>` nem nas três aspas `"""`. Se aparecer erro de aspas, uma delas foi embora junto.',
              "`PORTA` fica com a data e a devolução; `GRUPO`, com a data e a oficina; `EQUIPE`, com a data e a entrada pela lateral.",
            ],
            explain:
              "Na primeira rodada, o limite de 25 palavras cortou justamente a devolução, que era o que a senhora da porta queria saber: ela vinha por último no material. O Literal não tinha como adivinhar qual fato importava. Um assistente de verdade talvez escolhesse melhor, se você contasse quem lê. É essa frase que faltava.",
          },
        },
      ],
    },
    {
      id: "quem-so-escuta",
      title: "Quem só escuta",
      covers: ["pc-leitor-e-uso--para-o-ouvido"],
      blocks: [
        {
          k: "texto",
          text: "A rádio do bairro pediu o aviso para o programa da manhã. Quem ouve está lavando louça, sem papel e sem jeito de voltar a linha. O texto que funciona nos olhos tropeça na boca do locutor: ele chega a `(que já tem 1.987 livros)` e não sabe se lê o parêntese.",
        },
        {
          k: "lista",
          items: [
            "Frase curta, que caiba num fôlego. Leia em voz alta: onde faltar ar, falta um ponto.",
            "Número redondo. `Quase dois mil` fica na memória, `mil novecentos e oitenta e sete` atrapalha.",
            "Sigla aberta: `a Secretaria de Cultura`, e nunca as letras soltas.",
            "Nada entre parênteses. O que estava ali ganha uma frase própria ou sai.",
            "O importante dito duas vezes, no começo e no fim, para quem pegou o meio da conversa.",
          ],
        },
        {
          k: "texto",
          text: "Vale para o rádio, para o áudio no grupo e para a fala de três minutos na reunião. No pedido, escreva que o texto será falado e quem fala. `Vou dizer isto em pé, para quarenta pais, sem slide` muda mais do que `tom coloquial`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "no-programa-da-manha",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "No programa da manhã",
            prompt:
              "O texto entre as três aspas foi feito para os olhos. Reescreva para o locutor, com as suas palavras. O programa conta as palavras de cada frase e aponta os tropeços:\n- nenhum parêntese;\n- nenhuma frase com mais de 15 palavras;\n- `SMC` sai ou vira `Secretaria Municipal de Cultura`;\n- `1.987` sai ou vira número redondo, e as datas ficam sem barra, com o mês escrito;\n- o período inteiro, de 6 a 11 de abril, aparece em duas frases, e uma delas é a última;\n- continuam lá o fechamento, o telhado e a devolução na caixa da entrada.",
            setup: RADIO,
            starter:
              'FALA = """\nA Biblioteca do Largo (que já tem 1.987 livros infantis) fechará entre 06/04 e 11/04 para a troca do telhado, e a SMC informa que a devolução continuará a ser feita normalmente pela caixa localizada na entrada.\n"""\n\nouvir(FALA)\n',
            solution:
              'FALA = """\nA Biblioteca do Largo vai fechar de 6 a 11 de abril. O motivo é a troca do telhado.\nSeu livro vence nesses dias? A devolução continua na caixa da entrada.\nVou repetir: a biblioteca fecha de 6 a 11 de abril.\n"""\n\nouvir(FALA)\n',
            tests: [
              {
                name: "nenhum parêntese",
                hint: "O que está dentro dele ganha uma frase própria ou sai.",
                expr: "_parenteses(FALA)",
                expect: "certo",
              },
              {
                name: "nenhuma frase passa de 15 palavras",
                hint: "A frase acaba no ponto. Vírgula não dá tempo de respirar.",
                expr: "_folego(FALA)",
                expect: "certo",
              },
              {
                name: "a sigla foi aberta ou saiu",
                hint: "Quem está ouvindo precisa saber quem informa? Se não, corte.",
                expr: "_sigla(FALA)",
                expect: "certo",
              },
              {
                name: "números e datas que dá para falar",
                hint: "Escreva como se diz: `de 6 a 11 de abril`. O 1.987 pode sair.",
                expr: "_numeros(FALA)",
                expect: "certo",
              },
              {
                name: "o período aparece duas vezes, e uma é no fim",
                hint: "Feche o texto repetindo os dois dias, o 6 e o 11, na mesma frase.",
                expr: "_duas_vezes(FALA)",
                expect: "certo",
              },
              {
                name: "nada importante se perdeu",
                hint: "Fechamento, telhado, devolução e caixa da entrada continuam no texto.",
                expr: "_recados(FALA)",
                expect: "certo",
              },
            ],
            hints: [
              "Quebre a frase grande em três: fecha quando, por quê, e onde deixar o livro.",
              "Os 1.987 livros não ajudam quem quer devolver um. Corte sem dó.",
              "Uma saída: `A biblioteca vai fechar de 6 a 11 de abril.` Depois o motivo e a caixa. No fim, repita a primeira frase.",
            ],
            explain:
              "O programa conta palavras e procura sinais. Ele não ouve. Leia a sua versão em voz alta para alguém e, um minuto depois, pergunte os dias. Se a pessoa lembrar, o texto funciona. Esse teste vale mais que todos os de cima.",
          },
        },
      ],
    },
    {
      id: "mais-de-um-na-sala",
      title: "Mais de um na sala",
      covers: ["pc-leitor-e-uso--mais-de-um-leitor", "pc-leitor-e-uso--um-fato-tres-leitores"],
      blocks: [
        {
          k: "texto",
          text: "Às vezes o texto vai para a gerente, que decide, e para a equipe, que executa. Pedir algo que agrade às duas dá um texto que cansa as duas. Peça dois, ou um só em duas partes, cada uma com título. Se não houver jeito e tiver de ser um, diga quem manda nele: `escreva para a gerente; o passo a passo da equipe vai no fim`.",
        },
        {
          k: "texto",
          text: "Para três leitores, três textos do mesmo fato. A prefeitura vai fechar uma rua para trocar canos, e cada um chega ao aviso com a sua pergunta:",
        },
        {
          k: "tabela",
          caption: "Uma rua fechada, três perguntas",
          head: ["Quem lê", "O que pergunta", "O que pode esperar o fim"],
          rows: [
            ["Dono de loja", "Por onde entra a mercadoria?", "Quantos metros de cano"],
            ["Motorista", "Qual é o desvio?", "O motivo da obra"],
            ["Vereadora", "Quanto dura e o que resolve?", "O nome da rua do desvio"],
          ],
        },
        {
          k: "texto",
          text: "Muda o que vem primeiro e muda o detalhe. O fato fica parado, e é justamente nele que as versões escorregam, porque cada uma foi escrita de novo, do começo ao fim. Doze dias viram `quase duas semanas` num texto e `dez dias` no outro. Ninguém mentiu, e o telefone da prefeitura toca.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-fato-escorregou",
            kind: "achar-linha",
            level: "pratica",
            title: "O fato escorregou",
            prompt:
              "Nas linhas 2 a 4 estão os fatos. Abaixo, as três versões que o assistente escreveu. Marque as três linhas em que o fato mudou no caminho.",
            lang: "texto",
            code: "OS FATOS\nA Rua do Poço fica fechada de 13 a 24 de abril, contando os dois dias.\nO desvio é pela Rua Nova, e quem está a pé passa pela calçada.\nA obra troca 120 metros de cano.\nPARA QUEM TEM LOJA\nReceba a mercadoria pela Rua Nova enquanto a obra durar.\nSeus clientes a pé continuam chegando pela calçada.\nPARA QUEM DIRIGE\nDe 13 a 24 de abril, siga pela Rua Nova.\nEm 24 de abril a Rua do Poço já estará aberta.\nPARA A VEREADORA\nA rua fica fechada por dez dias.\nSerão trocados mais de 120 metros de cano.\nO trânsito passa pela Rua Nova.",
            lines: [10, 12, 13],
            hints: [
              "Confira linha por linha só o que tem número ou data.",
              "Conte os dias nos dedos, do 13 ao 24, com os dois incluídos. E o dia 24 ainda é de rua fechada.",
              "Uma linha está para quem dirige e duas para a vereadora. Numa delas o número é o mesmo, mas ganhou uma companhia.",
            ],
            explain:
              "De 13 a 24 são doze dias, a rua só abre no dia 25, e `mais de 120` promete o que ninguém mediu. Para evitar, ponha no pedido uma linha que se copia igual nas três versões: `de 13 a 24 de abril, contando os dois dias`. Depois ponha as três lado a lado e confira só datas e números.",
          },
        },
      ],
    },
    {
      id: "bracos-cruzados",
      title: "Quem chega de braços cruzados",
      covers: ["pc-leitor-e-uso--leitor-que-discorda"],
      blocks: [
        {
          k: "texto",
          text: "Há um leitor que não quer ser convencido. Fechar a biblioteca na semana de provas pode ter um bom motivo, e o pai que lê o aviso já sabe o que pensa: `justo agora?`. Se o texto elogia o telhado novo e não toca nisso, ele conclui que ninguém pensou no filho dele e para de ler.",
        },
        {
          k: "texto",
          text: "Escreva essa reclamação no pedido, com as palavras dele e do jeito mais forte, e mande responder a ela logo no começo. Sem chamar de engano, porque muitas vezes não é: a semana de provas existe. Se não houver boa resposta, também é melhor saber antes de enviar.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um trecho de pedido com a reclamação dentro",
          code: 'Quem lê: o pai de um aluno do 9º ano, que estuda na biblioteca\ntodas as tardes.\nEle vai dizer: "Fecham justo na semana de provas."\nResponda a isso na primeira frase, sem dizer que ele se enganou.\nO que temos a oferecer: a sala da escola da praça, das 14h às 18h.',
          notes: [
            { from: 3, text: "A frase dele, inteira. `Pode haver insatisfação` não serviria." },
            {
              from: 5,
              text: "A resposta precisa de um fato. Sem esta linha, o modelo só teria simpatia para oferecer.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-primeira-frase-para-ele",
            kind: "quiz",
            level: "pratica",
            title: "A primeira frase para ele",
            prompt:
              "Voltaram quatro começos possíveis para o aviso ao pai do 9º ano. Qual deles segura esse leitor?",
            options: [
              {
                text: "Sabemos que mudanças incomodam, mas a troca do telhado é para o bem de todos.",
                correct: false,
                feedback:
                  "Fala em `mudanças` e não diz qual. Ele percebe que a frase serviria para qualquer reclamação, e a dele continua sem resposta.",
              },
              {
                text: "A obra cai na semana de provas. Até sábado, a sala da escola da praça recebe quem estuda aqui.",
                correct: true,
                feedback:
                  "Diz o problema com as palavras dele e põe uma saída ao lado. O motivo da obra pode vir depois.",
              },
              {
                text: "Ao contrário do que alguns pensam, a obra não atrapalha os estudos de ninguém nesta semana.",
                correct: false,
                feedback:
                  "Chama de engano o que ele está vivendo. Quem se sente desmentido na primeira linha não chega à segunda.",
              },
              {
                text: "É com muita alegria que anunciamos o telhado novo, sonho antigo de toda a nossa comunidade.",
                correct: false,
                feedback:
                  "É a voz de folheto: finge que a reclamação não existe. Quem está de braços cruzados lê isso como descaso.",
              },
            ],
            hints: [
              "Imagine o pai lendo só a primeira frase. Em qual delas ele encontra a semana de provas?",
              "Uma das frases traz uma coisa que ele pode fazer amanhã.",
            ],
            explain:
              "Quem reconhece a reclamação não precisa dar razão em tudo; basta mostrar que sabia dela. E repare que a frase certa só existe porque havia uma sala para oferecer: o pedido melhorou depois que alguém resolveu o problema de verdade.",
          },
        },
      ],
    },
    {
      id: "sinais-de-troca",
      title: "Quando trocaram o leitor",
      covers: ["pc-leitor-e-uso--sinais-de-leitor-trocado"],
      blocks: [
        {
          k: "texto",
          text: "A resposta voltou estranha. Antes de pedir outro tom, olhe para quem ela parece ter sido escrita. Um texto que explica à contadora o que é balanço foi escrito para outra pessoa. O que manda `anexar o comprovante` e não diz onde fica o botão também: quem lê é justamente a pessoa que trava ali. Agradecimento demais, ou voz de folheto, costuma indicar que não havia leitor nenhum.",
        },
        {
          k: "pense",
          question:
            "Volta um texto cheio de `prezado colaborador` e `sinta-se à vontade`, para uma equipe de cinco pessoas que almoçam juntas. Você pede `menos formal` e ele troca por `olá, time!`. O que continua errado?",
          answer:
            "O leitor. O pedido nunca disse que são cinco colegas, então o modelo só trocou uma fantasia de empresa por outra. Volte ao pedido e conte quem são: `somos cinco, nos vemos todo dia, e todos já sabem da obra`. O tom se ajeita sozinho, e as três primeiras linhas do texto somem, porque explicavam a obra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-traco-que-faltou",
            kind: "lacunas",
            level: "pratica",
            title: "O traço que faltou no pedido",
            prompt:
              "Cada resposta saiu torta porque faltou contar uma coisa sobre quem lê. Complete com `sabe`, `teme`, `tem` ou `faz`, uma vez cada.",
            lang: "texto",
            template:
              'Voltou:  "Orçamento é uma previsão de gastos", para a tesoureira.\nFaltou:  o que ela já {{1}}.\n\nVoltou:  "Confira o código de 12 letras", para quem jogou a caixa fora.\nFaltou:  o que ele {{2}} na mão.\n\nVoltou:  "Seu benefício está em análise", e a fila ligou perguntando se foi cortado.\nFaltou:  o que essa pessoa {{3}}.\n\nVoltou:  "Agradecemos a atenção", e ninguém renovou a matrícula.\nFaltou:  o que ela {{4}} depois de ler.',
            blanks: [
              { accept: ["sabe"], ignoreCase: true },
              { accept: ["tem"], ignoreCase: true },
              { accept: ["teme"], ignoreCase: true },
              { accept: ["faz"], ignoreCase: true },
            ],
            hints: [
              "Na primeira, o texto ensinou a quem não precisava. Na última, terminou sem pedir nada.",
              "`Tem` combina com um objeto. `Teme` combina com o pior que a pessoa imagina.",
            ],
            explain:
              "As quatro respostas têm o mesmo conserto, que é uma linha a mais no pedido, e nenhuma se resolve com `mude o tom`. Guarde as quatro palavras como lista de conferência: sabe, teme, tem, faz.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-leitor-da-tarde",
    kind: "texto",
    level: "desafio",
    title: "O leitor das duas da tarde",
    prompt:
      "A partir de 4/5, a sala de estudo da biblioteca só abre com reserva. O leitor mais difícil é um estudante, e Rosa anotou o que sabe dele:\n- Vem todo dia às 14h e conhece as regras da sala.\n- Já reclamou: `agora só estuda quem tem internet boa`.\n- Lê o aviso no celular, dentro do ônibus.\n- Precisa reservar até as 18h da véspera. Dá para reservar no balcão, sem internet.\nEscreva a parte do pedido que apresenta esse leitor a um assistente, em frases comuns:\n- o que ele já sabe;\n- a reclamação, e a ordem de responder a ela logo no começo, com o que você tem a oferecer;\n- onde ele lê;\n- o que ele faz depois, e até quando.\nVocê entrega o pedido, e não o aviso. A tela confere se as partes estão lá, e não se ficaram boas.",
    starter: "Público: geral. Linguagem simples, por favor.",
    rules: [
      {
        name: "diz o que ele já sabe",
        must: [
          "todos? os? dias?|todo dia|todas as tardes|toda tarde|diariamente|sempre vem|frequent|(conhece|sabe|domina|acostumad\\p{L}*|por dentro)[^\\n]{0,60}(sala|regra|biblioteca|funciona|uso)|14\\s*h|duas da tarde|n[ãa]o (precisa )?expli(que|car|cando)",
        ],
        fix: "Falta contar que ele já vem todo dia e conhece a sala. Sem isso, o texto vai explicar o que ele sabe.",
      },
      {
        name: "traz a reclamação com a palavra dele",
        must: ["internet|on-?line|conex[ãa]o|wi-?fi"],
        fix: "Falta a reclamação dele. Copie a frase, com a palavra `internet`.",
      },
      {
        name: "manda responder a ela no começo, com o balcão",
        must: [
          "(?<!\\p{L})(no|ao|pelo|o) (come[çc]o|in[íi]cio)|comece(?!\\p{L})|come[çc]ando|abr(a|ir|indo)(?!\\p{L})|abertura|inici(e|ar|ando)(?!\\p{L})|primeir\\p{L}*|logo (no|na|de|em)|antes d[eo] (tudo|resto|qualquer|mais nada)|de cara|de sa[íi]da",
          "balc[ãa]o|pessoalmente|presencial",
        ],
        fix: "Diga em que ponto do texto a resposta à reclamação aparece, e o que há para oferecer: a reserva sem internet.",
      },
      {
        name: "diz onde ele lê",
        must: ["celular|[ôo]nibus|telefone|smartphone|tela pequena"],
        fix: "Falta dizer onde ele vai estar quando ler, e em que tela.",
      },
      {
        name: "diz o que ele faz depois, com prazo",
        must: [
          "reserv|agend|marc(ar|a|ando|que)(?!\\p{L})",
          "18\\s*(h|:)|dezoito horas|seis da tarde|v[ée]spera|dia anterior|um dia antes|na noite anterior",
        ],
        fix: "Falta o gesto e o prazo: o que ele precisa fazer, e até que hora.",
      },
    ],
    model:
      'Quem lê é um estudante que vem à biblioteca todo dia, às 14h. Ele conhece a sala e as regras de uso, então não explique nada disso.\n\nEle está irritado com a mudança e já disse: "agora só estuda quem tem internet boa". Responda a isso na primeira frase, sem dizer que ele se enganou. O fato que temos: a reserva também é feita no balcão, sem internet.\n\nEle vai ler no celular, dentro do ônibus. Quatro linhas no máximo, sem tabela.\n\nDepois de ler, ele precisa reservar a sala até as 18h da véspera. A regra começa em 4/5. Ponha o prazo junto do gesto, não no fim.',
    hints: [
      "Apague `público: geral`. Comece por `Quem lê é um estudante que…` e responda: sabe, teme, tem, faz.",
      "A reclamação entra inteira, entre aspas. Na frase seguinte, diga onde a resposta a ela aparece e o que você tem a oferecer.",
      "Para fechar: `Depois de ler, ele precisa reservar a sala até as 18h da véspera`.",
    ],
    explain:
      "Compare com o exemplo e veja o que o seu tem de melhor. Depois faça a prova que nenhuma tela faz: mostre o aviso pronto a alguém que more longe do assunto e pergunte só `o que você faz agora?`. Se quiser testar num assistente gratuito, mande este pedido e o de partida, em conversas separadas e sem dado de ninguém, e veja em que linha aparece o balcão.",
  },
  recap: [
    "Troque o rótulo por uma pessoa: o que ela já sabe, o que teme e o que tem na mão.",
    "Diga o gesto que vem depois da leitura, com o prazo. Se não há gesto, veja se o texto precisa existir.",
    "Conte onde se lê. O limite de um cartaz se mede com o relógio; o texto falado pede frase curta e repetição.",
    "Com vários leitores, mudam a ordem e o detalhe. Data e número se conferem lado a lado.",
    "Ponha no pedido a reclamação de quem discorda, com as palavras dele, e algo de verdade para responder.",
    "Resposta estranha? Antes do tom, veja se o leitor estava no pedido.",
  ],
};
