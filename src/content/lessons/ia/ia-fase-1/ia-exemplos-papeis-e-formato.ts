import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-exemplos-papeis-e-formato",
  opening:
    "Classifique este chamado da escola: `a torneira pinga em cima da tomada`. Elétrica ou hidráulica? Você decidiu em um segundo. Agora escreva a regra que explica a sua decisão e que também acerte os próximos cem chamados. Cronometre, se quiser.",
  goal: "No fim você monta um prompt de classificação com exemplos, papel e tags, e define uma resposta que dá para conferir.",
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
          text: "A regra dá trabalho: se houver água perto de instalação elétrica, a classificação considera o risco e não a origem do defeito, exceto quando... Mostrar custa uma linha. Um modelo de linguagem é bom em continuar padrão. Se ele vê três vezes um chamado seguido da categoria certa, o quarto segue o mesmo caminho. Pôr exemplos no prompt se chama few-shot, em português algo como `com poucos exemplos`.",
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
              text: "O caso em que nenhuma categoria serve. Sem ele, todo exemplo tem um defeito, e o modelo tende a achar um até onde não há.",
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
              "Cada exemplo gasta espaço e atenção, então cobre dele uma lição que os outros não dão. Falta ainda um de `limpeza`, que seria o quinto. Você pode pedir candidatos à IA a partir dos que já tem, como sugere a documentação do Claude. Revise um por um: a resposta certa de cada exemplo quem dá é você.",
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
          text: "O modelo não sabe qual semelhança entre os seus exemplos foi de propósito. Se os três têm resposta de quatro palavras, isso parece regra. Se todos começam com `Boa tarde`, também. Você olha para o conteúdo e não vê a coincidência. Para ele, as duas coisas podem pesar igual.",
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
          text: "A regra prática cabe numa frase: varie tudo o que não importa e mantenha fixo só o que importa. No nosso caso, fixo é o formato da resposta. Variam o tamanho do chamado, o tom, a sala e a ordem. Uma parte dessa inspeção um programa faz melhor que o seu olho. O do exercício já está pronto, e você só mexe nos exemplos.",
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
              "O inspetor lê os exemplos do prompt da escola e aponta dois vícios. Troque, reescreva ou acrescente exemplos até ele não achar mais nada:\n- cada uma das quatro categorias (`eletrica`, `hidraulica`, `limpeza` e `outro`) tem pelo menos um exemplo;\n- nenhuma palavra aparece em mais da metade dos chamados (`a`, `da`, `na` e outras pequenas não contam);\n- são no máximo cinco exemplos, todos diferentes, cada chamado com três palavras ou mais.\nCada exemplo fica numa linha: o chamado entre aspas, vírgula, a categoria entre aspas.",
            setup: `import re

CATEGORIAS = ["eletrica", "hidraulica", "limpeza", "outro"]
PEQUENAS = set("a o as os da do das dos de e em na no nas nos um uma que com para por se".split())


def palavras(texto):
    return set(re.findall(r"\\w+", texto.lower())) - PEQUENAS


def sem_exemplo(exemplos):
    usadas = [categoria for chamado, categoria in exemplos]
    return [c for c in CATEGORIAS if c not in usadas]


def repetidas(exemplos):
    conta = {}
    for chamado, categoria in exemplos:
        for palavra in palavras(chamado):
            conta[palavra] = conta.get(palavra, 0) + 1
    return sorted(p for p, n in conta.items() if n > len(exemplos) / 2)


def inspecionar(exemplos):
    print("exemplos:", len(exemplos))
    print("categorias sem exemplo:", sem_exemplo(exemplos))
    print("palavras em mais da metade:", repetidas(exemplos))
`,
            starter: `exemplos = [
    ("Boa tarde, a lâmpada da sala 2 queimou", "eletrica"),
    ("Boa tarde, a tomada da sala 2 faz faísca", "eletrica"),
    ("Boa tarde, a pia da sala 2 entupiu", "hidraulica"),
]

inspecionar(exemplos)
`,
            solution: `exemplos = [
    ("Boa tarde, a lâmpada da sala 2 queimou", "eletrica"),
    ("o vaso do térreo entupiu e alagou tudo", "hidraulica"),
    ("Tem vidro quebrado no pátio, perto do balanço", "limpeza"),
    ("Quando começam as aulas de reforço?", "outro"),
]

inspecionar(exemplos)
`,
            tests: [
              {
                name: "as quatro categorias têm exemplo",
                hint: "Leia a segunda linha que o inspetor imprime: ela diz quais faltam.",
                expr: "sem_exemplo(exemplos)",
                expect: "[]",
              },
              {
                name: "toda categoria está escrita como na lista",
                hint: "Minúscula e sem acento: `eletrica`, `hidraulica`, `limpeza`, `outro`.",
                expr: "[c for _, c in exemplos if c not in CATEGORIAS]",
                expect: "[]",
              },
              {
                name: "nenhuma palavra aparece em mais da metade dos chamados",
                hint: "A terceira linha do inspetor mostra as que sobram. Mude o começo ou a sala de alguns chamados.",
                expr: "repetidas(exemplos)",
                expect: "[]",
              },
              {
                name: "são no máximo cinco exemplos",
                hint: "Os dois de `eletrica` ensinam quase a mesma coisa. Um pode sair.",
                expr: "len(exemplos) <= 5",
                expect: "True",
              },
              {
                name: "os chamados são diferentes e têm pelo menos três palavras",
                hint: "Um chamado repetido ou de uma palavra só não ensina nada novo.",
                expr: "len({c.lower() for c, _ in exemplos}) == len(exemplos) and min(len(c.split()) for c, _ in exemplos) >= 3",
                expect: "True",
              },
            ],
            hints: [
              "Rode primeiro. O inspetor diz que categorias faltam e que palavras se repetem.",
              "Tire um dos dois de `eletrica` e acrescente um de `limpeza` e um de `outro`, cada um com um jeito de escrever.",
              '`("Quando começam as aulas de reforço?", "outro"),` é uma linha que resolve parte dos dois vícios.',
            ],
            explain:
              "Com os três exemplos do começo, `boa tarde` e `sala 2` estavam em todos, e o modelo poderia tratar as duas coisas como parte do assunto. O inspetor só enxerga palavras. Tamanho da resposta, tom e ordem das categorias continuam por conta do seu olho.",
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
                right: "O que dá para resolver numa visita só",
              },
              {
                left: "Você cuida da segurança dos alunos",
                right: "O que põe alguém em risco enquanto espera",
              },
              {
                left: "Você faz a lista de compras da manutenção",
                right: "O que precisa chegar antes de alguém ir até lá",
              },
              {
                left: "Você responde às famílias que perguntam",
                right: "O que já se sabe e o que ainda não tem data",
              },
            ],
            hints: [
              "Pergunte de cada papel: o que essa pessoa entrega no fim do dia?",
              "Dois respondem coisas parecidas sobre a visita: um organiza o caminho, o outro garante que não falte nada na chegada.",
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
          title: "Uma amostra de voz",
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
          text: "Quem usa a API não precisa pedir por favor. A saída estruturada recebe um esquema, a descrição dos campos em JSON Schema, e a resposta segue aquele esquema. Há duas exceções na documentação do Claude: quando o modelo recusa o pedido ou quando bate no limite de tokens, a resposta pode acabar antes e sair incompleta. Por isso o programa olha primeiro por que ela parou. E o esquema só garante a forma. `hidraulica` no chamado da lâmpada continua sendo um JSON perfeito. Por isso o campo com o trecho de origem vale nos dois caminhos.",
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
    id: "o-classificador-da-oficina",
    kind: "texto",
    level: "desafio",
    title: "O classificador da oficina",
    prompt:
      "Uma oficina de bicicletas quer separar as mensagens que recebe em quatro categorias: `conserto`, `compra`, `prazo` e `outro`. Estas chegaram hoje:\n- `O pneu furou, dá para arrumar?`\n- `Tem capacete infantil?`\n- `Que dia minha bicicleta sai?`\n- `Já está pronta? Se der, troquem o freio também.`\n- `Vocês patrocinam time de bairro?`\nEscreva o prompt inteiro, pronto para colar num assistente, com:\n1. um papel que diga a função;\n2. pelo menos três exemplos entre tags, cada um com a mensagem e a categoria, incluindo a do freio, que cabe em duas, e uma que seja `outro`;\n3. um lugar para a mensagem nova, entre tags, com `COLE AQUI` escrito dentro;\n4. a forma exata da resposta e o que fazer quando nada serve.\nFique entre 350 e 2.500 caracteres.",
    starter:
      "Você é o maior especialista do mundo em bicicletas. Classifique as mensagens dos clientes da oficina da melhor forma possível.",
    rules: [
      {
        name: "O papel diz uma função",
        must: [
          "(você\\s+(é|faz|trabalha|cuida|recebe|atende|classifica|separa|organiza|lê|vai|ajuda|fica|será|faz)|atue|aja como|seu (papel|trabalho)|papel\\s*:|função\\s*:)",
          "(classific|separ|organiz|atend|triagem|encaminh|distribu|recep|caixa de mensage|mensagens)",
        ],
        mustNot: ["(melhor|maior|mais \\S+)( \\S+){0,2} do mundo", "(incrível|genial)"],
        fix: "Diga o que essa pessoa faz com as mensagens, sem elogio: `Você separa as mensagens de uma oficina...`.",
      },
      {
        name: "Os exemplos estão entre tags",
        must: ["<(exemplos?|casos?|amostras?|modelos?)\\b[^>]*>[\\s\\S]+?</\\1>"],
        fix: "Marque onde os exemplos começam e terminam: `<exemplos>` e `</exemplos>`.",
      },
      {
        name: "Pelo menos três exemplos trazem a categoria",
        must: [
          "(?:(?:>|:|=|→|\\||-)\\s*[\"'`]?(?:conserto|compra|prazo|outro)\\b(?!\\s*(?:,|/|\\|| e | ou ))[\\s\\S]*?){3}",
        ],
        fix: "Ao lado de cada mensagem de exemplo, escreva a categoria certa. São no mínimo três.",
      },
      {
        name: "A mensagem do freio está entre os exemplos",
        must: ["freio"],
        fix: "Falta o caso difícil, o do freio. É nele que você ensina o que pesa mais.",
      },
      {
        name: "Um exemplo em que a resposta é `outro`",
        must: ["(>|:|=|→|\\||-)\\s*[\"'`]?outro\\b"],
        fix: "Falta um exemplo em que nenhuma categoria serve.",
      },
      {
        name: "A mensagem nova tem lugar marcado",
        must: ["<([\\p{L}\\d_-]+)[^>]*>[^<]*cole aqui[^<]*</\\1>"],
        fix: "Abra uma tag, escreva COLE AQUI e feche a mesma tag.",
      },
      {
        name: "A resposta tem uma forma só",
        must: [
          "(respond|devolv|respost|saída|escrev|retorn|formato)",
          "(só|somente|apenas|exatamente|únic[ao]|uma? (das|destas|palavra|linha|categoria)|nada (mais|antes|além))",
        ],
        fix: "Diga exatamente o que deve voltar, por exemplo uma palavra e nada mais.",
      },
      {
        name: "Diz o que fazer quando nada serve",
        must: [
          "^(?=[^\\n]*outro)[^\\n]*(\\bse\\b|quando|caso|nenhum|não|dúvida|demais|resto|qualquer|sobr)",
        ],
        fix: "Escreva a regra na mesma linha de `outro`: quando ele vale.",
      },
      {
        name: "Tem tamanho de prompt",
        minChars: 350,
        maxChars: 2500,
        fix: "Fique entre 350 e 2.500 caracteres.",
      },
    ],
    model:
      "Você faz a triagem das mensagens de uma oficina de bicicletas, para que cada uma chegue à pessoa certa.\n\nClassifique a mensagem em exatamente uma categoria: conserto, compra, prazo ou outro.\nSe a mensagem pede serviço e pergunta quando fica pronta, use conserto, porque o mecânico precisa saber antes.\nSe nenhuma servir, use outro. Não force uma categoria.\n\n<exemplos>\n  <exemplo>\n    <mensagem>O pneu furou, dá para arrumar?</mensagem>\n    <categoria>conserto</categoria>\n  </exemplo>\n  <exemplo>\n    <mensagem>Tem capacete infantil?</mensagem>\n    <categoria>compra</categoria>\n  </exemplo>\n  <exemplo>\n    <mensagem>Já está pronta? Se der, troquem o freio também.</mensagem>\n    <categoria>conserto</categoria>\n  </exemplo>\n  <exemplo>\n    <mensagem>Vocês patrocinam time de bairro?</mensagem>\n    <categoria>outro</categoria>\n  </exemplo>\n  <exemplo>\n    <mensagem>Que dia minha bicicleta sai?</mensagem>\n    <categoria>prazo</categoria>\n  </exemplo>\n</exemplos>\n\n<mensagem_nova>COLE AQUI</mensagem_nova>\n\nResponda só com a categoria, em minúsculas, sem mais nada.",
    hints: [
      "Comece pelos exemplos: decida você a categoria de cada mensagem, inclusive a do freio.",
      "O esqueleto é papel, regra, `<exemplos>`, a mensagem nova entre tags e a forma da resposta.",
      "Para a mensagem do freio, escolha `conserto` ou `prazo` e mantenha. As duas são defensáveis, e o prompt precisa de uma.",
    ],
    explain:
      "A plataforma viu as partes. Se elas funcionam, você descobre rodando: cole o prompt num assistente e mande cinco mensagens que não estão nos exemplos, com uma que confunda. Quando uma sair errada, veja se falta exemplo parecido ou se dois exemplos se contradizem. Para uso sério, peça também o trecho que decidiu, como no contrato da escola.",
  },
  recap: [
    "De três a cinco exemplos, parecidos com o caso real e diferentes entre si, com um difícil e um em que nada se aplica.",
    "Exemplo ensina tudo o que se repete nele. Varie o que não importa.",
    "Papel útil diz a função e para quem. Elogio não acrescenta conhecimento.",
    "Tags separam ordem de material. Documento longo vai antes, com a fonte, e a pergunta fecha o prompt.",
    "Formato verificável tem valores permitidos, trecho de origem e regra para dado ausente.",
  ],
};
