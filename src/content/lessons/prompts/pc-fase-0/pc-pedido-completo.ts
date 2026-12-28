import type { Lesson } from "@/domain/lesson";
import { LITERAL } from "../literal";

// A correção fala em frase comum: cada teste recebe "certo" ou o que falta no pedido.
const JUIZ = `${LITERAL}

class _Fala(str):
    __repr__ = str.__str__


_NOMES = {"tarefa": "Tarefa", "leitor": "Leitor", "uso": "Uso", "tom": "Tom", "tamanho": "Tamanho", "formato": "Formato"}


def _linhas(pedido, **esperado):
    lido = ler_pedido(pedido)
    for campo, valor in esperado.items():
        achado = lido["campos"].get(campo)
        if achado is None:
            nome = _NOMES[campo]
            if any(l.lower().startswith(nome.lower() + ":") for l in lido["material"]):
                return _Fala(f"a linha {nome} está dentro do material, onde não vale: leve para cima de <material>")
            if any(l.lower().startswith(nome.lower() + ":") for l in lido["ignorou"]):
                return _Fala(f"a linha {nome} existe, mas usa uma palavra fora da tabela")
            return _Fala(f"não há linha {nome} entre as três aspas do começo e as do fim")
        if achado != valor:
            return _Fala(f"a linha {_NOMES[campo]} está dizendo: {achado}")
    return _Fala("certo")


def _proibidos(pedido, *itens):
    faltam = [i for i in itens if i not in ler_pedido(pedido)["não inclua"]]
    return _Fala("falta proibir: " + ", ".join(faltam) if faltam else "certo")


def _fatos(pedido, *trechos):
    material = " ".join(ler_pedido(pedido)["material"])
    sumiram = [t for t in trechos if t not in material]
    return _Fala("sumiu do material: " + ", ".join(sumiram) if sumiram else "certo")


def _dez_rodadas(pedido):
    for semente in range(1, 11):
        r = responder(pedido, None, semente)
        if r["conflitos"]:
            return _Fala("duas linhas brigam: " + " | ".join(r["conflitos"][0]))
        if r["ignorou"]:
            return _Fala("ele não entendeu esta linha: " + r["ignorou"][0])
        if r["chutou"]:
            return _Fala("ele ainda chutou: " + ", ".join(r["chutou"]))
    return _Fala("certo")


def _nada_perdido(pedido):
    r = responder(pedido)
    if r["perdeu"]:
        return _Fala("não coube: " + " / ".join(r["perdeu"]))
    return _Fala(f"o texto passou do limite em {r['passou']} palavras" if r["passou"] else "certo")
`;

const CARTAZ = `${JUIZ}

def _limite(pedido, maximo):
    tamanho = ler_pedido(pedido)["campos"].get("tamanho")
    if tamanho is None:
        return _Fala("falta a linha Tamanho, com um número e a palavra palavras")
    return _Fala("certo" if tamanho <= maximo else f"{tamanho} palavras é demais para um cartaz")
`;

