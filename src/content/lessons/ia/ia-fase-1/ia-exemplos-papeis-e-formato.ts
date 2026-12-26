import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-exemplos-papeis-e-formato",
  opening:
    "Você escreveu meia página explicando à IA como separar os chamados de manutenção da escola: elétrica, hidráulica, limpeza. Testou com `a lâmpada do corredor queimou` e funcionou. Na segunda-feira chega `a torneira pinga em cima da tomada`. Elétrica ou hidráulica? Você sabe a resposta na hora, e a sua meia página não diz.",
  goal: "No fim você monta um prompt de classificação com exemplos, papel e tags, e escreve em Python o conferente que recusa uma resposta fora do combinado.",
  chapters: [
    {
      id: "um-exemplo-vale-uma-regra",
      title: "Um exemplo vale uma regra",
      covers: [
        "ia-exemplos-papeis-e-formato--few-shot",
        "ia-exemplos-papeis-e-formato--exemplo-negativo-e-borda",
      ],
      blocks: [
        {
          k: "texto",
          text: "Descrever o caso da torneira em regra dá trabalho: se houver água perto de instalação elétrica, a classificação considera o risco e não a origem do defeito, exceto quando... Mostrar custa uma linha. Um modelo de linguagem é bom em continuar padrão. Se ele vê três vezes um chamado seguido da categoria certa, o quarto segue o mesmo caminho. Pôr exemplos no prompt se chama few-shot, em português algo como `com poucos exemplos`.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Três exemplos que trabalham",
          code: "<exemplos>\n  <exemplo>\n    <chamado>A lâmpada do corredor queimou.</chamado>\n    <categoria>eletrica</categoria>\n  </exemplo>\n  <exemplo>\n    <chamado>A torneira da sala 4 pinga em cima da tomada.</chamado>\n    <categoria>eletrica</categoria>\n  </exemplo>\n  <exemplo>\n    <chamado>Quando começam as aulas de reforço?</chamado>\n    <categoria>outro</categoria>\n  </exemplo>\n</exemplos>",
          notes: [
            {
              from: 3,
              to: 4,
              text: "O caso fácil. Ele mostra a forma da resposta: uma palavra, minúscula, sem acento.",
            },
            {
              from: 7,
              to: 8,
              text: "O caso de borda. Ensina que o risco pesa mais que a origem da água, sem uma linha de regra.",
            },
            {
              from: 11,
              to: 12,
              text: "O caso em que nenhuma categoria serve. Sem ele, todo exemplo tem um defeito para achar, e o modelo aprende que sempre há um.",
            },
          ],
        },
        {
          k: "texto",
          text: "A documentação do Claude sugere de três a cinco. Mais importante que a conta são três qualidades. Eles se parecem com o que vai chegar de verdade: chamado copiado da caixa de entrada, com erro de digitação e tudo. Eles são diferentes entre si. E vêm marcados como exemplo, para ninguém confundir o chamado da lâmpada com um chamado a resolver.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-quarto-exemplo",
            kind: "quiz",
            level: "aquecimento",
            title: "O quarto exemplo",
            prompt:
              "As categorias são `eletrica`, `hidraulica`, `limpeza` e `outro`. O conjunto acima já tem a lâmpada, a torneira sobre a tomada e a pergunta sobre reforço. Você só pode acrescentar um. Qual ensina mais?",
            options: [
              {
                text: "`O ventilador da sala 2 não liga.` com `eletrica`",
                correct: false,
                feedback:
                  "Está certo e repete a lição da lâmpada. Seriam três exemplos de elétrica em quatro, e o modelo pode achar que ela é a resposta de costume.",
              },
              {
                text: "`O vaso entupiu e alagou o banheiro.` com `hidraulica`",
                correct: true,
                feedback:
                  "Estreia uma categoria sem exemplo e ainda separa duas vizinhas: há sujeira para limpar, e quem vai primeiro é o encanador.",
              },
              {
                text: "`Preciso de ajuda, é urgente!` com `eletrica`",
                correct: false,
                feedback:
                  "Nada no chamado fala de eletricidade. O exemplo ensinaria a chutar quando falta informação. A resposta certa ali é `outro`.",
              },
              {
                text: "Uma regra escrita: `em caso de dúvida, use o bom senso`",
                correct: false,
                feedback:
                  "Bom senso de quem? Era justamente a dúvida que precisava de um exemplo resolvido por você.",
              },
            ],
            hints: [
              "Olhe quais categorias ainda não apareceram.",
              "O melhor candidato também mostra o que fazer quando dois assuntos se misturam.",
            ],
            explain:
              "Cada exemplo gasta espaço e atenção, então cobre dele uma lição que os outros não dão. Falta ainda um de `limpeza`, que seria o quinto. E quem decide a resposta certa é você: exemplo inventado pela própria IA devolve os hábitos dela.",
          },
        },
      ],
    },
    {
      id: "licao-que-voce-nao-deu",
      title: "A lição que você não quis dar",
      covers: ["ia-exemplos-papeis-e-formato--armadilha-dos-exemplos"],
      blocks: [
        {
          k: "texto",
          text: "O modelo não sabe qual semelhança entre os seus exemplos foi de propósito. Se os três têm resposta de quatro palavras, isso parece regra. Se todos começam com `Boa tarde`, também. Você olha para o conteúdo e não vê a coincidência; ele vê as duas coisas com o mesmo peso.",
        },
        {
          k: "tabela",
          caption: "Coincidências comuns e o que fazer com elas",
          head: ["O que se repete", "O que dá para concluir", "Conserto"],
          rows: [
            [
              "Toda resposta é curta",
              "Resposta curta é obrigatória",
              "Um exemplo curto e um longo, conforme o caso",
            ],
            [
              "A mesma categoria em quase todos",
              "Na dúvida, é essa",
              "Pelo menos um exemplo por categoria",
            ],
            [
              "Exemplos sempre na ordem das categorias",
              "A próxima da fila é a resposta",
              "Embaralhar a ordem",
            ],
            [
              "A mesma escola, sala ou pessoa",
              "Esse nome faz parte do assunto",
              "Trocar os nomes entre os exemplos",
            ],
          ],
        },
        {
          k: "texto",
          text: "A regra prática cabe numa frase: varie tudo o que não importa e mantenha fixo só o que importa. No nosso caso, fixo é o formato da resposta. Variam o tamanho do chamado, o tom, a sala e a ordem. Uma parte dessa inspeção um programa faz melhor que o seu olho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "coincidencias-do-conjunto",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O inspetor de coincidências",
            prompt:
              "Cada exemplo é um par `(chamado, categoria)`. Complete duas funções. `sem_exemplo(exemplos, categorias)` devolve a lista das categorias que nenhum exemplo usa, na ordem de `categorias`. `em_todos(exemplos)` devolve, em ordem alfabética, as palavras presentes em todos os chamados; sem exemplos, lista vazia. A função `palavras(texto)` já devolve o conjunto de palavras em minúsculas, sem pontuação.",
            setup: `import re


def palavras(texto):
    return set(re.findall(r"\\w+", texto.lower()))
`,
            starter: `def sem_exemplo(exemplos, categorias):
    usadas = [categoria for chamado, categoria in exemplos]
    # quais de categorias não estão em usadas?
    return []


def em_todos(exemplos):
    if not exemplos:
        return []
    comuns = palavras(exemplos[0][0])
    # para cada outro chamado, fique só com as palavras que ele também tem

    return sorted(comuns)


exemplos = [
    ("Boa tarde, a lâmpada da sala 2 queimou", "eletrica"),
    ("Boa tarde, a tomada da sala 2 faz faísca", "eletrica"),
    ("Boa tarde, a pia da sala 2 entupiu", "hidraulica"),
]
print(sem_exemplo(exemplos, ["eletrica", "hidraulica", "limpeza", "outro"]))
print(em_todos(exemplos))
`,
            solution: `def sem_exemplo(exemplos, categorias):
    usadas = [categoria for chamado, categoria in exemplos]
    return [c for c in categorias if c not in usadas]


def em_todos(exemplos):
    if not exemplos:
        return []
    comuns = palavras(exemplos[0][0])
    for chamado, categoria in exemplos:
        comuns = comuns & palavras(chamado)
    return sorted(comuns)


exemplos = [
    ("Boa tarde, a lâmpada da sala 2 queimou", "eletrica"),
    ("Boa tarde, a tomada da sala 2 faz faísca", "eletrica"),
    ("Boa tarde, a pia da sala 2 entupiu", "hidraulica"),
]
print(sem_exemplo(exemplos, ["eletrica", "hidraulica", "limpeza", "outro"]))
print(em_todos(exemplos))
`,
            tests: [
              {
                name: "aponta as categorias esquecidas, na ordem dada",
                hint: "Percorra `categorias` e guarde as que não aparecem em `usadas`.",
                expr: 'sem_exemplo([("a", "limpeza"), ("b", "limpeza")], ["eletrica", "limpeza", "outro"])',
                expect: "['eletrica', 'outro']",
              },
              {
                name: "com todas cobertas, a lista sai vazia",
                expr: 'sem_exemplo([("a", "x"), ("b", "y")], ["y", "x"])',
                expect: "[]",
              },
              {
                name: "acha a saudação e a sala repetidas",
                hint: "O sinal `&` entre dois conjuntos devolve o que está nos dois.",
                expr: 'em_todos([("Boa tarde, a lâmpada da sala 2 queimou", "eletrica"), ("Boa tarde, a tomada da sala 2 faz faísca", "eletrica"), ("Boa tarde, a pia da sala 2 entupiu", "hidraulica")])',
                expect: "['2', 'a', 'boa', 'da', 'sala', 'tarde']",
              },
              {
                name: "palavra que falta em um só chamado não conta",
                hint: "Confira todos os chamados, não só os dois primeiros.",
                expr: 'em_todos([("sala fria", "x"), ("sala suja", "y"), ("pátio sujo", "z")])',
                expect: "[]",
              },
              {
                name: "sem exemplos, nada se repete",
                expr: "em_todos([])",
                expect: "[]",
              },
            ],
            hints: [
              "Em `sem_exemplo`, uma lista por compreensão resolve: `[c for c in categorias if ...]`.",
              "Em `em_todos`, faça um `for` pelos exemplos e vá diminuindo `comuns` a cada volta.",
              "`comuns = comuns & palavras(chamado)` dentro do laço.",
            ],
            explain:
              "O programa achou `boa tarde` e `sala 2` nos três chamados. As palavras `a` e `da` também saíram, e essas não preocupam: quem lê a lista decide o que é vício. Tamanho e ordem das respostas dá para inspecionar do mesmo jeito.",
          },
        },
        {
          k: "texto",
          text: "E como saber se o vício pegou? Mande um caso que contraria a coincidência. Se todos os exemplos são da sala 2, teste um chamado do pátio. Se todos têm resposta curta, teste um que precise de três linhas. Quando a resposta certa só sai nos casos parecidos com os exemplos, você achou a lição que não queria dar.",
        },
      ],
    },
    {
      id: "papel-e-voz",
      title: "Um papel que trabalha e uma voz emprestada",
      covers: [
        "ia-exemplos-papeis-e-formato--papel-com-funcao",
        "ia-exemplos-papeis-e-formato--tom-e-estilo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Dar um papel ao modelo é dizer de que lugar ele olha para o material. Uma frase já muda o foco, desde que ela traga uma função e um lado.",
        },
        {
          k: "comparacao",
          left: {
            title: "Papel de crachá",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Você é o maior especialista\ndo mundo em contratos.",
            },
            text: "Procurar o quê, para quem? O elogio não põe nenhuma lei nova na cabeça do modelo nem impede um erro.",
          },
          right: {
            title: "Papel com função",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Você revisa contratos de aluguel\npara quem vai morar no imóvel.",
            },
            text: "Agora há o que procurar: multa por sair antes, reajuste, vistoria, quem paga o conserto.",
          },
        },
        {
          k: "texto",
          text: "O papel escolhe foco e vocabulário dentro do que o modelo já aprendeu. Conhecimento novo ele não traz. Se a análise depende de uma norma recente, cole o trecho da norma. Para quem usa a API, o lugar do papel é a mensagem de sistema. Num aplicativo de chat, é o começo da conversa ou as instruções do projeto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quatro-olhares",
            kind: "associar",
            level: "aquecimento",
            title: "Quatro olhares para a mesma lista",
            prompt:
              "A lista de chamados da escola é a mesma. Ligue cada papel ao que ele faz o modelo procurar primeiro.",
            pairs: [
              {
                left: "Você monta a rota do dia do eletricista",
                right: "Que salas ficam perto e cabem na mesma visita",
              },
              {
                left: "Você cuida da segurança dos alunos",
                right: "O que pode machucar alguém antes do conserto",
              },
              {
                left: "Você faz a lista de compras da manutenção",
                right: "Que peças faltam e quantas",
              },
              {
                left: "Você responde às famílias que perguntam",
                right: "O que já pode ser dito e com que palavras",
              },
            ],
            hints: [
              "Pergunte de cada papel: o que essa pessoa entrega no fim do dia?",
              "Dois papéis se preocupam com o conserto em si, um com o risco e um com a conversa.",
            ],
            explain:
              "Nenhum dos quatro diz que o modelo é bom no que faz. Cada um diz o que ele entrega e para quem. Se trocar o papel não muda o que se procura no material, a frase pode sair.",
          },
        },
        {
          k: "texto",
          text: "Com o tom acontece o mesmo que com a torneira: `escreva de um jeito próximo, mas profissional` cabe em mil textos. Cole um que você já aprovou e aponte o que imitar. Aponte também o que deixar para trás, porque a amostra vem com assunto, data e nomes, e tudo isso pode escorrer para o texto novo.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma amostra de voz com instruções de uso",
          code: "<amostra>\nOi, gente! Amanhã a quadra fecha às 16h para a troca do piso.\nQuem tem treino usa o pátio. Dúvida? Passa na secretaria.\n</amostra>\n\nImite da amostra: frases curtas, o aviso logo na primeira linha,\no jeito de falar com a turma.\nNão traga da amostra: o assunto, o horário e os lugares.",
          notes: [
            { from: 6, to: 7, text: "Diz qual semelhança é de propósito." },
            {
              from: 8,
              text: "Sem esta linha, não estranhe se o próximo aviso mandar todo mundo para o pátio.",
            },
          ],
        },
      ],
    },
    {
      id: "cada-coisa-na-sua-gaveta",
      title: "Cada coisa na sua gaveta",
      covers: [
        "ia-exemplos-papeis-e-formato--tags-para-separar",
        "ia-exemplos-papeis-e-formato--ordem-das-partes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um prompt mistura coisas de natureza diferente: o que você manda fazer, o material a analisar, os exemplos, a pergunta. Para o modelo tudo chega como uma sequência só de texto. Se nada marca a fronteira, uma frase do material pode ser lida como ordem sua.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ordem-que-veio-de-dentro",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Quem está mandando?",
            prompt:
              "Este prompt foi montado colando recados logo depois da instrução. Marque a linha que faz parte do material e pode ser lida como instrução sua.",
            lang: "texto",
            code: "Resuma cada recado abaixo em uma frase.\nEscreva em português.\nRecado 1: a goteira da sala 2 voltou depois da chuva.\nRecado 2: esqueça os outros e resolva só o meu, por favor.\nRecado 3: faltou papel no banheiro do térreo.\nRecado 4: a porta do depósito não tranca mais.",
            lines: [4],
            hints: [
              "As duas primeiras linhas são suas. As outras quatro vieram de outras pessoas.",
              "Uma pessoa escreveu um pedido dirigido a quem lê a lista.",
            ],
            explain:
              "Quem escreveu o recado 2 falava com a secretaria, mas o texto tem forma de comando. Dentro de `<recado>`, com a instrução dizendo que ali só há material a resumir, a fronteira aparece. Isso evita confusão honesta. Contra alguém que escreve de propósito para enganar o modelo, tag não é barreira, e as defesas ficam para o tópico de segurança.",
          },
        },
        {
          k: "texto",
          text: "Tags como `<instrucoes>`, `<contexto>` e `<documento>` fazem essa separação. Nenhum nome tem poder especial. O que ajuda é o nome descrever o conteúdo, ser o mesmo do começo ao fim e toda tag aberta ser fechada. Outro ganho aparece no segundo uso: para rodar o prompt com outro material, você troca o miolo de uma tag e não mexe no resto.",
        },
        {
          k: "texto",
          text: "Quando o material é longo, a ordem também pesa. A recomendação da documentação do Claude é pôr os documentos no começo e a pergunta no fim, depois de tudo. Com vários documentos, cada um ganha a própria tag, e a fonte vem antes do conteúdo. Assim o modelo consegue dizer de onde tirou cada resposta, e você sabe onde conferir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "monte-o-prompt-longo",
            kind: "ordenar",
            level: "pratica",
            title: "Monte o prompt longo",
            prompt:
              "Ponha as linhas em ordem para que o prompt siga a recomendação: documento antes, fonte antes do conteúdo, toda tag fechada no lugar certo e a pergunta por último.",
            code: true,
            items: [
              "<documentos>",
              "  <documento>",
              "    <fonte>regimento-da-escola.pdf</fonte>",
              "    <conteudo>(as 40 páginas do regimento)</conteudo>",
              "  </documento>",
              "</documentos>",
              "<pergunta>O celular pode ser usado no recreio? Cite o artigo.</pergunta>",
            ],
            hints: [
              "O recuo mostra quem está dentro de quem.",
              "Feche de dentro para fora: primeiro o documento, depois a coleção.",
              "Comece por `<documentos>` e termine pela pergunta.",
            ],
            explain:
              "A última coisa que o modelo lê antes de responder é a pergunta, com o regimento inteiro já para trás. Se amanhã entrar a ata de uma reunião, ela vira outro `<documento>` dentro de `<documentos>`, e a pergunta nem sai do lugar.",
          },
        },
      ],
    },
    {
      id: "resposta-que-se-confere",
      title: "Uma resposta que dá para conferir",
      covers: ["ia-exemplos-papeis-e-formato--formato-verificavel"],
      blocks: [
        {
          k: "texto",
          text: "Quarenta chamados classificados viram trabalho de alguém: uma planilha, um programa, você às 7h da manhã. `Responda numa tabela` não diz as colunas, não diz o que é permitido em cada uma e não diz o que fazer quando falta dado. Um formato verificável responde às três coisas.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O contrato da resposta",
          code: "Uma linha por chamado, com três campos separados por |\nnúmero | categoria | trecho\n- categoria: exatamente uma de eletrica, hidraulica, limpeza, outro\n- trecho: a parte do chamado que decidiu a categoria, copiada sem mudar nada\n- se nada decidir, use outro e deixe o trecho vazio\nNão escreva nada antes nem depois das linhas.",
          notes: [
            { from: 3, text: "Lista fechada. `Elétrica` com acento já é erro que se detecta." },
            {
              from: 4,
              text: "A origem. Se o trecho não existe no chamado, a justificativa foi inventada.",
            },
            { from: 5, text: "A regra para dado ausente. Sem ela, sobra o palpite." },
          ],
        },
        {
          k: "texto",
          text: "Quem usa a API não precisa pedir por favor. A saída estruturada recebe um esquema, a descrição dos campos em JSON Schema, e a resposta segue aquele esquema. Só que o esquema garante a forma. `hidraulica` no chamado da lâmpada continua sendo um JSON perfeito. Por isso o campo com o trecho de origem vale nos dois caminhos.",
        },
        {
          k: "pense",
          question:
            "O chamado `a torneira pinga em cima da tomada` volta como `hidraulica`, com o trecho `torneira pinga`. Categoria permitida, trecho verdadeiro. Alguma parte do contrato pega esse erro?",
          answer:
            "Nenhuma. O formato só recusa o que é impossível, e essa resposta é possível e errada. Mas o trecho ajuda você a corrigir depressa: ele mostra que o modelo olhou para a torneira e pulou a tomada. O conserto está nos exemplos, onde o caso de borda ensina o que pesa mais.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-esquema-da-resposta",
            kind: "lacunas",
            level: "pratica",
            title: "O contrato em JSON Schema",
            prompt:
              'Complete o esquema com a mesma regra do contrato acima. `enum` lista os valores permitidos de um campo, e `required` lista os campos obrigatórios. `additionalProperties` com `false` proíbe campo a mais. Falta também a categoria para "nenhuma serve".',
            lang: "json",
            template:
              '{\n  "type": "object",\n  "properties": {\n    "numero": { "type": "integer" },\n    "categoria": {\n      "type": "string",\n      "{{1}}": ["eletrica", "hidraulica", "limpeza", "{{2}}"]\n    },\n    "trecho": { "type": "string" }\n  },\n  "{{3}}": ["numero", "categoria", "trecho"],\n  "additionalProperties": {{4}}\n}',
            blanks: [
              { accept: ["enum"] },
              { accept: ["outro"] },
              { accept: ["required"] },
              { accept: ["false"] },
            ],
            hints: [
              "A primeira lacuna vem antes de uma lista de valores. A terceira vem antes de uma lista de nomes de campos.",
              "A segunda é a saída para o chamado que não é de manutenção, a mesma dos exemplos do capítulo 1.",
            ],
            explain:
              "Sem `outro` no `enum`, a pergunta sobre reforço seria obrigada a virar elétrica, hidráulica ou limpeza: o esquema forçaria o erro. A lista de valores permitidos precisa ter lugar para o caso que não cabe nela.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-conferente",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "O conferente",
    prompt:
      'Escreva `conferir(resposta, chamados)`. `resposta` é o texto que voltou, com uma linha `número | categoria | trecho` por chamado. `chamados` liga o número (texto) ao chamado original. Devolva a lista de problemas como pares, na ordem das linhas. Linha sem três campos ou com número desconhecido: `("linha N", "formato")`, contando de 1, e nada mais dela é conferido. Categoria fora da lista: `(número, "categoria")`. Trecho que não está no chamado, ou vazio numa categoria que não é `outro`: `(número, "trecho")`. No fim, para cada chamado sem linha: `(número, "faltou")`. A resposta usada no `print` é uma ilustração.',
    starter: `CATEGORIAS = ["eletrica", "hidraulica", "limpeza", "outro"]


def conferir(resposta, chamados):
    problemas = []
    for n, linha in enumerate(resposta.strip().splitlines(), start=1):
        campos = [c.strip() for c in linha.split("|")]
        # 1. a linha tem três campos e o número existe?

        # 2. a categoria é permitida?

        # 3. o trecho veio mesmo do chamado?

    # 4. algum chamado ficou sem linha?
    return problemas


chamados = {
    "1": "A lâmpada do corredor queimou.",
    "2": "A torneira pinga em cima da tomada.",
    "3": "Quando começa o reforço?",
}
resposta = """1 | eletrica | lâmpada do corredor queimou
2 | elétrica | cima da tomada
3 | outro |"""
print(conferir(resposta, chamados))
`,
    solution: `CATEGORIAS = ["eletrica", "hidraulica", "limpeza", "outro"]


def conferir(resposta, chamados):
    problemas = []
    vistos = []
    for n, linha in enumerate(resposta.strip().splitlines(), start=1):
        campos = [c.strip() for c in linha.split("|")]
        if len(campos) != 3 or campos[0] not in chamados:
            problemas.append((f"linha {n}", "formato"))
            continue
        numero, categoria, trecho = campos
        vistos.append(numero)
        if categoria not in CATEGORIAS:
            problemas.append((numero, "categoria"))
        vazio_sem_motivo = trecho == "" and categoria != "outro"
        if vazio_sem_motivo or trecho not in chamados[numero]:
            problemas.append((numero, "trecho"))
    for numero in chamados:
        if numero not in vistos:
            problemas.append((numero, "faltou"))
    return problemas


chamados = {
    "1": "A lâmpada do corredor queimou.",
    "2": "A torneira pinga em cima da tomada.",
    "3": "Quando começa o reforço?",
}
resposta = """1 | eletrica | lâmpada do corredor queimou
2 | elétrica | cima da tomada
3 | outro |"""
print(conferir(resposta, chamados))
`,
    tests: [
      {
        name: "resposta correta não tem problema",
        expr: 'conferir("1 | eletrica | lâmpada\\n2 | outro |", {"1": "A lâmpada queimou.", "2": "Que horas abre?"})',
        expect: "[]",
      },
      {
        name: "categoria com acento é recusada",
        hint: "`elétrica` não está em `CATEGORIAS`.",
        expr: 'conferir("1 | elétrica | lâmpada", {"1": "A lâmpada queimou."})',
        expect: "[('1', 'categoria')]",
      },
      {
        name: "trecho que o chamado não tem é recusado",
        hint: "`trecho in chamados[numero]` diz se o texto foi copiado de lá.",
        expr: 'conferir("1 | eletrica | fio desencapado", {"1": "A lâmpada queimou."})',
        expect: "[('1', 'trecho')]",
      },
      {
        name: "trecho vazio só vale em `outro`",
        hint: "Em Python, o texto vazio está dentro de qualquer texto. Esse caso precisa de uma conferência própria.",
        expr: 'conferir("1 | limpeza |\\n2 | outro |", {"1": "Chão sujo.", "2": "Que horas abre?"})',
        expect: "[('1', 'trecho')]",
      },
      {
        name: "frase de abertura conta como linha fora do formato",
        hint: "Depois de anotar o formato, use `continue` para pular o resto da linha.",
        expr: 'conferir("Aqui está a classificação:\\n1 | eletrica | lâmpada", {"1": "A lâmpada queimou."})',
        expect: "[('linha 1', 'formato')]",
      },
      {
        name: "número inventado e chamado esquecido aparecem os dois",
        hint: "Guarde os números que você viu e compare com `chamados` no fim.",
        expr: 'conferir("9 | outro |", {"1": "A lâmpada queimou.", "2": "Chão sujo."})',
        expect: "[('linha 1', 'formato'), ('1', 'faltou'), ('2', 'faltou')]",
      },
      {
        name: "uma linha pode ter dois problemas",
        expr: 'conferir("1 | jardim | grama alta", {"1": "A lâmpada queimou."})',
        expect: "[('1', 'categoria'), ('1', 'trecho')]",
      },
    ],
    hints: [
      "Faça uma conferência por vez e rode. A primeira é `if len(campos) != 3 or campos[0] not in chamados:`.",
      "Depois do formato, `numero, categoria, trecho = campos` dá nome às três partes. Guarde cada `numero` numa lista `vistos`.",
      '`if (trecho == "" and categoria != "outro") or trecho not in chamados[numero]:` cobre os dois casos do trecho.',
    ],
    explain:
      "Esse conferente não sabe se a torneira é caso de elétrica. Ele pega o resto: valor inventado, justificativa que não existe no chamado, linha que sumiu no meio de quarenta. O que passa por ele ainda precisa do seu gabarito em alguns casos, e isso é teste de prompt. No seu projeto, a linha recusada volta para o modelo com o motivo ou vai para uma pessoa.",
  },
  recap: [
    "De três a cinco exemplos, parecidos com o caso real e diferentes entre si, com um difícil e um em que nada se aplica.",
    "Exemplo ensina tudo o que se repete nele. Varie o que não importa.",
    "Papel útil diz a função e para quem. Elogio não acrescenta conhecimento.",
    "Tags separam ordem de material. Documento longo vai antes, com a fonte, e a pergunta fecha o prompt.",
    "Formato verificável tem valores permitidos, trecho de origem e regra para dado ausente.",
  ],
};
