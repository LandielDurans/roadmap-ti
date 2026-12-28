import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_01: Topic[] = [
  defineTopic("dv-yaml-e-json", {
    summary:
      "As duas formas de texto em que se escreve configuração: como recuo, aspas e tipo mudam o sentido, por que `1.10` pode virar 1,1 e como conferir o arquivo antes que um serviço o leia.",
    why: "Pipeline, contêiner, infraestrutura e cluster são descritos em YAML nas fases seguintes, e respostas de API chegam em JSON. O erro que derruba não é o que o leitor recusa, porque esse aparece na hora. É o que ele aceita com outro sentido: a versão que virou número, o “não” que virou falso num programa e texto em outro, o limite que foi parar um nível acima. O arquivo parece certo, ninguém reclama, e o serviço sobe com uma ordem que você não deu.",
    subtopics: [
      {
        id: "dv-yaml-e-json--mesma-informacao",
        text: 'As duas formas guardam três coisas: valor, lista e objeto (pares de nome e valor). Em JSON, `{"servico": "bilhete", "portas": [8080]}`; em YAML, `servico: bilhete` numa linha, `portas:` na outra e `  - 8080` embaixo. JSON é bom para programa trocar com programa; YAML aceita comentário com `#` e é mais confortável para gente editar. Todo leitor de YAML atual lê também JSON simples',
      },
      {
        id: "dv-yaml-e-json--json-exigente",
        text: 'JSON é rígido, e isso ajuda: nome sempre entre aspas duplas, vírgula entre itens e nunca depois do último, sem comentário. `{"porta": 8080,}` é recusado, com linha e coluna. Os valores soltos são só `true`, `false` e `null`, em minúsculas. Quando um arquivo é gerado por programa e lido por programa, essa rigidez evita a dúvida que o YAML permite',
      },
      {
        id: "dv-yaml-e-json--recuo",
        text: "Em YAML, o recuo diz quem está dentro de quem. `memoria: 256` com dois espaços, abaixo de `limites:`, é um limite; sem recuo, vira um item solto no topo, e quem procura `limites.memoria` não acha nada. Os dois arquivos são válidos. Use espaços, nunca tabulação, que é recusada, e a mesma quantidade por nível no arquivo inteiro",
      },
      {
        id: "dv-yaml-e-json--tipo-adivinhado",
        text: "O leitor adivinha o tipo pelo jeito do texto. `versao: 1.10` vira o número 1,1 e perde o zero; `codigo: 010` pode virar 8, porque zero à esquerda foi lido como base oito. E `aviso: no` depende do leitor: na YAML 1.1 é falso, na 1.2 é o texto `no`. No Python, a biblioteca PyYAML ainda segue a regra antiga, e nela `12:30` vira o número 750",
      },
      {
        id: "dv-yaml-e-json--quando-usar-aspas",
        text: 'Ponha aspas no que parece número, data ou sim e não, mas é texto: versão, telefone, CEP, `"no"`, `"12:30"`. Também quando houver dois-pontos seguidos de espaço ou ` #` no meio, que cortam o valor. O contrário também erra: `porta: "8080"` é texto, e um programa que espera número recusa. Aspas em tudo não é solução; tipo certo é',
      },
      {
        id: "dv-yaml-e-json--lista-de-objetos",
        text: "O traço abre um item, e os campos do mesmo item ficam alinhados: `- nome: bilhete`, embaixo `  porta: 8080`, e um novo traço para o próximo. Esquecer o segundo traço junta dois serviços num só, com nome repetido. Em nome repetido, vários leitores ficam com o último valor sem avisar: a linha de cima, que alguém ainda edita, deixa de valer",
      },
      {
        id: "dv-yaml-e-json--texto-de-varias-linhas",
        text: "Com `|`, as quebras de linha são mantidas: é o que serve para guardar um script ou um aviso formatado. Com `>`, as linhas viram uma frase só, separada por espaços. Trocar um pelo outro num bloco de comandos emenda tudo em uma linha, e o segundo comando vira argumento do primeiro",
      },
      {
        id: "dv-yaml-e-json--ler-com-jq-e-yq",
        text: "`jq` lê JSON pelo terminal: `jq -r .versao arquivo.json` mostra um campo e `jq -e` sai com 1 quando ele não existe. `yq` faz o mesmo com YAML, e `yq . arquivo.yaml` imprime o que ele entendeu, o que já mostra `1.10` virando 1.1. Mas ele segue a regra nova: `no` sai como texto, e um programa com PyYAML leria falso. Na dúvida, confira com o leitor que vai usar o arquivo. Há dois programas com esse nome e opções diferentes; o do Ubuntu, instalado com `sudo apt install jq yq`, usa a linguagem do `jq`",
      },
      {
        id: "dv-yaml-e-json--esquema",
        text: "Esquema é um arquivo que descreve o que é aceito: quais campos, de que tipo, em que faixa. Com JSON Schema, `porta` é inteiro de 1024 a 65535, `versao` é texto com três números e campo desconhecido é recusado, o que pega `prota` no lugar de `porta`. Rode `pipx run check-jsonschema --schemafile esquema.json bilhete.yaml` antes de publicar (`sudo apt install pipx`). Arquivo bem escrito e arquivo certo são duas conferências",
      },
    ],
    tools: [
      "`jq` para JSON e `yq` para YAML, no terminal",
      "`check-jsonschema`, rodado com `pipx run`, para conferir o esquema",
      "Editor que mostra espaços e recuo, como o VS Code",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "JSON Schema: crie o seu primeiro esquema",
        url: "https://json-schema.org/learn/getting-started-step-by-step",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "jq: manual com exemplos",
        url: "https://jqlang.org/manual/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "YAML 1.2.2: a especificação",
        url: "https://yaml.org/spec/1.2.2/",
        free: true,
        lang: "en",
        note: "O capítulo 2 é uma sequência de exemplos, e basta para o dia a dia.",
      },
      {
        kind: "norma",
        title: "RFC 8259: o formato JSON",
        url: "https://www.rfc-editor.org/rfc/rfc8259.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "yq: o jq para YAML que vem no Ubuntu",
        url: "https://kislyuk.github.io/yq/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Assistentes escrevem YAML bem formado com facilidade, e é esse o risco: o arquivo passa e o valor está no nível errado. Peça sempre a árvore com o tipo de cada valor e confira com `yq`, que mostra o que um leitor de verdade entendeu.",
      prompt:
        'Confira se este YAML quer dizer o que eu acho que ele quer dizer.\n\nPrograma que vai ler: [nome e versão; se não souber, diga "não sei"]\nO que eu pretendo, em frases: [ex.: "a porta é 8080, o aviso está desligado, o limite de memória vale só para o bilhete"]\n\nArquivo (sem senha nem chave):\n```yaml\n[cole]\n```\n\nEntregue:\n1. A árvore do arquivo, uma linha por valor: caminho completo | valor lido | tipo (texto, número, verdadeiro ou falso, nulo, lista).\n2. As linhas em que a árvore não corresponde a uma das minhas frases, citando a frase.\n3. Os valores cujo tipo depende de o leitor seguir a YAML 1.1 ou a 1.2.\n4. Nomes repetidos no mesmo nível e o que acontece com eles.\n5. A menor correção, mostrando só as linhas alteradas.\n\nNão ponha aspas em tudo. Não reorganize o arquivo. No fim, escreva o comando `yq` que eu rodo para confirmar os três valores mais arriscados.',
    },
    challenge:
      "Escreva `bilhete.yaml` com `servico`, `porta`, `versao: 1.10`, `aviso: no`, `abertura: 12:30`, um grupo `limites` com `memoria` e `pedidos`, e uma lista `rotas` com dois itens de `caminho` e `prazo`. Passe por `yq .` e anote cada valor que saiu diferente do que você quis e quais mudariam em outro leitor. Corrija só o necessário. Depois escreva `esquema.json` que exija `servico`, `limites`, `porta` inteira e `versao` em texto, com dois ou três números, e recuse campo desconhecido. Prove que ele barra quatro arquivos ruins, um defeito por arquivo: porta entre aspas, versão sem aspas, `prota` e `limites` ausente. Entregue os arquivos, a saída de cada conferência e uma frase dizendo quantos dos quatro o `yq` recusou sozinho.",
    mastery: [
      "Prevê o tipo de cada valor de um YAML antes de rodar o leitor.",
      "Acha o campo que foi parar no nível errado, embora o arquivo seja válido.",
      "Explica por que o mesmo `no` pode ser falso num programa e texto em outro.",
      "Escreve um esquema que recusa campo digitado errado.",
    ],
    selfCheck: [
      {
        question: "Por que `versao: 1.10` é mais perigoso do que um YAML com recuo quebrado?",
        answer:
          'O recuo quebrado costuma ser recusado na leitura, com linha e coluna, e nada vai ao ar. Já `1.10` é aceito: o leitor entende o número um vírgula um e segue. O programa procura a versão 1.1, que pode até existir, ser antiga e subir sem erro nenhum. Entre aspas, `"1.10"` continua texto e a troca não acontece.',
      },
      {
        question: "O arquivo passou no `yq` sem erro. Por que ainda conferir com um esquema?",
        answer:
          "Porque o `yq` só garante que o texto é YAML. Ele não sabe que a porta precisa ser número, que `prota` é erro de digitação nem que faltou um grupo inteiro. O esquema guarda essas regras e as aplica a cada mudança. Mesmo assim ele não sabe tudo: a porta 8081 passa na regra e pode ser a do serviço vizinho.",
      },
      {
        question: "Quando `|` e `>` dão resultados diferentes que importam?",
        answer:
          "Quando a quebra de linha faz parte do sentido. Num bloco de comandos, `|` guarda um comando por linha. Com `>`, as duas linhas viram uma, e `cd /srv` seguido de `ls` passa a ser `cd /srv ls`, que falha ou faz outra coisa. Para um parágrafo longo de aviso, `>` serve bem, porque ali a quebra é só conforto de leitura.",
      },
    ],
  }),

  defineTopic("dv-python-para-operar", {
    summary:
      "Python desde a primeira linha, com um objetivo: um programa que lê o estado dos serviços, decide quem pode subir sozinho e quem precisa de gente, e conta a decisão por um código de saída.",
    why: "O shell é ótimo para encadear comandos e ruim para decidir: quando aparecem lista, conta e texto torto, o script vira um emaranhado de aspas. Python lê quase como uma frase e já vem no Ubuntu. Quem opera não precisa conhecer a linguagem inteira. Precisa guardar valores, percorrer uma lista, escolher um caminho, aguentar uma linha estragada e terminar com um número que outro programa entenda. É esse recorte, com calma, que este tópico cobre.",
    subtopics: [
      {
        id: "dv-python-para-operar--primeiro-programa",
        text: 'Crie `~/balsa/ferramentas` e, com o `nano`, um `ola.py` com `print("bilhete")`. Rode `python3 ola.py`. Para testar ideias soltas, `python3` sozinho abre um modo em que cada linha responde na hora; `exit()` sai. Quando dá erro, leia a última linha da mensagem primeiro: ela diz o que houve, e a linha acima diz onde',
      },
      {
        id: "dv-python-para-operar--valor-e-nome",
        text: 'Variável é um nome para um valor: `nome = "bilhete"`, `quedas = 1`. Texto tem aspas, número não, e a diferença importa: `"3" + "1"` dá `"31"`. O que vem de arquivo é sempre texto; `int("3")` transforma em número e quebra se o texto for `x`. Para montar uma mensagem, `f"subir {nome}"` troca o que está entre chaves pelo valor',
      },
      {
        id: "dv-python-para-operar--lista-e-dicionario",
        text: 'Lista guarda itens em ordem: `subir = []`, `subir.append("bilhete")`, `len(subir)`, e o primeiro item é `subir[0]`, porque a contagem começa no zero. Dicionário liga nome a valor: `portas = {"bilhete": 8080}` e `portas["bilhete"]`. Pedir um nome que não existe quebra; `portas.get("cais")` devolve `None`, que é o “nada” do Python',
      },
      {
        id: "dv-python-para-operar--decidir",
        text: '`if estado == "parado":` testa, e o que depende do teste vem recuado com quatro espaços; `elif` e `else` tratam os outros casos. Um sinal `=` guarda, dois comparam. `and`, `or` e `not` juntam condições. No limite mora o engano: `quedas < 3` deixa o três de fora, `quedas <= 3` o inclui. Escreva em palavras antes: “com três quedas na última hora, chama gente”',
      },
      {
        id: "dv-python-para-operar--repetir",
        text: '`for linha in linhas:` faz o mesmo com cada item, e dentro do laço `continue` pula para o próximo. `linha.strip()` tira espaços e a quebra do fim; `linha.split(";")` corta `bilhete;parado;1` em três textos. Uma linha vazia também chega ao laço, e `if not linha.strip(): continue` cuida dela antes que alguém tente achar três partes ali',
      },
      {
        id: "dv-python-para-operar--funcao",
        text: "`def decidir(linhas):` dá nome a um pedaço de trabalho; `return` devolve a resposta e encerra. Separe em duas: a que decide recebe uma lista e devolve um dicionário, sem ler arquivo nem imprimir; a que conversa com o mundo lê, chama a primeira e escreve. Assim você testa a decisão com uma lista de três linhas, sem servidor nenhum",
      },
      {
        id: "dv-python-para-operar--ler-arquivo-e-entrada",
        text: '`with open("estado.txt", encoding="utf-8") as arquivo:` abre e fecha sozinho, mesmo se algo falhar no meio; `for linha in arquivo:` percorre. Para receber de outro comando, com `|`, use `sys.stdin` no mesmo laço. O nome do arquivo chega em `sys.argv[1]`, do mesmo jeito que `$1` no shell. `import sys`, no topo, traz essa parte da linguagem',
      },
      {
        id: "dv-python-para-operar--linha-torta",
        text: "Dado de verdade vem torto: linha cortada, campo a mais, `x` onde havia número. Três saídas ruins são quebrar tudo, ignorar calado e chutar um valor. A boa é contar e avisar: confira se há três partes e se `partes[2].isdecimal()` é verdadeiro; se não, some um em `tortas` e siga. No fim, uma linha ilegível já é motivo para alguém olhar",
      },
      {
        id: "dv-python-para-operar--excecao",
        text: "Exceção é o erro que interrompe o programa. `try:` tenta e `except OSError as erro:` trata aquele tipo: arquivo que não existe, sem permissão. Trate só o que você sabe resolver, no lugar em que sabe. `except:` sem tipo engole também o seu erro de digitação, e o programa termina com cara de sucesso sem ter feito nada",
      },
      {
        id: "dv-python-para-operar--codigo-de-saida",
        text: "`sys.exit(0)` encerra dizendo “deu certo”. Combine os números e escreva-os no topo do arquivo: aqui, 0 é nada a fazer, 3 é há serviço para subir e 4 é precisa de gente. Evite 1 e 2 para resultado: o Python sai com 1 quando quebra por exceção, e 2 é o costume para chamada errada. Quem lê o código não pode confundir decisão com pane",
      },
      {
        id: "dv-python-para-operar--shell-ou-python",
        text: "Fique no shell quando o trabalho é chamar cinco comandos em ordem. Passe para Python quando houver lista para percorrer, conta, JSON, ou mais de duas condições encaixadas. O script de publicação pode continuar em shell e chamar o programa em Python só para decidir: cada um faz o que faz melhor, e o código de saída liga os dois",
      },
      {
        id: "dv-python-para-operar--ambiente-virtual",
        text: "Biblioteca é código pronto de terceiros. No Ubuntu, instalar direto no sistema é recusado, para não estragar programas da máquina: crie uma pasta só do projeto com `python3 -m venv .venv` (se faltar, `sudo apt install python3-venv`) e entre com `source .venv/bin/activate`. Depois de `pip install`, `pip freeze > requirements.txt` anota as versões exatas. A pasta `.venv` vai para o `.gitignore`; o `requirements.txt` vai para o histórico",
      },
    ],
    tools: [
      "`python3`, que já vem no Ubuntu",
      "`python3 -m venv` e `pip` para bibliotecas do projeto",
      "Editor com suporte a Python, como o VS Code",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "O tutorial do Python, em português",
        url: "https://docs.python.org/pt-br/3/tutorial/",
        free: true,
        lang: "pt-BR",
        note: "Para este tópico, capítulos 3 a 5, 7 e 8.",
      },
      {
        kind: "documentacao",
        title: "Python: módulo sys (argumentos, entrada e saída)",
        url: "https://docs.python.org/pt-br/3/library/sys.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: ambientes virtuais com venv",
        url: "https://docs.python.org/pt-br/3/library/venv.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "CS50 de Harvard: introdução à programação com Python",
        url: "https://cs50.harvard.edu/python/",
        free: true,
        lang: "en",
        note: "Aulas em vídeo e listas de exercícios, abertas a todos.",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro, mesmo torto, e leve o seu código com a mensagem de erro inteira. Peça uma pista por vez. Quando ele entregar um trecho que você não escreveria, feche a conversa e refaça de memória: se não sair, você ainda não aprendeu aquela parte.",
      prompt:
        "Sou iniciante em Python e quero consertar o meu programa entendendo o motivo.\n\nO que ele deve fazer: ler linhas como `bilhete;parado;1` (nome; estado; quedas na última hora). Serviço `no-ar` é ignorado. Parado com menos de 3 quedas entra em `subir`; com 3 ou mais, em `chamar`. Linha torta é contada, não ignorada. Saída: 0 nada a fazer, 3 há o que subir, 4 precisa de gente.\n\nMeu código:\n```python\n[cole]\n```\nEntrada que usei:\n```\n[cole]\n```\nO que apareceu, com a mensagem de erro inteira:\n```\n[cole]\n```\nO que eu esperava: [diga]\n\nRegras da conversa:\n1. Não escreva o programa corrigido.\n2. Diga em que linha o resultado começou a se afastar do esperado e que valor cada variável tinha ali.\n3. Dê uma pista em forma de pergunta e espere a minha tentativa.\n4. Se eu errar duas vezes na mesma linha, mostre um exemplo menor, com outro assunto.\n5. Quando funcionar, proponha três entradas que ainda podem quebrar: linha vazia, três quedas exatas e uma que você escolher.",
    },
    challenge:
      "Escreva `decidir.py` em `~/balsa/ferramentas`. Ele lê o arquivo do argumento ou, sem argumento, a entrada padrão, com linhas como `bilhete;parado;1`, segue a regra das três quedas e imprime `subir NOME` ou `chamar NOME`. As linhas tortas são contadas no canal de erro, com `file=sys.stderr`. Saídas: 0, 3 e 4, como no tópico, e 2 quando o arquivo não existe. Prove com seis entradas: tudo no ar; uma para subir; exatamente três quedas; linha vazia no meio; `embarque;parado;x`; arquivo inexistente. Depois escreva cinco linhas de shell que chamem o programa e tratem cada código. Entregue o código no Git, a tabela com entrada, saída e código, e uma nota sobre a entrada que quebrou a sua primeira versão.",
    mastery: [
      "Lê a última linha de uma mensagem de erro do Python e vai direto ao lugar do problema.",
      "Escreve uma função que decide sem ler arquivo nem imprimir, e a testa com uma lista curta.",
      "Trata linha vazia e linha torta sem quebrar e sem esconder que elas existiram.",
      "Combina códigos de saída que não se confundem com pane do programa.",
      "Isola as bibliotecas de um projeto e registra as versões usadas.",
    ],
    selfCheck: [
      {
        question: "Por que não usar 1 como código para “há serviço para subir”?",
        answer:
          "Porque o Python sai com 1 quando uma exceção não tratada derruba o programa. Quem chamou veria 1 e concluiria que há serviço para subir, quando na verdade o programa quebrou antes de decidir. Usar números próprios para decisões, como 3 e 4, mantém 1 e 2 livres para pane e para chamada errada.",
      },
      {
        question: "Uma linha veio como `fila;parado`. O que acontece com `partes[2]`?",
        answer:
          '`split(";")` devolve só dois textos, nas posições 0 e 1. Pedir a posição 2 levanta `IndexError` e o programa para, deixando sem decisão todas as linhas seguintes. Confira `len(partes) == 3` antes, conte a linha como ilegível e siga. O aviso no fim faz alguém descobrir por que o arquivo de estado veio cortado.',
      },
      {
        question: "O que se ganha separando a função que decide da que lê o arquivo?",
        answer:
          "Dá para testar a regra com uma lista escrita na hora, sem criar arquivo nem ter servidor. E a mesma decisão serve para arquivo, para a entrada padrão ou para dados vindos de uma API, porque ela só conhece uma lista de linhas. Quando a regra mudar de três para cinco quedas, há um lugar só para mexer.",
      },
    ],
  }),

  defineTopic("dv-registro-vira-numero", {
    summary:
      "De um arquivo de registro para três respostas: quantos pedidos falharam por minuto, com que demora e em que minuto começou, sem trocar taxa por quantidade nem média por percentil.",
    why: "“O site está lento” não diz quando, para quem nem quanto. A resposta costuma estar no registro, uma linha por pedido, só que são milhares e a tela mostra vinte. Transformar linhas em número é o que permite comparar antes e depois de uma publicação, e é também onde se erra com facilidade: uma média bonita esconde os clientes que esperaram quatro segundos, e o minuto com mais erros pode ser só o minuto com mais gente.",
    subtopics: [
      {
        id: "dv-registro-vira-numero--uma-linha-por-fato",
        text: "Registro bom tem uma linha por acontecimento e campos em ordem fixa. Aqui, `07:01:03 /comprar 200 80` traz hora, rota (o caminho pedido), código da resposta e demora em milissegundos. Uma mensagem espalhada por três linhas não se conta. Antes de calcular, leia vinte linhas com os olhos: elas mostram o que o formato promete e o que ele não cumpre",
      },
      {
        id: "dv-registro-vira-numero--separar-campos",
        text: '`hora, rota, codigo, demora = linha.split()` separa os quatro campos e quebra se vierem três ou cinco, então confira a quantidade antes. `codigo` e `demora` chegam como texto: `"900" > "4200"` é verdadeiro, porque a comparação é letra por letra. Converta com `int()` logo na entrada e o resto do programa trabalha com número',
      },
      {
        id: "dv-registro-vira-numero--agrupar-por-minuto",
        text: "`hora[:5]` pega `07:01` de `07:01:03`: é a gaveta daquele minuto. Um dicionário guarda uma gaveta por minuto, com total, erros e a lista de demoras; `setdefault` cria a gaveta na primeira vez que ela aparece. Gaveta curta demais oscila à toa, longa demais dilui um problema de dois minutos dentro de uma hora calma",
      },
      {
        id: "dv-registro-vira-numero--taxa-e-quantidade",
        text: "Cinco erros em cem pedidos é menos grave que dois em quatro. Quantidade diz quantas pessoas sofreram; taxa (erros dividido pelo total) diz o quanto o serviço está doente. Mostre as duas. E guarde o total ao lado: “metade falhou” com quatro pedidos na madrugada é um indício fraco. Minuto sem nenhum pedido não tem taxa zero, tem taxa nenhuma",
      },
      {
        id: "dv-registro-vira-numero--de-quem-e-o-erro",
        text: "Códigos de 400 a 499 indicam problema no pedido, e de 500 a 599, falha do serviço. Só os segundos entram na taxa de erro do `bilhete`. Mas não jogue os primeiros fora: um salto de 404 logo depois de publicar costuma ser um endereço que sumiu na versão nova, e então a culpa é sua, embora o código aponte para quem pediu",
      },
      {
        id: "dv-registro-vira-numero--media-e-percentil",
        text: "Percentil 95, ou p95, é o valor que 95 em cada 100 pedidos não passaram. À mão: ponha as demoras em ordem, multiplique a quantidade por 0,95, arredonde para cima e leia essa posição. Com vinte demoras, é a 19ª. Se dezoito ficam perto de 100, uma dá 900 e outra 4200, a média fica em torno de 340, valor que ninguém esperou, e o p95 é 900",
      },
      {
        id: "dv-registro-vira-numero--regra-do-percentil",
        text: "Ferramentas calculam percentil de modos diferentes, e em amostra pequena o resultado muda muito: `statistics.quantiles` do Python cria valores intermediários e, com os mesmos vinte números, passa de 1000. Escreva a regra que você usou e não compare o p95 de dois programas sem conferir. Também não tire média de percentis: o p95 da hora não é a média dos p95 de cada minuto",
      },
      {
        id: "dv-registro-vira-numero--linha-ilegivel",
        text: "Linha que não segue o formato é contada à parte, e o número aparece junto do resultado. Sumir com ela é perigoso porque o serviço costuma escrever torto justamente quando está caindo: um relatório com zero erro e trezentas linhas ilegíveis não é boa notícia",
      },
      {
        id: "dv-registro-vira-numero--fuso-e-comeco",
        text: "`07:01:03` sem dia nem fuso deixa duas dúvidas: de qual dia e em que relógio? Servidores costumam gravar em UTC, a hora de referência mundial, três horas à frente de Brasília. O formato completo, `2026-06-03T07:01:03-03:00`, acaba com a dúvida. Com o relógio certo, ache o começo: o primeiro minuto em que a taxa saiu do normal e não voltou. É a hora que se compara com a da última publicação",
      },
    ],
    tools: [
      "`python3`, só com a biblioteca que já vem nele",
      "`journalctl -o short-iso` para tirar o registro com data e fuso",
      "Papel para fazer um percentil à mão uma vez",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: módulo statistics",
        url: "https://docs.python.org/pt-br/3/library/statistics.html",
        free: true,
        lang: "pt-BR",
        note: "Veja em quantiles os dois métodos e o que cada um supõe.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: monitorar sistemas distribuídos",
        url: "https://sre.google/sre-book/monitoring-distributed-systems/",
        free: true,
        lang: "en",
        note: "A parte sobre a cauda da distribuição explica por que a média engana.",
      },
      {
        kind: "documentacao",
        title: "MDN: códigos de resposta HTTP",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Status",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "RFC 9110: o que cada classe de resposta HTTP significa",
        url: "https://www.rfc-editor.org/rfc/rfc9110.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Calcule você mesmo um caso de vinte linhas e guarde as respostas. Depois compare com o que o programa e o assistente dizem. Não cole registro real sem retirar nome, documento e endereço de quem usou; e não peça que ele “conte” mil linhas: peça a conta em código, que você roda.",
      prompt:
        "Quero conferir o meu resumo de um registro. As linhas são `hora rota código demora_em_ms`.\n\nAmostra de até 30 linhas, já sem dado pessoal:\n```\n[cole]\n```\nMeu programa:\n```python\n[cole]\n```\nO que ele respondeu: [por minuto: total, erros, taxa, p95]\n\nRegras que eu adotei: erro é só código de 500 a 599; p95 é a posição arredondada para cima na lista em ordem; linha ilegível é contada à parte.\n\nPeço:\n1. Refaça à mão um único minuto que eu escolher: [minuto]. Mostre a lista de demoras em ordem e a posição escolhida.\n2. Diga se o meu programa segue as três regras e aponte a linha em que não segue.\n3. Construa a menor amostra que faria um programa errado e o meu darem respostas diferentes: um que conta 404 como falha, um que usa média e um que escolhe o pior minuto pela quantidade.\n4. Diga o que esta amostra não permite concluir.\n\nNão estime nada das linhas que eu não colei.",
    },
    challenge:
      "Gere um registro inventado com 300 linhas em dez minutos, com um programa seu ou de um assistente, no formato do tópico. Peça que esconda nele: um minuto com muitos pedidos e poucos erros, um minuto com poucos pedidos e metade de falhas do tipo 503, um salto de 404 numa rota e cinco linhas cortadas. Sem ler onde estão, escreva `resumo.py`, que imprime por minuto o total, os erros, a taxa e o p95, mais o número de linhas ilegíveis, e termina com o pior minuto pela taxa. Entregue o programa, a tabela, a conta de um p95 feita à mão e um parágrafo para um colega: quando começou, quantos pedidos falharam e o que você investigaria primeiro.",
    mastery: [
      "Calcula um percentil à mão e explica por que ele difere da média.",
      "Escolhe entre taxa e quantidade conforme a pergunta e mostra o total junto.",
      "Separa erro de quem pediu de falha do serviço sem descartar nenhum dos dois.",
      "Diz em que minuto o problema começou e em que fuso está essa hora.",
    ],
    selfCheck: [
      {
        question:
          "Um minuto teve 100 pedidos e 5 falhas; outro, 4 pedidos e 2 falhas. Qual foi o pior?",
        answer:
          "Depende da pergunta. Pela taxa, o segundo: metade falhou, contra uma falha em cada vinte. Pela quantidade de gente atingida, o primeiro. Para achar quando o serviço adoeceu, use a taxa, mas repare que quatro pedidos são pouca evidência: olhe os minutos vizinhos antes de afirmar. Um relatório honesto traz taxa, quantidade e total na mesma linha.",
      },
      {
        question: "Por que não calcular o p95 da hora fazendo a média dos p95 dos 60 minutos?",
        answer:
          "Porque a média trata igual um minuto com dois pedidos e um com dois mil, e o percentil não se soma nem se divide. Para o p95 da hora, junte as demoras de todos os pedidos, ordene e leia a posição. Se só restaram os resumos de cada minuto, o valor da hora não pode ser recuperado, e isso é bom motivo para guardar a contagem por faixa de demora.",
      },
      {
        question: "O resumo diz zero erro, com 300 linhas ilegíveis entre 2000. O que concluir?",
        answer:
          "Que ainda não se sabe. Trezentas linhas ficaram fora da conta, e podem ser justamente as falhas: um serviço que está caindo costuma escrever mensagens fora do formato. Abra algumas delas, descubra o padrão e ensine o programa a lê-las, ou apresente o resultado com o aviso ao lado. Zero erro no que foi lido não é zero erro.",
      },
    ],
  }),

  defineTopic("dv-conversar-com-api", {
    summary:
      "Buscar dados de outro sistema por programa: credencial fora do código, todas as páginas, prazo em cada pedido, espera quando o servidor pede e a hora certa de desistir.",
    why: "Boa parte da automação é perguntar algo a outro sistema: quais versões foram publicadas, o que está aberto, quem mudou. A primeira tentativa funciona com dez itens e engana, porque a API entrega em páginas e o programa leu só a primeira. Depois vem o dia em que o outro lado fica lento e o seu programa espera para sempre, ou insiste tanto que piora a pane alheia. Os cuidados são poucos, e cada um evita uma falha que não aparece no teste de mesa.",
    subtopics: [
      {
        id: "dv-conversar-com-api--menor-pedido",
        text: "API é a parte de um sistema feita para outros programas usarem: um endereço, um pedido, uma resposta, em geral em JSON. Comece na documentação e pelo menor pedido possível no terminal: `curl -i` mostra código, cabeçalhos (linhas de informação sobre a resposta) e conteúdo. Só escreva Python depois de ver uma resposta de verdade; o exemplo da documentação pode estar velho",
      },
      {
        id: "dv-conversar-com-api--credencial-fora",
        text: 'Token é a senha que um programa apresenta. Ele chega por variável de ambiente, `os.environ.get("BALSA_API_TOKEN")`, e vai no cabeçalho `Authorization`, nunca no endereço, que fica gravado em registros. Se faltar, saia com 2 e uma frase clara. Peça o token com o menor poder: para ler publicações, só leitura e com data para vencer',
      },
      {
        id: "dv-conversar-com-api--pedido-em-python",
        text: "Sem instalar nada: `urllib.request.Request(url)` monta o pedido, `urllib.request.urlopen(pedido, timeout=5)` faz e `json.load(resposta)` transforma em lista e dicionário. Ponha o token com `pedido.add_unredirected_header('Authorization', 'Bearer ' + token)`: passado em `headers=`, ele iria junto quando o servidor manda você para outro endereço. Resposta de erro vira a exceção `HTTPError`, com `erro.code` e `erro.headers`. Trate-a primeiro e depois `OSError`, que cobre nome errado e conexão recusada (`URLError`), prazo vencido (`TimeoutError`) e conexão fechada no meio. Resposta cortada é outra: `http.client.IncompleteRead`",
      },
      {
        id: "dv-conversar-com-api--todas-as-paginas",
        text: "Lista longa vem em páginas, e a resposta diz como pedir a próxima: um número, um endereço no cabeçalho `Link` ou um marcador chamado cursor. Repita até a API dizer que acabou, e não até vir uma página vazia: com filtro, uma página pode vir sem itens e ainda haver outra depois. Se o mesmo cursor voltar, pare com erro, porque o laço não teria fim. Se a próxima vem como endereço, só mande o token quando `urlsplit(endereco)[:2]` (de `urllib.parse`; traz o protocolo e o servidor) for igual ao do primeiro pedido",
      },
      {
        id: "dv-conversar-com-api--prazo",
        text: "Pedido sem prazo pode esperar para sempre, e um programa parado não dá erro: some da vista. Passe `timeout` sempre. No `urllib`, ele limita cada espera por dados, não o total: um servidor que manda uma letra a cada meio segundo segura você além do prazo. Quando o total importa, limite por fora: `timeout 60 python3 publicacoes.py`",
      },
      {
        id: "dv-conversar-com-api--o-que-repetir",
        text: "Repita o que pode passar sozinho: prazo vencido, conexão caída, 429 (pedidos demais) e códigos como 500, 502, 503 e 504. Não repita 400, 401, 403 nem 404: o pedido está errado e continuará errado. Cuidado ao repetir o que cria ou cobra. Se a conexão caiu depois de o servidor aceitar, a segunda tentativa faz de novo; ler não tem esse risco",
      },
      {
        id: "dv-conversar-com-api--retry-after",
        text: "Com 429 ou 503, o servidor pode mandar `Retry-After`: espere aquele tempo. O valor vem em segundos ou como data completa, então trate os dois ou, na data, use uma espera padrão. Sem o cabeçalho, dobre a espera a cada falha: 2, 4, 8 segundos. Ponha um teto: se ele pedir mais do que você aceita esperar, desista com erro. Algumas APIs avisam antes quanto ainda resta do limite; ler esse número evita bater nele",
      },
      {
        id: "dv-conversar-com-api--desistir",
        text: "Decida quantas falhas seguidas bastam, três por exemplo, e então pare com código de saída diferente de zero e a última resposta na mensagem. Zere a conta quando uma página chega. Um resultado pela metade não pode parecer inteiro: ou entrega tudo, ou diz que faltou. Quem recebe 40 publicações de 90 sem aviso calcula errado com toda a confiança",
      },
      {
        id: "dv-conversar-com-api--api-falsa",
        text: "Treine com uma API falsa na sua máquina: um programa pequeno que responde o que você combinou, inclusive o que é raro no mundo real, como 429 com espera de dois segundos, página vazia no meio e silêncio. Assim o teste não gasta limite, não depende da internet e repete sempre igual. Registre cada pedido com rota, código e demora, e nunca o cabeçalho com o token",
      },
    ],
    tools: [
      "`curl -i` para o primeiro pedido",
      "`urllib.request` e `json`, da biblioteca do Python",
      "`jq` para espiar a resposta no terminal",
      "Uma API falsa sua, em `127.0.0.1`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: usar paginação na API REST",
        url: "https://docs.github.com/pt/rest/using-the-rest-api/using-pagination-in-the-rest-api",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub: boas práticas para usar a API REST",
        url: "https://docs.github.com/pt/rest/using-the-rest-api/best-practices-for-using-the-rest-api",
        free: true,
        lang: "pt-BR",
        note: "Veja o que fazer quando o limite de pedidos é atingido.",
      },
      {
        kind: "documentacao",
        title: "Python: urllib.request",
        url: "https://docs.python.org/pt-br/3/library/urllib.request.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "RFC 9110: métodos que se podem repetir e o cabeçalho Retry-After",
        url: "https://www.rfc-editor.org/rfc/rfc9110.html",
        free: true,
        lang: "en",
        note: "Seções 9.2.2 e 10.2.3.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para construir a API falsa, que é trabalho repetitivo, e escreva você o programa que a consulta, que é o que se aprende aqui. Dê a ele o roteiro de respostas; peça o mínimo de código e leia tudo antes de rodar.",
      prompt:
        "Escreva uma API falsa para eu testar um programa meu. Só a biblioteca padrão do Python, num arquivo, escutando em 127.0.0.1 na porta 8099.\n\nRota `GET /publicacoes`, que devolve JSON com `itens` (lista) e `proximo` (texto do cursor, ou nulo no fim). Sem cursor vem a primeira página; `?cursor=b` traz a segunda, e assim por diante.\n\nRoteiro que ela segue, para eu saber o que esperar:\n1. primeira página com 2 publicações;\n2. na primeira vez que pedirem a segunda, 429 com `Retry-After: 2`; na repetição, página vazia, mas com próximo cursor;\n3. terceira página com 1 publicação e `proximo` nulo;\n4. sem cabeçalho `Authorization`, responde 401;\n5. `/publicacoes-lentas` aceita o pedido e não responde nada por 60 segundos;\n6. `/publicacoes-caidas` responde sempre 503.\n\nCada publicação tem `versao`, `hora` com fuso e `resultado`. Dados inventados.\n\nImprima uma linha por pedido recebido, com hora, rota, cursor e código, sem o conteúdo do `Authorization`. Aceite qualquer token: é um teste.\n\nDepois do código, escreva em cinco linhas o que um programa correto deve mostrar para cada rota. Não escreva o programa que consulta: esse eu faço.",
    },
    challenge:
      "Suba a API falsa do prompt acima e escreva `publicacoes.py`, que grava em `publicacoes.json` todas as publicações da rota normal. Ele lê o token de variável de ambiente (use um valor inventado, como `ficha-de-teste`), põe prazo em todo pedido, respeita `Retry-After` e desiste na terceira falha seguida, com erro e sem gravar arquivo pela metade. Mostre cinco execuções: a normal, com as três publicações apesar da página vazia; sem token; na rota lenta; na rota caída; com a API desligada. Entregue o programa, a saída com o código de cada execução e o registro da API falsa, que precisa provar que você esperou os dois segundos e que o 401 não foi repetido.",
    mastery: [
      "Busca todas as páginas e explica por que página vazia não é o fim.",
      "Separa o que vale repetir do que nunca vai dar certo.",
      "Mostra o programa desistindo com erro em vez de entregar metade como se fosse tudo.",
      "Prova, pelo registro, que o token não foi gravado em lugar nenhum.",
    ],
    selfCheck: [
      {
        question: "Chegou 401. Por que tentar de novo não ajuda, e com 503 pode ajudar?",
        answer:
          "Com 401, o servidor entendeu o pedido e recusou a credencial: ela falta, venceu ou está errada. O mesmo pedido terá a mesma resposta, e insistir pode até bloquear a conta. Com 503, o servidor diz que não pode atender agora, o que costuma passar. Por isso se espera, de preferência o tempo indicado em `Retry-After`, e se tenta algumas vezes.",
      },
      {
        question: "Você pôs `timeout=5` e o programa ficou parado um minuto. Como é possível?",
        answer:
          "O prazo do `urllib` vale para cada operação de rede, como conectar ou esperar o próximo pedaço de dados. Se o servidor manda um pouco a cada quatro segundos, nenhum intervalo passa de cinco e a resposta inteira pode levar minutos. Outra causa são as repetições: três tentativas com espera entre elas somam. Para limitar o total, use um limite por fora, como o comando `timeout`.",
      },
      {
        question: "O programa parou na página 4 de 9. O que gravar?",
        answer:
          "Nada que pareça completo. O mais simples é acumular na memória e gravar só no fim; se falhar antes, sai com erro e o arquivo anterior continua lá. Se guardar o parcial for útil, use outro nome e registre dentro dele até onde chegou. O erro caro é entregar quatro páginas no lugar das nove: quem calcula depois não tem como desconfiar.",
      },
    ],
  }),

  defineTopic("dv-rodar-duas-vezes", {
    summary:
      "Escrever automação que pode rodar de novo sem medo: descrever como o servidor deve ficar, conferir antes de mudar, corrigir o que saiu do lugar e não tocar no que é dos outros.",
    why: "Um script de preparação falha na metade: criou a conta, não criou a pasta. Rodar de novo resolve ou piora? Se ele é uma lista de passos, a segunda rodada reclama que a conta existe, acrescenta outra linha repetida na configuração ou apaga o ajuste de outra equipe. Se ele descreve um estado, a segunda rodada completa o que faltou e deixa o resto em paz. Essa diferença decide se a automação serve para consertar um servidor às pressas ou se vira mais uma coisa a temer.",
    subtopics: [
      {
        id: "dv-rodar-duas-vezes--passo-ou-estado",
        text: "“Acrescente LIMITE=60 ao arquivo” é um passo: repetido três vezes, deixa três linhas. “O arquivo tem uma linha LIMITE=60” é um estado: repetido três vezes, dá no mesmo. Escreva a frase do estado antes do comando. Quando uma operação pode ser repetida com o mesmo resultado, diz-se que ela é idempotente, palavra que aparece em toda documentação daqui em diante",
      },
      {
        id: "dv-rodar-duas-vezes--conferir-antes",
        text: "A forma é sempre “já está certo? então não mexa”. `id embarque > /dev/null 2>&1 || sudo useradd --system --shell /usr/sbin/nologin embarque` só cria a conta se ela faltar. Alguns comandos já trazem isso: `mkdir -p` não reclama de pasta existente e `systemctl enable` aceita repetição. Outros não, como `useradd` e `>>`",
      },
      {
        id: "dv-rodar-duas-vezes--corrigir-o-que-saiu",
        text: "Existir não é estar certo. `[ -d /srv/embarque ] || sudo mkdir /srv/embarque` ignora que alguém abriu a permissão da pasta para todos. `sudo install -d -o embarque -g embarque -m 750 /srv/embarque` cria se faltar e, se existir, conserta dono e permissão. Teste estragando de propósito: mude a permissão, rode de novo e veja se voltou",
      },
      {
        id: "dv-rodar-duas-vezes--uma-linha-so",
        text: "Arquivo dividido com outras equipes não se reescreve inteiro. Em `/etc/balsa/embarque.conf`, há três casos: a linha certa existe, e nada muda; existe com outro valor, e `sudo sed -i 's/^LIMITE=.*/LIMITE=60/'` troca só ela; não existe, e ela entra no fim com `sudo tee -a`. O `^` importa: sem ele, `SEM_LIMITE=` também seria trocado. Dois acidentes fogem disso. Se a última linha não termina com quebra, o `tee -a` cola a sua nela: rode antes `sudo sed -i '$a\\' arquivo`, que só acrescenta a quebra que falta. E, com duas linhas `LIMITE=`, costuma valer a última: conte dentro do `if`, com `[ \"$(grep -c '^LIMITE=' arquivo)\" -gt 1 ]`, porque sem nenhuma linha o `grep` sai com 1 e o `set -e` encerraria o script. Se passar de uma, apague todas e escreva uma",
      },
      {
        id: "dv-rodar-duas-vezes--segunda-rodada-vazia",
        text: "A prova é simples: rode duas vezes seguidas e a segunda não muda nada. Faça o script dizer `mudou: ...` só quando mexer, e compare a hora do arquivo com `stat -c %Y` antes e depois. Isso evita também reinício à toa: se a configuração não mudou, o serviço não precisa cair. Script que “muda” sempre esconde a mudança de verdade no meio do barulho",
      },
      {
        id: "dv-rodar-duas-vezes--troca-inteira",
        text: "Quem lê o arquivo enquanto você escreve pode pegar metade. Escreva num arquivo temporário na mesma pasta e troque com `mv novo.conf embarque.conf`: dentro do mesmo disco, a troca é um ato só, e o leitor vê o antigo ou o novo, nunca o meio. É o que o `sed -i` faz por baixo. Por isso mesmo, ajuste dono e permissão do temporário antes do `mv`",
      },
      {
        id: "dv-rodar-duas-vezes--o-que-nao-repete",
        text: "Enviar o aviso de atraso ou cobrar uma passagem não tem estado para conferir: repetir é mandar outra vez. Marque o que já foi, com um nome único: `mkdir enviados/atraso-0603` funciona para um só e falha para o segundo, mesmo que os dois cheguem juntos. Confira que falhou porque a marca existe (`[ -d enviados/atraso-0603 ]`), e não por falta da pasta ou de disco. Marcar antes de enviar pode deixar alguém sem aviso; marcar depois pode mandar dois. Escolha qual erro prefere e escreva o motivo",
      },
      {
        id: "dv-rodar-duas-vezes--a-ideia-das-proximas-fases",
        text: "Ferramentas das fases seguintes trabalham assim: você entrega um arquivo com o estado desejado, elas comparam com o que existe e fazem só a diferença. O Kubernetes repete essa comparação o tempo todo; outras, quando você manda. Muda a escala, não a pergunta. Entender aqui, em vinte linhas, ajuda a saber por que lá um ajuste feito à mão “desaparece sozinho”",
      },
    ],
    tools: [
      "`install -d` para pasta com dono e permissão certos",
      "`grep -qx` para saber se a linha exata existe",
      "`stat -c '%a %U %Y'` para ver permissão, dono e hora da última mudança",
      "ShellCheck, antes de cada teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: controladores e o termostato",
        url: "https://kubernetes.io/pt-br/docs/concepts/architecture/controller/",
        free: true,
        lang: "pt-BR",
        note: "Só a comparação do começo: estado desejado contra estado atual.",
      },
      {
        kind: "datasheet-manual",
        title: "install: criar pasta e copiar arquivo com dono e permissão",
        url: "https://man7.org/linux/man-pages/man1/install.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ansible: glossário, no verbete idempotency",
        url: "https://docs.ansible.com/projects/ansible/latest/reference_appendices/glossary.html",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "sed: trocar texto em arquivo",
        url: "https://man7.org/linux/man-pages/man1/sed.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça que o assistente procure o que acontece na segunda e na terceira rodada, e depois de uma queda no meio. Ele tende a responder com “se não existe, cria”, que ignora o que existe e está errado: cobre esse terceiro caso em cada linha.",
      prompt:
        "Este script prepara um servidor e precisa poder rodar quantas vezes for preciso.\n\nEstado que eu quero no fim (frases, não comandos):\n- [ex.: a conta `embarque` existe e não abre terminal]\n- [ex.: a pasta /srv/embarque é dela, com permissão 750]\n- [ex.: o arquivo /etc/balsa/embarque.conf tem LIMITE=60 e as demais linhas ficam como estão]\n\nScript:\n```bash\n[cole]\n```\n\nPara cada frase do estado, preencha uma linha: situação antes (não existe | existe certo | existe errado) x o que o script faz em cada uma. São três respostas por frase.\n\nDepois:\n1. Marque onde a segunda rodada muda algo, reinicia algo ou termina com erro.\n2. Diga o que fica no servidor se ele cair entre cada par de linhas e se rodar de novo conserta.\n3. Aponte qualquer linha que toque em algo que não está nas minhas frases.\n4. Mostre só as linhas a trocar.\n\nTermine com um teste em shell: roda duas vezes, estraga uma coisa, roda a terceira e compara. Não proponha trocar por outra ferramenta.",
    },
    challenge:
      "Crie `/etc/balsa/embarque.conf` com um comentário “mantido pela equipe do cais”, `CAIS=norte` e `LIMITE=40`. Escreva `~/balsa/ferramentas/preparar.sh`, que garante três coisas: a conta `embarque` sem terminal; a pasta `/srv/embarque` dela, com permissão 750; e `LIMITE=60` no arquivo, uma vez só, com as outras linhas intactas. Rode três vezes: a primeira muda; a segunda não muda nada, provado com `stat`; antes da terceira, estrague a permissão da pasta e o valor do limite, e veja o conserto. Teste também com o arquivo sem a linha `LIMITE`. Entregue o script, a saída das quatro rodadas e uma lista do que ele não garante, como o arquivo inteiro ter sumido.",
    mastery: [
      "Reescreve um passo como frase de estado e escolhe o comando que o garante.",
      "Mostra uma segunda rodada que não altera nenhum arquivo nem reinicia serviço.",
      "Conserta o que saiu do lugar, em vez de só criar o que falta.",
      "Aponta uma ação que não pode ser repetida e diz como marcar que já foi feita.",
    ],
    selfCheck: [
      {
        question: "`[ -d /srv/embarque ] || sudo mkdir /srv/embarque` pode ser repetido. Está bom?",
        answer:
          "Repete sem erro, mas garante menos do que parece: só que a pasta existe. Se ela existir com dono errado ou aberta a todos, o script passa por cima do problema e termina dizendo que deu certo. O estado desejado inclui dono e permissão, e `install -d` com `-o`, `-g` e `-m` cobre os três de uma vez, criando ou corrigindo.",
      },
      {
        question:
          "Por que não gravar o arquivo de configuração inteiro, já que você sabe o conteúdo?",
        answer:
          "Se o arquivo é só seu, gravar inteiro é até melhor: não sobra linha perdida. Mas aquele é dividido com a equipe do cais. Gravar tudo apagaria o que ela mudou ontem, e a sua automação repetiria isso a cada rodada. Combine de quem é cada arquivo; enquanto for de dois, cada um cuida só das próprias linhas.",
      },
      {
        question: "O script que envia avisos caiu no meio. Dá para rodar de novo?",
        answer:
          "Só se ele souber quem já recebeu. Com uma marca por aviso, a segunda rodada pula os marcados e continua. Resta a janela entre enviar e marcar: se a queda foi ali, um aviso sai duas vezes ou, na ordem contrária, não sai. Não há como zerar as duas chances só com o script; para atraso de balsa, avisar duas vezes incomoda menos que não avisar.",
      },
    ],
  }),

  defineTopic("dv-ferramenta-da-equipe", {
    summary:
      "Levar um script seu até virar ferramenta dos colegas: argumentos com nome, ajuda, ensaio que mostra sem fazer, códigos de saída, testes sem tocar no servidor e uma versão para citar.",
    why: "O script que só você sabe usar é um risco disfarçado de ajuda: no seu dia de folga, alguém o roda com o argumento trocado. Uma ferramenta de equipe responde às perguntas antes que elas virem acidente: o que você faz, o que vai apagar, como eu sei que deu certo. O exemplo aqui é a faxina de versões antigas do `bilhete`, porque ela apaga de verdade, e errar a ordem ou esquecer qual versão está no ar derruba o serviço.",
    subtopics: [
      {
        id: "dv-ferramenta-da-equipe--argumento-e-ajuda",
        text: "`argparse`, da biblioteca do Python, lê os argumentos e escreve a ajuda sozinho. `faxina.py 3 --ensaio` quer dizer “mantenha três, só mostre”. Com `type=int`, `faxina.py tres` é recusado antes de qualquer ação, com o modo de usar e saída 2; recuse você também número menor que 1. Escreva a ajuda para quem nunca viu o programa: o que ele apaga, de onde, e um exemplo que dá para copiar",
      },
      {
        id: "dv-ferramenta-da-equipe--ensaio",
        text: "Ensaio percorre o caminho inteiro e troca só o último ato: em vez de apagar, escreve `apagaria 1.2.0`. O plano e a execução precisam sair do mesmo cálculo; se houver duas contas, um dia elas discordam. Em ferramenta que destrói, vale inverter o padrão: sem opção nenhuma ela só mostra, e apagar exige `--apagar`. Escolha uma das formas e use a mesma em todas",
      },
      {
        id: "dv-ferramenta-da-equipe--decidir-e-executar",
        text: "`escolher(versoes, no_ar, manter)` recebe listas e devolve a lista do que sai; não abre pasta nem chama rede. Outra função apaga. Toda regra difícil mora na primeira, onde um teste leva um piscar de olhos. A segunda fica tão curta que se confere lendo",
      },
      {
        id: "dv-ferramenta-da-equipe--ordem-de-versao",
        text: 'Em ordem alfabética, `1.10.0` vem antes de `1.9.0`, e a faxina apagaria a mais nova. Compare número com número: `tuple(int(p) for p in v.split("."))` transforma `1.10.0` em `(1, 10, 0)`, e `sorted(versoes, key=chave)` ordena certo, sendo `chave` a função que faz essa troca. Pasta com nome fora da forma não é versão: ignore e avise',
      },
      {
        id: "dv-ferramenta-da-equipe--nunca-a-do-ar",
        text: "A versão no ar nunca sai, mesmo que seja a mais antiga, caso comum depois de uma volta. Pergunte ao serviço, em `/versao`, e não à pasta. E o detalhe que salva: se ele não responder, a ferramenta para com 1 e não apaga nada. Não saber qual está no ar não é o mesmo que saber que nenhuma está. Rode-a com a trava da publicação, para não apagar uma versão que está entrando, e instalada onde só o administrador grava, como o `publicar.sh`: `sudo flock -n /srv/bilhete/versoes python3 /opt/balsa/faxina.py 3`",
      },
      {
        id: "dv-ferramenta-da-equipe--saida-para-gente-e-programa",
        text: "Gente quer uma frase, programa quer campo. Mantenha uma linha por item na saída comum e ofereça `--json` para quem vai processar. Resultado vai para a saída padrão e aviso para o canal de erro, senão o aviso entra no meio do JSON. Depois que alguém lê a sua saída por programa, mudar um nome de campo quebra esse alguém",
      },
      {
        id: "dv-ferramenta-da-equipe--codigos-e-confirmacao",
        text: "Três códigos bastam: 0 fez o que foi pedido, 1 tentou e não conseguiu, 2 foi chamado errado. “Nada para apagar” é 0. Confirmação na tela serve só para o que não volta, e pedindo que a pessoa digite o número da versão; um “tem certeza?” a cada passo ensina a apertar Enter. Quem roda por agendador precisa de uma opção para dispensar a pergunta",
      },
      {
        id: "dv-ferramenta-da-equipe--teste",
        text: '`pytest` acha as funções que começam com `test_` nos arquivos `test_*.py` e as roda. Um teste é uma frase: `assert escolher(["1.10.0", "1.9.0", "1.2.0"], "1.10.0", 2) == ["1.2.0"]`. Teste a regra, o limite e o acidente que você teme. Para a parte que apaga, use uma pasta temporária (`tmp_path`, que o próprio pytest entrega) e um endereço de serviço falso como argumento',
      },
      {
        id: "dv-ferramenta-da-equipe--entregar-com-versao",
        text: "Ponha no repositório da equipe, com `--version`, uma página de uso e um dono. Anote o que mudou a cada número. Sem isso, cada colega tem uma cópia de um mês diferente na pasta pessoal, e o conserto que você fez não chega a ninguém. Antes de anunciar, peça que uma pessoa use só com a ajuda, sem você falar: o que ela perguntar é o que falta escrever",
      },
    ],
    tools: [
      "`argparse` para argumentos e ajuda",
      "`pytest`, instalado no ambiente virtual do projeto",
      "`pathlib` e `shutil`, da biblioteca do Python, para lidar com pastas",
      "O repositório `~/balsa`, pasta `ferramentas`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: argparse",
        url: "https://docs.python.org/pt-br/3/library/argparse.html",
        free: true,
        lang: "pt-BR",
        note: "Comece pelo tutorial indicado no topo da página.",
      },
      {
        kind: "documentacao",
        title: "pytest: primeiros passos e tmp_path",
        url: "https://docs.pytest.org/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: guia de estilo de Python",
        url: "https://google.github.io/styleguide/pyguide.html",
        free: true,
        lang: "en",
        note: "Use para nomes, comentários de função e tratamento de exceção.",
      },
    ],
    ai: {
      strategy:
        "Antes do código, peça ao assistente que leia só o texto de `--help` e diga o que entendeu: se ele errar, um colega também errará. Para os testes, forneça a lista de acidentes que você teme; sozinho, ele tende a testar o caminho que já funciona.",
      prompt:
        "Faça o papel de uma pessoa da equipe que vai usar esta ferramenta às pressas e nunca a viu.\n\nSaída de `faxina.py --help`:\n```\n[cole]\n```\nSaída de um ensaio:\n```\n[cole]\n```\n\nPrimeira parte, só com isso:\n1. Escreva o comando que você digitaria para manter as três versões mais novas, e o que espera que aconteça.\n2. Diga o que a ferramenta apaga, de onde, e o que ela faz se o serviço estiver fora do ar. Se a ajuda não disser, responda “não sei”.\n3. Liste os mal-entendidos possíveis, do mais caro ao mais barato.\n\nSegunda parte, com o código:\n```python\n[cole a função que decide]\n```\n4. Escreva testes em pytest para estes medos, um por teste, com nome que diga o medo: apagar a versão no ar; tratar 1.10.0 como mais velha que 1.9.0; o ensaio apagar; o número a manter ser maior que o total; haver uma pasta chamada `backup`.\n5. Para cada teste, diga que erro no código o faria falhar. Se nenhum fizer, o teste não serve: troque.\n\nNão altere a minha função. Se um teste revelar defeito, mostre o caso e pare.",
    },
    challenge:
      "Escreva `faxina.py` para as versões em `/srv/bilhete/versoes`. Uso: `faxina.py MANTER [--ensaio]`. Ela pergunta a versão ao serviço, mantém as mais novas pedidas, nunca apaga a que está no ar e não apaga nada se o serviço não responder. Prepare um cenário numa pasta de teste, passada por uma opção, com 1.2.0, 1.4.0, 1.9.0, 1.10.0 e uma pasta `backup`, e com a 1.4.0 no ar depois de uma volta. Escreva pelo menos seis testes que rodem sem servidor e sem `sudo`. Troque a ordenação por alfabética e mostre um teste acusando. Entregue o código, a saída do pytest nas duas situações, o ensaio e a execução de verdade, e as dúvidas de uma pessoa que usou só com a ajuda.",
    mastery: [
      "Mostra um ensaio cujo plano é idêntico ao que a execução faz em seguida.",
      "Testa a regra de escolha sem tocar em pasta, rede ou servidor.",
      "Explica o que a ferramenta faz quando não consegue saber que versão está no ar.",
      "Entrega ajuda suficiente para outra pessoa usar sem perguntar.",
    ],
    selfCheck: [
      {
        question:
          "Por que perguntar ao serviço qual versão está no ar, e não ler o arquivo de configuração?",
        answer:
          "Porque os dois podem discordar: alguém trocou `VERSAO=` e ainda não reiniciou, ou o reinício falhou. A pasta que não pode sumir é a que o processo está usando agora. Mais seguro ainda é proteger as duas: a que o serviço responde e a que o arquivo aponta, já que a segunda será usada no próximo reinício.",
      },
      {
        question: "A faxina não encontrou nada para apagar. Que código de saída ela devolve?",
        answer:
          "Zero. O pedido era “deixe só as três mais novas”, e o disco já está assim: o estado desejado foi atingido. Devolver erro faria o agendador avisar alguém todas as noites por nada, e em poucos dias ninguém leria o aviso. Diferente é não conseguir saber: aí a saída é 1, porque o trabalho não foi feito.",
      },
      {
        question:
          "O ensaio mostrou 1.2.0 e a execução apagou também a 1.9.0. Como isso pode ter acontecido?",
        answer:
          "Ou o ensaio e a execução calculam a lista em lugares diferentes, e um deles está errado, ou o mundo mudou entre os dois: alguém publicou uma versão nova, e a 1.9.0 deixou de ser uma das mais novas. O primeiro caso se resolve com um cálculo só. O segundo, com um intervalo curto entre as etapas ou passando para a execução a lista exata que foi aprovada.",
      },
    ],
  }),
];
