import type { Lesson } from "@/domain/lesson";

/** Procura `miolo` entre o rótulo e o próximo rótulo, mesmo que a pessoa use mais de uma linha. */
const parte = (rotulo: string, miolo: string) =>
  `^[-*• \\t]*${rotulo}\\**:(?:(?!\\n[-*• \\t]*(?:tese|quem discorda diz|o que eu vi|aviso)\\**:)[\\s\\S])*?${miolo}`;

export const lesson: Lesson = {
  topicId: "ia-criacao-de-conteudo-com-ia",
  opening:
    "O Tomé dá aula de violão para adultos. Pediu ao Claude um texto sobre aprender música depois dos 40 e recebeu 600 palavras corretas, com `jornada`, `no seu próprio ritmo` e três tópicos em negrito. Publicou. Um aluno comentou: `quem escreveu isso?`. O que o Tomé sabe não estava lá: os alunos dele que começam por uma música inteira continuam vindo em junho, e os que começam pela partitura somem em abril.",
  goal: "No fim você escreve uma tese que alguém contestaria, decide o destino de cada afirmação pela fonte, reconhece e reescreve frase vazia, ordena as passadas de edição e redige um aviso honesto sobre o uso de IA.",
  chapters: [
    {
      id: "uma-frase-que-alguem-contestaria",
      title: "Uma frase que alguém contestaria",
      covers: ["ia-criacao-de-conteudo-com-ia--ponto-de-vista"],
      blocks: [
        {
          k: "texto",
          text: "Antes de abrir o Claude, escreva uma frase. Só uma, com a sua posição. `Aprender música faz bem` não é posição: ninguém discorda, e por isso ninguém continua lendo. `Adulto deve tocar uma música inteira antes de ver uma partitura` é. Metade dos professores de música vai reclamar, e a outra metade vai querer saber por quê.",
        },
        {
          k: "texto",
          text: "Há um teste rápido. Peça ao modelo um texto sobre o tema, sem contar nada da sua ideia. Se o resultado disser o mesmo que você diria, ainda não há o que publicar. O modelo escreve a média do que já existe. A sua frase precisa estar fora da média em algum ponto, e esse ponto é o texto.",
        },
        {
          k: "texto",
          text: "Tese boa também tem tamanho. `A educação musical precisa mudar` é grande demais para um artigo. `Adulto, no primeiro mês, sem partitura` cabe em duas páginas e dá para defender com uma turma. Se você precisa de `em geral` ou `de certa forma` para se sentir seguro, corte o alcance da frase em vez de amaciar o verbo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-e-tese",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Qual é tese",
            prompt:
              "O Tomé rascunhou seis frases para abrir o texto. Marque as três que são tese: alguém da área poderia discordar, e dá para defender com o que ele viu nas aulas.",
            lang: "texto",
            code: "A música é muito importante na vida das pessoas.\nAdulto deve tocar uma música inteira antes de ler partitura.\nExistem vários métodos para aprender violão.\nAula de violão em grupo ensina mais que aula particular no primeiro ano.\nCada pessoa aprende no seu próprio ritmo.\nMetrônomo no primeiro mês mais atrapalha do que ajuda.",
            lines: [2, 4, 6],
            hints: [
              "Para cada frase, imagine outro professor de violão lendo. Ele responderia `depende` ou `claro`?",
              "Três frases serviriam para abrir qualquer texto sobre música. As outras três compram uma briga.",
            ],
            explain:
              "Tese não precisa ser verdade provada. Precisa ser clara o bastante para alguém mostrar que está errada. O modelo tende a suavizar esse tipo de frase: `cada aluno é único, e ambos os caminhos têm vantagens`. Quando ele fizer isso, recuse. Você pode reconhecer a exceção no texto sem apagar a posição.",
          },
        },
      ],
    },
    {
      id: "o-que-so-voce-tem",
      title: "O que só você tem",
      covers: ["ia-criacao-de-conteudo-com-ia--materia-prima"],
      blocks: [
        {
          k: "texto",
          text: "A IA não estava na sala. Não viu a dona Odete, de 67 anos, tocar o refrão inteiro na terceira aula e chorar. Esse é o material: caso, número que você contou, erro que cometeu, foto, trecho. Texto genérico é falta de material, e trocar o tom não resolve.",
        },
        {
          k: "texto",
          text: "O melhor uso do Claude aqui é virar a mesa: ele pergunta e você responde. `Me entreviste sobre isto, uma pergunta por vez. Procure caso, número, erro e a objeção mais forte.` Responda falando, com o ditado do celular, porque falando a gente conta e escrevendo a gente enfeita. O rascunho sai das suas respostas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-proxima-pergunta",
            kind: "quiz",
            level: "pratica",
            title: "A próxima pergunta",
            prompt:
              "O Claude perguntou por que o Tomé começa por uma música inteira. Ele respondeu: `Porque motiva mais o aluno.` Que pergunta, em seguida, traz material para o texto?",
            options: [
              {
                text: "Quais são os benefícios da motivação no aprendizado musical?",
                correct: false,
                feedback:
                  "Convida a uma resposta de livro. Qualquer pessoa responderia, inclusive o próprio modelo.",
              },
              {
                text: "Conte de um aluno que mudou de comportamento. O que aconteceu?",
                correct: true,
                feedback:
                  "Isso. Pede uma pessoa, um momento e um fato, e só ele tem essa resposta.",
              },
              {
                text: "Você acha que motivação é importante para adultos também?",
                correct: false,
                feedback: "A resposta é sim, e o texto continua onde estava.",
              },
              {
                text: "Pode resumir a sua metodologia em três pontos principais?",
                correct: false,
                feedback:
                  "Resumo vem depois. Aqui faltava o caso, e três pontos trariam mais três frases gerais.",
              },
            ],
            hints: [
              "`Motiva mais` é uma conclusão. O que o Tomé viu para concluir isso?",
              "Escolha a pergunta que não dá para responder sem lembrar de alguém.",
            ],
            explain:
              "Se você responde em abstrato, a entrevista não anda. Diga ao Claude: `se eu responder com ideia geral, peça um exemplo antes de seguir`. Guarde as respostas em arquivo. Elas são a prova de que o texto é seu e servem para o próximo.",
          },
        },
      ],
    },
    {
      id: "cada-afirmacao-tem-origem",
      title: "Cada afirmação tem origem",
      covers: ["ia-criacao-de-conteudo-com-ia--fonte-conferida"],
      blocks: [
        {
          k: "texto",
          text: "Um dado falso no quarto parágrafo derruba os outros nove. Antes de publicar, passe o texto por uma tabela: cada afirmação que alguém pode conferir, de onde veio, o endereço que você abriu e a data. Há quatro destinos. Você viu ou mediu: é do autor. Você abriu a página e ela diz isso: cite a fonte. É juízo seu: escreva como opinião. O resto sai.",
        },
        {
          k: "texto",
          text: "Link sugerido pelo modelo é uma pista. Pode não existir, e pode existir e falar de outra coisa. Abra todos. E trecho de outra pessoa entra com o nome dela e a origem: a Lei de Direitos Autorais permite citar passagens para estudo, crítica ou polêmica, na medida do que o texto precisa. Copiar o artigo inteiro com um `fonte:` embaixo é outra coisa, e pede autorização.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-destino-de-cada-frase",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O destino de cada frase",
            prompt:
              "O Tomé conferiu seis afirmações do rascunho. Rode para ver o que ele achou (o estudo é inventado). Depois escreva, em `destino`, o que fazer com cada uma:\n- `autor`: ele viu ou contou, e pode mostrar;\n- `fonte`: a página abriu e diz isso;\n- `opiniao`: é juízo dele, e o texto precisa assumir;\n- `cortar`: não se sustenta.\nO programa mostra como o texto fica.",
            setup: `import unicodedata

FRASES = {
    1: ("Dos 14 alunos de 2026, 11 tocavam uma música inteira na oitava semana.", "Está no diário de aula dele, com as datas."),
    2: ("Tocar violão aumenta a inteligência em 15 pontos.", "O Claude deu um link. A página não existe."),
    3: ("Numa escola de piano, 30 alunos adultos deram a falta de tempo como principal motivo para parar.", "Ele abriu o estudo. Está escrito assim, na página 4."),
    4: ("Partitura no primeiro mês espanta o adulto.", "É o que ele pensa, depois de dez anos de aula."),
    5: ("Adultos esquecem 70% da aula em dois dias.", "A página existe. Ela fala de crianças e de vocabulário."),
    6: ("Dona Odete tocou o refrão inteiro na terceira aula.", "Ele estava lá, e ela autorizou contar."),
}


def limpo(valor):
    base = unicodedata.normalize("NFD", str(valor).strip().lower())
    return "".join(c for c in base if unicodedata.category(c) != "Mn")


def escolhas(destino):
    return {n: limpo(destino.get(n, "")) for n in FRASES}


def mostrar(destino):
    for n, (frase, achado) in FRASES.items():
        print(f"{n}. {frase}")
        print(f"   O que ele achou: {achado}")
    print()
    print("COMO O TEXTO FICA")
    for n, onde in escolhas(destino).items():
        frase = FRASES[n][0]
        if onde == "autor":
            print("  ", frase)
        elif onde == "fonte":
            print("  ", frase, "[nome do estudo, página, data em que abri]")
        elif onde == "opiniao":
            print("   Na minha experiência:", frase[0].lower() + frase[1:])
        elif onde != "cortar":
            print(f"   (a frase {n} ainda não tem destino)")
`,
            starter: `destino = {
    1: "autor",
    2: "fonte",
    3: "",
    4: "",
    5: "",
    6: "",
}

mostrar(destino)
`,
            solution: `destino = {
    1: "autor",
    2: "cortar",
    3: "fonte",
    4: "opiniao",
    5: "cortar",
    6: "autor",
}

mostrar(destino)
`,
            tests: [
              {
                name: "o que ele viu ou contou sai como dele",
                hint: "Diário de aula e presença na sala são provas que ele pode mostrar.",
                expr: "[n for n in (1, 6) if escolhas(destino)[n] != 'autor']",
                expect: "[]",
              },
              {
                name: "o que a página diz vai com a fonte",
                hint: "Ele abriu e achou a frase. Falta dizer de onde veio.",
                expr: "escolhas(destino)[3]",
                expect: "'fonte'",
              },
              {
                name: "o juízo é assumido como opinião",
                hint: "Dez anos de aula dão autoridade para opinar. Não transformam a opinião em medida.",
                expr: "escolhas(destino)[4]",
                expect: "'opiniao'",
              },
              {
                name: "o que não se sustenta sai",
                hint: "Uma tem link que não abre. A outra abre e fala de outro assunto.",
                expr: "[n for n in (2, 5) if escolhas(destino)[n] != 'cortar']",
                expect: "[]",
              },
            ],
            hints: [
              "Leia só a segunda linha de cada item. Ela decide, e não o quanto a frase soa bem.",
              "Duas saem do texto. Duas são do Tomé. Sobram uma fonte e uma opinião.",
            ],
            explain:
              "A frase 5 é a mais perigosa: o link abre, o número está lá, e o estudo tratava de outra coisa. E note o que sobrou. O texto ficou menor e mais forte, porque agora ele se apoia em 11 alunos de carne e osso. Os 15 pontos de inteligência não faziam falta.",
          },
        },
      ],
    },
    {
      id: "frases-que-nao-dizem-nada",
      title: "Frases que não dizem nada",
      covers: [
        "ia-criacao-de-conteudo-com-ia--sinais-de-texto-vazio",
        "ia-criacao-de-conteudo-com-ia--voz",
      ],
      blocks: [
        {
          k: "texto",
          text: "Texto vazio tem sinais. A abertura anuncia o tema em vez de entrar nele. O adjetivo aparece sem prova: `resultado incrível`. Três palavras parecidas fazem o trabalho de uma. A frase nega uma coisa só para afirmar a outra. Há tópicos onde cabia um raciocínio, e a conclusão repete o começo. Uma pessoa também escreve assim, quando não tem o que dizer.",
        },
        {
          k: "texto",
          text: "O conserto não é trocar a palavra. Para cada frase vazia, faça uma pergunta: que fato está escondido aqui? `Os alunos têm ótimos resultados` esconde `11 de 14 tocavam uma música inteira na oitava semana`. Se não houver fato nenhum escondido, apague. O parágrafo quase sempre continua de pé sem ela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-frase-sai",
            kind: "achar-linha",
            level: "pratica",
            title: "Que frase sai",
            prompt:
              "Rascunho escrito para esta aula. Marque as três linhas que podem sumir sem que o leitor perca uma informação.",
            lang: "texto",
            code: "No mundo de hoje, aprender um instrumento é cada vez mais relevante.\nComecei a dar aula para adultos em 2016, numa garagem.\nNo primeiro ano, eu ensinava partitura desde a aula um.\nFoi uma experiência rica, intensa e transformadora.\nDos nove alunos daquele ano, dois chegaram a dezembro.\nEm 2017, troquei: música inteira primeiro, partitura no terceiro mês.\nIsso mostra que ensinar é muito mais do que transmitir conteúdo.\nEm dezembro, sete dos dez ainda estavam lá.",
            lines: [1, 4, 7],
            hints: [
              "Cubra uma linha com a mão e leia o resto. Faltou alguma coisa?",
              "Procure a que anuncia o tema, a que empilha adjetivos e a que tira uma lição sem precisar.",
            ],
            explain:
              "Leia as cinco que ficaram, em sequência. Elas contam uma história, têm datas e contagens e chegam à tese sem dizê-la. Repare também no que ele não pode afirmar: foram duas turmas pequenas, e outras coisas podem ter mudado de um ano para o outro. Dizer isso deixa o texto mais confiável.",
          },
        },
        {
          k: "texto",
          text: "Voz é o que sobra quando se tira o assunto. Dê ao Claude três textos seus, de preferência mensagens e e-mails, e peça uma descrição: tamanho de frase, palavras que você repete, humor, como começa e como termina. Corrija o que ele errou e guarde como guia. Ele serve para revisar mais do que para gerar: `compare este parágrafo com o guia e aponte o que não parece meu`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "traga-para-a-sua-voz",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Traga para a voz dele",
            prompt:
              "O programa mede as mensagens do Tomé e o parágrafo que o Claude escreveu por ele. Rode e compare. Depois reescreva o texto de `paragrafo`:\n- de três frases para cima, com média de até 12 palavras e nenhuma passando de 20;\n- sem as palavras vazias que o programa lista;\n- mantendo os dois fatos: turma de `14` pessoas e `oito` semanas.",
            setup: `import re
import unicodedata

MENSAGENS = [
    "Oi, gente. Amanhã é refrão. Tragam a palheta grossa, a fina escorrega.",
    "Quem faltou não perdeu nada que não dê para pegar em dez minutos. Me chama.",
    "Ficou feio no começo? Fica mesmo. Na quarta aula o dedo para de doer.",
]
VAZIAS = ["jornada", "transformador", "unico", "potencial", "proporcion", "conexao", "essencial", "fundamental", "incrivel", "enriquecedor"]


def simples(texto):
    base = unicodedata.normalize("NFD", str(texto).lower())
    return "".join(c for c in base if unicodedata.category(c) != "Mn")


def frases(texto):
    return [len(f.split()) for f in re.split(r"[.!?]+", str(texto)) if f.split()]


def media(texto):
    tamanhos = frases(texto)
    return sum(tamanhos) / len(tamanhos) if tamanhos else 0


def vazias(texto):
    return [v for v in VAZIAS if v in simples(texto)]


def mostrar(paragrafo):
    dele = " ".join(MENSAGENS)
    for nome, t in (("mensagens do Tomé", dele), ("parágrafo", paragrafo)):
        print(f"{nome}: {len(frases(t))} frases, média de {media(t):.1f} palavras, maior com {max(frases(t) or [0])}")
    print("palavras vazias:", ", ".join(vazias(paragrafo)) or "nenhuma")
    print("a lista completa:", ", ".join(VAZIAS))
`,
            starter: `paragrafo = """
Aprender violão na vida adulta é uma jornada transformadora que, além de
proporcionar momentos únicos de conexão consigo mesmo, permite que cada
aluno descubra o seu potencial ao longo de oito semanas, em uma turma
de 14 pessoas.
"""

mostrar(paragrafo)
`,
            solution: `paragrafo = """
A turma tem 14 pessoas. São oito semanas. Na primeira aula ninguém fala
de partitura, a gente toca o refrão. O dedo dói. Na oitava semana você
toca uma música do começo ao fim, para alguém que não é seu parente.
"""

mostrar(paragrafo)
`,
            tests: [
              {
                name: "as frases têm o tamanho das dele",
                hint: "Ponha um ponto onde você respiraria. A média vai até 12 palavras, e a maior frase, até 20.",
                expr: "len(frases(paragrafo)) >= 3 and media(paragrafo) <= 12 and max(frases(paragrafo)) <= 20",
                expect: "True",
              },
              {
                name: "nenhuma palavra vazia ficou",
                hint: "Leia a linha `palavras vazias` da saída. Conta também o plural e o feminino.",
                expr: "vazias(paragrafo)",
                expect: "[]",
              },
              {
                name: "os dois fatos continuam no texto",
                hint: "A turma de 14 e as oito semanas. O resto você pode jogar fora.",
                expr: `bool(re.search(r"\\b(14|quatorze|catorze)\\b", simples(paragrafo))) and bool(re.search(r"\\b(8|oito|oitava)\\b", simples(paragrafo)))`,
                expect: "True",
              },
              {
                name: "ainda é um parágrafo, e não uma etiqueta",
                hint: "Pelo menos 20 palavras. O que acontece na primeira aula?",
                expr: "sum(frases(paragrafo)) >= 20",
                expect: "True",
              },
            ],
            hints: [
              "Comece pelos dois fatos, cada um numa frase curta.",
              "Depois conte uma cena da primeira aula, como o Tomé contaria no grupo.",
              "`A turma tem 14 pessoas. São oito semanas.` já resolve o terceiro teste. Faltam a cena e o tamanho mínimo.",
            ],
            explain:
              "Medir frase não prova que a voz é sua. Mostra rápido onde ela não está. A prova é ler em voz alta: onde você tropeça ou sente vergonha, não é você. E o objetivo da reescrita é o leitor reconhecer quem fala, e não enganar um programa.",
          },
        },
      ],
    },
    {
      id: "uma-pergunta-por-passada",
      title: "Uma pergunta por passada",
      covers: ["ia-criacao-de-conteudo-com-ia--edicao-em-passadas"],
      blocks: [
        {
          k: "texto",
          text: "`Melhore o texto` mistura cinco trabalhos e apaga a sua voz de brinde. Edite em passadas, com uma pergunta em cada uma, do que é estrutural para o que é acabamento. Não faz sentido lapidar a frase que vai ser cortada, nem conferir o dado de um parágrafo que não ajuda a tese.",
        },
        {
          k: "texto",
          text: "Em cada passada, peça que o Claude aponte e não reescreva: `marque os trechos que não ajudam a tese e diga por quê`. Quando ele reescrever, compare linha a linha e recuse o que ficou mais bonito e menos verdadeiro. E, se o assunto for saúde, direito ou dinheiro, há uma passada que não é sua nem dele: alguém da área lê antes de sair.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-das-passadas",
            kind: "ordenar",
            level: "pratica",
            title: "A ordem das passadas",
            prompt:
              "Ponha as cinco passadas na ordem que evita retrabalho, da estrutura ao acabamento. Lembre que um fato que cai muda a ordem dos blocos, e que a repetição só aparece quando eles já estão no lugar.",
            items: [
              "A tese se sustenta com o que eu trouxe?",
              "Cada fato que a defende está conferido?",
              "A ordem dos blocos conduz o leitor?",
              "O que dá para cortar sem perder nada?",
              "Cada frase soa como eu, em voz alta?",
            ],
            hints: [
              "Qual resposta poderia jogar o texto inteiro fora? Ela vem primeiro.",
              "Um fato que cai muda a ordem. A frase só se ajusta quando nada mais vai sair do lugar.",
            ],
            explain:
              "Se um fato cai na segunda passada, às vezes a tese cai junto, e é melhor descobrir antes de polir. O corte vem antes da frase pelo mesmo motivo. Entre uma passada e outra, durma. O texto que parecia pronto à noite mostra os buracos de manhã, e nenhuma ferramenta faz isso por você.",
          },
        },
      ],
    },
    {
      id: "dizer-como-a-ia-entrou",
      title: "Dizer como a IA entrou",
      covers: ["ia-criacao-de-conteudo-com-ia--transparencia"],
      blocks: [
        {
          k: "texto",
          text: "Quando avisar? Quando saber disso mudaria a leitura, ou quando cliente, veículo, plataforma ou lei exigem. O Google recomenda contar ao leitor como a automação foi usada, quando a pessoa esperaria essa informação. Na Europa, desde 2 de agosto de 2026, quem publica, em atividade profissional, imagem, áudio ou vídeo gerado ou alterado por IA que se passe por real precisa avisar. É regra de lá. Confira a do lugar onde você publica.",
        },
        {
          k: "texto",
          text: "Um bom aviso é uma frase: o que a IA fez, e quem responde. `Entrevista e revisão com IA. As aulas, os números e os erros são meus.` Já `este conteúdo pode conter elementos gerados por IA` não informa nada: o leitor não sabe se foi a vírgula ou o depoimento.",
        },
        {
          k: "texto",
          text: "Com gente de verdade, o cuidado é outro. No Brasil, o Código Civil permite que a pessoa barre o uso da imagem ou da palavra dela, e peça indenização, quando o uso atinge a honra ou tem fim comercial sem autorização. Também proíbe usar o nome de alguém em propaganda sem que a pessoa autorize. Para voz imitada, use a mesma régua: peça autorização por escrito, diga para que é e avise que é imitação.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-pode-ir-ao-ar",
            kind: "quiz",
            level: "pratica",
            title: "O que pode ir ao ar",
            prompt:
              "O Tomé quer divulgar o curso. Marque tudo o que ele pode publicar como está, sem pedir nada a mais ninguém.",
            options: [
              {
                text: "Um texto dele, revisado com IA, com uma linha dizendo isso",
                correct: true,
                feedback: "Pode. O conteúdo é dele, e o aviso diz o que a IA fez.",
              },
              {
                text: "Um áudio com a voz de um cantor famoso, gerada, elogiando o curso",
                correct: false,
                feedback:
                  "Não. É a voz e o nome de alguém numa propaganda que a pessoa nunca fez. Avisar que é IA não substitui a autorização.",
              },
              {
                text: "Um depoimento escrito pela IA e assinado `Marta, 52 anos, aluna`",
                correct: false,
                feedback:
                  "Não. A Marta não existe. Depoimento inventado engana quem vai pagar, com ou sem IA.",
              },
              {
                text: "Um desenho de violão gerado por IA, com a legenda `ilustração`",
                correct: true,
                feedback:
                  "Pode. Ninguém é retratado e ninguém vai confundir com registro real. Só confira os termos da ferramenta que gerou.",
              },
            ],
            hints: [
              "Em cada item, pergunte: há uma pessoa de verdade, ou que se passa por uma? Ela disse sim?",
              "Um aviso de IA informa o leitor. Ele não dá permissão em nome de terceiros.",
            ],
            explain:
              "São duas perguntas independentes: o leitor está sendo enganado? Alguém está sendo usado sem ter dito sim? As duas precisam de resposta boa. A história da dona Odete entrou no texto porque ela autorizou. Em uso comercial, ou com dúvida, fale com um advogado antes de publicar.",
          },
        },
      ],
    },
    {
      id: "detector-nao-e-prova",
      title: "Detector não é prova",
      covers: ["ia-criacao-de-conteudo-com-ia--sem-truque-de-detector"],
      blocks: [
        {
          k: "texto",
          text: "Um cliente passa o seu texto num detector e volta com `80% IA`. O número parece uma medida e é um palpite sobre o estilo. Um estudo de 2023 testou vários detectores e viu que eles classificavam como IA, com frequência, textos de quem não tem o inglês como língua materna. O mesmo estudo mostrou que pedidos simples ao modelo bastavam para escapar. Erra contra quem é honesto e deixa passar quem quer burlar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantos-acusados-sao-inocentes",
            kind: "numero",
            level: "pratica",
            title: "Quantos acusados são inocentes",
            prompt:
              "Os números são inventados. Uma escola recebe 200 redações: 180 escritas por alunos e 20 por IA. O detector acusa 90% das que são de IA e, por engano, 10% das que são de alunos. De todas as redações acusadas, que porcentagem foi escrita por alunos?",
            answer: 50,
            tolerance: 0,
            unit: "%",
            hints: [
              "Conte as acusadas de cada grupo: 90% de 20 e 10% de 180.",
              "São 18 e 18. Que parte do total de acusadas são os alunos?",
            ],
            explain:
              "Um detector que `acerta 90%` acusa um inocente para cada culpado, porque há muito mais inocentes para errar. Quanto mais gente honesta na sala, pior fica a proporção. Por isso o resultado dele não serve de prova contra ninguém, nem contra você, nem na sua mão contra um colega.",
          },
        },
        {
          k: "texto",
          text: "Também não escreva para enganar detector. Trocar palavras até o número baixar deixa o texto pior e não acrescenta uma ideia. Se alguém duvidar, mostre o processo: as respostas da entrevista, os rascunhos com data, a tabela de fontes, e diga o que a IA fez. E combine a regra antes do próximo trabalho: o que pode, o que não pode, quando avisar.",
        },
      ],
    },
    {
      id: "menos-paginas-melhores",
      title: "Menos páginas, melhores",
      covers: ["ia-criacao-de-conteudo-com-ia--reaproveitar-sem-encher"],
      blocks: [
        {
          k: "texto",
          text: "Uma boa peça rende outras, se cada uma for refeita para o leitor do lugar. O artigo do Tomé vira um vídeo de um minuto com a dona Odete tocando, uma mensagem para o grupo de alunos e uma página de perguntas para quem está em dúvida. O fato é o mesmo. O começo, o tamanho e o pedido final mudam. Colar o mesmo texto em três lugares é repetir, e quem segue você nos três percebe.",
        },
        {
          k: "texto",
          text: "Peça a adaptação dizendo quem lê e o que essa pessoa faz depois: `transforme em mensagem para aluno que faltou duas semanas; no fim, ele decide se volta`. Pedir só `faça um post com isto` devolve o artigo espremido, com os adjetivos inteiros e o caso cortado.",
        },
        {
          k: "texto",
          text: "Do outro lado está a fábrica: trinta artigos por mês, um para cada cidade, trocando o nome do bairro. O Google chama de abuso de conteúdo em escala gerar muitas páginas para subir na busca sem ajudar quem lê, e diz que vale com IA ou sem ela. A pergunta para cada página é simples: ela traz algo que as outras não têm, e alguém conferiu? Na dúvida, atualize a que já existe.",
        },
        {
          k: "pense",
          question:
            "Você tem um artigo de 2024 que ainda recebe visitas e uma ideia de artigo novo sobre quase o mesmo assunto. O que fazer com a tarde livre?",
          answer:
            "Abra o antigo. Confira cada fato, troque o que envelheceu, acrescente o que você aprendeu desde então e ponha a data da revisão. O leitor ganha uma página boa em vez de duas pela metade. Se a ideia nova tiver uma tese diferente, aí ela merece o próprio texto.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-esqueleto-do-seu-texto",
    kind: "texto",
    level: "desafio",
    title: "O esqueleto do seu texto",
    prompt:
      "Escolha algo que você fez de verdade: um conserto, uma aula, uma mudança no trabalho, uma receita que deu errado. Escreva o esqueleto do texto em quatro linhas, com frases suas:\n- `Tese:` a sua posição, com `porque`;\n- `Quem discorda diz:` a objeção mais forte;\n- `O que eu vi:` um caso seu, com pelo menos um número;\n- `Aviso:` o que a `IA` fez, ou vai fazer, neste texto.\nSem `jornada`, `essencial`, `fundamental`, `cada vez mais` nem `no mundo de hoje`. Até 900 caracteres.",
    starter: `Tese: Organização é essencial no mundo de hoje.
Quem discorda diz:
O que eu vi:
Aviso:`,
    rules: [
      {
        name: "`Tese:` toma posição e dá o motivo",
        must: [parte("tese", "\\b(porque|pois|já que|por causa)\\b")],
        fix: "Complete a tese com `porque` e o motivo. Se o motivo for óbvio, a tese também é.",
      },
      {
        name: "`Quem discorda diz:` traz uma objeção de verdade",
        must: [
          "^[-*• \\t]*quem discorda diz\\**:(?!\\s*[-*•]*\\s*(?:tese|quem discorda diz|o que eu vi|aviso)\\**:)\\s*[^\\s]+(?:(?!\\s*[-*•]*\\s*(?:tese|quem discorda diz|o que eu vi|aviso)\\**:)\\s+[^\\s]+){2,}",
        ],
        mustNot: ["quem discorda diz\\**:\\s*ningu[ée]m (vai |iria )?discord"],
        fix: "Escreva a frase que um colega usaria contra você, com pelo menos três palavras. Se não achar nenhuma, volte à tese.",
      },
      {
        name: "`O que eu vi:` tem um número seu",
        must: [
          parte(
            "o que eu vi",
            "(\\d|\\b(duas?|dois|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|mil|metade|dobro|triplo|nenhum[ao]?)\\b)",
          ),
        ],
        fix: "Quantas vezes, quantas pessoas, quantos dias, quanto custou? Ponha um número que você contou.",
      },
      {
        name: "`Aviso:` diz o que a IA fez",
        must: [
          parte(
            "aviso",
            "\\b(ia|intelig[êe]ncia artificial|claude|chatgpt|gemini|copilot|modelo)\\b",
          ),
          parte(
            "aviso",
            "(revis|corri[gj]|cort|organi[zs]|pergunt|entrevist|suger|sugest|transcr|tradu|rascunh|escrev|escri|resum|ordem|orden|cr[íi]tic|apont|confer|pesquis|busc|usei|usad|ajud|gera|gerou|verific|chec|encurt|format|list|mont|marc|nenhum|nada|n[ãa]o)",
          ),
        ],
        mustNot: [parte("aviso", "\\bpodem? conter\\b")],
        fix: "Diga a tarefa: entrevistou, revisou, cortou, traduziu. `Pode conter IA` não informa ninguém.",
      },
      {
        name: "sem as frases prontas da lista, e curto",
        mustNot: ["\\b(jornada|essencia(l|is)|fundamenta(l|is)|cada vez mais|no mundo de hoje)\\b"],
        maxChars: 900,
        fix: "Troque a palavra pronta pelo fato que ela esconde, ou apague. E fique em até 900 caracteres.",
      },
    ],
    model: `Tese: Pão de casa deve ser feito com menos farinha do que a receita manda, porque a massa grudenta rende um miolo melhor e quem está começando desiste dela cedo demais.
Quem discorda diz: massa mole demais não cresce para cima, e o iniciante acaba com uma broa no lugar do pão.
O que eu vi: em 9 fornadas de sábado, as 4 com menos farinha foram as únicas que acabaram no mesmo dia. A primeira grudou na mesa e foi para o lixo.
Aviso: a IA me fez perguntas e cortou repetições. As fornadas e a conclusão são minhas.`,
    hints: [
      "Comece por `O que eu vi:`. Lembre de uma vez em que o resultado foi diferente do que você esperava, e a tese aparece.",
      "Se `Quem discorda diz:` ficar em branco, a tese é daquelas que ninguém contesta. Deixe mais precisa: para quem, em que situação?",
      "Um aviso possível: `usei IA para revisar a ortografia; o texto e os números são meus`.",
    ],
    explain:
      "O corretor confere se as quatro peças estão lá. Se a tese vale a pena, quem diz é gente. Mostre só a primeira linha a duas pessoas do seu público: se as duas concordarem na hora, aperte a frase. Com este esqueleto, peça a entrevista ao Claude, escreva e edite em passadas. Uma semana depois, pergunte às duas o que elas lembram.",
  },
  recap: [
    "Escreva a tese antes de abrir a IA. Se ninguém discordaria, ainda não é tese.",
    "Peça que ela entreviste você. Caso, número e erro são o que ela não tem.",
    "Cada afirmação tem um destino: autor, fonte aberta, opinião assumida ou corte.",
    "Frase vazia esconde um fato ou não esconde nada. Troque ou apague.",
    "Edite em passadas, da tese à frase, e peça que ela aponte em vez de reescrever.",
    "Diga o que a IA fez. Voz, nome e imagem de alguém só com autorização, e detector não prova nada.",
  ],
};