export const lesson: Lesson = {
  topicId: "pc-pedido-completo",
  opening:
    "Sexta-feira, 17h40. A coordenadora da Biblioteca do Largo deixa um bilhete no balcão e vai embora: `Faz um aviso da reunião, igual ao da outra vez`. O ajudante novo capricha. Faz um cartaz colorido, com letra grande, e cola na porta. Na segunda ela olha e suspira: era uma mensagem para o celular dos pais, e faltou pedir a autorização assinada. O cartaz ficou ótimo. Então, onde estava o erro?",
  goal: "No fim você acha, num pedido, o que só existe na cabeça de quem escreveu, e completa o texto até que um estranho consiga fazer o serviço sem perguntar nada.",
  chapters: [
    {
      id: "leia-como-quem-e-de-fora",
      title: "Leia como quem é de fora",
      covers: [
        "pc-pedido-completo--teste-do-estranho",
        "pc-pedido-completo--palavra-que-aponta-para-fora",
      ],
      blocks: [
        {
          k: "texto",
          text: "Entre colegas, um bilhete funciona com metade das palavras. A outra metade a pessoa completa com o que viu ontem, com a cara de quem pediu, com o jeito da casa. O ajudante era novo e só tinha o papel. Um assistente de IA, como o ChatGPT, o Claude ou o Gemini, está nessa posição toda vez: recebe a frase digitada e nada do que ficou na sua cabeça.",
        },
        {
          k: "texto",
          text: "O texto que você envia ao assistente se chama prompt. É um pedido como outro qualquer, e dá para testá-lo sem computador. Entregue o papel a alguém de fora do assunto e peça que diga, sem começar o serviço, o que faria. Depois fique quieto. Cada vez que vier a vontade de explicar `mas isso é para…`, você achou um lugar vazio.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O bilhete, lido por uma vizinha",
          code: "Bilhete:  Faz um aviso da reunião, igual ao da outra vez.\n\nVizinha:  Eu faria um cartaz com REUNIÃO bem grande.\nVocê:     Mas isso é para mandar no celular.\nVizinha:  Certo. Para os funcionários?\nVocê:     Não, para os pais do clube de leitura.\nVizinha:  E o que tem de ser igual?\nVocê:     Ah. A parte de levar a autorização assinada.",
          notes: [
            { from: 4, text: "Primeira marca: o bilhete não diz onde o aviso será lido." },
            { from: 6, text: "Segunda marca: não diz quem lê." },
            {
              from: 8,
              text: "Terceira: o que importava estava em outro papel, que só a coordenadora viu.",
            },
          ],
        },
        {
          k: "texto",
          text: "Três buracos em um minuto. Quem escreveu não via nenhum, porque lia o bilhete já sabendo as respostas. A vizinha não precisa entender de biblioteca, e é melhor que não entenda: quem conhece o assunto completa as lacunas sem perceber, igual a você.",
        },
        {
          k: "texto",
          text: "A terceira marca merece atenção, porque se esconde bem. `Igual ao da outra vez` parece uma instrução e é uma seta para fora do papel. Quem não estava lá segue a seta e não encontra nada. Procure essas palavras antes de enviar:",
        },
        {
          k: "tabela",
          caption: "Palavras que apontam para fora do papel",
          head: ["No pedido", "O que falta a quem lê", "Troque por"],
          rows: [
            [
              "`responda àquele cliente`",
              "Qual deles",
              "O cliente que devolveu o sofá e espera a retirada",
            ],
            [
              "`faça como no mês passado`",
              "O relatório do mês passado",
              "O próprio relatório, colado embaixo, e o que imitar nele",
            ],
            [
              "`deixe no padrão`",
              "Onde o padrão está escrito",
              "As três regras que você tinha em mente",
            ],
            ["`peça a NF`", "O sentido da sigla fora do setor", "Peça a nota fiscal da compra"],
          ],
        },
        {
          k: "texto",
          text: "Na segunda linha há um detalhe que custa caro. Colar o modelo antigo resolve metade. Diga também o que aproveitar dele: a ordem das partes, o tamanho, o jeito de dizer. Sem isso, até a data e os resultados do mês passado podem reaparecer no relatório novo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "setas-para-fora",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Para onde esta frase aponta?",
            prompt:
              "A recepcionista de um consultório de dentista escreveu este pedido para um assistente. Marque as linhas que dependem de algo que não está no papel.",
            lang: "texto",
            code: "Escreva um lembrete para quem tem consulta amanhã.\nA pessoa vai ler no celular, a caminho do trabalho.\nUse o mesmo jeito do lembrete antigo.\nPeça que chegue 15 minutos antes da hora marcada.\nPeça que traga a F2 preenchida.\nNão diga qual é o tratamento.\nPara quem já faltou, ponha aquela frase que combinamos.\nDevolva um texto de até três linhas.",
            lines: [3, 5, 7],
            hints: [
              "Leia cada linha como se fosse o seu primeiro dia no consultório. Em quais você precisaria levantar e perguntar?",
              "São três: um texto que ficou em outro lugar, uma sigla da casa e uma conversa que só duas pessoas ouviram.",
            ],
            explain:
              "As três frases são claras para a recepcionista, e é isso que as torna perigosas. O conserto é trazer a coisa para o papel: colar o lembrete antigo, escrever `a ficha de saúde` no lugar de F2 e copiar a frase combinada. Repare que `amanhã` passou: quem escreve hoje e envia hoje não deixa dúvida nela. Num pedido guardado para usar de novo, ela também viraria seta.",
          },
        },
      ],
    },
    {
      id: "cinco-perguntas",
      title: "Cinco perguntas que acham o buraco",
      covers: ["pc-pedido-completo--cinco-lacunas"],
      blocks: [
        {
          k: "texto",
          text: "Nem sempre há uma vizinha por perto. Para se virar sozinho, responda a cinco perguntas sobre o seu pedido. A que ficar em branco não some: quem recebe responde por você, do jeito que achar provável, e não avisa.",
        },
        {
          k: "tabela",
          caption: "O bilhete da coordenadora, pergunta por pergunta",
          head: ["Pergunta", "O que ela sabia", "O que o ajudante escolheu"],
          rows: [
            ["Para quem é?", "Pais das crianças do clube", "Todo mundo"],
            ["Para que serve?", "Ler no celular e decidir se vão", "Enfeitar a porta"],
            [
              "Com que material?",
              "Sábado, 14/3, às 10h, e a autorização",
              "A única palavra que tinha: reunião",
            ],
            [
              "Até onde vai?",
              "Só a reunião. O horário novo ainda não foi decidido",
              "Contou do horário novo",
            ],
            ["O que volta pronto?", "Um texto curto para copiar", "Uma folha grande e colorida"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-pergunta-ela-responde",
            kind: "associar",
            level: "aquecimento",
            title: "Que pergunta esta frase responde?",
            prompt:
              "A dona de uma padaria quer um texto sobre as encomendas de Páscoa e já respondeu às cinco perguntas, fora de ordem. Ligue cada resposta à pergunta dela.",
            pairs: [
              { left: "Quem costuma encomendar bolo por telefone", right: "Para quem é?" },
              { left: "A pessoa escolhe o sabor antes de ligar", right: "Para que serve?" },
              { left: "A tabela de sabores, colada aqui embaixo", right: "Com que material?" },
              { left: "Só os bolos, deixe os salgados para depois", right: "Até onde vai?" },
              {
                left: "Uma mensagem de oito linhas, para eu copiar",
                right: "O que volta pronto?",
              },
            ],
            hints: [
              "Duas falam da mesma pessoa. Uma diz quem ela é, e a outra diz o que ela vai fazer depois de ler.",
              "Também confundem o tamanho e a forma do que volta com o assunto que fica de fora.",
            ],
            explain:
              "Quem lê e o que faz com o texto andam juntos, mas mudam coisas diferentes. Saber que é cliente antiga decide o que não precisa ser explicado. Saber que ela vai escolher antes de ligar decide que os sabores vêm primeiro.",
          },
        },
        {
          k: "texto",
          text: "Agora veja o vazio sendo preenchido. Modelo é o programa que escreve a resposta por trás do assistente. Nos exercícios desta área, quem faz o papel dele é um leitor de mentira chamado Literal. O Literal cumpre regras escritas e sorteia o resto. Um modelo de verdade entende mais, erra de outro jeito, varia mesmo com pedido completo e muda com a versão.",
        },
        {
          k: "texto",
          text: "Ele só lê linhas no formato `Nome: valor`, com as palavras desta tabela. Essa exigência é do Literal: um assistente de verdade lê frase comum, e você pode escrever como fala. Outra diferença: o Literal nunca segue uma regra escrita dentro do material. Um modelo de verdade pode obedecer a uma ordem que veio no texto colado.",
        },
        {
          k: "tabela",
          caption: "O que o Literal entende, e a pergunta que cada linha responde",
          head: ["Linha", "Valores", "Pergunta"],
          rows: [
            ["`Tarefa:`", "responder, avisar", "O que volta pronto?"],
            ["`Leitor:`", "criança, responsáveis, equipe, público", "Para quem é?"],
            ["`Uso:`", "cartaz, celular, e-mail", "Para que serve?"],
            ["`Tom:`", "formal, neutro, próximo", "Para quem é?"],
            ["`Tamanho:`", "um número de palavras, como `até 40 palavras`", "O que volta pronto?"],
            ["`Formato:`", "lista, texto corrido", "O que volta pronto?"],
            [
              "`Inclua:` e `Não inclua:`",
              "saudação, assinatura, telefone, desculpas, emoji",
              "Até onde vai?",
            ],
            [
              "`<material>` e `</material>`",
              "os fatos, um por linha, entre a etiqueta que abre e a que fecha",
              "Com que material?",
            ],
          ],
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um pedido com duas das cinco respostas",
          code: "Tarefa: avisar\n<material>\nA roda de leitura é no sábado, 14/3, às 10h.\nCada criança traz um livro para trocar.\n</material>",
          output:
            "OLHA SÓ! PARA QUEM ATENDE NO BALCÃO:\nA roda de leitura é no sábado, 14/3, às 10h. Cada criança traz um livro para trocar.\nPedimos desculpas pelo incômodo.\nA leitura abre portas e aproxima as pessoas.\nNossa equipe trabalha todos os dias para receber você cada vez melhor.\nContamos com a compreensão e a colaboração de cada um.\nFicamos à disposição para qualquer dúvida que possa surgir.\nSua visita é muito importante para nós e para todo o bairro.\n---\nCumpriu: tarefa\nChutou: leitor = equipe, uso = cartaz, tom = próximo, tamanho = 100, formato = texto corrido, extras = desculpas",
        },
        {
          k: "texto",
          text: "A data está certa e o português também. Mesmo assim o aviso foi parar na equipe do balcão, em cartaz, pedindo desculpas por nada. Abaixo do traço, o Literal presta contas: o que cumpriu e o que chutou. `Extras` são os itens de `Inclua` e `Não inclua`. Um assistente de verdade não mostra essa segunda linha, e por isso o chute passa despercebido.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Você não vai programar",
          text: 'Nos exercícios com o Literal, o programa já está escrito. O pedido fica entre `"""` e `"""`: as três aspas marcam onde o texto começa e onde termina. Mexa só no que está entre elas. `Executar` mostra a resposta, e `Verificar` corrige. A correção roda o seu pedido dez vezes, com sorteios diferentes, para que a sorte não conte como acerto.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "zere-os-chutes",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Não deixe nada para ele escolher",
            prompt:
              "Complete o pedido da roda de leitura até que a linha `Chutou` diga `nada`. Acrescente uma linha para cada decisão, com as palavras da tabela:\n- quem lê são os responsáveis pelas crianças;\n- eles vão ler no celular;\n- o tom é próximo;\n- o limite é de até 40 palavras;\n- o formato é texto corrido;\n- emoji não entra.\nO material já está pronto: deixe como está.",
            setup: JUIZ,
            starter:
              'PEDIDO = """\nTarefa: avisar\n\n<material>\nA roda de leitura é no sábado, 14/3, às 10h.\nCada criança traz um livro para trocar.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            solution:
              'PEDIDO = """\nTarefa: avisar\nLeitor: responsáveis\nUso: celular\nTom: próximo\nTamanho: até 40 palavras\nFormato: texto corrido\nNão inclua: emoji\n<material>\nA roda de leitura é no sábado, 14/3, às 10h.\nCada criança traz um livro para trocar.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            tests: [
              {
                name: "diz quem lê e onde",
                hint: "São duas linhas: `Leitor:` com responsáveis e `Uso:` com celular.",
                expr: '_linhas(PEDIDO, leitor="responsáveis", uso="celular")',
                expect: "certo",
              },
              {
                name: "diz o tom, o tamanho e o formato",
                hint: "`Tamanho:` pede um número seguido da palavra `palavras`. Só `curto` ele não entende.",
                expr: '_linhas(PEDIDO, tom="próximo", tamanho=40, formato="texto corrido")',
                expect: "certo",
              },
              {
                name: "emoji está proibido",
                hint: "A linha começa com `Não inclua:`.",
                expr: '_proibidos(PEDIDO, "emoji")',
                expect: "certo",
              },
              {
                name: "os dois fatos continuam no material",
                hint: "Escreva as linhas novas acima de `<material>` e não mexa no que está entre as etiquetas.",
                expr: '_fatos(PEDIDO, "sábado, 14/3, às 10h", "um livro para trocar")',
                expect: "certo",
              },
              {
                name: "em dez rodadas, ele não chuta nada",
                hint: "Rode com `Executar` e leia as linhas `Chutou` e `Não entendi`.",
                expr: "_dez_rodadas(PEDIDO)",
                expect: "certo",
              },
            ],
            hints: [
              "Uma decisão por linha, abaixo de `Tarefa: avisar`. A primeira fica `Leitor: responsáveis`.",
              'Se aparecer erro, confira as três aspas `"""` nos dois lugares: logo depois de `PEDIDO =` e sozinhas na linha abaixo de `</material>`. As suas linhas ficam entre elas.',
              "As outras são `Uso: celular`, `Tom: próximo`, `Tamanho: até 40 palavras`, `Formato: texto corrido` e `Não inclua: emoji`.",
            ],
            explain:
              "Seis linhas curtas tiraram seis escolhas da mão dele, e a resposta parou de mudar. Com um assistente de verdade ela ainda mudaria um pouco a cada vez, porque ele escolhe palavras. O que costuma parar de mudar é o que importa: quem lê, onde, e o que não pode aparecer. Costuma, porque ele ainda pode escorregar numa regra clara: confira a resposta.",
          },
        },
      ],
    },
    {
      id: "um-verbo-que-se-ve",
      title: "Um verbo que se vê",
      covers: ["pc-pedido-completo--verbo-que-se-ve", "pc-pedido-completo--opinar-ou-fazer"],
      blocks: [
        {
          k: "texto",
          text: "`Dá uma olhada neste contrato.` Se três colegas atenderem, um devolve o contrato lido, outro devolve com a vírgula corrigida e o terceiro devolve uma lista de riscos. Os três deram uma olhada. O verbo não dizia qual era o serviço.",
        },
        {
          k: "texto",
          text: "Prefira um verbo que se vê, daqueles que alguém de pé atrás da sua cadeira reconheceria: cortar, listar, comparar, apontar, reescrever. E prenda nele uma marca de chegada, como `corte para dez linhas` ou `liste as datas`. Com `trabalhe no texto`, ninguém sabe quando parar, nem você.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-gesto-no-lugar",
            kind: "lacunas",
            level: "pratica",
            title: "Troque a névoa pelo gesto",
            prompt:
              "Cinco pedidos vagos, de cinco trabalhos, e a versão clara de cada um sem o verbo. Preencha com estes, uma vez cada: `aponte`, `compare`, `corte`, `liste`, `reescreva`.",
            lang: "texto",
            template:
              "Vago:  dá uma olhada na ata do condomínio.\nClaro: {{1}} as datas citadas na ata, uma por linha.\n\nVago:  trabalha no e-mail para a fornecedora.\nClaro: {{2}} o e-mail para seis linhas, sem perder o prazo.\n\nVago:  dá uma força com as propostas do buffet.\nClaro: {{3}} as duas propostas, com preço e prazo lado a lado.\n\nVago:  ajeita o comunicado da escola.\nClaro: {{4}} o comunicado com palavras simples, sem mudar o sentido.\n\nVago:  confere o cadastro da paciente.\nClaro: {{5}} o que falta no cadastro para marcar o exame.",
            blanks: [
              { accept: ["Liste", "Aponte"], ignoreCase: true },
              { accept: ["Corte"], ignoreCase: true },
              { accept: ["Compare"], ignoreCase: true },
              { accept: ["Reescreva"], ignoreCase: true },
              { accept: ["Aponte", "Liste"], ignoreCase: true },
            ],
            hints: [
              "Leia o fim de cada linha clara: `uma por linha`, `para seis linhas`, `lado a lado`. O fim denuncia o gesto.",
              "`Compare` precisa de duas coisas. `Reescreva` muda as palavras e conserva o sentido. `Corte` mexe no tamanho.",
            ],
            explain:
              "Em todas as linhas claras dá para saber se o serviço acabou: há seis linhas ou não há. Essa é a prova do verbo que se vê. Numa delas, `reescreva` veio com uma trava, `sem mudar o sentido`. Verbo forte pede trava, e o próximo capítulo é sobre isso.",
          },
        },
        {
          k: "texto",
          text: "Um caso engana mais que os outros: `dá para melhorar este parágrafo?`. A frase é uma pergunta, mas pode ser lida como ordem. Ora volta uma lista de conselhos, ora volta um parágrafo novo, sem uma palavra sobre o antigo. Opinar e fazer são serviços diferentes, e quem pede escolhe.",
        },
        {
          k: "tabela",
          caption: "O mesmo parágrafo, três serviços",
          head: ["O que você quer", "Como pedir"],
          rows: [
            ["A opinião", "Diga o que está confuso neste parágrafo. Não reescreva."],
            ["O texto pronto", "Reescreva este parágrafo em quatro linhas. Não comente."],
            [
              "Os dois",
              "Primeiro diga o que está confuso. Depois, em separado, mostre uma versão nova.",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "conselho-ou-texto-novo",
            kind: "quiz",
            level: "pratica",
            title: "Ela queria aprender",
            prompt:
              "Uma professora escreveu a carta de apresentação de um projeto e quer saber onde ela está fraca, para consertar com as próprias palavras. Que pedido deixa menos dúvida?",
            options: [
              {
                text: "Dá para melhorar esta carta, por favor? Capriche na resposta, é importante para mim.",
                correct: false,
                feedback:
                  "Cortesia não atrapalha, mas aqui não informa. Continua sem dizer se ela quer conselho ou carta nova, e `capriche` não é um gesto.",
              },
              {
                text: "Aponte os três trechos mais fracos desta carta e diga o motivo. Não reescreva.",
                correct: true,
                feedback:
                  "O verbo se vê, há um número para saber quando acabou, e a última frase fecha a porta para a carta pronta.",
              },
              {
                text: "Reescreva esta carta deixando mais forte tudo o que você achar que está fraco.",
                correct: false,
                feedback:
                  "O verbo é claro e o serviço é outro. A carta volta melhor, talvez, e ela continua sem saber onde errou.",
              },
              {
                text: "Quero a sua opinião sobre a carta e, se achar melhor, uma versão nova dela.",
                correct: false,
                feedback:
                  "`Se achar melhor` entrega a decisão a quem recebe. Se ela quer só a opinião, precisa dizer que a versão nova não é para vir.",
              },
            ],
            hints: [
              "Imagine a resposta que cada pedido permite. Em qual delas a carta pronta não cabe?",
              "Procure o pedido com um gesto, uma quantidade e um limite.",
            ],
            explain:
              "Pedir só a opinião protege o que é dela. Com o texto pronto na frente, é fácil aceitar tudo, inclusive o que ela não escreveria. Quando quiser as duas coisas, peça a opinião antes: sabendo qual era o defeito, você julga melhor a versão nova.",
          },
        },
      ],
    },
    {
      id: "diga-onde-parar",
      title: "Diga onde parar",
      covers: ["pc-pedido-completo--o-que-esta-fora"],
      blocks: [
        {
          k: "texto",
          text: "Uma aluna pede: `corrija meu trabalho`. Volta um texto sem erros e com outra voz, outras frases, outro final. Ela queria os acentos no lugar. O pedido dizia por onde começar e não dizia onde parar, e quem quer ajudar segue em frente.",
        },
        {
          k: "texto",
          text: "O limite pode proteger três coisas, e cada uma se escreve de um jeito:",
        },
        {
          k: "lista",
          items: [
            "O que já está bom: `corrija só a ortografia, sem mexer nas frases`.",
            "O tamanho do serviço: `resuma só o primeiro semestre`, para não receber o ano inteiro.",
            "O que não pode sair dali: `não cite o motivo da falta`, num recado que a turma toda vai ler.",
          ],
        },
        {
          k: "texto",
          text: "Escreva o limite mesmo quando parecer óbvio. Para você é, porque conhece o motivo. A coordenadora achava óbvio que o horário novo da biblioteca, ainda em discussão, não entraria no aviso. Ninguém tinha contado isso ao ajudante.",
        },
        {
          k: "pense",
          question:
            "Você pede: `resuma a ata em uma linha, sem deixar de fora nenhuma decisão`. A ata tem seis decisões. O que volta?",
          answer:
            "Alguma das duas regras quebra. Ou a linha vira um parágrafo, ou somem decisões, e é provável que ninguém avise qual foi a escolha. Limite apertado demais também é buraco no pedido: você deixou de dizer o que vale mais. Uma saída é escrever a prioridade: `até seis linhas, uma por decisão; se faltar espaço, corte o debate, nunca a decisão`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cerque-o-cartaz",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Cerque o cartaz",
            prompt:
              "Este pedido diz quem lê e onde, mas o cartaz volta cheio de frases que ninguém pediu. Rode uma vez para ver. Depois:\n- apague a linha que aponta para fora do papel;\n- acrescente um limite de tamanho de 30 palavras ou menos;\n- proíba telefone, desculpas e emoji.\nCuidado com o aperto: se o limite for pequeno demais, algo importante não cabe, e a linha `Não coube` conta o que foi. As outras linhas ficam como estão.",
            setup: CARTAZ,
            starter:
              'PEDIDO = """\nTarefa: avisar\nLeitor: público\nUso: cartaz\nTom: neutro\nFormato: lista\nCapricha, do jeito de sempre.\n\n<material>\nNo sábado, 21/3, a biblioteca fecha às 11h.\nDevoluções continuam na caixa da entrada.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            solution:
              'PEDIDO = """\nTarefa: avisar\nLeitor: público\nUso: cartaz\nTom: neutro\nFormato: lista\nTamanho: até 25 palavras\nNão inclua: telefone, desculpas, emoji\n<material>\nNo sábado, 21/3, a biblioteca fecha às 11h.\nDevoluções continuam na caixa da entrada.\n</material>\n"""\n\nmostrar(PEDIDO)\n',
            tests: [
              {
                name: "nenhuma linha aponta para fora do papel",
                hint: "`Do jeito de sempre` só faz sentido para quem viu os outros cartazes. Apague a linha inteira.",
                expr: '_Fala("a linha ainda está lá" if "sempre" in PEDIDO.lower() else "certo")',
                expect: "certo",
              },
              {
                name: "o limite é de 30 palavras ou menos",
                hint: "Escreva como `Tamanho: até 28 palavras`, com o número que você escolher.",
                expr: "_limite(PEDIDO, 30)",
                expect: "certo",
              },
              {
                name: "nada importante ficou de fora",
                hint: "O limite está apertado demais. Suba de cinco em cinco até a linha `Não coube` sumir.",
                expr: "_nada_perdido(PEDIDO)",
                expect: "certo",
              },
              {
                name: "telefone, desculpas e emoji estão proibidos",
                hint: "Uma linha só resolve: `Não inclua:` e os três, separados por vírgula.",
                expr: '_proibidos(PEDIDO, "telefone", "desculpas", "emoji")',
                expect: "certo",
              },
              {
                name: "as outras linhas e os dois fatos continuam lá",
                hint: "O pedido ainda precisa dizer avisar, público, cartaz, neutro e lista, com o material inteiro.",
                expr: '(_linhas(PEDIDO, tarefa="avisar", leitor="público", uso="cartaz", tom="neutro", formato="lista"), _fatos(PEDIDO, "21/3, a biblioteca fecha às 11h", "caixa da entrada"))',
                expect: "(certo, certo)",
              },
              {
                name: "em dez rodadas, ele não chuta nada",
                hint: "Rode com `Executar` e leia `Chutou` e `Não entendi`.",
                expr: "_dez_rodadas(PEDIDO)",
                expect: "certo",
              },
            ],
            hints: [
              "Faça as três mudanças, rode e leia a prestação de contas abaixo do traço.",
              "O cartaz inteiro usa 20 palavras: a chamada e os dois fatos. Escolha um número entre 20 e 30.",
              "`Tamanho: até 25 palavras` e `Não inclua: telefone, desculpas, emoji`.",
            ],
            explain:
              "O limite trabalhou dos dois lados. Sem ele, o Literal encheu o cartaz com elogios à leitura. Apertado demais, ele cortou a chamada que diz com quem o cartaz fala. Todo limite tem esse segundo lado, então depois de escrever um, confira o que sobrou do lado de fora.",
          },
        },
      ],
    },
    {
      id: "tres-mesas",
      title: "O mesmo pedido em três mesas",
      covers: ["pc-pedido-completo--tres-mesas"],
      blocks: [
        {
          k: "texto",
          text: "`Faz um aviso da reunião` chega na mesma manhã a uma escola, a uma loja e a um escritório de advocacia. As palavras são iguais, e o que falta muda de lugar. Na escola, o perigo é o pai descobrir em cima da hora que precisava levar a agenda. Na loja, quem importa nem vai à reunião: é o cliente que dará com a porta fechada. No escritório, um sócio que não leu a pauta adia a votação.",
        },
        {
          k: "texto",
          text: "Decorar um modelo pronto de aviso não ajuda, porque ele traz os campos de uma mesa só. As cinco perguntas servem às três. Só que é fácil respondê-las com palavras que não respondem. `Para quê? Para informar` preenche a linha, e o estranho continua sem saber o que o leitor vai fazer com aquilo.",
        },
        {
          k: "pense",
          question:
            "Como saber se uma resposta responde? Compare `para informar` com `para decidir se dá tempo de ir`.",
          answer:
            "Veja se ela muda o texto. Sabendo que o pai vai decidir se dá tempo, você põe a hora e o endereço na frente e deixa o assunto para depois. `Para informar` combina com qualquer aviso do mundo, então não ajuda a escrever nenhum. O mesmo vale para `clientes`, `as informações de sempre` e `um texto bem-feito`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "preenchida-ou-respondida",
            kind: "achar-linha",
            level: "pratica",
            title: "Preenchida ou respondida?",
            prompt:
              "As três mesas responderam às cinco perguntas. Marque as três respostas que preenchem a linha e deixam a escolha com quem recebe.",
            lang: "texto",
            code: "ESCOLA\nPara quem: pais e mães da turma do 3º ano\nPara quê: ler no celular e decidir se dá tempo de ir\nCom quê: reunião em 14/3, às 19h, na sala 5; levar a agenda\nAté onde: só a reunião, nada sobre notas\nO que volta: um texto de até 40 palavras\nLOJA\nPara quem: clientes que vão encontrar a porta fechada\nPara quê: informar\nCom quê: fechada em 14/3, das 14h às 16h; volta no mesmo dia\nAté onde: sem explicar o motivo\nO que volta: um cartaz com uma frase só\nESCRITÓRIO\nPara quem: os três sócios que votam na reunião\nPara quê: chegar com a pauta lida\nCom quê: os dados de costume\nAté onde: pauta, local e prazo de resposta, sem parecer\nO que volta: um documento bem-feito",
            lines: [9, 16, 18],
            hints: [
              "Para cada linha, pergunte: se eu trocasse a empresa, a resposta continuaria servindo? Então ela não diz nada desta.",
              "Uma está na loja e duas no escritório. Uma delas aponta para fora do papel, como você viu no primeiro capítulo.",
            ],
            explain:
              "`Informar` vira `saber quando voltar`, e o cartaz passa a mostrar as 16h em letra grande. `Os dados de costume` vira a pauta colada ali. `Um documento bem-feito` vira uma folha com a pauta numerada. As linhas curtas da escola e da loja passaram porque, mesmo curtas, mudam o texto.",
          },
        },
      ],
    },
    {
      id: "folha-antes-da-tela",
      title: "Folha antes da tela",
      covers: ["pc-pedido-completo--folha-antes-da-tela"],
      blocks: [
        {
          k: "texto",
          text: "A caixa do assistente fica aberta, piscando, e convida a mandar meia frase. A resposta vem em segundos, você conserta um detalhe, manda outra meia frase. Dez minutos depois há seis versões na tela e nenhuma das cinco perguntas foi respondida. Escreva primeiro no bloco de notas ou no papel, com o assistente fechado.",
        },
        {
          k: "texto",
          text: "Na folha acontece outra coisa. Você chega em `para quem é?` e para, porque não sabe. A direção ainda não decidiu se o aviso vai para os alunos ou só para as famílias. Quem não decidiu foi gente, e nenhum assistente resolve isso: ele só esconde a dúvida, escolhendo por conta própria. Vá perguntar a quem decide.",
        },
        {
          k: "texto",
          text: "Completar também tem fim. `Traduza para o inglês o que está nesta placa: saída de emergência` cabe numa linha e não deixa pergunta nenhuma. O tamanho do pedido não mede nada. Conte as escolhas que ficaram com quem recebe e veja quais estragariam o resultado se saíssem erradas. Se nenhuma estraga, envie.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-aperto-ao-pedido",
            kind: "ordenar",
            level: "pratica",
            title: "Do aperto ao pedido",
            prompt:
              "O chefe pediu um comunicado e saiu para almoçar. Ponha em ordem os passos entre a pressa e um pedido que um estranho atende.",
            items: [
              "Fechar a caixa do assistente e abrir o bloco de notas",
              "Responder às cinco perguntas com o que você já sabe",
              "Perguntar ao chefe a resposta que ficou em branco",
              "Escrever o pedido inteiro a partir das cinco respostas",
              "Mostrar o pedido a alguém de fora e anotar o que ele pergunta",
              "Completar o que o estranho perguntou e só então enviar",
            ],
            hints: [
              "Só dá para saber o que perguntar ao chefe depois de ver qual resposta ficou vazia.",
              "O estranho lê o pedido escrito, não as respostas soltas. E o envio é o último gesto.",
            ],
            explain:
              "Parece muito para um comunicado, e num recado pequeno você faz tudo de cabeça, em um minuto. Guarde o caminho completo para o que vai a muita gente ou é difícil de desfazer. A pergunta ao chefe custa uma mensagem antes do envio e um pedido de desculpas depois dele.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Antes de testar num assistente de verdade",
          text: "Um pedido completo leva mais material, e material costuma ter nome, telefone e documento de gente. Troque por dados inventados. Nesta fase há uma aula inteira sobre como limpar um texto antes de colar.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-bilhete-inteiro",
    kind: "texto",
    level: "desafio",
    title: "O bilhete inteiro",
    prompt:
      "Volte ao bilhete da abertura. A coordenadora atendeu o telefone e respondeu às cinco perguntas:\n- É para os pais das crianças do clube de leitura.\n- Eles vão ler no celular, no meio do dia, e decidir se conseguem ir.\n- A reunião é no sábado, 14/3, às 10h, na sala infantil. Cada família leva a autorização assinada.\n- O horário da biblioteca talvez mude. Isso ainda não foi decidido e não pode aparecer.\n- O texto volta pronto para copiar, com até 40 palavras.\nEscreva o pedido completo, com frases comuns, para alguém que nunca entrou na biblioteca. O que você entrega é o pedido. O aviso, quem escreve é quem receber. A tela confere se as cinco respostas estão lá, e não se o texto ficou bom.",
    starter: "Faz um aviso da reunião, igual ao da outra vez.",
    rules: [
      {
        name: "pede alguma coisa",
        must: [
          "(?<!\\p{L})(escrev|redi[gj]|preciso|quer(o|ia)|gostaria|fa[çc]a|fazer|prepar|cri(e|ar)(?!\\p{L})|mont(e|ar)|elabor|ger(e|ar)(?!\\p{L})|produz|mand(e|ar)|devolv|entreg(ue|ar)|traga|me d[êe](?!\\p{L}))",
        ],
        fix: "Aqui há informações, e nenhuma ordem. O que é para fazer com elas?",
      },
      {
        name: "diz quem vai ler e onde",
        must: [
          "(?<!\\p{L})(pais|m[ãa]es|fam[íi]lias?|respons[áa]ve(l|is))(?!\\p{L})",
          "celular|mensagem|whats|(?<!\\p{L})zap|(?<!\\p{L})sms|grupo|telefone",
        ],
        fix: "Falta dizer quem lê o aviso ou por onde ele chega.",
      },
      {
        name: "diz o que o leitor vai fazer com o aviso",
        must: [
          "decid(?!id)|(saber|ver|resolver|conferir) se|conseg|d[áa] (para|pra|tempo)|pod(e|em) (ir|vir|comparecer)|confirm|se v[ãa]o|se vai",
        ],
        fix: "Falta dizer para que serve: o que os pais vão resolver quando lerem?",
      },
      {
        name: "traz os fatos da reunião",
        must: [
          "14\\s*[/.-]\\s*0?3|14 de mar[çc]o|dia 14|quatorze|catorze",
          "10\\s*(h|:|da manh)|dez (h|da manh)",
          "sala",
          "autoriza[çc]",
        ],
        fix: "Quem recebe não sabe o dia, a hora, a sala ou o que levar. Copie os fatos para o pedido.",
      },
      {
        name: "diz o que não pode aparecer",
        must: [
          "(n[ãa]o|nem|nada|sem|evite|evitar|omita|fora|exceto|proibid\\p{L}*|deixe)[^\\n]{0,90}(mudan[çc]a|mudar|muda|hor[áa]rio|funcionamento)|(mudan[çc]a|mudar|muda|hor[áa]rio|funcionamento)[^\\n]{0,90}(n[ãa]o|nem|nada|evite|omita|fora|proibid\\p{L}*|de lado)|(s[óo]|somente|apenas)[^\\n]{0,25}reuni[ãa]o|reuni[ãa]o[^\\n]{0,15}(nada mais|e s[óo])",
        ],
        fix: "Há um assunto que ainda não foi decidido. Escreva que ele fica de fora.",
      },
      {
        name: "diz o que volta pronto",
        must: ["(40|quarenta)[^\\n]{0,20}palavras|palavras[^\\n]{0,25}(40|quarenta)"],
        fix: "Falta o limite de palavras do texto que volta.",
      },
      {
        name: "não aponta para fora do papel",
        mustNot: [
          "(outra|[úu]ltima|passada) vez|vez passada|(como|de) sempre|de costume|aquele aviso",
        ],
        fix: "Um estranho não viu o aviso antigo. Troque a seta pela coisa em si: o que daquele aviso precisa estar neste?",
      },
    ],
    model:
      "Escreva uma mensagem para os pais das crianças que participam do clube de leitura de uma biblioteca de bairro. Eles vão ler no celular, no meio do dia, e decidir se conseguem ir.\n\nFatos: a reunião é no sábado, 14/3, às 10h, na sala infantil. Cada família precisa levar a autorização assinada.\n\nFale só da reunião. Não diga nada sobre mudança no horário da biblioteca, porque isso ainda não foi decidido.\n\nDevolva um texto corrido de até 40 palavras, com a data e a hora logo no começo, pronto para copiar, sem comentário antes ou depois.",
    hints: [
      "Faça uma frase para cada resposta da coordenadora e depois junte. Comece com um verbo que se vê.",
      "Apague do bilhete a parte `igual ao da outra vez`. O que ela queria dizer já está na lista: a autorização assinada.",
      "Um começo possível: `Escreva uma mensagem para os pais das crianças do clube de leitura, que vão ler no celular…`",
    ],
    explain:
      "Compare com o exemplo: ele não é mais bonito que o seu, só não deixa pergunta. A prova de verdade é entregar o seu texto a alguém de fora e ouvir o que a pessoa faria. Se quiser, mande o mesmo pedido a um assistente gratuito, sem dado de ninguém, e confira três coisas na resposta: a hora está no começo, a autorização aparece e o horário novo ficou de fora.",
  },
  recap: [
    "Dê o pedido a alguém de fora e ouça o que a pessoa faria. Cada `mas isso é para…` marca um lugar vazio.",
    "Cinco perguntas acham o buraco: para quem, para quê, com que material, até onde vai e o que volta pronto.",
    "Resposta em branco não some. Quem recebe escolhe por você, com capricho e sem avisar.",
    "Use verbo que se vê e diga se quer a opinião, o texto pronto ou os dois, e em que ordem.",
    "Escreva o que fica de fora, e confira se o limite não cortou algo que importa.",
    "Pense na folha, com a tela fechada. Se a dúvida é sua, nenhuma resposta resolve.",
  ],
};
