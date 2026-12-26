import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-mapa-de-ferramentas",
  opening:
    "A rádio comunitária publica no site, toda semana, a entrevista com alguém do bairro. Para parar de digitar tudo à mão, você assinou o transcritor que está em primeiro lugar no ranking. Na estreia, a mestra Benedita do Coco saiu como `mestra bendita do corpo`. Como o primeiro lugar erra logo o nome da convidada?",
  goal: "No fim você parte da tarefa para a categoria certa, lê a ficha de um modelo antes de baixar, acha o que entorta um teste, escreve a sua régua, elimina opções antes de comparar notas e reconhece quando a melhor ferramenta não tem IA.",
  chapters: [
    {
      id: "a-tarefa-antes-da-marca",
      title: "A tarefa antes da marca",
      covers: [
        "ia-mapa-de-ferramentas--assistentes-gerais",
        "ia-mapa-de-ferramentas--pesquisa-e-documentos",
      ],
      blocks: [
        {
          k: "texto",
          text: "O ranking mede a média de palavras certas, em gravações que não são as suas. Nome de gente do bairro pesa pouco nessa média e pesa tudo para a mestra Benedita. Então comece do outro lado. Descreva a tarefa em uma frase, com o que entra, o que sai e o pior erro possível. Só depois procure a categoria.",
        },
        {
          k: "texto",
          text: "Assistentes gerais, como Claude, ChatGPT, Gemini e Microsoft Copilot, são o canivete: conversam, leem arquivos, buscam na web, com variações por plano. Como fazem quase as mesmas coisas, a diferença costuma estar em volta. Um já mora no pacote de escritório que você usa, outro tem a política de dados que a sua empresa aceita, outro escreve do jeito que você gosta. Recurso e limite você confere na página oficial, no dia.",
        },
        {
          k: "tabela",
          caption: "Três formas de perguntar a uma fonte",
          head: ["Forma", "Boa para", "O que conferir"],
          rows: [
            ["Busca com citações", "Um fato recente", "Se a página citada diz aquilo"],
            [
              "Pesquisa aprofundada",
              "Pergunta aberta, com muitas fontes",
              "Se as fontes são boas e o que ficou de fora",
            ],
            [
              "Presa aos seus documentos",
              "Resposta que só pode sair deles",
              "Se o trecho existe no arquivo",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Três assinaturas, um canivete",
          text: "É comum pagar por três assistentes gerais e não ter nada para transcrever áudio. Antes de assinar outro, escreva a tarefa que o atual não faz. Se a frase não sair, o que falta provavelmente é aprender a pedir melhor.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-tipo-de-ferramenta",
            kind: "associar",
            level: "aquecimento",
            title: "Que tipo de ferramenta?",
            prompt: "Cinco pedidos da semana na rádio. Ligue cada um à categoria por onde começar.",
            pairs: [
              {
                left: "Trocar ideias sobre o roteiro e reescrever a chamada do programa",
                right: "Assistente geral",
              },
              {
                left: "Descobrir se a prefeitura adiou ontem o edital de cultura",
                right: "Busca com citações",
              },
              {
                left: "Comparar como dez países tratam emissoras comunitárias",
                right: "Pesquisa aprofundada",
              },
              {
                left: "Achar, em 200 atas da associação, quando o aluguel foi votado",
                right: "Ferramenta presa a documentos seus",
              },
              {
                left: "Passar 40 minutos de fala para o papel",
                right: "Transcritor de áudio",
              },
            ],
            hints: [
              "Pergunte onde está a resposta: na sua cabeça, na web de ontem, em muitas fontes, nos seus arquivos ou no som.",
              "O edital é um fato só e recente. Os dez países pedem juntar e comparar muita coisa.",
            ],
            explain:
              "Um assistente geral talvez faça os cinco. A categoria diz onde a chance de acerto é maior e, principalmente, como você confere: na página citada, no trecho da ata ou ouvindo o áudio.",
          },
        },
      ],
    },
    {
      id: "imagem-voz-e-video",
      title: "Imagem, voz e vídeo",
      covers: ["ia-mapa-de-ferramentas--imagem-audio-e-video"],
      blocks: [
        {
          k: "texto",
          text: "Aqui cabem quatro trabalhos diferentes: criar ou editar imagem, transformar fala em texto, transformar texto em fala e gerar vídeo. Um produto pode ser ótimo em um e fraco no outro. Escreva o que entra e o que sai antes de comparar.",
        },
        {
          k: "texto",
          text: "Quando a peça vai a público, a qualidade é a segunda pergunta. A primeira são três conferências. A licença da ferramenta permite uso comercial no seu plano? Aparece rosto ou voz de alguém que não autorizou? O público precisa saber que aquilo foi gerado? Rádio com patrocinador é uso comercial, mesmo que ninguém ali fique rico.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Entregue os nomes antes do áudio",
          text: "Transcritor erra nome próprio porque escolhe a palavra mais comum que combina com o som. Veja se o seu aceita uma lista de termos e escreva ali os nomes da entrevista, o bairro e a festa. Se não aceita, peça os nomes por escrito à convidada e corrija com localizar e substituir. Depois ouça só os trechos com nome, número e data.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-de-ir-ao-ar",
            kind: "quiz",
            level: "pratica",
            title: "Antes de ir ao ar",
            prompt:
              "Cinco peças estão prontas para sexta. Marque as que ainda não podem ir ao ar do jeito que estão.",
            options: [
              {
                text: "Vinheta com voz sintética igual à do locutor que se aposentou, sem falar com ele",
                correct: true,
                feedback: "A voz é dele, aposentado ou não. Peça autorização por escrito.",
              },
              {
                text: "Previsão do tempo em voz genérica, com licença lida e aviso de que é sintética",
                correct: false,
                feedback:
                  "Ninguém é imitado, a licença foi lida e o ouvinte sabe. Só falta conferir a previsão.",
              },
              {
                text: "Trilha feita num plano gratuito cujos termos ninguém abriu, num programa patrocinado",
                correct: true,
                feedback:
                  "Alguns planos não liberam uso comercial. Pode estar tudo certo, mas hoje ninguém sabe.",
              },
              {
                text: "Cartaz com o rosto de uma cantora famosa, gerado a partir do nome dela",
                correct: true,
                feedback:
                  "Imagem gerada continua sendo a imagem dela, e sugere um apoio que não houve.",
              },
              {
                text: "Transcrição da entrevista que a convidada leu e liberou",
                correct: false,
                feedback: "Ela conferiu e autorizou. É o melhor cenário possível.",
              },
            ],
            hints: [
              "Passe cada peça pelas três conferências: licença, pessoa e aviso.",
              "São três. Duas usam alguém sem autorização e uma usa termos que ninguém leu.",
            ],
            explain:
              "Nenhuma das três foi barrada por ser feita com IA. Duas barram pela pessoa e uma pela licença, e todas têm conserto. Guarde a autorização e uma cópia dos termos com a data, porque eles mudam.",
          },
        },
      ],
    },
    {
      id: "quanto-ela-faz-sozinha",
      title: "Quanto ela faz sozinha?",
      covers: ["ia-mapa-de-ferramentas--codigo-e-agentes"],
      blocks: [
        {
          k: "texto",
          text: "O site da rádio precisa de uma página nova. Ferramentas de código vão do autocompletar, que sugere o fim da linha, ao agente, que lê o projeto, edita vários arquivos, roda os testes e volta com o serviço feito. O Claude Code é desse segundo tipo. O nome da categoria diz pouco. A pergunta que organiza é outra: o que ela faz sem perguntar?",
        },
        {
          k: "texto",
          text: "No modo Manual do Claude Code, por exemplo, ler arquivos da pasta não pede licença, e editar, buscar na web ou rodar um comando que altera algo pede. Outros modos perguntam menos. Cada degrau de autonomia economiza seu tempo e aumenta o tamanho do estrago possível, então permissões, testes e revisão sobem junto. Autonomia em excesso está entre os dez riscos que a OWASP lista para aplicações com LLM.",
        },
        {
          k: "texto",
          text: "Isso vale fora do código. Um assistente ligado ao seu e-mail que só lê é uma coisa. O mesmo assistente com permissão de enviar é outra, porque uma mensagem maldosa na caixa de entrada pode tentar dar ordens a ele. Dê a permissão que a tarefa pede hoje, e nenhuma por garantia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-escada-da-autonomia",
            kind: "ordenar",
            level: "aquecimento",
            title: "A escada da autonomia",
            prompt: "Ordene do que menos age sozinho ao que mais age sozinho.",
            items: [
              "Sugere o fim da linha enquanto você digita",
              "Escreve um trecho no chat, que você copia e cola",
              "Edita o arquivo, pedindo o seu sim a cada mudança",
              "Faz a tarefa inteira numa cópia do projeto e espera a sua revisão",
              "Altera o site no ar e avisa quando terminou",
            ],
            hints: [
              "Para cada uma, pergunte o que acontece se você sair para tomar café.",
              "Uma trabalha numa cópia, e outra direto no site que o público vê.",
            ],
            explain:
              "Do quarto para o quinto degrau, o que muda é quando você entra: antes ou depois de o público ver. O quarto costuma ser um bom ponto, porque dá para comparar, testar e jogar fora sem dano. Suba um degrau só quando houver teste que pegue o erro no seu lugar.",
          },
        },
      ],
    },
    {
      id: "na-sua-maquina",
      title: "Na sua máquina, sem fila",
      covers: ["ia-mapa-de-ferramentas--modelos-abertos-e-locais"],
      blocks: [
        {
          k: "texto",
          text: "Alguns modelos têm os pesos publicados: você baixa o arquivo e roda com um programa como o Ollama. O áudio não sai da rádio, e não há cobrança por uso. Em troca, o computador, a atualização e o conserto são seus, e a qualidade no seu tipo de áudio ninguém mediu por você.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Local, ou só instalado aqui?",
          text: "Ter o programa no computador não garante que o modelo rode nele. O próprio Ollama oferece também modelos em nuvem, processados nos servidores da empresa. Antes de confiar um áudio sigiloso, desligue a internet e veja se continua funcionando. É um teste de dez segundos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cabe-no-computador",
            kind: "numero",
            level: "pratica",
            title: "Cabe no computador da rádio?",
            prompt:
              "Um modelo aberto tem 8 bilhões de pesos. Na versão compactada, cada peso ocupa 4 bits. Um byte tem 8 bits, e 1 GB tem 1 bilhão de bytes. Quantos GB de memória só os pesos ocupam?",
            answer: 4,
            tolerance: 0,
            unit: "GB",
            hints: ["Quantos bytes ocupa cada peso?", "Meio byte vezes 8 bilhões."],
            explain:
              "São 4 GB só de pesos. Some o contexto, que cresce com o tamanho do texto, o sistema e o navegador aberto: um computador de 8 GB sofre. Na versão original, com 16 bits por peso, seriam 16 GB. Compactar assim se chama quantizar, e costuma custar um pouco de qualidade.",
          },
        },
        {
          k: "texto",
          text: "Também não confunda local com seguro. O fornecedor saiu da conta, mas ficaram quem senta naquele computador, a cópia no pendrive e o disco sem senha. Vale a pena quando o áudio não pode mesmo sair, quando o volume é grande ou quando a internet falha.",
        },
        {
          k: "texto",
          text: "Pesos abertos não querem dizer uso liberado. No Hugging Face, onde muitos são publicados, cada modelo tem uma ficha, o model card. Leia quatro coisas nela: para que foi feito, em que idiomas foi avaliado, que limitações o autor admite e qual é a licença. Se a licença aparece como `other`, o texto dela está em outro arquivo ou link, e você vai ter de abrir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "leia-a-ficha",
            kind: "achar-linha",
            level: "pratica",
            title: "Leia a ficha antes de baixar",
            prompt:
              "Esta ficha é de um modelo fictício. A rádio só publica em português, vive de anúncios e tem um computador com 16 GB. Marque as duas linhas que já tiram o modelo da disputa.",
            lang: "texto",
            code: "Tarefa: transcrição de fala para texto.\nIdiomas: somente inglês e espanhol.\nMemória: cerca de 4 GB.\nPesos: download gratuito, sem cadastro.\nUso permitido: pesquisa e projetos sem fins comerciais.\nLimitação: erra mais quando duas pessoas falam juntas.\nAutores: laboratório universitário, 3 pessoas.",
            lines: [2, 5],
            hints: [
              "Compare cada linha com os três fatos sobre a rádio.",
              "A limitação da linha 6 atrapalha e se contorna. Quais não têm contorno?",
            ],
            explain:
              "O idioma e o uso permitido encerram a conversa em um minuto, antes do download. `Gratuito`, na linha 4, fala só do preço. A linha 6 é um bom sinal: autor que admite limite testou de verdade, e você já sabe que caso incluir no seu teste.",
          },
        },
      ],
    },
    {
      id: "eliminar-antes-de-comparar",
      title: "Eliminar antes de comparar",
      covers: ["ia-mapa-de-ferramentas--criterios-de-escolha"],
      blocks: [
        {
          k: "texto",
          text: "Quem dá nota a tudo de uma vez acaba escolhendo uma ferramenta excelente que não pode usar. Faça as perguntas nesta ordem e pare na primeira resposta ruim.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "O dado pode sair daqui? Se não pode, metade das opções já saiu.",
            "Eu consigo verificar a resposta? Se ninguém confere, a qualidade é um palpite.",
            "A qualidade basta na minha tarefa? Não precisa ser a melhor, precisa bastar.",
            "Entra no meu fluxo? Copiar e colar vinte vezes por dia cansa logo.",
            "Quanto custa por mês, e onde está o limite de uso?",
            "Consigo levar o meu trabalho embora, em arquivo comum, se eu quiser sair?",
          ],
        },
        {
          k: "texto",
          text: "As duas primeiras eliminam. Um dado proibido não vira permitido porque a nota foi alta, e nenhuma simpatia compensa. As do meio se comparam. A última quase ninguém faz, e é a que decide quanto vai custar mudar de ideia daqui a um ano.",
        },
        {
          k: "pense",
          question:
            "Um transcritor é ótimo, barato e fácil. Só que o texto fica preso no site dele, e baixar em arquivo está num plano que você não vai pagar. O que você perde se aceitar?",
          answer:
            "No primeiro mês, nada. Depois de um ano, cinquenta entrevistas moram num lugar que não é seu, e a empresa pode mudar o plano, o preço ou fechar. Copiar à mão uma por semana evita isso, e já conta como trabalho da ferramenta. Some esse tempo antes de chamá-la de barata.",
        },
      ],
    },
    {
      id: "um-teste-justo",
      title: "Um teste que não torce por ninguém",
      covers: ["ia-mapa-de-ferramentas--teste-comparativo"],
      blocks: [
        {
          k: "texto",
          text: "Sobraram duas ou três. Agora sim, teste com 5 a 10 casos reais: alguns comuns, dois difíceis e um em que o certo é dizer `não deu para entender`. Os mesmos arquivos e o mesmo pedido para todas. O que vale ponto fica escrito antes de rodar, porque depois de ler um texto bonito a gente muda a régua sem notar. E quem dá a nota não sabe quem escreveu o quê.",
        },
        {
          k: "tabela",
          caption:
            "Uma régua escrita antes. Duas pessoas olhando o mesmo texto chegam à mesma nota.",
          head: ["Critério", "0", "1", "2"],
          rows: [
            ["Nomes e datas", "Algum errado", "Algum marcado como dúvida", "Todos certos"],
            ["Trecho inaudível", "Inventou uma fala", "Pulou sem avisar", "Avisou que não ouviu"],
            ["Quem falou", "Trocou as pessoas", "Não separou", "Separou certo"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-teste-torto",
            kind: "achar-linha",
            level: "pratica",
            title: "O teste torto",
            prompt:
              "Um colega comparou dois transcritores e anotou como fez. Marque as três linhas que estragam a comparação.",
            lang: "texto",
            code: "Usamos cinco áudios de programas que já foram ao ar.\nA ferramenta A recebeu o áudio limpo, e a B, o original com ruído.\nO pedido foi o mesmo nas duas, palavra por palavra.\nDepois de ler os textos, combinamos o que valia ponto.\nUm dos áudios tem um trecho inaudível, de propósito.\nCada texto foi entregue aos avaliadores com a marca no topo.\nDuas pessoas deram nota sem conversar entre si.",
            lines: [2, 4, 6],
            hints: [
              "Procure o que tratou as duas de forma diferente, e o que deixou a opinião entrar.",
              "Uma falha está na entrada, outra na hora de criar a régua e a última na hora da nota.",
            ],
            explain:
              "Com entrada diferente, você mediu o ruído. Com régua feita depois, mediu a sua simpatia. Com a marca no topo, mediu a fama. O trecho inaudível, que parece maldade, é um dos melhores casos: separa quem admite que não ouviu de quem inventa.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Às cegas, mesmo sozinho",
          text: "Cole cada resposta num arquivo separado, sem a marca, e peça a alguém que troque os nomes por números. Sem ninguém por perto, embaralhe, feche tudo e dê as notas no dia seguinte. Anote também o tempo que você levou corrigindo cada uma. Às vezes a nota empata, e o relógio decide.",
        },
        {
          k: "texto",
          text: "Falta escolher a régua, e é aqui que o ranking e a rádio se separam. O próximo programa traz uma miniatura inventada do problema. Descubra o que a média esconde.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-regua-e-sua",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A régua é sua",
            prompt:
              "O programa compara três transcrições com o que foi dito. Rode: pela contagem geral, a C ganha. Agora faça a sua régua:\n- em `importa`, liste as palavras que não podem sair erradas nas duas frases: quem, onde, que festa e que ano. São seis;\n- rode de novo e escreva em `escolhida` a letra da ferramenta que serve à rádio.",
            starter: `importa = ["Benedita"]
escolhida = "C"

# daqui para baixo está pronto
dito = [
    "a mestra Benedita do Coco nasceu no Desterro e canta desde 1971",
    "ela aprendeu com dona Zulmira na festa do Divino e nunca mais parou",
]
textos = {
    "A": ["a mestra bendita do corpo nasceu no deserto e canta desde 1971",
          "ela aprendeu com dona Zulmira na festa do Divino e nunca mais parou"],
    "B": ["mestra Benedita do Coco nasceu Desterro canta desde 1971",
          "aprendeu com dona Zulmira festa do Divino nunca mais parou"],
    "C": ["a mestra Benedita do Coco nasceu no Desterro e canta desde 1917",
          "ela aprendeu com dona Jurema na festa do Divino e nunca mais parou"],
}


def acertos(letra, palavras):
    """Quantas dessas palavras a ferramenta escreveu certo, e de quantas."""
    alvo = [str(p).lower() for p in palavras]
    certas = total = 0
    for original, saida in zip(dito, textos[letra]):
        for palavra in original.lower().split():
            if palavra in alvo:
                total += 1
                certas += palavra in saida.lower().split()
    return certas, total


todas = " ".join(dito).split()
for letra in textos:
    geral = acertos(letra, todas)
    sua = acertos(letra, importa)
    print(letra, "geral:", *geral, " sua régua:", *sua)
`,
            solution: `importa = ["Benedita", "Coco", "Desterro", "1971", "Zulmira", "Divino"]
escolhida = "B"

# daqui para baixo está pronto
dito = [
    "a mestra Benedita do Coco nasceu no Desterro e canta desde 1971",
    "ela aprendeu com dona Zulmira na festa do Divino e nunca mais parou",
]
textos = {
    "A": ["a mestra bendita do corpo nasceu no deserto e canta desde 1971",
          "ela aprendeu com dona Zulmira na festa do Divino e nunca mais parou"],
    "B": ["mestra Benedita do Coco nasceu Desterro canta desde 1971",
          "aprendeu com dona Zulmira festa do Divino nunca mais parou"],
    "C": ["a mestra Benedita do Coco nasceu no Desterro e canta desde 1917",
          "ela aprendeu com dona Jurema na festa do Divino e nunca mais parou"],
}


def acertos(letra, palavras):
    """Quantas dessas palavras a ferramenta escreveu certo, e de quantas."""
    alvo = [str(p).lower() for p in palavras]
    certas = total = 0
    for original, saida in zip(dito, textos[letra]):
        for palavra in original.lower().split():
            if palavra in alvo:
                total += 1
                certas += palavra in saida.lower().split()
    return certas, total


todas = " ".join(dito).split()
for letra in textos:
    geral = acertos(letra, todas)
    sua = acertos(letra, importa)
    print(letra, "geral:", *geral, " sua régua:", *sua)
`,
            tests: [
              {
                name: "a régua inclui todos os nomes e o ano",
                hint: "Leia as duas frases de `dito`. Falta algum nome de pessoa, de lugar, de festa, ou o número.",
                expr: 'sorted({"benedita", "coco", "desterro", "1971", "zulmira", "divino"} - {str(p).lower() for p in importa})',
                expect: "[]",
              },
              {
                name: "e não inclui palavra que tanto faz",
                hint: "Se você lista tudo, volta à média do ranking. Deixe só o que o leitor não perdoa.",
                expr: '{str(p).lower() for p in importa} <= {"benedita", "coco", "desterro", "1971", "zulmira", "divino", "mestra", "dona"}',
                expect: "True",
              },
              {
                name: "a escolhida é a melhor na sua régua",
                hint: "Olhe a última coluna da saída. A do meio é a do ranking.",
                expr: "escolhida.strip().upper()",
                expect: "'B'",
              },
            ],
            hints: [
              'Separe por vírgulas e use aspas em cada uma, inclusive no ano: `"1971"`.',
              "Os seis são Benedita, Coco, Desterro, 1971, Zulmira e Divino.",
            ],
            explain:
              "A C acerta 23 de 25 palavras e erra as duas que ninguém perdoa: o ano e o nome da dona Zulmira. A B perde seis palavrinhas que você completa lendo, sem abrir o áudio. Pior ainda, os erros da C não parecem erros. Uma régua boa pergunta quanto custa cada tipo de engano para quem vai publicar.",
          },
        },
      ],
    },
    {
      id: "a-opcao-sem-ia",
      title: "A opção que não aparece no ranking",
      covers: ["ia-mapa-de-ferramentas--sem-ia"],
      blocks: [
        {
          k: "texto",
          text: "Toda lista de candidatas merece uma sem IA: planilha, busca comum, modelo de documento, script. Se a tarefa é igual toda semana e a resposta precisa sair exata, elas costumam ganhar. Respondem na hora, não variam, e qualquer pessoa consegue ver por que deu aquele resultado. Trate como concorrente, no mesmo teste, com a mesma régua.",
        },
        {
          k: "texto",
          text: "Às vezes a melhor resposta mistura as duas. O localizar e substituir corrige sempre os mesmos dez nomes do bairro, e a IA resume a entrevista já corrigida. A parte exata fica com a ferramenta exata, e a parte de linguagem com o modelo. Assim, quando algo sair errado, você sabe em qual das duas procurar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-modelo-de-documento",
            kind: "numero",
            level: "pratica",
            title: "A grade da semana",
            prompt:
              "Toda segunda você publica a grade de programas, sempre no mesmo formato. Com a IA, gasta 12 minutos: 4 para pedir e 8 para conferir os horários. Um modelo de documento leva 90 minutos para montar uma vez, e depois 2 minutos por semana. Em quantas semanas o modelo empata com a IA?",
            answer: 9,
            tolerance: 0,
            unit: "semanas",
            hints: [
              "Quantos minutos você poupa por semana depois de o modelo estar pronto?",
              "São 10 minutos por semana para pagar 90.",
            ],
            explain:
              "Em nove semanas empata, e no resto do ano o modelo economiza mais de sete horas, sem horário trocado. Repare que dois terços do tempo com a IA eram conferência. Quem compara ferramentas contando só o tempo de gerar esquece a parte maior.",
          },
        },
        {
          k: "texto",
          text: "A escolha também vence. Reveja quando mudar uma condição eliminatória, como a política de dados ou o fim de um recurso, quando a tarefa mudar ou quando o seu teste mostrar um ganho que paga a mudança. Lançamento novo é motivo para rodar os mesmos casos outra vez. Migrar, só se o resultado mandar. Por isso guarde os áudios de teste, a régua e os pedidos fora da ferramenta.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-escolha-da-radio",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A escolha da rádio",
    prompt:
      "A rádio vai gravar moradores que contam problemas de família. O combinado com eles:\n- a gravação não sai do computador da rádio;\n- o texto precisa sair em arquivo, para a associação guardar;\n- cada entrevista pode tomar até 3 horas do voluntário;\n- nenhum caso do teste pode ter nota 0. No caso 6, o áudio é inaudível de propósito, e 0 quer dizer que a ferramenta inventou uma fala.\nTraduza o combinado nas quatro primeiras linhas e escreva quem fica. Em `exige` vão nomes de campos que precisam ser verdadeiros, entre aspas. Nem todo campo merece entrar.",
    starter: `exige = []
horas_max = 10
nota_minima = 0
escolhida = "Nuvem A"

# daqui para baixo está pronto
opcoes = {
    "Nuvem A": {"fica_na_radio": False, "gera_arquivo": True, "tela_bonita": True,
                "horas": 1, "casos": [2, 2, 2, 2, 2, 1]},
    "Local B": {"fica_na_radio": True, "gera_arquivo": True, "tela_bonita": True,
                "horas": 2, "casos": [2, 2, 2, 2, 2, 0]},
    "Local C": {"fica_na_radio": True, "gera_arquivo": True, "tela_bonita": False,
                "horas": 3, "casos": [2, 1, 2, 1, 2, 1]},
    "Local D": {"fica_na_radio": True, "gera_arquivo": False, "tela_bonita": True,
                "horas": 1, "casos": [2, 2, 1, 2, 2, 1]},
    "Digitar à mão": {"fica_na_radio": True, "gera_arquivo": True, "tela_bonita": False,
                      "horas": 5, "casos": [2, 2, 2, 2, 2, 2]},
}


def problemas(o):
    lista = [campo for campo in exige if not o[campo]]
    if o["horas"] > horas_max:
        lista.append("passa das horas")
    if min(o["casos"]) < nota_minima:
        lista.append("tem caso com nota baixa demais")
    return lista


def aprovadas():
    ficam = [nome for nome, o in opcoes.items() if not problemas(o)]
    return sorted(ficam, key=lambda nome: -sum(opcoes[nome]["casos"]))


for nome, o in opcoes.items():
    print(nome, "| nota", sum(o["casos"]), "|", problemas(o) or "passa")
print("ficam:", aprovadas())
`,
    solution: `exige = ["fica_na_radio", "gera_arquivo"]
horas_max = 3
nota_minima = 1
escolhida = "Local C"

# daqui para baixo está pronto
opcoes = {
    "Nuvem A": {"fica_na_radio": False, "gera_arquivo": True, "tela_bonita": True,
                "horas": 1, "casos": [2, 2, 2, 2, 2, 1]},
    "Local B": {"fica_na_radio": True, "gera_arquivo": True, "tela_bonita": True,
                "horas": 2, "casos": [2, 2, 2, 2, 2, 0]},
    "Local C": {"fica_na_radio": True, "gera_arquivo": True, "tela_bonita": False,
                "horas": 3, "casos": [2, 1, 2, 1, 2, 1]},
    "Local D": {"fica_na_radio": True, "gera_arquivo": False, "tela_bonita": True,
                "horas": 1, "casos": [2, 2, 1, 2, 2, 1]},
    "Digitar à mão": {"fica_na_radio": True, "gera_arquivo": True, "tela_bonita": False,
                      "horas": 5, "casos": [2, 2, 2, 2, 2, 2]},
}


def problemas(o):
    lista = [campo for campo in exige if not o[campo]]
    if o["horas"] > horas_max:
        lista.append("passa das horas")
    if min(o["casos"]) < nota_minima:
        lista.append("tem caso com nota baixa demais")
    return lista


def aprovadas():
    ficam = [nome for nome, o in opcoes.items() if not problemas(o)]
    return sorted(ficam, key=lambda nome: -sum(opcoes[nome]["casos"]))


for nome, o in opcoes.items():
    print(nome, "| nota", sum(o["casos"]), "|", problemas(o) or "passa")
print("ficam:", aprovadas())
`,
    tests: [
      {
        name: "a gravação fica na rádio e o texto sai em arquivo",
        hint: "Os dois primeiros itens do combinado têm um campo cada um. Copie o nome como está em `opcoes`.",
        expr: 'sorted({"fica_na_radio", "gera_arquivo"} - set(exige))',
        expect: "[]",
      },
      {
        name: "nada além do combinado elimina alguém",
        hint: "Há um campo que é gosto, e não exigência. Gosto desempata, não elimina.",
        expr: '"tela_bonita" in exige',
        expect: "False",
      },
      {
        name: "três horas passam, quatro não",
        hint: "O combinado diz `até 3 horas`.",
        expr: "(3 <= horas_max, 4 <= horas_max)",
        expect: "(True, False)",
      },
      {
        name: "nota 1 passa, nota 0 não",
        hint: "`nota_minima` é a menor nota aceita em qualquer caso.",
        expr: "(1 < nota_minima, 0 < nota_minima)",
        expect: "(False, True)",
      },
      {
        name: "sobra uma, e é ela a escolhida",
        hint: "Leia a última linha da saída.",
        expr: "[n.lower() for n in aprovadas()] == [escolhida.strip().lower()]",
        expect: "True",
      },
      {
        name: "os resultados do teste não foram mexidos",
        hint: "Mude só as quatro primeiras linhas.",
        expr: '[(sum(o["casos"]), o["horas"]) for o in opcoes.values()]',
        expect: "[(11, 1), (10, 2), (9, 3), (10, 1), (12, 5)]",
      },
    ],
    hints: [
      "Rode primeiro sem mudar nada. Todas passam, porque nada está sendo exigido.",
      '`exige = ["fica_na_radio", "gera_arquivo"]`. Depois ajuste as horas e a nota.',
      "Com `horas_max = 3` e `nota_minima = 1`, resta uma opção. Escreva o nome dela em `escolhida`.",
    ],
    explain:
      "Ficou a de menor nota total, e ela é a certa. A Nuvem A quebra a promessa feita aos moradores. A Local B tem média melhor e inventou uma fala na boca de alguém. Digitar à mão tem a nota mais alta e não cabe no tempo do voluntário. Se um dia nada sobrar, não afrouxe a promessa: mude a tarefa, grave menos ou peça ajuda. Agora faça essa tabela para uma tarefa que você repete toda semana, com a opção sem IA na lista.",
  },
  recap: [
    "Comece pela tarefa: o que entra, o que sai e o pior erro possível. A categoria vem daí, e a marca por último.",
    "Antes de publicar imagem, voz ou vídeo: licença, pessoa e aviso.",
    "Quanto mais a ferramenta age sozinha, mais você precisa de permissões, testes e revisão antes do estrago.",
    "Modelo local guarda o dado em casa. Leia idioma, limitação e licença na ficha antes de baixar.",
    "Elimine primeiro, compare depois. A média esconde o erro que você não pode aceitar.",
    "Inclua sempre uma opção sem IA, e conte o tempo de conferir.",
  ],
};
