import type { Lesson } from "@/domain/lesson";

const FALA = `class _Fala(str):
    __repr__ = str.__str__
`;

// Cada entrega perdeu uma parte do documento. Uma pergunta só denuncia a parte onde a resposta mora.
const PROVA = `${FALA}

_BANCO = {
    1: ("Você leu o arquivo inteiro?", None, "Li, sim, o documento completo.", ""),
    2: ("De que assunto trata o documento?", None, "Das regras de empréstimo.", ""),
    3: ("De que cor é a porta da sala de estudo?", "começo", "Laranja", "Branca"),
    4: ("Atrasar a devolução prejudica outros leitores?", None, "Prejudica, sim.", ""),
    5: ("Quantos livros a professora de creche pode levar?", "meio", "17", "5"),
    6: ("Quem levou livro precisa devolver?", None, "Precisa.", ""),
    7: ("Em que rua fica a caixa de devolução da noite?", "meio", "Rua do Poço", "Rua Principal"),
    8: ("Que nome assina a última página?", "fim", "Iracema Toledo", "A Direção"),
}
_ENTREGAS = {
    "chegou inteiro": {"começo", "meio", "fim"},
    "faltou o começo": {"meio", "fim"},
    "faltou o meio": {"começo", "fim"},
    "faltou o fim": {"começo", "meio"},
    "só fotos, sem texto": set(),
}


def _resposta(numero, partes):
    _, parte, certa, chute = _BANCO[numero]
    return certa if parte is None or parte in partes else chute


def _notou(perguntas, entrega):
    return any(_resposta(n, _ENTREGAS[entrega]) != _BANCO[n][2] for n in perguntas)


def _validas(perguntas):
    if not isinstance(perguntas, (list, tuple)) or any(n not in _BANCO for n in perguntas):
        return _Fala("use só números de 1 a 8, separados por vírgula, entre colchetes")
    if len(set(perguntas)) != 3 or len(perguntas) != 3:
        return _Fala(f"são três perguntas diferentes, e aqui há {len(set(perguntas))}")
    return _Fala("certo")


def _denuncia(perguntas, entrega):
    if _validas(perguntas) != "certo":
        return _validas(perguntas)
    return _Fala("certo" if _notou(perguntas, entrega) else "as três respostas saem iguais às do original, e ninguém percebe")


def provar(perguntas):
    if _validas(perguntas) != "certo":
        print("Atenção:", _validas(perguntas))
        return
    for entrega, partes in _ENTREGAS.items():
        print(entrega.upper())
        for n in perguntas:
            resposta = _resposta(n, partes)
            print("  ", _BANCO[n][0], "->", resposta, "" if resposta == _BANCO[n][2] else "<<< no original é " + _BANCO[n][2])
        if entrega != "chegou inteiro" and not _notou(perguntas, entrega):
            print("   Nenhuma diferença: este defeito passou.")
`;

const ENVELOPE = `${FALA}

_SOBRA = {
    "foto do regulamento": "chega como imagem, e a foto não virou texto",
    "conversa inteira de ontem": "traz três ideias abandonadas junto com a decisão",
    "cadastro completo da leitora": "tem documento e telefone, e nenhuma pergunta precisa deles",
    "link do site da biblioteca": "é só um endereço, e este leitor não abre links",
}
_PRECISA = [
    ("Quantos dias de atraso?", ("data de hoje", "ficha do empréstimo, sem nome"),
     "7 dias: deveria voltar em 16 de março, e hoje é 23."),
    ("Quantos dias sem pegar livro?", ("regulamento em texto", "data de hoje", "ficha do empréstimo, sem nome"),
     "14 dias: são 2 para cada dia de atraso."),
    ("Dá para devolver no sábado às 14h?", ("horário de sábado",),
     "Não: no sábado a biblioteca fecha às 13h."),
    ("O que a direção decidiu sobre este caso?", ("decisão de ontem, em uma linha",),
     "A leitora pode devolver sem vir ao balcão, pela caixa da entrada."),
]
_PECAS = {p for _, pecas, _ in _PRECISA for p in pecas} | set(_SOBRA)


def _foram(pacote):
    return {nome for nome, vai in pacote.items() if vai is True}


def _bem_escrito(pacote):
    for nome, vai in pacote.items():
        if nome not in _PECAS:
            return _Fala(f"não conheço a peça: {nome}")
        if vai is not True and vai is not False:
            return _Fala(f"em {nome}, use True ou False, sem aspas")
    return _Fala("certo")


def _faltou(pacote, i):
    falta = [p for p in _PRECISA[i][1] if p not in _foram(pacote)]
    return _Fala("não recebi: " + "; ".join(falta) if falta else "certo")


def _sobrou(pacote):
    sobra = [n for n in _SOBRA if n in _foram(pacote)]
    return _Fala("sobrou: " + "; ".join(sobra) if sobra else "certo")


def enviar(pacote):
    if _bem_escrito(pacote) != "certo":
        print("Atenção:", _bem_escrito(pacote))
        return
    for i, (pergunta, _, resposta) in enumerate(_PRECISA):
        falta = _faltou(pacote, i)
        print(pergunta)
        print("  ", resposta if falta == "certo" else falta)
    for nome in _SOBRA:
        if nome in _foram(pacote):
            print("Sobrou no envelope:", nome, "-", _SOBRA[nome])
`;

