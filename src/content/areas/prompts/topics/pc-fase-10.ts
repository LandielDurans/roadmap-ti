import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_10: Topic[] = [
  defineTopic("pc-prompt-como-molde", {
    summary:
      "Aprender só o Python que um texto pede, a partir do zero, e usá-lo para montar prompts: um molde em arquivo, campos que o programa preenche e uma parada com aviso quando algum campo veio vazio.",
    why: "Você copia o mesmo prompt trinta vezes por semana e troca o nome, o serviço e o prazo à mão. Na décima vez, o prazo de um cliente foi parar na mensagem de outro. Copiar e colar não avisa quando um campo ficou para trás. Vinte linhas de Python avisam, montam as trinta mensagens iguais e deixam o texto num arquivo que qualquer colega edita sem abrir o código. Não é preciso saber programar antes: aqui o único dado é texto.",
    subtopics: [
      {
        id: "pc-prompt-como-molde--primeiro-arquivo",
        text: 'Crie `ola.py` com uma linha, `print("Olá")`, e rode no terminal: `python3 ola.py` no Linux e no macOS, `py ola.py` no Windows. Se aparecer o texto, está pronto. Erro lido de baixo para cima: a última linha diz o que houve, e a de cima diz em que linha do arquivo',
      },
      {
        id: "pc-prompt-como-molde--nome-e-texto",
        text: 'Um nome guarda um texto: `cliente = "Rosa"`. As aspas dizem onde o texto começa e termina; sem elas, o Python procura uma coisa chamada Rosa. Para juntar os dois, `f"Olá, {cliente}"`, com a letra `f` na frente. Esqueceu o `f`, sai `{cliente}` escrito na mensagem',
      },
      {
        id: "pc-prompt-como-molde--lista-e-dicionario",
        text: 'Lista guarda itens em ordem: `pontos = ["prazo", "garantia"]`. Dicionário guarda pares, e é ele que preenche o molde: `campos = {"cliente": "Rosa", "servico": "freio"}`. Para virar tópicos no prompt, `"\\n".join(pontos)` põe um item por linha; `\\n` é a quebra de linha',
      },
      {
        id: "pc-prompt-como-molde--molde-em-arquivo",
        text: "O molde é um arquivo de texto com `$cliente` e `$servico` onde entram os dados. No Python, `Template`, da biblioteca `string`, lê esse texto, e `molde.substitute(campos)` devolve o prompt pronto. Use nome de campo sem acento: `$sessão` é lido como `$sess`, e o resto da palavra vira texto",
      },
      {
        id: "pc-prompt-como-molde--campo-que-falta-para-tudo",
        text: "Campo ausente deve parar o programa. `substitute` faz isso: levanta `KeyError` com o nome que faltou. O parecido `safe_substitute` segue em frente e manda `$prazo` para o modelo, que inventa um prazo. Campo presente e vazio passa pelos dois; confira com `valor.strip()` antes de montar",
      },
      {
        id: "pc-prompt-como-molde--funcao-que-monta",
        text: "Função é um trecho com nome que recebe e devolve: `def montar(molde, campos):`. Dentro dela, junte os nomes vazios numa lista e, se houver algum, `raise ValueError` com todos eles na mensagem. Avisar um por vez obriga a pessoa a rodar cinco vezes para achar cinco campos",
      },
      {
        id: "pc-prompt-como-molde--chave-e-cifrao",
        text: 'Símbolo do molde briga com o texto. No `Template`, um cifrão de preço no molde precisa ser `$$`. No outro jeito, `.format`, quem atrapalha é a chave: um exemplo de JSON como `{"prazo": ""}` derruba o programa. Já o texto que entra pelo campo passa intacto nos dois, com chave, cifrão e tudo',
      },
      {
        id: "pc-prompt-como-molde--utf-8",
        text: 'Diga sempre a codificação: `Path("molde.txt").read_text(encoding="utf-8")`. Se `renovação` aparecer como `renovaÃ§Ã£o`, o arquivo foi lido com a tabela errada. O Python passou a usar UTF-8 por padrão na versão 3.15; antes, no Windows, o padrão dependia do sistema. Escrever o `encoding` serve para qualquer versão',
      },
      {
        id: "pc-prompt-como-molde--ler-o-montado",
        text: "Salve o prompt montado num arquivo e leia antes de colar no assistente. Procure cifrão sobrando, título de seção sem nada embaixo e material repetido. O defeito que parece do modelo muitas vezes está ali, visível, num campo que recebeu o texto do cliente anterior",
      },
      {
        id: "pc-prompt-como-molde--um-molde-por-arquivo",
        text: "Um molde por arquivo, fora do código: `moldes/orcamento.txt`, `moldes/atraso.txt`. Quem cuida do texto muda o texto, quem cuida do programa muda o programa, e o histórico mostra qual dos dois mudou. Dentro do `.py`, uma aspa apagada por engano derruba tudo",
      },
    ],
    tools: [
      "Python 3, com o comando `py` no Windows e `python3` no Linux e no macOS",
      "Um editor de texto simples que mostre número de linha",
      "Três pastas: `moldes`, `casos` e `montados`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: introdução informal, com números, textos e listas",
        url: "https://docs.python.org/pt-br/3/tutorial/introduction.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: biblioteca string e as strings de modelo",
        url: "https://docs.python.org/pt-br/3/library/string.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: entrada, saída e leitura de arquivos",
        url: "https://docs.python.org/pt-br/3/tutorial/inputoutput.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python no Windows: instalação e o comando py",
        url: "https://docs.python.org/pt-br/3/using/windows.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Não peça o programa pronto na primeira hora: você ficaria com vinte linhas que não sabe consertar. Escreva, rode, leia o erro e só então pergunte, colando a mensagem inteira e o trecho que a causou. Peça a explicação antes da correção. O teste de que aprendeu é mudar o nome de um campo sem ajuda e ver tudo continuar de pé.",
      prompt: `Estou aprendendo Python só para montar textos. Nunca programei. Uso [Windows, Linux ou macOS].

O que eu queria que acontecesse:
[uma frase]

O meu arquivo inteiro:
[cole o código]

O molde, se houver:
[cole, com dados inventados]

A mensagem que apareceu no terminal, completa:
[cole]

Me ajude nesta ordem, e pare depois do passo 3:
1. Traduza a última linha da mensagem para português comum e diga em que linha do meu arquivo olhar.
2. Explique o que o Python entendeu naquela linha, comparado com o que eu quis dizer.
3. Dê uma pista de conserto, sem escrever a linha corrigida.

Vou tentar. Se eu voltar dizendo "não consegui", aí sim mostre a linha certa e mais um exemplo parecido, com outro assunto, para eu acertar sozinho.

Use só a biblioteca padrão e não troque o meu jeito de organizar o arquivo.`,
    },
    challenge:
      "Pegue uma mensagem que você repete toda semana e transforme em molde com pelo menos quatro campos. Escreva um programa que leia o molde, preencha com três conjuntos de dados inventados e salve três arquivos. Um dos conjuntos deve ter um campo vazio e outro deve ter chave e cifrão no texto. O primeiro precisa parar com um aviso claro; o segundo precisa sair igual ao que entrou. Entregue o molde, o código, os arquivos gerados e a mensagem que apareceu no caso que parou.",
    mastery: [
      "Roda um arquivo Python no próprio sistema e localiza no erro a linha a consertar.",
      "Separa o molde do programa e muda o texto sem tocar no código.",
      "Faz o programa parar com o nome de todos os campos que faltaram.",
      "Explica por que um cifrão ou uma chave pode quebrar o molde e não o dado.",
    ],
    selfCheck: [
      {
        question: "Troquei `substitute` por `safe_substitute` e o erro sumiu. Resolvi?",
        answer:
          "Escondeu. O campo continua faltando, e agora o prompt sai com o nome do campo escrito no meio da frase. O modelo não reclama: ele completa com algo plausível, e você só descobre quando o cliente responde. Volte ao `substitute`, leia o nome que aparece no `KeyError` e descubra por que aquele dado não chegou. Pode ser só uma letra diferente entre o molde e o dicionário.",
      },
      {
        question:
          "O molde tem a frase “taxa de `$5` por dia” e o programa parou com “Invalid placeholder”. O que ele quis dizer?",
        answer:
          "Ele viu um cifrão e esperava o nome de um campo logo depois; encontrou um número. No molde, o cifrão literal se escreve dobrado, `$$5`, e sai um só no resultado. Se a mesma frase viesse dentro de um campo, preenchida pelo cliente, não haveria problema, porque o texto que entra não é lido de novo como molde.",
      },
      {
        question: "Funciona no meu computador e, no da colega, os acentos saem trocados. Por quê?",
        answer:
          "Os dois leram os mesmos bytes com tabelas diferentes. Sem a codificação escrita, cada versão do Python e cada sistema pode escolher a sua. Ponha `encoding` igual a `utf-8` em toda leitura e toda gravação. Se o arquivo veio de um editor que grava uma marca invisível no começo, use `utf-8-sig` para ler, que aceita com e sem a marca.",
      },
    ],
  }),
  defineTopic("pc-conferir-com-regras", {
    summary:
      "Escrever pequenas regras em Python que leem uma resposta e dizem se ela passou, com o trecho que serviu de prova. É o jeito de dar nota a vinte respostas em um segundo e guardar a sua leitura para o que exige gente.",
    why: "Você leu quinze respostas da assistência técnica conferindo número de protocolo, tamanho e a expressão proibida. Na décima sexta, o olho pulou um protocolo com um dígito a menos. Conferência repetida cansa pessoas e não cansa programa. O que dá para dizer em regra sai da sua frente, com a prova ao lado, e sobra atenção para julgar se a explicação faz sentido. O cuidado é outro: regra mal escrita reprova resposta boa com a mesma firmeza.",
    subtopics: [
      {
        id: "pc-conferir-com-regras--passou-e-prova",
        text: 'Toda regra devolve duas coisas: passou ou não, e o trecho que decidiu. `return n <= 60, f"{n} palavras"` já basta. Com a prova ao lado, você descobre em segundos se quem errou foi a resposta ou a regra. Só “reprovado” manda você ler tudo de novo',
      },
      {
        id: "pc-conferir-com-regras--contar-palavras-e-frases",
        text: "Palavra é fácil: `len(texto.split())`. Frase não é: em “O Dr. Lima atende das 10.30 às 12h. Traga a guia! Sem ela, remarcamos.”, cortar em cada ponto final, de exclamação ou de interrogação seguido de espaço dá quatro frases, e são três. Use contagem de palavras para reprovar e contagem de frases só como alerta",
      },
      {
        id: "pc-conferir-com-regras--presenca-e-ausencia",
        text: 'Para saber se uma palavra está no texto, `"ata" in texto` engana: dá verdadeiro para “entregue na data certa”. Use o limite de palavra, `re.search(r"\\bata\\b", texto)`, e ignore maiúsculas quando não importarem. Teste a regra com uma frase que tem a palavra e uma que só parece ter',
      },
      {
        id: "pc-conferir-com-regras--expressao-pequena",
        text: "Expressão regular é uma descrição de formato. `\\d{4}-\\d{6}` lê-se: quatro dígitos, hífen, seis dígitos, e acha `2026-004821`. Mantenha cada uma curta o bastante para ler em voz alta. Formato certo não é valor certo: `31/02/2026` passa em `\\d{2}/\\d{2}/\\d{4}`, e só `datetime.strptime` acusa que o dia não existe",
      },
      {
        id: "pc-conferir-com-regras--json-e-campo",
        text: "Se a resposta deveria ser JSON, `json.loads` abre ou explica por que não abre. “Expecting value: line 1 column 1” costuma ser um “Claro!” antes da chave ou a cerca de três crases em volta. Depois separe campo ausente de campo `null`, que são defeitos diferentes, e saiba que chave repetida não gera erro: vale a última",
      },
      {
        id: "pc-conferir-com-regras--lista-fechada",
        text: "Para categoria, compare com um conjunto fechado: `troca`, `devolução`, `dúvida`. Decida se “Troca ” com maiúscula e espaço passa; se passar, limpe com `.strip().lower()` e conte quantas precisaram de limpeza. Muitas limpezas mostram que o pedido não está dizendo como escrever",
      },
      {
        id: "pc-conferir-com-regras--laudo",
        text: "O laudo é uma tabela: caso, regra, passou, prova. Uma linha por regra, em CSV, para abrir na planilha. Ordene pelas reprovações e leia de cima para baixo. Se uma regra reprova quinze de vinte, suspeite primeiro dela, depois do prompt, e só por último do modelo",
      },
      {
        id: "pc-conferir-com-regras--regra-que-erra",
        text: "Regra também erra. A que proíbe “em breve” reprova “não vamos dizer em breve: a resposta sai na quinta”, que é a melhor do lote. Antes de usar, passe dez respostas que você aprovou à mão. Cada reprovação ali é defeito da regra: estreite ou rebaixe para alerta",
      },
      {
        id: "pc-conferir-com-regras--barata-primeiro",
        text: "Ponha em ordem de custo: abre? tem os campos? o formato está certo? respeita os limites? Pare na primeira falha que impede as outras, porque não há prazo a conferir num JSON que não abriu. O que nenhuma regra alcança, como educação ou exagero, vai para a leitura de gente",
      },
    ],
    tools: [
      "Módulos `re`, `json`, `csv` e `datetime`, todos da biblioteca padrão",
      "Pasta com respostas salvas, uma por arquivo",
      "Dez respostas aprovadas à mão, para testar as regras",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: tutorial de expressões regulares",
        url: "https://docs.python.org/pt-br/3/howto/regex.html",
        free: true,
        lang: "pt-BR",
        note: "Leia até a parte de limites de palavra; o resto fica para quando precisar.",
      },
      {
        kind: "documentacao",
        title: "Python: módulo re, com a lista de símbolos",
        url: "https://docs.python.org/pt-br/3/library/re.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo json e os erros de leitura",
        url: "https://docs.python.org/pt-br/3/library/json.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Expressão regular é uma boa tarefa para o assistente, com uma condição: ele escreve e você prova. Dê a ele frases que devem passar e frases que não devem, e rode as duas listas no seu computador antes de aceitar. Desconfie da expressão longa que resolve tudo. Prefira três curtas que você consegue ler.",
      prompt: `Preciso de uma regra em Python que confira uma coisa só em respostas de texto.

O que a regra deve garantir: [em português, uma frase]
Os trechos abaixo são inventados ou já sem dado pessoal.

Devem passar:
- "[trecho 1]"
- "[trecho 2]"
- "[trecho 3]"

Não devem passar:
- "[trecho parecido que está errado]"
- "[outro]"

Escreva uma função que recebe o texto e devolve dois valores: verdadeiro ou falso, e o trecho encontrado ou o motivo. Só biblioteca padrão. Se usar expressão regular, no máximo uma linha, e logo abaixo uma leitura dela pedaço por pedaço, em português.

Depois me dê:
1. Mais três frases que passariam por engano nessa regra.
2. Mais duas que seriam reprovadas injustamente.
3. Um código curto que roda todas as frases, as minhas e as suas, e mostra em cada linha o que era esperado e o que saiu.

Se o que eu pedi não dá para conferir por regra, diga isso em vez de escrever uma que finge.`,
    },
    challenge:
      "Escolha um prompt que devolve algo com formato e guarde vinte respostas dele, cada uma em um arquivo. Escreva pelo menos cinco regras, incluindo tamanho, um formato por expressão regular, uma lista fechada e uma expressão proibida. Passe primeiro as dez respostas que você já aprovou e ajuste as regras que reprovarem à toa. Entregue o código, o laudo em CSV das vinte respostas, a lista das regras que erraram na primeira tentativa com o conserto, e um parágrafo sobre o que ficou para a leitura humana.",
    mastery: [
      "Escreve uma regra que devolve o resultado junto com o trecho que o justifica.",
      "Lê uma expressão regular curta em voz alta e cita uma frase que a engana.",
      "Distingue JSON que não abre, campo que falta e campo que veio vazio.",
      "Mede quantas respostas boas uma regra reprova antes de confiar nela.",
      "Diz quais critérios continuam com gente e por quê.",
    ],
    selfCheck: [
      {
        question:
          "Minha regra diz que a palavra “ata” está em todas as respostas, mas metade delas nem fala de reunião. O que houve?",
        answer:
          "Ela está procurando as três letras em qualquer lugar, e “data”, “contrata” e “barata” também as contêm. Falta o limite de palavra dos dois lados da expressão. Depois de corrigir, rode com uma frase que tem “ata” sozinha, uma com “data” e uma com “Ata” no começo. Essas três linhas viram o teste da regra, e ficam guardadas junto com ela.",
      },
      {
        question: "Dezoito das vinte respostas reprovaram na regra de data. O prompt está péssimo?",
        answer:
          "Olhe a prova antes. Se as respostas dizem “5 de março” e a regra só aceita dois dígitos, barra, dois dígitos, quem está errada é a regra ou o pedido, que nunca disse em que formato queria. Escolha um dos dois lados: aceite os dois formatos ou escreva o formato no prompt. Um número tão alto de reprovações costuma apontar para um acordo que não foi feito.",
      },
      {
        question: "Todas as respostas passaram nas cinco regras. Posso publicar sem ler?",
        answer:
          "As regras garantem o que elas olham: tamanho, formato, lista e palavra proibida. Nenhuma sabe se o prazo informado é o do aviso certo nem se a orientação faz sentido. Leia uma parte, escolhida por sorteio, e todas as que tratam de assunto delicado. Quando achar um defeito na leitura, pergunte se ele cabe numa regra nova.",
      },
    ],
  }),
  defineTopic("pc-citacao-conferida-por-codigo", {
    summary:
      "Programar a busca de cada citação no documento original, perdoando aspas, espaço e hífen de fim de linha, e recusando o que só se parece. A saída é uma lista: achada, achada em outro documento ou não achada.",
    why: "O parecer trouxe catorze citações do contrato, todas entre aspas e com número de cláusula. Conferir à mão leva uma hora, e a busca do leitor de PDF diz que cinco não existem. Três existem, só que o arquivo tem uma quebra de linha no meio da frase. As outras duas foram montadas. Um programa curto separa os dois grupos sempre do mesmo jeito. O perigo é ele ser generoso demais e aceitar um trecho em que o não sumiu.",
    subtopics: [
      {
        id: "pc-citacao-conferida-por-codigo--procurar-literal",
        text: "Comece pelo mais simples: `trecho in documento`. Se deu verdadeiro, a citação existe letra por letra, e não há o que discutir. Só trate as que falharam. Quem limpa tudo desde o início perde a informação de quantas citações vieram exatas",
      },
      {
        id: "pc-citacao-conferida-por-codigo--limpar-os-dois-lados",
        text: "Limpe a citação e o documento com a mesma função: aspas curvas viram retas, travessão vira hífen, vários espaços viram um, tudo em minúsculas com `.casefold()`. Limpar um lado só produz falsa ausência. Para mostrar ao leitor, use sempre o texto original, nunca o limpo",
      },
      {
        id: "pc-citacao-conferida-por-codigo--acento-em-duas-formas",
        text: 'A mesma letra com acento pode estar gravada de dois jeitos: “ção” tem três sinais num arquivo e cinco em outro, iguais na tela. `unicodedata.normalize("NFKC", texto)` junta as formas. Ele também troca `1º` por `1o` e `m²` por `m2`, o que não atrapalha desde que passe dos dois lados',
      },
      {
        id: "pc-citacao-conferida-por-codigo--hifen-de-fim-de-linha",
        text: "PDF parte palavra: “prorro-” numa linha, “gado” na outra. Colar tudo o que tem hífen antes da quebra resolve essa e estraga “segunda-feira”, que vira “segundafeira”. Procure nas duas versões do documento, com e sem a colagem, e aceite se aparecer em uma. Existe ainda o hífen invisível, `\\u00ad`, que se apaga",
      },
      {
        id: "pc-citacao-conferida-por-codigo--semelhanca-e-perigo",
        text: "O módulo `difflib` mede semelhança, e aqui ela trai. Contra “o contrato será prorrogado por 30 dias”, uma letra trocada por engano tira 97,4, e trocar 30 por 90 tira os mesmos 97,4. Se o contrato diz “não será prorrogado” e a citação perdeu o “não”, ainda tira 95,0. A medida conta letras iguais e não sabe qual delas muda o sentido. Semelhança só serve para dizer onde procurar",
      },
      {
        id: "pc-citacao-conferida-por-codigo--numero-e-negacao",
        text: 'Antes de sugerir um trecho parecido, compare o que muda o sentido: os números, com `re.findall(r"\\d+", trecho)`, e palavras como não, nem, salvo, exceto, vedado. Se qualquer um difere entre a citação e o trecho sugerido, o laudo diz “diferente”, por maior que seja a semelhança',
      },
      {
        id: "pc-citacao-conferida-por-codigo--reticencias",
        text: "Citação com reticências se confere em partes: corte no sinal, procure cada pedaço e exija que apareçam na ordem e na mesma cláusula. Pedaço de duas palavras não prova nada, porque existe em qualquer contrato. Deixe para uma pessoa a leitura do que foi pulado: é ali que costuma morar a condição",
      },
      {
        id: "pc-citacao-conferida-por-codigo--posicao-e-documento-errado",
        text: "Guarde os documentos num dicionário por nome e página e anote onde achou. Assim aparece o caso traiçoeiro: citação literal, perfeita, tirada do contrato de 2023 e atribuída ao de 2026. O laudo precisa de três respostas: achada no lugar citado, achada em outro lugar, não achada",
      },
      {
        id: "pc-citacao-conferida-por-codigo--parcela-e-limite",
        text: "Some no fim: de doze afirmações, nove apoiadas no documento citado, duas em outro, uma em nenhum. São três em doze sem apoio, ou 25%. O programa prova que o trecho existe, não que sustenta a frase: “a multa é devida” está em “não se pode dizer que a multa é devida”. Essa parte continua sendo leitura",
      },
    ],
    tools: [
      "Módulos `unicodedata`, `re` e `difflib`, da biblioteca padrão",
      "Texto do documento extraído por página, conferido contra o original",
      "Planilha de laudo com citação, documento citado, onde achou e situação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: unicodedata e as formas de normalização",
        url: "https://docs.python.org/pt-br/3/library/unicodedata.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: difflib e a medida de semelhança",
        url: "https://docs.python.org/pt-br/3/library/difflib.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: reduzir invenção com citação literal",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não pergunte ao assistente se a citação está no documento: ele pode dizer que sim sem ter procurado. Use-o para quebrar o seu programa. Peça citações adulteradas de propósito, uma de cada tipo, e veja quais o código deixa passar. O contrato usado no treino deve ser público ou inventado.",
      prompt: `Escrevi um programa que confere se uma citação existe num documento. Quero testá-lo com citações defeituosas feitas de propósito.

Documento de treino (público ou inventado):
<documento>
[cole de uma a duas páginas]
</documento>

Produza uma tabela com doze citações, uma por linha: número | citação | cláusula que ela diz ter vindo | o que você fez com ela.

Distribua assim, em ordem embaralhada:
- 3 literais, sem nenhuma alteração
- 2 literais, atribuídas à cláusula errada
- 2 em que você trocou só um número
- 2 em que você tirou ou pôs uma negação
- 1 com reticências que escondem uma condição
- 1 que junta duas frases distantes como se fossem uma
- 1 que não existe, no estilo do documento

Use aspas curvas em metade delas e retas na outra metade.

A última coluna é o gabarito. Não comente o conteúdo do contrato e não me diga como programar a conferência. Se o documento for curto demais para alguma dessas, avise qual ficou de fora.`,
    },
    challenge:
      "Escolha um documento público de pelo menos cinco páginas, extraia o texto por página e monte doze citações: seis corretas, três adulteradas e três atribuídas ao lugar errado. Escreva o programa que devolve, para cada uma, a situação e a página. Rode, compare com o gabarito e conserte até nenhuma adulterada passar, mesmo que alguma correta fique para conferir à mão. Entregue o código, o laudo, a conta da parcela sem apoio e a explicação de um caso em que o trecho existe mas não sustenta a afirmação.",
    mastery: [
      "Trata diferença de aspas, espaço, acento e quebra de linha sem alterar o texto exibido.",
      "Mostra com um exemplo por que semelhança alta não autoriza aceitar uma citação.",
      "Aponta quando o trecho é literal e o documento citado é outro.",
      "Calcula a parcela de afirmações sem apoio e diz o que essa conta não mede.",
    ],
    selfCheck: [
      {
        question:
          "Pus o corte de semelhança em 95 e o programa aceitou “prazo de 90 dias” onde o contrato diz 30. Subo para 98?",
        answer:
          "Subir o corte muda qual erro passa, e começa a barrar citação honesta com um acento trocado. O problema é usar semelhança para aprovar. Aceite só o que for igual depois da limpeza. Para o resto, compare números e negações à parte, e deixe a semelhança com um papel menor: mostrar a frase mais próxima, para a pessoa olhar as duas lado a lado.",
      },
      {
        question:
          "A citação está no contrato, palavra por palavra. Por que o laudo diz “outro lugar”?",
        answer:
          "Porque ela foi achada num documento ou numa página diferente da que o texto cita. Em contrato renovado isso é comum: a cláusula existe nas duas versões com número diferente, ou só na antiga. Para quem lê, o efeito é grave, já que a pessoa vai abrir o lugar indicado e não encontrar. Corrija a indicação ou, se só a versão antiga traz a frase, retire a afirmação.",
      },
      {
        question: "Todas as doze citações foram achadas no lugar certo. O parecer está correto?",
        answer:
          "Está bem citado. Falta saber se cada trecho sustenta o que se afirma a partir dele, se a exceção da linha seguinte ficou de fora e se alguma cláusula contrária foi ignorada. Leia o parágrafo inteiro em volta de cada citação que decide alguma coisa. O programa poupou a hora de procurar, e é nela que essa leitura cabe agora.",
      },
    ],
  }),
  defineTopic("pc-cortar-por-orcamento", {
    summary:
      "Fazer um programa que escolhe o que entra no pedido quando nem tudo cabe: cada material tem prioridade, tamanho e validade, o obrigatório entra primeiro, nada é cortado ao meio e o que ficou de fora aparece numa lista.",
    why: "Vinte editais por mês passam pela mesma análise, cada um com anexos de tamanho diferente. Em alguns cabe tudo; em outros, o sistema corta no fim do espaço e leva embora justamente a cláusula de penalidade, no meio da frase. Escolher à mão, edital por edital, depende de quem está com paciência naquele dia. Escrita em código, a mesma ordem vale para os vinte, e o programa diz o que deixou de fora antes que alguém confie na resposta.",
    subtopics: [
      {
        id: "pc-cortar-por-orcamento--peca",
        text: "Cada peça é um dicionário: nome, texto, prioridade, posição de leitura e validade. A prioridade diz quem entra; a posição diz onde aparece no pedido. São dois números porque a peça mais importante nem sempre é a primeira que o modelo deve ler",
      },
      {
        id: "pc-cortar-por-orcamento--estimativa-e-margem",
        text: "Sem o contador do fornecedor à mão, estime: `ceil(len(texto) / 3.5 * 1.15)`. O 3,5 é letras por token e precisa sair da sua medição, com uma página sua num contador; o 1,15 é folga. Três mil letras dão 986. A documentação do Claude avisa que modelos recentes gastam cerca de 30% mais no mesmo texto, então refaça a medida ao trocar",
      },
      {
        id: "pc-cortar-por-orcamento--reserva-da-resposta",
        text: "A reserva para a resposta sai antes de tudo: `livre = janela - reserva`. Quem soma as peças primeiro e olha o que sobrou descobre o limite quando a resposta termina no meio. Se o relatório que você espera tem duas páginas, meça duas páginas parecidas e reserve isso com folga",
      },
      {
        id: "pc-cortar-por-orcamento--obrigatoria-ou-opcional",
        text: "Prioridade zero é obrigatória: a tarefa, as regras, a pergunta. Se uma delas não couber, o programa para com `raise ValueError` e diz qual. Enviar um pedido sem a pergunta gera resposta bem escrita sobre nada. Mantenha poucas obrigatórias, ou o corte não tem o que cortar",
      },
      {
        id: "pc-cortar-por-orcamento--peca-inteira",
        text: "Peça entra inteira ou não entra. Metade de uma cláusula perde o “salvo se” e vira o contrário. Se uma peça é grande demais, divida antes, por seção, com título próprio em cada parte. Aí o programa pode levar a seção de penalidades e deixar a de definições",
      },
      {
        id: "pc-cortar-por-orcamento--escolher-e-depois-arrumar",
        text: "São duas ordenações. Primeiro `sorted` por prioridade, para escolher; depois `sort` por posição, para montar. Esquecer a segunda embaralha o pedido: a pergunta sobe para o meio do material e o texto muda de ordem a cada edital",
      },
      {
        id: "pc-cortar-por-orcamento--pular-ou-parar",
        text: "Decida o que fazer quando a próxima peça não cabe. Com 900 livres e regras de 300, pergunta de 100, cláusula de 700 e ata de 500, a cláusula não cabe e a ata, menos importante, entra no lugar. Pular aproveita espaço; parar respeita a ordem. Escreva qual você escolheu e registre quando acontecer",
      },
      {
        id: "pc-cortar-por-orcamento--registro-do-que-ficou-fora",
        text: "Guarde o nome e o motivo de cada peça que saiu: não coube, venceu, repetida. Ponha a lista também no pedido, em uma linha: “não foram incluídos: ata de maio, glossário”. Assim o modelo pode dizer que falta material em vez de concluir que o assunto não existe",
      },
      {
        id: "pc-cortar-por-orcamento--validade-como-data",
        text: 'Compare validade como data, não como texto. Em texto, `"31/03/2026" < "27/12/2026"` dá falso, porque o 3 vem depois do 2. Com `date(2026, 3, 31) < date.today()` a peça vencida é reconhecida e sai com o motivo certo. Tabela de preço do ano passado é pior do que tabela nenhuma',
      },
      {
        id: "pc-cortar-por-orcamento--orcamento-apertado-como-teste",
        text: "Teste com a janela pela metade antes que a vida faça isso. O pedido continua respondendo às perguntas principais? As obrigatórias ainda entram? O aviso do que saiu aparece? Rode também com uma peça enorme e com a lista vazia. São três casos que quebram o programa num dia ruim",
      },
    ],
    tools: [
      "Python com `math.ceil`, `sorted` e `datetime.date`, sem instalar nada",
      "Um contador de tokens, para calibrar quantas letras cabem em cada um",
      "Uma pasta de peças em texto, cada uma com título, origem e validade",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: contar tokens antes de enviar",
        url: "https://platform.claude.com/docs/en/build-with-claude/token-counting",
        free: true,
        lang: "en",
        note: "A contagem pela API não é cobrada, mas exige uma chave. Sem chave, use a estimativa com folga.",
      },
      {
        kind: "documentacao",
        title: "Gemini: entender e contar tokens",
        url: "https://aistudio.google.com/docs/tokens",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Anthropic: engenharia de contexto para agentes",
        url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente escreve esse programa em segundos, e a versão dele costuma cortar o texto no caractere que sobrou. Escreva você a regra de decisão em português e peça que ele procure situações em que ela leva a um pedido ruim. Depois compare com o que o seu código faz em cada uma dessas situações.",
      prompt: `Tenho um programa que escolhe materiais para caber num limite. Quero achar situações em que a minha regra produz um pedido ruim, mesmo sem erro no código.

A regra, em português:
[como você escolhe, em até oito linhas: reserva, obrigatórias, ordem, o que faz quando não cabe]

As peças de um caso típico (nome | prioridade | tokens estimados | validade | para que serve):
[lista, sem conteúdo sigiloso]

Limite: [n] tokens, com [n] reservados para a resposta. Hoje é [data].

Invente cinco conjuntos de peças diferentes do meu, cada um pensado para enganar a regra. Para cada conjunto, escreva:
- a lista de peças com os números
- o que a minha regra escolheria, passo a passo
- por que o pedido montado seria ruim para quem vai ler a resposta
- a menor mudança na regra que evitaria isso, e o que essa mudança piora

Um dos cinco deve ter material vencido e outro deve ter duas peças que só fazem sentido juntas. Faça as somas por escrito, para eu conferir. Não escreva código.`,
    },
    challenge:
      "Monte uma pasta com oito peças de um trabalho real e público, cada uma com prioridade, posição e validade, incluindo uma vencida e uma grande demais. Escreva o programa que recebe a janela e a reserva e devolve o pedido montado e a lista do que saiu com o motivo. Rode com três janelas: folgada, apertada e impossível. Entregue o código, os três resultados, a medição que justifica o seu número de letras por token e a decisão, por escrito, entre pular a peça que não coube ou parar nela.",
    mastery: [
      "Calibra a estimativa de tamanho com um texto próprio e declara a folga usada.",
      "Separa a ordem de escolha da ordem de leitura no mesmo programa.",
      "Interrompe a montagem quando algo obrigatório não cabe, com um aviso que diz o quê.",
      "Entrega junto com o pedido a lista do que ficou de fora e o motivo.",
    ],
    selfCheck: [
      {
        question:
          "Janela de 2.000, reserva de 600. Regras 300, pergunta 100, cláusula 700, ata 500, glossário 250, nessa prioridade. O que entra?",
        answer:
          "Sobram 1.400. Entram regras, pergunta e cláusula, que somam 1.100, e ficam 300 livres. A ata, com 500, não cabe. Se a sua regra pula, o glossário de 250 entra e sobram 50. Se a regra para na primeira que não coube, o glossário também fica fora. Os dois resultados são defensáveis; o que não pode é ninguém saber qual deles aconteceu.",
      },
      {
        question: "Para aproveitar melhor, posso mandar só os primeiros 300 tokens da ata?",
        answer:
          "Só se alguém tiver dividido a ata em partes que se entendem sozinhas. Os primeiros 300 tokens de uma ata são a lista de presentes e a leitura da pauta; a decisão está no fim. E um corte no meio da frase pode deixar a condição de fora. Faça um resumo revisado da ata, guarde-o como outra peça, menor, e deixe o programa escolher entre as duas versões.",
      },
      {
        question:
          "A estimativa disse 9.100 tokens e o fornecedor contou 11.900. Meu programa está errado?",
        answer:
          "O programa fez a conta que você pediu; quem está desatualizado é o número de letras por token. Isso acontece ao trocar de modelo, de língua ou de tipo de texto, porque tabela e código gastam mais do que prosa. Meça de novo com três textos do mesmo tipo e corrija. Enquanto a diferença não for conhecida, aumente a folga em vez de contar com a sorte.",
      },
    ],
  }),
  defineTopic("pc-placar-de-versoes", {
    summary:
      "Juntar as notas de duas versões do prompt num programa curto que mostra o que melhorou, o que piorou, a chance de ser sorte e o resultado por tipo de caso, tudo em uma página que outra pessoa consegue ler.",
    why: "A planilha de notas funcionou com vinte casos e duas versões. Na quinta versão, alguém ordenou uma coluna sem levar a vizinha, e as notas da C foram parar nos casos da A. Ninguém percebeu, porque a soma continuou igual. Um programa junta pelo número do caso, reclama quando falta um e refaz a conta inteira em um segundo. E ele põe no alto da página o que ninguém gosta de mostrar: a lista dos casos que a versão nova estragou.",
    subtopics: [
      {
        id: "pc-placar-de-versoes--csv-que-abre",
        text: 'Leia com `csv.DictReader(arquivo, delimiter=";")`, e cada linha vira um dicionário com os nomes das colunas. Se der `KeyError` em “nota”, imprima a primeira linha: planilha em português costuma exportar com ponto e vírgula, e o separador errado junta tudo numa coluna só. Abra com `utf-8-sig`, que aceita a marca que o Excel põe no começo',
      },
      {
        id: "pc-placar-de-versoes--nota-vira-numero",
        text: 'O que vem do CSV é texto. `"1" + "1"` dá `"11"`, e a soma sai errada sem aviso nenhum. Converta com `int(linha["nota"])` na leitura e deixe o programa parar quando a célula estiver vazia. Nota em branco não é zero: é resposta que ninguém avaliou',
      },
      {
        id: "pc-placar-de-versoes--juntar-pelo-caso",
        text: "Guarde as notas por versão e por número de caso, nunca pela posição da linha. Antes de comparar, veja se as duas versões têm os mesmos casos: `antiga.keys() ^ nova.keys()` mostra os que só existem de um lado. Caso repetido no arquivo apaga o anterior em silêncio, então conte as linhas também",
      },
      {
        id: "pc-placar-de-versoes--ganhou-perdeu-igual",
        text: "Três listas com o número dos casos, e não só três totais. No exemplo da ouvidoria: ganhou 3, 5, 12, 13 e 19; perdeu 8; catorze iguais. Os totais, 14 e 18 acertos, continuam na página, mas quem decide é a lista, porque dá para abrir o caso 8 e ler",
      },
      {
        id: "pc-placar-de-versoes--moeda-em-codigo",
        text: "`math.comb(6, 5)` conta de quantos jeitos seis moedas dão cinco caras: 6. A conta inteira para 5 a 1 é `2 * (comb(6, 5) + comb(6, 6)) / 2**6`, ou 14 dividido por 64: 21,9%. Tem de bater com a planilha. Limite o resultado a 1 e devolva 1 quando nenhum caso mudou",
      },
      {
        id: "pc-placar-de-versoes--repeticao-nao-e-caso",
        text: "Três repetições de vinte casos não são sessenta casos. Se você contar as sessenta, o mesmo caso instável entra três vezes e a conta promete uma certeza que não existe. Resuma antes: o caso passa se acertou em pelo menos duas de três, por exemplo, com a regra escrita",
      },
      {
        id: "pc-placar-de-versoes--por-tipo-de-caso",
        text: "Separe por tipo. No mesmo exemplo: comuns, de 8 para 9 em dez; dado faltando, de 3 para 5 em cinco; fora do assunto, de 3 para 4 em cinco. Serve para saber onde olhar. Com cinco casos por grupo, não anuncie melhora de grupo nenhum",
      },
      {
        id: "pc-placar-de-versoes--impressao-digital",
        text: 'Grave ao lado de cada resposta a impressão digital do prompt: `hashlib.sha256(texto.encode("utf-8")).hexdigest()[:8]`. “Responda em até 80 palavras.” dá `d4137035`; com um espaço a mais no fim, `6dc8a0f2`. Assim você descobre que a “versão B” da terça e a da quinta não eram o mesmo texto',
      },
      {
        id: "pc-placar-de-versoes--uma-pagina",
        text: "O relatório cabe em uma página e tem ordem fixa: o que piorou, o que melhorou, a conta da moeda, o quadro por tipo, erro proibido em separado, data, produto e impressão digital das duas versões. O programa escreve o arquivo inteiro; a frase de decisão, quem assina é uma pessoa",
      },
    ],
    tools: [
      "Módulos `csv`, `math` e `hashlib`, da biblioteca padrão",
      "Arquivo de notas com as colunas caso, tipo, versão, impressão digital e nota",
      "Planilha da fase anterior, para conferir se a conta do programa bate",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: módulo csv e o DictReader",
        url: "https://docs.python.org/pt-br/3/library/csv.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo math, com a função comb",
        url: "https://docs.python.org/pt-br/3/library/math.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo hashlib, resumos de texto",
        url: "https://docs.python.org/pt-br/3/library/hashlib.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Antes de confiar no programa, faça-o errar. Peça ao assistente arquivos de notas pequenos e defeituosos, calcule à mão o resultado certo de cada um e só depois rode o seu código. Se ele produz um placar bonito a partir de um arquivo quebrado, o conserto é fazê-lo parar.",
      prompt: `Meu programa lê um CSV de notas e compara duas versões de um prompt. Quero arquivos pequenos para tentar enganá-lo.

Formato do arquivo:
separador: ponto e vírgula
colunas: caso;tipo;versao;digital;nota
notas possíveis: 0 ou 1
versões: A e B

Escreva seis arquivos curtos, com no máximo seis casos cada, um para cada defeito:
1. um caso que existe só na versão A
2. um caso que aparece duas vezes na versão B, com notas diferentes
3. uma nota em branco
4. duas impressões digitais diferentes dentro da mesma versão
5. nenhum caso mudou de lado
6. um arquivo sem defeito, em que B ganha três e perde um

Antes de cada arquivo, uma frase com o defeito. Depois dele, só o que um programa cuidadoso deveria fazer: parar e avisar, seguir com ressalva ou calcular.

Para os arquivos 5 e 6, liste os casos que ganharam, perderam e ficaram iguais. Não calcule a porcentagem da moeda: eu faço essa conta na planilha para comparar com o meu código.`,
    },
    challenge:
      "Transforme a comparação que você fez na planilha em um programa que lê o CSV, verifica se os casos são os mesmos, monta as três listas, calcula a moeda, separa por tipo e grava um relatório de uma página. Confira o resultado com a planilha, número por número. Depois estrague o arquivo de três jeitos e mostre que o programa para com um aviso compreensível. Entregue o código, o relatório, os três avisos e uma frase de decisão assinada por você, com a data e as duas impressões digitais.",
    mastery: [
      "Lê um CSV exportado de planilha e reconhece o separador errado pelo sintoma.",
      "Recusa a comparação quando as versões não têm os mesmos casos.",
      "Escreve a conta da moeda com `math.comb` e confirma que ela bate com a planilha.",
      "Resume repetições antes de contar, sem inflar o número de casos.",
      "Põe os casos que pioraram no alto do relatório.",
    ],
    selfCheck: [
      {
        question: "A soma das notas da versão B deu `111101110` em vez de 7. O que aconteceu?",
        answer:
          "As notas ainda são texto, e somar textos em Python cola um no outro. Isso acontece quando a soma começa de um texto vazio; com `sum`, o programa para com `TypeError`, pelo mesmo motivo. Converta para número na hora de ler, com `int`. Fazer isso logo na leitura traz outra vantagem: se alguma célula vier vazia ou com um traço, o programa para naquela linha, e você descobre que falta dar nota a uma resposta. Do jeito antigo, ela passaria despercebida.",
      },
      {
        question: "Rodei vinte casos três vezes cada e a conta deu 1%. Posso anunciar?",
        answer:
          "Refaça com um voto por caso. As três repetições do mesmo caso andam juntas, e contá-las como mudanças separadas multiplica a mesma evidência. Decida o resultado de cada caso pela maioria das três, monte o placar de vinte e calcule de novo. O número tende a subir. As repetições continuam úteis por outro motivo: mostram quais casos são instáveis.",
      },
      {
        question:
          "A impressão digital da versão B mudou no meio da planilha, mas ninguém editou o prompt. É defeito do programa?",
        answer:
          "Alguém ou algum programa mudou o arquivo, mesmo que pouco. Um espaço no fim da linha, uma aspa que o editor trocou sozinho ou um acento gravado de outra forma já bastam. Compare os dois textos com o comparador do editor. Se a diferença não muda o pedido, escolha um deles como oficial e rode de novo os casos do outro; não junte notas de dois textos na mesma coluna.",
      },
    ],
  }),
  defineTopic("pc-ferramenta-de-teste", {
    summary:
      "Saber o que exigir de uma ferramenta que testa prompts, experimentar uma sem chave e sem custo com respostas já gravadas, e decidir se ela resolve um problema seu ou se a planilha ainda dá conta.",
    why: "Uma cooperativa guardou dois anos de testes no painel de um fornecedor e, numa manhã de dezembro, o painel não abria mais. Os prompts estavam salvos; os casos e as notas, não. Ferramenta boa poupa horas de clique, mas cobra na saída. Antes de adotar uma, vale a pena saber onde ficam os seus casos, se a conferência funciona sem chamar modelo nenhum e quanto trabalho dá ir embora. Quem testa isso no primeiro dia escolhe diferente.",
    subtopics: [
      {
        id: "pc-ferramenta-de-teste--o-que-exigir",
        text: "Cinco exigências antes de olhar tela bonita: os casos ficam num arquivo seu; dá para conferir por regra, sem modelo; as versões aparecem lado a lado; o resultado sai em CSV ou JSON; roda no seu computador. Falhou na primeira, pare: seus casos valem mais do que a ferramenta",
      },
      {
        id: "pc-ferramenta-de-teste--provedor-de-eco",
        text: "O Promptfoo tem um provedor chamado `echo`, que devolve o próprio texto recebido. Não chama modelo, não pede chave e não custa. Com ele você cola respostas já gravadas e testa só as conferências. É a melhor primeira hora: o que der errado é da sua configuração, não do modelo",
      },
      {
        id: "pc-ferramenta-de-teste--montar-o-primeiro-teste",
        text: "O arquivo `promptfooconfig.yaml` cabe em três partes: `prompts` com `'{{saida}}'`, `providers` com `echo` e `tests` apontando para `respostas.csv`. No CSV, as colunas são `caso`, `saida` e `__expected1`, em que você escreve `icontains:12 de fevereiro`. O prefixo `not-` inverte a regra. Salve separado por vírgula: com ponto e vírgula, a ferramenta lê uma coluna só, não acha a conferência e aprova tudo. Motivo “No assertions” quer dizer que nada foi conferido. Comece com um caso que deve reprovar",
      },
      {
        id: "pc-ferramenta-de-teste--rodar-e-ler",
        text: "`npx promptfoo eval -o laudo.csv` roda e grava uma linha por caso, com aprovado ou reprovado e o motivo. Quando algum caso falha, o comando termina com o código 100: é o jeito de avisar outros programas, não um defeito da instalação. Leia a coluna do motivo antes de mexer em qualquer coisa",
      },
      {
        id: "pc-ferramenta-de-teste--conferencia-que-chama-modelo",
        text: "Nem toda conferência é local. `contains`, `regex` e `is-json` rodam aí mesmo; `llm-rubric` e `similar` consultam um modelo ainda que o provedor seja o de eco, e podem pedir chave ou gastar cota. Separe os dois grupos em arquivos diferentes e rode o barato primeiro",
      },
      {
        id: "pc-ferramenta-de-teste--instalar-em-cada-sistema",
        text: "Precisa do Node: em dezembro de 2026, versão 22.22.2 ou mais nova da linha 22, 24.15 ou mais nova da 24, ou a partir da 26. Confira com `node --version`. Nos três sistemas, `npx promptfoo@latest`; no macOS e no Linux há também o Homebrew. O histórico fica em `~/.promptfoo`, ou em `%USERPROFILE%\\.promptfoo` no Windows",
      },
      {
        id: "pc-ferramenta-de-teste--modelo-local",
        text: "Para gerar respostas sem chave, use o Ollama e troque o provedor por `ollama:chat:` seguido do nome do modelo que você baixou. É lento num computador comum, então comece com três casos. Resultado de modelo local vale para ele; antes de decidir por outro modelo, rode a finalista nele também",
      },
      {
        id: "pc-ferramenta-de-teste--painel-que-fechou",
        text: "Painel fecha. A OpenAI anunciou em 3 de junho de 2026 e desligou em 30 de novembro os prompts salvos, as avaliações e o otimizador da plataforma, e o guia de migração manda guardar o texto junto do código. Quem mantém os casos num arquivo próprio troca de ferramenta sem recomeçar a coleção",
      },
      {
        id: "pc-ferramenta-de-teste--levar-os-casos",
        text: "Ensaie a saída no primeiro dia: exporte tudo, apague o projeto de teste e monte de novo a partir do arquivo. Mantenha um CSV neutro, com `caso`, `tipo`, `mensagem` e `deve_ter`, e converta para o formato da ferramenta. Passe as mesmas vinte respostas por duas ferramentas: nota diferente é regra traduzida errado",
      },
      {
        id: "pc-ferramenta-de-teste--quando-a-planilha-basta",
        text: "Uma pessoa, vinte casos e um teste por mês cabem na planilha. A ferramenta começa a valer quando a rodada é semanal, quando duas pessoas mexem no mesmo prompt ou quando as versões passam de três. Conte as horas de copiar e colar do último mês; se foram menos de duas, espere",
      },
    ],
    tools: [
      "Promptfoo com o provedor `echo`, sem chave",
      "Node em versão aceita pela ferramenta e um terminal",
      "Ollama com um modelo pequeno, para a etapa que gera respostas",
      "CSV neutro com os seus casos, guardado fora da ferramenta",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Promptfoo: introdução",
        url: "https://www.promptfoo.dev/docs/intro/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Promptfoo: provedor de eco",
        url: "https://www.promptfoo.dev/docs/providers/echo/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Promptfoo: usar modelo local com o Ollama",
        url: "https://www.promptfoo.dev/docs/providers/ollama/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: sair dos objetos de prompt",
        url: "https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object",
        free: true,
        lang: "en",
        note: "Exemplo real de painel desligado e do que se faz com o que estava nele.",
      },
    ],
    ai: {
      strategy:
        "Modelos escrevem configuração de versões antigas da ferramenta com toda a confiança. Abra a página oficial, cole nela o trecho que você está usando e peça ao assistente apenas a tradução dos seus casos para aquele formato. Rode com o eco antes de qualquer modelo: um erro de digitação na regra aparece ali de graça.",
      prompt: `Quero converter casos de teste para o formato de uma ferramenta, sem mudar o significado de nenhum.

Trecho da documentação oficial que mostra o formato (copiado hoje, [data]):
<formato>
[cole o exemplo da página]
</formato>

Meus casos, em CSV:
<casos>
caso;tipo;mensagem;deve_ter;nao_pode_ter
[linhas, sem dado pessoal]
</casos>

Converta usando apenas o que aparece no trecho da documentação. Se algum caso meu não tiver equivalente ali, não improvise: deixe-o numa lista chamada "sem tradução", com o motivo.

Depois da conversão:
1. Conte quantos casos entraram e quantos saíram. A soma precisa bater.
2. Aponte cada conferência que, segundo o trecho, chamaria um modelo.
3. Escreva duas respostas falsas para o provedor de eco: uma que deveria passar em tudo e outra que deveria falhar em cada regra, para eu ver se as regras funcionam.

Não proponha outra ferramenta e não acrescente opção que não está no trecho.`,
    },
    challenge:
      "Instale o Promptfoo e rode vinte respostas gravadas com o provedor de eco, sem chave nenhuma. Use pelo menos três tipos de conferência local e inclua duas respostas que você sabe que falham. Compare o laudo com o das suas regras em Python ou com a sua planilha e explique cada diferença. Por fim, exporte, apague a pasta e refaça a partir dos arquivos. Entregue a configuração, o CSV neutro, o laudo, o tempo gasto para refazer e uma decisão: adotar, esperar ou ficar com a planilha.",
    mastery: [
      "Lista o que exige de uma ferramenta antes de comparar as que existem.",
      "Roda um teste completo sem chave e sem chamar modelo nenhum.",
      "Separa as conferências locais das que consultam um modelo.",
      "Reconstrói o projeto de teste a partir dos próprios arquivos.",
      "Defende a planilha quando ela basta, com o número de horas que gastou.",
    ],
    selfCheck: [
      {
        question:
          "Rodei com o provedor de eco e todas as respostas passaram. O meu prompt está aprovado?",
        answer:
          "O eco não sabe nada do seu prompt: ele devolveu as respostas que você mesmo colou. O que você provou é que as conferências funcionam e que aquelas respostas gravadas as cumprem. Se elas vieram de uma rodada real, com versão e data anotadas, o resultado vale para aquela rodada. Para testar uma mudança no texto, é preciso gerar respostas novas, com um assistente ou com um modelo local.",
      },
      {
        question: "O comando terminou com o código 100. Preciso reinstalar?",
        answer:
          "Não. Esse código é o aviso de que pelo menos um caso falhou, e a documentação da ferramenta o descreve assim. Outro erro qualquer termina com o código 1. Abra o laudo, leia o motivo de cada reprovação e decida se o defeito está na resposta, na regra ou no caso. O código existe para que outro programa saiba que deve parar sem precisar ler a tabela.",
      },
      {
        question:
          "A equipe quer uma ferramenta paga porque a tela é melhor. Que pergunta eu faço primeiro?",
        answer:
          "Peça para ver os seus casos saindo dela num arquivo que abre em outro lugar, ainda no período de teste. Se sair, compare com o que vocês fazem hoje: quantas rodadas por mês, quantas pessoas, quanto tempo de cópia. Uma tela melhor pode valer a pena para quem lê resultado toda semana. Sem a exportação, qualquer vantagem vem junto com o risco de recomeçar do zero.",
      },
    ],
  }),
];
