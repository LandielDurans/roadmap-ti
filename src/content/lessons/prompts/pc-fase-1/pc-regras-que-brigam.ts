import type { Lesson } from "@/domain/lesson";
import { LITERAL } from "../literal";

const FALA = `class _Fala(str):
    __repr__ = str.__str__
`;

const TESOURA = `${LITERAL}

${FALA}

def _um_tom(pedido):
    lido = ler_pedido(pedido)
    if lido["conflitos"]:
        return _Fala("ainda brigam: " + " | ".join(lido["conflitos"][0]))
    tom = lido["campos"].get("tom")
    return _Fala("certo" if tom == "neutro" else f"o tom que ficou é: {tom or 'nenhum'}")


def _coube(pedido):
    for semente in range(1, 11):
        r = responder(pedido, None, semente)
        for nome, trechos in (("o horário", ("11h", "11:00", "11 horas")), ("a troca da reserva", ("trocar",)), ("o telefone", ("ramal 14",))):
            if not any(t in r["texto"] for t in trechos):
                return _Fala(f"não apareceu no cartaz: {nome}")
    return _Fala("certo")


def _moldura(pedido):
    campos = ler_pedido(pedido)["campos"]
    tamanho = campos.get("tamanho")
    if tamanho is None or tamanho > 24:
        return _Fala(f"a moldura só aceita 24 palavras, e o pedido diz {tamanho or 'nada'}")
    for nome, certo in (("tarefa", "avisar"), ("leitor", "público"), ("uso", "cartaz"), ("formato", "lista")):
        if campos.get(nome) != certo:
            return _Fala(f"a linha de {nome} mudou, e era para ficar")
    return _Fala("certo")


def _firme(pedido):
    for semente in range(1, 11):
        r = responder(pedido, None, semente)
        if r["ignorou"]:
            return _Fala("ele não entendeu: " + r["ignorou"][0])
        if r["chutou"]:
            return _Fala("ele ainda chutou: " + ", ".join(r["chutou"]))
    return _Fala("certo")
`;

// Doze regras: dois pares que se contradizem e três que não mudam nada.
const GAVETA = `${LITERAL}

${FALA}

_TOPO = "Tarefa: responder\\nLeitor: público\\nUso: celular\\n"
_REGRAS = {
    1: "Tom: próximo",
    2: "Tamanho: até 40 palavras",
    3: "Formato: texto corrido",
    4: "Não inclua: emoji",
    5: "Se faltar dado: pergunte",
    6: "Seja consistente.",
    7: "Se for grave: passe para uma pessoa",
    8: "Se for fora do assunto: encaminhe",
    9: "Tom: formal",
    10: "Não inclua: figurinha",
    11: "Se faltar dado: avise que não sabe",
    12: "Formato: em parágrafo, sem lista",
}
_GUARDADOS = [CASOS[i] for i in (0, 2, 4, 6, 9)]


def _montar_pedido(saem):
    return _TOPO + "\\n".join(r for n, r in _REGRAS.items() if n not in saem)


def _lista(saem):
    if not isinstance(saem, (list, tuple, set)) or any(n not in _REGRAS for n in saem):
        return _Fala("em SAEM, use só números de 1 a 12, separados por vírgula")
    if len(set(saem)) != len(saem):
        return _Fala("há um número repetido em SAEM")
    return _Fala("certo")


def _pares(brigas):
    try:
        achados = {frozenset(par) for par in brigas}
    except TypeError:
        return _Fala("em BRIGAS, cada linha tem dois números entre parênteses")
    if len(achados) != 2 or any(len(p) != 2 for p in achados):
        return _Fala("são duas brigas diferentes, com duas regras em cada uma")
    falsas = [sorted(p) for p in achados if p not in ({1, 9}, {5, 11})]
    return _Fala(f"as regras {falsas[0][0]} e {falsas[0][1]} podem valer juntas" if falsas else "certo")


def _decidido(saem):
    if _lista(saem) != "certo":
        return _lista(saem)
    for n, dito in ((1, "a resposta é próxima"), (5, "sem o dado, ele pergunta")):
        if n in saem:
            return _Fala(f"a coordenadora decidiu que {dito}, e a regra {n} saiu")
    sobrou = [n for n in (9, 11) if n not in saem]
    return _Fala(f"a regra {sobrou[0]} perdeu a disputa e continua no pedido" if sobrou else "certo")


def _enxuto(saem):
    if _lista(saem) != "certo":
        return _lista(saem)
    if len(saem) != 5:
        return _Fala(f"saem duas perdedoras e três sobras: são cinco, e aqui há {len(saem)}")
    lido = ler_pedido(_montar_pedido(saem))
    if lido["ignorou"]:
        return _Fala("continua no pedido uma regra que não diz nada: " + lido["ignorou"][0])
    return _Fala("certo")


def _nada_piorou(saem):
    if _lista(saem) != "certo":
        return _lista(saem)
    pedido = _montar_pedido(saem)
    for semente in range(1, 11):
        for caso in _GUARDADOS:
            chutou = responder(pedido, caso, semente)["chutou"]
            if chutou:
                return _Fala(f"em \\"{caso['mensagem']}\\", ele chutou: " + ", ".join(chutou))
    return _Fala("certo")


def arrumar(brigas, saem):
    if _lista(saem) != "certo":
        print("Atenção:", _lista(saem))
        return
    print("O PEDIDO QUE FICOU")
    for n, regra in _REGRAS.items():
        print(f"  {n:>2}. {regra}" if n not in saem else f"  {n:>2}. (saiu)")
    antes, depois = _montar_pedido(()), _montar_pedido(saem)
    print("\\nOS CINCO CASOS, DUAS VEZES CADA")
    for caso in _GUARDADOS:
        print(f"  {caso['mensagem']}")
        for nome, pedido in (("antes ", antes), ("depois", depois)):
            chutes = [", ".join(f"{k} = {v}" for k, v in responder(pedido, caso, s)["chutou"].items()) or "nada" for s in (1, 2)]
            print(f"    {nome} chutou: {chutes[0]} | {chutes[1]}")
    restam = ler_pedido(depois)["conflitos"]
    print("\\nBrigas que restam:", len(restam))
`;

