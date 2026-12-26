import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-embeddings",
  opening:
    'Um cliente escreve "quero cancelar minha assinatura" na busca da central de ajuda. Nenhum resultado. O artigo certo existe, foi escrito com cuidado e se chama "Rescisão do plano". As duas frases querem dizer a mesma coisa e não têm uma palavra em comum.',
  goal: "No fim você escreve uma busca por sentido em Python, mede quantas perguntas ela acerta e sabe dizer, antes de testar, quais ela vai errar.",
  chapters: [
    {
      id: "do-texto-ao-vetor",
      title: "Do texto ao vetor",
      covers: [
        "ia-embeddings--do-texto-ao-vetor",
        "ia-embeddings--claude-nao-tem-embedding-proprio",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um modelo de embedding recebe um texto e devolve uma lista de números de tamanho fixo. Tanto faz mandar três palavras ou três parágrafos: se o modelo devolve 1.024 números, são sempre 1.024. Essa lista é o vetor do texto. O modelo foi treinado com muitos pares de textos parecidos, ajustando os números até que os dois de cada par ficassem próximos.",
        },
        {
          k: "texto",
          text: 'Pense num mapa. "Rescisão do plano" e "cancelar assinatura" caem no mesmo bairro, e "trocar a foto do perfil" cai do outro lado da cidade. A diferença é que o mapa tem duas direções e o vetor tem centenas. E nenhuma delas tem nome: não existe a posição 37 que mede cancelamento. O sentido está espalhado por todos os números, e só a comparação entre vetores diz alguma coisa.',
        },
        {
          k: "diagrama",
          caption: "A busca por sentido tem dois momentos: preparar o acervo e responder",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "docs", label: "Artigos", hint: "uma vez" },
              { id: "modelo", label: "Modelo de embedding", accent: true },
              { id: "indice", label: "Vetores guardados" },
              { id: "pergunta", label: "Pergunta", hint: "a cada busca" },
              { id: "topo", label: "Mais próximos" },
            ],
            edges: [
              { from: "docs", to: "modelo" },
              { from: "pergunta", to: "modelo" },
              { from: "modelo", to: "indice", label: "acervo" },
              { from: "indice", to: "topo", label: "compara" },
            ],
          },
        },
        {
          k: "texto",
          text: "Quem gera esses vetores é um modelo próprio para isso, diferente do modelo que conversa. A Anthropic não oferece um: a documentação dela apresenta a Voyage AI como opção e recomenda avaliar vários fornecedores. Há também modelos abertos, que rodam na sua máquina com a biblioteca Sentence Transformers. Os textos não precisam sair do computador, e isso decide a escolha quando o acervo é sigiloso.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Os vetores desta página",
          text: "Aqui não há modelo rodando. Os vetores dos exercícios foram feitos à mão, com três ou quatro números, para você conferir a conta. A conta com 1.024 números é exatamente a mesma, e o código que você vai escrever funciona com os vetores de verdade.",
        },
      ],
    },
    {
      id: "medir-a-distancia",
      title: "Medir a proximidade",
      covers: ["ia-embeddings--medidas-de-similaridade"],
      blocks: [
        {
          k: "texto",
          text: "Como saber se dois vetores apontam para o mesmo lado? Multiplique número a número e some tudo. Isso é o produto interno. Com `a = [3, 4]` e `b = [4, 3]`, dá 3 vezes 4 mais 4 vezes 3: 24. O problema é que ele cresce quando o vetor é comprido, mesmo apontando para o lado errado. O cosseno corrige isso dividindo pelo comprimento dos dois.",
        },
        {
          k: "texto",
          text: "O comprimento, chamado de norma, é a raiz da soma dos quadrados. Para `[3, 4]`, é a raiz de 9 mais 16, que dá 5. O cosseno vai de -1 a 1. Vale 1 quando os vetores apontam para a mesma direção, 0 quando não têm relação e -1 quando são opostos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cosseno-na-mao",
            kind: "numero",
            level: "aquecimento",
            title: "O cosseno na mão",
            prompt:
              "Calcule o cosseno entre `[3, 4]` e `[4, 3]`. O produto interno é 24 e os dois têm norma 5. Responda com duas casas decimais.",
            answer: 0.96,
            tolerance: 0.005,
            unit: "(de -1 a 1)",
            hints: [
              "Divida o produto interno pela multiplicação das duas normas.",
              "24 dividido por 25.",
            ],
            explain:
              "O resultado é alto porque os dois vetores apontam quase para o mesmo lado. Se você dobrar um deles, para `[6, 8]`, o produto interno dobra e o cosseno continua 0,96: ele só enxerga a direção.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "escreva-o-cosseno",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Escreva o cosseno",
            prompt:
              "Complete `cosseno(a, b)`: ela recebe duas listas de números do mesmo tamanho e devolve o cosseno entre elas. Se algum dos vetores tiver norma zero, devolva `0.0`.",
            starter:
              "from math import sqrt\n\n\ndef cosseno(a, b):\n    produto = sum(x * y for x, y in zip(a, b))\n    # falta dividir pelas normas\n    return produto\n\n\nprint(cosseno([3, 4], [4, 3]))\n",
            solution:
              "from math import sqrt\n\n\ndef cosseno(a, b):\n    produto = sum(x * y for x, y in zip(a, b))\n    norma_a = sqrt(sum(x * x for x in a))\n    norma_b = sqrt(sum(x * x for x in b))\n    if norma_a == 0 or norma_b == 0:\n        return 0.0\n    return produto / (norma_a * norma_b)\n\n\nprint(cosseno([3, 4], [4, 3]))\n",
            tests: [
              {
                name: "[3, 4] com [4, 3] dá 0,96",
                hint: "A norma é a raiz quadrada da soma dos quadrados.",
                expr: "round(cosseno([3, 4], [4, 3]), 4)",
                expect: "0.96",
              },
              {
                name: "o comprimento não importa",
                hint: "Divida pelas duas normas, não só por uma.",
                expr: "round(cosseno([3, 4], [40, 30]), 4)",
                expect: "0.96",
              },
              {
                name: "vetores opostos dão -1",
                expr: "round(cosseno([1, 2], [-1, -2]), 4)",
                expect: "-1.0",
              },
              {
                name: "funciona com quatro dimensões",
                expr: "round(cosseno([1, 0, 1, 0], [1, 1, 1, 1]), 4)",
                expect: "0.7071",
              },
              {
                name: "vetor de zeros devolve 0.0 e não quebra",
                hint: "Confira a norma antes de dividir.",
                expr: "cosseno([0, 0], [1, 2])",
                expect: "0.0",
              },
              {
                name: "vetor de zeros no segundo lugar também",
                hint: "São duas normas no divisor, e qualquer uma pode ser zero.",
                expr: "cosseno([1, 2], [0, 0])",
                expect: "0.0",
              },
            ],
            hints: [
              "`sqrt(sum(x * x for x in a))` é a norma de `a`.",
              "Calcule as duas normas, trate o caso zero e só então divida.",
              "`return produto / (norma_a * norma_b)`",
            ],
            explain:
              "Essa função é o coração de qualquer busca vetorial. Bibliotecas e bancos fazem a mesma conta com milhões de vetores de uma vez, em código otimizado. A norma zero aparece na vida real quando um texto vazio entra no acervo.",
          },
        },
        {
          k: "texto",
          text: "Dividir um vetor pela própria norma faz ele ter comprimento 1. Isso é normalizar, e muitos modelos já devolvem assim. Com todos os vetores normalizados, o cosseno vira só o produto interno, porque a divisão é por 1. A distância em linha reta também passa a dar a mesma ordem: quanto maior o cosseno, menor a distância. Por isso você pode escolher a conta mais barata, que é o produto interno.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mesma-ordem",
            kind: "prever",
            level: "pratica",
            title: "Quem vem primeiro?",
            prompt:
              "Leia o programa e escreva o que ele imprime. Os vetores não estão normalizados, e é isso que muda a resposta.",
            lang: "python",
            code: 'def interno(a, b):\n    return sum(x * y for x, y in zip(a, b))\n\npergunta = [1, 0]\ndocs = {"certo": [2, 0], "longo": [3, 30]}\n\nordem = sorted(docs, key=lambda d: interno(pergunta, docs[d]), reverse=True)\nprint(ordem[0])',
            accept: ["longo"],
            hints: [
              "Calcule o produto interno da pergunta com cada documento. São duas contas curtas.",
              "Com `certo` dá 2, com `longo` dá 3. `reverse=True` põe o maior na frente.",
            ],
            explain:
              "O documento `longo` aponta quase para outra direção e ganhou só por ser comprido. Com os vetores normalizados, `certo` teria cosseno 1 e `longo`, cerca de 0,1. Antes de usar produto interno, confira se o modelo entrega vetores com norma 1.",
          },
        },
      ],
    },
    {
      id: "pergunta-e-documento",
      title: "Pergunta curta, documento longo",
      covers: ["ia-embeddings--consulta-x-documento", "ia-embeddings--escolher-o-modelo"],
      blocks: [
        {
          k: "texto",
          text: "Uma pergunta tem cinco palavras e o trecho que responde tem duzentas. Eles não são parecidos: um pede o que o outro oferece. Vários modelos foram treinados sabendo dessa diferença e querem que você diga o papel de cada texto. Na Voyage é o parâmetro `input_type`, com `query` ou `document`. Em outros, é um prefixo no começo do texto. Quem esquece não recebe erro nenhum. A busca só fica um pouco pior, e ninguém descobre por quê.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "papel-trocado",
            kind: "achar-linha",
            level: "aquecimento",
            title: "A linha que piora a busca",
            prompt:
              "Este código prepara o acervo e responde perguntas com um modelo que distingue consulta de documento. Ele roda sem erro e a busca está ruim. Marque a linha com o defeito.",
            lang: "python",
            code: 'def preparar(artigos):\n    return modelo.embed(artigos, input_type="document")\n\ndef responder(pergunta, vetores):\n    alvo = modelo.embed([pergunta], input_type="document")[0]\n    notas = [cosseno(alvo, v) for v in vetores]\n    return notas.index(max(notas))',
            lines: [5],
            hints: [
              "Dois textos diferentes passam pelo modelo. Cada um está com o papel certo?",
              "A pergunta de quem busca não é um documento do acervo.",
            ],
            explain:
              'A pergunta foi transformada como se fosse um documento. O certo é `input_type="query"` nessa linha. Um teste com perguntas de resposta conhecida, como o do desafio no fim da aula, mostra esse defeito na hora.',
          },
        },
        {
          k: "texto",
          text: "Para escolher o modelo, comece pelo que elimina: ele foi treinado com português? O texto do seu acervo cabe no tamanho máximo de entrada? A licença permite o seu uso? Os dados podem ir para onde ele roda? Depois compare dimensão e tempo de resposta. O ranking público MTEB ajuda a montar uma lista de três candidatos. Quem decide entre eles é um teste com as suas perguntas, porque o ranking foi medido com textos que não são os seus.",
        },
        {
          k: "pense",
          question:
            "A busca devolveu um trecho com similaridade 0,82. Dá para dizer que ele responde à pergunta?",
          answer:
            'Não. A faixa muda de modelo para modelo, e em alguns deles textos sem relação já passam de 0,7. O que tem significado é a ordem dentro da mesma pergunta e do mesmo modelo. Se você precisa de um corte, para dizer "não encontrei", calibre com exemplos bons e ruins do seu acervo.',
        },
      ],
    },
    {
      id: "o-que-ele-perde",
      title: "O que o vetor perde",
      covers: ["ia-embeddings--o-que-o-vetor-perde"],
      blocks: [
        {
          k: "texto",
          text: '"O plano cobre cirurgia" e "o plano não cobre cirurgia" ficam quase no mesmo lugar. As duas frases falam do mesmo assunto com quase as mesmas palavras, e é isso que o vetor resume. O mesmo vale para "prazo de 7 dias" e "prazo de 30 dias", para o código de erro `E-4012` e o `E-4021`, e para a sigla que só a sua empresa usa e o modelo nunca viu.',
        },
        {
          k: "texto",
          text: "Isso não torna a busca inútil. Para quem pergunta sobre cirurgia, os dois trechos interessam, e quem lê a negação é a pessoa ou o modelo de linguagem, com o texto na frente. O erro é usar a similaridade para decidir se algo é verdade. E quando a pergunta depende de um código ou nome exato, a busca por palavra acerta onde a vetorial falha. Por isso muitos sistemas usam as duas e juntam os resultados.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-ela-erra",
            kind: "quiz",
            level: "pratica",
            title: "Quais ela vai errar?",
            prompt:
              "A central de ajuda tem 2.000 artigos e só busca vetorial. Marque as perguntas em que o artigo certo corre mais risco de perder para um vizinho parecido.",
            options: [
              {
                text: '"O que significa o erro E-4012?"',
                correct: true,
                feedback:
                  "Para o vetor, os artigos dos erros `E-4011`, `E-4012` e `E-4021` são quase iguais. Uma busca por palavra acha o código exato.",
              },
              {
                text: '"Como faço para parar de pagar o plano?"',
                correct: false,
                feedback:
                  'Aqui o vetor brilha: a frase não usa a palavra do artigo e quer dizer a mesma coisa que "rescisão".',
              },
              {
                text: '"Em que caso a garantia não vale?"',
                correct: true,
                feedback:
                  'Os trechos "a garantia vale" e "a garantia não vale" ficam vizinhos. Traga vários e deixe a leitura para a etapa seguinte.',
              },
              {
                text: '"Meu aplicativo está lento, o que eu faço?"',
                correct: false,
                feedback:
                  "É uma pergunta de assunto, com muitos jeitos de escrever. É o tipo de pergunta para a qual o embedding foi feito.",
              },
            ],
            hints: [
              "Procure as perguntas em que uma palavra pequena ou um número muda tudo.",
              "São duas: uma depende de um código exato e a outra, de uma negação.",
            ],
            explain:
              "Prever o erro antes de medir é o que separa quem usa embedding de quem torce para funcionar. Coloque perguntas desses dois tipos no seu conjunto de teste: sem elas, a nota fica boa e os usuários reclamam.",
          },
        },
      ],
    },
    {
      id: "cortar-e-trocar",
      title: "Cortar dimensões e trocar de modelo",
      covers: ["ia-embeddings--dimensao-e-truncamento", "ia-embeddings--troca-de-modelo"],
      blocks: [
        {
          k: "texto",
          text: "Um vetor de 1.024 números de 4 bytes ocupa 4 KB. Um milhão de trechos ocupa perto de 4 GB, em geral na memória. Alguns modelos são treinados no estilo Matryoshka, a boneca russa: as primeiras dimensões concentram o mais importante, e você pode guardar só as 256 primeiras. Depois de cortar, o vetor não tem mais norma 1, então normalize de novo. A busca perde um pouco de qualidade, e quanto ela perde você só sabe medindo.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Cortar e normalizar de novo",
          code: "from math import sqrt\n\n\ndef cortar(vetor, n):\n    curto = vetor[:n]\n    norma = sqrt(sum(x * x for x in curto))\n    return [x / norma for x in curto]\n\n\nprint(cortar([0.6, 0.0, 0.8, 0.0], 2))",
          notes: [
            {
              from: 5,
              text: "Só faz sentido em modelo treinado para isso. Em outro, joga sentido fora.",
            },
            { from: 7, text: "Sem esta linha, o produto interno deixaria de valer como cosseno." },
          ],
          output: "[1.0, 0.0]",
        },
        {
          k: "texto",
          text: "E quando sai um modelo melhor? Cada modelo desenha o próprio mapa. A mesma posição significa coisas diferentes em cada um, mesmo que os dois tenham 1.024 dimensões. Comparar a pergunta de um com os documentos do outro mede ruído, e o programa não reclama. Trocar de modelo obriga a recalcular o acervo inteiro. Faça isso num índice separado, compare os dois com o seu conjunto de teste e só então vire a chave.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Guarde de onde veio cada vetor",
          text: "Ao lado do vetor, grave o nome do modelo com a versão, a dimensão e um hash do texto. O nome impede a mistura de mapas. O hash diz quais textos mudaram, e você recalcula só esses em vez de pagar pelo acervo inteiro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-recalcular",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O que precisa ser recalculado?",
            prompt:
              "Complete `desatualizados(artigos, indice, modelo)`. `artigos` liga o id ao texto, e `indice` liga o id a um registro com `modelo` e `hash`. Devolva a lista dos ids que precisam de vetor novo, em ordem alfabética e sem repetir. Um id entra quando:\n- o artigo não está no índice;\n- o texto mudou;\n- o modelo é outro.\nA função `resumo(texto)` já calcula o hash.",
            starter:
              'from hashlib import sha256\n\n\ndef resumo(texto):\n    return sha256(texto.encode()).hexdigest()\n\n\ndef desatualizados(artigos, indice, modelo):\n    faltam = []\n    for id, texto in artigos.items():\n        if id not in indice:\n            faltam.append(id)\n    return sorted(faltam)\n\n\nartigos = {"a1": "Rescisão do plano", "a2": "Segunda via"}\nindice = {"a1": {"modelo": "m-1", "hash": resumo("Rescisão do plano")}}\nprint(desatualizados(artigos, indice, "m-1"))\n',
            solution:
              'from hashlib import sha256\n\n\ndef resumo(texto):\n    return sha256(texto.encode()).hexdigest()\n\n\ndef desatualizados(artigos, indice, modelo):\n    faltam = []\n    for id, texto in artigos.items():\n        registro = indice.get(id)\n        if (\n            registro is None\n            or registro["modelo"] != modelo\n            or registro["hash"] != resumo(texto)\n        ):\n            faltam.append(id)\n    return sorted(faltam)\n\n\nartigos = {"a1": "Rescisão do plano", "a2": "Segunda via"}\nindice = {"a1": {"modelo": "m-1", "hash": resumo("Rescisão do plano")}}\nprint(desatualizados(artigos, indice, "m-1"))\n',
            tests: [
              {
                name: "artigo novo entra na lista",
                expr: 'desatualizados({"a": "x", "b": "y"}, {"a": {"modelo": "m", "hash": resumo("x")}}, "m")',
                expect: "['b']",
              },
              {
                name: "texto que mudou entra na lista",
                hint: "Compare o hash guardado com o hash do texto de agora.",
                expr: 'desatualizados({"a": "x novo"}, {"a": {"modelo": "m", "hash": resumo("x")}}, "m")',
                expect: "['a']",
              },
              {
                name: "troca de modelo obriga a refazer todos",
                hint: "Mesmo com o texto igual, vetor de outro modelo não serve.",
                expr: 'desatualizados({"b": "y", "a": "x"}, {k: {"modelo": "velho", "hash": resumo(v)} for k, v in {"a": "x", "b": "y"}.items()}, "novo")',
                expect: "['a', 'b']",
              },
              {
                name: "nada mudou, nada a fazer",
                expr: 'desatualizados({"a": "x"}, {"a": {"modelo": "m", "hash": resumo("x")}}, "m")',
                expect: "[]",
              },
              {
                name: "texto e modelo mudaram: o id aparece uma vez só",
                hint: "Três `if` separados põem o mesmo id na lista mais de uma vez.",
                expr: 'desatualizados({"a": "x novo"}, {"a": {"modelo": "velho", "hash": resumo("x")}}, "novo")',
                expect: "['a']",
              },
            ],
            hints: [
              "`indice.get(id)` devolve o registro ou `None`.",
              "São três motivos ligados por `or`. O primeiro precisa ser o de não existir registro.",
              '`registro is None or registro["modelo"] != modelo or registro["hash"] != resumo(texto)`',
            ],
            explain:
              'A ordem das condições importa: se o registro não existe, o Python para no primeiro `or` e não tenta ler `registro["modelo"]`. Com essa função numa tarefa diária, o índice acompanha o acervo e você só paga pelo que mudou.',
          },
        },
      ],
    },
  ],
  challenge: {
    id: "busca-com-nota",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Uma busca com nota",
    prompt:
      "Escreva duas funções. A função `cosseno` já está pronta.\n- `buscar(pergunta, acervo, k)` recebe um vetor e um dicionário de id para vetor. Devolve os `k` ids de maior cosseno com a pergunta, do maior para o menor. Em empate, vem antes o id que vem antes na ordem alfabética.\n- `nota(testes, acervo, k)` recebe uma lista de pares `(vetor da pergunta, id certo)`. Devolve a fração de perguntas em que o id certo está entre os `k` primeiros. Sem nenhuma pergunta, devolve `0.0`.",
    setup:
      "from math import sqrt\n\n\ndef cosseno(a, b):\n    normas = sqrt(sum(x * x for x in a)) * sqrt(sum(x * x for x in b))\n    return sum(x * y for x, y in zip(a, b)) / normas if normas else 0.0\n",
    starter:
      'def buscar(pergunta, acervo, k):\n    # ordene os ids pela proximidade e devolva os k primeiros\n    return list(acervo)[:k]\n\n\ndef nota(testes, acervo, k):\n    # em quantas perguntas o id certo apareceu?\n    return 0.0\n\n\nacervo = {\n    "rescisao": [0.9, 0.1, 0.0],\n    "segunda-via": [0.1, 0.9, 0.1],\n    "senha": [0.0, 0.2, 0.9],\n}\nprint(buscar([0.8, 0.3, 0.0], acervo, 2))\n',
    solution:
      'def buscar(pergunta, acervo, k):\n    ordem = sorted(acervo, key=lambda id: (-cosseno(pergunta, acervo[id]), id))\n    return ordem[:k]\n\n\ndef nota(testes, acervo, k):\n    if not testes:\n        return 0.0\n    acertos = sum(certo in buscar(pergunta, acervo, k) for pergunta, certo in testes)\n    return acertos / len(testes)\n\n\nacervo = {\n    "rescisao": [0.9, 0.1, 0.0],\n    "segunda-via": [0.1, 0.9, 0.1],\n    "senha": [0.0, 0.2, 0.9],\n}\nprint(buscar([0.8, 0.3, 0.0], acervo, 2))\n',
    tests: [
      {
        name: "traz os dois mais próximos, do maior para o menor",
        hint: "`sorted` põe o menor na frente. Inverta o sinal da nota ou use `reverse=True`.",
        expr: 'buscar([0.8, 0.3, 0.0], {"senha": [0.0, 0.2, 0.9], "segunda-via": [0.1, 0.9, 0.1], "rescisao": [0.9, 0.1, 0.0]}, 2)',
        expect: "['rescisao', 'segunda-via']",
      },
      {
        name: "vetor comprido não passa na frente",
        hint: "Use `cosseno`, não o produto interno.",
        expr: 'buscar([1, 0], {"longo": [3, 30], "certo": [2, 0]}, 1)',
        expect: "['certo']",
      },
      {
        name: "empate sai em ordem alfabética",
        hint: "A chave do `sorted` pode ser um par: primeiro a nota com sinal trocado, depois o id.",
        expr: 'buscar([1, 0], {"b": [2, 0], "a": [5, 0], "c": [0, 1]}, 2)',
        expect: "['a', 'b']",
      },
      {
        name: "a nota conta só quem achou o id certo entre os k",
        expr: 'nota([([1, 0], "x"), ([0, 1], "y"), ([1, 0], "y"), ([1, 0.1], "z")], {"x": [1, 0], "y": [0, 1], "z": [1, 1]}, 1)',
        expect: "0.5",
      },
      {
        name: "com k maior a nota sobe",
        hint: "`nota` precisa passar o `k` adiante para `buscar`.",
        expr: 'nota([([1, 0], "x"), ([0, 1], "y"), ([1, 0], "y"), ([1, 0.1], "z")], {"x": [1, 0], "y": [0, 1], "z": [1, 1]}, 2)',
        expect: "0.75",
      },
      {
        name: "sem perguntas, a nota é 0.0",
        expr: 'nota([], {"x": [1, 0]}, 3)',
        expect: "0.0",
      },
    ],
    hints: [
      "Faça `buscar` primeiro e teste com o `print` do fim. `nota` só chama `buscar` para cada pergunta.",
      "`sorted(acervo, key=...)` ordena os ids. A chave é um par: `(-cosseno(...), id)`.",
      "`acertos = sum(certo in buscar(pergunta, acervo, k) for pergunta, certo in testes)`: verdadeiro vale 1.",
    ],
    explain:
      "Essa medida se chama recall@k quando cada pergunta tem um só documento certo. Com ela você troca opinião por número: mude o modelo, corte dimensões, some uma busca por palavra e veja se a nota subiu. No seu projeto, troque os vetores de brinquedo pelos de um modelo de verdade e use pelo menos 25 perguntas que as pessoas fazem mesmo.",
  },
  recap: [
    "O embedding resume o sentido de um texto num vetor de tamanho fixo. Dimensão isolada não quer dizer nada.",
    "Cosseno compara direção. Com norma 1, o produto interno dá a mesma ordem e custa menos.",
    "Diga ao modelo o que é pergunta e o que é documento, se ele distinguir.",
    "Negação, número, código e sigla somem no vetor. Some uma busca por palavra quando eles importam.",
    "Vetores de modelos diferentes não se comparam. Guarde modelo, dimensão e hash ao lado de cada um.",
    "Quem escolhe o modelo é o seu conjunto de perguntas com resposta conhecida.",
  ],
};