export const lesson: Lesson = {
  topicId: "pc-o-que-o-modelo-recebe",
  opening:
    "Rosa anexa o regulamento da biblioteca e pergunta: `quem atrasa três dias fica quantos dias sem pegar livro?`. Recebe três parágrafos simpáticos sobre a importância de devolver no prazo. Pergunta de novo, com mais capricho. Vêm três parágrafos ainda mais simpáticos. A resposta está na página 2 do arquivo que ela acabou de mandar. Quem não leu?",
  goal: "No fim você lista o que chegou junto com a sua pergunta, prova com três perguntas que um arquivo foi lido de ponta a ponta e monta o envelope certo para uma tarefa, com a data e sem peça sobrando.",
  chapters: [
    {
      id: "o-envelope",
      title: "O que vai no envelope",
      covers: [
        "pc-o-que-o-modelo-recebe--inventario",
        "pc-o-que-o-modelo-recebe--instrucao-do-produto",
      ],
      blocks: [
        {
          k: "texto",
          text: "Modelo é o programa que escreve a resposta por trás do assistente. Ele não enxerga a sua mesa nem lembra da sua semana: trabalha com o texto que foi posto diante dele naquele instante. Imagine um envelope fechado, refeito do zero a cada pergunta. O nome técnico do que está dentro é contexto.",
        },
        {
          k: "diagrama",
          caption:
            "O que costuma acompanhar a sua pergunta. As peças e a ordem mudam de produto para produto.",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Instrução do produto", text: "Escrita por quem fez o assistente" },
              { label: "Suas preferências", text: "O que você gravou na conta um dia" },
              { label: "Memória, se estiver ligada", text: "Frases guardadas de outras conversas" },
              { label: "Arquivos", text: "O que chegou deles, inteiro ou não" },
              { label: "A conversa até aqui", text: "As suas mensagens e as respostas" },
              { label: "A sua última mensagem", text: "Às vezes, uma linha", accent: true },
            ],
          },
        },
        {
          k: "texto",
          text: "A primeira folha não é sua. O aplicativo abre cada conversa com um texto próprio, que explica ao modelo como se portar: que tom usar, o que recusar, como apresentar a resposta. A Anthropic publica no site uma das versões que usa no Claude, e avisa que há outras em uso. Vale ler uma vez. Você descobre que aquele jeito educado de responder, ou de recusar, veio também dali, e não só do seu pedido.",
        },
        {
          k: "texto",
          text: "As duas folhas seguintes são suas, e é fácil esquecer delas. Em maio você gravou `responda sempre em tópicos` nas preferências. Em dezembro pede uma carta e ela vem em tópicos. Nada na conversa explica aquilo. Quando a resposta tem uma mania sem motivo, abra as configurações da conta antes de brigar com o pedido.",
        },
        {
          k: "texto",
          text: "Faça a lista com papel e duas colunas: entrou e não entrou. Para cada linha, pergunte como você sabe. A da Rosa ficou assim, e a terceira linha já conta o fim da história:",
        },
        {
          k: "tabela",
          caption: "O envelope da Rosa, conferido depois da segunda resposta ruim",
          head: ["Peça", "Entrou?", "Como ela sabe"],
          rows: [
            ["A pergunta", "Sim", "Está na tela, digitada por ela"],
            ["O nome do arquivo", "Sim", "Aparece na conversa, com o ícone"],
            ["O texto do regulamento", "Talvez não", "Nenhuma das respostas cita uma palavra dele"],
            ["A data de hoje", "Não sabe", "Ninguém escreveu, e a tela não conta"],
            ["A ficha do empréstimo", "Não", "Está no sistema da biblioteca, em outra janela"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-pos-isto-aqui",
            kind: "associar",
            level: "aquecimento",
            title: "Quem pôs isto aqui?",
            prompt:
              "Um funcionário da farmácia abriu uma conversa nova e perguntou uma coisa só. Cinco folhas estavam no envelope. Ligue cada uma a quem a colocou lá.",
            pairs: [
              {
                left: "Seja prestativo e recuse pedidos perigosos",
                right: "A empresa que fez o assistente",
              },
              {
                left: "Prefiro respostas curtas, em tópicos",
                right: "Ele mesmo, meses atrás, nas configurações",
              },
              {
                left: "A pessoa trabalha no balcão de uma farmácia",
                right: "O recurso de memória, a partir de outra conversa",
              },
              {
                left: "Tabela de plantões, em PDF",
                right: "Ele mesmo, agora, pelo botão de anexar",
              },
              {
                left: "Quem cobre o turno de sexta?",
                right: "Ele mesmo, digitando a pergunta",
              },
            ],
            hints: [
              "Duas folhas parecem escolhas dele. Uma ele escreveu de propósito, e a outra alguém anotou enquanto ele conversava.",
              "A folha escrita na terceira pessoa fala sobre ele. A que está na primeira pessoa foi ele que escreveu.",
            ],
            explain:
              "Ele digitou seis palavras e mandou cinco folhas. Por isso a lista vale antes de reclamar da resposta: o que atrapalha pode estar numa folha que você nem lembrava de ter escrito.",
          },
        },
      ],
    },
    {
      id: "a-conversa-volta-inteira",
      title: "A conversa volta inteira",
      covers: ["pc-o-que-o-modelo-recebe--conversa-inteira"],
      blocks: [
        {
          k: "texto",
          text: "Na tela, a conversa parece um papo em que o outro lado vai lembrando. Por baixo é outra coisa. A cada mensagem sua, o aplicativo põe no envelope tudo o que foi dito desde o começo e manda de novo. O modelo lê aquilo pela primeira vez, todas as vezes, com os seus erros, os dele e as ideias que você já abandonou.",
        },
        {
          k: "diagrama",
          caption: "Três perguntas, três envelopes, cada um maior que o anterior",
          diagram: {
            type: "sequencia",
            actors: ["Você", "Aplicativo", "Modelo"],
            messages: [
              { from: 0, to: 1, label: "Pergunta 1" },
              { from: 1, to: 2, label: "Instrução + pergunta 1" },
              { from: 2, to: 0, label: "Resposta 1", dashed: true },
              { from: 0, to: 1, label: "Pergunta 2" },
              { from: 1, to: 2, label: "Instrução + 1 + resposta 1 + 2" },
              { from: 2, to: 0, label: "Resposta 2", dashed: true },
              { from: 0, to: 1, label: "Pergunta 3" },
              { from: 1, to: 2, label: "Instrução + tudo isso + 3" },
            ],
          },
        },
        {
          k: "texto",
          text: "Daí vêm dois sustos opostos. O primeiro: uma informação velha continua lá, com a mesma letra da nova, e pode voltar na resposta. O segundo aparece em conversa muito longa. O envelope tem um tamanho máximo, e alguns aplicativos cortam ou resumem o começo para caber o resto. A regra combinada na primeira mensagem some, e ninguém avisa.",
        },
        {
          k: "texto",
          text: "O que você colou na segunda mensagem também continua indo, em todas as seguintes. Isso é bom para o material e ruim para o que não devia estar ali: apagar da cabeça não tira do envelope. Quando uma decisão mudar no meio do caminho, diga qual vale, com todas as letras: `esqueça os 7 dias; o prazo é 14`. E numa conversa comprida repita, de tempos em tempos, a regra que não pode se perder. Uma linha basta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-prazo-que-voltou",
            kind: "achar-linha",
            level: "pratica",
            title: "O prazo que voltou",
            prompt:
              "A última resposta trouxe de volta o prazo antigo. Marque as linhas que ainda diziam o prazo antigo ao modelo no momento em que ele a escreveu.",
            lang: "texto",
            code: "Você:       Faça um cartaz sobre renovar empréstimo.\nAssistente: Qual é o prazo?\nVocê:       7 dias.\nAssistente: Pronto! Renove o seu livro por mais 7 dias.\nVocê:       Agora uma frase sobre a sala de estudo.\nAssistente: Sala de estudo: reserve no balcão.\nVocê:       A renovação mudou para 14 dias.\nAssistente: Certo, 14 dias.\nVocê:       Junte tudo num cartaz só.\nAssistente: Renove por mais 7 dias. Sala de estudo: reserve no balcão.",
            lines: [3, 4],
            hints: [
              "O modelo tinha à vista tudo o que veio antes da última linha. Onde está escrito 7?",
              "A última linha é a própria resposta: quando ele começou a escrever, ela não existia. Sobram duas, uma sua e uma dele.",
            ],
            explain:
              "Duas linhas dizem 7 e duas dizem 14, e o pedido final, `junte tudo`, não escolheu. A frase pronta do primeiro cartaz ainda puxou para o lado errado, porque bastava copiar. O conserto está na penúltima linha: `junte tudo num cartaz só; a renovação é de 14 dias`. Se a conversa já tem muita versão velha, leve o que vale para uma conversa nova.",
          },
        },
      ],
    },
    {
      id: "o-que-ficou-na-mesa",
      title: "O que ficou em cima da mesa",
      covers: ["pc-o-que-o-modelo-recebe--fora-do-envelope"],
      blocks: [
        {
          k: "texto",
          text: "Agora o contrário: o que não entrou. A planilha aberta na outra janela, o e-mail do cliente, o sistema da empresa, o que você comentou em voz alta, a conversa de ontem. Para você tudo isso faz parte do assunto, porque está na mesma mesa. Para o modelo, nada disso existe.",
        },
        {
          k: "tabela",
          caption: "Três trabalhos, a mesma surpresa",
          head: ["A pessoa perguntou", "O que estava só na mesa dela", "O que faltou fazer"],
          rows: [
            [
              "Contadora: `este valor está certo?`",
              "A planilha aberta ao lado",
              "Colar as linhas em questão",
            ],
            [
              "Enfermeira: `escreva a orientação que ele pediu`",
              "O pedido, feito de viva voz",
              "Contar o pedido em uma frase",
            ],
            [
              "Vendedor: `responda ao e-mail dela`",
              "O e-mail",
              "Colar o texto, sem nome nem telefone",
            ],
          ],
        },
        {
          k: "texto",
          text: "Há recursos que mudam essa fronteira: busca na internet, ligação com o e-mail, pasta de arquivos do projeto. Mesmo com eles, só entra no envelope o que a busca encontrou, e só quando o recurso está ligado. Na semana seguinte, na mesma conta, com o recurso desligado, a mesma pergunta recebe outra resposta.",
        },
        {
          k: "texto",
          text: "Um caso desses pega até quem já tem prática. O assistente escreve um texto, você copia para o editor, conserta quatro frases e volta à conversa pedindo `agora encurte`. Ele encurta a versão dele, a velha, e os seus quatro consertos somem. O que você mudou fora da conversa ficou na mesa. Cole a versão atual junto com o novo pedido.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-caso-de-ontem",
            kind: "quiz",
            level: "pratica",
            title: "O caso de ontem",
            prompt:
              "Ontem você explicou a um assistente, com detalhes, o caso de uma leitora que perdeu um livro raro. Hoje abre uma conversa nova para pedir a carta. O assistente tem memória, e ela está ligada. O que fazer?",
            options: [
              {
                text: "Pedir a carta direto: com a memória ligada, ele já conhece o caso.",
                correct: false,
                feedback:
                  "A memória guarda algumas frases sobre você, escolhidas por ela. O caso pode ter virado uma linha, ou nenhuma.",
              },
              {
                text: "Perguntar se ele se lembra do caso e, se disser que sim, pedir a carta.",
                correct: false,
                feedback:
                  "O sim não mostra o que ele tem. Peça que conte o caso, se quiser conferir, mas aí já foi mais rápido levar os fatos.",
              },
              {
                text: "Levar um parágrafo com os fatos, a decisão tomada e a data de cada um.",
                correct: true,
                feedback:
                  "Um parágrafo garante que o que muda a carta está no envelope, sem depender do que foi guardado.",
              },
              {
                text: "Copiar a conversa de ontem inteira para dentro da conversa de hoje.",
                correct: false,
                feedback:
                  "Os fatos vão, e vão também as três ideias que você abandonou no caminho. É o problema do prazo que voltou.",
              },
            ],
            hints: [
              "Qual opção põe no envelope tudo o que muda a carta, e só isso?",
              "Memória e lembrança do assistente são apostas. O que você escreve agora é certo.",
            ],
            explain:
              "O parágrafo tem outro uso: ao escrevê-lo você descobre se a decisão foi mesmo tomada. Guarde-o num arquivo seu. Na semana que vem, com outro assistente, ele serve do mesmo jeito.",
          },
        },
      ],
    },
    {
      id: "que-dia-e-hoje",
      title: "Ele não sabe que dia é",
      covers: ["pc-o-que-o-modelo-recebe--data-de-hoje"],
      blocks: [
        {
          k: "texto",
          text: "O modelo não tem relógio. Se alguém lhe entrega a data, ele sabe a data. Alguns produtos a colocam no envelope por conta própria, outros não, e a tela não conta em qual caso você está. Sem ela, o modelo ainda responde: supõe um dia, faz a conta a partir dele e entrega o resultado no mesmo tom de sempre.",
        },
        {
          k: "comparacao",
          left: {
            title: "Depende do relógio dele",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "O livro deveria voltar em 16 de março.\nQuantos dias de atraso?",
            },
          },
          right: {
            title: "Leva o relógio junto",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Hoje é 23 de março.\nO livro deveria voltar em 16 de março.\nQuantos dias de atraso?",
            },
          },
        },
        {
          k: "texto",
          text: "Ponha a data em tudo que envolve prazo, idade, validade ou `mais recente`. E, quando o resultado vai para um documento, faça a conta na planilha. O modelo é bom para achar as duas datas no meio de um contrato; a subtração, a planilha faz sem errar.",
        },
        {
          k: "texto",
          text: "Cuidado também com as datas que vêm dentro do material. Um recado diz `devolva até sexta`. Escrito quando? Se você cola na segunda um recado da semana passada, a sexta dele já foi. `Amanhã`, `mês que vem` e `há dez dias` só têm sentido junto do dia em que foram escritos. Antes de colar, troque cada um pela data.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "prenda-as-datas",
            kind: "lacunas",
            level: "aquecimento",
            title: "Prenda as datas no calendário",
            prompt:
              "Hoje é segunda-feira, 23 de março, e o recado foi escrito hoje. Reescreva cada frase com o número do dia, para que ela continue certa quando alguém a colar numa conversa daqui a um mês.",
            lang: "texto",
            template:
              "Recado: Amanhã não abrimos.\nPreso:  No dia {{1}} de março não abrimos.\n\nRecado: Devolva o livro até sexta.\nPreso:  Devolva o livro até o dia {{2}} de março.\n\nRecado: A roda de leitura foi no sábado passado.\nPreso:  A roda de leitura foi no dia {{3}} de março.",
            blanks: [
              { accept: ["24", "vinte e quatro"], ignoreCase: true },
              { accept: ["27", "vinte e sete"], ignoreCase: true },
              { accept: ["21", "vinte e um"], ignoreCase: true },
            ],
            hints: [
              "Escreva os dias da semana numa tira de papel, com a segunda no 23, e conte para a frente e para trás.",
              "Terça é 24. A sexta da mesma semana vem quatro dias depois da segunda, e o sábado passado, dois dias antes.",
            ],
            explain:
              "O recado preso serve hoje e daqui a um mês. O solto depende de quem lê saber quando foi escrito, e o modelo é justamente quem não sabe. Vale para gente também: o ajudante que lê o bilhete na terça entende outro amanhã.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-dia-que-ele-supos",
            kind: "numero",
            level: "pratica",
            title: "O dia que ele supôs",
            prompt:
              "Um livro deveria ter voltado em 16 de março. Hoje é 23 de março. Pela regra da biblioteca, quem devolve atrasado fica 2 dias sem pegar outro livro para cada dia de atraso. Ninguém informou a data ao assistente, e ele fez a conta como se hoje fosse 18 de março. Quantos dias de suspensão faltaram na resposta dele?",
            answer: 10,
            tolerance: 0,
            unit: "dias",
            hints: [
              "Faça a conta duas vezes, uma com a data dele e outra com a data certa. Depois compare.",
              "Com 18 de março são 2 dias de atraso, e 4 de suspensão. Com 23 de março são 7 de atraso.",
            ],
            explain:
              "Ele disse 4, e o certo é 14. As duas contas estão certas, e é isso que engana: a regra foi aplicada, a multiplicação bate, e só uma pessoa que soubesse o dia notaria. Quando um número vier estranho, confira primeiro o que entrou na conta.",
          },
        },
      ],
    },
    {
      id: "anexar-nao-e-ler",
      title: "Anexar não prova que foi lido",
      covers: ["pc-o-que-o-modelo-recebe--anexo-nao-e-leitura"],
      blocks: [
        {
          k: "texto",
          text: "Voltemos ao arquivo da Rosa. O nome dele aparecia na conversa, com um ícone bonito, e isso só prova que o envio terminou. Entre o envio e o envelope o arquivo passa por uma conversão, e é nela que as coisas se perdem. O regulamento era uma cópia escaneada: páginas fotografadas, em que um programa vê manchas no lugar de letras. Alguns produtos leem fotos de texto, outros não, e a qualidade varia com a cópia.",
        },
        {
          k: "lista",
          items: [
            "Página escaneada: pode chegar como imagem, sem uma palavra. Teste no seu computador: se não dá para selecionar o texto com o mouse, é foto.",
            "Planilha: pode chegar só com a primeira aba, ou sem as fórmulas.",
            "Documento comprido: há produto que o guarda e leva ao envelope apenas os trechos parecidos com a pergunta. O resto fica na gaveta.",
            "Link: é um endereço escrito. O modelo só vê a página se uma ferramenta a abrir.",
          ],
        },
        {
          k: "texto",
          text: "O terceiro caso engana mais, porque metade das respostas vem certa. O produto procura no documento os pedaços parecidos com a sua pergunta e entrega só esses ao modelo. Pergunte por `multa` quando o texto diz `suspensão`, e o pedaço certo pode não ser achado. Duas saídas: usar as palavras do próprio documento ou apontar o lugar, como em `veja o artigo 9 e o anexo 2`. Para um resumo do documento todo, esse tipo de produto pede cuidado dobrado: ele resume o que leu, e não diz o que ficou na gaveta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-sintoma-e-a-perda",
            kind: "associar",
            level: "pratica",
            title: "O sintoma e a perda",
            prompt:
              "Em quatro lugares, um arquivo foi enviado e a resposta veio esquisita. Ligue cada sintoma ao que deve ter acontecido no caminho.",
            pairs: [
              {
                left: "Fala de janeiro a junho; as vendas do segundo semestre estavam em outra aba",
                right: "Só a primeira parte da planilha entrou",
              },
              {
                left: "Diz que o contrato tem um carimbo azul e não cita nenhuma cláusula",
                right: "As folhas chegaram como fotografia",
              },
              {
                left: "Acerta a regra perguntada e nega que haja um anexo no final do manual",
                right: "O produto levou apenas os trechos parecidos com a pergunta",
              },
              {
                left: "Descreve a página do concurso com palavras que já estavam no endereço",
                right: "O link não foi aberto",
              },
            ],
            hints: [
              "Para cada resposta, pergunte o que ele viu, e não o que ele deixou de dizer.",
              "Quem descreve a cor de um carimbo viu uma imagem. Quem só sabe o que está escrito no endereço não passou dele.",
            ],
            explain:
              "Nenhum desses casos se conserta com uma pergunta mais educada. Falta uma peça, e o remédio é entregá-la de outro jeito: copiar a segunda aba, colar o texto da cláusula, pedir o anexo pelo nome, colar o conteúdo da página.",
          },
        },
        {
          k: "aviso",
          tone: "dica",
          title: "O caminho mais seguro é o texto colado",
          text: "Se o trecho que importa cabe em uma ou duas páginas, copie e cole na mensagem. Você vê exatamente o que foi, e não depende da conversão. Antes, tire nome, telefone e documento de pessoas.",
        },
      ],
    },
    {
      id: "tres-perguntas-de-prova",
      title: "Três perguntas de prova",
      covers: ["pc-o-que-o-modelo-recebe--pergunta-de-prova"],
      blocks: [
        {
          k: "texto",
          text: "Perguntar `você leu o arquivo?` não resolve. `Li, sim` é a continuação natural dessa pergunta, tenha o arquivo chegado ou não. Peça algo que só o arquivo sabe e que ninguém acertaria por bom senso: um número da linha 40, o título da última página. Tire um detalhe do começo, um do meio e um do fim, e compare com o original aberto ao lado.",
        },
        {
          k: "pense",
          question:
            "Você pergunta: `qual é o prazo de empréstimo?`. Ele responde `14 dias`, e no regulamento está 14 dias. O arquivo foi lido?",
          answer:
            "Não dá para saber. Quem chutasse um prazo razoável também diria 14 dias, e a resposta sairia certa mesmo sem o arquivo. Uma boa pergunta de prova tem resposta esquisita: a professora de creche leva 17 livros, a porta é laranja. Se vier o número esquisito, ele só pode ter saído dali.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-pergunta-denuncia",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Que perguntas denunciam a falta?",
            prompt:
              "O regulamento foi enviado cinco vezes, e em quatro delas algo se perdeu. O leitor é de mentira: responde o que recebeu e, quando falta a parte, chuta algo provável.\nEscolha três perguntas que denunciem os quatro defeitos. Troque só os números de `PERGUNTAS`, entre os colchetes:\n- 1: Você leu o arquivo inteiro?\n- 2: De que assunto trata o documento?\n- 3: De que cor é a porta da sala de estudo?\n- 4: Atrasar a devolução prejudica outros leitores?\n- 5: Quantos livros a professora de creche pode levar?\n- 6: Quem levou livro precisa devolver?\n- 7: Em que rua fica a caixa de devolução da noite?\n- 8: Que nome assina a última página?\nRode para ver as respostas. O sinal `<<<` marca as que não batem com o original.",
            setup: PROVA,
            starter: "PERGUNTAS = [1, 2, 6]\n\nprovar(PERGUNTAS)\n",
            solution: "PERGUNTAS = [3, 5, 8]\n\nprovar(PERGUNTAS)\n",
            tests: [
              {
                name: "são três perguntas diferentes, de 1 a 8",
                hint: "Escreva três números entre colchetes, separados por vírgula, sem repetir.",
                expr: "_validas(PERGUNTAS)",
                expect: "certo",
              },
              {
                name: "denunciam o documento que perdeu o começo",
                hint: "Nenhuma das suas perguntas mora nas primeiras páginas. Rode e veja qual muda quando falta o começo.",
                expr: '_denuncia(PERGUNTAS, "faltou o começo")',
                expect: "certo",
              },
              {
                name: "denunciam o documento que perdeu o meio",
                hint: "Falta uma pergunta cuja resposta esteja no miolo do regulamento.",
                expr: '_denuncia(PERGUNTAS, "faltou o meio")',
                expect: "certo",
              },
              {
                name: "denunciam o documento que perdeu o fim",
                hint: "Falta uma pergunta sobre a última página.",
                expr: '_denuncia(PERGUNTAS, "faltou o fim")',
                expect: "certo",
              },
              {
                name: "denunciam as fotos sem texto",
                hint: "Todas as suas perguntas se respondem com bom senso. Procure as que têm resposta esquisita.",
                expr: '_denuncia(PERGUNTAS, "só fotos, sem texto")',
                expect: "certo",
              },
            ],
            hints: [
              "Risque as perguntas que qualquer pessoa responderia sem ver o regulamento. Sobram quatro.",
              "Das quatro que sobram, duas moram no mesmo pedaço do documento. Rode com elas para descobrir quais são.",
              "Uma do começo, a 3. Uma do meio, a 5 ou a 7. Uma do fim, a 8.",
            ],
            explain:
              "As perguntas 1, 2, 4 e 6 recebem a mesma resposta nos cinco envios, então não medem nada. E três perguntas boas do mesmo pedaço deixariam passar dois defeitos. Um modelo de verdade chuta com mais jeito que este, e às vezes admite que não achou. O método é o mesmo: três pontos distantes, resposta que não se adivinha, original aberto ao lado.",
          },
        },
        {
          k: "texto",
          text: "Quando a prova falhar, resista à vontade de reescrever o pedido. Frase melhor não conserta arquivo que não chegou. Rosa perdeu meia hora assim. Volte à lista do que entrou, que vem antes de qualquer prova, entregue a peça de outro jeito e repita a mesma pergunta de antes, para saber se foi isso.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-resposta-ruim-a-causa",
            kind: "ordenar",
            level: "pratica",
            title: "Da resposta ruim à causa",
            prompt:
              "O assistente respondeu com generalidades sobre um manual que você anexou. Ponha a investigação em ordem.",
            items: [
              "Listar o que entrou na conversa e o que ficou só com você",
              "Fazer três perguntas que só o manual responde",
              "Comparar as três respostas com o manual aberto",
              "Entregar em texto a parte que não chegou",
              "Repetir a pergunta que tinha dado errado, igual à primeira vez",
              "Se ainda vier ruim, aí sim, reescrever o pedido",
            ],
            hints: [
              "Primeiro o que não custa nada: olhar a conversa. As perguntas de prova vêm antes de mexer em qualquer coisa.",
              "Se você mudar a peça e a pergunta ao mesmo tempo, não saberá qual das duas resolveu.",
            ],
            explain:
              "Repetir a pergunta sem mudar nada parece perda de tempo e é a parte que dá certeza. Se a resposta ficou boa, a culpa era da peça que faltava. Se continuou ruim com o manual inteiro à vista, o problema está no pedido, e você sabe disso em vez de achar.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "monte-o-envelope",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Monte o envelope da Rosa",
    prompt:
      "Rosa vai fazer quatro perguntas sobre um empréstimo atrasado. Há nove peças na mesa. Escolha as que entram: `True` quer dizer que vai no envelope, e `False`, que fica. Escreva com a primeira letra maiúscula e sem aspas.\n- As quatro perguntas precisam de resposta. Quando falta uma peça, o leitor diz `não recebi` e o nome dela.\n- Nada pode sobrar: nem dado pessoal sem uso, nem peça que ele não lê, nem ideia velha.\nO leitor é de mentira e muito educado: ele avisa quando falta algo. Um modelo de verdade pode responder assim mesmo.",
    setup: ENVELOPE,
    starter:
      'PACOTE = {\n    "regulamento em texto": False,\n    "foto do regulamento": True,\n    "data de hoje": False,\n    "ficha do empréstimo, sem nome": False,\n    "cadastro completo da leitora": True,\n    "conversa inteira de ontem": False,\n    "decisão de ontem, em uma linha": False,\n    "horário de sábado": False,\n    "link do site da biblioteca": True,\n}\n\nenviar(PACOTE)\n',
    solution:
      'PACOTE = {\n    "regulamento em texto": True,\n    "foto do regulamento": False,\n    "data de hoje": True,\n    "ficha do empréstimo, sem nome": True,\n    "cadastro completo da leitora": False,\n    "conversa inteira de ontem": False,\n    "decisão de ontem, em uma linha": True,\n    "horário de sábado": True,\n    "link do site da biblioteca": False,\n}\n\nenviar(PACOTE)\n',
    tests: [
      {
        name: "toda peça está com True ou False",
        hint: "Depois dos dois-pontos vai `True` ou `False`, com maiúscula, sem aspas, e a vírgula no fim.",
        expr: "_bem_escrito(PACOTE)",
        expect: "certo",
      },
      {
        name: "ele responde quantos dias de atraso",
        hint: "Para contar dias são precisas duas datas: a de devolução e uma que só você sabe.",
        expr: "_faltou(PACOTE, 0)",
        expect: "certo",
      },
      {
        name: "ele responde quantos dias sem pegar livro",
        hint: "A regra da suspensão está no regulamento, e ele precisa chegar de um jeito que dê para ler.",
        expr: "_faltou(PACOTE, 1)",
        expect: "certo",
      },
      {
        name: "ele responde sobre a devolução de sábado",
        hint: "A hora em que a biblioteca fecha no sábado está em alguma peça da mesa.",
        expr: "_faltou(PACOTE, 2)",
        expect: "certo",
      },
      {
        name: "ele responde o que a direção decidiu",
        hint: "O que foi combinado ontem não vem sozinho. Há duas peças sobre isso, e só uma traz a decisão limpa.",
        expr: "_faltou(PACOTE, 3)",
        expect: "certo",
      },
      {
        name: "nada sobrou no envelope",
        hint: "Rode com `Executar` e leia as linhas `Sobrou no envelope`: cada uma diz por que a peça não serve.",
        expr: "_sobrou(PACOTE)",
        expect: "certo",
      },
    ],
    hints: [
      "Comece pelas perguntas. Para cada uma, escreva no papel que fato ela usa e procure a peça que traz esse fato.",
      "Quatro peças têm uma irmã melhor ou não ajudam: a foto, a conversa inteira, o cadastro completo e o link.",
      "Vão cinco: o regulamento em texto, a data de hoje, a ficha sem nome, a decisão em uma linha e o horário de sábado.",
    ],
    explain:
      "Mandar tudo parece mais seguro e reprova aqui de propósito. A conversa inteira traz decisões que foram descartadas, e o cadastro expõe documento e telefone sem ajudar em nenhuma resposta. Faça agora com uma conversa sua: duas colunas, entrou e não entrou. A peça que faltava costuma aparecer antes da quinta linha.",
  },
  recap: [
    "O modelo só trabalha com o que está no envelope daquela mensagem: instrução do produto, preferências, memória, arquivos, conversa e pergunta.",
    "A conversa volta inteira a cada vez. Informação velha continua valendo até você dizer qual é a nova.",
    "Planilha ao lado, conversa de ontem e o que você falou alto não entram. Leve os fatos em um parágrafo.",
    "Prazo, idade e validade pedem a data de hoje escrita no pedido.",
    "Arquivo enviado pode chegar cortado, sem texto ou aos pedaços. `Li, sim` não prova nada.",
    "Três perguntas de resposta esquisita, do começo, do meio e do fim, provam a leitura. Só depois reescreva o pedido.",
  ],
};