export const lesson: Lesson = {
  topicId: "pc-regras-que-brigam",
  opening:
    "Na segunda, o aviso saiu com três linhas. Na terça, com o mesmo pedido, veio meia página. Na quarta, três linhas de novo. `Está instável`, disse Tadeu, e fez o que se fazia ali a cada susto: abriu o pedido e escreveu mais uma frase no fim. `Seja consistente.` Era a décima segunda. Na linha 2 estava escrito `explique tudo`. Na 9, `no máximo três linhas`. Quem estava instável?",
  goal: "No fim você mostra, com uma mensagem, que duas regras brigam, escreve qual vence e o que se perde, e tira as que sobram depois de provar que nada piorou.",
  chapters: [
    {
      id: "regra-contra-regra",
      title: "Regra contra regra",
      covers: ["pc-regras-que-brigam--regra-contra-regra", "pc-regras-que-brigam--briga-escondida"],
      blocks: [
        {
          k: "texto",
          text: "Um pedido usado há meses vira gaveta. Cada falha deixou uma frase, cada pessoa acrescentou a sua, e ninguém tirou nenhuma. Quando duas se contradizem, o modelo pode não levantar a mão. Fica com uma, em silêncio, e amanhã talvez fique com a outra. De fora, parece defeito da ferramenta.",
        },
        {
          k: "texto",
          text: "Para achar a briga, cruze as regras em pares. Numere cada uma e pergunte: existe uma mensagem em que obedecer a esta quebra aquela? Só que doze regras formam 66 pares, e ninguém cruza 66 pares numa tarde. Separe antes por assunto, como tamanho, tom, dados e destino, e cruze só dentro de cada monte. Regra de tom raramente encosta em regra de prazo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantos-pares-sobram",
            kind: "numero",
            level: "aquecimento",
            title: "Quantos pares sobram",
            prompt:
              "Rosa separou as doze regras em quatro montes de três: tamanho, tom, dados e destino. Dentro de cada monte ela cruza cada regra com cada uma das outras duas, uma vez só. Quantos pares ela vai olhar ao todo?",
            answer: 12,
            tolerance: 0,
            unit: "pares",
            hints: [
              "Num monte com as regras A, B e C, os pares são A com B, A com C e B com C.",
              "São três pares por monte. Quantos montes?",
            ],
            explain:
              "De 66 para 12, e a tarde coube em vinte minutos. O preço é que uma briga entre montes escapa. O tamanho é o suspeito de sempre, porque qualquer regra que mande incluir algo pode brigar com ele. Cruze o monte do tamanho com todos os outros.",
          },
        },
        {
          k: "texto",
          text: "`Tom formal` e `tom próximo` se denunciam sozinhas: usam a mesma palavra. As perigosas não se parecem. `Explique tudo` e `meia página`. `Nunca invente` e `sempre dê uma solução`. `Use as palavras do cliente` e `evite gíria`. Lidas em fila, todas parecem sensatas. A briga só aparece com um caso concreto na mão: o cliente que pergunta algo que ninguém sabe, escrito em gíria.",
        },
        {
          k: "tabela",
          caption: "Duas regras sensatas e a mensagem que as separa",
          head: ["Regra", "Outra regra", "Mensagem"],
          rows: [
            [
              "Responda na língua da pessoa",
              "Assine com o texto aprovado, em português",
              "`Hola, ¿abren el sábado?`",
            ],
            [
              "Avise de todo atraso",
              "Não mande mais de uma mensagem por dia",
              "O ônibus atrasou às 7h e quebrou às 9h",
            ],
            [
              "Mostre só o resultado da busca",
              "Explique como chegou ao resultado",
              "`Qual é o hotel mais perto do congresso?`",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "Você pediu ao assistente que achasse as brigas do seu pedido, e ele devolveu onze. Dá para acreditar?",
          answer:
            "Dá para usar como lista de suspeitas. Pedido que manda achar problema recebe problema, mesmo onde não há. Peça a prova junto: `para cada par, escreva uma mensagem de cliente em que cumprir uma regra quebra a outra`. Leia as onze mensagens. As que nenhum cliente mandaria caem fora, e o que sobra você confere tentando escrever a resposta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-mensagem-que-separa",
            kind: "achar-linha",
            level: "pratica",
            title: "A mensagem que separa",
            prompt:
              "Estas são as regras do atendimento de um pet shop. Chega a mensagem: `Meu gato comeu um pedaço de fita. O que eu faço?`. Marque as duas regras que não podem ser cumpridas juntas diante dela.",
            lang: "texto",
            code: "Cumprimente pelo nome, se a pessoa disser.\nNunca deixe uma pergunta sem solução.\nResponda em até quatro linhas.\nNão oriente sobre a saúde do animal; quem faz isso é a veterinária.\nInforme o horário quando perguntarem.\nNão use abreviação.\nNão cite outra loja.",
            lines: [2, 4],
            hints: [
              "Escreva de cabeça uma resposta que obedeça à linha 2. Qual das outras ela quebra?",
              "O tamanho, a abreviação e o cumprimento convivem bem com qualquer resposta aqui. O problema está no conteúdo.",
            ],
            explain:
              "Ninguém veria a briga com a pergunta `vocês abrem no domingo?`. Por isso, ao apontar um conflito, escreva junto a mensagem que o provoca. Sem ela, a equipe discute no ar, e um assistente a quem você peça ajuda pode acusar brigas que nunca vão acontecer.",
          },
        },
      ],
    },
    {
      id: "qual-tesoura",
      title: "Diga qual tesoura usar",
      covers: ["pc-regras-que-brigam--quem-vence"],
      blocks: [
        {
          k: "texto",
          text: "Achada a briga, alguém tem de decidir, e esse alguém é gente. Às vezes é preciso subir a quem criou as duas regras. Depois escreva a decisão no pedido, com o que se sacrifica: `se não couber em meia página, corte os exemplos; prazo e documento ficam`. `Priorize a clareza` não decide nada, porque os dois lados da briga se acham claros.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma decisão escrita no pedido",
          code: "Tamanho: até 120 palavras.\nCada documento que falta aparece com o lugar onde se tira.\nQuando as duas não couberem juntas, a lista de documentos vence:\npasse de 120 palavras, e corte antes a apresentação da escola.\nDecidido por Jonas, em 3 de fevereiro.",
          notes: [
            {
              from: 3,
              text: "Diz quem vence, e em que situação. Fora dela, as duas continuam valendo.",
            },
            {
              from: 4,
              text: "Diz o que se perde. Quem lê a resposta entende por que ela veio comprida.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-se-sacrifica",
            kind: "associar",
            level: "aquecimento",
            title: "O que se sacrifica",
            prompt:
              "Quatro lugares, quatro brigas entre regras. Ligue cada uma à frase que a resolve.",
            pairs: [
              {
                left: "Contar a história toda, em 90 segundos de áudio",
                right: "Se passar do tempo, saem os nomes dos convidados",
              },
              {
                left: "Nunca inventar, e nunca deixar sem resposta",
                right: "Sem informação, diga quem sabe e até quando responde",
              },
              {
                left: "Falar como o cliente, sem usar gíria",
                right: "Repita o defeito como ele contou; no resto, português comum",
              },
              {
                left: "Responder na hora, com revisão da chefia",
                right: "Queixa de valor espera a gerente; as outras saem direto",
              },
            ],
            hints: [
              "Cada solução corta algo de um dos lados. O que foi cortado, e de que briga fazia parte?",
              "Uma divide por tipo de caso, outra divide por parte do texto. Procure a que fala de tempo e a que fala de quem sabe.",
            ],
            explain:
              "Há dois jeitos de encerrar uma briga. Um é dizer quem perde: saem os nomes. O outro é dar um território a cada regra: esta vale para o valor, aquela para o resto. O segundo costuma agradar mais a quem escreveu as regras.",
          },
        },
        {
          k: "texto",
          text: "Veja uma tesoura sem dono trabalhando. Quem responde é o Literal, o leitor de mentira desta área. O Literal cumpre regras escritas e sorteia o resto. Um modelo de verdade entende mais, erra de outro jeito, varia mesmo com pedido completo e muda com a versão. Quando duas linhas disputam o mesmo campo, ele sorteia a vencedora e avisa em `Brigam`. Quando a briga é entre o tamanho e o que incluir, corta sem perguntar, e só `Não coube` conta o que foi.",
        },
        {
          k: "tabela",
          caption: "As linhas deste exercício",
          head: ["Linha", "Valores que ele conhece"],
          rows: [
            ["`Tom:`", "formal, neutro, próximo"],
            ["`Tamanho:`", "um número, como `até 30 palavras`"],
            ["`Inclua:` e `Não inclua:`", "saudação, assinatura, telefone, desculpas, emoji"],
          ],
        },
        {
          k: "texto",
          text: 'Um assistente de verdade lê frase comum; esta tabela é só do Literal. O pedido fica entre `"""` e `"""`, três aspas que marcam onde o texto começa e termina. Mexa só no que está entre elas.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-tesoura-do-cartaz",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A tesoura do cartaz",
            prompt:
              "Rode e leia `Brigam` e `Não coube`. O cartaz perdeu a informação da reserva e ficou com um pedido de desculpas. A coordenadora decidiu:\n- em cartaz, o tom é neutro;\n- a moldura só aceita 24 palavras, e isso não muda;\n- os dois fatos e o telefone precisam aparecer;\n- as desculpas saem. A abertura também pode cair, se faltar espaço.\nAjuste o pedido até que ele cumpra as quatro decisões e não chute nada. O material fica como está.",
            setup: TESOURA,
            starter:
              'PEDIDO = """\nTarefa: avisar\nLeitor: público\nUso: cartaz\nTom: neutro\nFormato: lista\nTamanho: até 24 palavras\nInclua: telefone, desculpas\nNão inclua: emoji\nTom: próximo\n<material>\nNo sábado, 21/3, a sala de estudo fecha às 11h.\nQuem tem reserva pode trocar o dia no balcão.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            solution:
              'PEDIDO = """\nTarefa: avisar\nLeitor: público\nUso: cartaz\nTom: neutro\nFormato: lista\nTamanho: até 24 palavras\nInclua: telefone\nNão inclua: emoji, desculpas\n<material>\nNo sábado, 21/3, a sala de estudo fecha às 11h.\nQuem tem reserva pode trocar o dia no balcão.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            tests: [
              {
                name: "sobrou um tom só, o neutro",
                hint: "Há duas linhas `Tom:`, longe uma da outra. Fica a que a coordenadora escolheu.",
                expr: "_um_tom(PEDIDO)",
                expect: "certo",
              },
              {
                name: "o horário, a troca e o telefone aparecem no cartaz",
                hint: "Alguma coisa está ocupando o lugar deles. O que a coordenadora aceitou perder?",
                expr: "_coube(PEDIDO)",
                expect: "certo",
              },
              {
                name: "a moldura e as outras linhas continuam iguais",
                hint: "Aumentar o limite seria outra saída, e a moldura não deixa.",
                expr: "_moldura(PEDIDO)",
                expect: "certo",
              },
              {
                name: "em dez rodadas, ele não chuta nada",
                hint: "Enquanto houver duas linhas de tom, ele sorteia uma.",
                expr: "_firme(PEDIDO)",
                expect: "certo",
              },
            ],
            hints: [
              "Comece pela briga que ele acusou: apague uma das linhas de tom.",
              "Agora a que ele não acusou. Tire `desculpas` da linha `Inclua:` e rode.",
              "A linha fica `Inclua: telefone`. Para deixar a decisão registrada, acrescente `desculpas` em `Não inclua:`.",
            ],
            explain:
              "O programa acusou a briga dos tons, porque as duas linhas usam o mesmo nome. A outra passou calada: nenhuma regra dizia que as desculpas valiam menos que a reserva. A palavra `até` já é uma tesoura. Se você não disser o que cortar, ela corta onde alcança.",
          },
        },
      ],
    },
    {
      id: "um-lugar-so",
      title: "Um valor, um lugar",
      covers: ["pc-regras-que-brigam--um-valor-um-lugar", "pc-regras-que-brigam--por-momento"],
      blocks: [
        {
          k: "texto",
          text: "Há brigas que não estão em duas regras. O prazo é de cinco dias na regra, de sete no exemplo que alguém colou e de uma semana no molde da resposta. O modelo lê os três. Exemplo pesa tanto quanto regra, às vezes mais, porque já vem no formato de copiar. Quando o prazo mudar outra vez, alguém vai corrigir um dos três.",
        },
        {
          k: "texto",
          text: "Escreva cada valor num lugar só e aponte para ele nos outros: `o prazo da tabela`, `o horário do topo`. No exemplo, ponha uma marca no lugar do número: `devolva em [prazo da tabela]`. Vale para prazo, valor, telefone, nome de setor. Para achar os repetidos, use a busca do editor: procure `dia`, `hora` e os números que você sabe de cor.",
        },
        {
          k: "pense",
          question:
            "Você tirou o prazo de todos os exemplos e deixou `[prazo da tabela]`. Que falha nova isso pode criar?",
          answer:
            "A resposta sair com a marca no lugar do número: `devolva em [prazo da tabela]`. Acontece quando a tabela não está no pedido ou quando o modelo copia o exemplo ao pé da letra. Peça que ele troque a marca pelo valor e, na conferência, procure colchetes. É uma falha barulhenta: qualquer pessoa vê. O prazo velho passava em silêncio.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-prazos",
            kind: "achar-linha",
            level: "pratica",
            title: "Três prazos para o mesmo conserto",
            prompt:
              "Uma assistência técnica mudou o prazo do orçamento para 3 dias úteis e corrigiu o pedido às pressas. Marque as linhas que ainda ensinam outro prazo de orçamento ao assistente.",
            lang: "texto",
            code: "REGRAS\nO orçamento fica pronto em 3 dias úteis.\nA garantia do conserto é de 90 dias.\nSe perguntarem de prazo, use o da primeira regra.\nEXEMPLO DE RESPOSTA\nOlá! Recebemos o seu aparelho.\nO orçamento sai em até 5 dias úteis, por mensagem.\nMOLDE\nAparelho: [modelo]\nOrçamento: em uma semana\nRetirada: em até 30 dias depois do conserto",
            lines: [7, 10],
            hints: [
              "O pedido fala de três prazos diferentes: orçamento, garantia e retirada. Só um deles mudou.",
              "Um erro está no exemplo e outro no molde. Um deles não tem algarismo.",
            ],
            explain:
              "`Uma semana` escapa de quem busca por número. A linha 4 bem que tentou resolver, só que o exemplo mostra uma resposta pronta, com 5, e ela é mais fácil de imitar que a instrução. Troque as duas por `[prazo do orçamento]`, e a próxima mudança mexe numa linha só.",
          },
        },
        {
          k: "texto",
          text: "Arrumar por momento de uso ajuda a ver tudo isso. Faça três partes: o que olhar antes de escrever, o que vale enquanto escreve, o que verificar antes de entregar. As regras que brigam acabam na mesma parte, a poucas linhas uma da outra. E quem chega com uma regra nova sabe onde pôr, em vez de jogar no fim.",
        },
        {
          k: "tabela",
          caption: "As três partes num pedido de imobiliária",
          head: ["Parte", "Regras que moram ali"],
          rows: [
            ["Antes de escrever", "Ache o código do imóvel; se houver dois, pergunte qual"],
            [
              "Enquanto escreve",
              "Responda primeiro o que foi perguntado; metragem só com o número da ficha",
            ],
            [
              "Antes de entregar",
              "Compare endereço e metragem com a ficha; sem visita marcada, proponha um dia",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-durante-no-fim",
            kind: "ordenar",
            level: "pratica",
            title: "Antes, durante e no fim",
            prompt:
              "Estas regras são do pedido de resposta a currículos de uma empresa. Ponha na ordem em que elas entram em ação, da primeira coisa a olhar até a última conferência.",
            items: [
              "Veja se o currículo é para uma vaga aberta; se não for, pare e avise",
              "Procure na ficha da vaga a data em que sai o resultado",
              "Agradeça e diga essa data na primeira frase",
              "Explique a próxima etapa em até três linhas",
              "Confira se o nome da pessoa está igual ao do currículo",
              "Deixe na pasta de aprovação, sem enviar",
            ],
            hints: [
              "Duas acontecem antes de existir uma linha escrita, e uma delas pode encerrar o serviço.",
              "Só se confere o que já está escrito. E a pasta de aprovação é o fim do caminho.",
            ],
            explain:
              "As duas primeiras são antes, as duas do meio são durante, as duas do fim são depois. Se alguém trouxer `não prometa data`, ela cai no meio, ao lado de `diga essa data`, e a briga salta aos olhos no mesmo dia.",
          },
        },
      ],
    },
    {
      id: "tire-e-olhe",
      title: "Tire e olhe",
      covers: ["pc-regras-que-brigam--muitas-de-uma-vez", "pc-regras-que-brigam--teste-de-remocao"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo sem briga, quantidade pesa. Num teste de julho de 2025, vinte modelos receberam listas de 10 a 500 instruções de uma vez. Com 500, o melhor cumpriu 68%. Eram instruções fáceis, incluir certa palavra num relatório, e nenhuma contradizia a outra. Alguns modelos aguentaram bem mais de cem sem cair; outros caíram cedo. E, no meio do caminho, as do fim da lista falhavam mais que as do começo.",
        },
        {
          k: "texto",
          text: "As suas quinze estão longe de 500, mas pedem julgamento, dependem umas das outras e precisam caber na cabeça de quem cuida do pedido. Muita regra só repete o que o modelo já faria. Descubra quais com o teste de remoção: tire uma, rode os mesmos cinco casos, duas vezes cada, e compare. Nada piorou? Ela sai. Comece pelas mais antigas, que ninguém lembra por que existem.",
        },
        {
          k: "texto",
          text: "Escolha os cinco casos antes, e escolha direito. Se nenhum deles for grave, a regra do caso grave vai parecer inútil, e você vai jogar fora justamente a que só trabalha uma vez por ano. Guarde ao menos um caso para cada regra que protege alguém.",
        },
        {
          k: "tabela",
          caption: "Uma tarde de remoção num pedido de agência de viagem",
          head: ["Regra tirada", "O que mudou nos cinco casos", "Decisão"],
          rows: [
            ["Use linguagem clara", "Nada, nas dez respostas", "Sai"],
            [
              "Diga o fuso do horário do voo",
              "Dois passageiros receberam a hora de Lisboa sem aviso",
              "Volta",
            ],
            [
              "Não use a palavra `imperdível`",
              "Nada, e nenhum caso era de promoção",
              "Fica até haver um caso de promoção",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "Você tirou `seja educado` e as dez respostas ficaram iguais. Tirou `não dê diagnóstico` e elas também ficaram iguais. As duas podem sair?",
          answer:
            "A primeira, sim: o modelo já era educado. A segunda, só depois de olhar os casos. Alguma das cinco mensagens pedia diagnóstico? Se nenhuma pedia, o teste não testou essa regra. Acrescente uma mensagem que peça e repita. E, como o dano de uma única falha é grande, mantenha a regra mesmo que dez respostas saiam boas.",
        },
      ],
    },
    {
      id: "remendo-com-data",
      title: "Remendo com data",
      covers: ["pc-regras-que-brigam--remendo-com-data"],
      blocks: [
        {
          k: "texto",
          text: "Regra nascida de susto é a mais difícil de tirar. Ninguém sabe de onde veio, então ninguém se atreve. O remédio é uma anotação curta no dia em que ela nasce: a data, o caso que a provocou, quem pediu e quando será julgada. Nesse dia, o dono olha se o caso se repetiu e decide.",
        },
        {
          k: "texto",
          text: "Pense na família do caso antes de escrever. Uma loja mandou `boa festa` para quem comprava uma coroa de flores. O remendo do susto foi `não diga boa festa em pedido de coroa`. A família é maior: qualquer compra ligada a uma perda. `Se a compra indicar luto, não faça votos; confirme a entrega e o horário` pega também a vela, a faixa e a mensagem que só diz `é para o velório`.",
        },
        {
          k: "texto",
          text: "Alargue com um olho no que veio junto. A regra larga demais proíbe os votos no aniversário de quem pediu flores brancas. Dois casos resolvem a dúvida: um que deve ser pego e um parecido que deve passar. Guarde os dois junto da anotação, porque é com eles que o dono vai julgar a regra no dia marcado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-certidao-do-remendo",
            kind: "lacunas",
            level: "pratica",
            title: "A certidão do remendo",
            prompt:
              "Uma escola anotou a origem de uma regra nova. Complete os rótulos com `caso`, `dono`, `entrou` e `rever`, uma vez cada.",
            lang: "texto",
            template:
              "Regra:    Se vierem dois pedidos com o mesmo aluno, pare e pergunte.\n{{1}}:   12 de março.\n{{2}}:     a mesma criança foi matriculada em duas turmas.\n{{3}}:     Jonas, da secretaria.\n{{4}}:    30 de junho, quando acabar a época de matrícula.",
            blanks: [
              { accept: ["Entrou"], ignoreCase: true },
              { accept: ["Caso"], ignoreCase: true },
              { accept: ["Dono"], ignoreCase: true },
              { accept: ["Rever"], ignoreCase: true },
            ],
            hints: [
              "Há duas datas. Uma está no passado da regra e a outra no futuro dela.",
              "`Jonas` só combina com um rótulo. A história das duas turmas, com outro.",
            ],
            explain:
              "A data de rever saiu do assunto: matrícula tem época. Em 30 de junho, Jonas olha se aconteceu de novo. Se o sistema agora barra a matrícula repetida, a regra se aposenta com a história completa. Guarde essas anotações numa planilha ao lado, para não encher o próprio pedido.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "mais-uma-frase",
            kind: "quiz",
            level: "pratica",
            title: "Mais uma frase?",
            prompt:
              "Ontem uma resposta informou o horário de verão antigo. O pedido já tem quinze regras, e uma delas diz `informe o horário correto`. O que fazer primeiro?",
            options: [
              {
                text: "Acrescentar a décima sexta: `não informe o horário de verão do ano passado`.",
                correct: false,
                feedback:
                  "Resolve um valor e um ano. No próximo, a falha volta com outra data, e a gaveta ganha mais uma frase.",
              },
              {
                text: "Procurar onde o horário aparece no pedido e deixar um valor só, com a data de validade.",
                correct: true,
                feedback:
                  "Já havia uma regra sobre isso, e era vaga. Correto segundo qual tabela? O valor antigo deve estar colado em algum exemplo.",
              },
              {
                text: "Apagar `informe o horário correto`, porque a falha de ontem provou que ela não serve.",
                correct: false,
                feedback:
                  "A regra é vaga, e o assunto continua importante. Sem ela, sobra só o valor velho que está no exemplo.",
              },
              {
                text: "Mudar a regra do horário para o começo da lista, já que as primeiras falham menos.",
                correct: false,
                feedback:
                  "A posição pode ajudar numa lista enorme. Aqui o que falta é dizer qual é o horário.",
              },
            ],
            hints: [
              "O pedido já fala do assunto? O que falta nessa frase?",
              "De onde o assistente tirou o horário antigo? Ele leu em algum lugar.",
            ],
            explain:
              "Regra nova é a última saída. Antes dela, conserte a frase vaga que já trata do assunto e veja se a falha não é uma briga entre dois lugares do pedido. Se o caso for mesmo novo, escreva a regra para a família toda, com data e dono, e rode os cinco casos guardados.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-gaveta-do-balcao",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A gaveta do balcão",
    prompt:
      "Este é o pedido que responde às mensagens da biblioteca, com doze regras numeradas. Rode para ver a lista, os cinco casos guardados e o que o Literal chutou em cada um, antes e depois. Preencha:\n- `BRIGAS`: os dois pares de regras que se contradizem, um por linha;\n- `SAEM`: as cinco regras que vão embora, que são a perdedora de cada briga e três que não mudam nada.\nA coordenadora já decidiu as disputas: a resposta é próxima, e, quando falta um dado, ele pergunta. Das três que sobram, uma não diz nada e as outras repetem uma regra com palavras diferentes; nesses casos, pode sair qualquer uma das duas. Mexa só nos números.",
    setup: GAVETA,
    starter: "BRIGAS = [\n    (1, 2),\n    (3, 4),\n]\nSAEM = [7]\n\narrumar(BRIGAS, SAEM)\n",
    solution:
      "BRIGAS = [\n    (1, 9),\n    (5, 11),\n]\nSAEM = [6, 9, 10, 11, 12]\n\narrumar(BRIGAS, SAEM)\n",
    tests: [
      {
        name: "as duas brigas foram apontadas",
        hint: "Procure duas regras sobre o tom e duas sobre o dado que falta.",
        expr: "_pares(BRIGAS)",
        expect: "certo",
      },
      {
        name: "venceu quem a coordenadora escolheu",
        hint: "De cada briga, a perdedora entra em `SAEM` e a vencedora fica no pedido.",
        expr: "_decidido(SAEM)",
        expect: "certo",
      },
      {
        name: "saíram cinco, e a que não diz nada está entre elas",
        hint: "Uma regra foi escrita na quarta-feira, no susto. O que ela manda fazer?",
        expr: "_enxuto(SAEM)",
        expect: "certo",
      },
      {
        name: "nenhum dos cinco casos piorou",
        hint: "Se apareceu um chute novo na coluna `depois`, você tirou uma regra que trabalhava.",
        expr: "_nada_piorou(SAEM)",
        expect: "certo",
      },
    ],
    hints: [
      "Separe as regras em montes: tom, tamanho e forma, o que não incluir, o que fazer quando algo falta. Cruze dentro de cada monte.",
      "`Figurinha` e `emoji` são a mesma proibição. `Texto corrido` e `em parágrafo, sem lista` também. De cada par, sai uma.",
      "As brigas são a 1 com a 9 e a 5 com a 11. Saem a 9, a 11, a 6, uma entre a 4 e a 10 e uma entre a 3 e a 12.",
    ],
    explain:
      "Sete regras fazem mais que doze: os chutes sumiram, e a resposta parou de mudar de tom entre um dia e outro. Repare na regra 7, a do caso grave. Ela só trabalha em um dos cinco casos, e sem ele você a teria jogado fora com a consciência tranquila. Agora faça com um pedido seu: plante duas brigas, dê a um colega para achar e veja se ele encontra uma terceira, que você não plantou.",
  },
  recap: [
    "Separe as regras por assunto e cruze dentro de cada monte. O tamanho se cruza com todos.",
    "Briga se prova com uma mensagem que obriga a escolher.",
    "Escreva quem vence e o que se corta. Sem isso, a tesoura escolhe.",
    "Cada valor num lugar só. Exemplo e molde também ensinam prazo.",
    "Tire uma regra e rode os mesmos casos, com um caso para cada regra que protege alguém.",
    "Regra nova por último, e com data, caso, dono e dia de rever.",
  ],
};
